import { describe, it, expect } from 'vitest';
import {
  calculateFiniquito,
  calcularAntiguedadExacta,
  finiquitoToResults,
  type FiniquitoInput,
} from '../finiquito';
import { INDEMNIZACION, UF } from '@/lib/values/constants';

describe('calculateFiniquito', () => {
  const inputBase: FiniquitoInput = {
    ultimoSueldo: 1000000,
    añosTrabajados: 5,
    mesesTrabajados: 6,
    diasVacacionesPendientes: 5,
    causaTermino: 'despido',
    tieneGratificacion: true,
  };

  describe('indemnización por años de servicio', () => {
    it('debería calcular indemnización para despido', () => {
      const result = calculateFiniquito(inputBase);
      expect(result.indemnizacion).toBe(5000000);
    });

    it('no debería pagar indemnización por renuncia', () => {
      const input = { ...inputBase, causaTermino: 'renuncia' as const };
      const result = calculateFiniquito(input);
      expect(result.indemnizacion).toBe(0);
    });

    it('no debería pagar indemnización por mutuo acuerdo', () => {
      const input = { ...inputBase, causaTermino: 'mutuo_acuerdo' as const };
      const result = calculateFiniquito(input);
      expect(result.indemnizacion).toBe(0);
    });

    it('debería aplicar tope de 11 años', () => {
      const input = { ...inputBase, añosTrabajados: 15 };
      const result = calculateFiniquito(input);
      expect(result.indemnizacion).toBe(11000000);
      expect(result.desglose.añosIndemnizacion).toBe(11);
    });
  });

  describe('vacaciones proporcionales', () => {
    it('debería calcular vacaciones proporcionales', () => {
      const result = calculateFiniquito(inputBase);
      expect(result.vacacionesProporcionales).toBeGreaterThan(0);
    });

    it('debería manejar meses trabajados 0', () => {
      const input = { ...inputBase, añosTrabajados: 0, mesesTrabajados: 0 };
      const result = calculateFiniquito(input);
      expect(result.vacacionesProporcionales).toBe(166667);
    });

    it('debería manejar sin días pendientes', () => {
      const input = { ...inputBase, diasVacacionesPendientes: 0 };
      const result = calculateFiniquito(input);
      expect(result.vacacionesProporcionales).toBeGreaterThan(0);
    });
  });

  describe('gratificación proporcional', () => {
    it('debería calcular gratificación cuando tieneGratificacion es true', () => {
      const result = calculateFiniquito(inputBase);
      expect(result.gratificacionProporcional).toBeGreaterThan(0);
    });

    it('no debería pagar gratificación cuando tieneGratificacion es false', () => {
      const input = { ...inputBase, tieneGratificacion: false };
      const result = calculateFiniquito(input);
      expect(result.gratificacionProporcional).toBe(0);
    });
  });

  describe('total finiquito', () => {
    it('debería sumar todos los componentes', () => {
      const result = calculateFiniquito(inputBase);
      const suma =
        result.indemnizacion +
        result.vacacionesProporcionales +
        result.gratificacionProporcional;
      expect(result.totalFiniquito).toBe(suma);
      expect(result.totalFiniquitoBruto).toBe(suma);
      expect(result.totalLiquidoARecibir).toBe(suma);
      expect(result.descuentoAporteEmpleadorAfc).toBe(0);
    });

    it('debería incluir el último sueldo en el resultado', () => {
      const result = calculateFiniquito(inputBase);
      expect(result.ultimoSueldo).toBe(1000000);
    });
  });

  describe('desglose', () => {
    it('debería incluir años de indemnización en desglose', () => {
      const result = calculateFiniquito(inputBase);
      expect(result.desglose.añosIndemnizacion).toBe(5);
    });

    it('debería incluir días de vacaciones en desglose', () => {
      const result = calculateFiniquito(inputBase);
      expect(result.desglose.diasVacaciones).toBeGreaterThan(0);
    });

    it('debería incluir meses de gratificación en desglose', () => {
      const result = calculateFiniquito(inputBase);
      expect(result.desglose.mesesGratificacion).toBe(6);
    });
  });

  describe('casos edge', () => {
    it('debería manejar sueldo 0', () => {
      const input = { ...inputBase, ultimoSueldo: 0 };
      const result = calculateFiniquito(input);
      expect(result.totalFiniquito).toBe(0);
    });

    it('debería manejar años trabajados 0', () => {
      const input = { ...inputBase, añosTrabajados: 0, causaTermino: 'renuncia' as const };
      const result = calculateFiniquito(input);
      expect(result.indemnizacion).toBe(0);
      expect(result.totalFiniquito).toBeGreaterThan(0);
    });
  });

  describe('golden: aviso previo y Art. 168', () => {
    it('sin aviso previo opt-in no suma mes extra', () => {
      const sin = calculateFiniquito({
        ...inputBase,
        causaTermino: 'necesidades_empresa',
        incluyeAvisoPrevio: false,
      });
      const con = calculateFiniquito({
        ...inputBase,
        causaTermino: 'necesidades_empresa',
        incluyeAvisoPrevio: true,
      });
      expect(sin.indemnizacionAvisoPrevio).toBe(0);
      expect(con.indemnizacionAvisoPrevio).toBe(1_000_000);
      expect(con.totalFiniquito - sin.totalFiniquito).toBe(1_000_000);
    });

    it('recargo 50% Art. 168 es la mitad de la indemnización por años', () => {
      const r = calculateFiniquito({
        ...inputBase,
        causaTermino: 'despido',
        incluyeAvisoPrevio: false,
        recargoArt168Pct: 50,
        tieneGratificacion: false,
        diasVacacionesPendientes: 0,
        mesesTrabajados: 0,
      });
      expect(r.indemnizacion).toBe(5_000_000);
      expect(r.multaArt168).toBe(2_500_000);
      expect(r.recargoArt168Pct).toBe(50);
    });

    it('vacaciones años anteriores: N días × sueldo/30', () => {
      const r = calculateFiniquito({
        ultimoSueldo: 900_000,
        añosTrabajados: 0,
        mesesTrabajados: 0,
        causaTermino: 'renuncia',
        tieneGratificacion: false,
        vacacionesAniosAnteriores: 10,
      });
      expect(r.vacacionesPendientesAniosAnteriores).toBe(Math.round((900_000 / 30) * 10));
    });
  });

  describe('aviso previo: tope 90 UF (Art. 172 inciso final)', () => {
    const topeMensual = INDEMNIZACION.tope_uf_mensual * UF.valor;

    it('sueldo bajo el tope: paga el sueldo completo', () => {
      const sueldo = Math.floor(topeMensual / 2);
      const r = calculateFiniquito({
        ...inputBase,
        ultimoSueldo: sueldo,
        causaTermino: 'necesidades_empresa',
        incluyeAvisoPrevio: true,
      });
      expect(r.indemnizacionAvisoPrevio).toBe(sueldo);
    });

    it('sueldo sobre el tope: paga máximo 90 UF', () => {
      const r = calculateFiniquito({
        ...inputBase,
        ultimoSueldo: Math.ceil(topeMensual * 2),
        causaTermino: 'necesidades_empresa',
        incluyeAvisoPrevio: true,
      });
      expect(r.indemnizacionAvisoPrevio).toBe(Math.round(topeMensual));
      expect(r.tope90UFAplicado).toBe(true);
    });
  });

  describe('fracción superior a 6 meses (Art. 163 inc. 2 CdT)', () => {
    const base: FiniquitoInput = {
      ultimoSueldo: 1000000,
      añosTrabajados: 3,
      mesesTrabajados: 0,
      causaTermino: 'necesidades_empresa',
      tieneGratificacion: false,
    };

    it('3 años y 7 meses cuentan como 4 años', () => {
      const r = calculateFiniquito({ ...base, mesesTrabajados: 7 });
      expect(r.desglose.añosIndemnizacion).toBe(4);
      expect(r.indemnizacion).toBe(4000000);
    });

    it('3 años y 6 meses cuentan como 3 años', () => {
      const r = calculateFiniquito({ ...base, mesesTrabajados: 6 });
      expect(r.desglose.añosIndemnizacion).toBe(3);
      expect(r.indemnizacion).toBe(3000000);
    });

    it('con menos de 1 año no hay indemnización por la fracción', () => {
      const r = calculateFiniquito({ ...base, añosTrabajados: 0, mesesTrabajados: 8 });
      expect(r.desglose.añosIndemnizacion).toBe(0);
      expect(r.indemnizacion).toBe(0);
    });

    it('con años con decimales aplica el art. 163 y no suma los meses otra vez', () => {
      const r = calculateFiniquito({ ...base, añosTrabajados: 1.5, mesesTrabajados: 7 });
      expect(r.desglose.añosIndemnizacion).toBe(1);
      expect(r.indemnizacion).toBe(1000000);
    });

    it('años con decimales: 1,8 → 2; 0,9 → 0; 2,5 → 2; 11,9 → 11 (tope después)', () => {
      expect(calculateFiniquito({ ...base, añosTrabajados: 1.8 }).desglose.añosIndemnizacion).toBe(2);
      expect(calculateFiniquito({ ...base, añosTrabajados: 0.9 }).desglose.añosIndemnizacion).toBe(0);
      expect(calculateFiniquito({ ...base, añosTrabajados: 0.9 }).indemnizacion).toBe(0);
      expect(calculateFiniquito({ ...base, añosTrabajados: 2.5 }).desglose.añosIndemnizacion).toBe(2);
      expect(calculateFiniquito({ ...base, añosTrabajados: 11.9 }).desglose.añosIndemnizacion).toBe(11);
    });

    it('la fracción se suma antes del tope de 11 años', () => {
      const r = calculateFiniquito({ ...base, añosTrabajados: 10, mesesTrabajados: 7 });
      expect(r.desglose.añosIndemnizacion).toBe(INDEMNIZACION.tope_años);
      const r2 = calculateFiniquito({ ...base, añosTrabajados: 11, mesesTrabajados: 7 });
      expect(r2.desglose.añosIndemnizacion).toBe(INDEMNIZACION.tope_años);
    });
  });
});

