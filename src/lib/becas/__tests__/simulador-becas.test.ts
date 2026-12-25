import { describe, expect, it } from 'vitest';
import {
  BECAS_ESTADO_2027,
  getBecaBySlug,
} from '@/data/becas-estado-2027';
import {
  CONSTANTES_BECAS_2027,
  calcularBecaAnid2027,
  calcularBrechaArancelBeca,
  calcularEquivalenciaBprUtm,
  evaluarBecasEstado2027,
  formatearResumenBecas2027,
  type PerfilBecas2027,
} from '@/lib/becas/simulador-becas';
import { UTM } from '@/lib/values/constants';

const PERFIL_BASE_PREGRADO: PerfilBecas2027 = {
  nivel: 'pregrado_universidad',
  tramoRsh: 60,
  promedioNotas: 6.0,
  puntajePaes: 620,
  acreditaConadi: false,
  esCruch: true,
  adscritaGratuidad: true,
  tieneBprMedia: false,
  postulaPedagogia: false,
};

describe('Catálogo BECAS_ESTADO_2027', () => {
  it('contiene exactamente 14 fichas programáticas con slugs únicos y seoTitle <= 60 caracteres', () => {
    expect(BECAS_ESTADO_2027).toHaveLength(14);
    const slugs = new Set(BECAS_ESTADO_2027.map((b) => b.slug));
    expect(slugs.size).toBe(14);

    for (const beca of BECAS_ESTADO_2027) {
      // ≤ 60: si con « | CalculaChile» supera 60, buildPageMetadata lo emite absolute.
      expect(beca.seoTitle.length, `seoTitle muy largo en ${beca.slug}`).toBeLessThanOrEqual(60);
      if (beca.ogDescription) expect(beca.ogDescription.length, beca.slug).toBeLessThanOrEqual(120);
      expect(beca.faq.length).toBeGreaterThanOrEqual(3);
      expect(beca.fuentes.length).toBeGreaterThanOrEqual(2);
      expect(getBecaBySlug(beca.slug)?.slug).toBe(beca.slug);
    }
    expect(getBecaBySlug('slug-inexistente')).toBeUndefined();
  });
});

describe('calcularEquivalenciaBprUtm', () => {
  it('calcula 6,2 UTM en Media y 12,4 UTM en Superior usando UTM.valor por defecto', () => {
    const res = calcularEquivalenciaBprUtm();
    expect(res.valorUtm).toBe(UTM.valor);
    expect(res.mediaAnualClp).toBe(Math.round(6.2 * UTM.valor));
    expect(res.superiorAnualClp).toBe(Math.round(12.4 * UTM.valor));
    expect(res.mediaCuotaMensual10Clp).toBe(Math.round(res.mediaAnualClp / 10));
    expect(res.superiorCuotaMensual10Clp).toBe(Math.round(res.superiorAnualClp / 10));
  });

  it('permite simular con un valor UTM personalizado', () => {
    const res = calcularEquivalenciaBprUtm(70_000);
    expect(res.mediaAnualClp).toBe(434_000);
    expect(res.superiorAnualClp).toBe(868_000);
    expect(res.superiorCuotaMensual10Clp).toBe(86_800);
  });
});

