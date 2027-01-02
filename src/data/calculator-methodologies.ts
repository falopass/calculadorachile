import { getRetencionHonorarios, formatTasa as tasaHonorarios } from '@/lib/values/honorarios-anio';
import type { CalculatorMethodology } from '@/types/calculator';
import { formatCLP } from '@/lib/formatters';
import { topeGratificacion } from '@/lib/values/gratificacion-tope';
import { calculatePPM } from '@/lib/calculations/ppm';
import { calculateSueldoPartTime } from '@/lib/calculations/sueldo-part-time';
import { calculateVacaciones } from '@/lib/calculations/vacaciones';
import { calculateIndemnizacion } from '@/lib/calculations/indemnizacion';
import { INDEMNIZACION } from '@/lib/values/constants';
import { calculateBoletaHonorarios } from '@/lib/calculations/boleta-honorarios';
import { calculateSueldoBrutoFromLiquido } from '@/lib/calculations/sueldo-liquido';
import { calculateHorasExtra } from '@/lib/calculations/horas-extra';
import { calculateCreditoHipotecario } from '@/lib/calculations/credito-hipotecario';
import { calculateMultasTransito } from '@/lib/calculations/multas-transito';
import {
  ANIO_PEAJES_VIAJE,
  BENCINA_REFERENCIA,
  calculateCostoViaje,
} from '@/lib/calculations/costo-viaje';
import { INGRESO_MINIMO, JORNADA_LEGAL, UF, UTM } from '@/lib/values/constants';
import { calculateCuentaLuz } from '@/lib/calculations/cuenta-luz';
import { CARGO_FIJO_LUZ, KWH_CUENTA_TIPO, cuentaTipoLuz } from '@/lib/values/tarifa-luz';
import { OCEANO_AZUL_METHODOLOGIES } from '@/data/oceano-azul-2027';
import {
  CREDITO_CAE_METHODOLOGY_V2,
  FINIQUITO_METHODOLOGY_V2,
} from '@/data/upgrades-bloque13-definitions';

const EJ_SUELDO_INVERSO = calculateSueldoBrutoFromLiquido(1_000_000, {
  afp: 'habitat',
  saludTipo: 'fonasa',
  contratoIndefinido: true,
});
const EJ_HON_INVERSO = calculateBoletaHonorarios({
  montoBruto: 500_000,
  modo: 'liquido-a-bruto',
  ano: 2026,
});

const EJ_PART_TIME_30 = calculateSueldoPartTime({ horasSemanales: 30 });

const EJ_PPM = calculatePPM({ ingresosBrutosAnuales: 24_000_000, actividad: 'comercio' });

// Ejemplos editoriales derivados con los mismos módulos que usa la calculadora.
const EJ_HORAS_EXTRA = calculateHorasExtra({
  sueldoBruto: 700_000,
  horasExtra: 10,
  jornadaSemanal: 42,
});
const EJ_VIAJE_VINA = calculateCostoViaje({
  rutaPreset: 'santiago-vina',
  rendimientoKmL: 12,
  precioCombustible: BENCINA_REFERENCIA.precio,
  pasajeros: 3,
});
const EJ_LUZ = calculateCuentaLuz({ consumoKWH: KWH_CUENTA_TIPO });
const EJ_HIPOTECARIO = calculateCreditoHipotecario({
  montoUF: 2_000,
  plazoAnos: 25,
  tasaAnual: 4.5,
  valorUF: UF.valor,
});

// E-014: cifras del tope de gratificación generadas desde las constantes.
const TOPE_GRAT = topeGratificacion();

