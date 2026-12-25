// ============================================
// Becas del Estado, FUAS, JUNAEB, ANID y Créditos 2027 — Catálogo verificado YMYL
// ----------------------------------------------
// 14 fichas programáticas con datos oficiales verificados (JUNAEB, Mineduc/FUAS,
// ANID, Comisión Ingresa y ChileAtiende). Los montos legales expresados en UTM
// se derivan dinámicamente desde `UTM.valor` (`@/lib/values/constants`).
// ============================================

import { formatCLP } from '@/lib/formatters';
import { UTM } from '@/lib/values/constants';

export type OrganismoBeca = 'JUNAEB' | 'Mineduc / FUAS' | 'ANID' | 'Créditos';

export type TipoCalculadoraBeca =
  | 'anid'
  | 'bpr_utm'
  | 'arancel'
  | 'cuotas_junaeb'
  | 'informativa';

export interface BecaFaqItem {
  question: string;
  answer: string;
}

export interface BecaFuente {
  label: string;
  href: string;
}

export interface BecaHitoFecha {
  fecha: string;
  hito: string;
  detalle: string;
}

export interface BecaEstado2027 {
  slug: string;
  nombre: string;
  nombreCorto: string;
  organismo: OrganismoBeca;
  nivelTexto: string;
  modalidadAcceso: string;
  montoReferencialTexto: string;
  cuotasTexto: string;
  topeRshTexto: string;
  topeRshMax: number | null;
  ventana2027: string;
  tipoCalculadora: TipoCalculadoraBeca;
  modalidadArancel?: 'gratuidad' | 'arancel_referencia' | 'monto_fijo' | 'fscu';
  montoFijoAnualClp?: number;
  anidTipo?: 'magister' | 'doctorado';
  alertaCritica?: {
    titulo: string;
    cuerpo: string;
  };
  perfilObjetivo: string;
  fechasClave: BecaHitoFecha[];
  requisitos: string[];
  pasosPostulacion: string[];
  faq: BecaFaqItem[];
  fuentes: BecaFuente[];
  resumen: string;
  /** Título SEO <= 45 caracteres para encajar con " | CalculaChile" en <= 60 chars. */
  seoTitle: string;
  seoDescription: string;
  /** og:description/twitter corto (≤120). Si falta, se usa seoDescription. */
  ogDescription?: string;
  /** Respuesta directa (40–60 palabras) visible arriba de la ficha. */
  respuestaDirecta?: string;
  /** Enlaces directos a los portales oficiales donde se hace cada gestión. */
  accesosOficiales?: readonly BecaFuente[];
  /** Bloque H2 opcional bajo la respuesta directa para la duda principal de la ficha. */
  seccionClave?: { id: string; titulo: string; items: string[] };
}

export const BECAS_VIGENCIA =
  'Información verificada para el proceso de becas y beneficios estudiantiles 2027 (JUNAEB, Mineduc/FUAS, ANID y FSCU/CAE). Verifica siempre resoluciones y bases anuales vigentes en cada portal oficial.';

export const FECHAS_CLAVE_BECAS_2027 = {
  junaebVentana: {
    inicio: '1 de diciembre de 2026',
    termino: '29 de enero de 2027 (12:00 horas)',
    estado: 'Plazo oficial 2027',
    nota: 'No necesitas tener matrícula ni el año escolar cerrado para iniciar tu postulación o renovación: ingresas datos estimados y JUNAEB valida luego con fuentes oficiales. La Beca Práctica Técnico Profesional tiene un plazo más largo: hasta el 12 de marzo de 2027 a las 12:00 horas.',
  },
  fuasHitos: [
    {
      fecha: '14 de enero de 2027',
      hito: 'Resultados de Preselección FUAS',
      detalle: 'Mineduc informa los beneficios a los que precalificas según tu evaluación socioeconómica y antecedentes académicos.',
    },
    {
      fecha: '10 de marzo de 2027',
      hito: 'Resultados de Asignación Inicial',
      detalle: 'Publicación de becas, Gratuidad y créditos asignados tras confirmar tu matrícula 2027 en una institución elegible.',
    },
    {
      fecha: '10 al 25 de marzo de 2027',
      hito: 'Periodo de Apelación online',
      detalle: 'Ventana para apelar en beneficiosestudiantiles.cl si no obtuviste el beneficio o cambiaron tus condiciones socioeconómicas.',
    },
    {
      fecha: 'Febrero–marzo 2027 (a confirmar)',
      hito: 'Segundo periodo de postulación FUAS',
      detalle: 'Revisa la fecha exacta de apertura en fuas.cl y beneficiosestudiantiles.cl si no postulaste en el primer proceso.',
    },
  ] as readonly BecaHitoFecha[],
} as const;

export const BECAS_FUENTES_GENERALES: readonly BecaFuente[] = [
  { label: 'JUNAEB — Portal de Becas 2027', href: 'https://www.junaeb.cl/' },
  { label: 'Mineduc — Beneficios Estudiantiles', href: 'https://portal.beneficiosestudiantiles.cl/' },
  { label: 'FUAS — Formulario Único de Acreditación', href: 'https://www.fuas.cl/' },
  { label: 'ANID — Concursos y Becas de Postgrado', href: 'https://www.anid.cl/' },
  { label: 'Comisión Ingresa — Crédito CAE', href: 'https://portal.ingresa.cl/' },
  { label: 'TNE — Tarjeta Nacional Estudiantil', href: 'https://www.tne.cl/' },
  { label: 'ChileAtiende — Becas y créditos estudiantiles', href: 'https://www.chileatiende.gob.cl/' },
  { label: 'Ayuda Mineduc — Fichas de becas', href: 'https://www.ayudamineduc.cl/' },
];

const enPesos = (utm: number) => formatCLP(Math.round(utm * UTM.valor));

const BPR_MEDIA_CLP = enPesos(6.2);
const BPR_SUPERIOR_CLP = enPesos(12.4);

/** Resolución Exenta DN-03887 del 26-11-2026: reglas de asignación, pagos y apelación 2027. */
const MANUAL_JUNAEB_2027: BecaFuente = {
  label: 'JUNAEB — Manual de asignación de becas 2027 (Resolución Exenta DN-03887/2026)',
  href: 'https://www.junaeb.cl/wp-content/uploads/2026/12/Resolucion-Exenta-DN-03887-2026-1.pdf',
};

const ACCESOS_JUNAEB: readonly BecaFuente[] = [
  { label: 'Postular o renovar en el Portal de Becas', href: 'https://portalbecas.junaeb.cl/' },
  {
    label: 'Recuperar el comprobante de postulación',
    href: 'https://sinabweb.junaeb.cl/sinabweb/recuperaComprobante',
  },
  { label: 'Consultar resultados', href: 'https://resultadobecas.junaeb.cl/' },
  {
    label: 'Consultar pagos',
    href: 'https://sinab3.junaeb.cl/sinab3front/xhtml/publicacion/pagos.xhtml',
  },
];

const HITO_CORTE_RSH: BecaHitoFecha = {
  fecha: '1 de febrero de 2027',
  hito: 'Corte del Registro Social de Hogares',
  detalle:
    'JUNAEB asigna la beca con el tramo que tengas ese día. Si tu registro está desactualizado, corrígelo antes: podrías perder el beneficio.',
};

