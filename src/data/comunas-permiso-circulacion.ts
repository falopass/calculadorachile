// ============================================
// Directorio oficial de comunas — Permiso de Circulación 2027
// ----------------------------------------------
// Fuente de verdad para el hub `/permiso-circulacion`, las páginas
// estáticas `/permiso-circulacion/[comuna]` y `/sitemap-comunas.xml`.
//
// Reglas YMYL:
// - Todos los dominios municipales `.cl` fueron verificados en vivo.
// - Nunca se inventan direcciones físicas, teléfonos ni horarios.
// - Cifras legales (plazos, SOAP Ley Jacinta 600 UF, Revisión Técnica
//   D.S. 156 art. 7) provienen de normas chilenas vigentes.
// ============================================

export interface ComunaPermisoCirculacion {
  slug: string;
  nombre: string;
  region: string;
  regionNumero: string;
  portalMunicipalUrl: string;
  portalMunicipalLabel: string;
  tieneRestriccionVehicularRM: boolean;
  tieneAutopistasTag: boolean;
  zonaExtrema: boolean;
  comunasVecinas: readonly string[];
  notaLocal: string;
}

export interface RequisitoPermiso2027 {
  id: string;
  titulo: string;
  detalle: string;
  fuenteLabel: string;
  fuenteUrl: string;
}

export interface RevisionTecnicaMes2027 {
  digito: string;
  mes: string;
  mesAdelanto: string;
}

export const COMUNAS_UPDATED_AT = '2026-12-19';

export const OFICIAL_URLS_PERMISO = {
  siiTasacion: 'https://www.sii.cl/destacados/tasacion_vehiculos/2026/index.html',
  srceiMultas: 'https://consultamultas.srcei.cl/ConsultaMultas/consultaMultasExterna.do',
  chileAtiendePermiso: 'https://www.chileatiende.gob.cl/fichas/9611-permiso-de-circulacion',
  cmfSoap: 'https://www.cmfchile.cl/educa/621/w3-propertyvalue-565.html',
  prtConsulta: 'https://www.prt.cl/',
} as const;

export const REQUISITOS_PERMISO_2027: readonly RequisitoPermiso2027[] = [
  {
    id: 'permiso-anterior',
    titulo: '1. Permiso de Circulación anterior pagado',
    detalle:
      'Debes tener pagado el permiso del año anterior (ambas cuotas si lo dividiste). Para vehículos nuevos se presenta copia de la factura, inscripción en el Registro Civil y certificado de homologación.',
    fuenteLabel: 'ChileAtiende — Permiso de Circulación',
    fuenteUrl: OFICIAL_URLS_PERMISO.chileAtiendePermiso,
  },
  {
    id: 'revision-tecnica',
    titulo: '2. Revisión Técnica y emisión de gases vigentes',
    detalle:
      'El certificado de Revisión Técnica (o Certificado de Homologación Individual vigente en autos nuevos) debe estar al día al momento del pago según el calendario por último dígito de patente (D.S. 156).',
    fuenteLabel: 'Consultar vigencia en PRT.cl',
    fuenteUrl: OFICIAL_URLS_PERMISO.prtConsulta,
  },
  {
    id: 'soap-2027',
    titulo: '3. SOAP 2027 vigente (Ley Jacinta — 600 UF)',
    detalle:
      'Seguro Obligatorio de Accidentes Personales vigente hasta el 31 de marzo de 2028. Con la Ley 21.797 (Ley Jacinta) las coberturas legales mínimas son 600 UF por muerte o incapacidad permanente total, 400 UF por incapacidad parcial y 600 UF en gastos médicos.',
    fuenteLabel: 'CMF Educa — Coberturas SOAP',
    fuenteUrl: OFICIAL_URLS_PERMISO.cmfSoap,
  },
  {
    id: 'multas-srcei',
    titulo: '4. Sin multas de tránsito impagas ni Registro de Pasajeros Infractores',
    detalle:
      'El vehículo no puede registrar multas de tránsito anotadas en el Registro Civil (incluidas multas TAG por circular sin dispositivo o con deuda) al 30 de noviembre del año previo, ni figurar el propietario en el Registro de Pasajeros Infractores (RPI).',
    fuenteLabel: 'Consultar multas en Registro Civil (SRCEI)',
    fuenteUrl: OFICIAL_URLS_PERMISO.srceiMultas,
  },
];

