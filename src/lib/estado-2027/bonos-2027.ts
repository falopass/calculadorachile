// ============================================
// Lógica de simulación — Bonos, Subsidios y PGU Chile 2027
// ----------------------------------------------
// Regla YMYL: ningún monto 2027 pendiente de decreto/IPC se presenta
// como cifra oficial definitiva. Se usan las constantes verificadas
// del repositorio (`constants.ts`) y los montos oficiales publicados
// para la 6ª Convocatoria del Subsidio Eléctrico (7–23 dic 2026).
// ============================================

import { formatCLP } from '@/lib/formatters';
import {
  APORTE_FAMILIAR_PERMANENTE,
  ASIGNACION_FAMILIAR_2026,
  BENEFICIO_ANOS_COTIZADOS,
  BONO_APOYO_NINEZ,
  INGRESO_MINIMO,
  PGU_2026,
  SUBSIDIO_FAMILIAR,
  SUBSIDIO_UNIFICADO_EMPLEO,
  fechaISOChile,
} from '@/lib/values/constants';

// ============================================
// Constantes oficiales verificadas — Ciclo 2027
// ============================================

export interface TramoSubsidioElectrico2027 {
  readonly id: '1' | '2_3' | '4_mas';
  readonly etiqueta: '1 integrante' | '2 a 3 integrantes' | '4 o más integrantes';
  readonly maxIntegrantes: number;
  readonly montoSemestralCLP: number;
  readonly cuotaMensualReferencialCLP: number;
}

/**
 * Subsidio Eléctrico — 6ª Convocatoria (1er semestre 2027).
 * Fuente: Ministerio de Energía / subsidioelectrico.cl / ChileAtiende.
 * Postulación abierta del 7 al 23 de diciembre de 2026; resultados y
 * aplicación en cuentas desde marzo de 2027.
 */
export const SUBSIDIO_ELECTRICO_6A_2027 = {
  convocatoria: 6,
  periodo: '1er semestre 2027',
  postulacionDesde: '2026-12-07',
  postulacionHasta: '2026-12-23',
  plazoTexto: '7 al 23 de diciembre de 2026',
  aplicacionTexto: 'Desde marzo de 2027 (boletas del 1er semestre 2027)',
  rshTopeGeneral: 40,
  edadMinimaTitular: 18,
  cuotasReferenciales: 6,
  tramos: [
    {
      id: '1',
      etiqueta: '1 integrante',
      maxIntegrantes: 1,
      montoSemestralCLP: 18_216,
      cuotaMensualReferencialCLP: 3_036,
    },
    {
      id: '2_3',
      etiqueta: '2 a 3 integrantes',
      maxIntegrantes: 3,
      montoSemestralCLP: 23_676,
      cuotaMensualReferencialCLP: 3_946,
    },
    {
      id: '4_mas',
      etiqueta: '4 o más integrantes',
      maxIntegrantes: Infinity,
      montoSemestralCLP: 32_790,
      cuotaMensualReferencialCLP: 5_465,
    },
  ] as readonly TramoSubsidioElectrico2027[],
} as const;

/**
 * Aporte Familiar Permanente 2027 (Ex Bono Marzo, Ley 20.743).
 * Base verificada 2026: $66.834 por carga o familia (constants.ts).
 * Reajuste automático 1 de febrero de 2027 por variación anual del IPC 2026
 * (monto definitivo pendiente de publicación oficial SUSESO/IPS).
 */
export const BONO_MARZO_2027_BASE = {
  anio: 2027,
  montoBase2026CLP: APORTE_FAMILIAR_PERMANENTE.montoCLP,
  fechaCorteCausantes: '2026-12-31',
  fechaReajusteLegal: '2027-02-01',
  plazoCobroMeses: APORTE_FAMILIAR_PERMANENTE.plazoCobroMeses,
  nominas: {
    1: {
      numero: 1 as const,
      ventana: 'Quincena de febrero de 2027',
      descripcion:
        'Personas que cobran habitualmente beneficios del IPS (SUF, Chile Solidario o Seguridades y Oportunidades) en la segunda mitad de febrero.',
    },
    2: {
      numero: 2 as const,
      ventana: 'Primera semana de marzo de 2027',
      descripcion:
        'Personas que cobran beneficios del IPS en la primera mitad de marzo y pensionados del IPS con cargas familiares acreditadas.',
    },
    3: {
      numero: 3 as const,
      ventana: 'Segunda semana de marzo de 2027',
      descripcion:
        'Trabajadores dependientes y pensionados de entidades distintas al IPS (AFP, cajas de compensación o compañías de seguros) con Asignación Familiar o Maternal.',
    },
  },
} as const;

/**
 * PGU 2027 — Referencias oficiales (Ley 21.419 y Ley 21.735).
 * Montos base leídos de `PGU_2026` (vigentes desde febrero de 2026).
 * Pendiente: reajuste automático por IPC del 1 de febrero de 2027.
 * Hito legal confirmado: desde septiembre de 2027 todas las personas
 * beneficiarias de 65 años o más acceden al aumento máximo.
 */
export const PGU_2027_REF = {
  edadMinima: PGU_2026.edadMinima,
  montoBaseFeb2026CLP: PGU_2026.montoMaximo65a81CLP,
  montoMaximoFeb2026CLP: PGU_2026.montoMaximo82MasCLP,
  pensionInferiorFeb2026CLP: PGU_2026.tramos[0].ingresoMaximoCLP,
  pensionSuperiorFeb2026CLP: PGU_2026.tramos[1].ingresoMaximoCLP,
  edadUmbralAntesSep2027: 75 as const,
  edadUmbralDesdeSep2027: 65 as const,
  hitoSeptiembre2027ISO: '2027-09-01',
  reajusteIpcISO: '2027-02-01',
} as const;

// ============================================
// 1. Subsidio Eléctrico 2027 (6ª Convocatoria)
// ============================================

export type EstadoVentanaPostulacion = 'proxima' | 'abierta' | 'cerrada';

export interface EvaluarSubsidioElectrico2027Input {
  /** Edad del titular que postula (debe ser mayor de 18 años). */
  edadTitular: number;
  /** La cuenta corresponde a un suministro eléctrico residencial (regulado). */
  esClienteResidencial: boolean;
  /** Tramo actual en el Registro Social de Hogares (40 a 100). */
  tramoRsh: number;
  /** Cantidad de integrantes inscritos en el hogar del RSH (>= 1). */
  integrantesHogar: number;
  /** Cuenta eléctrica al día o con convenio de pago vigente. */
  cuentaAlDiaOConvenio: boolean;
  /** Hogar con al menos una persona en el Registro de Pacientes Electrodependientes. */
  tieneElectrodependiente: boolean;
  /** Fecha de consulta opcional (default: hoy en horario Chile). */
  fechaConsulta?: Date;
}

