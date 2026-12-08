import { describe, expect, it } from 'vitest';
import {
  FONDOS_CONCURSABLES_2027,
  getFondoBySlug,
  normalizarTextoFondo,
} from '@/data/fondos-concursables-2027';
import {
  calcularCofinanciamientoFondo,
  evaluarElegibilidadFondos,
  formatearResumenFondos,
  type PerfilPostulante,
} from '@/lib/fondos/elegibilidad';

const PERFIL_BASE: PerfilPostulante = {
  tipoPostulante: 'persona_sin_inicio',
  genero: 'masculino',
  tramoRsh: 70,
  antiguedadMeses: 0,
  tieneVentas: false,
  ventasAnualesUF: 0,
  tieneInnovacion: false,
  esDeudorAlimentos: false,
  tieneDeudasMorosas: false,
};

describe('Catálogo FONDOS_CONCURSABLES_2027', () => {
  it('contiene exactamente los 16 fondos concursables con slugs únicos y seoTitle <= 45 caracteres', () => {
    expect(FONDOS_CONCURSABLES_2027).toHaveLength(16);
    const slugs = new Set(FONDOS_CONCURSABLES_2027.map((f) => f.slug));
    expect(slugs.size).toBe(16);

    for (const fondo of FONDOS_CONCURSABLES_2027) {
      expect(fondo.seoTitle.length).toBeLessThanOrEqual(45);
      expect(fondo.requisitos.length).toBeGreaterThanOrEqual(4);
      expect(fondo.pasosPostulacion.length).toBeGreaterThanOrEqual(4);
      expect(fondo.faq.length).toBeGreaterThanOrEqual(3);
      expect(fondo.fuentes.length).toBeGreaterThanOrEqual(2);
      expect(getFondoBySlug(fondo.slug)).toBeDefined();
    }
  });

  it('normaliza acentos y mayúsculas para búsqueda', () => {
    expect(normalizarTextoFondo('Innova Región CORFO')).toBe('innova region corfo');
  });
});

