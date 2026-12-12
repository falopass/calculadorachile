// ============================================
// Multas y partes de tránsito en Chile (UTM y CLP)
// Ley N° 18.290 (DFL N° 1), Ley N° 18.287 (Art. 22) y Ley N° 21.495
// ============================================

import { MULTA_TRANSITO_UTM, UTM } from '@/lib/values/constants';
import type { CalculatorResult } from '@/types/calculator';

export const DESCUENTO_PRONTO_PAGO_PCT = 0.25;
export const PLAZO_PRONTO_PAGO_DIAS_HABILES = 5;

/**
 * Convierte UTM a pesos aplicando la rebaja de pronto pago sobre el monto sin
 * redondear para evitar doble redondeo (ej: 0,75 UTM × $72.802 × 0,75 = $40.951).
 */
export function calcularMontoUtmConProntoPago(
  utm: number,
  valorUTM: number,
  aplicarProntoPago: boolean,
): { brutoCLP: number; conDescuentoCLP: number; ahorroCLP: number } {
  const brutoExacto = utm * valorUTM;
  const brutoCLP = Math.round(brutoExacto);
  const conDescuentoCLP = aplicarProntoPago
    ? Math.round(brutoExacto * (1 - DESCUENTO_PRONTO_PAGO_PCT))
    : brutoCLP;
  return {
    brutoCLP,
    conDescuentoCLP,
    ahorroCLP: brutoCLP - conDescuentoCLP,
  };
}

export type TipoMulta =
  | 'monto_utm_parte'
  | 'leve'
  | 'menos_grave'
  | 'grave'
  | 'gravisima'
  | 'sin_tag'
  | 'restriccion_vehicular'
  | 'sin_permiso_circulacion'
  | 'sin_revision_tecnica'
  | 'sin_soap'
  | 'celular'
  | 'luz_roja'
  | 'sin_silla_infantil'
  | 'sin_licencia'
  | 'no_portar_licencia'
  | 'no_cinturon'
  | 'exceso_hasta_10'
  | 'exceso_11_a_20'
  | 'exceso_mas_20'
  | 'exceso_mas_60'
  | 'pista_exclusiva'
  | 'estacionar_prohibido'
  | 'estacionamiento_discapacidad'
  | 'adelantar_prohibido';

export type CategoriaLegalMulta =
  | keyof typeof MULTA_TRANSITO_UTM
  | 'especial_tag'
  | 'velocidad_extrema'
  | 'personalizada';

export interface DefinicionMulta {
  tipo: TipoMulta;
  categoria: CategoriaLegalMulta;
  etiquetaCorta: string;
  descripcion: string;
  norma: string;
  minimoUTM: number;
  maximoUTM: number;
  admiteProntoPago: boolean;
  admiteReincidencia: boolean;
  notaEspecial?: string;
}