export interface EvaluarSubsidioElectrico2027Result {
  elegible: boolean;
  integrantesHogar: number;
  tramoIntegrantes: TramoSubsidioElectrico2027['etiqueta'];
  montoSemestralCLP: number;
  montoPotencialTramoCLP: number;
  cuotaMensualReferencialCLP: number;
  prioridadElectrodependiente: boolean;
  aplicaExcepcionRshPorElectrodependiente: boolean;
  razonesRechazo: string[];
  advertencias: string[];
  plazoPostulacion: {
    desde: string;
    hasta: string;
    texto: string;
    estadoVentana: EstadoVentanaPostulacion;
  };
  aplicacionBoletas: string;
}

const TRAMOS_RSH_VALIDOS: readonly TramoRshValido[] = [40, 50, 60, 70, 80, 90, 100];

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Normaliza el tramo RSH al decil válido (40..100). Ante valores no finitos
 * retorna 100 de forma conservadora para no otorgar elegibilidad indebida.
 */
function normalizarTramoRsh(value: number): TramoRshValido {
  if (!Number.isFinite(value)) return 100;
  const acotado = Math.min(100, Math.max(40, value));
  const decil = Math.ceil(acotado / 10) * 10;
  return TRAMOS_RSH_VALIDOS.find((t) => t === decil) ?? 100;
}

function estadoVentanaElectrico(fecha: Date): EstadoVentanaPostulacion {
  const iso = fechaISOChile(fecha);
  if (iso < SUBSIDIO_ELECTRICO_6A_2027.postulacionDesde) return 'proxima';
  if (iso <= SUBSIDIO_ELECTRICO_6A_2027.postulacionHasta) return 'abierta';
  return 'cerrada';
}

export function evaluarSubsidioElectrico2027(
  input: EvaluarSubsidioElectrico2027Input,
): EvaluarSubsidioElectrico2027Result {
  const edadTitular = Math.floor(clampNumber(input.edadTitular, 0, 120));
  const integrantesHogar = Math.max(1, Math.round(clampNumber(input.integrantesHogar, 1, 30)));
  const tramoRsh = normalizarTramoRsh(input.tramoRsh);
  const esClienteResidencial = input.esClienteResidencial === true;
  const cuentaAlDiaOConvenio = input.cuentaAlDiaOConvenio === true;
  const tieneElectrodependiente = input.tieneElectrodependiente === true;
  const estadoVentana = estadoVentanaElectrico(input.fechaConsulta ?? new Date());

  const tramo =
    SUBSIDIO_ELECTRICO_6A_2027.tramos.find((item) => integrantesHogar <= item.maxIntegrantes) ??
    SUBSIDIO_ELECTRICO_6A_2027.tramos[SUBSIDIO_ELECTRICO_6A_2027.tramos.length - 1];

  const razonesRechazo: string[] = [];
  const advertencias: string[] = [];

  if (edadTitular < SUBSIDIO_ELECTRICO_6A_2027.edadMinimaTitular) {
    razonesRechazo.push(
      `La persona que postula debe ser mayor de ${SUBSIDIO_ELECTRICO_6A_2027.edadMinimaTitular} años y contar con ClaveÚnica.`,
    );
  }

  if (!esClienteResidencial) {
    razonesRechazo.push(
      'El beneficio aplica solo a clientes residenciales regulados (propietarios o arrendatarios con número de cliente domiciliario).',
    );
  }

  const cumpleRsh = tramoRsh <= SUBSIDIO_ELECTRICO_6A_2027.rshTopeGeneral;
  const aplicaExcepcionRshPorElectrodependiente = !cumpleRsh && tieneElectrodependiente;

  if (!cumpleRsh && !tieneElectrodependiente) {
    razonesRechazo.push(
      `El tramo RSH informado (${tramoRsh}%) supera el límite general del ${SUBSIDIO_ELECTRICO_6A_2027.rshTopeGeneral}% más vulnerable exigido para la 6ª convocatoria.`,
    );
  }

  if (!cuentaAlDiaOConvenio) {
    if (tieneElectrodependiente) {
      razonesRechazo.push(
        'Debes regularizar la deuda o suscribir un convenio de pago vigente con la distribuidora eléctrica. Los hogares con pacientes electrodependientes tienen prioridad y canales de flexibilización para convenios.',
      );
    } else {
      razonesRechazo.push(
        'La cuenta de electricidad debe estar al día o con un convenio de pago vigente antes del cierre de verificación.',
      );
    }
  }

  if (aplicaExcepcionRshPorElectrodependiente) {
    advertencias.push(
      'Al declarar paciente electrodependiente inscrito en el registro oficial, el hogar accede con prioridad y flexibilidad respecto del tramo RSH 40%; verifica que la inscripción esté activa ante la SEC y tu distribuidora.',
    );
  } else if (tieneElectrodependiente) {
    advertencias.push(
      'Tu hogar cuenta con prioridad por paciente electrodependiente inscrito. Verifica que el número de cliente coincida con el registro vigente.',
    );
  }

  if (estadoVentana === 'cerrada') {
    advertencias.push(
      'La ventana de postulación de la 6ª convocatoria (7 al 23 de diciembre de 2026) ya cerró; si postulaste dentro de plazo, revisa los resultados desde marzo de 2027 en subsidioelectrico.cl.',
    );
  } else if (estadoVentana === 'proxima') {
    advertencias.push(
      'La 6ª convocatoria abre el 7 de diciembre de 2026. Revisa desde ya tu Cartola Hogar y tu número de cliente en la boleta de luz.',
    );
  }

  const elegible = razonesRechazo.length === 0;

  return {
    elegible,
    integrantesHogar,
    tramoIntegrantes: tramo.etiqueta,
    montoSemestralCLP: elegible ? tramo.montoSemestralCLP : 0,
    montoPotencialTramoCLP: tramo.montoSemestralCLP,
    cuotaMensualReferencialCLP: elegible ? tramo.cuotaMensualReferencialCLP : 0,
    prioridadElectrodependiente: tieneElectrodependiente,
    aplicaExcepcionRshPorElectrodependiente,
    razonesRechazo,
    advertencias,
    plazoPostulacion: {
      desde: SUBSIDIO_ELECTRICO_6A_2027.postulacionDesde,
      hasta: SUBSIDIO_ELECTRICO_6A_2027.postulacionHasta,
      texto: SUBSIDIO_ELECTRICO_6A_2027.plazoTexto,
      estadoVentana,
    },
    aplicacionBoletas: SUBSIDIO_ELECTRICO_6A_2027.aplicacionTexto,
  };
}

// ============================================
// 2. Aporte Familiar Permanente 2027 (Ex Bono Marzo)
// ============================================

export type TipoCausanteBonoMarzo2027 =
  | 'suf'
  | 'asignacion_familiar_ips'
  | 'asignacion_familiar_empleador'
  | 'ssyoo_chile_solidario'
  | 'ninguno';

