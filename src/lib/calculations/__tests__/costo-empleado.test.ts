import { describe, expect, it } from 'vitest';
import { AFP, INGRESO_MINIMO } from '@/lib/values/constants';
import { calculateCostoEmpleado } from '../costo-empleado';
import { loadCalculationFn } from '../load-calculator';
import { calculators } from '@/data/calculators';

const baseInput = {
  sueldoBruto: 1_000_000,
  afp: 'habitat' as keyof typeof AFP,
  saludTipo: 'fonasa' as const,
  contratoIndefinido: true,
  agregarGratificacion: false,
  periodoCotizacion: 'hasta_julio_2026' as const,
};

describe('calculateCostoEmpleado', () => {
  it('el selector conserva el valor legado y expone julio y agosto 2027 por separado', () => {
    const periodo = calculators
      .find((calculator) => calculator.id === 'costo-empleado-pyme')!
      .inputs.find((input) => input.id === 'periodoCotizacion')!;
    expect(periodo.defaultValue).toBe('desde_agosto_2026');
    expect(periodo.options).toEqual([
      { value: 'hasta_julio_2026', label: 'Agosto 2025–junio 2026: 1% + SIS 1,62%' },
      { value: 'julio_2026', label: 'Julio 2026: 1% + SIS 2,00%' },
      { value: 'desde_agosto_2026', label: 'Desde agosto 2026: 3,5% total con SIS incluido' },
      { value: 'desde_agosto_2027', label: 'Desde agosto 2027: 4,25% total con SIS incluido' },
    ]);
  });

  it.each([
    ['hasta_julio_2026', 16_200],
    ['julio_2026', 20_000],
    ['desde_agosto_2026', 0],
    ['desde_agosto_2027', 0],
  ])('el adapter respeta el SIS del período %s', async (periodoCotizacion, sis) => {
    const calculate = await loadCalculationFn('costo-empleado-pyme');
    const results = calculate!({ ...baseInput, periodoCotizacion });
    expect(results.find((result) => result.label === 'SIS separado')?.value).toBe(sis);
  });

  it('sin remuneración no cobra SIS ni reforma', () => {
    const result = calculateCostoEmpleado({ ...baseInput, sueldoBruto: 0 });
    expect(result.aportesEmpleador.sisSeparado).toBe(0);
    expect(result.aportesEmpleador.pensionReforma).toBe(0);
    expect(result.costoTotalMensual).toBe(0);
  });

  it.each([
    ['hasta_julio_2026', 10_000, 16_200],
    ['julio_2026', 10_000, 20_000],
    ['desde_agosto_2026', 35_000, 0],
    ['desde_agosto_2027', 42_500, 0],
  ] as const)('%s aplica reforma %s y SIS separado %s', (periodoCotizacion, reforma, sis) => {
    const result = calculateCostoEmpleado({
      ...baseInput,
      periodoCotizacion,
    });
    expect(result.periodoCotizacion).toBe(periodoCotizacion);
    expect(result.aportesEmpleador.pensionReforma).toBe(reforma);
    expect(result.aportesEmpleador.sisSeparado).toBe(sis);
  });

  it('no suma AFP ni salud del trabajador al costo del empleador', () => {
    const result = calculateCostoEmpleado(baseInput);
    const aportes = Object.values(result.aportesEmpleador).reduce((a, b) => a + b, 0);
    expect(result.costoTotalMensual).toBe(result.totalHaberesImponibles + aportes);
    expect(result.descuentosTrabajador.salud).toBe(70_000);
  });

  it('contrato a plazo no descuenta cesantía al trabajador y empleador aporta 3%', () => {
    const result = calculateCostoEmpleado({ ...baseInput, contratoIndefinido: false });
    expect(result.descuentosTrabajador.seguroCesantia).toBe(0);
    expect(result.aportesEmpleador.seguroCesantia).toBe(30_000);
  });

  it('gratificación del artículo 50 respeta el tope mensual', () => {
    const result = calculateCostoEmpleado({
      ...baseInput,
      sueldoBruto: 3_000_000,
      agregarGratificacion: true,
    });
    expect(result.gratificacion).toBe(Math.round((INGRESO_MINIMO.mensual * 4.75) / 12));
  });

  it('el período desde agosto aumenta el costo sin duplicar componentes', () => {
    const antes = calculateCostoEmpleado({ ...baseInput, periodoCotizacion: 'julio_2026' });
    const despues = calculateCostoEmpleado({
      ...baseInput,
      periodoCotizacion: 'desde_agosto_2026',
    });
    expect(despues.costoTotalMensual).toBeGreaterThan(antes.costoTotalMensual);
    expect(despues.costoTotalMensual - antes.costoTotalMensual).toBe(5_000);
  });

  it('desde agosto de 2027 aplica 4,25% total con SIS incluido (Ley 21.735)', () => {
    const r = calculateCostoEmpleado({
      ...baseInput,
      periodoCotizacion: 'desde_agosto_2027',
    });
    expect(r.aportesEmpleador.pensionReforma).toBe(42_500);
    expect(r.aportesEmpleador.sisSeparado).toBe(0);
    expect(r.periodoCotizacion).toBe('desde_agosto_2027');
  });
});

describe('calculateCostoEmpleado — topes imponibles (auditoría 2026-12)', () => {
  const valorUF = 40_000; // 90 UF = $3.600.000; 135,2 UF = $5.408.000

  it('cotizaciones del empleador y del trabajador se calculan sobre el tope, no sobre el total', () => {
    const r = calculateCostoEmpleado({
      ...baseInput,
      sueldoBruto: 10_000_000,
      periodoCotizacion: 'desde_agosto_2026',
      valorUF,
    });
    expect(r.aportesEmpleador.pensionReforma).toBe(Math.round(3_600_000 * 0.035));
    expect(r.aportesEmpleador.mutual).toBe(Math.round(3_600_000 * 0.0095));
    expect(r.aportesEmpleador.seguroCesantia).toBe(Math.round(5_408_000 * 0.024));
    expect(r.descuentosTrabajador.salud).toBe(252_000);
    expect(r.descuentosTrabajador.seguroCesantia).toBe(Math.round(5_408_000 * 0.006));
    const aportes = Object.values(r.aportesEmpleador).reduce((a, b) => a + b, 0);
    expect(r.costoTotalMensual).toBe(10_000_000 + aportes);
  });

  it('bajo el tope el resultado no cambia', () => {
    const conUF = calculateCostoEmpleado({ ...baseInput, valorUF });
    const sinUF = calculateCostoEmpleado(baseInput);
    expect(conUF.costoTotalMensual).toBe(sinUF.costoTotalMensual);
  });

  it('sueldo NaN/Infinity → costo 0 sin NaN', () => {
    for (const sueldoBruto of [Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(calculateCostoEmpleado({ ...baseInput, sueldoBruto }).costoTotalMensual).toBe(0);
    }
  });
});