describe('feriado proporcional en días corridos con fecha de término (DT w3-article-60200)', () => {
  const casoVigia: FiniquitoInput = {
    ultimoSueldo: 800_000,
    añosTrabajados: 3,
    mesesTrabajados: 4,
    causaTermino: 'necesidades_empresa',
    incluyeAvisoPrevio: true,
    tieneGratificacion: false,
  };

  it('término el 20-10-2026 con 4 meses: 5 días hábiles = 7 días corridos = $186.667', () => {
    const r = calculateFiniquito({ ...casoVigia, fechaTermino: '2026-10-20' });
    expect(r.desglose.diasVacaciones).toBe(7);
    expect(r.desglose.feriadoEnDiasCorridos).toBe(true);
    expect(r.vacacionesProporcionales).toBe(186_667);
    expect(r.indemnizacion).toBe(2_400_000);
    expect(r.indemnizacionAvisoPrevio).toBe(800_000);
    expect(r.totalFiniquito).toBe(3_386_667);
  });

  it('sin fecha de término la función pura paga días hábiles sin proyectar ($133.333)', () => {
    const r = calculateFiniquito(casoVigia);
    expect(r.desglose.feriadoEnDiasCorridos).toBe(false);
    expect(r.desglose.diasVacaciones).toBe(5);
    expect(r.vacacionesProporcionales).toBe(133_333);
  });

  it('una fecha inválida se trata como sin fecha', () => {
    const r = calculateFiniquito({ ...casoVigia, fechaTermino: '20-10-2026' });
    expect(r.vacacionesProporcionales).toBe(133_333);
    const imposible = calculateFiniquito({ ...casoVigia, fechaTermino: '2026-02-30' });
    expect(imposible.desglose.feriadoEnDiasCorridos).toBe(false);
    expect(imposible.vacacionesProporcionales).toBe(133_333);
  });

  it('suma también un feriado nacional: término el 30-10-2026, 4 meses', () => {
    const r = calculateFiniquito({ ...casoVigia, fechaTermino: '2026-10-30' });
    expect(r.desglose.diasVacaciones).toBe(7);
    expect(r.vacacionesProporcionales).toBe(186_667);
  });
});