describe('evaluarElegibilidadFondos', () => {
  it('clasifica a una mujer sin 1ª categoría, RSH 40%, sin ventas y con innovación', () => {
    const res = evaluarElegibilidadFondos({
      ...PERFIL_BASE,
      genero: 'femenino',
      tramoRsh: 40,
      tieneInnovacion: true,
    });

    expect(res.bloqueoGeneral).toBe(false);
    expect(res.evaluaciones).toHaveLength(16);
    expect(res.resumen.califica + res.resumen.revisar + res.resumen.noCalifica).toBe(16);

    const porSlug = new Map(res.evaluaciones.map((e) => [e.fondo.slug, e]));
    expect(porSlug.get('capital-semilla-sercotec')?.estado).toBe('califica');
    expect(porSlug.get('capital-abeja-sercotec')?.estado).toBe('califica');
    expect(porSlug.get('emprendamos-semilla-fosis')?.estado).toBe('califica');
    expect(porSlug.get('emprendamos-fosis')?.estado).toBe('revisar');

    const inicia = porSlug.get('semilla-inicia-corfo');
    expect(inicia?.estado).toBe('califica');
    expect(inicia?.aplicaBonusFemenino).toBe(true);
    expect(inicia?.montoMaxAplicableClp).toBe(17_000_000);
    expect(inicia?.cofinanciamientoAplicablePct).toBe(85);

    expect(porSlug.get('crece-sercotec')?.estado).toBe('no_califica');
    expect(porSlug.get('semilla-expande-corfo')?.estado).toBe('no_califica');
    expect(porSlug.get('fndr-8-por-ciento')?.estado).toBe('no_califica');
  });

  it('excluye a hombres de Capital Abeja y a RSH > 60% de FOSIS', () => {
    const res = evaluarElegibilidadFondos({
      ...PERFIL_BASE,
      genero: 'masculino',
      tramoRsh: 80,
      tieneInnovacion: false,
    });
    const porSlug = new Map(res.evaluaciones.map((e) => [e.fondo.slug, e]));

    expect(porSlug.get('capital-semilla-sercotec')?.estado).toBe('califica');
    expect(porSlug.get('capital-abeja-sercotec')?.estado).toBe('no_califica');
    expect(porSlug.get('emprendamos-semilla-fosis')?.estado).toBe('no_califica');
    expect(porSlug.get('emprendamos-fosis')?.estado).toBe('no_califica');
    expect(porSlug.get('semilla-inicia-corfo')?.estado).toBe('revisar');
  });

  it('clasifica correctamente una pyme joven formalizada (<18 meses) con ventas e innovación', () => {
    const res = evaluarElegibilidadFondos({
      tipoPostulante: 'pyme_formalizada',
      genero: 'femenino',
      tramoRsh: 80,
      antiguedadMeses: 12,
      tieneVentas: true,
      ventasAnualesUF: 800,
      tieneInnovacion: true,
      esDeudorAlimentos: false,
      tieneDeudasMorosas: false,
    });
    const porSlug = new Map(res.evaluaciones.map((e) => [e.fondo.slug, e]));

    expect(porSlug.get('capital-semilla-sercotec')?.estado).toBe('no_califica');
    expect(porSlug.get('capital-abeja-sercotec')?.estado).toBe('no_califica');
    expect(porSlug.get('semilla-inicia-corfo')?.estado).toBe('no_califica'); // ya tiene ventas
    expect(porSlug.get('crece-sercotec')?.estado).toBe('califica');
    expect(porSlug.get('digitaliza-tu-pyme-sercotec')?.estado).toBe('califica');
    expect(porSlug.get('mejora-negocios-sercotec')?.estado).toBe('califica');
    expect(porSlug.get('almacenes-de-chile-sercotec')?.estado).toBe('revisar');
    expect(porSlug.get('semilla-expande-corfo')?.estado).toBe('califica');
    expect(porSlug.get('innova-region-corfo')?.estado).toBe('califica');
    expect(porSlug.get('activa-inversion-corfo')?.estado).toBe('califica');
    expect(porSlug.get('garantia-fogain-corfo')?.estado).toBe('califica');
    expect(porSlug.get('crea-y-valida-corfo')?.estado).toBe('no_califica'); // < 24 meses
  });

  it('habilita Crea y Valida para empresa >= 24 meses y descarta Semilla Expande por ventas > $80M', () => {
    const res = evaluarElegibilidadFondos({
      tipoPostulante: 'pyme_formalizada',
      genero: 'masculino',
      tramoRsh: 100,
      antiguedadMeses: 30,
      tieneVentas: true,
      ventasAnualesUF: 5_000,
      tieneInnovacion: true,
      esDeudorAlimentos: false,
    });
    const porSlug = new Map(res.evaluaciones.map((e) => [e.fondo.slug, e]));

    expect(porSlug.get('crea-y-valida-corfo')?.estado).toBe('califica');
    expect(porSlug.get('semilla-expande-corfo')?.estado).toBe('no_califica');
    expect(porSlug.get('crece-sercotec')?.estado).toBe('califica');
  });

  it('clasifica a una organización social sin fines de lucro solo en Fondo Social y FNDR 8%', () => {
    const res = evaluarElegibilidadFondos({
      ...PERFIL_BASE,
      tipoPostulante: 'organizacion_social',
    });
    const porSlug = new Map(res.evaluaciones.map((e) => [e.fondo.slug, e]));

    expect(porSlug.get('fondo-social-presidente-republica')?.estado).toBe('califica');
    expect(porSlug.get('fndr-8-por-ciento')?.estado).toBe('califica');
    expect(res.resumen.califica).toBe(2);
    expect(res.resumen.noCalifica).toBe(14);
  });

  it('activa bloqueo general si existe deuda en Registro Nacional de Deudores de Alimentos', () => {
    const res = evaluarElegibilidadFondos({
      ...PERFIL_BASE,
      genero: 'femenino',
      tramoRsh: 40,
      esDeudorAlimentos: true,
    });

    expect(res.bloqueoGeneral).toBe(true);
    expect(res.alertasGlobales.length).toBeGreaterThanOrEqual(1);
    expect(res.resumen.califica).toBe(0);

    const semilla = res.evaluaciones.find((e) => e.fondo.slug === 'capital-semilla-sercotec');
    expect(semilla?.estado).toBe('no_califica');
    expect(semilla?.alertas[0]).toContain('Ley 21.389');
  });

  it('bloquea fondos SERCOTEC y CORFO si registra deudas tributarias/laborales morosas', () => {
    const res = evaluarElegibilidadFondos({
      tipoPostulante: 'pyme_formalizada',
      genero: 'otro',
      tramoRsh: 90,
      antiguedadMeses: 24,
      tieneVentas: true,
      ventasAnualesUF: 1_000,
      tieneInnovacion: true,
      esDeudorAlimentos: false,
      tieneDeudasMorosas: true,
    });

    expect(res.bloqueoGeneral).toBe(true);
    const sercotecYCorfo = res.evaluaciones.filter(
      (e) => e.fondo.institucion === 'SERCOTEC' || e.fondo.institucion === 'CORFO',
    );
    for (const item of sercotecYCorfo) {
      expect(item.estado).toBe('no_califica');
    }
  });
});