export const CATALOGO_MULTAS_PARTES: readonly DefinicionMulta[] = [
  {
    tipo: 'monto_utm_parte',
    categoria: 'personalizada',
    etiquetaCorta: 'Monto exacto en UTM del parte o multa',
    descripcion: 'Conversión directa de un parte o multa expresada en UTM a pesos chilenos',
    norma: 'Ley 18.287 Art. 22 / JPL',
    minimoUTM: 1,
    maximoUTM: 1,
    admiteProntoPago: true,
    admiteReincidencia: false,
    notaEspecial: 'Usa el monto en UTM que indica tu citación o parte. El 25% solo aplica si no es gravísima ni hubo lesiones o daños.',
  },
  {
    tipo: 'leve',
    categoria: 'leve',
    etiquetaCorta: 'Infracción leve',
    descripcion: 'Infracción leve genérica a la Ley de Tránsito',
    norma: 'Ley 18.290 Art. 202 y 204',
    minimoUTM: MULTA_TRANSITO_UTM.leve.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.leve.maximo,
    admiteProntoPago: true,
    admiteReincidencia: false,
  },
  {
    tipo: 'menos_grave',
    categoria: 'menos_grave',
    etiquetaCorta: 'Infracción menos grave',
    descripcion: 'Infracción menos grave genérica a la Ley de Tránsito',
    norma: 'Ley 18.290 Art. 201 y 204',
    minimoUTM: MULTA_TRANSITO_UTM.menos_grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.menos_grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: false,
  },
  {
    tipo: 'grave',
    categoria: 'grave',
    etiquetaCorta: 'Infracción grave',
    descripcion: 'Infracción grave genérica a la Ley de Tránsito',
    norma: 'Ley 18.290 Art. 200 y 204',
    minimoUTM: MULTA_TRANSITO_UTM.grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: true,
  },
  {
    tipo: 'gravisima',
    categoria: 'gravisima',
    etiquetaCorta: 'Infracción gravísima',
    descripcion: 'Infracción gravísima genérica a la Ley de Tránsito',
    norma: 'Ley 18.290 Art. 199, 204 y 207',
    minimoUTM: MULTA_TRANSITO_UTM.gravisima.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.gravisima.maximo,
    admiteProntoPago: false,
    admiteReincidencia: true,
    notaEspecial: 'Conlleva además suspensión de licencia de 5 a 45 días (Art. 207) y no tiene rebaja del 25% por pronto pago.',
  },
  {
    tipo: 'sin_tag',
    categoria: 'especial_tag',
    etiquetaCorta: 'Circular sin TAG (autopista concesionada)',
    descripcion: 'Transitar sin dispositivo TAG ni regularizar el Pago Tardío (PTT) dentro de 30 días',
    norma: 'Ley 18.290 Art. 114 y Ley 18.287 Art. 43 bis',
    minimoUTM: 1,
    maximoUTM: 1,
    admiteProntoPago: false,
    admiteReincidencia: false,
    notaEspecial: 'Excluida del 25% general del Art. 22. El Art. 43 bis de la Ley 18.287 fija rebaja especial del 30% (0,70 UTM) dentro de 5 días de recibida la carta certificada y hasta 80% (0,20 UTM) bajo condiciones legales. Antes del día 30 puedes regularizar con PTT en pasastesintag.cl.',
  },
  {
    tipo: 'restriccion_vehicular',
    categoria: 'grave',
    etiquetaCorta: 'Restricción vehicular',
    descripcion: 'Circular con vehículo afecto a restricción vehicular vigente',
    norma: 'Ley 18.290 Art. 200 N° 33',
    minimoUTM: MULTA_TRANSITO_UTM.grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: true,
  },
  {
    tipo: 'sin_permiso_circulacion',
    categoria: 'grave',
    etiquetaCorta: 'Sin permiso de circulación vigente',
    descripcion: 'Circular con permiso de circulación vencido o sin él',
    norma: 'Ley 18.290 Art. 200 N° 35',
    minimoUTM: MULTA_TRANSITO_UTM.grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: true,
  },
  {
    tipo: 'sin_revision_tecnica',
    categoria: 'grave',
    etiquetaCorta: 'Sin revisión técnica vigente',
    descripcion: 'Circular sin revisión técnica o certificado de gases vigente',
    norma: 'Ley 18.290 Art. 200 N° 27',
    minimoUTM: MULTA_TRANSITO_UTM.grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: true,
  },
  {
    tipo: 'sin_soap',
    categoria: 'grave',
    etiquetaCorta: 'Sin SOAP vigente',
    descripcion: 'Circular sin Seguro Obligatorio de Accidentes Personales (SOAP) vigente',
    norma: 'Ley 18.290 Art. 200 y Ley 18.490',
    minimoUTM: MULTA_TRANSITO_UTM.grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: true,
  },
  {
    tipo: 'celular',
    categoria: 'gravisima',
    etiquetaCorta: 'Usar celular al conducir (Ley No Chat)',
    descripcion: 'Manipular un teléfono móvil u otro dispositivo durante la conducción sin manos libres',
    norma: 'Ley 18.290 Art. 199 N° 5 (Ley 21.377)',
    minimoUTM: MULTA_TRANSITO_UTM.gravisima.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.gravisima.maximo,
    admiteProntoPago: false,
    admiteReincidencia: true,
    notaEspecial: 'Infracción gravísima desde la Ley 21.377: incluye suspensión de licencia de 5 a 45 días y no admite rebaja del 25%.',
  },
  {
    tipo: 'luz_roja',
    categoria: 'gravisima',
    etiquetaCorta: 'Pasar luz roja o signo PARE',
    descripcion: 'No detenerse ante la luz roja del semáforo o ante la señal PARE',
    norma: 'Ley 18.290 Art. 199 N° 2',
    minimoUTM: MULTA_TRANSITO_UTM.gravisima.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.gravisima.maximo,
    admiteProntoPago: false,
    admiteReincidencia: true,
    notaEspecial: 'Infracción gravísima: incluye suspensión de licencia de 5 a 45 días y no admite rebaja del 25%.',
  },
  {
    tipo: 'sin_silla_infantil',
    categoria: 'gravisima',
    etiquetaCorta: 'Sin silla o sistema de retención infantil',
    descripcion: 'Trasladar niños menores de 9 años sin sistema de retención infantil o menores de 12 en asiento delantero',
    norma: 'Ley 18.290 Art. 199 N° 3',
    minimoUTM: MULTA_TRANSITO_UTM.gravisima.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.gravisima.maximo,
    admiteProntoPago: false,
    admiteReincidencia: true,
    notaEspecial: 'Infracción gravísima: conlleva suspensión de licencia de 5 a 45 días y no admite rebaja del 25%.',
  },
  {
    tipo: 'sin_licencia',
    categoria: 'gravisima',
    etiquetaCorta: 'Conducir sin haber obtenido licencia',
    descripcion: 'Conducir un vehículo sin haber obtenido nunca licencia de conducir',
    norma: 'Ley 18.290 Art. 199 N° 1',
    minimoUTM: MULTA_TRANSITO_UTM.gravisima.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.gravisima.maximo,
    admiteProntoPago: false,
    admiteReincidencia: true,
    notaEspecial: 'Infracción gravísima: no admite rebaja del 25% y puede implicar retiro del vehículo.',
  },
  {
    tipo: 'no_portar_licencia',
    categoria: 'leve',
    etiquetaCorta: 'No portar licencia vigente (sí la tienes)',
    descripcion: 'Conducir sin llevar físicamente la licencia teniendo licencia vigente',
    norma: 'Ley 18.290 Arts. 6, 202 y 204',
    minimoUTM: MULTA_TRANSITO_UTM.leve.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.leve.maximo,
    admiteProntoPago: true,
    admiteReincidencia: false,
  },
  {
    tipo: 'no_cinturon',
    categoria: 'grave',
    etiquetaCorta: 'No usar cinturón de seguridad',
    descripcion: 'Conducir o viajar sin cinturón de seguridad cuando es obligatorio',
    norma: 'Ley 18.290 Art. 200 N° 18',
    minimoUTM: MULTA_TRANSITO_UTM.grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: true,
  },
  {
    tipo: 'exceso_hasta_10',
    categoria: 'menos_grave',
    etiquetaCorta: 'Exceso de velocidad hasta 10 km/h',
    descripcion: 'Exceder hasta en 10 km/h el límite máximo de velocidad',
    norma: 'Ley 18.290 Art. 203 bis y 201',
    minimoUTM: MULTA_TRANSITO_UTM.menos_grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.menos_grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: false,
  },
  {
    tipo: 'exceso_11_a_20',
    categoria: 'grave',
    etiquetaCorta: 'Exceso de velocidad de 11 a 20 km/h',
    descripcion: 'Exceder entre 11 y 20 km/h el límite máximo de velocidad',
    norma: 'Ley 18.290 Art. 203 bis y 200',
    minimoUTM: MULTA_TRANSITO_UTM.grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: true,
  },
  {
    tipo: 'exceso_mas_20',
    categoria: 'gravisima',
    etiquetaCorta: 'Exceso de velocidad de 21 a 60 km/h',
    descripcion: 'Exceder entre 21 y 60 km/h el límite máximo de velocidad',
    norma: 'Ley 18.290 Art. 203 bis y 199',
    minimoUTM: MULTA_TRANSITO_UTM.gravisima.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.gravisima.maximo,
    admiteProntoPago: false,
    admiteReincidencia: true,
    notaEspecial: 'Infracción gravísima: incluye suspensión de licencia de 5 a 45 días y no admite rebaja del 25%.',
  },
  {
    tipo: 'exceso_mas_60',
    categoria: 'velocidad_extrema',
    etiquetaCorta: 'Exceso extremo sobre 60 km/h (delito)',
    descripcion: 'Exceder en más de 60 km/h el límite máximo de velocidad (Ley 21.495)',
    norma: 'Ley 18.290 Art. 197 quinquies',
    minimoUTM: 2,
    maximoUTM: 10,
    admiteProntoPago: false,
    admiteReincidencia: false,
    notaEspecial: 'Constituye delito: además de multa de 2 a 10 UTM conlleva prisión en grado máximo y suspensión de licencia de 6 meses a 2 años (hasta cancelación en reincidencia).',
  },
  {
    tipo: 'pista_exclusiva',
    categoria: 'grave',
    etiquetaCorta: 'Circular por pista exclusiva de buses',
    descripcion: 'Transitar en vehículo particular por vía o pista exclusiva de transporte público',
    norma: 'Ley 18.290 Art. 200 N° 37',
    minimoUTM: MULTA_TRANSITO_UTM.grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: true,
  },
  {
    tipo: 'estacionar_prohibido',
    categoria: 'menos_grave',
    etiquetaCorta: 'Estacionar o detenerse en lugar prohibido',
    descripcion: 'Estacionar en solera amarilla, vereda, salida de vehículos o zona prohibida',
    norma: 'Ley 18.290 Art. 201',
    minimoUTM: MULTA_TRANSITO_UTM.menos_grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.menos_grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: false,
  },
  {
    tipo: 'estacionamiento_discapacidad',
    categoria: 'grave',
    etiquetaCorta: 'Estacionar en espacio de discapacidad',
    descripcion: 'Estacionar sin credencial en espacio reservado para personas con discapacidad',
    norma: 'Ley 18.290 Art. 200 N° 39',
    minimoUTM: MULTA_TRANSITO_UTM.grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: true,
  },
  {
    tipo: 'adelantar_prohibido',
    categoria: 'grave',
    etiquetaCorta: 'Adelantar en curva, línea continua o paso peatonal',
    descripcion: 'Adelantar a otro vehículo en zonas con prohibición o sin visibilidad suficiente',
    norma: 'Ley 18.290 Art. 200 N° 2',
    minimoUTM: MULTA_TRANSITO_UTM.grave.minimo,
    maximoUTM: MULTA_TRANSITO_UTM.grave.maximo,
    admiteProntoPago: true,
    admiteReincidencia: true,
  },
];