describe('Finiquito 2.0 — fechas exactas, zona extrema, renta variable 3m y descuento AFC', () => {
  it('fechas exactas: 3 años y exactamente 6 meses (<= 6m) cuenta como 3 años', () => {
    const ant = calcularAntiguedadExacta('2023-03-01', '2026-09-01');
    expect(ant).toEqual({ anios: 3, meses: 6, dias: 0 });

    const r = calculateFiniquito({
      ultimoSueldo: 1_000_000,
      fechaIngreso: '2023-03-01',
      fechaTermino: '2026-09-01',
      causaTermino: 'necesidades_empresa',
      tieneGratificacion: false,
    });
    expect(r.desglose.calculadoPorFechasExactas).toBe(true);
    expect(r.desglose.añosIndemnizacion).toBe(3);
    expect(r.indemnizacion).toBe(3_000_000);
    // 6 meses × 1,25 = 7,5 días hábiles proporcionales
    expect(r.desglose.diasVacacionesHabiles).toBe(7.5);
    expect(r.desglose.feriadoEnDiasCorridos).toBe(true);
  });

  it('fechas exactas: 3 años, 6 meses y 1 día (> 6m) cuenta como 4 años (Art. 163)', () => {
    const r = calculateFiniquito({
      ultimoSueldo: 1_000_000,
      fechaIngreso: '2023-03-01',
      fechaTermino: '2026-09-02',
      causaTermino: 'necesidades_empresa',
      tieneGratificacion: false,
    });
    expect(r.desglose.añosIndemnizacion).toBe(4);
    expect(r.indemnizacion).toBe(4_000_000);
  });

  it('fechas exactas: contrato desde 14-ago-1981 aplica tope 11 años; anterior no tiene tope', () => {
    const conTope = calculateFiniquito({
      ultimoSueldo: 1_000_000,
      fechaIngreso: '2010-01-01',
      fechaTermino: '2026-06-01',
      causaTermino: 'necesidades_empresa',
      tieneGratificacion: false,
    });
    expect(conTope.desglose.tope11AniosAplicable).toBe(true);
    expect(conTope.desglose.añosIndemnizacion).toBe(11);
    expect(conTope.indemnizacion).toBe(11_000_000);

    const sinTope = calculateFiniquito({
      ultimoSueldo: 1_000_000,
      fechaIngreso: '1980-06-01',
      fechaTermino: '1996-06-01', // 16 años
      causaTermino: 'necesidades_empresa',
      tieneGratificacion: false,
    });
    expect(sinTope.desglose.tope11AniosAplicable).toBe(false);
    expect(sinTope.desglose.añosIndemnizacion).toBe(16);
    expect(sinTope.indemnizacion).toBe(16_000_000);
  });

  it('zona extrema (Art. 67 CdT): devenga 20 días hábiles anuales en vez de 15', () => {
    const normal = calculateFiniquito({
      ultimoSueldo: 900_000,
      añosTrabajados: 2,
      mesesTrabajados: 6,
      causaTermino: 'renuncia',
      tieneGratificacion: false,
      zonaExtrema: false,
    });
    const extrema = calculateFiniquito({
      ultimoSueldo: 900_000,
      añosTrabajados: 2,
      mesesTrabajados: 6,
      causaTermino: 'renuncia',
      tieneGratificacion: false,
      zonaExtrema: true,
    });
    // 6 meses normal: 7,5 días × $30.000 = $225.000
    // 6 meses zona extrema: 10 días × $30.000 = $300.000
    expect(normal.diasFeriadoAnuales).toBe(15);
    expect(normal.desglose.diasVacacionesHabiles).toBe(7.5);
    expect(normal.vacacionesProporcionales).toBe(225_000);

    expect(extrema.zonaExtrema).toBe(true);
    expect(extrema.diasFeriadoAnuales).toBe(20);
    expect(extrema.desglose.diasVacacionesHabiles).toBe(10);
    expect(extrema.vacacionesProporcionales).toBe(300_000);
  });

  it('renta variable 3 meses (Art. 172 CdT): promedia últimas 3 remuneraciones y respeta tope 90 UF', () => {
    // Promedio bajo tope 90 UF: ($1.000.000 + $1.400.000 + $1.200.000) / 3 = $1.200.000
    const bajoTope = calculateFiniquito({
      ultimoSueldo: 900_000,
      remuneracionMes1: 1_000_000,
      remuneracionMes2: 1_400_000,
      remuneracionMes3: 1_200_000,
      añosTrabajados: 4,
      mesesTrabajados: 0,
      causaTermino: 'necesidades_empresa',
      tieneGratificacion: false,
      valorUF: 40_000,
    });
    expect(bajoTope.promedioRentaVariable3m).toBe(1_200_000);
    expect(bajoTope.tope90UFAplicado).toBe(false);
    expect(bajoTope.indemnizacion).toBe(4_800_000);

    // Promedio sobre tope 90 UF ($40.000 × 90 = $3.600.000): ($4.000.000 + $4.500.000 + $5.000.000)/3 = $4.500.000
    const sobreTope = calculateFiniquito({
      ultimoSueldo: 4_000_000,
      remuneracionMes1: 4_000_000,
      remuneracionMes2: 4_500_000,
      remuneracionMes3: 5_000_000,
      añosTrabajados: 3,
      mesesTrabajados: 0,
      causaTermino: 'necesidades_empresa',
      tieneGratificacion: false,
      valorUF: 40_000,
    });
    expect(sobreTope.promedioRentaVariable3m).toBe(4_500_000);
    expect(sobreTope.tope90UFAplicado).toBe(true);
    expect(sobreTope.baseIndemnizacionTopeada).toBe(3_600_000);
    expect(sobreTope.indemnizacion).toBe(10_800_000);
  });

  it('descuento aporte empleador AFC (Art. 13 Ley 19.728): aplica SOLO en Art. 161 con tope indemnización', () => {
    // Caso 1: Art. 161 (necesidades_empresa), aporte AFC menor que indemnización
    const r161 = calculateFiniquito({
      ultimoSueldo: 1_000_000,
      añosTrabajados: 4,
      mesesTrabajados: 0,
      causaTermino: 'necesidades_empresa',
      tieneGratificacion: false,
      diasVacacionesPendientes: 6, // 6 × $33.333,33 = $200.000
      aporteEmpleadorAfc: 850_000,
    });
    expect(r161.indemnizacion).toBe(4_000_000);
    expect(r161.totalFiniquitoBruto).toBe(4_200_000);
    expect(r161.descuentoAporteEmpleadorAfc).toBe(850_000);
    expect(r161.totalLiquidoARecibir).toBe(3_350_000);
    expect(r161.totalFiniquito).toBe(3_350_000);

    const rows = finiquitoToResults(r161);
    expect(rows[0].label).toBe('Total líquido a recibir');
    expect(rows[0].value).toBe(3_350_000);
    expect(rows[1].label).toContain('Finiquito bruto');
    expect(rows[1].value).toBe(4_200_000);
    expect(rows[2].label).toContain('Descuento aporte empleador AFC');
    expect(rows[2].value).toBe(850_000);

    // Caso 2: Aporte AFC supera la indemnización → tope = indemnización (nunca toca vacaciones ni queda negativo)
    const rTope = calculateFiniquito({
      ultimoSueldo: 1_000_000,
      añosTrabajados: 1,
      mesesTrabajados: 0,
      causaTermino: 'necesidades_empresa',
      tieneGratificacion: false,
      diasVacacionesPendientes: 6, // $200.000
      aporteEmpleadorAfc: 2_500_000,
    });
    expect(rTope.indemnizacion).toBe(1_000_000);
    expect(rTope.descuentoAporteEmpleadorAfc).toBe(1_000_000);
    expect(rTope.totalLiquidoARecibir).toBe(200_000);

    // Caso 3: Renuncia, mutuo acuerdo o despido genérico → descuento AFC = 0
    for (const causal of ['renuncia', 'mutuo_acuerdo', 'vencimiento_plazo', 'despido'] as const) {
      const rOtro = calculateFiniquito({
        ultimoSueldo: 1_000_000,
        añosTrabajados: 4,
        mesesTrabajados: 0,
        causaTermino: causal,
        tieneGratificacion: false,
        diasVacacionesPendientes: 6,
        aporteEmpleadorAfc: 850_000,
      });
      expect(rOtro.descuentoAporteEmpleadorAfc).toBe(0);
      expect(rOtro.totalLiquidoARecibir).toBe(rOtro.totalFiniquitoBruto);
    }
  });
});

it('ajusta el aniversario al último día de febrero sin generar días negativos', () => {
  expect(calcularAntiguedadExacta('2025-08-31', '2027-02-28')).toEqual({ anios: 1, meses: 6, dias: 0 });
  expect(calcularAntiguedadExacta('2025-08-31', '2027-03-01')).toEqual({ anios: 1, meses: 6, dias: 1 });
});

it('normaliza valores no finitos de ultimoSueldo', () => {
  const calcular = (ultimoSueldo: number) =>
    calculateFiniquito({ ultimoSueldo, causaTermino: 'renuncia' });
  expect(calcular(NaN)).toEqual(calcular(0));
  expect(calcular(Infinity)).toEqual(calcular(0));
});