describe('calcularCofinanciamientoFondo', () => {
  it('calcula exacto Capital Semilla SERCOTEC ($3.500.000 netos + 3% aporte + 19% IVA)', () => {
    const r = calcularCofinanciamientoFondo({
      fondoSlug: 'capital-semilla-sercotec',
      montoSolicitadoClp: 3_500_000,
    });

    expect(r.subsidioEstatalClp).toBe(3_500_000);
    expect(r.excedeTope).toBe(false);
    expect(r.aportePropioPct).toBe(3);
    expect(r.aportePropioClp).toBe(105_000);
    expect(r.totalNetoProyectoClp).toBe(3_605_000);
    expect(r.tasaIvaPct).toBe(19);
    expect(r.ivaEstimadoClp).toBe(684_950);
    expect(r.desembolsoBolsilloClp).toBe(789_950);
    expect(r.totalBrutoProyectoClp).toBe(4_289_950);
  });

  it('ajusta al tope cuando se solicita sobre el máximo en SERCOTEC', () => {
    const r = calcularCofinanciamientoFondo({
      fondoSlug: 'capital-abeja-sercotec',
      montoSolicitadoClp: 5_000_000,
    });

    expect(r.excedeTope).toBe(true);
    expect(r.subsidioEstatalClp).toBe(3_500_000);
    expect(r.desembolsoBolsilloClp).toBe(789_950);
  });

  it('calcula CORFO Semilla Inicia estándar (75% / $15M) y con liderazgo femenino (85% / $17M)', () => {
    const normal = calcularCofinanciamientoFondo({
      fondoSlug: 'semilla-inicia-corfo',
      montoSolicitadoClp: 15_000_000,
      liderazgoFemenino: false,
      porcentajeComprasAfectasIva: 100,
    });
    expect(normal.subsidioEstatalClp).toBe(15_000_000);
    expect(normal.cofinanciamientoEstatalPct).toBe(75);
    expect(normal.aportePropioPct).toBe(25);
    expect(normal.totalNetoProyectoClp).toBe(20_000_000);
    expect(normal.aportePropioClp).toBe(5_000_000);
    expect(normal.ivaEstimadoClp).toBe(3_800_000);
    expect(normal.desembolsoBolsilloClp).toBe(8_800_000);

    const femenino = calcularCofinanciamientoFondo({
      fondoSlug: 'semilla-inicia-corfo',
      montoSolicitadoClp: 17_000_000,
      liderazgoFemenino: true,
      porcentajeComprasAfectasIva: 50,
    });
    expect(femenino.aplicaBonusFemenino).toBe(true);
    expect(femenino.subsidioEstatalClp).toBe(17_000_000);
    expect(femenino.cofinanciamientoEstatalPct).toBe(85);
    expect(femenino.aportePropioPct).toBe(15);
    expect(femenino.totalNetoProyectoClp).toBe(20_000_000);
    expect(femenino.aportePropioClp).toBe(3_000_000);
    // 50% de $20M = $10M afecto a IVA -> 19% = $1.900.000
    expect(femenino.ivaEstimadoClp).toBe(1_900_000);
    expect(femenino.desembolsoBolsilloClp).toBe(4_900_000);
  });

  it('calcula FOSIS Emprendamos Semilla sin aporte propio y con IVA incluido', () => {
    const r = calcularCofinanciamientoFondo({
      fondoSlug: 'emprendamos-semilla-fosis',
      montoSolicitadoClp: 500_000,
    });
    expect(r.subsidioEstatalClp).toBe(500_000);
    expect(r.aportePropioClp).toBe(0);
    expect(r.ivaEstimadoClp).toBe(0);
    expect(r.desembolsoBolsilloClp).toBe(0);
    expect(r.totalBrutoProyectoClp).toBe(500_000);
  });

  it('identifica Garantía FOGAIN como aval crediticio y no subsidio en efectivo', () => {
    const r = calcularCofinanciamientoFondo({
      fondoSlug: 'garantia-fogain-corfo',
      montoSolicitadoClp: 30_000_000,
    });
    expect(r.esGarantiaCrediticia).toBe(true);
    expect(r.subsidioEstatalClp).toBe(0);
    expect(r.totalNetoProyectoClp).toBe(30_000_000);
  });

  it('valida slug inexistente y montos negativos', () => {
    expect(() =>
      calcularCofinanciamientoFondo({ fondoSlug: 'fondo-inexistente', montoSolicitadoClp: 1000 }),
    ).toThrow();
    expect(() =>
      calcularCofinanciamientoFondo({
        fondoSlug: 'capital-semilla-sercotec',
        montoSolicitadoClp: -100,
      }),
    ).toThrow();
    expect(() =>
      calcularCofinanciamientoFondo({
        fondoSlug: 'capital-semilla-sercotec',
        montoSolicitadoClp: Number.NaN,
      }),
    ).toThrow();
  });

  it('maneja monto 0 y sanitiza NaN o valores fuera de rango en IVA y aporte propio', () => {
    const cero = calcularCofinanciamientoFondo({
      fondoSlug: 'capital-semilla-sercotec',
      montoSolicitadoClp: 0,
    });
    expect(cero.subsidioEstatalClp).toBe(0);
    expect(cero.aportePropioClp).toBe(0);
    expect(cero.ivaEstimadoClp).toBe(0);
    expect(cero.desembolsoBolsilloClp).toBe(0);

    const conNaN = calcularCofinanciamientoFondo({
      fondoSlug: 'semilla-inicia-corfo',
      montoSolicitadoClp: 15_000_000,
      porcentajeComprasAfectasIva: Number.NaN,
      aportePropioPctPersonalizado: Number.NaN,
    });
    expect(conNaN.porcentajeComprasAfectasIva).toBe(100);
    expect(Number.isFinite(conNaN.ivaEstimadoClp)).toBe(true);
    expect(Number.isFinite(conNaN.desembolsoBolsilloClp)).toBe(true);
    expect(conNaN.aportePropioPct).toBe(25);
    expect(conNaN.ivaEstimadoClp).toBe(3_800_000);

    const fueraRango = calcularCofinanciamientoFondo({
      fondoSlug: 'crece-sercotec',
      montoSolicitadoClp: 5_000_000,
      porcentajeComprasAfectasIva: -10,
      aportePropioPctPersonalizado: 0,
    });
    expect(fueraRango.porcentajeComprasAfectasIva).toBe(0);
    expect(fueraRango.ivaEstimadoClp).toBe(0);
    expect(fueraRango.aportePropioPct).toBe(2);

    const sobre100 = calcularCofinanciamientoFondo({
      fondoSlug: 'crece-sercotec',
      montoSolicitadoClp: 5_000_000,
      porcentajeComprasAfectasIva: 150,
      aportePropioPctPersonalizado: 150,
    });
    expect(sobre100.porcentajeComprasAfectasIva).toBe(100);
    expect(sobre100.aportePropioPct).toBe(100);
  });
});