const DEFINICIONES: Record<TipoMulta, DefinicionMulta> = Object.fromEntries(
  CATALOGO_MULTAS_PARTES.map((item) => [item.tipo, item]),
) as Record<TipoMulta, DefinicionMulta>;

export interface MultasTransitoInput {
  tipoMulta: TipoMulta;
  /** Monto exacto en UTM cuando tipoMulta === 'monto_utm_parte' (por defecto 1 UTM). */
  montoUTM?: number;
  cantidadMultas?: number;
  /** 0: sin reincidencia; 1: doble; 2 o más: triple (solo graves y gravísimas). */
  reincidenciasPrevias?: number;
  /**
   * Simula el beneficio del Art. 22 de la Ley 18.287: 25% de rebaja pagando
   * dentro de los primeros 5 días hábiles en Tesorería Municipal.
   * No aplica a gravísimas ni velocidad extrema (>60 km/h).
   */
  prontoPago5Dias?: boolean;
  /** Valor de la UTM en CLP (si se omite, usa la UTM vigente del sitio). */
  valorUTM?: number;
}

export interface MultasTransitoResult {
  tipoMulta: TipoMulta;
  categoriaLegal: CategoriaLegalMulta;
  descripcion: string;
  norma: string;
  minimoUTM: number;
  maximoUTM: number;
  minimoCLP: number;
  maximoCLP: number;
  cantidadMultas: number;
  multiplicadorReincidencia: number;
  totalMinimoCLP: number;
  totalMaximoCLP: number;
  admiteProntoPago: boolean;
  aplicaProntoPago: boolean;
  prontoPagoSolicitado: boolean;
  descuentoProntoPagoPct: number;
  totalMinimoConDescuentoCLP: number;
  totalMaximoConDescuentoCLP: number;
  ahorroMinimoProntoPagoCLP: number;
  ahorroMaximoProntoPagoCLP: number;
  valorUTM: number;
  notaEspecial?: string;
}