export const REVISION_TECNICA_2027_CALENDARIO: readonly RevisionTecnicaMes2027[] = [
  { digito: '9', mes: 'Enero 2027', mesAdelanto: 'Diciembre 2026' },
  { digito: '0', mes: 'Febrero 2027', mesAdelanto: 'Enero 2027' },
  { digito: '—', mes: 'Marzo 2027 (sin dígito asignado)', mesAdelanto: '—' },
  { digito: '1', mes: 'Abril 2027', mesAdelanto: 'Marzo 2027' },
  { digito: '2', mes: 'Mayo 2027', mesAdelanto: 'Abril 2027' },
  { digito: '3', mes: 'Junio 2027', mesAdelanto: 'Mayo 2027' },
  { digito: '4', mes: 'Julio 2027', mesAdelanto: 'Junio 2027' },
  { digito: '5', mes: 'Agosto 2027', mesAdelanto: 'Julio 2027' },
  { digito: '6', mes: 'Septiembre 2027', mesAdelanto: 'Agosto 2027' },
  { digito: '7', mes: 'Octubre 2027', mesAdelanto: 'Septiembre 2027' },
  { digito: '8', mes: 'Noviembre 2027', mesAdelanto: 'Octubre 2027' },
  { digito: '—', mes: 'Diciembre 2027 (sin dígito asignado)', mesAdelanto: '—' },
];