describe('Sanitización de perfil en evaluarElegibilidadFondos', () => {
  it('degrada NaN en tramoRsh a 100% y normaliza antiguedadMeses/ventasAnualesUF negativos', () => {
    const res = evaluarElegibilidadFondos({
      ...PERFIL_BASE,
      tipoPostulante: 'pyme_formalizada',
      tramoRsh: Number.NaN as unknown as 40,
      antiguedadMeses: -12,
      ventasAnualesUF: -500,
      tieneVentas: false,
    });

    const fosis = res.evaluaciones.find((e) => e.fondo.slug === 'emprendamos-fosis');
    expect(fosis?.estado).toBe('no_califica');
    expect(res.evaluaciones).toHaveLength(16);
  });
});

describe('formatearResumenFondos', () => {
  it('genera texto plano legible con fondos calificados y desglose financiero', () => {
    const evaluacion = evaluarElegibilidadFondos({
      ...PERFIL_BASE,
      genero: 'femenino',
      tramoRsh: 40,
    });
    const calculo = calcularCofinanciamientoFondo({
      fondoSlug: 'capital-abeja-sercotec',
      montoSolicitadoClp: 3_500_000,
    });
    const texto = formatearResumenFondos(evaluacion, calculo);

    expect(texto).toContain('Capital Abeja Emprende (SERCOTEC)');
    expect(texto).toContain('$3.500.000');
    expect(texto).toContain('$789.950');
    expect(texto).not.toContain('undefined');
    expect(texto).not.toContain('NaN');
  });
});
