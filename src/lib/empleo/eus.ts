// ============================================
// Escala Única de Sueldos (EUS — DL 249 / Dipres / Servicio Civil)
// Catálogo de estamentos y grados 1–28 + simulador de reajuste escalonado
// y descomposición de renta bruta a líquida referencial.
//
// RIGOR YMYL: Cada servicio público posee asignaciones y planillas distintas
// (y el reajuste sector público 2026–2027 depende de la ley aprobada por el
// Congreso). Este módulo NO inventa sueldos brutos fijos por grado: calcula
// siempre a partir de la renta bruta publicada en empleospublicos.cl o el
// desglose real de Transparencia Activa / Dipres que ingresa la persona.
// ============================================

import { calculateSueldoLiquido } from '@/lib/calculations/sueldo-liquido';
import { AFP, UF, UTM } from '@/lib/values/constants';

export type EstamentoEusId =
  | 'directivos'
  | 'profesionales'
  | 'tecnicos'
  | 'administrativos'
  | 'auxiliares';

export interface EstamentoEus {
  id: EstamentoEusId;
  nombre: string;
  gradoMinimo: number;
  gradoMaximo: number;
  descripcion: string;
  asignacionesFrecuentes: string[];
}

export interface GradoEusInfo {
  grado: number;
  estamentosCompatibles: EstamentoEusId[];
  nivelReferencial: string;
  notaDipres: string;
}

export interface ComponenteEusInfo {
  id: string;
  nombre: string;
  normaReferencial: string;
  frecuencia: string;
  descripcion: string;
}

export const ESTAMENTOS_EUS: readonly EstamentoEus[] = [
  {
    id: 'directivos',
    nombre: 'Directivos y Jefes de Servicio',
    gradoMinimo: 1,
    gradoMaximo: 9,
    descripcion:
      'Cargos de jefatura superior, directivos de planta/contrata y concursos de Alta Dirección Pública (ADP) según la estructura orgánica de cada ministerio o servicio.',
    asignacionesFrecuentes: [
      'Sueldo base EUS',
      'Asignación profesional o directiva',
      'Asignación de modernización / PMG',
      'Asignación de alta dirección (si es cargo ADP)',
    ],
  },
  {
    id: 'profesionales',
    nombre: 'Profesionales',
    gradoMinimo: 4,
    gradoMaximo: 18,
    descripcion:
      'Títulos profesionales universitarios de al menos 8 o 10 semestres en ministerios, subsecretarías y servicios centralizados o descentralizados.',
    asignacionesFrecuentes: [
      'Sueldo base EUS',
      'Asignación profesional (DL 479)',
      'Asignación de modernización / PMG (trimestral o promediada)',
      'Bienios de antigüedad y asignación de zona (si corresponde)',
    ],
  },
  {
    id: 'tecnicos',
    nombre: 'Técnicos',
    gradoMinimo: 9,
    gradoMaximo: 24,
    descripcion:
      'Títulos técnicos de nivel superior (CFT / IP) o nivel medio según los requisitos específicos fijados en la planta del servicio convocante.',
    asignacionesFrecuentes: [
      'Sueldo base EUS',
      'Asignación de modernización / PMG',
      'Asignación de responsabilidad o función técnica (según servicio)',
      'Bienios de antigüedad y asignación de zona',
    ],
  },
  {
    id: 'administrativos',
    nombre: 'Administrativos',
    gradoMinimo: 10,
    gradoMaximo: 25,
    descripcion:
      'Funciones de soporte operativo, gestión documental, atención ciudadana y procesos internos con licencia de enseñanza media.',
    asignacionesFrecuentes: [
      'Sueldo base EUS',
      'Asignación de modernización / PMG',
      'Bienios de antigüedad',
      'Asignación de zona (en regiones/localidades contempladas)',
    ],
  },
  {
    id: 'auxiliares',
    nombre: 'Auxiliares',
    gradoMinimo: 18,
    gradoMaximo: 28,
    descripcion:
      'Labores de apoyo logístico, mantención, conducción y servicios generales en organismos regidos por el Estatuto Administrativo.',
    asignacionesFrecuentes: [
      'Sueldo base EUS',
      'Asignación de modernización / PMG',
      'Bienios de antigüedad',
      'Asignación de zona (cuando corresponda)',
    ],
  },
];

