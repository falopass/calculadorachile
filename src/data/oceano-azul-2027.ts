// ============================================
// Bloque 3 Océano Azul 2027 — Módulo autocontenido
// ----------------------------------------------
// Agrupa catálogo, SEO overrides, quick answers, metodologías,
// relacionados, cluster links, matriz YMYL y adapters para:
//   1. Bono al Trabajo de la Mujer (BTM — Ley 20.595 / Ley 20.338 / SENCE 2026)
//   2. SOAP 2027 (Ley 18.490 / Ley 21.797 "Ley Jacinta" / CMF)
//
// Listo para importar desde los registros centrales en el wiring final.
// ============================================

import type { QuickAnswer, QuickAnswerPart } from '@/data/calculator-quick-answers';
import {
  BTM_ANTICIPO_MENSUAL_PCT,
  BTM_MAX_ANTICIPO_MENSUAL_2026,
  BTM_MAX_ANUAL_2026,
  BTM_MAX_DEVENGADO_MENSUAL_2026,
  BTM_RELIQUIDACION_ANUAL_PCT,
  BTM_TASA_EMPLEADOR_PCT,
  BTM_TASA_TRABAJADORA_PCT,
  BTM_TRAMOS_ANUAL_2026,
  BTM_TRAMOS_MENSUAL_2026,
  FUENTE_CHILEATIENDE_BTM,
  FUENTE_LEY_20338,
  FUENTE_LEY_20595,
  FUENTE_LEY_21808,
  FUENTE_SENCE_BTM,
  FUENTE_SENCE_FAQ,
  bonoMujerTrabajadoraToResults,
  calculateBonoMujerTrabajadora,
  type ModalidadPagoBTM,
  type TipoTrabajadoraBTM,
} from '@/lib/calculations/bono-mujer-trabajadora';
import { coerceNumber } from '@/lib/calculations/input-coerce';
import type { LiveCalculationValues } from '@/lib/calculations/load-calculator';
import {
  FUENTE_CHILEATIENDE_PERMISO,
  FUENTE_CMF_SOAP,
  FUENTE_LEY_18290,
  FUENTE_LEY_18490,
  SOAP_COBERTURAS_ANTERIOR_UF,
  SOAP_COBERTURAS_LEY_JACINTA_UF,
  SOAP_PRECIOS_REFERENCIALES_2027,
  calculateSoap2027,
  soap2027ToResults,
  type RegimenPolizaSOAP,
  type TipoVehiculoSOAP,
} from '@/lib/calculations/soap-2027';
import { formatCLP, formatUF } from '@/lib/formatters';
import type { ClusterLink } from '@/lib/seo/category-clusters';
import { UF, UTM } from '@/lib/values/constants';
import type {
  Calculator,
  CalculatorMethodology,
  CalculatorResult,
} from '@/types/calculator';

export type CalculatorDefinition = Calculator;

export interface OceanoAzulQuickAnswerContext {
  /** UF vigente (en vivo o snapshot). */
  uf: number;
  /** UTM vigente (en vivo o snapshot). */
  utm: number;
  /** Fecha de la UF (AAAA-MM-DD), opcional. */
  ufFecha?: string;
}

export interface OceanoAzulYmylMatrixEntry {
  id: string;
  slug: string;
  moduleFile: string;
  catalogInputs: readonly string[];
  adapterFields: readonly string[];
  liveFields: readonly string[];
  phantoms: readonly string[];
  lastReviewed: string;
  sourcesCount: number;
  legalBasis: string;
}

function withLinks(leadParts: QuickAnswerPart[]): Pick<QuickAnswer, 'lead' | 'leadParts'> {
  return {
    lead: leadParts.map((part) => (typeof part === 'string' ? part : part.text)).join(''),
    leadParts,
  };
}

// ============================================
// 1. Definiciones de catálogo (`calculators.ts`)
// ============================================