/**
 * Convierte a pesos los rangos legales de la Ley 18.290 (Art. 114, 197 quinquies,
 * 199–204) o un monto exacto en UTM de un parte, aplicando reincidencia (graves:
 * 2 años; gravísimas: 3 años) y el descuento del 25% por pronto pago dentro de
 * 5 días hábiles (Ley 18.287 Art. 22, excluyendo gravísimas y delito >60 km/h).
 */
export function calculateMultasTransito(
  input: MultasTransitoInput,
): MultasTransitoResult {
  const definicion = DEFINICIONES[input.tipoMulta] ?? DEFINICIONES.leve;
  const valorUTM =
    typeof input.valorUTM === 'number' && Number.isFinite(input.valorUTM) && input.valorUTM > 0
      ? input.valorUTM
      : UTM.valor;
  const cantidadMultas = Math.max(1, Math.round(input.cantidadMultas ?? 1));
  const reincidencias = Math.max(0, Math.round(input.reincidenciasPrevias ?? 0));
  const multiplicadorReincidencia = !definicion.admiteReincidencia
    ? 1
    : reincidencias >= 2
      ? 3
      : reincidencias === 1
        ? 2
        : 1;

  const esMontoPersonalizado = definicion.tipo === 'monto_utm_parte';
  const utmPersonalizada =
    typeof input.montoUTM === 'number' && Number.isFinite(input.montoUTM) && input.montoUTM > 0
      ? Math.min(500, Math.max(0.01, input.montoUTM))
      : 1;

  const minimoUTM = esMontoPersonalizado
    ? utmPersonalizada
    : Number((definicion.minimoUTM * multiplicadorReincidencia).toFixed(4));
  const maximoUTM = esMontoPersonalizado
    ? utmPersonalizada
    : Number((definicion.maximoUTM * multiplicadorReincidencia).toFixed(4));

  const prontoPagoSolicitado = Boolean(input.prontoPago5Dias);
  const admiteProntoPago = definicion.admiteProntoPago;
  const aplicaProntoPago = prontoPagoSolicitado && admiteProntoPago;

  const minUnit = calcularMontoUtmConProntoPago(minimoUTM, valorUTM, aplicaProntoPago);
  const maxUnit = calcularMontoUtmConProntoPago(maximoUTM, valorUTM, aplicaProntoPago);
  const minimoCLP = minUnit.brutoCLP;
  const maximoCLP = maxUnit.brutoCLP;
  const totalMinimoCLP = minimoCLP * cantidadMultas;
  const totalMaximoCLP = maximoCLP * cantidadMultas;

  const minTot = calcularMontoUtmConProntoPago(
    minimoUTM * cantidadMultas,
    valorUTM,
    aplicaProntoPago,
  );
  const maxTot = calcularMontoUtmConProntoPago(
    maximoUTM * cantidadMultas,
    valorUTM,
    aplicaProntoPago,
  );
  const totalMinimoConDescuentoCLP = aplicaProntoPago ? minTot.conDescuentoCLP : totalMinimoCLP;
  const totalMaximoConDescuentoCLP = aplicaProntoPago ? maxTot.conDescuentoCLP : totalMaximoCLP;
  const ahorroMinimoProntoPagoCLP = totalMinimoCLP - totalMinimoConDescuentoCLP;
  const ahorroMaximoProntoPagoCLP = totalMaximoCLP - totalMaximoConDescuentoCLP;

  return {
    tipoMulta: definicion.tipo,
    categoriaLegal: definicion.categoria,
    descripcion: definicion.descripcion,
    norma: definicion.norma,
    minimoUTM,
    maximoUTM,
    minimoCLP,
    maximoCLP,
    cantidadMultas,
    multiplicadorReincidencia,
    totalMinimoCLP,
    totalMaximoCLP,
    admiteProntoPago,
    aplicaProntoPago,
    prontoPagoSolicitado,
    descuentoProntoPagoPct: aplicaProntoPago ? DESCUENTO_PRONTO_PAGO_PCT * 100 : 0,
    totalMinimoConDescuentoCLP,
    totalMaximoConDescuentoCLP,
    ahorroMinimoProntoPagoCLP,
    ahorroMaximoProntoPagoCLP,
    valorUTM,
    notaEspecial: definicion.notaEspecial,
  };
}

