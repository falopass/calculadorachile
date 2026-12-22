import { describe, expect, it } from 'vitest';
import { simularBonoNinez } from '../bono-ninez-subsidios';
import { simularCuentaLuz, VARIACION_LUZ, type RegionLuz } from '../cuentas-luz-2027';
import { simularReajuste } from '../reajuste-sector-publico';
import { PLUXEE_2027, simularSalaCuna } from '../sala-cuna-universal';

describe('Reajuste en trámite y pagos únicos', () => {
  it('aplica ambas etapas sobre el sueldo vigente, con y sin diferencia de IPC', () => {
    expect(simularReajuste(1_000_000, 800_000)).toMatchObject({
      diciembre: 1_023_000,
      septiembreSinClausula: 1_046_529,
      septiembrePct: 2.54,
      septiembre: 1_048_984,
      alzaMensual: 48_984,
    });
  });

  it('distingue cada corte líquido inclusivo y el tope bruto', () => {
    expect(simularReajuste(1_350_000, 1_007_361).especial).toBe(180_000);
    expect(simularReajuste(1_350_000, 1_007_362)).toMatchObject({
      especial: 90_000, navidad: 74_481, vacaciones: 118_109,
    });
    expect(simularReajuste(1_400_000, 1_109_276).vacaciones).toBe(118_109);
    expect(simularReajuste(1_400_000, 1_109_277)).toMatchObject({
      navidad: 39_399, vacaciones: 59_054,
    });
    expect(simularReajuste(3_673_343, 2_800_000).especial).toBe(90_000);
    expect(simularReajuste(3_673_344, 2_800_000)).toMatchObject({
      especial: 0, navidad: 0, vacaciones: 0,
    });
  });

  it('incrementa los tres límites de zona en $54.825', () => {
    expect(simularReajuste(1_400_000, 1_062_186, true).especial).toBe(180_000);
    expect(simularReajuste(1_400_000, 1_062_187, true).especial).toBe(90_000);
    expect(simularReajuste(1_500_000, 1_164_101, true).navidad).toBe(74_481);
    expect(simularReajuste(1_500_000, 1_164_102, true).navidad).toBe(39_399);
    expect(simularReajuste(3_728_168, 2_900_000, true).vacaciones).toBe(59_054);
    expect(simularReajuste(3_728_169, 2_900_000, true).vacaciones).toBe(0);
  });

  it('no asigna bonos sin una renta válida', () => {
    for (const base of [0, -1, NaN, Infinity]) {
      expect(simularReajuste(base, base)).toMatchObject({ septiembre: 0, especial: 0 });
    }
    expect(simularReajuste(800_000, 900_000).valido).toBe(false);
    expect(simularReajuste(800_000, 0).navidad).toBe(0);
  });
});

describe('Propuesta de apoyo a la niñez', () => {
  it('reemplaza la base si la cesantía supera seis meses y separa los otros beneficios', () => {
    expect(simularBonoNinez(2, false, 80).total).toBe(100_000);
    expect(simularBonoNinez(2, true, 80, 20_000)).toMatchObject({
      total: 200_000, porHijo: 100_000, marzoBase2026: 133_668,
      sufMensual: 45_202, sejMensual: 20_000,
    });
  });

  it('distingue exclusión, falta de datos y ausencia de cargas', () => {
    expect(simularBonoNinez(1, true, 81).total).toBe(0);
    expect(simularBonoNinez(3, false, null)).toMatchObject({ total: null, potencial: 150_000 });
    expect(simularBonoNinez(1, false, 0, -1)).toMatchObject({ total: null, sejMensual: null });
    expect(simularBonoNinez(1.8, false, 40).total).toBe(50_000);
    for (const hijos of [0, -3, NaN, Infinity]) {
      expect(simularBonoNinez(hijos, true, 40).total).toBe(0);
    }
  });
});