export const COMUNAS_PERMISO_CIRCULACION: readonly ComunaPermisoCirculacion[] = [
  // ==========================================
  // Región Metropolitana de Santiago (14)
  // ==========================================
  {
    slug: 'santiago',
    nombre: 'Santiago',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://www.munistgo.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Santiago',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['providencia', 'nunoa', 'san-miguel', 'pudahuel'],
    notaLocal:
      'Al circular por el centro de Santiago rige la restricción vehicular RM de mayo a agosto dentro del anillo Américo Vespucio y operan pórticos de Autopista Central y Costanera Norte. Antes de pagar en una o dos cuotas (marzo y agosto), revisa multas TAG y empadronadas en el Registro Civil; si el año pasado pagaste en otra comuna, solicita el traslado directamente en el portal municipal.',
  },
  {
    slug: 'las-condes',
    nombre: 'Las Condes',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://www.lascondes.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Las Condes',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['providencia', 'vitacura', 'lo-barnechea', 'penalolen'],
    notaLocal:
      'En Las Condes aplica la restricción vehicular de la Provincia de Santiago y la red de autopistas urbanas con TAG (Costanera Norte y Vespucio Oriente AVO). Puedes pagar el permiso 2027 en 1 cuota hasta el 31 de marzo o en 2 cuotas (marzo y agosto con reajuste IPC), y tramitar traslado de comuna online adjuntando tu permiso anterior.',
  },
  {
    slug: 'providencia',
    nombre: 'Providencia',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://providencia.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Providencia',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['santiago', 'las-condes', 'nunoa', 'vitacura'],
    notaLocal:
      'Providencia está dentro de la zona de restricción vehicular RM y conecta con pórticos TAG de Costanera Norte y túneles urbanos. Verifica con anticipación en el Registro Civil que no existan multas TAG ni de vías exclusivas antes del 31 de marzo; el pago se puede dividir en 2 cuotas (marzo y agosto) y acepta traslado desde cualquier comuna del país.',
  },
  {
    slug: 'maipu',
    nombre: 'Maipú',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://www.municipalidadmaipu.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Maipú',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['pudahuel', 'san-bernardo', 'santiago', 'san-miguel'],
    notaLocal:
      'Para pagar el permiso de circulación 2027 en Maipú online, recuerda que los vehículos que usan Autopista del Sol (Ruta 78) y Vespucio Sur deben revisar primero multas TAG anotadas en el Registro Civil. En la Municipalidad de Maipú aplica restricción vehicular RM, pago en 1 o 2 cuotas (marzo y agosto) y traslado gratuito desde otra comuna.',
  },
  {
    slug: 'puente-alto',
    nombre: 'Puente Alto',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://www.mpuentealto.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Puente Alto',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['la-florida', 'san-bernardo', 'penalolen', 'san-miguel'],
    notaLocal:
      'Puente Alto está incluido expresamente en la restricción vehicular de la Región Metropolitana (junto a la Provincia de Santiago y San Bernardo) y conecta con Acceso Sur y Vespucio Sur con cobro TAG. Revisa tu certificado de multas en el Registro Civil antes del 31 de marzo y recuerda que puedes pagar en 2 cuotas (marzo y agosto) o trasladar tu permiso a esta comuna.',
  },
  {
    slug: 'la-florida',
    nombre: 'La Florida',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://www.laflorida.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de La Florida',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['puente-alto', 'penalolen', 'nunoa', 'san-miguel'],
    notaLocal:
      'En La Florida rige la restricción vehicular RM y es habitual el uso de Vespucio Sur y Acceso Sur con sistema TAG. Antes de renovar el permiso 2027 en 1 o 2 cuotas (marzo y agosto), revisa multas de tránsito impagas en el Registro Civil; si tu permiso anterior fue emitido en otra comuna, puedes gestionar el traslado en el portal municipal.',
  },
  {
    slug: 'nunoa',
    nombre: 'Ñuñoa',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://www.nunoa.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Ñuñoa',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['providencia', 'santiago', 'la-florida', 'penalolen'],
    notaLocal:
      'Ñuñoa forma parte del área de restricción vehicular RM y cuenta con acceso directo a la red de autopistas concesionadas TAG (Vespucio Oriente y Vespucio Sur). Confirma que no tengas multas anotadas en el Registro Civil ni problemas con vías exclusivas; puedes dividir el pago en 2 cuotas (marzo y agosto) o pedir traslado desde otra municipalidad.',
  },
  {
    slug: 'vitacura',
    nombre: 'Vitacura',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://vitacura.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Vitacura',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['las-condes', 'lo-barnechea', 'providencia', 'quilicura'],
    notaLocal:
      'En Vitacura aplica la restricción vehicular de la Provincia de Santiago y los pórticos TAG de Costanera Norte, Vespucio Norte y AVO. Verifica tus multas en el Registro Civil con tiempo para evitar bloqueos en marzo; el pago puede efectuarse en 2 cuotas (marzo y agosto) y permite solicitar traslado de comuna presentando el permiso anterior.',
  },
  {
    slug: 'lo-barnechea',
    nombre: 'Lo Barnechea',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://www.lobarnechea.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Lo Barnechea',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['vitacura', 'las-condes', 'providencia', 'quilicura'],
    notaLocal:
      'Lo Barnechea está afecta a la restricción vehicular de la Provincia de Santiago y sus desplazamientos hacia el resto de la capital usan pórticos TAG de Costanera Norte. Antes de pagar el permiso 2027 (contado o en 2 cuotas marzo y agosto), revisa multas en el Registro Civil y, si corresponde, solicita el traslado de comuna en línea.',
  },
  {
    slug: 'penalolen',
    nombre: 'Peñalolén',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://www.penalolen.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Peñalolén',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['nunoa', 'la-florida', 'las-condes', 'puente-alto'],
    notaLocal:
      'Peñalolén integra el perímetro de restricción vehicular RM y conecta directamente con Américo Vespucio (AVO y Vespucio Sur) con cobro TAG. Revisa el certificado de multas impagas en el Registro Civil antes del 31 de marzo; puedes pagar el permiso en 2 cuotas (marzo y agosto) y pedir traslado si el año pasado pagaste en otra comuna.',
  },
  {
    slug: 'san-bernardo',
    nombre: 'San Bernardo',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://www.sanbernardo.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de San Bernardo',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['puente-alto', 'maipu', 'san-miguel', 'la-florida'],
    notaLocal:
      'San Bernardo forma parte de la zona de restricción vehicular RM (junto a la Provincia de Santiago y Puente Alto) y tiene tránsito intenso por Autopista Central (Ruta 5 Sur) y Acceso Sur con pórticos TAG. Revisa tus multas en el Registro Civil antes de pagar en 1 o 2 cuotas (marzo y agosto) y tramita el traslado si cambias de comuna.',
  },
  {
    slug: 'pudahuel',
    nombre: 'Pudahuel',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://www.mpudahuel.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Pudahuel',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['maipu', 'quilicura', 'santiago', 'san-miguel'],
    notaLocal:
      'En Pudahuel confluyen Costanera Norte, Vespucio Norte y la salida por Ruta 68 con pórticos TAG, además de regir la restricción vehicular de la Provincia de Santiago. Verifica multas TAG y empadronadas en el Registro Civil antes de renovar; el permiso 2027 puede pagarse en 2 cuotas (marzo y agosto) y acepta traslado desde otras comunas.',
  },
  {
    slug: 'quilicura',
    nombre: 'Quilicura',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://www.muniquilicura.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Quilicura',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['pudahuel', 'santiago', 'vitacura', 'providencia'],
    notaLocal:
      'Quilicura está dentro de la restricción vehicular RM y rodeada por pórticos TAG de Ruta 5 Norte y Vespucio Norte. Comprueba tu estado de multas en el Registro Civil con anticipación; el pago del permiso 2027 admite 2 cuotas (marzo y agosto con reajuste IPC) y traslado de comuna para vehículos que renovaron antes en otro municipio.',
  },
  {
    slug: 'san-miguel',
    nombre: 'San Miguel',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://web.sanmiguel.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de San Miguel',
    tieneRestriccionVehicularRM: true,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['santiago', 'nunoa', 'san-bernardo', 'la-florida'],
    notaLocal:
      'San Miguel está sujeto a la restricción vehicular RM y colinda con Autopista Central y el eje Gran Avenida / Vespucio Sur con sistema TAG. Revisa con antelación posibles multas anotadas en el Registro Civil antes del vencimiento del 31 de marzo; puedes optar por 2 cuotas (marzo y agosto) o trasladar tu permiso a esta comuna.',
  },

  // ==========================================
  // Regiones de Chile (16)
  // ==========================================
  {
    slug: 'vina-del-mar',
    nombre: 'Viña del Mar',
    region: 'Región de Valparaíso',
    regionNumero: 'V',
    portalMunicipalUrl: 'https://www.munivina.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Viña del Mar',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['valparaiso', 'quilpue', 'santiago', 'pudahuel'],
    notaLocal:
      'Viña del Mar no tiene la restricción vehicular permanente de la RM, pero quienes viajan hacia Santiago por Ruta 68 o circulan por peajes con telepeaje interoperable deben verificar posibles multas TAG en el Registro Civil. Puedes pagar el permiso 2027 hasta el 31 de marzo en 1 o 2 cuotas (marzo y agosto) o solicitar traslado desde otra comuna.',
  },
  {
    slug: 'valparaiso',
    nombre: 'Valparaíso',
    region: 'Región de Valparaíso',
    regionNumero: 'V',
    portalMunicipalUrl: 'https://municipalidaddevalparaiso.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Valparaíso',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['vina-del-mar', 'quilpue', 'santiago', 'pudahuel'],
    notaLocal:
      'Valparaíso no está afecta a la restricción vehicular RM; si transitas por Ruta 68 o autopistas concesionadas de Santiago recuerda revisar multas TAG y de tránsito en el Registro Civil antes de renovar. El permiso 2027 vence el 31 de marzo, permite pago en 2 cuotas (marzo y agosto) y acepta traslado de comuna con el permiso anterior.',
  },
  {
    slug: 'quilpue',
    nombre: 'Quilpué',
    region: 'Región de Valparaíso',
    regionNumero: 'V',
    portalMunicipalUrl: 'https://muniquilpue.gob.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Quilpué',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['vina-del-mar', 'valparaiso', 'santiago', 'quilicura'],
    notaLocal:
      'En Quilpué no rige la restricción vehicular RM, pero el desplazamiento por Troncal Sur y Ruta 68 hace útil revisar en el Registro Civil que no existan multas anotadas de peajes o tránsito. Puedes pagar en 1 cuota hasta el 31 de marzo o en 2 cuotas (marzo y agosto), y gestionar el traslado de comuna si antes renovaste en otro municipio.',
  },
  {
    slug: 'concepcion',
    nombre: 'Concepción',
    region: 'Región del Biobío',
    regionNumero: 'VIII',
    portalMunicipalUrl: 'https://concepcion.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Concepción',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['talcahuano', 'chillan', 'temuco', 'talca'],
    notaLocal:
      'Concepción no aplica restricción vehicular RM ni cuenta con pórticos TAG urbanos obligatorios, aunque sí puede haber restricciones ambientales puntuales en episodios críticos y multas de tránsito registradas en el Registro Civil. Renueva hasta el 31 de marzo en 1 o 2 cuotas (marzo y agosto) y solicita traslado en el portal municipal si cambiaste de comuna.',
  },
  {
    slug: 'talcahuano',
    nombre: 'Talcahuano',
    region: 'Región del Biobío',
    regionNumero: 'VIII',
    portalMunicipalUrl: 'https://www.talcahuano.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Talcahuano',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['concepcion', 'chillan', 'temuco', 'talca'],
    notaLocal:
      'En Talcahuano no rige la restricción vehicular de la RM ni pórticos TAG urbanos, pero las multas de tránsito impagas anotadas en el Registro Civil igualmente bloquean la renovación del permiso 2027. Puedes dividir el pago en 2 cuotas (primera hasta el 31 de marzo y segunda en agosto) y tramitar traslado desde otra comuna.',
  },
  {
    slug: 'temuco',
    nombre: 'Temuco',
    region: 'Región de La Araucanía',
    regionNumero: 'IX',
    portalMunicipalUrl: 'https://www.temuco.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Temuco',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['valdivia', 'concepcion', 'puerto-montt', 'chillan'],
    notaLocal:
      'Temuco no forma parte de la restricción vehicular RM ni opera red TAG urbana, pero las multas anotadas en el Registro Civil (incluidas las emitidas en viajes por autopistas concesionadas) impiden renovar. El permiso 2027 se paga hasta el 31 de marzo en 1 o 2 cuotas (marzo y agosto) y permite traslado de comuna online o presencial.',
  },
  {
    slug: 'antofagasta',
    nombre: 'Antofagasta',
    region: 'Región de Antofagasta',
    regionNumero: 'II',
    portalMunicipalUrl: 'https://www.municipalidadantofagasta.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Antofagasta',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['iquique', 'la-serena', 'coquimbo', 'arica'],
    notaLocal:
      'En Antofagasta puedes pagar tu permiso de circulación 2027 online en el portal de la Municipalidad de Antofagasta; la comuna no tiene restricción vehicular RM ni TAG urbano. Antes de renovar, consulta multas anotadas en el Registro Civil y elige 1 o 2 cuotas (marzo y agosto con reajuste IPC) o solicita traslado de comuna.',
  },
  {
    slug: 'la-serena',
    nombre: 'La Serena',
    region: 'Región de Coquimbo',
    regionNumero: 'IV',
    portalMunicipalUrl: 'https://laserena.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de La Serena',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['coquimbo', 'antofagasta', 'vina-del-mar', 'valparaiso'],
    notaLocal:
      'En La Serena no rige la restricción vehicular RM ni pórticos TAG urbanos; si viajas frecuentemente a la Región Metropolitana, verifica igualmente el Registro Civil para descartar multas TAG anotadas. El plazo legal vence el 31 de marzo con opción de 2 cuotas (marzo y agosto) y traslado gratuito de comuna.',
  },
  {
    slug: 'coquimbo',
    nombre: 'Coquimbo',
    region: 'Región de Coquimbo',
    regionNumero: 'IV',
    portalMunicipalUrl: 'https://www.municoquimbo.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Coquimbo',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['la-serena', 'antofagasta', 'vina-del-mar', 'valparaiso'],
    notaLocal:
      'Coquimbo no tiene restricción vehicular RM ni red urbana de pórticos TAG. Para renovar sin contratiempos antes del 31 de marzo, revisa tu certificado de multas en el Registro Civil, verifica Revisión Técnica y SOAP 2027, y decide entre pago total o en 2 cuotas (marzo y agosto); el traslado desde otra comuna se gestiona con tu permiso anterior.',
  },
  {
    slug: 'rancagua',
    nombre: 'Rancagua',
    region: "Región de O'Higgins",
    regionNumero: 'VI',
    portalMunicipalUrl: 'https://munirancagua.gob.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Rancagua',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['san-bernardo', 'talca', 'santiago', 'puente-alto'],
    notaLocal:
      'Rancagua no está dentro de la restricción vehicular RM, pero por su conexión diaria con Santiago a través de Ruta 5 Sur y Acceso Sur (peaje electrónico y pórticos TAG) conviene revisar multas en el Registro Civil antes del 31 de marzo. Permite pago en 2 cuotas (marzo y agosto) y traslado de comuna.',
  },
  {
    slug: 'talca',
    nombre: 'Talca',
    region: 'Región del Maule',
    regionNumero: 'VII',
    portalMunicipalUrl: 'https://www.talca.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Talca',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['rancagua', 'chillan', 'concepcion', 'santiago'],
    notaLocal:
      'Talca no aplica restricción vehicular RM ni red urbana TAG. Revisa con anticipación en el Registro Civil si tienes multas de tránsito impagas antes del vencimiento del 31 de marzo; puedes pagar el permiso 2027 en 1 cuota o dividirlo en 2 cuotas (marzo y agosto) y solicitar traslado si el año pasado pagaste en otra comuna.',
  },
  {
    slug: 'puerto-montt',
    nombre: 'Puerto Montt',
    region: 'Región de Los Lagos',
    regionNumero: 'X',
    portalMunicipalUrl: 'https://www.puertomontt.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Puerto Montt',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['valdivia', 'temuco', 'concepcion', 'talcahuano'],
    notaLocal:
      'Puerto Montt no tiene restricción vehicular RM ni pórticos TAG urbanos. Antes de pagar el permiso 2027 (plazo 31 de marzo, con opción de 2 cuotas en marzo y agosto), confirma en el Registro Civil que tu patente no registre multas impagas y recuerda que puedes trasladar el permiso a esta comuna presentando el comprobante anterior.',
  },
  {
    slug: 'valdivia',
    nombre: 'Valdivia',
    region: 'Región de Los Ríos',
    regionNumero: 'XIV',
    portalMunicipalUrl: 'https://munivaldivia.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Valdivia',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['temuco', 'puerto-montt', 'concepcion', 'talcahuano'],
    notaLocal:
      'En Valdivia no rige la restricción vehicular RM ni autopistas urbanas con TAG. Verifica en el Registro Civil que no existan multas impagas al 30 de noviembre del año previo y mantén al día Revisión Técnica y SOAP 2027; el permiso se paga hasta el 31 de marzo en 1 o 2 cuotas (marzo y agosto) y permite traslado de comuna.',
  },
  {
    slug: 'iquique',
    nombre: 'Iquique',
    region: 'Región de Tarapacá',
    regionNumero: 'I',
    portalMunicipalUrl: 'https://www.municipioiquique.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Iquique',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['arica', 'antofagasta', 'la-serena', 'coquimbo'],
    notaLocal:
      'Iquique no tiene restricción vehicular RM ni pórticos TAG urbanos. Si tu vehículo fue adquirido bajo régimen de Zona Franca (ZOFRI), recuerda que igualmente debe renovar Permiso de Circulación, Revisión Técnica y SOAP 2027; puedes pagar en 2 cuotas (marzo y agosto) y revisar multas en el Registro Civil antes de renovar.',
  },
  {
    slug: 'arica',
    nombre: 'Arica',
    region: 'Región de Arica y Parinacota',
    regionNumero: 'XV',
    portalMunicipalUrl: 'https://www.muniarica.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Arica',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['iquique', 'antofagasta', 'la-serena', 'coquimbo'],
    notaLocal:
      'Arica no aplica restricción vehicular RM ni red TAG urbana. Los vehículos que circulan en la región (incluidos los acogidos a régimen de Zona Franca de extensión) deben mantener vigente su Permiso de Circulación 2027, SOAP y Revisión Técnica; verifica multas en el Registro Civil y elige pago en 1 o 2 cuotas (marzo y agosto).',
  },
  {
    slug: 'chillan',
    nombre: 'Chillán',
    region: 'Región de Ñuble',
    regionNumero: 'XVI',
    portalMunicipalUrl: 'https://www.municipalidadchillan.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Chillán',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['concepcion', 'talcahuano', 'talca', 'rancagua'],
    notaLocal:
      'Chillán no forma parte de la restricción vehicular RM ni cuenta con pórticos TAG urbanos. Antes de pagar tu permiso 2027 en 1 o 2 cuotas (primera hasta el 31 de marzo y segunda hasta el 31 de agosto), revisa el estado de multas en el Registro Civil y, si el año pasado pagaste en otro municipio, solicita el traslado en línea.',
  },
  {
    slug: 'calera-de-tango',
    nombre: 'Calera de Tango',
    region: 'Región Metropolitana',
    regionNumero: 'RM',
    portalMunicipalUrl: 'https://www.caleradetango.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Calera de Tango',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: true,
    zonaExtrema: false,
    comunasVecinas: ['san-bernardo', 'maipu', 'puente-alto', 'santiago'],
    notaLocal:
      'Calera de Tango pertenece a la Provincia de Maipo en la Región Metropolitana (fuera del perímetro de restricción vehicular permanente de Santiago, San Bernardo y Puente Alto), con conexión directa a Ruta 5 Sur y Autopista del Sol con TAG. Puedes pagar el permiso de circulación 2027 online en 1 o 2 cuotas (marzo y agosto) o pedir traslado desde otra comuna.',
  },
  {
    slug: 'limache',
    nombre: 'Limache',
    region: 'Región de Valparaíso',
    regionNumero: 'V',
    portalMunicipalUrl: 'https://limache.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Limache',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['quilpue', 'vina-del-mar', 'valparaiso', 'santiago'],
    notaLocal:
      'En Limache no rige restricción vehicular RM ni red TAG urbana, aunque quienes viajan por Ruta 68 o Troncal Sur deben verificar en el Registro Civil que no existan multas anotadas. El pago del permiso de circulación 2027 en la Municipalidad de Limache se realiza online o presencial hasta el 31 de marzo, en 1 o 2 cuotas, con opción de traslado de comuna.',
  },
  {
    slug: 'machali',
    nombre: 'Machalí',
    region: "Región de O'Higgins",
    regionNumero: 'VI',
    portalMunicipalUrl: 'https://machali.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Machalí',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['rancagua', 'talca', 'san-bernardo', 'santiago'],
    notaLocal:
      'Machalí no aplica restricción vehicular RM ni pórticos TAG urbanos; si circulas hacia Santiago por Ruta 5 Sur o Acceso Sur, revisa antes en el Registro Civil que tu patente no registre multas TAG impagas. El permiso de circulación 2027 puede pagarse online en la Municipalidad de Machalí en 1 o 2 cuotas (marzo y agosto) y acepta traslado de comuna.',
  },
  {
    slug: 'angol',
    nombre: 'Angol',
    region: 'Región de La Araucanía',
    regionNumero: 'IX',
    portalMunicipalUrl: 'https://www.angol.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Angol',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['temuco', 'lautaro', 'concepcion', 'talcahuano'],
    notaLocal:
      'Angol no tiene restricción vehicular RM ni pórticos TAG urbanos. Antes de pagar tu permiso de circulación 2027 en el portal oficial de la Municipalidad de Angol (hasta el 31 de marzo, en 1 o 2 cuotas con saldo en agosto), verifica Revisión Técnica vigente, SOAP 2027 y certificado de multas impagas en el Registro Civil.',
  },
  {
    slug: 'lautaro',
    nombre: 'Lautaro',
    region: 'Región de La Araucanía',
    regionNumero: 'IX',
    portalMunicipalUrl: 'https://munilautaro.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Lautaro',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['temuco', 'angol', 'valdivia', 'concepcion'],
    notaLocal:
      'En Lautaro no rige la restricción vehicular RM ni autopistas urbanas con TAG. El pago del permiso de circulación 2027 en la Municipalidad de Lautaro está habilitado online y presencial entre el 1 de febrero y el 31 de marzo, en 1 o 2 cuotas (marzo y agosto), con traslado gratuito si el año anterior pagaste en otro municipio.',
  },
  {
    slug: 'coyhaique',
    nombre: 'Coyhaique',
    region: 'Región de Aysén',
    regionNumero: 'XI',
    portalMunicipalUrl: 'https://www.coyhaique.cl/',
    portalMunicipalLabel: 'Portal oficial Ilustre Municipalidad de Coyhaique',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: true,
    comunasVecinas: ['puerto-montt', 'valdivia', 'temuco'],
    notaLocal:
      'Coyhaique es capital regional en zona extrema y no tiene restricción vehicular RM ni pórticos TAG. Al renovar el permiso de circulación 2027 en la Municipalidad de Coyhaique (plazo 31 de marzo, 1 o 2 cuotas en marzo y agosto), verifica SOAP 2027 vigente, Revisión Técnica al día y ausencia de multas anotadas en el Registro Civil.',
  },
  {
    slug: 'osorno',
    nombre: 'Osorno',
    region: 'Región de Los Lagos',
    regionNumero: 'X',
    portalMunicipalUrl: 'https://www.municipalidadosorno.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Osorno',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['puerto-montt', 'valdivia', 'temuco'],
    notaLocal:
      'Si el año pasado pagaste en Puerto Montt o Valdivia y ahora quieres renovar en Osorno, solicita el traslado con tu permiso anterior. Antes de pagar, comprueba que la patente coincida con la del SOAP y que la revisión técnica esté vigente.',
  },
  {
    slug: 'copiapo',
    nombre: 'Copiapó',
    region: 'Región de Atacama',
    regionNumero: 'III',
    portalMunicipalUrl: 'https://copiapo.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Copiapó',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: false,
    comunasVecinas: ['la-serena', 'coquimbo', 'antofagasta'],
    notaLocal:
      'Si pagas el permiso de tu auto particular en dos cuotas en Copiapó, conserva el comprobante de marzo y vuelve al mismo municipio para pagar la segunda en agosto. Revisa los puntos de atención que publica la municipalidad para cada campaña.',
  },
  {
    slug: 'punta-arenas',
    nombre: 'Punta Arenas',
    region: 'Región de Magallanes y de la Antártica Chilena',
    regionNumero: 'XII',
    portalMunicipalUrl: 'https://www.puntaarenas.cl/',
    portalMunicipalLabel: 'Portal oficial Municipalidad de Punta Arenas',
    tieneRestriccionVehicularRM: false,
    tieneAutopistasTag: false,
    zonaExtrema: true,
    comunasVecinas: ['coyhaique', 'puerto-montt', 'osorno'],
    notaLocal:
      'Si adquiriste el vehículo en la Zona Franca de Punta Arenas, consulta a la Dirección de Tránsito cómo acreditar su inscripción y tasación antes de pagar. Para renovar un auto particular, revisa también las multas anotadas y la vigencia del SOAP.',
  },
];