export function multasTransitoToResults(result: MultasTransitoResult): CalculatorResult[] {
  const esMontoUnico = result.minimoUTM === result.maximoUTM;
  const rows: CalculatorResult[] = [];

  if (esMontoUnico) {
    if (result.aplicaProntoPago) {
      rows.push(
        {
          label: 'Total con 25% pronto pago (5 días hábiles)',
          value: result.totalMinimoConDescuentoCLP,
          format: 'CLP',
          highlight: true,
        },
        {
          label: 'Total sin descuento',
          value: result.totalMinimoCLP,
          format: 'CLP',
        },
        {
          label: 'Ahorro por pronto pago (25%)',
          value: result.ahorroMinimoProntoPagoCLP,
          format: 'CLP',
        },
      );
    } else {
      rows.push({
        label: 'Total estimado en pesos',
        value: result.totalMinimoCLP,
        format: 'CLP',
        highlight: true,
      });
    }
    rows.push(
      { label: 'Monto por infracción', value: result.minimoUTM, format: 'UTM' },
      { label: 'Valor UTM utilizada', value: result.valorUTM, format: 'CLP' },
      { label: 'Cantidad de multas', value: result.cantidadMultas, format: 'number' },
    );
  } else {
    rows.push(
      { label: 'Mínimo total estimado', value: result.totalMinimoCLP, format: 'CLP', highlight: true },
      { label: 'Máximo total estimado', value: result.totalMaximoCLP, format: 'CLP', highlight: true },
    );

    if (result.aplicaProntoPago) {
      rows.push(
        {
          label: 'Mínimo con 25% pronto pago (5 días hábiles)',
          value: result.totalMinimoConDescuentoCLP,
          format: 'CLP',
        },
        {
          label: 'Máximo con 25% pronto pago (5 días hábiles)',
          value: result.totalMaximoConDescuentoCLP,
          format: 'CLP',
        },
        {
          label: 'Ahorro estimado por pronto pago (mínimo)',
          value: result.ahorroMinimoProntoPagoCLP,
          format: 'CLP',
        },
      );
    }

    rows.push(
      { label: 'Mínimo por infracción', value: result.minimoUTM, format: 'UTM' },
      { label: 'Máximo por infracción', value: result.maximoUTM, format: 'UTM' },
      { label: 'Valor UTM utilizada', value: result.valorUTM, format: 'CLP' },
      { label: 'Multiplicador por reincidencia', value: result.multiplicadorReincidencia, format: 'number' },
      { label: 'Cantidad de infracciones', value: result.cantidadMultas, format: 'number' },
    );
  }

  if (result.prontoPagoSolicitado && !result.admiteProntoPago) {
    const motivo =
      result.tipoMulta === 'sin_tag'
        ? 'No aplica el 25% del Art. 22: multas TAG Art. 114 tienen régimen especial del Art. 43 bis Ley 18.287 (30% en 5 días = 0,70 UTM; hasta 80% bajo condiciones)'
        : 'No aplica en gravísimas ni exceso > 60 km/h (Art. 22 Ley 18.287)';
    rows.push({
      label: 'Descuento 25% pronto pago',
      value: 0,
      format: 'text',
      textValue: motivo,
      advisory: true,
    });
  }

  if (result.notaEspecial) {
    rows.push({
      label: 'Referencia legal',
      value: 0,
      format: 'text',
      textValue: `${result.norma} — ${result.notaEspecial}`,
      advisory: true,
    });
  }

  return rows;
}