describe('Cuenta de enero de 2027', () => {
  it('reproduce las 16 variaciones y el promedio nacional sobre $100.000', () => {
    const boletas: Record<RegionLuz, number> = {
      'Promedio nacional': 95_600,
      'Arica y Parinacota': 90_100,
      Tarapacá: 92_700,
      Antofagasta: 89_000,
      Atacama: 89_800,
      Coquimbo: 91_600,
      Valparaíso: 91_500,
      Metropolitana: 96_000,
      'O’Higgins': 97_300,
      Maule: 96_500,
      Ñuble: 95_400,
      Biobío: 96_000,
      'La Araucanía': 95_600,
      'Los Ríos': 106_000,
      'Los Lagos': 104_700,
      Aysén: 96_900,
      Magallanes: 102_400,
    };
    expect(Object.keys(VARIACION_LUZ)).toHaveLength(17);
    for (const region of Object.keys(boletas) as RegionLuz[]) {
      expect(simularCuentaLuz(region, { cuenta: 100_000 }).enero).toBe(boletas[region]);
    }
  });

  it('usa el costo efectivo por kWh y mantiene el subsidio separado de enero', () => {
    expect(simularCuentaLuz('Los Lagos', { kwh: 200, costoEfectivoKwh: 250 }, 3)).toMatchObject({
      actual: 50_000, enero: 52_350, diferencia: 2_350, diferenciaAnual: 28_200,
      cuota: 3_946, conCuota: 48_404, subsidioSemestral: 23_676,
    });
    expect(simularCuentaLuz('Maule', { cuenta: 50_000 }, 1).cuota).toBe(3_036);
    expect(simularCuentaLuz('Maule', { cuenta: 50_000 }, 2).cuota).toBe(3_946);
    expect(simularCuentaLuz('Maule', { cuenta: 1_000 }, 4)).toMatchObject({
      cuota: 5_465, conCuota: 0, diferenciaAnual: -420,
    });
    expect(simularCuentaLuz('Maule', { cuenta: 100 }).enero).toBe(97);
  });

  it('evita consumos negativos y descuentos sin integrantes', () => {
    expect(simularCuentaLuz('Ñuble', { cuenta: -1 }, -1)).toMatchObject({ enero: 0, cuota: 0 });
    expect(simularCuentaLuz('Ñuble', { kwh: -2, costoEfectivoKwh: -3 }).enero).toBe(0);
    expect(simularCuentaLuz('Ñuble', { cuenta: NaN }).enero).toBe(0);
  });
});

describe('Sala cuna y Fondo', () => {
  const datos = {
    ...PLUXEE_2027,
    edadMeses: 12,
    aporteMensual: 400_000,
    aporteMatricula: 0,
    imponible: 1_000_000,
    suplemento: 'ninguno' as const,
  };

  it('considera una matrícula y hasta doce meses, sin sumar la cotización al ahorro', () => {
    expect(simularSalaCuna(datos)).toMatchObject({
      costoAnual: 6_847_015, copago: 132_162, ahorroAnual: 4_800_000,
      gastoAnual: 2_047_015, cotizacion: 3_000,
    });
    expect(simularSalaCuna({ ...datos, edadMeses: 0 }).meses).toBe(12);
    expect(simularSalaCuna({ ...datos, edadMeses: 23 }).ahorroAnual).toBe(400_000);
    expect(simularSalaCuna({ ...datos, edadMeses: 24 })).toMatchObject({
      costoAnual: 0, ahorroAnual: 0, cotizacion: 3_000,
    });
  });

  it('aplica el tope de 1,15 por separado para cada aporte y limita al costo real', () => {
    expect(simularSalaCuna({ ...datos, suplemento: 'hasta40', aporteMatricula: 300_000 }))
      .toMatchObject({ adicional: 30_000, ahorroMatricula: 322_500, ahorroAnual: 5_482_500 });
    expect(simularSalaCuna({ ...datos, suplemento: 'hasta60', mensualidad: 420_000 }))
      .toMatchObject({ adicional: 6_000, copago: 14_000 });
    expect(simularSalaCuna({ ...datos, aporteMensual: 600_000, aporteMatricula: 500_000 }))
      .toMatchObject({ copago: 0, gastoAnual: 0 });
  });

  it('no genera aportes ni costos negativos', () => {
    expect(simularSalaCuna({ ...datos, edadMeses: -1 }).meses).toBe(0);
    expect(simularSalaCuna({ ...datos, aporteMensual: -1, imponible: -1, suplemento: 'hasta40' }))
      .toMatchObject({ adicional: 0, ahorroMensual: 0, cotizacion: 0 });
    expect(simularSalaCuna({ ...datos, mensualidad: -1, matricula: NaN }).costoAnual).toBe(0);
  });
});