export function getComunaBySlug(slug: string): ComunaPermisoCirculacion | undefined {
  return COMUNAS_PERMISO_CIRCULACION.find((c) => c.slug === slug);
}

export function getComunasVecinas(
  comuna: ComunaPermisoCirculacion,
): ComunaPermisoCirculacion[] {
  return comuna.comunasVecinas
    .map((neighborSlug) => getComunaBySlug(neighborSlug))
    .filter((c): c is ComunaPermisoCirculacion => Boolean(c));
}

export function getComunasAgrupadasPorRegion(): Array<{
  region: string;
  regionNumero: string;
  regionSlug: string;
  comunas: ComunaPermisoCirculacion[];
}> {
  const map = new Map<
    string,
    {
      region: string;
      regionNumero: string;
      regionSlug: string;
      comunas: ComunaPermisoCirculacion[];
    }
  >();

  for (const comuna of COMUNAS_PERMISO_CIRCULACION) {
    const existing = map.get(comuna.region);
    if (existing) {
      existing.comunas.push(comuna);
    } else {
      const regionSlug = comuna.region
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      map.set(comuna.region, {
        region: comuna.region,
        regionNumero: comuna.regionNumero,
        regionSlug,
        comunas: [comuna],
      });
    }
  }

  return Array.from(map.values());
}

