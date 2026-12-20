import { describe, expect, it } from 'vitest';
import {
  compararTarifas,
  verificarEquipaje,
  type Aerolinea,
} from '../equipaje-aerolineas';
import {
  compararCanje,
  referenciaCanje,
  valorarSaldo,
} from '../puntos-cmr-latam';

describe('Equipaje en clase económica desde Chile', () => {
  const bolso = { alto: 45, ancho: 35, fondo: 20, peso: 10 };

  it('distingue un bolso de 25 cm de fondo de una maleta de cabina', () => {
    const resultados = verificarEquipaje({ ...bolso, fondo: 25 });
    expect(resultados?.map(({ regla, bolso, cabina }) => [
      regla.slug, bolso.excesos.fondo, cabina.cumple,
    ])).toEqual([
      ['latam', 5, true],
      ['jetsmart', 0, true],
      ['sky', 5, true],
      ['iberia', 10, true],
      ['copa', 3, true],
    ]);
  });

  type Tope = [number, number, number, number | null];
  const casos: [Aerolinea, Tope, Tope][] = [
    ['latam', [45, 35, 20, 10], [55, 35, 25, 12]],
    ['jetsmart', [45, 35, 25, 10], [55, 35, 25, 10]],
    ['sky', [45, 35, 20, null], [55, 35, 25, 12]],
    ['iberia', [30, 40, 15, null], [56, 40, 25, 10]],
    ['copa', [43, 25, 22, null], [56, 36, 26, 10]],
  ];

  for (const [slug, personal, mano] of casos) {
    for (const tipo of ['bolso', 'cabina'] as const) {
      const [alto, ancho, fondo, kg] = tipo === 'bolso' ? personal : mano;
      const pieza = { alto, ancho, fondo, peso: kg ?? 8 };

      it(`${slug} acepta ${tipo} en el límite y distingue pesos no publicados`, () => {
        const resultado = verificarEquipaje(pieza, slug);
        expect(resultado).toHaveLength(1);
        expect(resultado?.[0].regla.slug).toBe(slug);
        expect(resultado?.[0][tipo]).toEqual({
          cumple: true,
          excesos: { alto: 0, ancho: 0, fondo: 0, peso: kg === null ? null : 0 },
        });
        expect(verificarEquipaje({ alto: 20, ancho: 15, fondo: 10, peso: 1 }, slug)?.[0][tipo].cumple).toBe(true);
      });

      it(`${slug} mide cada exceso de ${tipo} sin compensar con otro eje`, () => {
        for (const eje of ['alto', 'ancho', 'fondo', 'peso'] as const) {
          const medida = { ...pieza, [eje]: pieza[eje] + 0.01 };
          const resultado = verificarEquipaje(medida, slug)?.[0][tipo];
          const sinPeso = eje === 'peso' && kg === null;
          expect(resultado?.cumple).toBe(sinPeso);
          expect(resultado?.excesos[eje]).toBe(sinPeso ? null : 0.01);
        }
      });
    }
  }

  it('incluye las ruedas aunque sobren centímetros de ancho y reporta también el sobrepeso', () => {
    const pieza = { alto: 56.5, ancho: 30, fondo: 25.2, peso: 12.3 };
    expect(verificarEquipaje(pieza, 'latam')?.[0].cabina.excesos).toEqual({
      alto: 1.5, ancho: 0, fondo: 0.2, peso: 0.3,
    });
  });

  it('suma los lados de bodega y comprueba el límite por pieza de cada empresa', () => {
    const pieza = { alto: 75, ancho: 50, fondo: 33, peso: 23 };
    const resultados = verificarEquipaje(pieza);
    expect(resultados?.map(({ bodega }) => bodega.find(({ kg }) => kg === 23)?.cumple))
      .toEqual([true, true, true, true, true]);
    const mayor = verificarEquipaje({ ...pieza, ancho: 51.2, peso: 23.1 });
    expect(mayor?.map(({ bodega }) => bodega.find(({ kg }) => kg === 23)?.excesos))
      .toEqual(Array(5).fill({ lineales: 1.2, peso: 0.1 }));
    expect(verificarEquipaje(pieza, 'iberia')?.[0].bodega.map(({ kg, cumple }) => [kg, cumple]))
      .toEqual([[15, false], [23, true], [32, true]]);
    expect(verificarEquipaje({ ...pieza, peso: 15 }, 'iberia')?.[0].bodega[0].cumple).toBe(true);
  });

  it('rechaza medidas incompletas, no finitas o con precisión no admitida', () => {
    for (const fondo of [0, -1, Infinity, NaN, 20.001]) {
      expect(verificarEquipaje({ ...bolso, fondo })).toBeNull();
    }
  });

  it('compara por tramo y admite un adicional cero, empate y ahorro en ambas direcciones', () => {
    expect(compararTarifas(50_000, 20_000, 65_000)).toEqual({
      separado: 70_000, paquete: 65_000, ahorroPaquete: 5_000,
    });
    expect(compararTarifas(50_000, 0, 65_000)?.ahorroPaquete).toBe(-15_000);
    expect(compararTarifas(50_000, 15_000, 65_000)?.ahorroPaquete).toBe(0);
    expect(compararTarifas(50_000, -1, 65_000)).toBeNull();
    expect(compararTarifas(1, 0.5, 1)).toBeNull();
    expect(compararTarifas(Number.MAX_SAFE_INTEGER, 1, 2)).toBeNull();
  });
});