describe('evaluarBecasEstado2027', () => {
  it('clasifica correctamente a estudiante de Enseñanza Media con RSH 40% y nota 6,2', () => {
    const res = evaluarBecasEstado2027({
      nivel: 'media',
      tramoRsh: 40,
      promedioNotas: 6.2,
      puntajePaes: 0,
      acreditaConadi: false,
      esCruch: false,
      adscritaGratuidad: false,
      tieneBprMedia: false,
      postulaPedagogia: false,
    });

    const bpr = res.evaluaciones.find((e) => e.slug === 'beca-presidente-de-la-republica');
    const indigena = res.evaluaciones.find((e) => e.slug === 'beca-indigena-junaeb');
    const gratuidad = res.evaluaciones.find((e) => e.slug === 'gratuidad-2027');
    const tne = res.evaluaciones.find((e) => e.slug === 'tne-2027-revalidacion');

    expect(bpr?.estado).toBe('califica');
    expect(bpr?.montoEstimadoAnualClp).toBe(Math.round(6.2 * UTM.valor));
    expect(tne?.estado).toBe('califica');
    expect(indigena?.estado).toBe('no_califica');
    expect(gratuidad?.estado).toBe('no_califica');
  });

  it('alerta en Educación Superior que BPR y BMES no tienen postulación nueva', () => {
    const res = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      tieneBprMedia: false,
      esRenovanteBmes: false,
    });

    const bpr = res.evaluaciones.find((e) => e.slug === 'beca-presidente-de-la-republica');
    const bmes = res.evaluaciones.find((e) => e.slug === 'beca-mantencion-educacion-superior');
    expect(bpr?.estado).toBe('no_califica');
    expect(bpr?.alertas.some((a) => a.toLowerCase().includes('solo renovación'))).toBe(true);
    expect(bmes?.estado).toBe('no_califica');
    expect(bmes?.alertas.some((a) => a.toLowerCase().includes('sin postulaciones nuevas'))).toBe(
      true,
    );
  });

  it('habilita renovación de BPR Superior cuando viene con BPR de Media, nota >= 5,0 y PAES >= 485', () => {
    const res = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      tramoRsh: 40,
      tieneBprMedia: true,
      promedioNotas: 5.4,
      puntajePaes: 520,
    });

    const bpr = res.evaluaciones.find((e) => e.slug === 'beca-presidente-de-la-republica');
    expect(bpr?.estado).toBe('califica');
    expect(bpr?.montoEstimadoAnualClp).toBe(Math.round(12.4 * UTM.valor));

    // Si PAES es inferior a 485 al ingresar a universidad, no califica
    const resPaesBajo = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      tieneBprMedia: true,
      promedioNotas: 5.4,
      puntajePaes: 450,
    });
    const bprBajo = resPaesBajo.evaluaciones.find(
      (e) => e.slug === 'beca-presidente-de-la-republica',
    );
    expect(bprBajo?.estado).toBe('no_califica');
  });

  it('aplica el tramo RSH de renovación de la BPR: 40% desde 2023 y 70% para becados hasta 2022', () => {
    const estado = (tramoRsh: PerfilBecas2027['tramoRsh']) =>
      evaluarBecasEstado2027({
        ...PERFIL_BASE_PREGRADO,
        tieneBprMedia: true,
        promedioNotas: 5.4,
        puntajePaes: 520,
        tramoRsh,
      }).evaluaciones.find((e) => e.slug === 'beca-presidente-de-la-republica')?.estado;

    expect(estado(40)).toBe('califica');
    expect(estado(50)).toBe('revisar');
    expect(estado(70)).toBe('revisar');
    expect(estado(80)).toBe('no_califica');
  });

  it('informa los $65.000 y el cierre del 12 de marzo en la Beca Práctica Técnico Profesional', () => {
    const practica = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      nivel: 'media',
      egresadoEmtpPractica: true,
    }).evaluaciones.find((e) => e.slug === 'beca-practica-tecnico-profesional');

    expect(practica?.estado).toBe('califica');
    expect(practica?.montoEstimadoAnualClp).toBe(65_000);
    expect(practica?.alertas.some((a) => a.includes('12 de marzo de 2027'))).toBe(true);
    expect(getBecaBySlug('beca-practica-tecnico-profesional')?.ventana2027).toContain('12 de marzo');
  });

  it('evalúa Beca Indígena según CONADI, RSH 60%, ampliación 70% para renovar en todos los niveles y 80% Rapa Nui', () => {
    const resPost = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      tramoRsh: 60,
      promedioNotas: 4.8,
      acreditaConadi: true,
    });
    const biPost = resPost.evaluaciones.find((e) => e.slug === 'beca-indigena-junaeb');
    expect(biPost?.estado).toBe('califica');
    expect(biPost?.montoEstimadoAnualClp).toBe(CONSTANTES_BECAS_2027.indigena.superiorAnualClp);

    const resRenov70 = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      tramoRsh: 70,
      promedioNotas: 4.8,
      acreditaConadi: true,
    });
    expect(
      resRenov70.evaluaciones.find((e) => e.slug === 'beca-indigena-junaeb')?.estado,
    ).toBe('revisar');

    const resRenovMedia70 = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      nivel: 'media',
      tramoRsh: 70,
      promedioNotas: 5.4,
      acreditaConadi: true,
    });
    expect(
      resRenovMedia70.evaluaciones.find((e) => e.slug === 'beca-indigena-junaeb')?.estado,
    ).toBe('revisar');

    const resRapaNui = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      tramoRsh: 80,
      promedioNotas: 5.0,
      acreditaConadi: true,
      esRapaNui: true,
    });
    expect(
      resRapaNui.evaluaciones.find((e) => e.slug === 'beca-indigena-junaeb')?.estado,
    ).toBe('califica');

    // Alerta de matiz 5,0 primer año cuando promedio superior está entre 4,5 y 4,9
    expect(biPost?.alertas.some((a) => a.includes('5,0'))).toBe(true);
  });

  it('emite alerta crítica de formulario separado cuando postula a Pedagogía (BVP) en universidad y la excluye en IP/CFT', () => {
    const res = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      tramoRsh: 100,
      puntajePaes: 680,
      postulaPedagogia: true,
    });

    const bvp = res.evaluaciones.find((e) => e.slug === 'beca-vocacion-de-profesor-2027');
    expect(bvp?.estado).toBe('califica');
    expect(bvp?.alertas.some((a) => a.toLowerCase().includes('formulario separado'))).toBe(true);
    expect(res.alertasGlobales.some((a) => a.toLowerCase().includes('vocación de profesor'))).toBe(
      true,
    );

    const resIp = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      nivel: 'pregrado_ip_cft',
      puntajePaes: 680,
      postulaPedagogia: true,
    });
    expect(
      resIp.evaluaciones.find((e) => e.slug === 'beca-vocacion-de-profesor-2027')?.estado,
    ).toBe('no_califica');
    expect(resIp.alertasGlobales.some((a) => a.toLowerCase().includes('vocación de profesor'))).toBe(
      false,
    );
  });

  it('distingue universidades CRUCH vs IP/CFT para FSCU, Beca Bicentenario y Beca Nuevo Milenio', () => {
    const resIp = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      nivel: 'pregrado_ip_cft',
      tramoRsh: 70,
      promedioNotas: 5.5,
      esCruch: false,
      adscritaGratuidad: false,
    });

    expect(
      resIp.evaluaciones.find((e) => e.slug === 'beca-nuevo-milenio-2027')?.estado,
    ).toBe('califica');
    expect(
      resIp.evaluaciones.find((e) => e.slug === 'beca-bicentenario-2027')?.estado,
    ).toBe('no_califica');
    expect(
      resIp.evaluaciones.find((e) => e.slug === 'fondo-solidario-credito-universitario')?.estado,
    ).toBe('no_califica');
    expect(resIp.evaluaciones.find((e) => e.slug === 'credito-cae-2027')?.estado).toBe('califica');
  });

  it('evalúa correctamente perfiles de Magíster y Doctorado ANID y mantiene orden determinista', () => {
    const resDoc = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      nivel: 'doctorado',
      tramoRsh: 90,
    });

    expect(
      resDoc.evaluaciones.find((e) => e.slug === 'beca-doctorado-nacional-anid')?.estado,
    ).toBe('califica');
    expect(
      resDoc.evaluaciones.find((e) => e.slug === 'beca-magister-nacional-anid')?.estado,
    ).toBe('no_califica');

    // Orden: califica -> revisar -> no_califica
    const orden = { califica: 0, revisar: 1, no_califica: 2 };
    for (let i = 1; i < resDoc.evaluaciones.length; i += 1) {
      expect(orden[resDoc.evaluaciones[i].estado]).toBeGreaterThanOrEqual(
        orden[resDoc.evaluaciones[i - 1].estado],
      );
    }
  });
});