export interface SimularBonoMarzo2027Input {
  /** Tipo de beneficio vigente al 31 de diciembre de 2026 que genera el derecho. */
  tipoCausante: TipoCausanteBonoMarzo2027;
  /** Cantidad de cargas acreditadas al 31-12-2026 (ignorado si es por familia). */
  cantidadCargas: number;
  /**
   * Madre que cobra SUF por hijos menores de 18 años que viven con ella:
   * recibe un aporte adicional propio como causante.
   */
  esMadreSufConHijosMenores?: boolean;
  /**
   * Variación IPC anual 2026 estimada de forma puramente referencial (0 a 20%).
   * Si es 0 u omitida, devuelve la base verificada 2026 ($66.834).
   */
  variacionIpcReferencialPct?: number;
}

export interface SimularBonoMarzo2027Result {
  elegible: boolean;
  modalidadPago: 'por_carga' | 'por_familia' | 'no_aplica';
  numeroAportes: number;
  montoUnitarioBase2026CLP: number;
  totalBase2026CLP: number;
  variacionIpcAplicadaPct: number;
  esEstimacionReferencial: boolean;
  montoUnitarioEstimado2027CLP: number;
  totalEstimado2027CLP: number;
  nominaProbable: 1 | 2 | 3 | null;
  ventanaNomina: string;
  detalleNomina: string;
  fechaCorteCausantes: string;
  plazoCobroMeses: number;
  avisoOficial: string;
  razonesNoAplica: string[];
}

export function simularBonoMarzo2027(
  input: SimularBonoMarzo2027Input,
): SimularBonoMarzo2027Result {
  const cargas = Math.max(0, Math.round(clampNumber(input.cantidadCargas, 0, 20)));
  const esMadreSuf = input.esMadreSufConHijosMenores === true;
  const variacionIpcAplicadaPct =
    Math.round(clampNumber(input.variacionIpcReferencialPct ?? 0, 0, 20) * 100) / 100;
  const esEstimacionReferencial = variacionIpcAplicadaPct > 0;

  let modalidadPago: 'por_carga' | 'por_familia' | 'no_aplica' = 'no_aplica';
  let numeroAportes = 0;
  let nominaProbable: 1 | 2 | 3 | null = null;
  const razonesNoAplica: string[] = [];

  if (input.tipoCausante === 'suf') {
    if (cargas > 0) {
      modalidadPago = 'por_carga';
      numeroAportes = cargas + (esMadreSuf ? 1 : 0);
      nominaProbable = 1;
    } else {
      razonesNoAplica.push(
        'Para recibir el aporte vía Subsidio Familiar (SUF) debes contar con al menos una carga acreditada y con pago vigente al 31 de diciembre de 2026.',
      );
    }
  } else if (input.tipoCausante === 'asignacion_familiar_ips') {
    if (cargas > 0) {
      modalidadPago = 'por_carga';
      numeroAportes = cargas;
      nominaProbable = 2;
    } else {
      razonesNoAplica.push(
        'Debes indicar al menos una carga familiar acreditada al 31 de diciembre de 2026 en tu pensión del IPS.',
      );
    }
  } else if (input.tipoCausante === 'asignacion_familiar_empleador') {
    if (cargas > 0) {
      modalidadPago = 'por_carga';
      numeroAportes = cargas;
      nominaProbable = 3;
    } else {
      razonesNoAplica.push(
        'Para el pago por Asignación Familiar o Maternal debes registrar al menos una carga que haya generado pago efectivo al 31 de diciembre de 2026.',
      );
    }
  } else if (input.tipoCausante === 'ssyoo_chile_solidario') {
    modalidadPago = 'por_familia';
    numeroAportes = 1;
    nominaProbable = 1;
  } else {
    razonesNoAplica.push(
      'El Aporte Familiar Permanente no tiene postulación abierta: exige haber tenido cargas con pago de SUF/Asignación Familiar o Maternal, o pertenecer a Seguridades y Oportunidades / Chile Solidario al 31 de diciembre de 2026.',
    );
  }

  const elegible = numeroAportes > 0;
  const baseUnitaria = BONO_MARZO_2027_BASE.montoBase2026CLP;
  const montoUnitarioBase2026CLP = elegible ? baseUnitaria : 0;
  const totalBase2026CLP = elegible ? numeroAportes * baseUnitaria : 0;

  const unitarioEstimado = elegible
    ? Math.round(baseUnitaria * (1 + variacionIpcAplicadaPct / 100))
    : 0;
  const totalEstimado2027CLP = elegible ? unitarioEstimado * numeroAportes : 0;

  const nominaInfo = nominaProbable ? BONO_MARZO_2027_BASE.nominas[nominaProbable] : null;

  return {
    elegible,
    modalidadPago,
    numeroAportes,
    montoUnitarioBase2026CLP,
    totalBase2026CLP,
    variacionIpcAplicadaPct,
    esEstimacionReferencial,
    montoUnitarioEstimado2027CLP: unitarioEstimado,
    totalEstimado2027CLP,
    nominaProbable,
    ventanaNomina: nominaInfo ? nominaInfo.ventana : 'No corresponde nómina',
    detalleNomina: nominaInfo
      ? nominaInfo.descripcion
      : 'No cumples causantes acreditados al 31-12-2026.',
    fechaCorteCausantes: BONO_MARZO_2027_BASE.fechaCorteCausantes,
    plazoCobroMeses: BONO_MARZO_2027_BASE.plazoCobroMeses,
    avisoOficial:
      'El monto definitivo 2027 se reajusta el 1 de febrero de 2027 según la variación anual del IPC 2026 y lo publican oficialmente la SUSESO y el IPS sobre la base 2026 de $66.834.',
    razonesNoAplica,
  };
}

// ============================================
// 3. PGU 2027 (Hito Septiembre 2027 Ley 21.735)
// ============================================

export type EtapaPgu2027 = 'antes_sep_2027' | 'desde_sep_2027';

export type EstadoPgu2027 =
  | 'completa'
  | 'proporcional'
  | 'excluida_edad'
  | 'excluida_pension'
  | 'excluida_focalizacion'
  | 'excluida_residencia';

export interface SimularPgu2027Input {
  /** Edad de la persona en años cumplidos. */
  edad: number;
  /** Pensión Base Autofinanciada (PAFE) mensual en CLP. */
  pensionBaseAutofinanciadaCLP: number;
  /** True si pertenece al 10% de mayores ingresos de la población. */
  enDiezPorCientoMasRico: boolean;
  /** Cumple residencia en Chile (20 años desde los 20 y 4 de los últimos 5). */
  cumpleResidenciaChile: boolean;
  /** Etapa del calendario gradual de la Ley 21.735. */
  etapa: EtapaPgu2027;
  /** Variación IPC referencial de febrero 2027 (0 a 20%). Opcional, no oficial. */
  variacionIpcFeb2027Pct?: number;
}