export const COMPONENTES_REMUNERACION_EUS: readonly ComponenteEusInfo[] = [
  {
    id: 'sueldo_base',
    nombre: 'Sueldo Base EUS',
    normaReferencial: 'DL N° 249 / Planilla anual Dipres',
    frecuencia: 'Mensual',
    descripcion:
      'Remuneración base fijada por grado (1 al 28). En la práctica representa solo una fracción del total bruto porque las asignaciones pesan una parte mayoritaria del ingreso.',
  },
  {
    id: 'asignacion_profesional',
    nombre: 'Asignación Profesional',
    normaReferencial: 'DL N° 479',
    frecuencia: 'Mensual',
    descripcion:
      'Asignación permanente asociada al grado para cargos profesionales y directivos que cumplen los requisitos de título y jornada establecidos en la ley.',
  },
  {
    id: 'modernizacion_pmg',
    nombre: 'Asignación de Modernización / PMG',
    normaReferencial: 'Leyes N° 19.553 y 20.212',
    frecuencia: 'Trimestral (marzo, junio, septiembre y diciembre) o promediada en la oferta',
    descripcion:
      'Combina componente base, desempeño institucional y desempeño colectivo. Muchas ofertas en empleospublicos.cl informan una renta bruta mensualizada que divide el bono trimestral en 3 meses.',
  },
  {
    id: 'bienios',
    nombre: 'Asignación de Antigüedad (Bienios)',
    normaReferencial: 'DL N° 249 art. 6°',
    frecuencia: 'Mensual (acumulable cada 2 años en el mismo grado)',
    descripcion:
      'Reconoce la permanencia en el mismo grado de la escala (por cada 2 años de servicio efectivo en el grado, hasta el tope legal de bienios). Quien ingresa recién a la Administración suele partir con 0 bienios.',
  },
  {
    id: 'asignacion_zona',
    nombre: 'Asignación de Zona',
    normaReferencial: 'DL N° 249 art. 7°',
    frecuencia: 'Mensual',
    descripcion:
      'Incremento territorial destinado a funcionarios que desempeñan labores en localidades aisladas o regiones extremas (como Arica, Tarapacá, Aysén, Magallanes o territorios insulares). Es no imponible ni tributable: se suma íntegra al sueldo líquido sin descuentos de AFP, salud ni Impuesto Único.',
  },
  {
    id: 'asignaciones_fiscalizadores',
    nombre: 'Asignaciones de Servicios Fiscalizadores y Especiales',
    normaReferencial: 'Escalas propias (SII, Aduanas, DT, CMF, Poder Judicial, Salud)',
    frecuencia: 'Mensual y/o trimestral',
    descripcion:
      'Organismos fiscalizadores (SII, Servicio Nacional de Aduanas, Dirección del Trabajo) y sectores como Salud o Educación tienen escalas o asignaciones específicas distintas a la EUS general.',
  },
];

export const REAJUSTE_SECTOR_PUBLICO_REFERENCIAL = {
  tramo1Pct: 2.3,
  tramo1Etiqueta: 'Escenario referencial tramo 1 (dic 2026)',
  tramo2Pct: 2.3,
  tramo2Etiqueta: 'Escenario referencial tramo 2 (sep 2027)',
  notaLegal:
    'Porcentajes estrictamente referenciales basados en la propuesta escalonada (~2,3% + ~2,3%). El reajuste definitivo rige únicamente cuando se promulga la ley anual de reajuste del sector público en el Diario Oficial.',
} as const;