describe('calcularBecaAnid2027', () => {
  it('calcula Magíster Nacional (2 años, 0 hijos, arancel $2.800.000) con brecha exacta', () => {
    const res = calcularBecaAnid2027({
      tipo: 'magister',
      anosDuracion: 2,
      numeroHijosMenores18: 0,
      arancelAnualPrograma: 2_800_000,
      incluyeGastosOperacionales: true, // ignorado en Magíster
    });

    expect(res.manutencionAnualClp).toBe(5_883_360);
    expect(res.manutencionMensualClp).toBe(490_280);
    expect(res.asignacionHijosMensualTotalClp).toBe(0);
    expect(res.coberturaSaludAnualClp).toBe(407_880);
    expect(res.aporteArancelAnualAnidClp).toBe(1_000_000);
    expect(res.brechaArancelAnualBolsilloClp).toBe(1_800_000);
    expect(res.brechaArancelTotalProgramaClp).toBe(3_600_000);
    expect(res.gastosOperacionalesTotalClp).toBe(0);
    expect(res.totalBeneficioEstatalAnualBaseClp).toBe(5_883_360 + 407_880 + 1_000_000);
    expect(res.totalBeneficioEstatalProgramaClp).toBe(res.totalBeneficioEstatalAnualBaseClp * 2);
  });

  it('aplica asignación del 5% por cada hijo menor de 18 años en Magíster', () => {
    const res = calcularBecaAnid2027({
      tipo: 'magister',
      anosDuracion: 2,
      numeroHijosMenores18: 2,
      arancelAnualPrograma: 1_000_000,
    });

    expect(res.asignacionHijoMensualUnitariaClp).toBe(Math.round(490_280 * 0.05));
    expect(res.asignacionHijosMensualTotalClp).toBe(res.asignacionHijoMensualUnitariaClp * 2);
    expect(res.brechaArancelAnualBolsilloClp).toBe(0);
  });

  it('calcula Doctorado Nacional (4 años, 1 hijo, resolución vigente + gastos operacionales 2 años)', () => {
    const res = calcularBecaAnid2027({
      tipo: 'doctorado',
      anosDuracion: 4,
      numeroHijosMenores18: 1,
      arancelAnualPrograma: 4_200_000,
      manutencionAnualVigente: 10_800_000,
      incluyeGastosOperacionales: true,
    });

    expect(res.manutencionAnualClp).toBe(10_800_000);
    expect(res.manutencionMensualClp).toBe(900_000);
    expect(res.asignacionHijosMensualTotalClp).toBe(45_000);
    expect(res.asignacionHijosAnualTotalClp).toBe(540_000);
    expect(res.ingresoMensualTotalClp).toBe(945_000);
    expect(res.aporteArancelAnualAnidClp).toBe(2_700_000);
    expect(res.brechaArancelAnualBolsilloClp).toBe(1_500_000);
    expect(res.brechaArancelTotalProgramaClp).toBe(6_000_000);
    expect(res.anosGastosOperacionalesAplicados).toBe(2);
    expect(res.gastosOperacionalesTotalClp).toBe(2_678_000 * 2);
    expect(res.usaBaseOriginalSinReajuste).toBe(false);
  });

  it('permite aplicar porcentaje de reajuste IPC sobre la base original en Doctorado', () => {
    const res = calcularBecaAnid2027({
      tipo: 'doctorado',
      anosDuracion: 4,
      numeroHijosMenores18: 0,
      arancelAnualPrograma: 2_700_000,
      reajusteIpcPct: 30,
    });
    expect(res.manutencionAnualClp).toBe(Math.round(7_800_000 * 1.3));
    expect(res.usaBaseOriginalSinReajuste).toBe(false);
  });

  it('topa años de gastos operacionales a la duración del programa cuando dura 1 año', () => {
    const res = calcularBecaAnid2027({
      tipo: 'doctorado',
      anosDuracion: 1,
      numeroHijosMenores18: 0,
      arancelAnualPrograma: 2_700_000,
      incluyeGastosOperacionales: true,
      anosGastosOperacionales: 2,
    });
    expect(res.anosGastosOperacionalesAplicados).toBe(1);
    expect(res.gastosOperacionalesTotalClp).toBe(2_678_000);
  });

  it('rechaza entradas inválidas (duración fuera de rango o arancel negativo)', () => {
    expect(() =>
      calcularBecaAnid2027({
        tipo: 'magister',
        anosDuracion: 3,
        numeroHijosMenores18: 0,
        arancelAnualPrograma: 2_000_000,
      }),
    ).toThrow();

    expect(() =>
      calcularBecaAnid2027({
        tipo: 'doctorado',
        anosDuracion: 4,
        numeroHijosMenores18: -1,
        arancelAnualPrograma: 2_000_000,
      }),
    ).toThrow();
  });
});

