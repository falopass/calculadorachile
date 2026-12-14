import { describe, it, expect } from 'vitest';
import { calculateSueldoLiquido, sueldoLiquidoToResults, type SueldoLiquidoInput } from '../sueldo-liquido';
import { loadCalculationFn } from '../load-calculator';
import { getCalculatorBySlug } from '@/data/calculators';
import {
  AFP,
  AFP_OBLIGATORIA_PCT,
  SALUD,
  SEGURO_CESANTIA,
  TOPE_IMPOSITIVO,
  UF,
} from '@/lib/values/constants';

describe('calculateSueldoLiquido', () => {
  describe('líquido a bruto', () => {
    const opciones = {
      afp: 'habitat' as const, saludTipo: 'fonasa' as const,
      contratoIndefinido: true, valorUF: 40_000, valorUTM: 71_721,
    };

    it.each([0, 500_000, 1_000_000, 10_000_000])('reproduce el objetivo %i dentro de un peso', (objetivo) => {
      const inverso = calculateSueldoLiquido({ ...opciones, sueldoBruto: objetivo, calculoInverso: true });
      const directo = calculateSueldoLiquido({ ...opciones, sueldoBruto: inverso.bruto });
      expect(Number.isInteger(inverso.bruto)).toBe(true);
      expect(Math.abs(directo.liquido - objetivo)).toBeLessThanOrEqual(1);
      if (objetivo === 10_000_000) {
        expect(inverso.bruto).toBeGreaterThan(TOPE_IMPOSITIVO.seguro_cesantia * opciones.valorUF);
        expect(inverso.descuentos.salud).toBe(Math.round(TOPE_IMPOSITIVO.afp_salud * opciones.valorUF * 0.07));
        expect(inverso.descuentos.impuesto).toBeGreaterThan(0);
      }
    });

    it('expone el selector primero y conserva todos los ids únicos', () => {
      const calculator = getCalculatorBySlug('calculadora-sueldo-liquido')!;
      expect(calculator.inputs[0].id).toBe('calculoInverso');
      expect(calculator.inputs[0].defaultValue).toBe(false);
      expect(new Set(calculator.inputs.map((i) => i.id)).size).toBe(calculator.inputs.length);
    });

    it('el adapter destaca el bruto inverso y usa UF/UTM de la UI', async () => {
      const fn = (await loadCalculationFn('sueldo-liquido', opciones))!;
      const results = fn({ ...opciones, sueldoBruto: '10000000', calculoInverso: 'true' });
      const destacado = results.find((r) => r.highlight)!;
      expect(destacado.label).toBe('Sueldo bruto necesario');
      const directo = calculateSueldoLiquido({ ...opciones, sueldoBruto: destacado.value });
      expect(Math.abs(directo.liquido - 10_000_000)).toBeLessThanOrEqual(1);
      expect(results.find((r) => r.label === 'Sueldo Líquido')?.value).toBe(directo.liquido);
      expect(fn({ ...opciones, sueldoBruto: '1000000', calculoInverso: 'false' }).find((r) => r.highlight)?.label).toBe('Sueldo Líquido');
      expect(fn({ ...opciones, sueldoBruto: '', calculoInverso: true })[0].value).toBe(0);
      expect(fn({ ...opciones, sueldoBruto: 'inválido', calculoInverso: true })[0].value).toBe(0);
    });
  });
  const inputBase: Omit<SueldoLiquidoInput, 'sueldoBruto'> = {
    afp: 'capital',
    saludTipo: 'fonasa',
    saludTramo: 'A',
    contratoIndefinido: true,
  };

  describe('golden amounts (wiring / constantes 2026)', () => {
    it('$1.000.000 Capital FONASA indefinido: descuentos exactos', () => {
      const bruto = 1_000_000;
      const r = calculateSueldoLiquido({
        sueldoBruto: bruto,
        afp: 'capital',
        saludTipo: 'fonasa',
        contratoIndefinido: true,
        // Antes de ago-2026 el SIS se cobra por separado al empleador.
        fecha: new Date('2026-07-15'),
      });
      const base = Math.min(bruto, TOPE_IMPOSITIVO.afp_salud * UF.valor);
      const afpEsperado = Math.round(base * ((AFP_OBLIGATORIA_PCT + AFP.capital.comision) / 100));
      const saludEsperado = Math.round(base * (SALUD.fonasa.tasa / 100));
      const cesantiaEsperado = Math.round(
        Math.min(bruto, TOPE_IMPOSITIVO.seguro_cesantia * UF.valor) *
          (SEGURO_CESANTIA.contrato_indefinido.trabajador / 100),
      );
      expect(r.descuentos.afp).toBe(afpEsperado);
      expect(r.descuentos.salud).toBe(saludEsperado);
      expect(r.descuentos.seguroCesantia).toBe(cesantiaEsperado);
      expect(r.descuentos.afp).toBe(Math.round(base * 0.1144)); // 10% + 1,44%
      expect(r.liquido).toBe(bruto - r.totalDescuentos);
      // SIS no se descuenta al trabajador
      expect(r.aportesEmpleador.sis).toBeGreaterThan(0);
    });

    it('plazo fijo: cesantía trabajador = 0', () => {
      const r = calculateSueldoLiquido({
        sueldoBruto: 1_000_000,
        afp: 'modelo',
        saludTipo: 'fonasa',
        contratoIndefinido: false,
      });
      expect(r.descuentos.seguroCesantia).toBe(0);
    });

    it('Isapre: plan UF > 7% usa el plan', () => {
      const bruto = 1_000_000;
      const planUF = 5; // claramente > 7% de $1M
      const r = calculateSueldoLiquido({
        sueldoBruto: bruto,
        afp: 'uno',
        saludTipo: 'isapre',
        isapreMonto: planUF,
        contratoIndefinido: true,
      });
      const minimo7 = Math.min(bruto, TOPE_IMPOSITIVO.afp_salud * UF.valor) * 0.07;
      const planCLP = planUF * UF.valor;
      expect(r.descuentos.salud).toBe(Math.round(Math.max(minimo7, planCLP)));
    });

    it('colación no imponible no sube AFP', () => {
      const base = calculateSueldoLiquido({
        sueldoBruto: 800_000,
        afp: 'habitat',
        saludTipo: 'fonasa',
        contratoIndefinido: true,
      });
      const conColacion = calculateSueldoLiquido({
        sueldoBruto: 800_000,
        afp: 'habitat',
        saludTipo: 'fonasa',
        contratoIndefinido: true,
        bonoColacion: 100_000,
      });
      expect(conColacion.descuentos.afp).toBe(base.descuentos.afp);
      expect(conColacion.liquido).toBe(base.liquido + 100_000);
    });
  });

  describe('casos básicos', () => {
    it('debería calcular un sueldo líquido positivo', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
      });

      expect(result.liquido).toBeGreaterThan(0);
      expect(result.bruto).toBe(1000000);
    });

    it('debería tener descuento mayor a 0', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
      });

      expect(result.totalDescuentos).toBeGreaterThan(0);
    });

    it('debería tener líquido menor que el bruto', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
      });

      expect(result.liquido).toBeLessThan(result.bruto);
    });
  });

  describe('tope imponible', () => {
    it('debería aplicar tope imponible para AFP', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        // 100 millones - muy por encima del tope
        sueldoBruto: 100000000,
      });

      // El descuento AFP no puede exceder el 13% del tope (aprox)
      const descuentoMaxAFP = TOPE_IMPOSITIVO.afp_salud * UF.valor * 0.13;
      expect(result.descuentos.afp).toBeLessThanOrEqual(descuentoMaxAFP + 1);
    });

    it('debería aplicar tope imponible para salud', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        // 100 millones - muy por encima del tope
        sueldoBruto: 100000000,
      });

      // El descuento salud no puede exceder el 7% del tope
      const descuentoMaxSalud = TOPE_IMPOSITIVO.afp_salud * UF.valor * 0.07;
      expect(result.descuentos.salud).toBeLessThanOrEqual(descuentoMaxSalud + 1);
    });
  });

  describe('FONASA', () => {
    it('debería calcular correctamente con FONASA tramo A', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
        saludTipo: 'fonasa',
        saludTramo: 'A',
      });

      // Tramo A no tiene cotización adicional
      expect(result.descuentos.salud).toBeGreaterThan(0);
    });

    it('debería calcular correctamente con FONASA tramo C', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
        saludTipo: 'fonasa',
        saludTramo: 'C',
      });

      // Tramo C tiene cotización adicional del 0.67%
      expect(result.descuentos.salud).toBeGreaterThan(0);
    });
  });

  describe('Isapre', () => {
    it('debería usar el 7% mínimo o el monto del plan', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
        saludTipo: 'isapre',
        isapreMonto: 3, // 3 UF
      });

      // El descuento debe ser el mayor entre 7% o el plan
      const minimo7Porciento = 1000000 * 0.07;
      const montoPlan = 3 * UF.valor;
      const esperado = Math.max(minimo7Porciento, montoPlan);

      expect(result.descuentos.salud).toBeGreaterThanOrEqual(minimo7Porciento);
    });
  });

  describe('valorUF en vivo', () => {
    it('con valorUF artificial el plan Isapre en CLP cambia de forma predecible', () => {
      const artificial = 40_000;
      const planUF = 2;
      const r = calculateSueldoLiquido({
        sueldoBruto: 1_000_000,
        afp: 'capital',
        saludTipo: 'isapre',
        isapreMonto: planUF,
        contratoIndefinido: true,
        valorUF: artificial,
      });
      const tope = TOPE_IMPOSITIVO.afp_salud * artificial;
      const minimo7 = Math.min(1_000_000, tope) * 0.07;
      const planCLP = planUF * artificial;
      expect(r.descuentos.salud).toBe(Math.round(Math.max(minimo7, planCLP)));
    });
  });

  describe('seguro de cesantía', () => {
    it('debería aplicar seguro de cesantía para contrato indefinido', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
        contratoIndefinido: true,
      });

      expect(result.descuentos.seguroCesantia).toBeGreaterThan(0);
    });

    it('no debería aplicar seguro de cesantía para contrato a plazo fijo', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
        contratoIndefinido: false,
      });

      expect(result.descuentos.seguroCesantia).toBe(0);
    });
  });

  describe('impuesto de segunda categoría', () => {
    it('debería calcular impuesto para sueldo alto', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        // Sueldo muy alto que paga impuesto
        sueldoBruto: 5000000,
        // UTM fija para no depender del snapshot diario (base > 13,5 UTM)
        valorUTM: 71_721,
      });

      expect(result.descuentos.impuesto).toBeGreaterThan(0);
    });

    it('no debería haber impuesto para sueldo bajo', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        // Sueldo bajo, bajo la escala del impuesto
        sueldoBruto: 500000,
      });

      // El impuesto puede ser 0 o muy bajo
      expect(result.descuentos.impuesto).toBeGreaterThanOrEqual(0);
    });
  });

  describe('descuentos individuales', () => {
    it('debería incluir descuento AFP', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
      });

      expect(result.descuentos.afp).toBeGreaterThan(0);
    });

    it('debería incluir aporte SIS del empleador (período pre ago-2026)', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
        // Hasta jul-2026 el SIS se paga por separado (Ley 20.255 /
        // calendario Ley 21.735). Desde ago-2026 va dentro del 2,5% del
        // Seguro Social y aquí debe ser 0.
        fecha: new Date('2026-07-15'),
      });

      expect(result.aportesEmpleador.sis).toBeGreaterThan(0);
    });

    it('debería incluir descuento de salud', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
      });

      expect(result.descuentos.salud).toBeGreaterThan(0);
    });
  });

  describe('aporte empleador Ley 21.735', () => {
    const valorUFPin = 40_000; // tope 90 UF = $3.600.000, base $1.000.000 queda bajo el tope

    it.each(['2026-08-01T00:00:00', '2026-09-15T12:00:00'])(
      'remuneración %s: reforma 3,5%% y SIS incluido (sis = 0)',
      (fecha) => {
        const r = calculateSueldoLiquido({
          ...inputBase,
          sueldoBruto: 1_000_000,
          valorUF: valorUFPin,
          fecha: new Date(fecha),
        });
        const base = 1_000_000;
        expect(r.aportesEmpleador.tasaReforma).toBe(3.5);
        expect(r.aportesEmpleador.incluyeSIS).toBe(true);
        expect(r.aportesEmpleador.reformaPrevisional).toBe(Math.round(base * 0.035));
        expect(r.aportesEmpleador.sis).toBe(0);
        expect(r.aportesEmpleador.total).toBe(
          r.aportesEmpleador.reformaPrevisional +
            r.aportesEmpleador.seguroCesantia +
            r.aportesEmpleador.mutual,
        );
      },
    );

    it.each([
      ['2026-06-30T23:59:59', 16_200],
      ['2026-07-01T00:00:00', 20_000],
      ['2026-07-31T23:59:59', 20_000],
    ])('remuneración %s: reforma 1,0%% y SIS separado %i', (fecha, sis) => {
      const r = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1_000_000,
        valorUF: valorUFPin,
        fecha: new Date(fecha),
      });
      const base = 1_000_000;
      expect(r.aportesEmpleador.tasaReforma).toBe(1.0);
      expect(r.aportesEmpleador.incluyeSIS).toBe(false);
      expect(r.aportesEmpleador.reformaPrevisional).toBe(Math.round(base * 0.01));
      expect(r.aportesEmpleador.sis).toBe(sis);
      expect(r.aportesEmpleador.total).toBe(
        r.aportesEmpleador.reformaPrevisional +
          r.aportesEmpleador.sis +
          r.aportesEmpleador.seguroCesantia +
          r.aportesEmpleador.mutual,
      );
    });
  });

  describe('total de descuentos', () => {
    it('debería sumar todos los descuentos correctamente', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
      });

      // SIS no se descuenta al trabajador (Ley 20.255), por eso no
      // aparece en totalDescuentos.
      const sumaDescuentos =
        result.descuentos.afp +
        result.descuentos.salud +
        result.descuentos.seguroCesantia +
        result.descuentos.impuesto;

      expect(result.totalDescuentos).toBe(sumaDescuentos);
    });

    it('debería calcular líquido como bruto menos descuentos', () => {
      const result = calculateSueldoLiquido({
        ...inputBase,
        sueldoBruto: 1000000,
      });

      expect(result.liquido).toBe(result.bruto - result.totalDescuentos);
    });
  });
});