export const OCEANO_AZUL_CALCULATORS: CalculatorDefinition[] = [
  {
    id: 'bono-mujer-trabajadora',
    name: 'Calculadora Bono al Trabajo de la Mujer (BTM)',
    description:
      'Calcula el monto del Bono al Trabajo de la Mujer (BTM) según tramos SENCE 2026 (A, B y C), modalidad mensual (anticipo 75% y reliquidación 25%) o anual, aporte trabajadora (2/3) y empleador (1/3).',
    slug: 'calculadora-bono-mujer-trabajadora',
    category: 'beneficios',
    featured: true,
    phase: 1,
    lastReviewed: '2026-12-03',
    seoTitle: 'Bono Mujer Trabajadora 2026: tramos y monto',
    seoDescription:
      'Calcula tu Bono al Trabajo de la Mujer (BTM) 2026 por tramo SENCE (A, B o C), anticipo mensual 75% y pago anual. Incluye aviso transición SUE.',
    sources: [
      {
        name: 'SENCE — Bono al Trabajo de la Mujer (tramos 2026)',
        url: FUENTE_SENCE_BTM,
        note: 'Tramos mensuales y anuales 2026, anticipo 75% y aviso de cierre de postulaciones por Ley SUE',
      },
      {
        name: 'ChileAtiende — Pago anual Bono al Trabajo de la Mujer',
        url: FUENTE_CHILEATIENDE_BTM,
        note: 'Liquidación anual de agosto, modalidades de pago y requisitos generales',
      },
      {
        name: 'BCN Ley Chile — Ley N° 20.338 (Fórmula subsidio al empleo)',
        url: FUENTE_LEY_20338,
        note: 'Arts. 1 a 4: curva 30% (2/3 trabajadora, 1/3 empleador) y reglas de independientes',
      },
      {
        name: 'BCN Ley Chile — Ley N° 21.808 (Subsidio Unificado de Empleo)',
        url: FUENTE_LEY_21808,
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
        question: '¿Esta calculadora verifica mi Registro Social de Hogares (40%) o mis cotizaciones?',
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
        url: FUENTE_CMF_SOAP,
        note: 'Coberturas oficiales POL320260028 (Ley Jacinta) vs POL320130487 y plazos de pago',
      },
      {
        name: 'BCN Ley Chile — Ley N° 18.490 (modificada por Ley N° 21.797)',
        url: FUENTE_LEY_18490,
        note: 'Art. 25: indemnizaciones legales de 600 UF muerte/incapacidad total, 400 UF parcial y 600 UF gastos médicos',
      },
      {
        name: 'ChileAtiende — Permiso de Circulación y requisito SOAP',
        url: FUENTE_CHILEATIENDE_PERMISO,
        note: 'Calendario anual de renovación y exigencia de SOAP vigente al pagar el permiso',
      },
      {
        name: 'BCN Ley Chile — Ley N° 18.290 de Tránsito',
        url: FUENTE_LEY_18290,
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
          'La Ley N° 21.797 (Ley Jacinta) duplicó las coberturas desde el 9 de febrero de 2026 (POL320260028). Todo SOAP 2027 usa 600/600/400/600 UF; selecciona la segunda opción solo si revisas una póliza comprada antes de esa fecha.',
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
];

// ============================================
// 2. SEO Overrides (`seo-overrides.ts`)
// ============================================

export const OCEANO_AZUL_SEO_OVERRIDES: Record<
  string,
  { seoTitle: string; seoDescription: string }
> = {
  'calculadora-bono-mujer-trabajadora': {
    seoTitle: 'Bono Mujer Trabajadora 2026: tramos y monto', // 43 (+15 = 58 <= 60)
    seoDescription:
      'Calcula tu Bono al Trabajo de la Mujer (BTM) 2026 por tramo SENCE (A, B o C), anticipo mensual 75% y pago anual. Incluye aviso transición SUE.', // 142
  },
  'calculadora-soap-2027': {
    seoTitle: 'SOAP 2027 Chile: coberturas UF y precios', // 40 (+15 = 55 <= 60)
    seoDescription:
      'Calcula coberturas legales SOAP 2027 en UF y pesos (Ley 18.490 y Ley Jacinta), rangos referenciales por vehículo, calendario y multa sin SOAP.', // 142
  },
};

// ============================================
// 3. Quick Answers (`calculator-quick-answers.ts`)
// ============================================

export function buildBonoMujerTrabajadoraQuickAnswer(): QuickAnswer {
  const rentasMensuales = [250_000, 350_000, 500_000, 684_868];
  const rows = rentasMensuales.map((renta) => {
    const res = calculateBonoMujerTrabajadora({
      rentaBruta: renta,
      modalidadPago: 'mensual',
      tipoTrabajadora: 'dependiente',
      edad: 30,
    });
    return [
      formatCLP(renta),
      res.tramo === 'fuera_tramo' ? 'Sobre tope' : `Tramo ${res.tramo}`,
      formatCLP(res.anticipoMensual75),
      formatCLP(res.subsidioTrabajadoraTotal),
      formatCLP(res.subsidioEmpleador),
    ];
  });

  return {
    h1: 'Calculadora Bono al Trabajo de la Mujer (BTM) 2026',
    anchorId: 'respuesta-bono-mujer-trabajadora',
    ...withLinks([
      'Con los tramos oficiales 2026 de ',
      { text: 'SENCE', href: FUENTE_SENCE_BTM },
      ' (',
      { text: 'Ley 20.595', href: FUENTE_LEY_20595 },
      ' y ',
      { text: 'Ley 20.338', href: FUENTE_LEY_20338 },
      '), el Bono al Trabajo de la Mujer entrega hasta ',
      formatCLP(BTM_MAX_ANTICIPO_MENSUAL_2026),
      ' mensuales en anticipo (',
      `${BTM_ANTICIPO_MENSUAL_PCT}%`,
      ') o hasta ',
      formatCLP(BTM_MAX_ANUAL_2026),
      ' al año para rentas brutas mensuales inferiores a ',
      formatCLP(BTM_TRAMOS_MENSUAL_2026.tramoCMax),
      ' (o anuales inferiores a ',
      formatCLP(BTM_TRAMOS_ANUAL_2026.tramoCMax),
      '). SENCE cerró nuevas postulaciones por la entrada en vigencia del Subsidio Unificado de Empleo (',
      { text: 'Ley 21.808', href: FUENTE_LEY_21808 },
      '); usa esta tabla como referencia orientativa de liquidaciones y reliquidaciones.',
    ]),
    example: {
      title: 'Tabla referencial BTM mensual 2026 (trabajadora dependiente, 25–59 años)',
      caption:
        'Montos calculados con tramos SENCE 2026: anticipo 75% (años 1–3), devengado 100% trabajadora (2/3) y aporte empleador (1/3). No verifica RSH 40% ni cotizaciones.',
      headers: [
        'Renta bruta mensual',
        'Tramo 2026',
        'Anticipo mensual (75%)',
        'Devengado mensual (100%)',
        'Aporte empleador (1/3)',
      ],
      rows,
      reviewNote:
        'Revisado el 03-12-2026 con tramos oficiales SENCE 2026 y Ley 21.808 (SUE). Las independientes solo acceden a pago anual sin aporte empleador.',
      sources: [
        { text: 'SENCE — Bono al Trabajo de la Mujer', href: FUENTE_SENCE_BTM },
        { text: 'ChileAtiende — Pago anual BTM', href: FUENTE_CHILEATIENDE_BTM },
      ],
    },
  };
}

export function buildSoap2027QuickAnswer(ctx: OceanoAzulQuickAnswerContext): QuickAnswer {
  const autoJacinta = calculateSoap2027({
    tipoVehiculo: 'auto_station_wagon',
    regimenPoliza: 'ley_jacinta_2026',
    valorUF: ctx.uf,
    valorUTM: ctx.utm,
  });
  const autoAnterior = calculateSoap2027({
    tipoVehiculo: 'auto_station_wagon',
    regimenPoliza: 'anterior_2026',
    valorUF: ctx.uf,
    valorUTM: ctx.utm,
  });

  const vehiculosOrden: TipoVehiculoSOAP[] = [
    'auto_station_wagon',
    'camioneta_suv',
    'motocicleta',
    'furgon_minibus',
    'carro_arrastre',
    'taxi_colectivo',
  ];

  const rows = vehiculosOrden.map((tipo) => {
    const res = calculateSoap2027({
      tipoVehiculo: tipo,
      regimenPoliza: 'ley_jacinta_2026',
      valorUF: ctx.uf,
      valorUTM: ctx.utm,
    });
    return [
      res.tipoVehiculoLabel,
      `${formatCLP(res.precioReferencialMinUnit)} – ${formatCLP(res.precioReferencialMaxUnit)}`,
      res.calendarioRenovacion2027,
    ];
  });

  return {
    h1: 'Calculadora SOAP 2027 Chile: coberturas y precios referenciales',
    anchorId: 'respuesta-soap-2027',
    ...withLinks([
      'En el período SOAP 2027 (renovación del 1 de febrero al 31 de marzo de 2027 para particulares, vigencia 1 de abril de 2027 al 31 de marzo de 2028), las coberturas legales vigentes por persona bajo la ',
      { text: 'Ley N° 18.490 modificada por la Ley Jacinta', href: FUENTE_LEY_18490 },
      ' (póliza ',
      { text: 'CMF POL320260028', href: FUENTE_CMF_SOAP },
      ') son ',
      `${SOAP_COBERTURAS_LEY_JACINTA_UF.fallecimiento} UF`,
      ` (${formatCLP(autoJacinta.coberturasCLP.fallecimiento)}) por fallecimiento o incapacidad permanente total, hasta `,
      `${SOAP_COBERTURAS_LEY_JACINTA_UF.incapacidadPermanenteParcialMax} UF`,
      ` (${formatCLP(autoJacinta.coberturasCLP.incapacidadPermanenteParcialMax)}) por incapacidad parcial y hasta `,
      `${SOAP_COBERTURAS_LEY_JACINTA_UF.gastosMedicosMax} UF`,
      ` (${formatCLP(autoJacinta.coberturasCLP.gastosMedicosMax)}) en gastos médicos (pólizas previas al 9 feb 2026 mantienen ${SOAP_COBERTURAS_ANTERIOR_UF.fallecimiento}/${SOAP_COBERTURAS_ANTERIOR_UF.incapacidadPermanenteTotal}/${SOAP_COBERTURAS_ANTERIOR_UF.incapacidadPermanenteParcialMax}/${SOAP_COBERTURAS_ANTERIOR_UF.gastosMedicosMax} UF = ${formatCLP(autoAnterior.coberturasCLP.fallecimiento)} por fallecimiento). Circular sin SOAP arriesga multa de 1 a 1,5 UTM (`,
      `${formatCLP(autoJacinta.multaSinSoapMinCLP)} – ${formatCLP(autoJacinta.multaSinSoapMaxCLP)}`,
      ').',
    ]),
    example: {
      title: 'Rangos estimados de mercado chileno SOAP 2027 (NO son tarifas oficiales fijas)',
      caption: `Estimación orientativa de primas por tipo de vehículo; cada aseguradora fija su precio libremente. Coberturas calculadas con UF = ${formatCLP(Math.round(ctx.uf))} (${formatUF(1, 0)}).`,
      headers: ['Tipo de vehículo', 'Rango estimado mercado (CLP)', 'Renovación obligatoria 2027'],
      rows,
      reviewNote:
        'Revisado el 03-12-2026 con Ley 18.490 (versión 07-02-2026 Ley 21.797), CMF Educa y Ley 18.290. Los rangos de prima son orientativos y cambian según aseguradora.',
      sources: [
        { text: 'CMF Educa — SOAP', href: FUENTE_CMF_SOAP },
        { text: 'BCN Ley Chile — Ley 18.490', href: FUENTE_LEY_18490 },
      ],
    },
  };
}

export const OCEANO_AZUL_QUICK_ANSWERS: Record<
  string,
  (ctx: OceanoAzulQuickAnswerContext) => QuickAnswer
> = {
  'bono-mujer-trabajadora': () => buildBonoMujerTrabajadoraQuickAnswer(),
  'soap-2027': (ctx) => buildSoap2027QuickAnswer(ctx),
};

export function getOceanoAzulQuickAnswer(
  id: string,
  ctx: OceanoAzulQuickAnswerContext,
): QuickAnswer | null {
  const builder = OCEANO_AZUL_QUICK_ANSWERS[id];
  return builder ? builder(ctx) : null;
}

// ============================================
// 4. Metodologías (`calculator-methodologies.ts`)
// ============================================

const EJ_BTM_TRAMO_B = calculateBonoMujerTrabajadora({
  rentaBruta: 350_000,
  modalidadPago: 'mensual',
  tipoTrabajadora: 'dependiente',
  edad: 32,
});

const EJ_SOAP_AUTO = calculateSoap2027({
  tipoVehiculo: 'auto_station_wagon',
  regimenPoliza: 'ley_jacinta_2026',
  valorUF: UF.valor,
  valorUTM: UTM.valor,
});

export const OCEANO_AZUL_METHODOLOGIES: Record<string, CalculatorMethodology> = {
  'bono-mujer-trabajadora': {
    summary:
      'Clasifica la renta bruta mensual o anual en los tramos oficiales SENCE 2026 (A, B o C), aplica la curva legal del 30% (20% trabajadora y 10% empleador dependiente) y desglosa el anticipo mensual del 75% frente al saldo del 25% sujeto a reliquidación anual.',
    calculationSteps: [
      `Verifica de forma orientativa si la edad ingresada está entre 25 y 59 años (hasta 59 años y 11 meses según Ley 20.595 art. 21).`,
      `Ubica la renta bruta en los tramos SENCE 2026: mensual (A <= ${formatCLP(BTM_TRAMOS_MENSUAL_2026.tramoAMax)}, B <= ${formatCLP(BTM_TRAMOS_MENSUAL_2026.tramoBMax)}, C < ${formatCLP(BTM_TRAMOS_MENSUAL_2026.tramoCMax)}) o anual (A <= ${formatCLP(BTM_TRAMOS_ANUAL_2026.tramoAMax)}, B <= ${formatCLP(BTM_TRAMOS_ANUAL_2026.tramoBMax)}, C < ${formatCLP(BTM_TRAMOS_ANUAL_2026.tramoCMax)}).`,
      `Calcula la parte de la trabajadora (${BTM_TASA_TRABAJADORA_PCT}% sobre la base del tramo, equivalente a 2/3 del subsidio) y el aporte del empleador (${BTM_TASA_EMPLEADOR_PCT}%, 1/3) solo si el vínculo es dependiente.`,
      `En modalidad mensual dependiente separa el anticipo provisional (${BTM_ANTICIPO_MENSUAL_PCT}%) del saldo para reliquidación anual (${BTM_RELIQUIDACION_ANUAL_PCT}%). En independientes el 100% queda en modalidad anual sin aporte empleador.`,
    ],
    assumptions: [
      'Aplica tramos SENCE 2026 vigentes y tasa de anticipo estándar del 75% (años 1 a 3; desde el 4.° año SENCE reduce el anticipo al 50%).',
      'La proyección anual desde renta mensual asume 12 meses continuos con igual remuneración bruta.',
    ],
    limitations: [
      'No verifica pertenencia al 40% más vulnerable del Registro Social de Hogares (RSH), pago al día de cotizaciones previsionales ni incompatibilidades administrativas.',
      'Nuevas postulaciones al BTM fueron cerradas por la Ley N° 21.808 (Subsidio Unificado de Empleo, SUE); solo SENCE determina resoluciones y reliquidaciones oficiales.',
    ],
    workedExample: {
      title: 'Ejemplo: trabajadora dependiente de 32 años con renta bruta mensual de $350.000 (Tramo B)',
      inputs: [
        'Modalidad: pago mensual',
        'Renta bruta mensual: $350.000',
        'Tipo de trabajadora: dependiente',
        'Edad: 32 años',
      ],
      development: [
        `Tramo SENCE 2026: Tramo B (entre ${formatCLP(BTM_TRAMOS_MENSUAL_2026.tramoAMax + 1)} y ${formatCLP(BTM_TRAMOS_MENSUAL_2026.tramoBMax)})`,
        `Devengado 100% trabajadora (20% sobre tope Tramo A ${formatCLP(BTM_TRAMOS_MENSUAL_2026.tramoAMax)}): ${formatCLP(EJ_BTM_TRAMO_B.subsidioTrabajadoraTotal)}`,
        `Anticipo provisional mensual (75%): ${formatCLP(EJ_BTM_TRAMO_B.anticipoMensual75)} · Saldo reliquidación anual (25%): ${formatCLP(EJ_BTM_TRAMO_B.reliquidacionAnual25)}`,
        `Aporte empleador dependiente (1/3 = 10%): ${formatCLP(EJ_BTM_TRAMO_B.subsidioEmpleador)}`,
      ],
      result: `Anticipo mensual estimado: ${formatCLP(EJ_BTM_TRAMO_B.anticipoMensual75)} (${formatCLP(BTM_MAX_DEVENGADO_MENSUAL_2026)} devengados al mes; aporte empleador ${formatCLP(EJ_BTM_TRAMO_B.subsidioEmpleador)}).`,
    },
  },
  'soap-2027': {
    summary:
      'Convierte a pesos chilenos las coberturas legales en UF de la Ley N° 18.490 (actualizada por Ley N° 21.797 "Ley Jacinta" y opción histórica anterior al 9 de febrero de 2026) usando la UF vigente, y presenta rangos orientativos de mercado, calendario obligatorio 2027 y multa legal sin SOAP.',
    calculationSteps: [
      'Selecciona el cuadro legal de coberturas en UF según régimen de póliza: 600/600/400/600 UF (POL320260028, Ley Jacinta, aplicable a todo SOAP 2027) o 300/300/200/300 UF (POL320130487, contrataciones anteriores al 9 de febrero de 2026).',
      'Multiplica cada cobertura en UF por el valor dinámico de la UF del día para obtener su equivalente en pesos chilenos.',
      'Asigna el rango orientativo de mercado chileno y el calendario obligatorio de renovación 2027 según el tipo de vehículo y la cantidad declarada.',
      'Calcula la multa referencial por circular sin SOAP (infracción grave de 1 a 1,5 UTM, Ley 18.290 arts. 200 y 201) usando la UTM vigente.',
    ],
    assumptions: [
      'Los rangos de prima por tipo de vehículo reflejan precios orientativos observados en aseguradoras chilenas, no una tarifa oficial regulada.',
      'Los montos en CLP se expresan al valor de la UF y UTM vigente al momento de la consulta.',
    ],
    limitations: [
      'No cotiza ni emite pólizas SOAP en línea ni reemplaza el certificado oficial de tu aseguradora.',
      'El SOAP cubre únicamente muerte y lesiones corporales de personas; no cubre daños materiales al vehículo ni robo.',
    ],
    workedExample: {
      title: 'Ejemplo: automóvil particular SOAP 2027 bajo Ley Jacinta (POL320260028)',
      inputs: [
        'Tipo de vehículo: Automóvil / Station Wagon particular',
        'Régimen: SOAP 2027 / Ley Jacinta (desde 9 feb 2026)',
        'Cantidad de vehículos: 1',
      ],
      development: [
        `Fallecimiento e incapacidad permanente total (600 UF × UF vigente): ${formatCLP(EJ_SOAP_AUTO.coberturasCLP.fallecimiento)}`,
        `Incapacidad permanente parcial (hasta 400 UF): ${formatCLP(EJ_SOAP_AUTO.coberturasCLP.incapacidadPermanenteParcialMax)}`,
        `Gastos médicos y hospitalarios (hasta 600 UF): ${formatCLP(EJ_SOAP_AUTO.coberturasCLP.gastosMedicosMax)}`,
        `Rango estimado de prima en mercado chileno (orientativo): ${formatCLP(EJ_SOAP_AUTO.precioReferencialMinUnit)} – ${formatCLP(EJ_SOAP_AUTO.precioReferencialMaxUnit)}`,
        `Multa por circular sin SOAP (1 a 1,5 UTM): ${formatCLP(EJ_SOAP_AUTO.multaSinSoapMinCLP)} – ${formatCLP(EJ_SOAP_AUTO.multaSinSoapMaxCLP)}`,
      ],
      result: `Cobertura legal máxima de ${formatCLP(EJ_SOAP_AUTO.coberturasCLP.fallecimiento)} (600 UF) por fallecimiento/incapacidad total y prima orientativa entre ${formatCLP(EJ_SOAP_AUTO.precioReferencialMinUnit)} y ${formatCLP(EJ_SOAP_AUTO.precioReferencialMaxUnit)}.`,
    },
  },
};

// ============================================
// 5. Related Calculators (`related-calculators.ts`)
// ============================================

export const OCEANO_AZUL_RELATED: Record<string, string[]> = {
  'calculadora-bono-mujer-trabajadora': [
    'calculadora-subsidio-unificado-empleo',
    'calculadora-sueldo-liquido',
    'calculadora-asignacion-familiar',
    'calculadora-boleta-honorarios',
    'calculadora-gratificacion-legal',
  ],
  'calculadora-soap-2027': [
    'calculadora-permiso-circulacion',
    'calculadora-multas-transito',
    'calculadora-costo-mensual-auto',
    'calculadora-transferencia-auto-usado',
    'calculadora-costo-tag',
    'calculadora-uf-clp',
  ],
};

// ============================================
// 6. Cluster Links (`category-clusters.ts`)
// ============================================

export const OCEANO_AZUL_CLUSTER_LINKS: Record<string, ClusterLink[]> = {
  'bono-mujer-trabajadora': [
    {
      href: '/calculadoras/calculadora-subsidio-unificado-empleo',
      label: 'Subsidio Unificado de Empleo (SUE)',
      desc: 'Nuevo subsidio Ley 21.808 que reemplaza al BTM',
      badge: 'Nuevo',
    },
    {
      href: '/blog/bono-trabajo-mujer-sej-pago-anual-2026-sue',
      label: 'Pago anual BTM y SEJ 2026',
      desc: 'Liquidación anual y relación con el SUE',
      badge: 'Artículo',
    },
    {
      href: '/blog/subsidio-unificado-empleo-ley-21808-octubre-2026',
      label: 'Guía Ley 21.808 (SUE)',
      desc: 'Requisitos, montos y postulación en VUS',
      badge: 'Artículo',
    },
    {
      href: '/calculadoras/calculadora-sueldo-liquido',
      label: 'Sueldo líquido Chile',
      desc: 'Separa sueldo bruto, cotizaciones y descuentos',
    },
    {
      href: '/calculadoras/calculadora-asignacion-familiar',
      label: 'Asignación familiar 2026',
      desc: 'Tramos de ingreso y montos por carga',
    },
  ],
  'soap-2027': [
    {
      href: '/guias/vehiculos-chile-permiso-multas',
      label: 'Guía vehículos Chile',
      desc: 'Permiso de circulación, SOAP, TAG y multas',
      badge: 'Guía',
    },
    {
      href: '/calculadoras/calculadora-permiso-circulacion',
      label: 'Permiso de circulación',
      desc: 'Estima el impuesto municipal anual',
    },
    {
      href: '/calculadoras/calculadora-multas-transito',
      label: 'Multas de tránsito',
      desc: 'Rangos legales en UTM (incluye circular sin SOAP)',
    },
    {
      href: '/calculadoras/calculadora-costo-mensual-auto',
      label: 'Costo mensual de un auto',
      desc: 'Bencina, TAG, seguro, permiso y SOAP prorrateado',
    },
    {
      href: '/blog/revision-tecnica-chile-2026-calendario-patente',
      label: 'Calendario revisión técnica',
      desc: 'Mes correspondiente según último dígito de patente',
      badge: 'Artículo',
    },
    {
      href: '/calculadoras/calculadora-uf-clp',
      label: 'Conversor UF a pesos',
      desc: 'Valor oficial del día para coberturas en UF',
    },
  ],
};

// ============================================
// 7. Matriz YMYL (`audit-ymyl-matrix.mjs`)
// ============================================

export const OCEANO_AZUL_YMYL_MATRIX: readonly OceanoAzulYmylMatrixEntry[] = [
  {
    id: 'bono-mujer-trabajadora',
    slug: 'calculadora-bono-mujer-trabajadora',
    moduleFile: 'bono-mujer-trabajadora.ts',
    catalogInputs: ['modalidadPago', 'rentaBruta', 'tipoTrabajadora', 'edad'],
    adapterFields: ['modalidadPago', 'rentaBruta', 'tipoTrabajadora', 'edad'],
    liveFields: [],
    phantoms: [],
    lastReviewed: '2026-12-03',
    sourcesCount: 4,
    legalBasis: 'Ley N° 20.595 art. 21, Ley N° 20.338 arts. 1–4, tramos SENCE 2026 y Ley N° 21.808 (SUE)',
  },
  {
    id: 'soap-2027',
    slug: 'calculadora-soap-2027',
    moduleFile: 'soap-2027.ts',
    catalogInputs: ['tipoVehiculo', 'regimenPoliza', 'cantidadVehiculos', 'precioCotizado'],
    adapterFields: ['tipoVehiculo', 'regimenPoliza', 'cantidadVehiculos', 'precioCotizado'],
    liveFields: ['valorUF', 'valorUTM'],
    phantoms: [],
    lastReviewed: '2026-12-03',
    sourcesCount: 4,
    legalBasis:
      'Ley N° 18.490 art. 25 modificada por Ley N° 21.797 (Ley Jacinta), CMF POL320260028 / POL320130487 y Ley N° 18.290 arts. 200–201',
  },
] as const;

// ============================================
// 8. Adapters listos para `load-calculator.ts`
// ============================================

const VALID_VEHICULOS_SOAP = new Set<string>(Object.keys(SOAP_PRECIOS_REFERENCIALES_2027));

export function runBonoMujerTrabajadoraAdapter(
  inputs: Record<string, unknown>,
  _live?: LiveCalculationValues,
): CalculatorResult[] {
  void _live;
  const modalidadPago: ModalidadPagoBTM =
    inputs.modalidadPago === 'anual' ? 'anual' : 'mensual';
  const tipoTrabajadora: TipoTrabajadoraBTM =
    inputs.tipoTrabajadora === 'independiente' ? 'independiente' : 'dependiente';
  const edad =
    inputs.edad === '' || inputs.edad === undefined || inputs.edad === null
      ? undefined
      : coerceNumber(inputs.edad);

  const result = calculateBonoMujerTrabajadora({
    rentaBruta: coerceNumber(inputs.rentaBruta, 0),
    modalidadPago,
    tipoTrabajadora,
    edad,
  });
  return bonoMujerTrabajadoraToResults(result);
}

export function runSoap2027Adapter(
  inputs: Record<string, unknown>,
  live?: LiveCalculationValues,
): CalculatorResult[] {
  const tipoVehiculo: TipoVehiculoSOAP =
    typeof inputs.tipoVehiculo === 'string' && VALID_VEHICULOS_SOAP.has(inputs.tipoVehiculo)
      ? (inputs.tipoVehiculo as TipoVehiculoSOAP)
      : 'auto_station_wagon';
  const regimenPoliza: RegimenPolizaSOAP =
    inputs.regimenPoliza === 'anterior_2026' ? 'anterior_2026' : 'ley_jacinta_2026';

  const result = calculateSoap2027({
    tipoVehiculo,
    regimenPoliza,
    cantidadVehiculos: coerceNumber(inputs.cantidadVehiculos, 1),
    precioCotizado: coerceNumber(inputs.precioCotizado, 0),
    valorUF: live?.valorUF,
    valorUTM: live?.valorUTM,
  });
  return soap2027ToResults(result);
}
