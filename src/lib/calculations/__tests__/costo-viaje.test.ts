import { describe, expect, it } from 'vitest';
import {
  calculateCostoViaje,
  costoViajeToResults,
  RUTAS_VIAJE_PRESET,
  type RutaPresetId,
} from '../costo-viaje';
import { RUTAS_PEAJES } from '@/data/peajes-chile';

describe('calculateCostoViaje', () => {
  it('golden: 450 km, 12,5 km/l, $1.300/l, peajes $12.000, 3 pasajeros, solo ida', () => {
    const r = calculateCostoViaje({
      distanciaKm: 450,
      rendimientoKmL: 12.5,
      precioCombustible: 1_300,
      peajes: 12_000,
      pasajeros: 3,
      idaYVuelta: false,
    });
    expect(r.litros).toBe(36);
    expect(r.costoCombustible).toBe(46_800);
    expect(r.costoTotal).toBe(58_800);
    expect(r.costoPorPasajero).toBe(19_600);
    expect(r.costoPorKm).toBe(131);
    expect(r.rutaPreset).toBe('personalizada');
    expect(r.usandoPeajesReferenciales).toBe(false);
  });

  it('ida y vuelta duplica distancia, combustible y peajes', () => {
    const r = calculateCostoViaje({
      distanciaKm: 450,
      rendimientoKmL: 12.5,
      precioCombustible: 1_300,
      peajes: 12_000,
      pasajeros: 3,
      idaYVuelta: true,
    });
    expect(r.distanciaTotal).toBe(900);
    expect(r.litros).toBe(72);
    expect(r.costoCombustible).toBe(93_600);
    expect(r.costoPeajes).toBe(24_000);
    expect(r.costoTotal).toBe(117_600);
    expect(r.costoPorPasajero).toBe(39_200);
  });

  it('redondea litros a un decimal y pesos al entero', () => {
    const r = calculateCostoViaje({
      distanciaKm: 100,
      rendimientoKmL: 13,
      precioCombustible: 1_257,
    });
    expect(r.litros).toBe(7.7);
    expect(r.costoCombustible).toBe(Math.round((100 / 13) * 1_257));
    expect(r.pasajeros).toBe(1);
  });

  it('rendimiento cero o valores negativos no generan costo de combustible', () => {
    const r = calculateCostoViaje({
      distanciaKm: 100,
      rendimientoKmL: 0,
      precioCombustible: 1_300,
      peajes: -5,
      pasajeros: 0,
    });
    expect(r.litros).toBe(0);
    expect(r.costoTotal).toBe(0);
    expect(r.pasajeros).toBe(1);
  });

  it('rutaPreset personalizada conserva comportamiento exacto', () => {
    const sinPreset = calculateCostoViaje({
      distanciaKm: 200,
      rendimientoKmL: 10,
      precioCombustible: 1_400,
      peajes: 6_000,
      pasajeros: 2,
    });
    const conPersonalizada = calculateCostoViaje({
      rutaPreset: 'personalizada',
      distanciaKm: 200,
      rendimientoKmL: 10,
      precioCombustible: 1_400,
      peajes: 6_000,
      pasajeros: 2,
    });
    expect(conPersonalizada).toEqual(sinPreset);
  });

  it('preset Santiago–Viña del Mar usa distancia 120 km y peajes normal/punta', () => {
    const normal = calculateCostoViaje({
      rutaPreset: 'santiago-vina',
      rendimientoKmL: 12,
      precioCombustible: 1_300,
      pasajeros: 4,
      idaYVuelta: true,
    });
    expect(normal.distanciaTotal).toBe(240);
    expect(normal.litros).toBe(20);
    expect(normal.costoCombustible).toBe(26_000);
    expect(normal.costoPeajes).toBe(11_200); // $5.600 × 2
    expect(normal.costoTotal).toBe(37_200);
    expect(normal.costoPorPasajero).toBe(9_300);
    expect(normal.usandoDistanciaReferencial).toBe(true);
    expect(normal.usandoPeajesReferenciales).toBe(true);

    const punta = calculateCostoViaje({
      rutaPreset: 'santiago-vina',
      horarioPeaje: 'punta',
      rendimientoKmL: 12,
      precioCombustible: 1_300,
      pasajeros: 4,
      idaYVuelta: true,
    });
    expect(punta.costoPeajes).toBe(16_800); // $8.400 × 2
    expect(punta.costoTotal).toBe(42_800);
    expect(punta.costoPorPasajero).toBe(10_700);
  });

  it('permite editar distancia y peajes aun con rutaPreset seleccionada', () => {
    const r = calculateCostoViaje({
      rutaPreset: 'santiago-vina',
      distanciaKm: 135,
      peajes: 9_000,
      rendimientoKmL: 15,
      precioCombustible: 1_300,
    });
    expect(r.distanciaTotal).toBe(135);
    expect(r.costoPeajes).toBe(9_000);
    expect(r.usandoDistanciaReferencial).toBe(false);
    expect(r.usandoPeajesReferenciales).toBe(false);
  });

  it('permite sobreescribir peajes con 0 explícito en una ruta precargada', () => {
    const r = calculateCostoViaje({
      rutaPreset: 'santiago-la-serena',
      peajes: 0,
      rendimientoKmL: 10,
      precioCombustible: 1_300,
    });
    expect(r.distanciaTotal).toBe(470);
    expect(r.costoPeajes).toBe(0);
    expect(r.usandoPeajesReferenciales).toBe(false);
  });

  it('cubre las 6 rutas chilenas precargadas con distancias y peajes positivos', () => {
    const presets: Exclude<RutaPresetId, 'personalizada'>[] = [
      'santiago-vina',
      'santiago-la-serena',
      'santiago-concepcion',
      'santiago-pucon',
      'santiago-valdivia',
      'santiago-mendoza',
    ];
    for (const id of presets) {
      const p = RUTAS_VIAJE_PRESET[id];
      const r = calculateCostoViaje({
        rutaPreset: id,
        rendimientoKmL: 12,
        precioCombustible: 1_350,
      });
      expect(r.distanciaTotal).toBe(p.distanciaKm);
      expect(r.costoPeajes).toBe(p.peajesNormalCLP);
      expect(r.costoTotal).toBeGreaterThan(r.costoPeajes);
      const rows = costoViajeToResults(r);
      const peajeRow = rows.find((row) => row.label === 'Peajes y TAG');
      expect(peajeRow?.note?.text).toContain('referenciales');
      expect(peajeRow?.note?.source?.url).toBe(p.paginaPeajes);
      expect(RUTAS_PEAJES.map(({ slug }) => `/peajes-chile/${slug}`)).toContain(p.paginaPeajes);
    }
  });

  // Sumas hechas a mano con el tarifario de cada concesionaria (leídos el 02-01-2027).
  it.each([
    ['santiago-vina', 5_600, 8_400],
    ['santiago-la-serena', 19_200, 19_200],
    ['santiago-concepcion', 19_600, 19_600],
    ['santiago-pucon', 29_600, 29_600],
    ['santiago-valdivia', 33_400, 33_400],
    ['santiago-mendoza', 4_700, 4_700],
  ] as const)('peajes 2027 de la ruta precargada %s', (id, normal, punta) => {
    const ruta = RUTAS_VIAJE_PRESET[id];
    expect([ruta.anioPeajes, ruta.peajesNormalCLP, ruta.peajesPuntaCLP]).toEqual([2027, normal, punta]);
  });
});

describe('RUTAS_PEAJES: totales 2027 de /peajes-chile', () => {
  // Algarrobo: el 10-01-2027 sube el troncal F-90 y pasa a 7_650 / 11_450.
  it.each([
    ['santiago-vina-del-mar', 5_600, 8_400],
    ['santiago-la-serena', 20_545, 21_890],
    ['santiago-concepcion', 19_600, 19_600],
    ['santiago-temuco', 25_900, 25_900],
    ['santiago-pucon', 29_600, 29_600],
    ['santiago-puerto-montt', 42_200, 42_200],
    ['santiago-rancagua', 4_000, 4_000],
    ['santiago-talca', 11_500, 11_500],
    ['santiago-algarrobo', 7_550, 11_300],
    ['santiago-los-andes', 4_700, 4_700],
  ])('%s', (slug, normal, punta) => {
    const ruta = RUTAS_PEAJES.find((item) => item.slug === slug);
    const suma = (i: 0 | 1) => ruta?.plazas.reduce((total, { tarifa }) => total + tarifa[i], 0);
    expect([ruta?.anio, suma(0), suma(1)]).toEqual([2027, normal, punta]);
  });
});