export interface EscenarioIpcPgu2027 {
  elegible: boolean;
  estado: EstadoPgu2027;
  accedeAumentoLey21735: boolean;
  pensionInferiorCLP: number;
  pensionSuperiorCLP: number;
  montoBaseCLP: number;
  montoMaximoCLP: number;
  topePguAplicadoCLP: number;
  montoMensualCLP: number;
  pensionTotalCLP: number;
  /** Monto mensual proyectado en el tramo febrero–agosto 2027 (antes del aumento universal a 65+ en septiembre 2027). */
  montoMensualFebAgo2027CLP: number;
  pensionTotalFebAgo2027CLP: number;
  diferenciaPorHitoSep2027CLP: number;
  razonesExclusion: string[];
  /** True si quedaba excluida con el límite superior 2026, pero ingresa al reajustarse los umbrales por IPC. */
  ingresaPorReajusteUmbrales: boolean;
}

export interface SimularPgu2027Result {
  elegible: boolean;
  estado: EstadoPgu2027;
  edad: number;
  etapa: EtapaPgu2027;
  edadUmbralAumentoEtapa: 75 | 65;
  accedeAumentoLey21735: boolean;
  topePguBaseFeb2026CLP: number;
  montoMensualBaseFeb2026CLP: number;
  pensionTotalBaseFeb2026CLP: number;
  diferenciaPorHitoSep2027CLP: number;
  variacionIpcAplicadaPct: number;
  esEstimacionReferencial: boolean;
  montoMensualConIpcReferencialCLP: number;
  pensionTotalConIpcReferencialCLP: number;
  /** Escenario proyectado desde feb 2027 re-evaluado contra umbrales de pensión y montos reajustados por IPC. */
  escenarioIpcFeb2027: EscenarioIpcPgu2027;
  razonesExclusion: string[];
  avisoOficial: string;
}

function calcularMontoPguLineal(
  pensionBase: number,
  topePgu: number,
  pensionInferior: number,
  pensionSuperior: number,
): number {
  if (pensionBase <= pensionInferior) return topePgu;
  if (pensionBase >= pensionSuperior || pensionSuperior <= pensionInferior) return 0;
  const proporcion = (pensionSuperior - pensionBase) / (pensionSuperior - pensionInferior);
  return Math.max(0, Math.round(topePgu * proporcion));
}

function evaluarEscenarioPgu(params: {
  edad: number;
  pensionBase: number;
  enDiezPorCientoMasRico: boolean;
  cumpleResidenciaChile: boolean;
  edadUmbralAumentoEtapa: 75 | 65;
  pensionInferiorCLP: number;
  pensionSuperiorCLP: number;
  montoBaseCLP: number;
  montoMaximoCLP: number;
  etiquetaUmbral: string;
}) {
  const {
    edad,
    pensionBase,
    enDiezPorCientoMasRico,
    cumpleResidenciaChile,
    edadUmbralAumentoEtapa,
    pensionInferiorCLP,
    pensionSuperiorCLP,
    montoBaseCLP,
    montoMaximoCLP,
    etiquetaUmbral,
  } = params;

  const razonesExclusion: string[] = [];
  if (edad < PGU_2027_REF.edadMinima) {
    razonesExclusion.push(
      `La edad mínima legal para la PGU es de ${PGU_2027_REF.edadMinima} años (Ley 21.419).`,
    );
  }
  if (enDiezPorCientoMasRico) {
    razonesExclusion.push(
      'La ley excluye a quienes integran un grupo familiar perteneciente al 10% más rico de la población.',
    );
  }
  if (!cumpleResidenciaChile) {
    razonesExclusion.push(
      'Debes acreditar al menos 20 años de residencia en Chile desde los 20 años de edad y 4 de los últimos 5 años previos a la solicitud.',
    );
  }
  if (pensionBase >= pensionSuperiorCLP) {
    razonesExclusion.push(
      `Tu pensión base (${formatCLP(pensionBase)}) iguala o supera la pensión superior de referencia (${formatCLP(pensionSuperiorCLP)}, ${etiquetaUmbral}).`,
    );
  }

  let estado: EstadoPgu2027;
  if (edad < PGU_2027_REF.edadMinima) {
    estado = 'excluida_edad';
  } else if (enDiezPorCientoMasRico) {
    estado = 'excluida_focalizacion';
  } else if (!cumpleResidenciaChile) {
    estado = 'excluida_residencia';
  } else if (pensionBase >= pensionSuperiorCLP) {
    estado = 'excluida_pension';
  } else if (pensionBase <= pensionInferiorCLP) {
    estado = 'completa';
  } else {
    estado = 'proporcional';
  }

  const elegible = razonesExclusion.length === 0;
  const accedeAumentoLey21735 = elegible && edad >= edadUmbralAumentoEtapa;
  const topePguAplicadoCLP = accedeAumentoLey21735 ? montoMaximoCLP : montoBaseCLP;

  const montoMensualCLP = elegible
    ? calcularMontoPguLineal(pensionBase, topePguAplicadoCLP, pensionInferiorCLP, pensionSuperiorCLP)
    : 0;

  // Diferencia atribuible exclusivamente al hito de septiembre 2027 (65–74 años).
  const montoAntesSep2027 = elegible
    ? calcularMontoPguLineal(
        pensionBase,
        edad >= PGU_2027_REF.edadUmbralAntesSep2027 ? montoMaximoCLP : montoBaseCLP,
        pensionInferiorCLP,
        pensionSuperiorCLP,
      )
    : 0;
  const montoDesdeSep2027 = elegible
    ? calcularMontoPguLineal(pensionBase, montoMaximoCLP, pensionInferiorCLP, pensionSuperiorCLP)
    : 0;
  const diferenciaPorHitoSep2027CLP = Math.max(0, montoDesdeSep2027 - montoAntesSep2027);

  return {
    elegible,
    estado,
    accedeAumentoLey21735,
    topePguAplicadoCLP,
    montoMensualCLP,
    pensionTotalCLP: pensionBase + montoMensualCLP,
    montoAntesSep2027CLP: montoAntesSep2027,
    diferenciaPorHitoSep2027CLP,
    razonesExclusion,
  };
}