export const GRADOS_EUS: readonly GradoEusInfo[] = Array.from({ length: 28 }, (_, index) => {
  const grado = index + 1;
  const estamentosCompatibles = ESTAMENTOS_EUS.filter(
    (est) => grado >= est.gradoMinimo && grado <= est.gradoMaximo,
  ).map((est) => est.id);

  let nivelReferencial = 'Nivel de entrada / operativo';
  if (grado <= 4) {
    nivelReferencial = 'Alta dirección / Jefatura superior de servicio';
  } else if (grado <= 9) {
    nivelReferencial = 'Directivo / Profesional senior';
  } else if (grado <= 14) {
    nivelReferencial = 'Profesional intermedio / Técnico especialista';
  } else if (grado <= 18) {
    nivelReferencial = 'Profesional inicial / Técnico / Administrativo senior';
  } else if (grado <= 23) {
    nivelReferencial = 'Técnico / Administrativo / Auxiliar calificado';
  } else {
    nivelReferencial = 'Administrativo / Auxiliar base';
  }

  return {
    grado,
    estamentosCompatibles,
    nivelReferencial,
    notaDipres:
      'Verifica la planilla vigente del servicio específico en Transparencia Activa (dotación de planta y contrata) y el aviso en empleospublicos.cl.',
  };
});

export function obtenerGradoEus(grado: number): GradoEusInfo {
  const clamped = Math.min(28, Math.max(1, Math.round(Number.isFinite(grado) ? grado : 12)));
  return GRADOS_EUS[clamped - 1];
}

export function obtenerEstamentoEus(id: EstamentoEusId): EstamentoEus {
  return ESTAMENTOS_EUS.find((est) => est.id === id) ?? ESTAMENTOS_EUS[1];
}

export type ModoEntradaEus = 'bruto_publicado' | 'desglose_componentes';

export interface SimuladorEusInput {
  modoEntrada: ModoEntradaEus;
  grado: number;
  estamento: EstamentoEusId;
  /** Renta bruta mensual promedio publicada en empleospublicos.cl o Transparencia Activa. */
  rentaBrutaPublicadaCLP?: number;
  /** Componentes para modo 'desglose_componentes'. */
  sueldoBaseCLP?: number;
  asignacionProfesionalCLP?: number;
  /** Monto trimestral (mar/jun/sep/dic) de modernización/PMG; el simulador lo mensualiza dividiendo por 3. */
  modernizacionTrimestralCLP?: number;
  asignacionAntiguedadBieniosCLP?: number;
  asignacionZonaCLP?: number;
  otrasAsignacionesCLP?: number;
  /** Escenario escalonado editable (default referencial: 2,3% y 2,3%). */
  reajusteTramo1Pct?: number;
  reajusteTramo2Pct?: number;
  /** Previsión para estimar el sueldo líquido referencial (sin seguro de cesantía Estatuto Administrativo). */
  afp?: keyof typeof AFP;
  saludTipo?: 'fonasa' | 'isapre';
  isaprePlanUF?: number;
  valorUF?: number;
  valorUTM?: number;
}

export interface DescuentosEstimadosEus {
  brutoMensualCLP: number;
  baseImponibleCLP: number;
  asignacionZonaExentaCLP: number;
  afpCLP: number;
  saludCLP: number;
  impuestoUnicoCLP: number;
  seguroCesantiaCLP: number;
  totalDescuentosCLP: number;
  liquidoEstimadoCLP: number;
  porcentajeDescuentoTotal: number;
}

export interface SimuladorEusResult {
  modoEntrada: ModoEntradaEus;
  gradoInfo: GradoEusInfo;
  estamentoInfo: EstamentoEus;
  estamentoCompatibleConGrado: boolean;
  brutoMensualPromedioActualCLP: number;
  /** En modo desglose, muestra lo que entra un mes sin bono trimestral vs mes con bono trimestral. */
  brutoMesSinTrimestralCLP: number;
  brutoMesConTrimestralCLP: number;
  desglose: {
    sueldoBaseCLP: number;
    asignacionProfesionalCLP: number;
    modernizacionMensualizadaCLP: number;
    modernizacionTrimestralCLP: number;
    asignacionAntiguedadBieniosCLP: number;
    asignacionZonaCLP: number;
    otrasAsignacionesCLP: number;
  };
  descuentosActual: DescuentosEstimadosEus;
  reajuste: {
    esEscenarioReferencial: true;
    tramo1Pct: number;
    tramo2Pct: number;
    variacionAcumuladaPct: number;
    brutoTrasTramo1CLP: number;
    baseImponibleTrasTramo1CLP: number;
    asignacionZonaTrasTramo1CLP: number;
    liquidoTrasTramo1CLP: number;
    descuentosTrasTramo1: DescuentosEstimadosEus;
    brutoTrasTramo2CLP: number;
    baseImponibleTrasTramo2CLP: number;
    asignacionZonaTrasTramo2CLP: number;
    liquidoTrasTramo2CLP: number;
    descuentosTrasTramo2: DescuentosEstimadosEus;
    alzaBrutaMensualTotalCLP: number;
    alzaLiquidaMensualTotalCLP: number;
  };
  notaEstatutoAdministrativo: string;
}

