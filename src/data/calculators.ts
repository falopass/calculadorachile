import { getRetencionHonorarios, formatTasa as tasaHonorarios } from '@/lib/values/honorarios-anio';
// ============================================
// Catálogo de calculadoras disponibles
// ============================================

import type { Calculator } from '@/types/calculator';
import { CUPO_DIAS_ADMINISTRATIVOS } from '@/lib/calculations/dias-administrativos';
import {
  UTA_2026,
  UTM,
  VERIFICACION_VALORES,
  AGUINALDO_2026,
  AGUINALDO_PENSIONADOS_IPS_2026,
  INGRESO_MINIMO,
} from '@/lib/values/constants';
import { calculatorMethodologies } from '@/data/calculator-methodologies';
import { TARIFARIOS_PEAJES } from '@/data/peajes-chile';
import { formatCLP, formatCLP2 } from '@/lib/formatters';
import utmMensual from '@/lib/values/utm-mensual.json';
import { INDEMNIZACION, RECARGO_ART_168, RECARGO_ART_171, UF } from '@/lib/values/constants';
import { calculateIndemnizacion } from '@/lib/calculations/indemnizacion';
import { topeGratificacion } from '@/lib/values/gratificacion-tope';
import { calculateBoletaHonorarios } from '@/lib/calculations/boleta-honorarios';
import { calculateSueldoBrutoFromLiquido } from '@/lib/calculations/sueldo-liquido';
import { calculateCreditoHipotecario } from '@/lib/calculations/credito-hipotecario';
import {
  ANIO_PEAJES_VIAJE,
  BENCINA_REFERENCIA,
  RUTAS_VIAJE_PRESET,
  calculateCostoViaje,
} from '@/lib/calculations/costo-viaje';
import { RETENCION_HONORARIOS_CALENDARIO } from '@/lib/values/constants';
import { contextoHonorarios, formatTasa, type AnioHonorarios } from '@/lib/values/honorarios-anio';
import { IPC_MES_HACE_12, IPC_PERIODOS, IPC_ULTIMO_MES } from '@/lib/values/ipc-serie';
import { calculateCuentaLuz } from '@/lib/calculations/cuenta-luz';
import { PERIODOS_LUZ, REGIONES_LUZ, type PeriodoLuz } from '@/lib/values/tarifa-luz';

// E-026: cifras de indemnización generadas desde las constantes (nunca a mano).
const IND = {
  dias: INDEMNIZACION.dias_por_año,
  anios: INDEMNIZACION.tope_años,
  topeDias: INDEMNIZACION.tope_años * INDEMNIZACION.dias_por_año,
  topeUF: INDEMNIZACION.tope_uf_mensual,
  topeCLP: formatCLP(Math.round(INDEMNIZACION.tope_uf_mensual * UF.valor)),
  ufFecha: UF.fecha_actualizacion.split('-').reverse().join('-'),
  ejemplo800x5: formatCLP(
    calculateIndemnizacion({
      ultimoSueldo: 800_000,
      añosTrabajados: 5,
      incluyeGratificacion: false,
    }).indemnizacionTotal,
  ),
};

// Costo de viaje: FAQ derivada del módulo y de los peajes cargados en `values/peajes.ts`.
const RUTA_VINA = RUTAS_VIAJE_PRESET['santiago-vina'];
const VIAJE_VINA = calculateCostoViaje({
  rutaPreset: 'santiago-vina',
  rendimientoKmL: 12,
  precioCombustible: BENCINA_REFERENCIA.precio,
  idaYVuelta: true,
});

// Valor del kWh y cargo fijo con IVA desde la cuenta tipo de la CNE (nunca a mano).
const valorKwh = (periodo: PeriodoLuz, region = 'Metropolitana') =>
  formatCLP(calculateCuentaLuz({ consumoKWH: 0, region, periodo }).precioKWH);
const CARGO_FIJO_LUZ_CON_IVA = formatCLP(calculateCuentaLuz({ consumoKWH: 0 }).total);

// E-014: FAQ del tope generada desde las constantes.
const TOPE_GRATIFICACION = topeGratificacion();
const SUELDO_INVERSO = calculateSueldoBrutoFromLiquido(1_000_000, {
  afp: 'habitat',
  saludTipo: 'fonasa',
  contratoIndefinido: true,
});
// FAQ derivada con el módulo productivo, sin seguros ni CAE.
const HIPOTECARIO_EJEMPLO = calculateCreditoHipotecario({
  montoUF: 2_000,
  plazoAnos: 25,
  tasaAnual: 4.5,
  valorUF: UF.valor,
});
const HIPOTECARIO_DIVIDENDO_UF = HIPOTECARIO_EJEMPLO.dividendoMensualUF.toLocaleString('es-CL', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// E-028: año, tasas y ejemplos de honorarios generados desde el calendario y la fecha (Chile).
// Se calculan al cargar el módulo: ver la nota de redespliegue del 01-12 y el 01-01 en el PR.
const HON = contextoHonorarios();
const HON_ANIOS = Object.keys(RETENCION_HONORARIOS_CALENDARIO).map(Number) as AnioHonorarios[];
const HON_CALENDARIO_TXT = HON_ANIOS.map(
  (a) => `${formatTasa(RETENCION_HONORARIOS_CALENDARIO[a])} (${a})`,
).join(', ');
const honEjemplo = (bruto: number, ano: AnioHonorarios) => {
  const r = calculateBoletaHonorarios({ montoBruto: bruto, ano });
  return `$${bruto.toLocaleString('es-CL')} bruto → ${formatCLP(r.retencion)} de retención → ${formatCLP(r.montoLiquido)} líquidos`;
};

const UTM_ENERO_2027 = utmMensual.series['2027']['1'];

const calculatorCatalog: Omit<Calculator, 'methodology'>[] = [
  {
    id: 'sueldo-liquido',
    name: 'Sueldo Líquido 2026',
    description:
      'Para calcular tu sueldo líquido, ingresa tu sueldo bruto: la calculadora descuenta la AFP (10% más la comisión), el 7% de salud, el seguro de cesantía y el impuesto único de segunda categoría con los valores oficiales vigentes.',
    slug: 'calculadora-sueldo-liquido',
    category: 'sueldo',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'SII — Impuesto 2ª categoría',
        url: VERIFICACION_VALORES.impuestoUnico.fuente,
        note: 'Tabla IUSC mensual',
      },
      {
        name: 'Superintendencia de Salud',
        url: 'https://www.superdesalud.gob.cl/preguntas-frecuentes/tax-grupos-de-interes/personas-6051/beneficiarios-isapres-6059/',
        note: '7% salud y tope 90 UF',
      },
      {
        name: 'AFC Chile',
        url: 'https://www.afc.cl/que-es-el-seguro-de-cesantia/preguntas-frecuentes/seguro-de-cesantia/',
        note: 'Seguro de cesantía',
      },
      {
        name: 'Previred — indicadores',
        url: 'https://www.previred.com/wp-content/uploads/2026/10/Indicadores-Previsionales-Previred-Octubre-2026.pdf',
        note: 'Comisiones AFP, SIS, topes',
      },
    ],
    keywords: [
      'sueldo líquido',
      'calculadora sueldo',
      'descuentos AFP',
      'sueldo bruto a líquido',
      'sueldo líquido a bruto',
      'calcular sueldo bruto',
      'cuánto bruto para recibir un líquido',
      'descuentos legales Chile',
    ],
    inputs: [
      {
        id: 'calculoInverso',
        label: 'Calcular sueldo bruto desde el líquido',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Activa esta opción e ingresa el sueldo líquido deseado para estimar el bruto necesario según tu AFP, salud y descuentos.',
      },
      {
        id: 'sueldoBruto',
        label: 'Sueldo bruto / sueldo líquido deseado (modo inverso)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.000.000',
        required: true,
        min: 0,
        tooltip:
          'Remuneración imponible mensual. Si activas cálculo inverso, ingresa el líquido que quieres recibir.',
      },
      {
        id: 'afp',
        label: 'AFP',
        type: 'select',
        required: true,
        options: [
          { value: 'uno', label: 'Uno (0,46%)' },
          { value: 'modelo', label: 'Modelo (0,58%)' },
          { value: 'planvital', label: 'PlanVital (1,16%)' },
          { value: 'habitat', label: 'Habitat (1,27%)' },
          { value: 'capital', label: 'Capital (1,44%)' },
          { value: 'cuprum', label: 'Cuprum (1,44%)' },
          { value: 'provida', label: 'ProVida (1,45%)' },
        ],
      },
      {
        id: 'saludTipo',
        label: 'Sistema de Salud',
        type: 'select',
        required: true,
        options: [
          { value: 'fonasa', label: 'FONASA (7%)' },
          { value: 'isapre', label: 'Isapre (máx. 7% o plan)' },
        ],
        tooltip:
          'FONASA descuenta 7% del imponible topado. Isapre: el mayor entre 7% y el precio del plan en UF.',
      },
      {
        id: 'isapreMonto',
        label: 'Plan Isapre (UF)',
        type: 'number',
        unit: 'UF',
        placeholder: '3.5',
        required: false,
        min: 0,
        tooltip:
          'Precio del plan en UF. Si supera el 7% legal, se descuenta el plan. Con FONASA puedes dejarlo en 0.',
      },
      {
        id: 'contratoIndefinido',
        label: '¿Contrato indefinido?',
        type: 'boolean',
        required: false,
        defaultValue: true,
        tooltip:
          'Indefinido: el trabajador cotiza 0,6% de cesantía. Plazo fijo/obra: 0% trabajador / 3% empleador.',
      },
      {
        id: 'bonoMovilizacion',
        label: 'Bono movilización (no imponible)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
      },
      {
        id: 'bonoColacion',
        label: 'Bono colación (no imponible)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
      },
      {
        id: 'bonoPerdidaCaja',
        label: 'Bono pérdida de caja (no imponible)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
      },
      {
        id: 'comisiones',
        label: 'Comisiones (imponibles)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
      },
      {
        id: 'asignacionFamiliar',
        label: 'Asignación familiar (no imponible)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
      },
      {
        id: 'prestamoEmpleador',
        label: 'Préstamo con empleador',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
      },
      {
        id: 'descuentoSindical',
        label: 'Descuento sindical',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
      },
      {
        id: 'descuentoCajaCompensacion',
        label: 'Descuento caja de compensación',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
      },
    ],
    faq: [
      {
        question: '¿Qué es el sueldo líquido?',
        answer:
          'El sueldo líquido es el monto que recibes en tu cuenta bancaria después de todos los descuentos legales obligatorios. Estos descuentos incluyen: cotización AFP (10% + comisión), cotización de salud (7% para FONASA o Isapre), y el seguro de cesantía (0.6% para contrato indefinido). La diferencia entre sueldo bruto y líquido suele ser aproximadamente un 20%.',
      },
      {
        question: '¿Cuánto me descuentan del sueldo bruto?',
        answer:
          'Los descuentos legales obligatorios suman aproximadamente un 20% del sueldo bruto: AFP 10% + comisión (varía por AFP, entre 0.46% y 1.45%), salud 7% (FONASA o Isapre), y seguro de cesantía 0.6% (contrato indefinido) o 0% (contrato a plazo fijo). Además, si tu sueldo supera ciertos topes, se aplica retención de impuesto de segunda categoría.',
      },
      {
        question: '¿La gratificación se incluye en el sueldo líquido?',
        // Art. 50 CdT: 25% con tope de 4,75 IMM al año; imponible. Fuente: DT,
        // https://www.dt.gob.cl/portal/1626/w3-article-99034.html (verificado 29-10-2026).
        answer: `Sí, si tu empleador la paga mes a mes. La gratificación legal del art. 50 es el 25% de tus remuneraciones mensuales, con un tope de 4,75 ingresos mínimos mensuales al año: ${formatCLP(TOPE_GRATIFICACION.anual)} al año o ${formatCLP(TOPE_GRATIFICACION.mensual)} al mes con el ingreso mínimo de ${formatCLP(TOPE_GRATIFICACION.imm)}. Es imponible, así que se suma al sueldo base antes de descontar AFP, salud, seguro de cesantía e impuesto, y el líquido que recibes ya la incluye.`,
      },
      {
        question: '¿Puedo elegir mi AFP?',
        answer:
          'Sí, puedes cambiar libremente de AFP en cualquier momento. El proceso es gratuito y se realiza a través de la nueva AFP que elijas. Sin embargo, todas las AFP tienen la misma tasa de cotización obligatoria del 10%, lo que varía es la comisión que cobran y la rentabilidad de los fondos.',
      },
      {
        question: '¿Qué pasa si gano más del tope imponible?',
        answer:
          'Si tu sueldo supera el tope imponible (90 UF mensuales en 2026 para AFP y salud, 135.2 UF para seguro de cesantía), las cotizaciones se calculan solo sobre ese tope, no sobre el total de tu sueldo. Esto significa que el porcentaje de descuento efectivo es menor para sueldos muy altos.',
      },
      {
        question: '¿Cómo se calcula el factor de conversión bruto a líquido?',
        answer:
          'El factor de conversión bruto a líquido es el porcentaje que representa tu sueldo líquido respecto a tu sueldo bruto. Por ejemplo, si tu sueldo bruto es $1.000.000 y tu líquido es $800.000, el factor de conversión es del 80%. Este factor varía según tus cotizaciones y descuentos.',
      },
      {
        question: '¿Puedo calcular de líquido a bruto?',
        answer: `Sí. Activa «Calcular sueldo bruto desde el líquido», ingresa el sueldo líquido deseado y selecciona tu AFP, salud y contrato. Por ejemplo, para recibir ${formatCLP(1_000_000)} líquidos, con AFP Habitat, Fonasa y contrato indefinido, sin bonos ni descuentos adicionales, el módulo estima ${formatCLP(SUELDO_INVERSO.bruto)} brutos y reproduce ${formatCLP(SUELDO_INVERSO.liquido)} líquidos. La búsqueda es iterativa: considera cotizaciones, topes e impuesto, no un porcentaje fijo. Es una estimación para negociar remuneraciones; cambia al modificar tus antecedentes o los valores de referencia.`,
      },
      {
        question: '¿Se consideran bonos y asignaciones?',
        answer:
          'Sí, puedes incluir bonos de movilización, colación, pérdida de caja, comisiones y asignación familiar. Los bonos de movilización y colación son no imponibles (no afectan cotizaciones), mientras que las comisiones sí son imponibles.',
      },
      {
        question: '¿Se consideran descuentos adicionales?',
        answer:
          'Sí, puedes incluir descuentos por préstamos con el empleador, sindicatos o cajas de compensación. Estos descuentos se restan del sueldo líquido final.',
      },
      {
        question: '¿El tramo FONASA cambia el descuento de salud?',
        answer:
          'No. En la liquidación el descuento de salud FONASA es 7% del imponible topado. Los tramos A/B/C/D afectan copagos de atención médica, no el descuento mensual de cotización.',
      },
    ],
  },
  {
    id: 'renta-liquida',
    name: 'Renta Líquida 2026',
    description:
      'Calcula tu renta líquida imponible: la remuneración imponible menos las cotizaciones obligatorias (AFP, salud y seguro de cesantía). Es la base del Impuesto Único de Segunda Categoría y la que se declara en Operación Renta.',
    slug: 'calculadora-renta-liquida',
    category: 'impuestos',
    featured: false,
    phase: 2,
    lastReviewed: '2026-11-24',
    seoTitle: 'Renta líquida: calcula tu renta líquida imponible 2026',
    seoDescription:
      'Calcula tu renta líquida imponible en Chile: sueldo imponible menos AFP, salud y seguro de cesantía. Base del impuesto único de segunda categoría y de Operación Renta.',
    sources: [
      {
        name: 'SII — Impuesto 2ª categoría',
        url: VERIFICACION_VALORES.impuestoUnico.fuente,
        note: 'La renta líquida es la base del IUSC mensual',
      },
      {
        name: 'BCN — Ley de Impuesto a la Renta, art. 42 N°1',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=6368',
        note: 'Renta neta de segunda categoría',
      },
      {
        name: 'Previred — indicadores',
        url: 'https://www.previred.com/wp-content/uploads/2026/10/Indicadores-Previsionales-Previred-Octubre-2026.pdf',
        note: 'Comisiones AFP y topes imponibles',
      },
    ],
    keywords: [
      'renta líquida',
      'renta líquida imponible',
      'base imponible segunda categoría',
      'renta neta segunda categoría',
      'calcular renta líquida',
      'renta líquida anual',
    ],
    inputs: [
      {
        id: 'sueldoBruto',
        label: 'Sueldo base mensual (sin comisiones)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.000.000',
        required: true,
        min: 0,
        tooltip:
          'Sueldo base y sobresueldo afectos a cotizaciones, SIN comisiones: esas agrégalas en el campo siguiente. Sin bonos no imponibles como movilización o colación.',
      },
      {
        id: 'comisiones',
        label: 'Comisiones imponibles (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
        tooltip:
          'Se suman al sueldo base para formar la remuneración imponible antes de descontar cotizaciones. Déjalo en 0 si ya incluiste las comisiones en el sueldo base.',
      },
      {
        id: 'afp',
        label: 'AFP',
        type: 'select',
        required: true,
        options: [
          { value: 'uno', label: 'Uno (0,46%)' },
          { value: 'modelo', label: 'Modelo (0,58%)' },
          { value: 'planvital', label: 'PlanVital (1,16%)' },
          { value: 'habitat', label: 'Habitat (1,27%)' },
          { value: 'capital', label: 'Capital (1,44%)' },
          { value: 'cuprum', label: 'Cuprum (1,44%)' },
          { value: 'provida', label: 'ProVida (1,45%)' },
        ],
      },
      {
        id: 'saludTipo',
        label: 'Sistema de Salud',
        type: 'select',
        required: true,
        options: [
          { value: 'fonasa', label: 'FONASA (7%)' },
          { value: 'isapre', label: 'Isapre (deducible hasta 6,3 UF)' },
        ],
        tooltip:
          'FONASA: 7% del imponible topado. Isapre: deduces lo que cotizas con tope del 7% del tope imponible (6,3 UF); el exceso lo pagas pero no lo descuenta el SII.',
      },
      {
        id: 'isapreMonto',
        label: 'Plan Isapre (UF)',
        type: 'number',
        unit: 'UF',
        placeholder: '3.5',
        required: false,
        min: 0,
        tooltip:
          'Precio del plan en UF. Deduces lo cotizado hasta 6,3 UF (7% del tope imponible); el exceso solo rebaja el líquido a pagar. Con FONASA puedes dejarlo en 0.',
      },
      {
        id: 'contratoIndefinido',
        label: '¿Contrato indefinido?',
        type: 'boolean',
        required: false,
        defaultValue: true,
        tooltip:
          'Indefinido: el trabajador cotiza 0,6% de cesantía. Plazo fijo/obra: 0% trabajador / 3% empleador.',
      },
    ],
    faq: [
      {
        question: '¿Qué es la renta líquida imponible?',
        answer:
          'Es la remuneración imponible menos las cotizaciones obligatorias deducibles del trabajador: AFP (10% + comisión), salud (7% FONASA, o en Isapre lo cotizado hasta 6,3 UF) y seguro de cesantía (0,6% en contrato indefinido). El SII la usa como base del Impuesto Único de Segunda Categoría y es la que informa tu empleador en la liquidación y en Operación Renta.',
      },
      {
        question: '¿Renta líquida es lo mismo que sueldo líquido?',
        answer:
          'No. La renta líquida imponible solo descuenta las cotizaciones obligatorias. El sueldo líquido a pagar además rebaja el impuesto de segunda categoría y otros descuentos (préstamos, sindicato, caja de compensación) y suma haberes no imponibles como movilización y colación.',
      },
      {
        question: '¿Cómo se calcula la renta líquida anual?',
        answer:
          'Se suma la renta líquida de los 12 meses. La calculadora la proyecta multiplicando la mensual por 12; si tu remuneración varía, la anual real difiere. La renta líquida anual es la base de la tabla anual del impuesto de Operación Renta.',
      },
      {
        question: '¿Qué cotizaciones bajan la renta líquida?',
        answer:
          'AFP (10% obligatorio más la comisión de tu AFP), salud (7% en FONASA; en Isapre lo efectivamente cotizado hasta 6,3 UF, y el exceso no es deducible) y seguro de cesantía del trabajador (0,6% en contrato indefinido). Las cotizaciones se calculan sobre el imponible con tope de 90 UF para AFP y salud, y de 135,2 UF para cesantía.',
      },
    ],
  },
  {
    id: 'finiquito',
    name: 'Finiquito',
    description:
      'Elige la causal y mira línea por línea qué te deben pagar: días trabajados, vacaciones, años de servicio y aviso previo, con el artículo que respalda cada monto.',
    slug: 'calculadora-finiquito',
    category: 'beneficios',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'DT — plazo y pago del finiquito',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-109632.html',
        note: 'Reglas generales del finiquito y plazo de 10 días hábiles',
      },
      {
        name: 'BCN — Código del Trabajo, art. 163',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
        note: 'Indemnización por años de servicio (fracción > 6 meses = 1 año), zona extrema Art. 67 y renta variable Art. 172',
      },
      {
        name: 'BCN — Ley 19.728, Art. 13 (Descuento aporte empleador AFC)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=184979',
        note: 'Imputación del aporte patronal a la CIC solo sobre indemnización por Art. 161',
      },
      {
        name: 'DT — Feriado proporcional en días corridos',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60200.html',
        note: 'Los días hábiles del feriado proporcional se proyectan desde el día siguiente al término, sumando sábados, domingos y festivos',
      },
      {
        name: 'SUSESO — Art. 168',
        url: 'https://www.suseso.gob.cl/612/w3-propertyvalue-69859.html',
        note: 'Recargos judiciales por despido injustificado',
      },
      {
        name: 'DT — indemnización por años de servicio y sus topes',
        url: 'https://www.dt.gob.cl/portal/1626/w3-article-96287.html',
        note: 'Art. 163: 30 días por año, tope 11 años',
      },
      {
        name: 'DT — tope de 90 UF (art. 172)',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60604.html',
        note: 'UF del último día del mes anterior al pago',
      },
    ],
    keywords: [
      'finiquito',
      'calcular finiquito',
      'calculadora finiquito',
      'indemnización por años de servicio',
      'vacaciones proporcionales',
      'seguro de cesantía',
      'renuncia trabajo Chile',
    ],
    inputs: [
      {
        id: 'causaTermino',
        label: '¿Por qué termina el contrato?',
        type: 'select',
        required: true,
        options: [
          { value: 'renuncia', label: 'Renuncia (art. 159 N.º 2)' },
          { value: 'necesidades_empresa', label: 'Necesidades de la empresa o desahucio (art. 161)' },
          { value: 'vencimiento_plazo', label: 'Vencimiento del plazo (art. 159 N.º 4)' },
          { value: 'mutuo_acuerdo', label: 'Mutuo acuerdo (art. 159 N.º 1)' },
          { value: 'obra_faena', label: 'Término de la obra o faena (art. 159 N.º 5)' },
          { value: 'incumplimiento', label: 'Falta o incumplimiento grave (art. 160)' },
          { value: 'despido', label: 'Despido que un juez declaró injustificado (art. 168)' },
          { value: 'caso_fortuito', label: 'Caso fortuito o fuerza mayor (art. 159 N.º 6)' },
          { value: 'muerte_trabajador', label: 'Muerte del trabajador (art. 159 N.º 3)' },
          { value: 'jubilacion', label: 'Jubilación' },
        ],
        tooltip: 'Está escrita en la carta de aviso o de despido, junto con el artículo.',
      },
      {
        id: 'ultimoSueldo',
        label: 'Último sueldo bruto (base)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.000.000',
        required: true,
        min: 0,
      },
      {
        id: 'añosTrabajados',
        label: 'Años trabajados (si no ingresas fechas exactas)',
        type: 'number',
        placeholder: '5',
        required: false,
        min: 0,
        defaultValue: 0,
      },
      {
        id: 'fechaIngreso',
        label: 'Fecha de ingreso al contrato (AAAA-MM-DD, opcional)',
        type: 'text',
        placeholder: '2022-03-01',
        required: false,
        tooltip:
          'Si completas fecha de ingreso y término, calculamos automáticamente años de servicio (regla > 6 meses Art. 163) y días exactos de vacaciones proporcionales.',
      },
      {
        id: 'mesesTrabajados',
        label: 'Meses adicionales (fracción de año)',
        type: 'number',
        unit: 'months',
        placeholder: '0',
        required: false,
        min: 0,
        max: 11,
        defaultValue: 0,
      },
      {
        id: 'fechaTermino',
        label: 'Fecha de término (AAAA-MM-DD)',
        type: 'text',
        placeholder: '2026-10-20',
        required: false,
        tooltip:
          'Se usa para pasar el feriado proporcional a días corridos, sumando sábados, domingos y feriados nacionales. Junto con fecha de ingreso, calcula antigüedad exacta.',
      },
      {
        id: 'zonaExtrema',
        label: '¿Trabajas en zona extrema? (20 días hábiles/año, Art. 67)',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Aplica en Regiones de Aysén (XI), Magallanes (XII) y Provincia de Palena: 20 días hábiles anuales en vez de 15 (Art. 67 Código del Trabajo).',
      },
      {
        id: 'aporteEmpleadorAfc',
        label: 'Aporte del empleador a tu cuenta AFC (lo que puede descontar)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
        defaultValue: 0,
        visibleWhen: { inputId: 'causaTermino', value: 'necesidades_empresa' },
        tooltip:
          'Monto del certificado AFC (aporte empleador CIC + rentabilidad − comisiones). Solo descontable de la indemnización por años en causal Art. 161 (Art. 13 Ley 19.728).',
      },
      {
        id: 'remuneracionMes1',
        label: 'Renta variable: remuneración mes -1 (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
        tooltip:
          'Si tienes sueldo variable (comisiones/tratos), ingresa las últimas 3 remuneraciones íntegras: usamos su promedio respetando tope 90 UF (Art. 172 CdT).',
      },
      {
        id: 'remuneracionMes2',
        label: 'Renta variable: remuneración mes -2 (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
      },
      {
        id: 'remuneracionMes3',
        label: 'Renta variable: remuneración mes -3 (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
      },
      {
        id: 'diasVacacionesPendientes',
        label: 'Días de vacaciones pendientes (año en curso)',
        type: 'number',
        unit: 'days',
        allowDotDecimal: true,
        placeholder: '0',
        required: false,
        min: 0,
        defaultValue: 0,
      },
      {
        id: 'vacacionesAniosAnteriores',
        label: 'Días de feriado pendiente de años anteriores',
        type: 'number',
        unit: 'days',
        allowDotDecimal: true,
        placeholder: '0',
        required: false,
        min: 0,
        tooltip: 'Se pagan siempre al término (Art. 73). Ingresa días, no años.',
      },
      {
        id: 'tieneGratificacion',
        label: '¿Incluir gratificación proporcional?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'horasExtraPromedio',
        label: 'Horas extra pendientes (monto CLP)',
        type: 'number',
        unit: 'CLP',
        placeholder: '0',
        required: false,
        min: 0,
        defaultValue: 0,
      },
      {
        id: 'bonosHabituales',
        label: 'Bonos habituales pendientes (CLP)',
        type: 'number',
        unit: 'CLP',
        placeholder: '0',
        required: false,
        min: 0,
        defaultValue: 0,
      },
      {
        id: 'diasTrabajadosUltimoMes',
        label: 'Días trabajados último mes (sueldo pendiente)',
        type: 'number',
        unit: 'days',
        placeholder: '0',
        required: false,
        min: 0,
        max: 31,
        defaultValue: 0,
      },
      {
        id: 'sueldoPromedio',
        label: 'Sueldo promedio (opcional, base Art. 172)',
        type: 'number',
        unit: 'CLP',
        placeholder: '0',
        required: false,
        min: 0,
        tooltip:
          'Si es mayor que 0, se usa como base en vez del último sueldo (tope 90 UF en indemnización).',
      },
      {
        id: 'diasAdicionalesConvenio',
        label: 'Días feriado extra por convenio',
        type: 'number',
        placeholder: '0',
        required: false,
        min: 0,
      },
      {
        id: 'incluyeAvisoPrevio',
        label: '¿Pagar indemnización sustitutiva de aviso previo?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Actívalo solo si el empleador no te avisó con 30 días de anticipación (art. 162). Suma un mes de remuneración, con tope de 90 UF.',
        visibleWhen: { inputId: 'causaTermino', value: ['necesidades_empresa', 'despido'] },
      },
      {
        id: 'recargoArt168Pct',
        label: 'Simular recargo judicial (art. 168)',
        type: 'select',
        required: false,
        options: [
          { value: '0', label: 'Sin recargo' },
          { value: '30', label: '30% — Art. 161 improcedente' },
          { value: '50', label: '50% — despido injustificado / sin causal' },
          { value: '80', label: '80% — causal indebida (falta de probidad, etc.)' },
          { value: '100', label: '100% — aplicación indebida grave' },
        ],
        defaultValue: '0',
        tooltip:
          'Solo aplica si un juez declara el despido injustificado. No es automático: sirve para simular ese caso.',
        visibleWhen: { inputId: 'causaTermino', value: ['necesidades_empresa', 'despido'] },
      },
    ],
    faq: [
      {
        question: '¿Qué es el finiquito?',
        answer:
          'El finiquito es el documento legal que pone término a la relación laboral y detalla los pagos que el empleador debe entregar al trabajador. Incluye: sueldo devengado no pagado, vacaciones proporcionales o pendientes, y según la causal, indemnización por años de servicio. Es un derecho irrenunciable establecido en el Código del Trabajo.',
      },
      {
        question: '¿Cómo se calcula la indemnización por años de servicio?',
        answer: `Equivale a ${IND.dias} días de la última remuneración mensual por cada año de servicio y fracción superior a seis meses (art. 163 del Código del Trabajo), con un tope de ${IND.topeDias} días (${IND.anios} años) y una base máxima de ${IND.topeUF} UF. Por ley se paga cuando el despido es por necesidades de la empresa o desahucio (art. 161) y el contrato duró un año o más. Con otras causales corresponde solo si el contrato la pacta o si un juez declara el despido injustificado.`,
      },
      {
        question: '¿Qué son las vacaciones proporcionales?',
        answer:
          'Las vacaciones proporcionales son los días de feriado legal que te corresponden por el tiempo trabajado en el año en que terminas tu contrato. Se calculan dividiendo los 15 días hábiles de vacaciones anuales entre 12 meses, dando 1,25 días por mes trabajado. Se pagan junto con el finiquito.',
      },
      {
        question: '¿Tengo derecho a indemnización si renuncio?',
        answer:
          'No. Si renuncias voluntariamente, no tienes derecho a indemnización por años de servicio. Solo recibes el pago de días trabajados no pagados y vacaciones proporcionales o pendientes. Sin embargo, si es un mutuo acuerdo, puedes negociar una indemnización con tu empleador.',
      },
      {
        question: '¿Cuál es el tope de la indemnización?',
        answer:
          'La indemnización por años de servicio tiene un tope máximo de 11 años de servicio (330 días), según el Art. 163 del Código del Trabajo. Además, la base de cálculo no puede exceder de 90 UF mensuales. Esto significa que hay un límite máximo legal que puede recibir el trabajador.',
      },
      {
        question: '¿Qué es la indemnización sustitutiva del aviso previo?',
        answer:
          'La indemnización sustitutiva del aviso previo equivale a 1 mes de sueldo y se paga cuando el empleador despide sin dar el aviso previo correspondiente (30 días). El monto está limitado al tope de 90 UF mensuales.',
      },
      {
        question: '¿Se consideran vacaciones pendientes de años anteriores?',
        answer:
          'Sí. El feriado pendiente de períodos anteriores se paga al término (Art. 73 CdT), sumado al proporcional del año en curso. Ingresa los días pendientes en el campo correspondiente.',
      },
      {
        question: '¿Qué es el recargo del Art. 168?',
        answer:
          'Es un recargo judicial (30%, 50%, 80% o 100%) sobre la indemnización por años de servicio cuando el juez declara el despido injustificado o la causal improcedente. No es automático ni una “multa por pagar tarde el finiquito”. Úsalo solo como escenario hipotético.',
      },
      {
        question: '¿Cuándo se paga el aviso previo?',
        answer:
          'Si el empleador despide sin el aviso de 30 días, debe pagar indemnización sustitutiva de un mes de remuneración (Art. 162), con tope de 90 UF. Activa esa opción solo en ese caso.',
      },
      {
        question: '¿Cómo se calcula el finiquito?',
        answer:
          'Suma lo que corresponda según la causal: sueldo pendiente, feriado proporcional o pendiente, y —si aplica el art. 161 y tienes un año o más— indemnización por años de servicio (30 días por año, tope 11 años y 90 UF). Si no hubo aviso de 30 días, puede sumarse la indemnización sustitutiva. El Seguro de Cesantía se cobra aparte, en la AFC.',
      },
      {
        question: '¿Me descuentan AFC de la indemnización?',
        answer:
          'En despidos por art. 161, el empleador puede imputar solo el aporte del empleador a la Cuenta Individual de Cesantía (certificado AFC), no el 0,6% del trabajador. Esa imputación reduce la línea de años de servicio, no el feriado ni el sueldo pendiente. El cobro del Seguro de Cesantía es un trámite aparte en la AFC.',
      },
      {
        question: '¿Cómo simulo el seguro de cesantía?',
        answer:
          'El finiquito y el Seguro de Cesantía son piezas distintas. Para estimar giros de la Cuenta Individual o del Fondo Solidario usa la calculadora de seguro de cesantía o el hub /cesantia; aquí solo liquidas lo que debe pagar el empleador al término.',
      },
    ],
  },
  {
    id: 'uf-clp',
    name: 'Conversor UF ↔ CLP',
    description:
      'Pasa de UF a pesos chilenos o de pesos a UF con el valor diario de la UF, y revisa la tabla de montos de 1 a 6.500 UF para arriendos, dividendos y contratos.',
    slug: 'calculadora-uf-clp',
    category: 'conversiones',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-19',
    sources: [
      {
        name: 'Banco Central — indicadores diarios',
        url: 'https://si3.bcentral.cl/indicadoressiete/secure/indicadoresdiarios.aspx',
        note: 'Valor diario de la UF',
      },
      {
        name: 'Banco Central — serie UF',
        url: 'https://si3.bcentral.cl/Indicadoressiete/secure/Serie.aspx?gcode=UF',
        note: 'Serie histórica oficial',
      },
      {
        name: 'SII — Valores de la UF 2027',
        url: VERIFICACION_VALORES.uf.fuente,
        note: 'Tabla oficial de valores diarios',
      },
      {
        name: 'Banco Central — Metodología de la UF',
        url: 'https://si3.bcentral.cl/estadisticas/Principal1/Metodologias/EMF/UF.pdf',
        note: 'Reajuste diario del día 10 al 9 según el IPC del mes anterior',
      },
    ],
    keywords: ['UF a CLP', 'convertir UF', 'valor UF hoy', 'calculadora UF', 'UF pesos chilenos'],
    inputs: [
      {
        id: 'monto',
        label: 'Monto',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '100',
        required: true,
        min: 0,
        tooltip: 'Cantidad de UF o de pesos según la dirección elegida.',
      },
      {
        id: 'direccion',
        label: 'Conversión',
        type: 'select',
        required: true,
        options: [
          { value: 'uf-a-clp', label: 'UF → CLP' },
          { value: 'clp-a-uf', label: 'CLP → UF' },
        ],
      },
    ],
    presets: [
      { label: '1 UF a pesos', values: { monto: 1, direccion: 'uf-a-clp' } },
      { label: '10 UF a pesos', values: { monto: 10, direccion: 'uf-a-clp' } },
      { label: '100 UF a pesos', values: { monto: 100, direccion: 'uf-a-clp' } },
      { label: '$1.000.000 a UF', values: { monto: 1_000_000, direccion: 'clp-a-uf' } },
      { label: '$10.000.000 a UF', values: { monto: 10_000_000, direccion: 'clp-a-uf' } },
    ],
    faq: [
      {
        question: '¿Qué es la UF?',
        answer:
          'La UF (Unidad de Fomento) es una unidad de cuenta reajustada según la inflación, usada en Chile para transacciones de largo plazo (créditos hipotecarios, arriendos, contratos). Su valor se actualiza diariamente según el IPC.',
      },
      {
        question: '¿Qué valor de UF usa esta calculadora?',
        answer:
          'Usa el valor diario de la UF publicado por el Banco Central de Chile; si esa consulta no responde, toma una réplica pública o el último valor guardado, y la fecha del dato aparece bajo el título. Para escrituras, créditos o contratos, usa el valor oficial del día de la operación.',
      },
      {
        question: '¿Cómo se convierte UF a pesos?',
        answer:
          'Multiplica la cantidad de UF por el valor de la UF del día. Ejemplo: 10 UF × valor UF = monto en CLP. La dirección inversa divide pesos por el valor UF.',
      },
      {
        question: '¿Por qué se usa la UF en Chile?',
        answer:
          'Para proteger el valor real del dinero frente a la inflación en contratos de largo plazo. Al expresar montos en UF, el valor se reajusta con el IPC.',
      },
      {
        question: '¿Dónde veo la UF de una fecha pasada?',
        answer:
          'Esta calculadora convierte con el valor de la UF cargado en el sitio, sin histórico ni proyecciones. Los valores diarios oficiales están en la tabla de la UF del SII (sii.cl, Valores y fechas) y en la serie de la UF del Banco Central de Chile.',
      },
      {
        question: '¿Cada cuánto cambia la UF?',
        answer:
          'Todos los días. El Banco Central calcula la UF desde el día 10 de cada mes hasta el día 9 del mes siguiente, distribuyendo en forma diaria la variación del IPC del mes anterior. Por eso los valores de un período se conocen por adelantado.',
      },
      {
        question: '¿Dónde verifico el valor oficial?',
        answer:
          'En el Banco Central de Chile (indicadores diarios / serie UF) y, de forma complementaria, en mindicador.cl u otras réplicas. Para escritura o crédito, usa siempre el valor del día exacto de la operación.',
      },
    ],
  },
  {
    id: 'iva',
    name: 'Calculadora de IVA',
    description:
      'Agrega o quita el IVA del 19% (neto ↔ bruto). Ejemplos: $100.000 neto = $119.000 bruto; $119.000 bruto = $100.000 neto.',
    slug: 'calculadora-iva',
    category: 'impuestos',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'SII',
        url: 'https://www.sii.cl/destacados/iva/',
        note: 'Impuesto al Valor Agregado (19%)',
      },
      {
        name: 'BCN — Ley Chile',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=6369',
        note: 'DL 825 de 1974, Ley de IVA',
      },
    ],
    seoTitle: 'Calculadora IVA Chile 2027: neto y bruto al instante',
    seoDescription:
      'Agrega o quita el IVA del 19% en segundos. Ejemplo: $100.000 neto = $119.000 con IVA. Gratis, sin registro. Datos SII / DL 825.',
    keywords: [
      'calculadora IVA',
      'calculadora de IVA',
      'calcular IVA',
      'calculadora IVA chile',
      'IVA Chile 2027',
      'agregar IVA',
      'quitar IVA',
      '19% IVA',
      'precio neto bruto',
      'sacar el IVA de un precio',
      'cómo quitar el IVA',
    ],
    inputs: [
      {
        id: 'monto',
        label: 'Monto en pesos',
        type: 'number',
        unit: 'CLP',
        placeholder: '$100.000',
        required: true,
        min: 0,
        tooltip:
          'Si agregas IVA, ingresa el neto. Si quitas IVA, ingresa el bruto (precio de boleta/factura con IVA).',
      },
      {
        id: 'tipo',
        label: 'Operación',
        type: 'select',
        required: true,
        options: [
          { value: 'agregar-iva', label: 'Agregar IVA 19% (neto → bruto)' },
          { value: 'quitar-iva', label: 'Quitar IVA 19% (bruto → neto)' },
          { value: 'solo-iva', label: 'Solo IVA 19% (desde el neto)' },
        ],
        defaultValue: 'agregar-iva',
      },
    ],
    // W05 (2026-12-20): atajo visible arriba del formulario según el monto que tiene el usuario.
    presetsLabel: '¿Qué monto tienes?',
    presets: [
      { label: 'Tengo el neto (agregar 19%)', values: { tipo: 'agregar-iva' } },
      { label: 'Tengo el total (sacar IVA)', values: { tipo: 'quitar-iva' } },
    ],
    faq: [
      {
        question: '¿Cuánto es el IVA en Chile en 2027?',
        answer:
          'El IVA general es 19% (DL 825), la misma tasa de 2026. Hay exenciones y regímenes especiales (educación, salud, exportadores, etc.): esta calculadora usa la tasa general del 19%.',
      },
      {
        question: 'Ejemplo: $100.000 neto ¿cuánto es con IVA?',
        answer: 'IVA = $100.000 × 0,19 = $19.000. Bruto = $119.000. Fórmula: bruto = neto × 1,19.',
      },
      {
        question: '¿Cómo sacar el IVA de un precio con impuesto incluido?',
        answer:
          'Divide el bruto por 1,19. Ejemplo: $119.000 ÷ 1,19 = $100.000 neto; el IVA es $19.000. Elige “Quitar IVA” en la calculadora.',
      },
      {
        question: '¿$50.000 o $1.000.000 con IVA cuánto dan?',
        answer:
          'Neto $50.000 → bruto $59.500 (IVA $9.500). Neto $1.000.000 → bruto $1.190.000 (IVA $190.000). Siempre con tasa 19%.',
      },
      {
        question: '¿Es lo mismo que retención de boleta de honorarios?',
        answer: `No. El IVA 19% grava ventas/servicios afectos. La retención de boleta de honorarios 2027 (${tasaHonorarios(getRetencionHonorarios(2027))}) es otro régimen (Ley 21.133). Usa la calculadora de boleta de honorarios para ese caso.`,
      },
    ],
  },
  {
    id: 'porcentaje',
    name: 'Calculadora de Porcentaje y Descuentos',
    description:
      'Calcula porcentajes: el X% de un monto, qué porcentaje es A de B, variación porcentual y precios con descuento o aumento. Ideal para ofertas, rebajas, CyberDay y Black Friday.',
    slug: 'calculadora-porcentaje',
    category: 'hogar',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'SERNAC — Cómo aprovechar las liquidaciones',
        url: 'https://www.sernac.cl/portal/607/w3-article-1184.html',
        note: 'Recomendaciones para comprar en ofertas',
      },
      {
        name: 'SERNAC — Oferta, promoción y publicidad',
        url: 'https://www.sernac.cl/portal/617/w3-article-58272.html',
        note: 'Qué es una oferta según la Ley del Consumidor',
      },
    ],
    seoTitle: 'Calculadora de Porcentaje y Descuentos Chile',
    seoDescription:
      'Calcula porcentajes al instante: X% de un monto, qué % es A de B, variación porcentual y precio final con descuentos sucesivos. Gratis, sin registro.',
    keywords: [
      'calculadora porcentaje',
      'calculadora de porcentajes',
      'calculadora descuento',
      'calcular descuento',
      'porcentaje de un número',
      'variación porcentual',
      'descuento porcentaje',
      'cyberday descuentos',
      'black friday chile',
      'calcular porcentaje online',
    ],
    inputs: [
      {
        id: 'tipo',
        label: 'Operación',
        type: 'select',
        required: true,
        options: [
          { value: 'descuento', label: 'Precio con descuento' },
          { value: 'porcentaje-de', label: 'El X% de un monto' },
          { value: 'que-porcentaje', label: 'Qué % es A de B' },
          { value: 'variacion', label: 'Variación porcentual (de A a B)' },
          { value: 'aumento', label: 'Precio con aumento' },
        ],
        defaultValue: 'descuento',
        tooltip:
          'Descuento y aumento usan Valor A como precio y el porcentaje. «Qué %» y «Variación» comparan Valor A con Valor B.',
      },
      {
        id: 'valorA',
        label: 'Valor A',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '99.990',
        required: true,
        min: 0,
        allowZero: true,
        tooltip:
          'Monto o precio original en descuento/aumento; el total en «X% de un monto»; el valor inicial en variación; la parte en «qué % es A de B».',
      },
      {
        id: 'porcentaje',
        label: 'Porcentaje (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '20',
        min: 0,
        max: 10000,
        tooltip:
          'Se usa en «X% de un monto», descuento y aumento. En descuento se acota a 0–100% si ingresas un valor fuera de rango.',
      },
      {
        id: 'valorB',
        label: 'Valor B',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '129.990',
        min: 0,
        allowZero: true,
        tooltip:
          'Solo para «qué % es A de B» (el total) y «variación porcentual» (el valor nuevo).',
      },
      {
        id: 'descuentoAdicional',
        label: 'Segundo descuento (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '10',
        min: 0,
        max: 100,
        tooltip:
          'Opcional, solo en modo descuento. Se aplica después del primero: dos descuentos sucesivos no se suman.',
      },
    ],
    faq: [
      {
        question: '¿Cómo calculo el 20% de $50.000?',
        answer:
          'Multiplica $50.000 × 0,20 = $10.000. Elige «El X% de un monto», ingresa el monto y el porcentaje.',
      },
      {
        question: '¿Cómo saco el precio final de un producto con 30% de descuento?',
        answer:
          'Elige «Precio con descuento»: precio final = precio × (1 − 0,30). Ejemplo: $99.990 con 30% queda en $69.993 y ahorras $29.997.',
      },
      {
        question: '¿Dos descuentos de 20% y 10% equivalen a 30%?',
        answer:
          'No: se aplican en cadena. $100.000 con 20% queda en $80.000 y con 10% adicional en $72.000: el descuento efectivo es 28%. Ingresa el segundo descuento en el campo «Segundo descuento».',
      },
      {
        question: '¿Cómo sé qué porcentaje es $15.000 de $200.000?',
        answer:
          'Elige «Qué % es A de B»: $15.000 ÷ $200.000 × 100 = 7,5%. Sirve para verificar si una rebaja anunciada es real.',
      },
      {
        question: '¿Cómo mido si un precio subió o bajó respecto de antes?',
        answer:
          'Elige «Variación porcentual»: (valor nuevo − valor inicial) ÷ valor inicial × 100. Si el precio pasó de $40.000 a $50.000, la variación es +25%.',
      },
      {
        question: '¿Las tiendas pueden inflar el precio antes de anunciar un descuento?',
        answer:
          'SERNAC exige que la oferta informe precio anterior y precio rebajado con condiciones claras. Si sospechas una rebaja falsa, puedes revisar el precio histórico y reclamar en sernac.cl.',
      },
    ],
  },
  {
    id: 'horas-extra',
    name: 'Horas Extra 2026',
    description:
      'Calcula el pago de horas extraordinarias con recargo legal mínimo 50% y jornada vigente de 42 h/semana (Ley 21.561 desde abr-2026).',
    slug: 'calculadora-horas-extra',
    category: 'beneficios',
    featured: true,
    phase: 1,
    lastReviewed: '2026-07-13',
    sources: [
      {
        name: 'DT — valor hora extraordinaria',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-95182.html',
        note: 'Fórmula y jornada vigente',
      },
      {
        name: 'DT — Art. 32 horas extra',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60173.html',
        note: 'Recargo 50%; sin recargo nocturno automático',
      },
    ],
    keywords: [
      'horas extra',
      'pago horas extraordinarias',
      'recargo 50%',
      'jornada 42 horas',
      'Código del Trabajo horas extra',
    ],
    inputs: [
      {
        id: 'sueldoBruto',
        label: 'Sueldo bruto mensual',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.000.000',
        required: true,
        min: 0,
      },
      {
        id: 'horasExtra',
        label: 'Horas extra (ordinarias del período)',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '10',
        required: true,
        min: 0,
      },
      {
        id: 'jornadaSemanal',
        label: 'Jornada semanal (horas)',
        type: 'select',
        required: false,
        options: [
          { value: '42', label: '42 h — vigente desde 26-04-2026 (default)' },
          { value: '44', label: '44 h — vigente abr-2024 a abr-2026' },
          { value: '45', label: '45 h — histórica (antes 2024)' },
          { value: '40', label: '40 h — desde abr-2028 / pactada' },
        ],
        defaultValue: '42',
        tooltip: 'La fórmula DT divide sueldo/30 × 28 por las horas de cuatro semanas.',
      },
      {
        id: 'recargoPersonalizado',
        label: 'Recargo pactado (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '50',
        required: false,
        min: 50,
        max: 200,
        tooltip:
          'Vacío = mínimo legal de 50%. Un contrato o convenio puede pactar un porcentaje superior.',
      },
      {
        id: 'sueldoVariable',
        label: '¿Usar promedio de sueldo variable?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'sueldoPromedio3Meses',
        label: 'Promedio últimos 3 meses (si variable)',
        type: 'number',
        unit: 'CLP',
        placeholder: '0',
        required: false,
        min: 0,
      },
      {
        id: 'calcularImpactoCotizaciones',
        label: '¿Estimar impacto en cotizaciones (10%+7%+0,6%)?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'mostrarTopeLegal',
        label: '¿Mostrar tope legal (2 h/día)?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
    ],
    faq: [
      {
        question: '¿Cuánto me pagan por una hora extra?',
        answer:
          'El recargo legal mínimo es 50% sobre la hora ordinaria. Para sueldo mensual, la DT indica: sueldo ÷ 30 × 28 ÷ (jornada semanal × 4), y luego multiplicar por 1,5. Con $1.000.000 y 42 horas, una hora extra equivale a $8.333.',
      },
      {
        question: '¿Existe recargo nocturno automático?',
        answer:
          'No. Tampoco existe un 100% general automático por domingo o festivo. El mínimo de 50% rige para la hora que jurídicamente es extraordinaria, sin perjuicio de descansos compensatorios o pactos más favorables.',
      },
      {
        question: '¿Cuál es la jornada semanal vigente?',
        answer:
          'Desde el 26 de abril de 2026 la jornada máxima ordinaria es 42 horas semanales (Ley 21.561, 2ª etapa). En 2028 baja a 40. Elige la jornada correcta para no subestimar el valor hora.',
      },
      {
        question: '¿Cuál es el tope de horas extra?',
        answer:
          'Como regla general, máximo 2 horas extraordinarias por día (Art. 31), para atender necesidades temporales y con pacto. Exceder el tope puede ser sancionado por la Inspección del Trabajo.',
      },
      {
        question: '¿Las horas extra cotizan AFP y salud?',
        answer:
          'Sí, forman parte de la remuneración imponible y se cotizan. Puedes activar el estimado de impacto (10% AFP obligatoria + 7% salud + 0,6% cesantía trabajador, sin comisión AFP variable).',
      },
    ],
  },
  {
    id: 'trabajo-en-feriado',
    name: 'Trabajo en Feriado o Domingo 2026',
    description:
      'Calcula cuánto corresponde por trabajar un festivo o domingo: valor hora DT, recargo mínimo de 50% o día de descanso compensatorio (art. 38).',
    slug: 'calculadora-trabajo-en-feriado',
    category: 'sueldo',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-19',
    seoTitle: 'Trabajar en feriado 2026: cuánto te deben pagar en Chile',
    seoDescription:
      'Calcula el pago por trabajar un festivo o domingo: valor hora DT con jornada 42 h, recargo mínimo 50% o día de descanso compensatorio (art. 38).',
    sources: [
      {
        name: 'BCN — Código del Trabajo, art. 38',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436&idParte=8511869',
        note: 'Descanso compensatorio por festivo y pago no inferior al art. 32',
      },
      {
        name: 'DT — valor hora con sueldo mensual',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-95182.html',
        note: 'Sueldo ÷ 30 × 28 ÷ (jornada × 4); recargo 50% del art. 32',
      },
      {
        name: 'DT — trabajo en domingo o festivo sin excepción',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60240.html',
        note: 'Se paga como extraordinario el tiempo laborado',
      },
      {
        name: 'DT — feriados irrenunciables del comercio (Ley 19.973)',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-95017.html',
        note: '1 may, 18 y 19 sep, 25 dic y 1 ene',
      },
    ],
    keywords: [
      'trabajar en feriado',
      'cuánto me pagan por trabajar un feriado',
      'pago feriado trabajado',
      'trabajar domingo pago',
      'feriado irrenunciable',
      'descanso compensatorio festivo',
      'recargo 50% feriado',
    ],
    inputs: [
      {
        id: 'sueldoBruto',
        label: 'Sueldo bruto mensual',
        type: 'number',
        unit: 'CLP',
        placeholder: '$900.000',
        required: true,
        min: 0,
      },
      {
        id: 'jornadaSemanal',
        label: 'Jornada semanal (horas)',
        type: 'select',
        required: false,
        options: [
          { value: '42', label: '42 h — vigente desde 26-04-2026 (default)' },
          { value: '44', label: '44 h — vigente abr-2024 a abr-2026' },
          { value: '45', label: '45 h — histórica (antes 2024)' },
          { value: '40', label: '40 h — desde abr-2028 / pactada' },
        ],
        defaultValue: '42',
        tooltip: 'La fórmula DT divide sueldo ÷ 30 × 28 por las horas de cuatro semanas.',
      },
      {
        id: 'horasTrabajadas',
        label: 'Horas trabajadas en el feriado o domingo',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '8',
        required: true,
        min: 0,
        max: 24,
      },
      {
        id: 'recargo',
        label: 'Recargo pactado (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '50',
        required: false,
        min: 50,
        max: 200,
        defaultValue: 50,
        tooltip:
          '50% (factor 1,5) es el mínimo del art. 32; un contrato o convenio puede pactar más.',
      },
      {
        id: 'compensaConDescanso',
        label: '¿Se compensa con un día de descanso?',
        type: 'boolean',
        required: false,
        defaultValue: true,
        tooltip:
          'Sí: regla del art. 38 para empresas exceptuadas (un día de descanso por festivo). No: se paga con recargo (pacto del art. 38 inc. 6 o trabajador sin excepción).',
      },
    ],
    faq: [
      {
        question: '¿Cuánto me pagan por trabajar un feriado?',
        answer:
          'Depende de tu régimen. Si tu empresa está exceptuada del descanso dominical (art. 38), por cada festivo trabajado te corresponde un día de descanso compensatorio; si ese descanso excede uno semanal y pactan pagarlo, el pago no puede ser inferior al de horas extra (recargo 50%). Si no estás exceptuado, la DT indica que las horas en festivo se pagan como extraordinarias. Con $900.000 y jornada de 42 h, la hora vale $5.000 y con recargo $7.500.',
      },
      {
        question: '¿Trabajar un domingo o festivo se paga doble?',
        answer:
          'No existe un pago doble automático. El mínimo legal es el recargo de 50% del art. 32 (factor 1,5) cuando las horas son extraordinarias o se remunera el descanso compensatorio. Un contrato o convenio colectivo puede pactar un recargo mayor, por ejemplo 100%.',
      },
      {
        question: '¿Cuáles son los feriados irrenunciables?',
        answer:
          'Según la Ley 19.973, el 1 de mayo, el 18 y 19 de septiembre, el 25 de diciembre y el 1 de enero son feriados obligatorios e irrenunciables para los trabajadores del comercio. La DT aclara que quienes tienen derecho a ellos no pueden trabajar esos días aunque se ofrezca un recargo. Hay excepciones (restaurantes, cines, bencineras, farmacias de turno, entre otros), que deben recibir esos descansos al menos una vez cada dos años.',
      },
      {
        question: '¿Puedo trabajar el 25 de diciembre de 2026 o el 1 de enero de 2027?',
        answer:
          'Si eres dependiente del comercio (tienda, supermercado, mall), no: el viernes 25 de diciembre de 2026 y el viernes 1 de enero de 2027 son irrenunciables y no se pueden pactar ni con recargo. Si trabajas en un rubro exceptuado (restaurante, cine, bencinera, aeropuerto, casino o farmacia de turno), puedes tener turno, pero te corresponde un día de descanso compensatorio por el festivo (art. 38) y al menos uno de esos feriados libre cada dos años con el mismo empleador. El 24 y el 31 de diciembre el comercio no puede trabajar después de las 20:00 (art. 24).',
      },
      {
        question: '¿Cómo se calcula el valor de la hora?',
        answer:
          'La DT usa sueldo mensual ÷ 30 × 28 ÷ (jornada semanal × 4). Con jornada de 42 horas equivale a sueldo ÷ 180. Ejemplo: $900.000 ÷ 180 = $5.000 por hora; con recargo de 50% son $7.500.',
      },
      {
        question: '¿Y el recargo de 30% por domingo en el comercio?',
        answer:
          'El art. 38 establece que los trabajadores de comercio y servicios que atienden público reciben un recargo de al menos 30% por las horas ordinarias trabajadas en domingo. Esta calculadora no lo suma automáticamente: estima el pago con el recargo que ingreses (mínimo 50%) y el descanso compensatorio por festivo.',
      },
    ],
  },
  {
    id: 'valor-hora-trabajo',
    name: 'Valor Hora de Trabajo',
    description:
      'Calcula el valor de tu hora ordinaria, del día y de la hora extra a partir del sueldo mensual, con la fórmula de la Dirección del Trabajo.',
    slug: 'calculadora-valor-hora-trabajo',
    category: 'sueldo',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    seoTitle: 'Valor hora de trabajo: calcula cuánto vale tu hora en Chile',
    seoDescription:
      'Calcula el valor de tu hora ordinaria, tu día y tu hora extra desde el sueldo mensual con la fórmula DT: sueldo ÷ 30 × 28 ÷ (jornada × 4).',
    sources: [
      {
        name: 'DT — cálculo de horas extraordinarias con sueldo mensual',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-95182.html',
        note: 'Sueldo ÷ 30 × 28 ÷ 168 (42 h); ejemplo $800.000 → $4.444,4 por hora',
      },
      {
        name: 'BCN — Código del Trabajo (art. 22 y 32)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
        note: 'Jornada ordinaria y recargo mínimo de 50% en horas extra',
      },
    ],
    keywords: [
      'valor hora trabajo',
      'cuánto vale mi hora de trabajo',
      'calcular valor hora sueldo',
      'valor día trabajado',
      'sueldo dividido 180',
      'valor hora jornada 42 horas',
    ],
    inputs: [
      {
        id: 'sueldoBruto',
        label: 'Sueldo bruto mensual',
        type: 'number',
        unit: 'CLP',
        placeholder: '$800.000',
        required: true,
        min: 0,
      },
      {
        id: 'jornadaSemanal',
        label: 'Jornada semanal (horas)',
        type: 'select',
        required: false,
        options: [
          { value: '42', label: '42 h — vigente desde 26-04-2026 (default)' },
          { value: '44', label: '44 h — vigente abr-2024 a abr-2026' },
          { value: '45', label: '45 h — histórica (antes 2024)' },
          { value: '40', label: '40 h — desde abr-2028 / pactada' },
        ],
        defaultValue: '42',
      },
    ],
    faq: [
      {
        question: '¿Cómo calculo el valor de mi hora de trabajo?',
        answer:
          'Con sueldo mensual, la DT usa: sueldo ÷ 30 × 28 ÷ (jornada semanal × 4). Con jornada de 42 horas equivale a sueldo ÷ 180. Ejemplo DT: $800.000 ÷ 30 × 28 ÷ 168 = $4.444 por hora.',
      },
      {
        question: '¿Cuánto vale un día de trabajo?',
        answer:
          'El valor día con sueldo mensual es el sueldo dividido por 30. Con $800.000, el día vale $26.667.',
      },
      {
        question: '¿Cuánto vale la hora extra?',
        answer:
          'La hora extra se paga con un recargo mínimo de 50% sobre la hora ordinaria (art. 32 del Código del Trabajo). Con $800.000 y 42 horas: $4.444 × 1,5 = $6.667. Para calcular un mes completo de horas extra usa la calculadora de horas extra.',
      },
      {
        question: '¿Por qué se multiplica por 28 y no por 30?',
        answer:
          'Porque la fórmula lleva el sueldo diario a cuatro semanas (28 días) y lo divide por las horas ordinarias de esas cuatro semanas (jornada semanal × 4). Así se obtiene el valor de una hora de la jornada pactada.',
      },
      {
        question: '¿Qué cambia con la reducción a 40 horas?',
        answer:
          'Al bajar la jornada sin rebajar el sueldo, la hora vale más. Con $800.000: 44 h dan $4.242 por hora, 42 h $4.444 y 40 h $4.667.',
      },
    ],
  },
  {
    id: 'vacaciones-proporcionales',
    name: 'Vacaciones Proporcionales',
    description:
      'Estima el feriado proporcional al término del contrato e incorpora fines de semana y feriados al pago.',
    slug: 'calculadora-vacaciones-proporcionales',
    category: 'beneficios',
    featured: true,
    phase: 1,
    lastReviewed: '2026-10-29',
    sources: [
      {
        name: 'DT — ¿Cómo se calcula el feriado proporcional?',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60200.html',
        note: 'Factor 1,25 por mes y conteo en días corridos desde el día siguiente al término',
      },
      {
        name: 'DT — ORD. 826/13 (fracción de día)',
        url: 'https://www.dt.gob.cl/legislacion/1624/w3-article-94453.html',
        note: 'La fracción que no cabe antes de un fin de semana o festivo pasa al día hábil siguiente',
      },
      {
        name: 'DT — ORD. 3343/49 (remuneración variable)',
        url: 'https://dt.gob.cl/legislacion/1624/w3-article-103857.html',
        note: 'Base de cálculo con remuneraciones variables',
      },
      {
        name: 'BCN — Código del Trabajo',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
        note: 'Artículos 67 a 73 sobre feriado',
      },
    ],
    seoTitle: 'Vacaciones Proporcionales 2026: calcula en pesos',
    seoDescription:
      'Calcula tus días y el monto en pesos de vacaciones proporcionales en Chile. Ideal al renunciar o al finiquito. Gratis, Código del Trabajo.',
    keywords: [
      'vacaciones proporcionales',
      'feriado proporcional',
      'días de vacaciones',
      'finiquito vacaciones',
      'Código del Trabajo Art. 67',
      'calculadora vacaciones',
    ],
    inputs: [
      {
        id: 'sueldoBruto',
        label: 'Sueldo Bruto',
        type: 'number',
        placeholder: '$500.000',
        required: true,
        min: 0,
      },
      {
        id: 'mesesTrabajados',
        label: 'Meses Trabajados',
        type: 'number',
        placeholder: '6',
        required: true,
        min: 0,
        max: 11,
      },
      {
        id: 'diasTrabajadosUltimoMes',
        label: 'Días adicionales del último mes',
        type: 'number',
        unit: 'days',
        placeholder: '0',
        required: false,
        min: 0,
        max: 30,
        defaultValue: 0,
      },
      {
        id: 'diasNoTomados',
        label: 'Días de vacaciones no tomados',
        type: 'number',
        unit: 'days',
        allowDotDecimal: true,
        placeholder: '0',
        required: false,
        min: 0,
        defaultValue: 0,
      },
      {
        id: 'fechaTermino',
        label: 'Fecha de término (AAAA-MM-DD)',
        type: 'text',
        placeholder: '2026-07-31',
        required: true,
        tooltip:
          'Permite proyectar los días hábiles e incorporar sábados, domingos y feriados nacionales.',
      },
    ],
    faq: [
      {
        question: '¿Cómo se calculan las vacaciones proporcionales?',
        answer:
          'Se acumulan 1,25 días hábiles por mes completo y 1,25/30 por cada día adicional. Ese total se cuenta en el calendario desde el día siguiente al término del contrato, sumando los sábados, domingos y festivos del período. Se paga el total de días corridos × el valor diario (sueldo ÷ 30). Si una fracción de día no cabe antes de un fin de semana o festivo, pasa al día hábil siguiente (DT, Dictamen 8413/143 y ORD. 826/13).',
      },
      {
        question: '¿Cuánto valen mis vacaciones?',
        answer:
          'El valor diario es la remuneración íntegra ÷ 30. Con sueldo fijo se usa el sueldo. Con remuneración variable se usa el promedio de lo ganado en los últimos 3 meses trabajados. Con remuneración mixta, el sueldo más el promedio de lo variable (art. 71 del Código del Trabajo; DT). Ese valor se multiplica por los días corridos.',
      },
      {
        question: '¿Qué pasa si trabajé más de un año?',
        answer:
          "Si completaste un año, ese feriado ya no es proporcional: corresponden los 15 días hábiles completos (art. 73 inc. 2). Lo proporcional se cuenta desde la última anualidad cumplida hasta el término (art. 73 inc. 3). En la calculadora, ingresa los días no tomados en 'Días de vacaciones no tomados' y los meses desde la última anualidad en 'Meses trabajados'. Si tienes feriado progresivo, el factor mensual es (15 + días progresivos) ÷ 12 (DT 60200). Más detalle en la guía de vacaciones y feriado legal.",
      },
      {
        question: '¿Cuántos días de vacaciones me corresponden por año?',
        answer:
          'La regla general es 15 días hábiles por año. La cantidad de días corridos no es siempre 21: depende de la fecha concreta, fines de semana y feriados incluidos en la proyección.',
      },
      {
        question: '¿Se pagan las vacaciones proporcionales en el finiquito?',
        answer:
          'Sí, al terminar el contrato se compensa el feriado proporcional y el feriado pendiente que corresponda. La remuneración íntegra puede requerir promedios o componentes variables; esta versión usa el sueldo mensual declarado y debe contrastarse con el finiquito.',
      },
      {
        question: '¿Qué pasa si no tomé mis vacaciones?',
        answer:
          'Los días hábiles pendientes se agregan antes de proyectar el calendario. El valor diario de un sueldo mensual se obtiene dividiendo por 30, pero la base puede cambiar si existen remuneraciones variables.',
      },
      {
        question: '¿Qué dice el Art. 67 del Código del Trabajo?',
        answer:
          'El artículo 67 regula el feriado anual; el 68, el feriado progresivo; el 70 impide compensarlo en dinero mientras sigue vigente el contrato; y el 73 ordena compensar el feriado al terminar la relación laboral. La acumulación de hasta dos períodos está en el artículo 70.',
      },
    ],
  },
  {
    id: 'feriado-progresivo',
    name: 'Calculadora Feriado Progresivo',
    description:
      'Calcula cuántos días de feriado progresivo te corresponden: 1 día hábil extra por cada 3 años nuevos con tu empleador, tras completar 10 años trabajados.',
    slug: 'calculadora-feriado-progresivo',
    category: 'beneficios',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'DT — Feriado progresivo',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60194.html',
        note: '10 años de trabajo (uno o más empleadores) y 1 día por cada 3 años nuevos',
      },
      {
        name: 'BCN — Código del Trabajo, art. 68',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
        note: 'Texto refundido del feriado progresivo',
      },
    ],
    keywords: [
      'feriado progresivo',
      'días progresivos vacaciones',
      'calculadora feriado progresivo',
      'cuántos días de feriado me corresponden',
      'artículo 68 Código del Trabajo',
      'días adicionales por antigüedad',
    ],
    inputs: [
      {
        id: 'aniosEmpleadorActual',
        label: 'Años trabajados con tu empleador actual',
        type: 'number',
        unit: 'count',
        placeholder: '13',
        required: true,
        allowDotDecimal: true,
        min: 0,
        max: 60,
        tooltip:
          'Los períodos de 3 años que generan días progresivos deben trabajarse para el empleador actual.',
      },
      {
        id: 'aniosEmpleadoresAnteriores',
        label: 'Años con empleadores anteriores',
        type: 'number',
        unit: 'count',
        placeholder: '0',
        required: false,
        defaultValue: 0,
        allowDotDecimal: true,
        min: 0,
        max: 60,
        tooltip:
          'Acreditables con cotizaciones previsionales. Solo cuentan hasta 10 años para completar la base y deben acreditarse antes de tomar el feriado básico del período.',
      },
      {
        id: 'regionAustral',
        label: 'Trabajo en Magallanes, Aysén o provincia de Palena',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'En esas regiones el feriado anual básico es de 20 días hábiles (art. 67) en vez de 15.',
      },
      {
        id: 'sueldoBruto',
        label: 'Sueldo bruto mensual (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$900.000',
        required: false,
        min: 0,
        tooltip:
          'Para estimar el valor por día de feriado (sueldo ÷ 30) si los días se indemnizan.',
      },
    ],
    seoTitle: 'Calculadora Feriado Progresivo 2027: días por antigüedad',
    seoDescription:
      'Calcula tus días de feriado progresivo en Chile: tras 10 años trabajados sumas 1 día hábil por cada 3 años nuevos con tu empleador (art. 68).',
    faq: [
      {
        question: '¿Cuántos días de feriado progresivo me corresponden?',
        answer:
          'Tras completar 10 años trabajados —con uno o más empleadores, continuos o no— sumas 1 día hábil adicional por cada 3 años nuevos trabajados para tu empleador actual. Por ejemplo, con 10 años anteriores y 6 años en tu empresa: 2 días progresivos, 17 días hábiles de feriado anual en total.',
      },
      {
        question: '¿Los años con otros empleadores cuentan?',
        answer:
          'Sí, pero solo para completar los 10 años de base y hasta ese tope; se acreditan con cotizaciones previsionales. Los días progresivos se generan solo con períodos de 3 años nuevos en tu empleador actual, según la interpretación de la Dirección del Trabajo.',
      },
      {
        question: '¿Existe un máximo de días progresivos?',
        answer:
          'No. El artículo 68 del Código del Trabajo no fija tope: cada 3 años nuevos con el mismo empleador agrega 1 día hábil adicional sobre los 15 días anuales del artículo 67 (20 en Magallanes, Aysén y la provincia de Palena).',
      },
      {
        question: '¿Los días progresivos se pagan si termino el contrato?',
        answer:
          'Sí, el feriado progresivo también se indemniza al término (art. 73). Como referencia, el valor por día es la remuneración ÷ 30; con remuneración variable se usa el promedio de los últimos 3 meses. Esta calculadora usa el sueldo mensual declarado.',
      },
    ],
  },
  {
    id: 'boleta-honorarios',
    name: HON.modoCambioDeAnio
      ? `Boleta de Honorarios ${HON.anio} y ${HON.siguiente}`
      : `Boleta de Honorarios ${HON.anio}`,
    description: `Calcula la retención de la boleta de honorarios (Ley 21.133: ${formatTasa(HON.tasa)} en ${HON.anio}${
      HON.siguiente ? ` y ${formatTasa(HON.tasaSiguiente!)} en ${HON.siguiente}` : ''
    }) y el monto líquido, de bruto a líquido y de líquido a bruto.`,
    slug: 'calculadora-boleta-honorarios',
    category: 'impuestos',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'SII — Boletas de honorarios',
        url: 'https://www.sii.cl/destacados/boletas_honorarios/',
        note: 'Régimen y emisión',
      },
      {
        name: 'SII — Aumento gradual de retención',
        url: 'https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html',
        note: 'Calendario % por año (Ley 21.133)',
      },
      {
        name: 'SII — Tasa de retención según el año de emisión (FAQ 001.140.3611)',
        url: 'https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_3611.htm',
        note: `${formatTasa(HON.tasa)} en el año comercial ${HON.anio} (SII, Ley 21.133)`,
      },
      {
        name: 'SII — Monto mínimo de una boleta de honorarios (FAQ 001.140.2667)',
        url: 'https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_2667.htm',
        note: 'El mínimo es $1: no hay exención de 10 UTM (FAQ actualizada el 07-09-2026)',
      },
      {
        name: 'SII — Cotizaciones independientes',
        url: 'https://www.sii.cl/destacados/renta/2025/cotizaciones_previsionales_informacion_general.html',
        note: 'La retención financia cotizaciones en Operación Renta',
      },
    ],
    keywords: [
      'boleta de honorarios',
      'retención honorarios',
      'impuesto independientes',
      `retención honorarios ${HON.anio}`,
      'honorarios Chile',
    ],
    inputs: [
      {
        id: 'modo',
        label: 'Dirección del cálculo',
        type: 'select',
        required: true,
        defaultValue: 'bruto-a-liquido',
        options: [
          { value: 'bruto-a-liquido', label: 'De bruto a líquido (sé cuánto cobro en la boleta)' },
          {
            value: 'liquido-a-bruto',
            label: 'De líquido a bruto (sé cuánto quiero recibir en mano)',
          },
        ],
      },
      {
        id: 'montoBruto',
        label: 'Monto (bruto o líquido según dirección)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$100.000',
        required: true,
        min: 0,
      },
      {
        id: 'ano',
        label: 'Año de la boleta',
        type: 'select',
        required: true,
        options: HON_ANIOS.filter(
          (a) => a <= HON.anio || (HON.modoCambioDeAnio && HON.siguiente === a),
        ).map((a) => ({
          value: String(a),
          label: `${a} (${formatTasa(RETENCION_HONORARIOS_CALENDARIO[a])})`,
        })),
        defaultValue: String(HON.anioSelector),
        tooltip:
          'La tasa es la del año en que se emite la boleta, no la del año en que hiciste el trabajo (SII). El % se aplica sobre el bruto.',
      },
      // E-028: toggles «desglose» y «componente PPM» ocultos (reparto SIN VERIFICAR). El código
      // de cálculo se conserva; load-calculator los fuerza a false.
      {
        id: 'moneda',
        label: 'Mostrar también en UF',
        type: 'select',
        required: false,
        options: [
          { value: 'CLP', label: 'Solo CLP' },
          { value: 'UF', label: 'CLP + equivalente UF' },
        ],
        defaultValue: 'CLP',
      },
      {
        id: 'calcularCostoEmpleador',
        label: '¿Mostrar costo del pagador (bruto)?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
    ],
    faq: [
      {
        question: '¿Cuánto es la retención de boleta de honorarios?',
        answer: `En ${HON.anio} la retención es ${formatTasa(HON.tasa)} del monto bruto${
          HON.siguiente ? ` y en ${HON.siguiente} será ${formatTasa(HON.tasaSiguiente!)}` : ''
        } (calendario de la Ley 21.133). La tasa es la del año en que se emite la boleta. Quien la emite recibe el bruto menos esa retención.`,
      },
      {
        question: '¿La retención ya incluye cotizaciones previsionales?',
        answer:
          'Sí. La retención es el vehículo con el que el SII retiene para impuesto y cotizaciones de independientes, que se liquidan en la Operación Renta. No debes restar otra vez AFP o salud sobre el mismo bruto al calcular el líquido de la boleta.',
      },
      {
        question: '¿Cuál es la diferencia entre monto bruto y líquido?',
        answer: `Bruto = valor del servicio. Líquido = bruto − retención del año. Ejemplo ${HON.anioSelector}: ${honEjemplo(
          1_000_000,
          HON.anioSelector,
        )}. Para ir de líquido a bruto, divide el líquido por (1 − tasa) y redondea al peso; la calculadora ajusta ±$1 para que el líquido cuadre exacto.`,
      },
      {
        question: '¿Cómo cambia la retención por año?',
        answer: `Según el SII: ${HON_CALENDARIO_TXT}. Elige el año de emisión de la boleta.`,
      },
      {
        question: '¿Qué es el PPM en este contexto?',
        answer:
          'Estimación del componente de impuesto a la renta dentro de la retención (referencia Art. 84 LIR). No es un descuento adicional al líquido de la boleta.',
      },
    ],
  },
  // ============================================
  // NUEVAS CALCULADORAS FASE 1 - Marzo 2026
  // ============================================
  {
    id: 'utm-clp',
    name: 'Conversor UTM ↔ CLP',
    description:
      'Convierte entre UTM y pesos chilenos con el valor oficial del mes. Calcula multas, permisos y trámites tributarios.',
    slug: 'calculadora-utm-clp',
    category: 'conversiones',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-24',
    sources: [
      {
        name: 'SII — Valores UTM y UTA 2027',
        url: 'https://www.sii.cl/valores_y_fechas/utm/utm2027.htm',
        note: 'UTM de enero de 2027, ya publicada',
      },
      {
        name: 'SII — Valores UTM y UTA 2026',
        url: 'https://www.sii.cl/valores_y_fechas/utm/utm2026.htm',
        note: 'El SII fija el valor mensual de la UTM',
      },
      {
        name: 'Banco Central de Chile',
        url: 'https://www.bcentral.cl/areas/estadisticas/estadisticas-de-precios/utm',
        note: 'Valor mensual de la UTM',
      },
    ],
    keywords: [
      'UTM a CLP',
      'convertir UTM',
      'valor UTM hoy',
      'calculadora UTM',
      'UTM pesos chilenos',
      'unidad tributaria mensual',
    ],
    inputs: [
      { id: 'monto', label: 'Monto', type: 'number', placeholder: '10', required: true, min: 0 },
      {
        id: 'direccion',
        label: 'Conversión',
        type: 'select',
        required: true,
        options: [
          { value: 'utm-a-clp', label: 'UTM a CLP' },
          { value: 'clp-a-utm', label: 'CLP a UTM' },
        ],
      },
    ],
    faq: [
      {
        question: '¿Qué es la UTM?',
        answer:
          'La UTM (Unidad Tributaria Mensual) es una unidad de cuenta usada en Chile para fines tributarios y multas. A diferencia de la UF, la UTM se actualiza mensualmente según la variación del IPC del penúltimo mes. Se usa para calcular multas de tránsito, permisos municipales, patentes comerciales y otros trámites tributarios.',
      },
      {
        question: '¿Cuánto vale la UTM hoy?',
        answer:
          'La UTM se reajusta cada mes según la variación del IPC del penúltimo mes. El valor vigente aparece al inicio de esta página con su fecha y fuente; la calculadora usa ese mismo valor para la conversión.',
      },
      {
        question: '¿Cuál es la diferencia entre UTM y UF?',
        answer:
          'La UTM se actualiza mensualmente por el IPC y se usa para fines tributarios (multas, patentes, permisos). La UF se actualiza diariamente y se usa para transacciones financieras de largo plazo (créditos hipotecarios, arriendos). Ambas son unidades de cuenta reajustables pero tienen usos diferentes.',
      },
      {
        question: '¿Para qué se usa la UTM?',
        answer:
          'La UTM se usa para: multas de tránsito (0.5 a 3 UTM), permiso de circulación (calculado en UTM), patentes comerciales, contribuciones de bienes raíces, multas del SII, tasas municipales, y muchos otros trámites tributarios. Conocer el valor de la UTM te permite calcular el costo real en pesos.',
      },
      {
        question: '¿Cómo se calcula una multa en UTM?',
        answer:
          'Para calcular una multa expresada en UTM, multiplica la cantidad de UTM por el valor vigente del mes. Por ejemplo, una multa de 1,5 UTM equivale a 1,5 veces el valor UTM mostrado en esta página. Nuestra calculadora hace esta conversión automáticamente.',
      },
      {
        question: '¿Cuál es el valor de la UTA?',
        // Generada desde el snapshot de la UTM; el SII define UTA = UTM × 12.
        // Sin mes: el snapshot puede conservar una UTM anterior con fecha nueva si falla la fuente.
        answer: `La UTA (Unidad Tributaria Anual) equivale a 12 UTM, según el SII. Por ejemplo, con una UTM de ${formatCLP(UTM.valor)}, la UTA es ${formatCLP(UTA_2026)}. El valor vigente de la UTM aparece al inicio de esta página.`,
      },
      {
        question: '¿Qué mes de la UTM debo usar?',
        answer:
          'Usa la UTM del mes en que se determina o paga la obligación, según lo diga la norma, la resolución o el contrato. El SII publica un valor por mes calendario que rige del primer al último día de ese mes. Si tu multa o trámite indica “UTM del mes de la infracción” o “del mes de pago”, sigue esa instrucción.',
      },
      {
        question: '¿UTM, UTA y UF son lo mismo?',
        answer:
          'No. La UTM se reajusta cada mes y se usa en multas, patentes y tramos tributarios. La UTA es exactamente 12 UTM (SII). La UF se reajusta a diario y se usa sobre todo en créditos, arriendos y topes en UF. En esta página conviertes UTM; para UF usa la calculadora de UF a pesos.',
      },
    ],
  },
  {
    id: 'gratificacion-legal',
    name: 'Gratificación Legal',
    description:
      'Calcula tu gratificación legal según el Art. 50 del Código del Trabajo. Conoce el tope anual de 4.75 IMM y cómo afecta tu sueldo.',
    slug: 'calculadora-gratificacion-legal',
    category: 'beneficios',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'DT — gratificación del artículo 47',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60156.html',
        note: 'Requisitos del sistema sobre utilidades',
      },
      {
        name: 'BCN — Código del Trabajo',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
        note: 'Artículos 47 a 50 sobre gratificación legal',
      },
      {
        name: 'DT — La gratificación legal',
        url: 'https://www.dt.gob.cl/portal/1626/w3-article-99034.html',
        note: 'Requisitos, tope con el IMM al 31 de diciembre, proporcionalidad y plazo de pago',
      },
      {
        name: 'BCN — Ley 21.830',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354',
        note: 'IMM desde el 01-05-2026 y reajuste desde el 01-01-2027',
      },
      {
        name: 'DT — Ingreso mínimo mensual',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html',
        note: 'Valor vigente del IMM',
      },
    ],
    keywords: [
      'gratificación legal',
      'calculadora gratificación',
      'tope de gratificación 2027',
      '25% remuneración',
      '4.75 IMM',
      'Art. 47 Código del Trabajo',
      'Art. 50 Código del Trabajo',
      'aguinaldo legal',
    ],
    inputs: [
      {
        id: 'sueldoBruto',
        label: 'Sueldo Bruto Mensual',
        type: 'number',
        placeholder: '$500.000',
        required: true,
        min: 0,
      },
      {
        id: 'mesesTrabajados',
        label: 'Meses Trabajados',
        type: 'number',
        placeholder: '12',
        required: true,
        min: 1,
        max: 12,
      },
      {
        id: 'tipoGratificacion',
        label: 'Tipo de Cálculo',
        type: 'select',
        required: true,
        options: [
          { value: 'mensual', label: 'Mensual' },
          { value: 'anual', label: 'Anual' },
        ],
      },
    ],
    faq: [
      {
        question: '¿Qué es la gratificación legal?',
        answer:
          'Es la parte de las utilidades con que el empleador beneficia el sueldo del trabajador. Deben pagarla los empleadores que obtienen utilidades líquidas en su giro, de dos formas a elección del empleador: repartir al menos el 30% de esas utilidades (art. 47) o pagar a cada trabajador el 25% de lo devengado en el año por remuneraciones mensuales, con un tope de 4,75 ingresos mínimos mensuales (art. 50).',
      },
      {
        question: '¿Cómo se calcula la gratificación?',
        answer:
          'La gratificación (Art. 50 del Código del Trabajo) se calcula de dos formas y se paga la que resulte MENOR: (1) 25% de la remuneración mensual, o (2) 4,75 ingresos mínimos mensuales (IMM) anuales divididos en 12. En la práctica, los sueldos bajos y medios pagan el 25% (porque es menor que el tope), y los sueldos altos quedan topeados en 4,75 IMM/12 mensual.',
      },
      {
        question: '¿Cuál es el tope de la gratificación?',
        answer: `El tope (art. 50) es de 4,75 ingresos mínimos mensuales al año. Con el ingreso mínimo de ${formatCLP(TOPE_GRATIFICACION.imm)}, son ${formatCLP(TOPE_GRATIFICACION.anual)} al año, o ${formatCLP(TOPE_GRATIFICACION.mensual)} al mes. Se usa el ingreso mínimo vigente al 31 de diciembre del año respectivo.`,
      },
      {
        question: '¿Todos los trabajadores tienen derecho a gratificación?',
        answer:
          'No depende del sueldo del trabajador, sino de su empleador. Es obligatoria cuando se cumplen a la vez cuatro requisitos: que sea un establecimiento minero, industrial, comercial o agrícola, una empresa o cualquier otro, o una cooperativa; que persiga fines de lucro (salvo las cooperativas); que esté obligado a llevar libros de contabilidad; y que obtenga utilidades líquidas en el año. Si el empleador no cumple esos requisitos, la gratificación legal no es exigible, salvo que el contrato pacte una gratificación garantizada. Con contratos de 30 días o menos, o con prórrogas que no superen 60 días en total, no hay una gratificación aparte: según la DT, se entiende incluida en la remuneración convenida, en proporción al tiempo servido.',
      },
      {
        question: '¿La gratificación se paga mensual o anualmente?',
        answer:
          'Es un beneficio anual: corresponde al ejercicio comercial del 1 de enero al 31 de diciembre, y el empleador debe pagarla a más tardar en abril del año siguiente. Puede adelantarla en anticipos mensuales, bimensuales o trimestrales, que es lo más común. Al hacer la liquidación definitiva, los anticipos se reajustan por IPC.',
      },
      {
        question: '¿Qué diferencia hay entre el artículo 47 y el artículo 50?',
        answer:
          'Son las dos formas legales de cumplir la obligación de gratificar. En el artículo 47 el empleador reparte al menos el 30% de la utilidad líquida del ejercicio entre los trabajadores, en proporción a lo devengado por cada uno, sin tope de 4,75 IMM. En el artículo 50 queda eximido de ese reparto si paga a cada trabajador el 25% de sus remuneraciones del ejercicio, con el tope individual de 4,75 IMM. Si el contrato o un instrumento colectivo pacta una condición más favorable, manda el pacto.',
      },
      {
        question: '¿Cómo se reliquidan los anticipos mensuales de gratificación?',
        answer:
          'La gratificación legal se determina anualmente, así que los pagos mensuales son anticipos. Al cerrar el ejercicio el empleador debe reajustar cada anticipo por IPC, sumarlos y compararlos con el derecho definitivo (calculado con el IMM vigente al 31 de diciembre, con el tope prorrateado por tiempo trabajado o jornada parcial cuando corresponda). La diferencia a favor del trabajador se paga a más tardar en abril del año siguiente.',
      },
      {
        question: '¿Qué remuneraciones entran en la base de la gratificación?',
        answer:
          'Para el artículo 50 se consideran las contraprestaciones en dinero y las especies avaluables en dinero recibidas por los servicios: sueldo, sobresueldo por horas extraordinarias, comisiones, participaciones y bonos remuneracionales. Las asignaciones razonables de colación o movilización, viáticos y devoluciones de gastos quedan fuera solo si realmente tienen ese carácter (art. 41); la etiqueta en la liquidación no basta.',
      },
    ],
  },
  {
    id: 'indemnizacion-anos-servicio',
    name: 'Indemnización por Años de Servicio',
    description: `Calcula tu indemnización por años de servicio (art. 163 del Código del Trabajo): ${INDEMNIZACION.dias_por_año} días por año, tope de ${INDEMNIZACION.tope_años} años y ${INDEMNIZACION.tope_uf_mensual} UF, aviso previo y recargos del art. 168.`,
    slug: 'calculadora-indemnizacion-anos-servicio',
    category: 'beneficios',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'DT — derecho a la indemnización por años de servicio',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60593.html',
        note: 'Art. 161 con un año o más; 30 días por año; tope de 330 días',
      },
      {
        name: 'DT — qué hacer en caso de despido',
        url: 'https://www.dt.gob.cl/portal/1626/w3-article-96287.html',
        note: 'Sin tope de años para contratados antes del 14-08-1981; cuotas impagas y alza de hasta 150%',
      },
      {
        name: 'DT — remuneraciones que entran en la base',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60585.html',
        note: 'Incluye colación y movilización; excluye horas extra, asignación familiar y pagos anuales',
      },
      {
        name: 'DT — ORD. 296 (art. 168)',
        url: 'https://www.dt.gob.cl/legislacion/1624/w3-article-114437.html',
        note: 'Recargos de 30%, 50%, 80% y 100%; 60 días hábiles para demandar',
      },
      {
        name: 'DT — autodespido (art. 171)',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60579.html',
        note: 'Sustitutiva + años con recargo de 50% u 80% si hay sentencia favorable',
      },
      {
        name: 'DT — tope de indemnización',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60604.html',
        note: 'Base y tope de 90 UF del artículo 172',
      },
      {
        name: 'BCN — Código del Trabajo',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
        note: 'Artículos 163 y 172 sobre indemnización; fracción superior a 6 meses = 1 año (art. 163 inc. 2)',
      },
    ],
    keywords: [
      'indemnización años de servicio',
      'calculadora indemnización',
      '30 días por año',
      'Art. 163 Código del Trabajo',
      'despido injustificado',
      'tope 11 años',
    ],
    inputs: [
      {
        id: 'ultimoSueldo',
        label: 'Último Sueldo Bruto',
        type: 'number',
        placeholder: '$500.000',
        required: true,
        min: 0,
      },
      {
        id: 'añosTrabajados',
        label: 'Años Trabajados',
        type: 'number',
        placeholder: '5',
        required: true,
        min: 0,
        max: 50,
      },
      {
        id: 'mesesTrabajados',
        label: 'Meses adicionales (fracción de año)',
        type: 'number',
        unit: 'months',
        placeholder: '0',
        required: false,
        min: 0,
        max: 11,
        defaultValue: 0,
        tooltip:
          'Desde 1 año de servicio, más de 6 meses cuentan como 1 año adicional (Art. 163). Con menos de 1 año no hay indemnización.',
      },
      {
        id: 'incluyeGratificacion',
        label: '¿Incluye gratificación?',
        type: 'boolean',
        required: false,
        defaultValue: true,
      },
      {
        id: 'gratificacionMensual',
        label: 'Gratificación Mensual (si aplica)',
        type: 'number',
        placeholder: '$100.000',
        required: false,
        min: 0,
      },
      {
        id: 'otrasRemuneracionesMensuales',
        label: 'Otros pagos mensuales (colación, movilización, comisiones, bonos)',
        type: 'number',
        placeholder: '$0',
        required: false,
        min: 0,
        defaultValue: 0,
        tooltip:
          'Entran en la base todos los pagos mensuales, como colación, movilización, comisiones, bonos mensuales y semana corrida. No entran las horas extra, la asignación familiar ni los pagos esporádicos o anuales (DT).',
      },
      {
        id: 'causal',
        label: 'Causal de término',
        type: 'select',
        required: true,
        defaultValue: 'art161',
        options: [
          { value: 'art161', label: 'Necesidades de la empresa o desahucio (art. 161)' },
          {
            value: 'art159',
            label: 'Mutuo acuerdo, fin de plazo, fin de obra u otra del art. 159 (no renuncia)',
          },
          { value: 'renuncia', label: 'Renuncia voluntaria (art. 159 N° 2)' },
          { value: 'art160', label: 'Causal disciplinaria del art. 160' },
          { value: 'art171', label: 'Autodespido o despido indirecto (art. 171)' },
        ],
        tooltip:
          'Por ley, solo el art. 161 da indemnización por años de servicio. Con las demás causales corresponde solo si un juez declara el despido injustificado o acoge el autodespido. La renuncia no da indemnización, ni sustitutiva, ni recargo.',
      },
      {
        id: 'avisoPrevio30Dias',
        label: '¿Te avisaron por escrito con 30 días o más de anticipación?',
        type: 'boolean',
        required: false,
        defaultValue: true,
        tooltip:
          'Solo para el art. 161. Si no hubo aviso, o fue con menos de 30 días, el empleador debe pagar la indemnización sustitutiva del aviso previo: un mes de la última remuneración, con el mismo tope en UF.',
      },
      {
        id: 'simularSentencia',
        label: 'Simular que un juez me da la razón (art. 168 o 171)',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Los recargos no los paga el empleador por su cuenta: solo los ordena un juez. El plazo para demandar es de 60 días hábiles desde la separación.',
      },
      {
        id: 'recargoPct',
        label: 'Recargo que declara el juez',
        type: 'select',
        required: false,
        defaultValue: String(RECARGO_ART_168.necesidades_empresa),
        options: [
          {
            value: String(RECARGO_ART_168.necesidades_empresa),
            label: `${RECARGO_ART_168.necesidades_empresa}%: art. 161 aplicado improcedentemente`,
          },
          {
            value: String(RECARGO_ART_168.causal_no_demostrada),
            label: `${RECARGO_ART_168.causal_no_demostrada}%: art. 159 injustificado o sin causal (o autodespido por art. 160 N° 7)`,
          },
          {
            value: String(RECARGO_ART_168.falta_probidad),
            label: `${RECARGO_ART_168.falta_probidad}%: art. 160 indebido (o autodespido por art. 160 N° 1 o 5)`,
          },
          {
            value: String(RECARGO_ART_168.aplicacion_indebida),
            label: `${RECARGO_ART_168.aplicacion_indebida}%: art. 160 N° 1, 5 o 6 sin motivo plausible`,
          },
        ],
        tooltip:
          'Si eliges un recargo que no corresponde a la causal, la calculadora usa el que sí corresponde.',
      },
    ],
    faq: [
      {
        question: '¿Qué es la indemnización por años de servicio?',
        answer: `Es el pago que debe hacer el empleador cuando pone término al contrato por necesidades de la empresa o desahucio (art. 161) y el contrato duró un año o más. Equivale a ${IND.dias} días de la última remuneración mensual por cada año de servicio y fracción superior a seis meses, con un tope de ${IND.topeDias} días (${IND.anios} años). Con otras causales no corresponde por ley, salvo que el contrato la pacte o que un juez declare el despido injustificado.`,
      },
      {
        question: '¿Cómo se calcula la indemnización?',
        answer: `Se suman los pagos mensuales (sueldo, gratificación mensual, comisiones, bonos mensuales, colación y movilización), se aplica el tope de ${IND.topeUF} UF, se divide por 30 y se multiplica por ${IND.dias} días por cada año indemnizable. Por ejemplo, con una remuneración mensual de $800.000 y 5 años de servicio, la indemnización es ${IND.ejemplo800x5}.`,
      },
      {
        question: '¿Cuál es el tope de la indemnización?',
        answer: `Tiene dos topes: ${IND.topeDias} días de remuneración (${IND.anios} años) para quienes fueron contratados desde el 14 de agosto de 1981, y una base mensual máxima de ${IND.topeUF} UF del último día del mes anterior al pago. Con la UF del ${IND.ufFecha}, ${IND.topeUF} UF son ${IND.topeCLP}. El tope en UF también se aplica a la indemnización sustitutiva del aviso previo.`,
      },
      {
        question: '¿Tengo derecho a indemnización si renuncio?',
        answer:
          'Por ley, no. La renuncia no da derecho a indemnización por años de servicio, salvo que tu contrato o un contrato colectivo la pacten. El mutuo acuerdo tampoco la da por ley, aunque las partes pueden pactar un pago. Con cualquier causal sí tienes derecho al feriado proporcional y a lo que se te adeude.',
      },
      {
        question: '¿Qué dice el Art. 163 del Código del Trabajo?',
        answer: `El art. 163 establece que, si el contrato duró un año o más y termina por el art. 161, el empleador debe pagar ${IND.dias} días de la última remuneración mensual por cada año de servicio y fracción superior a seis meses, con tope de ${IND.topeDias} días. La base incluye todos los pagos mensuales, también la colación y la movilización; no incluye horas extra, asignación familiar ni pagos esporádicos o anuales.`,
      },
      {
        question: '¿Qué remuneraciones cuentan para la base del artículo 172?',
        answer:
          'La última remuneración mensual es más amplia que el sueldo base: incluye lo que el trabajador percibe mensualmente por sus servicios, como comisiones, bonos mensuales, semana corrida, gratificación mensual y las asignaciones de colación y movilización pagadas mensualmente (según la doctrina vigente de la DT). Quedan excluidas las horas extraordinarias, la asignación familiar legal y los beneficios esporádicos o anuales como aguinaldos y gratificación anual. Si la remuneración es variable, se promedia lo percibido en los últimos tres meses calendario.',
      },
      {
        question: '¿Cuánto aumenta la indemnización si el despido se declara injustificado?',
        answer: `El recargo del artículo 168 lo declara un juez y se aplica sobre la indemnización por años de servicio: ${RECARGO_ART_168.necesidades_empresa}% si el artículo 161 se aplicó improcedentemente, ${RECARGO_ART_168.causal_no_demostrada}% si se invocaron causales del artículo 159 sin justificación o se despidió sin causal legal, ${RECARGO_ART_168.falta_probidad}% si las causales del artículo 160 se aplicaron indebidamente, y ${RECARGO_ART_168.aplicacion_indebida}% en los numerales 1, 5 y 6 del artículo 160 cuando además se declara carente de motivo plausible. En el autodespido (art. 171) el recargo es ${RECARGO_ART_171.conducta_grave_o_seguridad}% por el art. 160 N° 1 o 5 y ${RECARGO_ART_171.incumplimiento_grave}% por el N° 7. Despedir sin invocar causal no lleva automáticamente el ${RECARGO_ART_168.aplicacion_indebida}%.`,
      },
      {
        question: '¿Cuál es el plazo para reclamar un despido?',
        answer:
          'La acción por despido injustificado, indebido, improcedente o indirecto debe presentarse dentro de 60 días hábiles desde la separación. Un reclamo administrativo ante la Inspección del Trabajo suspende el plazo mientras se tramita, pero en ningún caso se puede demandar después de 90 días hábiles desde el despido. Antes de firmar el finiquito, una reserva de derechos específica puede permitir cobrar lo no discutido sin renunciar a reclamar la diferencia.',
      },
    ],
  },
  {
    id: 'pension-alimenticia',
    name: 'Pensión Alimenticia',
    description:
      'Consulta el piso legal para menores y compáralo con el límite general de ingresos. No reemplaza la decisión del tribunal.',
    slug: 'calculadora-pension-alimenticia',
    category: 'familia',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'BCN — Ley 14.908, artículo 3',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=172986&idParte=8720734',
        note: 'Pisos de 40% o 30% del ingreso mínimo remuneracional',
      },
      {
        name: 'BCN — Ley 14.908, artículo 7',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=172986&idParte=8720735',
        note: 'Límite general de 50% y excepción por razones fundadas',
      },
    ],
    keywords: [
      'pensión alimenticia',
      'calculadora pensión',
      'Ley 14.908',
      'alimentos hijos',
      'porcentaje pensión',
      'alimentos Chile',
    ],
    inputs: [
      {
        id: 'sueldoBruto',
        label: 'Sueldo Bruto',
        type: 'number',
        placeholder: '$500.000',
        required: true,
        min: 0,
      },
      {
        id: 'numeroHijos',
        label: 'Número de Hijos',
        type: 'number',
        placeholder: '2',
        required: true,
        min: 1,
        max: 10,
      },
      {
        id: 'tieneOtroIngreso',
        label: '¿Tienes otros ingresos?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'otroIngreso',
        label: 'Otros ingresos mensuales',
        type: 'number',
        placeholder: '$0',
        required: false,
        min: 0,
      },
    ],
    faq: [
      {
        question: '¿Cómo se calcula la pensión alimenticia?',
        answer:
          'No existe una tabla legal que convierta el sueldo en una pensión sugerida. El tribunal considera las necesidades del alimentario, la capacidad económica de las partes, los cuidados y otros antecedentes. Esta herramienta solo muestra el piso presunto y el límite general regulados por la Ley 14.908.',
      },
      {
        question: '¿Qué dice la Ley 14.908 sobre pensión alimenticia?',
        answer:
          'Para un menor, el artículo 3 establece un piso de 40% del ingreso mínimo remuneracional. Si se solicitan alimentos para dos o más menores, el piso es 30% del ingreso mínimo por cada uno. El juez puede rebajarlo si se acredita falta de medios.',
      },
      {
        question: '¿Cuál es el monto mínimo de pensión alimenticia?',
        answer:
          'Con el ingreso mínimo de $553.553 vigente desde mayo de 2026, la referencia es $221.421 para un menor. Para dos o más menores, corresponde $166.066 por cada uno. Son pisos presuntos: una resolución puede fijar otro monto según los antecedentes del caso.',
      },
      {
        question: '¿La pensión se calcula sobre el bruto o líquido?',
        answer:
          'La ley habla de las rentas del alimentante para el límite general de 50%, pero el monto no se obtiene aplicando automáticamente un porcentaje al sueldo bruto o líquido. El tribunal determina qué antecedentes de ingresos y capacidad económica resultan pertinentes.',
      },
      {
        question: '¿Qué pasa si no pago la pensión alimenticia?',
        answer:
          'Puede dar lugar a liquidación de deuda, retenciones, apremios y, cuando se cumplen sus requisitos, inscripción en el Registro Nacional de Deudores. No corresponde afirmar que toda mora produce automáticamente un reporte comercial o una pena de prisión.',
      },
    ],
  },
  {
    id: 'reajuste-arriendo',
    name: 'Reajuste de Arriendo UF/IPC',
    description:
      'Calcula el reajuste de tu arriendo según variación UF o IPC. Conoce cuánto puede subir tu arriendo legalmente en Chile.',
    slug: 'calculadora-reajuste-arriendo',
    category: 'vivienda',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'INE — Índice de Precios al Consumidor (IPC)',
        url: 'https://www.ine.gob.cl/estadisticas/economia/indices-de-precio-e-inflacion/indice-de-precios-al-consumidor',
        note: 'Serie oficial mensual del IPC (base anual 2023 = 100)',
      },
      {
        name: 'INE — Uso de la Calculadora IPC (base anual 2023 = 100)',
        url: 'https://www.ine.gob.cl/docs/default-source/%C3%ADndice-de-precios-al-consumidor/metodologias/base-anual-2023-100/5---uso-calculadora-ipc.pdf',
        note: 'Metodología de reajuste monetario mensual, semestral, anual y acumulado',
      },
      {
        name: 'BCN — Ley 18.101',
        url: 'https://www.bcn.cl/leychile/Navegar?idNorma=29526&idVersion=2022-02-12',
        note: 'Arrendamiento de predios urbanos',
      },
    ],
    keywords: [
      'reajuste arriendo',
      'calculo ipc arriendo',
      'calcular ipc arriendo 2027',
      'calculadora ipc arriendo',
      'aumento arriendo',
      'IPC arriendo',
      'UF arriendo',
      'reajuste contrato arriendo',
      'tope aumento arriendo Chile',
    ],
    inputs: [
      {
        id: 'arriendoActual',
        label: 'Arriendo actual (CLP o UF según selección)',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '300000 o 15,5 UF',
        required: true,
        min: 0,
      },
      {
        id: 'arriendoEnUF',
        label: '¿El arriendo está en UF?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'mesInicial',
        label: 'Mes del último reajuste (serie oficial INE)',
        type: 'select',
        required: false,
        defaultValue: IPC_MES_HACE_12,
        options: [{ value: '', label: 'Ingresar % de IPC manualmente' }, ...IPC_PERIODOS],
        tooltip:
          'Si eliges mes inicial y mes final, se aplica la variación exacta de la serie oficial del INE (base 2023 = 100) sin prorrateo lineal.',
      },
      {
        id: 'mesFinal',
        label: 'Mes de término del reajuste (serie oficial INE)',
        type: 'select',
        required: false,
        defaultValue: IPC_ULTIMO_MES,
        options: [{ value: '', label: 'Ingresar % de IPC manualmente' }, ...IPC_PERIODOS],
      },
      {
        id: 'variacionIPC',
        label: 'Variación IPC Anual manual (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '4,1',
        required: false,
        defaultValue: 0,
        min: -100,
        max: 100,
        tooltip: 'Se usa solo si dejas en blanco los meses de la serie del INE.',
      },
      {
        id: 'mesesDesdeUltimoReajuste',
        label: 'Meses desde último reajuste (modo manual)',
        type: 'number',
        unit: 'months',
        placeholder: '12',
        required: false,
        defaultValue: 12,
        min: 1,
        max: 60,
      },
    ],
    faq: [
      {
        question: '¿Cuánto puede subir el arriendo en Chile?',
        answer:
          'El reajuste del arriendo depende del contrato. Si está en UF, se reajusta automáticamente con la variación de la UF. Si está en pesos, se reajusta según el IPC acumulado del período. No hay un tope legal de aumento, pero debe estar estipulado en el contrato y no puede ser abusivo.',
      },
      {
        question: '¿Con qué frecuencia se puede reajustar el arriendo?',
        answer:
          'La frecuencia del reajuste debe estar establecida en el contrato de arriendo. Lo más común es reajustar anualmente, pero puede ser cada 6 meses o incluso mensualmente si así se pactó. Sin cláusula de reajuste, el arrendador no puede aumentar el arriendo unilateralmente.',
      },
      {
        question: '¿Es mejor arrendar en UF o pesos?',
        answer:
          'Arrendar en UF protege al arrendador de la inflación y al arrendatario de aumentos arbitrarios. En UF, el valor se reajusta automáticamente. En pesos, el aumento se negocia según IPC. Para contratos de largo plazo, la UF es más predecible.',
      },
      {
        question: '¿Qué es el IPC y cómo afecta el arriendo?',
        answer:
          'El IPC (Índice de Precios al Consumidor) mide la variación de precios en la economía. Si el arriendo está en pesos, el reajuste se calcula según el IPC acumulado. Por ejemplo, si el IPC anual fue 4,5%, un arriendo de $300.000 subiría a $313.500.',
      },
      {
        question: '¿Puedo negarme a un aumento de arriendo?',
        answer:
          'Si el contrato establece el reajuste y este se calcula correctamente según UF o IPC, corresponde respetarlo. Si el aumento no figura en el contrato o excede la fórmula pactada, puedes exigir el cálculo correcto por escrito y, si persiste la disputa, consultar orientación legal o recurrir al juzgado civil competente según la Ley 18.101.',
      },
    ],
  },
  {
    id: 'permiso-circulacion',
    name: 'Permiso de Circulación 2026',
    description:
      'Estima el permiso de un vehículo liviano con la escala SII, UTM de enero y beneficio eléctrico 2026.',
    slug: 'calculadora-permiso-circulacion',
    category: 'vehiculos',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'SII — Tasación vehicular 2026',
        url: 'https://www.sii.cl/destacados/tasacion_vehiculos/2026/index.html',
        note: 'Consulta oficial por código, marca y modelo',
      },
      {
        name: 'SII — Cómo se determina el permiso',
        url: 'https://www.sii.cl/preguntas_frecuentes/tasac_fiscal_vehiculos/001_170_5079.htm',
        note: 'Escala progresiva y UTM de enero',
      },
      {
        name: 'SII — Resolución Exenta 6/2026',
        url: 'https://www.sii.cl/normativa_legislacion/resoluciones/2026/reso6.pdf',
        note: 'Tasaciones, permiso mínimo y exención de vehículos elegibles',
      },
      {
        name: 'ChileAtiende',
        url: 'https://www.chileatiende.gob.cl/fichas/9611-permiso-de-circulacion',
        note: 'Plazos y cuotas',
      },
    ],
    seoTitle: 'Permiso de Circulación 2026: calcula el valor',
    seoDescription:
      'Estima el permiso 2026 de un vehículo liviano con tasación fiscal, escala SII y beneficio eléctrico. Confirma por código en el SII.',
    keywords: [
      'permiso de circulación',
      'calcular permiso de circulacion',
      'costo permiso circulación',
      'tasación fiscal vehículo',
      'segunda cuota permiso agosto',
      'permiso 2026',
      'vehículo eléctrico permiso circulación',
    ],
    inputs: [
      {
        id: 'valorVehiculo',
        label: 'Tasación fiscal SII (no precio de compra)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$8.000.000',
        required: true,
        min: 0,
        tooltip:
          'Usa la tasación fiscal 2026 publicada para el código exacto de tu vehículo, no el precio comercial.',
      },
      {
        id: 'electricoHibridoElegible',
        label: '¿Figura con exención de 75% en la nómina SII 2026?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'No basta con ser híbrido o eléctrico: confirma que el código exacto aparezca en la lista SII beneficiada.',
      },
    ],
    faq: [
      {
        question: '¿Usa el precio de compra del auto?',
        answer:
          'No. Debes ingresar la tasación fiscal SII. El precio de la compraventa o de un portal no es la base legal del permiso.',
      },
      {
        question: '¿Cómo calcula esta herramienta?',
        answer:
          'Aplica la escala progresiva acumulativa SII sobre la tasación fiscal, con la UTM de enero de 2026 ($69.751). Para tasaciones de hasta $3.487.600 usa el permiso mínimo de $34.876. No aplica rebajas ficticias por antigüedad o tipo.',
      },
      {
        question: '¿Qué son la 1.ª y 2.ª cuota?',
        answer:
          'La herramienta muestra la mitad del monto anual como base. La segunda cuota, pagada normalmente en agosto, puede incorporar el reajuste legal; confirma el monto exacto en la municipalidad.',
      },
      {
        question: '¿Cuándo se paga el permiso 2026?',
        answer:
          'La renovación anual suele concentrarse a inicios de año (hasta marzo en muchas comunas) y la 2.ª cuota hacia agosto. Revisa el calendario de tu comuna: no es único para todo Chile.',
      },
      {
        question: '¿Qué documentos piden?',
        answer:
          'Típicamente padrón, revisión técnica, SOAP y cédula. Requisitos exactos: municipio donde está inscrito el vehículo.',
      },
    ],
  },
  {
    id: 'costo-empleado-pyme',
    name: 'Costo Total Empleado PYME',
    description:
      'Estima el costo mensual según contrato y período 2026–2027, sin duplicar SIS ni descuentos del trabajador: 3,5% desde agosto 2026 y 4,25% desde agosto 2027.',
    slug: 'calculadora-costo-empleado-pyme',
    category: 'empresas',
    featured: true,
    phase: 1,
    lastReviewed: '2027-01-01',
    sources: [
      {
        name: 'ChileAtiende — Aportes del empleador al sistema de pensiones (ficha 130987)',
        url: 'https://www.chileatiende.gob.cl/fichas/130987-aportes-del-empleador-al-sistema-de-pensiones',
        note: 'Ley 21.735: 3,5% desde remuneraciones de agosto 2026; 4,25% desde agosto 2027; 5% desde agosto 2028',
      },
      {
        name: 'Superintendencia de Pensiones — aporte empleador',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-10906.html',
        note: 'Gradualidad de 1% y distribución previsional',
      },
      {
        name: 'Superintendencia de Pensiones — SIS',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9893.html',
        note: 'SIS: 1,62% abril–junio 2026; 2,00% julio; 1,78% desde agosto',
      },
      {
        name: 'AFC Chile',
        url: 'https://www.afc.cl/seguro-de-cesantia/',
        note: 'Seguro de cesantía (aporte empleador 2.4%)',
      },
    ],
    keywords: [
      'costo empleado PYME',
      'cuánto cuesta un empleado',
      'gasto empleador',
      'cotizaciones patronales',
      'costo total trabajador Chile',
      'sueldo real empresa',
    ],
    inputs: [
      {
        id: 'sueldoBruto',
        label: 'Sueldo Bruto Mensual',
        type: 'number',
        placeholder: '$500.000',
        required: true,
        min: 0,
      },
      {
        id: 'afp',
        label: 'AFP del Empleado',
        type: 'select',
        required: true,
        options: [
          { value: 'capital', label: 'Capital' },
          { value: 'cuprum', label: 'Cuprum' },
          { value: 'habitat', label: 'Habitat' },
          { value: 'modelo', label: 'Modelo' },
          { value: 'planvital', label: 'PlanVital' },
          { value: 'provida', label: 'ProVida' },
          { value: 'uno', label: 'Uno' },
        ],
      },
      {
        id: 'saludTipo',
        label: 'Sistema de Salud',
        type: 'select',
        required: true,
        options: [
          { value: 'fonasa', label: 'FONASA' },
          { value: 'isapre', label: 'Isapre' },
        ],
      },
      {
        id: 'contratoIndefinido',
        label: '¿Contrato Indefinido?',
        type: 'boolean',
        required: false,
        defaultValue: true,
      },
      {
        id: 'agregarGratificacion',
        label: '¿Agregar gratificación Art. 50?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Actívala solo si el sueldo ingresado no la incluye. Se aplica 25% con tope de 4,75 ingresos mínimos anuales.',
      },
      {
        id: 'periodoCotizacion',
        label: 'Período de remuneración',
        type: 'select',
        required: true,
        options: [
          { value: 'hasta_julio_2026', label: 'Agosto 2025–junio 2026: 1% + SIS 1,62%' },
          { value: 'julio_2026', label: 'Julio 2026: 1% + SIS 2,00%' },
          { value: 'desde_agosto_2026', label: 'Desde agosto 2026: 3,5% total con SIS incluido' },
          { value: 'desde_agosto_2027', label: 'Desde agosto 2027: 4,25% total con SIS incluido' },
        ],
        defaultValue: 'desde_agosto_2026',
      },
    ],
    faq: [
      {
        question: '¿Cuánto cuesta realmente un empleado en Chile?',
        answer:
          'No existe un multiplicador universal de 1,3 o 1,5. Depende de si el sueldo ya incluye gratificación, el tipo de contrato, la tasa adicional de la mutual, beneficios pactados y el período previsional. La herramienta muestra solo componentes configurados y obligatorios de referencia.',
      },
      {
        question: '¿Qué aportes debe pagar el empleador?',
        answer:
          'Hasta junio de 2026 la referencia es 1% de la reforma previsional más SIS de 1,62%; en julio, el SIS separado sube a 2,00%. Se agregan cesantía y mutual. Desde agosto de 2026 la cotización previsional total sube a 3,5% e incluye el financiamiento SIS (no se suma SIS otra vez); desde agosto de 2027 sube a 4,25% total con SIS incluido (Ley 21.735, ChileAtiende ficha 130987). El 7% de salud se descuenta al trabajador, no es aporte patronal adicional.',
      },
      {
        question: '¿Qué significa el factor costo?',
        answer:
          'Es la división entre el costo mensual estimado y el sueldo bruto ingresado. Sirve para comparar este escenario, pero no es una tasa legal ni incluye colación, movilización, licencias, reemplazos, indemnizaciones u otros beneficios.',
      },
      {
        question: '¿Cómo afectan las horas extra al costo?',
        answer:
          'Las horas extra forman parte de la remuneración imponible, pero no se incorporan aquí porque requieren su propia base y cantidad. Calcula primero su monto en la herramienta de horas extra y súmalo al escenario remuneracional correspondiente.',
      },
      {
        question: '¿Hay diferencias para PYME?',
        answer:
          'La calculadora no presume exenciones por tamaño de empresa. Si existe un subsidio de contratación vigente y cumples sus requisitos, debe tratarse por separado; no reduzcas las cotizaciones obligatorias solo por ser PYME.',
      },
    ],
  },
  // ============================================
  // FASE 1 RESTANTE
  // ============================================
  {
    id: 'capacidad-credito-hipotecario',
    name: 'Capacidad de Crédito Hipotecario según Sueldo',
    description:
      'Estima cuánto crédito hipotecario te podrían prestar según tu sueldo: dividendo máximo, monto en UF y pesos, valor de vivienda alcanzable y pie necesario, con el porcentaje dividendo/renta editable.',
    slug: 'calculadora-capacidad-credito-hipotecario',
    category: 'vivienda',
    featured: false,
    phase: 2,
    lastReviewed: '2026-11-17',
    sources: [
      {
        name: 'CMF Educa — capacidad de pago y crédito hipotecario',
        url: 'https://www.cmfchile.cl/educa/621/w3-article-27502.html',
        note: 'Varias instituciones recomiendan que el dividendo no supere el 25 % del ingreso; no es una norma legal: cada banco fija su política',
      },
      {
        name: 'CMF Educa — créditos hipotecarios',
        url: 'https://www.cmfchile.cl/educa/621/w3-propertyvalue-45015.html',
      },
      {
        name: 'Banco Central — UF',
        url: 'https://si3.bcentral.cl/indicadoressiete/secure/Indicadoresdiarios.aspx',
      },
    ],
    keywords: [
      'cuánto me prestan para una casa',
      'crédito hipotecario según sueldo',
      'capacidad de crédito hipotecario',
      'cuánto crédito hipotecario puedo pedir',
      'dividendo 25 % sueldo',
      'renta para crédito hipotecario',
    ],
    inputs: [
      {
        id: 'ingresoMensual',
        label: 'Ingreso líquido mensual',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.800.000',
        required: true,
        min: 0,
        tooltip:
          'Tu sueldo líquido, o la suma con tu codeudor o complemento de renta si postulan juntos.',
      },
      {
        id: 'otrasDeudasMensuales',
        label: 'Cuotas mensuales de otras deudas',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
        defaultValue: 0,
        tooltip:
          'Créditos de consumo, automotriz, tarjetas. Se descuentan del margen para el dividendo.',
      },
      {
        id: 'porcentajeDividendo',
        label: 'Dividendo máximo sobre el ingreso (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '25',
        required: false,
        min: 1,
        max: 60,
        defaultValue: 25,
        tooltip:
          'Política de cada banco, no una norma legal. La CMF menciona 25 % como recomendación habitual; algunos bancos aceptan más o menos.',
      },
      {
        id: 'tasaAnual',
        label: 'Tasa de interés anual (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '4,5',
        required: true,
        min: 0,
        max: 20,
        tooltip: 'Usa la tasa que te ofrece tu banco. Usa coma para decimales.',
      },
      {
        id: 'plazoAnos',
        label: 'Plazo (años)',
        type: 'number',
        unit: 'years',
        placeholder: '25',
        required: true,
        min: 1,
        max: 40,
        defaultValue: 25,
      },
      {
        id: 'porcentajeFinanciamiento',
        label: 'Porcentaje que financia el banco (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '80',
        required: false,
        min: 1,
        max: 100,
        defaultValue: 80,
        tooltip:
          'Parte del valor de la vivienda que cubre el crédito; el resto es el pie. Depende del banco y de la vivienda.',
      },
    ],
    faq: [
      {
        question: '¿Cuánto me prestan para una casa según mi sueldo?',
        answer:
          'Depende del porcentaje de tu sueldo que el banco acepta destinar al dividendo, de la tasa y del plazo. Con 25 %, un ingreso de $2.000.000 permite un dividendo de $500.000; a 4,5 % y 25 años eso equivale a un crédito de unas 2.249 UF si la UF vale $40.000.',
      },
      {
        question: '¿Es obligatorio que el dividendo sea 25 % del sueldo?',
        answer:
          'No. Ninguna ley fija ese límite. La CMF indica que varias instituciones recomiendan que el dividendo no supere el 25 % del ingreso, pero cada banco aplica su propia política y también evalúa tus otras deudas, tu historial y tu estabilidad laboral.',
      },
      {
        question: '¿Por qué se descuentan mis otras deudas?',
        answer:
          'Porque reducen tu capacidad de pago. La CMF recomienda calcularla restando a tus ingresos los gastos fijos y otros compromisos. La calculadora descuenta las cuotas que ingreses del dividendo máximo.',
      },
      {
        question: '¿Cuánto pie necesito?',
        answer:
          'Si el banco financia el 80 % del valor de la vivienda, el pie es el 20 % restante. La calculadora muestra el valor de vivienda que alcanzas con tu crédito máximo y el pie que necesitarías.',
      },
      {
        question: '¿El dividendo calculado incluye seguros?',
        answer:
          'No. El dividendo real suma los seguros de desgravamen e incendio y, si corresponde, sismo, por lo que conviene dejar un margen.',
      },
    ],
  },
  {
    id: 'credito-hipotecario',
    name: 'Simulador Crédito Hipotecario 2026',
    description:
      'Simula capital, dividendo e intereses con amortización francesa. No estima seguros, CAE contractual ni aprobación bancaria.',
    slug: 'calculadora-credito-hipotecario',
    category: 'vivienda',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'SERNAC — CAE',
        url: 'https://www.sernac.cl/portal/618/w3-article-11834.html',
        note: 'Carga Anual Equivalente',
      },
      {
        name: 'Banco Central — UF',
        url: 'https://www.bcentral.cl/areas/estadisticas/estadisticas-de-precios/uf',
        note: 'UF del día',
      },
    ],
    keywords: [
      'crédito hipotecario',
      'simulador dividendo',
      'crédito vivienda Chile',
      'hipoteca UF',
      'amortización francesa',
      'dividendo mensual',
    ],
    inputs: [
      {
        id: 'montoUF',
        label: 'Valor de la propiedad (UF)',
        type: 'number',
        unit: 'UF',
        placeholder: '2000',
        required: true,
        min: 0,
        tooltip: 'Valor total de la propiedad antes de descontar el pie.',
      },
      {
        id: 'pieUF',
        label: 'Pie (UF)',
        type: 'number',
        unit: 'UF',
        placeholder: '200',
        required: false,
        min: 0,
      },
      {
        id: 'plazoAnos',
        label: 'Plazo (años)',
        type: 'number',
        placeholder: '25',
        required: true,
        min: 1,
        max: 40,
      },
      {
        id: 'tasaAnual',
        label: 'Tasa anual (%)',
        type: 'number',
        placeholder: '4.5',
        required: true,
        min: 0,
        max: 20,
      },
      {
        id: 'calcularTablaAmortizacion',
        label: '¿Calcular tabla de amortización?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
    ],
    faq: [
      {
        question: '¿Cómo se calcula el dividendo hipotecario?',
        answer: `El dividendo se calcula con la fórmula de amortización francesa: PMT = P × [r(1+r)^n] / [(1+r)^n - 1], donde P es el monto del crédito, r es la tasa mensual y n el total de cuotas. Esta fórmula mantiene cuotas iguales en UF durante todo el plazo. Por ejemplo, 2.000 UF a 25 años con 4,5% anual da un dividendo de ${HIPOTECARIO_DIVIDENDO_UF} UF mensuales (${formatCLP(HIPOTECARIO_EJEMPLO.dividendoMensualCLP)} con una UF de referencia de ${formatCLP(UF.valor)}), sin seguros ni otros cargos.`,
      },
      {
        question: '¿Cuánto pie necesito para un crédito hipotecario?',
        answer:
          'No existe un pie único exigido por ley. Cada entidad evalúa el porcentaje financiado, el inmueble y el perfil de riesgo. Usa en la simulación el pie de una cotización formal, no un supuesto de aprobación.',
      },
      {
        question: '¿Es mejor un crédito en UF o en pesos?',
        answer:
          'En UF, la obligación y el dividendo se expresan en una unidad que se reajusta con la inflación, por lo que el equivalente en pesos cambia. No se puede afirmar que sea más seguro sin comparar ingresos, tasa, plazo y oferta concreta.',
      },
      {
        question: '¿Qué gastos adicionales debo considerar?',
        answer:
          'Revisa en la cotización desgravamen, incendio, eventuales coberturas adicionales, tasación, estudio de títulos, notaría, impuesto de timbres cuando corresponda e inscripción en el Conservador. La herramienta no inventa porcentajes nacionales para estos costos.',
      },
      {
        question: '¿Cuál es el costo total del crédito?',
        answer:
          'El resultado suma capital e intereses del escenario matemático. Para comparar ofertas reales usa la CAE y el costo total del crédito incluidos en la hoja de resumen del proveedor, porque incorporan cargos que este simulador no conoce.',
      },
      {
        question: '¿Qué es la tabla de amortización?',
        answer:
          'La tabla de amortización detalla mes a mes cómo se distribuye cada dividendo entre interés y capital. Al principio, la mayor parte del dividendo paga intereses, pero con el tiempo se invierte y se paga más capital. Esto permite ver cómo disminuye el saldo deudor.',
      },
      {
        question: '¿Qué es la CAE (Carga Anual Equivalente)?',
        answer:
          'La CAE es la tasa efectiva anual que incluye todos los costos del crédito: intereses, seguros, comisiones y otros gastos. Permite comparar créditos de diferentes bancos de forma estandarizada. Una CAE más baja indica un crédito más barato.',
      },
      {
        question: '¿Cómo afecta el tipo de tasa al crédito?',
        answer:
          'La tasa fija mantiene el dividendo constante durante todo el plazo. La tasa variable puede subir o bajar según el mercado. La tasa mixta combina ambos: fija por un período inicial y luego variable. La elección depende de tu tolerancia al riesgo y expectativas de tasas.',
      },
      {
        question: '¿Qué es el período de gracia?',
        answer:
          'El período de gracia es un tiempo inicial (generalmente 6-12 meses) donde solo pagas intereses, no capital. Esto reduce temporalmente el dividendo pero alarga el tiempo de pago y aumenta el costo total del crédito.',
      },
      {
        question: '¿Cómo funciona el prepago?',
        answer:
          'El prepago puede modificar el saldo, el plazo o el dividendo según el contrato y la liquidación que emita el acreedor. Solicita una liquidación formal con las condiciones y cualquier cargo aplicable: esta herramienta no simula comisiones de prepago.',
      },
    ],
  },
  // ============================================
  // FASE 2 — 15 Calculadoras Nicho
  // ============================================
  {
    id: 'operacion-renta',
    name: 'Operación Renta Independientes 2026',
    description:
      'Calcula tu impuesto a la renta como trabajador independiente. Deduce gastos, cotizaciones y ahorro previsional voluntario.',
    slug: 'calculadora-operacion-renta',
    category: 'impuestos',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'SII — Formulario 22 Renta 2026',
        url: 'https://www.sii.cl/servicios_online/renta/2026/rentaform.html',
        note: 'Formularios e instrucciones del año tributario',
      },
      {
        name: 'BCN — Ley sobre Impuesto a la Renta',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=6368',
        note: 'DL 824 vigente',
      },
    ],
    keywords: [
      'operación renta',
      'impuesto independientes',
      'renta trabajo independiente',
      'formulario 22',
      'impuesto anual Chile',
    ],
    inputs: [
      {
        id: 'ingresosAnuales',
        label: 'Ingresos Brutos Anuales',
        type: 'number',
        placeholder: '$12.000.000',
        required: true,
        min: 0,
        tooltip:
          'Suma de todos tus ingresos del año como independiente. Incluye boletas de honorarios y otros ingresos.',
      },
      {
        id: 'gastosAnuales',
        label: 'Gastos Anuales',
        type: 'number',
        placeholder: '$2.000.000',
        required: true,
        min: 0,
        tooltip:
          'Gastos necesarios para tu actividad: oficina, insumos, servicios, etc. Deben estar respaldados con facturas.',
      },
      {
        id: 'cotizacionesObligatorias',
        label: 'Cotizaciones Obligatorias',
        type: 'number',
        placeholder: '$1.500.000',
        required: true,
        min: 0,
        tooltip: 'AFP (10% + comisión), salud (7%) y SIS (1.62%) pagados durante el año.',
      },
      {
        id: 'ahorroPrevisional',
        label: 'Ahorro Previsional (APV)',
        type: 'number',
        placeholder: '$0',
        required: false,
        min: 0,
        tooltip:
          'Aportes APV hasta 600 UF anuales dan beneficio tributario. Reduce tu renta imponible.',
      },
    ],
    faq: [
      {
        question: '¿Cómo declaro renta como independiente?',
        answer:
          'Los trabajadores independientes deben declarar renta anual en el Formulario 22 del SII entre abril y mayo. Se declaran ingresos brutos y se descuentan gastos necesarios, cotizaciones previsionales obligatorias y aportes APV. El impuesto se calcula con tramos progresivos de 0% a 40%.',
      },
      {
        question: '¿Qué gastos puedo deducir?',
        answer:
          'Puedes deducir gastos necesarios para tu actividad: arriendo de oficina, insumos, servicios básicos, capacitaciones, equipos computacionales, y cotizaciones previsionales obligatorias. También el ahorro previsional voluntario (APV) hasta 600 UF anuales. Todos deben estar respaldados con facturas o boletas.',
      },
      {
        question: '¿Cuánto impuesto pago como independiente?',
        answer:
          'El impuesto depende de tu renta líquida imponible. Los tramos 2026 son: 0% hasta 13.5 UTA, 4% de 13.5-30 UTA, 8% de 30-50 UTA, 13.5% de 50-70 UTA, 23% de 70-90 UTA, 30.4% de 90-120 UTA, 35% de 120-310 UTA, y 40% sobre 310 UTA. Una UTA equivale a 12 UTM.',
      },
      {
        question: '¿Qué es el APV y cómo beneficia?',
        answer:
          'El Ahorro Previsional Voluntario (APV) permite deducir hasta 600 UF anuales de tu renta imponible. Si estás en el tramo del 13.5%, ahorrar 100 UF en APV reduce tu impuesto en 13.5 UF. Además, el APV crece con rentabilidad libre de impuestos hasta el retiro.',
      },
      {
        question: '¿Cuándo se paga el impuesto?',
        answer:
          'El impuesto anual se paga en abril-mayo del año siguiente. Durante el año, pagas PPM (Pagos Provisionales Mensuales): la tasa del calendario de honorarios vigente sobre los honorarios brutos cuando corresponde al emisor declarar y pagar en F29. En la operación renta, los PPM pagados se restan del impuesto anual. Si pagaste de más, el SII te devuelve.',
      },
    ],
  },
  {
    id: 'contribuciones',
    name: 'Contribuciones (Impuesto Territorial)',
    description:
      'Estima tus contribuciones (impuesto territorial) según el avalúo fiscal: exención habitacional, tasas SII y la cuota de cada trimestre.',
    slug: 'calculadora-contribuciones',
    category: 'vivienda',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'SII — Impuesto Territorial',
        url: 'https://www.sii.cl/destacados/impuesto_territorial/index.html',
        note: 'Avalúo afecto, tasas y cuatro cuotas',
      },
      {
        name: 'SII — reajustes y exenciones',
        url: 'https://www.sii.cl/ayudas/ayudas_por_servicios/2242-reajustes_exenciones-2468.html',
        note: 'Montos y tasas vigentes por semestre',
      },
      {
        name: 'SII — Exención de la vivienda principal, 65 años o más',
        url: 'https://www.sii.cl/destacados/ley_reconstruccion/medidas_tributarias/impuesto_territorial/',
        note: 'Ley 21.850: requisitos y declaración jurada',
      },
      {
        name: 'SII — Circular N° 45 de 2026',
        url: 'https://www.sii.cl/normativa_legislacion/circulares/2026/circu45.pdf',
        note: 'Desde cuándo rige la exención según la fecha de la declaración',
      },
    ],
    seoTitle: 'Contribuciones 2027: calcula por avalúo fiscal',
    seoDescription:
      'Estima tus contribuciones 2027 (impuesto territorial) según el avalúo fiscal y el destino: exención habitacional, tasas del SII y las cuatro cuotas del año.',
    keywords: [
      'contribuciones',
      'impuesto territorial',
      'avalúo fiscal',
      'contribuciones 2027',
      'valor contribuciones 2027',
      'cuota contribuciones abril 2027',
      'exención contribuciones',
      'exención contribuciones 65 años',
      'impuesto bienes raíces Chile',
    ],
    inputs: [
      {
        id: 'avaluoFiscal',
        label: 'Avalúo fiscal (SII)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$50.000.000',
        required: true,
        min: 0,
        tooltip:
          'No es el valor comercial: es el avalúo del certificado o del sitio del SII. Contra él se compara la exención habitacional y el umbral de cambio de tasa.',
      },
      {
        id: 'destino',
        label: 'Destino / tipo de propiedad',
        type: 'select',
        required: true,
        options: [
          { value: 'habitacional', label: 'Habitacional' },
          { value: 'comercial', label: 'Comercial' },
          { value: 'industrial', label: 'Industrial' },
          { value: 'sitio_eriado', label: 'Sitio no edificado (eriado)' },
        ],
        tooltip:
          'Habitacional tiene exención sobre la primera franja del avalúo; comercial e industrial pagan la tasa general más la sobretasa fiscal; el sitio no edificado urbano suma una sobretasa del 100% de la tasa.',
      },
    ],
    faq: [
      {
        question: '¿Cómo se estiman las contribuciones aquí?',
        answer:
          'Con las reglas del SII del semestre vigente: la vivienda queda exenta si su avalúo fiscal no supera la exención habitacional; sobre ella paga 0,893% anual hasta un umbral de avalúo total y 1,042% más sobretasa fiscal de 0,025% por el exceso. Los destinos no habitacionales pagan 1,042% más 0,025% sin exención, y el sitio no edificado urbano suma una sobretasa del 100% de la tasa. El resultado es una estimación: tu giro oficial lo emite el SII/TGR.',
      },
      {
        question: '¿Cuándo se pagan las 4 cuotas?',
        answer:
          'En 2027 vencen el viernes 30 de abril, el miércoles 30 de junio, el jueves 30 de septiembre y el martes 30 de noviembre. La calculadora muestra el monto de una cuota (anual ÷ 4) y también el semestre (anual ÷ 2). El monto oficial es el del cupón de la TGR.',
      },
      {
        question: '¿Hay exención de contribuciones?',
        answer:
          'Sí, para uso habitacional: si el avalúo fiscal no supera la exención vigente del semestre (se reajusta por IPC cada 1 de enero y 1 de julio), no se pagan contribuciones. La herramienta muestra la exención vigente aplicada. No modela el alza gradual posterior a un reavalúo ni los beneficios para personas mayores, que dependen de la edad y del uso de la vivienda.',
      },
      {
        question: '¿Las personas de 65 años o más pagan contribuciones en 2027?',
        answer:
          'Su vivienda principal puede quedar 100% exenta desde el 1 de enero de 2027 (Ley 21.850), pero no es automático: hay que presentar una declaración jurada en el SII, una sola vez, y estar al día en las contribuciones del año anterior y en el aseo municipal. Si cumplías los demás requisitos al 31 de diciembre de 2026, puedes presentarla hasta el 30 de junio de 2027 y la exención rige desde el 1 de enero de 2027 (Ley 21.866). Si la presentas después, rige desde el 1 de enero de 2028.',
      },
      {
        question: '¿Dónde veo mi avalúo fiscal?',
        answer:
          'En el SII (servicios en línea / certificado de avalúo) o en la documentación de la propiedad. No uses el valor comercial de portales inmobiliarios.',
      },
      {
        question: '¿Qué pasa si no pago?',
        answer:
          'El atraso genera intereses y multas. El cobro puede judicializarse. Las contribuciones gravan el inmueble. Consulta TGR/SII; esto no es asesoría de cobranzas.',
      },
    ],
  },
  {
    id: 'costo-notaria',
    name: 'Costos de Notaría en Chile 2027',
    description:
      'Calcula el costo oficial (Decreto Exento N° 587) y el valor real en notarías de Chile para traspaso de vehículo, finiquito, compraventa de casa, arriendo, viaje de menor y 20 trámites.',
    slug: 'calculadora-costo-notaria',
    category: 'vivienda',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'BCN — Decreto Exento N° 587 (1998)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=127917',
        note: 'Arancel oficial máximo de Notarios Públicos (mod. D.E. 201/2020)',
      },
      {
        name: 'BCN — Decreto Exento N° 588 (1998)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=127921',
        note: 'Arancel de Conservadores de Bienes Raíces (0,2% Stgo / 0,3% regiones)',
      },
      {
        name: 'BCN — Ley 21.772',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1217156',
        note: 'Modernización de notarios y publicidad obligatoria de aranceles (Art. 401 bis COT)',
      },
      {
        name: 'ChileAtiende — Transferencia de vehículos',
        url: 'https://www.chileatiende.gob.cl/fichas/3409-transferencia-de-dominio-de-vehiculos-motorizados',
        note: 'Arancel Registro Civil $39.240 (D.E. 690/2026) + impuesto municipal 1,5%',
      },
      {
        name: 'BCN — Decreto Exento N° 11 (2019)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1129384',
        note: 'Tarifa oficial 0,26 UF por acto de suscripción en Tu Empresa en un Día',
      },
      {
        name: 'Conservador de Bienes Raíces de Santiago',
        url: 'https://conservador.cl/portal/inscripcion_propiedad',
        note: 'Inscripción 0,2% con tope $264.200 (incluye copia) sobre $128.000.000',
      },
    ],
    keywords: [
      'costo notaría Chile',
      'arancel notarios Chile 2027',
      'valores notariales 2027',
      'traspaso vehículo notaría',
      'firmar finiquito notaría',
      'compraventa casa notaría',
      'decreto 587 arancel notarios',
      'autorización viaje menor notaría',
      'declaración jurada valor',
    ],
    inputs: [
      {
        id: 'tipo',
        label: 'Tipo de trámite notarial',
        type: 'select',
        required: true,
        defaultValue: 'compraventa',
        options: [
          { value: 'compraventa', label: 'Compraventa de casa / inmueble (escritura pública)' },
          { value: 'traspaso_vehiculo', label: 'Traspaso / compraventa de vehículo usado' },
          { value: 'finiquito', label: 'Firma / ratificación de finiquito laboral' },
          { value: 'hipoteca', label: 'Mutuo hipotecario / Hipoteca de vivienda' },
          { value: 'donacion', label: 'Donación de inmueble (escritura pública)' },
          { value: 'promesa_compraventa', label: 'Promesa de compraventa de inmueble' },
          { value: 'contrato_arriendo', label: 'Contrato de arriendo (autorización de firmas)' },
          { value: 'autorizacion_viaje_menor', label: 'Autorización de viaje de menor al extranjero' },
          { value: 'declaracion_jurada', label: 'Declaración jurada simple' },
          { value: 'autorizacion_firma', label: 'Autorización de firma en documento privado' },
          { value: 'carta_poder', label: 'Carta poder simple / poder para vehículo' },
          { value: 'carta_renuncia', label: 'Carta de renuncia laboral voluntaria' },
          { value: 'fotocopia_legalizada', label: 'Fotocopia legalizada / copia autorizada' },
          { value: 'mandato_escritura', label: 'Mandato general o especial (escritura pública)' },
          { value: 'empresa_en_un_dia', label: 'Firma "Tu Empresa en un Día" (FEA en notaría)' },
          { value: 'constitucion_sociedad', label: 'Constitución de sociedad (escritura pública)' },
          { value: 'testamento', label: 'Testamento (abierto o cerrado)' },
          { value: 'salvoconducto_mudanza', label: 'Salvoconducto de mudanza' },
          { value: 'protocolizacion', label: 'Protocolización de documentos' },
          { value: 'visita_domicilio', label: 'Salida de notario a domicilio' },
        ],
        tooltip:
          'Elige el trámite para ver tanto el arancel oficial máximo (Decreto 587) como el rango que cobran las notarías de Chile (listados publicados en 2026).',
      },
      {
        id: 'valorPropiedad',
        label: 'Monto de la operación (precio, crédito o capital)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$100.000.000 (casa) · $8.000.000 (auto)',
        required: true,
        min: 1,
        visibleWhen: {
          inputId: 'tipo',
          value: [
            'compraventa',
            'traspaso_vehiculo',
            'hipoteca',
            'donacion',
            'constitucion_sociedad',
          ],
        },
        tooltip:
          'Obligatorio para calcular recargos proporcionales, Conservador de Bienes Raíces/Comercio e impuestos (timbres o 1,5% vehicular).',
      },
      {
        id: 'montoDocumento',
        label: 'Monto del documento (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$2.000.000 (finiquito) · $500.000 (arriendo)',
        required: false,
        allowZero: true,
        min: 0,
        visibleWhen: {
          inputId: 'tipo',
          value: [
            'finiquito',
            'contrato_arriendo',
            'autorizacion_firma',
            'promesa_compraventa',
          ],
        },
        tooltip:
          'Opcional: determina el tramo del Decreto 587 art. 1° N° 5 ($500 a $3.000). Si el documento no tiene cuantía, déjalo vacío.',
      },
      {
        id: 'tasacionFiscal',
        label: 'Tasación fiscal SII del vehículo (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$9.500.000',
        required: false,
        allowZero: true,
        min: 0,
        visibleWhen: { inputId: 'tipo', value: 'traspaso_vehiculo' },
        tooltip:
          'El impuesto municipal del 1,5% se aplica sobre el mayor valor entre el precio de venta y la tasación fiscal del SII.',
      },
      {
        id: 'modalidadTestamento',
        label: 'Modalidad de testamento',
        type: 'select',
        required: true,
        defaultValue: 'abierto',
        options: [
          { value: 'abierto', label: 'Testamento abierto (arancel oficial $7.500 + carillas)' },
          { value: 'cerrado', label: 'Testamento cerrado (arancel oficial $10.000 + carillas)' },
        ],
        visibleWhen: { inputId: 'tipo', value: 'testamento' },
        tooltip:
          'El Decreto Exento N° 587 art. 1° N° 3 fija $7.500 para testamento abierto y $10.000 para testamento cerrado (se duplica fuera de oficina).',
      },
      {
        id: 'zona',
        label: 'Ubicación de la notaría (Decreto 587)',
        type: 'select',
        required: false,
        defaultValue: 'santiago',
        options: [
          { value: 'santiago', label: 'Santiago (recargo 1‰)' },
          { value: 'regiones', label: 'Fuera de Santiago — incluye Valparaíso, Viña y regiones (recargo 2‰)' },
        ],
        visibleWhen: {
          inputId: 'tipo',
          value: ['compraventa', 'hipoteca', 'donacion', 'constitucion_sociedad', 'visita_domicilio'],
        },
        tooltip:
          'El Decreto Exento N° 587 aplica recargo del 1‰ en Santiago y del 2‰ (duplo) en todas las notarías fuera de Santiago.',
      },
      {
        id: 'zonaConservador',
        label: 'Jurisdicción del Conservador (Decreto 588)',
        type: 'select',
        required: false,
        defaultValue: 'stgo_valpo_vina_sanmiguel',
        options: [
          { value: 'stgo_valpo_vina_sanmiguel', label: 'Santiago, Valparaíso, Viña del Mar o San Miguel (0,2%)' },
          { value: 'otras_regiones', label: 'Otros Conservadores de regiones (0,3%)' },
        ],
        visibleWhen: {
          inputId: 'tipo',
          value: ['compraventa', 'hipoteca', 'donacion', 'constitucion_sociedad'],
        },
        tooltip:
          'El Decreto Exento N° 588 fija 0,2% (tope $258.000; $264.200 con copia) en Santiago, Valparaíso, Viña del Mar y San Miguel, y 0,3% (tope $386.000) en los demás Conservadores.',
      },
      {
        id: 'cantidadCopias',
        label: 'Cantidad de hojas o ejemplares',
        type: 'number',
        unit: 'count',
        defaultValue: 1,
        placeholder: '1',
        required: false,
        min: 1,
        max: 100,
        visibleWhen: {
          inputId: 'tipo',
          value: ['fotocopia_legalizada', 'autorizacion_firma', 'declaracion_jurada', 'carta_poder', 'finiquito'],
        },
        tooltip: 'Número de hojas a legalizar o copias del documento.',
      },
      {
        id: 'notariaAdicional',
        label: '¿Incluye redacción, copias extra o segunda notaría?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        visibleWhen: {
          inputId: 'tipo',
          value: ['compraventa', 'hipoteca', 'donacion', 'promesa_compraventa', 'constitucion_sociedad'],
        },
        tooltip: 'Suma un 15% referencial por copias autorizadas adicionales, redacción o segunda notaría.',
      },
    ],
    faq: [
      {
        question: '¿Cuánto cuesta transferir un auto en notaría en Chile en 2027?',
        answer:
          'Debes sumar 4 ítems: 1) impuesto municipal del 1,5% sobre el mayor valor entre el precio y la tasación fiscal SII (DL 3.063 art. 41 N° 7); 2) inscripción en el Registro Civil ($39.240 vigente desde abril 2026, Decreto Exento N° 690); 3) certificados oficiales (CAV $1.560 + multas $1.430); y 4) honorarios de la notaría (arancel oficial máximo Decreto 587: $10.000, aunque en la práctica cobran $20.000–$60.000). Si lo haces directo en el Registro Civil solo pagas $9.610 de declaración consensual en vez del honorario notarial.',
      },
      {
        question: '¿Cuánto cuesta firmar un finiquito en notaría vs. la Inspección del Trabajo?',
        answer:
          'Según el Decreto Exento N° 587 art. 1° N° 5, el arancel oficial máximo por autorizar firma de un finiquito va de $500 a $3.000 según el monto (tope $3.000 sobre $500.000), y en 2026 las notarías suelen cobrar entre $3.000 y $5.000. Sin embargo, ratificar el finiquito en línea por Mi DT (midt.dirtrab.cl) o presencialmente en la Inspección del Trabajo es 100% gratis ($0).',
      },
      {
        question: '¿Cuánto cuesta la notaría y el Conservador al comprar una casa en Chile?',
        answer:
          'El arancel oficial (Decreto 587) fija $2.500 + 1‰ en Santiago (2‰ en regiones) hasta $128.000.000 más carillaje; sumando redacción, copias e instrucciones, las notarías suelen presupuestar entre $130.000 y $350.000+. Aparte se paga el Conservador de Bienes Raíces (Decreto 588): 0,2% con tope $264.200 en Santiago, Valparaíso, Viña del Mar y San Miguel, o 0,3% con tope $386.000 en otras regiones. La compraventa está exenta del impuesto de timbres (DL 3.475 art. 24 N° 6); solo el mutuo hipotecario paga hasta 0,8%.',
      },
      {
        question: '¿Existen valores oficiales de notarías en Chile y por qué algunas cobran más?',
        answer:
          'Sí: el Decreto Exento N° 587 (1998, modificado en 2020) sigue siendo el arancel máximo vigente mientras la Comisión Técnica creada por el DFL N° 1/2026 (tomado de razón en octubre de 2026) fija el nuevo tarifario máximo. En la práctica, muchas notarías cobran adicionales por redacción, copias, Firma Electrónica Avanzada o reajustes de Cortes de Apelaciones. Por la Ley 21.772 (Art. 401 bis COT), todas deben publicar sus tarifas reales en cartel visible y sitio web.',
      },
      {
        question: '¿Qué trámites notariales tienen alternativa gratuita oficial en Chile?',
        answer:
          'Finiquito laboral y carta de renuncia ($0 en Mi DT con ClaveÚnica), salvoconducto de mudanza ($0 en Comisaría Virtual), carta poder para pensiones o asignación familiar ($0 por ley en notaría, D.E. 587 art. 1° N° 9), constitución de sociedad en Tu Empresa en un Día ($0 con FEA propia o 0,26 UF por acto ante notario según Decreto Exento N° 11/2019), y más de 200 gestiones eliminadas por la Ley 21.582 ("Chao Notarios").',
      },
    ],
  },
  {
    id: 'plusvalia',
    name: 'Plusvalía por Venta de Propiedad',
    description:
      'Calcula el impuesto por plusvalía al vender una propiedad. Exención de hasta 8.000 UF (cupo vitalicio acumulado) para personas naturales; el exceso paga 10%.',
    slug: 'calculadora-plusvalia',
    category: 'impuestos',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'SII — venta de bienes raíces 2026',
        url: 'https://www.sii.cl/destacados/renta/2026/personas/documents/pap_venta_bienes_raices_2026.pdf',
        note: 'Asistente sobre mayor valor y beneficio acumulado de 8.000 UF',
      },
      {
        name: 'BCN — Ley sobre Impuesto a la Renta',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=6368',
        note: 'Tratamiento del mayor valor inmobiliario',
      },
    ],
    keywords: [
      'plusvalía',
      'impuesto venta propiedad',
      'ganancia capital Chile',
      'venta inmueble impuesto',
      'plusvalía años tenencia',
    ],
    inputs: [
      {
        id: 'precioCompra',
        label: 'Precio de Compra',
        type: 'number',
        placeholder: '$80.000.000',
        required: true,
        min: 0,
        tooltip:
          'Valor que pagaste originalmente por la propiedad. Debe estar en la escritura de compraventa.',
      },
      {
        id: 'precioVenta',
        label: 'Precio de Venta',
        type: 'number',
        placeholder: '$120.000.000',
        required: true,
        min: 0,
        tooltip:
          'Valor de venta actual. La diferencia con el precio de compra es tu ganancia bruta.',
      },
      {
        id: 'anosTenencia',
        label: 'Años de Tenencia',
        type: 'number',
        placeholder: '5',
        required: true,
        min: 0,
        tooltip:
          'Años desde que compraste la propiedad. La ley exige más de 1 año de tenencia (4 en venta por pisos/subdivisión) para acceder al beneficio de las 8.000 UF.',
      },
      {
        id: 'mejoras',
        label: 'Mejoras realizadas',
        type: 'number',
        placeholder: '$5.000.000',
        required: false,
        min: 0,
        tooltip:
          'Inversiones en mejoras (no mantención) que reducen la ganancia imponible. Deben estar documentadas con facturas.',
      },
      {
        id: 'aplicaBeneficio',
        label: '¿Tienes derecho al beneficio de 8.000 UF?',
        type: 'select',
        required: true,
        options: [
          { value: 'true', label: 'Sí — vendo como persona natural' },
          { value: 'false', label: 'No — comerciante habitual u otro caso' },
        ],
        tooltip:
          'El beneficio es para personas naturales (incluye terrenos y oficinas, no solo vivienda) cuyo inmueble se adquirió desde el 01-01-2004 y con más de 1 año de tenencia. No aplica si vendes bienes raíces de forma habitual (comerciante habitual).',
      },
      {
        id: 'cupoExentoUsadoUF',
        label: 'Cupo de 8.000 UF ya utilizado (UF)',
        type: 'number',
        unit: 'UF',
        allowDotDecimal: true,
        placeholder: 'Ej: 6500',
        required: false,
        min: 0,
        tooltip:
          'El beneficio de 8.000 UF es un cupo único para toda la vida. Si en ventas anteriores ya exentaste ganancias, indica cuántas UF usaste (escribe solo el número, ej: 6500); solo queda disponible el saldo restante (Art. 17 N°8 letra b) LIR).',
      },
    ],
    faq: [
      {
        question: '¿Qué es la plusvalía?',
        answer:
          'La plusvalía es la ganancia obtenida al vender una propiedad por un precio superior al de compra. Se calcula como: precio de venta - precio de compra - mejoras. La Ley 21.210 permite exentar hasta 8.000 UF de mayor valor acumulado durante toda la vida para personas naturales que cumplen los requisitos; el exceso paga un impuesto único del 10%.',
      },
      {
        question: '¿Cuánto impuesto pago por vender una propiedad?',
        answer:
          'Si vendes como persona natural y cumples los requisitos (inmueble adquirido desde 2004, más de 1 año de tenencia, no comerciante habitual), la ganancia está exenta hasta 8.000 UF acumuladas en toda tu vida; sobre el exceso se aplica un impuesto único del 10% (o se puede incluir en Global Complementario). Sin derecho al beneficio, la ganancia neta completa paga 10%. Ejemplo: si tu ganancia es de 9.000 UF y no has usado cupo, pagas 10% sobre 1.000 UF.',
      },
      {
        question: '¿Las mejoras reducen el impuesto?',
        answer:
          'Sí. Las mejoras (ampliaciones, remodelaciones mayores) documentadas con facturas se restan de la ganancia antes de calcular el impuesto. La mantención ordinaria (pintura, reparaciones menores) no es deducible.',
      },
      {
        question: '¿Quién paga el impuesto de plusvalía?',
        answer:
          'El vendedor es responsable del pago del impuesto. Se declara y paga en el Formulario 22 del SII del año siguiente a la venta. El notario que autoriza la escritura debe informar la venta al SII.',
      },
      {
        question: '¿Hay exenciones adicionales?',
        answer:
          'El beneficio de 8.000 UF es un cupo único para toda la vida: si en ventas anteriores ya usaste parte de la exención, solo queda disponible el saldo restante. También existen reglas especiales para propiedades adquiridas antes del 1 de enero de 2004 y para el régimen DFL2. Consulta con un contador para tu caso específico.',
      },
    ],
  },
  {
    id: 'subsidio-habitacional',
    name: 'Subsidio Habitacional DS49/DS01/DS19',
    description:
      'Estima subsidio habitacional MINVU en UF según programa (DS49, DS01, DS19), tramo RSH, ahorro y tope de vivienda. Referencial: no garantiza elegibilidad SERVIU.',
    slug: 'calculadora-subsidio-habitacional',
    category: 'vivienda',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'ChileAtiende — DS1 Tramo 1',
        url: 'https://www.chileatiende.gob.cl/fichas/19094-ds-1-tramo-1-subsidio-habitacional-para-comprar-una-vivienda-de-hasta-1-100-uf',
        note: 'Ahorro y tope T1',
      },
      {
        name: 'ChileAtiende — DS1 Tramo 2',
        url: 'https://www.chileatiende.gob.cl/fichas/5172-ds-1-tramo-2-subsidio-habitacional-para-comprar-una-vivienda-de-hasta-1-600-uf',
        note: 'Tope 1.600 UF',
      },
      {
        name: 'ChileAtiende — DS1 Tramo 3',
        url: 'https://www.chileatiende.gob.cl/fichas/5436-ds-1-tramo-3-subsidio-habitacional-para-comprar-una-vivienda-de-hasta-2-200-uf',
        note: 'Promedio 270 UF y tope 2.200 UF',
      },
      {
        name: 'ChileAtiende — DS49 Fondo Solidario',
        url: 'https://www.chileatiende.gob.cl/fichas/37960-subsidio-para-comprar-una-vivienda-de-hasta-950-uf-llamado-individual-ds-n-49',
        note: 'Subsidio base desde 314 UF + complementarios',
      },
      {
        name: 'MINVU — DS19 llamado especial 2026',
        url: 'https://www.minvu.gob.cl/postulacion/llamado-especial-a-concurso-ano-2026-para-proyectos-habitacionales-ds-19/',
        note: 'Res. Ex. N°700: montos por segmento y zona',
      },
    ],
    keywords: [
      'subsidio habitacional',
      'DS49',
      'DS01',
      'DS19',
      'subsidio vivienda Chile',
      'tramo subsidio',
      'ahorro requerido',
    ],
    inputs: [
      {
        id: 'tipoSubsidio',
        label: 'Programa de subsidio',
        type: 'select',
        required: true,
        options: [
          { value: 'ds49', label: 'DS49 — Fondo Solidario (sin crédito)' },
          { value: 'ds01', label: 'DS01 — Sectores medios' },
          { value: 'ds19', label: 'DS19 — Integración social' },
        ],
        tooltip:
          'Obligatorio. Cada programa tiene ahorro mínimo, tope de vivienda y reglas distintas. No se puede “adivinar”.',
      },
      {
        id: 'tramo',
        label: 'Tramo RSH',
        type: 'select',
        required: true,
        options: [
          { value: 'tramo1', label: 'Tramo 1' },
          { value: 'tramo2', label: 'Tramo 2' },
          { value: 'tramo3', label: 'Tramo 3' },
        ],
        tooltip:
          'Según Registro Social de Hogares / reglas del programa. Define elegibilidad y montos.',
      },
      {
        id: 'valorPropiedad',
        label: 'Valor de la propiedad (UF)',
        type: 'number',
        unit: 'UF',
        placeholder: '1600',
        required: true,
        min: 0,
        tooltip:
          'Ingresa UF, no pesos. Ejemplo: 1.600 UF. El motor no vuelve a dividir por el valor de la UF.',
      },
      {
        id: 'ahorro',
        label: 'Ahorro disponible (UF)',
        type: 'number',
        unit: 'UF',
        placeholder: '40',
        required: true,
        min: 0,
        tooltip:
          'Ahorro mínimo de referencia: DS49 ~10 UF; DS01 T1/T2/T3 ~30/40/80 UF (verificar llamado vigente).',
      },
      {
        id: 'esZonaExtrema',
        label: '¿Zona extrema?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Aysén, Magallanes y comunas aisladas: sube el tope de precio de vivienda según programa (ChileAtiende).',
      },
    ],
    faq: [
      {
        question: '¿Cómo postular al subsidio habitacional?',
        answer:
          'Debes inscribirte en el Serviu o Minvu cuando abren los procesos de postulación. Necesitas ahorro mínimo según tramo, estar inscrito en el Registro Social de Hogares, y no ser propietario de vivienda. Las postulaciones son periódicas.',
      },
      {
        question: '¿Cuánto subsidio puedo recibir?',
        answer:
          'Depende del programa: DS49 parte desde un subsidio base de 314 UF y puede aumentar con complementarios según ubicación (localización 200 UF, factibilización rural 120 UF, densificación en altura 110 UF, discapacidad 20 u 80 UF, superficie adicional hasta 50 UF) más un premio al ahorro de 1,5 UF por cada UF sobre 10 UF (tope 30 UF). DS19 2026 entrega subsidio base según segmento: 1.200 UF menores ingresos, 425 UF intermedio y 350 UF sectores medios en la mayoría de las comunas (1.700 / 537,5 / 500 UF en zonas extremas). DS1 Tramo 3 informa un promedio de 270 UF.',
      },
      {
        question: '¿Qué valores de DS19 no cubre esta calculadora?',
        answer:
          'El llamado DS19 2026 (Res. Ex. N°700) fija valores propios para Gran Santiago y otras zonas definidas —por ejemplo 1.300 UF de subsidio con precio hasta 1.600 UF para menores ingresos— que esta herramienta no modela. Además pueden sumar el Bono de Integración Social (200–300 UF) y el Bono por Captación (hasta 250 UF), que tampoco se incluyen en la estimación.',
      },
      {
        question: '¿Qué requisitos necesito?',
        answer:
          'Requisitos básicos: ser mayor de 18 años, no ser propietario de vivienda, tener ahorro mínimo según tramo, estar en el Registro Social de Hogares, y no haber recibido subsidio antes. Algunos programas exigen cotización previsional.',
      },
      {
        question: '¿Cuánto demora la obtención del subsidio?',
        answer:
          'Desde la postulación hasta obtener la vivienda pueden pasar 6 meses a 2 años, dependiendo del programa y la disponibilidad de proyectos. Una vez adjudicado, tienes 12-18 meses para usar el subsidio.',
      },
      {
        question: '¿Puedo combinar con crédito hipotecario?',
        answer:
          'Sí. El subsidio puede usarse como pie para un crédito hipotecario. De hecho, muchos programas requieren que complementes el subsidio con ahorro adicional o crédito para alcanzar el valor de la vivienda.',
      },
    ],
  },
  {
    id: 'patente-comercial',
    name: 'Patente Comercial Municipal',
    description:
      'Calcula el costo de la patente comercial según capital propio tributario, actividad y comuna. Pago anual en dos cuotas con topes UTM.',
    slug: 'calculadora-patente-comercial',
    category: 'empresas',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'SII — capital propio para patente',
        url: 'https://www.sii.cl/normativa_legislacion/jurisprudencia_administrativa/ley_impuesto_renta/2011/ja1045.htm',
        note: 'Determinación e información del capital propio tributario',
      },
      {
        name: 'BCN — Ley de Rentas Municipales',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=18967',
        note: 'DL 3.063: tasa y topes (art. 24), período y cuotas (art. 29)',
      },
    ],
    seoTitle: 'Patente comercial 2027: ¿cuánto pagar? Calcula aquí',
    seoDescription:
      'Calcula tu patente comercial con capital propio tributario y tasa de tu comuna. Desde 1 UTM hasta 8.000 UTM al año, al contado o en 2 cuotas. Gratis.',
    keywords: [
      'patente comercial',
      'patente municipal',
      'valor patente comercial',
      'cálculo patente comercial',
      'cálculo patente municipal',
      'valor patente municipal 2027',
      'cuando se pagan las patentes comerciales 2027',
      'capital propio tributario patente',
      'costo patente Chile',
      'tasa municipal',
    ],
    inputs: [
      {
        id: 'capitalInvertido',
        label: 'Capital Propio Tributario',
        type: 'number',
        placeholder: '$10.000.000',
        required: true,
        min: 0,
        tooltip:
          'Capital propio declarado al SII (patrimonio inicial ajustado por corrección monetaria). No es lo mismo que capital social ni patrimonio neto.',
      },
      {
        id: 'actividad',
        label: 'Actividad',
        type: 'select',
        required: true,
        options: [
          { value: 'comercio', label: 'Comercio' },
          { value: 'industria', label: 'Industria' },
          { value: 'servicios', label: 'Servicios' },
          { value: 'transporte', label: 'Transporte' },
        ],
        tooltip: 'La actividad afecta la tasa. Industrial y comercial pagan más que servicios.',
      },
      {
        id: 'comuna',
        label: 'Comuna',
        type: 'select',
        required: true,
        options: [
          { value: 'santiago', label: 'Santiago' },
          { value: 'providencia', label: 'Providencia' },
          { value: 'las_condes', label: 'Las Condes' },
          { value: 'otra', label: 'Otra' },
        ],
        tooltip:
          'Cada municipalidad fija su tasa dentro del rango legal. Santiago cobra 0.5%, otras comunas menos.',
      },
    ],
    faq: [
      {
        question: '¿Cuánto vale una patente comercial en Chile?',
        answer:
          'La patente comercial se calcula como un porcentaje del capital propio tributario (0,25% a 0,5% según comuna), con un mínimo de 1 UTM y máximo de 8.000 UTM anuales. Para un capital de $30.000.000 con tasa de 0,5%, la patente anual es $150.000. Con $10.000.000 el 0,5% daría $50.000, menos que 1 UTM, así que se paga el mínimo de 1 UTM. La tasa exacta la fija la municipalidad donde opera el negocio.',
      },
      {
        question: '¿Cómo se calcula la patente municipal?',
        answer:
          'La patente municipal se calcula aplicando la tasa fijada por la municipalidad (entre 0,25% y 0,5%) sobre el capital propio tributario declarado. El resultado se ajusta a los topes legales: mínimo 1 UTM anual y máximo 8.000 UTM anuales. La actividad (comercio, industria, servicios, transporte) también afecta la tasa aplicable.',
      },
      {
        question: '¿Cuándo se paga la patente comercial?',
        answer:
          'Se paga al contado o en dos cuotas iguales, dentro de julio y dentro de enero, en la municipalidad donde funciona el negocio (artículo 29 de la Ley de Rentas Municipales). El período va del 1 de julio al 30 de junio. En enero de 2027 vence la segunda cuota del período julio 2026–junio 2027 y en julio de 2027 parte el período siguiente. Si tu negocio se estableció después del 31 de diciembre, pagas el 50% de la patente de ese período.',
      },
      {
        question: '¿Qué es el capital propio tributario de la patente?',
        answer:
          'El capital propio tributario es el patrimonio inicial declarado al inicio de actividades, ajustado por la corrección monetaria del SII cada año. No es el capital social del contrato ni el patrimonio neto del balance. Se obtiene del Form. 22 del año anterior. Empresas nuevas pueden declarar capital cero el primer año (mínimo 1 UTM).',
      },
      {
        question: '¿Necesito patente para todo negocio?',
        answer:
          'Sí, todo negocio o actividad comercial necesita patente municipal. Las únicas excepciones son trabajadores independientes sin local, vendedores ambulantes autorizados y algunas actividades agrícolas. El no pago tiene multas y puede derivar en el cierre del local.',
      },
      {
        question: '¿Puedo perder la patente?',
        answer:
          'Sí. La municipalidad puede cancelar la patente por: no pago, infracciones graves, cambio de actividad no autorizado o cierre del negocio. Para reanudar, debes pagar las patentes adeudadas más las multas correspondientes.',
      },
    ],
  },
  {
    id: 'comparador-afp',
    name: 'Comparador de Comisiones AFP',
    description:
      'Compara las comisiones de las 7 AFP y calcula cuánto ahorras cambiándote a la más barata. Proyección a años de pensión.',
    slug: 'calculadora-comparador-afp',
    category: 'pension',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'Superintendencia de Pensiones — comisiones',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9893.html',
        note: 'Comisiones y SIS vigentes por AFP',
      },
    ],
    keywords: [
      'comparador AFP',
      'comisiones AFP',
      'mejor AFP',
      'cambio AFP',
      'ahorro pensiones Chile',
    ],
    inputs: [
      {
        id: 'sueldoBruto',
        label: 'Sueldo Bruto',
        type: 'number',
        placeholder: '$800.000',
        required: true,
        min: 0,
        tooltip:
          'Tu sueldo bruto mensual. La comisión AFP se calcula como porcentaje de este monto.',
      },
      {
        id: 'afpActual',
        label: 'AFP Actual',
        type: 'select',
        required: true,
        options: [
          { value: 'capital', label: 'Capital' },
          { value: 'cuprum', label: 'Cuprum' },
          { value: 'habitat', label: 'Habitat' },
          { value: 'modelo', label: 'Modelo' },
          { value: 'planvital', label: 'PlanVital' },
          { value: 'provida', label: 'ProVida' },
          { value: 'uno', label: 'Uno' },
        ],
        tooltip: 'Tu AFP actual. Compara con las demás para ver cuánto ahorrarías cambiándote.',
      },
      {
        id: 'anosPension',
        label: 'Años de comparación',
        type: 'number',
        placeholder: '25',
        required: true,
        min: 1,
        max: 50,
        tooltip:
          'Período para sumar la diferencia nominal de comisión bajo supuestos constantes. No proyecta pensión ni rentabilidad.',
      },
    ],
    faq: [
      {
        question: '¿Cuál es la AFP más barata?',
        answer:
          'En 2026, AFP Uno tiene la comisión más baja (0,46%), seguida de Modelo (0,58%). Las más caras son ProVida (1,45%), Cuprum y Capital (1,44%). La diferencia cambia el descuento mensual, pero no permite anticipar la pensión final.',
      },
      {
        question: '¿Cómo afecta la comisión a mi sueldo líquido?',
        answer:
          'La comisión se cobra mensualmente sobre tu sueldo imponible. Con sueldo de $800.000, AFP Uno cobra $3.680 mensuales y ProVida cobra $11.600: la diferencia es $7.920 al mes y $95.040 al año si la remuneración y las tasas se mantienen constantes. Una comisión menor deja un líquido nominal mayor bajo esos supuestos, pero no garantiza una pensión ni rentabilidad determinada.',
      },
      {
        question: '¿Puedo cambiarme de AFP?',
        answer:
          'Sí, puedes cambiarte de AFP gratuitamente en cualquier momento. El proceso se hace en la nueva AFP que elijas y toma 1-2 meses. Tu saldo se transfiere automáticamente. No pierdes tus cotizaciones ni antigüedad.',
      },
      {
        question: '¿Todas las AFP pagan lo mismo?',
        answer:
          'No. Las AFP tienen diferentes rentabilidades históricas. Además de la comisión, compara la rentabilidad de los multifondos. Un fondo con mejor rentabilidad puede compensar una comisión más alta.',
      },
      {
        question: '¿Qué es el multifondo?',
        answer:
          'Las AFP tienen 5 multifondos (A, B, C, D, E) con diferente riesgo/rentabilidad. Fondo A es más riesgoso (más acciones), E es más conservador (más instrumentos de deuda). Tu edad determina en qué fondos puedes estar.',
      },
    ],
  },
  {
    id: 'simulador-apv',
    name: 'Simulador APV (Ahorro Previsional)',
    description:
      'Simula cuánto acumularás con ahorro previsional voluntario. Incluye beneficio tributario y rentabilidad compuesta.',
    slug: 'calculadora-simulador-apv',
    category: 'pension',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'Superintendencia de Pensiones — APV',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-2908.html',
        note: 'Características del ahorro previsional voluntario',
      },
      {
        name: 'SP — beneficios tributarios APV',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-5795.html',
        note: 'Regímenes y tope anual de 600 UF',
      },
    ],
    keywords: [
      'APV',
      'ahorro previsional voluntario',
      'simulador APV',
      'beneficio tributario APV',
      'ahorro pensiones',
    ],
    inputs: [
      {
        id: 'sueldoBruto',
        label: 'Sueldo Bruto Mensual',
        type: 'number',
        placeholder: '$1.000.000',
        required: true,
        min: 0,
        tooltip:
          'Tu sueldo bruto determina el beneficio tributario. A mayor sueldo, mayor el ahorro de impuestos.',
      },
      {
        id: 'montoMensualAPV',
        label: 'Ahorro Mensual APV',
        type: 'number',
        placeholder: '$100.000',
        required: true,
        min: 0,
        tooltip:
          'Monto mensual que ahorras. Máximo 600 UF anuales para beneficio tributario completo.',
      },
      {
        id: 'rentabilidadAnual',
        label: 'Rentabilidad Anual Esperada (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '5',
        required: true,
        min: 0,
        max: 20,
        tooltip: 'Rentabilidad anual estimada. Multifondos históricamente rinden 4-8% anual real.',
      },
      {
        id: 'anosAhorro',
        label: 'Años de Ahorro',
        type: 'number',
        unit: 'years',
        placeholder: '20',
        required: true,
        min: 1,
        max: 40,
        tooltip: 'Período de acumulación. A más años, más impacto del interés compuesto.',
      },
    ],
    faq: [
      {
        question: '¿Qué es el APV?',
        answer:
          'El Ahorro Previsional Voluntario (APV) es un ahorro adicional para tu pensión con beneficios tributarios. Puedes depositar hasta 600 UF anuales y descontarlos de tu base imponible, reduciendo el impuesto que pagas. El APV se retira al jubilar.',
      },
      {
        question: '¿Qué beneficio tributario tiene?',
        answer:
          'El APV reduce tu renta imponible hasta en 600 UF anuales. Con una renta tributable anual de $24.000.000 y un aporte deducible de $4.000.000, la base anual baja a $20.000.000. El ahorro corresponde a la diferencia de impuesto entre ambas bases.',
      },
      {
        question: '¿Cuánto puedo ahorrar en APV?',
        answer:
          'Puedes ahorrar hasta 600 UF anuales (aproximadamente $24 millones) con beneficio tributario completo. El mínimo depende de la administradora. Puedes hacer aportes únicos o mensuales, y cambiar el monto cuando quieras.',
      },
      {
        question: '¿Cuándo puedo retirar el APV?',
        answer:
          'El APV se retira al jubilar (65 años hombres, 60 mujeres), por invalidez o fallecimiento. También puedes retirar hasta 70% para pie de vivienda (con condiciones) o 100% si emigras definitivamente.',
      },
      {
        question: '¿Dónde puedo contratar APV?',
        answer:
          'Puedes contratar APV en tu AFP, compañías de seguros, corredoras de bolsa, bancos y administradoras de fondos mutuos. Compara comisiones y opciones de inversión antes de elegir.',
      },
    ],
  },
  {
    id: 'intereses-mora',
    name: 'Intereses por Mora Laboral',
    description:
      'Calcula los intereses por mora en pagos laborales. Tasa máxima convencional sobre deuda impaga.',
    slug: 'calculadora-intereses-mora',
    category: 'beneficios',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'BCN — Código del Trabajo',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
        note: 'Reajustes e intereses de obligaciones laborales',
      },
      {
        name: 'CMF — normativa TMC',
        url: 'https://www.cmfchile.cl/portal/normativa/624/articles-28928_doc_pdf.pdf',
        note: 'Aplicación de la Tasa Máxima Convencional',
      },
    ],
    keywords: [
      'intereses mora',
      'mora laboral Chile',
      'TMC',
      'deuda laboral',
      'intereses por mora trabajo',
    ],
    inputs: [
      {
        id: 'montoDeuda',
        label: 'Monto de la Deuda',
        type: 'number',
        placeholder: '$500.000',
        required: true,
        min: 0,
        tooltip: 'Monto adeudado en pesos. Puede ser sueldo, indemnización, horas extra, etc.',
      },
      {
        id: 'diasMora',
        label: 'Días de Mora',
        type: 'number',
        placeholder: '30',
        required: true,
        min: 0,
        tooltip: 'Días de retraso desde que debió pagarse hasta la fecha de pago.',
      },
    ],
    faq: [
      {
        question: '¿Cuál es la tasa de interés por mora laboral?',
        answer:
          'La tasa de interés por mora se calcula usando la Tasa Máxima Convencional (TMC) que fija la SBIF. Para deudas laborales sobre 200 UF, se usa aproximadamente 8.5% anual. Para montos menores, la tasa es mayor.',
      },
      {
        question: '¿Cómo se calcula el interés por mora?',
        answer:
          'El interés se calcula: Monto × (Tasa/100) × (Días/365). Por ejemplo, $500.000 adeudados por 30 días al 8.5% anual generan: $500.000 × 0.085 × (30/365) = $3.493 de interés.',
      },
      {
        question: '¿Desde cuándo se cobran intereses?',
        answer:
          'Los intereses corren desde el día siguiente en que debió pagarse la obligación hasta el pago efectivo. En el caso de sueldos, desde el día de pago establecido en el contrato.',
      },
      {
        question: '¿Los intereses por mora son obligatorios?',
        answer:
          'Sí. El empleador debe pagar intereses por mora automáticamente cuando retrasa pagos laborales. Si no lo hace, el trabajador puede demandar. Los intereses prescriben en 6 meses.',
      },
      {
        question: '¿Qué pasa si el empleador no paga?',
        answer:
          'Si el empleador no paga la deuda más intereses, puedes demandar en el Juzgado de Letras del Trabajo. La demanda es gratuita y no necesitas abogado para montos menores a 10 UTA.',
      },
    ],
  },
  {
    id: 'asignacion-familiar',
    name: 'Asignación Familiar por Tramo',
    description:
      'Calcula tu asignación familiar según tramo de ingresos y número de hijos causantes.',
    slug: 'calculadora-asignacion-familiar',
    category: 'familia',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'BCN — Ley 21.830',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354',
        note: 'Montos y tramos vigentes desde mayo de 2026',
      },
      {
        name: 'SUSESO — Asignación Familiar',
        url: 'https://www.suseso.gob.cl/601/w3-propertyvalue-528.html',
        note: 'Beneficiarios, causantes y reconocimiento',
      },
      {
        name: 'SUSESO — Tabla de tramos (oficio 498133)',
        url: 'https://www.suseso.gob.cl/606/w3-article-498133.html',
        note: 'Tramos 2026; periodos de ingreso',
      },
    ],
    keywords: [
      'asignación familiar',
      'asignación por hijo',
      'tramo asignación',
      'subsidio familiar Chile',
    ],
    inputs: [
      {
        id: 'sueldoBruto',
        label: 'Ingreso mensual promedio',
        type: 'number',
        placeholder: '$500.000',
        required: true,
        min: 0,
        tooltip:
          'Referencia para estimar el tramo. La entidad administradora determina el ingreso promedio conforme al período legal aplicable.',
      },
      {
        id: 'numeroHijos',
        label: 'Número de Hijos',
        type: 'number',
        placeholder: '2',
        required: true,
        min: 0,
        tooltip: 'Hijos menores de 18 años (o 24 si estudian, sin límite si son discapacitados).',
      },
    ],
    faq: [
      {
        question: '¿Cuánto es la asignación familiar?',
        answer:
          'Desde mayo de 2026: $22.601 hasta $649.039; $13.870 sobre $649.039 y hasta $947.990; $4.382 sobre $947.990 y hasta $1.478.539. Sobre ese último límite el monto es $0. El pago es por carga reconocida, no necesariamente por cada hijo declarado en esta simulación.',
      },
      {
        question: '¿Quiénes tienen derecho a asignación familiar?',
        answer:
          'Pueden acceder las personas beneficiarias del Sistema Único de Prestaciones Familiares que tengan causantes reconocidos y cumplan sus requisitos. No basta con tener hijos ni existe un requisito general de afiliación a FONASA o Isapre para originar el beneficio.',
      },
      {
        question: '¿Cómo se solicita la asignación familiar?',
        answer:
          'Primero debes solicitar el reconocimiento de la carga ante la entidad administradora que corresponda, como caja de compensación, IPS u otra institución previsional. El canal y quién paga dependen de la situación laboral y previsional; no siempre es automático.',
      },
      {
        question: '¿La asignación familiar afecta otros beneficios?',
        answer:
          'No. La asignación familiar no es renta imponible, no paga impuestos ni cotizaciones. No afecta el cálculo de otros beneficios como subsidios o pensiones.',
      },
      {
        question: '¿Puedo perder la asignación familiar?',
        answer:
          'Sí. Pierdes el derecho si: el hijo cumple la edad límite, deja de estudiar, se casa, o comienza a trabajar. Debes informar estos cambios al IPS dentro de 30 días.',
      },
    ],
  },
  {
    id: 'bono-bodas-oro',
    name: 'Calculadora Bono Bodas de Oro',
    description:
      'Verifica si cumples los requisitos del Bono Bodas de Oro (Ley 20.506) y estima el monto vigente por cónyuge y para el matrimonio.',
    slug: 'calculadora-bono-bodas-oro',
    category: 'familia',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'ChileAtiende — Bono Bodas de Oro (IPS)',
        url: 'https://www.chileatiende.gob.cl/fichas/5369-bono-bodas-de-oro',
        note: 'Monto vigente, requisitos, plazo de un año y regla de viudez',
      },
    ],
    keywords: [
      'bono bodas de oro',
      '50 años de matrimonio',
      'bono bodas de oro monto',
      'bono bodas de oro requisitos',
      'beneficio adultos mayores matrimonio',
      'ips bodas de oro',
    ],
    inputs: [
      {
        id: 'anosMatrimonio',
        label: 'Años de matrimonio cumplidos',
        type: 'number',
        placeholder: '50',
        required: true,
        min: 0,
        unit: 'years',
        tooltip:
          'El beneficio se solicita dentro del año siguiente al 50º aniversario. Con 51 o más años cumplidos el plazo legal ya venció.',
      },
      {
        id: 'situacionConyuges',
        label: 'Situación de los cónyuges',
        type: 'select',
        required: true,
        defaultValue: 'ambos-vivos',
        options: [
          { value: 'ambos-vivos', label: 'Ambos cónyuges vivos' },
          {
            value: 'viudez-en-plazo',
            label: 'Mi cónyuge falleció dentro del año de plazo',
          },
          {
            value: 'viudez-fuera-plazo',
            label: 'Mi cónyuge falleció fuera del año de plazo',
          },
        ],
      },
      {
        id: 'perteneceAl80Vulnerable',
        label: '¿Perteneces al 80% más vulnerable según RSH?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'convivenSinSeparacion',
        label:
          '¿Conviven en el mismo hogar (o hasta el fallecimiento en viudez) sin separación ni divorcio?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Si uno o ambos residen en establecimientos de larga estadía, se puede acreditar esa residencia.',
      },
      {
        id: 'residencia4de5',
        label: '¿Has residido en Chile 4 de los últimos 5 años?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
    ],
    seoTitle: 'Calculadora Bono Bodas de Oro 2026: monto y requisitos',
    seoDescription:
      'Bono Bodas de Oro 2026: $482.295 por matrimonio ($241.148 mujer y $241.147 hombre). Verifica requisitos, plazo de un año y regla de viudez.',
    faq: [
      {
        question: '¿Cuánto es el Bono Bodas de Oro?',
        answer:
          'Desde el 1 de octubre de 2026 el bono es $482.295, que se entrega una sola vez en dos cuotas de $241.148 para la mujer y $241.147 para el hombre. El monto se reajusta en octubre de cada año en el 100% de la variación del IPC. Entre el 1 de octubre de 2025 y el 30 de septiembre de 2026 el valor fue $463.166 ($231.583 por cónyuge).',
      },
      {
        question: '¿Qué requisitos pide el Bono Bodas de Oro?',
        answer:
          'Cumplir 50 años de matrimonio, no encontrarse separados ni divorciados, pertenecer al 80% más vulnerable según el Registro Social de Hogares, convivir en el mismo hogar o acreditar residencia en hogares de larga estadía, y haber residido en Chile 4 años dentro de los últimos 5 anteriores a la solicitud.',
      },
      {
        question: '¿Cuál es el plazo para solicitar el bono?',
        answer:
          'Una vez cumplido el 50º aniversario, tienen plazo de un año para realizar el trámite y debes solicitarlo junto a tu cónyuge. Si ya cumplieron 51 o más años de matrimonio, el plazo legal venció.',
      },
      {
        question: '¿Qué pasa si mi cónyuge fallece?',
        answer:
          'Si habiendo cumplido 50 años de matrimonio tu cónyuge fallece después de esa fecha, puedes solicitar únicamente la cuota que te corresponde siempre que el fallecimiento se produzca dentro del año de plazo que indica la ley para solicitar el beneficio. Si el cónyuge fallece durante la tramitación y el bono ya fue otorgado, su parte constituye herencia.',
      },
      {
        question: '¿El monto de la calculadora es el definitivo?',
        answer:
          'No. El resultado usa el monto publicado por ChileAtiende/IPS según la fecha de referencia; el pago real lo determina el IPS según la fecha y antecedentes de tu solicitud. El bono se reajusta cada octubre, por lo que el valor puede cambiar.',
      },
    ],
  },
  {
    id: 'credito-cae',
    name: 'Calculadora CAE (Crédito Aval Estado)',
    description:
      'Simula dividendo CAE a tasa 2% (PMT): UF, gracia, % del ingreso y garantía 90%. Aviso TGR si hay mora fiscal. No es Ingresa ni embargos.',
    slug: 'calculadora-credito-cae',
    category: 'educacion',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'Comisión Ingresa — Rebaja de cuotas al 10%',
        url: 'https://portal.ingresa.cl/como-pagar/beneficios-del-pago-al-dia/cuotas-10-de-tu-renta',
        note: 'Pago, rebaja al 10% de la renta y subsidio estatal',
      },
      {
        name: 'TGR — convenio de pago CAE',
        url: 'https://portal-ayuda.tgr.cl/ayuda/convenios-particulares/crear-convenio-de-pago-para-el-credito-de-educacion-superior-con-aval-del-estado-cae',
        note: 'Cobro fiscal y convenios',
      },
      {
        name: 'BCN — Ley 20.027',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=239034',
        note: 'Ley del CAE, garantía 90% y prepago desde 10% del capital',
      },
      {
        name: 'BCN — Ley 20.634',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1044419',
        note: 'Tasa real UF + 2% anual y tope de cuota 10% de la renta bruta',
      },
      {
        name: 'Comisión Ingresa — Fechas del proceso CAE 2027',
        url: 'https://portal.ingresa.cl/como-postular/fechas-de-postulacion',
        note: 'Postulación, preselección y resultados del proceso 2027',
      },
    ],
    seoTitle: 'Simulador CAE 2027: cuota UF, 10% y prepago',
    seoDescription:
      'Simula tu CAE en UF + 2%: futuro estudiante, deuda vigente con amortización, rebaja al 10% de renta (Ley 20.634), prepago y aviso TGR.',
    keywords: [
      'calculadora CAE',
      'simulador CAE 2027',
      'cuota CAE',
      'crédito aval estado',
      'dividendo CAE',
      'cae tasa 2%',
      'rebaja 10% cae',
      'prepago cae',
      'embargo CAE TGR',
      'cae vs fes',
      'condonación CAE',
      'deuda CAE tesorería',
    ],
    inputs: [
      {
        id: 'modo',
        label: '¿Qué quieres simular?',
        type: 'select',
        required: true,
        defaultValue: 'futuro_estudiante',
        options: [
          { value: 'futuro_estudiante', label: 'Futuro estudiante (arancel × años o monto)' },
          { value: 'deuda_vigente', label: 'Deuda vigente (cuota UF/CLP y calendario)' },
          { value: 'rebaja_tgr_prepago', label: 'Rebaja 10% renta, prepago y aviso TGR' },
        ],
        tooltip:
          'Elige si proyectas un crédito nuevo, revisas tu saldo vigente en UF o simulas rebaja al 10% / prepago.',
      },
      {
        id: 'arancelAnual',
        label: 'Arancel anual financiado con CAE (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$3.500.000',
        required: false,
        min: 0,
        visibleWhen: { inputId: 'modo', value: 'futuro_estudiante' },
        tooltip:
          'Si completas arancel anual y años de carrera, calculamos el capital total automáticamente.',
      },
      {
        id: 'aniosCarrera',
        label: 'Años de carrera financiados (opcional)',
        type: 'number',
        unit: 'years',
        placeholder: '5',
        required: false,
        min: 0,
        max: 10,
        visibleWhen: { inputId: 'modo', value: 'futuro_estudiante' },
      },
      {
        id: 'montoCredito',
        label: 'Monto total del crédito o saldo vigente (CLP)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$15.000.000',
        required: false,
        min: 0,
        tooltip: 'Capital en pesos si no ingresas arancel × años ni saldo en UF.',
      },
      {
        id: 'saldoVigenteUF',
        label: 'Saldo vigente adeudado (UF)',
        type: 'number',
        unit: 'UF',
        allowDotDecimal: true,
        placeholder: '300',
        required: false,
        min: 0,
        visibleWhen: { inputId: 'modo', value: ['deuda_vigente', 'rebaja_tgr_prepago'] },
        tooltip:
          'Saldo en UF informado en tu cartola bancaria o en ingresa.cl. Si lo completas, tiene prioridad sobre el monto en CLP.',
      },
      {
        id: 'cuotasRestantes',
        label: 'Cuotas mensuales restantes',
        type: 'number',
        unit: 'months',
        placeholder: '120',
        required: false,
        min: 1,
        max: 240,
        defaultValue: 120,
        visibleWhen: { inputId: 'modo', value: ['deuda_vigente', 'rebaja_tgr_prepago'] },
      },
      {
        id: 'tasaAnual',
        label: 'Tasa anual real (%)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '2',
        required: true,
        min: 0,
        max: 15,
        defaultValue: 2,
        tooltip:
          'Referencia legal del CAE: UF + 2% real anual (Ley 20.634). Solo cámbiala si tu contrato indica otra.',
      },
      {
        id: 'plazoMeses',
        label: 'Plazo de pago (meses)',
        type: 'number',
        unit: 'months',
        placeholder: '180',
        required: false,
        min: 12,
        max: 240,
        defaultValue: 180,
        visibleWhen: { inputId: 'modo', value: 'futuro_estudiante' },
        tooltip: 'Máximo habitual 240 meses (20 años). Prueba 120, 180 o 240.',
      },
      {
        id: 'mesesGracia',
        label: 'Meses de gracia antes de la 1.ª cuota',
        type: 'number',
        unit: 'months',
        placeholder: '18',
        required: false,
        min: 0,
        max: 120,
        defaultValue: 18,
        visibleWhen: { inputId: 'modo', value: 'futuro_estudiante' },
        tooltip: 'Habitualmente ~18 meses desde el egreso (Ley 20.027).',
      },
      {
        id: 'ingresoMensualBruto',
        label: 'Ingreso bruto mensual (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.200.000',
        required: false,
        min: 0,
        visibleWhen: { inputId: 'modo', value: 'futuro_estudiante' },
        tooltip: 'Si lo completas, comparamos la cuota PMT con el 10% del ingreso (Ley 20.634).',
      },
      {
        id: 'rentaBrutaPromedio12m',
        label: 'Renta bruta promedio últimos 12 meses (CLP)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$900.000',
        required: false,
        min: 0,
        visibleWhen: { inputId: 'modo', value: 'rebaja_tgr_prepago' },
        tooltip:
          'Promedio mensual de tu renta bruta de los últimos 12 meses para estimar la cuota tope del 10% y el subsidio estatal.',
      },
      {
        id: 'montoPrepago',
        label: 'Monto a prepagar (CLP, mínimo 10% del capital)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$2.000.000',
        required: false,
        min: 0,
        visibleWhen: { inputId: 'modo', value: 'rebaja_tgr_prepago' },
        tooltip:
          'La Ley 20.027 permite prepagar parcialmente desde el 10% del capital adeudado o liquidar el 100%.',
      },
      {
        id: 'tieneGarantiaEstatal',
        label: '¿Mostrar garantía estatal 90%?',
        type: 'boolean',
        required: false,
        defaultValue: true,
        visibleWhen: { inputId: 'modo', value: 'futuro_estudiante' },
        tooltip:
          'Informativo: el Estado garantiza hasta el 90% (Ley 20.027). No es un descuento de tu cuota.',
      },
    ],
    faq: [
      {
        question: '¿Qué calcula exactamente esta página?',
        answer:
          'Una amortización francesa (PMT) con tasa fija (default 2%), plazo y capital: dividendo en pesos y UF, intereses, gracia estimada y, si ingresas sueldo, la cuota como % del ingreso. No reemplaza Ingresa ni la cartola TGR.',
      },
      {
        question: '¿Por qué mi cuota en Ingresa puede ser distinta al PMT?',
        answer:
          'Porque pueden aplicar la rebaja al 10% de tu renta bruta (Ley 20.634), diferidos, reprogramaciones o subsidios. El PMT es el “dividendo teórico” del capital; la cuota contractual la define Ingresa/acreedor.',
      },
      {
        question: '¿Qué pasa si dejo de pagar el CAE? ¿Me embarga la TGR?',
        answer:
          'Si acumulas mora, el banco puede hacer efectiva la garantía estatal: el Fisco paga al banco y la TGR cobra la deuda fiscal. En 2026 la TGR anunció embargos y retenciones (cuentas, inversiones, vehículos, bienes raíces) tras notificaciones, con foco en morosos de mayores ingresos y convenios para otros tramos. Revisa tgr.cl/cae y el artículo del blog sobre embargos CAE 2026. Esta calculadora no simula embargos.',
      },
      {
        question: '¿Ingresos sobre $5 millones: sin convenio?',
        answer:
          'Según comunicados TGR de abril 2026, el cobro a morosos con ingresos mensuales superiores a $5 millones se orientó a acciones más directas, sin acceso a los convenios pensados para ingresos menores. Las reglas exactas y actualizaciones: TGR.',
      },
      {
        question: '¿Cuándo se sabe quién obtuvo el CAE 2027?',
        answer:
          'La postulación cerró el 5 de noviembre de 2026. Según Ingresa, la nómina de preseleccionados se publica el 14 de enero de 2027 y la de seleccionados, el 11 de marzo de 2027. Estar preseleccionado no asegura el crédito: debes matricularte en una institución que participe en el sistema.',
      },
      {
        question: '¿Es lo mismo que el FES?',
        answer:
          'No. El CAE es crédito con tasa fija en UF. El FES u otros esquemas contingentes al ingreso son distintos. Esta herramienta no simula FES.',
      },
      {
        question: '¿Puede condonarse el saldo al final del plazo?',
        answer:
          'Según reglas del programa puede haber condonación del saldo al cumplir el plazo máximo (p. ej. 20 años). Condiciones: Ingresa / normativa. No se descuenta aquí.',
      },
      {
        question: '¿Dónde regularizo si me notificó la TGR?',
        answer:
          'En tgr.cl/cae (ClaveÚnica / clave tributaria), Formulario 34 y canales TGR. Si el cobro aún es bancario/Ingresa, usa ingresa.cl. No firmes ni pagues sin identificar al acreedor correcto.',
      },
    ],
  },
  {
    id: 'credito-automotriz',
    name: 'Simulador Crédito Automotriz',
    description:
      'Simula cuota, pie %, intereses, seguro estimado y CAE educativa. No es oferta bancaria ni la CAE de la hoja de resumen.',
    slug: 'calculadora-credito-automotriz',
    category: 'vehiculos',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'SERNAC — Carga Anual Equivalente',
        url: 'https://www.sernac.cl/portal/618/w3-article-11834.html',
        note: 'Comparación por CAE y costo total del crédito',
      },
      {
        name: 'CMF — créditos universales',
        url: 'https://www.cmfchile.cl/transparencia/documentos/Decreto_1512_Creditos_Universales_201511.pdf',
        note: 'Precio y cálculo de la CAE en créditos de consumo',
      },
      {
        name: 'CMF — Tasa de interés corriente y máxima convencional',
        url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/15/44624/01/2918444.pdf',
        note: 'Certificado 12/2026: máximo 30,03% anual entre 200 y 5.000 UF, en pesos a 90 días o más',
      },
    ],
    seoTitle: 'Crédito automotriz 2027: simula cuota y pie',
    seoDescription:
      'Simula cuota de auto en Chile: pie %, tasa, plazo, intereses y CAE aproximada. Compara antes de firmar. Gratis.',
    keywords: [
      'crédito automotriz',
      'simulador credito automotriz',
      'cuota auto chile',
      'pie auto',
      'CAE crédito automotriz',
      'tasa crédito auto 2027',
    ],
    inputs: [
      {
        id: 'valorVehiculo',
        label: 'Valor del vehículo',
        type: 'number',
        unit: 'CLP',
        placeholder: '$15.000.000',
        required: true,
        min: 0,
      },
      {
        id: 'pie',
        label: 'Pie (ahorro inicial)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$3.000.000',
        required: true,
        min: 0,
        tooltip: 'Suele pedirse 20–30% del valor. La calculadora muestra el % resultante.',
      },
      {
        id: 'tasaAnual',
        label: 'Tasa anual nominal (%)',
        type: 'number',
        placeholder: '12',
        required: true,
        min: 0,
        max: 40,
        defaultValue: 12,
        tooltip:
          'Usa la tasa anual que aparece en tu cotización. Si te la dan mensual, multiplícala por 12. No hay una tasa única: depende de tu perfil, del plazo y de si el auto es nuevo o usado.',
      },
      {
        id: 'plazoMeses',
        label: 'Plazo (meses)',
        type: 'number',
        unit: 'months',
        placeholder: '48',
        required: true,
        min: 6,
        max: 84,
        defaultValue: 48,
      },
      {
        id: 'incluyeSeguro',
        label: '¿Sumar seguro vehicular estimado?',
        type: 'boolean',
        required: false,
        defaultValue: true,
        tooltip:
          'Estimación simple del sitio (no es prima de aseguradora). El banco exige seguros; SOAP es aparte.',
      },
      {
        id: 'gastosAsociadosPct',
        label: 'Gastos/comisiones para CAE aprox. (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '2',
        required: false,
        min: 0,
        max: 30,
        defaultValue: 2,
        tooltip:
          'Solo para la CAE educativa del resultado. La CAE legal de la hoja de resumen la calcula el acreedor.',
      },
    ],
    faq: [
      {
        question: '¿Es la CAE oficial del banco?',
        answer:
          'No. La “CAE aproximada” de esta página es educativa (tasa + gastos prorrateados). La Carga Anual Equivalente legal aparece en la hoja de resumen del crédito (CMF/SERNAC).',
      },
      {
        question: '¿Cuánto pie piden?',
        answer:
          'Habitualmente 20–30% del valor. Menos pie suele subir tasa o endurecer condiciones. Compara siempre el total a pagar, no solo la cuota.',
      },
      {
        question: '¿Qué tasa debo poner?',
        answer:
          'La de tu cotización formal. Las tasas de mercado varían por perfil, nuevo/usado y plazo; no inventes un “promedio nacional” como oferta.',
      },
      {
        question: '¿Cuál es la tasa máxima que me pueden cobrar?',
        answer:
          'La tasa máxima convencional que publica la CMF cada mes. Desde el 15 de diciembre de 2026 es 30,03% anual para créditos en pesos de más de 200 y hasta 5.000 UF a 90 días o más, y 34,02% entre 50 y 200 UF. Es un techo legal, no una tasa de referencia: compara ofertas por su CAE.',
      },
      {
        question: '¿SOAP y seguro del crédito son lo mismo?',
        answer:
          'No. El SOAP es obligatorio para circular. El banco suele exigir seguro de desgravamen e incendio/robo sobre el vehículo financiado. Esta tool solo estima un seguro genérico opcional.',
      },
      {
        question: '¿Puedo prepagar un crédito automotriz?',
        answer:
          'En Chile el prepago de créditos de consumo tiene reglas de SERNAC/CMF. Revisa tu contrato: suele permitirse con condiciones de cargo.',
      },
    ],
  },
  {
    id: 'multas-transito',
    name: 'Calculadora de Multas y Partes en UTM',
    description:
      'Calcula el valor en UTM y pesos de multas y partes de tránsito en Chile (leves a gravísimas, TAG, velocidad, celular o monto exacto en UTM), con descuento 25% por pronto pago y reincidencia.',
    slug: 'calculadora-multas-transito',
    category: 'vehiculos',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-12',
    sources: [
      {
        name: 'BCN — DFL N° 1 / Ley 18.290 (Ley de Tránsito, Arts. 114, 197 quinquies y 199–204)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1007469',
        note: 'Clasificación de infracciones, rangos en UTM, TAG y reincidencia',
      },
      {
        name: 'BCN — Ley 18.287, artículo 22 (Pronto pago 25% en 5 días hábiles)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=29705',
        note: 'Rebaja del 25% en leves, menos graves y graves; excluye gravísimas',
      },
      {
        name: 'BCN — Ley 21.377 No Chat',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1166274',
        note: 'Uso de dispositivos móviles como infracción gravísima',
      },
    ],
    seoTitle: 'Multas y Partes de Tránsito en UTM: calcula en pesos',
    seoDescription:
      'Calcula tu parte o multa de tránsito en UTM y pesos hoy: leves a gravísimas, TAG, restricción, celular, monto exacto en UTM y rebaja 25% en 5 días.',
    keywords: [
      'multas de tránsito Chile',
      'partes de tránsito UTM',
      'UTM por parte',
      'valor parte tránsito',
      'descuento 25% parte 5 días hábiles',
      'multa TAG Chile',
      'multa restricción vehicular',
      'multa celular volante',
      'multa luz roja',
      'multa exceso de velocidad',
      'multa permiso de circulación vencido',
      'parte empadronado',
    ],
    inputs: [
      {
        id: 'tipoMulta',
        label: 'Tipo de parte, infracción o monto en UTM',
        type: 'select',
        required: true,
        options: [
          { value: 'grave', label: 'Tramo grave (1 a 1,5 UTM)' },
          { value: 'monto_utm_parte', label: 'Ingresar monto exacto en UTM del parte o multa' },
          { value: 'leve', label: 'Tramo leve (0,2 a 0,5 UTM)' },
          { value: 'menos_grave', label: 'Tramo menos grave (0,5 a 1 UTM)' },
          { value: 'gravisima', label: 'Tramo gravísima (1,5 a 3 UTM · sin descuento 25%)' },
          { value: 'sin_tag', label: 'Circular sin TAG / autopista (Art. 114 · 1 UTM · régimen Art. 43 bis)' },
          { value: 'restriccion_vehicular', label: 'Circular con restricción vehicular (grave)' },
          { value: 'sin_permiso_circulacion', label: 'Sin permiso de circulación vigente (grave)' },
          { value: 'sin_revision_tecnica', label: 'Sin revisión técnica vigente (grave)' },
          { value: 'sin_soap', label: 'Sin SOAP vigente (grave)' },
          { value: 'celular', label: 'Usar celular al conducir — Ley No Chat (gravísima)' },
          { value: 'luz_roja', label: 'Pasar luz roja o signo PARE (gravísima)' },
          { value: 'sin_silla_infantil', label: 'Sin silla o sistema de retención infantil (gravísima)' },
          { value: 'sin_licencia', label: 'Conducir sin haber obtenido licencia (gravísima)' },
          { value: 'no_portar_licencia', label: 'No portar licencia vigente — sí la tienes (leve · 0,2 a 0,5 UTM)' },
          { value: 'no_cinturon', label: 'No usar cinturón de seguridad (grave)' },
          { value: 'exceso_hasta_10', label: 'Exceso de velocidad hasta 10 km/h (menos grave)' },
          { value: 'exceso_11_a_20', label: 'Exceso de velocidad de 11 a 20 km/h (grave)' },
          { value: 'exceso_mas_20', label: 'Exceso de velocidad de 21 a 60 km/h (gravísima)' },
          { value: 'exceso_mas_60', label: 'Exceso extremo sobre 60 km/h (Art. 197 quinquies · 2 a 10 UTM)' },
          { value: 'pista_exclusiva', label: 'Circular por pista exclusiva de buses (grave)' },
          { value: 'estacionar_prohibido', label: 'Estacionar o detenerse en lugar prohibido (menos grave)' },
          { value: 'estacionamiento_discapacidad', label: 'Estacionar en espacio de discapacidad (grave)' },
          { value: 'adelantar_prohibido', label: 'Adelantar en curva, línea continua o paso peatonal (grave)' },
        ],
        tooltip:
          'Elige la infracción para ver el rango legal en UTM o selecciona «Ingresar monto exacto en UTM» si tu parte o citación del JPL ya indica las UTM.',
      },
      {
        id: 'montoUTM',
        label: 'Cantidad de UTM del parte o multa',
        type: 'number',
        unit: 'UTM',
        allowDotDecimal: true,
        placeholder: '1,5',
        required: false,
        min: 0.01,
        max: 500,
        defaultValue: 1.5,
        visibleWhen: { inputId: 'tipoMulta', value: 'monto_utm_parte' },
        tooltip:
          'Ingresa las UTM exactas de tu parte o multa (ejemplo: 0,5; 1; 1,5; 2 o 3 UTM) para pasarla a pesos con la UTM vigente.',
      },
      {
        id: 'prontoPago5Dias',
        label: 'Simular 25% de pronto pago (solo leves, menos graves y graves en 5 días hábiles)',
        type: 'boolean',
        defaultValue: false,
        visibleWhen: {
          inputId: 'tipoMulta',
          value: [
            'grave',
            'monto_utm_parte',
            'leve',
            'menos_grave',
            'restriccion_vehicular',
            'sin_permiso_circulacion',
            'sin_revision_tecnica',
            'sin_soap',
            'no_portar_licencia',
            'no_cinturon',
            'exceso_hasta_10',
            'exceso_11_a_20',
            'pista_exclusiva',
            'estacionar_prohibido',
            'estacionamiento_discapacidad',
            'adelantar_prohibido',
          ],
        },
        tooltip:
          'Art. 22 Ley 18.287: solo aplica a faltas leves, menos graves o graves sin lesiones ni daños. Excluye gravísimas, exceso > 60 km/h y multas TAG Art. 114 (que tienen rebaja especial del 30% u 80% en Art. 43 bis).',
      },
      {
        id: 'cantidadMultas',
        label: 'Cantidad de multas o partes iguales',
        type: 'number',
        unit: 'count',
        placeholder: '1',
        required: false,
        min: 1,
        defaultValue: 1,
      },
      {
        id: 'reincidenciasPrevias',
        label: 'Reincidencias previas de la misma gravedad',
        type: 'number',
        unit: 'count',
        required: false,
        min: 0,
        max: 2,
        defaultValue: 0,
        visibleWhen: {
          inputId: 'tipoMulta',
          value: [
            'grave',
            'gravisima',
            'restriccion_vehicular',
            'sin_permiso_circulacion',
            'sin_revision_tecnica',
            'sin_soap',
            'celular',
            'luz_roja',
            'sin_silla_infantil',
            'sin_licencia',
            'no_cinturon',
            'exceso_11_a_20',
            'exceso_mas_20',
            'pista_exclusiva',
            'estacionamiento_discapacidad',
            'adelantar_prohibido',
          ],
        },
        tooltip:
          'Solo para graves dentro de 2 años o gravísimas dentro de 3 años: una duplica la multa y una nueva reincidencia la triplica.',
      },
    ],
    faq: [
      {
        question: '¿Cómo funciona el descuento del 25% por pronto pago en partes de tránsito?',
        answer:
          'El artículo 22 de la Ley 18.287 permite pagar con un 25% de rebaja en la Tesorería Municipal dentro de los primeros 5 días hábiles desde la notificación (o fecha de citación), cerrando la causa sin ir al Juzgado de Policía Local. Solo aplica a faltas leves, menos graves y graves sin lesiones ni daños; las infracciones gravísimas están excluidas por ley.',
      },
      {
        question: '¿Los montos por infracción son exactos o un rango?',
        answer:
          'La Ley 18.290 fija rangos en UTM: 0,2–0,5 UTM para leves, 0,5–1 para menos graves, 1–1,5 para graves y 1,5–3 para gravísimas (y 1 UTM fija por día sin TAG en Art. 114). Si tu parte ya trae el número exacto de UTM, elige «Ingresar monto exacto en UTM del parte o multa».',
      },
      {
        question: '¿Qué pasa con los partes por TAG y los partes empadronados?',
        answer:
          'Si pasaste sin TAG, tienes hasta 30 días para regularizar con Pago Tardío (PTT) en pasastesintag.cl; vencido ese plazo se cursa una multa de 1 UTM por día calendario (Art. 114). Los partes empadronados impagos se anotan en el Registro de Multas de Tránsito No Pagadas del Registro Civil e impiden renovar el permiso de circulación.',
      },
      {
        question: '¿Qué valor de UTM se usa para calcular la multa en pesos?',
        answer:
          'Se usa la UTM oficial publicada por el SII correspondiente al mes en que se paga la multa. Esta calculadora usa automáticamente la UTM vigente del sitio.',
      },
    ],
  },
  {
    id: 'costo-tag',
    name: 'Calculadora de TAG y Pasaste sin TAG',
    description:
      'Calcula tu gasto mensual en TAG por banda horaria (normal 1x, punta 2x o saturación 3x), el recargo 2x del Pago Tardío de Transacciones (PTT) si pasaste sin TAG y la multa Art. 114 (1 UTM por día).',
    slug: 'calculadora-costo-tag',
    category: 'vehiculos',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    seoTitle: 'Calculadora TAG y Pasaste sin TAG 2026',
    seoDescription:
      'Calcula tu gasto mensual de TAG por horario (1x, 2x, 3x), el Pago Tardío sin TAG (PTT 2x en pasastesintag.cl) y la multa de 1 UTM por día sin regularizar.',
    sources: [
      {
        name: 'MOP — Peajes y pórticos 2026',
        url: 'https://concesiones.mop.gob.cl/peajes-y-porticos/',
        note: 'Tarifarios oficiales y bandas horarias por concesión, categoría y horario',
      },
      {
        name: 'MOP Concesiones — Portal Pasaste sin TAG y regularización',
        url: 'https://concesiones.mop.gob.cl/nueva-pagina-web-pasaste-sin-tag-informa-sobre-cobros-para-usuarios-sin-contrato-tag-habilitado/',
        note: 'Regularización en pasastesintag.cl (PTT vigente desde el 01-07-2025, plazo días 11 a 30)',
      },
      {
        name: 'MOP — Preguntas sobre concesiones',
        url: 'https://concesiones.mop.gob.cl/preguntas-y-respuestas/',
        note: 'Reglas de cobro por contrato, pórtico y tramo recorrido',
      },
      {
        name: 'BCN Ley Chile — DFL N° 1 / Ley de Tránsito (Art. 114 y Art. 200 N° 7)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1007469',
        note: 'Infracción grave por circular sin medio de pago habilitado ni regularizado (1 UTM por día)',
      },
    ],
    keywords: [
      'calculadora TAG',
      'pasaste sin tag',
      'pago tardío de transacciones',
      'multa sin tag chile',
      'tarifa punta saturación tag',
      'presupuesto TAG autopista',
    ],
    inputs: [
      {
        id: 'modalidad',
        label: 'Modalidad de circulación',
        type: 'select',
        required: true,
        defaultValue: 'con_tag',
        options: [
          { value: 'con_tag', label: 'Con TAG habilitado (tarifa normal)' },
          { value: 'sin_tag_ptt', label: 'Pasaste sin TAG — Pago Tardío PTT (días 11 a 30, 2x)' },
          {
            value: 'sin_tag_sin_regularizar',
            label: 'Pasaste sin TAG — Sin regularizar (>30 días, multa 1 UTM/día)',
          },
        ],
        tooltip:
          'Desde el 1 de julio de 2025 el Pase Diario fue reemplazado por el Pago Tardío de Transacciones (PTT) en pasastesintag.cl.',
      },
      {
        id: 'tarifaPorPaso',
        label: 'Tarifa base del pórtico por pasada',
        type: 'number',
        unit: 'CLP',
        placeholder: '$500',
        required: true,
        min: 0,
        tooltip:
          'Ingresa la tarifa base fuera de punta del tarifario MOP o de tu concesionaria para tu categoría.',
      },
      {
        id: 'bandaHoraria',
        label: 'Banda horaria de circulación',
        type: 'select',
        required: true,
        defaultValue: 'normal',
        options: [
          { value: 'normal', label: 'Tarifa Base Fuera de Punta (TBFP · 1x)' },
          { value: 'punta', label: 'Tarifa Base Punta (TBP · 2x)' },
          { value: 'saturacion', label: 'Tarifa de Saturación (TS · 3x)' },
        ],
        tooltip: 'Si ya ingresaste la tarifa final de tu horario, deja 1x (Base Fuera de Punta).',
      },
      {
        id: 'pasadasMes',
        label: 'Pasadas al mes (o pórticos del día)',
        type: 'number',
        unit: 'count',
        placeholder: '20',
        required: true,
        min: 0,
        tooltip: 'Cuenta cada pórtico facturable; una ida y vuelta suele incluir varios pórticos.',
      },
      {
        id: 'factorSinTag',
        label: 'Factor recargo PTT sin TAG',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        required: false,
        min: 1,
        max: 10,
        defaultValue: 2,
        visibleWhen: { inputId: 'modalidad', value: 'sin_tag_ptt' },
        tooltip:
          'Factor estándar 2,0 en autopistas urbanas MOP para vehículos livianos (resolución DGC). Ajústalo si tu concesión aplica otro factor.',
      },
      {
        id: 'diasSinRegularizar',
        label: 'Días distintos en que circulaste sin TAG y no regularizaste',
        type: 'number',
        unit: 'days',
        placeholder: 'Ej. 1 (no días de atraso)',
        required: false,
        min: 1,
        max: 31,
        defaultValue: 1,
        visibleWhen: { inputId: 'modalidad', value: 'sin_tag_sin_regularizar' },
        tooltip:
          'Ingresa cuántos días distintos pasaste por pórticos sin TAG (no los días de mora): la Ley de Tránsito sanciona con 1 UTM por día calendario circulado sin regularizar.',
      },
      {
        id: 'cargoFijoMensual',
        label: 'Cargo fijo mensual',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        allowZero: true,
        min: 0,
        defaultValue: 0,
      },
      {
        id: 'otrosCargosMensuales',
        label: 'Otros cargos mensuales',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        allowZero: true,
        min: 0,
        defaultValue: 0,
      },
    ],
    faq: [
      {
        question: '¿Qué pasó con el Pase Diario Único si pasaste sin TAG?',
        answer:
          'Desde el 1 de julio de 2025 el Pase Diario Único dejó de existir y fue reemplazado por el Pago Tardío de Transacciones (PTT). En autopistas urbanas MOP pagas la suma de los pórticos transitados multiplicada por 2, regularizando en pasastesintag.cl entre el día 11 y el día 30 corrido desde tu tránsito.',
      },
      {
        question: '¿Cuánto es la multa por pasar sin TAG y no pagar en 30 días?',
        answer:
          'Si excedes el plazo de 30 días sin regularizar en pasastesintag.cl, el Juzgado de Policía Local puede cursar una infracción grave al artículo 114 de la Ley de Tránsito (DFL N° 1) equivalente a 1 UTM por cada día calendario de circulación sin TAG, además del cobro pendiente de la concesionaria.',
      },
      {
        question: '¿Cómo funcionan las bandas horarias 1x, 2x y 3x?',
        answer:
          'En autopistas urbanas concesionadas de Santiago existen tres bandas referenciales sobre la tarifa base fuera de punta (TBFP 1x): Tarifa Base Punta (TBP, 2x) y Tarifa de Saturación (TS, 3x). Los bloques horarios exactos dependen de cada concesión y sentido; verifica el tarifario 2026 del MOP.',
      },
      {
        question: '¿Cómo obtengo o habilito un TAG?',
        answer:
          'Solicítalo en cualquiera de las concesionarias adheridas. El dispositivo es interoperable en todas las autopistas concesionadas del país, y el contrato vigente evita recargos PTT y multas Art. 114.',
      },
      {
        question: '¿Todos los tramos sin TAG tienen factor 2x?',
        answer:
          'El factor 2,0 es el estándar para vehículos livianos en autopistas urbanas bajo el sistema PTT, pero algunas rutas interurbanas o categorías de vehículos pesados pueden aplicar factores distintos. Por eso el factor PTT es editable.',
      },
    ],
  },
  {
    id: 'auto-electrico-vs-bencina',
    name: 'Auto eléctrico vs bencina: costo por km',
    description:
      'Compara el costo de energía por km y al mes de un auto eléctrico y uno a bencina con tus precios y consumos. Calcula la diferencia mensual y anual.',
    slug: 'auto-electrico-vs-bencina',
    category: 'vehiculos',
    featured: false,
    phase: 2,
    lastReviewed: '2026-11-19',
    seoTitle: 'Auto eléctrico vs bencina: costo por km y ahorro mensual',
    seoDescription:
      'Compara bencina y electricidad por kilómetro y al mes. Ingresa tus precios, rendimiento y consumo para estimar la diferencia mensual, anual y porcentual.',
    sources: [
      {
        name: 'CNE — estadísticas de hidrocarburos y precios de combustibles',
        url: 'https://www.cne.cl/estadisticas/hidrocarburos/',
        note: 'Para el precio de tu estación consulta bencinaenlinea.cl (CNE); la calculadora no carga precios ni usa un precio oficial fijo.',
      },
      {
        name: 'CNE — tarificación eléctrica',
        url: 'https://www.cne.cl/tarificacion/electrica/',
        note: 'Referencia de tarifas: ingresa el precio por kWh de tu boleta o tarifa aplicable; no se asume un precio universal.',
      },
    ],
    keywords: [
      'auto eléctrico vs bencina',
      'costo por km eléctrico',
      'ahorro auto eléctrico',
      'costo carga auto eléctrico',
      'comparar bencina electricidad',
    ],
    inputs: [
      {
        id: 'kmMensuales',
        label: 'Kilómetros recorridos al mes (km)',
        type: 'number',
        unit: 'count',
        placeholder: 'Ingresa tu recorrido mensual',
        required: true,
        min: 0,
      },
      {
        id: 'rendimientoKmL',
        label: 'Rendimiento a bencina (km/L)',
        type: 'number',
        placeholder: 'Ingresa el rendimiento real',
        required: true,
        min: 0,
      },
      {
        id: 'precioBencina',
        label: 'Precio de bencina ($/L)',
        type: 'number',
        unit: 'CLP',
        placeholder: 'Ingresa el precio de tu bencinera',
        required: true,
        allowZero: true,
        min: 0,
        tooltip:
          'Consulta bencinaenlinea.cl de la CNE. El precio lo ingresas tú; no es una cifra oficial precargada.',
      },
      {
        id: 'consumoKwh100km',
        label: 'Consumo eléctrico (kWh/100 km)',
        type: 'number',
        unit: 'kWh',
        placeholder: 'Ingresa el consumo del eléctrico',
        required: true,
        min: 0,
        tooltip:
          'Usa el consumo desde la red si quieres incluir pérdidas de carga; no se agrega un porcentaje supuesto.',
      },
      {
        id: 'precioKwh',
        label: 'Precio de electricidad ($/kWh)',
        type: 'number',
        unit: 'CLP',
        placeholder: 'Ingresa tu tarifa por kWh',
        required: true,
        allowZero: true,
        min: 0,
        tooltip:
          'Revisa tu boleta o tarifa de carga y las referencias de CNE/SEC. Usa cargos variables aplicables al consumo adicional, no el cargo fijo.',
      },
    ],
    faq: [
      {
        question: '¿Cómo se compara el costo por km?',
        answer:
          'Bencina: precio por litro dividido por rendimiento en km/L. Eléctrico: consumo en kWh/100 km dividido por 100 y multiplicado por tu precio por kWh. Ambos precios los ingresas tú; no hay precios precargados.',
      },
      {
        question: '¿Dónde encuentro los precios de referencia?',
        answer:
          'Consulta bencinaenlinea.cl de la Comisión Nacional de Energía para tu estación. Para electricidad revisa tu propia boleta o tarifa de carga y las referencias de tarifas de CNE/SEC; los cargos fijos no son un precio por kWh.',
      },
      {
        question: '¿Qué significa una diferencia negativa?',
        answer:
          'La diferencia es bencina menos eléctrico. Si es positiva, el eléctrico ahorra energía en pesos; si es negativa, cuesta más. El porcentaje usa el costo mensual de bencina como base; si es cero, se muestra 0% por convención. No es un ahorro calculable en ese caso.',
      },
      {
        question: '¿Incluye compra del auto, mantención y pérdidas de carga?',
        answer:
          'No compara el costo total de propiedad: excluye compra, financiamiento, mantención, seguros, permisos, peajes y cargos fijos. No agrega pérdidas de carga automáticamente; ingresa consumo desde la red si quieres incluirlas. Los costos se redondean al peso al final, incluso por km; la diferencia anual usa la diferencia mensual sin redondear multiplicada por 12.',
      },
    ],
  },
  {
    id: 'costo-viaje',
    name: 'Costo de Viaje en Auto',
    description:
      'Estima cuánto cuesta un viaje en auto: litros de combustible, bencina, peajes y TAG, costo total, por pasajero y por kilómetro.',
    slug: 'calculadora-costo-viaje',
    category: 'vehiculos',
    featured: false,
    phase: 2,
    lastReviewed: '2027-01-02',
    seoTitle: 'Costo de viaje en auto ida y vuelta: bencina y peajes',
    seoDescription: `Calcula bencina y peajes de tu viaje en auto por Chile, de ida o ida y vuelta, con peajes ${ANIO_PEAJES_VIAJE} precargados (Viña, La Serena, Concepción, Pucón, Valdivia, Mendoza).`,
    sources: [
      {
        name: 'CNE — estadísticas de hidrocarburos',
        url: 'https://www.cne.cl/estadisticas/hidrocarburos/',
        note: 'No existe un precio oficial único en bomba; consulta precios promedio en /valor-bencina-hoy e ingresa el valor de tu estación',
      },
      {
        name: 'MOP — peajes y pórticos de concesiones',
        url: 'https://concesiones.mop.gob.cl/peajes-y-porticos/',
        note: `Listado de concesiones. Los peajes ${ANIO_PEAJES_VIAJE} precargados (auto o camioneta) salen del tarifario de cada concesionaria, enlazado a continuación, y se pueden cambiar a mano`,
      },
      ...TARIFARIOS_PEAJES.map(({ label, href }) => ({ name: label, url: href })),
      {
        name: 'MOP Vialidad — distancias entre ciudades',
        url: 'https://vialidad.mop.gob.cl/distancias-ciudades/',
        note: 'Distancias oficiales entre ciudades chilenas para las rutas frecuentes',
      },
    ],
    keywords: [
      'costo viaje en auto',
      'calcular costo viaje en auto ida y vuelta',
      'calcular bencina viaje',
      'cuánto gasto en bencina',
      'peajes santiago viña del mar',
      'peajes santiago la serena concepcion pucon',
      'calculadora viaje peajes',
      'dividir bencina entre pasajeros',
    ],
    inputs: [
      {
        id: 'rutaPreset',
        label: 'Ruta chilena frecuente (opcional)',
        type: 'select',
        required: false,
        defaultValue: 'personalizada',
        options: [
          { value: 'personalizada', label: 'Ruta personalizada (ingreso distancia y peajes)' },
          { value: 'santiago-vina', label: 'Santiago → Viña del Mar (Ruta 68 · 120 km)' },
          { value: 'santiago-la-serena', label: 'Santiago → La Serena (Ruta 5 Norte · 470 km)' },
          {
            value: 'santiago-concepcion',
            label: 'Santiago → Concepción (Ruta 5 Sur / Itata · 500 km)',
          },
          { value: 'santiago-pucon', label: 'Santiago → Pucón (Ruta 5 Sur · 785 km)' },
          { value: 'santiago-valdivia', label: 'Santiago → Valdivia (Ruta 5 Sur · 840 km)' },
          {
            value: 'santiago-mendoza',
            label: 'Santiago → Mendoza (Ruta 57 / Los Libertadores · 354 km)',
          },
        ],
        tooltip: `Precarga distancia MOP Vialidad y peajes troncales referenciales ${ANIO_PEAJES_VIAJE}. Puedes sobrescribir distancia o peajes en cualquier momento.`,
      },
      {
        id: 'horarioPeaje',
        label: 'Horario de peajes (Ruta 68)',
        type: 'select',
        required: false,
        defaultValue: 'normal',
        visibleWhen: { inputId: 'rutaPreset', value: 'santiago-vina' },
        options: [
          {
            value: 'normal',
            label: `Horario normal (${formatCLP(RUTA_VINA.peajesNormalCLP)} ida · Lo Prado + Zapata)`,
          },
          {
            value: 'punta',
            label: `Horario punta (${formatCLP(RUTA_VINA.peajesPuntaCLP)} ida · viernes desde las 17:00, sábado, domingo y feriados largos)`,
          },
        ],
        tooltip: `Aplica a los peajes troncales Lo Prado y Zapata de Ruta 68 (tarifario ${RUTA_VINA.anioPeajes} de la concesionaria, autos y camionetas).`,
      },
      {
        id: 'distanciaKm',
        label: 'Distancia del trayecto (km)',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: 'Ej. 450 (o vacío para usar la ruta)',
        required: false,
        allowZero: true,
        defaultValue: '',
        min: 0,
        tooltip:
          'Obligatoria en ruta personalizada. Si elegiste una ruta precargada, déjala vacía para usar la distancia MOP o escríbela para ajustarla.',
      },
      {
        id: 'rendimientoKmL',
        label: 'Rendimiento del auto (km por litro)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '12,5',
        required: true,
        min: 0,
        tooltip: 'Usa coma para decimales. Revisa el rendimiento real de tu auto en carretera.',
      },
      {
        id: 'precioCombustible',
        label: 'Precio del combustible por litro',
        type: 'number',
        unit: 'CLP',
        placeholder: 'Ej. $1.500 (precio de tu bencinera)',
        required: true,
        min: 0,
        tooltip:
          'Los precios cambian según el ciclo ENAP/MEPCO y por estación. Revisa promedios en /valor-bencina-hoy e ingresa el valor de tu bomba.',
      },
      {
        id: 'peajes',
        label: 'Peajes y TAG del trayecto (solo ida)',
        type: 'number',
        unit: 'CLP',
        placeholder: 'Vacío = peajes de la ruta',
        required: false,
        allowZero: true,
        defaultValue: '',
        min: 0,
        tooltip:
          'Déjalo vacío para usar los peajes referenciales de la ruta elegida, ingresa 0 si evitas peajes, o escribe tu suma exacta; se duplica en ida y vuelta.',
      },
      {
        id: 'pasajeros',
        label: 'Número de pasajeros (incluye conductor)',
        type: 'number',
        unit: 'count',
        placeholder: '1',
        required: false,
        min: 1,
        max: 9,
        defaultValue: 1,
      },
      {
        id: 'idaYVuelta',
        label: '¿Es ida y vuelta?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
    ],
    faq: [
      {
        question: '¿Cómo calculo cuánta bencina gasto en un viaje?',
        answer:
          'Divide los kilómetros por el rendimiento de tu auto para obtener los litros y multiplícalos por el precio por litro. Ejemplo: 450 km ÷ 12,5 km/l = 36 litros; a $1.500 por litro son $54.000.',
      },
      {
        question: '¿Cuánto cuesta ir y volver de Santiago a Viña del Mar en auto?',
        answer: `Unos ${formatCLP(VIAJE_VINA.costoTotal)}: ${formatCLP(VIAJE_VINA.costoCombustible)} en bencina (240 km a 12 km por litro) y ${formatCLP(VIAJE_VINA.costoPeajes)} en los cuatro pasos por Lo Prado y Zapata en horario normal, con tarifas ${RUTA_VINA.anioPeajes}. En horario punta los peajes suben a ${formatCLP(2 * RUTA_VINA.peajesPuntaCLP)} ida y vuelta. La bencina está calculada a ${formatCLP(BENCINA_REFERENCIA.precio)} por litro, el promedio de la 93 en la Región Metropolitana según la CNE al ${BENCINA_REFERENCIA.fecha}.`,
      },
      {
        question: '¿Por qué tengo que ingresar el precio de la bencina?',
        answer:
          'Porque no existe un precio oficial único en bomba: varía cada semana, por comuna y por estación de servicio. La CNE publica estadísticas y precios de referencia, pero el valor real es el de tu bencinera.',
      },
      {
        question: '¿Cómo divido el costo del viaje entre pasajeros?',
        answer:
          'La calculadora divide el costo total (combustible más peajes) por el número de pasajeros, incluido el conductor. Con $66.000 entre 3 personas, cada una paga $22.000.',
      },
      {
        question: '¿Cuánto cuesta viajar en vacaciones o Fiestas Patrias?',
        answer:
          'Depende de la distancia, el rendimiento y el precio del combustible. En temporada alta (verano, Semana Santa, Fiestas Patrias y fin de año) suma los peajes de la ruta y marca ida y vuelta para estimar el viaje completo.',
      },
      {
        question: '¿El cálculo incluye desgaste, mantención o estacionamiento?',
        answer:
          'No. Solo estima combustible, peajes y TAG. El rendimiento real puede cambiar con la carga, el aire acondicionado, la velocidad y el tráfico.',
      },
    ],
  },
  {
    id: 'cuenta-luz',
    name: 'Calculadora Cuenta de Luz (Tarifa BT1)',
    description:
      'Estima tu cuenta de luz según los kWh del mes y tu región, con la tarifa BT1 de la CNE. Incluye cargo fijo, energía e IVA.',
    slug: 'calculadora-cuenta-luz',
    category: 'hogar',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'CNE: precios de electricidad desde enero de 2027',
        url: 'https://www.cne.cl/tarificacion/electrica/precio-nudo-promedio/fijaciones-2027/',
        note: 'Cuenta tipo de 180 kWh por región, tarifa BT1',
      },
      {
        name: 'Enel Distribución: tarifas de suministro',
        url: 'https://www.enel.cl/es/clientes/tarifas-y-regulacion/tarifas.html',
        note: 'Cargo fijo residencial de diciembre de 2026',
      },
    ],
    keywords: [
      'cuenta de luz',
      'tarifa BT1',
      'costo electricidad Chile',
      'consumo kWh',
      'valor del kWh',
      'cargo fijo de la luz',
    ],
    inputs: [
      {
        id: 'consumoKWH',
        label: 'Consumo (kWh)',
        type: 'number',
        unit: 'kWh',
        placeholder: '180',
        required: true,
        min: 0,
        tooltip: 'Los kWh consumidos en el mes. Aparecen en tu boleta.',
      },
      {
        id: 'region',
        label: 'Región',
        type: 'select',
        required: true,
        defaultValue: 'Metropolitana',
        options: REGIONES_LUZ.map((region) => ({ value: region, label: region })),
        tooltip: 'El valor del kWh cambia en cada región.',
      },
      {
        id: 'periodo',
        label: 'Tarifa',
        type: 'select',
        required: true,
        defaultValue: '2027-1',
        options: Object.entries(PERIODOS_LUZ).map(([value, label]) => ({ value, label })),
        tooltip: 'La CNE fija la tarifa cada semestre. La próxima cambia en julio de 2027.',
      },
    ],
    faq: [
      {
        question: '¿Cómo se calcula la cuenta de luz?',
        answer:
          'Se multiplican los kWh del mes por el valor del kWh, se suma el cargo fijo y al total se le agrega el 19% de IVA. Aquí el valor del kWh sale de la cuenta tipo de 180 kWh que la CNE informa para cada región con la tarifa BT1, la residencial más común.',
      },
      {
        question: '¿Cuánto cuesta el kWh en Chile?',
        answer: `Con IVA, cerca de ${valorKwh('2027-1')} en la Región Metropolitana desde enero de 2027 (${valorKwh('2026-2')} hasta diciembre de 2026) y ${valorKwh('2027-1', 'Promedio nacional')} en el promedio del país. Es el valor que sale de la cuenta tipo de la CNE para la tarifa BT1, sin contar el cargo fijo.`,
      },
      {
        question: '¿Cómo calculo el valor del kWh con mi boleta?',
        answer:
          'Resta el cargo fijo al total del mes y divide el resultado por los kWh que consumiste. Antes deja fuera los saldos anteriores, los convenios de pago y los descuentos.',
      },
      {
        question: '¿Cuánto es el cargo fijo de la luz?',
        answer: `Depende de la distribuidora. En Enel es de ${CARGO_FIJO_LUZ_CON_IVA} al mes con IVA, según su tarifa de diciembre de 2026. Se paga aunque el consumo sea de 0 kWh y aparece en una línea aparte de la boleta.`,
      },
      {
        question: '¿Por qué el total puede ser distinto al de mi boleta?',
        answer:
          'La CNE informa un promedio por región, pero cada comuna y cada distribuidora tienen su propia tarifa. Además, la boleta puede sumar saldos anteriores, convenios de pago o intereses, y restar el subsidio eléctrico.',
      },
      {
        question: '¿Cómo calculo los kWh del mes con el medidor?',
        answer:
          'Si tu medidor registra el consumo acumulado en kWh y no se reinició, resta la lectura anterior de la actual. Si tu boleta ya indica el consumo del período, usa ese dato.',
      },
      {
        question: '¿La estimación descuenta el subsidio eléctrico?',
        answer:
          'No. El total incluye energía, cargo fijo e IVA. Si recibes un subsidio, revisa el descuento aplicado por tu distribuidora en la boleta.',
      },
    ],
  },
  // ============================================
  // FASE 3 — 10 Calculadoras Crecimiento
  // ============================================
  {
    id: 'impuesto-herencia',
    name: 'Calculadora Impuesto a la Herencia',
    description:
      'Calcula el impuesto a la herencia que paga cada heredero sobre su asignación líquida: escala progresiva de 1 % a 25 %, exención según parentesco, recargos y rebaja por discapacidad (Ley 16.271).',
    slug: 'calculadora-impuesto-herencia',
    category: 'impuestos',
    featured: false,
    phase: 2,
    lastReviewed: '2026-11-17',
    sources: [
      {
        name: 'BCN — Ley 16.271 sobre impuesto a las herencias, art. 2',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=172986',
        note: 'Texto refundido DFL 1 de 2000 (Justicia): escala en UTA, exenciones de 50 y 5 UTA, recargos de 20 % y 40 %',
      },
      {
        name: 'BCN — Ley 21.210, artículo cuarto N° 2',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1142667',
        note: 'Agrega al art. 2 de la Ley 16.271 la rebaja de 30 % para inscritos en el Registro Nacional de Discapacidad, con tope anual de 8.000 UF',
      },
      {
        name: 'SII — ¿Cómo se calcula el impuesto a la herencia?',
        url: 'https://www.sii.cl/preguntas_frecuentes/herencias/001_160_6164.htm',
        note: 'Tabla equivalente en UTM con deducción fija por tramo',
      },
      {
        name: 'SII — tramos del impuesto a la herencia',
        url: 'https://www.sii.cl/preguntas_frecuentes/herencias/001_160_0332.htm',
      },
    ],
    keywords: [
      'impuesto a la herencia',
      'calcular impuesto herencia',
      'impuesto herencia chile',
      'cuánto se paga de herencia',
      'exención herencia hijos',
      'impuesto herencia hermanos',
      'ley 16.271',
    ],
    inputs: [
      {
        id: 'asignacionLiquida',
        label: 'Tu asignación líquida (lo que recibes tú)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$100.000.000',
        required: true,
        min: 0,
        tooltip:
          'Tu parte de la herencia después de descontar deudas, gastos y bajas generales. El impuesto se calcula por cada heredero, no sobre el total.',
      },
      {
        id: 'parentesco',
        label: 'Tu parentesco con quien falleció',
        type: 'select',
        required: true,
        defaultValue: 'directo',
        options: [
          { value: 'directo', label: 'Cónyuge, conviviente civil, hijo, nieto, padre o abuelo' },
          { value: 'colateral', label: 'Hermano, tío, sobrino o primo (2º a 4º grado)' },
          { value: 'otro', label: 'Otro pariente o sin parentesco' },
        ],
      },
      {
        id: 'discapacidad',
        label: '¿Estás inscrito en el Registro Nacional de Discapacidad?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'valorUTM',
        label: 'UTM del mes del fallecimiento (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: 'Vacío = UTM del mes actual',
        required: false,
        min: 0,
        tooltip:
          'La ley usa la unidad tributaria vigente a la fecha del fallecimiento. Si lo dejas vacío, se usa la UTM del mes actual.',
      },
    ],
    faq: [
      {
        question: '¿Cómo se calcula el impuesto a la herencia?',
        answer:
          'Sobre la asignación líquida de cada heredero, con una escala progresiva en UTA: 1 % hasta 80 UTA, 2,5 % hasta 160, 5 % hasta 320, 7,5 % hasta 480, 10 % hasta 640, 15 % hasta 800, 20 % hasta 1.200 y 25 % sobre esa cifra. Cada tasa se aplica solo a la parte que cae en su tramo.',
      },
      {
        question: '¿Cuánto está exento para los hijos?',
        answer:
          'El cónyuge, el conviviente civil, los hijos y sus descendientes, y los padres y abuelos tienen exentas las primeras 50 UTA de su asignación. Los hermanos, tíos, sobrinos y primos tienen exentas 5 UTA.',
      },
      {
        question: '¿Qué recargo pagan hermanos o personas sin parentesco?',
        answer:
          'El impuesto sube 20 % para parientes colaterales de segundo a cuarto grado (hermanos, tíos, sobrinos, primos) y 40 % para parientes más lejanos o personas sin parentesco, que además no tienen exención.',
      },
      {
        question: '¿Qué UTM se usa?',
        answer:
          'La vigente a la fecha del fallecimiento determina el impuesto en UTM. Al pagar, ese monto se convierte con la UTM del mes de pago.',
      },
      {
        question: '¿Cuál es el plazo para pagar?',
        answer:
          'Dentro de dos años desde el fallecimiento, declarando y pagando al mismo tiempo (Ley 16.271, art. 50). Cada heredero declara y paga el impuesto de su propia asignación, aunque cualquiera de ellos puede pagar el de todos.',
      },
    ],
  },
  {
    id: 'impuesto-segunda-categoria',
    name: 'Impuesto Segunda Categoría 2027',
    description:
      'Calcula tu impuesto de segunda categoría 2027 según sueldo mensual y tramo progresivo. Incluye los tramos del SII vigentes y la UTM de enero de 2027 ($73.239).',
    slug: 'calculadora-impuesto-segunda-categoria',
    category: 'impuestos',
    featured: false,
    phase: 3,
    lastReviewed: '2027-01-01',
    sources: [
      {
        name: 'SII — Impuesto Único 2026',
        url: 'https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2026.htm',
        note: 'Tablas mensuales de 2026',
      },
      {
        name: 'SII — Impuesto Único 2027',
        url: VERIFICACION_VALORES.impuestoUnico.fuente,
        note: 'Tablas mensuales vigentes',
      },
      {
        name: 'BCN — Ley sobre Impuesto a la Renta',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=6368',
        note: 'DL 824 vigente',
      },
    ],
    keywords: [
      'impuesto segunda categoría',
      'retención impuesto',
      'tramos impuesto Chile',
      'impuesto sueldo 2027',
    ],
    inputs: [
      {
        id: 'sueldoBrutoMensual',
        label: 'Sueldo Bruto Mensual',
        type: 'number',
        placeholder: '$800.000',
        required: true,
        min: 0,
        tooltip:
          'Sueldo imponible mensual antes de descuentos. La calculadora descuenta AFP (Habitat 11,27%), salud (Fonasa 7%) y cesantía (0,6%) y aplica la tabla mensual del SII sobre ese resultado.',
      },
      {
        id: 'mesesTrabajados',
        label: 'Meses Trabajados',
        type: 'number',
        placeholder: '12',
        required: false,
        min: 1,
        max: 12,
        defaultValue: 12,
        tooltip:
          'Meses con ingresos en el año. Si trabajaste menos de 12 meses, el impuesto es menor.',
      },
    ],
    faq: [
      {
        question: '¿Qué es el impuesto de segunda categoría?',
        answer:
          'Es el impuesto que pagan mensualmente los trabajadores dependientes sobre sus remuneraciones. Se calcula con tramos progresivos desde 0% hasta 40% sobre la renta líquida imponible mensual (sueldo imponible menos AFP, salud y seguro de cesantía) expresada en UTM del mes.',
      },
      {
        question: '¿Cuáles son los tramos del impuesto?',
        answer: `Tramos mensuales vigentes en 2027 (mismos factores y rebajas en UTM que 2026): 0% hasta 13,5 UTM, 4% de 13,5 a 30 UTM, 8% de 30 a 50 UTM, 13,5% de 50 a 70 UTM, 23% de 70 a 90 UTM, 30,4% de 90 a 120 UTM, 35% de 120 a 310 UTM y 40% sobre 310 UTM. Con la UTM de enero de 2027 (${formatCLP(UTM_ENERO_2027)}), el tramo exento llega a ${formatCLP2(13.5 * UTM_ENERO_2027)} (SII).`,
      },
      {
        question: '¿Cómo se calcula el impuesto mensual?',
        answer:
          'El empleador lo retiene cada mes: al sueldo imponible le resta AFP, salud y cesantía, expresa el resultado en UTM del mes y aplica factor y rebaja del tramo. Con AFP Habitat, Fonasa y contrato indefinido, $800.000 brutos dejan una base de $649.040 (8,9 UTM en enero de 2027, aproximadamente), exenta. Con $2.000.000 brutos la base es $1.622.600 (unas 22,2 UTM), en el tramo de 4%.',
      },
      {
        question: '¿El impuesto se devuelve?',
        answer:
          'En la Operación Renta (abril), se calcula el impuesto real anual. Si te retuvieron de más, el SII devuelve. Si retuvieron de menos, debes pagar. Los independientes hacen este proceso anualmente.',
      },
      {
        question: '¿Qué es la UTA?',
        answer:
          'La UTA (Unidad Tributaria Anual) equivale a 12 veces la UTM y se usa para expresar los tramos anuales del impuesto. Los tramos mensuales del impuesto único se expresan en UTM del mes.',
      },
    ],
  },
  {
    id: 'ppm',
    name: 'PPM (Pagos Provisionales Mensuales)',
    description:
      'Estima el PPM anual y su promedio mensual sobre ingresos brutos sin IVA, según actividad y tasas de referencia, e incluye la rebaja transitoria del régimen 14 A para enero–marzo de 2027.',
    slug: 'calculadora-ppm',
    category: 'impuestos',
    featured: false,
    phase: 3,
    lastReviewed: '2027-01-01',
    sources: [
      {
        name: 'BCN / Ley Chile — Ley 21.850',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1229250',
        note: 'Art. séptimo transitorio: PPM 14 A con rebaja de 5,56% en enero–marzo 2027 y recálculo con IDPC 25,5% desde abril 2027',
      },
      {
        name: 'SII — base imponible de PPM',
        url: 'https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1908.htm',
        note: 'Ingresos brutos sin IVA declarados en F29',
      },
      {
        name: 'SII — guía Formulario 29',
        url: 'https://www.sii.cl/pagina/iva/guia_f29.htm',
        note: 'Declaración mensual de IVA y PPM',
      },
      {
        name: 'SII — plazos del Formulario 29',
        url: 'https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1060.htm',
        note: 'Plazo general del día 12 y extensión al día 20 con requisitos',
      },
    ],
    keywords: [
      'PPM',
      'pagos provisionales mensuales',
      'PPM independientes',
      'retención mensual Chile',
      'PPM 14 A 2027',
    ],
    inputs: [
      {
        id: 'ingresosBrutosAnuales',
        label: 'Ingresos Brutos Anuales',
        type: 'number',
        placeholder: '$12.000.000',
        required: true,
        min: 0,
        tooltip:
          'Ingresos brutos anuales sin IVA del período que quieres estimar. El resultado mensual es el PPM anual dividido por 12.',
      },
      {
        id: 'actividad',
        label: 'Actividad',
        type: 'select',
        required: true,
        options: [
          {
            value: 'profesional',
            label: `Profesional (${tasaHonorarios(getRetencionHonorarios())})`,
          },
          { value: 'comercio', label: 'Comercio (1%)' },
          { value: 'transporte', label: 'Transporte (0,3%)' },
          { value: 'construccion', label: 'Construcción (0,2%)' },
        ],
        tooltip:
          'La estimación usa la tasa vigente del calendario de honorarios para profesionales; comercio 1%, transporte 0,3% y construcción 0,2% como referencias. Confirma tu tasa aplicable en el SII.',
      },
      {
        id: 'regimen',
        label: 'Régimen de cálculo',
        type: 'select',
        required: true,
        defaultValue: 'referencia',
        options: [
          { value: 'referencia', label: 'Tasas de referencia por actividad' },
          { value: '14a_ene_mar_2027', label: 'Régimen 14 A · enero–marzo 2027 (rebaja 5,56%)' },
          { value: '14a_desde_abril_2027', label: 'Régimen 14 A · desde abril 2027 (tasa F29)' },
        ],
        tooltip:
          'Para contribuyentes del régimen 14 A, la Ley 21.850 rebaja 5,56% la tasa PPM de diciembre de 2026 en enero–marzo de 2027; desde abril de 2027 el SII recalcula la tasa con el IDPC de 25,5%.',
      },
      {
        id: 'tasaDiciembre2026',
        label: 'Tasa PPM de diciembre de 2026 (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '1',
        required: false,
        min: 0,
        defaultValue: 1,
        visibleWhen: { inputId: 'regimen', value: '14a_ene_mar_2027' },
        tooltip:
          'Tasa mensual que aparece en tu propuesta F29 de diciembre de 2026. El 1% es solo un ejemplo de comercio: reemplázala por tu tasa real.',
      },
      {
        id: 'tasaRecalculadaF29',
        label: 'Tasa PPM recalculada por el SII (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '1',
        required: false,
        min: 0,
        defaultValue: 1,
        visibleWhen: { inputId: 'regimen', value: '14a_desde_abril_2027' },
        tooltip:
          'Tasa que resulta del recálculo con el IDPC de 25,5% desde abril de 2027. Confírmala en tu propuesta del F29 antes de declarar.',
      },
    ],
    faq: [
      {
        question: '¿Qué son los PPM?',
        answer:
          'Los Pagos Provisionales Mensuales (PPM) son anticipos del impuesto anual a la renta, declarados y pagados mediante Formulario 29. Esta calculadora estima el PPM anual sobre ingresos brutos sin IVA y muestra su promedio mensual, sin deducir gastos. Usa el calendario de honorarios vigente para profesionales y tasas de referencia de 1% para comercio, 0,3% para transporte y 0,2% para construcción. Verifica tu tasa aplicable en el SII.',
      },
      {
        question: '¿Cómo cambia el PPM del régimen 14 A en 2027?',
        answer:
          'La Ley 21.850 (art. séptimo transitorio) rebaja 5,56% la tasa de PPM de diciembre de 2026 para los meses de enero a marzo de 2027 en el régimen 14 A. Desde abril de 2027 el SII recalcula la tasa con el Impuesto de Primera Categoría de 25,5%. La tasa definitiva siempre se verifica en tu propuesta F29 del SII. Puedes estimar el IDPC en la calculadora de Impuesto de Primera Categoría.',
      },
      {
        question: '¿Cómo se calcula el PPM?',
        answer:
          'La calculadora multiplica los ingresos brutos anuales sin IVA por la tasa de la actividad y redondea a pesos. Luego divide el PPM anual por 12 y redondea el promedio mensual. Por ejemplo, comercio con $24.000.000 anuales al 1% da $240.000 de PPM anual y $20.000 de promedio mensual. No determina la obligación exacta de cada mes.',
      },
      {
        question: '¿Cuándo se paga el PPM?',
        answer:
          'El PPM se declara y paga mediante Formulario 29. El plazo general es hasta el día 12 del mes siguiente al período declarado; llega al día 20 para facturadores electrónicos que declaran y pagan en sii.cl y para emisores de boletas de honorarios electrónicas que cumplen esos requisitos. Hay prórrogas por días inhábiles: consulta el calendario del SII para el vencimiento exacto.',
      },
      {
        question: '¿Puedo variar el PPM?',
        answer:
          'Sí. Si estimas que tu renta anual será menor, puedes solicitar al SII una variación del PPM. Debes fundamentar con antecedentes. El SII acepta o rechaza la solicitud.',
      },
      {
        question: '¿Qué pasa si no pago el PPM?',
        answer:
          'El no pago genera intereses y multas. Además, en la Operación Renta tendrás que pagar todo el impuesto de una vez sin los abonos mensuales. Puede haber sanciones por evasión.',
      },
    ],
  },
  {
    id: 'impuesto-primera-categoria',
    name: 'Impuesto de Primera Categoría 2027',
    description:
      'Calcula el Impuesto de Primera Categoría (IDPC) sobre la RLI o utilidad tributaria según régimen 14 A o Pro Pyme 14 D N.º 3 y año comercial 2026–2029, con el efecto de la rebaja transitoria de PPM.',
    slug: 'calculadora-impuesto-primera-categoria',
    category: 'impuestos',
    featured: false,
    phase: 2,
    lastReviewed: '2027-01-01',
    sources: [
      {
        name: 'BCN / Ley Chile — Ley 21.850',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1229250',
        note: 'Art. sexto transitorio: tasas IDPC 14 A 2026–2029; art. séptimo transitorio: rebaja de PPM 14 A (5,56 % ene–mar 2027; 5,88 % 2028; 4,17 % 2029)',
      },
      {
        name: 'Diario Oficial — Ley 21.866 (24-12-2026)',
        url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf',
        note: 'Art. 87: modificaciones a la Ley 21.850; calendario de tasas y PPM',
      },
    ],
    keywords: [
      'impuesto primera categoría 2027',
      'tasa IDPC 2027',
      'PPM 14 A 2027',
      'impuesto empresas Chile 2027',
      'Pro Pyme 14 D N.º 3 tasa',
      'calendario impuesto empresas 2026 2029',
    ],
    inputs: [
      {
        id: 'rli',
        label: 'RLI o utilidad tributaria anual (CLP)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$50.000.000',
        required: true,
        min: 0,
        tooltip:
          'Renta líquida imponible (14 A) o utilidad tributaria según las reglas del régimen. No descuenta créditos ni PPM: estima el impuesto base.',
      },
      {
        id: 'regimen',
        label: 'Régimen tributario',
        type: 'select',
        required: true,
        defaultValue: '14a',
        options: [
          { value: '14a', label: '14 A — Régimen General (semi integrado)' },
          { value: '14d3', label: '14 D N.º 3 — Pro Pyme (transparente)' },
        ],
        tooltip:
          'Tasas 14 A: 27 % (2026), 25,5 % (2027), 24 % (2028) y 23 % (desde 2029). Pro Pyme 14 D N.º 3: 12,5 % (2026–2027), 15 % (2028) y 23 % (desde 2029).',
      },
      {
        id: 'anioComercial',
        label: 'Año comercial',
        type: 'select',
        required: true,
        defaultValue: '2027',
        options: [
          { value: '2026', label: 'Año comercial 2026 (se declara en abril de 2027)' },
          { value: '2027', label: 'Año comercial 2027 (se declara en abril de 2028)' },
          { value: '2028', label: 'Año comercial 2028 (se declara en abril de 2029)' },
          { value: '2029', label: 'Año comercial 2029 (desde 2029)' },
        ],
      },
      {
        id: 'ppmDiciembreAnterior',
        label: 'PPM mensual de diciembre del año anterior (opcional, CLP)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.000.000',
        required: false,
        min: 0,
        tooltip:
          'Solo régimen 14 A desde 2027: estima cuánto queda tu PPM de enero a marzo tras la rebaja transitoria de la Ley 21.850.',
      },
    ],
    faq: [
      {
        question: '¿Qué tasa de Primera Categoría paga el régimen 14 A en 2027?',
        answer:
          'Las rentas del año comercial 2027 tributan al 25,5 % en el régimen general 14 A. El calendario de la Ley 21.850 fija 27 % para 2026, 25,5 % para 2027, 24 % para 2028 y 23 % desde el año comercial 2029. La Operación Renta de abril de 2027 todavía declara las rentas de 2026 al 27 %.',
      },
      {
        question: '¿Qué tasa usa el Pro Pyme 14 D N.º 3?',
        answer:
          'El régimen Pro Pyme transparente del 14 D N.º 3 paga 12,5 % en los años comerciales 2026 y 2027, 15 % en 2028 y 23 % desde 2029, según la Ley 21.850 y la Ley 21.755.',
      },
      {
        question: '¿Cómo baja el PPM en 2027?',
        answer:
          'Para contribuyentes del 14 A, la Ley 21.850 (art. séptimo transitorio) rebaja 5,56 % la tasa de PPM de diciembre de 2026 durante enero, febrero y marzo de 2027. Desde abril de 2027 la tasa se recalcula con el impuesto de 25,5 %. En 2028 la rebaja es 5,88 % (ene–mar) y en 2029, 4,17 %.',
      },
      {
        question: '¿La Operación Renta de abril de 2027 usa la tasa de 25,5 %?',
        answer:
          'No. La Operación Renta de abril de 2027 declara el año comercial 2026: 27 % en 14 A y 12,5 % en 14 D N.º 3. La tasa de 25,5 % (14 A) rige para las rentas del año comercial 2027, que se declaran en abril de 2028.',
      },
      {
        question: '¿Este resultado es el impuesto definitivo?',
        answer:
          'Es una estimación del IDPC sobre la RLI o utilidad tributaria ingresada. No descuenta PPM ya pagados, créditos, pérdidas de arrastre ni otras rebajas, y no reemplaza el cálculo del SII ni la declaración del Formulario 22.',
      },
    ],
  },
  {
    id: 'densidad-oguc',
    name: 'Densidad y Estacionamientos OGUC (D.S. 68)',
    description:
      'Estima viviendas y población máximas según la densidad del plan regulador y el coeficiente 2,8 o 1,4 de la OGUC (D.S. 68 de 2026), con la rebaja de estacionamientos de hasta 50 %.',
    slug: 'calculadora-densidad-oguc',
    category: 'vivienda',
    featured: false,
    phase: 2,
    lastReviewed: '2027-01-01',
    sources: [
      {
        name: 'Diario Oficial — D.S. N.º 68 de 2026 (MINVU)',
        url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/10/02/44564-B/01/2882089.pdf',
        note: 'Modifica OGUC: arts. 2.1.22 (densidad 2,8 / 1,4), 2.4.1 (rebaja hasta 50% de estacionamientos), 2.6.4 (conjunto armónico desde 2.500 m²) y transitorio (2 años, ≤20% superficie)',
      },
      {
        name: 'BCN / Ley Chile — D.S. N.º 68 de 2026',
        url: 'https://nuevo.leychile.cl/navegar?idNorma=1228860&idParte=10612518&idVersion=2026-10-02',
        note: 'Texto de la modificación a la Ordenanza General de Urbanismo y Construcciones, vigente desde el 02-10-2026',
      },
    ],
    keywords: [
      'calculadora densidad OGUC',
      'decreto 68 oguc',
      'densidad 2,8 habitantes por vivienda',
      'rebaja estacionamientos 50%',
      'conjunto armónico 2.500 m²',
      'densidad plan regulador viviendas por hectárea',
    ],
    inputs: [
      {
        id: 'superficieM2',
        label: 'Superficie del predio (m²)',
        type: 'number',
        unit: 'm2',
        placeholder: '1.000',
        required: true,
        min: 0,
      },
      {
        id: 'densidadNorma',
        label: 'Densidad máxima del PRC',
        type: 'number',
        placeholder: '100',
        required: true,
        min: 0,
        tooltip:
          'Valor de densidad que fija el plan regulador comunal. Si el instrumento la expresa en viviendas por hectárea, la OGUC la multiplica por 4 antes de aplicar el coeficiente.',
      },
      {
        id: 'unidadDensidad',
        label: 'Unidad de la densidad del PRC',
        type: 'select',
        required: true,
        defaultValue: 'viv_ha',
        options: [
          { value: 'viv_ha', label: 'Viviendas por hectárea (viv/ha)' },
          { value: 'hab_ha', label: 'Habitantes por hectárea (hab/ha)' },
        ],
      },
      {
        id: 'proximidad',
        label: 'Condición de proximidad a transporte o vías',
        type: 'select',
        required: true,
        defaultValue: 'ninguna',
        options: [
          { value: 'ninguna', label: 'Sin condición de proximidad (coeficiente 2,8)' },
          {
            value: 'transporte_600m',
            label: 'A 600 m peatonales de estación de metro, tren o teleférico (coef. 1,4)',
          },
          {
            value: 'via_expresa',
            label: 'Franja de 200 m a cada costado del eje de vía expresa (coef. 1,4)',
          },
          {
            value: 'via_troncal',
            label: 'Franja de 100 m a cada costado del eje de vía troncal (coef. 1,4)',
          },
        ],
        tooltip:
          'La condición de 1,4 exige estar a no más de 600 m peatonales de estación existente o proyectada con contrato, o dentro de la franja de 200 m por costado en vía expresa (400 m totales) o 100 m por costado en troncal (200 m totales).',
      },
      {
        id: 'estacionamientosPRC',
        label: 'Estacionamientos exigidos por el PRC (opcional)',
        type: 'number',
        unit: 'count',
        placeholder: '10',
        required: false,
        min: 0,
        tooltip:
          'Si hay condición de proximidad, la dotación exigida puede rebajarse hasta la mitad (50%); se excluyen los condominios de vivienda de interés público.',
      },
    ],
    faq: [
      {
        question: '¿Qué cambió con el D.S. N.º 68 de 2026?',
        answer:
          'La OGUC pasó de un coeficiente general de 4 a 2,8 habitantes por vivienda y fijó un coeficiente de 1,4 para proyectos próximos a transporte o ciertas vías. También permite rebajar hasta 50 % la dotación de estacionamientos exigida por el PRC, amplía el conjunto armónico desde 2.500 m² y establece una transición de dos años para permisos previos con aumento de superficie edificada de hasta 20 %.',
      },
      {
        question: '¿Cuándo se aplica el coeficiente de 1,4?',
        answer:
          'Cuando el proyecto se emplaza a no más de 600 metros de recorrido peatonal de una estación de metro, tren, teleférico o similar existente o proyectada con contrato de construcción o concesión adjudicado; dentro de una franja de 400 m totales (200 m a cada costado del eje) de una vía expresa; o dentro de una franja de 200 m totales (100 m a cada costado) de una vía troncal. Si no cumple, aplica 2,8.',
      },
      {
        question: '¿Cómo se aplica si mi plan regulador fija viviendas por hectárea?',
        answer:
          'La OGUC ordena multiplicar la densidad del PRC por 4 para convertirla a habitantes por hectárea antes de aplicar el coeficiente. Luego, las viviendas máximas resultan de dividir esa densidad convertida por 2,8 o 1,4. Si el PRC ya la expresa en habitantes por hectárea, no se multiplica.',
      },
      {
        question: '¿Puedo rebajar los estacionamientos?',
        answer:
          'Los proyectos de vivienda o de equipamiento clase servicio que cumplen alguna de las condiciones de proximidad del art. 2.1.22 pueden rebajar hasta la mitad la dotación exigida por el instrumento de planificación territorial (art. 2.4.1 OGUC). Se excluyen los condominios de vivienda de interés público, que deben cumplir el art. 60 de la Ley 21.442.',
      },
      {
        question: '¿Este resultado autoriza mi proyecto?',
        answer:
          'No. Es una estimación referencial: la aplicación depende del plan regulador comunal, del certificado de informaciones previas y de la Dirección de Obras Municipales (DOM). No reemplaza el permiso de edificación ni la revisión técnica del proyecto.',
      },
    ],
  },
  {
    id: 'subsidio-agua',
    name: 'Subsidio Agua Potable',
    description:
      'Estima el subsidio según tu cuenta, porcentaje asignado y tope oficial. El resultado real aparece en la boleta.',
    slug: 'calculadora-subsidio-agua',
    category: 'hogar',
    noIndex: true,
    featured: false,
    phase: 3,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'ChileAtiende — Subsidio al agua',
        url: 'https://www.chileatiende.gob.cl/fichas/51314-subsidio-al-pago-de-consumo-de-agua-potable-y-servicio-de-alcantarillado',
        note: 'Cobertura de 25% a 85%, tope de 13 m³ y régimen especial',
      },
      {
        name: 'BCN — Ley 18.778',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=30157',
        note: 'Subsidio al consumo de agua potable y alcantarillado',
      },
    ],
    keywords: ['subsidio agua potable', 'descuento agua', 'subsidio servicios básicos Chile'],
    inputs: [
      {
        id: 'consumoM3',
        label: 'Consumo Mensual (m³)',
        type: 'number',
        unit: 'm3',
        placeholder: '15',
        required: true,
        min: 0,
      },
      {
        id: 'numeroPersonas',
        label: 'Personas en el Hogar',
        type: 'number',
        placeholder: '4',
        required: true,
        min: 1,
      },
      {
        id: 'montoCuenta',
        label: 'Total de la cuenta antes del subsidio',
        type: 'number',
        placeholder: '$25.000',
        required: true,
        min: 0,
      },
      {
        id: 'porcentajeAsignado',
        label: 'Porcentaje asignado (%)',
        type: 'number',
        placeholder: '50',
        required: true,
        min: 25,
        max: 85,
        tooltip:
          'Revisa la resolución municipal o tu boleta. En el régimen general varía entre 25% y 85%.',
      },
      {
        id: 'seguridadesYOportunidades',
        label: '¿Participas en Seguridades y Oportunidades?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
    ],
    faq: [
      {
        question: '¿Cómo funciona el subsidio al agua?',
        answer:
          'Se postula en la municipalidad del domicilio. El régimen general cubre entre 25% y 85% del valor hasta un consumo máximo de 13 m³; el porcentaje depende de la evaluación socioeconómica. No existen tres porcentajes nacionales fijos.',
      },
      {
        question: '¿Qué cambia para Seguridades y Oportunidades?',
        answer:
          'Los hogares participantes obtienen una cobertura de 100% para los primeros 15 m³ registrados en la cuenta. La herramienta aplica ese régimen especial cuando marcas la opción correspondiente.',
      },
    ],
  },
  {
    id: 'cotizacion-independientes',
    name: 'Cotización Independientes (Ley 21.133)',
    description:
      'Calcula tus cotizaciones previsionales como trabajador independiente: AFP, salud y SIS.',
    slug: 'calculadora-cotizacion-independientes',
    category: 'pension',
    noIndex: true,
    featured: false,
    phase: 3,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'Superintendencia de Pensiones — afiliados y cotizantes',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9772.html',
        note: 'Cotizaciones obligatorias e instrumentos previsionales',
      },
      {
        name: 'SII — boletas y cotizaciones',
        url: 'https://www.sii.cl/destacados/boletas_honorarios/',
        note: 'Retenciones y cotizaciones de independientes',
      },
      {
        name: 'SII — Guía Práctica de Declaración de Renta 2026',
        url: 'https://www.sii.cl/servicios_online/renta/guia_practica_renta_2026.pdf',
        note: 'SIS 1,5% de la base imponible de cotizaciones (AT2026)',
      },
      {
        name: 'SII — ejemplo de cálculo previsional Operación Renta 2025',
        url: 'https://www.sii.cl/destacados/renta/2025/ejemplo_pamela_cotizaciones_2025.pdf',
        note: 'SIS 1,50% sobre la base imponible (AT2025)',
      },
    ],
    keywords: [
      'cotización independientes',
      'Ley 21.133',
      'cotización AFP independiente',
      'base imponible 80%',
    ],
    inputs: [
      {
        id: 'rentaBrutaMensual',
        label: 'Renta Bruta Mensual',
        type: 'number',
        placeholder: '$800.000',
        required: true,
        min: 0,
      },
      {
        id: 'afp',
        label: 'AFP',
        type: 'select',
        required: true,
        options: [
          { value: 'capital', label: 'Capital' },
          { value: 'cuprum', label: 'Cuprum' },
          { value: 'habitat', label: 'Habitat' },
          { value: 'modelo', label: 'Modelo' },
          { value: 'planvital', label: 'PlanVital' },
          { value: 'provida', label: 'ProVida' },
          { value: 'uno', label: 'Uno' },
        ],
      },
      {
        id: 'salud',
        label: 'Sistema de Salud',
        type: 'select',
        required: true,
        options: [
          { value: 'fonasa', label: 'FONASA' },
          { value: 'isapre', label: 'Isapre' },
        ],
      },
    ],
    faq: [
      {
        question: '¿Cuánto cotiza un independiente?',
        answer:
          'Los independientes cotizan sobre el 80% de su renta bruta, con tope imponible: AFP (10% + comisión), salud (7%), seguro de accidentes y SIS. El SIS se calcula sobre la base imponible con la tasa que aplica el SII en la Operación Renta: 1,50% en 2025 y 2026; la calculadora usa la última tasa publicada.',
      },
    ],
  },
  {
    id: 'propina-legal',
    name: 'Calculadora Propina Legal (10%)',
    description:
      'Calcula o extrae la propina del 10%. Ideal para dividir cuentas en restaurantes chilenos.',
    slug: 'calculadora-propina-legal',
    category: 'servicios',
    noIndex: true,
    featured: false,
    phase: 3,
    lastReviewed: '2026-07-04',
    sources: [
      {
        name: 'BCN — Ley 20.918',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1090828',
        note: 'Propina sugerida y derecho del trabajador',
      },
    ],
    keywords: ['propina 10%', 'calculadora propina', 'propina restaurante Chile', 'dividir cuenta'],
    inputs: [
      {
        id: 'montoConsumo',
        label: 'Monto',
        type: 'number',
        placeholder: '$25.000',
        required: true,
        min: 0,
      },
      {
        id: 'incluyePropina',
        label: '¿El monto incluye propina?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'porcentajePropina',
        label: 'Porcentaje de Propina (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '10',
        required: false,
        min: 0,
        max: 50,
        defaultValue: 10,
      },
    ],
    faq: [
      {
        question: '¿Es obligatoria la propina del 10%?',
        answer:
          'La propina del 10% es voluntaria según la ley chilena. Sin embargo, es una costumbre muy arraigada. El código del trabajo la menciona como un derecho del trabajador de establecimientos que la incluyan en la cuenta.',
      },
    ],
  },
  {
    id: 'gastos-comunes',
    name: 'Calculadora Gastos Comunes',
    description:
      'Calcula tu gasto común del mes con el total del condominio, el prorrateo de tu unidad, el fondo de reserva y tus consumos propios.',
    slug: 'calculadora-gastos-comunes',
    category: 'hogar',
    noIndex: true,
    featured: false,
    phase: 3,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'BCN — Ley 21.442',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1174663',
        note: 'Copropiedad inmobiliaria: prorrateo (arts. 3 y 6) y fondo de reserva (art. 39)',
      },
      {
        name: 'ComunidadFeliz: estudio de gasto común en la Región Metropolitana 2024–2026',
        url: 'https://www.comunidadfeliz.cl/estudio-gasto-comun-rm-2024-2026',
        note: 'Promedio de mercado por comuna; no es una fuente oficial',
      },
    ],
    keywords: ['gastos comunes', 'prorrateo gastos comunes', 'fondo de reserva', 'condominio Chile'],
    inputs: [
      {
        id: 'gastoComunTotal',
        label: 'Gasto común total del condominio',
        type: 'number',
        unit: 'CLP',
        placeholder: '18.000.000',
        required: true,
        min: 0,
        tooltip: 'La suma de los gastos comunes del mes. Aparece en el aviso de cobro.',
      },
      {
        id: 'prorrateo',
        label: 'Prorrateo de tu unidad (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '0,85',
        required: true,
        min: 0,
        max: 100,
        tooltip:
          'Está en el reglamento de copropiedad y en el aviso de cobro. Si la bodega o el estacionamiento van aparte, súmalos.',
      },
      {
        id: 'fondoReserva',
        label: 'Fondo de reserva (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '5',
        defaultValue: 5,
        required: false,
        min: 0,
        max: 100,
        tooltip: 'Recargo sobre el gasto común. La ley pide al menos 5%.',
      },
      {
        id: 'consumosPropios',
        label: 'Consumos propios',
        type: 'number',
        unit: 'CLP',
        placeholder: '25.000',
        required: false,
        min: 0,
        tooltip: 'Agua caliente, calefacción u otros consumos que te cobra la administración.',
      },
    ],
    faq: [
      {
        question: '¿Cómo se calculan los gastos comunes?',
        answer:
          'Se multiplica el gasto común total del condominio por el prorrateo de tu unidad. A ese monto se le suma el fondo de reserva, de al menos 5%, y los consumos propios que cobre la administración, como el agua caliente o la calefacción.',
      },
      {
        question: '¿Qué es el prorrateo y quién lo fija?',
        answer:
          'Es el porcentaje que te corresponde en los bienes comunes. Lo fija el reglamento de copropiedad según el avalúo fiscal de cada unidad (Ley 21.442, artículo 3). Pagas en esa proporción, salvo que el reglamento establezca otra forma.',
      },
      {
        question: '¿Cuánto se paga de gasto común en promedio?',
        answer:
          'En la Región Metropolitana, $156.645 al mes entre enero y octubre de 2026, según un estudio de ComunidadFeliz en 23 comunas. El promedio va de $61.302 en San Bernardo a $365.312 en Vitacura. Es un dato de mercado, no una cifra oficial.',
      },
      {
        question: '¿Paga el dueño o el arrendatario?',
        answer:
          'Ante el condominio responde el dueño: la deuda sigue siempre a la propiedad (Ley 21.442, artículo 6). El contrato de arriendo puede acordar que la pague el arrendatario.',
      },
    ],
  },
  {
    id: 'conversor-divisas',
    name: 'Conversor Dólar / Euro a CLP',
    description:
      'Convierte entre dólares americanos, euros y pesos chilenos con tasas aproximadas actualizadas.',
    slug: 'calculadora-conversor-divisas',
    category: 'conversiones',
    noIndex: false,
    featured: false,
    phase: 3,
    lastReviewed: '2026-07-04',
    sources: [
      {
        name: 'BCCh — Dólar observado',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_031_PARIDADES?idSerie=F073.TCO.PRE.Z.D',
        note: 'Serie F073.TCO.PRE.Z.D (dólar observado)',
      },
      {
        name: 'BCCh — Euro observado',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.EUR.N.O.D',
        note: 'Serie F072.CLP.EUR.N.O.D (paridad EUR/CLP)',
      },
    ],
    keywords: ['dólar a peso', 'euro a peso', 'conversor divisas Chile', 'USD CLP', 'EUR CLP'],
    inputs: [
      { id: 'monto', label: 'Monto', type: 'number', placeholder: '100', required: true, min: 0 },
      {
        id: 'moneda',
        label: 'Moneda',
        type: 'select',
        required: true,
        options: [
          { value: 'usd', label: 'Dólar Americano (USD)' },
          { value: 'eur', label: 'Euro (EUR)' },
        ],
      },
      {
        id: 'direccion',
        label: 'Conversión',
        type: 'select',
        required: true,
        options: [
          { value: 'a_clp', label: 'Divisa → CLP' },
          { value: 'desde_clp', label: 'CLP → Divisa' },
        ],
      },
    ],
    faq: [
      {
        question: '¿Cuánto vale el dólar hoy?',
        answer:
          'El valor del dólar cambia cada día hábil. El observado vigente aparece al inicio de esta página con su fecha y fuente; para el valor oficial consulta el Banco Central de Chile.',
      },
    ],
  },

  {
    id: 'peso-argentino-clp',
    name: 'Peso argentino a chileno',
    description:
      'Convierte pesos argentinos a pesos chilenos (y al revés) con el tipo de cambio nominal diario del Banco Central de Chile (serie F072.CLP.ARS.N.O.D, referencial).',
    slug: 'peso-argentino-a-chileno',
    category: 'conversiones',
    featured: true,
    phase: 1,
    lastReviewed: '2026-11-09',
    sources: [
      {
        name: 'BCCh — Tipo de cambio nominal peso argentino',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.ARS.N.O.D',
        note: 'Serie F072.CLP.ARS.N.O.D (CLP por 1 ARS), carácter referencial',
      },
      {
        name: 'BCCh — Tipos de cambios y paridades',
        url: 'https://www.bcentral.cl/web/banco-central/areas/estadisticas/tipos-de-cambios-y-paridades',
        note: 'Hub de tipos de cambio y paridades',
      },
    ],
    keywords: [
      'peso argentino a chileno',
      'peso argentino a pesos chilenos',
      '1000 pesos argentinos a pesos chilenos',
      'peso chileno a argentino',
      'convertir peso argentino',
    ],
    inputs: [
      { id: 'monto', label: 'Monto', type: 'number', placeholder: '1000', required: true, min: 0 },
      {
        id: 'direccion',
        label: 'Conversión',
        type: 'select',
        required: true,
        options: [
          { value: 'ars_a_clp', label: 'Pesos argentinos → CLP' },
          { value: 'clp_a_ars', label: 'CLP → pesos argentinos' },
        ],
      },
    ],
    seoTitle: 'Peso argentino a chileno: tipo de cambio BCCh',
    seoDescription:
      'Convierte pesos argentinos a CLP con el tipo de cambio nominal diario del Banco Central (serie F072.CLP.ARS.N.O.D). Bidireccional y con ejemplos.',
    faq: [
      {
        question: '¿Cuántos pesos chilenos es 1 peso argentino?',
        answer:
          'El valor cambia cada día hábil. Usamos la serie F072.CLP.ARS.N.O.D del Banco Central (referencial). Si la fuente del snapshot es de respaldo o la observación tiene más de 3 días hábiles, se muestra como valor referencial de esa fecha, no como el de hoy.',
      },
      {
        question: '¿Cuánto es 1.000 pesos argentinos en Chile?',
        answer:
          'Multiplica 1.000 por el tipo de cambio nominal del BCCh (CLP por 1 ARS) mostrado en el resultado. Si la fuente es de respaldo o la observación tiene más de 3 días hábiles, se etiqueta como valor referencial de esa fecha, no como «hoy».',
      },
      {
        question: '¿La tasa del Banco Central es la de las casas de cambio?',
        answer:
          'No necesariamente. El BCCh publica un tipo de cambio nominal referencial. Las casas de cambio y bancos pueden cotizar otro precio de compra/venta.',
      },
      {
        question: '¿Puedo convertir de pesos chilenos a argentinos?',
        answer:
          'Sí. Elige la dirección «CLP → pesos argentinos» e ingresa el monto en pesos chilenos.',
      },
    ],
  },

  {
    id: 'compras-internacionales',
    name: 'Impuestos por compras internacionales',
    description:
      'Calcula el IVA y el arancel de tus compras en Temu, AliExpress, Shein, Amazon u otras tiendas del extranjero: régimen de hasta US$500 (Ley 21.713) y compras sobre US$500 con derecho de 6 % sobre el valor CIF.',
    slug: 'calculadora-compras-internacionales',
    category: 'impuestos',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-01',
    sources: [
      {
        name: 'Aduanas — ¿Cuánto impuesto se paga al importar?',
        url: 'https://www.aduana.cl/cuanto-impuesto-se-paga-al-importar/aduana/2018-12-12/233227.html',
        note: 'Hasta US$500: IVA 19 %, exenta de arancel. Sobre US$500: 6 % sobre CIF + IVA 19 %',
      },
      {
        name: 'SII — IVA a bienes comprados en el extranjero',
        url: 'https://www.sii.cl/destacados/iva_bienes/index.html',
        note: 'Ley 21.713: plataformas inscritas cobran el IVA al pagar, desde el 25-10-2025',
      },
      {
        name: 'SII — Nómina de plataformas inscritas (IVA remoto)',
        url: 'https://www.sii.cl/destacados/iva_bienes/plataformas_inscritas.html',
        note: 'Listado oficial de tiendas y marketplaces inscritos para recaudar el IVA en el checkout',
      },
      {
        name: 'Aduanas — Desde cuándo y a quién aplica',
        url: 'https://www.aduana.cl/desde-cuando-y-a-quien-aplica/aduana/2025-10-20/120230.html',
        note: 'Vigencia desde el 25-10-2025 para envíos postales y courier',
      },
    ],
    keywords: [
      'impuesto compras internacionales',
      'impuesto temu chile',
      'impuesto aliexpress',
      'impuesto shein amazon chile',
      'iva compras extranjero',
      'calculadora aduana',
      'impuesto compras sobre 500 dolares',
    ],
    inputs: [
      {
        id: 'escenarioTienda',
        label: 'Tienda o escenario de compra',
        type: 'select',
        required: false,
        defaultValue: 'personalizado',
        options: [
          { value: 'personalizado', label: 'Personalizado (elijo si está inscrita en SII)' },
          {
            value: 'aliexpress-temu-shein',
            label: 'AliExpress, Temu o Shein (inscrita SII · IVA en checkout)',
          },
          { value: 'amazon-usa', label: 'Amazon USA (inscrita SII · Import Fees / TLC)' },
          {
            value: 'tienda-no-inscrita',
            label: 'Tienda no inscrita en SII (pago al llegar a Chile)',
          },
          { value: 'compra-mayor-500', label: 'Importación > US$500 (6 % arancel + 19 % IVA)' },
        ],
        tooltip:
          'Permite distinguir cuánto pagas en el checkout de la tienda versus qué se liquida en Aduanas al llegar a Chile.',
      },
      {
        id: 'precioUSD',
        label: 'Valor de los productos (US$)',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '120',
        required: true,
        min: 0,
      },
      {
        id: 'envioUSD',
        label: 'Costo de envío o flete (US$)',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '0',
        allowZero: true,
        min: 0,
      },
      {
        id: 'seguroUSD',
        label: 'Seguro (US$)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '0',
        allowZero: true,
        min: 0,
      },
      {
        id: 'plataformaInscrita',
        label: '¿La tienda está inscrita en el SII?',
        type: 'select',
        required: false,
        defaultValue: 'si',
        visibleWhen: { inputId: 'escenarioTienda', value: ['personalizado', 'compra-mayor-500'] },
        options: [
          { value: 'si', label: 'Sí (cobra el IVA al pagar)' },
          { value: 'no', label: 'No o no lo sé' },
        ],
        tooltip:
          'Temu, AliExpress, Shein, Amazon y otras grandes plataformas están inscritas. Revisa la nómina del SII. Solo cambia el cobro en compras de hasta US$500.',
      },
      {
        id: 'tratamientoArancel',
        label: 'Arancel (compras sobre US$500)',
        type: 'select',
        defaultValue: 'general',
        options: [
          { value: 'general', label: 'General: 6 % sobre CIF' },
          { value: 'preferencial', label: 'Con TLC y certificado de origen: 0 %' },
        ],
        tooltip:
          'Un tratado de libre comercio puede rebajar o eliminar el derecho si acreditas el origen. Verifica tu caso con Aduanas.',
      },
    ],
    seoTitle: 'Calculadora de impuestos por compras internacionales',
    seoDescription:
      'Calcula el IVA y el arancel de compras en Temu, AliExpress, Shein o Amazon: régimen hasta US$500 (Ley 21.713) y sobre US$500 con 6 % sobre CIF.',
    faq: [
      {
        question: '¿Cuánto impuesto pago por una compra de menos de US$500?',
        answer:
          'Desde el 25 de octubre de 2025 pagas IVA de 19 % y quedas exento de arancel. Si la tienda está inscrita en el SII, el IVA se cobra al pagar; si no, se paga cuando el envío llega a Chile.',
      },
      {
        question: '¿Qué impuestos se pagan sobre US$500?',
        answer:
          'Por regla general, un derecho aduanero de 6 % sobre el valor CIF (producto + flete + seguro) y luego IVA de 19 % sobre el CIF más el derecho. Según Aduanas, una compra con CIF de US$1.000 paga US$261,40.',
      },
      {
        question: '¿Sigue existiendo la franquicia de US$41?',
        answer:
          'No. Con la Ley 21.713 las compras de bienes de hasta US$500 quedaron afectas a IVA desde el 25 de octubre de 2025.',
      },
      {
        question: '¿Qué tipo de cambio se usa?',
        answer:
          'Aduanas liquida con el tipo de cambio vigente a la fecha de aceptación de la declaración. La calculadora muestra los pesos con el dólar observado del Banco Central como referencia, por lo que el monto final puede variar.',
      },
      {
        question: '¿Incluye el cobro de Correos o del courier?',
        answer:
          'No. Las empresas de envío pueden cobrar por gestionar el trámite; ese cargo depende de cada empresa y no es un impuesto.',
      },
    ],
  },

  {
    id: 'real-brasileno-clp',
    name: 'Real brasileño a peso chileno',
    description:
      'Convierte reales brasileños a pesos chilenos (y al revés) con el tipo de cambio nominal diario del Banco Central de Chile (serie F072.CLP.BRL.N.O.D, referencial).',
    slug: 'real-brasileno-a-peso-chileno',
    category: 'conversiones',
    featured: false,
    phase: 1,
    lastReviewed: '2026-11-17',
    sources: [
      {
        name: 'BCCh — Tipo de cambio nominal real brasileño',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.BRL.N.O.D',
        note: 'Serie F072.CLP.BRL.N.O.D (CLP por 1 BRL), carácter referencial',
      },
      {
        name: 'BCCh — Tipos de cambios y paridades',
        url: 'https://www.bcentral.cl/web/banco-central/areas/estadisticas/tipos-de-cambios-y-paridades',
        note: 'Hub de tipos de cambio y paridades',
      },
    ],
    keywords: [
      'real brasileño a peso chileno',
      'reales a pesos chilenos',
      '100 reales en pesos chilenos',
      'peso chileno a real',
      'convertir reales brasileños',
      'cambio real brasileño chile',
    ],
    inputs: [
      { id: 'monto', label: 'Monto', type: 'number', placeholder: '100', required: true, min: 0 },
      {
        id: 'direccion',
        label: 'Conversión',
        type: 'select',
        required: true,
        options: [
          { value: 'brl_a_clp', label: 'Reales brasileños → CLP' },
          { value: 'clp_a_brl', label: 'CLP → reales brasileños' },
        ],
      },
    ],
    seoTitle: 'Real brasileño a peso chileno: tipo de cambio BCCh',
    seoDescription:
      'Convierte reales brasileños a CLP con el tipo de cambio nominal diario del Banco Central (serie F072.CLP.BRL.N.O.D). Bidireccional, útil para viajes a Brasil.',
    faq: [
      {
        question: '¿Cuántos pesos chilenos es 1 real brasileño?',
        answer:
          'El valor cambia cada día hábil. Usamos la serie F072.CLP.BRL.N.O.D del Banco Central (referencial). Si la fuente del snapshot es de respaldo o la observación tiene más de 3 días hábiles, se muestra como valor referencial de esa fecha, no como el de hoy.',
      },
      {
        question: '¿Cuánto es 100 reales en pesos chilenos?',
        answer:
          'Multiplica el monto por el tipo de cambio nominal del BCCh (CLP por 1 BRL) que aparece en el resultado. La calculadora lo hace en ambas direcciones.',
      },
      {
        question: '¿La tasa del Banco Central es la de las casas de cambio?',
        answer:
          'No necesariamente. El BCCh publica un tipo de cambio nominal referencial. Las casas de cambio, bancos y tarjetas pueden cotizar otro precio de compra o venta y cobrar comisiones.',
      },
    ],
  },

  {
    id: 'sol-peruano-clp',
    name: 'Sol peruano a peso chileno',
    description:
      'Convierte soles peruanos a pesos chilenos (y al revés) con el tipo de cambio nominal diario del Banco Central de Chile (serie F072.CLP.PEN.N.O.D, referencial).',
    slug: 'sol-peruano-a-peso-chileno',
    category: 'conversiones',
    featured: false,
    phase: 1,
    lastReviewed: '2026-11-17',
    sources: [
      {
        name: 'BCCh — Tipo de cambio nominal sol peruano',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.PEN.N.O.D',
        note: 'Serie F072.CLP.PEN.N.O.D (CLP por 1 PEN), carácter referencial',
      },
      {
        name: 'BCCh — Tipos de cambios y paridades',
        url: 'https://www.bcentral.cl/web/banco-central/areas/estadisticas/tipos-de-cambios-y-paridades',
        note: 'Hub de tipos de cambio y paridades',
      },
    ],
    keywords: [
      'sol peruano a peso chileno',
      'soles a pesos chilenos',
      '100 soles en pesos chilenos',
      'peso chileno a sol peruano',
      'convertir soles peruanos',
      'cambio sol peruano chile',
    ],
    inputs: [
      { id: 'monto', label: 'Monto', type: 'number', placeholder: '100', required: true, min: 0 },
      {
        id: 'direccion',
        label: 'Conversión',
        type: 'select',
        required: true,
        options: [
          { value: 'pen_a_clp', label: 'Soles peruanos → CLP' },
          { value: 'clp_a_pen', label: 'CLP → soles peruanos' },
        ],
      },
    ],
    seoTitle: 'Sol peruano a peso chileno: tipo de cambio BCCh',
    seoDescription:
      'Convierte soles peruanos a CLP con el tipo de cambio nominal diario del Banco Central (serie F072.CLP.PEN.N.O.D). Bidireccional, útil para viajes a Perú.',
    faq: [
      {
        question: '¿Cuántos pesos chilenos es 1 sol peruano?',
        answer:
          'El valor cambia cada día hábil. Usamos la serie F072.CLP.PEN.N.O.D del Banco Central (referencial). Si la fuente del snapshot es de respaldo o la observación tiene más de 3 días hábiles, se muestra como valor referencial de esa fecha, no como el de hoy.',
      },
      {
        question: '¿Cuánto es 100 soles en pesos chilenos?',
        answer:
          'Multiplica el monto por el tipo de cambio nominal del BCCh (CLP por 1 PEN) que aparece en el resultado. La calculadora lo hace en ambas direcciones.',
      },
      {
        question: '¿La tasa del Banco Central es la de las casas de cambio?',
        answer:
          'No necesariamente. El BCCh publica un tipo de cambio nominal referencial. Las casas de cambio, bancos y tarjetas pueden cotizar otro precio de compra o venta y cobrar comisiones.',
      },
    ],
  },

  {
    id: 'peso-colombiano-clp',
    name: 'Peso colombiano a peso chileno',
    description:
      'Convierte pesos colombianos a pesos chilenos (y al revés) con el tipo de cambio nominal diario del Banco Central de Chile (serie F072.CLP.COP.N.O.D, referencial).',
    slug: 'peso-colombiano-a-peso-chileno',
    category: 'conversiones',
    featured: false,
    phase: 1,
    lastReviewed: '2026-11-18',
    sources: [
      {
        name: 'BCCh — Tipo de cambio nominal peso colombiano',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.COP.N.O.D',
        note: 'Serie F072.CLP.COP.N.O.D (CLP por 1 COP), carácter referencial',
      },
      {
        name: 'BCCh — Tipos de cambios y paridades',
        url: 'https://www.bcentral.cl/web/banco-central/areas/estadisticas/tipos-de-cambios-y-paridades',
        note: 'Hub de tipos de cambio y paridades',
      },
    ],
    keywords: [
      'peso colombiano a peso chileno',
      'pesos colombianos a pesos chilenos',
      '100 pesos colombianos en pesos chilenos',
      'peso chileno a peso colombiano',
      'convertir pesos colombianos',
      'cambio peso colombiano chile',
    ],
    inputs: [
      { id: 'monto', label: 'Monto', type: 'number', placeholder: '10000', required: true, min: 0 },
      {
        id: 'direccion',
        label: 'Conversión',
        type: 'select',
        required: true,
        options: [
          { value: 'cop_a_clp', label: 'Pesos colombianos → CLP' },
          { value: 'clp_a_cop', label: 'CLP → pesos colombianos' },
        ],
      },
    ],
    seoTitle: 'Peso colombiano a peso chileno: tipo de cambio BCCh',
    seoDescription:
      'Convierte pesos colombianos a CLP con el tipo de cambio nominal diario del Banco Central (serie F072.CLP.COP.N.O.D). Bidireccional, útil para viajes a Colombia.',
    faq: [
      {
        question: '¿Cuántos pesos chilenos es 1 peso colombiano?',
        answer:
          'El valor cambia cada día hábil. Usamos la serie F072.CLP.COP.N.O.D del Banco Central (referencial). Si la fuente del snapshot es de respaldo o la observación tiene más de 3 días hábiles, se muestra como valor referencial de esa fecha, no como el de hoy.',
      },
      {
        question: '¿Cuánto es 100 pesos colombianos en pesos chilenos?',
        answer:
          'Multiplica el monto por el tipo de cambio nominal del BCCh (CLP por 1 COP) que aparece en el resultado. La calculadora lo hace en ambas direcciones.',
      },
      {
        question: '¿La tasa del Banco Central es la de las casas de cambio?',
        answer:
          'No necesariamente. El BCCh publica un tipo de cambio nominal referencial. Las casas de cambio, bancos y tarjetas pueden cotizar otro precio de compra o venta y cobrar comisiones.',
      },
    ],
  },

  {
    id: 'peso-mexicano-clp',
    name: 'Peso mexicano a peso chileno',
    description:
      'Convierte pesos mexicanos (MXN) a pesos chilenos (CLP) y al revés con el tipo de cambio nominal del Banco Central de Chile. Elige 2.500, 6.500 o 15.000 MXN o ingresa tu monto.',
    slug: 'peso-mexicano-a-peso-chileno',
    category: 'conversiones',
    featured: false,
    phase: 1,
    lastReviewed: '2026-12-19',
    sources: [
      {
        name: 'BCCh — Tipo de cambio nominal peso mexicano',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.MXN.N.O.D',
        note: 'Serie F072.CLP.MXN.N.O.D (CLP por 1 MXN), carácter referencial',
      },
      {
        name: 'BCCh — Tipos de cambios y paridades',
        url: 'https://www.bcentral.cl/web/banco-central/areas/estadisticas/tipos-de-cambios-y-paridades',
        note: 'Hub de tipos de cambio y paridades',
      },
    ],
    keywords: [
      'peso mexicano a peso chileno',
      'pesos mexicanos a pesos chilenos',
      '100 pesos mexicanos en pesos chilenos',
      'peso chileno a peso mexicano',
      'convertir pesos mexicanos',
      'cambio peso mexicano chile',
    ],
    inputs: [
      { id: 'monto', label: 'Monto', type: 'number', placeholder: '100', required: true, min: 0 },
      {
        id: 'direccion',
        label: 'Conversión',
        type: 'select',
        required: true,
        options: [
          { value: 'mxn_a_clp', label: 'Pesos mexicanos → CLP' },
          { value: 'clp_a_mxn', label: 'CLP → pesos mexicanos' },
        ],
      },
    ],
    presets: [
      { label: '2.500 MXN', values: { monto: 2_500, direccion: 'mxn_a_clp' } },
      { label: '6.500 MXN', values: { monto: 6_500, direccion: 'mxn_a_clp' } },
      { label: '15.000 MXN', values: { monto: 15_000, direccion: 'mxn_a_clp' } },
    ],
    seoTitle: 'Peso mexicano a peso chileno: tipo de cambio BCCh',
    seoDescription:
      'Convierte pesos mexicanos a CLP con el tipo de cambio nominal diario del Banco Central (serie F072.CLP.MXN.N.O.D). Bidireccional, útil para viajes a México.',
    faq: [
      {
        question: '¿Cuántos pesos chilenos es 1 peso mexicano?',
        answer:
          'El valor cambia cada día hábil. Usamos la serie F072.CLP.MXN.N.O.D del Banco Central (referencial). Si la fuente del snapshot es de respaldo o la observación tiene más de 3 días hábiles, se muestra como valor referencial de esa fecha, no como el de hoy.',
      },
      {
        question: '¿Cuánto es 100 pesos mexicanos en pesos chilenos?',
        answer:
          'Multiplica el monto por el tipo de cambio nominal del BCCh (CLP por 1 MXN) que aparece en el resultado. La calculadora lo hace en ambas direcciones.',
      },
      {
        question: '¿La tasa del Banco Central es la de las casas de cambio?',
        answer:
          'No necesariamente. El BCCh publica un tipo de cambio nominal referencial. Las casas de cambio, bancos y tarjetas pueden cotizar otro precio de compra o venta y cobrar comisiones.',
      },
    ],
  },

  {
    id: 'boliviano-clp',
    name: 'Boliviano a peso chileno',
    description:
      'Convierte bolivianos a pesos chilenos (y al revés) con el tipo de cambio nominal diario del Banco Central de Chile (serie F072.CLP.BOL.N.O.D, referencial).',
    slug: 'boliviano-a-peso-chileno',
    category: 'conversiones',
    featured: false,
    phase: 1,
    lastReviewed: '2026-11-18',
    sources: [
      {
        name: 'BCCh — Tipo de cambio nominal boliviano',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.BOL.N.O.D',
        note: 'Serie F072.CLP.BOL.N.O.D (CLP por 1 BOB), carácter referencial',
      },
      {
        name: 'BCCh — Tipos de cambios y paridades',
        url: 'https://www.bcentral.cl/web/banco-central/areas/estadisticas/tipos-de-cambios-y-paridades',
        note: 'Hub de tipos de cambio y paridades',
      },
    ],
    keywords: [
      'boliviano a peso chileno',
      'bolivianos a pesos chilenos',
      '100 bolivianos en pesos chilenos',
      'peso chileno a boliviano',
      'convertir bolivianos',
      'cambio boliviano chile',
    ],
    inputs: [
      { id: 'monto', label: 'Monto', type: 'number', placeholder: '100', required: true, min: 0 },
      {
        id: 'direccion',
        label: 'Conversión',
        type: 'select',
        required: true,
        options: [
          { value: 'bob_a_clp', label: 'Bolivianos → CLP' },
          { value: 'clp_a_bob', label: 'CLP → bolivianos' },
        ],
      },
    ],
    seoTitle: 'Boliviano a peso chileno: tipo de cambio BCCh',
    seoDescription:
      'Convierte bolivianos a CLP con el tipo de cambio nominal diario del Banco Central (serie F072.CLP.BOL.N.O.D). Bidireccional, útil para viajes a Bolivia.',
    faq: [
      {
        question: '¿Cuántos pesos chilenos es 1 boliviano?',
        answer:
          'El valor cambia cada día hábil. Usamos la serie F072.CLP.BOL.N.O.D del Banco Central (referencial). Si la fuente del snapshot es de respaldo o la observación tiene más de 3 días hábiles, se muestra como valor referencial de esa fecha, no como el de hoy.',
      },
      {
        question: '¿Cuánto es 100 bolivianos en pesos chilenos?',
        answer:
          'Multiplica el monto por el tipo de cambio nominal del BCCh (CLP por 1 BOB) que aparece en el resultado. La calculadora lo hace en ambas direcciones.',
      },
      {
        question: '¿La tasa del Banco Central es la de las casas de cambio?',
        answer:
          'No necesariamente. El BCCh publica un tipo de cambio nominal referencial. Las casas de cambio, bancos y tarjetas pueden cotizar otro precio de compra o venta y cobrar comisiones.',
      },
    ],
  },

  {
    id: 'aguinaldo',
    name: 'Aguinaldo Fiestas Patrias / Navidad',
    description:
      'Estima el aguinaldo de Fiestas Patrias 2026, el de Navidad 2026 o el bono de escolaridad del sector público con los montos de la Ley 21.724, actualizados por las leyes 21.806 y 21.866. El bono de vacaciones del sector público es otro beneficio; esta calculadora no lo estima. Pensionados IPS: régimen distinto (ChileAtiende).',
    slug: 'calculadora-aguinaldo',
    category: 'beneficios',
    noIndex: false,
    featured: false,
    phase: 3,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'Diario Oficial — Ley 21.866',
        url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf',
        note: 'Montos de Navidad 2026 (art. 2), publicada el 24 de diciembre de 2026',
      },
      {
        name: 'Ley 21.724 (BCN)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1209939',
        note: 'Texto vigente: aguinaldos de Navidad (art. 2) y Fiestas Patrias (art. 8), y bono de escolaridad (art. 13)',
      },
      {
        name: 'Ley 21.806 (BCN)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1221118',
        note: 'Montos de Fiestas Patrias y escolaridad 2026',
      },
      {
        name: 'Diario Oficial CVE 2766382',
        url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/02/05/44368-B/01/2766382.pdf',
        note: 'Texto Ley 21.806 (5 feb 2026)',
      },
      {
        name: 'ChileAtiende — aguinaldo FP pensionados',
        url: 'https://www.chileatiende.gob.cl/fichas/26553-aguinaldo-de-fiestas-patrias-para-pensionados-ips',
        note: 'IPS FP 2026: $25.280 + $12.969 por carga',
      },
      {
        name: 'ChileAtiende — aguinaldo Navidad pensionados',
        url: 'https://www.chileatiende.gob.cl/fichas/30171-aguinaldo-de-navidad-para-pensionados-ips',
        note: 'IPS Navidad 2026: $29.055 + $16.415 por carga',
      },
    ],
    keywords: [
      'aguinaldo',
      'aguinaldo fiestas patrias 2026',
      'aguinaldo navidad',
      'aguinaldo sector público',
      'aguinaldo pensionados IPS',
    ],
    inputs: [
      {
        id: 'tipo',
        label: 'Tipo de Aguinaldo',
        type: 'select',
        required: true,
        options: [
          { value: 'fiestas_patrias', label: 'Fiestas Patrias 2026 (SP tramo 1)' },
          { value: 'navidad', label: 'Navidad 2026 (SP tramo 1)' },
          { value: 'escolar', label: 'Bono escolaridad 2026 (total)' },
        ],
      },
      {
        id: 'sueldoBruto',
        label: 'Sueldo Bruto (referencial)',
        type: 'number',
        placeholder: '$800.000',
        required: true,
        min: 0,
      },
      {
        id: 'mesesTrabajados',
        label: 'Meses Trabajados',
        type: 'number',
        placeholder: '12',
        required: true,
        min: 0,
        max: 12,
      },
    ],
    faq: [
      {
        question: '¿Cuánto es el aguinaldo de Fiestas Patrias 2026 en el sector público?',
        answer: `Según la Ley 21.806, en septiembre 2026 el tramo 1 es $${AGUINALDO_2026.fiestas_patrias.toLocaleString('es-CL')} si la remuneración líquida de agosto es igual o inferior a $${AGUINALDO_2026.umbral_liquido.toLocaleString('es-CL')}, y el tramo 2 es $${AGUINALDO_2026.fiestas_patrias_tramo2.toLocaleString('es-CL')} si supera ese umbral (tope de elegibilidad $${AGUINALDO_2026.tope_bruto_elegibilidad.toLocaleString('es-CL')}). Esta calculadora usa el tramo 1 como base y puede prorratear por meses. En el sector privado el aguinaldo no es obligatorio por ley general.`,
      },
      {
        question: '¿Cuánto es el aguinaldo de Navidad 2026 del sector público?',
        answer: `Es de ${formatCLP(AGUINALDO_2026.navidad)} si la remuneración líquida de noviembre fue de hasta ${formatCLP(AGUINALDO_2026.navidad_umbral_liquido)}, y de ${formatCLP(AGUINALDO_2026.navidad_tramo2)} si la superó, con un tope bruto de ${formatCLP(AGUINALDO_2026.navidad_tope_bruto)}. Son los montos de la Ley 21.866, publicada el 24 de diciembre de 2026. Si tu servicio te pagó antes $71.206 o $37.666, falta la diferencia. Esta calculadora usa el tramo 1.`,
      },
      {
        question: '¿Y los pensionados del IPS?',
        answer: `Es otro régimen (Ley 21.806 art. 5). Fiestas Patrias 2026: $${AGUINALDO_PENSIONADOS_IPS_2026.fiestas_patrias_base.toLocaleString('es-CL')} + $${AGUINALDO_PENSIONADOS_IPS_2026.fiestas_patrias_por_carga.toLocaleString('es-CL')} por carga. Navidad 2026: $${AGUINALDO_PENSIONADOS_IPS_2026.navidad_base.toLocaleString('es-CL')} + $${AGUINALDO_PENSIONADOS_IPS_2026.navidad_por_carga.toLocaleString('es-CL')} por carga. No mezcles estos montos con los del sector público.`,
      },
    ],
  },
  {
    id: 'pgu',
    name: 'PGU (Pensión Garantizada Universal)',
    description:
      'Estima el monto PGU 2026 según edad y pensión base declarada. No verifica residencia ni focalización.',
    slug: 'calculadora-pgu',
    category: 'pension',
    noIndex: true,
    featured: false,
    phase: 3,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'ChileAtiende — PGU',
        url: 'https://www.chileatiende.gob.cl/fichas/102077-pension-garantizada-universal-pgu',
        note: 'Montos, límites, edad y requisitos vigentes en 2026',
      },
      {
        name: 'BCN — Ley 21.419',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1171923',
        note: 'Crea la Pensión Garantizada Universal',
      },
    ],
    keywords: ['PGU', 'pensión garantizada universal', 'PGU Chile', 'bono pensión', 'Ley 21.419'],
    inputs: [
      {
        id: 'pensionActual',
        label: 'Pensión base estimada',
        type: 'number',
        placeholder: '$250.000',
        required: true,
        min: 0,
        tooltip:
          'La pensión base legal puede diferir de lo que recibes actualmente. Usa el dato informado por IPS o ChileAtiende si lo tienes.',
      },
      {
        id: 'edad',
        label: 'Edad',
        type: 'number',
        placeholder: '70',
        required: true,
        min: 0,
        max: 120,
      },
    ],
    faq: [
      {
        question: '¿Cuáles son los montos PGU vigentes?',
        answer:
          'Desde febrero de 2026 el monto base es $231.732 y el máximo $250.275. El máximo se aplica según un calendario por edad: desde los 82 años hasta agosto de 2026, desde los 75 años entre septiembre de 2026 y agosto de 2027, y para todas las personas de 65 años o más desde septiembre de 2027. Hasta una pensión base de $789.139 se entrega el monto del tramo completo; entre ese valor y $1.252.602 el monto disminuye.',
      },
      {
        question: '¿Los años cotizados cambian la PGU?',
        answer:
          'No. La PGU es un beneficio no contributivo y su monto no se multiplica por años cotizados. Sí existen requisitos de edad, residencia y focalización que esta estimación no puede verificar.',
      },
    ],
  },
  {
    id: 'beneficio-anos-cotizados',
    name: 'Calculadora Beneficio por Años Cotizados (BAC)',
    description:
      'Estima el aporte mensual del Beneficio por Años Cotizados (BAC): 0,1 UF por cada 12 meses cotizados, tope 2,5 UF, según sexo, edad y meses cotizados.',
    slug: 'calculadora-beneficio-anos-cotizados',
    category: 'pension',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'ChileAtiende — Beneficio por Años Cotizados (BAC)',
        url: 'https://chileatiende.gob.cl/fichas/130450-beneficio-por-anos-cotizados',
        note: 'Monto, requisitos, máximo de 300 meses computables y gradualidad del mínimo para mujeres desde 2028',
      },
      {
        name: 'Superintendencia de Pensiones — NCG N° 350',
        url: 'https://www.spensiones.cl/apps/GetFile.php?id=003&namefile=NCG-SP%2FNP0000350.pdf',
        note: 'Requisitos copulativos, cómputo proporcional de meses y tabla de aumento gradual del mínimo para mujeres',
      },
    ],
    keywords: [
      'beneficio por años cotizados',
      'BAC pensión',
      '0,1 UF por año cotizado',
      'reforma de pensiones beneficios',
      'cuánto paga el BAC',
      'beneficio años cotizados requisitos',
    ],
    inputs: [
      {
        id: 'sexo',
        label: 'Sexo legal',
        type: 'select',
        required: true,
        defaultValue: 'mujer',
        options: [
          { value: 'mujer', label: 'Mujer' },
          { value: 'hombre', label: 'Hombre' },
        ],
        tooltip:
          'Define el mínimo de meses exigidos: hombres 240 meses (20 años); mujeres 120 meses (10 años), con aumento gradual desde enero de 2028 hasta 180 meses en 2036.',
      },
      {
        id: 'edad',
        label: 'Edad cumplida',
        type: 'number',
        placeholder: '65',
        required: true,
        min: 0,
        max: 120,
        unit: 'years',
      },
      {
        id: 'mesesCotizados',
        label: 'Meses cotizados (continuos o discontinuos)',
        type: 'number',
        placeholder: '240',
        required: true,
        min: 0,
        unit: 'months',
        tooltip:
          'Suma todos tus meses cotizados en el Fondo Autónomo de Protección Previsional (AFP, seguro social y antiguo sistema reconocido en el Bono de Reconocimiento). Se computan máximo 300 meses.',
      },
      {
        id: 'pensionadoAfp',
        label: '¿Estás pensionada/o por vejez o invalidez en una AFP o compañía de seguros?',
        type: 'boolean',
        required: false,
        defaultValue: true,
        tooltip:
          'Incluye pensión parcial transitoria, parcial definitiva, total definitiva o de único dictamen según el D.L. N° 3.500.',
      },
      {
        id: 'pensionRetiroCapredenaDipreca',
        label: '¿Recibes pensión de retiro en Capredena o Dipreca?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Ser titular de pensión de retiro en esos regímenes excluye el beneficio. Las pensiones de montepío de Dipreca o Capredena no descartan.',
      },
    ],
    seoTitle: 'Beneficio por Años Cotizados (BAC) 2026: monto en UF',
    seoDescription:
      'Beneficio por Años Cotizados (BAC): 0,1 UF por cada 12 meses cotizados, tope 2,5 UF. Calcula tu aporte mensual según sexo, edad y meses cotizados.',
    faq: [
      {
        question: '¿Cuánto paga el Beneficio por Años Cotizados?',
        answer:
          'Paga 0,1 UF mensuales por cada 12 meses cotizados, con un tope de 2,5 UF (equivalente a 25 años de cotizaciones). Se suma a la pensión que ya recibes y se entrega de forma automática, sin postulación.',
      },
      {
        question: '¿Qué requisitos pide el BAC?',
        answer:
          'Tener 65 años o más, estar pensionada/o por vejez o invalidez en una AFP o compañía de seguros de vida (D.L. N° 3.500), no recibir pensión de retiro en Capredena o Dipreca, y registrar al menos 120 meses cotizados si eres mujer o 240 si eres hombre.',
      },
      {
        question: '¿El mínimo de cotizaciones para mujeres cambia?',
        answer:
          'Sí. Hasta diciembre de 2027 son 120 meses (10 años). Desde enero de 2028 el requisito sube 12 meses cada 24 meses: 132 en 2028, 144 en 2030, 156 en 2032, 168 en 2034 y 180 meses (15 años) desde enero de 2036.',
      },
      {
        question: '¿Cuentan las cotizaciones discontinuas o del antiguo sistema?',
        answer:
          'Sí. Los meses pueden ser continuos o discontinuos e incluyen cotizaciones del antiguo sistema reconocidas en el Bono de Reconocimiento, las de AFP y las del nuevo Seguro Social. Se computan hasta un máximo de 300 meses (25 años).',
      },
      {
        question: '¿Desde cuándo se paga el BAC?',
        answer:
          'Comenzó en enero de 2026 para quienes ya estaban pensionadas con 65 años o más al 30-11-2025. Para quienes se pensionan desde diciembre de 2025, se paga junto con la primera pensión e incluye el retroactivo cuando corresponde.',
      },
    ],
  },
  {
    id: 'simulador-pension-afp',
    name: 'Simulador de Pensión AFP con Reforma',
    description:
      'Estima tu pensión mensual por retiro programado (CNU y TITRP oficiales, tablas TM2020) más los componentes de la reforma: PGU, Beneficio por Años Cotizados y CEV para mujeres.',
    slug: 'calculadora-simulador-pension-afp',
    category: 'pension',
    featured: true,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'Superintendencia de Pensiones — Tasas de descuento (TITRP)',
        url: 'https://www.spensiones.cl/apps/tasas/tasdescto.php',
        note: 'Tasa de Interés Técnica de Retiro Programado vigente, publicada mensualmente (Circular N° 2425)',
      },
      {
        name: 'Superintendencia de Pensiones — NCG N° 306 (Tablas TM2020)',
        url: 'https://www.spensiones.cl/apps/GetFile.php?id=003&namefile=NCG-SP%2FNP0000306.pdf',
        note: 'Tablas de mortalidad 2020 y factores de mejoramiento para el cálculo del CNU',
      },
      {
        name: 'ChileAtiende — Pensión Garantizada Universal (PGU)',
        url: 'https://chileatiende.gob.cl/fichas/130457-pension-garantizada-universal-pgu',
        note: 'Montos y tramos de la PGU vigentes a febrero de 2026',
      },
      {
        name: 'ChileAtiende — Compensación por diferencias de expectativa de vida (CEV)',
        url: 'https://www.chileatiende.gob.cl/fichas/130452-compensacion-por-diferencias-de-expectativa-de-vida-cve-para-las-mujeres',
        note: 'Beneficio automático para mujeres de 65 años o más pensionadas en AFP',
      },
    ],
    keywords: [
      'simulador pensión AFP',
      'calcular pensión AFP',
      'cuánto voy a recibir de pensión',
      'retiro programado calculadora',
      'pensión con reforma 2026',
      'PGU BAC CEV simulador',
    ],
    inputs: [
      {
        id: 'sexo',
        label: 'Sexo legal',
        type: 'select',
        required: true,
        defaultValue: 'mujer',
        options: [
          { value: 'mujer', label: 'Mujer' },
          { value: 'hombre', label: 'Hombre' },
        ],
        tooltip:
          'Define la tabla de mortalidad del retiro programado (CB-H-2020 hombres, RV-M-2020 mujeres) y el acceso a la CEV.',
      },
      {
        id: 'edadActual',
        label: 'Edad actual',
        type: 'number',
        placeholder: '40',
        required: true,
        min: 18,
        max: 110,
        unit: 'years',
      },
      {
        id: 'edadPension',
        label: 'Edad a la que quieres pensionarte',
        type: 'number',
        placeholder: '65',
        required: true,
        min: 60,
        max: 110,
        unit: 'years',
        defaultValue: 65,
        tooltip:
          'Edad legal de vejez: 65 hombres, 60 mujeres. A partir de 65 suman la PGU, el BAC y la CEV.',
      },
      {
        id: 'saldoAfp',
        label: 'Saldo en tu cuenta AFP (CLP)',
        type: 'number',
        placeholder: '50000000',
        required: true,
        min: 0,
        allowZero: true,
        tooltip:
          'Lo que tienes acumulado hoy en tu cuenta de capitalización individual, incluyendo Bono de Reconocimiento si corresponde.',
      },
      {
        id: 'sueldoImponible',
        label: 'Sueldo imponible mensual actual (opcional)',
        type: 'number',
        placeholder: '1000000',
        required: false,
        min: 0,
        tooltip:
          'Si lo ingresas, proyectamos tu saldo hasta la edad de pensión con el 10% del trabajador más el aporte del empleador a tu cuenta según el calendario de la reforma.',
      },
      {
        id: 'mesesCotizados',
        label: 'Meses cotizados acumulados',
        type: 'number',
        placeholder: '240',
        required: true,
        min: 0,
        unit: 'months',
        allowZero: true,
        tooltip:
          'Total de meses cotizados al Fondo Autónomo de Protección Previsional (AFP, seguro social y sistema antiguo reconocido en el Bono de Reconocimiento). Se usa para el Beneficio por Años Cotizados (BAC).',
      },
    ],
    seoTitle: 'Simulador de pensión AFP 2026: PGU, BAC y retiro programado',
    seoDescription:
      'Estima tu pensión mensual con la reforma: retiro programado con CNU y TITRP oficiales, más PGU, Beneficio por Años Cotizados y CEV para mujeres.',
    faq: [
      {
        question: '¿Cómo se calcula la pensión por retiro programado?',
        answer:
          'La pensión mensual es el saldo de tu cuenta dividido por el Capital Necesario Unitario (CNU) multiplicado por 12. El CNU depende de la tabla de mortalidad TM2020 de tu sexo y de la Tasa de Interés Técnica de Retiro Programado (TITRP) que publica mensualmente la Superintendencia de Pensiones.',
      },
      {
        question: '¿Qué beneficios de la reforma se suman a mi pensión?',
        answer:
          'Desde los 65 años pueden sumar: la Pensión Garantizada Universal (PGU, hasta $250.275 según pensión base y edad), el Beneficio por Años Cotizados (BAC, 0,1 UF por cada 12 meses cotizados, tope 2,5 UF) y, para mujeres, la Compensación por diferencias de Expectativa de Vida (CEV), que iguala la pensión a la de un hombre con el mismo saldo y edad.',
      },
      {
        question: '¿Qué es la CEV y quién la recibe?',
        answer:
          'La Compensación por diferencias de Expectativa de Vida compensa a las mujeres porque la ley les exige estirar el mismo ahorro durante más años de esperanza de vida. La reciben automáticamente las mujeres de 65 años o más pensionadas en AFP o compañías de seguros que hayan cotizado al menos un mes al Seguro Social o al sistema antiguo antes de los 50 años.',
      },
      {
        question: '¿Por qué mi pensión real puede ser menor a la simulada?',
        answer:
          'El simulador asume retiro programado para una persona sin beneficiarios de sobrevivencia y rentabilidad igual a la TITRP. Con cónyuge o hijos beneficiarios el CNU aumenta y la pensión baja; con rentabilidad real distinta de la tasa técnica la pensión se reajusta cada año, y en retiros anticipados puede aplicar el tope del 70% del sueldo promedio.',
      },
      {
        question: '¿Qué pasa con las cotizaciones futuras del empleador?',
        answer:
          'La Ley 21.735 sube la cotización del empleador de 8,5% total en 2033 en adelante. De ese aporte, la parte que entra a tu cuenta AFP sube gradualmente: 0,1% en 2025-2026 hasta 4,5% desde agosto de 2033 (y hasta 6% transcurridos 30 años). El simulador aplica ese calendario al proyectar tu saldo.',
      },
    ],
  },
  {
    id: 'aporte-familiar-permanente',
    name: 'Calculadora Aporte Familiar Permanente',
    description:
      'Estima el Aporte Familiar Permanente 2026 ($66.834 por carga o grupo familiar al 31-12-2025) según tus cargas y situación.',
    slug: 'calculadora-aporte-familiar-permanente',
    category: 'beneficios',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'ChileAtiende — Aporte Familiar Permanente (IPS)',
        url: 'https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente',
        note: 'Monto, corte de cargas al 31-12-2025 y plazo de cobro de 9 meses',
      },
    ],
    keywords: [
      'aporte familiar permanente 2026',
      'bono marzo 2026',
      'aporte familiar monto',
      'aporte por carga familiar',
      'chile solidario aporte',
      'suf aporte familiar',
    ],
    inputs: [
      {
        id: 'cargas',
        label: 'Cargas con derecho a SUF / Asignación Familiar o Maternal al 31-12-2025',
        type: 'number',
        placeholder: '2',
        required: true,
        min: 0,
        unit: 'count',
        tooltip:
          'Personas que al 31 de diciembre de 2025 te daban derecho a cobrar el Subsidio Familiar o Maternal, o la Asignación Familiar o Maternal.',
      },
      {
        id: 'grupoSSyOO',
        label:
          '¿Tu grupo familiar pertenecía a Chile Solidario o Seguridades y Oportunidades al 31-12-2025?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Si no tienes cargas pero tu grupo familiar estaba en Chile Solidario o en el Subsistema de Seguridades y Oportunidades (Ingreso Ético Familiar), corresponde un aporte por el grupo.',
      },
      {
        id: 'madreSUF',
        label: '¿Eres madre que recibe el SUF por hijos menores de 18 que viven contigo?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'En ese caso obtienes el aporte por cada hijo o hija y además un aporte propio como persona que genera el beneficio.',
      },
    ],
    seoTitle: 'Aporte Familiar Permanente 2026: calcula cuánto te corresponde',
    seoDescription:
      'Calcula el Aporte Familiar Permanente 2026: $66.834 por carga familiar o grupo en Chile Solidario/SSyOO al 31-12-2025. Gratis.',
    faq: [
      {
        question: '¿Cuánto es el Aporte Familiar Permanente 2026?',
        answer:
          '$66.834 por cada carga familiar o persona que al 31 de diciembre de 2025 te daba derecho a cobrar el Subsidio Familiar o Maternal, o la Asignación Familiar o Maternal; o por tu grupo familiar si a esa fecha pertenecía a Chile Solidario o al Subsistema de Seguridades y Oportunidades.',
      },
      {
        question:
          'Si tengo cargas y además estoy en Seguridades y Oportunidades, ¿recibo el doble?',
        answer:
          'No. Según la ficha oficial, si te encuentras en ambos casos recibirás $66.834 por cada una de tus cargas. La condición de grupo familiar solo genera un aporte cuando no hay cargas con derecho.',
      },
      {
        question: '¿Qué pasa si soy madre que recibe el SUF?',
        answer:
          'Como madre que recibe el SUF por uno o más hijos o hijas menores de 18 años que viven contigo, obtienes el aporte por cada uno de ellos y además los $66.834 que te corresponden como persona que genera el beneficio.',
      },
      {
        question: '¿Cuánto tiempo tengo para cobrarlo?',
        answer:
          'Tienes 9 meses para cobrarlo desde que se genera el documento de pago. El IPS emite el pago y el estado se puede revisar en los canales oficiales.',
      },
      {
        question: '¿Necesito estar al día con las cargas familiares?',
        answer:
          'Sí. Para recibir el aporte debes tener el pago de tus cargas familiares al día según la institución que corresponda.',
      },
    ],
  },
  {
    id: 'seguro-cesantia',
    name: 'Calculadora Seguro de Cesantía',
    description:
      'Estima los pagos del Seguro de Cesantía (CIC y Fondo de Cesantía Solidario) según contrato, cotizaciones, causal y saldo.',
    slug: 'calculadora-seguro-cesantia',
    category: 'beneficios',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'ChileAtiende — Seguro de Cesantía',
        url: 'https://www.chileatiende.gob.cl/fichas/62932-seguro-de-cesantia',
        note: 'CIC: 1 a 13 pagos, 70% del promedio el primero',
      },
      {
        name: 'ChileAtiende — Fondo de Cesantía Solidario',
        url: 'https://www.chileatiende.gob.cl/fichas/36646-fondo-de-cesantia-solidario-fcs',
        note: 'Requisitos FCS: causal, 10 cotizaciones en 24 meses',
      },
      {
        name: 'Ley 19.728 (BCN), arts. 24 y 25',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=184979',
        note: 'FCS se activa si el saldo CIC no cubre los 5 pagos del Fondo; base: promedio últimas 10 remuneraciones',
      },
      {
        name: 'AFC — Beneficios del seguro',
        url: 'https://www.afc.cl/mi-seguro-de-cesantia/beneficios/',
        note: 'Porcentajes, mínimos y máximos vigentes al 28-02-2027',
      },
      {
        name: 'Superintendencia de Pensiones — Montos del Fondo de Cesantía Solidario',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9925.html',
        note: 'Mínimos y máximos por giro, vigentes hasta el 28-02-2027',
      },
      {
        name: 'AFC — Fechas y medios de pago',
        url: 'https://www.afc.cl/mi-seguro-de-cesantia/fechas-y-medios-de-pago/',
        note: 'Pagos los jueves; primer pago tras 30 días corridos',
      },
      {
        name: 'AFC — Simule su cobro',
        url: 'https://www.afc.cl/mi-seguro-de-cesantia/simule-su-cobro/',
        note: 'La simulación es orientativa; el monto real lo calcula AFC al aprobar',
      },
    ],
    keywords: [
      'seguro de cesantía',
      'calculadora seguro cesantía',
      'fondo de cesantía solidario',
      'afc pagos',
      'cuenta individual cesantía',
      'cuánto paga el seguro de cesantía',
      'simulador afc',
      'simular seguro de cesantía 2027',
    ],
    inputs: [
      {
        id: 'tipoContrato',
        label: 'Tipo de contrato',
        type: 'select',
        required: true,
        defaultValue: 'indefinido',
        options: [
          { value: 'indefinido', label: 'Indefinido' },
          { value: 'plazo-fijo', label: 'Plazo fijo / obra o servicio' },
        ],
      },
      {
        id: 'remuneracionPromedio',
        label: 'Remuneración mensual promedio',
        type: 'number',
        unit: 'CLP',
        placeholder: '$900.000',
        required: true,
        min: 0,
        tooltip:
          'Promedio de tus últimas remuneraciones: últimas 10 si tu contrato era indefinido, últimas 5 si era a plazo fijo u obra.',
      },
      {
        id: 'remuneracionPromedioFCS',
        label: 'Promedio de tus últimas 10 remuneraciones (solo plazo fijo)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$900.000',
        required: false,
        min: 0,
        visibleWhen: { inputId: 'tipoContrato', value: 'plazo-fijo' },
        tooltip:
          'Solo si tu contrato era a plazo fijo, obra o servicio: el Fondo de Cesantía Solidario usa el promedio de tus últimas 10 remuneraciones (art. 25 Ley 19.728). Déjalo en 0 si no aplica.',
      },
      {
        id: 'cotizaciones',
        label: 'Cotizaciones pagadas',
        type: 'number',
        placeholder: '24',
        required: true,
        min: 0,
        unit: 'count',
        tooltip:
          'Para el Fondo de Cesantía Solidario cuentan las cotizaciones de los últimos 24 meses.',
      },
      {
        id: 'ultimas3Continuas',
        label: '¿Las últimas 3 cotizaciones fueron continuas con el mismo empleador?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'causalFCS',
        label:
          '¿La causal es necesidades de la empresa, quiebra, vencimiento de plazo, fin de obra o caso fortuito?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Solo esas causales dan derecho al Fondo de Cesantía Solidario. Renuncia voluntaria o mutuo acuerdo no lo activan.',
      },
      {
        id: 'saldoCIC',
        label: 'Saldo de tu Cuenta Individual de Cesantía (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
        tooltip:
          'Déjalo en 0 si no lo sabes: la calculadora estimará el primer pago o el esquema del Fondo Solidario.',
      },
    ],
    seoTitle: 'Simular seguro de cesantía 2027: pagos CIC y FCS',
    seoDescription:
      'Simula cuánto te paga el seguro de cesantía: CIC hasta 13 cuotas (70% inicial) y Fondo Solidario con mínimos y máximos vigentes.',
    faq: [
      {
        question: '¿Cuántos pagos entrega la Cuenta Individual de Cesantía?',
        answer:
          'Entre 1 y 13 pagos según el saldo y el promedio de las últimas remuneraciones. El primer pago es el 70% del promedio (de las últimas 10 remuneraciones si el contrato era indefinido, de las últimas 5 si era a plazo fijo) y luego los montos bajan: 60%, 45%, 40%, 35% y 30% hasta agotar el saldo.',
      },
      {
        question: '¿Cuántas cotizaciones necesito para cobrar?',
        answer:
          'Para la Cuenta Individual: 10 cotizaciones si tu contrato era indefinido o de casa particular, y 5 si era a plazo fijo, obra o servicio. Para el Fondo Solidario se exigen además 10 cotizaciones dentro de los últimos 24 meses, con las últimas 3 continuas con el mismo empleador.',
      },
      {
        question: '¿Qué es el Fondo de Cesantía Solidario?',
        answer:
          'Un complemento estatal que aplica solo cuando el saldo de tu cuenta individual no alcanza para cubrir al menos 5 pagos. Requiere una causal con derecho (necesidades de la empresa, quiebra, vencimiento del plazo, conclusión de la obra o caso fortuito) e inscripción en la Bolsa Nacional de Empleo. Son 5 pagos mensuales que se financian primero con tu saldo y se complementan con el Fondo.',
      },
      {
        question: '¿Cuáles son los montos del Fondo Solidario?',
        answer:
          'Contrato indefinido: 70/60/45/40/35% del promedio, con mínimos de $301.201 a $150.602 y máximos de $1.004.003 a $502.002. Plazo fijo u obra: 60/40/35/30/30%, con mínimos de $258.161 a $129.085 y máximos de $860.574 a $430.288. Valores vigentes hasta el 28-02-2027; después se actualizan.',
      },
      {
        question: '¿Puede haber más de 5 pagos del Fondo Solidario?',
        answer:
          'La norma contempla hasta 2 pagos adicionales solo cuando el desempleo nacional supera en un punto el promedio de los últimos 4 años. Esta calculadora muestra los 5 pagos regulares.',
      },
      {
        question: '¿El seguro de cesantía reemplaza al finiquito?',
        answer:
          'No. El finiquito liquida lo que el empleador debe pagar al término (indemnización, feriado, sueldo pendiente). El Seguro de Cesantía son giros de tu cuenta AFC o del Fondo Solidario. Calcula primero el finiquito y luego simula el seguro aquí o en /cesantia.',
      },
    ],
  },
  {
    id: 'prenatal-postnatal',
    name: 'Calculadora Prenatal y Postnatal',
    description:
      'Calcula las fechas del prenatal, postnatal y postnatal parental. Si eres trabajadora dependiente del sector privado, también puedes estimar el subsidio maternal en pesos.',
    slug: 'calculadora-prenatal-postnatal',
    category: 'familia',
    featured: false,
    phase: 2,
    lastReviewed: '2026-11-18',
    sources: [
      {
        name: 'BCN — Código del Trabajo, arts. 195, 196, 197 bis y 201',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
        note: 'Duración del prenatal (6 semanas), postnatal (12 semanas; 18 si prematuro o bajo 1.500 g; +7 días por hijo en parto múltiple), postnatal parental y fuero',
      },
      {
        name: 'Dirección del Trabajo — duración del descanso pre y postnatal',
        url: 'https://dt.gob.cl/portal/1628/w3-article-60107.html',
      },
      {
        name: 'Dirección del Trabajo — postnatal parental',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-99747.html',
      },
      {
        name: 'SUSESO — licencias maternales',
        url: 'https://www.suseso.gob.cl/622/w3-propertyvalue-771708.html',
        note: 'El prenatal comienza en la sexta semana anterior a la fecha probable de parto y el postnatal el día del parto',
      },
      {
        name: 'BCN — DFL N.º 44, arts. 7, 8, 10, 16 y 17',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=4252',
        note: 'Remuneración neta, cálculo diario, tope reajustado por IPC y mínimo legal',
      },
      {
        name: 'SUSESO — Compendio: cálculo de subsidios maternales',
        url: 'https://www.suseso.gob.cl/622/w3-propertyvalue-771668.html',
      },
      {
        name: 'SUSESO — Dictamen 22123-2012: mínimo a media jornada',
        url: 'https://www-cloud.suseso.cl/612/w3-article-37294.html',
      },
      {
        name: 'INE — cómo calcular la variación del IPC',
        url: 'https://www.ine.gob.cl/docs/default-source/%C3%ADndice-de-precios-al-consumidor/metodologias/base-anual-2023-100/5---uso-calculadora-ipc.pdf',
      },
    ],
    keywords: [
      'calculadora prenatal',
      'calculadora postnatal',
      'cuándo empieza el prenatal',
      'fecha postnatal parental',
      'postnatal media jornada',
      'prenatal postnatal chile',
      'fuero maternal fecha',
      'calcular subsidio maternal',
    ],
    inputs: [
      {
        id: 'fechaProbableParto',
        label: 'Fecha probable de parto (AAAA-MM-DD)',
        type: 'text',
        placeholder: '2027-03-15',
        required: true,
        tooltip: 'La que aparece en el certificado o control de embarazo. Formato año-mes-día.',
      },
      {
        id: 'fechaParto',
        label: 'Fecha real del parto, si ya ocurrió (AAAA-MM-DD)',
        type: 'text',
        placeholder: 'Déjalo vacío si aún no nace',
        required: false,
        tooltip:
          'El postnatal se cuenta desde el día del parto: si se adelantó o se atrasó, ingrésala para ajustar las fechas.',
      },
      {
        id: 'prematuroOBajoPeso',
        label: '¿Parto antes de la semana 33 o bebé de menos de 1.500 g?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'numeroHijos',
        label: 'Hijos nacidos en el parto',
        type: 'number',
        unit: 'count',
        placeholder: '1',
        required: false,
        min: 1,
        max: 8,
        defaultValue: 1,
      },
      {
        id: 'mediaJornada',
        label: '¿Postnatal parental a media jornada (18 semanas)?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'promedioReciente',
        label: 'Promedio mensual neto reciente',
        type: 'text',
        shareable: false,
        unit: 'CLP',
        placeholder: 'Ej.: 900.000',
        tooltip:
          'Promedia los 3 meses con remuneración neta y/o subsidios más próximos a la licencia, dentro de los 6 meses anteriores. Usa la remuneración sujeta a cotización (con el tope de cada mes), resta cotizaciones personales e impuestos y excluye pagos ocasionales.',
      },
      {
        id: 'promedioHistorico',
        label: 'Promedio mensual neto para el tope',
        type: 'text',
        shareable: false,
        unit: 'CLP',
        placeholder: 'Ej.: 800.000',
        tooltip:
          'Usa los 3 meses con ingresos más próximos entre los 6 meses anteriores al séptimo mes previo a la licencia. Si hubo ingresos en solo 1 o 2 meses, promedia esos meses. Si no hubo, ingresa 0.',
      },
      {
        id: 'ipcAcumulado',
        label: 'Variación acumulada del IPC',
        type: 'text',
        shareable: false,
        unit: 'percent',
        placeholder: 'Ej.: 2,5',
        tooltip:
          'En la calculadora del IPC del INE, compara el índice del noveno mes anterior a la licencia con el del segundo mes anterior. Copia la variación del período, incluso si es negativa. Si el promedio para el tope es 0, puedes dejarlo vacío.',
      },
    ],
    faq: [
      {
        question: '¿Cuándo empieza el prenatal?',
        answer:
          'Seis semanas (42 días) antes de la fecha probable de parto. Si el parto se atrasa, el prenatal se prorroga hasta el día anterior al parto; si se adelanta, el prenatal es más corto.',
      },
      {
        question: '¿Cuánto dura el postnatal?',
        answer:
          'Doce semanas (84 días) desde el día del parto. Son 18 semanas si el parto ocurre antes de iniciada la semana 33 o el bebé pesa menos de 1.500 gramos, y se suman 7 días por cada hijo desde el segundo en partos múltiples. Si se dan ambas situaciones, rige la duración mayor.',
      },
      {
        question: '¿Cuánto dura el postnatal parental?',
        answer:
          'Doce semanas a jornada completa a continuación del postnatal, o 18 semanas si vuelves a trabajar media jornada. Para la media jornada debes avisar al empleador por carta certificada, con copia a la Inspección del Trabajo, al menos 30 días antes de que termine el postnatal.',
      },
      {
        question: '¿El padre puede usar el postnatal parental?',
        answer:
          'Sí, si ambos padres trabajan, la madre puede traspasarle semanas a partir de la séptima semana del postnatal parental. El padre debe avisar a su empleador al menos 10 días antes.',
      },
      {
        question: '¿Hasta cuándo dura el fuero maternal?',
        answer:
          'Desde el embarazo hasta un año después de terminado el postnatal, sin contar el postnatal parental. Por regla general, hasta que el hijo cumple un año y 84 días.',
      },
      {
        question: '¿La calculadora muestra el monto del subsidio?',
        answer:
          'Sí. La estimación opcional muestra el monto diario inicial y el total del prenatal, postnatal y postnatal parental para trabajadoras dependientes del sector privado con un solo empleador. Si solo buscas las fechas, deja vacíos los campos de ingresos e IPC. La entidad pagadora determina el monto definitivo.',
      },
    ],
  },
  {
    id: 'licencia-medica',
    name: 'Calculadora Licencia Médica',
    description:
      'Estima el subsidio por licencia médica: monto diario desde la remuneración neta, mínimo legal y días pagados según la duración.',
    slug: 'calculadora-licencia-medica',
    category: 'sueldo',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'SUSESO — Subsidio por incapacidad laboral',
        url: 'https://www.suseso.gob.cl/606/w3-propertyvalue-568.html',
        note: 'Base de cálculo: remuneración neta y mínimo legal diario',
      },
      {
        name: 'Dirección del Trabajo — Licencias médicas',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-95288.html',
        note: 'Pago desde el primer día si supera 10 días; desde el 4° si es menor o igual',
      },
      {
        name: 'Dirección del Trabajo — Días de carencia',
        url: 'https://www.dt.gob.cl/consultas/1613/w3-article-95277.html',
        note: 'Licencias de 10 días o menos: subsidio desde el 4° día',
      },
      {
        name: 'SUSESO — Pago de los días de carencia',
        url: 'https://www.suseso.gob.cl/606/w3-article-19933.html',
        note: 'El empleador no está obligado a pagarlos, salvo pacto',
      },
      {
        name: 'SUSESO — Compendio: entidades pagadoras',
        url: 'https://www.suseso.gob.cl/622/w3-propertyvalue-768472.html',
        note: 'COMPIN, Caja de Compensación o Isapre',
      },
    ],
    keywords: [
      'licencia médica',
      'calculadora licencia médica',
      'subsidio incapacidad laboral',
      'cuánto pagan por licencia',
      'licencia médica sueldo',
      'subsidio licencia chile',
    ],
    inputs: [
      {
        id: 'remuneracionNetaPromedio',
        label: 'Remuneración neta mensual promedio',
        type: 'number',
        unit: 'CLP',
        placeholder: '$900.000',
        required: true,
        min: 0,
        tooltip:
          'Promedio de la remuneración mensual neta (imponible menos cotizaciones previsionales e impuestos) de los 3 meses calendario anteriores al inicio de la licencia.',
      },
      {
        id: 'diasLicencia',
        label: 'Días de licencia',
        type: 'number',
        unit: 'days',
        placeholder: '15',
        required: true,
        min: 1,
        tooltip:
          'Si la licencia supera los 10 días el subsidio se paga desde el primer día; si es de 10 días o menos, desde el cuarto día.',
      },
    ],
    // W15 (2026-12-20): presets de las consultas más buscadas (5 y 7 días).
    presetsLabel: 'Simula una licencia de 5 o 7 días',
    presets: [
      { label: 'Licencia de 5 días', values: { diasLicencia: 5 } },
      { label: 'Licencia de 7 días', values: { diasLicencia: 7 } },
    ],
    seoTitle: 'Licencia Médica 2027: calcula el subsidio por tus días',
    seoDescription:
      'Calcula el subsidio de licencia médica: monto diario desde la remuneración neta con mínimo legal y pago desde el 1° o 4° día.',
    faq: [
      {
        question: '¿Si tengo 3 días de licencia médica cuántos me pagan?',
        answer:
          'Ninguno, si es una licencia aislada de origen común: los 3 días caen en el período de carencia. Tu empleador solo los paga si lo dice tu contrato, un convenio colectivo o un fallo arbitral.',
      },
      {
        question: '¿Si tengo 5 días de licencia médica cuántos me pagan?',
        answer:
          'Si es una licencia aislada de origen común, con 5 días te pagan 2 días: los 3 primeros días son de carencia y el subsidio corre desde el 4.º día, salvo que la licencia total dure 11 días o más.',
      },
      {
        question: '¿Si tengo 6 días de licencia médica cuántos me pagan?',
        answer:
          'Si es una licencia aislada de origen común, con 6 días te pagan 3 días: se descuentan los 3 primeros por carencia y el subsidio cubre del 4.º al 6.º día.',
      },
      {
        question: '¿Si tengo 7 días de licencia médica cuántos me pagan?',
        answer:
          'Si es una licencia aislada de origen común, con 7 días te pagan 4 días: se descuentan los 3 primeros días por carencia y el subsidio corre desde el día 4.',
      },
      {
        question: '¿Si tengo 8 días de licencia médica cuántos me pagan?',
        answer:
          'Si es una licencia aislada de origen común, con 8 días te pagan 5 días, porque los 3 primeros días no tienen subsidio y el pago comienza el día 4.',
      },
      {
        question: '¿Si tengo 10 días de licencia médica cuántos me pagan?',
        answer:
          'Si es una licencia aislada de origen común, con 10 días te pagan 7 días. En licencias de 10 días o menos hay 3 días de carencia; si la licencia llega a 11 días o más, se pagan todos desde el día 1.',
      },
      {
        question: '¿Si tengo 15 días de licencia médica cuántos me pagan?',
        answer:
          'Los 15 días. Cuando la licencia dura 11 días o más no hay carencia y el subsidio se paga desde el primer día.',
      },
      {
        question: '¿Cómo se calcula el monto diario de la licencia?',
        answer:
          'La base es el promedio de la remuneración mensual neta —imponible menos cotizaciones previsionales e impuestos— de los 3 meses calendario anteriores al mes de inicio de la licencia. Ese promedio se divide por 30 para obtener el monto diario.',
      },
      {
        question: '¿Existe un mínimo diario para el subsidio?',
        answer:
          'Sí. El monto diario no puede ser inferior a 1/30 del 50% del ingreso mínimo para fines no remuneracionales. La calculadora aplica ese piso automáticamente.',
      },
      {
        question: '¿Desde qué día se paga la licencia?',
        answer:
          'Cuando la licencia es superior a 10 días, el subsidio se paga desde el primer día; si es igual o inferior a 10 días, se paga desde el cuarto día.',
      },
      {
        question: '¿Qué requisitos debo cumplir para tener derecho al subsidio?',
        answer:
          'En general se exige 6 meses de afiliación y al menos 3 meses de cotización dentro de los 6 meses anteriores al inicio de la licencia. Para trabajadores contratados por día o por turnos el requisito baja a 1 mes de cotización.',
      },
      {
        question: '¿Hay un tope en la base de cálculo?',
        answer:
          'La remuneración imponible considerada está limitada por el tope imponible vigente (90 UF mensuales), lo que acota la base sobre la que se calcula la remuneración neta promedio.',
      },
    ],
  },
  {
    id: 'sueldo-part-time',
    name: 'Calculadora Sueldo Part-Time',
    description:
      'Calcula cuánto gana un trabajador part time en Chile (20, 30 horas u otra jornada parcial) según el sueldo mínimo legal vigente y su valor hora.',
    slug: 'calculadora-sueldo-part-time',
    category: 'sueldo',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'Dirección del Trabajo — Jornada parcial e ingreso mínimo',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60136.html',
        note: 'IMM proporcional solo hasta 30 h semanales; jornada intermedia exige IMM íntegro',
      },
      {
        name: 'Dirección del Trabajo — Jornada parcial (art. 40 bis)',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60756.html',
        note: 'Jornada parcial: 30 horas semanales o menos',
      },
      {
        name: 'Dirección del Trabajo — Jornada de 42 horas',
        url: 'https://dt.gob.cl/portal/1626/w3-article-129225.html',
        note: '42 h desde el 26-04-2026; 40 h desde el 26-04-2028 (Ley 21.561)',
      },
    ],
    keywords: [
      'sueldo part time',
      'sueldo part time 20 horas chile',
      'sueldo part time 30 horas chile',
      'sueldo mínimo part time chile',
      'jornada parcial sueldo mínimo',
      'media jornada sueldo',
      'sueldo mínimo proporcional',
      'jornada intermedia',
    ],
    inputs: [
      {
        id: 'horasSemanales',
        label: 'Horas semanales pactadas',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '20',
        required: true,
        min: 1,
        max: 42,
        tooltip:
          'Hasta 30 horas es jornada parcial (IMM proporcional). Entre 30 y 42 horas es jornada intermedia y corresponde el IMM íntegro.',
      },
      {
        id: 'sueldoPactado',
        label: 'Sueldo mensual pactado (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$0',
        required: false,
        min: 0,
        tooltip:
          'Ingrésalo para verificar si cumple el mínimo legal. Déjalo en 0 para ver solo el mínimo proporcional.',
      },
    ],
    // W14 (2026-12-20): siguiente paso tras el resultado bruto.
    postResultLink: {
      text: 'Calcular cuánto me queda líquido',
      href: '/calculadoras/calculadora-sueldo-liquido',
    },
    seoTitle: 'Sueldo part time en Chile: mínimo legal según tus horas',
    seoDescription:
      'Calcula el sueldo mínimo para jornada parcial en Chile: proporcional hasta 30 h semanales e íntegro en jornada intermedia.',
    faq: [
      {
        question: '¿Se puede pagar el sueldo mínimo en forma proporcional?',
        answer:
          'Sí, pero solo cuando se pacta una jornada parcial de 30 horas semanales o menos. En ese caso el ingreso mínimo mensual se puede pagar en proporción a las horas acordadas.',
      },
      {
        question: '¿Qué pasa si trabajo más de 30 y menos de 42 horas?',
        answer:
          'Esa es la jornada intermedia: según la Dirección del Trabajo, el trabajador debe percibir el ingreso mínimo mensual íntegro, sin cálculos proporcionales.',
      },
      {
        question: '¿El mínimo proporcional part time es bruto o líquido?',
        answer:
          'Es bruto. Para estimar el monto que recibirás, usa el sueldo bruto mensual pactado y considera las cotizaciones y descuentos que correspondan a tu contrato.',
      },
      {
        question: '¿Cómo se calcula el proporcional?',
        answer:
          'Se multiplica el ingreso mínimo mensual por las horas pactadas y se divide por la jornada máxima legal vigente de 42 horas. Por ejemplo, 20 horas semanales dan un mínimo proporcional de aproximadamente 47,6% del IMM.',
      },
      {
        question: '¿La calculadora incluye horas extra?',
        answer:
          'No. Muestra el mínimo legal y un valor hora de referencia calculado con la fórmula legal de la hora ordinaria (sueldo / 30 × 28 dividido por la jornada semanal × 4). Para horas extraordinarias usa la calculadora de horas extra.',
      },
    ],
  },
  {
    id: 'sueldo-casa-particular',
    name: 'Calculadora Sueldo Trabajadora de Casa Particular (Nana)',
    description:
      'Calcula el sueldo mínimo, el líquido y el costo mensual para el empleador de una trabajadora de casa particular, puertas adentro o puertas afuera.',
    slug: 'calculadora-sueldo-casa-particular',
    category: 'sueldo',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'BCN / Ley Chile — Código del Trabajo',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
        note: 'Arts. 44, 146 a 152 (casa particular), 161 (desahucio) y 163 (indemnización a todo evento 1,11%)',
      },
      {
        name: 'Dirección del Trabajo — Minisitio Trabajo en casa particular',
        url: 'https://dt.gob.cl/portal/1626/w3-propertyvalue-191563.html',
        note: 'Jornada, descansos, seguro de cesantía 3% y accidentes 0,95% de cargo del empleador',
      },
      {
        name: 'Dirección del Trabajo — Ingreso mínimo de casa particular',
        url: 'https://dt.gob.cl/portal/1626/w3-article-98984.html',
        note: 'Desde marzo de 2011 equivale al 100% del ingreso mínimo general (Ley 20.279)',
      },
      {
        name: 'ChileAtiende — Nueva cotización para empleadores de casa particular',
        url: 'https://www.chileatiende.gob.cl/fichas/133768-nueva-cotizacion-para-empleadores-de-personas-trabajadoras-de-casa-particular',
        note: 'Aporte del empleador de la reforma de pensiones (Ley 21.735), con SIS incluido',
      },
    ],
    keywords: [
      'sueldo nana',
      'calculadora sueldo nana',
      'cuánto gana una nana',
      'sueldo trabajadora de casa particular',
      'sueldo mínimo nana 2026',
      'nana puertas adentro sueldo',
      'nana puertas afuera',
      'cotizaciones nana',
      'indemnización a todo evento',
    ],
    inputs: [
      {
        id: 'modalidad',
        label: 'Modalidad',
        type: 'select',
        required: true,
        defaultValue: 'puertas-afuera',
        options: [
          { value: 'puertas-afuera', label: 'Puertas afuera (no vive en la casa)' },
          { value: 'puertas-adentro', label: 'Puertas adentro (vive en la casa)' },
        ],
        tooltip:
          'Puertas adentro no tiene horario fijo y le corresponde el sueldo mínimo íntegro. Puertas afuera tiene jornada semanal y, si es de 30 horas o menos, el mínimo es proporcional.',
      },
      {
        id: 'horasSemanales',
        label: 'Horas semanales (solo puertas afuera)',
        type: 'number',
        unit: 'count',
        placeholder: '42',
        required: false,
        defaultValue: 42,
        min: 1,
        max: 42,
        tooltip:
          'Jornada máxima de 42 horas desde el 26 de abril de 2026. Con 30 horas o menos el mínimo se paga proporcional. Este dato no se usa en puertas adentro.',
      },
      {
        id: 'sueldoBruto',
        label: 'Sueldo bruto mensual pactado (opcional)',
        type: 'number',
        unit: 'CLP',
        placeholder: formatCLP(INGRESO_MINIMO.mensual),
        required: false,
        min: 0,
        tooltip:
          'Déjalo en 0 para calcular con el sueldo mínimo legal. La comida y la habitación no forman parte del sueldo ni se pueden descontar.',
      },
      {
        id: 'afp',
        label: 'AFP de la trabajadora',
        type: 'select',
        required: true,
        options: [
          { value: 'uno', label: 'Uno (0,46%)' },
          { value: 'modelo', label: 'Modelo (0,58%)' },
          { value: 'planvital', label: 'PlanVital (1,16%)' },
          { value: 'habitat', label: 'Habitat (1,27%)' },
          { value: 'capital', label: 'Capital (1,44%)' },
          { value: 'cuprum', label: 'Cuprum (1,44%)' },
          { value: 'provida', label: 'ProVida (1,45%)' },
        ],
      },
    ],
    seoTitle: 'Sueldo Trabajadora de Casa Particular 2026: mínimo y líquido',
    seoDescription:
      'Calcula el sueldo mínimo, el líquido y el costo para el empleador de una trabajadora de casa particular (nana), puertas adentro o afuera. Fuentes DT.',
    faq: [
      {
        question: '¿Cuánto es el sueldo mínimo de una nana en 2026?',
        answer:
          'Es el mismo ingreso mínimo mensual general: $553.553 desde el 1 de mayo de 2026. Desde marzo de 2011 el mínimo de las trabajadoras de casa particular equivale al 100% del ingreso mínimo (Ley 20.279). Si trabaja puertas afuera con una jornada de 30 horas semanales o menos, el mínimo se puede pagar en proporción a las horas pactadas.',
      },
      {
        question: '¿Se puede descontar la comida o la pieza del sueldo?',
        answer:
          'No. El artículo 151 del Código del Trabajo establece que la remuneración no puede comprender los alimentos ni la habitación, que siempre son de cargo del empleador. Por eso esta calculadora no descuenta nada por esos conceptos.',
      },
      {
        question: '¿Qué cotizaciones paga el empleador de una trabajadora de casa particular?',
        answer:
          'Además de pagar el sueldo, el empleador aporta un 1,11% para la indemnización a todo evento (durante 11 años por trabajadora), un 3% para el seguro de cesantía (la trabajadora no aporta), la cotización de la reforma de pensiones (3,5% desde las remuneraciones de agosto de 2026, que ya incluye el SIS) y un 0,95% para el seguro de accidentes del trabajo. A la trabajadora se le descuenta el 10% de AFP más la comisión y el 7% de salud.',
      },
      {
        question: '¿Qué jornada tiene una nana puertas afuera y puertas adentro?',
        answer:
          'Puertas afuera, la jornada sigue la reducción de la Ley 21.561 (42 horas semanales desde el 26 de abril de 2026), distribuida en hasta seis días y sin superar 12 horas entre el inicio y el término de las labores. Puertas adentro no hay horario, pero debe tener un descanso mínimo de 12 horas diarias (9 ininterrumpidas), descanso los domingos, sábados y festivos, y dos días libres remunerados al mes.',
      },
      {
        question: '¿Qué le corresponde a una nana si la despiden?',
        answer:
          'No tiene indemnización por años de servicio: en su lugar recibe la indemnización a todo evento, que se forma con el 1,11% mensual que aporta el empleador a su AFP y se paga cualquiera sea la causa del término. Si el empleador pone término por desahucio, debe avisar con 30 días de anticipación o pagar una indemnización equivalente a la última remuneración mensual. Además corresponde pagar las vacaciones pendientes o proporcionales.',
      },
      {
        question: '¿Es obligatorio el contrato escrito?',
        answer:
          'Sí, incluso si trabaja pocas horas a la semana. El empleador debe entregar una copia firmada y registrar el contrato en la Dirección del Trabajo dentro de los 15 días siguientes a su celebración. Las dos primeras semanas son de prueba: cualquiera de las partes puede terminar el contrato avisando con tres días de anticipación y pagando el tiempo trabajado.',
      },
    ],
  },
  {
    id: 'subsidio-unificado-empleo',
    name: 'Calculadora Subsidio Unificado de Empleo 2027',
    description:
      'Estima el aporte mensual del Subsidio Unificado de Empleo (Ley 21.808) para trabajador y empresa con el IMM del subsidio reajustado a $554.392 desde el 1 de enero de 2027 (Decreto Exento N.º 406).',
    slug: 'calculadora-subsidio-unificado-empleo',
    category: 'beneficios',
    featured: false,
    phase: 2,
    lastReviewed: '2027-01-01',
    sources: [
      {
        name: 'Decreto 273 exento de Hacienda — Diario Oficial (01-10-2026)',
        url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/10/01/44563/01/2881073.pdf',
        note: 'Parámetros del primer año: 40% del RSH, 20% para la empresa, 10% para la persona trabajadora; IMM inicial de $529.000',
      },
      {
        name: 'Decreto 406 exento de Hacienda — Diario Oficial (31-12-2026)',
        url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/31/44637/01/2927933.pdf',
        note: 'IMM del subsidio $554.392 desde el 01-01-2027 (+4,8%): 1,25 IMM $692.990; 2,25 IMM $1.247.382; piso trabajador $13.860. Rige para postulaciones desde esa fecha',
      },
      {
        name: 'Ley 21.808 — Diario Oficial (13-03-2026)',
        url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf',
        note: 'Texto de la ley: IMM del subsidio, PV del primer año y tramos de renta',
      },
      {
        name: 'BCN / Ley Chile — Ley 21.808',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1222281',
        note: 'Norma vigente desde el 01-10-2026',
      },
    ],
    keywords: [
      'subsidio unificado de empleo',
      'ley 21808 subsidio',
      'subsidio al empleo chile',
      'calculadora subsidio empleo',
      'aporte estatal contratación',
      'subsidio trabajador empresa',
    ],
    inputs: [
      {
        id: 'tipoVinculo',
        label: 'Tipo de trabajo',
        type: 'select',
        required: true,
        defaultValue: 'dependiente',
        options: [
          {
            value: 'dependiente',
            label: 'Dependiente del sector privado (Código del Trabajo)',
          },
          { value: 'independiente', label: 'Independiente (honorarios)' },
          { value: 'sector-publico', label: 'Sector público' },
          {
            value: 'pensionado',
            label: 'Pensionado(a) por vejez, mayor de 65 años',
          },
        ],
        tooltip:
          'El subsidio es solo para el sector privado; los independientes reciben un pago anual único, no mensual. Si eres dependiente y empiezas a percibir honorarios, se suspende el pago mensual y el resto se paga en forma anual.',
      },
      {
        id: 'rentaBruta',
        label: 'Renta bruta mensual pactada',
        type: 'number',
        unit: 'CLP',
        placeholder: '$600.000',
        required: true,
        min: 0,
        tooltip:
          'Sobre 2,25 IMM del subsidio ($1.247.382) no hay aporte ese mes. Entre 1,25 y 2,25 IMM el aporte baja gradualmente.',
      },
      {
        id: 'grupoPrioritario',
        label: 'Grupo prioritario',
        type: 'select',
        required: true,
        defaultValue: 'ninguno',
        options: [
          { value: 'joven-18-24', label: 'Joven de 18 a 24 años' },
          { value: 'mujer-25-54', label: 'Mujer de 25 a 54 años' },
          { value: 'mayor-55', label: 'Persona de 55 años o más' },
          {
            value: 'discapacidad',
            label: 'Persona con discapacidad (18+, inscrita en el RND)',
          },
          { value: 'ninguno', label: 'Ninguno de los anteriores' },
        ],
      },
      {
        id: 'desempleoPrevio',
        label:
          '¿Tuviste 6 meses de desempleo continuos u 8 discontinuos en los 18 meses anteriores a tu postulación?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'rsh40',
        label: '¿Tu hogar está dentro del 40% más vulnerable según RSH?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip: 'Se exige el primer año, pero no aplica a personas con discapacidad.',
      },
    ],
    seoTitle: 'Subsidio Unificado de Empleo 2027: calcula el aporte mensual',
    seoDescription:
      'Estima el aporte del Subsidio Unificado de Empleo (Ley 21.808) 2027 para trabajador y empresa con el IMM del subsidio de $554.392 y los tramos vigentes.',
    faq: [
      {
        question: '¿Los valores de esta estimación son definitivos?',
        answer:
          'Los porcentajes sí: el Decreto 273 exento de Hacienda, publicado el 1 de octubre de 2026, fijó para el primer año 10% para la persona trabajadora y 20% para la empresa. El ingreso mínimo del subsidio subió 4,8% a $554.392 desde el 1 de enero de 2027 (Decreto Exento N.º 406, Diario Oficial del 31 de diciembre de 2026), solo para postulaciones desde esa fecha; no modifica beneficios ya otorgados. El monto que recibes lo determina el SENCE.',
      },
      {
        question: '¿Quiénes son los grupos prioritarios del subsidio?',
        answer:
          'Jóvenes de 18 a 24 años, mujeres de 25 a 54 años, personas de 55 años o más y personas con discapacidad desde los 18 años inscritas en el Registro Nacional de la Discapacidad.',
      },
      {
        question: '¿Qué requisitos debe cumplir la persona trabajadora?',
        answer:
          'Haber estado 6 meses de desempleo continuos u 8 discontinuos dentro de los 18 meses anteriores a la postulación, y pertenecer al 40% más vulnerable según RSH durante el primer año (este requisito no aplica a personas con discapacidad).',
      },
      {
        question: '¿Cuánto dura el subsidio y cómo se paga?',
        answer:
          '12 meses para la persona trabajadora (15 si es persona con discapacidad); la empresa recibe el aporte por 15 meses si es micro o pequeña. Los pagos mensuales al trabajador son provisionales por el 90% y se reliquidan anualmente.',
      },
      {
        question: '¿Hasta qué sueldo existe el aporte?',
        answer:
          'Hasta 2,25 IMM del subsidio ($1.247.382 desde el 1 de enero de 2027). Entre 1,25 IMM ($692.990) y 2,25 IMM el aporte baja de forma gradual y el del trabajador nunca es inferior al 2,5% del IMM ($13.860). Sobre 2,25 IMM no hay aporte ese mes.',
      },
    ],
  },
  {
    id: 'factor-hora-extra',
    name: 'Calculadora Factor de Hora Extra',
    description:
      'Calcula el factor legal de la hora extraordinaria (sueldo × factor) y el valor de la hora extra con el recargo del 50%.',
    slug: 'calculadora-factor-hora-extra',
    category: 'sueldo',
    featured: false,
    phase: 2,
    lastReviewed: '2026-09-26',
    sources: [
      {
        name: 'Dirección del Trabajo — Valor de la hora extraordinaria',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-95182.html',
        note: 'Fórmula legal: sueldo/30 × 28 / jornada, más recargo del 50%',
      },
      {
        name: 'Dirección del Trabajo — Límite de horas extraordinarias',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60157.html',
        note: 'Máximo 2 horas por día y 12 horas semanales',
      },
    ],
    keywords: [
      'factor hora extra',
      'valor hora extraordinaria',
      '0.0083333 sueldo',
      'calculadora hora extra factor',
      'recargo 50% horas extra',
      'cómo calcular hora extra',
    ],
    inputs: [
      {
        id: 'sueldoBase',
        label: 'Sueldo mensual base',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.000.000',
        required: true,
        min: 0,
      },
      {
        id: 'jornadaSemanal',
        label: 'Jornada semanal pactada',
        type: 'number',
        unit: 'count',
        placeholder: '42',
        required: false,
        defaultValue: 42,
        min: 1,
        max: 45,
        tooltip:
          'Jornada legal vigente: 42 horas desde el 26-04-2026 (bajará a 40 desde el 26-04-2028). Puedes usar 44 si tu contrato mantiene la jornada anterior.',
      },
      {
        id: 'horasExtra',
        label: 'Horas extra del mes',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '10',
        required: false,
        defaultValue: 0,
        min: 0,
        tooltip: 'Máximo legal: 2 horas extraordinarias por día y 12 por semana.',
      },
    ],
    seoTitle: 'Factor Hora Extra 2026: valor legal de la hora extraordinaria',
    seoDescription:
      'Calcula el factor de la hora extra en Chile (0,0083333 con jornada de 42 h) y el valor de tus horas extraordinarias con recargo del 50%.',
    faq: [
      {
        question: '¿Cuál es la fórmula legal del factor?',
        answer:
          'Según la Dirección del Trabajo, el sueldo se divide por 30, se multiplica por 28 y el resultado se divide por la jornada semanal por 4; ese es el valor de la hora ordinaria. La hora extra aumenta un 50% (×1,5). Con jornada de 42 horas equivale a multiplicar el sueldo mensual por 0,0083333.',
      },
      {
        question: '¿Qué jornada semanal debo usar?',
        answer:
          'La jornada máxima legal es de 42 horas desde el 26-04-2026 y bajará a 40 horas desde el 26-04-2028. Si tu contrato sigue en 44 horas o pactaste otra jornada, ingrésala y el factor se ajusta.',
      },
      {
        question: '¿Cuántas horas extra se pueden trabajar?',
        answer:
          'El máximo legal es de 2 horas extraordinarias por día y 12 horas por semana. Esta calculadora solo estima el valor, no valida el límite.',
      },
      {
        question: '¿En qué se diferencia de la calculadora de horas extra?',
        answer:
          'Esta herramienta entrega el factor multiplicador y el valor por hora. La calculadora de horas extra del sitio calcula el pago mensual completo de horas extraordinarias con más desglose.',
      },
      {
        question: '¿El recargo siempre es del 50%?',
        answer:
          'La fórmula de la Dirección del Trabajo aumenta el valor de la hora ordinaria en un 50%. Esta calculadora usa ese recargo; convenios individuales o colectivos pueden pactar recargos mayores.',
      },
    ],
  },
  {
    id: 'subsidio-familiar-suf',
    name: 'Calculadora Subsidio Familiar (SUF)',
    description:
      'Estima el Subsidio Familiar SUF según tus cargas acreditadas: $22.601 por carga y $45.202 por cada persona con discapacidad.',
    slug: 'calculadora-subsidio-familiar-suf',
    category: 'familia',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'ChileAtiende — Subsidio Familiar (SUF)',
        url: 'https://www.chileatiende.gob.cl/fichas/33112-subsidio-familiar-suf',
        note: 'Montos vigentes desde el 01-05-2026 (Ley 21.830) y requisitos del beneficio',
      },
    ],
    keywords: [
      'subsidio familiar suf',
      'calculadora suf',
      'cuánto paga el subsidio familiar',
      'suf carga familiar',
      'subsidio por carga chile',
      'suf 22601',
    ],
    inputs: [
      {
        id: 'causantes',
        label: 'Cargas familiares acreditadas (sin discapacidad)',
        type: 'number',
        unit: 'count',
        placeholder: '2',
        required: true,
        min: 0,
        tooltip:
          'Menores de 18 años con las condiciones del beneficio: los menores de 8 deben participar en programas de salud y los mayores de 6 deben ser alumnos regulares.',
      },
      {
        id: 'causantesDiscapacidad',
        label: 'Cargas con discapacidad',
        type: 'number',
        unit: 'count',
        placeholder: '0',
        required: false,
        defaultValue: 0,
        min: 0,
        tooltip:
          'Las personas con discapacidad pueden ser causantes a cualquier edad y el monto sube a $45.202 por cada una.',
      },
      {
        id: 'rsh60',
        label: '¿Tu hogar está dentro del 60% más vulnerable según RSH?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Además se exige no tener previsión social. Con 40% RSH y un causante menor de 18 el SUF puede asignarse automáticamente.',
      },
    ],
    seoTitle: 'Subsidio Familiar SUF 2026: calcula el monto por tus cargas',
    seoDescription:
      'Calcula el Subsidio Familiar (SUF): $22.601 por carga y $45.202 por persona con discapacidad, valores vigentes desde mayo de 2026.',
    faq: [
      {
        question: '¿Cuánto se recibe por cada carga?',
        answer:
          'El beneficio mensual es de $22.601 por cada carga familiar acreditada y de $45.202 si se trata de una persona con discapacidad. Son los montos vigentes desde el 01-05-2026 según la Ley 21.830.',
      },
      {
        question: '¿Quiénes pueden ser causantes del SUF?',
        answer:
          'Menores de 18 años (los menores de 8 deben estar en programas de salud y los mayores de 6 ser alumnos regulares, salvo discapacidad) y personas con discapacidad de cualquier edad. No deben tener un ingreso igual o superior al valor del SUF.',
      },
      {
        question: '¿Qué requisitos debe cumplir el beneficiario?',
        answer:
          'Pertenecer al 60% más vulnerable según el Registro Social de Hogares y no tener previsión social. Si el hogar está dentro del 40% más vulnerable y hay un causante menor de 18 años, el SUF puede asignarse de forma automática.',
      },
      {
        question: '¿Cuánto tiempo dura el beneficio?',
        answer:
          'Tres años mientras se sigan cumpliendo los requisitos. Para causantes menores de edad rige hasta el 31 de diciembre del año en que cumplen 18 años, salvo que sean personas con discapacidad.',
      },
      {
        question: '¿Se puede recibir junto con la asignación familiar?',
        answer:
          'No. El SUF es incompatible con la asignación familiar: debes optar por uno de los dos beneficios.',
      },
    ],
  },
  {
    id: 'subsidio-electrico',
    name: 'Calculadora Subsidio Eléctrico',
    description:
      'Estima el descuento del Subsidio Eléctrico de la 5ª convocatoria según los integrantes de tu hogar: hasta $31.224 en 6 cuotas.',
    slug: 'calculadora-subsidio-electrico',
    category: 'hogar',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'ChileAtiende — Subsidio Eléctrico',
        url: 'https://www.chileatiende.gob.cl/fichas/124375-subsidio-electrico',
        note: 'Tramos y requisitos de la 5ª convocatoria (2º semestre 2026)',
      },
      {
        name: 'Ventanilla Única Social — Subsidio Eléctrico',
        url: 'https://www.ventanillaunicasocial.gob.cl/ficha/381/subsidio-electrico',
        note: 'Ficha oficial del beneficio transitorio',
      },
    ],
    keywords: [
      'subsidio eléctrico',
      'subsidio electrico 2027',
      'subsidio electrico 2027 postular',
      'calculadora subsidio eléctrico',
      'descuento cuenta de luz',
      'subsidio luz 2026',
      '5 convocatoria subsidio eléctrico',
      'descuento electricidad hogares',
    ],
    inputs: [
      {
        id: 'integrantes',
        label: 'Integrantes del hogar',
        type: 'number',
        unit: 'count',
        placeholder: '3',
        required: true,
        min: 1,
        tooltip:
          'Tramos de la 5ª convocatoria: 1 integrante $17.346; 2 a 3 integrantes $22.548; 4 o más $31.224.',
      },
      {
        id: 'rsh40',
        label: '¿Tu hogar está dentro del 40% más vulnerable según RSH?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Se exige la Cartola del Hogar (CSE) vigente durante la segunda quincena de mayo de 2026.',
      },
      {
        id: 'electrodependiente',
        label:
          '¿En tu hogar vive una persona inscrita en el Registro de Pacientes Electrodependientes?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Los hogares con una persona electrodependiente registrada en el RSH acceden por cualquier tramo de vulnerabilidad.',
      },
      {
        id: 'alDiaPago',
        label: '¿Estabas al día en el pago de la cuenta eléctrica al 22-06-2026?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
    ],
    seoTitle: 'Subsidio Eléctrico 2026: calcula tu descuento en la cuenta de luz',
    seoDescription:
      'Calcula el descuento del Subsidio Eléctrico 5ª convocatoria: hasta $31.224 repartidos en 6 cuotas según los integrantes del hogar.',
    faq: [
      {
        question: '¿Habrá Subsidio Eléctrico 2027 y cómo postular?',
        answer:
          'La sexta convocatoria del Subsidio Eléctrico cubre el primer semestre de 2027. Puedes postular del 7 de diciembre de 2026 a las 10:00 al 23 de diciembre de 2026 a las 18:00 en subsidioelectrico.cl. ChileAtiende también informa los requisitos y canales de postulación. Esta calculadora estima el descuento de la quinta convocatoria, no el de la sexta.',
      },
      {
        question: '¿Cuánto descuenta la 5ª convocatoria?',
        answer:
          'Según los integrantes del hogar: $17.346 para 1 integrante, $22.548 para 2 a 3 integrantes y $31.224 para 4 o más. Es el descuento total del semestre julio–diciembre de 2026.',
      },
      {
        question: '¿Cómo se paga el beneficio?',
        answer:
          'El descuento del semestre julio–diciembre 2026 se reparte en 6 cuotas mensuales desde septiembre de 2026, aplicadas directamente en la cuenta de electricidad: $2.891, $3.758 o $5.204 según el tramo.',
      },
      {
        question: '¿Qué requisitos se exigen?',
        answer:
          'Ser mayor de 18 años, ser cliente (arrendatario o propietario) de la distribuidora o cooperativa y estar al día en el pago al 22-06-2026. Además, el hogar debe estar dentro del 40% más vulnerable según RSH, o tener una persona inscrita en el Registro de Pacientes Electrodependientes (cualquier tramo, registrada en el RSH).',
      },
      {
        question: '¿Qué puedo hacer si no quedé seleccionado?',
        answer:
          'El plazo para presentar reposiciones de la 5ª convocatoria finalizó el 19-08-2026. Revisa tu estado en los canales oficiales de ChileAtiende o la Ventanilla Única Social.',
      },
    ],
  },
  {
    id: 'bono-30-mil-por-hijo',
    name: 'Calculadora Bono $30.000 por Hijo',
    description:
      'Estima cuánto recibes por el bono único de $30.000 por cada niño o niña (Ley 21.840): automático, sin postulación y sin impuestos.',
    slug: 'calculadora-bono-30-mil-por-hijo',
    category: 'familia',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'ChileAtiende — Bono $30.000 por hijo',
        url: 'https://www.chileatiende.gob.cl/fichas/144481-bono-30-mil-por-hijo',
        note: 'Beneficiarios, fechas de corte y plazos del bono automático',
      },
      {
        name: 'BCN / Ley Chile — Ley 21.840',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1227843',
        note: 'Ley publicada el 04-09-2026',
      },
    ],
    keywords: [
      'bono 30 mil por hijo',
      'calculadora bono niños',
      'bono por hijo 2026',
      'ley 21840 bono',
      'bono niñez ips',
      'bono automático por hijo',
    ],
    inputs: [
      {
        id: 'ninos',
        label: 'Niños hasta 13 años al 1 de junio de 2026',
        type: 'number',
        unit: 'count',
        placeholder: '2',
        required: true,
        min: 0,
        tooltip:
          'Cuentan si tu hogar estaba dentro del 80% más vulnerable del Registro Social de Hogares al 01-06-2026.',
      },
      {
        id: 'rsh80',
        label: '¿Tu hogar estaba en el 80% más vulnerable del RSH al 01-06-2026?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'nacidosEnPeriodo',
        label: 'Niños nacidos entre el 02-06-2026 y el 15-03-2027',
        type: 'number',
        unit: 'count',
        placeholder: '0',
        required: false,
        defaultValue: 0,
        min: 0,
        tooltip:
          'El bono lo recibe la madre si el hogar estaba en el 80% RSH al 01-06-2026; se paga después del 15-03-2027.',
      },
      {
        id: 'cuidadoAlternativo',
        label: 'Niños bajo cuidado alternativo familiar',
        type: 'number',
        unit: 'count',
        placeholder: '0',
        required: false,
        defaultValue: 0,
        min: 0,
        tooltip:
          'Familias de acogida, familia extensa o adultos de confianza: recibe el bono quien tenga el cuidado legal al 01-06-2026, sin exigencia de vulnerabilidad.',
      },
    ],
    seoTitle: 'Bono $30.000 por Hijo 2026: calcula cuánto te corresponde',
    seoDescription:
      'Calcula el bono único de $30.000 por niño (Ley 21.840): automático, sin postulación, por RSH 80% o cuidado alternativo familiar.',
    faq: [
      {
        question: '¿Cuánto se recibe y quién lo paga?',
        answer:
          'Son $30.000 por cada niño o niña beneficiario, en un solo pago. Lo paga el IPS de forma automática: no se postula y no constituye remuneración ni renta, por lo que no paga impuestos, cotizaciones ni descuentos.',
      },
      {
        question: '¿Quiénes son beneficiarios?',
        answer:
          'Niños y niñas que al 1 de junio de 2026 tenían hasta 13 años y su hogar estaba en el 80% más vulnerable del RSH; la madre de niños nacidos entre el 02-06-2026 y el 15-03-2027 si el hogar cumplía ese requisito (pago después del 15-03-2027); y niños hasta 13 años en cuidado alternativo familiar, donde lo recibe quien tiene el cuidado legal sin exigencia de vulnerabilidad.',
      },
      {
        question: '¿Cómo se paga el bono?',
        answer:
          'Se prioriza a quienes reciben SUF, asignación familiar o maternal, subsidio de discapacidad o están en el Subsistema de Seguridades y Oportunidades; si no, se paga al jefe o jefa de hogar por CuentaRUT o presencialmente en BancoEstado.',
      },
      {
        question: '¿Cuánto tiempo tengo para cobrarlo?',
        answer:
          'Tienes 9 meses para cobrarlo desde que se genera el documento de pago. Si hubo un error o no recibiste el bono correspondiendo, el plazo de reclamo es de 15 meses desde la publicación de la ley (04-09-2026).',
      },
    ],
  },
  {
    id: 'becas-gratuidad',
    name: 'Calculadora Becas y Gratuidad',
    description:
      'Estima a qué beneficios de arancel podrías optar para la admisión 2027: gratuidad, Bicentenario, Juan Gómez Millas, Excelencia Académica y Nuevo Milenio.',
    slug: 'calculadora-becas-gratuidad',
    category: 'educacion',
    featured: false,
    phase: 2,
    lastReviewed: '2026-09-26',
    sources: [
      {
        name: 'Portal Beneficios Estudiantiles — Gratuidad',
        url: 'https://portal.beneficiosestudiantiles.cl/gratuidad',
        note: 'Requisitos y cobertura de la gratuidad (60% de menores ingresos)',
      },
      {
        name: 'Portal Beneficios Estudiantiles — Beca Juan Gómez Millas',
        url: 'https://portal.beneficiosestudiantiles.cl/becas-y-creditos/beca-juan-gomez-millas-bjgm',
        note: '70% de menores ingresos, PAES ≥510 puntos, tope $1.150.000',
      },
      {
        name: 'Portal Beneficios Estudiantiles — Beca Nuevo Milenio',
        url: 'https://portal.beneficiosestudiantiles.cl/becas-y-creditos/beca-nuevo-milenio-bnm',
        note: 'Carreras técnicas o profesionales en IP, NEM ≥5,0, topes $600.000 y $860.000',
      },
      {
        name: 'ChileAtiende — Gratuidad en la educación superior (FUAS)',
        url: 'https://www.chileatiende.gob.cl/fichas/43203-gratuidad-en-la-educacion-superior',
        note: 'FUAS admisión 2027: del 1 al 22 de octubre de 2026',
      },
    ],
    keywords: [
      'gratuidad 2027',
      'becas educación superior',
      'calculadora gratuidad',
      'beca bicentenario',
      'beca juan gómez millas',
      'beca nuevo milenio',
      'fuas 2027',
    ],
    inputs: [
      {
        id: 'nivelSocioeconomico',
        label: 'Nivel socioeconómico del hogar',
        type: 'select',
        required: true,
        defaultValue: '90',
        options: [
          { value: '50', label: 'Hasta el 50% de menores ingresos' },
          { value: '60', label: '51% a 60% de menores ingresos' },
          { value: '70', label: '61% a 70% de menores ingresos' },
          { value: '80', label: '71% a 80% de menores ingresos' },
          { value: '90', label: 'Más del 80%' },
        ],
        tooltip:
          'Lo define la evaluación del FUAS validada por el Estado; el Mineduc publica el resultado en diciembre.',
      },
      {
        id: 'tipoCarrera',
        label: 'Tipo de carrera',
        type: 'select',
        required: true,
        defaultValue: 'universitaria',
        options: [
          { value: 'universitaria', label: 'Universitaria (pregrado)' },
          {
            value: 'tecnica',
            label: 'Técnica de nivel superior o profesional en IP',
          },
        ],
      },
      {
        id: 'institucionGratuidad',
        label: '¿La institución está adscrita a la gratuidad?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      {
        id: 'puntajePaes',
        label: 'Puntaje promedio PAES (pruebas obligatorias)',
        type: 'number',
        unit: 'count',
        placeholder: '600',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 1000,
        tooltip: 'Déjalo en 0 si no rendiste la PAES.',
      },
      {
        id: 'nem',
        label: 'Promedio de notas de enseñanza media (NEM)',
        type: 'number',
        unit: 'grade',
        placeholder: '5,5',
        required: false,
        min: 1,
        max: 7,
      },
      {
        id: 'top10',
        label: '¿Tu NEM está dentro del 10% más alto de tu establecimiento?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Aplica para municipal, SLE, particular subvencionado o administración delegada, ingresando el año siguiente al egreso.',
      },
      {
        id: 'pace',
        label: '¿Ingresaste por el programa PACE?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip: 'PACE exime del puntaje PAES en Bicentenario y Juan Gómez Millas.',
      },
      {
        id: 'primerAno',
        label: '¿Ingresas a primer año de estudios superiores?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
    ],
    seoTitle: 'Becas y Gratuidad 2027: calcula a qué beneficios puedes optar',
    seoDescription:
      'Estima gratuidad, Beca Bicentenario, Juan Gómez Millas, Excelencia Académica y Nuevo Milenio según tu nivel socioeconómico, PAES y NEM.',
    faq: [
      {
        question: '¿Cuándo se llenó el FUAS para la admisión 2027?',
        answer:
          'El primer período fue del 1 al 22 de octubre de 2026, con extensión hasta el 6 de noviembre. Hitos del proceso: nivel socioeconómico el 17-12-2026, preselección el 15-01-2027, asignación el 10-03-2027 y apelación del 10 al 25 de marzo.',
      },
      {
        question: '¿Qué cubre la gratuidad y quién puede optar?',
        answer:
          'Cubre el arancel y la matrícula durante la duración nominal de una carrera de pregrado presencial en una institución adscrita. Requiere hogar dentro del 60% de menores ingresos, no tener título profesional previo ni licenciatura terminal (hay excepciones para pedagogía y para técnicos que pasan a carrera profesional) y nacionalidad chilena o residencia definitiva/temporal (la temporal exige enseñanza media completa en Chile).',
      },
      {
        question: '¿Qué piden Bicentenario y Juan Gómez Millas?',
        answer:
          'Ambas exigen hogar en el 70% de menores ingresos y, para nuevos, un promedio de al menos 510 puntos en las pruebas obligatorias PAES (el ingreso PACE exime ese puntaje). Bicentenario cubre el arancel de referencia anual en carreras universitarias; Juan Gómez Millas cubre hasta $1.150.000 del arancel en cualquier institución acreditada al 31-12-2025.',
      },
      {
        question: '¿Qué piden Excelencia Académica y Nuevo Milenio?',
        answer:
          'Excelencia Académica (BEA): hogar en el 80% y NEM dentro del 10% más alto del establecimiento, hasta $1.150.000. Nuevo Milenio: 70% para carreras técnicas o profesionales en IP con NEM ≥5,0 y hasta $600.000; su modalidad II es para primer año en hogares hasta el 50% con institución acreditada por al menos 3 años, hasta $860.000.',
      },
      {
        question: '¿Se pueden sumar becas y gratuidad en la misma carrera?',
        answer:
          'No: los beneficios de arancel no se acumulan en la misma carrera. Además, no se puede haber recibido becas de arancel Mineduc en dos oportunidades, y con gratuidad previa la beca solo aplica en una carrera distinta. Esta calculadora es orientativa: la asignación real depende del FUAS.',
      },
      {
        question: '¿Cómo se relaciona con el puntaje PAES?',
        answer:
          'Varias becas y la gratuidad miran tu desempeño académico. Puedes estimar tu puntaje con el simulador de puntaje ponderado PAES y la calculadora de NEM y ranking, y luego volver a esta página para cruzar los beneficios.',
      },
    ],
  },
  {
    id: 'puntaje-ponderado-paes',
    name: 'Simulador Puntaje Ponderado PAES',
    description:
      'Calcula tu puntaje ponderado para la Admisión 2027 con tus puntajes PAES, tu NEM convertido con la tabla oficial del DEMRE y tu ranking, usando las ponderaciones de tu carrera.',
    slug: 'calculadora-puntaje-ponderado-paes',
    category: 'educacion',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'DEMRE — Factores de selección (Admisión 2027)',
        url: 'https://demre.cl/paes/factores-seleccion/',
        note: 'Fórmula del puntaje ponderado y factores: NEM, Ranking, Lectora, M1, electiva y M2',
      },
      {
        name: 'DEMRE — Tabla de transformación NEM',
        url: 'https://demre.cl/paes/factores-seleccion/tabla-transformacion-nem',
        note: 'Tablas grupos A, B y C del Proceso de Admisión 2027',
      },
      {
        name: 'DEMRE — Puntaje ranking',
        url: 'https://demre.cl/paes/factores-seleccion/puntaje-ranking',
        note: 'Fórmula del ranking por nivel con PROM y MAX del establecimiento',
      },
      {
        name: 'DEMRE — Calendario Proceso de Admisión 2027',
        url: 'https://demre.cl/calendario/calendario-proceso-2027',
        note: 'Resultados PAES y postulación desde el 04-01-2027',
      },
    ],
    keywords: [
      'puntaje ponderado',
      'calculadora paes',
      'simulador paes',
      'calcular puntaje ponderado',
      'puntaje nem',
      'puntaje ranking',
      'admisión 2027',
    ],
    inputs: [
      {
        id: 'grupoNem',
        label: 'Modalidad de egreso (tabla NEM)',
        type: 'select',
        required: true,
        defaultValue: 'a',
        options: [
          { value: 'a', label: 'Grupo A: Científico-Humanista diurno' },
          {
            value: 'b',
            label: 'Grupo B: CH adultos, vespertino, nocturno, exámenes libres o extranjero',
          },
          { value: 'c', label: 'Grupo C: Técnico-Profesional o artística' },
        ],
      },
      {
        id: 'promedioNem',
        label: 'Promedio de notas de enseñanza media (NEM)',
        type: 'number',
        unit: 'grade',
        placeholder: '6,28',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 7,
        tooltip:
          'Promedio de 1° a 4° medio con dos decimales. Si no lo sabes, ingresa tus promedios anuales en Opciones avanzadas.',
      },
      {
        id: 'lectora',
        label: 'Puntaje Competencia Lectora',
        type: 'number',
        unit: 'count',
        placeholder: '700',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 1000,
      },
      {
        id: 'm1',
        label: 'Puntaje Matemática 1 (M1)',
        type: 'number',
        unit: 'count',
        placeholder: '700',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 1000,
      },
      {
        id: 'historia',
        label: 'Puntaje Historia y Ciencias Sociales',
        type: 'number',
        unit: 'count',
        placeholder: '0',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 1000,
      },
      {
        id: 'ciencias',
        label: 'Puntaje Ciencias',
        type: 'number',
        unit: 'count',
        placeholder: '0',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 1000,
      },
      {
        id: 'm2',
        label: 'Puntaje Matemática 2 (M2)',
        type: 'number',
        unit: 'count',
        placeholder: '0',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 1000,
      },
      {
        id: 'pesoNem',
        label: 'Ponderación NEM (%)',
        type: 'number',
        unit: 'percent',
        required: true,
        defaultValue: 15,
        min: 0,
        max: 100,
        tooltip:
          'Las ponderaciones precargadas son las del ejemplo oficial del DEMRE: reemplázalas por las de tu carrera.',
      },
      {
        id: 'pesoRanking',
        label: 'Ponderación Ranking (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        defaultValue: 20,
        min: 0,
        max: 100,
      },
      {
        id: 'pesoLectora',
        label: 'Ponderación Competencia Lectora (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        defaultValue: 10,
        min: 0,
        max: 100,
      },
      {
        id: 'pesoM1',
        label: 'Ponderación M1 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        defaultValue: 35,
        min: 0,
        max: 100,
      },
      {
        id: 'pesoElectiva',
        label: 'Ponderación prueba electiva (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        defaultValue: 10,
        min: 0,
        max: 100,
      },
      {
        id: 'pesoM2',
        label: 'Ponderación M2 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        defaultValue: 10,
        min: 0,
        max: 100,
      },
      {
        id: 'ranking',
        label: 'Puntaje ranking (si lo conoces)',
        type: 'number',
        unit: 'count',
        required: false,
        min: 0,
        max: 1000,
        tooltip: 'Si lo dejas vacío se usa tu puntaje NEM, que es una estimación conservadora.',
      },
      {
        id: 'prom1',
        label: 'Promedio 1° medio',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 7,
      },
      {
        id: 'prom2',
        label: 'Promedio 2° medio',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 7,
      },
      {
        id: 'prom3',
        label: 'Promedio 3° medio',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 7,
      },
      {
        id: 'prom4',
        label: 'Promedio 4° medio',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 7,
      },
    ],
    postResultLink: {
      text: 'Estima tu ranking con estos mismos datos',
      href: '/calculadoras/calculadora-puntaje-nem-ranking',
      conserva: ['promColegio', 'maxColegio'],
    },
    seoTitle: 'Simulador puntaje ponderado PAES 2027',
    seoDescription:
      'Calcula tu puntaje ponderado PAES para la Admisión 2027 con tu NEM, ranking y las ponderaciones de tu carrera. Fórmula y tabla NEM oficiales del DEMRE.',
    faq: [
      {
        question: '¿Cómo se calcula el puntaje ponderado?',
        answer:
          'Se multiplica el puntaje de cada factor de selección por la ponderación que la carrera le asigna y se suman los resultados. Por ejemplo, con NEM 825 (15%), Ranking 870 (20%), Lectora 700 (10%), M1 900 (35%), electiva 820 (10%) y M2 840 (10%), el ponderado es 848,75 puntos, el mismo ejemplo que publica el DEMRE.',
      },
      {
        question: '¿Dónde encuentro las ponderaciones de mi carrera?',
        answer:
          'Cada universidad las define para cada carrera y el DEMRE publicó la oferta definitiva de carreras, vacantes y ponderaciones de la Admisión 2027 el 24-09-2026. Ingresa en el simulador los porcentajes exactos de la carrera que te interesa: deben sumar 100%.',
      },
      {
        question: '¿Qué prueba electiva se considera si rendí Historia y Ciencias?',
        answer:
          'Si rendiste ambas pruebas electivas, se considera el puntaje más alto. Las carreras que exigen M2 la ponderan con al menos un 5%.',
      },
      {
        question: '¿Cómo se convierte mi NEM a puntaje?',
        answer:
          'Tu NEM es el promedio de los promedios anuales de 1° a 4° medio, aproximado a dos decimales. Ese promedio se transforma a puntaje con la tabla oficial del DEMRE según tu modalidad de egreso: con 6,00 obtienes 713 puntos en el grupo A, 717 en el B y 715 en el C. Con 4,00 obtienes 100 y con 7,00, 1.000 puntos.',
      },
      {
        question: '¿Por qué mi ranking puede ser mayor que mi NEM?',
        answer:
          'El ranking compara tus notas con las de las tres generaciones anteriores de tu establecimiento. Si tu promedio supera el promedio histórico de tu colegio, tu puntaje ranking sube por sobre tu NEM y llega a 1.000 si igualas o superas el máximo histórico. Para la Admisión 2027 se aplica la fórmula vigente; el Nuevo Ranking rige desde el Proceso de Admisión 2028.',
      },
      {
        question: '¿Cuándo salen los resultados PAES de la Admisión 2027?',
        answer:
          'Según el calendario del DEMRE, los resultados de la PAES Regular se publican el 04-01-2027 a las 08:00, y la postulación a las carreras va desde ese día a las 09:00 hasta el 07-01-2027 a las 13:00. Los resultados de selección salen el 18-01-2027 a las 12:00 y la primera etapa de matrícula va del 19 al 21 de enero.',
      },
    ],
  },
  {
    id: 'promedio-notas',
    name: 'Calculadora de Promedio de Notas',
    description:
      'Escribe tus notas de 1,0 a 7,0 y mira el promedio al instante. Lleva varios ramos, pega una lista y copia el resumen.',
    slug: 'calculadora-promedio-notas',
    category: 'educacion',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'BCN Ley Chile — Decreto 67/2018 Mineduc',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1127255',
        note: 'Art. 8: escala 1,0 a 7,0 y aprobación 4,0; art. 10: promoción con 4,5 y 5,0',
      },
      {
        name: 'Mineduc — Texto del Decreto 67/2018 (PDF)',
        url: 'https://especial.mineduc.cl/wp-content/uploads/sites/31/2020/08/Decreto-67_31-DIC-2018.pdf',
        note: 'Art. 9: ponderaciones definidas por la planificación docente; art. 18 h: evaluación final máximo 30%',
      },
    ],
    keywords: [
      'calculadora promedio de notas',
      'calcular promedio',
      'promedio ponderado notas',
      'promedio de notas chile',
      'qué nota necesito para aprobar',
    ],
    inputs: [
      {
        id: 'nota1',
        label: 'Nota 1',
        type: 'number',
        unit: 'grade',
        placeholder: '5,5',
        required: true,
        min: 1,
        max: 7,
      },
      {
        id: 'peso1',
        label: 'Ponderación nota 1 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 100,
      },
      {
        id: 'nota2',
        label: 'Nota 2',
        type: 'number',
        unit: 'grade',
        placeholder: '6,0',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 7,
      },
      {
        id: 'peso2',
        label: 'Ponderación nota 2 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 100,
      },
      {
        id: 'nota3',
        label: 'Nota 3',
        type: 'number',
        unit: 'grade',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 7,
      },
      {
        id: 'peso3',
        label: 'Ponderación nota 3 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 100,
      },
      {
        id: 'nota4',
        label: 'Nota 4',
        type: 'number',
        unit: 'grade',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 7,
      },
      {
        id: 'peso4',
        label: 'Ponderación nota 4 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 100,
      },
      {
        id: 'nota5',
        label: 'Nota 5',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 7,
      },
      {
        id: 'peso5',
        label: 'Ponderación nota 5 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        min: 0,
        max: 100,
      },
      {
        id: 'nota6',
        label: 'Nota 6',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 7,
      },
      {
        id: 'peso6',
        label: 'Ponderación nota 6 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        min: 0,
        max: 100,
      },
      {
        id: 'nota7',
        label: 'Nota 7',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 7,
      },
      {
        id: 'peso7',
        label: 'Ponderación nota 7 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        min: 0,
        max: 100,
      },
      {
        id: 'nota8',
        label: 'Nota 8',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 7,
      },
      {
        id: 'peso8',
        label: 'Ponderación nota 8 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        min: 0,
        max: 100,
      },
      {
        id: 'redondeo',
        label: 'Aproximación del promedio',
        type: 'select',
        required: false,
        defaultValue: 'decima',
        options: [
          { value: 'decima', label: 'A la décima (5,45 → 5,5)' },
          { value: 'centesima', label: 'A la centésima (5,454 → 5,45)' },
        ],
        tooltip:
          'Cómo se aproxima el promedio lo define el reglamento de evaluación de tu colegio.',
      },
      {
        id: 'notaObjetivo',
        label: 'Nota que quieres alcanzar',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 7,
        tooltip: 'Se usa si tus ponderaciones suman menos de 100%. Si la dejas vacía se usa 4,0.',
      },
    ],
    seoTitle: 'Calculadora de promedio de notas (1 a 7)',
    seoDescription:
      'Calcula tu promedio simple o ponderado en escala de 1,0 a 7,0 y qué nota necesitas para aprobar con 4,0. Basado en el Decreto 67 del Mineduc.',
    faq: [
      {
        question: '¿Cómo se calcula el promedio de notas?',
        answer:
          'Si todas las notas valen lo mismo, se suman y se dividen por la cantidad de notas: (5,0 + 6,0 + 4,5) ÷ 3 = 5,17. Si tienen ponderaciones, cada nota se multiplica por su porcentaje y se suman los resultados: 5,0 × 30% + 6,0 × 30% + 4,5 × 40% = 5,1.',
      },
      {
        question: '¿Cuál es la nota mínima para aprobar en Chile?',
        answer:
          'En la educación básica y media la escala va de 1,0 a 7,0, hasta con un decimal, y la calificación mínima de aprobación es 4,0, según el artículo 8 del Decreto 67 de 2018 del Mineduc.',
      },
      {
        question: '¿Qué nota necesito en la prueba que me falta?',
        answer:
          'Elige «Con porcentajes» y escribe cuánto vale cada nota. Si suman menos de 100%, aparece la nota que necesitas en lo que falta para llegar a 4,0 o a la meta que escribas. Si haría falta más de 7,0, la calculadora te dice que esa meta ya no se alcanza.',
      },
      {
        question: '¿Cuánto puede pesar el examen final?',
        answer:
          'Si la nota final de la asignatura es un promedio ponderado, la evaluación final no puede pesar más de un 30%, según el artículo 18 letra h del Decreto 67. La cantidad de notas y sus ponderaciones las define el docente de acuerdo con su planificación.',
      },
      {
        question: '¿Repito de curso si tengo un ramo rojo?',
        answer:
          'No necesariamente: con una asignatura reprobada pasas de curso si tu promedio final anual es 4,5 o más, y con dos reprobadas, si es 5,0 o más (contando las reprobadas). Además necesitas al menos 85% de asistencia. Religión, Consejo de Curso y Orientación no cuentan para el promedio.',
      },
      {
        question: '¿El 3,95 sube a 4,0?',
        answer:
          'Depende del reglamento de evaluación de tu establecimiento: el Decreto 67 fija la escala con un decimal, pero no cómo se aproxima. Por eso la calculadora te deja elegir la aproximación y siempre muestra también el promedio exacto.',
      },
    ],
  },
  {
    id: 'escala-notas',
    name: 'Calculadora Escala de Notas',
    description:
      'Convierte un puntaje a nota de 1,0 a 7,0 con la exigencia que elijas (60% por defecto) y calcula el puntaje mínimo para aprobar con 4,0.',
    slug: 'calculadora-escala-notas',
    category: 'educacion',
    featured: false,
    phase: 1,
    lastReviewed: '2026-11-04',
    sources: [
      {
        name: 'BCN Ley Chile — Decreto 67/2018 Mineduc',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1127255',
        note: 'Art. 8: escala 1,0 a 7,0 con un decimal y aprobación 4,0',
      },
      {
        name: 'Mineduc — Texto del Decreto 67/2018 (PDF)',
        url: 'https://especial.mineduc.cl/wp-content/uploads/sites/31/2020/08/Decreto-67_31-DIC-2018.pdf',
        note: 'Art. 18: el reglamento de cada establecimiento define sus normas de evaluación',
      },
    ],
    keywords: [
      'escala de notas',
      'generar escala de notas',
      'escala de notas del 60',
      'generador de escala de notas',
      'calculadora escala de notas',
      'nota mínima para aprobar',
      'escala 60%',
      'puntaje a nota',
    ],
    inputs: [
      {
        id: 'puntajeMaximo',
        label: 'Puntaje máximo de la prueba',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '60',
        required: true,
        min: 1,
      },
      {
        id: 'puntajeObtenido',
        label: 'Puntaje obtenido',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '42',
        required: false,
        defaultValue: 0,
        min: 0,
      },
      {
        id: 'exigencia',
        label: 'Exigencia para el 4,0 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        defaultValue: 60,
        min: 1,
        max: 100,
        tooltip:
          'Porcentaje del puntaje que equivale a la nota 4,0. El 60% es lo más usado, pero lo define tu colegio o profesor.',
      },
      {
        id: 'notaMinima',
        label: 'Nota mínima de la escala',
        type: 'number',
        unit: 'grade',
        required: false,
        defaultValue: 1,
        min: 1,
        max: 7,
      },
      {
        id: 'notaMaxima',
        label: 'Nota máxima de la escala',
        type: 'number',
        unit: 'grade',
        required: false,
        defaultValue: 7,
        min: 1,
        max: 7,
      },
      {
        id: 'notaAprobacion',
        label: 'Nota de aprobación',
        type: 'number',
        unit: 'grade',
        required: false,
        defaultValue: 4,
        min: 1,
        max: 7,
      },
    ],
    seoTitle: 'Generar escala de notas al 60%: puntaje a nota',
    seoDescription:
      'Genera tu escala de notas del 60% (o la exigencia que elijas) de 1,0 a 7,0 en Chile: convierte puntaje a nota y calcula el mínimo para el 4,0.',
    faq: [
      {
        question: '¿Qué significa una escala al 60%?',
        answer:
          'Que necesitas el 60% del puntaje total para obtener un 4,0. En una prueba de 60 puntos, el 4,0 se logra con 36 puntos. Bajo ese puntaje la nota va de 1,0 a 4,0, y sobre él, de 4,0 a 7,0.',
      },
      {
        question: '¿Cómo se calcula la nota con la escala?',
        answer:
          'Si tu puntaje es menor que el de aprobación: nota = 1 + 3 × puntaje ÷ puntaje de aprobación. Si es igual o mayor: nota = 4 + 3 × (puntaje − puntaje de aprobación) ÷ (puntaje máximo − puntaje de aprobación). Con 45 de 60 puntos al 60% obtienes 4 + 3 × 9 ÷ 24 = 5,1.',
      },
      {
        question: '¿La exigencia del 60% es obligatoria por ley?',
        answer:
          'No. El Decreto 67 del Mineduc fija la escala de 1,0 a 7,0 y la aprobación con 4,0, pero no la exigencia: cada establecimiento la define en su reglamento de evaluación. Por eso puedes cambiarla en la calculadora (por ejemplo, 50% o 70%).',
      },
      {
        question: '¿Cómo se aproxima la nota?',
        answer:
          'La calculadora muestra la nota con un decimal, aproximando desde la centésima 5 hacia arriba (5,05 → 5,1), y también la nota exacta. La forma oficial de aproximar la define el reglamento de tu establecimiento.',
      },
    ],
  },
  {
    id: 'subsidio-arriendo',
    name: 'Calculadora Subsidio de Arriendo',
    description:
      'Estima el aporte mensual del subsidio de arriendo: 170 UF del llamado regular (hasta 4,2 UF/mes) o 213 UF del especial para personas mayores y con discapacidad.',
    slug: 'calculadora-subsidio-arriendo',
    category: 'vivienda',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'ChileAtiende — Subsidio de arriendo de vivienda',
        url: 'https://www.chileatiende.gob.cl/fichas/29888-subsidio-de-arriendo-de-vivienda',
        note: 'Llamado regular 2026 (Res. Ex. N°809): 170 UF, topes y requisitos',
      },
      {
        name: 'MINVU — Subsidio arriendo personas mayores y con discapacidad 2026',
        url: 'https://www.minvu.gob.cl/postulacion/subsidio-de-arriendo-para-personas-mayores-y-personas-con-discapacidad-llamado-de-2026/',
        note: 'Llamado especial (Res. Ex. N°808): 213 UF, postulación cerrada el 08-10-2026',
      },
      {
        name: 'MINVU — Llamado regular subsidio de arriendo 2026',
        url: 'https://www.minvu.gob.cl/postulacion/llamado-regular-subsidio-de-arriendo-2026',
        note: 'Regiones con tope de 13 UF y 4,9 UF, montos y postulación del 07-07 al 07-08-2026',
      },
    ],
    keywords: [
      'subsidio de arriendo',
      'calculadora subsidio arriendo',
      'subsidio arriendo minvu',
      '170 uf arriendo',
      'subsidio arriendo adultos mayores',
      'subsidio de arriendo 2027',
      'postulación subsidio arriendo 2027',
    ],
    inputs: [
      {
        id: 'modalidad',
        label: 'Modalidad del llamado',
        type: 'select',
        required: true,
        defaultValue: 'regular',
        options: [
          { value: 'regular', label: 'Regular (último llamado: julio-agosto de 2026)' },
          {
            value: 'especial-pm-pcd',
            label: 'Especial personas mayores o con discapacidad (último: sept.-oct. de 2026)',
          },
        ],
      },
      {
        id: 'arriendoMensual',
        label: 'Arriendo mensual pactado',
        type: 'number',
        unit: 'CLP',
        placeholder: '$360.000',
        required: true,
        min: 0,
        tooltip:
          'Llamado regular: máximo 11 UF, o 13 UF en Arica y Parinacota, Tarapacá, Antofagasta, Atacama, RM, Aysén y Magallanes.',
      },
      {
        id: 'zonaNorteSurRM',
        label:
          '¿La vivienda está en Arica y Parinacota, Tarapacá, Antofagasta, Atacama, RM, Aysén o Magallanes?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'En esas regiones el llamado regular sube el arriendo máximo a 13 UF y el aporte mensual a 4,9 UF.',
      },
      {
        id: 'ingresoFamiliar',
        label: 'Ingreso familiar mensual',
        type: 'number',
        unit: 'CLP',
        placeholder: '$800.000',
        required: true,
        min: 0,
        tooltip:
          'Regular: entre 7 y 25 UF. Especial PM/PcD: entre 5 y 25 UF. En ambos, el máximo sube 8 UF por cada integrante sobre el tercero.',
      },
      {
        id: 'integrantes',
        label: 'Integrantes de la familia',
        type: 'number',
        unit: 'count',
        placeholder: '3',
        required: true,
        min: 1,
      },
      {
        id: 'rsh70',
        label: '¿Tu hogar está dentro del 70% más vulnerable del RSH?',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
    ],
    seoTitle: 'Subsidio de arriendo 2027: monto, requisitos y fechas',
    seoDescription:
      'Estima el subsidio de arriendo: 170 UF del llamado regular (tope 4,2 UF/mes) o 213 UF del especial PM/PcD con cobertura hasta 90%.',
    faq: [
      {
        question: '¿Cuándo se postula al subsidio de arriendo 2027?',
        answer:
          'El MINVU todavía no publica las fechas de 2027 (revisado el 22-12-2026). En 2026 el llamado regular recibió postulaciones del 7 de julio al 7 de agosto y el especial para personas mayores y con discapacidad, del 8 de septiembre al 8 de octubre. Ambos están cerrados. Esta calculadora usa las reglas de 2026 hasta que se publique el nuevo llamado.',
      },
      {
        question: '¿Cuánto entrega el subsidio de arriendo regular?',
        answer:
          'El llamado regular 2026 entrega 170 UF repartidas mensualmente con un tope de 4,2 UF por mes, usable de forma consecutiva o fragmentada en un máximo de 8 años. El arriendo no puede superar 11 UF y se exige un ahorro mínimo de 4 UF; la familia paga la parte restante del arriendo.',
      },
      {
        question: '¿Qué cambia en algunas regiones?',
        answer:
          'En todas las comunas de Arica y Parinacota, Tarapacá, Antofagasta, Atacama, Metropolitana, Aysén y Magallanes el arriendo máximo sube a 13 UF y el aporte mensual del llamado regular a 4,9 UF.',
      },
      {
        question: '¿Qué requisitos de ingreso y RSH se piden?',
        answer:
          'En ambos llamados se exige RSH dentro del 70% más vulnerable. El regular pide ingreso familiar entre 7 y 25 UF; el especial entre 5 y 25 UF. En ambos, el ingreso máximo sube 8 UF por cada integrante sobre el tercero.',
      },
      {
        question: '¿Qué es el llamado especial para personas mayores y con discapacidad?',
        answer:
          'Entrega un subsidio único de 213 UF distribuido mensualmente, con cobertura de hasta el 90% del arriendo y sin exigir ahorro mínimo. Aplica a personas sobre 60 años (o que los cumplan en el año) o personas con discapacidad de 18 o más inscritas en el RND. El último llamado cerró el 08-10-2026.',
      },
      {
        question: '¿Qué puedo preparar antes del próximo llamado?',
        answer:
          'Según las reglas de 2026: inscripción y datos al día en el Registro Social de Hogares (hasta el 70%), al menos 4 UF en una cuenta de ahorro para la vivienda si postulas al llamado regular, ingresos familiares dentro del rango y, para el especial, 60 años o inscripción en el Registro Nacional de la Discapacidad. No necesitas tener elegida la vivienda para simular el aporte.',
      },
    ],
  },
  {
    id: 'asignacion-por-muerte',
    name: 'Calculadora Asignación por Muerte',
    description:
      'Estima el reembolso de gastos funerarios: Asignación por Muerte (tope 3 IMM no remuneracionales) o cuota mortuoria de 15 UF según el régimen previsional.',
    slug: 'calculadora-asignacion-por-muerte',
    category: 'beneficios',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'ChileAtiende — Asignación por Muerte',
        url: 'https://www.chileatiende.gob.cl/fichas/5300-asignacion-por-muerte',
        note: 'Topes, beneficiarios y documentos del beneficio mortuorio del IPS',
      },
    ],
    keywords: [
      'asignación por muerte',
      'cuota mortuoria',
      'calculadora cuota mortuoria',
      'gastos funerarios chile',
      'beneficio mortuorio ips',
      '15 uf funeral',
    ],
    inputs: [
      {
        id: 'regimen',
        label: 'Régimen previsional de la persona fallecida',
        type: 'select',
        required: true,
        defaultValue: 'ips-antiguo',
        options: [
          {
            value: 'ips-antiguo',
            label: 'Antiguo sistema previsional (Asignación por Muerte)',
          },
          {
            value: 'afp',
            label: 'Afiliado a AFP o pensionado por renta vitalicia',
          },
          { value: 'pgu', label: 'Pensionado con PGU' },
        ],
      },
      {
        id: 'gastosFunerarios',
        label: 'Gastos funerarios (según factura)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.200.000',
        required: true,
        min: 0,
        tooltip: 'Se requiere la factura original de la funeraria, entre otros documentos.',
      },
    ],
    seoTitle: 'Asignación por Muerte 2026: calcula el reembolso funerario',
    seoDescription:
      'Calcula el beneficio mortuorio: Asignación por Muerte hasta $1.070.445 (3 IMM) o cuota mortuoria de 15 UF para AFP, PGU y renta vitalicia.',
    faq: [
      {
        question: '¿Cuál es el tope de la Asignación por Muerte?',
        answer:
          'El tope es 3 ingresos mínimos para fines no remuneracionales vigentes a la fecha de la defunción, equivalente a $1.070.445 con el valor actual. El reembolso cubre los gastos funerarios hasta ese monto.',
      },
      {
        question: '¿Qué es la cuota mortuoria de 15 UF?',
        answer:
          'Para afiliados a AFP (trabajadores o pensionados) la cuota mortuoria llega hasta 15 UF financiada con el saldo de la cuenta; si la persona recibía aporte solidario o PGU, el Estado cubre la diferencia hasta 15 UF. Quienes perciben PGU (desde el 01-02-2022) la cobran al IPS, y con renta vitalicia siempre existe cuota mortuoria.',
      },
      {
        question: '¿Quiénes tienen derecho al monto máximo?',
        answer:
          'El cónyuge, los hijos o el padre o la madre que se hagan cargo del funeral tienen derecho al monto máximo de la Asignación por Muerte.',
      },
      {
        question: '¿Qué documentos se necesitan?',
        answer:
          'Principalmente la factura original de la funeraria, junto con los documentos de respaldo que exige la ficha del trámite en ChileAtiende.',
      },
    ],
  },
  {
    id: 'tope-imponible-90-uf',
    name: 'Calculadora Tope Imponible 90 UF',
    description:
      'Calcula los topes imponibles vigentes en pesos (90 UF para AFP y salud; 135,2 UF para el seguro de cesantía) y las cotizaciones sobre el sueldo topado.',
    slug: 'calculadora-tope-imponible-90-uf',
    category: 'sueldo',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'Dirección del Trabajo — Tope imponible AFP y salud',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-118076.html',
        note: 'Tope de 90 UF mensuales para cotizaciones de AFP y salud (Res. Ex. 237 SP)',
      },
      {
        name: 'Dirección del Trabajo — Tope imponible seguro de cesantía',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-118077.html',
        note: 'Tope de 135,2 UF para el seguro de cesantía (Res. Ex. 236 SP)',
      },
    ],
    keywords: [
      'tope imponible',
      'tope imponible 90 uf',
      'calculadora tope imponible',
      'tope afp salud',
      'tope seguro cesantía 135 uf',
      'sueldo sobre tope imponible',
    ],
    inputs: [
      {
        id: 'sueldoImponible',
        label: 'Sueldo imponible mensual',
        type: 'number',
        unit: 'CLP',
        placeholder: '$4.000.000',
        required: true,
        min: 0,
        tooltip:
          'Base sobre la que se calculan las cotizaciones de AFP (10%), salud (7%) y seguro de cesantía (0,6% en contrato indefinido).',
      },
    ],
    seoTitle: 'Tope Imponible 90 UF 2026: calcula tus cotizaciones topadas',
    seoDescription:
      'Calcula el tope imponible en pesos: 90 UF para AFP y salud, 135,2 UF para el seguro de cesantía, y las cotizaciones sobre el sueldo topado.',
    faq: [
      {
        question: '¿Cuál es el tope imponible vigente?',
        answer:
          'Las cotizaciones de AFP y salud se calculan hasta un tope de 90 UF mensuales. El seguro de cesantía tiene un tope separado de 135,2 UF. La parte del sueldo sobre cada tope no paga esa cotización.',
      },
      {
        question: '¿Qué cotizaciones se calculan sobre el sueldo topado?',
        answer:
          'La cotización obligatoria de AFP es el 10% y la de salud el 7%, ambas sobre el sueldo con tope de 90 UF. El seguro de cesantía del trabajador con contrato indefinido es el 0,6% sobre el sueldo con tope de 135,2 UF.',
      },
      {
        question: '¿Qué pasa con el sueldo sobre el tope?',
        answer:
          'El exceso sobre el tope imponible no paga cotizaciones previsionales ni de salud. La calculadora muestra ese exceso como “sin cotizaciones”.',
      },
      {
        question: '¿El tope cambia?',
        answer:
          'Sí: el tope en UF se actualiza anualmente por la Superintendencia de Pensiones (en 2026 quedó en 90 UF para AFP/salud y 135,2 UF para cesantía) y su valor en pesos varía con la UF del mes.',
      },
    ],
  },
  {
    id: 'puntaje-nem-ranking',
    name: 'Calculadora Puntaje NEM y Ranking',
    description:
      'Pasa tus notas de enseñanza media a puntaje NEM con la tabla 2027 del DEMRE, estima tu ranking y lleva los datos al simulador de puntaje ponderado.',
    slug: 'calculadora-puntaje-nem-ranking',
    category: 'educacion',
    featured: false,
    phase: 1,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'DEMRE — Notas de Enseñanza Media (NEM)',
        url: 'https://demre.cl/paes/factores-seleccion/notas-ensenanza-media',
        note: 'Cálculo del promedio NEM con dos decimales de 1° a 4° medio',
      },
      {
        name: 'DEMRE — Tabla de transformación NEM (Admisión 2027)',
        url: 'https://demre.cl/paes/factores-seleccion/tabla-transformacion-nem',
        note: 'Tablas oficiales grupos A, B y C en escala de 100 a 1.000 puntos',
      },
      {
        name: 'DEMRE — Puntaje ranking',
        url: 'https://demre.cl/paes/factores-seleccion/puntaje-ranking',
        note: 'Fórmula del ranking por nivel con PROM y MAX de tres generaciones anteriores',
      },
    ],
    keywords: [
      'calculadora nem',
      'puntaje nem',
      'calcular puntaje nem',
      'puntaje ranking',
      'tabla nem 2027',
      'nem a puntaje paes',
    ],
    inputs: [
      {
        id: 'grupoNem',
        label: 'Modalidad de egreso (tabla NEM)',
        type: 'select',
        required: true,
        defaultValue: 'a',
        options: [
          { value: 'a', label: 'Grupo A: Científico-Humanista diurno' },
          {
            value: 'b',
            label: 'Grupo B: CH adultos, vespertino, nocturno, exámenes libres o extranjero',
          },
          { value: 'c', label: 'Grupo C: Técnico-Profesional o artística' },
        ],
      },
      {
        id: 'promedioNem',
        label: 'Promedio final de enseñanza media, si ya lo sabes',
        type: 'number',
        unit: 'grade',
        placeholder: '6,28',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 7,
        tooltip: 'Si lo escribes, reemplaza a los cuatro promedios anuales de abajo.',
      },
      {
        id: 'prom1',
        label: 'Promedio 1° medio',
        type: 'number',
        unit: 'grade',
        placeholder: '6,2',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 7,
      },
      {
        id: 'prom2',
        label: 'Promedio 2° medio',
        type: 'number',
        unit: 'grade',
        placeholder: '6,3',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 7,
      },
      {
        id: 'prom3',
        label: 'Promedio 3° medio',
        type: 'number',
        unit: 'grade',
        placeholder: '6,3',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 7,
      },
      {
        id: 'prom4',
        label: 'Promedio 4° medio',
        type: 'number',
        unit: 'grade',
        placeholder: '6,3',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 7,
      },
      {
        id: 'promColegio',
        label: 'Promedio histórico de tu colegio (nota 4,0–7,0 o puntaje)',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 1000,
        tooltip:
          'Promedio de las 3 generaciones anteriores. Si no lo conoces, déjalo vacío y se usará ranking = NEM como estimación conservadora.',
      },
      {
        id: 'maxColegio',
        label: 'Máximo histórico de tu colegio (nota 4,0–7,0 o puntaje)',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 1000,
        tooltip: 'Promedio máximo de las 3 generaciones anteriores de tu colegio.',
      },
    ],
    postResultLink: {
      text: 'Calcula tu puntaje ponderado PAES con estos mismos datos',
      href: '/calculadoras/calculadora-puntaje-ponderado-paes',
      conserva: [
        'lectora',
        'm1',
        'historia',
        'ciencias',
        'm2',
        'pesoNem',
        'pesoRanking',
        'pesoLectora',
        'pesoM1',
        'pesoElectiva',
        'pesoM2',
        'ranking',
      ],
    },
    seoTitle: 'Calculadora puntaje NEM y ranking 2027',
    seoDescription:
      'Convierte tus notas de enseñanza media a puntaje NEM con la tabla oficial del DEMRE 2027 y estima tu puntaje ranking con la fórmula oficial.',
    faq: [
      {
        question: '¿Cómo se calcula el promedio NEM?',
        answer:
          'Se suman los promedios anuales de 1° a 4° medio y se dividen por la cantidad de cursos cursados, aproximando el resultado a dos decimales. Por ejemplo, con 6,2; 6,3; 6,3 y 6,3 el promedio es 6,275, que se aproxima a 6,28 y equivale a 793 puntos en el grupo A.',
      },
      {
        question: '¿Qué tabla NEM me corresponde?',
        answer:
          'El Grupo A aplica a enseñanza Humanístico-Científica diurna; el Grupo B a HC de adultos, vespertina, nocturna, exámenes libres o estudios en el extranjero; y el Grupo C a enseñanza Técnico-Profesional o artística.',
      },
      {
        question: '¿Cómo estima la calculadora el puntaje ranking?',
        answer:
          'Para cada curso aplica la fórmula del DEMRE: si tu nota es menor o igual al promedio histórico de las tres generaciones anteriores de tu colegio, tu ranking de ese nivel es igual a tu NEM; si supera el promedio, sube linealmente hasta 1.000 puntos al alcanzar el máximo histórico. Si no conoces los datos de tu colegio, muestra tu puntaje NEM como estimación conservadora (nunca es el ranking oficial).',
      },
    ],
  },
  {
    id: 'semana-corrida',
    name: 'Calculadora de Semana Corrida (art. 45)',
    description:
      'Calcula el pago de los domingos y festivos para trabajadores con remuneración variable diaria (comisiones o trato): divide lo variable ganado en la semana por los días que legalmente debías trabajar y multiplica por los domingos y festivos.',
    slug: 'calculadora-semana-corrida',
    category: 'sueldo',
    featured: true,
    phase: 1,
    lastReviewed: '2026-11-04',
    sources: [
      {
        name: 'Dirección del Trabajo — Cómo se calcula la semana corrida',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60203.html',
        note: 'Fórmula del promedio diario variable por cada domingo y festivo',
      },
      {
        name: 'BCN Ley Chile — Código del Trabajo, art. 45',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
        note: 'Derecho a remuneración por los días domingo y festivos',
      },
      {
        name: 'Dirección del Trabajo — Remuneraciones consideradas en semana corrida',
        url: 'https://dt.gob.cl/portal/1628/w3-article-95845.html',
        note: 'Solo remuneraciones variables principales y ordinarias; excluye pagos accesorios o extraordinarios',
      },
    ],
    keywords: [
      'semana corrida',
      'calculadora semana corrida',
      'cómo se calcula la semana corrida',
      'artículo 45 código del trabajo',
      'semana corrida comisiones',
    ],
    inputs: [
      {
        id: 'remuneracionVariableSemanal',
        label: 'Remuneración variable ganada en la semana',
        type: 'number',
        unit: 'CLP',
        placeholder: '$100.000',
        required: true,
        min: 0,
        tooltip:
          'Solo la parte variable devengada día a día (comisiones, trato). No incluyas sueldo base, gratificación, aguinaldos ni bonos extraordinarios.',
      },
      {
        id: 'diasDebioTrabajar',
        label: 'Días que legalmente debías trabajar en la semana',
        type: 'number',
        unit: 'days',
        placeholder: '5',
        required: true,
        defaultValue: 5,
        min: 1,
        max: 6,
      },
      {
        id: 'domingosYFestivos',
        label: 'Domingos y festivos de la semana',
        type: 'number',
        unit: 'days',
        placeholder: '1',
        required: true,
        defaultValue: 1,
        min: 0,
        max: 7,
        tooltip:
          'En una semana sin feriados es 1 (el domingo). Si hubo un festivo hábil en tu jornada, suma ese día.',
      },
      {
        id: 'semanasMes',
        label: 'Semanas a proyectar en el mes',
        type: 'number',
        unit: 'count',
        required: false,
        min: 1,
        max: 5,
        tooltip: 'Si ingresas entre 2 y 5, estima el total mensual suponiendo semanas iguales.',
      },
      {
        id: 'sueldoBaseSemanalOpcional',
        label: 'Sueldo base semanal (opcional, solo informativo)',
        type: 'number',
        unit: 'CLP',
        required: false,
        min: 0,
        tooltip:
          'No entra al cálculo de la semana corrida; solo se suma para mostrarte el total semanal.',
      },
    ],
    seoTitle: 'Calculadora de semana corrida (art. 45)',
    seoDescription:
      'Calcula tu semana corrida si ganas comisiones o trato: promedio diario variable por cada domingo y festivo, según la Dirección del Trabajo.',
    faq: [
      {
        question: '¿Cómo se calcula la semana corrida?',
        answer:
          'Se suman las remuneraciones variables devengadas en la semana, se dividen por el número de días que el trabajador legalmente debió laborar en ese período semanal y el resultado se multiplica por los domingos y festivos de la semana. Por ejemplo, $100.000 en 5 días con un domingo da $20.000 de semana corrida.',
      },
      {
        question: '¿Se incluye el sueldo base en el promedio de la semana corrida?',
        answer:
          'No. Si tienes sueldo mensual fijo más comisiones, el sueldo fijo ya remunera los días domingo y festivos, por lo que el promedio de la semana corrida se calcula exclusivamente con la parte variable.',
      },
      {
        question: '¿Entran las gratificaciones, aguinaldos o bonos extraordinarios?',
        answer:
          'No. Según la Dirección del Trabajo, para el cálculo del promedio diario no se consideran pagos accesorios o extraordinarios como gratificaciones, aguinaldos ni bonificaciones extraordinarias.',
      },
    ],
  },
  {
    id: 'ipc',
    name: 'Calculadora de IPC',
    description:
      'Calcula la variación del Índice de Precios al Consumidor (IPC) entre dos meses y reajusta cualquier monto en pesos con la serie mensual oficial del INE (base anual 2023 = 100).',
    slug: 'calculadora-ipc',
    category: 'conversiones',
    featured: true,
    phase: 1,
    lastReviewed: '2026-11-22',
    sources: [
      {
        name: 'INE — Índice de Precios al Consumidor (IPC)',
        url: 'https://www.ine.gob.cl/estadisticas/economia/indices-de-precio-e-inflacion/indice-de-precios-al-consumidor',
        note: 'Publicación oficial mensual del Instituto Nacional de Estadísticas',
      },
      {
        name: 'INE — Uso de la Calculadora IPC (base anual 2023 = 100)',
        url: 'https://www.ine.gob.cl/docs/default-source/%C3%ADndice-de-precios-al-consumidor/metodologias/base-anual-2023-100/5---uso-calculadora-ipc.pdf',
        note: 'Fórmula de variación y elección del mes inicial y final',
      },
    ],
    keywords: [
      'calculadora ipc',
      'calcular ipc',
      'reajuste ipc',
      'variación ipc entre fechas',
      'calculadora ipc ine',
      'ipc acumulado',
    ],
    inputs: [
      {
        id: 'monto',
        label: 'Monto a reajustar',
        type: 'number',
        unit: 'CLP',
        placeholder: '$100.000',
        required: true,
        min: 0,
      },
      {
        id: 'mesInicial',
        label: 'Mes inicial',
        type: 'select',
        required: true,
        defaultValue: '2025-09',
        options: IPC_PERIODOS,
        tooltip:
          'Para la variación de un mes, elige el mes inmediatamente anterior; para la acumulada del año, elige diciembre del año anterior (criterio INE).',
      },
      {
        id: 'mesFinal',
        label: 'Mes final',
        type: 'select',
        required: true,
        defaultValue: IPC_ULTIMO_MES,
        options: IPC_PERIODOS,
      },
    ],
    seoTitle: 'Calculadora IPC Chile: variación y reajuste',
    seoDescription:
      'Calcula la variación del IPC entre dos meses y reajusta un monto en pesos con la serie oficial del INE (base 2023 = 100).',
    faq: [
      {
        question: '¿Cuál es la fórmula para reajustar un monto por IPC?',
        answer:
          'La variación porcentual es (IPC final ÷ IPC inicial − 1) × 100, y el monto reajustado es monto × (IPC final ÷ IPC inicial), usando los índices de la serie oficial del INE base anual 2023 = 100.',
      },
      {
        question: '¿Qué mes inicial debo elegir para la variación mensual o acumulada?',
        answer:
          'Según la guía de la Calculadora IPC del INE, para incluir la inflación del primer mes del período debes seleccionar como mes inicial el mes inmediatamente anterior. Para la variación acumulada del año en curso, el mes inicial es diciembre del año anterior.',
      },
      {
        question: '¿Cuándo publica el INE el nuevo dato del IPC?',
        answer:
          'El INE publica el boletín mensual del IPC a las 08:00 horas dentro de los primeros ocho días de cada mes con el índice del mes anterior.',
      },
    ],
  },
  {
    id: 'dias-administrativos',
    name: 'Calculadora de días administrativos',
    description:
      'Consulta tus días administrativos usados y disponibles en el año calendario y simula una solicitud de permiso con goce de remuneraciones para funcionarios del sector público y municipales. El saldo no implica autorización.',
    slug: 'calculadora-dias-administrativos',
    category: 'servicios',
    featured: false,
    phase: 2,
    lastReviewed: '2026-11-19',
    seoTitle: 'Calculadora de días administrativos: saldo y medios días',
    seoDescription:
      'Consulta tus días administrativos usados y disponibles en el año y simula un permiso con goce de remuneraciones en el sector público y municipal.',
    sources: [
      {
        name: 'BCN — DFL 29, texto refundido Ley 18.834, arts. 108 y 109',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=236392',
        note: 'Cupo anual, fraccionamiento y facultad de conceder o denegar el permiso.',
      },
      {
        name: 'BCN — Ley 18.883, arts. 107 y 108',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=30256',
        note: 'Permisos para funcionarios municipales y facultad del alcalde.',
      },
    ],
    keywords: [
      'días administrativos',
      'sector público',
      'medios días administrativos',
      'saldo días administrativos',
      'permisos funcionarios municipales',
    ],
    inputs: [
      {
        id: 'diasCompletosUsados',
        label: 'Días completos usados este año (sin contar medios días)',
        type: 'number',
        unit: 'days',
        min: 0,
        defaultValue: 0,
        allowDotDecimal: true,
        rejectInvalidNumber: true,
        tooltip: 'Ingresa solo los días completos; registra los medios días en el siguiente campo.',
      },
      {
        id: 'mediosDiasUsados',
        label: 'Cantidad de medios días usados este año (ej.: 3 = 1,5 días)',
        type: 'number',
        unit: 'count',
        min: 0,
        defaultValue: 0,
        allowDotDecimal: true,
        rejectInvalidNumber: true,
        tooltip:
          'Cada medio día cuenta como 0,5 días. Por ejemplo, ingresa 3 si usaste tres medios días.',
      },
      {
        id: 'diasSolicitados',
        label: 'Días que quieres solicitar ahora (opcional)',
        type: 'select',
        defaultValue: 'saldo',
        options: [
          { value: 'saldo', label: 'Solo consultar saldo' },
          ...Array.from({ length: CUPO_DIAS_ADMINISTRATIVOS * 2 + 1 }, (_, medios) => ({
            value: String(medios / 2),
            label: `${(medios / 2).toLocaleString('es-CL')} días`,
          })),
        ],
      },
    ],
    faq: [
      {
        question: '¿Cuántos días administrativos puedo solicitar?',
        answer: `Hasta ${CUPO_DIAS_ADMINISTRATIVOS} días hábiles por motivos particulares en el año calendario, con goce de remuneraciones, bajo el DFL 29 (texto refundido de la Ley 18.834), art. 109, o la Ley 18.883, art. 108, para funcionarios municipales. Verifica con personal cuál es tu estatuto aplicable.`,
      },
      {
        question: '¿Se pueden pedir medios días?',
        answer:
          'Sí. Ambas normas permiten fraccionar estos permisos por días o medios días. Ingresa la cantidad de medios días usados, no su equivalente decimal: tres medios días son 1,5 días.',
      },
      {
        question: '¿Tener saldo significa que deben autorizar mi solicitud?',
        answer:
          'No. El DFL 29, art. 108, permite al jefe superior, Secretario Regional Ministerial o Director Regional competente conceder o denegar discrecionalmente el permiso. En municipalidades, esa facultad corresponde al alcalde (Ley 18.883, art. 107).',
      },
      {
        question: '¿Qué año y permisos considera esta calculadora?',
        answer:
          'Considera solo el uso que declares para el mismo año calendario. No calcula feriado legal, permisos sin goce ni otros permisos especiales. No aplica prorrateos por fecha de ingreso ni suma saldos de otros años: consulta a personal para revisar tu situación.',
      },
      {
        question: '¿Qué pasa si informo un uso mayor al cupo?',
        answer:
          'El saldo disponible se muestra en cero y aparece una advertencia para revisar los datos con la unidad de personal. No es una validación del registro oficial ni una autorización para ausentarte.',
      },
    ],
  },
  {
    id: 'dias-habiles',
    name: 'Calculadora de Días Hábiles en Chile',
    description:
      'Cuenta los días hábiles entre dos fechas o calcula la fecha de vencimiento al sumar un plazo en días hábiles, descontando feriados nacionales y eligiendo entre cómputo administrativo/laboral (lunes a viernes) o judicial (lunes a sábado).',
    slug: 'calculadora-dias-habiles',
    category: 'servicios',
    featured: true,
    phase: 1,
    lastReviewed: '2026-11-04',
    sources: [
      {
        name: 'BCN Ley Chile — Ley 19.880, art. 25',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=210676',
        note: 'Plazos administrativos: son inhábiles los sábados, domingos y festivos',
      },
      {
        name: 'BCN Ley Chile — Código de Procedimiento Civil, arts. 59 y 66',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=22740',
        note: 'Plazos judiciales: son hábiles los días no feriados (el sábado es hábil)',
      },
      {
        name: 'BCN Ley Chile — Ley 2.977 sobre días feriados',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=23639',
        note: 'Feriados legales en Chile',
      },
    ],
    keywords: [
      'calculadora días hábiles',
      'días hábiles chile',
      'contar días hábiles',
      'sumar días hábiles a una fecha',
      'plazo días hábiles ley 19880',
    ],
    inputs: [
      {
        id: 'modo',
        label: 'Qué quieres calcular',
        type: 'select',
        required: true,
        defaultValue: 'entre-fechas',
        options: [
          { value: 'entre-fechas', label: 'Contar días hábiles entre dos fechas' },
          { value: 'sumar-dias', label: 'Sumar días hábiles a una fecha de inicio' },
        ],
      },
      {
        id: 'fechaInicio',
        label: 'Fecha de inicio (AAAA-MM-DD)',
        type: 'text',
        placeholder: '2026-11-04',
        required: true,
        tooltip:
          'El cómputo parte desde el día siguiente a la fecha de inicio (art. 25 Ley 19.880).',
      },
      {
        id: 'fechaFin',
        label: 'Fecha de término (AAAA-MM-DD, para contar entre fechas)',
        type: 'text',
        placeholder: '2026-11-30',
        required: false,
      },
      {
        id: 'diasASumar',
        label: 'Días hábiles a sumar (si elegiste sumar días)',
        type: 'number',
        unit: 'days',
        placeholder: '10',
        required: false,
        defaultValue: 10,
        min: 1,
        max: 10000,
      },
      {
        id: 'incluirSabados',
        label: '¿Contar los sábados como días hábiles? (cómputo judicial CPC)',
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
    ],
    seoTitle: 'Calculadora de días hábiles en Chile (con feriados)',
    seoDescription:
      'Cuenta días hábiles entre fechas o suma un plazo hábil descontando feriados de Chile. Con opción administrativa (lun–vie) o judicial (lun–sáb).',
    faq: [
      {
        question: '¿El sábado es día hábil o inhábil en Chile?',
        answer:
          'Depende de la materia: en los procedimientos administrativos regidos por el artículo 25 de la Ley 19.880 son inhábiles los sábados, domingos y festivos. En cambio, en los plazos judiciales del Código de Procedimiento Civil (artículos 59 y 66) son hábiles todos los días no feriados, por lo que el sábado sí se cuenta.',
      },
      {
        question: '¿Se cuenta el día en que se notifica o inicia el plazo?',
        answer:
          'No: conforme al artículo 25 de la Ley 19.880, los plazos de días se computan desde el día siguiente a aquel en que se notifica o publica el acto.',
      },
      {
        question: '¿Qué feriados descuenta la calculadora?',
        answer:
          'Descuenta los feriados nacionales cargados en el calendario del sitio (2026 y 2027). Si el período cruza un feriado móvil de 2027 cuya fecha oficial aún está pendiente de confirmación, la calculadora muestra una advertencia expresa.',
      },
    ],
  },
  {
    id: 'credito-consumo',
    name: 'Simulador de Crédito de Consumo',
    description:
      'Calcula la cuota mensual con sistema francés, el total de intereses y el costo total de un crédito de consumo en pesos, y compara la tasa anual nominal con la Tasa Máxima Convencional (TMC) vigente publicada por la CMF.',
    slug: 'calculadora-credito-consumo',
    category: 'servicios',
    featured: true,
    phase: 1,
    lastReviewed: '2026-11-04',
    sources: [
      {
        name: 'CMF — Tasas de Interés Corriente y Máxima Convencional',
        url: 'https://www.cmfchile.cl/portal/estadisticas/626/w4-propertyvalue-30141.html',
        note: 'Certificado mensual publicado por la Comisión para el Mercado Financiero',
      },
      {
        name: 'BCN Ley Chile — Ley 18.010 sobre operaciones de crédito de dinero',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=29438',
        note: 'Art. 6 y siguientes: interés corriente y límite de la Tasa Máxima Convencional',
      },
    ],
    keywords: [
      'simulador crédito de consumo',
      'calculadora crédito de consumo',
      'calcular cuota crédito de consumo',
      'tasa máxima convencional crédito consumo',
      'cuota mensual crédito',
    ],
    inputs: [
      {
        id: 'montoCredito',
        label: 'Monto del crédito',
        type: 'number',
        unit: 'CLP',
        placeholder: '$3.000.000',
        required: true,
        min: 1,
      },
      {
        id: 'tasaMensual',
        label: 'Tasa de interés mensual (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '1,8',
        required: true,
        min: 0,
        max: 100,
        tooltip:
          'Tasa mensual informada en la oferta (por ejemplo 1,8%). La tasa anual nominal lineal se obtiene multiplicándola por 12.',
      },
      {
        id: 'plazoMeses',
        label: 'Plazo del crédito (meses)',
        type: 'number',
        unit: 'months',
        placeholder: '24',
        required: true,
        defaultValue: 24,
        min: 1,
        max: 120,
      },
      {
        id: 'gastosOperacionales',
        label: 'Gastos operacionales / seguros asociados (opcional)',
        type: 'number',
        unit: 'CLP',
        required: false,
        min: 0,
      },
    ],
    seoTitle: 'Crédito de consumo: cuota y tasa máxima',
    seoDescription:
      'Calcula la cuota mensual, intereses y costo total de tu crédito de consumo y verifica que la tasa no supere la Tasa Máxima Convencional de la CMF.',
    faq: [
      {
        question: '¿Cómo se calcula la cuota mensual de un crédito de consumo?',
        answer:
          'Con la fórmula de amortización francesa de cuota fija: Cuota = P × i ÷ (1 − (1 + i)^−n), donde P es el monto solicitado, i la tasa de interés mensual en tanto por uno y n el número de meses.',
      },
      {
        question: '¿Qué es la Tasa Máxima Convencional (TMC)?',
        answer:
          'Es el límite legal de interés que puede pactarse en una operación de crédito de dinero según la Ley 18.010. La CMF la publica mensualmente por tramo de monto en UF y plazo (por ejemplo, hasta 50 UF, entre 50 y 200 UF, y entre 200 y 5.000 UF).',
      },
      {
        question: '¿La tasa anual mostrada equivale a la Carga Anual Equivalente?',
        answer:
          'No. La calculadora muestra la tasa anual nominal lineal (tasa mensual × 12) que utiliza la Ley 18.010 para comparar operaciones no reajustables en pesos con la TMC, además del costo total sumando los gastos que ingreses.',
      },
    ],
  },
  {
    id: 'interes-compuesto',
    name: 'Calculadora de Interés Compuesto',
    description:
      'Calcula el valor futuro de tu ahorro o inversión con capitalización mensual, trimestral, semestral o anual, incluyendo aportes periódicos mensuales y el desglose entre capital aportado e intereses ganados.',
    slug: 'calculadora-interes-compuesto',
    category: 'pension',
    featured: false,
    phase: 2,
    lastReviewed: '2026-11-04',
    sources: [
      {
        name: 'CMF Educa — Qué es el interés compuesto y el ahorro',
        url: 'https://www.cmfchile.cl/educa/621/w3-channel.html',
        note: 'Portal de educación financiera de la Comisión para el Mercado Financiero',
      },
    ],
    keywords: [
      'calculadora interés compuesto',
      'calcular interés compuesto',
      'interés compuesto con aportes mensuales',
      'simulador ahorro interés compuesto',
    ],
    inputs: [
      {
        id: 'capitalInicial',
        label: 'Capital inicial',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.000.000',
        required: true,
        min: 0,
      },
      {
        id: 'tasaAnual',
        label: 'Tasa de interés anual (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '8,0',
        required: true,
        min: 0,
        max: 100,
      },
      {
        id: 'anos',
        label: 'Plazo (años)',
        type: 'number',
        unit: 'years',
        placeholder: '5',
        required: true,
        defaultValue: 5,
        min: 1,
        max: 100,
      },
      {
        id: 'frecuencia',
        label: 'Frecuencia de capitalización',
        type: 'select',
        required: true,
        defaultValue: 'mensual',
        options: [
          { value: 'mensual', label: 'Mensual (12 veces al año)' },
          { value: 'trimestral', label: 'Trimestral (4 veces al año)' },
          { value: 'semestral', label: 'Semestral (2 veces al año)' },
          { value: 'anual', label: 'Anual (1 vez al año)' },
        ],
      },
      {
        id: 'aporteMensual',
        label: 'Aporte mensual adicional (opcional)',
        type: 'number',
        unit: 'CLP',
        required: false,
        min: 0,
      },
    ],
    seoTitle: 'Interés compuesto: calculadora con aportes',
    seoDescription:
      'Simula el crecimiento de tu ahorro con interés compuesto y aportes mensuales. Calcula capital aportado, intereses ganados y monto final.',
    faq: [
      {
        question: '¿Cómo funciona el interés compuesto?',
        answer:
          'En cada período de capitalización los intereses ganados se suman al capital, por lo que en el período siguiente ganas intereses tanto sobre tu aporte inicial como sobre los intereses acumulados.',
      },
      {
        question: '¿Cuál es la fórmula con aportes periódicos?',
        answer:
          'Con tasa por período i = (tasa anual ÷ m) y N = m × años períodos, el valor futuro es VF = C₀ × (1 + i)^N + A × ((1 + i)^N − 1) ÷ i, donde A es el aporte por período al cierre de cada capitalización.',
      },
      {
        question: '¿El resultado descuenta impuestos o comisiones?',
        answer:
          'No. Es un cálculo matemático puro con la tasa que tú ingresas; no considera comisiones de administración, inflación ni impuestos.',
      },
    ],
  },
  {
    id: 'deposito-a-plazo',
    name: 'Simulador de Depósito a Plazo (DAP)',
    description:
      'Simula la ganancia de un depósito a plazo fijo o renovable en pesos o en UF a partir de la tasa mensual o anual informada por tu banco y los días de plazo.',
    slug: 'calculadora-deposito-a-plazo',
    category: 'conversiones',
    featured: true,
    phase: 1,
    lastReviewed: '2026-11-04',
    sources: [
      {
        name: 'CMF Educa — Depósitos a plazo',
        url: 'https://www.cmfchile.cl/educa/621/w3-propertyvalue-1522.html',
        note: 'Características de los depósitos a plazo fijos y renovables en Chile',
      },
      {
        name: 'Banco Central de Chile — Indicadores diarios (UF)',
        url: 'https://si3.bcentral.cl/Indicadoressiete/secure/Indicadoresdiarios.aspx',
        note: 'Valor oficial de la UF para equivalencias',
      },
    ],
    keywords: [
      'simulador depósito a plazo',
      'calculadora depósito a plazo',
      'calcular intereses depósito a plazo',
      'depósito a plazo en uf o pesos',
      'dap 30 días',
    ],
    inputs: [
      {
        id: 'monto',
        label: 'Monto a invertir',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.000.000',
        required: true,
        min: 1,
      },
      {
        id: 'moneda',
        label: 'Moneda del depósito',
        type: 'select',
        required: true,
        defaultValue: 'CLP',
        options: [
          { value: 'CLP', label: 'Pesos chilenos (CLP)' },
          { value: 'UF', label: 'Unidades de Fomento (UF)' },
        ],
      },
      {
        id: 'tasaPeriodo',
        label: 'Tasa ofrecida por el banco (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '0,45',
        required: true,
        min: 0,
        max: 100,
        tooltip:
          'Ingresa la tasa que te informa tu banco (por ejemplo 0,45% si es tasa mensual a 30 días, o 5,4% si es anual).',
      },
      {
        id: 'tipoTasa',
        label: 'Base de la tasa ingresada',
        type: 'select',
        required: true,
        defaultValue: 'mensual',
        options: [
          { value: 'mensual', label: 'Tasa mensual (base 30 días)' },
          { value: 'anual', label: 'Tasa anual (base 360 días)' },
        ],
      },
      {
        id: 'plazoDias',
        label: 'Plazo del depósito (días)',
        type: 'number',
        unit: 'days',
        placeholder: '30',
        required: true,
        defaultValue: 30,
        min: 7,
        max: 3650,
      },
      {
        id: 'renovaciones',
        label: 'Renovaciones automáticas (0 = fijo sin renovar)',
        type: 'number',
        unit: 'count',
        required: false,
        min: 0,
        max: 120,
      },
    ],
    seoTitle: 'Depósito a plazo: simulador en pesos o UF',
    seoDescription:
      'Calcula cuánto ganas en un depósito a plazo fijo o renovable en pesos o UF según los días y la tasa mensual o anual de tu banco.',
    faq: [
      {
        question: '¿Cómo se calculan los intereses de un depósito a plazo a 30 días?',
        answer:
          'Si tu banco te ofrece una tasa mensual en base a 30 días, la tasa efectiva del período es tasa mensual × (días ÷ 30) y los intereses son monto × tasa efectiva. Por ejemplo, $1.000.000 al 0,5% mensual por 30 días genera $5.000 de ganancia.',
      },
      {
        question: '¿Cuál es el plazo mínimo de un depósito a plazo?',
        answer:
          'El plazo mínimo habitual para constituir un depósito a plazo es de 7 días. En los depósitos en UF el reajuste suele requerir plazos desde 90 días según las condiciones de cada banco.',
      },
      {
        question: '¿Qué pasa si el depósito es renovable?',
        answer:
          'Al vencer cada período, si no retiras el dinero, el capital más los intereses ganados se reinvierten por un nuevo período de igual duración.',
      },
    ],
  },
  {
    id: 'validador-rut',
    name: 'Validador de RUT y Dígito Verificador',
    description:
      'Verifica si un RUT chileno es válido y calcula el dígito verificador que le corresponde con el algoritmo módulo 11. Acepta el RUT con o sin puntos y con guion, y devuelve el formato estándar.',
    slug: 'validador-rut',
    category: 'servicios',
    featured: false,
    phase: 3,
    lastReviewed: '2026-11-22',
    sources: [
      {
        name: 'BCN Ley Chile — Ley 4.808',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=24928',
        note: 'Ley orgánica del Registro Civil: rol único nacional y cédula de identidad',
      },
      {
        name: 'Registro Civil — Cálculo del dígito verificador',
        url: 'https://www.registrocivil.cl/principal/calculando-el-digito-verificador',
        note: 'Explicación oficial del dígito verificador del RUT',
      },
      {
        name: 'SII — Esquemas XML de Facturación Electrónica',
        url: 'https://www.sii.cl/factura_electronica/schema_dte.zip',
        note: 'El tipo RUTType del esquema DTE define el largo del cuerpo del RUT (1–8 dígitos)',
      },
    ],
    keywords: [
      'validador de rut',
      'dígito verificador rut',
      'verificar rut chileno',
      'calcular dígito verificador',
      'rutificador',
      'módulo 11 rut',
    ],
    inputs: [
      {
        id: 'rut',
        label: 'RUT a validar',
        type: 'text',
        placeholder: '12.345.678-5',
        required: true,
        // El RUT es dato personal: no viaja en enlaces compartidos.
        shareable: false,
        tooltip:
          'Puedes escribirlo con o sin puntos y con o sin guion (ej. 12345678-5 o 123456785). Si el dígito que ingresas no coincide, te mostramos el que corresponde.',
      },
    ],
    seoTitle: 'Validador de RUT chileno: dígito verificador (módulo 11)',
    seoDescription:
      'Valida un RUT chileno y calcula su dígito verificador con el algoritmo módulo 11. Funciona con o sin puntos y guion, y entrega el RUT con formato estándar.',
    faq: [
      {
        question: '¿Cómo se calcula el dígito verificador del RUT?',
        answer:
          'Con el algoritmo módulo 11: cada dígito del cuerpo se multiplica, de derecha a izquierda, por factores cíclicos del 2 al 7; la suma se divide por 11 y el dígito es 11 menos el resto. Si el resultado es 11 el dígito es 0 y si es 10 el dígito es K.',
      },
      {
        question: '¿Qué significa que el dígito verificador sea K?',
        answer:
          'La K no es una letra cualquiera: es la marca que usa el sistema cuando el cálculo módulo 11 da 10. Se escribe con mayúscula y reemplaza al dígito final del RUT.',
      },
      {
        question: '¿Un RUT válido significa que la persona existe?',
        answer:
          'No necesariamente: el dígito verificador solo comprueba que el número cumple la regla matemática del módulo 11. No confirma que el RUT esté asignado ni vigente en el Registro Civil.',
      },
      {
        question: '¿Puedo usarlo para el RUT de una empresa?',
        answer:
          'Sí: el dígito verificador de los RUT de personas jurídicas se calcula con el mismo algoritmo módulo 11, por lo que el validador también sirve para RUT de empresas.',
      },
    ],
  },
  {
    id: 'sueldo-docente',
    name: 'Sueldo Docente (Carrera Docente)',
    description:
      'Estima la liquidación mensual de un profesional de la educación en Carrera Docente: RBMN por nivel de enseñanza, asignación de experiencia por bienios, asignación de tramo, BRP por título y mención, y la asignación por alumnos prioritarios, con AFP, salud, cesantía e impuesto.',
    slug: 'calculadora-sueldo-docente',
    category: 'sueldo',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'Dirección del Trabajo — Hora cronológica docente',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-61527.html',
        note: 'VMHC $19.992 básica y $21.034 media desde jun-2026 (Ley 21.806)',
      },
      {
        name: 'Ayuda Mineduc — Asignación por tramo',
        url: 'https://www.ayudamineduc.cl/ficha/asignacion-por-tramo-en-carrera-docente',
        note: 'Art. 49 y 50 Estatuto Docente: componentes y montos jun-2026',
      },
      {
        name: 'Ayuda Mineduc — BRP',
        url: 'https://www.ayudamineduc.cl/ficha/bonificacion-de-reconocimiento-profesional-brp',
        note: 'Ley 20.158: título y mención, tope 30 horas',
      },
      {
        name: 'Ley Chile — Estatuto Docente (DFL 1 de 1996)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=60439',
        note: 'Arts. 35, 49, 50 y 54',
      },
    ],
    keywords: [
      'sueldo docente',
      'simulador sueldo carrera docente 2027',
      'valor hora docente 2027',
      'calculadora sueldo profesor',
      'carrera docente',
      'RBMN',
      'asignación de tramo',
      'BRP docente',
      'reajuste sueldo docente 2027',
      'cuánto gana un profesor en chile',
    ],
    inputs: [
      {
        id: 'tipoEmpleador',
        label: 'Tipo de establecimiento',
        type: 'select',
        required: true,
        defaultValue: 'municipal',
        options: [
          { value: 'municipal', label: 'Municipal o SLEP' },
          { value: 'particular', label: 'Particular subvencionado o DL 3.166' },
        ],
        tooltip:
          'En particular subvencionado no corre la asignación de experiencia por bienios (art. 84 del Estatuto Docente solo extiende tramo, prioritarios y BRP).',
      },
      {
        id: 'horasBasica',
        label: 'Horas semanales básica/parvularia/especial',
        type: 'number',
        unit: 'count',
        placeholder: '44',
        required: false,
        min: 0,
        max: 44,
        defaultValue: 44,
        allowZero: true,
        tooltip: 'Horas cronológicas de contrato en niveles con VMHC $19.992 (jun-2026).',
      },
      {
        id: 'horasMedia',
        label: 'Horas semanales media o técnico-profesional',
        type: 'number',
        unit: 'count',
        placeholder: '0',
        required: false,
        min: 0,
        max: 44,
        defaultValue: 0,
        allowZero: true,
        tooltip:
          'Horas en enseñanza media HC o TP, con VMHC $21.034 (jun-2026). La suma de horas se topa en 44.',
      },
      {
        id: 'tramo',
        label: 'Tramo de desarrollo profesional',
        type: 'select',
        required: true,
        defaultValue: 'inicial',
        options: [
          { value: 'sin-tramo', label: 'Sin tramo asignado' },
          { value: 'acceso', label: 'Acceso' },
          { value: 'inicial', label: 'Inicial' },
          { value: 'temprano', label: 'Temprano' },
          { value: 'avanzado', label: 'Avanzado' },
          { value: 'experto1', label: 'Experto I' },
          { value: 'experto2', label: 'Experto II' },
        ],
      },
      {
        id: 'bienios',
        label: 'Bienios reconocidos (años de servicio ÷ 2)',
        type: 'number',
        unit: 'count',
        placeholder: '0',
        required: false,
        min: 0,
        max: 15,
        defaultValue: 0,
        allowZero: true,
        tooltip:
          'Cada bienio suma 3,38% el primero y 3,33% los siguientes sobre la RBMN, con tope de 50% a los 15 bienios.',
      },
      {
        id: 'brpTitulo',
        label: 'BRP por título profesional',
        type: 'boolean',
        required: false,
        defaultValue: true,
        tooltip:
          'Bonificación de Reconocimiento Profesional (Ley 20.158), tope 30 horas semanales.',
      },
      {
        id: 'brpMencion',
        label: 'BRP complemento por mención',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip: 'Requiere el componente base por título.',
      },
      {
        id: 'concentracionPrioritarios',
        label: 'Concentración de alumnos prioritarios',
        type: 'select',
        required: true,
        defaultValue: 'ninguno',
        options: [
          { value: 'ninguno', label: 'No aplica / menor a 45%' },
          { value: 'rural45', label: 'Rural, entre 45% y 60%' },
          { value: 'urbana60', label: '60% o más (o recinto penal)' },
          { value: 'avanzada80', label: '80% o más, tramo Avanzado/Experto' },
        ],
        tooltip:
          'Asignación art. 50 del Estatuto Docente según el porcentaje fijado por resolución en tu establecimiento.',
      },
      {
        id: 'afp',
        label: 'AFP',
        type: 'select',
        required: true,
        options: [
          { value: 'uno', label: 'Uno (0,46%)' },
          { value: 'modelo', label: 'Modelo (0,58%)' },
          { value: 'planvital', label: 'PlanVital (1,16%)' },
          { value: 'habitat', label: 'Habitat (1,27%)' },
          { value: 'capital', label: 'Capital (1,44%)' },
          { value: 'cuprum', label: 'Cuprum (1,44%)' },
          { value: 'provida', label: 'ProVida (1,45%)' },
        ],
      },
      {
        id: 'saludTipo',
        label: 'Sistema de Salud',
        type: 'select',
        required: true,
        options: [
          { value: 'fonasa', label: 'FONASA (7%)' },
          { value: 'isapre', label: 'Isapre (máx. 7% o plan)' },
        ],
      },
      {
        id: 'isapreMonto',
        label: 'Plan Isapre (UF)',
        type: 'number',
        unit: 'UF',
        placeholder: '3.5',
        required: false,
        min: 0,
      },
      {
        id: 'contratoIndefinido',
        label: '¿Contrato indefinido?',
        type: 'boolean',
        required: false,
        defaultValue: true,
        tooltip: 'Indefinido: 0,6% de cesantía a tu cargo. Plazo fijo: 0% trabajador.',
      },
    ],
    seoTitle: 'Sueldo docente 2027: simulador y valor hora por nivel',
    seoDescription:
      'Valor hora docente: $19.992 en básica y $21.034 en media. Simula tu sueldo líquido con bienios, tramo, BRP y alumnos prioritarios de Carrera Docente.',
    faq: [
      {
        question: '¿Cuánto vale la hora docente en 2027?',
        answer:
          'Rigen $19.992 para prebásica, básica y especial, y $21.034 para media, desde el 1 de junio de 2026 (Dirección del Trabajo). La hora docente sube en la misma fecha y porcentaje que los sueldos del sector público según la Ley 21.866, publicada en el Diario Oficial el 24 de diciembre de 2026.',
      },
      {
        question: '¿Cómo se calcula el sueldo base docente (RBMN)?',
        answer:
          'La Remuneración Básica Mínima Nacional es el valor de la hora cronológica multiplicado por las horas de contrato. Desde junio de 2026 vale $19.992 para prebásica, básica y especial, y $21.034 para media humanístico-científica y técnico-profesional. Para 44 horas en básica son $879.648 y en media $925.496.',
      },
      {
        question: '¿Qué son los bienios y cuánto aumentan el sueldo?',
        answer:
          'Cada bienio (dos años de servicio) suma un porcentaje sobre la RBMN: 3,38% el primero y 3,33% cada uno adicional, con tope de 50% al llegar a 15 bienios (30 años). La asignación de tramo repite el mismo porcentaje como componente de experiencia.',
      },
      {
        question: '¿Cuánto paga la BRP?',
        answer:
          'La Bonificación de Reconocimiento Profesional paga hasta $351.263 mensuales por título profesional y $117.091 por mención, a 30 o más horas semanales; con menos horas es proporcional (valores desde junio de 2026).',
      },
      {
        question: '¿Qué incluye la asignación de tramo?',
        answer:
          'Tiene tres componentes: experiencia (mismo porcentaje que los bienios), progresión (monto máximo según tramo, prorrateado por horas y bienios) y un componente fijo solo para Avanzado, Experto I y Experto II. En Experto II con 44 horas y 15 bienios la progresión llega a $1.058.032 mensuales.',
      },
      {
        question: '¿Qué no incluye esta estimación?',
        answer:
          'No incluye asignación de responsabilidad directiva, zona o ruralidad por Decreto, bonos locales del sostenedor, asignación familiar, UMP, horas extra, licencias ni retroactivos. Es una referencia con valores legales, no tu liquidación real.',
      },
      {
        question: '¿A quiénes aplica Carrera Docente?',
        answer:
          'A los profesionales de la educación de establecimientos municipales, servicios locales (SLEP), particulares subvencionados y técnico-profesionales del DL 3.166. Si trabajas a honorarios o en JUNJI/Integra/VTF, tu régimen es distinto.',
      },
    ],
  },

  {
    id: 'calculadora-fechas',
    name: 'Calculadora de Días entre Fechas',
    description:
      'Calcula cuántos días hay entre dos fechas, su equivalencia en semanas y meses calendario, o proyecta una fecha sumando y restando días.',
    slug: 'calculadora-fechas',
    category: 'hogar',
    featured: true,
    phase: 3,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'BCN Ley Chile — Código Civil, art. 46',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=172986',
        note: 'Regla general de cómputo de plazos',
      },
    ],
    seoTitle: 'Calculadora de días entre fechas online gratis',
    seoDescription:
      'Calcula días entre fechas, semanas y meses calendario, o suma y resta días a una fecha. Incluye lunes a viernes y fines de semana.',
    keywords: [
      'calculadora de fechas',
      'calculadora de dias',
      'dias entre fechas',
      'calculadora de meses',
      'cuantos dias faltan',
    ],
    inputs: [
      {
        id: 'modo',
        label: 'Operación',
        type: 'select',
        required: true,
        defaultValue: 'diferencia',
        options: [
          { value: 'diferencia', label: 'Días entre dos fechas' },
          { value: 'sumar', label: 'Sumar días a una fecha' },
          { value: 'restar', label: 'Restar días a una fecha' },
        ],
      },
      {
        id: 'fechaInicio',
        label: 'Fecha inicial (AAAA-MM-DD)',
        type: 'text',
        required: true,
        placeholder: '2026-11-30',
      },
      {
        id: 'fechaFin',
        label: 'Fecha final (AAAA-MM-DD)',
        type: 'text',
        required: false,
        placeholder: '2026-12-25',
        visibleWhen: { inputId: 'modo', value: 'diferencia' },
      },
      {
        id: 'dias',
        label: 'Cantidad de días',
        type: 'number',
        required: false,
        min: 0,
        max: 36500,
        placeholder: '30',
        visibleWhen: { inputId: 'modo', value: ['sumar', 'restar'] },
      },
    ],
    faq: [
      {
        question: '¿La calculadora de fechas incluye el día inicial?',
        answer:
          'No: el resultado principal cuenta días corridos sin incluir el día inicial, la convención habitual para plazos. También mostramos el total incluyendo ambas fechas para evitar ambigüedad.',
      },
      {
        question: '¿Cómo se transforman los días a meses?',
        answer:
          'La equivalencia usa meses calendario reales, no un promedio fijo de 30 días. El detalle indica años, meses y días restantes.',
      },
      {
        question: '¿Sirve para saber cuántos días faltan para una fecha?',
        answer:
          'Sí. Ingresa hoy como fecha inicial y la fecha objetivo como final. Para feriados y plazos administrativos usa además la calculadora de días hábiles.',
      },
    ],
  },
  {
    id: 'calculadora-horas',
    name: 'Calculadora de Horas y Minutos',
    description:
      'Calcula las horas trabajadas entre la entrada y la salida, descuenta la colación y resuelve turnos nocturnos que cruzan medianoche. También suma dos tiempos en horas y minutos.',
    slug: 'calculadora-horas',
    category: 'hogar',
    featured: true,
    phase: 3,
    lastReviewed: '2026-12-30',
    sources: [
      {
        name: 'Dirección del Trabajo — Límites de la jornada de trabajo',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60058.html',
        note: 'Marco laboral de jornada; la suma horaria es aritmética',
      },
    ],
    seoTitle: 'Calculadora de horas y minutos trabajadas',
    seoDescription:
      'Suma horas y minutos o calcula horas trabajadas entre entrada y salida con descanso. Compatible con turnos que cruzan medianoche.',
    keywords: [
      'calculadora de horas',
      'calculadora de horas y minutos',
      'calculadora de horas trabajadas',
      'sumar horas',
    ],
    inputs: [
      {
        id: 'modo',
        label: 'Operación',
        type: 'select',
        required: true,
        defaultValue: 'trabajadas',
        options: [
          { value: 'trabajadas', label: 'Horas trabajadas (entrada/salida)' },
          { value: 'sumar', label: 'Sumar dos tiempos' },
        ],
      },
      {
        id: 'horaInicio',
        label: 'Hora de inicio',
        type: 'text',
        required: false,
        placeholder: '08:30',
        // defaultValue vacío: el campo se muestra de inmediato (no en «Opciones
        // avanzadas») sin precalcular un turno que el usuario no ingresó.
        defaultValue: '',
        visibleWhen: { inputId: 'modo', value: 'trabajadas' },
      },
      {
        id: 'horaFin',
        label: 'Hora de término',
        type: 'text',
        required: false,
        placeholder: '18:00',
        defaultValue: '',
        visibleWhen: { inputId: 'modo', value: 'trabajadas' },
      },
      {
        id: 'descansoMinutos',
        label: 'Descanso o colación (min)',
        type: 'number',
        required: false,
        min: 0,
        max: 1440,
        defaultValue: 0,
        visibleWhen: { inputId: 'modo', value: 'trabajadas' },
      },
      {
        id: 'horas1',
        label: 'Horas del primer tiempo',
        type: 'number',
        required: false,
        min: 0,
        max: 10000,
        defaultValue: 0,
        visibleWhen: { inputId: 'modo', value: 'sumar' },
      },
      {
        id: 'minutos1',
        label: 'Minutos del primer tiempo',
        type: 'number',
        required: false,
        min: 0,
        max: 59,
        defaultValue: 0,
        visibleWhen: { inputId: 'modo', value: 'sumar' },
      },
      {
        id: 'horas2',
        label: 'Horas del segundo tiempo',
        type: 'number',
        required: false,
        min: 0,
        max: 10000,
        defaultValue: 0,
        visibleWhen: { inputId: 'modo', value: 'sumar' },
      },
      {
        id: 'minutos2',
        label: 'Minutos del segundo tiempo',
        type: 'number',
        required: false,
        min: 0,
        max: 59,
        defaultValue: 0,
        visibleWhen: { inputId: 'modo', value: 'sumar' },
      },
    ],
    faq: [
      {
        question: '¿Cómo calculo horas trabajadas con colación?',
        answer:
          'Ingresa entrada, salida y minutos de descanso. El resultado neto descuenta la colación; 08:30 a 18:00 con 60 minutos da 8 horas 30 minutos.',
      },
      {
        question: '¿Cómo calculo un turno nocturno de 22:00 a 06:00?',
        answer:
          'Ingresa 22:00 como entrada y 06:00 como salida. Si la hora de salida es menor o igual a la de entrada, la calculadora cuenta hasta el día siguiente. Ingresa la colación en minutos para descontarla una sola vez.',
      },
      {
        question: '¿Las horas calculadas son horas extra?',
        answer:
          'No necesariamente. Esta página solo suma tiempo. Para estimar el valor legal usa la calculadora de horas extra.',
      },
    ],
  },

  {
    id: 'imc',
    name: 'Calculadora de IMC',
    description:
      'Calcula tu Índice de Masa Corporal dividiendo el peso por la estatura al cuadrado y compáralo con los rangos OMS para adultos.',
    slug: 'calculadora-imc',
    category: 'hogar',
    featured: true,
    phase: 3,
    lastReviewed: '2026-11-30',
    sources: [
      {
        name: 'OMS — Obesidad y sobrepeso',
        url: 'https://www.who.int/es/news-room/fact-sheets/detail/obesity-and-overweight',
        note: 'Rangos de IMC para adultos',
      },
    ],
    seoTitle: 'Calculadora IMC online: índice de masa corporal',
    seoDescription:
      'Calcula tu IMC gratis con peso y estatura. Rangos OMS para adultos, peso de referencia y explicación clara. No reemplaza evaluación médica.',
    keywords: ['calculadora imc', 'imc mujeres', 'indice de masa corporal', 'calcular imc'],
    inputs: [
      {
        id: 'pesoKg',
        label: 'Peso (kg)',
        type: 'number',
        required: true,
        min: 20,
        max: 400,
        placeholder: '70',
        allowDotDecimal: true,
      },
      {
        id: 'estaturaCm',
        label: 'Estatura (cm)',
        type: 'number',
        required: true,
        min: 100,
        max: 230,
        placeholder: '170',
        allowDotDecimal: true,
      },
    ],
    faq: [
      {
        question: '¿El IMC es distinto en mujeres y hombres?',
        answer:
          'La tabla OMS de IMC adulto es la misma para mujeres y hombres: bajo peso bajo 18,5; saludable 18,5 a 24,9; sobrepeso 25 a 29,9; obesidad desde 30. La composición corporal sí puede variar.',
      },
      {
        question: '¿Cuál es la fórmula del IMC?',
        answer:
          'IMC = peso en kilogramos dividido por la estatura en metros elevada al cuadrado. Con 70 kg y 1,70 m: 70 ÷ 1,70² = 24,2.',
      },
      {
        question: '¿Sirve para niños, embarazadas o deportistas?',
        answer:
          'No como diagnóstico. En menores se usan curvas por edad y sexo; en embarazo y personas muy musculosas puede no reflejar grasa corporal. Consulta a un profesional de salud.',
      },
    ],
  },
  {
    id: 'descuentos',
    name: 'Calculadora de Descuentos y Ofertas',
    description:
      'Calcula el precio final y ahorro real en ofertas con porcentaje, descuentos sucesivos, 2x1, 3x2, segunda unidad con descuento y comparador de precio por kilo o litro (PPUM).',
    slug: 'calculadora-descuentos',
    category: 'hogar',
    featured: true,
    phase: 3,
    lastReviewed: '2026-12-01',
    sources: [
      {
        name: 'SERNAC — Oferta, promoción y publicidad',
        url: 'https://www.sernac.cl/portal/617/w3-article-58272.html',
        note: 'Reglas de transparencia de promociones y descuentos al consumidor',
      },
      {
        name: 'SERNAC — Precio por Unidad de Medida (PPUM)',
        url: 'https://www.sernac.cl/portal/604/w3-article-88175.html',
        note: 'Cómo comparar envases distintos por kilo, litro o unidad en supermercados',
      },
      {
        name: 'BCN Ley Chile — Decreto Supremo N° 38/2024 (Reglamento PPUM)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1209198',
        note: 'Obligación de informar el precio por unidad de medida en Chile',
      },
    ],
    seoTitle: 'Calculadora de descuentos, 2x1, 3x2 y PPUM',
    seoDescription:
      'Calcula descuentos sucesivos, 2x1, 3x2, segunda unidad al 50% y compara precio por kilo o litro (PPUM) en supermercados y CyberDay Chile.',
    keywords: [
      'calculadora de descuentos',
      'calcular descuento 2x1 3x2',
      'segunda unidad al 50',
      'precio por kilo supermercado ppum',
      'ofertas cyberday chile',
    ],
    inputs: [
      {
        id: 'modoOferta',
        label: 'Tipo de oferta o comparación',
        type: 'select',
        required: true,
        defaultValue: 'porcentaje',
        options: [
          { value: 'porcentaje', label: 'Descuento % (simple o sucesivo)' },
          { value: '2x1', label: 'Oferta 2x1 (50% de descuento efectivo)' },
          { value: '3x2', label: 'Oferta 3x2 (33,33% de descuento efectivo)' },
          {
            value: 'segunda_unidad_50',
            label: 'Segunda unidad con % de descuento (ej. 50% o 70%)',
          },
          { value: 'precio_por_unidad', label: 'Comparar envases por kilo, litro o unidad (PPUM)' },
        ],
        tooltip:
          'Elige el formato de promoción de supermercado, farmacia o retail para ver el precio unitario efectivo.',
      },
      {
        id: 'precio',
        label: 'Precio original (o precio Opción A)',
        type: 'number',
        unit: 'CLP',
        required: true,
        min: 0,
        allowZero: true,
        placeholder: '$99.990',
      },
      {
        id: 'descuento',
        label: 'Descuento (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        allowZero: true,
        defaultValue: 30,
        min: 0,
        max: 100,
        placeholder: '30',
        visibleWhen: { inputId: 'modoOferta', value: 'porcentaje' },
      },
      {
        id: 'descuentoAdicional',
        label: 'Segundo descuento (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        allowZero: true,
        defaultValue: '',
        min: 0,
        max: 100,
        placeholder: '10',
        visibleWhen: { inputId: 'modoOferta', value: 'porcentaje' },
        tooltip: 'Se aplica después del primero; dos descuentos sucesivos no se suman.',
      },
      {
        id: 'descuentoSegundaUnidad',
        label: 'Descuento en la segunda unidad (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        allowZero: true,
        defaultValue: 50,
        min: 0,
        max: 100,
        placeholder: '50',
        visibleWhen: { inputId: 'modoOferta', value: 'segunda_unidad_50' },
        tooltip:
          'Ej.: 50% en la 2ª unidad equivale a 25% de descuento efectivo; 70% equivale a 35%.',
      },
      {
        id: 'unidadMedida',
        label: 'Unidad de medida de los envases',
        type: 'select',
        required: false,
        defaultValue: 'g',
        visibleWhen: { inputId: 'modoOferta', value: 'precio_por_unidad' },
        options: [
          { value: 'g', label: 'Gramos (compara por kg)' },
          { value: 'kg', label: 'Kilogramos (compara por kg)' },
          { value: 'ml', label: 'Mililitros (compara por litro)' },
          { value: 'l', label: 'Litros (compara por litro)' },
          { value: 'unidad', label: 'Unidades (pañales, rollos, cápsulas)' },
        ],
      },
      {
        id: 'cantidadA',
        label: 'Cantidad del envase A',
        type: 'number',
        allowDotDecimal: true,
        required: false,
        allowZero: true,
        defaultValue: '',
        min: 0,
        placeholder: '400',
        visibleWhen: { inputId: 'modoOferta', value: 'precio_por_unidad' },
      },
      {
        id: 'precioB',
        label: 'Precio Opción B (para comparar)',
        type: 'number',
        unit: 'CLP',
        required: false,
        allowZero: true,
        defaultValue: '',
        min: 0,
        placeholder: '$4.290',
        visibleWhen: { inputId: 'modoOferta', value: 'precio_por_unidad' },
      },
      {
        id: 'cantidadB',
        label: 'Cantidad del envase B',
        type: 'number',
        allowDotDecimal: true,
        required: false,
        allowZero: true,
        defaultValue: '',
        min: 0,
        placeholder: '900',
        visibleWhen: { inputId: 'modoOferta', value: 'precio_por_unidad' },
      },
    ],
    faq: [
      {
        question: '¿Cuánto descuento real tiene una oferta 3x2 o segunda unidad al 50%?',
        answer:
          'Un 3x2 equivale a 33,33% de descuento efectivo sobre 3 unidades, un 2x1 equivale a 50% y la segunda unidad al 50% equivale a 25% real sobre el pack de 2 unidades (al 70% en la segunda unidad equivale a 35%).',
      },
      {
        question: '¿Un 30% más un 10% equivale a 40%?',
        answer:
          'No. Se aplican en cadena: queda el 70% del precio y luego el 90% de ese valor. El descuento efectivo es 37%, no 40%.',
      },
      {
        question: '¿Cómo comparar qué envase conviene más en el supermercado (PPUM)?',
        answer:
          'Elige el modo "Comparar envases por kilo, litro o unidad" e ingresa precio y contenido de ambas opciones. La herramienta normaliza ambos al Precio por Unidad de Medida (kg, litro o unidad) conforme al Decreto Supremo N° 38/2024 e indica cuál conviene más y cuánto ahorras.',
      },
      {
        question: '¿Dónde calculo otros porcentajes?',
        answer:
          'Usa la calculadora de porcentaje para el X% de un monto, qué porcentaje es A de B, variaciones y aumentos; ambas páginas se complementan.',
      },
    ],
  },
  {
    id: 'notas-porcentajes',
    name: 'Calculadora de Notas con Porcentajes',
    description:
      'Escribe cada nota y cuánto vale: ves tu promedio ponderado al instante y la nota que necesitas en lo que falta.',
    slug: 'calculadora-notas-con-porcentajes',
    category: 'educacion',
    featured: true,
    phase: 3,
    lastReviewed: '2026-12-22',
    sources: [
      {
        name: 'BCN Ley Chile — Decreto 67/2018 Mineduc',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1127255',
        note: 'Escala 1,0 a 7,0 y aprobación con 4,0',
      },
    ],
    seoTitle: 'Calcular notas por porcentaje y saber cuánto te falta',
    seoDescription:
      'Pon cada nota con su porcentaje y mira tu promedio de 1,0 a 7,0 mientras escribes. Avisa si no suman 100% y dice qué nota necesitas en lo que queda.',
    keywords: [
      'calculadora de notas con porcentajes',
      'promedio ponderado notas',
      'que nota necesito',
      'ponderar notas',
      'notas por porcentaje',
    ],
    inputs: [
      {
        id: 'nota1',
        label: 'Nota 1',
        type: 'number',
        unit: 'grade',
        required: true,
        min: 1,
        max: 7,
      },
      {
        id: 'peso1',
        label: 'Porcentaje nota 1 (%)',
        type: 'number',
        unit: 'percent',
        required: true,
        min: 0,
        max: 100,
      },
      {
        id: 'nota2',
        label: 'Nota 2',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 7,
      },
      {
        id: 'peso2',
        label: 'Porcentaje nota 2 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        min: 0,
        max: 100,
      },
      {
        id: 'nota3',
        label: 'Nota 3',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 7,
      },
      {
        id: 'peso3',
        label: 'Porcentaje nota 3 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        min: 0,
        max: 100,
      },
      {
        id: 'nota4',
        label: 'Nota 4',
        type: 'number',
        unit: 'grade',
        required: false,
        min: 0,
        max: 7,
      },
      {
        id: 'peso4',
        label: 'Porcentaje nota 4 (%)',
        type: 'number',
        unit: 'percent',
        required: false,
        min: 0,
        max: 100,
      },
      {
        id: 'notaObjetivo',
        label: 'Nota objetivo',
        type: 'number',
        unit: 'grade',
        required: false,
        defaultValue: 4,
        min: 1,
        max: 7,
      },
      {
        id: 'redondeo',
        label: 'Redondeo',
        type: 'select',
        required: true,
        defaultValue: 'decima',
        options: [
          { value: 'decima', label: 'A la décima' },
          { value: 'centesima', label: 'A la centésima' },
        ],
      },
    ],
    faq: [
      {
        question: '¿Cómo se calcula un promedio con porcentajes?',
        answer:
          'Multiplica cada nota por su porcentaje, suma los resultados y divide por la suma de porcentajes evaluados. Ejemplo: 5,0 al 40% y 6,0 al 60% dan 5,6.',
      },
      {
        question: '¿Qué pasa si los porcentajes no suman 100%?',
        answer:
          'Si suman menos, el promedio es solo de la parte evaluada y ves qué nota necesitas en lo que falta. Si suman más, la calculadora avisa cuánto sobra y reparte el peso en proporción hasta que lo corrijas.',
      },
      {
        question: '¿Cuándo me sirve el promedio simple?',
        answer:
          'Cuando todas las evaluaciones valen lo mismo. Si una pesa más, el promedio simple da otra nota: con un 5,0 al 40% y un 6,0 al 60% daría 5,5, pero el promedio que cuenta es 5,6.',
      },
    ],
  },
  {
    id: 'calculadora-cuotas-tarjeta-credito',
    name: 'Calculadora de Cuotas de Tarjeta de Crédito',
    description:
      'Calcula el valor real de cada cuota, intereses, Impuesto de Timbres y Estampillas (DL 3.475), comisiones, Costo Total del Crédito (CTC) y CAE aproximada de tus compras en cuotas en Chile.',
    slug: 'calculadora-cuotas-tarjeta-credito',
    category: 'servicios',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-01',
    seoTitle: 'Cuotas tarjeta de crédito: CTC, CAE e intereses',
    seoDescription:
      'Calcula cuota mensual, intereses, Impuesto de Timbres (DL 3.475), Costo Total del Crédito (CTC) y CAE aproximada en cuotas con o sin interés en Chile.',
    sources: [
      {
        name: 'CMF Educa — Cómo funciona la tarjeta de crédito',
        url: 'https://www.cmfchile.cl/educa/621/w3-article-27793.html',
        note: 'Reglas de intereses, comisiones y cargos de tarjetas bancarias y de casas comerciales',
      },
      {
        name: 'SERNAC — Qué es la CAE y el Costo Total del Crédito',
        url: 'https://www.sernac.cl/portal/618/articles-9200_archivo_01.pdf',
        note: 'Definición de Carga Anual Equivalente (CAE) y Costo Total del Crédito (CTC)',
      },
      {
        name: 'BCN Ley Chile — DL 3.475 (Impuesto de Timbres y Estampillas)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=7137',
        note: 'Art. 1° N° 3: 0,066% por mes o fracción con tope de 0,8% en operaciones a plazo',
      },
      {
        name: 'SERNAC — Comparador y ficha de tarjetas de crédito',
        url: 'https://www.sernac.cl/portal/618/w3-propertyvalue-28422.html',
        note: 'Referencia para contrastar comisiones de mantención y costos asociados',
      },
    ],
    keywords: [
      'calculadora cuotas tarjeta de credito',
      'calcular intereses tarjeta de credito chile',
      'costo total del credito tarjeta',
      'cae cuotas tarjeta',
      'impuesto timbres y estampillas cuotas',
      'cuotas sin interes costo real',
    ],
    inputs: [
      {
        id: 'montoCompra',
        label: 'Monto de la compra al contado',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.000.000',
        required: true,
        min: 1,
      },
      {
        id: 'cuotas',
        label: 'Número de cuotas (1 a 48)',
        type: 'number',
        unit: 'months',
        placeholder: '12',
        required: true,
        defaultValue: 12,
        min: 1,
        max: 48,
      },
      {
        id: 'cuotasSinInteres',
        label: '¿Son cuotas sin interés (0%)?',
        type: 'boolean',
        required: false,
        defaultValue: false,
        tooltip:
          'Actívalo para simular compras en cuotas precio contado (0% interés); aún puedes evaluar comisión mensual e Impuesto de Timbres.',
      },
      {
        id: 'tasaMensual',
        label: 'Tasa de interés mensual (%)',
        type: 'number',
        unit: 'percent',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '2,0',
        required: true,
        defaultValue: 2,
        min: 0,
        max: 100,
        tooltip:
          'Revisa la tasa rotativa o de cuotas en tu estado de cuenta y contrástala con la Tasa Máxima Convencional (TMC) vigente de la CMF.',
      },
      {
        id: 'comisionMensual',
        label: 'Comisión mensual imputable (opcional)',
        type: 'number',
        unit: 'CLP',
        allowZero: true,
        placeholder: '$0',
        required: false,
        defaultValue: 0,
        min: 0,
        tooltip:
          'Comisión de administración o mantención mensual si mantienes la tarjeta solo por esta compra.',
      },
      {
        id: 'incluirImpuestoTimbres',
        label: 'Incluir Impuesto de Timbres y Estampillas (DL 3.475)',
        type: 'boolean',
        required: false,
        defaultValue: true,
        tooltip:
          'Aplica 0,066% por mes (tope 0,8%) desde 2 cuotas. Desactívalo en 1 cuota o compras exentas donde el comercio recibe pago en cuotas sin operación de crédito.',
      },
    ],
    faq: [
      {
        question:
          '¿Por qué una compra en "cuotas sin interés" puede costar más que el precio contado?',
        answer:
          'Aunque la tasa sea 0%, si la operación es un crédito en cuotas de 2 o más meses puede devengar Impuesto de Timbres y Estampillas (0,066% por mes, tope 0,8% según DL 3.475) y la comisión mensual de mantención de la tarjeta. Por eso conviene revisar el Costo Total del Crédito (CTC) y la CAE.',
      },
      {
        question: '¿Cómo sé si la tasa mensual de mi tarjeta supera el tope legal?',
        answer:
          'Multiplica la tasa mensual por 12 para ver la tasa anual nominal y compárala con la Tasa Máxima Convencional (TMC) vigente que publica la CMF para operaciones en pesos por tramo de monto en /tasa-maxima-convencional.',
      },
      {
        question: '¿Cómo se calcula la cuota mensual con interés?',
        answer:
          'Se usa el sistema francés de cuota fija: C = M × i / (1 − (1 + i)^−n), donde M es el monto al contado, i la tasa mensual y n el número de cuotas. Al total se suman comisiones mensuales y el Impuesto de Timbres del primer estado de cuenta.',
      },
      {
        question: '¿La CAE entregada es exactamente igual a la de mi banco?',
        answer:
          'Es una CAE anual aproximada (TIR mensual × 12) que incluye intereses, comisiones e Impuesto de Timbres. Tu banco puede sumar seguros voluntarios, desfasar el primer vencimiento o aplicar comisiones en UF, lo que varía ligeramente el porcentaje final.',
      },
    ],
  },
  {
    id: 'calculadora-transferencia-auto-usado',
    name: 'Calculadora de Transferencia de Auto Usado',
    description:
      'Estima el costo total de transferir un vehículo usado en Chile en 2027: impuesto municipal del 1,5% sobre el mayor valor entre precio y tasación SII, arancel de inscripción Registro Civil ($39.240) y contrato.',
    slug: 'calculadora-transferencia-auto-usado',
    category: 'vehiculos',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-22',
    seoTitle: 'Transferencia de auto usado 2027: 1,5% y arancel',
    seoDescription:
      'Calcula el impuesto de transferencia 1,5% (DL 3.063), arancel de inscripción $39.240 y declaración consensual $9.610 (D.E. 690/2026) o notaría en Chile.',
    sources: [
      {
        name: 'BCN Ley Chile — DL 3.063 Art. 41 N° 7 (Impuesto 1,5% transferencia)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=18967',
        note: 'Impuesto municipal de 1,5% sobre el mayor valor entre precio de venta y tasación fiscal SII',
      },
      {
        name: 'Diario Oficial — Decreto Exento N° 690/2026 (Aranceles RVM)',
        url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/25/44409/01/2782656.pdf',
        note: 'Inscripción RVM $39.240, declaración consensual $9.610 y certificado anotaciones $1.560',
      },
      {
        name: 'ChileAtiende — Transferencia de vehículos ante Oficial Civil',
        url: 'https://www.chileatiende.gob.cl/fichas/3343-transferencia-de-dominio-de-vehiculos-motorizados-ante-un-oficial-civil',
        note: 'Requisitos y pasos para transferir un auto usado en Registro Civil',
      },
      {
        name: 'SII — Tasación fiscal de vehículos 2026',
        url: 'https://www.sii.cl/destacados/tasacion_vehiculos/2026/',
        note: 'Tasación fiscal vigente; el SII fija la de 2027 en enero',
      },
    ],
    keywords: [
      'calculadora transferencia auto usado',
      'cuanto cuesta transferir un auto en chile',
      'impuesto 1,5 transferencia vehiculo',
      'arancel registro civil transferencia auto 2027',
      'transferencia vehiculo notaria vs registro civil',
    ],
    inputs: [
      {
        id: 'precioCompraventa',
        label: 'Precio de compraventa pactado',
        type: 'number',
        unit: 'CLP',
        placeholder: '$10.000.000',
        required: true,
        allowZero: true,
        min: 0,
      },
      {
        id: 'tasacionFiscal',
        label: 'Tasación fiscal SII vigente',
        type: 'number',
        unit: 'CLP',
        placeholder: '$8.500.000',
        required: true,
        allowZero: true,
        min: 0,
        tooltip:
          'Consúltala en sii.cl/destacados/tasacion_vehiculos/2026/. El impuesto de 1,5% siempre se aplica sobre el mayor valor entre precio y tasación.',
      },
      {
        id: 'modalidad',
        label: 'Modalidad de transferencia',
        type: 'select',
        required: true,
        defaultValue: 'registro_civil',
        options: [
          { value: 'registro_civil', label: 'Registro Civil (Declaración consensual · $9.610)' },
          { value: 'notaria', label: 'Notaría (tarifa comercial según notaría)' },
          { value: 'digital', label: 'Transferencia digital en línea (tarifa comercial)' },
        ],
        tooltip:
          'En Registro Civil rigen los aranceles oficiales del Decreto Exento N° 690/2026. En notaría o plataforma digital debes ingresar el valor cotizado.',
      },
      {
        id: 'arancelInscripcion',
        label: 'Arancel inscripción RVM (Registro Civil)',
        type: 'number',
        unit: 'CLP',
        required: false,
        allowZero: true,
        defaultValue: 39240,
        min: 0,
        tooltip:
          'Arancel oficial vigente $39.240 (D.E. N° 690/2026, publicado 25-03-2026). Editable.',
      },
      {
        id: 'costoContrato',
        label: 'Costo de contrato / firma (opcional)',
        type: 'number',
        unit: 'CLP',
        required: false,
        allowZero: true,
        defaultValue: '',
        min: 0,
        placeholder: 'Vacío = $9.610 en Registro Civil',
        tooltip:
          'En Registro Civil, dejarlo vacío aplica el arancel oficial de $9.610. En notaría o plataforma digital, ingresa la tarifa que te cotizaron.',
      },
    ],
    faq: [
      {
        question: '¿Sobre qué monto se calcula el 1,5% de impuesto de transferencia?',
        answer:
          'Según el artículo 41 N° 7 del DL 3.063 (Ley de Rentas Municipales), el impuesto de 1,5% se aplica sobre el mayor valor entre el precio de compraventa declarado y la tasación fiscal vigente del SII.',
      },
      {
        question: '¿Cuánto cobra el Registro Civil por transferir un auto usado en 2027?',
        answer:
          'Mientras no se publique un nuevo decreto rige el Decreto Exento N° 690/2026 del Ministerio de Justicia: la inscripción en el Registro de Vehículos Motorizados cuesta $39.240 y la declaración consensual ante Oficial Civil cuesta $9.610 (total $48.850 en aranceles), más el 1,5% de impuesto municipal y el Certificado de Anotaciones Vigentes ($1.560 referencial).',
      },
      {
        question: '¿Qué tasación fiscal se usa si transfiero en enero de 2027?',
        answer:
          'La que esté vigente al celebrar el contrato, porque el impuesto se paga en ese momento (DL 3.063, art. 41 N° 7). El SII fija las tasaciones de cada año en enero: confirma el valor en su sitio el mismo día en que firmes. Si el precio de venta es mayor que la tasación, el cambio no te afecta.',
      },
      {
        question: '¿Es más barato transferir en el Registro Civil, notaría o digital?',
        answer:
          'El impuesto de 1,5% y el arancel de inscripción ($39.240) son los mismos en las tres modalidades. La diferencia está en el valor del contrato y autorización de firmas: en el Registro Civil es un arancel fiscal de $9.610, mientras que en notarías y plataformas digitales el servicio es comercial y varía por proveedor.',
      },
      {
        question: '¿Qué debo revisar antes de pagar la transferencia?',
        answer:
          'Solicita el Certificado de Anotaciones Vigentes (CAV) para confirmar que el auto no tenga prenda, embargo, prohibición de enajenar ni limitaciones al dominio, y revisa multas de tránsito impagas, TAG y permiso de circulación al día.',
      },
    ],
  },
  {
    id: 'calculadora-costo-mensual-auto',
    name: 'Calculadora de Costo Mensual de Mantener un Auto',
    description:
      'Calcula cuánto cuesta realmente mantener un auto al mes y al año en Chile: combustible, TAG/peajes, seguro automotriz y prorrateo mensual de permiso de circulación, SOAP, revisión técnica y mantenciones.',
    slug: 'calculadora-costo-mensual-auto',
    category: 'vehiculos',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-01',
    seoTitle: 'Costo mensual de mantener un auto en Chile',
    seoDescription:
      'Calcula cuánto gastas al mes y al año en mantener tu auto en Chile: bencina, TAG, seguro, permiso de circulación, SOAP, revisión técnica y mantenciones.',
    sources: [
      {
        name: 'CNE — Estadísticas de hidrocarburos y combustibles',
        url: 'https://www.cne.cl/estadisticas/hidrocarburos/',
        note: 'Precios promedio de combustibles en Chile; consulta el detalle actualizado en /valor-bencina-hoy',
      },
      {
        name: 'SII — Tasación fiscal de vehículos 2026',
        url: 'https://www.sii.cl/destacados/tasacion_vehiculos/2026/',
        note: 'Base de cálculo del permiso de circulación anual',
      },
      {
        name: 'CMF Educa — Seguro Obligatorio SOAP',
        url: 'https://www.cmfchile.cl/educa/621/w3-propertyvalue-565.html',
        note: 'Cobertura y obligatoriedad anual del SOAP para renovar el permiso de circulación',
      },
      {
        name: 'PRT — Plantas de Revisión Técnica Chile',
        url: 'https://www.prt.cl/Paginas/RevisionTecnica.aspx',
        note: 'Calendario y tarifas referenciales por región para la revisión técnica',
      },
    ],
    keywords: [
      'costo mensual auto chile',
      'cuanto cuesta mantener un auto al mes',
      'presupuesto auto mensual',
      'costo por kilometro auto chile',
      'gastos fijos y variables auto',
    ],
    inputs: [
      {
        id: 'kmMensuales',
        label: 'Kilómetros recorridos al mes',
        type: 'number',
        unit: 'count',
        placeholder: '1.000',
        required: true,
        defaultValue: 1000,
        min: 0,
        allowZero: true,
      },
      {
        id: 'rendimientoKmL',
        label: 'Rendimiento promedio (km/l)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '12',
        required: true,
        defaultValue: 12,
        min: 1,
      },
      {
        id: 'precioCombustible',
        label: 'Precio del combustible por litro',
        type: 'number',
        unit: 'CLP',
        placeholder: '$1.350',
        required: true,
        defaultValue: 1350,
        min: 0,
        allowZero: true,
        tooltip:
          'Consulta precios promedio en /valor-bencina-hoy o ingresa el valor de tu estación.',
      },
      {
        id: 'tagPeajesMensual',
        label: 'TAG y peajes al mes',
        type: 'number',
        unit: 'CLP',
        placeholder: '$30.000',
        required: false,
        allowZero: true,
        defaultValue: 0,
        min: 0,
      },
      {
        id: 'seguroAutomotrizMensual',
        label: 'Seguro automotriz mensual',
        type: 'number',
        unit: 'CLP',
        placeholder: '$45.000',
        required: false,
        allowZero: true,
        defaultValue: 0,
        min: 0,
      },
      {
        id: 'permisoCirculacionAnual',
        label: 'Permiso de circulación anual',
        type: 'number',
        unit: 'CLP',
        placeholder: '$180.000',
        required: false,
        allowZero: true,
        defaultValue: 0,
        min: 0,
        tooltip:
          'Se divide en 12 meses. Si no lo conoces, estímalo en la calculadora de Permiso de Circulación.',
      },
      {
        id: 'soapAnual',
        label: 'SOAP anual',
        type: 'number',
        unit: 'CLP',
        placeholder: '$6.500',
        required: false,
        allowZero: true,
        defaultValue: 0,
        min: 0,
      },
      {
        id: 'revisionTecnicaAnual',
        label: 'Revisión técnica anual',
        type: 'number',
        unit: 'CLP',
        placeholder: '$20.000',
        required: false,
        allowZero: true,
        defaultValue: 0,
        min: 0,
      },
      {
        id: 'mantencionesAnual',
        label: 'Mantenciones y repuestos al año',
        type: 'number',
        unit: 'CLP',
        placeholder: '$360.000',
        required: false,
        allowZero: true,
        defaultValue: 0,
        min: 0,
        tooltip:
          'Incluye cambios de aceite, filtros, pastillas de freno o neumáticos prorrateados en 12 meses.',
      },
    ],
    faq: [
      {
        question: '¿Qué gastos incluye el costo mensual real de un auto en Chile?',
        answer:
          'Combina gastos variables mensuales (combustible según km y rendimiento, más TAG/peajes), gastos fijos mensuales (seguro automotriz) y el prorrateo en 12 meses de pagos anuales obligatorios y periódicos: permiso de circulación, SOAP, revisión técnica y mantenciones.',
      },
      {
        question: '¿Por qué prorratear el permiso de circulación y las mantenciones?',
        answer:
          'Aunque se pagan una o dos veces al año, representan una parte importante del presupuesto vehicular. Dividirlos por 12 te permite reservar ese monto mes a mes y conocer el costo real por kilómetro recorrido.',
      },
      {
        question: '¿Este cálculo incluye cuota de crédito automotriz o depreciación?',
        answer:
          'No. Mide el gasto operativo de uso y mantención del vehículo. Si financias el auto con crédito, puedes estimar la cuota aparte en la calculadora de Crédito Automotriz y sumarla a tu presupuesto mensual.',
      },
    ],
  },
  {
    id: 'calculadora-arrendar-vs-comprar',
    name: 'Calculadora Arrendar vs Comprar Casa o Depto',
    description:
      'Compara en términos reales (UF constante) el costo financiero de arrendar versus comprar una vivienda con crédito hipotecario en Chile: dividendo, pie, gastos operacionales, contribuciones y punto de equilibrio.',
    slug: 'calculadora-arrendar-vs-comprar',
    category: 'vivienda',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-01',
    seoTitle: 'Arrendar vs Comprar casa en Chile (en UF)',
    seoDescription:
      'Compara arrendar vs comprar vivienda en Chile en UF: dividendo hipotecario, pie, gastos operacionales, contribuciones, patrimonio acumulado y punto de equilibrio.',
    sources: [
      {
        name: 'CMF Educa — Gastos operacionales de un crédito hipotecario',
        url: 'https://www.cmfchile.cl/educa/621/w3-article-967.html',
        note: 'Tasación, estudio de títulos, escritura, notaría, Conservador de Bienes Raíces y seguros',
      },
      {
        name: 'Banco Central de Chile — Valor oficial de la UF',
        url: 'https://si3.bcentral.cl/Indicadoressiete/secure/Indicadoresdiarios.aspx',
        note: 'Conversión de UF a pesos con valor UF del día',
      },
      {
        name: 'SII — Contribuciones de bienes raíces',
        url: 'https://www.sii.cl/ayudas/ayudas_por_servicios/2242-reajustes_exenciones-2468.html',
        note: 'Referencia sobre avalúo fiscal, exenciones habitacionales y cuotas trimestrales',
      },
      {
        name: 'BCN Ley Chile — DL 3.475 (Impuesto de Timbres y Estampillas)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=7137',
        note: 'Impuesto aplicable a mutuos hipotecarios (con tasa reducida en vivienda DFL 2)',
      },
    ],
    keywords: [
      'arrendar vs comprar chile',
      'conviene arrendar o comprar casa',
      'calculadora arriendo vs hipotecario uf',
      'dividendo vs arriendo chile',
      'punto de equilibrio comprar vivienda',
    ],
    inputs: [
      {
        id: 'valorPropiedadUF',
        label: 'Valor de la propiedad (UF)',
        type: 'number',
        unit: 'UF',
        allowDotDecimal: true,
        placeholder: '3.500',
        required: true,
        defaultValue: 3500,
        min: 1,
      },
      {
        id: 'piePct',
        label: 'Pie inicial (%)',
        type: 'number',
        unit: 'percent',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '20',
        required: true,
        defaultValue: 20,
        min: 0,
        max: 100,
      },
      {
        id: 'tasaAnualHipotecario',
        label: 'Tasa hipotecaria anual en UF (%)',
        type: 'number',
        unit: 'percent',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '4,5',
        required: true,
        defaultValue: 4.5,
        min: 0,
        max: 30,
        tooltip: 'Tasa real anual UF + X% informada por tu banco o mutuaria.',
      },
      {
        id: 'plazoHipotecarioAnos',
        label: 'Plazo del crédito hipotecario (años)',
        type: 'number',
        unit: 'years',
        placeholder: '25',
        required: true,
        defaultValue: 25,
        min: 1,
        max: 40,
      },
      {
        id: 'arriendoMensualCLP',
        label: 'Arriendo mensual equivalente',
        type: 'number',
        unit: 'CLP',
        placeholder: '$600.000',
        required: true,
        defaultValue: 600000,
        min: 1,
      },
      {
        id: 'horizonteAnos',
        label: 'Horizonte de comparación (años)',
        type: 'number',
        unit: 'years',
        placeholder: '10',
        required: true,
        defaultValue: 10,
        min: 1,
        max: 40,
        tooltip: 'Años que planeas vivir en la propiedad antes de vender o cambiar.',
      },
      {
        id: 'gastosOperacionalesPct',
        label: 'Gastos operacionales compra (%)',
        type: 'number',
        unit: 'percent',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '2,0',
        required: false,
        defaultValue: 2,
        min: 0,
        max: 20,
        tooltip:
          'Tasación, estudio de títulos, escritura, notaría, Conservador e Impuesto de Timbres (~2% referencial).',
      },
      {
        id: 'contribucionesMantencionAnualPct',
        label: 'Contribuciones y mantención anual (%)',
        type: 'number',
        unit: 'percent',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '1,0',
        required: false,
        defaultValue: 1,
        min: 0,
        max: 10,
        tooltip:
          'Estimación anual sobre el valor de la propiedad para contribuciones y reparaciones (~1% referencial).',
      },
    ],
    faq: [
      {
        question: '¿Cómo compara el modelo arrendar versus comprar en Chile?',
        answer:
          'Trabaja en moneda real (UF constante, asumiendo que el arriendo se reajusta por IPC igual que la UF). Compara el costo irrecuperable de arrendar (suma de arriendos en el horizonte) contra el costo neto de comprar (gastos operacionales + intereses hipotecarios + contribuciones y mantención), sin contar como gasto el capital amortizado porque pasa a tu patrimonio.',
      },
      {
        question: '¿Qué significa el punto de equilibrio en años?',
        answer:
          'Es el año a partir del cual el costo neto acumulado de comprar pasa a ser menor que el costo acumulado de arrendar, tras absorber los gastos operacionales iniciales de compraventa e hipoteca.',
      },
      {
        question: '¿Qué variables importantes no están modeladas aquí?',
        answer:
          'No asume plusvalía futura de la vivienda ni rentabilidad alternativa de invertir el pie en otros instrumentos, tampoco incluye seguros de desgravamen e incendio/sismo ni comisión de corretaje al vender.',
      },
    ],
  },
  {
    id: 'calculadora-nota-para-aprobar',
    name: 'Calculadora ¿Qué Nota Necesito en el Examen?',
    description:
      'Escribe tu promedio de presentación y cuánto vale el examen: ves la nota que necesitas para aprobar con 4,0 o para la meta que elijas.',
    slug: 'calculadora-nota-para-aprobar',
    category: 'educacion',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    seoTitle: 'Qué nota necesito en el examen para aprobar con 4,0',
    seoDescription:
      'Escribe tu promedio de presentación y cuánto vale el examen. Ves la nota que necesitas para el 4,0 u otra meta, y si todavía alcanzas o ya aprobaste.',
    sources: [
      {
        name: 'BCN Ley Chile — Decreto 67/2018 Mineduc (Evaluación y promoción)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1127255',
        note: 'Escala nacional de calificaciones 1,0 a 7,0 y calificación mínima de aprobación 4,0',
      },
    ],
    keywords: [
      'que nota necesito en el examen',
      'nota para aprobar un ramo',
      'calculadora nota examen chile',
      'cuanto necesito para sacar un 4',
      'promedio presentacion examen 30 40',
    ],
    inputs: [
      {
        id: 'promedioPresentacion',
        label: 'Promedio de presentación actual (1,0 a 7,0)',
        type: 'number',
        unit: 'grade',
        allowDotDecimal: true,
        placeholder: '3,8',
        required: true,
        min: 1,
        max: 7,
      },
      {
        id: 'ponderacionExamen',
        label: 'Ponderación del examen final (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '30',
        required: true,
        defaultValue: 30,
        min: 1,
        max: 100,
        tooltip: 'Porcentaje que vale el examen final en tu ramo (habitualmente 30% o 40%).',
      },
      {
        id: 'notaAprobacion',
        label: 'Nota mínima de aprobación',
        type: 'number',
        unit: 'grade',
        allowDotDecimal: true,
        placeholder: '4,0',
        required: false,
        defaultValue: 4,
        min: 1,
        max: 7,
      },
      {
        id: 'redondeo',
        label: 'Regla de redondeo de nota final',
        type: 'select',
        required: true,
        defaultValue: 'decima',
        options: [
          { value: 'decima', label: 'A la décima (3,95 aproxima a 4,0)' },
          { value: 'exacto', label: 'Exacto sin aproximar (exige 4,00)' },
        ],
        tooltip:
          'Algunas universidades y colegios aproximan 3,95 a 4,0; otras exigen 4,00 exacto o nota mínima en el examen.',
      },
    ],
    faq: [
      {
        question: '¿Cómo se calcula la nota que necesito en el examen final?',
        answer:
          'Usa la fórmula: Nota examen = (Nota meta − Promedio de presentación × (1 − p)) ÷ p, donde p es la ponderación del examen. Con presentación 3,8 y examen del 30% sin aproximar: (4,0 − 3,8 × 0,7) ÷ 0,3 = 4,47.',
      },
      {
        question: '¿Por qué cambia el resultado con redondeo a la décima (3,95 → 4,0)?',
        answer:
          'Cuando el reglamento aproxima la nota final a un decimal, basta alcanzar 3,95 para cerrar con 4,0. En el mismo ejemplo (presentación 3,8 y examen 30%), necesitas 4,3 en lugar de 4,5.',
      },
      {
        question: '¿Qué pasa si la nota necesaria supera 7,0?',
        answer:
          'Significa que matemáticamente ya no alcanzas la nota meta en el examen ordinario con la ponderación actual; en ese caso revisa el reglamento de examen de repetición o segunda oportunidad de tu institución.',
      },
    ],
  },
  {
    id: 'calculadora-asado-chileno',
    name: 'Calculadora de Asado Chileno',
    description:
      'Calcula cuánta carne (con o sin hueso), longanizas/choripanes, pan, carbón y presupuesto total y por persona necesitas para tu asado según adultos, niños y nivel de apetito.',
    slug: 'calculadora-asado-chileno',
    category: 'hogar',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-01',
    seoTitle: 'Calculadora de asado chileno: carne y carbón',
    seoDescription:
      'Calcula kilos de carne, choripanes, pan, bolsas de carbón y costo por persona para tu asado en Chile según adultos, niños y apetito.',
    sources: [
      {
        name: 'ODEPA — Precios semanales al consumidor de carnes y alimentos',
        url: 'https://www.odepa.gob.cl/precios/consumidor',
        note: 'Referencia oficial de precios minoristas de cortes de carne en carnicerías y supermercados de Chile',
      },
    ],
    keywords: [
      'calculadora de asado',
      'cuanta carne comprar para un asado',
      'cuanto carbon por kilo de carne',
      'calculadora asado chileno 18 septiembre',
      'cuota asado por persona',
    ],
    inputs: [
      {
        id: 'adultos',
        label: 'Número de adultos',
        type: 'number',
        unit: 'count',
        placeholder: '6',
        required: true,
        allowZero: true,
        defaultValue: 6,
        min: 0,
        max: 500,
      },
      {
        id: 'ninos',
        label: 'Número de niños',
        type: 'number',
        unit: 'count',
        placeholder: '0',
        required: false,
        allowZero: true,
        defaultValue: 0,
        min: 0,
        max: 500,
      },
      {
        id: 'apetito',
        label: 'Nivel de apetito / duración del asado',
        type: 'select',
        required: true,
        defaultValue: 'normal',
        options: [
          { value: 'moderado', label: 'Moderado (~350 g carne/adulto)' },
          { value: 'normal', label: 'Normal (~450 g carne/adulto)' },
          { value: 'comelon', label: 'Comelón / asado largo (~600 g carne/adulto)' },
        ],
      },
      {
        id: 'incluirEmbutidos',
        label: '¿Incluir choripanes / longanizas en la previa?',
        type: 'boolean',
        required: false,
        defaultValue: true,
      },
      {
        id: 'precioKgCarne',
        label: 'Precio referencial por kg de carne',
        type: 'number',
        unit: 'CLP',
        placeholder: '$12.000',
        required: false,
        allowZero: true,
        defaultValue: 12000,
        min: 0,
        tooltip:
          'Ajusta según el corte (sobrecostilla, abastero, lomo vetado, punta picana, etc.).',
      },
      {
        id: 'presupuestoExtras',
        label: 'Extras: carbón, pan, bebidas, ensaladas y hielo',
        type: 'number',
        unit: 'CLP',
        placeholder: '$15.000',
        required: false,
        allowZero: true,
        defaultValue: 0,
        min: 0,
      },
    ],
    faq: [
      {
        question: '¿Cuánta carne se calcula por persona para un asado en Chile?',
        answer:
          'La referencia clásica es 350 g a 450 g de carne sin hueso por adulto en un asado normal (y hasta 600 g en asados largos o comelones), más 180 g a 300 g por niño. Si compras cortes con hueso como asado de tira o costillar, aumenta el peso alrededor de un 30%.',
      },
      {
        question: '¿Cuánto carbón se necesita por kilo de carne?',
        answer:
          'Como regla práctica para parrilla a carbón, considera aproximadamente 1 kg de carbón por cada kilo total de proteína (carne más embutidos), redondeando hacia arriba en bolsas estándar de 2,5 kg.',
      },
      {
        question: '¿Cómo se reparte el costo del asado entre los invitados?',
        answer:
          'La calculadora suma la carne estimada, los embutidos (valorizados referencialmente al 50% del precio/kg de la carne) y los extras que ingreses, y divide el total entre los adultos asistentes para obtener la cuota por adulto.',
      },
    ],
  },
  {
    id: 'calculadora-dividir-cuenta',
    name: 'Calculadora para Dividir la Cuenta y Propina',
    description:
      'Divide la cuenta de un restaurante, bar o pedido grupal en Chile con propina sugerida configurable (10% voluntario según Ley 20.918), gastos extra, descuentos y redondeo práctico por persona.',
    slug: 'calculadora-dividir-cuenta',
    category: 'hogar',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-01',
    seoTitle: 'Dividir la cuenta y calcular propina 10% Chile',
    seoDescription:
      'Divide la cuenta entre amigos con propina sugerida del 10% (Ley 20.918, voluntaria), gastos extra, descuentos y redondeo práctico en pesos chilenos.',
    sources: [
      {
        name: 'BCN Ley Chile — Ley 20.918 (Propina sugerida 10% voluntaria)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1090828',
        note: 'La propina del 10% es sugerida y siempre voluntaria para el cliente en Chile',
      },
    ],
    keywords: [
      'dividir cuenta restaurante',
      'calculadora propina 10 por ciento chile',
      'dividir cuenta entre amigos',
      'calcular propina ley 20918',
      'cuanto paga cada uno restaurante',
    ],
    inputs: [
      {
        id: 'montoSubtotal',
        label: 'Subtotal del consumo (sin propina)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$60.000',
        required: true,
        allowZero: true,
        min: 0,
      },
      {
        id: 'porcentajePropina',
        label: 'Propina (%) — sugerida 10% voluntaria',
        type: 'number',
        unit: 'percent',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '10',
        required: false,
        defaultValue: 10,
        min: 0,
        max: 100,
        tooltip:
          'En Chile la propina del 10% es voluntaria (Ley 20.918); puedes poner 0% o el porcentaje que decidas.',
      },
      {
        id: 'personas',
        label: 'Número de personas',
        type: 'number',
        unit: 'count',
        placeholder: '4',
        required: true,
        defaultValue: 2,
        min: 1,
        max: 200,
      },
      {
        id: 'gastosExtra',
        label: 'Gastos extra sin propina (delivery, estacionamiento)',
        type: 'number',
        unit: 'CLP',
        allowZero: true,
        placeholder: '$0',
        required: false,
        defaultValue: 0,
        min: 0,
      },
      {
        id: 'descuento',
        label: 'Descuento o cupón aplicado',
        type: 'number',
        unit: 'CLP',
        allowZero: true,
        placeholder: '$0',
        required: false,
        defaultValue: 0,
        min: 0,
      },
      {
        id: 'redondeo',
        label: 'Redondeo por persona',
        type: 'select',
        required: true,
        defaultValue: '100',
        options: [
          { value: '100', label: 'A los $100 hacia arriba' },
          { value: '500', label: 'A los $500 hacia arriba' },
          { value: 'sin-redondeo', label: 'Monto exacto al peso' },
        ],
        tooltip:
          'Facilita transferencias o efectivo; muestra si queda un excedente a favor de la mesa.',
      },
    ],
    faq: [
      {
        question: '¿Es obligatorio pagar el 10% de propina en Chile?',
        answer:
          'No. Conforme a la Ley 20.918 (artículo 64 del Código del Trabajo), los restaurantes, bares y establecimientos con atención de garzones deben sugerir al menos un 10% en la cuenta, pero el cliente siempre decide libremente si la paga, la modifica o la deja en 0%.',
      },
      {
        question: '¿La propina se calcula sobre el subtotal o también sobre el delivery?',
        answer:
          'Aquí la propina se aplica sobre el consumo neto (subtotal menos descuentos), sin recargar propina sobre gastos extra como estacionamiento o despacho.',
      },
      {
        question: '¿Qué muestra el excedente por redondeo?',
        answer:
          'Si eliges redondear cada cuota hacia arriba a $100 o $500 para simplificar transferencias, la calculadora te indica cuánto dinero extra se junta en total sobre la cuenta exacta.',
      },
    ],
  },
  {
    id: 'bono-mujer-trabajadora',
    name: 'Calculadora Bono al Trabajo de la Mujer (BTM)',
    description:
      'Calcula el monto del Bono al Trabajo de la Mujer (BTM) según tramos SENCE 2026 (A, B y C), modalidad mensual (anticipo 75% y reliquidación 25%) o anual, aporte trabajadora (2/3) y empleador (1/3).',
    slug: 'calculadora-bono-mujer-trabajadora',
    category: 'beneficios',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-30',
    seoTitle: 'Bono Mujer Trabajadora 2026: tramos y monto',
    seoDescription:
      'Calcula tu Bono al Trabajo de la Mujer (BTM) 2026 por tramo SENCE (A, B o C), anticipo mensual 75% y pago anual. Incluye aviso transición SUE.',
    sources: [
      {
        name: 'SENCE — Bono al Trabajo de la Mujer (tramos 2026)',
        url: 'https://sence.gob.cl/subsidio/bono-al-trabajo-de-la-mujer',
        note: 'Tramos mensuales y anuales 2026, anticipo 75% y aviso de cierre de postulaciones por Ley SUE',
      },
      {
        name: 'ChileAtiende — Pago anual Bono al Trabajo de la Mujer',
        url: 'https://www.chileatiende.gob.cl/fichas/12725-pago-anual-bono-al-trabajo-de-la-mujer-btm',
        note: 'Liquidación anual de agosto, modalidades de pago y requisitos generales',
      },
      {
        name: 'BCN Ley Chile — Ley N° 20.338 (Fórmula subsidio al empleo)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=288479',
        note: 'Arts. 1 a 4: curva 30% (2/3 trabajadora, 1/3 empleador) y reglas de independientes',
      },
      {
        name: 'BCN Ley Chile — Ley N° 21.808 (Subsidio Unificado de Empleo)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1222281',
        note: 'Art. cuarto transitorio: cierre de nuevas concesiones del BTM y transición al SUE',
      },
    ],
    keywords: [
      'bono mujer trabajadora',
      'calculadora bono al trabajo de la mujer',
      'bono mujer trabajadora 2026 tramos sence',
      'cuanto pagan bono mujer trabajadora',
      'pago anual bono trabajo mujer',
      'btm sence calculo tramo a b c',
    ],
    inputs: [
      {
        id: 'modalidadPago',
        label: 'Modalidad de cálculo',
        type: 'select',
        required: true,
        defaultValue: 'mensual',
        options: [
          { value: 'mensual', label: 'Pago mensual (anticipo 75% + reliquidación 25%)' },
          { value: 'anual', label: 'Pago anual único (100% en agosto)' },
        ],
        tooltip:
          'En modalidad mensual recibes adelantos del 75% (50% desde el 4.° año) sujetos a reliquidación anual. Las independientes solo acceden a pago anual.',
      },
      {
        id: 'rentaBruta',
        label: 'Renta bruta del período (mensual o anual según modalidad)',
        type: 'number',
        unit: 'CLP',
        placeholder: '$350.000',
        required: true,
        min: 0,
        tooltip:
          'Ingresa tu renta bruta mensual (tope 2026: inferior a $684.868) o la suma anual de rentas brutas (tope 2026: inferior a $8.218.418), incluidos honorarios.',
      },
      {
        id: 'tipoTrabajadora',
        label: 'Tipo de trabajadora',
        type: 'select',
        required: true,
        defaultValue: 'dependiente',
        options: [
          { value: 'dependiente', label: 'Dependiente (con contrato de trabajo)' },
          { value: 'independiente', label: 'Independiente (boletas de honorarios)' },
        ],
        tooltip:
          'En contrato dependiente el subsidio incluye 2/3 para la trabajadora y 1/3 para el empleador. En independientes no hay aporte empleador y el pago es solo anual.',
      },
      {
        id: 'edad',
        label: 'Edad actual (años, verificación orientativa)',
        type: 'number',
        unit: 'years',
        placeholder: '30',
        required: false,
        defaultValue: 30,
        min: 15,
        max: 90,
        tooltip:
          'El BTM aplica a mujeres trabajadoras entre 25 años y 59 años con 11 meses. Esta validación es orientativa y no consulta registros de SENCE.',
      },
    ],
    faq: [
      {
        question: '¿Cuáles son los tramos oficiales del Bono al Trabajo de la Mujer 2026 en SENCE?',
        answer:
          'Para renta bruta mensual 2026: Tramo A igual o inferior a $304.386 (creciente al 20% trabajadora), Tramo B sobre $304.386 y hasta $380.482 (constante en el tope, anticipo 75% de $45.658 y devengado 100% de $60.877) y Tramo C sobre $380.482 e inferior a $684.868 (decreciente). En renta bruta anual 2026: Tramo A hasta $3.652.631, Tramo B hasta $4.565.789 (tope $730.526) y Tramo C inferior a $8.218.418.',
      },
      {
        question: '¿Sigue abierta la postulación al Bono al Trabajo de la Mujer o cambió al SUE?',
        answer:
          'La Ley N° 21.808 creó el Subsidio Unificado de Empleo (SUE), vigente desde el 1 de octubre de 2026, y cerró nuevas postulaciones al BTM desde su publicación. Quienes ya eran beneficiarias mantuvieron sus pagos transitorios, el pago anual y el plazo para reclamar resoluciones ante SENCE. Si buscas postular hoy, revisa la calculadora del Subsidio Unificado de Empleo.',
      },
      {
        question: '¿Por qué el pago mensual entrega solo el 75% y puede generar devolución?',
        answer:
          'El BTM es legalmente un beneficio anual que se liquida en agosto. Los pagos mensuales operan como anticipos provisionales de hasta el 75% (50% a partir del 4.° año) y el 25% restante queda para la reliquidación anual. Si tus rentas suben durante el año o superas el tope anual, SENCE puede determinar saldo cero o devolución de anticipos pagados en exceso.',
      },
      {
        question: '¿Cómo se reparte el subsidio entre la trabajadora y el empleador?',
        answer:
          'Por remisión de la Ley 20.595 al artículo 3 de la Ley 20.338, el subsidio total equivale al 30% de la base de tramo: 2/3 (20%) corresponden a la trabajadora y 1/3 (10%) al empleador si existe contrato dependiente con cotizaciones pagadas dentro de plazo. En trabajadoras independientes no existe aporte empleador y el pago se realiza una sola vez al año.',
      },
      {
        question:
          '¿Esta calculadora verifica mi Registro Social de Hogares (40%) o mis cotizaciones?',
        answer:
          'No. Es una estimación orientativa basada en las fórmulas legales y tramos SENCE 2026. No consulta el 40% más vulnerable del RSH, la situación de cotizaciones de pensión y salud ni las resoluciones oficiales de SENCE.',
      },
    ],
  },
  {
    id: 'soap-2027',
    name: 'Calculadora SOAP 2027 Chile',
    description:
      'Calcula coberturas legales del SOAP 2027 en UF y pesos con UF del día (Ley 18.490 y Ley Jacinta), rangos referenciales orientativos por tipo de vehículo, calendario 2027 y multa por circular sin seguro.',
    slug: 'calculadora-soap-2027',
    category: 'vehiculos',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-03',
    seoTitle: 'SOAP 2027 Chile: coberturas UF y precios',
    seoDescription:
      'Calcula coberturas legales SOAP 2027 en UF y pesos (Ley 18.490 y Ley Jacinta), rangos referenciales por vehículo, calendario y multa sin SOAP.',
    sources: [
      {
        name: 'CMF Educa — Seguro Obligatorio de Accidentes Personales (SOAP)',
        url: 'https://www.cmfchile.cl/educa/621/w3-propertyvalue-565.html',
        note: 'Coberturas oficiales POL320260028 (Ley Jacinta) vs POL320130487 y plazos de pago',
      },
      {
        name: 'BCN Ley Chile — Ley N° 18.490 (modificada por Ley N° 21.797)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=29893',
        note: 'Art. 25: indemnizaciones legales de 600 UF muerte/incapacidad total, 400 UF parcial y 600 UF gastos médicos',
      },
      {
        name: 'ChileAtiende — Permiso de Circulación y requisito SOAP',
        url: 'https://www.chileatiende.gob.cl/fichas/9611-permiso-de-circulacion',
        note: 'Calendario anual de renovación y exigencia de SOAP vigente al pagar el permiso',
      },
      {
        name: 'BCN Ley Chile — Ley N° 18.290 de Tránsito',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=29708',
        note: 'Arts. 200 y 201: infracción grave (1 a 1,5 UTM) y retiro del vehículo por circular sin SOAP',
      },
    ],
    keywords: [
      'soap 2027',
      'calculadora soap chile',
      'coberturas soap uf pesos',
      'precio soap 2027 auto camioneta moto',
      'ley jacinta soap 600 uf',
      'multa circular sin soap chile',
    ],
    inputs: [
      {
        id: 'tipoVehiculo',
        label: 'Tipo de vehículo',
        type: 'select',
        required: true,
        defaultValue: 'auto_station_wagon',
        options: [
          { value: 'auto_station_wagon', label: 'Auto, Station Wagon o Jeep particular' },
          { value: 'camioneta_suv', label: 'Camioneta, SUV o Furgón liviano' },
          { value: 'motocicleta', label: 'Motocicleta / Moto' },
          { value: 'furgon_minibus', label: 'Furgón comercial o Minibús' },
          { value: 'carro_arrastre', label: 'Carro de arrastre / Remolque liviano' },
          { value: 'taxi_colectivo', label: 'Taxi básico, ejecutivo o colectivo' },
        ],
        tooltip:
          'Define el rango orientativo de prima en el mercado chileno y el calendario obligatorio de renovación 2027. Las coberturas legales en UF son iguales para todo vehículo.',
      },
      {
        id: 'regimenPoliza',
        label: 'Régimen de coberturas de la póliza',
        type: 'select',
        required: true,
        defaultValue: 'ley_jacinta_2026',
        options: [
          {
            value: 'ley_jacinta_2026',
            label: 'SOAP 2027 / desde 9 feb 2026 — Ley Jacinta (600/600/400/600 UF)',
          },
          {
            value: 'anterior_2026',
            label: 'Póliza contratada antes del 9 feb 2026 (300/300/200/300 UF)',
          },
        ],
        tooltip:
          'La Ley N° 21.797 (Ley Jacinta) duplicó las coberturas desde el 9 de febrero de 2026 (POL320260028). Todo SOAP 2027 usa 600/600/400/600 UF.',
      },
      {
        id: 'cantidadVehiculos',
        label: 'Cantidad de vehículos del mismo tipo',
        type: 'number',
        unit: 'count',
        placeholder: '1',
        required: false,
        defaultValue: 1,
        min: 1,
        max: 20,
        tooltip: 'Multiplica el presupuesto estimado o cotizado si renuevas más de un vehículo.',
      },
      {
        id: 'precioCotizado',
        label: 'Precio cotizado en aseguradora (opcional, CLP)',
        type: 'number',
        unit: 'CLP',
        allowZero: true,
        placeholder: '$0',
        required: false,
        defaultValue: 0,
        min: 0,
        tooltip:
          'Si ya tienes una oferta de aseguradora, ingrésala para calcular el total y compararla con el rango referencial de mercado.',
      },
    ],
    faq: [
      {
        question: '¿Cuáles son las coberturas legales del SOAP 2027 en UF?',
        answer:
          'Conforme a la Ley N° 18.490 modificada por la Ley N° 21.797 (Ley Jacinta, póliza CMF POL320260028), todo SOAP contratado a contar del 9 de febrero de 2026 —incluido el período 2027— cubre por persona: 600 UF por fallecimiento, 600 UF por incapacidad permanente total, hasta 400 UF por incapacidad permanente parcial y hasta 600 UF en gastos médicos y hospitalarios (arancel Nivel 03 MLE FONASA). Las pólizas anteriores al 9 de febrero de 2026 mantienen 300/300/200/300 UF hasta su vencimiento.',
      },
      {
        question: '¿Los precios mostrados en la calculadora son tarifas oficiales?',
        answer:
          'No. En Chile no existe una tarifa fija estatal para el SOAP: cada aseguradora fija libremente el precio de la prima por tipo de vehículo. Los montos de esta calculadora son rangos referenciales orientativos de mercado para presupuestar; como la póliza CMF es única y la cobertura es idéntica en todas las compañías, conviene cotizar directamente antes de comprar.',
      },
      {
        question: '¿Cuándo se renueva el SOAP 2027 y cuál es su vigencia?',
        answer:
          'Para autos particulares, station wagons, camionetas, motos y carros de arrastre, el período obligatorio de renovación junto al Permiso de Circulación 2027 va del 1 de febrero al 31 de marzo de 2027, con vigencia desde el 1 de abril de 2027 hasta el 31 de marzo de 2028. Taxis y colectivos renuevan en mayo (vigencia junio 2027 – mayo 2028).',
      },
      {
        question: '¿Qué multa arriesgo por circular sin SOAP vigente?',
        answer:
          'Conducir sin SOAP vigente es una infracción grave según la Ley de Tránsito (Ley N° 18.290 arts. 200 y 201), sancionada con multa de 1 a 1,5 UTM y retiro del vehículo de circulación a corrales municipales. Además, sin SOAP vigente no es posible pagar el Permiso de Circulación.',
      },
      {
        question: '¿El SOAP cubre daños a mi auto o a otro vehículo?',
        answer:
          'No. El SOAP cubre únicamente muerte y lesiones corporales de conductor, pasajeros y terceros afectados en un accidente en que participe el vehículo asegurado. No cubre daños materiales al propio vehículo, daños a terceros, robo ni reemplaza un seguro automotriz voluntario.',
      },
    ],
  },
  {
    id: 'calculadora-fracciones',
    name: 'Calculadora de Fracciones',
    description:
      'Suma, resta, multiplica y divide fracciones con el desarrollo paso a paso, el resultado simplificado, el número mixto y el valor decimal.',
    slug: 'calculadora-fracciones',
    category: 'educacion',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Calculadora de fracciones paso a paso',
    seoDescription:
      'Suma, resta, multiplica y divide fracciones con desarrollo paso a paso, simplificación por MCD, número mixto y decimal. Gratis y sin registro.',
    sources: [
      {
        name: 'Mineduc — Programa de Estudio Matemática 6° básico',
        url: 'https://www.curriculumnacional.cl/portal/Educacion-General/Matematica/Matematica-6-basico/',
        note: 'Operatoria con fracciones y números mixtos en el currículum nacional',
      },
    ],
    keywords: [
      'calculadora de fracciones',
      'sumar fracciones',
      'restar fracciones',
      'multiplicar fracciones',
      'dividir fracciones paso a paso',
      'simplificar fracciones',
    ],
    inputs: [
      {
        id: 'numerador1',
        label: 'Numerador de la primera fracción',
        type: 'number',
        unit: 'count',
        placeholder: '1',
        required: true,
        allowZero: true,
        defaultValue: 1,
      },
      {
        id: 'denominador1',
        label: 'Denominador de la primera fracción',
        type: 'number',
        unit: 'count',
        placeholder: '2',
        required: true,
        defaultValue: 2,
        min: 1,
      },
      {
        id: 'operacion',
        label: 'Operación',
        type: 'select',
        required: true,
        defaultValue: 'suma',
        options: [
          { value: 'suma', label: 'Suma (+)' },
          { value: 'resta', label: 'Resta (−)' },
          { value: 'multiplicacion', label: 'Multiplicación (×)' },
          { value: 'division', label: 'División (÷)' },
        ],
      },
      {
        id: 'numerador2',
        label: 'Numerador de la segunda fracción',
        type: 'number',
        unit: 'count',
        placeholder: '1',
        required: true,
        allowZero: true,
        defaultValue: 1,
      },
      {
        id: 'denominador2',
        label: 'Denominador de la segunda fracción',
        type: 'number',
        unit: 'count',
        placeholder: '3',
        required: true,
        defaultValue: 3,
        min: 1,
      },
    ],
    faq: [
      {
        question: '¿Cómo se suman fracciones con distinto denominador?',
        answer:
          'Se busca el mínimo común múltiplo de los denominadores, se amplifica cada fracción para que tenga ese denominador y luego se suman los numeradores. Por ejemplo, 1/2 + 1/3 = 3/6 + 2/6 = 5/6.',
      },
      {
        question: '¿Cómo se dividen dos fracciones?',
        answer:
          'Se multiplica la primera fracción por la inversa de la segunda: 3/4 ÷ 3/8 = 3/4 × 8/3 = 24/12 = 2.',
      },
      {
        question: '¿Qué es un número mixto?',
        answer:
          'Es la forma de escribir una fracción impropia como un entero más una fracción propia. Por ejemplo, 7/3 equivale a 2 1/3.',
      },
    ],
  },
  {
    id: 'calculadora-regla-de-tres',
    name: 'Calculadora de Regla de Tres',
    description:
      'Resuelve reglas de tres simples directas e inversas: ingresa tres valores conocidos y obtén el cuarto con la fórmula aplicada.',
    slug: 'calculadora-regla-de-tres',
    category: 'educacion',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Regla de tres simple: directa e inversa',
    seoDescription:
      'Calcula una regla de tres simple directa o inversa al instante. Ingresa tres valores, obtén X y la fórmula usada. Ejemplos de precios y tiempos.',
    sources: [
      {
        name: 'Mineduc — Programa de Estudio Matemática 7° básico',
        url: 'https://www.curriculumnacional.cl/portal/Educacion-General/Matematica/Matematica-7-basico/',
        note: 'Proporcionalidad directa e inversa en el currículum nacional',
      },
    ],
    keywords: [
      'regla de tres',
      'regla de tres simple',
      'regla de tres inversa',
      'calculadora regla de tres',
      'proporcionalidad directa e inversa',
    ],
    inputs: [
      {
        id: 'tipo',
        label: 'Tipo de proporción',
        type: 'select',
        required: true,
        defaultValue: 'directa',
        options: [
          { value: 'directa', label: 'Directa (más de uno, más del otro)' },
          { value: 'inversa', label: 'Inversa (más de uno, menos del otro)' },
        ],
      },
      {
        id: 'valorA',
        label: 'Valor A (dato conocido)',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '3',
        required: true,
      },
      {
        id: 'valorB',
        label: 'Valor B (corresponde a A)',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '1.500',
        required: true,
      },
      {
        id: 'valorC',
        label: 'Valor C (dato para el que buscas X)',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '5',
        required: true,
      },
    ],
    faq: [
      {
        question: '¿Cómo se resuelve una regla de tres directa?',
        answer:
          'Si A corresponde a B, entonces C corresponde a X = B × C ÷ A. Ejemplo: si 3 kilos cuestan $1.500, 5 kilos cuestan 1.500 × 5 ÷ 3 = $2.500.',
      },
      {
        question: '¿Cuándo se usa la regla de tres inversa?',
        answer:
          'Cuando al aumentar una magnitud la otra disminuye. Si 4 personas tardan 6 días, 3 personas tardan X = 4 × 6 ÷ 3 = 8 días.',
      },
      {
        question: '¿Sirve para calcular porcentajes?',
        answer:
          'Sí. Un porcentaje es una regla de tres directa con 100: si 100 corresponde a $40.000, el 15 % corresponde a 40.000 × 15 ÷ 100 = $6.000.',
      },
    ],
  },
  {
    id: 'conversor-numeros-romanos',
    name: 'Conversor de Números Romanos',
    description:
      'Convierte números arábigos a romanos y romanos a arábigos, del 1 al 3.999, con el desglose de cada símbolo y validación de la escritura.',
    slug: 'conversor-numeros-romanos',
    category: 'educacion',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Conversor de números romanos (1 a 3.999)',
    seoDescription:
      'Pasa números a romanos y romanos a números al instante, con desglose de símbolos y validación. Útil para tareas, siglos, fechas y tatuajes.',
    sources: [
      {
        name: 'Real Academia Española — Números romanos (Ortografía)',
        url: 'https://www.rae.es/ortograf%C3%ADa/ortograf%C3%ADa-de-los-n%C3%BAmeros-romanos',
        note: 'Reglas de escritura de la numeración romana',
      },
    ],
    keywords: [
      'numeros romanos',
      'convertir numeros romanos',
      'conversor numeros romanos',
      '2026 en numeros romanos',
      'romanos a numeros',
    ],
    inputs: [
      {
        id: 'direccion',
        label: 'Conversión',
        type: 'select',
        required: true,
        defaultValue: 'arabigo-a-romano',
        options: [
          { value: 'arabigo-a-romano', label: 'Número a romano (2026 → MMXXVI)' },
          { value: 'romano-a-arabigo', label: 'Romano a número (MMXXVI → 2026)' },
        ],
      },
      {
        id: 'valor',
        label: 'Número o número romano',
        type: 'text',
        placeholder: '2026',
        required: true,
        defaultValue: '2026',
      },
    ],
    faq: [
      {
        question: '¿Cómo se escribe 2026 en números romanos?',
        answer: '2026 se escribe MMXXVI: MM (2.000) + XX (20) + VI (6).',
      },
      {
        question: '¿Por qué el máximo es 3.999?',
        answer:
          'Con los siete símbolos clásicos (I, V, X, L, C, D, M) y sin repetir un símbolo más de tres veces seguidas, el mayor número posible es MMMCMXCIX = 3.999.',
      },
      {
        question: '¿Se puede escribir IIII en vez de IV?',
        answer:
          'En la notación estándar no: se usa la forma sustractiva IV. Algunos relojes muestran IIII por tradición, pero el conversor solo acepta la escritura canónica.',
      },
    ],
  },
  {
    id: 'calculadora-btu-aire-acondicionado',
    name: 'Calculadora de BTU para Aire Acondicionado',
    description:
      'Calcula los BTU que necesita tu aire acondicionado según los m² del recinto, la altura del techo, el sol, las personas y si es cocina, con el método de ENERGY STAR.',
    slug: 'calculadora-btu-aire-acondicionado',
    category: 'hogar',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'BTU aire acondicionado por m²: calculadora',
    seoDescription:
      'Cuántos BTU necesita tu aire acondicionado según m², altura, sol y personas. Método ENERGY STAR y equipo sugerido de 9.000 a 60.000 BTU.',
    sources: [
      {
        name: 'ENERGY STAR (EPA) — Dimensionamiento de aire acondicionado',
        url: 'https://www.energystar.gov/most-efficient/me-certified-room-ac',
        note: 'Tabla de capacidad por superficie y ajustes por sol, sombra, personas y cocina',
      },
    ],
    keywords: [
      'btu aire acondicionado',
      'cuantos btu necesito',
      'btu por metro cuadrado',
      'aire acondicionado 12000 btu cuantos metros',
      'calculadora btu',
    ],
    inputs: [
      {
        id: 'superficie',
        label: 'Superficie del recinto',
        type: 'number',
        unit: 'm2',
        allowDotDecimal: true,
        placeholder: '20',
        required: true,
        min: 1,
        max: 500,
      },
      {
        id: 'alturaTecho',
        label: 'Altura del techo (m)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '2,4',
        required: false,
        defaultValue: 2.4,
        min: 2,
        max: 6,
      },
      {
        id: 'personas',
        label: 'Personas que usan el recinto habitualmente',
        type: 'number',
        unit: 'count',
        placeholder: '2',
        required: false,
        defaultValue: 2,
        min: 1,
        max: 50,
      },
      {
        id: 'exposicionSol',
        label: 'Exposición al sol',
        type: 'select',
        required: true,
        defaultValue: 'normal',
        options: [
          { value: 'sombra', label: 'Muy sombreado (−10 %)' },
          { value: 'normal', label: 'Normal' },
          { value: 'soleada', label: 'Muy soleado (+10 %)' },
        ],
        tooltip: 'En Santiago y zona central, si la pieza da al poniente o al norte, o tiene techo con poca aislación, elige «Muy soleado».',
      },
      {
        id: 'esCocina',
        label: 'El equipo irá en una cocina',
        type: 'boolean',
        defaultValue: false,
      },
    ],
    faq: [
      {
        question: '¿Cuántos BTU necesito para 20 m²?',
        answer:
          'Según la tabla de ENERGY STAR, 20 m² (unos 215 pies²) requieren cerca de 6.000 BTU/h. Como los equipos split parten en 9.000 BTU, ese es el tamaño comercial recomendado.',
      },
      {
        question: '¿Es mejor comprar un equipo más grande?',
        answer:
          'No. Un equipo sobredimensionado enfría antes de quitar la humedad, deja el ambiente húmedo y gasta más energía. Conviene el tamaño comercial inmediatamente superior al cálculo.',
      },
      {
        question: '¿Qué pasa si mi pieza da al poniente o tiene poca aislación?',
        answer:
          'En verano en Santiago y la zona central, una orientación poniente o norte, ventanales grandes o un segundo piso con techo mal aislado suman bastante carga térmica. Marca «Muy soleado» y, si el cálculo queda cerca del límite, conviene pasar al equipo comercial siguiente (por ejemplo, de 9.000 a 12.000 BTU).',
      },
      {
        question: '¿Cómo paso de BTU a kW o frigorías?',
        answer: '1 kW equivale a 3.412 BTU/h y 1 BTU/h a 0,252 frigorías/h. Un equipo de 12.000 BTU entrega cerca de 3,5 kW de frío.',
      },
    ],
  },
  {
    id: 'calculadora-cemento-mortero',
    name: 'Calculadora de Cemento, Arena y Grava',
    description:
      'Calcula cuántos sacos de cemento de 25 kg, arena, grava y agua necesitas para radieres, cimientos, pilares, pavimentos o mortero de pega según la dosificación por m³.',
    slug: 'calculadora-cemento-mortero',
    category: 'hogar',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Sacos de cemento por m³ para hormigón',
    seoDescription:
      'Cuántos sacos de cemento de 25 kg necesitas para un radier, cimiento o pilar. Volumen, arena, grava y agua con merma, según dosificación CBB.',
    sources: [
      {
        name: 'Cementos Bío Bío — Tabla de dosificación (sacos de 25 kg)',
        url: 'https://cbb.cl/wp-content/uploads/2022/05/catalogo_cementos_v.2.pdf',
        note: 'Sacos de cemento por m³ para cimientos, radieres, pilares, pavimentos y mortero de pega',
      },
      {
        name: 'Polpaico — Dosificaciones de referencia',
        url: 'https://www.polpaico.cl/wp-content/uploads/2023/05/dosificaciones.pdf',
        note: 'Dosificaciones referenciales para exposición no agresiva según NCh 170',
      },
    ],
    keywords: [
      'cuantos sacos de cemento por m3',
      'calculadora de hormigon',
      'sacos de cemento para radier',
      'dosificacion hormigon chile',
      'cemento arena y grava por m3',
    ],
    inputs: [
      {
        id: 'elemento',
        label: 'Elemento a construir',
        type: 'select',
        required: true,
        defaultValue: 'radier',
        options: [
          { value: 'cimientos', label: 'Cimientos y emplantillados (8 sacos/m³)' },
          { value: 'radier', label: 'Radier (12,5 sacos/m³)' },
          { value: 'pilares', label: 'Cadenas, muros y pilares (14 sacos/m³)' },
          { value: 'pavimento', label: 'Pavimento de bajo tránsito (17 sacos/m³)' },
          { value: 'mortero-pega', label: 'Mortero de pega (17 sacos/m³)' },
        ],
      },
      {
        id: 'largo',
        label: 'Largo (m)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '4',
        required: true,
        min: 0,
      },
      {
        id: 'ancho',
        label: 'Ancho (m)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '5',
        required: true,
        min: 0,
      },
      {
        id: 'espesorCm',
        label: 'Espesor o alto (cm)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '10',
        required: true,
        defaultValue: 10,
        min: 1,
        tooltip: 'Para un volumen ya conocido usa largo 1, ancho 1 y el espesor equivalente.',
      },
      {
        id: 'merma',
        label: 'Merma o pérdida (%)',
        type: 'number',
        unit: 'percent',
        allowZero: true,
        placeholder: '5',
        required: false,
        defaultValue: 5,
        min: 0,
        max: 50,
      },
    ],
    faq: [
      {
        question: '¿Cuántos sacos de cemento necesito para un radier de 20 m²?',
        answer:
          'Un radier de 20 m² y 10 cm de espesor son 2 m³. Con 12,5 sacos de 25 kg por m³ y 5 % de merma se necesitan 27 sacos.',
      },
      {
        question: '¿Cuánto rinde un saco de cemento de 25 kg?',
        answer:
          'Depende de la dosificación: en un radier (12,5 sacos/m³) un saco rinde unos 0,08 m³ de hormigón; en cimientos (8 sacos/m³), unos 0,125 m³.',
      },
      {
        question: '¿Puedo usar estas cantidades para una obra estructural?',
        answer:
          'Son dosificaciones referenciales de fabricante para mezcla en obra. Los elementos estructurales deben seguir la resistencia y dosis mínimas que indique el proyectista según NCh 170.',
      },
    ],
  },
  {
    id: 'calculadora-ladrillos-m2',
    name: 'Calculadora de Ladrillos por m²',
    description:
      'Calcula cuántos ladrillos necesitas para un muro según sus m², las medidas del ladrillo y la cantería, con merma, hiladas por metro y mortero de pega.',
    slug: 'calculadora-ladrillos-m2',
    category: 'hogar',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Cuántos ladrillos por m²: calculadora',
    seoDescription:
      'Calcula ladrillos por m² de muro con las medidas del ladrillo y la cantería. Ladrillo princesa 29 × 14 × 7,1: 39 por m². Incluye merma y mortero.',
    sources: [
      {
        name: 'Cerámica Santiago — Ladrillo Princesa Santiago (formatos y rendimiento)',
        url: 'https://ceramicasantiago.cl/ladrillos/princesa-santiago',
        note: 'Dimensiones S7, S9 y S11 y unidades por m² con cantería de 1,5 cm',
      },
    ],
    keywords: [
      'cuantos ladrillos por m2',
      'calculadora de ladrillos',
      'ladrillo princesa por metro cuadrado',
      'ladrillos para un muro',
      'cubicar ladrillos',
    ],
    inputs: [
      {
        id: 'superficie',
        label: 'Superficie del muro',
        type: 'number',
        unit: 'm2',
        allowDotDecimal: true,
        placeholder: '10',
        required: true,
        min: 0,
      },
      {
        id: 'largoCm',
        label: 'Largo del ladrillo (cm)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '29',
        required: true,
        defaultValue: 29,
        min: 1,
      },
      {
        id: 'altoCm',
        label: 'Alto del ladrillo (cm)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '7,1',
        required: true,
        defaultValue: 7.1,
        min: 1,
        tooltip: 'Princesa S7: 7,1 cm; S9: 9,4 cm; S11: 11,3 cm.',
      },
      {
        id: 'anchoCm',
        label: 'Ancho o espesor del ladrillo (cm)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '14',
        required: true,
        defaultValue: 14,
        min: 1,
      },
      {
        id: 'canteriaCm',
        label: 'Cantería o junta (cm)',
        type: 'number',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '1,5',
        required: false,
        defaultValue: 1.5,
        min: 0,
        max: 5,
      },
      {
        id: 'merma',
        label: 'Merma o pérdida (%)',
        type: 'number',
        unit: 'percent',
        allowZero: true,
        placeholder: '5',
        required: false,
        defaultValue: 5,
        min: 0,
        max: 50,
      },
    ],
    faq: [
      {
        question: '¿Cuántos ladrillos princesa van en un m²?',
        answer:
          'Con cantería de 1,5 cm: 39 unidades por m² en el formato S7 (29 × 14 × 7,1 cm), 31 en el S9 y 26 en el S11, según la ficha del fabricante.',
      },
      {
        question: '¿Cuánta merma debo considerar?',
        answer: 'Entre 3 % y 5 % es habitual para cortes y piezas dañadas; súbela si el muro tiene muchos vanos o encuentros.',
      },
      {
        question: '¿Por qué el mortero calculado es menor al de la ficha?',
        answer:
          'La calculadora entrega el mínimo geométrico que llena las canterías. Con ladrillo perforado la mezcla también entra en las perforaciones, por lo que el fabricante informa más litros por m².',
      },
    ],
  },
  {
    id: 'calculadora-pintura-m2',
    name: 'Calculadora de Pintura por m²',
    description:
      'Calcula cuántos galones o litros de pintura necesitas según los m² de muros, puertas y ventanas, número de manos y rendimiento de la pintura.',
    slug: 'calculadora-pintura-m2',
    category: 'hogar',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Cuánta pintura necesito por m²: calculadora',
    seoDescription:
      'Calcula galones y litros de pintura según m², manos y rendimiento (35 m²/galón por mano). Descuenta puertas y ventanas y estima el costo.',
    sources: [
      {
        name: 'Ceresita — Esmaltes al agua (rendimiento por galón)',
        url: 'https://www.ceresita.com/nuestros-productos/esmalte-al-agua',
        note: 'Rendimiento de 35 a 45 m² por galón y por mano',
      },
      {
        name: 'Sipa — Esmalte al agua semibrillo (ficha)',
        url: 'https://www.sipa.cl/productos/esmalte-al-agua/esmalte-al-agua-semibrillo',
        note: 'Rendimiento de 35 ± 5 m² por galón y por mano; 2 a 3 manos',
      },
    ],
    keywords: [
      'cuanta pintura necesito',
      'calculadora de pintura',
      'cuantos m2 rinde un galon de pintura',
      'galones de pintura por metro cuadrado',
      'pintura para una pieza',
    ],
    inputs: [
      {
        id: 'superficie',
        label: 'Superficie de muros a pintar',
        type: 'number',
        unit: 'm2',
        allowDotDecimal: true,
        placeholder: '50',
        required: true,
        min: 0,
        tooltip: 'Perímetro de la pieza × alto del muro. Ejemplo: (4 + 3) × 2 × 2,4 = 33,6 m².',
      },
      {
        id: 'vanos',
        label: 'Puertas y ventanas a descontar',
        type: 'number',
        unit: 'm2',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '5',
        required: false,
        defaultValue: 0,
        min: 0,
      },
      {
        id: 'manos',
        label: 'Número de manos',
        type: 'number',
        unit: 'count',
        placeholder: '2',
        required: false,
        defaultValue: 2,
        min: 1,
        max: 5,
      },
      {
        id: 'rendimiento',
        label: 'Rendimiento (m² por galón por mano)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '35',
        required: false,
        defaultValue: 35,
        min: 5,
        max: 80,
        tooltip: 'Revisa el envase: los esmaltes al agua suelen rendir entre 30 y 45 m² por galón por mano.',
      },
      {
        id: 'precioGalon',
        label: 'Precio por galón (opcional)',
        type: 'number',
        unit: 'CLP',
        allowZero: true,
        placeholder: '$20.000',
        required: false,
        defaultValue: 0,
        min: 0,
      },
    ],
    faq: [
      {
        question: '¿Cuántos m² rinde un galón de pintura?',
        answer:
          'Un esmalte al agua rinde entre 30 y 45 m² por galón en cada mano, según la marca, la rugosidad y la absorción del muro. Con dos manos, un galón cubre unos 17 m².',
      },
      {
        question: '¿Cuántos litros tiene un galón?',
        answer: 'Un galón tiene 3,785 litros. Las tinetas se venden de 4 o 5 galones según la marca.',
      },
      {
        question: '¿Cuántas manos de pintura se necesitan?',
        answer:
          'Normalmente dos. Para cambios fuertes de color, muros nuevos o exteriores, los fabricantes recomiendan tres o más.',
      },
    ],
  },
  {
    id: 'calculadora-ceramica-m2',
    name: 'Calculadora de Cerámica y Porcelanato',
    description:
      'Calcula cuántas cajas de cerámica o porcelanato, palmetas y sacos de adhesivo necesitas según los m² del recinto, el formato de la palmeta y la merma.',
    slug: 'calculadora-ceramica-m2',
    category: 'hogar',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Cuánta cerámica comprar: cajas y adhesivo',
    seoDescription:
      'Calcula cajas de cerámica o porcelanato, palmetas y sacos de Bekron por m² con merma de 10 %. Ingresa el formato y los m² por caja.',
    sources: [
      {
        name: 'Henkel — Ficha técnica Bekron AC',
        url: 'https://datasheets.tdx.henkel.com/BEKRON-AC-es_CL.pdf',
        note: 'Rendimiento del adhesivo: 1,6 kg/m² por cada mm de espesor',
      },
      {
        name: 'Ferrelan — Cómo calcular materiales (cerámica)',
        url: 'https://www.ferrelan.cl/cuanto-material-necesito-aprende-a-calcularlo-tu-mismo',
        note: 'Cajas según m² por caja más 10 % por cortes y repuestos',
      },
    ],
    keywords: [
      'cuanta ceramica necesito',
      'calculadora de ceramica',
      'cajas de porcelanato por m2',
      'cuantos sacos de bekron por m2',
      'ceramica para piso calculo',
    ],
    inputs: [
      {
        id: 'largo',
        label: 'Largo del recinto (m)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '4',
        required: true,
        min: 0,
      },
      {
        id: 'ancho',
        label: 'Ancho del recinto (m)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '3',
        required: true,
        min: 0,
      },
      {
        id: 'largoPalmetaCm',
        label: 'Largo de la palmeta (cm)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '45',
        required: true,
        defaultValue: 45,
        min: 1,
      },
      {
        id: 'anchoPalmetaCm',
        label: 'Ancho de la palmeta (cm)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '45',
        required: true,
        defaultValue: 45,
        min: 1,
      },
      {
        id: 'm2PorCaja',
        label: 'm² por caja (dice la etiqueta)',
        type: 'number',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '2,03',
        required: false,
        defaultValue: 0,
        min: 0,
        tooltip: 'Si lo dejas en 0 solo se calculan palmetas y adhesivo.',
      },
      {
        id: 'merma',
        label: 'Merma por cortes (%)',
        type: 'number',
        unit: 'percent',
        allowZero: true,
        placeholder: '10',
        required: false,
        defaultValue: 10,
        min: 0,
        max: 50,
        tooltip: '10 % en instalación recta; 15 % a 20 % en diagonal o con muchos cortes.',
      },
      {
        id: 'espesorAdhesivoMm',
        label: 'Espesor de cama de adhesivo (mm)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '5',
        required: false,
        defaultValue: 5,
        min: 2,
        max: 15,
      },
    ],
    faq: [
      {
        question: '¿Cuánta merma se considera al comprar cerámica?',
        answer:
          'Un 10 % para instalación recta en recintos regulares y entre 15 % y 20 % para instalación diagonal o recintos con muchos cortes. Guarda una caja extra del mismo lote.',
      },
      {
        question: '¿Cuántos sacos de adhesivo necesito por m²?',
        answer:
          'El adhesivo cementicio rinde 1,6 kg/m² por cada mm de cama. Con cama de 5 mm son 8 kg/m², es decir, un saco de 25 kg cubre unos 3 m².',
      },
      {
        question: '¿Cuántas palmetas de 60 × 60 van en un m²?',
        answer: 'Cada palmeta de 60 × 60 cubre 0,36 m², así que se necesitan unas 2,8 palmetas por m² antes de la merma.',
      },
    ],
  },
  {
    id: 'calculadora-paneles-solares-chile',
    name: 'Calculadora de Paneles Solares en Chile',
    description:
      'Estima cuántos paneles solares necesitas para tu consumo eléctrico según la radiación de tu ciudad, la potencia del panel y el rendimiento del sistema, con el ahorro mensual estimado.',
    slug: 'calculadora-paneles-solares-chile',
    category: 'hogar',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Cuántos paneles solares necesito en Chile',
    seoDescription:
      'Calcula paneles solares, kWp y ahorro según tu consumo en kWh y la radiación de tu ciudad en Chile. Incluye techo necesario y ley de net billing.',
    sources: [
      {
        name: 'Ministerio de Energía — Explorador Solar',
        url: 'https://solar.minenergia.cl/exploracion',
        note: 'Radiación solar por ubicación en Chile (kWh/m²/día)',
      },
      {
        name: 'SEC — Marco regulatorio de generación distribuida (Ley 20.571)',
        url: 'https://www.sec.cl/gda/marco-regulatorio',
        note: 'Net billing: venta de excedentes a la distribuidora a precio regulado',
      },
    ],
    keywords: [
      'cuantos paneles solares necesito',
      'calculadora paneles solares chile',
      'paneles solares para una casa',
      'cuanto ahorro con paneles solares',
      'kwp para mi consumo',
    ],
    inputs: [
      {
        id: 'consumoMensualKwh',
        label: 'Consumo mensual de electricidad',
        type: 'number',
        unit: 'kWh',
        placeholder: '250',
        required: true,
        min: 1,
        tooltip: 'Aparece en tu boleta de luz; usa el promedio de los últimos 12 meses.',
      },
      {
        id: 'ciudad',
        label: 'Ciudad más cercana',
        type: 'select',
        required: true,
        defaultValue: 'santiago',
        options: [
          { value: 'arica', label: 'Arica' },
          { value: 'iquique', label: 'Iquique' },
          { value: 'antofagasta', label: 'Antofagasta' },
          { value: 'calama', label: 'Calama' },
          { value: 'copiapo', label: 'Copiapó' },
          { value: 'la-serena', label: 'La Serena' },
          { value: 'valparaiso', label: 'Valparaíso' },
          { value: 'santiago', label: 'Santiago' },
          { value: 'rancagua', label: 'Rancagua' },
          { value: 'talca', label: 'Talca' },
          { value: 'concepcion', label: 'Concepción' },
          { value: 'temuco', label: 'Temuco' },
          { value: 'puerto-montt', label: 'Puerto Montt' },
          { value: 'coyhaique', label: 'Coyhaique' },
          { value: 'punta-arenas', label: 'Punta Arenas' },
        ],
      },
      {
        id: 'potenciaPanelW',
        label: 'Potencia de cada panel (W)',
        type: 'number',
        placeholder: '550',
        required: false,
        defaultValue: 550,
        min: 100,
        max: 800,
      },
      {
        id: 'rendimientoSistema',
        label: 'Rendimiento del sistema (%)',
        type: 'number',
        unit: 'percent',
        placeholder: '80',
        required: false,
        defaultValue: 80,
        min: 50,
        max: 95,
        tooltip: 'Pérdidas por temperatura, inversor, cableado y suciedad. 80 % es un valor habitual.',
      },
      {
        id: 'precioKwh',
        label: 'Precio del kWh en tu boleta (opcional)',
        type: 'number',
        unit: 'CLP',
        allowZero: true,
        placeholder: '$200',
        required: false,
        defaultValue: 0,
        min: 0,
      },
    ],
    faq: [
      {
        question: '¿Cuántos paneles solares necesita una casa en Santiago?',
        answer:
          'Con un consumo de 250 kWh al mes y una radiación referencial de 5,3 kWh/m²/día, se necesitan cerca de 1,9 kWp: unos 4 paneles de 550 W.',
      },
      {
        question: '¿Me pagan por la energía que sobra?',
        answer:
          'Sí. Con la Ley 20.571 (net billing) los excedentes inyectados a la red se descuentan de la cuenta a un precio regulado, que suele ser menor que la tarifa que pagas por consumir.',
      },
      {
        question: '¿Cuánto techo ocupan los paneles?',
        answer: 'Cada kWp ocupa del orden de 5 m² de techo bien orientado (al norte en Chile) y sin sombras.',
      },
    ],
  },
  {
    id: 'calculadora-consumo-gas-licuado',
    name: 'Calculadora de Consumo de Gas Licuado',
    description:
      'Calcula cuánto dura un cilindro de gas de 5, 11, 15 o 45 kg según el uso diario de cocina, calefont y estufa, y cuánto gastas al mes en gas licuado.',
    slug: 'calculadora-consumo-gas-licuado',
    category: 'hogar',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Cuánto dura un balón de gas: calculadora',
    seoDescription:
      'Calcula cuántos días dura un cilindro de gas de 11, 15 o 45 kg según cocina, calefont y estufa, y tu gasto mensual en gas licuado.',
    sources: [
      {
        name: 'Abastible — Cilindros de gas (contenido por formato)',
        url: 'https://abastible.cl/gas-cilindro',
        note: 'Cilindros de 5, 11, 15 y 45 kg de gas licuado',
      },
    ],
    keywords: [
      'cuanto dura un balon de gas',
      'cuanto dura un cilindro de 15 kg',
      'consumo gas licuado calefont',
      'gasto mensual gas licuado',
      'calculadora gas licuado',
    ],
    inputs: [
      {
        id: 'cilindroKg',
        label: 'Tamaño del cilindro',
        type: 'select',
        required: true,
        defaultValue: '15',
        options: [
          { value: '5', label: '5 kg' },
          { value: '11', label: '11 kg' },
          { value: '15', label: '15 kg' },
          { value: '45', label: '45 kg' },
        ],
      },
      {
        id: 'precioCilindro',
        label: 'Precio del cilindro (opcional)',
        type: 'number',
        unit: 'CLP',
        allowZero: true,
        placeholder: '$24.000',
        required: false,
        defaultValue: 0,
        min: 0,
      },
      {
        id: 'horasCocinaDia',
        label: 'Horas de quemador de cocina al día',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '1,5',
        required: false,
        defaultValue: 1.5,
        min: 0,
        max: 24,
      },
      {
        id: 'minutosCalefontDia',
        label: 'Minutos de calefont al día (duchas y lavado)',
        type: 'number',
        unit: 'count',
        allowZero: true,
        placeholder: '30',
        required: false,
        defaultValue: 30,
        min: 0,
        max: 600,
      },
      {
        id: 'horasEstufaDia',
        label: 'Horas de estufa a gas al día',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '0',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 24,
      },
    ],
    faq: [
      {
        question: '¿Cuánto dura un cilindro de gas de 15 kg?',
        answer:
          'Con 1,5 horas diarias de cocina y 30 minutos de calefont, un hogar consume cerca de 1 kg al día, por lo que un cilindro de 15 kg dura unas dos semanas.',
      },
      {
        question: '¿Qué artefacto gasta más gas?',
        answer:
          'El calefont: un equipo de 11 litros por minuto usa unos 20 kW, cerca de 1,6 kg de gas por hora. Un quemador de cocina usa unos 2 kW (0,16 kg/h).',
      },
      {
        question: '¿Cómo se calcula el consumo?',
        answer:
          'Se divide la potencia de cada artefacto por el poder calorífico del gas licuado (unos 12,8 kWh por kg) y se multiplica por las horas de uso.',
      },
    ],
  },
  {
    id: 'calculadora-litros-piscina',
    name: 'Calculadora de Litros de Piscina',
    description:
      'Calcula cuántos litros y m³ de agua tiene tu piscina rectangular, circular u ovalada según sus medidas y profundidad, y cuánto cuesta llenarla.',
    slug: 'calculadora-litros-piscina',
    category: 'hogar',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Cuántos litros tiene mi piscina: calculadora',
    seoDescription:
      'Calcula litros y m³ de una piscina rectangular, circular u ovalada con profundidad media, y el costo del agua para llenarla en Chile.',
    sources: [
      {
        name: 'SISS — Tarifas vigentes de agua potable',
        url: 'https://www.siss.gob.cl/589/w3-propertyvalue-9034.html',
        note: 'Pliegos tarifarios por sanitaria para estimar el costo de llenado',
      },
    ],
    keywords: [
      'cuantos litros tiene mi piscina',
      'calcular litros piscina',
      'm3 piscina',
      'litros piscina circular',
      'cuanto cuesta llenar una piscina',
    ],
    inputs: [
      {
        id: 'forma',
        label: 'Forma de la piscina',
        type: 'select',
        required: true,
        defaultValue: 'rectangular',
        options: [
          { value: 'rectangular', label: 'Rectangular' },
          { value: 'circular', label: 'Circular' },
          { value: 'ovalada', label: 'Ovalada' },
        ],
      },
      {
        id: 'largo',
        label: 'Largo o diámetro (m)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '8',
        required: true,
        min: 0,
      },
      {
        id: 'ancho',
        label: 'Ancho (m)',
        type: 'number',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '4',
        required: false,
        defaultValue: 0,
        min: 0,
        visibleWhen: { inputId: 'forma', value: ['rectangular', 'ovalada'] },
      },
      {
        id: 'profundidadMinima',
        label: 'Profundidad mínima (m)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '1',
        required: true,
        min: 0,
      },
      {
        id: 'profundidadMaxima',
        label: 'Profundidad máxima (m, si es pareja repite la mínima)',
        type: 'number',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '2',
        required: false,
        defaultValue: 0,
        min: 0,
      },
      {
        id: 'precioM3',
        label: 'Precio del m³ de agua (opcional)',
        type: 'number',
        unit: 'CLP',
        allowZero: true,
        placeholder: '$1.400',
        required: false,
        defaultValue: 0,
        min: 0,
        tooltip: 'Agua potable más alcantarillado según el pliego de tu sanitaria.',
      },
    ],
    faq: [
      {
        question: '¿Cómo se calculan los litros de una piscina?',
        answer:
          'Se multiplica la superficie por la profundidad media y se pasa a litros: una piscina de 8 × 4 m con profundidad de 1 a 2 m tiene 8 × 4 × 1,5 = 48 m³, es decir, 48.000 litros.',
      },
      {
        question: '¿Cuántos litros tiene una piscina circular de 3,66 m?',
        answer: 'Con 76 cm de agua, una piscina de 3,66 m de diámetro tiene cerca de 8.000 litros (π × 1,83² × 0,76).',
      },
      {
        question: '¿Cuánto cuesta llenar una piscina?',
        answer:
          'Multiplica los m³ por el precio del m³ de tu sanitaria (agua potable más alcantarillado). En verano puede aplicar el cargo de sobreconsumo.',
      },
    ],
  },
  {
    id: 'calculadora-impuesto-verde-autos',
    name: 'Calculadora de Impuesto Verde para Autos',
    description:
      'Calcula el impuesto verde que paga un vehículo nuevo liviano o mediano en su primera inscripción en Chile según su precio con IVA, rendimiento urbano y emisiones de NOx, con la fórmula del SII y la UTM del mes.',
    slug: 'calculadora-impuesto-verde-autos',
    category: 'vehiculos',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Impuesto verde autos nuevos: calculadora SII',
    seoDescription:
      'Calcula el impuesto verde de un auto nuevo con la fórmula del SII: rendimiento urbano, NOx y precio con IVA, en UTM y pesos. Incluye exenciones.',
    sources: [
      {
        name: 'SII — Pregunta frecuente 001.170.6636.004 (fórmula del impuesto verde)',
        url: 'https://www.sii.cl/preguntas_frecuentes/tasac_fiscal_vehiculos/001_170_6636.htm',
        note: 'Impuesto en UTM = [(35/rendimiento) + (120 × g/km NOx)] × (precio × 0,00000006)',
      },
      {
        name: 'SII — Impuesto verde (Ley 20.780, art. 3)',
        url: 'https://www.sii.cl/portales/reforma_tributaria/impuestoverde.html',
        note: 'Hecho gravado, exenciones y forma de pago',
      },
      {
        name: 'TGR — Devolución pago impuesto verde a taxistas',
        url: 'https://tgr.gob.cl/solicitar-devolucion-pago-impuesto-verde-a-taxistas/',
        note: 'Solicitud ante Tesorería tras registrar el vehículo como taxi en el MTT',
      },
    ],
    keywords: [
      'impuesto verde autos',
      'calculadora impuesto verde',
      'cuanto es el impuesto verde de un auto',
      'impuesto verde sii formula',
      'impuesto verde auto nuevo 2026',
    ],
    inputs: [
      {
        id: 'precioVenta',
        label: 'Precio de venta con IVA',
        type: 'number',
        unit: 'CLP',
        placeholder: '$15.000.000',
        required: true,
        min: 0,
        visibleWhen: { inputId: 'condicion', value: ['afecto', 'taxi-devolucion'] },
      },
      {
        id: 'rendimientoUrbano',
        label: 'Rendimiento urbano (km/l)',
        type: 'number',
        allowDotDecimal: true,
        placeholder: '15',
        required: true,
        min: 0,
        tooltip: 'Dato de homologación del 3CV; figura en la etiqueta de eficiencia energética.',
        visibleWhen: { inputId: 'condicion', value: ['afecto', 'taxi-devolucion'] },
      },
      {
        id: 'emisionNox',
        label: 'Emisiones de NOx (g/km)',
        type: 'number',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '0,04',
        required: true,
        min: 0,
        max: 2,
        visibleWhen: { inputId: 'condicion', value: ['afecto', 'taxi-devolucion'] },
      },
      {
        id: 'condicion',
        label: 'Situación del vehículo',
        type: 'select',
        required: true,
        defaultValue: 'afecto',
        options: [
          { value: 'afecto', label: 'Afecto (auto, SUV o camioneta liviana particular)' },
          {
            value: 'taxi-devolucion',
            label: 'Taxi (paga al inscribir y luego solicita devolución ante la TGR)',
          },
          { value: 'electrico', label: 'Eléctrico (exento sin pago inicial)' },
          {
            value: 'exento',
            label: 'Otra exención legal directa (más de 9 asientos, carga ≥ 2.000 kg o camioneta ≤ 2.000 kg en activo fijo IVA)',
          },
        ],
      },
    ],
    faq: [
      {
        question: '¿Cuándo y dónde se paga el impuesto verde en Chile?',
        answer:
          'Aplica una sola vez a vehículos motorizados nuevos livianos y medianos en su primera inscripción (Ley 20.780 art. 3° y marco tributario actualizado por la Ley 21.210). El monto lo informa el SII según la fórmula oficial y se paga en la Tesorería General de la República (TGR) antes de inscribir el vehículo en el Registro Civil.',
      },
      {
        question: '¿Cómo se calcula el impuesto verde?',
        answer:
          'Con la fórmula del SII: [(35 ÷ rendimiento urbano en km/l) + (120 × g/km de NOx)] × (precio de venta con IVA × 0,00000006). El resultado se expresa en UTM y se paga al valor de la UTM del mes de la inscripción.',
      },
      {
        question: '¿Cuánto es el impuesto verde de un auto de $15 millones?',
        answer:
          'Con 15 km/l y 0,04 g/km de NOx son 6,42 UTM: [(35/15) + (120 × 0,04)] × (15.000.000 × 0,00000006) = 7,1333 × 0,9.',
      },
      {
        question: '¿Qué vehículos están exentos de impuesto verde?',
        answer:
          'Tienen exención sin pago inicial los 100 % eléctricos, los de más de 9 asientos, los camiones y camionetas con carga útil igual o superior a 2.000 kg y las camionetas nuevas de hasta 2.000 kg de carga útil incorporadas al activo fijo de contribuyentes afectos al IVA. Los taxis pagan al inscribir y luego solicitan la devolución ante la Tesorería General de la República (TGR) tras registrar el vehículo como taxi en el Ministerio de Transportes.',
      },
    ],
  },
  {
    id: 'calculadora-estacionamiento-aeropuerto-santiago',
    name: 'Calculadora de Estacionamiento del Aeropuerto de Santiago',
    description:
      'Estima cuánto cuesta dejar el auto en el Aeropuerto de Santiago (SCL) según la zona y los días, usando las tarifas referenciales por minuto y el tope diario de 10 horas. Confirma tarifas promocionales vigentes antes de viajar.',
    slug: 'calculadora-estacionamiento-aeropuerto-santiago',
    category: 'vehiculos',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Estacionamiento aeropuerto Santiago: costo',
    seoDescription:
      'Calcula cuánto cuesta estacionar en el Aeropuerto de Santiago por días: Expreso o Pehuén y Patagua, tarifa por minuto y tope diario.',
    sources: [
      {
        name: 'Nuevo Pudahuel — Tarifas de estacionamiento',
        url: 'https://www.nuevopudahuel.cl/tarifas-corporativas?language=es',
        note: 'Tarifa por minuto vigente desde el 1 de febrero de 2025, IVA incluido',
      },
      {
        name: 'Aeropuerto de Santiago — Estacionamiento',
        url: 'https://www.aeropuertosantiagodechile.cl/es/estacionamiento',
        note: 'Zonas Expreso 1, Expreso 2, Pehuén y Patagua',
      },
    ],
    keywords: [
      'estacionamiento aeropuerto santiago precio',
      'cuanto cuesta estacionar en el aeropuerto',
      'estacionamiento pehuen patagua tarifa',
      'estacionamiento expreso aeropuerto valor dia',
      'estacionamiento scl por dia',
    ],
    inputs: [
      {
        id: 'zona',
        label: 'Zona de estacionamiento',
        type: 'select',
        required: true,
        defaultValue: 'pehuen-patagua',
        options: [
          { value: 'expreso', label: 'Expreso 1 y Expreso 2 (frente al terminal)' },
          { value: 'pehuen-patagua', label: 'Pehuén y Patagua (larga estadía)' },
        ],
      },
      {
        id: 'dias',
        label: 'Días completos',
        type: 'number',
        unit: 'days',
        allowZero: true,
        placeholder: '5',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 90,
      },
      {
        id: 'horas',
        label: 'Horas adicionales',
        type: 'number',
        allowZero: true,
        placeholder: '3',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 23,
      },
      {
        id: 'minutos',
        label: 'Minutos adicionales',
        type: 'number',
        allowZero: true,
        placeholder: '0',
        required: false,
        defaultValue: 0,
        min: 0,
        max: 59,
      },
      {
        id: 'tarifaMinuto',
        label: 'Tarifa por minuto distinta (opcional)',
        type: 'number',
        unit: 'CLP',
        allowDotDecimal: true,
        allowZero: true,
        placeholder: '$0',
        required: false,
        defaultValue: 0,
        min: 0,
        tooltip: 'Déjalo en 0 para usar la tarifa referencial (base febrero 2025). Si Nuevo Pudahuel muestra otra tarifa o promoción online, ingrésala aquí.',
      },
    ],
    faq: [
      {
        question: '¿Cuánto cuesta el estacionamiento del aeropuerto por día?',
        answer:
          'Como referencia (tarifa base de febrero de 2025, sujeta a reajuste anual por IPC), el tope diario equivale a 10 horas: unos $29.700 en Expreso 1 y 2 ($49,50/min) y unos $12.900 en Pehuén y Patagua ($21,46/min). Conviene confirmar la tarifa vigente y eventuales promociones online antes de viajar.',
      },
      {
        question: '¿Hay minutos gratis?',
        answer: 'Sí. Las estadías de menos de 10 minutos no pagan, ideal para dejar o pasar a buscar pasajeros sin bajarse del auto.',
      },
      {
        question: '¿Las tarifas cambian o tienen descuentos por reserva?',
        answer:
          'Sí: se reajustan por IPC cada 1 de febrero y Nuevo Pudahuel suele ofrecer tarifas promocionales o convenios puntuales. Revisa siempre el tarifario oficial antes de tu vuelo y, si el valor por minuto cambió, escríbelo en el campo opcional.',
      },
    ],
  },
  {
    id: 'yen-japones-a-peso-chileno',
    name: 'Conversor de Yen Japonés a Peso Chileno',
    description:
      'Convierte yenes japoneses a pesos chilenos y pesos a yenes japoneses con el tipo de cambio referencial o una tasa propia. Útil para presupuestar viajes a Japón y compras en tiendas japonesas.',
    slug: 'yen-japones-a-peso-chileno',
    category: 'conversiones',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Yen a peso chileno: conversor JPY a CLP',
    seoDescription:
      'Convierte yenes japoneses a pesos chilenos y al revés con el tipo de cambio referencial del día. Útil para presupuestar viajes a Japón y compras en tiendas japonesas.',
    sources: [
      {
        name: 'Banco Central de Chile — Tipo de cambio nominal (F072.CLP.JPY.N.O.D)',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.JPY.N.O.D',
        note: 'Serie referencial de pesos chilenos por yen japonés',
      },
      {
        name: 'ExchangeRate-API — Open access (open.er-api.com)',
        url: 'https://www.exchangerate-api.com/docs/free',
        note: 'Cotización de mercado diaria usada si no hay valor oficial disponible',
      },
    ],
    keywords: [
      'yen a peso chileno',
      'yenes a pesos chilenos',
      'cuanto es un yen en pesos chilenos',
      '10000 yenes en pesos chilenos',
      'jpy clp',
    ],
    inputs: [
      {
        id: 'monto',
        label: 'Monto a convertir',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '10.000',
        required: true,
        min: 0,
      },
      {
        id: 'direccion',
        label: 'Dirección',
        type: 'select',
        required: true,
        defaultValue: 'a_clp',
        options: [
          { value: 'a_clp', label: 'JPY a pesos chilenos (CLP)' },
          { value: 'desde_clp', label: 'Pesos chilenos (CLP) a JPY' },
        ],
      },
      {
        id: 'tasaPersonalizada',
        label: 'Tasa propia en CLP por 1 JPY (opcional)',
        type: 'number',
        unit: 'CLP',
        allowDotDecimal: true,
        placeholder: 'Ej.: 6,41',
        required: false,
        min: 0,
        tooltip: 'Ingresa el tipo de cambio que cobra tu banco, tarjeta o casa de cambio en Chile para ver el costo real con spread.',
      },
    ],
    faq: [
      {
        question: '¿Cuánto son 10.000 yenes en pesos chilenos?',
        answer:
          'Con la referencia del 7 de diciembre de 2026 (6,41 pesos por JPY), 10.000 yenes equivalen a unos $64.050. Al abrir esta herramienta se carga la cotización más reciente disponible.',
      },
      {
        question: '¿De dónde sale el tipo de cambio del yen japonés?',
        answer:
          'Del tipo de cambio referencial publicado por el Banco Central de Chile (serie F072.CLP.JPY.N.O.D). Si en algún momento no está disponible, se muestra la cotización diaria de mercado o la referencia fechada.',
      },
      {
        question: '¿Por qué mi tarjeta o casa de cambio me cobra un valor distinto?',
        answer:
          'El tipo de cambio del Banco Central es solo referencial y no incluye el spread de compra y venta. En Chile, al comprar yenes en efectivo o pagar en Japón con tarjeta de crédito/débito, cada banco o casa de cambio agrega su margen (y, según tu plan, comisión internacional).',
      },
    ],
  },
  {
    id: 'libra-esterlina-a-peso-chileno',
    name: 'Conversor de Libra Esterlina a Peso Chileno',
    description:
      'Convierte libras esterlinas a pesos chilenos y pesos a libras esterlinas con el tipo de cambio referencial o una tasa propia. Útil para viajes al Reino Unido, estudios y compras en tiendas británicas.',
    slug: 'libra-esterlina-a-peso-chileno',
    category: 'conversiones',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Libra esterlina a peso chileno (GBP a CLP)',
    seoDescription:
      'Convierte libras esterlinas a pesos chilenos y al revés con el tipo de cambio referencial del día. Útil para viajes al Reino Unido, estudios y compras en tiendas británicas.',
    sources: [
      {
        name: 'Banco Central de Chile — Tipo de cambio nominal (F072.CLP.GBP.N.O.D)',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.GBP.N.O.D',
        note: 'Serie referencial de pesos chilenos por libra esterlina',
      },
      {
        name: 'ExchangeRate-API — Open access (open.er-api.com)',
        url: 'https://www.exchangerate-api.com/docs/free',
        note: 'Cotización de mercado diaria usada si no hay valor oficial disponible',
      },
    ],
    keywords: [
      'libra esterlina a peso chileno',
      'libras a pesos chilenos',
      'cuanto es una libra en pesos chilenos',
      '100 libras en pesos chilenos',
      'gbp clp',
    ],
    inputs: [
      {
        id: 'monto',
        label: 'Monto a convertir',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '100',
        required: true,
        min: 0,
      },
      {
        id: 'direccion',
        label: 'Dirección',
        type: 'select',
        required: true,
        defaultValue: 'a_clp',
        options: [
          { value: 'a_clp', label: 'GBP a pesos chilenos (CLP)' },
          { value: 'desde_clp', label: 'Pesos chilenos (CLP) a GBP' },
        ],
      },
      {
        id: 'tasaPersonalizada',
        label: 'Tasa propia en CLP por 1 GBP (opcional)',
        type: 'number',
        unit: 'CLP',
        allowDotDecimal: true,
        placeholder: 'Ej.: 1.335,11',
        required: false,
        min: 0,
        tooltip: 'Ingresa el valor que aplica tu banco, tarjeta o casa de cambio para incluir su spread y comisiones.',
      },
    ],
    faq: [
      {
        question: '¿Cuánto son 100 libras esterlinas en pesos chilenos?',
        answer:
          'Con la referencia del 7 de diciembre de 2026 (1.335,11 pesos por GBP), 100 libras equivalen a unos $133.511. La calculadora carga la cotización más reciente disponible al abrirla.',
      },
      {
        question: '¿De dónde sale el tipo de cambio de la libra esterlina?',
        answer:
          'Se toma de la serie referencial F072.CLP.GBP.N.O.D del Banco Central de Chile. Si no hay dato oficial vigente en el momento, se recurre a la cotización de mercado diaria o a la referencia fechada.',
      },
      {
        question: '¿Por qué el banco o la tarjeta cobra más caro que el valor referencial?',
        answer:
          'Porque el valor del Banco Central no incluye el diferencial entre compra y venta (spread). Además, muchas tarjetas emitidas en Chile facturan primero libras a dólares y luego a pesos, o suman comisiones por compra internacional.',
      },
    ],
  },
  {
    id: 'dolar-canadiense-a-peso-chileno',
    name: 'Conversor de Dólar Canadiense a Peso Chileno',
    description:
      'Convierte dólares canadienses a pesos chilenos y pesos a dólares canadienses con el tipo de cambio referencial o una tasa propia. Útil para viajes, estudios y Working Holiday en Canadá.',
    slug: 'dolar-canadiense-a-peso-chileno',
    category: 'conversiones',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Dólar canadiense a peso chileno (CAD)',
    seoDescription:
      'Convierte dólares canadienses a pesos chilenos y al revés con el tipo de cambio referencial del día. Útil para viajes, estudios y Working Holiday en Canadá.',
    sources: [
      {
        name: 'Banco Central de Chile — Tipo de cambio nominal (F072.CLP.CAD.N.O.D)',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.CAD.N.O.D',
        note: 'Serie referencial de pesos chilenos por dólar canadiense',
      },
      {
        name: 'ExchangeRate-API — Open access (open.er-api.com)',
        url: 'https://www.exchangerate-api.com/docs/free',
        note: 'Cotización de mercado diaria usada si no hay valor oficial disponible',
      },
    ],
    keywords: [
      'dolar canadiense a peso chileno',
      'dolares canadienses a pesos chilenos',
      'cuanto es un dolar canadiense en pesos chilenos',
      'cad a clp',
      'cad clp',
    ],
    inputs: [
      {
        id: 'monto',
        label: 'Monto a convertir',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '100',
        required: true,
        min: 0,
      },
      {
        id: 'direccion',
        label: 'Dirección',
        type: 'select',
        required: true,
        defaultValue: 'a_clp',
        options: [
          { value: 'a_clp', label: 'CAD a pesos chilenos (CLP)' },
          { value: 'desde_clp', label: 'Pesos chilenos (CLP) a CAD' },
        ],
      },
      {
        id: 'tasaPersonalizada',
        label: 'Tasa propia en CLP por 1 CAD (opcional)',
        type: 'number',
        unit: 'CLP',
        allowDotDecimal: true,
        placeholder: 'Ej.: 723,07',
        required: false,
        min: 0,
        tooltip: 'Ingresa el tipo de cambio de tu banco, app de transferencias o casa de cambio para considerar el spread real.',
      },
    ],
    faq: [
      {
        question: '¿Cuánto son 100 dólares canadienses en pesos chilenos?',
        answer:
          'Con la referencia del 7 de diciembre de 2026 (723,07 pesos por CAD), 100 dólares canadienses equivalen a unos $72.307. Al abrirla se muestra la cotización más reciente disponible.',
      },
      {
        question: '¿De dónde sale el tipo de cambio del dólar canadiense?',
        answer:
          'Usamos la serie referencial F072.CLP.CAD.N.O.D del Banco Central de Chile y, si no está disponible, la tasa de mercado diaria de ExchangeRate-API o la referencia fechada indicada en pantalla.',
      },
      {
        question: '¿Es el mismo valor que me darán para enviar plata o viajar a Canadá?',
        answer:
          'No: la tasa referencial sirve para presupuestar. Los bancos, tarjetas y plataformas de remesas en Chile suman un spread cambiario y comisiones por transferencia SWIFT o retiro en cajero; ingresa su tasa en el campo opcional para comparar.',
      },
    ],
  },
  {
    id: 'dolar-australiano-a-peso-chileno',
    name: 'Conversor de Dólar Australiano a Peso Chileno',
    description:
      'Convierte dólares australianos a pesos chilenos y pesos a dólares australianos con el tipo de cambio referencial o una tasa propia. Útil para la Working Holiday, estudios y viajes a Australia.',
    slug: 'dolar-australiano-a-peso-chileno',
    category: 'conversiones',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Dólar australiano a peso chileno (AUD)',
    seoDescription:
      'Convierte dólares australianos a pesos chilenos y al revés con el tipo de cambio referencial del día. Útil para la Working Holiday, estudios y viajes a Australia.',
    sources: [
      {
        name: 'Banco Central de Chile — Tipo de cambio nominal (F072.CLP.AUD.N.O.D)',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.AUD.N.O.D',
        note: 'Serie referencial de pesos chilenos por dólar australiano',
      },
      {
        name: 'ExchangeRate-API — Open access (open.er-api.com)',
        url: 'https://www.exchangerate-api.com/docs/free',
        note: 'Cotización de mercado diaria usada si no hay valor oficial disponible',
      },
    ],
    keywords: [
      'dolar australiano a peso chileno',
      'dolares australianos a pesos chilenos',
      'cuanto es un dolar australiano en pesos chilenos',
      'aud a clp',
      'aud clp',
    ],
    inputs: [
      {
        id: 'monto',
        label: 'Monto a convertir',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '100',
        required: true,
        min: 0,
      },
      {
        id: 'direccion',
        label: 'Dirección',
        type: 'select',
        required: true,
        defaultValue: 'a_clp',
        options: [
          { value: 'a_clp', label: 'AUD a pesos chilenos (CLP)' },
          { value: 'desde_clp', label: 'Pesos chilenos (CLP) a AUD' },
        ],
      },
      {
        id: 'tasaPersonalizada',
        label: 'Tasa propia en CLP por 1 AUD (opcional)',
        type: 'number',
        unit: 'CLP',
        allowDotDecimal: true,
        placeholder: 'Ej.: 677,51',
        required: false,
        min: 0,
        tooltip: 'Ingresa la tasa de tu banco, casa de cambio o plataforma de envíos a Australia para incluir su spread.',
      },
    ],
    faq: [
      {
        question: '¿Cuánto son 100 dólares australianos en pesos chilenos?',
        answer:
          'Con la referencia del 7 de diciembre de 2026 (677,51 pesos por AUD), 100 dólares australianos equivalen a unos $67.751. La calculadora aplica la cotización más reciente disponible.',
      },
      {
        question: '¿De dónde sale el tipo de cambio del dólar australiano?',
        answer:
          'De la serie referencial F072.CLP.AUD.N.O.D del Banco Central de Chile; en su ausencia, de la cotización diaria de mercado o de la referencia fechada que se detalla junto al resultado.',
      },
      {
        question: '¿Por qué el tipo de cambio al viajar o mandar remesas desde Australia es diferente?',
        answer:
          'El valor del Banco Central es interbancario referencial. Al cambiar AUD en casas de cambio chilenas, pagar con tarjeta o transferir fondos de Working Holiday, cada institución aplica su propio spread y comisión de envío.',
      },
    ],
  },
  {
    id: 'peso-uruguayo-a-peso-chileno',
    name: 'Conversor de Peso Uruguayo a Peso Chileno',
    description:
      'Convierte pesos uruguayos a pesos chilenos y pesos a pesos uruguayos con el tipo de cambio referencial o una tasa propia. Útil para presupuestar viajes a Montevideo y Punta del Este.',
    slug: 'peso-uruguayo-a-peso-chileno',
    category: 'conversiones',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Peso uruguayo a peso chileno (UYU a CLP)',
    seoDescription:
      'Convierte pesos uruguayos a pesos chilenos y al revés con el tipo de cambio referencial del día. Útil para presupuestar viajes a Montevideo y Punta del Este.',
    sources: [
      {
        name: 'Banco Central de Chile — Tipo de cambio nominal (F072.CLP.UYU.N.O.D)',
        url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.UYU.N.O.D',
        note: 'Serie referencial de pesos chilenos por peso uruguayo',
      },
      {
        name: 'ExchangeRate-API — Open access (open.er-api.com)',
        url: 'https://www.exchangerate-api.com/docs/free',
        note: 'Cotización de mercado diaria usada si no hay valor oficial disponible',
      },
    ],
    keywords: [
      'peso uruguayo a peso chileno',
      'pesos uruguayos a pesos chilenos',
      'cuanto es un peso uruguayo en pesos chilenos',
      'uyu a clp',
      'uyu clp',
    ],
    inputs: [
      {
        id: 'monto',
        label: 'Monto a convertir',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '1.000',
        required: true,
        min: 0,
      },
      {
        id: 'direccion',
        label: 'Dirección',
        type: 'select',
        required: true,
        defaultValue: 'a_clp',
        options: [
          { value: 'a_clp', label: 'UYU a pesos chilenos (CLP)' },
          { value: 'desde_clp', label: 'Pesos chilenos (CLP) a UYU' },
        ],
      },
      {
        id: 'tasaPersonalizada',
        label: 'Tasa propia en CLP por 1 UYU (opcional)',
        type: 'number',
        unit: 'CLP',
        allowDotDecimal: true,
        placeholder: 'Ej.: 25,18',
        required: false,
        min: 0,
        tooltip: 'Ingresa la tasa de tu casa de cambio o tarjeta en Chile para reflejar el spread efectivo.',
      },
    ],
    faq: [
      {
        question: '¿Cuánto son 1.000 pesos uruguayos en pesos chilenos?',
        answer:
          'Con la referencia del 7 de diciembre de 2026 (25,18 pesos por UYU), 1.000 pesos uruguayos equivalen a unos $25.180. Al abrir la página se usa la cotización más reciente disponible.',
      },
      {
        question: '¿De dónde sale el tipo de cambio del peso uruguayo?',
        answer:
          'Del Banco Central de Chile (serie referencial F072.CLP.UYU.N.O.D) o, si no hay dato oficial del día, de la tasa de mercado diaria de ExchangeRate-API.',
      },
      {
        question: '¿Por qué en casas de cambio o con tarjeta el peso uruguayo cuesta distinto?',
        answer:
          'Las casas de cambio aplican un spread más amplio en billetes regionales que el tipo de cambio referencial del Banco Central. Si pagas con tarjeta chilena en Uruguay, tu banco suele convertir UYU a USD y luego a CLP según su propia tasa.',
      },
    ],
  },
  {
    id: 'bitcoin-a-peso-chileno',
    name: 'Conversor de Bitcoin a Peso Chileno',
    description:
      'Convierte bitcoins a pesos chilenos y pesos a bitcoins con la cotización de mercado en CLP de CoinGecko o una tasa propia. Convierte fracciones de bitcoin (satoshis) y montos en pesos.',
    slug: 'bitcoin-a-peso-chileno',
    category: 'conversiones',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'Bitcoin a peso chileno: conversor BTC a CLP',
    seoDescription:
      'Convierte bitcoins a pesos chilenos y al revés con la cotización de mercado en CLP. Convierte fracciones de bitcoin (satoshis) y montos en pesos.',
    sources: [
      {
        name: 'CoinGecko — API de precios (simple/price)',
        url: 'https://docs.coingecko.com/reference/simple-price',
        note: 'Cotización de mercado de bitcoin en CLP consultada al abrir la calculadora',
      },
      {
        name: 'CMF Educa — Criptoactivos',
        url: 'https://www.cmfchile.cl/educa/621/w3-article-53528.html',
        note: 'Alertas de la CMF sobre volatilidad, ofertas engañosas y plataformas no supervisadas',
      },
    ],
    keywords: [
      'bitcoin a peso chileno',
      'precio bitcoin en pesos chilenos',
      'cuanto vale un bitcoin en chile',
      'btc a clp',
      'btc clp',
    ],
    inputs: [
      {
        id: 'monto',
        label: 'Monto a convertir',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '0,01',
        required: true,
        min: 0,
      },
      {
        id: 'direccion',
        label: 'Dirección',
        type: 'select',
        required: true,
        defaultValue: 'a_clp',
        options: [
          { value: 'a_clp', label: 'BTC a pesos chilenos (CLP)' },
          { value: 'desde_clp', label: 'Pesos chilenos (CLP) a BTC' },
        ],
      },
      {
        id: 'tasaPersonalizada',
        label: 'Tasa propia en CLP por 1 BTC (opcional)',
        type: 'number',
        unit: 'CLP',
        allowDotDecimal: true,
        placeholder: 'Ej.: 48.792.211',
        required: false,
        min: 0,
        tooltip: 'Ingresa el precio exacto de compra o venta de tu exchange o mercado P2P (incluye su spread).',
      },
    ],
    faq: [
      {
        question: '¿Cuánto son 0,01 BTC en pesos chilenos?',
        answer:
          'Con la referencia del 7 de diciembre de 2026 (48.792.211 pesos por BTC), 0,01 BTC equivalen a unos $487.922. Ten presente que el precio de bitcoin es muy volátil y cambia cada minuto según el mercado global.',
      },
      {
        question: '¿El bitcoin es moneda de curso legal o está garantizado en Chile?',
        answer:
          'No. En Chile los criptoactivos no son moneda de curso legal ni tienen garantía estatal; la CMF advierte sobre su alta volatilidad, posibles pérdidas de capital y riesgos de operar en plataformas no supervisadas.',
      },
      {
        question: '¿Por qué el precio en un exchange chileno difiere de esta referencia?',
        answer:
          'La cotización de CoinGecko es un promedio referencial de mercado. Al comprar o vender en exchanges locales o mercados P2P se suma el spread entre puntas, comisiones de operación y costos de red; usa el campo de tasa propia para simular tu operación exacta.',
      },
    ],
  },
  {
    id: 'usdt-a-peso-chileno',
    name: 'Conversor de USDT (Tether) a Peso Chileno',
    description:
      'Convierte USDT a pesos chilenos y pesos a USDT con la cotización de mercado en CLP de CoinGecko o una tasa propia. El USDT es una stablecoin que busca mantener paridad con el dólar estadounidense.',
    slug: 'usdt-a-peso-chileno',
    category: 'conversiones',
    featured: false,
    phase: 2,
    lastReviewed: '2026-12-07',
    seoTitle: 'USDT a peso chileno: conversor USDT a CLP',
    seoDescription:
      'Convierte USDT a pesos chilenos y al revés con la cotización de mercado en CLP. El USDT es una stablecoin que busca mantener paridad con el dólar estadounidense.',
    sources: [
      {
        name: 'CoinGecko — API de precios (simple/price)',
        url: 'https://docs.coingecko.com/reference/simple-price',
        note: 'Cotización de mercado de USDT en CLP consultada al abrir la calculadora',
      },
      {
        name: 'CMF Educa — Criptoactivos',
        url: 'https://www.cmfchile.cl/educa/621/w3-article-53528.html',
        note: 'Alertas de la CMF sobre volatilidad, ofertas engañosas y plataformas no supervisadas',
      },
    ],
    keywords: [
      'usdt a peso chileno',
      'tether a pesos chilenos',
      'cuanto vale un usdt en pesos chilenos',
      'usdt a clp',
      'usdt clp',
    ],
    inputs: [
      {
        id: 'monto',
        label: 'Monto a convertir',
        type: 'number',
        unit: 'count',
        allowDotDecimal: true,
        placeholder: '100',
        required: true,
        min: 0,
      },
      {
        id: 'direccion',
        label: 'Dirección',
        type: 'select',
        required: true,
        defaultValue: 'a_clp',
        options: [
          { value: 'a_clp', label: 'USDT a pesos chilenos (CLP)' },
          { value: 'desde_clp', label: 'Pesos chilenos (CLP) a USDT' },
        ],
      },
      {
        id: 'tasaPersonalizada',
        label: 'Tasa propia en CLP por 1 USDT (opcional)',
        type: 'number',
        unit: 'CLP',
        allowDotDecimal: true,
        placeholder: 'Ej.: 1.026,52',
        required: false,
        min: 0,
        tooltip: 'Ingresa el precio exacto de tu exchange o plataforma P2P para reflejar el spread real en CLP.',
      },
    ],
    faq: [
      {
        question: '¿Cuánto son 100 USDT en pesos chilenos?',
        answer:
          'Con la referencia del 7 de diciembre de 2026 (1.026,52 pesos por USDT), 100 USDT equivalen a unos $102.652. El valor puede variar según el dólar en Chile y la oferta y demanda en exchanges.',
      },
      {
        question: '¿El USDT vale siempre exactamente lo mismo que el dólar observado?',
        answer:
          'No necesariamente. Aunque Tether busca mantener paridad 1:1 con el dólar estadounidense, el USDT es un criptoactivo privado sin garantía estatal: puede tener leves desvíos de paridad, además de spread local en mercados P2P y comisiones de red.',
      },
      {
        question: '¿Esta cotización es un precio garantizado para comprar o vender?',
        answer:
          'No: es una cotización referencial de mercado (CoinGecko). La CMF recuerda que los criptoactivos conllevan riesgos de volatilidad, liquidez y plataforma; revisa siempre la tasa efectiva y comisiones de tu exchange antes de operar.',
      },
    ],
  },
];

export const calculators: Calculator[] = calculatorCatalog.map((calculator) => ({
  ...calculator,
  methodology: calculatorMethodologies[calculator.id],
}));

/** Calculadoras visibles en home, catálogo, categorías y búsqueda. */
export const discoverableCalculators = calculators.filter((calculator) => !calculator.noIndex);

export function getCalculatorBySlug(slug: string): Calculator | undefined {
  return calculators.find((c) => c.slug === slug);
}

export function getCalculatorsByCategory(category: Calculator['category']): Calculator[] {
  return discoverableCalculators.filter((c) => c.category === category);
}