// E-017: ejemplo de vacaciones generado con el cálculo real (ORD. 826/13).
const EJ_VACACIONES = calculateVacaciones({
  sueldoBruto: 600_000,
  mesesTrabajados: 8,
  fechaTermino: '2026-11-30',
});
// E-026: ejemplo de indemnización generado con el cálculo real.
const EJ_MULTA_GRAVE = calculateMultasTransito({
  tipoMulta: 'grave',
  prontoPago5Dias: true,
});
const EJ_IND = calculateIndemnizacion({
  ultimoSueldo: 900_000,
  añosTrabajados: 5,
  mesesTrabajados: 7,
  incluyeGratificacion: false,
});
const fmtDias = (n: number) =>
  n.toLocaleString('es-CL', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const fmtUF = (n: number) =>
  n.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Metodologías editoriales por calculadora indexable.
 *
 * Explican el comportamiento existente sin duplicar ni reemplazar la lógica
 * de `src/lib/calculations`. Los ejemplos son didácticos y no actualizan
 * tasas, topes ni valores legales.
 */
export const calculatorMethodologies: Record<string, CalculatorMethodology> = {
  'sueldo-liquido': {
    summary:
      'Parte de la remuneración imponible declarada, descuenta cotizaciones e impuesto y luego incorpora haberes o descuentos no imponibles informados.',
    calculationSteps: [
      'Separa los haberes imponibles de los montos no imponibles.',
      'Aplica AFP, salud y Seguro de Cesantía según las opciones seleccionadas y sus topes.',
      'Calcula el Impuesto Único sobre la base tributable y agrega los demás descuentos.',
      'Resta los descuentos al total de haberes para estimar el líquido.',
      'En modo inverso, busca iterativamente el bruto cuyo líquido coincide con el objetivo, con tolerancia de un peso.',
    ],
    assumptions: [
      'Los datos corresponden a una liquidación mensual ordinaria.',
      'Las comisiones, bonos y descuentos ingresados están correctamente clasificados.',
    ],
    limitations: [
      'No reemplaza una liquidación emitida por el empleador.',
      'Reliquidaciones, licencias, retroactivos y regímenes especiales pueden cambiar el resultado.',
    ],
    workedExample: {
      title: 'Ejemplo: Sueldo bruto de $1.000.000 en AFP Uno y FONASA (2026)',
      inputs: [
        'Sueldo bruto imponible: $1.000.000',
        'AFP: Uno (10% + 0,46% comisión = 10,46%)',
        'Salud: FONASA (7%)',
        'Contrato: Indefinido (Seguro Cesantía 0,6%)',
      ],
      development: [
        'Descuento AFP: $1.000.000 × 10,46% = $104.600',
        'Descuento Salud: $1.000.000 × 7,00% = $70.000',
        'Seguro de Cesantía: $1.000.000 × 0,60% = $6.000',
        'Total cotizaciones previsionales: $180.600',
        'Base tributable: $1.000.000 - $180.600 = $819.400 (exento de Impuesto Único)',
        `Ejemplo inverso independiente: para ${formatCLP(1_000_000)} líquidos con AFP Habitat, Fonasa y contrato indefinido, sin bonos ni descuentos adicionales, la búsqueda estima ${formatCLP(EJ_SUELDO_INVERSO.bruto)} brutos y comprueba ${formatCLP(EJ_SUELDO_INVERSO.liquido)} líquidos.`,
      ],
      result: 'Sueldo líquido estimado a percibir: $819.400.',
    },
  },
  'renta-liquida': {
    summary:
      'Calcula la renta líquida imponible mensual: la remuneración imponible menos las cotizaciones obligatorias del trabajador, reutilizando el mismo motor del sueldo líquido.',
    calculationSteps: [
      'Suma la remuneración imponible (sueldo y comisiones imponibles declaradas).',
      'Descuenta AFP (10% + comisión), salud deducible (7% FONASA; Isapre lo cotizado hasta 6,3 UF) y seguro de cesantía según contrato, con los topes en UF vigentes.',
      'La diferencia es la renta líquida imponible del mes; se proyecta ×12 como referencia anual.',
      'Reporta también el Impuesto Único de Segunda Categoría estimado sobre esa base.',
    ],
    assumptions: [
      'Los montos ingresados corresponden a haberes imponibles de una liquidación mensual ordinaria.',
      'La proyección anual supone doce remuneraciones iguales; gratificaciones, aguinaldos o meses distintos la modifican.',
    ],
    limitations: [
      'No es el sueldo líquido a pagar: no descuenta el impuesto ni otros descuentos voluntarios ni suma haberes no imponibles.',
      'Honorarios y pensiones tienen reglas distintas; esta calculadora cubre remuneraciones de trabajadores dependientes.',
    ],
    workedExample: {
      title: 'Ejemplo: remuneración imponible de $1.000.000 en AFP Capital y FONASA',
      inputs: [
        'Remuneración imponible: $1.000.000',
        'AFP: Capital (10% + 1,44% = 11,44%)',
        'Salud: FONASA (7%)',
        'Contrato: Indefinido (cesantía 0,6%)',
      ],
      development: [
        'Descuento AFP: $1.000.000 × 11,44% = $114.400',
        'Descuento Salud: $1.000.000 × 7,00% = $70.000',
        'Seguro de Cesantía: $1.000.000 × 0,60% = $6.000',
        'Cotizaciones obligatorias: $190.400',
        'Renta líquida: $1.000.000 − $190.400 = $809.600 (exenta de IUSC al estar bajo 13,5 UTM)',
      ],
      result:
        'Renta líquida imponible mensual: $809.600; proyección anual referencial: $9.715.200.',
    },
  },
  finiquito: {
    ...FINIQUITO_METHODOLOGY_V2,
    workedExample: {
      title: 'Ejemplo: Despido por Necesidades de la Empresa (3 años de servicio)',
      inputs: [
        'Última remuneración mensual: $800.000',
        'Antigüedad: 3 años completos',
        'Causal: Necesidades de la Empresa (Art. 161 Código del Trabajo)',
        'Término del contrato: viernes 16-10-2026',
        'Vacaciones pendientes: 10 días hábiles = 14 días corridos (17 al 30-10-2026)',
        'Aviso previo: No avisado con 30 días de anticipación',
      ],
      development: [
        'Indemnización por años de servicio: 3 años × $800.000 = $2.400.000',
        'Indemnización sustitutiva de aviso previo: 1 mes = $800.000',
        'Feriado pendiente: los 10 días hábiles se cuentan desde el sábado 17-10-2026, el día siguiente al término, sumando sábados, domingos y festivos (Dirección del Trabajo, https://www.dt.gob.cl/portal/1628/w3-article-60200.html). Llegan hasta el viernes 30-10-2026 y no hay festivos en ese período: 14 días corridos. (14 / 30) × $800.000 = $373.333',
        'Total bruto del finiquito: $2.400.000 + $800.000 + $373.333',
      ],
      result: 'Total estimado del finiquito: $3.573.333 (las indemnizaciones no tributan).',
    },
  },
  'uf-clp': {
    summary:
      'Convierte entre UF y pesos multiplicando o dividiendo por el valor de UF disponible para la consulta.',
    calculationSteps: [
      'Obtiene el valor de referencia de la UF desde el proveedor disponible o su respaldo local.',
      'Multiplica las UF por ese valor para convertir a CLP, o divide los CLP para convertir a UF.',
      'Redondea el resultado solo para presentarlo en el formato elegido.',
    ],
    assumptions: ['La fecha de conversión coincide con el valor de UF mostrado.'],
    limitations: [
      'Contratos y escrituras pueden exigir el valor de una fecha distinta.',
      'El resultado no incluye comisiones, intereses ni reajustes contractuales adicionales.',
    ],
  },
  iva: {
    summary:
      'Separa neto, IVA y total usando la tasa general del 19% según si el monto ingresado incluye o excluye el impuesto.',
    calculationSteps: [
      'Si el monto es neto, calcula IVA como neto × 19%.',
      'Si el monto incluye IVA, obtiene el neto dividiendo el total por 1,19.',
      'Presenta neto, impuesto y total con redondeo a pesos.',
    ],
    assumptions: ['La operación está afecta a la tasa general de IVA del 19%.'],
    limitations: [
      'No determina si una venta o servicio está exento o no gravado.',
      'No calcula crédito fiscal, débito fiscal mensual ni declaración F29.',
    ],
    workedExample: {
      title: 'Ejemplo: precio neto de $100.000',
      inputs: ['Monto neto: $100.000', 'Tipo: agregar IVA'],
      development: ['IVA = $100.000 × 19% = $19.000', 'Total = $100.000 + $19.000'],
      result: 'Total referencial: $119.000.',
    },
  },
  'horas-extra': {
    summary:
      'Obtiene el valor de la hora ordinaria desde sueldo y jornada, y aplica el recargo declarado a las horas extraordinarias.',
    calculationSteps: [
      'Convierte la remuneración mensual en valor de hora ordinaria según la jornada informada.',
      'Aplica el recargo legal o personalizado seleccionado.',
      'Multiplica el valor extraordinario por la cantidad de horas.',
      'Muestra, cuando se solicita, impacto previsional y referencias de límite.',
    ],
    assumptions: ['Las horas informadas fueron autorizadas y registradas como extraordinarias.'],
    limitations: [
      'No valida pactos, controles de asistencia ni excepciones de jornada.',
      'Remuneraciones variables y recargos especiales pueden exigir otra base.',
    ],
    workedExample: {
      title: 'Ejemplo: 10 horas extra con jornada legal de 42 horas (Ley 40 Horas)',
      inputs: [
        'Sueldo base mensual: $700.000',
        'Jornada laboral: 42 horas semanales (vigente en Chile desde abril 2026)',
        'Horas extraordinarias: 10 horas con 50% de recargo legal',
      ],
      development: [
        'Factor con recargo de 50% para 42 horas: 28 ÷ (30 × 42 × 4) × 1,5 = 0,0083333.',
        `Hora extraordinaria calculada por el módulo: ${formatCLP(EJ_HORAS_EXTRA.valorHoraExtra)} (redondeada al peso).`,
        `Total de 10 horas calculado antes de redondear cada hora: ${formatCLP(EJ_HORAS_EXTRA.totalHorasExtra)}.`,
      ],
      result: `Monto total a percibir por 10 horas extra: ${formatCLP(EJ_HORAS_EXTRA.totalHorasExtra)} brutos imponibles.`,
    },
  },
  'trabajo-en-feriado': {
    summary:
      'Obtiene el valor día y el valor hora ordinaria con la fórmula de la DT y muestra el descanso compensatorio o el pago con recargo por las horas trabajadas en un festivo o domingo.',
    calculationSteps: [
      'Valor día = sueldo mensual ÷ 30.',
      'Valor hora = sueldo ÷ 30 × 28 ÷ (jornada semanal × 4).',
      'Aplica el recargo declarado, nunca inferior al 50% del art. 32.',
      'Si se compensa con descanso, asigna un día por festivo trabajado (art. 38); si no, multiplica el valor hora con recargo por las horas.',
    ],
    assumptions: [
      'Sueldo mensual fijo y jornada ordinaria semanal informada.',
      'El usuario indica si su caso se compensa con descanso o se paga con recargo.',
    ],
    limitations: [
      'No suma el recargo de 30% por domingo del comercio (art. 38 inc. 3) ni valida si el empleador está exceptuado del descanso.',
      'Los feriados irrenunciables de la Ley 19.973 no pueden trabajarse en el comercio salvo excepciones legales.',
    ],
    workedExample: {
      title: 'Ejemplo: 8 horas en un festivo pagadas con recargo legal',
      inputs: [
        'Sueldo bruto: $900.000',
        'Jornada: 42 horas semanales',
        'Horas en el festivo: 8, recargo 50%',
      ],
      development: [
        'Valor hora: $900.000 ÷ 30 × 28 ÷ 168 = $5.000',
        'Valor hora con recargo: $5.000 × 1,5 = $7.500',
        'Total: 8 × $7.500 = $60.000',
      ],
      result:
        'Pago por el festivo trabajado: $60.000 brutos (o un día de descanso compensatorio si así corresponde).',
    },
  },
  'valor-hora-trabajo': {
    summary:
      'Convierte el sueldo mensual en valor día, valor hora ordinaria y hora extra referencial con la fórmula publicada por la Dirección del Trabajo.',
    calculationSteps: [
      'Valor día = sueldo mensual ÷ 30.',
      'Valor hora = sueldo ÷ 30 × 28 ÷ (jornada semanal × 4).',
      'Hora extra referencial = valor hora × 1,5 (recargo mínimo art. 32).',
      'Redondea cada resultado al peso.',
    ],
    assumptions: [
      'Sueldo mensual fijo bruto.',
      'Jornada ordinaria semanal informada (42 h por defecto).',
    ],
    limitations: [
      'No considera remuneraciones variables ni pactos de recargo mayores al 50%.',
      'Para trabajadores con sueldo semanal, diario o por hora la DT usa otras fórmulas.',
    ],
    workedExample: {
      title: 'Ejemplo DT: sueldo de $800.000 con jornada de 42 horas',
      inputs: ['Sueldo bruto: $800.000', 'Jornada: 42 horas semanales'],
      development: [
        'Valor día: $800.000 ÷ 30 = $26.667',
        'Valor hora: $800.000 ÷ 30 × 28 ÷ 168 = $4.444',
        'Hora extra: $4.444,4 × 1,5 = $6.667',
      ],
      result: 'Hora ordinaria $4.444, día $26.667 y hora extra $6.667.',
    },
  },
  'vacaciones-proporcionales': {
    summary:
      'Estima días y remuneración de feriado proporcional según tiempo trabajado, días pendientes y remuneración declarada.',
    calculationSteps: [
      'Convierte el período trabajado en días proporcionales de feriado.',
      'Suma feriado pendiente o progresivo informado.',
      'Transforma días hábiles a la secuencia calendario cuando corresponde.',
      'Valoriza los días con la remuneración diaria aplicable.',
      'Si una fracción de día no cabe antes de un sábado, domingo o festivo, pasa al día hábil siguiente y los días intermedios se pagan (DT, ORD. 826/13).',
    ],
    assumptions: ['Las fechas y días pendientes ingresados son completos y no duplicados.'],
    limitations: [
      'No reconstruye asistencia, licencias ni feriados ya utilizados.',
      'La remuneración variable puede requerir antecedentes de meses anteriores.',
      'Solo considera feriados nacionales; no incluye feriados regionales ni extraordinarios.',
    ],
    workedExample: {
      title: 'Ejemplo: 8 meses trabajados con término el lunes 30-11-2026',
      inputs: [
        'Sueldo base mensual: $600.000',
        'Meses trabajados desde el último feriado: 8',
        'Fecha de término: 30-11-2026',
        'Feriado pendiente de períodos anteriores: 0 días',
      ],
      development: [
        'Factor legal: 1,25 días hábiles por mes (15 ÷ 12).',
        `Días hábiles: 8 × 1,25 = ${fmtDias(EJ_VACACIONES.diasHabilesTotales)}.`,
        `Conteo desde el 01-12-2026: se agregan 2 fines de semana y el feriado del 08-12, lo que da ${fmtDias(EJ_VACACIONES.diasCorridosIndemnizables)} días corridos.`,
        `Valor diario: $600.000 ÷ 30 = ${formatCLP(EJ_VACACIONES.valorDiaCorrida)}.`,
        `Monto: ${fmtDias(EJ_VACACIONES.diasCorridosIndemnizables)} × ${formatCLP(EJ_VACACIONES.valorDiaCorrida)} = ${formatCLP(EJ_VACACIONES.totalVacaciones)}.`,
      ],
      result: `Indemnización por feriado proporcional: ${formatCLP(EJ_VACACIONES.totalVacaciones)}.`,
    },
  },
  'boleta-honorarios': {
    summary:
      'Calcula bruto, retención y líquido de una boleta según año y opciones declaradas, diferenciando retención de cotizaciones.',
    calculationSteps: [
      'Selecciona la tasa de retención correspondiente al año informado.',
      'Aplica la tasa al monto bruto o reconstruye el bruto desde el líquido.',
      'Presenta retención, líquido y desgloses opcionales solicitados.',
    ],
    assumptions: ['El documento corresponde a una boleta de honorarios electrónica chilena.'],
    limitations: [
      'La retención no equivale al impuesto anual definitivo.',
      'No determina obligación de cotizar, cobertura parcial ni resultado de Operación Renta.',
    ],
    workedExample: {
      title: `Ejemplo: Boleta de honorarios bruta de $500.000 con retención ${tasaHonorarios(getRetencionHonorarios(2026))} (2026)`,
      inputs: [
        'Monto bruto de la boleta: $500.000',
        `Año de emisión: 2026 (tasa legal de retención ${tasaHonorarios(getRetencionHonorarios(2026))} según Ley 21.133)`,
      ],
      development: [
        `Retención legal SII (${tasaHonorarios(getRetencionHonorarios(2026))}): $500.000 × ${tasaHonorarios(getRetencionHonorarios(2026))} = $76.250`,
        'Monto líquido a recibir: $500.000 - $76.250 = $423.750',
        `Cálculo inverso de honorarios (distinto del sueldo dependiente): para recibir ${formatCLP(500_000)} líquidos en 2026, el módulo divide por (1 − tasa de retención) y obtiene ${formatCLP(EJ_HON_INVERSO.montoBruto)} brutos.`,
      ],
      result: 'Monto líquido a transferir: $423.750 (con $76.250 retenidos para el SII).',
    },
  },
  'utm-clp': {
    summary:
      'Convierte UTM a pesos o pesos a UTM usando el valor mensual disponible para la consulta.',
    calculationSteps: [
      'Obtiene el valor de referencia mensual de la UTM.',
      'Multiplica la cantidad de UTM por ese valor, o divide los pesos por él.',
      'Formatea el resultado en CLP o UTM sin alterar el valor fuente.',
    ],
    assumptions: ['El mes aplicable coincide con la UTM mostrada en la herramienta.'],
    limitations: [
      'Multas y obligaciones pueden usar la UTM del mes de pago, infracción o liquidación.',
      'No agrega intereses, reajustes ni recargos.',
    ],
    workedExample: {
      title: 'Ejemplo con dos UTM',
      inputs: ['Cantidad: 2 UTM', 'Valor mensual mostrado: V'],
      development: ['Pesos = 2 × V'],
      result: 'El resultado equivale al doble del valor UTM mostrado para ese mes.',
    },
  },
  'gratificacion-legal': {
    summary: 'Compara los sistemas declarados para estimar gratificación legal y topes aplicables.',
    calculationSteps: [
      'Identifica el sistema del artículo 47 o del artículo 50 seleccionado.',
      'Calcula la proporción sobre utilidades o el porcentaje de remuneraciones según corresponda.',
      'Aplica el tope legal cuando el sistema lo requiere.',
      'Presenta monto anual y equivalencia periódica disponible.',
      'El tope usa el ingreso mínimo vigente al 31 de diciembre del año (DT).',
    ],
    assumptions: [
      'La empresa está obligada a gratificar y los datos contables ingresados son correctos.',
    ],
    limitations: [
      'No determina si existe utilidad líquida ni obligación empresarial.',
      'Anticipos, jornadas parciales y períodos incompletos requieren liquidación real.',
    ],
    workedExample: {
      title: 'Ejemplo: Gratificación con tope 4,75 Ingresos Mínimos Mensuales (IMM)',
      inputs: [
        'Sueldo base mensual: $700.000',
        `Ingreso mínimo (IMM): ${formatCLP(TOPE_GRAT.imm)} (vigente desde el ${TOPE_GRAT.vigenteDesdeTexto}, Ley ${TOPE_GRAT.ley})`,
        'Modalidad: Artículo 50 del Código del Trabajo (25% del sueldo con tope anual)',
      ],
      development: [
        'Cálculo del 25% del sueldo: $700.000 × 25% = $175.000 al mes.',
        `Tope anual del art. 50: 4,75 × ${formatCLP(TOPE_GRAT.imm)} = ${formatCLP(TOPE_GRAT.anual)} al año.`,
        `Tope mensual del art. 50: ${formatCLP(TOPE_GRAT.anual)} ÷ 12 = ${formatCLP(TOPE_GRAT.mensual)} al mes.`,
        `Comparación: como $175.000 es menor que el tope (${formatCLP(TOPE_GRAT.mensual)}), corresponde el monto íntegro.`,
      ],
      result: 'Gratificación legal mensual a pagar: $175.000.',
    },
  },
  'indemnizacion-anos-servicio': {
    summary:
      'Estima la indemnización por años de servicio, la sustitutiva del aviso previo y el recargo que declararía un juez, desde la remuneración mensual, la antigüedad y la causal.',
    calculationSteps: [
      'Suma los pagos mensuales que entran en la base (sueldo, gratificación mensual, comisiones, bonos mensuales, colación y movilización) y aplica el tope en UF del art. 172.',
      'Cuenta los años indemnizables: desde el primer año, la fracción superior a seis meses suma un año, con el tope de años del art. 163.',
      'Multiplica la base diaria (base ÷ 30) por los días que corresponden a esos años.',
      'Agrega la sustitutiva del aviso previo si no hubo aviso de 30 días, y el recargo solo si se simula una sentencia.',
    ],
    assumptions: [
      'La causal declarada es la que figura en la carta de despido.',
      'El tope en UF se estima con la UF de hoy; la ley usa la del último día del mes anterior al pago.',
    ],
    limitations: [
      'No decide la procedencia de la causal ni de un recargo: eso lo resuelve un juez.',
      'No incluye indemnizaciones pactadas en el contrato o en un contrato colectivo, ni el régimen sin tope de años de quienes fueron contratados antes del 14-08-1981.',
      'La composición de la última remuneración puede requerir revisar liquidaciones y contrato.',
    ],
    workedExample: {
      title: 'Ejemplo: 5 años y 7 meses de antigüedad con remuneración de $900.000',
      inputs: [
        'Última remuneración mensual: $900.000 (bajo el tope en UF)',
        'Tiempo trabajado: 5 años y 7 meses',
        'Causal: art. 161 (necesidades de la empresa), con aviso de 30 días',
      ],
      development: [
        'Regla legal de fracción superior a seis meses: 7 meses cuentan como 1 año adicional.',
        `Años computables: ${EJ_IND.añosIndemnizables} (dentro del tope legal de ${INDEMNIZACION.tope_años} años).`,
        `Cálculo: $900.000 ÷ 30 × ${EJ_IND.diasIndemnizacion} días.`,
      ],
      result: `Indemnización legal por años de servicio: ${formatCLP(EJ_IND.indemnizacionTotal)}. Por ser legal, no constituye renta para el SII.`,
    },
  },
  'pension-alimenticia': {
    summary:
      'Estima un rango o monto desde ingresos, cargas y porcentaje declarado, respetando los límites configurados en la herramienta.',
    calculationSteps: [
      'Identifica ingreso base y número de alimentarios informado.',
      'Aplica el porcentaje o regla seleccionada.',
      'Compara el resultado con mínimos y máximos configurados.',
      'Presenta la estimación y su equivalencia mensual.',
    ],
    assumptions: ['Los ingresos y cargas declarados representan la situación actual.'],
    limitations: [
      'Solo un tribunal o acuerdo aprobado fija la pensión exigible.',
      'Necesidades especiales, capacidad económica y deudas anteriores no se resuelven con una fórmula general.',
    ],
  },
  'reajuste-arriendo': {
    summary: 'Reajusta una renta según la variación o unidad pactada que el usuario selecciona.',
    calculationSteps: [
      'Toma la renta base y el mecanismo contractual informado.',
      'Aplica variación de IPC, conversión UF u otro porcentaje declarado.',
      'Compara renta anterior y reajustada y muestra la diferencia.',
    ],
    assumptions: ['El contrato autoriza el mecanismo y la periodicidad seleccionados.'],
    limitations: [
      'No interpreta cláusulas ambiguas ni autoriza aumentos no pactados.',
      'La fecha exacta del índice o UF puede cambiar el monto.',
    ],
  },
  'permiso-circulacion': {
    summary:
      'Estima el permiso desde tasación fiscal, tipo y antecedentes del vehículo usando la tabla implementada.',
    calculationSteps: [
      'Identifica la categoría y tasación fiscal declaradas.',
      'Ubica el tramo o regla correspondiente al vehículo.',
      'Aplica la tasa o monto base configurado.',
      'Presenta el total estimado antes de multas, seguros u otros cobros externos.',
    ],
    assumptions: ['La tasación y características coinciden con el registro oficial del vehículo.'],
    limitations: [
      'La municipalidad determina el monto exigible y eventuales diferencias.',
      'No incorpora SOAP, multas impagas, intereses ni cargos de plataforma.',
    ],
    workedExample: {
      title: 'Ejemplo de lectura del cálculo',
      inputs: ['Tasación fiscal informada por el usuario', 'Tipo y antigüedad del vehículo'],
      development: [
        'La herramienta ubica esos antecedentes en la regla de cálculo correspondiente.',
        'Luego aplica el tramo antes de cualquier cobro municipal adicional.',
      ],
      result:
        'El monto mostrado es una estimación base; debe contrastarse con el portal municipal.',
    },
  },
  'costo-empleado-pyme': {
    summary:
      'Suma remuneración bruta y costos de cargo del empleador para estimar el costo mensual de contratación.',
    calculationSteps: [
      'Parte del sueldo imponible y haberes declarados.',
      'Según el período, suma 1% de reforma y SIS separado (referencia hasta junio de 2026: 1,62%; julio: 2,00%), o 3,5% total con SIS incluido desde agosto de 2026, o 4,25% total con SIS incluido desde agosto de 2027 (Ley 21.735, ChileAtiende ficha 130987).',
      'Agrega beneficios o costos adicionales informados.',
      'Suma los componentes y compara costo empresa con sueldo bruto.',
    ],
    assumptions: [
      'La relación es laboral dependiente y los beneficios ingresados son mensuales.',
      'El período seleccionado determina el escalón de la Ley 21.735: 3,5% desde agosto de 2026 y 4,25% desde agosto de 2027, ambos con SIS incluido.',
    ],
    limitations: [
      'No incluye reemplazos, ausentismo, indemnizaciones ni costos administrativos.',
      'Tasas especiales por actividad o mutualidad pueden variar.',
    ],
  },
  'capacidad-credito-hipotecario': {
    summary:
      'Estima el crédito hipotecario máximo según el ingreso: calcula el dividendo que cabe en el porcentaje de renta que acepta el banco y lo convierte en monto de crédito con la amortización francesa del simulador hipotecario.',
    calculationSteps: [
      'Dividendo máximo = ingreso × porcentaje dividendo/renta − cuotas de otras deudas.',
      'Dividendo en UF = dividendo máximo ÷ UF del día.',
      'Crédito máximo = dividendo × (1 − (1 + i)^−n) ÷ i, con i = tasa anual ÷ 12 y n = años × 12 (si la tasa es 0 %, dividendo × n). Se trunca a 2 decimales.',
      'Valor de vivienda = crédito ÷ porcentaje de financiamiento; pie = valor de vivienda − crédito.',
    ],
    assumptions: [
      'El porcentaje dividendo/renta lo define cada banco; 25 % es la referencia que menciona la CMF, no una norma.',
      'Tasa fija durante todo el plazo y dividendo sin seguros ni comisiones.',
    ],
    limitations: [
      'No es una preaprobación: el banco también evalúa historial, antigüedad laboral, edad y deudas.',
      'No incluye subsidios habitacionales ni gastos operacionales de la compra.',
    ],
    workedExample: {
      title: 'Ejemplo: ingreso de $2.000.000',
      inputs: [
        'Ingreso: $2.000.000, sin otras deudas',
        'Dividendo/renta: 25 %; tasa 4,5 %; 25 años',
        'UF ilustrativa: $40.000; financiamiento 80 %',
      ],
      development: [
        'Dividendo máximo: $2.000.000 × 25 % = $500.000 = 12,5 UF',
        'Crédito: 12,5 × (1 − 1,00375^−300) ÷ 0,00375 = 2.248,87 UF',
        'Vivienda: 2.248,87 ÷ 0,8 = 2.811,08 UF; pie 562,21 UF',
      ],
      result: 'Crédito máximo estimado: 2.248,87 UF (unos $89.954.800 con esa UF).',
    },
  },
  'credito-hipotecario': {
    summary:
      'Simula un dividendo mediante amortización financiera desde monto, pie, plazo y tasa declarados.',
    calculationSteps: [
      'Resta el pie al valor de la propiedad.',
      'Convierte la tasa anual a la periodicidad usada por la simulación.',
      'Calcula la cuota de capital e interés para el plazo informado.',
      'Convierte UF a pesos con el valor disponible y genera desgloses opcionales.',
    ],
    assumptions: ['La tasa y el valor UF ingresados permanecen constantes en la simulación.'],
    limitations: [
      'No constituye una oferta ni incorpora necesariamente CAE, seguros y gastos operacionales.',
      'La aprobación depende de evaluación comercial, renta y políticas de la institución.',
    ],
    workedExample: {
      title: 'Ejemplo: Crédito de 2.000 UF a 25 años con tasa 4,5% anual',
      inputs: [
        `Monto financiado: 2.000 UF (${formatCLP(EJ_HIPOTECARIO.montoFinanciarCLP)} con la UF de referencia).`,
        'Plazo: 25 años (300 dividendos mensuales)',
        'Tasa de interés anual: 4,50%; sin seguros ni otros cargos',
      ],
      development: [
        `Dividendo mensual de capital e interés: ${fmtUF(EJ_HIPOTECARIO.dividendoMensualUF)} UF.`,
        `Conversión referencial: ${fmtUF(EJ_HIPOTECARIO.dividendoMensualUF)} UF × ${formatCLP(EJ_HIPOTECARIO.valorUF)} = ${formatCLP(EJ_HIPOTECARIO.dividendoMensualCLP)} al mes.`,
        'El equivalente en pesos varía con la UF; seguros, CAE y gastos operacionales quedan fuera de este ejemplo.',
      ],
      result: `Dividendo mensual estimado: ${fmtUF(EJ_HIPOTECARIO.dividendoMensualUF)} UF (${formatCLP(EJ_HIPOTECARIO.dividendoMensualCLP)} con la UF de referencia).`,
    },
  },
  'operacion-renta': {
    summary:
      'Estima diferencias anuales entre ingresos, retenciones y conceptos tributarios declarados.',
    calculationSteps: [
      'Agrupa ingresos y retenciones del año seleccionado.',
      'Aplica los parámetros configurados para la situación informada.',
      'Compara obligación estimada con pagos provisionales o retenciones.',
      'Muestra una posible devolución o saldo por pagar.',
    ],
    assumptions: ['Los antecedentes ingresados incluyen todos los ingresos relevantes del año.'],
    limitations: [
      'No reemplaza la propuesta ni declaración del SII.',
      'Créditos, rebajas, cotizaciones y rentas especiales pueden cambiar el resultado.',
    ],
  },
  contribuciones: {
    summary: 'Estima contribuciones desde avalúo fiscal, destino y exenciones declaradas.',
    calculationSteps: [
      'Determina la base afecta desde el avalúo y monto exento aplicable.',
      'Aplica la tasa o tramo configurado según destino.',
      'Calcula cuota estimada y total anual.',
    ],
    assumptions: ['Avalúo, destino y condición de exención coinciden con la información del SII.'],
    limitations: [
      'No incluye sobretasas, aseo municipal ni diferencias por copropiedad.',
      'El giro oficial del SII prevalece sobre esta estimación.',
    ],
  },
  'costo-notaria': {
    summary:
      'Calcula en paralelo el arancel oficial máximo (Decreto Exento N° 587/1998) y el valor referencial real en notarías de Chile (2026), sumando Conservador (D.E. 588), Registro Civil (D.E. 690/2026) e impuestos aplicables.',
    calculationSteps: [
      'Identifica el trámite entre los 20 procedimientos notariales más frecuentes en Chile, su cuantía, zona (Santiago vs. regiones) y copias.',
      'Calcula el tope oficial exacto según Decreto Exento N° 587 (incluyendo duplo 2‰ fuera de Santiago en escrituras y tope $128.000.000) y contrasta con el rango de aranceles públicos 2026 (Ley 21.772).',
      'Agrega derechos registrales cuando corresponde: CBR (0,2% tope $264.200 en Stgo/Valpo/Viña/San Miguel o 0,3% tope $386.000 en otras regiones) o Registro Civil ($39.240 RVM + certificados en autos).',
      'Suma impuestos aplicables (timbres 0,8% solo en mutuos hipotecarios; 1,5% municipal en vehículos sobre el mayor entre precio y tasación SII) y muestra alternativas oficiales gratuitas o más baratas.',
    ],
    assumptions: [
      'En escrituras de inmuebles se considera un carillaje base de 10 páginas; instrucciones notariales y redacción compleja se pactan con la notaría.',
      'Las tarifas de mercado corresponden a listados públicos 2026 de notarías en Arica, La Serena, Puente Alto, Las Condes y Valdivia.',
    ],
    limitations: [
      'Cada notaría fija sus cobros por redacción, copias o gestión adicional dentro del marco vigente mientras se dicta el nuevo tarifario del DFL N° 1/2026.',
      'No incluye honorarios de abogado (estudio de títulos o minutas), alzamientos previos ni gastos de tasación bancaria.',
    ],
  },
  plusvalia: {
    summary:
      'Compara valor de adquisición y venta para estimar mayor valor antes de su tratamiento tributario.',
    calculationSteps: [
      'Actualiza o toma el costo declarado según las opciones disponibles.',
      'Resta costo y gastos admitidos al precio de venta.',
      'Compara el mayor valor con límites o régimen seleccionado.',
      'Presenta base e impuesto estimados.',
    ],
    assumptions: ['Los valores y fechas ingresados corresponden al mismo inmueble y propietario.'],
    limitations: [
      'No determina habitualidad, partes relacionadas ni costo tributario aceptado por el SII.',
      'Una compraventa real requiere revisar escritura, mejoras y antecedentes fiscales.',
    ],
  },
  'subsidio-habitacional': {
    summary:
      'Orienta sobre compatibilidad preliminar entre ahorro, vivienda y tramo de subsidio seleccionado.',
    calculationSteps: [
      'Compara ahorro y características del hogar con parámetros declarados.',
      'Contrasta el valor de vivienda con límites del programa.',
      'Estima aporte propio, subsidio y financiamiento faltante.',
    ],
    assumptions: ['Los antecedentes socioeconómicos y de ahorro están vigentes.'],
    limitations: [
      'No verifica RSH, núcleo familiar, llamados regionales ni documentos.',
      'La selección y el monto definitivo corresponden a MINVU o SERVIU.',
    ],
  },
  'patente-comercial': {
    summary:
      'Estima patente municipal desde capital propio tributario, comuna y período declarados.',
    calculationSteps: [
      'Toma el capital propio tributario informado.',
      'Aplica la tasa municipal seleccionada dentro del marco configurado.',
      'Compara con mínimos o máximos aplicables.',
      'Divide el total según la periodicidad mostrada.',
    ],
    assumptions: ['El capital declarado es el que corresponde informar a la municipalidad.'],
    limitations: [
      'Cada municipalidad determina tasa, derechos y antecedentes exigidos.',
      'Sucursales, sociedades de inversión y distribución de capital requieren revisión específica.',
    ],
    workedExample: {
      title: 'Ejemplo: PYME con Capital Propio de $30.000.000 y tasa comunal 0,5%',
      inputs: [
        'Capital Propio Tributario (CPT): $30.000.000',
        'Tasa municipal: 0,5% (0,005 sobre el CPT)',
        'Mínimo legal: 1 UTM · Máximo legal: 8.000 UTM (Ley de Rentas Municipales)',
      ],
      development: [
        'Cálculo valor anual: $30.000.000 × 0,5% = $150.000.',
        `Verificación de límites: $150.000 supera 1 UTM (${formatCLP(UTM.valor)}) y está bajo 8.000 UTM.`,
        'Pago en dos cuotas: $150.000 / 2 = $75.000 cada una; la de enero se reajusta por IPC.',
      ],
      result:
        'Patente comercial anual: $150.000 (pagadera en 2 cuotas de $75.000 en julio y enero).',
    },
  },
  'comparador-afp': {
    summary:
      'Compara el costo de comisión AFP sobre una remuneración imponible y proyecta diferencias simples.',
    calculationSteps: [
      'Aplica la comisión configurada de cada AFP a la base imponible.',
      'Calcula descuento mensual y diferencia frente a la AFP actual.',
      'Proyecta la diferencia al período informado sin predecir rentabilidad.',
    ],
    assumptions: ['La remuneración imponible se mantiene constante para la comparación.'],
    limitations: [
      'Una comisión menor no garantiza mayor pensión ni rentabilidad.',
      'No evalúa fondos, riesgo, servicio ni situación previsional individual.',
    ],
  },
  'simulador-apv': {
    summary: 'Proyecta ahorro previsional voluntario desde aporte, plazo y rentabilidad supuesta.',
    calculationSteps: [
      'Convierte aporte y plazo a períodos de acumulación.',
      'Capitaliza cada aporte con la rentabilidad declarada.',
      'Separa aportes de ganancia estimada y muestra el saldo final.',
    ],
    assumptions: ['Aportes y rentabilidad permanecen constantes durante toda la proyección.'],
    limitations: [
      'La rentabilidad futura no está garantizada.',
      'No incorpora comisiones, cambios tributarios, retiros ni perfil de riesgo.',
    ],
  },
  'intereses-mora': {
    summary: 'Calcula interés por atraso desde capital, tasa y días de mora declarados.',
    calculationSteps: [
      'Determina capital sujeto a interés.',
      'Convierte la tasa al período diario o mensual usado por la herramienta.',
      'Aplica la tasa por los días informados y suma el recargo al capital.',
    ],
    assumptions: ['La tasa ingresada es la aplicable a la obligación y período.'],
    limitations: [
      'No valida tasa máxima convencional ni cláusulas contractuales.',
      'Gastos de cobranza, reajustes y pagos parciales pueden alterar la deuda.',
    ],
  },
  'asignacion-familiar': {
    summary:
      'Estima asignación familiar desde ingreso promedio, tramo y número de cargas acreditadas.',
    calculationSteps: [
      'Ubica el ingreso declarado en el tramo configurado.',
      'Obtiene el monto por carga de ese tramo.',
      'Multiplica por las cargas informadas y muestra el total.',
    ],
    assumptions: ['Todas las cargas están reconocidas y vigentes para el período.'],
    limitations: [
      'No acredita causantes ni determina el tramo oficial.',
      'Pagos retroactivos y promedios de ingresos requieren validación de la entidad administradora.',
    ],
  },
  'credito-cae': {
    ...CREDITO_CAE_METHODOLOGY_V2,
  },
  'credito-automotriz': {
    summary: 'Simula una cuota fija desde precio, pie, tasa y plazo, separando capital e interés.',
    calculationSteps: [
      'Resta el pie al precio para obtener el capital financiado.',
      'Convierte la tasa a tasa mensual.',
      'Aplica la fórmula de anualidad al número de cuotas.',
      'Suma las cuotas para mostrar el total del crédito y presenta el pie por separado.',
    ],
    assumptions: ['La tasa permanece fija y no existe cuota final distinta.'],
    limitations: [
      'No incluye necesariamente seguros, impuestos, comisiones ni gastos operacionales.',
      'La CAE y el costo total de una oferta real pueden ser superiores.',
    ],
    workedExample: {
      title: 'Ejemplo: financiar $8.000.000',
      inputs: [
        'Precio: $10.000.000',
        'Pie: $2.000.000',
        'Plazo: 24 meses',
        'Tasa mensual ilustrativa: 1%',
      ],
      development: [
        'Capital financiado = $10.000.000 − $2.000.000 = $8.000.000',
        'Cuota financiera = P × r × (1+r)^n ÷ ((1+r)^n − 1)',
      ],
      result: 'Cuota financiera aproximada: $376.600, antes de seguros y cargos.',
    },
  },
  'multas-transito': {
    summary:
      'Convierte a pesos los rangos legales de la Ley 18.290 (Art. 114, 197 quinquies y 199–204) o un monto exacto en UTM de un parte, aplicando reincidencia y la rebaja de 25% del Art. 22 de la Ley 18.287 cuando procede.',
    calculationSteps: [
      'Determina el rango legal en UTM según la infracción (o toma el monto exacto en UTM ingresado del parte).',
      'En faltas graves (2 años) o gravísimas (3 años), multiplica por 2x en primera reincidencia y 3x en la siguiente.',
      'Multiplica por la UTM oficial vigente del SII y por la cantidad de multas iguales.',
      'Si corresponde pronto pago dentro de 5 días hábiles (solo leves, menos graves y graves; excluye gravísimas, exceso >60 km/h y TAG Art. 114 que usa Art. 43 bis), descuenta 25%.',
    ],
    assumptions: [
      'Se utiliza la UTM oficial vigente del mes en que se simula el pago.',
      'El beneficio del 25% exige pagar en Tesorería Municipal dentro de 5 días hábiles y sin lesiones ni daños.',
    ],
    limitations: [
      'El Juzgado de Policía Local fija el monto definitivo dentro del rango legal y puede decretar suspensión de licencia (5 a 45 días en gravísimas) u otras penas.',
      'No consulta causas en línea ni el Registro de Multas de Tránsito No Pagadas del Registro Civil.',
    ],
    workedExample: {
      title: 'Ejemplo: parte grave (1 a 1,5 UTM) con 25% de pronto pago',
      inputs: [
        'Infracción: grave (1 a 1,5 UTM)',
        `UTM vigente: ${formatCLP(EJ_MULTA_GRAVE.valorUTM)}`,
        'Pronto pago (5 días hábiles, Art. 22 Ley 18.287): 25%',
      ],
      development: [
        `Rango normal = ${formatCLP(EJ_MULTA_GRAVE.minimoCLP)} a ${formatCLP(EJ_MULTA_GRAVE.maximoCLP)}`,
        `Con 25% de rebaja = ${formatCLP(EJ_MULTA_GRAVE.totalMinimoConDescuentoCLP)} a ${formatCLP(EJ_MULTA_GRAVE.totalMaximoConDescuentoCLP)}`,
      ],
      result: `Ahorro estimado por pronto pago: desde ${formatCLP(EJ_MULTA_GRAVE.ahorroMinimoProntoPagoCLP)} hasta ${formatCLP(EJ_MULTA_GRAVE.ahorroMaximoProntoPagoCLP)}.`,
    },
  },
  'auto-electrico-vs-bencina': {
    summary:
      'Compara solo el costo de energía con precios y consumos ingresados por el usuario, no cifras oficiales precargadas.',
    calculationSteps: [
      'Bencina por km = precio por litro ÷ rendimiento en km/L.',
      'Eléctrico por km = consumo en kWh/100 km ÷ 100 × precio por kWh.',
      'Costo mensual de cada alternativa = costo por km sin redondear × km mensuales.',
      'Diferencia mensual = bencina − eléctrico; diferencia anual = diferencia mensual sin redondear × 12.',
      'Ahorro porcentual = diferencia mensual ÷ costo mensual de bencina × 100.',
    ],
    assumptions: [
      'Precios declarados por el usuario: consulta bencinaenlinea.cl (CNE) y tu propia boleta o tarifa eléctrica, con referencias CNE/SEC.',
      'Recorrido, rendimiento, consumo y precios constantes durante los 12 meses; la proyección anual no predice tarifas.',
      'No se asume un porcentaje de pérdidas de carga; usa consumo desde la red si deseas incluirlas.',
      'CLP, incluso costo por km, se redondea al entero al final de cada salida; el porcentaje a un decimal. No se usan valores ya redondeados en otros cálculos.',
    ],
    limitations: [
      'No incluye compra, financiamiento, depreciación, mantención, seguros, permisos, peajes ni cargos fijos de electricidad.',
      'Valores negativos de entrada se tratan como cero. Rendimiento cero genera costo de bencina cero; no representa un consumo válido.',
      'Si el costo mensual de bencina es cero se muestra 0% por convención, no un ahorro calculable. Una diferencia negativa significa que el eléctrico cuesta más.',
    ],
    workedExample: {
      title: 'Ejemplo ilustrativo: no son precios oficiales ni de mercado',
      inputs: [
        'Recorrido: 1.000 km/mes',
        'Bencina: 10 km/L y $1.200/L (ilustrativos)',
        'Eléctrico: 20 kWh/100 km y $200/kWh (ilustrativos)',
      ],
      development: [
        'Bencina: 1.200 ÷ 10 = $120/km; mensual $120.000',
        'Eléctrico: 20 ÷ 100 × 200 = $40/km; mensual $40.000',
        'Diferencia: 120.000 − 40.000 = $80.000/mes; × 12 = $960.000/año',
      ],
      result:
        'Ahorro energético ilustrativo: $80.000 al mes, equivalente a 66,7% respecto de bencina.',
    },
  },
  'costo-viaje': {
    summary: `Estima el gasto de un viaje en auto en Chile, de ida o de ida y vuelta, con ruta personalizada o rutas frecuentes con peajes ${ANIO_PEAJES_VIAJE} (Viña del Mar, La Serena, Concepción, Pucón, Valdivia y Mendoza), calculando litros, combustible, peajes/TAG, costo por km y reparto entre pasajeros.`,
    calculationSteps: [
      `Determina distancia y peajes desde la ruta precargada, con peajes ${ANIO_PEAJES_VIAJE} (con horario normal o punta en Ruta 68) o desde los valores ingresados por el usuario.`,
      'Distancia total = km del trayecto × 2 si es ida y vuelta.',
      'Litros = distancia total ÷ rendimiento (km/l); costo combustible = litros × precio por litro.',
      'Costo total = combustible + peajes/TAG (× 2 en ida y vuelta); divide por pasajeros y por kilómetro.',
    ],
    assumptions: [
      `Rendimiento constante durante todo el trayecto y peajes referenciales ${ANIO_PEAJES_VIAJE} para categoría 1 (auto/camioneta).`,
      'El precio del combustible lo declara el usuario; los peajes y distancia del preset son siempre sobrescribibles.',
    ],
    limitations: [
      'No incluye desgaste, mantención, estacionamiento, seguros ni peajes del lado argentino en la ruta a Mendoza.',
      'El consumo real varía con carga, velocidad, pendiente, viento y aire acondicionado.',
    ],
    workedExample: {
      title: 'Ejemplo: Santiago → Viña del Mar (Ruta 68) con tres pasajeros',
      inputs: [
        `Ruta: Santiago → Viña del Mar (120 km solo ida, peajes ${formatCLP(EJ_VIAJE_VINA.costoPeajes)} horario normal)`,
        'Rendimiento: 12 km/l',
        `Precio: ${formatCLP(BENCINA_REFERENCIA.precio)} por litro, 3 pasajeros`,
      ],
      development: [
        'Litros: 120 ÷ 12 = 10 litros',
        `Combustible: 10 × ${formatCLP(BENCINA_REFERENCIA.precio)} = ${formatCLP(EJ_VIAJE_VINA.costoCombustible)}`,
        `Total: ${formatCLP(EJ_VIAJE_VINA.costoCombustible)} + ${formatCLP(EJ_VIAJE_VINA.costoPeajes)} = ${formatCLP(EJ_VIAJE_VINA.costoTotal)}; por pasajero ${formatCLP(EJ_VIAJE_VINA.costoPorPasajero)}`,
      ],
      result: `Costo estimado del viaje solo ida: ${formatCLP(EJ_VIAJE_VINA.costoTotal)} (${formatCLP(EJ_VIAJE_VINA.costoPorKm)} por km). Ida y vuelta es el doble: ${formatCLP(2 * EJ_VIAJE_VINA.costoTotal)}.`,
    },
  },
  'cuenta-luz': {
    summary:
      'Multiplica tus kWh por el valor del kWh de tu región y suma el cargo fijo y el IVA. El valor del kWh sale de la cuenta tipo que informa la CNE.',
    calculationSteps: [
      `Toma la cuenta tipo de ${KWH_CUENTA_TIPO} kWh sin IVA de tu región y le resta el cargo fijo.`,
      `Divide ese monto por ${KWH_CUENTA_TIPO} para obtener el valor del kWh.`,
      'Multiplica el valor del kWh por tu consumo, suma el cargo fijo y agrega el 19% de IVA.',
    ],
    assumptions: [
      'Hogar con tarifa BT1, sin subsidio ni saldos anteriores.',
      `Cargo fijo de ${formatCLP(CARGO_FIJO_LUZ)} sin IVA: el de Enel Distribución en diciembre de 2026.`,
    ],
    limitations: [
      'Usa el promedio de cada región. La tarifa exacta depende de la comuna y de la distribuidora.',
      'No incluye subsidio eléctrico, convenios de pago, intereses ni otros cobros de la boleta.',
    ],
    workedExample: {
      title: `Ejemplo: ${KWH_CUENTA_TIPO} kWh en la Región Metropolitana desde enero de 2027`,
      inputs: [
        `Consumo: ${KWH_CUENTA_TIPO} kWh`,
        `Cuenta tipo de la CNE sin IVA: ${formatCLP(cuentaTipoLuz('Metropolitana', '2027-1'))}`,
        `Cargo fijo sin IVA: ${formatCLP(CARGO_FIJO_LUZ)}`,
      ],
      development: [
        `Energía: ${formatCLP(EJ_LUZ.subtotal)} − ${formatCLP(EJ_LUZ.cargoFijo)} = ${formatCLP(EJ_LUZ.cargoEnergia)}, unos ${formatCLP(EJ_LUZ.cargoEnergia / KWH_CUENTA_TIPO)} por kWh sin IVA`,
        `IVA: ${formatCLP(EJ_LUZ.subtotal)} × 19% = ${formatCLP(EJ_LUZ.iva)}`,
      ],
      result: `Total: ${formatCLP(EJ_LUZ.total)} al mes. Cada kWh cuesta cerca de ${formatCLP(EJ_LUZ.precioKWH)} con IVA.`,
    },
  },
  'impuesto-herencia': {
    summary:
      'Calcula el impuesto que paga cada heredero según el art. 2 de la Ley 16.271: escala progresiva en UTA sobre la asignación líquida, exención y recargo por parentesco y rebaja por discapacidad.',
    calculationSteps: [
      'UTA = UTM del mes del fallecimiento × 12; asignación en UTA = asignación líquida ÷ UTA.',
      'Monto afecto = asignación − exención (50 UTA línea directa y cónyuge o conviviente civil; 5 UTA colaterales de 2º a 4º grado; 0 en otros casos).',
      'Escala marginal sobre el afecto: 1 %, 2,5 %, 5 %, 7,5 %, 10 %, 15 %, 20 % y 25 % con cortes en 80, 160, 320, 480, 640, 800 y 1.200 UTA.',
      'Recargo: +20 % colaterales de 2º a 4º grado; +40 % parientes más lejanos o sin parentesco.',
      'Rebaja de 30 % si el heredero está en el Registro Nacional de Discapacidad, con tope de 8.000 UF. Impuesto en UTM redondeado a 2 decimales y convertido a pesos.',
    ],
    assumptions: [
      'La asignación líquida ya descuenta deudas, gastos y bajas generales de la herencia.',
      'Si no ingresas la UTM del fallecimiento se usa la del mes actual.',
    ],
    limitations: [
      'No calcula el inventario ni la partición de bienes entre herederos.',
      'No suma lo que el heredero recibió en vida del causante, que la ley acumula a la herencia (art. 23), ni otras exenciones de la ley.',
    ],
    workedExample: {
      title: 'Ejemplo: hijo que recibe 300 UTA',
      inputs: ['Asignación líquida: 300 UTA', 'Parentesco: hijo', 'Sin discapacidad'],
      development: [
        'Afecto: 300 − 50 = 250 UTA',
        'Escala: 80 × 1 % + 80 × 2,5 % + 90 × 5 % = 7,3 UTA',
        '7,3 UTA × 12 = 87,6 UTM, sin recargo',
      ],
      result: 'Impuesto: 87,6 UTM, que se pagan con la UTM del mes de pago.',
    },
  },
  'impuesto-segunda-categoria': {
    summary:
      'Descuenta las cotizaciones obligatorias del sueldo imponible y aplica la tabla mensual del Impuesto Único a esa renta líquida imponible.',
    calculationSteps: [
      'Resta al sueldo imponible AFP (10% + comisión), salud (7%) y seguro de cesantía (0,6%), con topes de 90 UF y 135,2 UF, igual que la calculadora de sueldo líquido.',
      'Expresa la base tributable en UTM del mes y la ubica en el tramo correspondiente.',
      'Aplica factor y rebaja del tramo.',
      'Muestra impuesto mensual, anual y tasa efectiva sobre el sueldo bruto.',
    ],
    assumptions: [
      'La base corresponde a una remuneración mensual afecta al Impuesto Único.',
      'Cotizaciones de referencia: AFP Habitat (11,27%), Fonasa 7% y contrato indefinido (cesantía 0,6%). Otra AFP o un plan de Isapre cambian levemente la base; para tu caso exacto usa la calculadora de sueldo líquido.',
    ],
    limitations: [
      'No realiza reliquidación anual ni combina varios empleadores.',
      'Bonos retroactivos, rentas accesorias y créditos pueden cambiar el impuesto.',
    ],
  },
  ppm: {
    summary:
      'Estima el PPM anual y su promedio mensual sobre ingresos brutos sin IVA, sin deducir gastos.',
    calculationSteps: [
      'Toma los ingresos brutos anuales sin IVA; si son negativos, usa cero.',
      'Usa la tasa vigente del calendario de honorarios para profesionales, o las referencias de comercio 1%, transporte 0,3% y construcción 0,2%.',
      'En el modo 14 A, enero–marzo de 2027 rebaja 5,56% la tasa PPM de diciembre de 2026 (Ley 21.850, art. séptimo transitorio); desde abril de 2027 se usa la tasa recalculada por el SII con el IDPC de 25,5% que aparece en el F29.',
      'Multiplica la base anual por la tasa y redondea a pesos. Divide el resultado por 12 y redondea el promedio mensual.',
    ],
    assumptions: [
      'Los ingresos corresponden al período anual que se desea estimar. No se deducen gastos.',
      'En el modo 14 A, la tasa de diciembre de 2026 y la tasa recalculada desde abril de 2027 son las informadas por el contribuyente según su propuesta F29 del SII.',
    ],
    limitations: [
      'No determina automáticamente la tasa obligatoria ni el régimen tributario. Confirma tu tasa aplicable en el SII.',
      'La tasa definitiva del régimen 14 A se verifica en la propuesta F29; el recálculo de abril de 2027 depende del IDPC de 25,5% y de los antecedentes del contribuyente.',
      'El promedio mensual no reemplaza la declaración de los ingresos efectivos de cada mes mediante F29.',
      'El PPM es un anticipo y no equivale al impuesto anual definitivo.',
    ],
    workedExample: {
      title: 'Ejemplo: comercio al 1%',
      inputs: [
        'Ingresos brutos anuales sin IVA: $24.000.000',
        'Actividad: comercio (1%)',
        'Régimen 14 A ene–mar 2027: tasa diciembre 2026 1% − 5,56% = 0,9444%',
      ],
      development: [
        'PPM anual = $24.000.000 × 0,01 = $240.000; promedio mensual = $20.000',
        'Con rebaja 14 A: $24.000.000 × 0,009444 = $226.656 anuales; $18.888 mensuales',
      ],
      result: `PPM anual estimado: ${formatCLP(EJ_PPM.ppmAnual)}. Promedio mensual: ${formatCLP(EJ_PPM.ppmMensual)}. En 14 A ene–mar 2027: $226.656 anuales ($18.888 al mes).`,
    },
  },
  'bono-bodas-oro': {
    summary:
      'Verifica los requisitos del Bono Bodas de Oro (Ley 20.506) y muestra el monto vigente según la fecha de referencia.',
    calculationSteps: [
      'Comprueba que los años de matrimonio sean exactamente 50: el plazo para solicitar es de un año desde el 50º aniversario.',
      'Verifica los demás requisitos declarados: 80% más vulnerable según RSH, convivencia sin separación ni divorcio, y residencia en Chile 4 de los últimos 5 años.',
      'Aplica el monto vigente a la fecha del calendario publicado (reajuste de 100% del IPC cada octubre).',
      'En viudez dentro del plazo, estima únicamente la cuota propia del sobreviviente.',
    ],
    assumptions: [
      'Las respuestas sobre RSH, convivencia y residencia reflejan la situación real acreditable.',
      'La solicitud se realiza dentro del año siguiente al 50º aniversario.',
    ],
    limitations: [
      'No consulta el Registro Social de Hogares ni acredita antecedentes ante el IPS.',
      'El monto mostrado corresponde al publicado por ChileAtiende/IPS; el pago efectivo lo determina el IPS al momento de la solicitud.',
    ],
    workedExample: {
      title: 'Ejemplo: matrimonio que cumple 50 años (desde oct-2026)',
      inputs: [
        'Años de matrimonio: 50',
        'Ambos cónyuges vivos y sin separación',
        '80% más vulnerable RSH y residencia 4/5 años: sí',
      ],
      development: [
        'Monto vigente desde 1-oct-2026: $241.148 para la mujer y $241.147 para el hombre',
        'Total matrimonio = $241.148 + $241.147',
      ],
      result: 'Bono único estimado: $482.295 para el matrimonio.',
    },
  },
  'beneficio-anos-cotizados': {
    summary:
      'Verifica los requisitos del Beneficio por Años Cotizados (BAC) y estima el aporte mensual: 0,1 UF por cada 12 meses cotizados, tope 2,5 UF.',
    calculationSteps: [
      'Verifica los requisitos copulativos: 65 años o más, pensión de vejez o invalidez en AFP/seguros (D.L. 3.500) y no ser titular de pensión de retiro en Capredena o Dipreca.',
      'Compara los meses cotizados con el mínimo exigido: 240 para hombres; para mujeres, el escalón vigente a la fecha (120 hasta dic-2027, subiendo a 180 en ene-2036).',
      'Computa a lo más 300 meses (25 años) de cotizaciones, continuas o discontinuas.',
      'Divide los meses computables por 12 y multiplica por 0,1 UF (tope 2,5 UF): los meses que no completan un año pagan proporcional según NCG 350. Convierte a pesos con la UF vigente.',
    ],
    assumptions: [
      'Los meses cotizados declarados corresponden a los registrados en el Fondo Autónomo de Protección Previsional.',
      'La situación de pensión declarada es la real (vejez/invalidez en D.L. 3.500; sin pensión de retiro Capredena/Dipreca).',
    ],
    limitations: [
      'No consulta el registro real de cotizaciones de la AFP ni el Fondo Autónomo de Protección Previsional.',
      'No considera el beneficio especial para trabajadores con cotizaciones por trabajos pesados ni los meses que la ley excluye del cómputo.',
      'Para quienes se pensionan desde agosto de 2025 sin haber cumplido 65 años al 31-07-2025, el BAC se financia con una anualidad descontada de su propia cuenta: esta calculadora muestra el monto bruto del beneficio, no el efecto neto de esa anualidad.',
      'El monto en pesos depende de la UF del día; el pago efectivo lo determina el IPS.',
    ],
    workedExample: {
      title: 'Ejemplo: hombre con 25 años cotizados',
      inputs: ['Sexo: hombre, 68 años, pensionado en AFP', 'Meses cotizados: 300'],
      development: [
        'Años computables = 300 ÷ 12 = 25',
        'Beneficio = 25 × 0,1 UF = 2,5 UF (tope alcanzado)',
      ],
      result: 'Aporte mensual estimado: 2,5 UF (~$99.000 según UF de referencia).',
    },
  },
  'simulador-pension-afp': {
    summary:
      'Estima la pensión mensual por retiro programado (saldo ÷ CNU × 12, con tablas TM2020 y TITRP de la Superintendencia) y le suma los componentes de la reforma: PGU, BAC y CEV para mujeres de 65+.',
    calculationSteps: [
      'Proyecta el saldo a la edad de pensión: sueldo constante en términos reales, cotización del 10% más el aporte del empleador a la cuenta según el calendario de la Ley 21.735, capitalizando a la TITRP vigente.',
      'Calcula el Capital Necesario Unitario (CNU) con la tabla de mortalidad TM2020 del sexo declarado (CB-H-2020 hombres, RV-M-2020 mujeres) con los factores de mejoramiento del Anexo N°9 de la NCG 306, descontando a la TITRP.',
      'Pensión autofinanciada = saldo proyectado ÷ (CNU × 12).',
      'Para mujeres de 65+, la CEV cubre la diferencia hasta igualar la pensión de un hombre de la misma edad y saldo (tabla CB-H-2020).',
      'Suma la PGU según pensión base y edad, y el BAC (0,1 UF × años cotizados, tope 2,5 UF, mínimos de meses según sexo y fecha).',
    ],
    assumptions: [
      'Retiro programado para una persona sin beneficiarios de sobrevivencia (con cónyuge o hijos beneficiarios el CNU sube y la pensión baja).',
      'Rentabilidad real futura igual a la TITRP vigente (3,67% a octubre-2026); la SP la republica cada mes.',
      'Las cotizaciones futuras se mantienen constantes en UF hasta la edad de pensión declarada.',
      'La mujer cumple el requisito de al menos una cotización antes de los 50 años para acceder a la CEV.',
    ],
    limitations: [
      'No calcula rentas vitalicias ni retiros con período garantizado.',
      'No aplica el tope de 70% del sueldo promedio de los retiros anticipados.',
      'No consulta el saldo real de la AFP ni el registro de cotizaciones del Fondo Autónomo de Protección Previsional.',
      'Para quienes se pensionan desde ago-2025 sin 65 años al 31-07-2025, el BAC se financia con anualidad propia: se muestra el monto bruto del beneficio, no el efecto neto.',
      'Los montos de PGU y la TITRP son los vigentes a la fecha del cálculo y pueden cambiar por reajustes o nueva regulación.',
    ],
    workedExample: {
      title: 'Ejemplo: hombre de 65 años con $100 millones y 20 años cotizados',
      inputs: [
        'Sexo: hombre, edad actual y de pensión: 65',
        'Saldo AFP: $100.000.000',
        'Meses cotizados: 240',
      ],
      development: [
        'CNU (CB-H-2020 mejorada, TITRP 3,67%) ≈ 14,889',
        'Pensión autofinanciada = $100.000.000 ÷ (14,889 × 12) ≈ $559.679',
        'PGU estimada ≈ $231.732 + BAC = 20 × 0,1 UF ≈ 2 UF',
      ],
      result: 'Pensión total estimada: ~$871.411 mensuales (según UF de referencia).',
    },
  },
  'aporte-familiar-permanente': {
    summary:
      'Multiplica $66.834 por cada carga con derecho a SUF/Asignación Familiar o Maternal al 31-12-2025; si no hay cargas y el grupo estaba en Chile Solidario/SSyOO, un solo aporte.',
    calculationSteps: [
      'Cuenta las cargas que al 31-12-2025 daban derecho a SUF, Subsidio Maternal o Asignación Familiar/Maternal.',
      'Si hay cargas y la madre recibe SUF por hijos menores de 18 que viven con ella, suma un aporte adicional para ella.',
      'Si no hay cargas pero el grupo familiar pertenecía a Chile Solidario o SSyOO al 31-12-2025, corresponde un aporte por el grupo.',
      'Multiplica el número de aportes por $66.834.',
    ],
    assumptions: [
      'Las cargas declaradas efectivamente daban derecho al beneficio al 31-12-2025 y el pago de cargas está al día.',
    ],
    limitations: [
      'No verifica la situación en el Registro Social de Hogares ni la emisión real del documento de pago.',
      'Tener cargas y además grupo SSyOO no duplica el aporte: corresponde solo por cada carga.',
    ],
    workedExample: {
      title: 'Ejemplo: 2 cargas con grupo en Seguridades y Oportunidades',
      inputs: ['Cargas al 31-12-2025: 2', 'Grupo en Chile Solidario/SSyOO: sí'],
      development: ['En ambos casos el aporte se paga solo por cada carga: 2 × $66.834'],
      result: 'Aporte total estimado: $133.668.',
    },
  },
  'seguro-cesantia': {
    summary:
      'Estima los pagos de la Cuenta Individual de Cesantía (hasta 13, decrecientes) y del Fondo de Cesantía Solidario (5 pagos con piso y tope, financiando primero el saldo).',
    calculationSteps: [
      'Verifica cotizaciones mínimas de la CIC (10 si indefinido, 5 si plazo fijo).',
      'Si hay saldo informado, aplica 70/60/45/40/35/30…% del promedio hasta agotarlo o llegar a 13 pagos.',
      'Si el saldo no cubre los 5 pagos del Fondo (con sus mínimos y máximos) y se cumplen los requisitos del FCS (causal con derecho, 10 cotizaciones en 24 meses, últimas 3 continuas), aplica esos 5 pagos vigentes al 28-02-2027.',
      'Reparte cada pago FCS entre saldo CIC (primero) y complemento del Fondo.',
    ],
    assumptions: [
      'El promedio declarado corresponde a las últimas 10 remuneraciones (indefinido) o 5 (plazo fijo/obra); el FCS usa las últimas 10 y, si no se informa ese promedio, estima con el declarado.',
      'Las cotizaciones declaradas están efectivamente pagadas y continuas según lo indicado.',
    ],
    limitations: [
      'No consulta el saldo real de la cuenta individual en la AFC ni la inscripción en la Bolsa Nacional de Empleo.',
      'No calcula los hasta 2 pagos extraordinarios del FCS que solo operan cuando el desempleo nacional supera en un punto el promedio de 4 años.',
      'Sin saldo informado solo muestra el primer pago CIC como estimación.',
    ],
    workedExample: {
      title: 'Ejemplo: indefinido con promedio $1.000.000 y derecho a FCS',
      inputs: [
        'Promedio: $1.000.000',
        'Causal con derecho a FCS y requisitos de cotización: sí',
        'Saldo CIC: $1.000.000',
      ],
      development: [
        'Pagos FCS: 700.000 / 600.000 / 450.000 / 400.000 / 350.000',
        'Pago 1 sale completo del saldo CIC; pago 2 toma $300.000 del CIC y $300.000 del Fondo; el resto es Fondo.',
      ],
      result:
        'Total estimado: $2.500.000 (de los cuales $1.500.000 los aporta el Fondo Solidario).',
    },
  },
  'prenatal-postnatal': {
    summary:
      'Calcula las fechas legales del prenatal, postnatal y postnatal parental. Con datos de ingresos e IPC, estima el subsidio maternal según el DFL N.º 44.',
    calculationSteps: [
      'Inicio del prenatal = fecha probable de parto − 42 días (6 semanas).',
      'El prenatal termina el día anterior al parto: se alarga si el parto se atrasa y se acorta si se adelanta.',
      'Postnatal desde el día del parto: 84 días; 126 si nació antes de la semana 33 o con menos de 1.500 g; 84 + 7 por cada hijo desde el segundo en parto múltiple. Si concurren, se usa el mayor.',
      'Postnatal parental desde el día siguiente al término del postnatal: 84 días a jornada completa o 126 a media jornada.',
      'Aviso de media jornada: a más tardar 30 días antes del término del postnatal. Fuero: hasta un año después del término del postnatal.',
      'Base diaria: promedio mensual de la remuneración neta y/o subsidios de los 3 meses con ingresos más próximos al inicio de la licencia, dentro de los 6 meses previos, dividido por 30.',
      'Tope diario: promedio de hasta 3 meses con ingresos dentro de los 6 meses anteriores al séptimo mes previo a la licencia, dividido por 30; luego aplica la variación acumulada del IPC y aumenta el resultado en 10%.',
      'Usa el menor entre base y tope, sin bajar del 50% del ingreso mínimo para fines no remuneracionales dividido por 30. Para el parental a media jornada toma el 50% del subsidio, respetando el mismo mínimo. Redondea a pesos al mostrar el diario y al totalizar cada etapa.',
    ],
    assumptions: [
      'Días corridos, incluidos fines de semana y festivos.',
      'Sin licencias por enfermedad del embarazo ni postnatal suplementario, que modifican las fechas según indique el médico.',
    ],
    limitations: [
      'El monto se estima para trabajadoras dependientes del sector privado con un solo empleador y licencias continuas. No verifica requisitos de acceso ni calcula el imponible de cada mes.',
      'El piso usa el calendario publicado de ingreso mínimo no remuneracional. No calcula montos anteriores al primer tramo disponible ni proyecta reajustes futuros.',
      'No modela el traspaso de semanas del postnatal parental al padre ni el permiso por enfermedad grave del hijo menor de un año.',
    ],
    workedExample: {
      title: 'Ejemplo: fecha probable de parto el 15-03-2027',
      inputs: [
        'Fecha probable de parto: 15-03-2027',
        'Parto de un hijo, sin prematurez',
        'Postnatal parental a jornada completa',
      ],
      development: [
        'Prenatal: 15-03-2027 − 42 días = 01-02-2027, hasta el 14-03-2027',
        'Postnatal: 84 días desde el 15-03-2027, hasta el 06-06-2027',
        'Postnatal parental: 84 días desde el 07-06-2027, hasta el 29-08-2027',
      ],
      result: 'Aviso para media jornada hasta el 07-05-2027; fuero hasta el 06-06-2028.',
    },
  },
  'licencia-medica': {
    summary:
      'Calcula el subsidio diario como la remuneración neta promedio de los 3 meses anteriores dividida por 30, con piso en el mínimo legal, y días pagados según la duración.',
    calculationSteps: [
      'Toma la remuneración neta mensual promedio declarada y la divide por 30.',
      'Aplica el piso del mínimo diario legal (50% del ingreso mínimo no remuneracional ÷ 30).',
      'Si la licencia supera 10 días, subsidia todos los días; si es de 10 o menos, subsidia desde el 4° día.',
      'Multiplica el monto diario por los días subsidiados.',
    ],
    assumptions: [
      'La remuneración neta declarada ya descuenta cotizaciones e impuestos y respeta el tope imponible vigente.',
      'Se cumplen los requisitos de afiliación y cotización (6 meses de afiliación, 3 de cotización en los últimos 6; 1 mes si es contrato por día o turnos).',
    ],
    limitations: [
      'No considera variaciones de la licencia (prórrogas, continuaciones) ni límites del pre/postnatal.',
      'El pago efectivo lo determina la entidad pagadora (COMPIN, Caja de Compensación o Isapre) con la liquidación real.',
    ],
    workedExample: {
      title: 'Ejemplo: neta $900.000 con licencia de 15 días',
      inputs: ['Remuneración neta promedio: $900.000', 'Días de licencia: 15'],
      development: [
        'Monto diario = $900.000 / 30 = $30.000',
        'Licencia > 10 días → los 15 días se pagan',
        'Total = $30.000 × 15',
      ],
      result: 'Subsidio estimado: $450.000.',
    },
  },
  'sueldo-part-time': {
    summary:
      'Calcula el ingreso mínimo mensual proporcional para jornadas de 30 horas o menos (IMM × horas / 42) y compara con el sueldo pactado; en jornada intermedia exige el IMM íntegro.',
    calculationSteps: [
      'Determina si la jornada es parcial (≤ 30 h), intermedia (>30 y <42 h) o completa (42 h).',
      'Si es parcial: mínimo legal = IMM × horas / 42. Si es intermedia o completa: IMM íntegro.',
      'Compara el sueldo pactado con el mínimo legal y muestra la diferencia si es menor.',
      'Calcula el valor hora ordinario con la fórmula legal (sueldo / 30 × 28) / (horas × 4).',
    ],
    assumptions: [
      'El sueldo pactado corresponde a remuneración mensual comparable con el ingreso mínimo.',
      'La jornada máxima legal vigente es de 42 horas semanales.',
    ],
    limitations: [
      'No calcula horas extraordinarias ni proporciones de otros mínimos (menores de 18, mayores de 65, zona extrema).',
      'Pactos por debajo del mínimo legal son ilegales; la calculadora solo muestra la diferencia.',
    ],
    workedExample: {
      title: 'Ejemplo: jornada parcial de 30 horas',
      inputs: ['Horas semanales: 30', 'Sueldo pactado: no informado'],
      development: [
        `Jornada parcial (≤ 30 h): mínimo = ${formatCLP(INGRESO_MINIMO.mensual)} × 30 / ${JORNADA_LEGAL.actual}`,
        `Mínimo legal proporcional = ${formatCLP(EJ_PART_TIME_30.minimoLegal)}`,
      ],
      result: `Ingreso mínimo proporcional: ${formatCLP(EJ_PART_TIME_30.minimoLegal)}; valor hora referencial ${formatCLP(EJ_PART_TIME_30.valorHora)}.`,
    },
  },
  'subsidio-unificado-empleo': {
    summary:
      'Estima el aporte mensual del Subsidio Unificado de Empleo (Ley 21.808) para la persona trabajadora y la empresa según la renta bruta, con tramos de 1,25 y 2,25 IMM del subsidio, piso legal de 2,5% del IMM y pago provisional del 90%.',
    calculationSteps: [
      'Verifica el grupo prioritario, el desempleo previo exigido y el 40% RSH (no exigido a personas con discapacidad).',
      'Trabajador con RB ≤ 1,25 IMM: PV 10% × min(RB, IMM). Con RB entre 1,25 y 2,25 IMM: 10% × 1 IMM − 10% × (RB − 1,25 IMM), con piso de $13.860.',
      'Empresa con RB ≤ 1,25 IMM: PV 20% × RB. Con RB entre 1,25 y 2,25 IMM: 20% × 1,25 IMM − 25% × (RB − 1,25 IMM).',
      'Sobre 2,25 IMM ($1.247.382) no hay aporte ese mes. Duración: 12 meses (15 para personas con discapacidad); el pago mensual al trabajador es provisional al 90% y se reliquida anualmente.',
    ],
    assumptions: [
      'Se usa el IMM propio del subsidio de $554.392 vigente desde el 1 de enero de 2027 (Decreto Exento N.º 406 de Hacienda, Diario Oficial del 31-12-2026) y los PV del primer año fijados por el Decreto 273 exento (Diario Oficial del 01-10-2026).',
      'El nuevo IMM rige solo para postulaciones desde el 1 de enero de 2027 y no modifica las condiciones de beneficios ya otorgados.',
    ],
    limitations: [
      'No verifica la inscripción real en el RND, la causal de desempleo ni la calidad de micro o pequeña empresa (que extiende el aporte de la empresa a 15 meses).',
      'El total estimado usa el aporte mensual del primer año sin reliquidación ni reajustes posteriores del IMM del subsidio.',
    ],
    workedExample: {
      title: 'Ejemplo: renta bruta $900.000, grupo prioritario y requisitos cumplidos',
      inputs: ['Renta bruta: $900.000', 'Grupo prioritario, desempleo previo y RSH 40%: sí'],
      development: [
        'Tramo 1,25–2,25 IMM: trabajador = 10% × $554.392 − 10% × ($900.000 − $692.990) = $55.439,2 − $20.701 = $34.738,2 ≈ $34.738',
        'Empresa = 20% × $692.990 − 25% × ($900.000 − $692.990) = $138.598 − $51.752,5 = $86.845,5 ≈ $86.846',
      ],
      result:
        'Aporte trabajador $34.738/mes (pago provisional $31.264) y empresa $86.846/mes, por 12 meses.',
    },
  },
  'factor-hora-extra': {
    summary:
      'Calcula el valor de la hora ordinaria con la fórmula de la Dirección del Trabajo ((sueldo / 30) × 28 / (jornada × 4)), la hora extra con recargo del 50% y el factor multiplicador del sueldo mensual.',
    calculationSteps: [
      'Divide el sueldo mensual por 30 y multiplícalo por 28.',
      'Divide el resultado por la jornada semanal multiplicada por 4: ese es el valor de la hora ordinaria.',
      'Multiplica por 1,5 para obtener el valor de la hora extraordinaria (recargo del 50%).',
      'El factor es el valor hora extra dividido por el sueldo; con 42 horas equivale a 0,0083333. El total se redondea al final.',
    ],
    assumptions: [
      'Se aplica el recargo mínimo del 50% indicado por la Dirección del Trabajo.',
      'La jornada por defecto es la legal vigente de 42 horas semanales (desde el 26-04-2026; bajará a 40 desde el 26-04-2028).',
    ],
    limitations: [
      'No valida el máximo legal de 2 horas extra por día ni 12 por semana.',
      'No considera recargos superiores pactados individual o colectivamente ni otras modalidades de pago.',
    ],
    workedExample: {
      title: 'Ejemplo: sueldo $1.000.000, jornada 42 h y 10 horas extra',
      inputs: ['Sueldo base: $1.000.000', 'Jornada semanal: 42 horas', 'Horas extra: 10'],
      development: [
        'Hora ordinaria = ($1.000.000 / 30) × 28 / 168 = $5.556',
        'Hora extra = $5.556 × 1,5 ≈ $8.333 (factor 0,0083333)',
        'Total = $8.333 × 10',
      ],
      result: '10 horas extra ≈ $83.333 adicionales al sueldo.',
    },
  },
  'feriado-progresivo': {
    summary:
      'Cuenta los días de feriado progresivo del artículo 68 del Código del Trabajo: 1 día hábil adicional por cada 3 años nuevos con el empleador actual, una vez completados 10 años trabajados con uno o más empleadores.',
    calculationSteps: [
      'Los años con empleadores anteriores se contabilizan hasta 10 para completar la base.',
      'Se descuentan de los años con el empleador actual los que faltaban para llegar a 10.',
      'Los años restantes con el empleador actual se dividen por 3 y se toma la parte entera: esos son los días progresivos.',
      'El feriado anual total es 15 días hábiles —20 en Magallanes, Aysén y Palena— más los días progresivos.',
      'Con sueldo informado, el valor por día se estima como sueldo ÷ 30.',
    ],
    assumptions: [
      'Los años con empleadores anteriores son acreditables con cotizaciones previsionales, según la interpretación de la Dirección del Trabajo.',
      'Los períodos de 3 años que generan días se cumplen con el empleador actual, como exige la DT.',
      'El feriado anual base es el general de 15 días hábiles del artículo 67; con el toggle de Magallanes, Aysén o Palena se usa la base de 20.',
    ],
    limitations: [
      'No considera estatutos especiales ni pactos colectivos más favorables.',
      'El valor por día con remuneración variable requiere el promedio de los últimos 3 meses (art. 71); aquí se usa el sueldo mensual declarado.',
    ],
    workedExample: {
      title: 'Ejemplo: 10 años anteriores y 6 en la empresa actual',
      inputs: [
        'Años con empleador actual: 6',
        'Años con empleadores anteriores: 10',
        'Sueldo: $900.000',
      ],
      development: [
        'Base de 10 años ya completa con los años anteriores.',
        'Años nuevos con el empleador: 6 ÷ 3 = 2 días progresivos.',
        'Feriado anual: 15 + 2 = 17 días hábiles.',
        'Valor por día: $900.000 ÷ 30 = $30.000.',
      ],
      result: '2 días progresivos (17 días anuales); referencial $60.000 si se indemnizan.',
    },
  },
  'subsidio-familiar-suf': {
    summary:
      'Suma el Subsidio Familiar según las cargas acreditadas: $22.601 por cada una y $45.202 por cada persona con discapacidad, montos vigentes desde el 01-05-2026.',
    calculationSteps: [
      'Verifica que el hogar esté dentro del 60% más vulnerable según RSH y que haya al menos un causante.',
      'Multiplica las cargas sin discapacidad por $22.601.',
      'Multiplica las cargas con discapacidad por $45.202.',
      'Suma ambos montos para el total mensual y multiplícalo por 12 para el referencial anual.',
    ],
    assumptions: [
      'Cada causante declarado cumple las condiciones (edad, programas de salud o escolaridad según corresponda, y sin ingreso igual o superior al SUF).',
      'El beneficiario no tiene previsión social ni recibe asignación familiar (beneficios incompatibles).',
    ],
    limitations: [
      'No valida la edad, escolaridad ni el ingreso individual de cada causante.',
      'No considera la asignación automática con 40% RSH ni la duración máxima de 3 años del beneficio.',
    ],
    workedExample: {
      title: 'Ejemplo: 2 cargas comunes y 1 con discapacidad',
      inputs: ['Cargas sin discapacidad: 2', 'Cargas con discapacidad: 1', 'RSH 60%: sí'],
      development: [
        '2 × $22.601 = $45.202',
        '1 × $45.202 = $45.202',
        'Total mensual = $45.202 + $45.202',
      ],
      result: 'SUF mensual $90.404 (referencial anual $1.084.848).',
    },
  },
  'subsidio-electrico': {
    summary:
      'Estima el descuento del Subsidio Eléctrico de la 5ª convocatoria (2º semestre 2026) según los integrantes del hogar, repartido en 6 cuotas mensuales desde septiembre de 2026.',
    calculationSteps: [
      'Verifica estar al día en el pago al 22-06-2026 y el requisito socioeconómico (40% RSH o persona electrodependiente registrada).',
      'Asigna el tramo por integrantes: 1 → $17.346; 2 a 3 → $22.548; 4 o más → $31.224.',
      'Divide el beneficio del semestre jul–dic 2026 en las 6 cuotas oficiales ($2.891 / $3.758 / $5.204).',
    ],
    assumptions: [
      'El postulante es mayor de 18 y cliente (arrendatario o propietario) de la distribuidora o cooperativa.',
      'Los hogares con persona electrodependiente acceden por cualquier tramo de vulnerabilidad, estando inscritos en el RSH.',
    ],
    limitations: [
      'Beneficio transitorio 2024–2026: no hay fechas oficiales de nuevas convocatorias y la reposición de la 5ª cerró el 19-08-2026.',
      'No consulta el estado real de la postulación ni de la cuenta eléctrica.',
    ],
    workedExample: {
      title: 'Ejemplo: hogar de 3 integrantes con 40% RSH',
      inputs: ['Integrantes: 3', 'RSH 40%: sí', 'Al día en el pago: sí'],
      development: [
        'Tramo 2 a 3 integrantes: $22.548 semestrales',
        'Repartido en 6 cuotas de $3.758 desde septiembre de 2026',
      ],
      result: 'Descuento total $22.548 ($3.758 por mes en la cuenta de luz).',
    },
  },
  'bono-30-mil-por-hijo': {
    summary:
      'Multiplica $30.000 por cada niño beneficiario del bono único de la Ley 21.840: niños hasta 13 años al 01-06-2026 con hogar en el 80% RSH, nacidos entre el 02-06-2026 y el 15-03-2027 (pago posterior), y niños en cuidado alternativo familiar sin exigencia de vulnerabilidad.',
    calculationSteps: [
      'Suma los niños con derecho: con 80% RSH cuentan los menores de 13 años al 01-06-2026 y los nacidos entre el 02-06-2026 y el 15-03-2027.',
      'Agrega los niños bajo cuidado alternativo familiar (no exigen RSH).',
      'Multiplica por $30.000; la parte de los nacidos en el período se paga después del 15-03-2027.',
    ],
    assumptions: [
      'La edad y residencia de cada niño cumplen los cortes legales (hasta 13 años al 01-06-2026).',
      'El hogar estaba efectivamente inscrito en el 80% más vulnerable del RSH a la fecha de corte.',
    ],
    limitations: [
      'El bono es automático: la calculadora estima el monto, no confirma la generación del documento de pago.',
      'No verifica la condición de cuidado legal ni la fecha de nacimiento de cada niño.',
    ],
    workedExample: {
      title: 'Ejemplo: 2 niños en edad + 1 nacido en el período, hogar 80% RSH',
      inputs: ['Niños ≤13 al 01-06-2026: 2', 'Nacidos 02-06-2026 a 15-03-2027: 1', 'RSH 80%: sí'],
      development: [
        '3 niños beneficiarios × $30.000',
        'Del total, $30.000 corresponde al nacido en el período',
      ],
      result: 'Bono total $90.000 ($30.000 se pagan después del 15-03-2027).',
    },
  },
  'becas-gratuidad': {
    summary:
      'Cruza el nivel socioeconómico del FUAS con los requisitos de cada beneficio de arancel para la admisión 2027: gratuidad (60%), Bicentenario y Juan Gómez Millas (70%, PAES ≥510 o PACE), Excelencia Académica (80%, top 10% NEM) y Nuevo Milenio I/II (70%/50%, NEM ≥5,0).',
    calculationSteps: [
      'Lee el nivel socioeconómico declarado según los tramos del FUAS.',
      'Gratuidad: nivel hasta el 60% e institución adscrita. BB: hasta 70%, carrera universitaria y PAES ≥510 o PACE. BJGM: hasta 70% con PAES ≥510 o PACE.',
      'BEA: hasta 80% con NEM en el 10% superior del establecimiento. BNM I: hasta 70%, carrera técnica o profesional en IP y NEM ≥5,0; BNM II: hasta 50% en primer año con NEM ≥5,0.',
      'Muestra cada beneficio que cumple y el mayor tope anual en pesos.',
    ],
    assumptions: [
      'El nivel socioeconómico ingresado corresponde al que entregará el FUAS; el Mineduc lo publica en diciembre.',
      'Se cumplen los requisitos comunes: nacionalidad chilena, sin título previo ni licenciatura terminal, sin dos becas de arancel Mineduc anteriores y carrera de pregrado presencial.',
    ],
    limitations: [
      'Es orientativo: la asignación real la define el FUAS y la clasificación validada por el Estado.',
      'Las becas y la gratuidad no se acumulan en la misma carrera; los topes son anuales y no garantizan la cobertura total del arancel real.',
    ],
    workedExample: {
      title: 'Ejemplo: hogar hasta el 60%, carrera universitaria adscrita, PAES 600',
      inputs: ['Nivel socioeconómico: hasta 60%', 'Institución adscrita: sí', 'PAES: 600'],
      development: ['Gratuidad: cumple (≤60% + adscrita)', 'BB y BJGM: cumplen (≤70% + PAES ≥510)'],
      result:
        'Optaría a gratuidad (100% arancel y matrícula), Bicentenario y Juan Gómez Millas (tope $1.150.000).',
    },
  },
  'puntaje-ponderado-paes': {
    summary:
      'Aplica la fórmula del DEMRE para la Admisión 2027: suma cada factor de selección (NEM, Ranking, Competencia Lectora, M1, electiva y M2) multiplicado por la ponderación de la carrera que ingresa el usuario. El NEM se convierte con la tabla oficial 2027 de su grupo.',
    calculationSteps: [
      'Calcula el promedio NEM como el promedio de los promedios anuales de 1° a 4° medio, aproximado a dos decimales (o usa el que ingresaste).',
      'Convierte ese promedio a puntaje con la tabla de transformación NEM 2027 del grupo A, B o C.',
      'Usa el puntaje ranking ingresado; si no lo ingresas, usa el puntaje NEM como estimación conservadora.',
      'Toma la prueba electiva con mayor puntaje entre Historia y Ciencias Sociales y Ciencias.',
      'Verifica que las ponderaciones sumen 100% y que M2, si se pondera, tenga al menos 5%.',
      'Suma cada puntaje multiplicado por su ponderación.',
    ],
    assumptions: [
      'Las ponderaciones son las que ingresas; las precargadas corresponden al ejemplo oficial del DEMRE, no a una carrera real.',
      'El ranking calculado por el DEMRE usa el promedio y el máximo histórico de tu establecimiento, que no siempre conoces: sin ese dato se usa tu NEM.',
    ],
    limitations: [
      'No considera puntajes mínimos de postulación, bonificaciones ni requisitos especiales de cada universidad.',
      'Es una simulación: el puntaje oficial lo entrega el DEMRE el 04-01-2027.',
      'El Nuevo Ranking rige desde el Proceso de Admisión 2028; esta calculadora usa la fórmula de la Admisión 2027.',
    ],
    workedExample: {
      title: 'Ejemplo oficial del DEMRE',
      inputs: [
        'NEM 825 (15%), Ranking 870 (20%), Competencia Lectora 700 (10%)',
        'M1 900 (35%), electiva 820 (10%), M2 840 (10%)',
      ],
      development: [
        '825 × 0,15 + 870 × 0,20 + 700 × 0,10 = 123,75 + 174 + 70',
        '900 × 0,35 + 820 × 0,10 + 840 × 0,10 = 315 + 82 + 84',
      ],
      result: 'Puntaje ponderado: 848,75 puntos.',
    },
  },
  'promedio-notas': {
    summary:
      'Calcula el promedio simple o ponderado de tus notas, sin límite de cantidad, en escala de 1,0 a 7,0 (Decreto 67/2018, art. 8). Si los porcentajes suman menos de 100%, calcula también la nota que necesitas en lo que falta para llegar a tu meta.',
    calculationSteps: [
      'Considera solo las casillas con nota entre 1,0 y 7,0. Un 55 se lee como 5,5.',
      'Sin porcentajes: suma las notas y divide por la cantidad de notas.',
      'Con porcentajes: multiplica cada nota por su porcentaje y divide por la suma de los porcentajes con nota.',
      'Aproxima el promedio a la décima, o muestra centésimas si tu ramo no aproxima, y siempre deja a la vista el valor exacto.',
      'Si falta un porcentaje por evaluar: nota necesaria = (meta − promedio exacto × % evaluado) ÷ % pendiente. Cuando el ramo aproxima a la décima, para un 4,0 basta llegar a 3,95.',
    ],
    assumptions: [
      'La aproximación desde 0,05 hacia arriba es la opción por defecto; el reglamento de tu establecimiento puede fijar otra.',
      'Las ponderaciones son las que informa tu profesor o profesora (Decreto 67, art. 9).',
    ],
    limitations: [
      'No calcula la promoción de curso, que además depende de la asistencia y de las asignaturas reprobadas.',
      'Religión, Consejo de Curso y Orientación no cuentan para el promedio final anual (Decreto 67, art. 7): no las ingreses.',
    ],
    workedExample: {
      title: 'Ejemplo: tres notas con ponderación y una pendiente',
      inputs: ['5,0 (30%)', '6,0 (30%)', '2,0 (20%)', 'Falta una prueba de 20%'],
      development: [
        'Promedio parcial = (5,0 × 30 + 6,0 × 30 + 2,0 × 20) ÷ 80 = 4,625',
        'Aporte acumulado = 4,625 × 0,80 = 3,7',
        'Si el ramo aproxima 3,95 a 4,0: (3,95 − 3,7) ÷ 0,20 = 1,25, es decir, un 1,3',
        'Si exige 4,00 exacto: (4,0 − 3,7) ÷ 0,20 = 1,5',
      ],
      result:
        'Promedio parcial 4,6 (exacto 4,625); en la prueba de 20% necesita un 1,3, o un 1,5 si el ramo no aproxima.',
    },
  },
  'escala-notas': {
    summary:
      'Convierte un puntaje en nota de 1,0 a 7,0 con una escala lineal en dos tramos: bajo el puntaje de aprobación (exigencia × puntaje máximo) la nota va de 1,0 a 4,0, y sobre él, de 4,0 a 7,0. La exigencia es editable (60% por defecto).',
    calculationSteps: [
      'Puntaje de aprobación = exigencia × puntaje máximo.',
      'Si el puntaje es menor: nota = 1 + 3 × puntaje ÷ puntaje de aprobación.',
      'Si es igual o mayor: nota = 4 + 3 × (puntaje − puntaje de aprobación) ÷ (puntaje máximo − puntaje de aprobación).',
      'Aproxima la nota a un decimal desde 0,05 hacia arriba y muestra también la nota exacta.',
    ],
    assumptions: [
      'La exigencia del 60% es una convención de uso frecuente; el Decreto 67 no la fija y cada establecimiento la define.',
      'Escala de 1,0 a 7,0 con aprobación 4,0 (Decreto 67/2018, art. 8), editable si tu evaluación usa otra.',
    ],
    limitations: [
      'Algunos docentes usan escalas no lineales o con bonificación: en ese caso el resultado puede diferir.',
    ],
    workedExample: {
      title: 'Ejemplo: prueba de 60 puntos al 60%',
      inputs: ['Puntaje máximo: 60', 'Puntaje obtenido: 45', 'Exigencia: 60%'],
      development: [
        'Puntaje de aprobación = 0,60 × 60 = 36',
        'Nota = 4 + 3 × (45 − 36) ÷ (60 − 36) = 4 + 27 ÷ 24 = 5,125',
      ],
      result: 'Nota 5,1 (exacta 5,125). Para el 4,0 se necesitan 36 puntos.',
    },
  },
  'subsidio-arriendo': {
    summary:
      'Convierte el arriendo a UF y calcula el aporte mensual: regular tope 4,2 UF (4,9 en zonas norte/sur/RM) sobre 170 UF hasta 8 años, o especial PM/PcD con 90% del arriendo sobre 213 UF; valida arriendo máximo, RSH 70% y tramo de ingreso familiar.',
    calculationSteps: [
      'Convierte arriendo e ingreso familiar a UF con la UF vigente.',
      'Regular: verifica arriendo ≤11 UF (13 en zonas), ingreso entre 7 y 25 UF (+8 UF por integrante sobre el tercero) y RSH ≤70%; aporte = min(tope, arriendo) hasta agotar 170 UF o 96 meses.',
      'Especial PM/PcD: aporte = 90% del arriendo mensual hasta agotar 213 UF; ingreso entre 5 y 25 UF (+8 UF por integrante sobre tres), sin ahorro mínimo.',
      'El copago familiar es el arriendo menos el subsidio mensual.',
    ],
    assumptions: [
      'Se cumplen los requisitos no medibles aquí: ahorro mínimo de 4 UF (regular) y condición de persona mayor o PcD inscrita en el RND (especial).',
      'La UF usada es la vigente al momento del cálculo; los montos reales varían con la UF.',
    ],
    limitations: [
      'Usa las reglas de los llamados de 2026, cerrados el 07-08-2026 (regular) y el 08-10-2026 (especial). El llamado 2027 puede cambiar montos y requisitos: la estimación no equivale a postular.',
      'El subsidio puede usarse de forma fragmentada en hasta 8 años; la duración mostrada asume meses consecutivos.',
    ],
    workedExample: {
      title: 'Ejemplo: arriendo $360.000 (9 UF), llamado regular, fuera de zona',
      inputs: [
        'Arriendo: $360.000 (9 UF con UF $40.000)',
        'Ingreso familiar: $800.000 (20 UF), 3 integrantes, RSH ≤70%',
      ],
      development: [
        'Aporte = min(4,2 UF; 9 UF) = 4,2 UF = $168.000',
        'Meses = ⌊170 / 4,2⌋ = 40 (remanente 2 UF)',
      ],
      result: 'Subsidio $168.000/mes por 40 meses; copago familiar $192.000.',
    },
  },
  'asignacion-por-muerte': {
    summary:
      'Reembolsa los gastos funerarios hasta el tope del régimen: Asignación por Muerte del antiguo sistema previsional (3 IMM no remuneracionales = $1.070.445) o cuota mortuoria de 15 UF para AFP, PGU y renta vitalicia.',
    calculationSteps: [
      'Identifica el régimen: antiguo sistema previsional, AFP/renta vitalicia o pensionado PGU.',
      'Fija el tope: 3 × IMM no remuneracional para el IPS antiguo; 15 UF para AFP, PGU y renta vitalicia.',
      'El reembolso es el menor entre los gastos funerarios declarados y el tope; el resto es diferencia no cubierta.',
    ],
    assumptions: [
      'La persona fallecida era beneficiario activo o pasivo del régimen declarado.',
      'Quien cobra (cónyuge, hijos, padre o madre a cargo del funeral) tiene derecho al monto máximo.',
    ],
    limitations: [
      'No descuenta financiamiento del saldo de la cuenta AFP: en AFP la cuota sale del saldo y el Estado solo cubre la diferencia hasta 15 UF si había aporte solidario o PGU.',
      'Requiere documentos (factura original de la funeraria, entre otros) que esta estimación no valida.',
    ],
    workedExample: {
      title: 'Ejemplo: gastos $1.500.000, régimen IPS antiguo',
      inputs: ['Régimen: antiguo sistema previsional', 'Gastos funerarios: $1.500.000'],
      development: [
        'Tope = 3 × $356.815 (IMM no remuneracional) = $1.070.445',
        'Reembolso = min($1.500.000; $1.070.445)',
      ],
      result: 'Reembolso $1.070.445; diferencia no cubierta $429.555.',
    },
  },
  'tope-imponible-90-uf': {
    summary:
      'Convierte los topes imponibles a pesos con la UF vigente (90 UF para AFP y salud; 135,2 UF para seguro de cesantía) y calcula las cotizaciones sobre el sueldo efectivamente topado.',
    calculationSteps: [
      'Calcula los topes en pesos: 90 × UF (AFP/salud) y 135,2 × UF (cesantía).',
      'El imponible considerado es el menor entre el sueldo y cada tope; el exceso no paga cotizaciones.',
      'Aplica las tasas sobre el sueldo topado: AFP 10%, salud 7% y seguro de cesantía del trabajador 0,6% (contrato indefinido, tope 135,2 UF).',
    ],
    assumptions: [
      'Se usa la UF vigente al momento del cálculo (o el valor de respaldo local).',
      'Las tasas corresponden a la cotización obligatoria AFP, el 7% legal de salud y el seguro de cesantía del trabajador con contrato indefinido.',
    ],
    limitations: [
      'No incluye la comisión de la AFP, el SIS ni las cotizaciones del empleador.',
      'Para plazo fijo el seguro de cesantía lo paga solo el empleador; aquí se muestra siempre la tasa del trabajador de contrato indefinido.',
    ],
    workedExample: {
      title: 'Ejemplo: sueldo imponible $4.000.000 con UF $41.057,20',
      inputs: ['Sueldo imponible: $4.000.000', 'UF: $41.057,20'],
      development: [
        'Tope AFP/salud = 90 UF = $3.695.148',
        'Exceso = $4.000.000 − $3.695.148 = $304.852',
        'AFP = 10% × $3.695.148 ≈ $369.515; salud 7% ≈ $258.660',
        'Cesantía 0,6% × $4.000.000 = $24.000 (bajo el tope de 135,2 UF)',
      ],
      result:
        'Cotizaciones topadas: AFP $369.515, salud $258.660 y cesantía $24.000; $304.852 del sueldo no cotiza.',
    },
  },
  'sueldo-casa-particular': {
    summary:
      'Determina el sueldo mínimo de una trabajadora de casa particular según modalidad y jornada, descuenta AFP, salud e impuesto para estimar el líquido y suma los aportes propios del empleador.',
    calculationSteps: [
      'Puertas adentro: mínimo legal = ingreso mínimo mensual íntegro. Puertas afuera: si la jornada es de 30 horas o menos, IMM × horas / 42; si es mayor, IMM íntegro.',
      'Si no se informa sueldo pactado, calcula con el mínimo legal; si se informa y es menor, muestra la diferencia.',
      'Descuenta a la trabajadora 10% de AFP más la comisión, 7% de salud e impuesto único si corresponde; no aporta al seguro de cesantía.',
      'Suma los aportes del empleador: 1,11% indemnización a todo evento, 3% seguro de cesantía, cotización de la reforma de pensiones vigente (con SIS incluido desde agosto de 2026) y 0,95% de accidentes del trabajo.',
      'Muestra el pago sustitutivo del desahucio sin aviso: la última remuneración mensual.',
    ],
    assumptions: [
      'La alimentación y la habitación son de cargo del empleador y no se descuentan del sueldo (art. 151 del Código del Trabajo).',
      'Salud se calcula con el 7% legal; los topes imponibles son 90 UF (AFP, salud y 1,11%) y 135,2 UF (cesantía).',
      'La relación laboral tiene menos de 11 años, plazo durante el cual corresponde el aporte de 1,11%.',
    ],
    limitations: [
      'No incluye planes de isapre sobre el 7%, horas extraordinarias, mínimos especiales (menores de 18 o mayores de 65) ni zona extrema.',
      'No calcula vacaciones pendientes ni el saldo acumulado de la indemnización a todo evento, que depende de la rentabilidad en la AFP.',
      'El seguro de accidentes se estima con la tasa de 0,95% informada por la Dirección del Trabajo.',
    ],
    workedExample: {
      title: 'Ejemplo: puertas adentro con el sueldo mínimo, AFP Uno, octubre de 2026',
      inputs: ['Modalidad: puertas adentro', 'Sueldo bruto: $553.553', 'AFP: Uno (10,46%)'],
      development: [
        'Descuentos: AFP $57.902 + salud $38.749 = $96.651; sin impuesto.',
        'Líquido: $553.553 − $96.651 = $456.902.',
        'Empleador: 1,11% $6.144 + cesantía 3% $16.607 + reforma 3,5% $19.374 + accidentes 0,95% $5.259 = $47.384.',
      ],
      result: 'Líquido $456.902; costo mensual para el empleador $600.937.',
    },
  },
  'puntaje-nem-ranking': {
    summary:
      'Promedia tus notas de 1° a 4° medio a dos decimales, convierte ese promedio a puntaje de 100 a 1.000 con la tabla oficial del DEMRE 2027 según tu grupo (A, B o C) y estima el puntaje ranking por nivel con los datos históricos de tu colegio (o usa el NEM como estimación conservadora).',
    calculationSteps: [
      'Calcula el promedio aritmético de los promedios anuales de 1° a 4° medio ingresados y lo aproxima a dos decimales. Si escribes tu promedio final, usa ese.',
      'Busca ese promedio en la tabla oficial de transformación NEM del Proceso de Admisión 2027 para el grupo A, B o C.',
      'Si ingresas el promedio (PROM) y el máximo (MAX) de las tres generaciones anteriores de tu colegio, calcula el ranking de cada nivel con Ri = PROM + (NEM − PROM)(1000 − PROM)/(MAX − PROM) y promedia los niveles.',
      'Si no ingresas los datos del colegio, asigna ranking = NEM como estimación conservadora.',
    ],
    assumptions: [
      'El estudiante cursó enseñanza media en la modalidad seleccionada (Grupo A, B o C).',
      'En cada nivel el puntaje ranking es igual o mayor que el puntaje NEM de ese nivel según las reglas del DEMRE.',
    ],
    limitations: [
      'El promedio y el máximo histórico de cada establecimiento no son públicos en una tabla general: el puntaje ranking oficial lo informa el DEMRE.',
      'El Nuevo Ranking rige desde el Proceso de Admisión 2028; esta calculadora usa las reglas de la Admisión 2027.',
    ],
    workedExample: {
      title: 'Ejemplo: promedios 6,2 / 6,3 / 6,3 / 6,3 en Grupo A',
      inputs: [
        'Modalidad: Grupo A (Científico-Humanista diurno)',
        'Promedios 1° a 4° medio: 6,2; 6,3; 6,3; 6,3',
      ],
      development: [
        'Promedio exacto = (6,2 + 6,3 + 6,3 + 6,3) ÷ 4 = 6,275 → 6,28',
        'Tabla NEM 2027 Grupo A para 6,28 = 793 puntos',
      ],
      result: 'Promedio NEM 6,28; puntaje NEM 793 puntos; ranking conservador 793 puntos.',
    },
  },
  'semana-corrida': {
    summary:
      'Calcula la remuneración por los días domingo y festivos (art. 45 del Código del Trabajo) dividiendo la remuneración variable devengada en la semana por los días que el trabajador legalmente debió laborar y multiplicando ese promedio diario por los domingos y festivos de la semana.',
    calculationSteps: [
      'Toma únicamente la remuneración variable devengada día a día en la semana (comisiones, trato), sin el sueldo base ni pagos extraordinarios.',
      'Divide ese monto por el número de días que legalmente debió trabajar en la semana (1 a 6).',
      'Multiplica el promedio diario por la cantidad de domingos y festivos de esa semana y redondea al peso.',
    ],
    assumptions: [
      'Las remuneraciones ingresadas corresponden a remuneraciones variables principales y ordinarias que se devengan diariamente.',
      'No se incluyen gratificaciones, aguinaldos ni bonificaciones extraordinarias.',
    ],
    limitations: [
      'Es una estimación por semana devengada; si en el mes las comisiones varían semana a semana, debe calcularse cada semana por separado.',
    ],
    workedExample: {
      title: 'Ejemplo: $100.000 en comisiones en 5 días con 1 domingo',
      inputs: [
        'Variable semanal: $100.000',
        'Días que debió trabajar: 5',
        'Domingos y festivos: 1',
      ],
      development: [
        'Promedio diario = $100.000 ÷ 5 = $20.000',
        'Semana corrida = $20.000 × 1 = $20.000',
      ],
      result: 'Semana corrida: $20.000 (total variable + semana corrida: $120.000).',
    },
  },
  ipc: {
    summary:
      'Calcula la variación porcentual del IPC entre dos meses y reajusta un monto en pesos utilizando el cuociente entre los índices generales de la serie mensual oficial del INE (base anual 2023 = 100).',
    calculationSteps: [
      'Obtiene el índice general del IPC del mes inicial y del mes final desde la serie oficial del INE (base 2023 = 100).',
      'Calcula el factor de reajuste como IPC final ÷ IPC inicial.',
      'Obtiene la variación porcentual como (IPC final ÷ IPC inicial − 1) × 100 (mostrada a 1 decimal según convención INE y con 2 decimales).',
      'Multiplica el monto original por el factor de reajuste y redondea al peso.',
    ],
    assumptions: [
      'Para incluir la variación del primer mes del período, el mes inicial seleccionado corresponde al mes inmediatamente anterior (criterio de la Calculadora IPC del INE).',
    ],
    limitations: ['Cubre los meses publicados en la serie oficial base anual 2023 = 100 del INE.'],
    workedExample: {
      title: 'Ejemplo: reajustar $100.000 en 12 meses (septiembre 2025 a septiembre 2026)',
      inputs: [
        'Monto: $100.000',
        'Mes inicial: septiembre 2025 (109,14)',
        'Mes final: septiembre 2026 (113,59)',
      ],
      development: [
        'Factor = 113,59 ÷ 109,14 = 1,040773',
        'Variación = (1,040773 − 1) × 100 = 4,1% (4,08% exacta)',
        'Monto reajustado = $100.000 × 1,040773 = $104.077',
      ],
      result: 'Variación IPC: 4,1%; monto reajustado: $104.077.',
    },
  },
  'dias-administrativos': {
    summary:
      'Estima el saldo de permisos por motivos particulares con goce de remuneraciones: DFL 29 (texto refundido de la Ley 18.834), arts. 108 y 109, y Ley 18.883, arts. 107 y 108, para funcionarios municipales.',
    calculationSteps: [
      'Convierte el uso a unidades enteras de medio día: días completos × 2 + cantidad de medios días.',
      'Resta el uso al cupo anual expresado en medios días y limita el saldo mínimo a cero. Divide por 2 para mostrar días, sin redondeos.',
      'Si hay solicitud, verifica si cabe en el saldo y proyecta lo que quedaría, con mínimo cero. Si el uso ya excede el cupo, advierte la inconsistencia.',
    ],
    assumptions: [
      'Todo el uso ingresado corresponde al mismo año calendario y al permiso regulado por estas normas.',
    ],
    limitations: [
      'El saldo es orientativo: la autoridad competente puede conceder o denegar el permiso. No sustituye el registro de personal.',
      'No determina qué estatuto te rige ni contempla feriado legal, permisos especiales o sin goce. No calcula prorrateos ni incorpora saldos de otros años.',
    ],
    workedExample: {
      title: 'Dos días completos y tres medios días usados',
      inputs: [
        'Días completos usados: 2',
        'Cantidad de medios días usados: 3',
        'Solicitud: 2 días',
      ],
      development: [
        'Uso: (2 × 2 + 3) ÷ 2 = 3,5 días.',
        'Saldo: 6 − 3,5 = 2,5 días. La solicitud de 2 días cabe en el saldo.',
      ],
      result: 'Quedarían 0,5 días si la autoridad autoriza la solicitud.',
    },
  },
  'dias-habiles': {
    summary:
      'Cuenta los días hábiles entre dos fechas o proyecta el día de vencimiento al sumar un plazo en días hábiles, aplicando el cómputo administrativo (Ley 19.880 art. 25: inhábiles sábados, domingos y festivos) o judicial (CPC arts. 59 y 66: inhábiles solo domingos y festivos).',
    calculationSteps: [
      'Comienza el cómputo el día siguiente a la fecha de inicio (art. 25 de la Ley 19.880).',
      'Recorre cada día calendario descontando domingos, feriados nacionales de src/lib/feriados.ts y, si el cómputo es administrativo, también los sábados.',
      'En modo contar entre fechas, suma los días hábiles hasta la fecha de término inclusive.',
      'En modo sumar días, avanza hasta completar los N días hábiles e informa la fecha exacta de vencimiento.',
    ],
    assumptions: ['Se consideran los feriados nacionales de Chile para 2026 y 2027.'],
    limitations: [
      'No incluye feriados regionales ni suspensiones especiales decretadas por un tribunal.',
      'Los feriados móviles de 2027 marcados como pendientes en el calendario se advierten expresamente en el resultado.',
    ],
    workedExample: {
      title: 'Ejemplo: contar días hábiles administrativos en la semana de Fiestas Patrias 2026',
      inputs: ['Inicio: 2026-09-14', 'Término: 2026-09-21', 'Sábados hábiles: No'],
      development: [
        'Días evaluados (15 al 21 de septiembre): martes 15, miércoles 16 y jueves 17 son hábiles (3)',
        'Viernes 18 y sábado 19 son feriados; domingo 20 es inhábil; lunes 21 es hábil (+1)',
      ],
      result: '4 días hábiles (de 7 días corridos).',
    },
  },
  'credito-consumo': {
    summary:
      'Calcula la cuota mensual fija con el sistema de amortización francés, el costo total del crédito y compara la tasa anual nominal (mensual × 12) con la Tasa Máxima Convencional (TMC) vigente publicada por la CMF para el tramo en UF.',
    calculationSteps: [
      'Calcula la cuota mensual constante con C = P × i ÷ (1 − (1 + i)^−n), donde i es la tasa mensual en tanto por uno y n el plazo en meses.',
      'Obtiene el total pagado en cuotas (C × n), los intereses totales (C × n − P) y el costo total sumando los gastos operacionales.',
      'Convierte el monto del crédito a UF y ubica el tramo de la TMC vigente del certificado CMF (≤50 UF, 50–200 UF, 200–5.000 UF o >5.000 UF).',
      'Compara la tasa anual nominal lineal (tasa mensual × 12) con la TMC anual del tramo.',
    ],
    assumptions: [
      'Crédito en pesos no reajustable con cuotas mensuales iguales y vencidas.',
      'Se utiliza el último certificado de la CMF registrado en el repositorio y la UF vigente.',
    ],
    limitations: [
      'La tasa anual nominal mostrada sigue la convención lineal de la Ley 18.010 y no corresponde a la Carga Anual Equivalente de la Ley 20.555.',
      'No incluye seguros optativos ni impuesto de timbres y estampillas si no los sumas en gastos operacionales.',
    ],
    workedExample: {
      title: 'Ejemplo: $1.000.000 a 12 meses con tasa mensual de 1,5%',
      inputs: ['Monto: $1.000.000', 'Tasa mensual: 1,5% (18% anual nominal)', 'Plazo: 12 meses'],
      development: [
        'Cuota francesa = 1.000.000 × 0,015 ÷ (1 − 1,015^−12) = $91.680',
        'Total en cuotas = $91.680 × 12 = $1.100.160 (intereses: $100.160)',
        'Monto ≈ 24,2 UF (tramo ≤50 UF, TMC 41,02% anual): 18% está bajo el máximo legal',
      ],
      result: 'Cuota mensual: $91.680; costo total: $1.100.160; dentro del límite TMC.',
    },
  },
  'interes-compuesto': {
    summary:
      'Calcula el valor futuro de un capital inicial más aportes periódicos bajo capitalización compuesta mensual, trimestral, semestral o anual.',
    calculationSteps: [
      'Convierte la tasa anual nominal a tasa por período de capitalización: i = (tasa anual ÷ 100) ÷ m, con N = m × años períodos.',
      'Agrupa el aporte mensual según la frecuencia de capitalización: A = aporte mensual × (12 ÷ m).',
      'Aplica VF = C₀ × (1 + i)^N + A × ((1 + i)^N − 1) ÷ i y separa el total aportado de la ganancia por intereses.',
    ],
    assumptions: [
      'Los aportes periódicos se realizan al final de cada período de capitalización y la tasa se mantiene constante.',
    ],
    limitations: [
      'Es un cálculo matemático referencial: no descuenta impuestos, inflación ni comisiones.',
    ],
    workedExample: {
      title: 'Ejemplo: $1.000.000 al 10% anual con capitalización anual por 2 años',
      inputs: [
        'Capital inicial: $1.000.000',
        'Tasa anual: 10%',
        'Plazo: 2 años, capitalización anual',
      ],
      development: [
        'VF = $1.000.000 × (1 + 0,10)² = $1.000.000 × 1,21 = $1.210.000',
        'Ganancia por intereses = $1.210.000 − $1.000.000 = $210.000',
      ],
      result: 'Monto final: $1.210.000; ganancia por intereses: $210.000 (21%).',
    },
  },
  'deposito-a-plazo': {
    summary:
      'Simula el retorno de un depósito a plazo fijo o renovable en pesos o UF prorrateando la tasa mensual (base 30 días) o anual (base 360 días) por los días del depósito.',
    calculationSteps: [
      'Determina la tasa efectiva del período: (tasa ÷ 100) × (días ÷ 30) si la tasa es mensual, o × (días ÷ 360) si es anual.',
      'Con k = 1 + renovaciones períodos, calcula el factor acumulado (1 + tasa efectiva)^k.',
      'Multiplica el monto inicial por el factor para obtener el monto final y los intereses ganados en pesos y en UF.',
    ],
    assumptions: [
      'En los depósitos renovables se mantiene la misma tasa y plazo en cada renovación.',
    ],
    limitations: [
      'Usa la tasa que ingresa el usuario según la oferta de su banco; no incluye impuestos ni variaciones futuras de la UF.',
    ],
    workedExample: {
      title: 'Ejemplo: $1.000.000 a 30 días con tasa mensual de 0,5%',
      inputs: ['Monto: $1.000.000 CLP', 'Tasa: 0,5% mensual', 'Plazo: 30 días, sin renovaciones'],
      development: [
        'Tasa efectiva del período = 0,5% × (30 ÷ 30) = 0,5%',
        'Intereses = $1.000.000 × 0,005 = $5.000',
      ],
      result: 'Intereses ganados: $5.000; monto final a recibir: $1.005.000.',
    },
  },

  'conversor-divisas': {
    summary:
      'Convierte entre USD o EUR y pesos chilenos usando el tipo de cambio observado del Banco Central (o su respaldo) que se muestra en la página.',
    calculationSteps: [
      'Toma el monto ingresado y la dirección (divisa→CLP o CLP→divisa).',
      'Aplica la tasa observada vigente para USD o EUR: la misma que muestra el bloque de valor en vivo; si no hay dato fresco, usa el snapshot de respaldo.',
      'Multiplica (a CLP) o divide (desde CLP) y redondea solo para presentar el resultado.',
    ],
    assumptions: [
      'La tasa aplicada es la del dólar o euro observado publicado por el Banco Central (series F073.TCO.PRE.Z.D y F072.CLP.EUR.N.O.D) o su fuente de respaldo.',
    ],
    limitations: [
      'Es referencial: no corresponde a la cotización de compra/venta de un banco o casa de cambio.',
      'No incluye comisiones, spreads ni impuestos de la operación cambiaria.',
    ],
  },
  'peso-argentino-clp': {
    summary:
      'Convierte entre pesos argentinos y pesos chilenos con el tipo de cambio nominal diario del Banco Central (serie F072.CLP.ARS.N.O.D), de carácter referencial.',
    calculationSteps: [
      'Obtiene la tasa CLP por 1 ARS del snapshot (o una tasa personalizada si se inyecta).',
      'Multiplica el monto en ARS para obtener CLP, o lo divide para la dirección inversa.',
      'Si la fuente es de respaldo o la observación supera 3 días hábiles, etiqueta el resultado como referencial de esa fecha, no como «hoy».',
    ],
    assumptions: ['La tasa corresponde a la serie F072.CLP.ARS.N.O.D del Banco Central de Chile.'],
    limitations: [
      'El valor del BCCh es referencial y puede diferir de la cotización de casas de cambio o bancos.',
      'No incluye comisiones ni spreads de la operación.',
    ],
  },
  'compras-internacionales': {
    summary:
      'Calcula los impuestos de una compra a distancia en el extranjero según Aduanas y el SII (Ley 21.713, vigente desde el 25-10-2025), separando lo que se paga en el checkout de plataformas inscritas (AliExpress, Temu, Shein, Amazon) versus lo que liquida Aduanas al llegar a Chile.',
    calculationSteps: [
      'Suma producto, flete y seguro para obtener el valor CIF en US$ y determina la inscripción SII según tienda o selección manual.',
      'Si el valor de los productos es hasta US$500: IVA de 19 % sobre CIF, exento de arancel (0 %). Si la tienda está inscrita en el SII se cobra en el checkout; si no, al ingresar a Chile.',
      'Si supera US$500: derecho ad valorem de 6 % sobre el CIF (0 % con trato preferencial por TLC y origen acreditado) y luego IVA de 19 % sobre CIF + derecho.',
      'Separa monto a pagar en checkout versus monto en Aduanas y convierte a pesos con el dólar observado del Banco Central.',
    ],
    assumptions: [
      'El umbral de US$500 se evalúa sobre el valor de los productos de la compra.',
      'En compras de hasta US$500 el IVA se aplica sobre producto + flete + seguro.',
      'La conversión a pesos usa el dólar observado del Banco Central como referencia.',
    ],
    limitations: [
      'No incluye impuestos adicionales por tipo de mercancía (alcoholes, tabaco, joyas, pirotecnia, vehículos) ni el recargo de 50 % a mercancías usadas.',
      'No incluye comisiones de desaduanamiento o gestión de Correos o couriers, que no son impuestos.',
      'El monto en pesos puede variar respecto del día en que Aduanas acepta la declaración de ingreso.',
      'El trato preferencial por TLC exige acreditar el origen del producto; la calculadora no lo verifica.',
    ],
  },
  'real-brasileno-clp': {
    summary:
      'Convierte entre reales brasileños y pesos chilenos con el tipo de cambio nominal diario del Banco Central (serie F072.CLP.BRL.N.O.D), de carácter referencial.',
    calculationSteps: [
      'Obtiene la tasa CLP por 1 BRL del snapshot diario (o una tasa personalizada si se inyecta).',
      'Multiplica el monto en BRL para obtener CLP (redondeo al peso), o divide los CLP por la tasa para la dirección inversa (2 decimales).',
      'Si la fuente es de respaldo o la observación supera 3 días hábiles, etiqueta el resultado como referencial de esa fecha, no como «hoy».',
    ],
    assumptions: ['La tasa corresponde a la serie F072.CLP.BRL.N.O.D del Banco Central de Chile.'],
    limitations: [
      'El valor del BCCh es referencial y puede diferir de la cotización de casas de cambio, bancos o tarjetas.',
      'No incluye comisiones ni spreads de la operación.',
    ],
  },
  'sol-peruano-clp': {
    summary:
      'Convierte entre soles peruanos y pesos chilenos con el tipo de cambio nominal diario del Banco Central (serie F072.CLP.PEN.N.O.D), de carácter referencial.',
    calculationSteps: [
      'Obtiene la tasa CLP por 1 PEN del snapshot diario (o una tasa personalizada si se inyecta).',
      'Multiplica el monto en PEN para obtener CLP (redondeo al peso), o divide los CLP por la tasa para la dirección inversa (2 decimales).',
      'Si la fuente es de respaldo o la observación supera 3 días hábiles, etiqueta el resultado como referencial de esa fecha, no como «hoy».',
    ],
    assumptions: ['La tasa corresponde a la serie F072.CLP.PEN.N.O.D del Banco Central de Chile.'],
    limitations: [
      'El valor del BCCh es referencial y puede diferir de la cotización de casas de cambio, bancos o tarjetas.',
      'No incluye comisiones ni spreads de la operación.',
    ],
  },
  'peso-colombiano-clp': {
    summary:
      'Convierte entre pesos colombianos y pesos chilenos con el tipo de cambio nominal diario del Banco Central (serie F072.CLP.COP.N.O.D), de carácter referencial.',
    calculationSteps: [
      'Obtiene la tasa CLP por 1 COP del snapshot diario (o una tasa personalizada si se inyecta).',
      'Multiplica el monto en COP para obtener CLP (redondeo al peso), o divide los CLP por la tasa para la dirección inversa (2 decimales).',
      'Si la fuente es de respaldo o la observación supera 3 días hábiles, etiqueta el resultado como referencial de esa fecha, no como «hoy».',
    ],
    assumptions: ['La tasa corresponde a la serie F072.CLP.COP.N.O.D del Banco Central de Chile.'],
    limitations: [
      'El valor del BCCh es referencial y puede diferir de la cotización de casas de cambio, bancos o tarjetas.',
      'No incluye comisiones ni spreads de la operación.',
    ],
  },
  'peso-mexicano-clp': {
    summary:
      'Convierte entre pesos mexicanos y pesos chilenos con el tipo de cambio nominal diario del Banco Central (serie F072.CLP.MXN.N.O.D), de carácter referencial.',
    calculationSteps: [
      'Obtiene la tasa CLP por 1 MXN del snapshot diario (o una tasa personalizada si se inyecta).',
      'Multiplica el monto en MXN para obtener CLP (redondeo al peso), o divide los CLP por la tasa para la dirección inversa (2 decimales).',
      'Si la fuente es de respaldo o la observación supera 3 días hábiles, etiqueta el resultado como referencial de esa fecha, no como «hoy».',
    ],
    assumptions: ['La tasa corresponde a la serie F072.CLP.MXN.N.O.D del Banco Central de Chile.'],
    limitations: [
      'El valor del BCCh es referencial y puede diferir de la cotización de casas de cambio, bancos o tarjetas.',
      'No incluye comisiones ni spreads de la operación.',
    ],
  },
  'boliviano-clp': {
    summary:
      'Convierte entre bolivianos y pesos chilenos con el tipo de cambio nominal diario del Banco Central (serie F072.CLP.BOL.N.O.D), de carácter referencial.',
    calculationSteps: [
      'Obtiene la tasa CLP por 1 BOB del snapshot diario (o una tasa personalizada si se inyecta).',
      'Multiplica el monto en BOB para obtener CLP (redondeo al peso), o divide los CLP por la tasa para la dirección inversa (2 decimales).',
      'Si la fuente es de respaldo o la observación supera 3 días hábiles, etiqueta el resultado como referencial de esa fecha, no como «hoy».',
    ],
    assumptions: ['La tasa corresponde a la serie F072.CLP.BOL.N.O.D del Banco Central de Chile.'],
    limitations: [
      'El valor del BCCh es referencial y puede diferir de la cotización de casas de cambio, bancos o tarjetas.',
      'No incluye comisiones ni spreads de la operación.',
    ],
  },
  aguinaldo: {
    summary:
      'Estima el aguinaldo de Fiestas Patrias 2026, el de Navidad 2026 o el bono de escolaridad del sector público con los montos de la ley; el régimen de pensionados IPS se cita aparte (ChileAtiende).',
    calculationSteps: [
      'Selecciona el monto base del tipo elegido (Fiestas Patrias 2026, Navidad 2026 o escolaridad 2026) desde las constantes oficiales.',
      'Prorratea por los meses trabajados informados cuando corresponde.',
      'En Navidad, avisa de la diferencia si el servicio pagó antes con el monto anterior.',
    ],
    assumptions: [
      'Los montos provienen de la Ley 21.724: Fiestas Patrias y escolaridad con las cantidades de la Ley 21.806, y Navidad con las de la Ley 21.866.',
      'El cálculo asume el tramo 1 del sector público salvo que se indique lo contrario en la interfaz.',
    ],
    limitations: [
      'No determina elegibilidad individual ni el tramo exacto según remuneración líquida.',
      'Pensionados IPS tienen montos distintos publicados en ChileAtiende; esta estimadora no los calcula automáticamente.',
    ],
  },
  porcentaje: {
    summary:
      'Resuelve las operaciones de porcentaje de uso general: el X% de un monto, qué porcentaje es A de B, la variación porcentual entre dos valores y el precio final con descuento o aumento.',
    calculationSteps: [
      '«El X% de un monto»: multiplica el monto por el porcentaje dividido en 100.',
      '«Qué % es A de B»: divide A entre B y multiplica por 100.',
      '«Variación porcentual»: (valor nuevo − valor inicial) ÷ valor inicial × 100, con signo.',
      '«Precio con descuento»: precio × (1 − % ÷ 100); con segundo descuento se aplica en cadena, no se suma. «Precio con aumento»: precio × (1 + % ÷ 100).',
    ],
    assumptions: [
      'Los montos se redondean a peso entero (CLP) y los porcentajes se muestran con un decimal.',
      'En descuento, los porcentajes se acotan al rango 0–100%.',
    ],
    limitations: [
      'Es aritmética de porcentajes: no verifica si el precio base de una oferta es real ni histórico (SERNAC exige informar precio anterior y rebajado).',
    ],
    workedExample: {
      title: 'Ejemplo: $99.990 con 30% de descuento',
      inputs: ['Valor A: $99.990', 'Porcentaje: 30%'],
      development: [
        'Descuento = $99.990 × 0,30 = $29.997',
        'Precio final = $99.990 − $29.997 = $69.993',
      ],
      result: 'Precio final: $69.993; ahorro: $29.997 (descuento efectivo 30%).',
    },
  },
  'validador-rut': {
    summary:
      'Valida un RUT chileno y calcula su dígito verificador con el algoritmo módulo 11, el mismo que usa el Registro Civil para el rol único nacional.',
    calculationSteps: [
      'Normaliza la entrada quitando puntos, espacios y pasando el dígito final a mayúscula; el guion es opcional.',
      'Multiplica cada dígito del cuerpo, de derecha a izquierda, por factores cíclicos del 2 al 7 y suma los productos.',
      'Calcula el dígito esperado como 11 menos el resto de la suma dividida por 11; un resultado de 11 corresponde a 0 y 10 corresponde a K.',
      'Compara el dígito esperado con el ingresado y devuelve el RUT con formato estándar (puntos de miles y guion).',
    ],
    assumptions: [
      'El cuerpo del RUT tiene entre 1 y 8 dígitos, el rango del tipo RUT del esquema de facturación electrónica del SII.',
    ],
    limitations: [
      'Valida solo la regla matemática del dígito verificador: no consulta el Registro Civil ni confirma que el RUT exista o esté vigente.',
    ],
    workedExample: {
      title: 'Ejemplo: RUT 12.345.678-5',
      inputs: ['Entrada: 12.345.678-5'],
      development: [
        'Productos con factores 2–7 desde la derecha: 8×2 + 7×3 + 6×4 + 5×5 + 4×6 + 3×7 + 2×2 + 1×3 = 16 + 21 + 24 + 25 + 24 + 21 + 4 + 3 = 138',
        '138 dividido por 11 tiene resto 6, por lo que el dígito esperado es 11 − 6 = 5.',
      ],
      result:
        'El dígito que corresponde al cuerpo 12345678 es 5: el RUT ingresado es válido y se muestra como 12.345.678-5.',
    },
  },
  'sueldo-docente': {
    summary:
      'Reconstruye la liquidación mensual de un profesional de la educación en Carrera Docente con los valores legales vigentes desde junio de 2026 (Ley 21.806): RBMN por nivel, asignación de experiencia por bienios, asignación de tramo, BRP y alumnos prioritarios; luego descuenta AFP, salud, cesantía e impuesto.',
    calculationSteps: [
      'Calcula la RBMN multiplicando el valor de la hora cronológica ($19.992 básica, $21.034 media) por las horas contratadas en cada nivel.',
      'Suma la asignación de experiencia: 3,38% de la RBMN el primer bienio y 3,33% por cada bienio adicional, tope 50%.',
      'Para docentes con tramo, agrega la asignación de tramo: componente de experiencia (misma fórmula) + progresión (máximo del tramo prorrateado por horas/44 y bienios/15) + componente fijo en Avanzado y Expertos.',
      'Aplica la BRP por título y mención con tope de 30 horas semanales.',
      'Si corresponde, suma la asignación por alta concentración de alumnos prioritarios (20% del tramo + monto fijo, o 10% en rural 45–60%).',
      'Descuenta AFP (10% + comisión), salud (7% o plan Isapre), seguro de cesantía e Impuesto Único de Segunda Categoría sobre el total de haberes.',
    ],
    assumptions: [
      'Mes completo de remuneración, sin licencias ni días sin goce.',
      'Los bienios ingresados están reconocidos por el sostenedor y el tramo es el asignado en el último proceso de reconocimiento.',
      'La asignación de experiencia por bienios (art. 48) solo corre para municipal/SLEP; a docentes de particulares subvencionados el art. 84 les extiende solo tramo, alumnos prioritarios y BRP.',
      'La mención BRP solo se paga junto con el componente por título.',
      'El escenario "80% o más, tramo Avanzado/Experto" se trata como "60% o más" si el tramo es inferior.',
      'La suma de horas se topa en 44, el máximo legal con un mismo empleador.',
    ],
    limitations: [
      'No incluye asignación de responsabilidad directiva, zona extrema, ruralidad por decreto, bonos locales, asignación familiar, UMP, horas extraordinarias ni retroactivos.',
      'No considera las reglas de permanencia y profundización que pueden suspender el tramo o reducir su componente fijo (arts. 19 F y 19 P del Estatuto Docente).',
      'Es una referencia con valores legales publicados: la liquidación real puede incluir conceptos del sostenedor no contemplados.',
    ],
    workedExample: {
      title: 'Ejemplo: 20 h básica + 24 h media, 3 bienios, tramo Avanzado, BRP completa',
      inputs: [
        'Horas básica: 20',
        'Horas media: 24',
        'Bienios: 3',
        'Tramo: Avanzado',
        'BRP: título y mención',
      ],
      development: [
        'RBMN = 20 × $19.992 + 24 × $21.034 = $904.656',
        'Experiencia (asignación + tramo) = 10,04% × $904.656 = $90.827 cada una',
        'Progresión = $131.142 × 3/15 = $26.228; componente fijo Avanzado = $136.111',
        'BRP = $351.263 + $117.091 (tope 30 h alcanzado)',
        'Total haberes = $1.717.003; con Fonasa y AFP Habitat, descuentos ≈ $331.099 (sin AFC)',
      ],
      result:
        'Sueldo líquido estimado ≈ $1.385.904 (líquido depende de la UTM del mes por el impuesto).',
    },
  },
  'calculadora-fechas': {
    summary: 'Calcula diferencias de días calendario en UTC y las descompone en años, meses y días reales; también suma o resta días a una fecha.',
    calculationSteps: ['Normaliza fechas ISO a medianoche UTC.', 'Cuenta días corridos sin incluir el día inicial y entrega además el total inclusivo.', 'Avanza meses calendario completos y luego días restantes.'],
    assumptions: ['Calendario gregoriano; el cómputo principal excluye el día inicial.'],
    limitations: ['No aplica feriados ni reglas especiales administrativas o judiciales.'],
    workedExample: { title: 'Ejemplo: 1-01 a 2-03-2027', inputs: ['Inicio: 2027-01-01', 'Fin: 2027-03-02'], development: ['Diferencia directa: 60 días', 'Calendario: 2 meses y 1 día'], result: '60 días sin incluir inicio; 61 contando ambas fechas.' },
  },
  'calculadora-horas': {
    summary: 'Suma duraciones y calcula tiempo trabajado neto entre entrada y salida descontando descanso; si la salida es menor o igual, asume día siguiente.',
    calculationSteps: ['Convierte HH:MM a minutos desde medianoche.', 'Suma 1.440 minutos si cruza medianoche.', 'Resta descanso y transforma a horas decimales y HH:MM.'],
    assumptions: ['Formato 24 horas; el descanso se descuenta según lo ingrese el usuario.'],
    limitations: ['No determina horas extraordinarias ni su pago legal.'],
    workedExample: { title: 'Ejemplo: 08:30 a 18:00 con 60 min', inputs: ['Entrada: 08:30', 'Salida: 18:00', 'Descanso: 60'], development: ['570 − 60 = 510 minutos'], result: '8 horas 30 minutos, equivalente a 8,5 horas.' },
  },
  imc: {
    summary: 'Calcula IMC adulto como peso dividido por estatura en metros al cuadrado y clasifica con rangos OMS.',
    calculationSteps: ['Convierte centímetros a metros.', 'IMC = peso ÷ estatura², redondeado a un decimal.', 'Clasifica <18,5; 18,5–24,9; 25–29,9; ≥30.'],
    assumptions: ['Referencia poblacional para adultos.'],
    limitations: ['No es diagnóstico ni aplica directamente a menores, embarazo o atletas.'],
    workedExample: { title: 'Ejemplo: 70 kg y 170 cm', inputs: ['Peso: 70 kg', 'Estatura: 170 cm'], development: ['70 ÷ 1,70² = 24,2'], result: 'IMC 24,2, rango saludable OMS.' },
  },
  descuentos: {
    summary:
      'Calcula precio final, ahorro y descuento efectivo real en ofertas con porcentaje simple o sucesivo, 2x1, 3x2, segunda unidad con descuento y comparación de envases por kilo, litro o unidad (PPUM, Decreto Supremo N° 38/2024).',
    calculationSteps: [
      'En porcentaje: aplica primer descuento y, si existe, el segundo sobre el precio ya rebajado (no se suman).',
      'En 2x1 (50% real), 3x2 (33,33% real) o 2ª unidad con % (mitad del % sobre el par): calcula total del pack y precio efectivo por unidad.',
      'En PPUM: normaliza ambos envases a precio por kilo, litro o unidad y determina cuál conviene más y el ahorro porcentual.',
    ],
    assumptions: [
      'Porcentajes acotados a 0–100%; montos en CLP redondeados al peso entero.',
      'En PPUM las unidades de ambos envases comparten la misma magnitud (masa, volumen o unidades).',
    ],
    limitations: [
      'No verifica si el precio de referencia informado por la tienda fue inflado antes de la oferta.',
    ],
    workedExample: {
      title: 'Ejemplo: oferta 3x2 en producto de $3.000',
      inputs: ['Modo: 3x2', 'Precio unitario: $3.000'],
      development: ['Total pack 3 unidades: $6.000', 'Precio efectivo por unidad: $2.000 (33,33% ahorro)'],
      result: 'Pagas $6.000 por 3 unidades y ahorras $3.000.',
    },
  },
  'notas-porcentajes': {
    summary: 'Calcula promedio ponderado multiplicando notas por porcentajes y estima la nota necesaria en la parte pendiente.',
    calculationSteps: [
      'Multiplica cada nota por su porcentaje y suma los resultados.',
      'Divide por la suma de los porcentajes que ya tienen nota.',
      'Si suman más de 100%, reparte el peso en proporción y avisa cuánto sobra.',
      'Si falta porcentaje, calcula la nota necesaria para tu meta en lo que queda.',
      'Una nota sin porcentaje no entra en el promedio hasta que lo escribas.',
    ],
    assumptions: ['Escala chilena 1,0 a 7,0 y ponderaciones del establecimiento.'],
    limitations: ['El reglamento puede exigir mínimos o redondeos específicos.'],
    workedExample: { title: 'Ejemplo: 5,0 al 40% y 6,0 al 60%', inputs: ['5,0 × 40%', '6,0 × 60%'], development: ['(200 + 360) ÷ 100 = 5,6'], result: 'Promedio ponderado 5,6.' },
  },
  'costo-tag': {
    summary:
      'Calcula tu presupuesto de autopistas concesionadas con TAG según banda horaria MOP (TBFP 1x, TBP 2x, TS 3x), estima el Pago Tardío de Transacciones (PTT 2x en pasastesintag.cl, vigente desde 01-07-2025) y proyecta la multa Art. 114 de la Ley de Tránsito (1 UTM por día sin regularizar).',
    calculationSteps: [
      'Aplica el factor de banda horaria sobre la tarifa base del pórtico (1x normal, 2x punta o 3x saturación).',
      'Si circulas sin TAG y regularizas en días 11 a 30 vía PTT, multiplica los tránsitos por el factor PTT (2,0 por defecto en autopistas urbanas MOP).',
      'Si superas los 30 días sin regularizar, agrega la estimación de multa Art. 114 equivalente a 1 UTM por cada día calendario transitado.',
      'Suma cargo fijo mensual y otros cargos para obtener el gasto mensual y la proyección anual.',
    ],
    assumptions: [
      'El usuario ingresa la tarifa base vigente del pórtico según el tarifario 2026 del MOP o su concesionaria.',
      'El factor PTT urbano estándar es 2,0 para vehículos livianos (editable para otros contratos o categorías).',
    ],
    limitations: [
      'No consulta deudas por patente ni verifica horarios exactos por pórtico y sentido.',
      'La multa efectiva la determina el Juzgado de Policía Local y puede convivir con la cobranza contractual de la autopista.',
    ],
    workedExample: {
      title: 'Ejemplo: 10 pórticos de $500 base en hora punta (2x) sin TAG regularizado vía PTT',
      inputs: ['Tarifa base: $500', 'Banda: Punta (2x)', 'Pasadas: 10', 'Modalidad: Sin TAG PTT (2x)'],
      development: [
        'Tarifa con banda horaria: $500 × 2 = $1.000 por pasada',
        'Costo con TAG: 10 × $1.000 = $10.000',
        'Pago Tardío PTT (2x): $10.000 × 2 = $20.000 (recargo $10.000)',
      ],
      result: 'Total PTT a regularizar en pasastesintag.cl: $20.000.',
    },
  },
  'calculadora-cuotas-tarjeta-credito': {
    summary:
      'Simula el costo real de comprar en cuotas con tarjeta de crédito en Chile (sistema francés de cuota fija), sumando intereses, comisiones mensuales, Impuesto de Timbres y Estampillas (DL 3.475) y calculando Costo Total del Crédito (CTC) y CAE anual aproximada.',
    calculationSteps: [
      'Aplica fórmula de cuota fija francesa C = M × i ÷ (1 − (1 + i)^−n), o M ÷ n si es 0% (cuotas sin interés).',
      'Calcula el Impuesto de Timbres y Estampillas (DL 3.475 art. 1° N° 3): min(0,066% × cuotas, 0,8%) para compras de 2 o más cuotas.',
      'Suma intereses totales, comisiones mensuales imputables e Impuesto de Timbres para obtener el CTC y el sobreprecio.',
      'Resuelve la tasa interna de retorno (TIR mensual) por bisección y la anualiza (× 12) como CAE aproximada.',
    ],
    assumptions: [
      'Cuotas iguales y vencimientos mensuales regulares sin períodos de gracia ni desfase inicial.',
      'El Impuesto de Timbres se liquida al inicio de la operación (primer estado de cuenta).',
    ],
    limitations: [
      'No incluye seguros voluntarios (desgravamen o cesantía), avances en efectivo ni variación de comisiones expresadas en UF.',
      'La CAE entregada es una aproximación referencial; contrasta siempre con tu estado de cuenta y la Tasa Máxima Convencional (TMC) de la CMF.',
    ],
    workedExample: {
      title: 'Ejemplo: $1.000.000 en 12 cuotas al 2% mensual con Impuesto de Timbres',
      inputs: ['Monto: $1.000.000', 'Cuotas: 12', 'Tasa mensual: 2%', 'Comisión: $0', 'Timbres: Sí'],
      development: [
        'Cuota mensual: $94.560; intereses totales: $134.720',
        'Impuesto de Timbres (12 × 0,066% = 0,792%): $7.920',
        'Costo Total del Crédito (CTC): $1.142.640',
      ],
      result: 'Cuota mensual $94.560 y CTC $1.142.640 (sobreprecio $142.640).',
    },
  },
  'calculadora-transferencia-auto-usado': {
    summary:
      'Calcula el costo total de transferir un vehículo usado en Chile: impuesto municipal del 1,5% sobre el mayor valor entre precio de venta y tasación fiscal SII (DL 3.063 art. 41 N° 7), inscripción RVM ($39.240) y contrato según modalidad.',
    calculationSteps: [
      'Determina la base imponible = máx(precio de compraventa, tasación fiscal SII).',
      'Calcula impuesto municipal de transferencia = 1,5% × base imponible.',
      'Suma arancel de inscripción en Registro de Vehículos Motorizados ($39.240 según D.E. N° 690/2026, editable).',
      'Agrega declaración consensual ante Registro Civil ($9.610 oficial) o la tarifa de notaría / plataforma digital ingresada.',
    ],
    assumptions: [
      'Aranceles Registro Civil vigentes conforme al Decreto Exento N° 690/2026 publicado el 25-03-2026.',
      'El Certificado de Anotaciones Vigentes ($1.560) se muestra por separado como referencia previa recomendada.',
    ],
    limitations: [
      'En modalidad notaría o digital, los honorarios comerciales son libres y deben ser ingresados por el usuario.',
      'No incluye deudas previas del vehículo (multas de tránsito, TAG impago ni permiso de circulación atrasado).',
    ],
    workedExample: {
      title: 'Ejemplo: compra de $10.000.000 con tasación SII de $8.500.000 en Registro Civil',
      inputs: ['Precio: $10.000.000', 'Tasación SII: $8.500.000', 'Modalidad: Registro Civil'],
      development: [
        'Base imponible: $10.000.000 (mayor valor)',
        'Impuesto 1,5%: $150.000',
        'Inscripción RVM ($39.240) + Declaración consensual ($9.610) = $48.850',
      ],
      result: 'Costo total estimado de transferencia: $198.850.',
    },
  },
  'calculadora-costo-mensual-auto': {
    summary:
      'Integra en un presupuesto mensual y anual el costo operativo de mantener un auto en Chile: combustible según km y rendimiento, TAG/peajes, seguro automotriz y prorrateo en 12 meses de permiso de circulación, SOAP, revisión técnica y mantenciones.',
    calculationSteps: [
      'Litros mensuales = km mensuales ÷ rendimiento (km/l); combustible mensual = litros × precio por litro.',
      'Prorrateo anual a mensual = (permiso de circulación + SOAP + revisión técnica + mantenciones) ÷ 12.',
      'Total mensual = combustible + TAG/peajes + seguro mensual + prorrateo anual; total anual = total mensual × 12.',
      'Costo por kilómetro = total mensual ÷ km mensuales (cuando km > 0).',
    ],
    assumptions: [
      'El rendimiento y el precio del combustible ingresados representan el promedio mensual del usuario.',
      'Los pagos anuales se distribuyen linealmente en 12 cuotas iguales para presupuesto.',
    ],
    limitations: [
      'No incluye cuota de crédito automotriz, depreciación del vehículo, estacionamiento ni deducibles de siniestros.',
    ],
    workedExample: {
      title: 'Ejemplo: 1.000 km/mes, 12 km/l, bencina $1.350, seguro $45.000 y gastos anuales',
      inputs: ['1.000 km/mes', '12 km/l', 'Combustible $1.350/l', 'TAG $30.000', 'Seguro $45.000', 'Anuales $566.500'],
      development: [
        'Combustible: 83,3 l × $1.350 = $112.500',
        'Prorrateo anual: $566.500 ÷ 12 = $47.208',
        'Total mensual: $112.500 + $30.000 + $45.000 + $47.208 = $234.708',
      ],
      result: 'Costo mensual estimado: $234.708 ($235 por km; $2.816.500 al año).',
    },
  },
  'calculadora-arrendar-vs-comprar': {
    summary:
      'Compara en moneda real (UF constante) el costo financiero neto de arrendar versus comprar una vivienda con crédito hipotecario en Chile, considerando dividendo, intereses, gastos operacionales, contribuciones/mantención, patrimonio acumulado y año de equilibrio.',
    calculationSteps: [
      'Calcula pie, crédito a financiar en UF y dividendo mensual francés a la tasa anual real ingresada.',
      'Simula mes a mes el horizonte indicado separando intereses pagados (gasto) y amortización de capital (patrimonio).',
      'Costo neto de comprar = gastos operacionales + intereses en el horizonte + contribuciones/mantención.',
      'Costo total de arrendar = arriendo mensual (en UF constante) × meses del horizonte; determina ventaja neta y año de punto de equilibrio.',
    ],
    assumptions: [
      'Se trabaja en UF constante, lo que equivale a suponer que el arriendo se reajusta por IPC en línea con la UF.',
      'Gastos operacionales (2% por defecto) y contribuciones/mantención (1% anual por defecto) son editables.',
    ],
    limitations: [
      'No modela plusvalía futura de la propiedad ni el costo de oportunidad de invertir el pie en otros activos financieros.',
      'No incluye seguros de desgravamen e incendio/sismo ni comisiones de corretaje al comprar o vender.',
    ],
    workedExample: {
      title: 'Ejemplo: propiedad 3.500 UF, pie 20%, 4,5% a 25 años vs arriendo $600.000 a 10 años',
      inputs: ['Propiedad: 3.500 UF', 'Pie: 20% (700 UF)', 'Crédito: 2.800 UF al 4,5% a 25 años', 'Arriendo: $600.000/mes'],
      development: [
        'Dividendo base mensual: 15,56 UF',
        'En 10 años compara arriendos acumulados contra gastos operacionales + intereses + contribuciones/mantención.',
      ],
      result: 'Muestra dividendo en UF y CLP, patrimonio acumulado y año de equilibrio con la UF vigente.',
    },
  },
  'calculadora-nota-para-aprobar': {
    summary:
      'Calcula la nota exacta necesaria en el examen final en escala chilena 1,0 a 7,0 (Decreto 67/2018 Mineduc) según tu promedio de presentación, ponderación del examen y regla de redondeo (a la décima o exacto).',
    calculationSteps: [
      'Aporte de presentación = promedio de presentación × (1 − ponderación del examen).',
      'Umbral efectivo = nota meta − 0,05 si se redondea a la décima (ej. 3,95 → 4,0), o nota meta exacta.',
      'Nota necesaria = (umbral efectivo − aporte de presentación) ÷ ponderación del examen.',
      'Prueba las notas de 1,0 a 7,0 y elige la menor que cumple la meta. Si ni un 7,0 alcanza, o si basta un 1,0, lo dice.',
      'Calcula además qué necesitas para terminar con 4,0, 5,0 y 6,0.',
    ],
    assumptions: [
      'Escala nacional chilena de 1,0 a 7,0 con aprobación estándar en 4,0.',
      'El reglamento no exige nota mínima separada en el examen (salvo que tu ramo la establezca aparte).',
    ],
    limitations: [
      'Algunas universidades exigen nota mínima en el examen (ej. 3,0 o 3,5) o truncamiento en lugar de redondeo.',
    ],
    workedExample: {
      title: 'Ejemplo: presentación 3,8 con examen del 30% y redondeo a la décima',
      inputs: ['Presentación: 3,8', 'Examen: 30%', 'Meta: 4,0', 'Redondeo: a la décima'],
      development: ['Aporte presentación: 3,8 × 0,70 = 2,66', 'Meta efectiva: 3,95', '(3,95 − 2,66) ÷ 0,30 = 4,30'],
      result: 'Necesitas un 4,3 en el examen para aprobar con 4,0.',
    },
  },
  'calculadora-asado-chileno': {
    summary:
      'Estima cantidades de carne (sin hueso y equivalente con hueso +30%), embutidos, marraquetas/pan, carbón (en kg y bolsas de 2,5 kg) y presupuesto total y por adulto para un asado chileno.',
    calculationSteps: [
      'Multiplica adultos y niños por la ración por nivel de apetito (350 g, 450 g o 600 g por adulto; 180 g a 300 g por niño).',
      'Si incluye embutidos, suma longanizas/choripanes y marraquetas referenciales por persona.',
      'Calcula carbón estimado a razón de 1 kg por cada kilo total de proteína, convertido a bolsas de 2,5 kg.',
      'Estima el gasto en carne, embutidos (referencial 50% del precio/kg de carne) y extras, dividiendo por los adultos asistentes.',
    ],
    assumptions: [
      'Cortes con hueso requieren aproximadamente 30% más de peso bruto.',
      'La cuota por persona divide el costo total entre los adultos asistentes.',
    ],
    limitations: [
      'Los precios de carnes y extras varían según corte, fecha y comercio; ingresa tus valores reales para mayor precisión.',
    ],
    workedExample: {
      title: 'Ejemplo: asado normal para 6 adultos con choripanes a $12.000/kg',
      inputs: ['6 adultos, 0 niños', 'Apetito: normal con embutidos (350 g carne + 150 g embutidos)', 'Carne $12.000/kg'],
      development: ['Carne sin hueso: 2,1 kg (equiv. ~2,73 kg con hueso)', 'Embutidos: 0,9 kg (6 choripanes)', 'Carbón: 3 kg (2 bolsas de 2,5 kg)'],
      result: 'Presupuesto referencial de carnes/embutidos y cuota estimada por adulto.',
    },
  },
  'calculadora-dividir-cuenta': {
    summary:
      'Calcula la propina sugerida configurable (10% voluntario conforme a la Ley 20.918), aplica descuentos y gastos extra sin propina, y divide la cuenta entre los asistentes con opción de redondeo práctico en CLP.',
    calculationSteps: [
      'Base de propina = máx(0, subtotal − descuento).',
      'Propina = base de propina × porcentaje de propina ÷ 100 (0% si el usuario no deja propina).',
      'Total cuenta = base de propina + propina + gastos extra sin propina.',
      'Divide por personas y, si se elige redondeo a $100 o $500 hacia arriba, informa la cuota práctica y el excedente total.',
    ],
    assumptions: [
      'En Chile la propina sugerida del 10% es siempre voluntaria (Ley 20.918).',
      'Los gastos extra (despacho, estacionamiento) no llevan propina.',
    ],
    limitations: [
      'No separa consumos individuales distintos ni promociones por plato; asume división en partes iguales.',
    ],
    workedExample: {
      title: 'Ejemplo: cuenta de $60.000 con 10% de propina entre 4 personas',
      inputs: ['Subtotal: $60.000', 'Propina: 10%', 'Personas: 4', 'Redondeo: $100'],
      development: ['Propina 10%: $6.000', 'Total con propina: $66.000', '$66.000 ÷ 4 = $16.500 por persona'],
      result: 'Cada persona paga $16.500 (sin excedente de redondeo).',
    },
  },
  'bono-mujer-trabajadora': {
    ...OCEANO_AZUL_METHODOLOGIES['bono-mujer-trabajadora'],
  },
  'soap-2027': {
    ...OCEANO_AZUL_METHODOLOGIES['soap-2027'],
  },
  'calculadora-fracciones': {
    summary:
      'Opera dos fracciones (suma, resta, multiplicación o división) con aritmética entera exacta y simplifica el resultado por el máximo común divisor.',
    calculationSteps: [
      'Se pasa el signo de cada denominador al numerador para trabajar con denominadores positivos.',
      'Suma y resta: se usa el mínimo común múltiplo de los denominadores y se amplifica cada fracción.',
      'Multiplicación: numerador × numerador y denominador × denominador.',
      'División: se multiplica por la fracción inversa de la segunda.',
      'El resultado se simplifica dividiendo por el MCD y se expresa también como número mixto y decimal.',
    ],
    assumptions: ['Numeradores y denominadores enteros.', 'El decimal se muestra con hasta seis cifras.'],
    limitations: ['No acepta expresiones con más de dos fracciones ni números mixtos como entrada directa.'],
    workedExample: {
      title: 'Ejemplo: 1/2 + 1/3',
      inputs: ['Primera fracción: 1/2', 'Operación: suma', 'Segunda fracción: 1/3'],
      development: ['Mínimo común múltiplo: 6', '1/2 = 3/6 y 1/3 = 2/6', '3/6 + 2/6 = 5/6'],
      result: 'Resultado: 5/6 (0,833333).',
    },
  },
  'calculadora-regla-de-tres': {
    summary: 'Resuelve la cuarta proporcional de una regla de tres simple directa o inversa.',
    calculationSteps: [
      'Directa: si A corresponde a B, entonces X = B × C ÷ A.',
      'Inversa: si A corresponde a B, entonces X = A × B ÷ C.',
      'Se muestra la fórmula con los valores ingresados.',
    ],
    assumptions: ['Las magnitudes son proporcionales en todo el rango.'],
    limitations: ['No resuelve reglas de tres compuestas (más de dos magnitudes).'],
    workedExample: {
      title: 'Ejemplo: 3 kilos cuestan $1.500, ¿cuánto cuestan 5 kilos?',
      inputs: ['Tipo: directa', 'A = 3', 'B = 1.500', 'C = 5'],
      development: ['X = 1.500 × 5 ÷ 3'],
      result: 'X = $2.500.',
    },
  },
  'conversor-numeros-romanos': {
    summary:
      'Convierte entre números arábigos y romanos (1 a 3.999) con la notación sustractiva estándar y valida la escritura canónica.',
    calculationSteps: [
      'A romano: se restan sucesivamente los valores M, CM, D, CD, C, XC, L, XL, X, IX, V, IV e I.',
      'A arábigo: cada símbolo suma su valor, salvo que sea menor que el siguiente, en cuyo caso resta.',
      'El resultado se vuelve a convertir a romano; si no coincide con lo ingresado, la escritura no es válida.',
    ],
    assumptions: ['Se usan los siete símbolos clásicos sin rayas de multiplicación por mil.'],
    limitations: ['No convierte números mayores que 3.999 ni el cero.'],
    workedExample: {
      title: 'Ejemplo: 2026',
      inputs: ['Conversión: número a romano', 'Valor: 2026'],
      development: ['2026 = 1000 + 1000 + 10 + 10 + 5 + 1', 'M + M + X + X + V + I'],
      result: '2026 = MMXXVI.',
    },
  },
  'calculadora-btu-aire-acondicionado': {
    summary:
      'Dimensiona la capacidad de un aire acondicionado con la tabla por superficie de ENERGY STAR y sus ajustes por sol, ocupantes y cocina, más un escalado por altura de techo.',
    calculationSteps: [
      'Superficie en pies² = m² × 10,7639; se busca la capacidad base en la tabla de ENERGY STAR.',
      'Sol: +10 % si es muy soleado; −10 % si es muy sombreado.',
      'Se suman 600 BTU/h por cada persona sobre dos y 4.000 BTU/h si el equipo va en una cocina.',
      'Si el techo supera 2,44 m (8 pies), la capacidad se escala en proporción a la altura.',
      'Se sugiere el equipo comercial inmediatamente superior (9.000, 12.000, 18.000, 24.000 BTU/h…).',
    ],
    assumptions: ['Aislación y ventanas habituales en viviendas.', '1 kW = 3.412,14 BTU/h y 1 BTU/h = 0,252 frigorías/h.'],
    limitations: [
      'No reemplaza un cálculo de cargas térmicas para recintos con grandes ventanales, techos sin aislación o climas extremos.',
      'En Chile, si la habitación tiene orientación poniente o norte en Santiago o techo poco aislado, conviene elegir «Muy soleado» y, en el límite entre dos capacidades, optar por el equipo comercial siguiente.',
    ],
    workedExample: {
      title: 'Ejemplo: living de 35 m², techo de 2,7 m, muy soleado y 4 personas',
      inputs: ['Superficie: 35 m² (377 pies²)', 'Altura: 2,7 m', 'Sol: muy soleado', 'Personas: 4'],
      development: ['Base ENERGY STAR: 9.000 BTU/h', '+10 % de sol y +1.200 BTU/h por 2 personas extra', '× 2,7 ÷ 2,44 por altura de techo'],
      result: 'Capacidad calculada de 12.300 BTU/h: equipo sugerido de 18.000 BTU/h.',
    },
  },
  'calculadora-cemento-mortero': {
    summary:
      'Calcula sacos de cemento de 25 kg y volúmenes referenciales de arena, grava y agua para mezcla en obra según la dosificación por m³ publicada por Cementos Bío Bío.',
    calculationSteps: [
      'Volumen = largo × ancho × espesor (en metros).',
      'Volumen con merma = volumen × (1 + merma ÷ 100).',
      'Sacos de cemento = volumen con merma × sacos por m³ del elemento (8; 12,5; 14 o 17), redondeado hacia arriba.',
      'Arena, grava y agua se estiman con proporciones referenciales por m³.',
    ],
    assumptions: ['Sacos de 25 kg y áridos que cumplen NCh 163.', 'Exposición no agresiva.'],
    limitations: [
      'Las cantidades de arena, grava y agua son orientativas.',
      'Los elementos estructurales deben seguir la resistencia especificada por el proyectista (NCh 170).',
    ],
    workedExample: {
      title: 'Ejemplo: radier de 4 × 5 m y 10 cm',
      inputs: ['Elemento: radier (12,5 sacos/m³)', 'Largo 4 m, ancho 5 m, espesor 10 cm', 'Merma: 5 %'],
      development: ['Volumen: 4 × 5 × 0,10 = 2 m³', 'Con merma: 2,1 m³', '2,1 × 12,5 = 26,25 sacos'],
      result: 'Se necesitan 27 sacos de cemento de 25 kg.',
    },
  },
  'calculadora-ladrillos-m2': {
    summary:
      'Calcula ladrillos por m² de muro a soga con las medidas del ladrillo y la cantería, y estima el mortero mínimo de pega.',
    calculationSteps: [
      'Unidades por m² = 1 ÷ [(largo + cantería) × (alto + cantería)], con medidas en metros.',
      'Unidades netas = unidades por m² × superficie; se suma la merma y se redondea hacia arriba.',
      'Mortero mínimo por m² = espesor del muro − (unidades por m² × volumen del ladrillo).',
      'Hiladas por metro = 100 ÷ (alto + cantería en cm).',
    ],
    assumptions: ['Muro a soga (el espesor del muro es el ancho del ladrillo).'],
    limitations: [
      'El mortero calculado no incluye el que entra en las perforaciones del ladrillo ni las pérdidas de faena.',
      'No descuenta vanos: réstalos de la superficie.',
    ],
    workedExample: {
      title: 'Ejemplo: muro de 10 m² con ladrillo de 29 × 14 × 7,1 cm',
      inputs: ['Cantería: 1,5 cm', 'Merma: 5 %'],
      development: ['1 ÷ (0,305 × 0,086) = 38,1 ladrillos por m²', '38,1 × 10 = 381,3 → 382 netos', 'Con 5 % de merma: 401'],
      result: 'Se compran 401 ladrillos (39 por m² según la ficha del fabricante).',
    },
  },
  'calculadora-pintura-m2': {
    summary:
      'Calcula galones y litros de pintura a partir de la superficie neta, el número de manos y el rendimiento por galón por mano.',
    calculationSteps: [
      'Superficie neta = superficie de muros − puertas y ventanas.',
      'Galones = superficie neta × manos ÷ rendimiento (m² por galón por mano).',
      'Litros = galones × 3,785; galones a comprar redondeados hacia arriba.',
      'Costo = galones a comprar × precio por galón, si se ingresa.',
    ],
    assumptions: ['Rendimiento por defecto de 35 m² por galón por mano (fichas de esmalte al agua).'],
    limitations: ['Superficies porosas, rugosas o sin sellar consumen más pintura que la ficha.'],
    workedExample: {
      title: 'Ejemplo: 50 m² de muros con 5 m² de vanos y dos manos',
      inputs: ['Rendimiento: 35 m²/galón/mano', 'Precio: $20.000 por galón'],
      development: ['Neta: 45 m²', '45 × 2 ÷ 35 = 2,57 galones', 'Se compran 3 galones'],
      result: 'Costo estimado: $60.000.',
    },
  },
  'calculadora-ceramica-m2': {
    summary:
      'Calcula cajas, palmetas y adhesivo para revestir un recinto con cerámica o porcelanato, incluyendo la merma por cortes.',
    calculationSteps: [
      'Superficie = largo × ancho; superficie con merma = superficie × (1 + merma ÷ 100).',
      'Cajas = superficie con merma ÷ m² por caja, hacia arriba.',
      'Palmetas = superficie con merma ÷ área de una palmeta, hacia arriba.',
      'Adhesivo (kg) = superficie con merma × 1,6 kg/m² × espesor de cama en mm; sacos de 25 kg hacia arriba.',
    ],
    assumptions: ['Consumo de adhesivo de la ficha Bekron AC (1,6 kg/m² por mm).'],
    limitations: ['No calcula fragüe, nivelación de la base ni guardapolvos.'],
    workedExample: {
      title: 'Ejemplo: baño de 4 × 3 m con palmeta de 45 × 45 cm',
      inputs: ['Caja: 2,03 m²', 'Merma: 10 %', 'Cama de adhesivo: 5 mm'],
      development: ['12 m² × 1,10 = 13,2 m²', '13,2 ÷ 2,03 = 6,5 → 7 cajas', '13,2 × 1,6 × 5 = 105,6 kg → 5 sacos'],
      result: '7 cajas, 66 palmetas y 5 sacos de adhesivo.',
    },
  },
  'calculadora-paneles-solares-chile': {
    summary:
      'Dimensiona un sistema fotovoltaico de autoconsumo según el consumo mensual y la radiación referencial de la ciudad, y estima generación y ahorro.',
    calculationSteps: [
      'kWp necesarios = consumo mensual ÷ (horas sol pico × 30,4 × rendimiento del sistema).',
      'Paneles = kWp × 1.000 ÷ potencia del panel, hacia arriba.',
      'Generación mensual = potencia instalada × horas sol pico × 30,4 × rendimiento.',
      'Ahorro = mínimo entre generación y consumo × precio del kWh.',
    ],
    assumptions: [
      'Radiación referencial en plano inclinado redondeada del Explorador Solar del Ministerio de Energía.',
      'Unos 4,8 m² de techo por kWp.',
    ],
    limitations: [
      'No valora los excedentes inyectados (net billing, Ley 20.571), que se pagan a precio regulado menor.',
      'No considera sombras, orientación distinta al norte ni degradación anual de los paneles.',
    ],
    workedExample: {
      title: 'Ejemplo: 250 kWh al mes en Santiago',
      inputs: ['Radiación: 5,3 kWh/m²/día', 'Panel: 550 W', 'Rendimiento: 80 %', 'Precio: $200/kWh'],
      development: ['250 ÷ (5,3 × 30,4 × 0,8) = 1,94 kWp', '1.940 ÷ 550 = 3,5 → 4 paneles (2,2 kWp)'],
      result: 'Generación de unos 284 kWh/mes y ahorro de $50.000 al mes.',
    },
  },
  'calculadora-consumo-gas-licuado': {
    summary:
      'Estima el consumo diario y mensual de gas licuado y la duración del cilindro a partir de las horas de uso de cocina, calefont y estufa.',
    calculationSteps: [
      'kg por hora de cada artefacto = potencia (kW) ÷ 12,8 kWh/kg.',
      'Consumo diario = horas de cocina × 0,156 + horas de calefont × 1,5625 + horas de estufa × 0,195.',
      'Duración del cilindro = kg del cilindro ÷ consumo diario.',
      'Gasto mensual = consumo diario × 30,4 ÷ kg del cilindro × precio del cilindro.',
    ],
    assumptions: [
      'Potencias medias: quemador de cocina 2 kW, calefont de 11 L/min 20 kW, estufa en uso medio 2,5 kW.',
      'Poder calorífico inferior del GLP de 12,8 kWh/kg.',
    ],
    limitations: ['El consumo real cambia con la potencia de cada artefacto, la temperatura del agua y la llama usada.'],
    workedExample: {
      title: 'Ejemplo: cilindro de 15 kg, 1,5 h de cocina y 30 min de calefont al día',
      inputs: ['Precio: $24.000'],
      development: ['1,5 × 0,156 + 0,5 × 1,5625 = 1,02 kg/día', '15 ÷ 1,02 = 14,8 días'],
      result: 'El cilindro dura unos 15 días; gasto de unos $49.400 al mes.',
    },
  },
  'calculadora-litros-piscina': {
    summary: 'Calcula el volumen de una piscina rectangular, circular u ovalada con su profundidad media y el costo del agua para llenarla.',
    calculationSteps: [
      'Área: rectangular = largo × ancho; circular = π × (diámetro ÷ 2)²; ovalada = π × (largo ÷ 2) × (ancho ÷ 2).',
      'Profundidad media = (mínima + máxima) ÷ 2.',
      'Volumen (m³) = área × profundidad media; litros = m³ × 1.000.',
      'Costo de llenado = m³ × precio del m³.',
    ],
    assumptions: ['Fondo con pendiente uniforme entre la profundidad mínima y la máxima.'],
    limitations: ['Formas irregulares o con escalones requieren sumar secciones por separado.'],
    workedExample: {
      title: 'Ejemplo: piscina de 8 × 4 m con profundidad de 1 a 2 m',
      inputs: ['Precio del agua: $1.400 por m³'],
      development: ['Área: 32 m²', 'Profundidad media: 1,5 m', '32 × 1,5 = 48 m³'],
      result: '48.000 litros; llenarla cuesta unos $67.200.',
    },
  },
  'calculadora-impuesto-verde-autos': {
    summary:
      'Aplica la fórmula del SII para el impuesto verde en la primera inscripción de vehículos nuevos livianos y medianos (Ley 20.780, art. 3°, y marco tributario actualizado por la Ley 21.210), pagadero en la Tesorería General de la República (TGR).',
    calculationSteps: [
      'Componente de rendimiento = 35 ÷ rendimiento urbano (km/l).',
      'Componente de emisiones = 120 × g/km de NOx.',
      'Impuesto (UTM) = (componente de rendimiento + componente de NOx) × precio con IVA × 0,00000006.',
      'Impuesto en pesos = impuesto en UTM × valor de la UTM del mes.',
    ],
    assumptions: ['Factor de NOx de 120, vigente desde 2017.', 'Rendimiento urbano según homologación del 3CV.'],
    limitations: [
      'No determina por sí sola las exenciones: la situación tributaria del comprador debe revisarse con el SII.',
    ],
    workedExample: {
      title: 'Ejemplo del SII: auto de $15.000.000, 15 km/l y 0,04 g/km de NOx',
      inputs: ['UTM: $72.802'],
      development: ['35 ÷ 15 = 2,3333', '120 × 0,04 = 4,8', '7,1333 × (15.000.000 × 0,00000006) = 6,42 UTM'],
      result: 'Impuesto verde de 6,42 UTM, unos $467.389.',
    },
  },
  'calculadora-estacionamiento-aeropuerto-santiago': {
    summary:
      'Calcula el costo del estacionamiento del Aeropuerto de Santiago con la tarifa oficial por minuto, el tramo gratuito y el tope diario de 10 horas.',
    calculationSteps: [
      'Minutos totales = días × 1.440 + horas × 60 + minutos.',
      'Si son menos de 10 minutos, no se cobra.',
      'Cada bloque de 24 horas cobra como máximo 600 minutos (10 horas) de tarifa.',
      'El total se redondea a la centena más cercana.',
    ],
    assumptions: [
      'Tarifas referenciales base 1 de febrero de 2025, IVA incluido: Expreso $49,50 y Pehuén/Patagua $21,46 por minuto.',
    ],
    limitations: [
      'Las tarifas son referenciales: se reajustan por IPC cada 1 de febrero y Nuevo Pudahuel puede ofrecer promociones o convenios online; confirma siempre el tarifario vigente antes de viajar.',
      'El tope diario de 10 horas se aplica por cada bloque de 24 horas desde el ingreso.',
    ],
    workedExample: {
      title: 'Ejemplo: 5 días y 3 horas en Pehuén',
      inputs: ['Zona: Pehuén y Patagua'],
      development: ['5 bloques × 600 min × $21,46 = $64.380', '3 horas: 180 × $21,46 = $3.863'],
      result: 'Total de $68.200 (sin tope serían $158.400).',
    },
  },
  'yen-japones-a-peso-chileno': {
    summary:
      'Convierte yenes japoneses a pesos chilenos y pesos a JPY con el tipo de cambio referencial del Banco Central, cotización de mercado o una tasa propia.',
    calculationSteps: [
      'Prioridad de la tasa: tasa propia ingresada; luego el tipo de cambio referencial del Banco Central de Chile inyectado por el sitio; luego la cotización de mercado diaria de ExchangeRate-API (open.er-api.com); por último la referencia del 7 de diciembre de 2026.',
      'Toda tasa fuera de un rango de seguridad se descarta.',
      'JPY a CLP: monto × tasa, redondeado al peso.',
      'CLP a JPY: monto ÷ tasa, con 2 decimales.',
    ],
    assumptions: ['El tipo de cambio del Banco Central es referencial y no incluye spread ni comisiones bancarias o de tarjetas.'],
    limitations: [
      'Al comprar yenes en efectivo o pagar en Japón con tarjeta chilena, tu banco o casa de cambio aplica su propio margen; usa la tasa propia para simular el cobro real.',
      'Si no hay conexión, se usa la referencia fechada, que se indica en el resultado.',
    ],
    workedExample: {
      title: 'Ejemplo: 10.000 JPY con la referencia fechada',
      inputs: ['Tasa: 6,405 CLP por 1 JPY'],
      development: ['10.000 × 6,405'],
      result: '10.000 JPY ≈ $64.050.',
    },
  },
  'libra-esterlina-a-peso-chileno': {
    summary:
      'Convierte libras esterlinas a pesos chilenos y pesos a GBP con el tipo de cambio referencial del Banco Central, cotización de mercado o una tasa propia.',
    calculationSteps: [
      'Prioridad de la tasa: tasa propia ingresada; luego el tipo de cambio referencial del Banco Central de Chile inyectado por el sitio; luego la cotización de mercado diaria de ExchangeRate-API (open.er-api.com); por último la referencia del 7 de diciembre de 2026.',
      'Toda tasa fuera de un rango de seguridad se descarta.',
      'GBP a CLP: monto × tasa, redondeado al peso.',
      'CLP a GBP: monto ÷ tasa, con 2 decimales.',
    ],
    assumptions: ['La tasa es referencial: no considera spread de compra y venta ni doble conversión (GBP → USD → CLP) en tarjetas chilenas.'],
    limitations: [
      'El valor efectivo en bancos, casas de cambio o pagos con tarjeta internacional suele ser distinto; ingresa tu tasa propia para un cálculo exacto.',
      'Si no hay conexión, se usa la referencia fechada, que se indica en el resultado.',
    ],
    workedExample: {
      title: 'Ejemplo: 100 GBP con la referencia fechada',
      inputs: ['Tasa: 1.335,11 CLP por 1 GBP'],
      development: ['100 × 1.335,11'],
      result: '100 GBP ≈ $133.511.',
    },
  },
  'dolar-canadiense-a-peso-chileno': {
    summary:
      'Convierte dólares canadienses a pesos chilenos y pesos a CAD con el tipo de cambio referencial del Banco Central, cotización de mercado o una tasa propia.',
    calculationSteps: [
      'Prioridad de la tasa: tasa propia ingresada; luego el tipo de cambio referencial del Banco Central de Chile inyectado por el sitio; luego la cotización de mercado diaria de ExchangeRate-API (open.er-api.com); por último la referencia del 7 de diciembre de 2026.',
      'Toda tasa fuera de un rango de seguridad se descarta.',
      'CAD a CLP: monto × tasa, redondeado al peso.',
      'CLP a CAD: monto ÷ tasa, con 2 decimales.',
    ],
    assumptions: ['La tasa es referencial y no incluye spread ni comisiones de bancos, tarjetas o servicios de transferencia internacional.'],
    limitations: [
      'Bancos, casas de cambio y plataformas de envío aplican un margen propio sobre el valor de referencia; usa la tasa propia para comparar ofertas.',
      'Si no hay conexión, se usa la referencia fechada, que se indica en el resultado.',
    ],
    workedExample: {
      title: 'Ejemplo: 100 CAD con la referencia fechada',
      inputs: ['Tasa: 723,07 CLP por 1 CAD'],
      development: ['100 × 723,07'],
      result: '100 CAD ≈ $72.307.',
    },
  },
  'dolar-australiano-a-peso-chileno': {
    summary:
      'Convierte dólares australianos a pesos chilenos y pesos a AUD con el tipo de cambio referencial del Banco Central, cotización de mercado o una tasa propia.',
    calculationSteps: [
      'Prioridad de la tasa: tasa propia ingresada; luego el tipo de cambio referencial del Banco Central de Chile inyectado por el sitio; luego la cotización de mercado diaria de ExchangeRate-API (open.er-api.com); por último la referencia del 7 de diciembre de 2026.',
      'Toda tasa fuera de un rango de seguridad se descarta.',
      'AUD a CLP: monto × tasa, redondeado al peso.',
      'CLP a AUD: monto ÷ tasa, con 2 decimales.',
    ],
    assumptions: ['La tasa es referencial y no contempla el diferencial de compra/venta ni costos de remesas o tarjetas en Chile.'],
    limitations: [
      'El tipo de cambio real en bancos, casas de cambio y plataformas de transferencia varía; ingresa la tasa cotizada para un cálculo preciso.',
      'Si no hay conexión, se usa la referencia fechada, que se indica en el resultado.',
    ],
    workedExample: {
      title: 'Ejemplo: 100 AUD con la referencia fechada',
      inputs: ['Tasa: 677,51 CLP por 1 AUD'],
      development: ['100 × 677,51'],
      result: '100 AUD ≈ $67.751.',
    },
  },
  'peso-uruguayo-a-peso-chileno': {
    summary:
      'Convierte pesos uruguayos a pesos chilenos y pesos a UYU con el tipo de cambio referencial del Banco Central, cotización de mercado o una tasa propia.',
    calculationSteps: [
      'Prioridad de la tasa: tasa propia ingresada; luego el tipo de cambio referencial del Banco Central de Chile inyectado por el sitio; luego la cotización de mercado diaria de ExchangeRate-API (open.er-api.com); por último la referencia del 7 de diciembre de 2026.',
      'Toda tasa fuera de un rango de seguridad se descarta.',
      'UYU a CLP: monto × tasa, redondeado al peso.',
      'CLP a UYU: monto ÷ tasa, con 2 decimales.',
    ],
    assumptions: ['El valor del Banco Central es referencial y no incluye el spread habitual de billetes en casas de cambio ni de tarjetas.'],
    limitations: [
      'En monedas regionales el diferencial de casas de cambio suele ser más amplio; ingresa la tasa de compra o venta efectiva para presupuestar tu viaje.',
      'Si no hay conexión, se usa la referencia fechada, que se indica en el resultado.',
    ],
    workedExample: {
      title: 'Ejemplo: 1.000 UYU con la referencia fechada',
      inputs: ['Tasa: 25,18 CLP por 1 UYU'],
      development: ['1.000 × 25,18'],
      result: '1.000 UYU ≈ $25.180.',
    },
  },
  'bitcoin-a-peso-chileno': {
    summary:
      'Convierte bitcoins a pesos chilenos y pesos a BTC con la cotización referencial de mercado de CoinGecko o el precio de tu exchange.',
    calculationSteps: [
      'Prioridad de la tasa: tasa propia ingresada; luego la última cotización de CoinGecko almacenada por el sitio; luego una consulta en vivo a CoinGecko en CLP; por último la referencia del 7 de diciembre de 2026.',
      'Toda tasa fuera de un rango de seguridad se descarta.',
      'BTC a CLP: monto × tasa, redondeado al peso.',
      'CLP a BTC: monto ÷ tasa, con 8 decimales.',
    ],
    assumptions: ['La cotización es un precio promedio referencial de mercado y no incluye spread, comisiones del exchange ni costos de red.'],
    limitations: [
      'Bitcoin es un criptoactivo de alta volatilidad sin curso legal ni garantía estatal en Chile (advertencia CMF): su precio puede variar bruscamente en minutos.',
      'El monto real a recibir o pagar depende del libro de órdenes y comisiones de tu exchange o plataforma P2P; ingresa esa tasa para simular con precisión.',
    ],
    workedExample: {
      title: 'Ejemplo: 0,01 BTC con la referencia fechada',
      inputs: ['Tasa: 48.792.211 CLP por 1 BTC'],
      development: ['0,01 × 48.792.211'],
      result: '0,01 BTC ≈ $487.922.',
    },
  },
  'usdt-a-peso-chileno': {
    summary:
      'Convierte USDT (Tether) a pesos chilenos y pesos a USDT con la cotización referencial de CoinGecko o el precio de tu exchange o mercado P2P.',
    calculationSteps: [
      'Prioridad de la tasa: tasa propia ingresada; luego la última cotización de CoinGecko almacenada por el sitio; luego una consulta en vivo a CoinGecko en CLP; por último la referencia del 7 de diciembre de 2026.',
      'Toda tasa fuera de un rango de seguridad se descarta.',
      'USDT a CLP: monto × tasa, redondeado al peso.',
      'CLP a USDT: monto ÷ tasa, con 8 decimales.',
    ],
    assumptions: ['La cotización es referencial de mercado y no incluye spread local, comisiones de plataforma ni tarifas de transferencia en blockchain.'],
    limitations: [
      'Aunque USDT busca paridad 1:1 con el dólar estadounidense, es un criptoactivo sin respaldo estatal en Chile y puede presentar desvíos de paridad, volatilidad cambiaria y riesgo de plataforma o emisor (CMF).',
      'En Chile el precio de compra y venta en exchanges y P2P suele diferir del dólar observado; ingresa la tasa de tu plataforma para calcular el monto exacto.',
    ],
    workedExample: {
      title: 'Ejemplo: 100 USDT con la referencia fechada',
      inputs: ['Tasa: 1.026,52 CLP por 1 USDT'],
      development: ['100 × 1.026,52'],
      result: '100 USDT ≈ $102.652.',
    },
  },
  'impuesto-primera-categoria': {
    summary:
      'Calcula el Impuesto de Primera Categoría (IDPC) sobre la RLI o utilidad tributaria según el régimen (14 A o Pro Pyme 14 D N.º 3) y el año comercial 2026–2029, y estima el efecto de la rebaja transitoria de PPM del 14 A.',
    calculationSteps: [
      'Identifica el año comercial de las rentas y el régimen del contribuyente.',
      'Aplica la tasa legal: 14 A 27 % (2026), 25,5 % (2027), 24 % (2028) y 23 % (desde 2029); Pro Pyme 14 D N.º 3 12,5 % (2026–2027), 15 % (2028) y 23 % (desde 2029).',
      'Multiplica la RLI o utilidad tributaria por la tasa y redondea al peso.',
      'Si es 14 A y se informa el PPM de diciembre del año anterior, rebaja la tasa PPM de enero–marzo en 5,56 % (2027), 5,88 % (2028) o 4,17 % (2029) y multiplica el PPM base.',
    ],
    assumptions: [
      'La RLI o utilidad tributaria informada corresponde al año comercial seleccionado y a la base imponible del IDPC.',
      'En el efecto PPM, el monto ingresado es el PPM mensual de diciembre del año anterior y la rebaja se aplica solo a los meses de enero a marzo.',
    ],
    limitations: [
      'No descuenta PPM ya pagados, créditos, pérdidas de arrastre ni otras rebajas; no calcula el impuesto definitivo del Formulario 22.',
      'No aplica reglas especiales del 14 A letra G) ni del 14 D N.º 3 sobre retiros o distribución; la tasa legal puede requerir ajustes según la situación del contribuyente.',
      'El recálculo de PPM desde abril de 2027 depende del IDPC de 25,5 % y de los antecedentes del contribuyente: la tasa definitiva se verifica en la propuesta F29 del SII.',
    ],
    workedExample: {
      title: 'Ejemplo: RLI $50.000.000 en 14 A, año comercial 2027',
      inputs: [
        'RLI: $50.000.000',
        'Régimen: 14 A',
        'Año comercial: 2027',
        'PPM de diciembre de 2026: $1.000.000',
      ],
      development: [
        'IDPC 2027 = $50.000.000 × 25,5 % = $12.750.000',
        'PPM ene–mar 2027 = $1.000.000 × (1 − 5,56 %) = $944.400',
      ],
      result:
        'IDPC estimado $12.750.000. La Operación Renta de abril de 2027 declara 2026 al 27 %; el año comercial 2027 se declara en abril de 2028.',
    },
  },
  'densidad-oguc': {
    summary:
      'Estima viviendas y población máximas de un predio según la densidad del plan regulador y el coeficiente de densidad de la OGUC (D.S. N.º 68 de 2026): 2,8 general o 1,4 en condiciones de proximidad a transporte o vías, con rebaja de estacionamientos de hasta 50 %.',
    calculationSteps: [
      'Convierte la superficie del predio a hectáreas (m² ÷ 10.000).',
      'Si el PRC fija la densidad en viviendas por hectárea, multiplica la norma por 4 para obtener habitantes por hectárea; si ya está en hab/ha, úsala directa.',
      'Aplica el coeficiente: 2,8 habitantes por vivienda general, o 1,4 si el proyecto está a 600 m peatonales de una estación de metro, tren o teleférico (existente o proyectada con contrato), dentro de 200 m por costado del eje de una vía expresa o 100 m por costado de una vía troncal.',
      'Divide la densidad en hab/ha por el coeficiente, multiplica por la superficie en hectáreas y redondea hacia abajo para las viviendas máximas.',
      'Si hay condición de proximidad y se informa la dotación exigida por el PRC, estima la rebaja máxima del 50 % en estacionamientos (art. 2.4.1 OGUC); marca si la superficie alcanza los 2.500 m² del conjunto armónico.',
    ],
    assumptions: [
      'La densidad del PRC y la superficie del predio son los datos vigentes del instrumento de planificación territorial y del certificado de informaciones previas.',
      'La condición de proximidad (600 m peatonales, 200 m por costado en vía expresa o 100 m por costado en troncal) se acredita según el art. 2.1.22 de la OGUC.',
    ],
    limitations: [
      'El resultado es referencial: depende del plan regulador comunal, del certificado de informaciones previas y de la Dirección de Obras Municipales.',
      'No verifica otras normas urbanísticas (altura, constructibilidad, rasantes, aguas, mitigación vial) ni reemplaza el permiso de edificación.',
      'La rebaja de estacionamientos excluye los condominios de vivienda de interés público (Ley 21.442, art. 60); el conjunto armónico exige además los demás requisitos del art. 2.6.4.',
    ],
    workedExample: {
      title: 'Ejemplo: predio de 1.000 m² con PRC de 100 viviendas/ha',
      inputs: [
        'Superficie: 1.000 m² (0,1 ha)',
        'Densidad PRC: 100 viv/ha → 400 hab/ha',
        'Proximidad: 600 m a estación de metro',
      ],
      development: [
        'Coeficiente 1,4: 400 ÷ 1,4 = 285,7 viv/ha',
        'Viviendas máximas = 285,7 × 0,1 ha = 28,57 → 28 viviendas',
        'Sin proximidad (coef. 2,8): 400 ÷ 2,8 × 0,1 = 14,28 → 14 viviendas',
      ],
      result:
        'Hasta 28 viviendas estimadas con coeficiente de proximidad 1,4 y rebaja de estacionamientos de hasta 50 %.',
    },
  },
};