/**
 * Título SEO sin sufijo ("| CalculaChile" lo agrega el root layout template).
 * Máximo 45 caracteres para que el total con " | CalculaChile" (15 chars)
 * quede siempre estrictamente bajo 60 caracteres.
 */
export function buildComunaSeoTitle(comuna: ComunaPermisoCirculacion): string {
  return `Permiso de Circulación ${comuna.nombre} 2027`;
}

/**
 * Meta description SEO entre 110 y 155 caracteres con diferenciación real.
 */
export function buildComunaSeoDescription(comuna: ComunaPermisoCirculacion): string {
  if (comuna.tieneRestriccionVehicularRM) {
    return `Paga tu Permiso de Circulación 2027 en ${comuna.nombre}: portal oficial, plazo 31 de marzo, 2 cuotas, SOAP 2027, Revisión Técnica, multas y TAG.`;
  }
  if (comuna.tieneAutopistasTag) {
    return `Permiso de Circulación 2027 en ${comuna.nombre}: portal municipal oficial, plazo 31 de marzo, 2 cuotas, SOAP 2027, Revisión Técnica y peajes TAG.`;
  }
  return `Permiso de Circulación 2027 en ${comuna.nombre}: portal municipal oficial, plazo 31 de marzo, 2 cuotas, SOAP 2027, Revisión Técnica y multas.`;
}