describe('Canje de Fpuntos y Millas LATAM Pass', () => {
  it('valora el saldo actualizado y los tres usos de Fpuntos a un peso', () => {
    expect(valorarSaldo(0, 1)).toBe(0);
    for (const tipo of ['gift', 'tienda', 'viaje'] as const) {
      expect(compararCanje({ tipo, cantidad: 35_000, precio: 35_000, copago: 0 }))
        .toMatchObject({ valor: 35_000, diferencia: 0, clpPorUnidad: 1, retornoPct: 0 });
    }
  });

  it('descuenta el copago una vez y usa el mismo criterio en las tres distancias', () => {
    for (const tipo of ['nacional', 'regional', 'largo'] as const) {
      expect(referenciaCanje(tipo)).toBe(5.84);
      expect(compararCanje({ tipo, cantidad: 10_000, precio: 90_000, copago: 15_000, referencia: 6 }))
        .toEqual({
          valor: 60_000,
          equivalente: 90_000,
          costoCanje: 75_000,
          ahorroEfectivo: 75_000,
          clpPorUnidad: 7.5,
          diferencia: 15_000,
          retornoPct: 25,
          millasPorPunto: null,
        });
    }
  });

  it('permite cambiar el valor personal y conserva el signo si el copago supera el precio', () => {
    const caso = { tipo: 'tienda', cantidad: 5_000, precio: 7_000, copago: 1_000 } as const;
    expect(compararCanje(caso)?.diferencia).toBe(1_000);
    expect(compararCanje({ ...caso, referencia: 1.5 })?.diferencia).toBe(-1_500);
    expect(compararCanje({ ...caso, copago: 8_000 })?.retornoPct).toBe(-120);
  });

  it('evita redondear el costo de oportunidad antes de calcular el retorno', () => {
    expect(compararCanje({
      tipo: 'nacional', cantidad: 1, precio: 1, copago: 0, referencia: 0.25,
    })).toMatchObject({ valor: 0.25, diferencia: 0.75, retornoPct: 300 });
  });

  it('deduce la relación hipotética de las cantidades ofrecidas sin una tasa fija', () => {
    expect(compararCanje({
      tipo: 'traspaso', cantidad: 10_000, precio: 2_000, copago: 500, referencia: 6,
    })).toMatchObject({
      millasPorPunto: 0.2, equivalente: 12_000, valor: 10_000, diferencia: 1_500, retornoPct: 15,
    });
  });

  it('rechaza divisiones por cero, montos negativos y cantidades fraccionarias', () => {
    const caso = { tipo: 'gift', cantidad: 1, precio: 1, copago: 0 } as const;
    for (const cantidad of [0, -1, 1.5, Infinity, NaN]) {
      expect(compararCanje({ ...caso, cantidad })).toBeNull();
    }
    expect(compararCanje({ ...caso, copago: -1 })).toBeNull();
    expect(compararCanje({ ...caso, precio: NaN })).toBeNull();
    expect(compararCanje({ ...caso, referencia: 0 })).toBeNull();
    expect(valorarSaldo(100, Infinity)).toBeNull();
  });
});