describe('calcularBrechaArancelBeca y formatearResumenBecas2027', () => {
  it('calcula brecha 0 en Gratuidad y brecha exacta en monto fijo BJGM', () => {
    const grat = calcularBrechaArancelBeca({
      arancelRealAnual: 5_200_000,
      arancelReferenciaAnual: 4_000_000,
      matriculaAnual: 250_000,
      modalidad: 'gratuidad',
    });
    expect(grat.copagoTotalAnualClp).toBe(0);

    const bjgm = calcularBrechaArancelBeca({
      arancelRealAnual: 3_650_000,
      arancelReferenciaAnual: 3_000_000,
      matriculaAnual: 200_000,
      modalidad: 'monto_fijo',
      montoFijoAnualClp: 1_150_000,
    });
    expect(bjgm.coberturaArancelAnualClp).toBe(1_150_000);
    expect(bjgm.brechaArancelAnualClp).toBe(2_500_000);
    expect(bjgm.copagoTotalAnualClp).toBe(2_700_000);
    expect(bjgm.copagoMensual10CuotasClp).toBe(270_000);

    // Entradas no finitas nunca producen NaN
    const seguro = calcularBrechaArancelBeca({
      arancelRealAnual: Number.NaN,
      arancelReferenciaAnual: Number.POSITIVE_INFINITY,
      matriculaAnual: Number.NaN,
      modalidad: 'fscu',
      porcentajeCoberturaFscu: Number.NaN,
    });
    expect(Number.isFinite(seguro.copagoTotalAnualClp)).toBe(true);
    expect(seguro.copagoTotalAnualClp).toBe(0);
  });

  it('formatea resúmenes limpios sin NaN ni undefined para ambos modos', () => {
    const evalRes = evaluarBecasEstado2027(PERFIL_BASE_PREGRADO);
    const txtEval = formatearResumenBecas2027({ modo: 'elegibilidad', resultado: evalRes });
    expect(txtEval).toContain('Simulación Becas y Créditos del Estado 2027');
    expect(txtEval).not.toMatch(/undefined|NaN|Infinity/);

    const anidRes = calcularBecaAnid2027({
      tipo: 'magister',
      anosDuracion: 2,
      numeroHijosMenores18: 1,
      arancelAnualPrograma: 2_500_000,
    });
    const txtAnid = formatearResumenBecas2027({ modo: 'anid', resultado: anidRes });
    expect(txtAnid).toContain('Beca Magíster Nacional ANID 2027');
    expect(txtAnid).not.toMatch(/undefined|NaN|Infinity/);

    // Duración fraccional (1,5 años) usa coma decimal es-CL y duración 1 usa singular
    const anidFraccional = calcularBecaAnid2027({
      tipo: 'magister',
      anosDuracion: 1.5,
      numeroHijosMenores18: 0,
      arancelAnualPrograma: 2_000_000,
    });
    const txtFraccional = formatearResumenBecas2027({ modo: 'anid', resultado: anidFraccional });
    expect(txtFraccional).toContain('(1,5 años)');
    expect(txtFraccional).not.toContain('1.5 años');

    const anidUnAno = calcularBecaAnid2027({
      tipo: 'magister',
      anosDuracion: 1,
      numeroHijosMenores18: 0,
      arancelAnualPrograma: 1_000_000,
    });
    expect(formatearResumenBecas2027({ modo: 'anid', resultado: anidUnAno })).toContain('(1 año)');
  });
});