export function simularPgu2027(input: SimularPgu2027Input): SimularPgu2027Result {
  const edad = Math.floor(clampNumber(input.edad, 0, 120));
  const pensionBase = Math.max(0, Math.round(clampNumber(input.pensionBaseAutofinanciadaCLP, 0, 50_000_000)));
  const enDiezPorCientoMasRico = input.enDiezPorCientoMasRico === true;
  const cumpleResidenciaChile = input.cumpleResidenciaChile === true;
  const etapa: EtapaPgu2027 = input.etapa === 'antes_sep_2027' ? 'antes_sep_2027' : 'desde_sep_2027';
  const variacionIpcAplicadaPct =
    Math.round(clampNumber(input.variacionIpcFeb2027Pct ?? 0, 0, 20) * 100) / 100;
  const esEstimacionReferencial = variacionIpcAplicadaPct > 0;

  const edadUmbralAumentoEtapa: 75 | 65 =
    etapa === 'desde_sep_2027'
      ? PGU_2027_REF.edadUmbralDesdeSep2027
      : PGU_2027_REF.edadUmbralAntesSep2027;

  // 1. Escenario base febrero 2026 con umbrales y montos oficiales vigentes (PGU_2026).
  const base = evaluarEscenarioPgu({
    edad,
    pensionBase,
    enDiezPorCientoMasRico,
    cumpleResidenciaChile,
    edadUmbralAumentoEtapa,
    pensionInferiorCLP: PGU_2027_REF.pensionInferiorFeb2026CLP,
    pensionSuperiorCLP: PGU_2027_REF.pensionSuperiorFeb2026CLP,
    montoBaseCLP: PGU_2027_REF.montoBaseFeb2026CLP,
    montoMaximoCLP: PGU_2027_REF.montoMaximoFeb2026CLP,
    etiquetaUmbral: 'valor febrero 2026',
  });

  // 2. Escenario proyectado desde febrero 2027 (Ley 21.419): el reajuste IPC actualiza
  // tanto los montos PGU como la Pensión Base Inferior y la Pensión Base Superior.
  const factorIpc = 1 + variacionIpcAplicadaPct / 100;
  const pensionInferiorProyectadaCLP = Math.round(PGU_2027_REF.pensionInferiorFeb2026CLP * factorIpc);
  const pensionSuperiorProyectadaCLP = Math.round(PGU_2027_REF.pensionSuperiorFeb2026CLP * factorIpc);
  const montoBaseProyectadoCLP = Math.round(PGU_2027_REF.montoBaseFeb2026CLP * factorIpc);
  const montoMaximoProyectadoCLP = Math.round(PGU_2027_REF.montoMaximoFeb2026CLP * factorIpc);

  const proyectado = evaluarEscenarioPgu({
    edad,
    pensionBase,
    enDiezPorCientoMasRico,
    cumpleResidenciaChile,
    edadUmbralAumentoEtapa,
    pensionInferiorCLP: pensionInferiorProyectadaCLP,
    pensionSuperiorCLP: pensionSuperiorProyectadaCLP,
    montoBaseCLP: montoBaseProyectadoCLP,
    montoMaximoCLP: montoMaximoProyectadoCLP,
    etiquetaUmbral: esEstimacionReferencial
      ? `proyección +${variacionIpcAplicadaPct.toLocaleString('es-CL', { maximumFractionDigits: 2 })}% IPC feb 2027`
      : 'valor febrero 2026',
  });

  const escenarioIpcFeb2027: EscenarioIpcPgu2027 = {
    elegible: proyectado.elegible,
    estado: proyectado.estado,
    accedeAumentoLey21735: proyectado.accedeAumentoLey21735,
    pensionInferiorCLP: pensionInferiorProyectadaCLP,
    pensionSuperiorCLP: pensionSuperiorProyectadaCLP,
    montoBaseCLP: montoBaseProyectadoCLP,
    montoMaximoCLP: montoMaximoProyectadoCLP,
    topePguAplicadoCLP: proyectado.topePguAplicadoCLP,
    montoMensualCLP: proyectado.montoMensualCLP,
    pensionTotalCLP: proyectado.pensionTotalCLP,
    montoMensualFebAgo2027CLP: proyectado.montoAntesSep2027CLP,
    pensionTotalFebAgo2027CLP: pensionBase + proyectado.montoAntesSep2027CLP,
    diferenciaPorHitoSep2027CLP: proyectado.diferenciaPorHitoSep2027CLP,
    razonesExclusion: proyectado.razonesExclusion,
    ingresaPorReajusteUmbrales:
      !base.elegible && base.estado === 'excluida_pension' && proyectado.elegible,
  };

  return {
    elegible: base.elegible,
    estado: base.estado,
    edad,
    etapa,
    edadUmbralAumentoEtapa,
    accedeAumentoLey21735: base.accedeAumentoLey21735,
    topePguBaseFeb2026CLP: base.topePguAplicadoCLP,
    montoMensualBaseFeb2026CLP: base.montoMensualCLP,
    pensionTotalBaseFeb2026CLP: base.pensionTotalCLP,
    diferenciaPorHitoSep2027CLP: base.diferenciaPorHitoSep2027CLP,
    variacionIpcAplicadaPct,
    esEstimacionReferencial,
    montoMensualConIpcReferencialCLP: proyectado.montoMensualCLP,
    pensionTotalConIpcReferencialCLP: proyectado.pensionTotalCLP,
    escenarioIpcFeb2027,
    razonesExclusion: base.razonesExclusion,
    avisoOficial:
      'Cifras base verificadas de febrero 2026 ($231.732 base / $250.275 máximo; tramos $789.139 a $1.252.602). El 1 de febrero de 2027 la Superintendencia de Pensiones y el IPS reajustan automáticamente estos montos y los umbrales de pensión inferior y superior según la variación del IPC 2026 (Ley 21.419), y desde septiembre de 2027 el monto máximo cubre a todas las personas beneficiarias de 65 años o más (Ley 21.735).',
  };
}

// ============================================
// 4. Evaluador integral de perfil — Bonos 2027
// ============================================

export type TramoRshValido = 40 | 50 | 60 | 70 | 80 | 90 | 100;

export interface PerfilBonos2027Input {
  tramoRsh: TramoRshValido;
  edad: number;
  integrantesHogar: number;
  cantidadCargas: number;
  cuentaLuzAlDia: boolean;
  tieneElectrodependiente: boolean;
  recibeSufOAsignacionFamiliar: boolean;
  enSsyooChileSolidario: boolean;
  empleoFormal: boolean;
  esMujer: boolean;
  ingresoMensualBrutoCLP: number;
  pensionBaseCLP?: number;
}

export interface BeneficioEvaluado2027 {
  id: string;
  nombre: string;
  organismo: string;
  estado: 'alta_probabilidad' | 'revisar_condiciones' | 'no_aplica';
  prioridad: 1 | 2 | 3;
  montoReferencia: string;
  calendario: string;
  postulacion: 'Automático' | 'Con postulación' | 'Acreditación previa';
  motivo: string;
  rutaCalculaChile: string;
}

export interface HitoCalendario2027 {
  mes: string;
  hito: string;
  beneficioId: string;
  aplicaAlPerfil: boolean;
}