function numPositivo(val?: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) return 0;
  return val;
}

function numPorcentaje(val: number | undefined, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(30, Math.max(0, val));
}

function estimarDescuentosPublicos(params: {
  baseImponibleCLP: number;
  asignacionZonaExentaCLP?: number;
  afp: keyof typeof AFP;
  saludTipo: 'fonasa' | 'isapre';
  isaprePlanUF: number;
  valorUF: number;
  valorUTM: number;
}): DescuentosEstimadosEus {
  const baseImponible = Math.round(numPositivo(params.baseImponibleCLP));
  const asignacionZona = Math.round(numPositivo(params.asignacionZonaExentaCLP));
  const brutoTotal = baseImponible + asignacionZona;

  if (baseImponible <= 0) {
    return {
      brutoMensualCLP: brutoTotal,
      baseImponibleCLP: 0,
      asignacionZonaExentaCLP: asignacionZona,
      afpCLP: 0,
      saludCLP: 0,
      impuestoUnicoCLP: 0,
      seguroCesantiaCLP: 0,
      totalDescuentosCLP: 0,
      liquidoEstimadoCLP: asignacionZona,
      porcentajeDescuentoTotal: 0,
    };
  }

  // En planta y contrata bajo Estatuto Administrativo (Ley 18.834) no se cotiza
  // el 0,6% de Seguro de Cesantía (Ley 19.728 art. 2°). Usamos contratoIndefinido=false
  // en calculateSueldoLiquido para garantizar seguroCesantia = 0 y coherencia total
  // con topes 90 UF, comisiones AFP y tramos IUSC del SII.
  // La Asignación de Zona (art. 7° DL 249) NO es imponible ni tributable:
  // se excluye de `sueldoBruto` y se suma íntegra al líquido final.
  const calc = calculateSueldoLiquido({
    sueldoBruto: baseImponible,
    afp: params.afp,
    saludTipo: params.saludTipo,
    isapreMonto: params.saludTipo === 'isapre' ? params.isaprePlanUF : 0,
    contratoIndefinido: false,
    valorUF: params.valorUF,
    valorUTM: params.valorUTM,
  });

  const afpCLP = Math.round(calc.descuentos.afp);
  const saludCLP = Math.round(calc.descuentos.salud);
  const impuestoUnicoCLP = Math.round(calc.descuentos.impuesto);
  const totalDescuentosCLP = afpCLP + saludCLP + impuestoUnicoCLP;
  const liquidoSobreBaseImponibleCLP = Math.max(0, baseImponible - totalDescuentosCLP);
  const liquidoEstimadoCLP = liquidoSobreBaseImponibleCLP + asignacionZona;
  const porcentajeDescuentoTotal =
    brutoTotal > 0 ? Math.round((totalDescuentosCLP / brutoTotal) * 1000) / 10 : 0;

  return {
    brutoMensualCLP: brutoTotal,
    baseImponibleCLP: baseImponible,
    asignacionZonaExentaCLP: asignacionZona,
    afpCLP,
    saludCLP,
    impuestoUnicoCLP,
    seguroCesantiaCLP: 0,
    totalDescuentosCLP,
    liquidoEstimadoCLP,
    porcentajeDescuentoTotal,
  };
}