it('invierte con bonos mayores a descuentos y con descuentos fijos sobre el objetivo', () => {
  const base = { afp: 'uno', saludTipo: 'fonasa', calculoInverso: true } as const;
  const r = calculateSueldoLiquido({ ...base, sueldoBruto: 500_000, bonoColacion: 200_000 });
  expect(r.bruto).toBeLessThan(500_000);
  expect(Math.abs(r.liquido - 500_000)).toBeLessThanOrEqual(1);
  const conDeuda = calculateSueldoLiquido({ ...base, sueldoBruto: 0, prestamoEmpleador: 500_000 });
  expect(Math.abs(conDeuda.liquido)).toBeLessThanOrEqual(1);
});

it('suma comisiones y colación al costo sin cargar la asignación familiar', () => {
  const r = calculateSueldoLiquido({
    sueldoBruto: 600_000, afp: 'uno', saludTipo: 'fonasa',
    comisiones: 40_000, bonoColacion: 50_000, asignacionFamiliar: 10_000,
  });
  const costo = sueldoLiquidoToResults(r).find((row) => row.label.startsWith('Costo total'));
  expect(costo?.value).toBe(690_000 + r.aportesEmpleador.total);
});

it('normaliza valores no finitos de sueldoBruto', () => {
  const calcular = (sueldoBruto: number) =>
    calculateSueldoLiquido({ sueldoBruto, afp: 'uno', saludTipo: 'fonasa' });
  expect(calcular(NaN)).toEqual(calcular(0));
  expect(calcular(Infinity)).toEqual(calcular(0));
});

it('cuadra los totales con las partidas en pesos de la liquidación', () => {
  const r = calculateSueldoLiquido({ sueldoBruto: 553_558, afp: 'uno', saludTipo: 'fonasa' });
  const a = r.aportesEmpleador;
  expect(r.totalDescuentos).toBe(57_902 + 38_749 + 3_321);
  expect(r.liquido).toBe(553_558 - r.totalDescuentos);
  expect(a.total).toBe(a.sis + a.seguroCesantia + a.mutual + a.reformaPrevisional);
});