describe('Regresiones de sanitización conservadora y enlaces normativos', () => {
  it('degrada tramoRsh inválido (NaN, negativo, cero o fuera de conjunto) conservadoramente a 100', () => {
    const casosInvalidos = [Number.NaN, -40, 0, 35, 150, Number.POSITIVE_INFINITY];
    for (const rshInvalido of casosInvalidos) {
      const res = evaluarBecasEstado2027({
        ...PERFIL_BASE_PREGRADO,
        tramoRsh: rshInvalido as PerfilBecas2027['tramoRsh'],
      });
      expect(res.perfil.tramoRsh, `tramoRsh=${String(rshInvalido)}`).toBe(100);
      expect(res.evaluaciones.find((e) => e.slug === 'gratuidad-2027')?.estado).toBe('no_califica');
      expect(res.evaluaciones.find((e) => e.slug === 'beca-bicentenario-2027')?.estado).toBe(
        'no_califica',
      );
      expect(
        res.evaluaciones.find((e) => e.slug === 'fondo-solidario-credito-universitario')?.estado,
      ).toBe('no_califica');
    }
  });

  it('degrada promedioNotas no finito conservadoramente a 1,0 y acota puntajes extremos', () => {
    const resNaN = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      nivel: 'media',
      tramoRsh: 40,
      promedioNotas: Number.NaN,
      puntajePaes: Number.POSITIVE_INFINITY,
    });
    expect(resNaN.perfil.promedioNotas).toBe(1.0);
    expect(resNaN.perfil.puntajePaes).toBe(0);
    expect(
      resNaN.evaluaciones.find((e) => e.slug === 'beca-presidente-de-la-republica')?.estado,
    ).toBe('no_califica');

    const resClamped = evaluarBecasEstado2027({
      ...PERFIL_BASE_PREGRADO,
      promedioNotas: 9.5,
      puntajePaes: 1500,
    });
    expect(resClamped.perfil.promedioNotas).toBe(7);
    expect(resClamped.perfil.puntajePaes).toBe(1000);
  });

  it('rechaza duración menor a 1 año en ANID y sanitiza anosGastosOperacionales no finitos', () => {
    expect(() =>
      calcularBecaAnid2027({
        tipo: 'magister',
        anosDuracion: 0.5,
        numeroHijosMenores18: 0,
        arancelAnualPrograma: 2_000_000,
      }),
    ).toThrow();

    const resGastosNaN = calcularBecaAnid2027({
      tipo: 'doctorado',
      anosDuracion: 4,
      numeroHijosMenores18: 0,
      arancelAnualPrograma: 3_000_000,
      incluyeGastosOperacionales: true,
      anosGastosOperacionales: Number.NaN as 1 | 2,
    });
    expect(Number.isFinite(resGastosNaN.gastosOperacionalesTotalClp)).toBe(true);
    expect(resGastosNaN.anosGastosOperacionalesAplicados).toBe(2);
    expect(Number.isFinite(resGastosNaN.totalBeneficioEstatalProgramaClp)).toBe(true);
  });

  it('mantiene enlaces BCN idNorma verificados y rutas canónicas Mineduc en el catálogo', () => {
    const todasLasUrls = BECAS_ESTADO_2027.flatMap((b) => b.fuentes.map((f) => f.href));
    // Ningún idNorma BCN incorrecto detectado en auditoría
    expect(todasLasUrls.some((u) => u.includes('idNorma=30656'))).toBe(false);
    expect(todasLasUrls.some((u) => u.includes('idNorma=240080'))).toBe(false);
    expect(todasLasUrls.some((u) => u.includes('idNorma=1044260'))).toBe(false);

    const fscu = getBecaBySlug('fondo-solidario-credito-universitario');
    expect(fscu?.fuentes.some((f) => f.href === 'https://www.bcn.cl/leychile/navegar?idNorma=30654')).toBe(true);

    const bvp = getBecaBySlug('beca-vocacion-de-profesor-2027');
    expect(bvp?.fuentes.some((f) => f.href === 'https://www.bcn.cl/leychile/navegar?idNorma=1087343')).toBe(true);
    expect(
      bvp?.fuentes.some((f) =>
        f.href.endsWith('/becas-y-creditos/beca-vocacion-de-profesor-pedagogias-bvp-pedagogia'),
      ),
    ).toBe(true);
  });
});