export const BECAS_ESTADO_2027: readonly BecaEstado2027[] = [
  // ============================================
  // JUNAEB (1–6)
  // ============================================
  {
    slug: 'beca-presidente-de-la-republica',
    nombre: 'Beca Presidente de la República (BPR) 2027',
    nombreCorto: 'Beca Presidente de la República',
    organismo: 'JUNAEB',
    nivelTexto: 'Enseñanza Media (postulación/renovación) y Educación Superior (solo renovación)',
    modalidadAcceso: 'Postulación nueva solo en Enseñanza Media; en Superior solo renovación',
    montoReferencialTexto: `6,2 UTM/año en Media (${BPR_MEDIA_CLP} ref.) y 12,4 UTM/año en Educación Superior (${BPR_SUPERIOR_CLP} ref.), con UTM vigente`,
    cuotasTexto: 'Hasta 10 cuotas anuales (marzo a diciembre), libre disposición',
    topeRshTexto: 'Postular: hasta 40%. Renovar: hasta 40%, o 70% si te becaron hasta 2022',
    topeRshMax: 40,
    ventana2027: '1 de diciembre de 2026 al 29 de enero de 2027 (12:00 h)',
    tipoCalculadora: 'bpr_utm',
    alertaCritica: {
      titulo: 'Educación Superior NO admite postulaciones nuevas',
      cuerpo:
        'La Beca Presidente de la República solo puede obtenerse por primera vez durante la Enseñanza Media. Si entras a la universidad, IP o CFT en 2027, únicamente podrás renovarla si ya eras becario en Media, cumples el promedio mínimo (≥ 5,0 en superior) y acreditas PAES promedio ≥ 485 (Competencia Lectora + M1) al ingresar a universidades.',
    },
    perfilObjetivo:
      'Estudiantes con alto rendimiento académico y vulnerabilidad socioeconómica (RSH ≤ 40%) en establecimientos reconocidos por el Estado que necesitan un aporte monetario de libre disposición para apoyar sus estudios.',
    fechasClave: [
      {
        fecha: '1 de diciembre de 2026',
        hito: 'Apertura Portal de Becas JUNAEB 2027',
        detalle: 'Inicio de postulaciones de Media y renovaciones de Media y Educación Superior en junaeb.cl.',
      },
      {
        fecha: '29 de enero de 2027 (12:00 horas)',
        hito: 'Cierre de postulación y renovación',
        detalle: 'Plazo oficial límite al mediodía. Puedes iniciar el trámite aunque aún no tengas matrícula o cierre de notas.',
      },
      HITO_CORTE_RSH,
      {
        fecha: 'Marzo a diciembre de 2027',
        hito: 'Pagos en hasta 10 cuotas, el quinto día hábil de cada mes',
        detalle:
          'Depósito en CuentaRUT BancoEstado. Si te asignan la beca más tarde, por ejemplo en junio, recibes juntas las cuotas acumuladas desde marzo.',
      },
    ],
    requisitos: [
      'Enseñanza Media (postulación nueva): promedio de notas igual o superior a 6,0 y Registro Social de Hogares (RSH) hasta el 40%.',
      'Estar matriculado en un establecimiento educacional reconocido por el Estado (municipal, SLEP, subvencionado o administración delegada).',
      'Educación Superior (exclusivamente renovación): haber recibido la BPR en Enseñanza Media sin perder la calidad de becario.',
      'Educación Superior (renovación): promedio de notas de educación superior igual o superior a 5,0 y mantener calidad de alumno regular.',
      'Renovación, Registro Social de Hogares: hasta el 40% si te becaron desde 2023; hasta el 70% si te becaron hasta 2022.',
      'Ingreso a universidades (renovación desde Media): acreditar puntaje promedio PAES igual o superior a 485 puntos entre Competencia Lectora (CL) y Matemática 1 (M1). No se exige si entras a un CFT, a un IP o a una carrera técnica.',
      'Contar con CuentaRUT vigente de BancoEstado a nombre del estudiante para el pago de las cuotas.',
    ],
    pasosPostulacion: [
      'Verifica tu tramo vigente del Registro Social de Hogares (RSH ≤ 40% para postular en Media) en registrosocial.gob.cl y corrígelo antes del 1 de febrero de 2027 si cambió tu situación.',
      'Entra al Portal de Becas de JUNAEB con ClaveÚnica o regístrate otra vez: el portal pide un registro nuevo cada año. El plazo va del 1 de diciembre de 2026 al 29 de enero de 2027 a las 12:00 horas.',
      'Completa el formulario de postulación (Media) o renovación (Media/Superior). Si aún no cierras notas ni matrícula 2027, ingresa los datos estimados: JUNAEB validará luego con Mineduc e instituciones.',
      'Guarda el comprobante de envío en PDF y revisa el correo registrado ante eventuales solicitudes de acreditación.',
      'Confirma la publicación de resultados en el portal JUNAEB y verifica que tu CuentaRUT esté activa antes de marzo.',
    ],
    faq: [
      {
        question: '¿Cuáles son los requisitos de la Beca Presidente de la República 2027?',
        answer:
          'Para postular por primera vez debes cursar Enseñanza Media en un establecimiento reconocido por el Estado, tener promedio de notas 6,0 o superior y Registro Social de Hogares hasta el 40%. En Educación Superior solo se renueva: haber sido becario en Media, promedio 5,0 o más y, al ingresar a universidades, PAES promedio 485 (CL + M1).',
      },
      {
        question: '¿Puedo postular por primera vez a la Beca Presidente de la República en la universidad?',
        answer:
          'No. La normativa de JUNAEB no contempla postulaciones nuevas en Educación Superior. Solo pueden recibir los 12,4 UTM anuales quienes ya obtuvieron la BPR en Enseñanza Media y la renuevan al ingresar o continuar en la educación superior.',
      },
      {
        question: '¿Cuánto paga exactamente la BPR en pesos chilenos en 2027?',
        answer:
          `El beneficio legal está fijado en UTM: 6,2 UTM al año en Enseñanza Media (aprox. ${BPR_MEDIA_CLP} con la UTM de referencia actual) y 12,4 UTM al año en Educación Superior (aprox. ${BPR_SUPERIOR_CLP}), pagados en hasta 10 cuotas entre marzo y diciembre. El monto final en pesos se ajusta según el valor oficial de la UTM.`,
      },
      {
        question: '¿Necesito estar matriculado en 2027 para postular antes del 29 de enero?',
        answer:
          'No es obligatorio tener la matrícula ni el año escolar cerrado para enviar tu solicitud antes del 29 de enero de 2027 a las 12:00 horas. Puedes ingresar tus datos estimados y JUNAEB cruzará la matrícula definitiva con las fuentes oficiales.',
      },
      {
        question: '¿La Beca Presidente de la República es compatible con Gratuidad o BAES?',
        answer:
          'Sí. Es compatible con beneficios de arancel del Mineduc (como Gratuidad o Beca Bicentenario) y con la BAES. No se acumula con otra beca de mantención de JUNAEB, como la Beca Indígena: si obtienes dos, JUNAEB mantiene la de mayor monto.',
      },
      {
        question: '¿Qué tramo del Registro Social de Hogares piden para renovar la beca?',
        answer:
          'Si te becaron desde 2023, debes seguir en el 40% más vulnerable. Si te becaron hasta 2022, puedes estar hasta en el 70%. JUNAEB usa el tramo que tengas el 1 de febrero de 2027.',
      },
      {
        question: '¿Cuándo pagan la Beca Presidente de la República?',
        answer:
          'JUNAEB paga el quinto día hábil de cada mes, en hasta 10 cuotas entre marzo y diciembre, en la CuentaRUT del estudiante. Si te asignan la beca después de marzo, recibes juntas las cuotas acumuladas. Las fechas de resultados 2027 aún no aparecen en junaeb.cl (revisado el 25 de diciembre de 2026).',
      },
      {
        question: '¿Puedo apelar si no alcancé la nota para renovar?',
        answer:
          'Solo en un caso muy acotado: promedio 5,9 en Enseñanza Media o 4,9 en el último semestre de Educación Superior, con un motivo justificado y documentos (salud, embarazo o maternidad, problemas económicos o situación académica). También se puede apelar por el puntaje PAES si entraste a la universidad por una admisión especial.',
      },
      {
        question: '¿Pierdo la beca si salgo de 4° medio y no estudio en 2027?',
        answer:
          'No si lo avisas. Primero renueva dentro del plazo y luego sube al Portal de Becas la solicitud de suspensión, con fecha de inicio y de término. Si JUNAEB la aprueba, guarda tu cupo para el siguiente proceso de renovación. Si no avisas y te siguen pagando, tendrás que devolver el dinero.',
      },
    ],
    accesosOficiales: [
      ...ACCESOS_JUNAEB,
      {
        label: 'Solicitud de suspensión (PDF)',
        href: 'https://www.junaeb.cl/wp-content/uploads/2026/12/Anexo-3-Control-Programatico-Solicitud-de-Suspension.pdf',
      },
    ],
    fuentes: [
      {
        label: 'JUNAEB — Beca Presidente de la República, Enseñanza Media',
        href: 'https://www.junaeb.cl/becas-junaeb/beca-presidente-la-republica-bpr-educacion-media-2/',
      },
      {
        label: 'JUNAEB — Beca Presidente de la República, Educación Superior',
        href: 'https://www.junaeb.cl/becas-junaeb/beca-presidente-la-republica-bpr-educacion-superior/',
      },
      {
        label: 'ChileAtiende — Beca Presidente de la República',
        href: 'https://www.chileatiende.gob.cl/fichas/2086-beca-presidente-de-la-republica-bpr',
      },
      MANUAL_JUNAEB_2027,
    ],
    resumen:
      'Aporte de libre disposición en 10 cuotas (6,2 UTM Media; 12,4 UTM Superior). Postulación nueva solo en Media; en Superior opera solo renovación.',
    seoTitle: 'Beca Presidente de la República 2027: requisitos y montos',
    seccionClave: {
      id: 'postular-o-renovar',
      titulo: '¿Postulo o renuevo según mi nivel?',
      items: [
        'Enseñanza Media, primera vez: postulas en el Portal de Becas JUNAEB con promedio 6,0 o más y Registro Social de Hogares hasta 40%.',
        'Enseñanza Media, ya eres becario: renuevas en el mismo portal y plazo, con promedio 6,0 o más.',
        'Educación Superior: solo renuevas, si recibiste la beca en Media. No hay postulación nueva; se exige promedio 5,0 o más y, al entrar a una universidad, PAES promedio 485 o más entre Competencia Lectora y M1.',
        'La renovación no es automática: tienes que hacer el trámite dentro del plazo.',
        'Plazo para ambos casos: hasta el 29 de enero de 2027 a las 12:00 horas.',
      ],
    },
    seoDescription:
      'Beca Presidente de la República 2027: postula o renueva hasta el 29 de enero. Requisitos, tramo del registro social, montos en pesos y fecha de pago.',
    ogDescription:
      'Beca Presidente de la República 2027. Postulación en enseñanza media y renovación en educación superior.',
    respuestaDirecta: `En 2027 puedes postular por primera vez a la Beca Presidente de la República si estás en enseñanza media, tienes promedio 6,0 o superior y perteneces al 40% más vulnerable del RSH. El aporte anual es de 6,2 UTM (unos ${BPR_MEDIA_CLP}). En educación superior solo puedes renovar la beca que obtuviste en media.`,
  },
  {
    slug: 'beca-indigena-junaeb',
    nombre: 'Beca Indígena JUNAEB 2027 (Básica, Media y Superior)',
    nombreCorto: 'Beca Indígena JUNAEB',
    organismo: 'JUNAEB',
    nivelTexto: 'Educación Básica (5°–8°), Enseñanza Media y Educación Superior',
    modalidadAcceso: 'Postulación y renovación en Portal de Becas JUNAEB',
    montoReferencialTexto:
      'Básica $100.550/año (2 cuotas), Media $208.280/año (2 cuotas) y Educación Superior $654.600/año (hasta 10 cuotas)',
    cuotasTexto: '2 cuotas en Básica/Media; hasta 10 cuotas en Educación Superior',
    topeRshTexto: 'Postular: hasta 60%. Renovar: hasta 70%. Isla de Pascua: hasta 80%',
    topeRshMax: 60,
    ventana2027: '1 de diciembre de 2026 al 29 de enero de 2027 (12:00 h)',
    tipoCalculadora: 'cuotas_junaeb',
    perfilObjetivo:
      'Estudiantes con ascendencia indígena acreditada por CONADI que cursen enseñanza básica, media o educación superior en instituciones reconocidas por el Estado.',
    fechasClave: [
      {
        fecha: '1 de diciembre de 2026',
        hito: 'Inicio de postulación y renovación 2027',
        detalle: 'Habilitación del Portal de Becas JUNAEB para los tres niveles educacionales.',
      },
      {
        fecha: '29 de enero de 2027 (12:00 horas)',
        hito: 'Cierre de ventana JUNAEB 2027',
        detalle: 'Debes enviar el formulario antes del mediodía; la acreditación CONADI debe estar vigente.',
      },
      HITO_CORTE_RSH,
      {
        fecha: 'Semestres 1 y 2 / Marzo–diciembre 2027',
        hito: 'Desembolso de cuotas',
        detalle: 'Dos cuotas semestrales para Básica y Media; hasta diez cuotas mensuales en Educación Superior.',
      },
    ],
    requisitos: [
      'Acreditar calidad indígena mediante certificado oficial emitido por CONADI.',
      'Nivel de ingreso: Básica de 5° a 8° básico (excepción desde 1° básico para estudiantes de los pueblos Yagán y Kawésqar), Enseñanza Media (1° a 4° medio) o Educación Superior.',
      'Registro Social de Hogares (RSH) hasta el 60% para postular y hasta el 70% para renovar; en Isla de Pascua, hasta el 80%.',
      'Si el año anterior tuviste la beca y cambias de nivel (de Básica a Media, o de Media a Educación Superior), debes postular de nuevo: no basta con renovar.',
      'Rendimiento académico mínimo: promedio ≥ 5,0 en Educación Básica y Media; promedio ≥ 4,5 en Educación Superior (o ≥ 5,0 en último año de Media si ingresas a primer año superior).',
      'Estar matriculado en un establecimiento o institución de educación superior reconocida por el Estado.',
    ],
    pasosPostulacion: [
      'Solicita o descarga tu Certificado de Acreditación de Calidad Indígena en CONADI (en línea con ClaveÚnica o en oficinas regionales) antes de postular.',
      'Comprueba tu tramo del RSH (≤ 60% para postular, ≤ 70% para renovar, ≤ 80% en Isla de Pascua) en registrosocial.gob.cl.',
      'Ingresa al Portal de Becas de JUNAEB (junaeb.cl) entre el 1 de diciembre de 2026 y el 29 de enero de 2027 a las 12:00 h.',
      'Selecciona postulación o renovación de Beca Indígena y completa los datos escolares o de educación superior (pueden ser estimados si aún no te matriculas).',
      'Guarda tu comprobante y verifica posteriormente el estado de evaluación y el depósito en CuentaRUT.',
    ],
    faq: [
      {
        question: '¿Desde qué curso de Básica se puede postular a la Beca Indígena?',
        answer:
          'La regla general es desde 5° a 8° año de Educación Básica. Como excepción especial, los estudiantes pertenecientes a los pueblos Yagán y Kawésqar pueden acceder desde 1° año básico.',
      },
      {
        question: '¿Qué pasa si al renovar en Educación Superior mi RSH subió al 70%?',
        answer:
          'Puedes renovar igual: para renovar, el tope del RSH sube al 70% (para postular es 60%). En Isla de Pascua el tope es 80% en ambos casos.',
      },
      {
        question: 'Tuve la Beca Indígena en 4° medio, ¿la renuevo o postulo de nuevo en la universidad?',
        answer:
          'Postulas de nuevo. JUNAEB pide una postulación nueva a quienes pasan de Básica a Media o de Media a Educación Superior. Para entrar a primer año se exige promedio 5,0 o más y RSH hasta el 60%.',
      },
      {
        question: '¿Cómo se pagan los $654.600 de la Beca Indígena en Educación Superior?',
        answer:
          'El monto anual referencial de $654.600 se distribuye en hasta 10 cuotas mensuales entre marzo y diciembre (aprox. $65.460 por cuota) depositadas en CuentaRUT BancoEstado una vez confirmada la matrícula.',
      },
      {
        question: '¿Sirve un certificado de comunidad indígena en vez del documento de CONADI?',
        answer:
          'No. El requisito formal es la acreditación de calidad indígena emitida por CONADI. Tramítala con tiempo porque el cruce de datos de JUNAEB valida directamente contra el registro de CONADI.',
      },
    ],
    fuentes: [
      {
        label: 'JUNAEB — Beca Indígena, Enseñanza Media',
        href: 'https://www.junaeb.cl/becas-junaeb/beca-indigena-bi-educacion-media/',
      },
      {
        label: 'JUNAEB — Beca Indígena, Educación Superior',
        href: 'https://www.junaeb.cl/becas-junaeb/beca-indigena-bi-educacion-superior/',
      },
      MANUAL_JUNAEB_2027,
      { label: 'CONADI — Certificado de Calidad Indígena', href: 'https://www.conadi.gob.cl/' },
    ],
    accesosOficiales: ACCESOS_JUNAEB,
    resumen:
      'Aporte económico con acreditación CONADI: $100.550 Básica, $208.280 Media y $654.600 Superior. RSH ≤ 60% para postular, 70% para renovar y 80% en Isla de Pascua.',
    seoTitle: 'Beca Indígena JUNAEB 2027: montos y RSH',
    seoDescription:
      'Montos 2027 de Beca Indígena JUNAEB ($100.550, $208.280 y $654.600), acreditación CONADI, tramos RSH, notas y plazo abierto hasta el 29 de enero.',
  },
  {
    slug: 'beca-mantencion-educacion-superior',
    nombre: 'Beca de Mantención Educación Superior (BMES) 2027',
    nombreCorto: 'Beca Mantención Ed. Superior (BMES)',
    organismo: 'JUNAEB',
    nivelTexto: 'Educación Superior (exclusivamente renovación automática)',
    modalidadAcceso: 'Sin postulación nueva; solo renovación automática para cohortes vigentes',
    montoReferencialTexto: '$207.950 anuales referenciales',
    cuotasTexto: '10 cuotas mensuales (aprox. $20.795 por cuota, marzo a diciembre)',
    topeRshTexto: 'Cohorte vigente con beneficio de arancel Mineduc',
    topeRshMax: 60,
    ventana2027: 'Renovación automática tras validación de matrícula y arancel Mineduc 2027',
    tipoCalculadora: 'cuotas_junaeb',
    alertaCritica: {
      titulo: 'NO existen postulaciones nuevas a la BMES en 2027',
      cuerpo:
        'La Beca de Mantención Educación Superior (BMES) opera exclusivamente por renovación automática para estudiantes de cohortes vigentes que ya contaban con el beneficio y mantienen un beneficio de arancel del Mineduc. Si ingresas por primera vez a la educación superior en 2027, evalúa BAES, Beca Indígena o renovación de BPR.',
    },
    perfilObjetivo:
      'Estudiantes de cohortes anteriores de educación superior que ya recibieron la BMES y mantienen matrícula vigente junto con su beneficio de arancel del Mineduc.',
    fechasClave: [
      {
        fecha: 'Enero–marzo de 2027',
        hito: 'Validación institucional de matrícula y arancel',
        detalle: 'Tu universidad, IP o CFT informa tu calidad de alumno regular y la vigencia de tu beca/beneficio Mineduc.',
      },
      {
        fecha: 'Marzo a diciembre de 2027',
        hito: 'Pago en 10 cuotas mensuales',
        detalle: 'Transferencia mensual referencial de $20.795 ($207.950 anuales) tras confirmarse la renovación.',
      },
    ],
    requisitos: [
      'Pertenecer a una cohorte vigente que ya recibió la Beca de Mantención Educación Superior (no hay nuevos cupos de postulación).',
      'Mantener vigente un beneficio de arancel del Ministerio de Educación durante el año académico 2027.',
      'Tener matrícula confirmada como alumno regular en una institución de educación superior reconocida por el Estado.',
      'Mantener cuenta bancaria habilitada (CuentaRUT BancoEstado) para recibir las 10 cuotas mensuales.',
    ],
    pasosPostulacion: [
      'Confirma que figuras como beneficiario vigente de BMES en el historial del Portal de Becas JUNAEB.',
      'Completa tu matrícula 2027 dentro de los plazos de tu casa de estudios para que el Mineduc valide la renovación de tu beneficio de arancel.',
      'Revisa en el portal de JUNAEB el estado de renovación automática y verifica que tu institución haya informado correctamente tu matrícula.',
      'Si tu matrícula fue reportada fuera de plazo, solicita regularización en la Dirección de Asuntos Estudiantiles (DAE) de tu institución.',
    ],
    faq: [
      {
        question: '¿Puedo postular por primera vez a la BMES en 2027 si obtuve Gratuidad?',
        answer:
          'No. La BMES no tiene postulación nueva. Si obtienes Gratuidad o una beca de arancel Mineduc en 2027 y cumples el tramo socioeconómico, el apoyo de alimentación que se asigna automáticamente es la BAES (Beca de Alimentación para la Educación Superior).',
      },
      {
        question: '¿Debo llenar el formulario del Portal JUNAEB para renovar la BMES?',
        answer:
          'La BMES opera por renovación automática en base al cruce de matrícula y vigencia del beneficio de arancel Mineduc. Aun así, revisa tu ficha en junaeb.cl para confirmar que no haya observaciones pendientes.',
      },
      {
        question: '¿Cuánto se recibe mensualmente con la BMES?',
        answer:
          'El monto anual referencial de $207.950 se divide en 10 cuotas mensuales de $20.795 entre marzo y diciembre.',
      },
    ],
    fuentes: [
      { label: 'JUNAEB — Beca de Mantención Educación Superior', href: 'https://www.junaeb.cl/' },
      { label: 'ChileAtiende — Becas JUNAEB Educación Superior', href: 'https://www.chileatiende.gob.cl/' },
      { label: 'Ayuda Mineduc — Beneficios de mantención', href: 'https://www.ayudamineduc.cl/' },
    ],
    resumen:
      'Aporte referencial de $207.950 anuales en 10 cuotas. Sin postulaciones nuevas: solo renovación automática para cohortes vigentes con beneficio Mineduc.',
    seoTitle: 'Beca Mantención Educación Superior 2027',
    seoDescription:
      'Reglas 2027 de la BMES JUNAEB ($207.950 en 10 cuotas): por qué no tiene postulación nueva, cómo opera la renovación automática y alternativas vigentes.',
  },
  {
    slug: 'beca-integracion-territorial',
    nombre: 'Beca de Integración Territorial (BIT) y Zonas Aisladas 2027',
    nombreCorto: 'Beca Integración Territorial (BIT)',
    organismo: 'JUNAEB',
    nivelTexto: 'Enseñanza Media y Educación Superior (zonas aisladas)',
    modalidadAcceso: 'Postulación y renovación en Portal de Becas JUNAEB',
    montoReferencialTexto:
      `18,7 UTM al año para mantención (${enPesos(18.7)} con la UTM vigente) más una asignación de traslado: 18,65 UTM desde Isla de Pascua, 5,79 UTM desde Los Lagos, Aysén y Magallanes, y 3,73 UTM desde Juan Fernández`,
    cuotasTexto: 'Mantención en 10 cuotas y traslado en 2 cuotas',
    topeRshTexto: 'Hasta 80% RSH',
    topeRshMax: 80,
    ventana2027: '1 de diciembre de 2026 al 29 de enero de 2027 (12:00 h)',
    tipoCalculadora: 'informativa',
    perfilObjetivo:
      'Estudiantes de Enseñanza Media o Educación Superior con domicilio familiar en las regiones de Aysén o Magallanes, las provincias de Palena o Chiloé, Isla de Pascua o Juan Fernández, que deben irse de su localidad porque allí no existe lo que quieren estudiar.',
    fechasClave: [
      {
        fecha: '1 de diciembre de 2026',
        hito: 'Apertura de postulación y renovación',
        detalle: 'Disponible en el Portal de Becas de JUNAEB junto con Beca Patagonia Aysén y Residencia Indígena.',
      },
      {
        fecha: '29 de enero de 2027 (12:00 horas)',
        hito: 'Cierre del proceso nacional JUNAEB 2027',
        detalle: 'Plazo para cargar antecedentes de residencia y desplazamiento en el portal oficial.',
      },
      HITO_CORTE_RSH,
    ],
    requisitos: [
      'Domicilio familiar en las provincias de Coyhaique, Aysén, General Carrera, Capitán Prat, Palena, Chiloé, Última Esperanza, Magallanes, Tierra del Fuego, Antártica Chilena o Isla de Pascua, o en la comuna de Juan Fernández.',
      'Desplazarte y vivir fuera de tu localidad para estudiar algo que allí no se imparte.',
      'Registro Social de Hogares (RSH) hasta el 80%.',
      'Para postular: promedio 5,0 o más si cursas Enseñanza Media o acabas de egresar de 4° medio; si ya estás en Educación Superior, haber aprobado al menos el 50% de las asignaturas del último año.',
      'Para renovar: pasar de curso en Enseñanza Media o haber aprobado el 100% de las asignaturas en Educación Superior.',
      'En Educación Superior no pueden acceder quienes ya tienen un título ni quienes cursan carreras a distancia, semipresenciales o postgrados.',
    ],
    pasosPostulacion: [
      'Confirma que tu domicilio familiar está en uno de los territorios de la beca. Si eres de Aysén, compara también la Beca Patagonia Aysén; si tienes ascendencia indígena acreditada, la Beca Residencia Indígena.',
      'Actualiza el domicilio en tu Registro Social de Hogares (RSH) para que refleje correctamente tu comuna de origen.',
      'Ingresa al Portal de Becas de JUNAEB antes del 29 de enero de 2027 (12:00 horas) y selecciona la beca territorial que corresponde a tu perfil.',
      'Conserva los documentos que acrediten residencia familiar y traslado estudiantil por si la dirección regional JUNAEB solicita verificación.',
    ],
    faq: [
      {
        question: '¿Qué diferencia hay entre la BIT, la Beca Patagonia Aysén y la Beca Residencia Indígena?',
        answer:
          'Todas apoyan a estudiantes que deben desplazarse desde zonas aisladas o sin oferta académica local, pero difieren en cobertura territorial y requisitos: la BIT cubre un conjunto amplio de comunas aisladas (incluidos territorios insulares y extremos), la Beca Patagonia Aysén se orienta a estudiantes de la Región de Aysén y la Beca Residencia Indígena apoya a estudiantes con calidad indígena acreditada por CONADI que requieren alojamiento para estudiar.',
      },
      {
        question: '¿Debo tener ya arrendada una pieza o matrícula antes del 29 de enero?',
        answer:
          'No es requisito contar con la matrícula definitiva al momento de iniciar la solicitud en el Portal JUNAEB. Ingresa tus datos estimados dentro de la ventana y JUNAEB validará tu matrícula posteriormente.',
      },
      {
        question: '¿El monto de la BIT es igual en todo Chile?',
        answer:
          `La mantención sí: 18,7 UTM al año (${enPesos(18.7)} con la UTM vigente), en 10 cuotas. El traslado depende de dónde vives y se paga en 2 cuotas: 18,65 UTM (${enPesos(18.65)}) desde Isla de Pascua, 5,79 UTM (${enPesos(5.79)}) desde Los Lagos, Aysén y Magallanes, y 3,73 UTM (${enPesos(3.73)}) desde Juan Fernández.`,
      },
    ],
    fuentes: [
      {
        label: 'JUNAEB — Beca Integración Territorial, Educación Superior',
        href: 'https://www.junaeb.cl/becas-junaeb/beca-integracion-territorial-bit-educacion-superior/',
      },
      {
        label: 'JUNAEB — Beca Integración Territorial, Enseñanza Media',
        href: 'https://www.junaeb.cl/beca-integracion-territorial-bit-educacion-media/',
      },
      MANUAL_JUNAEB_2027,
    ],
    accesosOficiales: ACCESOS_JUNAEB,
    resumen:
      'Apoyo de mantención y traslados para estudiantes de zonas aisladas que deben desplazarse para estudiar (junto con Patagonia Aysén y Residencia Indígena).',
    seoTitle: 'Beca Integración Territorial JUNAEB 2027',
    seoDescription:
      'Beca Integración Territorial 2027: 18,7 UTM al año más traslado para estudiantes de Aysén, Magallanes, Chiloé, Palena e islas. Plazo: 29 de enero.',
  },
  {
    slug: 'beca-practica-tecnico-profesional',
    nombre: 'Beca Práctica Técnico Profesional (BPTP) 2027',
    nombreCorto: 'Beca Práctica Técnico Profesional',
    organismo: 'JUNAEB',
    nivelTexto: 'Estudiantes desde 3° medio y egresados de Enseñanza Media Técnico Profesional (EMTP)',
    modalidadAcceso: 'Postulación online en Portal de Becas JUNAEB',
    montoReferencialTexto: '$65.000 (valor referencial anual)',
    cuotasTexto: 'Pago único, de libre disposición',
    topeRshTexto: 'Sin tramo máximo en los requisitos; el RSH sirve para priorizar',
    topeRshMax: null,
    ventana2027: '1 de diciembre de 2026 al 12 de marzo de 2027 (12:00 h)',
    tipoCalculadora: 'informativa',
    perfilObjetivo:
      'Estudiantes desde 3° medio o egresados de un liceo técnico profesional que hacen o empiezan su práctica profesional en 2027.',
    fechasClave: [
      {
        fecha: '1 de diciembre de 2026 al 12 de marzo de 2027 (12:00 h)',
        hito: 'Postulación en el Portal de Becas JUNAEB',
        detalle:
          'Esta beca cierra más tarde que las demás becas JUNAEB, que terminan el 29 de enero.',
      },
      {
        fecha: 'Después de postular',
        hito: 'Tu liceo sube el informe de práctica',
        detalle:
          'El docente que supervisa tu práctica acredita en la plataforma de JUNAEB que la hiciste o la empezaste este año.',
      },
      {
        fecha: 'Resultados 2027: fechas por publicar',
        hito: 'Publicación de resultados',
        detalle:
          'En 2026 se publicaron el 8 de mayo, el 7 de julio, el 7 de octubre y el 6 de noviembre. El calendario 2027 aún no aparece en junaeb.cl (revisado el 25 de diciembre de 2026).',
      },
    ],
    requisitos: [
      'Ser estudiante de 3° medio en adelante o egresado de Enseñanza Media Técnico Profesional, de un establecimiento regido por el DFL N° 2 de 1998 o el Decreto Ley N° 3.166 de 1980.',
      'Estar matriculado en un establecimiento técnico profesional para realizar el plan de práctica.',
      'Hacer o empezar la práctica profesional durante el año en curso.',
      'Que el liceo tenga un informe del docente que supervisa la práctica y lo suba a la plataforma de JUNAEB.',
      'Disponer de CuentaRUT vigente de BancoEstado para recibir la transferencia única.',
    ],
    pasosPostulacion: [
      'Coordina con el encargado de titulación o prácticas de tu liceo EMTP para asegurar que tu plan de práctica esté registrado.',
      'Postula en el Portal de Becas de JUNAEB hasta el 12 de marzo de 2027 a las 12:00 horas y guarda el comprobante.',
      'Revisa en el portal que tu establecimiento haya completado la verificación institucional de la práctica.',
      'Una vez aprobada la nómina de beneficiarios, verifica el depósito único en tu CuentaRUT.',
    ],
    faq: [
      {
        question: '¿Cuánto paga la Beca Práctica Técnico Profesional 2027?',
        answer:
          'Paga $65.000 en una sola cuota, de libre disposición. Es el valor referencial anual que informan JUNAEB y ChileAtiende.',
      },
      {
        question: '¿Hasta cuándo puedo postular?',
        answer:
          'Hasta el 12 de marzo de 2027 a las 12:00 horas. El 29 de enero es el cierre de las otras becas JUNAEB, no de esta.',
      },
      {
        question: '¿Puedo recibirla junto con la Beca Presidente de la República o la Beca Indígena?',
        answer:
          'Sí. El manual de asignación 2027 de JUNAEB la clasifica como beca complementaria, compatible con todas las becas de mantención y de residencia.',
      },
      {
        question: '¿Aplica para prácticas de carreras de CFT o IP?',
        answer:
          'No. Esta beca está dirigida exclusivamente a estudiantes y egresados de Enseñanza Media Técnico Profesional (liceos TP), no a prácticas de educación superior.',
      },
      {
        question: '¿Qué pasa si mi liceo no valida mi práctica a tiempo?',
        answer:
          'La validación del establecimiento educacional es obligatoria para cursar el pago. Contacta al coordinador TP de tu liceo apenas envíes tu postulación para evitar quedar fuera por falta de respaldo institucional.',
      },
    ],
    fuentes: [
      {
        label: 'JUNAEB — Beca Práctica Técnico Profesional',
        href: 'https://www.junaeb.cl/becas-junaeb/beca-practica-tecnico-profesional-bptp-educacion-media/',
      },
      {
        label: 'ChileAtiende — Beca Práctica Técnico Profesional',
        href: 'https://www.chileatiende.gob.cl/fichas/4598-beca-practica-tecnico-profesional',
      },
      MANUAL_JUNAEB_2027,
    ],
    accesosOficiales: ACCESOS_JUNAEB,
    respuestaDirecta:
      'La Beca Práctica Técnico Profesional paga $65.000 en una sola cuota a estudiantes desde 3° medio y egresados de liceos técnicos que hacen su práctica en 2027. Se postula en el Portal de Becas de JUNAEB hasta el 12 de marzo de 2027 a las 12:00 horas, y el liceo debe acreditar la práctica.',
    resumen:
      '$65.000 en una cuota para estudiantes desde 3° medio y egresados de liceos técnicos que hacen su práctica. Postulación hasta el 12 de marzo de 2027.',
    // W18 (2026-12-20): title con la acción y bloque de validación del liceo.
    seoTitle: 'Beca Práctica Técnico Profesional 2027: cómo postular',
    seccionClave: {
      id: 'que-valida-el-liceo',
      titulo: '¿Qué debe validar mi liceo?',
      items: [
        'Que eres estudiante o egresado de Enseñanza Media Técnico Profesional del establecimiento.',
        'Que tu práctica profesional está matriculada y supervisada en el periodo de la convocatoria.',
        'El docente que supervisa la práctica sube el informe a la plataforma de JUNAEB: sin él no se paga la beca.',
        'Pide al encargado de prácticas o titulación que confirme el registro apenas envíes tu postulación.',
      ],
    },
    seoDescription:
      'Beca Práctica Técnico Profesional 2027: $65.000 en una cuota. Postula en JUNAEB hasta el 12 de marzo y revisa los requisitos y qué informa tu liceo.',
  },
  {
    slug: 'tne-2027-revalidacion',
    nombre: 'TNE 2027: Tarjeta Nacional Estudiantil (Primera vez y Revalidación)',
    nombreCorto: 'TNE 2027 (Pase Escolar)',
    organismo: 'JUNAEB',
    nivelTexto: 'Básica (desde 5°), Media y Educación Superior (y casos acreditados de postgrado)',
    modalidadAcceso: 'Gestión institucional (colegio/IES) + captura fotográfica y revalidación',
    montoReferencialTexto:
      'Tarifa liberada en Educación Básica y tarifa rebajada en Media y Superior los 365 días del año',
    cuotasTexto: 'Vigencia anual continua las 24 horas en transporte público',
    topeRshTexto: 'Sin tope RSH en colegios públicos/subvencionados; particulares pagados requieren carta de desmedro',
    topeRshMax: null,
    ventana2027: 'Captura fotográfica desde admisión 2027; revalidación habitual hasta el 31 de mayo de 2027',
    tipoCalculadora: 'informativa',
    perfilObjetivo:
      'Estudiantes de 5° básico a 4° medio y de Educación Superior regular que utilizan transporte público durante todo el año en Chile.',
    fechasClave: [
      {
        fecha: 'Enero–marzo de 2027',
        hito: 'Captura fotográfica para TNE primera vez',
        detalle: 'Estudiantes que pasan a 5° básico, 1° medio o 1° año de Educación Superior suben su foto en tne.cl o módulos presenciales.',
      },
      {
        fecha: 'Abril–mayo de 2027 (plazo habitual)',
        hito: 'Revalidación TNE 2027',
        detalle: 'En la RM se revalida pasando la tarjeta por un tótem bip!; en regiones mediante pegado de sello holográfico o validación electrónica local.',
      },
    ],
    requisitos: [
      'Ser estudiante regular de Educación Básica (5° a 8°), Media (1° a 4°) o Educación Superior en instituciones reconocidas por el Mineduc.',
      'Primera vez (5° básico, 1° medio o 1° año superior): realizar la captura fotográfica en el portal tne.cl o en módulos autorizados.',
      'Estudiantes de colegios particulares pagados: presentar carta de desmedro socioeconómico emitida por el establecimiento según las reglas de JUNAEB.',
      'Educación Superior: haber sido inscrito por tu casa de estudios y cancelar el arancel administrativo de emisión/revalidación cuando corresponda.',
    ],
    pasosPostulacion: [
      'Si cambias de ciclo (5° básico, 1° medio o 1° año superior), ingresa a tne.cl para tomarte la foto digital o acude a un punto de captura fotográfica habilitado.',
      'En educación superior, confirma con tu Dirección de Asuntos Estudiantiles (DAE) el registro en el sistema TNE y el pago del trámite de tarjeta nueva o revalidación.',
      'Si ya tienes tarjeta plástica en buen estado y sigues en el mismo nivel, revalídala en 2027: en la Región Metropolitana insértala en un tótem bip! hasta ver el mensaje «Pase extendido»; en regiones, acude al punto de pegado de sello 2027.',
      'Si tu tarjeta está rota o extraviada, solicita reposición en tne.cl con constancia o documentación vigente según tu región.',
    ],
    faq: [
      {
        question: '¿La TNE sirve en verano, feriados y fines de semana?',
        answer:
          'Sí. La Tarjeta Nacional Estudiantil otorga tarifa rebajada (o liberada en enseñanza básica) las 24 horas del día, los 365 días del año en el transporte público adherido.',
      },
      {
        question: '¿Cómo obtienen la TNE los estudiantes de colegios particulares pagados?',
        answer:
          'Los colegios particulares pagados deben acreditar la situación de desmedro socioeconómico del estudiante mediante la carta oficial correspondiente ante JUNAEB para habilitar la emisión o revalidación.',
      },
      {
        question: '¿Qué ocurre si no revalido mi TNE antes del vencimiento de mayo?',
        answer:
          'Si vence el periodo de vigencia anterior sin revalidar en tótem bip! (RM) o sin sello 2027 (regiones), el transporte cobrará tarifa adulto hasta que completes la revalidación.',
      },
    ],
    fuentes: [
      { label: 'TNE — Portal oficial Tarjeta Nacional Estudiantil', href: 'https://www.tne.cl/' },
      { label: 'JUNAEB — Información TNE', href: 'https://www.junaeb.cl/' },
      { label: 'ChileAtiende — Tarjeta Nacional Estudiantil (TNE)', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Tarifa escolar los 365 días del año. Primera vez en 5° básico, 1° medio y 1° año superior; revalidación 2027 en tótems bip! (RM) o sello regional.',
    seoTitle: 'TNE 2027: pase escolar y revalidación',
    seoDescription:
      'Cómo sacar la TNE 2027 por primera vez, captura fotográfica, carta de desmedro en colegios particulares pagados y revalidación en tótems bip! o regiones.',
  },

  // ============================================
  // MINEDUC / FUAS (7–11)
  // ============================================
  {
    slug: 'gratuidad-2027',
    nombre: 'Gratuidad Educación Superior 2027',
    nombreCorto: 'Gratuidad 2027',
    organismo: 'Mineduc / FUAS',
    nivelTexto: 'Pregrado en Universidades, IP y CFT adscritos a Gratuidad',
    modalidadAcceso: 'Postulación mediante FUAS (fuas.cl)',
    montoReferencialTexto:
      '100% de la matrícula y del arancel anual durante la duración formal de la carrera',
    cuotasTexto: 'Cobertura directa en la institución (sin deuda ni copago dentro de duración formal)',
    topeRshTexto: 'Hasta 60% de menores ingresos en RSH',
    topeRshMax: 60,
    ventana2027: 'Preselección 14 ene · Asignación 10 mar · Apelación 10–25 mar 2027',
    tipoCalculadora: 'arancel',
    modalidadArancel: 'gratuidad',
    perfilObjetivo:
      'Estudiantes provenientes del 60% de hogares de menores ingresos (RSH ≤ 60%) que se matriculan en una universidad, IP o CFT adscrito a la política de Gratuidad.',
    fechasClave: [...FECHAS_CLAVE_BECAS_2027.fuasHitos],
    requisitos: [
      'Pertenecer al 60% de menores ingresos según el Registro Social de Hogares (RSH) y la evaluación socioeconómica del FUAS.',
      'Matricularse en una institución de educación superior (universidad, instituto profesional o centro de formación técnica) adscrita a Gratuidad en 2027.',
      'No contar con un título profesional previo ni un grado de licenciatura terminal obtenido en instituciones nacionales o extranjeras (salvo excepciones legales como pedagogía o continuidad técnico-profesional).',
      'Tener nacionalidad chilena, o ser extranjero con permanencia definitiva o residencia y enseñanza media completa cursada en Chile.',
      'Mantener matrícula vigente dentro de la duración formal de la carrera.',
    ],
    pasosPostulacion: [
      'Revisa tu resultado de Preselección FUAS el 14 de enero de 2027 en resultados.beneficiosestudiantiles.cl.',
      'Confirma que la universidad, IP o CFT donde te matricules esté oficialmente adscrito a Gratuidad para Admisión 2027.',
      'Si tu resultado solicita acreditación socioeconómica, entrega los documentos de respaldo en la unidad de bienestar estudiantil al matricularte.',
      'Revisa la Asignación Inicial el 10 de marzo de 2027; si no resultas asignado, presenta apelación online entre el 10 y el 25 de marzo de 2027.',
    ],
    faq: [
      {
        question: '¿Con Gratuidad debo pagar matrícula o brecha entre arancel real y de referencia?',
        answer:
          'No. Durante la duración formal de tu carrera en una institución adscrita a Gratuidad, el Estado financia el 100% de la matrícula y del arancel sin cobros de brecha al estudiante.',
      },
      {
        question: '¿Qué pasa si me atraso más allá de la duración formal de la carrera?',
        answer:
          'Si excedes la duración formal, pierdes la cobertura gratuita para los semestres adicionales. Por ley, durante el primer año de atraso la institución solo puede cobrarte hasta el 50% del arancel regulado, o puedes financiarlo con crédito o recursos propios.',
      },
      {
        question: '¿Si tengo RSH 60% pero me matriculo en una universidad no adscrita recibo Gratuidad?',
        answer:
          'No. La adscripción institucional es obligatoria: si te matriculas en una institución no adscrita a Gratuidad, el beneficio no se activa y pasarás a optar a becas de arancel o créditos según tus requisitos.',
      },
      {
        question: '¿Gratuidad incluye automáticamente la Beca BAES de alimentación?',
        answer:
          'Los estudiantes que obtienen Gratuidad (deciles 1 al 6) suelen recibir automáticamente la Beca de Alimentación para la Educación Superior (BAES) de JUNAEB sin tener que postular aparte, una vez confirmada la matrícula.',
      },
    ],
    fuentes: [
      { label: 'Mineduc — Gratuidad Educación Superior', href: 'https://portal.beneficiosestudiantiles.cl/gratuidad' },
      { label: 'FUAS — Formulario Único de Acreditación Socioeconómica', href: 'https://www.fuas.cl/' },
      { label: 'ChileAtiende — Gratuidad en la educación superior', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Cubre el 100% de matrícula y arancel por la duración formal en universidades, IP y CFT adscritos para hogares en el RSH ≤ 60%.',
    seoTitle: 'Gratuidad 2027: requisitos, RSH y FUAS',
    seoDescription:
      'Requisitos de Gratuidad 2027 (RSH ≤ 60% e instituciones adscritas), hitos FUAS (14 ene, 10 mar y apelación 10–25 mar) y qué ocurre si te atrasas.',
  },
  {
    slug: 'beca-bicentenario-2027',
    nombre: 'Beca Bicentenario (BB) 2027',
    nombreCorto: 'Beca Bicentenario (BB)',
    organismo: 'Mineduc / FUAS',
    nivelTexto: 'Pregrado en Universidades del CRUCH y privadas adscritas',
    modalidadAcceso: 'Postulación mediante FUAS (fuas.cl)',
    montoReferencialTexto: 'Cubre hasta el 100% del arancel de referencia anual de la carrera',
    cuotasTexto: 'Transferencia directa a la universidad (no cubre matrícula ni brecha real)',
    topeRshTexto: 'Hasta 70% de menores ingresos en RSH',
    topeRshMax: 70,
    ventana2027: 'Preselección 14 ene · Asignación 10 mar · Apelación 10–25 mar 2027',
    tipoCalculadora: 'arancel',
    modalidadArancel: 'arancel_referencia',
    perfilObjetivo:
      'Estudiantes del 70% de menores ingresos con puntaje PAES vigente que ingresan a universidades del Consejo de Rectores (CRUCH) o privadas adscritas al sistema.',
    fechasClave: [...FECHAS_CLAVE_BECAS_2027.fuasHitos],
    requisitos: [
      'Pertenecer al 70% de la población de menores ingresos del país según evaluación FUAS y RSH.',
      'Cumplir con el puntaje PAES promedio vigente exigido por Mineduc para Admisión 2027 entre Competencia Lectora y Matemática 1.',
      'Matricularse en primer año en una universidad perteneciente al CRUCH o en una universidad privada acreditada y elegible para Beca Bicentenario.',
      'No poseer un título profesional ni técnico previo.',
    ],
    pasosPostulacion: [
      'Postula en el Formulario Único de Acreditación Socioeconómica (FUAS) y revisa la Preselección el 14 de enero de 2027.',
      'Verifica el arancel de referencia de tu carrera en beneficiosestudiantiles.cl y compáralo con el arancel real que cobra tu universidad para calcular la brecha.',
      'Matricúlate dentro de los plazos de Admisión 2027 y presenta documentación socioeconómica si el resultado exige acreditación.',
      'Consulta la Asignación Inicial el 10 de marzo de 2027 y, si procede, apela online entre el 10 y el 25 de marzo.',
    ],
    faq: [
      {
        question: '¿La Beca Bicentenario cubre el total del arancel universitario?',
        answer:
          'Cubre el arancel de referencia fijado por el Mineduc, no el arancel real completo ni la matrícula. Si el arancel real de tu carrera supera al de referencia, deberás cubrir la brecha con beca interna, ahorro o crédito complementario (FSCU/CAE).',
      },
      {
        question: '¿Sirve la Beca Bicentenario en institutos profesionales o CFT?',
        answer:
          'No. La Beca Bicentenario aplica únicamente a carreras regulares en universidades del CRUCH y universidades privadas elegibles. Para IP y CFT existen la Beca Nuevo Milenio y la Beca Juan Gómez Millas.',
      },
      {
        question: '¿Se puede complementar la Beca Bicentenario con Fondo Solidario o CAE?',
        answer:
          'Sí, puedes complementar la brecha entre el arancel real y el arancel de referencia con un crédito estudiantil o beca institucional, respetando los topes y reglas vigentes de compatibilidad del Mineduc.',
      },
    ],
    fuentes: [
      { label: 'Mineduc — Beca Bicentenario', href: 'https://portal.beneficiosestudiantiles.cl/becas-y-creditos/beca-bicentenario-bb' },
      { label: 'Mineduc — Aranceles de referencia', href: 'https://portal.beneficiosestudiantiles.cl/aranceles-de-referencia' },
      { label: 'ChileAtiende — Beca Bicentenario', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Financia el arancel de referencia anual en universidades del CRUCH y privadas adscritas para hogares en RSH ≤ 70% con puntaje PAES vigente.',
    seoTitle: 'Beca Bicentenario 2027: montos y PAES',
    seoDescription:
      'Requisitos de la Beca Bicentenario 2027 (RSH ≤ 70%, PAES y universidades elegibles), cobertura del arancel de referencia y calculadora de brecha.',
  },
  {
    slug: 'beca-nuevo-milenio-2027',
    nombre: 'Beca Nuevo Milenio (BNM) 2027',
    nombreCorto: 'Beca Nuevo Milenio (BNM)',
    organismo: 'Mineduc / FUAS',
    nivelTexto: 'Carreras técnicas o profesionales en CFT e IP acreditados',
    modalidadAcceso: 'Postulación mediante FUAS (fuas.cl)',
    montoReferencialTexto:
      'Aporte anual fijo de arancel según tramo y años de acreditación del CFT o IP (fijado en bases Mineduc)',
    cuotasTexto: 'Abono directo al arancel anual en la institución (no cubre matrícula)',
    topeRshTexto: 'Hasta 70% de menores ingresos en RSH',
    topeRshMax: 70,
    ventana2027: 'Preselección 14 ene · Asignación 10 mar · Apelación 10–25 mar 2027',
    tipoCalculadora: 'arancel',
    modalidadArancel: 'monto_fijo',
    montoFijoAnualClp: 600_000,
    perfilObjetivo:
      'Estudiantes del 70% de menores ingresos con NEM igual o superior a 5,0 que cursan carreras técnico-profesionales en Centros de Formación Técnica (CFT) o Institutos Profesionales (IP) acreditados.',
    fechasClave: [...FECHAS_CLAVE_BECAS_2027.fuasHitos],
    requisitos: [
      'Pertenecer al 70% de menores ingresos según el Registro Social de Hogares (RSH) y evaluación FUAS.',
      'Acreditar un promedio de notas de Enseñanza Media (NEM) igual o superior a 5,0.',
      'Matricularse en una carrera técnica o profesional impartida por un CFT o IP acreditado ante la CNA (el monto anual varía según los años de acreditación institucional y tramo BNM).',
      'No se exige puntaje PAES para postular a la Beca Nuevo Milenio.',
    ],
    pasosPostulacion: [
      'Revisa en beneficiosestudiantiles.cl los años de acreditación del CFT o IP que elegiste, ya que determinan el tramo y monto de la BNM.',
      'Consulta la Preselección FUAS el 14 de enero de 2027.',
      'Formaliza tu matrícula en el CFT o IP acreditado y cumple con la acreditación socioeconómica si corresponde.',
      'Revisa tu Asignación Inicial el 10 de marzo de 2027 y usa la ventana de apelación del 10 al 25 de marzo si tu resultado presenta diferencias.',
    ],
    faq: [
      {
        question: '¿Necesito rendir la PAES para obtener la Beca Nuevo Milenio 2027?',
        answer:
          'No. A diferencia de la Beca Bicentenario o Juan Gómez Millas, la Beca Nuevo Milenio evalúa tu promedio de notas de Enseñanza Media (NEM ≥ 5,0) y tu situación socioeconómica (RSH ≤ 70%), sin exigir puntaje PAES.',
      },
      {
        question: '¿Por qué cambia el monto de la Beca Nuevo Milenio entre un IP y otro?',
        answer:
          'Las bases de Mineduc establecen tramos según el nivel de vulnerabilidad (RSH) y la cantidad de años de acreditación institucional del CFT o IP donde te matricules: a mayor acreditación institucional, mayor aporte anual.',
      },
      {
        question: '¿Puedo combinar Beca Nuevo Milenio con CAE?',
        answer:
          'Sí. Si el aporte anual de la Beca Nuevo Milenio no alcanza a cubrir el arancel de tu carrera técnica o profesional, puedes complementar el saldo pendiente con Crédito con Garantía Estatal (CAE).',
      },
    ],
    fuentes: [
      { label: 'Mineduc — Beca Nuevo Milenio', href: 'https://portal.beneficiosestudiantiles.cl/becas-y-creditos/beca-nuevo-milenio-bnm' },
      { label: 'FUAS — Postulación a becas técnicas', href: 'https://www.fuas.cl/' },
      { label: 'ChileAtiende — Beca Nuevo Milenio', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Apoyo anual al arancel en CFT e IP acreditados sin exigir PAES. Requiere RSH ≤ 70% y NEM ≥ 5,0; tramos según acreditación institucional.',
    seoTitle: 'Beca Nuevo Milenio 2027: IP, CFT y NEM',
    seoDescription:
      'Requisitos de Beca Nuevo Milenio 2027 (RSH ≤ 70%, NEM ≥ 5,0, sin PAES), tramos según acreditación de IP/CFT y fechas oficiales FUAS.',
  },
  {
    slug: 'beca-juan-gomez-millas-2027',
    nombre: 'Beca Juan Gómez Millas (BJGM y Extranjeros) 2027',
    nombreCorto: 'Beca Juan Gómez Millas (BJGM)',
    organismo: 'Mineduc / FUAS',
    nivelTexto: 'Pregrado en Universidades, IP y CFT acreditados',
    modalidadAcceso: 'Postulación mediante FUAS (fuas.cl)',
    montoReferencialTexto: 'Aporte anual referencial de $1.150.000/año al arancel (bases Mineduc)',
    cuotasTexto: 'Abono directo al arancel de la institución (no cubre matrícula ni diferencia de arancel)',
    topeRshTexto: 'Hasta 70% de menores ingresos en RSH',
    topeRshMax: 70,
    ventana2027: 'Preselección 14 ene · Asignación 10 mar · Apelación 10–25 mar 2027',
    tipoCalculadora: 'arancel',
    modalidadArancel: 'monto_fijo',
    montoFijoAnualClp: 1_150_000,
    perfilObjetivo:
      'Estudiantes chilenos o extranjeros (con enseñanza media cursada en Chile en modalidad BJGM Extranjeros) del 70% de menores ingresos con puntaje PAES vigente que estudian en universidades, IP o CFT acreditados.',
    fechasClave: [...FECHAS_CLAVE_BECAS_2027.fuasHitos],
    requisitos: [
      'Pertenecer al 70% de menores ingresos del país según el Registro Social de Hogares (RSH) y evaluación FUAS.',
      'Cumplir el puntaje PAES promedio vigente definido por Mineduc para el proceso de Admisión 2027.',
      'Matricularse en primer año en una universidad, instituto profesional o CFT acreditado (al menos 4 años de acreditación según exigencia general de bases).',
      'En modalidad BJGM Extranjeros: provenir de América Latina o el Caribe y haber cursado la enseñanza media completa en Chile (o cumplir la residencia exigida en bases Mineduc).',
    ],
    pasosPostulacion: [
      'Completa el FUAS en el plazo correspondiente y revisa tu Preselección el 14 de enero de 2027.',
      'Calcula cuánto queda por financiar al restar $1.150.000 anuales del arancel real de tu carrera.',
      'Matricúlate en una institución acreditada y acredita tu situación socioeconómica si el sistema lo pide.',
      'Verifica la Asignación Inicial el 10 de marzo de 2027 y, si existió un error o cambio de ingresos, apela entre el 10 y el 25 de marzo.',
    ],
    faq: [
      {
        question: '¿Cuánto aporta la Beca Juan Gómez Millas al año?',
        answer:
          'Entrega un aporte anual referencial de $1.150.000 destinado directamente a descontar el arancel anual de tu carrera. Si tu arancel es menor a $1.150.000, cubre hasta el valor del arancel; si es mayor, la diferencia se financia con otros medios o crédito.',
      },
      {
        question: '¿En qué se diferencia la BJGM de la Beca Bicentenario?',
        answer:
          'La Beca Bicentenario cubre el arancel de referencia completo pero solo en universidades elegibles (CRUCH y privadas adscritas). La BJGM entrega un monto fijo referencial de $1.150.000 al año, pero permite estudiar en un espectro más amplio de universidades privadas, IP y CFT acreditados.',
      },
      {
        question: '¿Los estudiantes extranjeros pueden postular a la Beca Juan Gómez Millas?',
        answer:
          'Sí. Existe la línea específica Beca Juan Gómez Millas Extranjeros para estudiantes de América Latina y el Caribe con residencia y trayectoria escolar en Chile que cumplan el RSH ≤ 70% y puntaje PAES.',
      },
    ],
    fuentes: [
      { label: 'Mineduc — Becas de Arancel (Juan Gómez Millas)', href: 'https://portal.beneficiosestudiantiles.cl/becas/becas-de-arancel' },
      { label: 'FUAS — Postulación oficial', href: 'https://www.fuas.cl/' },
      { label: 'ChileAtiende — Beca Juan Gómez Millas', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Aporte referencial de $1.150.000 anuales para universidades, IP y CFT acreditados (incluye modalidad extranjeros). Requiere RSH ≤ 70% y PAES.',
    seoTitle: 'Beca Juan Gómez Millas 2027: requisitos',
    seoDescription:
      'Monto anual referencial ($1.150.000), requisitos RSH ≤ 70% y PAES, modalidad extranjeros y cómo calcular el copago restante de tu carrera en 2027.',
  },
  {
    slug: 'beca-vocacion-de-profesor-2027',
    nombre: 'Beca Vocación de Profesor (BVP) 2027',
    nombreCorto: 'Beca Vocación de Profesor (BVP)',
    organismo: 'Mineduc / FUAS',
    nivelTexto: 'Pedagogías, Educación Parvularia y Licenciados/Profesionales en programas elegibles',
    modalidadAcceso: 'Formulario SEPARADO y específico en plataforma Mineduc (NO basta el FUAS)',
    montoReferencialTexto:
      'Cubre hasta 100% de matrícula y arancel real en carreras elegibles (+ eventuales aportes complementarios según tramo PAES)',
    cuotasTexto: 'Cobertura anual directa con compromiso de retribución docente en el sistema público/subvencionado',
    topeRshTexto: 'Sin requisito socioeconómico (no exige tope RSH)',
    topeRshMax: null,
    ventana2027: 'Formulario específico BVP + hitos Mineduc (Preselección 14 ene · Asignación 10 mar)',
    tipoCalculadora: 'arancel',
    modalidadArancel: 'gratuidad',
    alertaCritica: {
      titulo: 'ALERTA CRÍTICA: exige formulario separado — NO basta rellenar el FUAS general',
      cuerpo:
        'Un error muy frecuente que deja a postulantes fuera es completar únicamente el FUAS general. La Beca Vocación de Profesor (Pedagogías y Licenciados/Profesionales) exige llenar su formulario específico y separado en la plataforma oficial de Beneficios Estudiantiles del Mineduc. Además, implica firmar un compromiso legal de retribución laboral en establecimientos públicos o subvencionados tras titularte.',
    },
    perfilObjetivo:
      'Estudiantes con puntaje PAES destacado que ingresan por primera vez a carreras de Pedagogía, Educación Parvularia o Educación Diferencial acreditadas, así como licenciados y profesionales que cursan un programa de formación pedagógica elegible.',
    fechasClave: [
      {
        fecha: 'Ventana oficial BVP en portal Mineduc',
        hito: 'Llenado del formulario específico de Beca Vocación de Profesor',
        detalle: 'Debe completarse de forma independiente al FUAS general en portal.beneficiosestudiantiles.cl.',
      },
      {
        fecha: '14 de enero de 2027',
        hito: 'Resultados de Preselección',
        detalle: 'Confirmación del cumplimiento de puntajes y requisitos previos.',
      },
      {
        fecha: '10 de marzo de 2027 · Apelación 10–25 marzo',
        hito: 'Asignación Inicial y firma de compromiso',
        detalle: 'Tras matricularte en una carrera elegible y firmar el compromiso de retribución, se formaliza la asignación.',
      },
    ],
    requisitos: [
      'Completar el formulario específico de Beca Vocación de Profesor (no se postula solo con el FUAS general).',
      'Matricularse en primer año en una carrera de Pedagogía, Educación Parvularia o Educación Diferencial elegible y acreditada (o programa de Licenciados/Profesionales elegible).',
      'Cumplir con el puntaje PAES exigido en las bases vigentes de Mineduc (y los requisitos de ingreso a pedagogías de la Ley 20.903).',
      'No existe requisito de tramo en el Registro Social de Hogares (RSH): el beneficio se otorga por mérito académico y compromiso vocacional.',
      'Comprometerse legalmente a trabajar en establecimientos educacionales municipales, SLEP, particulares subvencionados o de administración delegada una vez titulado por el plazo exigido en bases.',
    ],
    pasosPostulacion: [
      'Confirma en beneficiosestudiantiles.cl que la carrera y universidad de Pedagogía a la que postulas está en la nómina de programas elegibles para BVP 2027.',
      'Ingresa a la plataforma oficial de Mineduc y completa el formulario ESPECÍFICO de Beca Vocación de Profesor (aunque ya hayas llenado el FUAS general).',
      'Revisa la Preselección el 14 de enero de 2027 y matricúlate en tu carrera elegible.',
      'Verifica la Asignación Inicial el 10 de marzo de 2027 y suscribe el convenio de retribución exigido por Mineduc; si hay observaciones, apela entre el 10 y el 25 de marzo.',
    ],
    faq: [
      {
        question: '¿Si llené el FUAS general quedo automáticamente postulando a la Beca Vocación de Profesor?',
        answer:
          'No. Debes completar el formulario separado y específico de la Beca Vocación de Profesor en la plataforma oficial de Mineduc. Omitir ese formulario deja tu postulación fuera de la BVP aunque cumplas el puntaje PAES.',
      },
      {
        question: '¿Importa el tramo de mi Registro Social de Hogares para la BVP?',
        answer:
          'No. La Beca Vocación de Profesor no exige requisitos socioeconómicos ni tope de RSH; evalúa el puntaje PAES, la elegibilidad de la carrera de Pedagogía y la firma del compromiso de ejercicio docente.',
      },
      {
        question: '¿Qué pasa si después de titularme no cumplo la retribución en un colegio público o subvencionado?',
        answer:
          'El incumplimiento injustificado del compromiso de retribución laboral implica la obligación de restituir los recursos recibidos al Estado según el convenio suscrito con el Mineduc.',
      },
    ],
    fuentes: [
      { label: 'Mineduc — Beca Vocación de Profesor', href: 'https://portal.beneficiosestudiantiles.cl/becas-y-creditos/beca-vocacion-de-profesor-pedagogias-bvp-pedagogia' },
      { label: 'BCN — Ley 20.903 Sistema de Desarrollo Profesional Docente', href: 'https://www.bcn.cl/leychile/navegar?idNorma=1087343' },
      { label: 'ChileAtiende — Beca Vocación de Profesor', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Cubre matrícula y arancel en Pedagogías elegibles sin tope RSH. ALERTA: exige formulario separado en Mineduc (no basta el FUAS general).',
    seoTitle: 'Beca Vocación de Profesor 2027: postular',
    seoDescription:
      'Por qué la Beca Vocación de Profesor 2027 exige formulario separado al FUAS, requisitos PAES sin tope RSH, compromiso docente y fechas clave.',
  },

  // ============================================
  // ANID POSTGRADO (12–13)
  // ============================================
  {
    slug: 'beca-magister-nacional-anid',
    nombre: 'Beca Magíster Nacional ANID 2027',
    nombreCorto: 'Beca Magíster Nacional ANID',
    organismo: 'ANID',
    nivelTexto: 'Postgrado — Programas de Magíster acreditados en Chile',
    modalidadAcceso: 'Concurso anual en Sistema de Postulación en Línea ANID (anid.cl)',
    montoReferencialTexto:
      'Manutención base anual hasta $5.883.360 (reajustable por IPC), arancel hasta $1.000.000/año, salud hasta $407.880/año y 5% por hijo/a menor de 18 años',
    cuotasTexto: 'Duración máxima 2 años; manutención mensual directa y arancel pagado a la universidad',
    topeRshTexto: 'Sin requisito RSH (asignación por mérito académico y evaluación concursable)',
    topeRshMax: null,
    ventana2027: 'Convocatoria anual según calendario oficial en anid.cl y fondos.gob.cl',
    tipoCalculadora: 'anid',
    anidTipo: 'magister',
    perfilObjetivo:
      'Profesionales y licenciados chilenos o extranjeros con permanencia definitiva admitidos o en proceso de postulación a programas de Magíster acreditados por la CNA en universidades chilenas.',
    fechasClave: [
      {
        fecha: 'Publicación de bases anuales en anid.cl',
        hito: 'Apertura concurso Beca de Magíster Nacional',
        detalle: 'Revisa fechas exactas de apertura, cierre de cartas de recomendación y actualización anual de manutención por IPC.',
      },
      {
        fecha: 'Hasta 2 años de cobertura máxima',
        hito: 'Duración oficial de la beca',
        detalle: 'Cubre hasta 24 meses desde el inicio del programa, con extensión pre y postnatal de hasta 6 meses cuando corresponda.',
      },
    ],
    requisitos: [
      'Poseer grado académico de licenciado o título profesional equivalente y excelencia académica acreditada según bases ANID (notas de pregrado y ranking de egreso).',
      'Estar en proceso de postulación, aceptado o cursando un programa de Magíster acreditado ante la Comisión Nacional de Acreditación (CNA) en Chile.',
      'Ser chileno o extranjero con permanencia definitiva vigente en Chile.',
      'Presentar cartas de recomendación académicas, objetivos de estudio, currículum y certificados obligatorios dentro de la plataforma ANID sin errores de admisibilidad.',
      'Considerar la brecha de arancel: ANID paga hasta $1.000.000 anuales directo a la universidad; la diferencia debe cubrirse con beca interna universitaria o recursos propios.',
    ],
    pasosPostulacion: [
      'Verifica en la CNA y en la universidad que tu programa de Magíster tenga acreditación vigente a la fecha de cierre del concurso.',
      'Reúne con anticipación tu certificado de notas de pregrado, certificado de ranking de egreso, título/licenciatura y solicita tus cartas de recomendación.',
      'Crea o actualiza tu perfil en el Sistema de Postulación en Línea de ANID (anid.cl) y revisa la resolución anual para confirmar el monto de manutención reajustado por IPC.',
      'Calcula tu brecha de arancel (arancel del programa menos $1.000.000) y consulta en tu universidad si eximen o rebajan la diferencia a becarios ANID.',
      'Envía la postulación con al menos 48 horas de margen antes del cierre para validar que todas las cartas de recomendación estén cargadas.',
    ],
    faq: [
      {
        question: '¿Cuánto paga al mes la Beca Magíster Nacional ANID?',
        answer:
          'La manutención base anual de referencia asciende a $5.883.360 ($490.280 mensuales aprox.), reajustable anualmente según la variación del IPC definida por acto administrativo de ANID. A ello se suma un 5% mensual adicional por cada hijo/a menor de 18 años.',
      },
      {
        question: '¿La beca ANID cubre el 100% del arancel del Magíster?',
        answer:
          'No necesariamente. ANID transfiere directo a la universidad un tope máximo anual de $1.000.000 por concepto de arancel y matrícula. Si el programa cuesta más, el saldo constituye una brecha que debes cubrir mediante becas internas universitarias o aporte propio.',
      },
      {
        question: '¿Qué beneficios adicionales entrega la Beca Magíster Nacional?',
        answer:
          'Incluye cobertura de salud hasta $407.880 anuales, asignación por cada hijo/a menor de 18 años equivalente al 5% de la manutención mensual y extensión de beca por concepto de pre y postnatal por hasta 6 meses.',
      },
      {
        question: '¿Existe una versión para estudiar Magíster en el extranjero?',
        answer:
          'Sí, Becas Chile Extranjero de ANID contempla pasajes, arancel, manutención mensual diferenciada por país de destino según tabla OCDE/ANID, asignación por cónyuge/hijos y seguro de salud, con obligación de retorno y retribución en Chile.',
      },
    ],
    fuentes: [
      { label: 'ANID — Capital Humano y Beca Magíster Nacional', href: 'https://www.anid.cl/' },
      { label: 'Fondos.gob.cl — Concursos ANID', href: 'https://www.fondos.gob.cl/' },
      { label: 'ChileAtiende — Beca de Magíster Nacional ANID', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Manutención base hasta $5.883.360/año (reajustable por IPC), arancel hasta $1.000.000/año, salud $407.880/año y 5% por hijo/a hasta por 2 años.',
    seoTitle: 'Beca Magíster Nacional ANID 2027: montos',
    seoDescription:
      'Montos y calculadora de la Beca Magíster Nacional ANID 2027: manutención base $5.883.360, tope arancel $1.000.000, salud, hijos 5% y brecha real.',
  },
  {
    slug: 'beca-doctorado-nacional-anid',
    nombre: 'Beca Doctorado Nacional ANID 2027',
    nombreCorto: 'Beca Doctorado Nacional ANID',
    organismo: 'ANID',
    nivelTexto: 'Postgrado — Programas de Doctorado acreditados en Chile',
    modalidadAcceso: 'Concurso anual en Sistema de Postulación en Línea ANID (anid.cl)',
    montoReferencialTexto:
      'Manutención base $7.800.000/año reajustable por IPC acumulado en resolución anual, arancel hasta $2.700.000/año, salud $407.880/año, 5% por hijo/a y gastos operacionales hasta $2.678.000/año',
    cuotasTexto: 'Duración máxima 4 años (+ hasta 6 meses extensión redacción tesis)',
    topeRshTexto: 'Sin requisito RSH (evaluación concursable por mérito académico e investigación)',
    topeRshMax: null,
    ventana2027: 'Convocatoria anual según calendario oficial en anid.cl y fondos.gob.cl',
    tipoCalculadora: 'anid',
    anidTipo: 'doctorado',
    perfilObjetivo:
      'Investigadores y graduados admitidos o en postulación a programas de Doctorado acreditados en universidades chilenas con dedicación exclusiva a investigación.',
    fechasClave: [
      {
        fecha: 'Convocatoria anual ANID (revisar anid.cl)',
        hito: 'Apertura y cierre concurso Doctorado Nacional',
        detalle: 'Confirma el monto de manutención reajustado por IPC en la resolución anual vigente y las fechas de cierre.',
      },
      {
        fecha: 'Hasta 4 años + 6 meses tesis',
        hito: 'Plazo máximo de financiamiento',
        detalle: 'Incluye posibilidad de postular a beneficios complementarios desde el 2°/3° año (gastos operacionales y pasantías).',
      },
    ],
    requisitos: [
      'Poseer grado académico de licenciado, magíster o título profesional equivalente con acreditación de excelencia académica y ranking de egreso.',
      'Estar en proceso de postulación, aceptado o cursando un programa de Doctorado acreditado ante la CNA en Chile.',
      'Presentar declaración de intereses e investigación, trayectoria académica/publicaciones y cartas de recomendación en plataforma ANID.',
      'Cumplir la exigencia de dedicación exclusiva establecida en las bases del concurso (con compatibilidades docentes limitadas según normativa vigente).',
      'Verificar el monto actualizado de manutención anual publicado por resolución de ANID, ya que la base original de $7.800.000 se reajusta por IPC acumulado cada año.',
    ],
    pasosPostulacion: [
      'Verifica la vigencia de la acreditación CNA de tu programa de Doctorado y revisa si la universidad cubre la brecha sobre el tope de arancel de $2.700.000/año.',
      'Reúne certificados de grado, notas, ranking de egreso, productividad científica y solicita tus cartas de recomendación con antelación.',
      'Simula tus ingresos y brecha de arancel con nuestra calculadora ANID ingresando el monto anual vigente de la resolución ANID o aplicando el reajuste IPC.',
      'Envía tu postulación en anid.cl antes del cierre y guarda el folio de admisibilidad.',
      'Una vez adjudicada, planifica la postulación a beneficios complementarios (gastos operacionales de tesis hasta $2.678.000/año renovables un 2° año, pasantías o cotutelas en el extranjero).',
    ],
    faq: [
      {
        question: '¿El monto de manutención del Doctorado Nacional es siempre $7.800.000 al año?',
        answer:
          'No. $7.800.000 corresponde a la base anual original establecida en la normativa, la cual se reajusta cada año por el IPC acumulado mediante resolución exenta de ANID. Usa nuestra calculadora ingresando el monto vigente de la resolución del año para obtener tu proyección exacta.',
      },
      {
        question: '¿Cómo funcionan los gastos operacionales de tesis en Doctorado Nacional?',
        answer:
          'Son un beneficio complementario concursable (no automático al ingresar) de hasta $2.678.000 al año para financiar insumos, trabajo de campo o equipamiento de tesis, renovable por un segundo año previa rendición aprobada.',
      },
      {
        question: '¿La beca contempla extensión para terminar la tesis o maternidad?',
        answer:
          'Sí. El Doctorado Nacional cubre hasta 4 años y permite solicitar una extensión de hasta 6 meses para redacción de tesis, además de extensión por pre y postnatal de hasta 6 meses cuando corresponda.',
      },
      {
        question: '¿Qué diferencia tiene con Becas Chile Doctorado en el Extranjero?',
        answer:
          'Becas Chile Extranjero financia estudios fuera del país con pasajes, arancel, manutención según costo de vida OCDE/ANID por país, asignación por cónyuge/hijos y seguro de salud, incorporando la obligación legal de retornar y retribuir en Chile tras finalizar el grado.',
      },
    ],
    fuentes: [
      { label: 'ANID — Beca de Doctorado Nacional', href: 'https://www.anid.cl/' },
      { label: 'Fondos.gob.cl — Becas de Postgrado ANID', href: 'https://www.fondos.gob.cl/' },
      { label: 'ChileAtiende — Beca de Doctorado Nacional ANID', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Hasta 4 años (+ 6 meses tesis): manutención base $7.800.000/año reajustable por IPC, arancel hasta $2.700.000/año, salud $407.880/año y gastos tesis opcionales.',
    seoTitle: 'Beca Doctorado Nacional ANID 2027',
    seoDescription:
      'Calculadora y requisitos de Beca Doctorado Nacional ANID 2027: manutención reajustable por IPC, arancel hasta $2.700.000, salud, hijos 5% y gastos de tesis.',
  },

  // ============================================
  // CRÉDITOS (14)
  // ============================================
  {
    slug: 'fondo-solidario-credito-universitario',
    nombre: 'Fondo Solidario de Crédito Universitario (FSCU) 2027',
    nombreCorto: 'Fondo Solidario (FSCU)',
    organismo: 'Créditos',
    nivelTexto: 'Pregrado exclusivamente en Universidades del CRUCH',
    modalidadAcceso: 'Postulación mediante FUAS (fuas.cl)',
    montoReferencialTexto: 'Financia hasta el 100% del arancel de referencia anual de la carrera',
    cuotasTexto: 'Tasa real 2% anual; pago contingente al 5% del ingreso anual (tope 12 o 15 años según saldo en UTM)',
    topeRshTexto: 'Hasta 80% de menores ingresos en RSH',
    topeRshMax: 80,
    ventana2027: 'Preselección 14 ene · Asignación 10 mar · Apelación 10–25 mar 2027',
    tipoCalculadora: 'arancel',
    modalidadArancel: 'fscu',
    alertaCritica: {
      titulo: 'Exclusivo universidades del CRUCH · Estado del debate FES 2027',
      cuerpo:
        'El Fondo Solidario solo existe en universidades pertenecientes al Consejo de Rectores (CRUCH). Respecto del proyecto FES (Financiamiento Público para la Educación Superior), se trata de una iniciativa legislativa en tramitación: para Admisión 2027 siguen rigiendo íntegramente las reglas vigentes del FSCU y del CAE hasta que exista una ley promulgada y publicada en el Diario Oficial.',
    },
    perfilObjetivo:
      'Estudiantes del 80% de menores ingresos matriculados en universidades del Consejo de Rectores (CRUCH) que no obtuvieron Gratuidad o necesitan financiar el arancel de referencia con condiciones contingentes al ingreso.',
    fechasClave: [
      ...FECHAS_CLAVE_BECAS_2027.fuasHitos,
      {
        fecha: 'Mayo de cada año (etapa de pago post-egreso)',
        hito: 'Declaración Jurada de Ingresos ante la universidad',
        detalle: 'Al entrar en etapa de pago (2 años tras egreso), acreditas tus ingresos anuales para fijar la cuota en el 5% de tu renta.',
      },
    ],
    requisitos: [
      'Pertenecer al 80% de la población de menores ingresos según el Registro Social de Hogares (RSH) y evaluación FUAS.',
      'Matricularse en una universidad perteneciente al Consejo de Rectores de las Universidades Chilenas (CRUCH).',
      'Cumplir el puntaje PAES promedio exigido en las bases Mineduc vigentes para el Fondo Solidario.',
      'Acreditar situación socioeconómica en la universidad y firmar el pagaré anual correspondiente.',
    ],
    pasosPostulacion: [
      'Revisa tu Preselección FUAS el 14 de enero de 2027 y confirma que tu universidad pertenezca al CRUCH.',
      'Compara el arancel real de tu carrera contra el arancel de referencia: el FSCU cubre entre 50% y 100% del arancel de referencia según tu tramo socioeconómico.',
      'Matricúlate, presenta la acreditación socioeconómica si es solicitada y revisa la Asignación Inicial el 10 de marzo de 2027.',
      'Firma el pagaré del Fondo Solidario en la administración de tu universidad dentro del plazo institucional (sin firma no se cursa el crédito).',
    ],
    faq: [
      {
        question: '¿En qué se diferencia el Fondo Solidario (FSCU) del CAE?',
        answer:
          'El FSCU es exclusivo de universidades del CRUCH, se expresa en UTM con tasa real del 2% anual, su pago anual equivale al 5% de los ingresos declarados y el saldo insoluto se condona tras 12 años de pago (o 15 años si la deuda supera 200 UTM). El CAE aplica a universidades, IP y CFT acreditados, tiene tasa UF + 2% anual y cuota contingente al 10% de la renta.',
      },
      {
        question: '¿El proyecto FES reemplaza al Fondo Solidario y al CAE en Admisión 2027?',
        answer:
          'No mientras no sea ley vigente. El proyecto de Financiamiento Público para la Educación Superior (FES) es una iniciativa legislativa en tramitación; para el proceso de Admisión 2027 rigen las reglas vigentes de Gratuidad, becas Mineduc, FSCU y CAE hasta que una nueva ley sea promulgada y publicada en el Diario Oficial.',
      },
      {
        question: '¿Cuándo se empieza a pagar el Fondo Solidario y qué pasa si no declaro ingresos?',
        answer:
          'El pago comienza dos años después de egresar (o tras dos años consecutivos sin matrícula). Cada año debes presentar tu Declaración Jurada de Ingresos en mayo ante tu universidad; si no la entregas, la universidad fija una cuota fija máxima según el saldo, perdiendo temporalmente el beneficio del 5% contingente.',
      },
      {
        question: '¿El Fondo Solidario cubre la matrícula o la brecha del arancel real?',
        answer:
          'No cubre matrícula ni montos por sobre el arancel de referencia. Si existe brecha respecto del arancel real, puedes cubrirla con becas internas, recursos propios o evaluar complementar con CAE según compatibilidad.',
      },
    ],
    fuentes: [
      { label: 'Mineduc — Fondo Solidario de Crédito Universitario', href: 'https://portal.beneficiosestudiantiles.cl/becas-y-creditos/fondo-solidario-de-credito-universitario-fscu' },
      { label: 'BCN — Ley 19.287 Fondo Solidario de Crédito Universitario', href: 'https://www.bcn.cl/leychile/navegar?idNorma=30654' },
      { label: 'ChileAtiende — Fondo Solidario de Crédito Universitario', href: 'https://www.chileatiende.gob.cl/' },
      { label: 'Comisión Ingresa — Referencia Crédito CAE', href: 'https://portal.ingresa.cl/' },
    ],
    resumen:
      'Crédito exclusivo CRUCH (RSH ≤ 80%) hasta 100% del arancel de referencia: tasa 2% real anual, pago al 5% del ingreso y tope de 12 o 15 años.',
    seoTitle: 'Fondo Solidario FSCU 2027: tasa y pago',
    seoDescription:
      'Cómo funciona el Fondo Solidario (FSCU) 2027 en universidades del CRUCH: RSH ≤ 80%, tasa 2%, pago del 5% del ingreso, tope 12–15 años y diferencias con CAE.',
  },
];

export function getBecaBySlug(slug: string): BecaEstado2027 | undefined {
  return BECAS_ESTADO_2027.find((beca) => beca.slug === slug);
}

export function normalizarTextoBeca(texto: string): string {
  return texto
    .toLocaleLowerCase('es-CL')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .trim();
}