/**
 * Simula la remuneración de un cargo en la Escala Única de Sueldos (EUS)
 * aplicando descomposición por asignaciones, reajuste escalonado referencial
 * y estimación de descuentos legales del sector público (AFP, salud e IUSC).
 */
export function simularRemuneracionEus(input: SimuladorEusInput): SimuladorEusResult {
  const gradoInfo = obtenerGradoEus(input.grado);
  const estamentoInfo = obtenerEstamentoEus(input.estamento);
  const estamentoCompatibleConGrado =
    gradoInfo.grado >= estamentoInfo.gradoMinimo && gradoInfo.grado <= estamentoInfo.gradoMaximo;

  const afp: keyof typeof AFP = input.afp && AFP[input.afp] ? input.afp : 'uno';
  const saludTipo = input.saludTipo === 'isapre' ? 'isapre' : 'fonasa';
  const isaprePlanUF = numPositivo(input.isaprePlanUF);
  const valorUF =
    typeof input.valorUF === 'number' && Number.isFinite(input.valorUF) && input.valorUF > 0
      ? input.valorUF
      : UF.valor;
  const valorUTM =
    typeof input.valorUTM === 'number' && Number.isFinite(input.valorUTM) && input.valorUTM > 0
      ? input.valorUTM
      : UTM.valor;

  let sueldoBaseCLP = 0;
  let asignacionProfesionalCLP = 0;
  let modernizacionTrimestralCLP = 0;
  let modernizacionMensualizadaCLP = 0;
  let asignacionAntiguedadBieniosCLP = 0;
  let asignacionZonaCLP = 0;
  let otrasAsignacionesCLP = 0;
  let baseImponibleMensualActualCLP = 0;
  let brutoMensualPromedioActualCLP = 0;
  let brutoMesSinTrimestralCLP = 0;
  let brutoMesConTrimestralCLP = 0;

  if (input.modoEntrada === 'desglose_componentes') {
    sueldoBaseCLP = Math.round(numPositivo(input.sueldoBaseCLP));
    asignacionProfesionalCLP = Math.round(numPositivo(input.asignacionProfesionalCLP));
    modernizacionTrimestralCLP = Math.round(numPositivo(input.modernizacionTrimestralCLP));
    modernizacionMensualizadaCLP = Math.round(modernizacionTrimestralCLP / 3);
    asignacionAntiguedadBieniosCLP = Math.round(numPositivo(input.asignacionAntiguedadBieniosCLP));
    asignacionZonaCLP = Math.round(numPositivo(input.asignacionZonaCLP));
    otrasAsignacionesCLP = Math.round(numPositivo(input.otrasAsignacionesCLP));

    // Asignación de Zona (art. 7° DL 249) se mantiene separada de la base imponible/tributable.
    baseImponibleMensualActualCLP =
      sueldoBaseCLP +
      asignacionProfesionalCLP +
      modernizacionMensualizadaCLP +
      asignacionAntiguedadBieniosCLP +
      otrasAsignacionesCLP;

    brutoMesSinTrimestralCLP =
      sueldoBaseCLP +
      asignacionProfesionalCLP +
      asignacionAntiguedadBieniosCLP +
      asignacionZonaCLP +
      otrasAsignacionesCLP;
    brutoMesConTrimestralCLP = brutoMesSinTrimestralCLP + modernizacionTrimestralCLP;
    brutoMensualPromedioActualCLP = baseImponibleMensualActualCLP + asignacionZonaCLP;
  } else {
    baseImponibleMensualActualCLP = Math.round(numPositivo(input.rentaBrutaPublicadaCLP));
    brutoMensualPromedioActualCLP = baseImponibleMensualActualCLP;
    brutoMesSinTrimestralCLP = brutoMensualPromedioActualCLP;
    brutoMesConTrimestralCLP = brutoMensualPromedioActualCLP;
  }

  const tramo1Pct = numPorcentaje(
    input.reajusteTramo1Pct,
    REAJUSTE_SECTOR_PUBLICO_REFERENCIAL.tramo1Pct,
  );
  const tramo2Pct = numPorcentaje(
    input.reajusteTramo2Pct,
    REAJUSTE_SECTOR_PUBLICO_REFERENCIAL.tramo2Pct,
  );

  const factorTramo1 = 1 + tramo1Pct / 100;
  const factorTramo2 = 1 + tramo2Pct / 100;

  const baseImponibleTrasTramo1CLP = Math.round(baseImponibleMensualActualCLP * factorTramo1);
  const asignacionZonaTrasTramo1CLP = Math.round(asignacionZonaCLP * factorTramo1);
  const brutoTrasTramo1CLP = baseImponibleTrasTramo1CLP + asignacionZonaTrasTramo1CLP;

  const baseImponibleTrasTramo2CLP = Math.round(baseImponibleTrasTramo1CLP * factorTramo2);
  const asignacionZonaTrasTramo2CLP = Math.round(asignacionZonaTrasTramo1CLP * factorTramo2);
  const brutoTrasTramo2CLP = baseImponibleTrasTramo2CLP + asignacionZonaTrasTramo2CLP;

  const variacionAcumuladaPct =
    Math.round(((1 + tramo1Pct / 100) * (1 + tramo2Pct / 100) - 1) * 10_000) / 100;

  const descuentosActual = estimarDescuentosPublicos({
    baseImponibleCLP: baseImponibleMensualActualCLP,
    asignacionZonaExentaCLP: asignacionZonaCLP,
    afp,
    saludTipo,
    isaprePlanUF,
    valorUF,
    valorUTM,
  });

  const descuentosTramo1 = estimarDescuentosPublicos({
    baseImponibleCLP: baseImponibleTrasTramo1CLP,
    asignacionZonaExentaCLP: asignacionZonaTrasTramo1CLP,
    afp,
    saludTipo,
    isaprePlanUF,
    valorUF,
    valorUTM,
  });

  const descuentosTramo2 = estimarDescuentosPublicos({
    baseImponibleCLP: baseImponibleTrasTramo2CLP,
    asignacionZonaExentaCLP: asignacionZonaTrasTramo2CLP,
    afp,
    saludTipo,
    isaprePlanUF,
    valorUF,
    valorUTM,
  });

  return {
    modoEntrada: input.modoEntrada,
    gradoInfo,
    estamentoInfo,
    estamentoCompatibleConGrado,
    brutoMensualPromedioActualCLP,
    brutoMesSinTrimestralCLP,
    brutoMesConTrimestralCLP,
    desglose: {
      sueldoBaseCLP,
      asignacionProfesionalCLP,
      modernizacionMensualizadaCLP,
      modernizacionTrimestralCLP,
      asignacionAntiguedadBieniosCLP,
      asignacionZonaCLP,
      otrasAsignacionesCLP,
    },
    descuentosActual,
    reajuste: {
      esEscenarioReferencial: true,
      tramo1Pct,
      tramo2Pct,
      variacionAcumuladaPct,
      brutoTrasTramo1CLP,
      baseImponibleTrasTramo1CLP,
      asignacionZonaTrasTramo1CLP,
      liquidoTrasTramo1CLP: descuentosTramo1.liquidoEstimadoCLP,
      descuentosTrasTramo1: descuentosTramo1,
      brutoTrasTramo2CLP,
      baseImponibleTrasTramo2CLP,
      asignacionZonaTrasTramo2CLP,
      liquidoTrasTramo2CLP: descuentosTramo2.liquidoEstimadoCLP,
      descuentosTrasTramo2: descuentosTramo2,
      alzaBrutaMensualTotalCLP: brutoTrasTramo2CLP - brutoMensualPromedioActualCLP,
      alzaLiquidaMensualTotalCLP:
        descuentosTramo2.liquidoEstimadoCLP - descuentosActual.liquidoEstimadoCLP,
    },
    notaEstatutoAdministrativo:
      'Estimación referencial bajo Estatuto Administrativo (sin descuento 0,6% de Seguro de Cesantía). Si tu contrato es bajo Código del Trabajo en un organismo público o a honorarios, aplica las calculadoras específicas correspondientes.',
  };
}