export interface PerfilBonos2027Result {
  resumenPerfil: {
    tramoRsh: TramoRshValido;
    edad: number;
    integrantesHogar: number;
    cantidadCargas: number;
  };
  beneficiosPriorizados: BeneficioEvaluado2027[];
  calendarioAnual: HitoCalendario2027[];
  cantidadCompatibles: number;
  textoResumenWhatsapp: string;
}

export function evaluarBonosPerfil2027(input: PerfilBonos2027Input): PerfilBonos2027Result {
  const edad = Math.floor(clampNumber(input.edad, 0, 120));
  const integrantesHogar = Math.max(1, Math.round(clampNumber(input.integrantesHogar, 1, 30)));
  const cantidadCargas = Math.max(0, Math.round(clampNumber(input.cantidadCargas, 0, 20)));
  const ingreso = Math.max(0, Math.round(clampNumber(input.ingresoMensualBrutoCLP, 0, 50_000_000)));
  const pensionBase = Math.max(
    0,
    Math.round(clampNumber(input.pensionBaseCLP ?? 0, 0, 50_000_000)),
  );
  const tramoRsh = normalizarTramoRsh(input.tramoRsh);

  const electrico = evaluarSubsidioElectrico2027({
    edadTitular: edad,
    esClienteResidencial: true,
    tramoRsh,
    integrantesHogar,
    cuentaAlDiaOConvenio: input.cuentaLuzAlDia,
    tieneElectrodependiente: input.tieneElectrodependiente,
  });

  const tipoCausanteMarzo: TipoCausanteBonoMarzo2027 = input.recibeSufOAsignacionFamiliar
    ? input.empleoFormal
      ? 'asignacion_familiar_empleador'
      : 'suf'
    : input.enSsyooChileSolidario
      ? 'ssyoo_chile_solidario'
      : 'ninguno';

  const marzo = simularBonoMarzo2027({
    tipoCausante: tipoCausanteMarzo,
    cantidadCargas: tipoCausanteMarzo === 'ssyoo_chile_solidario' ? 0 : cantidadCargas,
  });

  const pgu = simularPgu2027({
    edad,
    pensionBaseAutofinanciadaCLP: pensionBase,
    enDiezPorCientoMasRico: tramoRsh === 100,
    cumpleResidenciaChile: true,
    etapa: 'desde_sep_2027',
  });

  const beneficios: BeneficioEvaluado2027[] = [];

  // 1. Subsidio Eléctrico 6ª Convocatoria
  beneficios.push({
    id: 'subsidio-electrico-2027',
    nombre: 'Subsidio Eléctrico 2027 (6ª Convocatoria)',
    organismo: 'Ministerio de Energía',
    estado: electrico.elegible
      ? 'alta_probabilidad'
      : (tramoRsh <= 40 || input.tieneElectrodependiente) && !input.cuentaLuzAlDia
        ? 'revisar_condiciones'
        : 'no_aplica',
    prioridad: electrico.elegible ? 1 : 2,
    montoReferencia: `${formatCLP(electrico.montoPotencialTramoCLP)} semestrales (${electrico.tramoIntegrantes})`,
    calendario: 'Postulación 7–23 dic 2026 · Descuento desde marzo 2027',
    postulacion: 'Con postulación',
    motivo: electrico.elegible
      ? `Cumples el filtro para el tramo ${electrico.tramoIntegrantes}${electrico.aplicaExcepcionRshPorElectrodependiente ? ' con prioridad por paciente electrodependiente' : ''}.`
      : electrico.razonesRechazo[0] ?? 'No cumple los requisitos de la 6ª convocatoria.',
    rutaCalculaChile: '/bonos-2027/subsidio-electrico-2027',
  });

  // 2. Aporte Familiar Permanente 2027 (Ex Bono Marzo)
  beneficios.push({
    id: 'bono-marzo-2027',
    nombre: 'Aporte Familiar Permanente 2027 (Ex Bono Marzo)',
    organismo: 'IPS / SUSESO',
    estado: marzo.elegible
      ? 'alta_probabilidad'
      : (cantidadCargas > 0 && tramoRsh <= 60) ||
          (input.recibeSufOAsignacionFamiliar && cantidadCargas === 0)
        ? 'revisar_condiciones'
        : 'no_aplica',
    prioridad: marzo.elegible ? 1 : 2,
    montoReferencia: marzo.elegible
      ? `${formatCLP(marzo.totalBase2026CLP)} base 2026 (${marzo.numeroAportes} aporte/s) + reajuste IPC feb 2027`
      : `${formatCLP(BONO_MARZO_2027_BASE.montoBase2026CLP)} base 2026 por carga o familia + IPC feb 2027`,
    calendario: marzo.elegible
      ? `Nómina ${marzo.nominaProbable}: ${marzo.ventanaNomina}`
      : '3 nóminas entre quincena de febrero y segunda semana de marzo 2027',
    postulacion: 'Automático',
    motivo: marzo.elegible
      ? `Pago automático sin postulación (${marzo.modalidadPago === 'por_carga' ? 'por carga acreditada' : 'por grupo familiar'} al 31-12-2026).`
      : input.recibeSufOAsignacionFamiliar && cantidadCargas === 0
        ? 'Marcaste SUF o Asignación Familiar, pero ingresaste 0 cargas; indica cuántas cargas acreditadas tuviste al 31-12-2026.'
        : cantidadCargas > 0
          ? 'Tienes cargas declaradas, pero necesitas acreditar SUF o Asignación Familiar con pago efectivo al 31-12-2026.'
          : 'Requiere cargas con SUF/Asignación Familiar o pertenecer a Seguridades y Oportunidades al 31-12-2026.',
    rutaCalculaChile: '/bonos-2027/bono-marzo-2027',
  });

  // 3. PGU 2027
  beneficios.push({
    id: 'pgu-2027',
    nombre: 'Pensión Garantizada Universal (PGU 2027)',
    organismo: 'IPS / ChileAtiende',
    estado: pgu.elegible
      ? 'alta_probabilidad'
      : edad >= 63 && edad < 65 && tramoRsh <= 90
        ? 'revisar_condiciones'
        : 'no_aplica',
    prioridad: pgu.elegible ? 1 : 2,
    montoReferencia: pgu.elegible
      ? `${formatCLP(pgu.montoMensualBaseFeb2026CLP)}/mes base feb 2026 (+ IPC feb 2027)`
      : `Hasta ${formatCLP(PGU_2027_REF.montoMaximoFeb2026CLP)}/mes base feb 2026 (+ IPC feb 2027)`,
    calendario:
      edad >= 65 && edad < 75
        ? 'Reajuste IPC 1 feb 2027 · Aumento al máximo desde septiembre 2027 (65+)'
        : 'Reajuste anual IPC 1 de febrero de 2027 · Pago mensual',
    postulacion: 'Con postulación',
    motivo: pgu.elegible
      ? edad < 75
        ? `Cumples requisitos generales; en septiembre de 2027 accedes al monto máximo de la Ley 21.735 (+${formatCLP(pgu.diferenciaPorHitoSep2027CLP)} base 2026).`
        : 'Cumples los requisitos generales para acceder al monto máximo vigente más el reajuste IPC de febrero 2027.'
      : edad >= 63 && edad < 65
        ? 'Aún no cumples 65 años, pero puedes preparar solicitud al acercarte a la edad mínima.'
        : pgu.razonesExclusion[0] ?? 'No cumple los requisitos de PGU.',
    rutaCalculaChile: '/bonos-2027/pgu-2027',
  });

  // 4. Subsidio Unificado de Empleo (SUE, Ley 21.808) + reliquidación BTM/SEJ
  const topeRentaSue = Math.round(
    SUBSIDIO_UNIFICADO_EMPLEO.immSubsidioCLP * SUBSIDIO_UNIFICADO_EMPLEO.tope_IMM,
  );
  const enGrupoPrioritarioSue =
    (edad >= 18 && edad <= 24) ||
    (input.esMujer && edad >= 25 && edad <= 54) ||
    (edad >= 55 && (edad < 65 || pensionBase === 0));
  const sueCompatible =
    input.empleoFormal && tramoRsh <= 40 && enGrupoPrioritarioSue && ingreso > 0 && ingreso <= topeRentaSue;
  const sueRevisar =
    !sueCompatible &&
    tramoRsh <= 40 &&
    enGrupoPrioritarioSue &&
    (ingreso === 0 || ingreso <= topeRentaSue);

  beneficios.push({
    id: 'sue-btm-2027',
    nombre: 'Subsidio Unificado de Empleo (SUE) y reliquidación BTM/SEJ',
    organismo: 'SENCE (Ley 21.808)',
    estado: sueCompatible
      ? 'revisar_condiciones'
      : sueRevisar
        ? 'revisar_condiciones'
        : 'no_aplica',
    prioridad: sueCompatible ? 1 : 3,
    montoReferencia: `Hasta 10% del IMM del subsidio (${formatCLP(Math.round(SUBSIDIO_UNIFICADO_EMPLEO.immSubsidioCLP * 0.1))}/mes aprox.)`,
    calendario: 'Postulación mensual SUE · Reliquidación anual BTM/SEJ en agosto 2027',
    postulacion: 'Con postulación',
    motivo: sueCompatible
      ? 'Tu perfil coincide con grupo prioritario, RSH ≤ 40% y renta bajo el tope de 2,25 IMM del subsidio; valida requisito de desempleo previo (6 meses continuos u 8 discontinuos) o reliquidación si ya tenías BTM/SEJ.'
      : sueRevisar
        ? 'Perteneces a grupo prioritario y RSH ≤ 40%; aplica si consigues empleo formal dependiente tras cumplir el requisito de desempleo previo, o revisa pago anual BTM/SEJ si ya eras beneficiario.'
        : 'Exige RSH ≤ 40% (salvo PcD en RND), pertenecer a grupo prioritario (18–24, mujer 25–54 o 55+) y renta bruta bajo el tope legal.',
    rutaCalculaChile: '/calculadoras/calculadora-subsidio-unificado-empleo',
  });

  // 5. Asignación Familiar / SUF
  const asignacionCompatible =
    cantidadCargas > 0 &&
    input.empleoFormal &&
    ingreso > 0 &&
    ingreso <= ASIGNACION_FAMILIAR_2026.tramoC.ingresoMaximoCLP;
  const sufCompatible = cantidadCargas > 0 && !input.empleoFormal && tramoRsh <= 60;

  let montoCargaTxt = `${formatCLP(SUBSIDIO_FAMILIAR.montoPorCausanteCLP)} por carga (base mayo 2026)`;
  if (asignacionCompatible) {
    const montoTramo =
      ingreso <= ASIGNACION_FAMILIAR_2026.tramoA.ingresoMaximoCLP
        ? ASIGNACION_FAMILIAR_2026.tramoA.montoPorCargaCLP
        : ingreso <= ASIGNACION_FAMILIAR_2026.tramoB.ingresoMaximoCLP
          ? ASIGNACION_FAMILIAR_2026.tramoB.montoPorCargaCLP
          : ASIGNACION_FAMILIAR_2026.tramoC.montoPorCargaCLP;
    montoCargaTxt = `${formatCLP(montoTramo * cantidadCargas)}/mes (${cantidadCargas} carga/s, tabla mayo 2026)`;
  } else if (sufCompatible) {
    montoCargaTxt = `${formatCLP(SUBSIDIO_FAMILIAR.montoPorCausanteCLP * cantidadCargas)}/mes (${cantidadCargas} carga/s, SUF base mayo 2026)`;
  }

  beneficios.push({
    id: 'asignacion-familiar-suf-2027',
    nombre: asignacionCompatible
      ? 'Asignación Familiar 2027'
      : 'Subsidio Familiar (SUF) / Asignación Familiar',
    organismo: 'IPS / SUSESO / Cajas de Compensación',
    estado:
      asignacionCompatible || sufCompatible
        ? 'alta_probabilidad'
        : cantidadCargas > 0
          ? 'revisar_condiciones'
          : 'no_aplica',
    prioridad: asignacionCompatible || sufCompatible ? 1 : 3,
    montoReferencia: montoCargaTxt,
    calendario: 'Pago mensual · Reajuste ligado al decreto IMM 2027 (Ley 21.830)',
    postulacion: 'Acreditación previa',
    motivo: asignacionCompatible
      ? 'Tu renta bruta queda dentro de los tramos vigentes (hasta $1.478.539 base mayo 2026); acreditar cargas también habilita el Bono Marzo.'
      : sufCompatible
        ? 'Con cargas familiares, sin previsión dependiente y RSH ≤ 60%, puedes gestionar el SUF (o SUF Automático si estás en el 40%).'
        : cantidadCargas > 0
          ? 'Con tu nivel de renta o tramo RSH debes revisar en tu empleador o municipalidad si procede reconocimiento de cargas.'
          : 'Requiere tener cargas familiares acreditables (hijos menores, estudiantes hasta 24 años, cónyuge u otros causantes legales).',
    rutaCalculaChile: '/calculadoras/calculadora-asignacion-familiar',
  });

  // 6. Beneficio por Años Cotizados (BAC, Ley 21.735)
  const bacRevisar = edad >= BENEFICIO_ANOS_COTIZADOS.edadMinima;
  beneficios.push({
    id: 'bac-2027',
    nombre: 'Beneficio por Años Cotizados (BAC — Ley 21.735)',
    organismo: 'IPS / Superintendencia de Pensiones',
    estado: bacRevisar ? 'revisar_condiciones' : 'no_aplica',
    prioridad: bacRevisar ? 2 : 3,
    montoReferencia: '0,1 UF/mes por cada año cotizado (tope 2,5 UF)',
    calendario: 'Pago mensual permanente junto a la pensión',
    postulacion: 'Automático',
    motivo: bacRevisar
      ? input.esMujer
        ? 'Desde los 65 años pensionada por vejez o invalidez; hasta diciembre 2027 se exigen mínimo 120 meses (10 años) cotizados para mujeres.'
        : 'Desde los 65 años pensionado por vejez o invalidez; se exigen mínimo 240 meses (20 años) cotizados para hombres.'
      : 'Aplica a personas pensionadas desde los 65 años con mínimo de meses cotizados (120 mujeres en 2027; 240 hombres).',
    rutaCalculaChile: '/calculadoras/calculadora-beneficio-anos-cotizados',
  });

  // 7. Bono $30.000 por hijo (rezagados nacidos hasta 15-03-2027, Ley 21.840)
  const bonoNinezRevisar = cantidadCargas > 0 && tramoRsh <= 80;
  beneficios.push({
    id: 'bono-30-mil-hijo',
    nombre: 'Bono $30.000 por niño o niña (Ley 21.840)',
    organismo: 'IPS / ChileAtiende',
    estado: bonoNinezRevisar ? 'revisar_condiciones' : 'no_aplica',
    prioridad: 3,
    montoReferencia: `${formatCLP(BONO_APOYO_NINEZ.montoPorNinoCLP)} pago único por niño/a`,
    calendario: 'Cobro rezagado (9 meses) · Nacidos hasta 15-03-2027 con pago posterior',
    postulacion: 'Automático',
    motivo: bonoNinezRevisar
      ? 'Verifica en ChileAtiende si tienes un cobro pendiente por hijos de hasta 13 años al 01-06-2026 o nacimientos entre el 02-06-2026 y el 15-03-2027 (RSH ≤ 80%).'
      : 'Aplica a hogares en el 80% RSH con niños hasta 13 años al 01-06-2026 o nacimientos hasta el 15-03-2027.',
    rutaCalculaChile: '/calculadoras/calculadora-bono-30-mil-por-hijo',
  });

  const ordenEstado: Record<BeneficioEvaluado2027['estado'], number> = {
    alta_probabilidad: 0,
    revisar_condiciones: 1,
    no_aplica: 2,
  };

  const beneficiosPriorizados = [...beneficios].sort(
    (a, b) => ordenEstado[a.estado] - ordenEstado[b.estado] || a.prioridad - b.prioridad,
  );

  const compatiblesSet = new Set(
    beneficiosPriorizados
      .filter((item) => item.estado !== 'no_aplica')
      .map((item) => item.id),
  );

  const calendarioAnual: HitoCalendario2027[] = [
    {
      mes: 'Diciembre 2026',
      hito: 'Postulación 6ª Convocatoria Subsidio Eléctrico (7 al 23 dic) y corte de cargas Bono Marzo (31 dic).',
      beneficioId: 'subsidio-electrico-2027',
      aplicaAlPerfil:
        compatiblesSet.has('subsidio-electrico-2027') || compatiblesSet.has('bono-marzo-2027'),
    },
    {
      mes: 'Enero 2027',
      hito: `Retención boletas de honorarios sube a 16,0% (Ley 21.133) y decreto de Hacienda reajusta el IMM 2027 (base ${formatCLP(INGRESO_MINIMO.mensual)}) hasta el 15 de enero.`,
      beneficioId: 'asignacion-familiar-suf-2027',
      aplicaAlPerfil: input.empleoFormal || compatiblesSet.has('asignacion-familiar-suf-2027'),
    },
    {
      mes: 'Febrero 2027',
      hito: 'Reajuste automático IPC 2026 de PGU y Bono Marzo (1 feb) · Pago Nómina 1 Bono Marzo (quincena de febrero).',
      beneficioId: 'bono-marzo-2027',
      aplicaAlPerfil: compatiblesSet.has('bono-marzo-2027') || compatiblesSet.has('pgu-2027'),
    },
    {
      mes: 'Marzo 2027',
      hito: 'Nóminas 2 y 3 del Bono Marzo · Aplicación del Subsidio Eléctrico en boletas · Corte nacimientos Bono $30.000 (15 mar).',
      beneficioId: 'subsidio-electrico-2027',
      aplicaAlPerfil:
        compatiblesSet.has('bono-marzo-2027') ||
        compatiblesSet.has('subsidio-electrico-2027') ||
        compatiblesSet.has('bono-30-mil-hijo'),
    },
    {
      mes: 'Agosto 2027',
      hito: 'Reliquidación anual BTM y SEJ vigentes (SENCE) · Cotización empleador reforma previsional sube a 4,25% (1 ago).',
      beneficioId: 'sue-btm-2027',
      aplicaAlPerfil: compatiblesSet.has('sue-btm-2027') || input.empleoFormal,
    },
    {
      mes: 'Septiembre 2027',
      hito: 'Última etapa gradual de la PGU (Ley 21.735): monto máximo llega a todas las personas beneficiarias de 65+ años · Aguinaldo Fiestas Patrias IPS.',
      beneficioId: 'pgu-2027',
      aplicaAlPerfil: compatiblesSet.has('pgu-2027') || compatiblesSet.has('bac-2027'),
    },
    {
      mes: 'Diciembre 2027',
      hito: 'Aguinaldo de Navidad pensionados IPS y verificación de cobros pendientes antes del plazo de 9 meses.',
      beneficioId: 'pgu-2027',
      aplicaAlPerfil: compatiblesSet.has('pgu-2027') || compatiblesSet.has('bono-marzo-2027'),
    },
  ];

  const compatibles = beneficiosPriorizados.filter((item) => item.estado !== 'no_aplica');

  const lineasWhatsapp = [
    `Resumen Bonos 2027 (CalculaChile)`,
    `Perfil: RSH ${tramoRsh}% · ${edad} años · ${integrantesHogar} integrante(s) · ${cantidadCargas} carga(s)`,
    '',
    ...(compatibles.length > 0
      ? compatibles.map(
          (item) =>
            `- ${item.nombre} [${item.estado === 'alta_probabilidad' ? 'Alta probabilidad' : 'Revisar'}]: ${item.montoReferencia} (${item.calendario})`,
        )
      : ['- Sin beneficios prioritarios detectados con los filtros ingresados.']),
    '',
    'Nota: montos 2027 sujetos a IPC de enero/febrero 2027 se muestran en base oficial verificada. Simula en calculadorachile.cl/bonos-2027',
  ];

  return {
    resumenPerfil: {
      tramoRsh,
      edad,
      integrantesHogar,
      cantidadCargas,
    },
    beneficiosPriorizados,
    calendarioAnual,
    cantidadCompatibles: compatibles.length,
    textoResumenWhatsapp: lineasWhatsapp.join('\n'),
  };
}
