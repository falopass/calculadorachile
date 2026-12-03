// ============================================
// Calculadora SOAP 2027 (Chile — Ley N° 18.490 y Ley N° 21.797 "Ley Jacinta")
// Coberturas legales en UF y CLP con UF dinámica, rangos referenciales
// orientativos de mercado por tipo de vehículo, calendario obligatorio 2027
// y multa por circular sin SOAP (Ley N° 18.290, 1 a 1,5 UTM).
// ============================================

import { formatCLP } from '@/lib/formatters';
import { MULTA_TRANSITO_UTM, UF, UTM } from '@/lib/values/constants';
import type { CalculatorResult } from '@/types/calculator';

export type TipoVehiculoSOAP =
  | 'auto_station_wagon'
  | 'camioneta_suv'
  | 'motocicleta'
  | 'furgon_minibus'
  | 'carro_arrastre'
  | 'taxi_colectivo';

/**
 * Régimen legal de coberturas SOAP (Ley N° 18.490 art. 25):
 * - `'ley_jacinta_2026'`: pólizas contratadas desde el 9 de febrero de 2026
 *   (Ley N° 21.797 "Ley Jacinta", D.O. 07-02-2026, CMF POL320260028) — rige
 *   para todas las renovaciones SOAP 2027.
 * - `'anterior_2026'`: pólizas contratadas antes del 9 de febrero de 2026
 *   (CMF POL320130487, coexistentes hasta el 31 de marzo de 2027).
 */
export type RegimenPolizaSOAP = 'ley_jacinta_2026' | 'anterior_2026';

export interface CoberturasSOAPUF {
  fallecimiento: number;
  incapacidadPermanenteTotal: number;
  incapacidadPermanenteParcialMax: number;
  gastosMedicosMax: number;
  plazoPagoMuerteDias: number;
  plazoPagoGeneralDias: number;
  codigoPolizaCMF: string;
}

/**
 * Coberturas legales vigentes desde el 9 de febrero de 2026 (SOAP 2027).
 * Fuente: Ley N° 18.490 art. 25 modificado por Ley N° 21.797 (Ley Jacinta)
 * y CMF Educa (póliza POL320260028).
 */
export const SOAP_COBERTURAS_LEY_JACINTA_UF: Readonly<CoberturasSOAPUF> = {
  fallecimiento: 600,
  incapacidadPermanenteTotal: 600,
  incapacidadPermanenteParcialMax: 400,
  gastosMedicosMax: 600,
  plazoPagoMuerteDias: 7,
  plazoPagoGeneralDias: 10,
  codigoPolizaCMF: 'POL320260028',
};

/**
 * Coberturas legales anteriores a la Ley Jacinta (pólizas contratadas antes
 * del 9 de febrero de 2026, coexistentes durante 2026–2027 hasta el 31-03-2027).
 * Fuente: Ley N° 18.490 texto anterior y CMF Educa (póliza POL320130487).
 */
export const SOAP_COBERTURAS_ANTERIOR_UF: Readonly<CoberturasSOAPUF> = {
  fallecimiento: 300,
  incapacidadPermanenteTotal: 300,
  incapacidadPermanenteParcialMax: 200,
  gastosMedicosMax: 300,
  plazoPagoMuerteDias: 10,
  plazoPagoGeneralDias: 10,
  codigoPolizaCMF: 'POL320130487',
};

/** Multa legal por circular sin SOAP vigente: infracción grave (1 a 1,5 UTM, Ley 18.290 arts. 200–201). */
export const SOAP_MULTA_SIN_SEGURO_UTM = MULTA_TRANSITO_UTM.grave;

export const SOAP_CANTIDAD_MIN = 1;
export const SOAP_CANTIDAD_MAX = 20;

export const FUENTE_CMF_SOAP =
  'https://www.cmfchile.cl/educa/621/w3-propertyvalue-565.html';
export const FUENTE_LEY_18490 =
  'https://www.bcn.cl/leychile/navegar?idNorma=29893';
export const FUENTE_LEY_18290 =
  'https://www.bcn.cl/leychile/navegar?idNorma=29708';
export const FUENTE_CHILEATIENDE_PERMISO =
  'https://www.chileatiende.gob.cl/fichas/9611-permiso-de-circulacion';

export interface PerfilVehiculoSOAP {
  label: string;
  /** Estimación orientativa mínima de prima anual en mercado chileno (CLP, NO es tarifa oficial fija). */
  precioReferencialMin: number;
  /** Punto medio orientativo de mercado chileno (CLP, NO es tarifa oficial fija). */
  precioReferencialProm: number;
  /** Estimación orientativa máxima de prima anual en mercado chileno (CLP, NO es tarifa oficial fija). */
  precioReferencialMax: number;
  /** Ventana obligatoria de renovación para el período SOAP 2027. */
  calendarioRenovacion2027: string;
  /** Vigencia estándar de la póliza renovada para el período 2027–2028. */
  vigenciaPoliza2027: string;
  /** Nota orientativa sobre dispersión de precios en aseguradoras chilenas. */
  notaMercado: string;
}

/**
 * Rangos referenciales orientativos de mercado chileno por tipo de vehículo
 * (observados en aseguradoras locales tras la entrada en vigencia de Ley Jacinta).
 * IMPORTANTE YMYL: en Chile cada aseguradora fija libremente el precio de la prima SOAP;
 * estos rangos son exclusivamente una estimación orientativa y nunca una tarifa oficial fija.
 */
export const SOAP_PRECIOS_REFERENCIALES_2027: Record<TipoVehiculoSOAP, PerfilVehiculoSOAP> = {
  auto_station_wagon: {
    label: 'Automóvil, Station Wagon o Jeep particular',
    precioReferencialMin: 7_000,
    precioReferencialProm: 9_500,
    precioReferencialMax: 14_000,
    calendarioRenovacion2027: '1 de febrero al 31 de marzo de 2027',
    vigenciaPoliza2027: '1 de abril de 2027 al 31 de marzo de 2028',
    notaMercado:
      'Estimación orientativa de mercado chileno para vehículos particulares; la prima varía según aseguradora, campañas y canal digital.',
  },
  camioneta_suv: {
    label: 'Camioneta, SUV o Furgón liviano particular',
    precioReferencialMin: 9_500,
    precioReferencialProm: 12_500,
    precioReferencialMax: 18_000,
    calendarioRenovacion2027: '1 de febrero al 31 de marzo de 2027',
    vigenciaPoliza2027: '1 de abril de 2027 al 31 de marzo de 2028',
    notaMercado:
      'Estimación orientativa de mercado chileno; algunos SUV inscritos como Station Wagon en el padrón cotizan en tarifa de automóvil.',
  },
  motocicleta: {
    label: 'Motocicleta / Moto',
    precioReferencialMin: 52_000,
    precioReferencialProm: 62_000,
    precioReferencialMax: 72_000,
    calendarioRenovacion2027: '1 de febrero al 31 de marzo de 2027',
    vigenciaPoliza2027: '1 de abril de 2027 al 31 de marzo de 2028',
    notaMercado:
      'Estimación orientativa de mercado chileno; las motocicletas tienen primas más altas por mayor tasa de lesiones corporales.',
  },
  furgon_minibus: {
    label: 'Furgón comercial o Minibús',
    precioReferencialMin: 12_000,
    precioReferencialProm: 26_000,
    precioReferencialMax: 43_000,
    calendarioRenovacion2027:
      '1 de febrero al 31 de marzo de 2027 (particulares) o hasta 31 de mayo de 2027 (transporte remunerado)',
    vigenciaPoliza2027:
      '1 de abril de 2027 al 31 de marzo de 2028 (particulares) o 1 de junio de 2027 al 31 de mayo de 2028 (transporte público)',
    notaMercado:
      'Estimación referencial amplia: furgones livianos suelen cotizar entre $12.000 y $18.000, mientras minibuses se ubican aprox. entre $23.000 y $43.000.',
  },
  carro_arrastre: {
    label: 'Carro de arrastre / Remolque liviano',
    precioReferencialMin: 3_500,
    precioReferencialProm: 6_000,
    precioReferencialMax: 9_000,
    calendarioRenovacion2027: '1 de febrero al 31 de marzo de 2027',
    vigenciaPoliza2027: '1 de abril de 2027 al 31 de marzo de 2028',
    notaMercado:
      'Estimación orientativa de mercado chileno para carros de arrastre y remolques particulares obligados a contratar SOAP propio.',
  },
  taxi_colectivo: {
    label: 'Taxi básico, ejecutivo o colectivo',
    precioReferencialMin: 22_000,
    precioReferencialProm: 28_500,
    precioReferencialMax: 36_000,
    calendarioRenovacion2027: '1 al 31 de mayo de 2027 (calendario transporte público menor)',
    vigenciaPoliza2027: '1 de junio de 2027 al 31 de mayo de 2028',
    notaMercado:
      'Estimación orientativa de mercado chileno para transporte público menor (taxis básicos, ejecutivos y colectivos).',
  },
};

export interface Soap2027Input {
  /** Tipo de vehículo según clasificación habitual de aseguradoras chilenas. */
  tipoVehiculo: TipoVehiculoSOAP;
  /** Régimen de cobertura: `'ley_jacinta_2026'` (default SOAP 2027, 600/600/400/600 UF) o `'anterior_2026'` (300/300/200/300 UF). */
  regimenPoliza?: RegimenPolizaSOAP;
  /** Cantidad de vehículos del mismo tipo a presupuestar (1 a 20, default 1). */
  cantidadVehiculos?: number;
  /** Prima unitaria cotizada en una aseguradora en CLP (opcional; si > 0 calcula total exacto y compara contra el rango referencial). */
  precioCotizado?: number;
  /** Valor dinámico de la UF en CLP inyectado desde contexto; fallback `UF.valor`. */
  valorUF?: number;
  /** Valor dinámico de la UTM en CLP inyectado desde contexto; fallback `UTM.valor`. */
  valorUTM?: number;
}

export interface Soap2027Result {
  tipoVehiculo: TipoVehiculoSOAP;
  tipoVehiculoLabel: string;
  regimenPoliza: RegimenPolizaSOAP;
  codigoPolizaCMF: string;
  cantidadVehiculos: number;
  valorUF: number;
  valorUTM: number;
  coberturasUF: {
    fallecimiento: number;
    incapacidadPermanenteTotal: number;
    incapacidadPermanenteParcialMax: number;
    gastosMedicosMax: number;
  };
  coberturasCLP: {
    fallecimiento: number;
    incapacidadPermanenteTotal: number;
    incapacidadPermanenteParcialMax: number;
    gastosMedicosMax: number;
  };
  plazoPagoMuerteDias: number;
  plazoPagoGeneralDias: number;
  precioReferencialMinUnit: number;
  precioReferencialPromUnit: number;
  precioReferencialMaxUnit: number;
  precioReferencialMinTotal: number;
  precioReferencialMaxTotal: number;
  precioCotizadoUnit: number;
  precioCotizadoTotal: number;
  comparacionMercado: 'sin_cotizacion' | 'bajo_rango' | 'dentro_rango' | 'sobre_rango';
  calendarioRenovacion2027: string;
  vigenciaPoliza2027: string;
  notaMercado: string;
  multaSinSoapMinUTM: number;
  multaSinSoapMaxUTM: number;
  multaSinSoapMinCLP: number;
  multaSinSoapMaxCLP: number;
}

function safePositiveNumber(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) && value > 0 ? value : fallback;
}

function safeNonNegativeInt(value: number | undefined): number {
  return value !== undefined && Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

/**
 * Calcula coberturas legales del SOAP 2027 en UF y CLP usando la UF dinámica,
 * muestra el rango orientativo de mercado chileno por tipo de vehículo,
 * calendario obligatorio 2027 y multa legal por circular sin SOAP (1 a 1,5 UTM).
 */
export function calculateSoap2027(input: Soap2027Input): Soap2027Result {
  const tipoVehiculo: TipoVehiculoSOAP =
    input.tipoVehiculo in SOAP_PRECIOS_REFERENCIALES_2027
      ? input.tipoVehiculo
      : 'auto_station_wagon';

  const regimenPoliza: RegimenPolizaSOAP =
    input.regimenPoliza === 'anterior_2026' ? 'anterior_2026' : 'ley_jacinta_2026';

  const cantidadRaw =
    input.cantidadVehiculos !== undefined && Number.isFinite(input.cantidadVehiculos)
      ? Math.round(input.cantidadVehiculos)
      : SOAP_CANTIDAD_MIN;
  const cantidadVehiculos = Math.max(
    SOAP_CANTIDAD_MIN,
    Math.min(SOAP_CANTIDAD_MAX, cantidadRaw),
  );

  const precioCotizadoUnit = safeNonNegativeInt(input.precioCotizado);
  const valorUF = safePositiveNumber(input.valorUF, UF.valor);
  const valorUTM = safePositiveNumber(input.valorUTM, UTM.valor);

  const perfil = SOAP_PRECIOS_REFERENCIALES_2027[tipoVehiculo];
  const coberturasBase =
    regimenPoliza === 'anterior_2026'
      ? SOAP_COBERTURAS_ANTERIOR_UF
      : SOAP_COBERTURAS_LEY_JACINTA_UF;

  const coberturasUF = {
    fallecimiento: coberturasBase.fallecimiento,
    incapacidadPermanenteTotal: coberturasBase.incapacidadPermanenteTotal,
    incapacidadPermanenteParcialMax: coberturasBase.incapacidadPermanenteParcialMax,
    gastosMedicosMax: coberturasBase.gastosMedicosMax,
  };

  const coberturasCLP = {
    fallecimiento: Math.round(coberturasUF.fallecimiento * valorUF),
    incapacidadPermanenteTotal: Math.round(coberturasUF.incapacidadPermanenteTotal * valorUF),
    incapacidadPermanenteParcialMax: Math.round(
      coberturasUF.incapacidadPermanenteParcialMax * valorUF,
    ),
    gastosMedicosMax: Math.round(coberturasUF.gastosMedicosMax * valorUF),
  };

  const precioReferencialMinTotal = perfil.precioReferencialMin * cantidadVehiculos;
  const precioReferencialMaxTotal = perfil.precioReferencialMax * cantidadVehiculos;
  const precioCotizadoTotal = precioCotizadoUnit * cantidadVehiculos;

  let comparacionMercado: Soap2027Result['comparacionMercado'] = 'sin_cotizacion';
  if (precioCotizadoUnit > 0) {
    if (precioCotizadoUnit < perfil.precioReferencialMin) {
      comparacionMercado = 'bajo_rango';
    } else if (precioCotizadoUnit > perfil.precioReferencialMax) {
      comparacionMercado = 'sobre_rango';
    } else {
      comparacionMercado = 'dentro_rango';
    }
  }

  const multaSinSoapMinUTM = SOAP_MULTA_SIN_SEGURO_UTM.minimo;
  const multaSinSoapMaxUTM = SOAP_MULTA_SIN_SEGURO_UTM.maximo;
  const multaSinSoapMinCLP = Math.round(multaSinSoapMinUTM * valorUTM);
  const multaSinSoapMaxCLP = Math.round(multaSinSoapMaxUTM * valorUTM);

  return {
    tipoVehiculo,
    tipoVehiculoLabel: perfil.label,
    regimenPoliza,
    codigoPolizaCMF: coberturasBase.codigoPolizaCMF,
    cantidadVehiculos,
    valorUF,
    valorUTM,
    coberturasUF,
    coberturasCLP,
    plazoPagoMuerteDias: coberturasBase.plazoPagoMuerteDias,
    plazoPagoGeneralDias: coberturasBase.plazoPagoGeneralDias,
    precioReferencialMinUnit: perfil.precioReferencialMin,
    precioReferencialPromUnit: perfil.precioReferencialProm,
    precioReferencialMaxUnit: perfil.precioReferencialMax,
    precioReferencialMinTotal,
    precioReferencialMaxTotal,
    precioCotizadoUnit,
    precioCotizadoTotal,
    comparacionMercado,
    calendarioRenovacion2027: perfil.calendarioRenovacion2027,
    vigenciaPoliza2027: perfil.vigenciaPoliza2027,
    notaMercado: perfil.notaMercado,
    multaSinSoapMinUTM,
    multaSinSoapMaxUTM,
    multaSinSoapMinCLP,
    multaSinSoapMaxCLP,
  };
}

export function soap2027ToResults(result: Soap2027Result): CalculatorResult[] {
  const plural = result.cantidadVehiculos > 1;
  const sufijoVehiculos = plural ? ` (${result.cantidadVehiculos} vehículos)` : '';

  const textoComparacion =
    result.comparacionMercado === 'bajo_rango'
      ? `Tu cotización (${formatCLP(result.precioCotizadoUnit)}/vehículo) está por debajo del rango referencial habitual (${formatCLP(result.precioReferencialMinUnit)}–${formatCLP(result.precioReferencialMaxUnit)}). Verifica que la póliza corresponda al tipo de vehículo correcto y esté vigente hasta el próximo vencimiento.`
      : result.comparacionMercado === 'sobre_rango'
        ? `Tu cotización (${formatCLP(result.precioCotizadoUnit)}/vehículo) supera el rango referencial habitual (${formatCLP(result.precioReferencialMinUnit)}–${formatCLP(result.precioReferencialMaxUnit)}). Como la cobertura legal SOAP es idéntica en todas las aseguradoras, conviene comparar alternativas.`
        : `Tu cotización (${formatCLP(result.precioCotizadoUnit)}/vehículo) se encuentra dentro del rango referencial de mercado chileno (${formatCLP(result.precioReferencialMinUnit)}–${formatCLP(result.precioReferencialMaxUnit)}).`;

  const results: CalculatorResult[] = [];

  if (result.precioCotizadoTotal > 0) {
    results.push({
      label: `Total SOAP según tu cotización${sufijoVehiculos}`,
      value: result.precioCotizadoTotal,
      format: 'CLP',
      highlight: true,
      note: {
        text: textoComparacion,
      },
    });
  }

  results.push({
    label: `Precio estimado referencial de mercado${sufijoVehiculos}`,
    value: 0,
    format: 'text',
    highlight: result.precioCotizadoTotal === 0,
    textValue: `${formatCLP(result.precioReferencialMinTotal)} – ${formatCLP(result.precioReferencialMaxTotal)} (estimación referencial)`,
    note: {
      text: `No es una tarifa oficial fija: ${result.notaMercado} La póliza SOAP es única y las coberturas legales son idénticas en todas las compañías.`,
      source: { name: 'CMF Educa — SOAP', url: FUENTE_CMF_SOAP },
    },
  });

  const textoRegimen =
    result.regimenPoliza === 'ley_jacinta_2026'
      ? `Ley N° 18.490 modificada por Ley N° 21.797 (Ley Jacinta, póliza CMF ${result.codigoPolizaCMF}, vigente para contratos desde el 9 de febrero de 2026 y todo SOAP 2027).`
      : `Ley N° 18.490 texto anterior a Ley Jacinta (póliza CMF ${result.codigoPolizaCMF}, aplicable solo a seguros contratados antes del 9 de febrero de 2026).`;

  results.push({
    label: `Cobertura por fallecimiento (${result.coberturasUF.fallecimiento} UF por persona)`,
    value: result.coberturasCLP.fallecimiento,
    format: 'CLP',
    highlight: true,
    note: {
      text: `${textoRegimen} Plazo legal de pago en caso de muerte: ${result.plazoPagoMuerteDias} días desde presentados los antecedentes. No acumulable con incapacidad permanente.`,
      source: { name: 'BCN Ley Chile — Ley 18.490', url: FUENTE_LEY_18490 },
    },
  });

  results.push({
    label: `Incapacidad permanente total (${result.coberturasUF.incapacidadPermanenteTotal} UF por persona)`,
    value: result.coberturasCLP.incapacidadPermanenteTotal,
    format: 'CLP',
    note: {
      text: `Indemnización máxima por incapacidad permanente total según póliza única CMF (${result.codigoPolizaCMF}). Plazo de pago: ${result.plazoPagoGeneralDias} días.`,
    },
  });

  results.push({
    label: `Incapacidad permanente parcial (hasta ${result.coberturasUF.incapacidadPermanenteParcialMax} UF)`,
    value: result.coberturasCLP.incapacidadPermanenteParcialMax,
    format: 'CLP',
    note: {
      text: 'Monto proporcional al grado de incapacidad permanente parcial determinado según la tabla de la póliza CMF.',
    },
  });

  results.push({
    label: `Gastos médicos y hospitalarios (hasta ${result.coberturasUF.gastosMedicosMax} UF)`,
    value: result.coberturasCLP.gastosMedicosMax,
    format: 'CLP',
    note: {
      text: 'Cubre atención prehospitalaria, hospitalización, cirugía, prótesis, fármacos y rehabilitación (arancel Nivel 03 MLE FONASA). El SOAP tiene preferencia frente a FONASA, ISAPRE y seguros complementarios. No cubre daños materiales al vehículo ni robo.',
      source: { name: 'CMF Educa — SOAP', url: FUENTE_CMF_SOAP },
    },
  });

  results.push({
    label: 'Calendario obligatorio SOAP 2027',
    value: 0,
    format: 'text',
    textValue: `Renovación: ${result.calendarioRenovacion2027} · Vigencia: ${result.vigenciaPoliza2027}`,
    note: {
      text: 'Requisito obligatorio previo para pagar el Permiso de Circulación 2027. Consulta también nuestra ',
      linkText: 'calculadora de permiso de circulación',
      href: '/calculadoras/calculadora-permiso-circulacion',
      textAfter: '.',
      source: {
        name: 'ChileAtiende — Permiso de Circulación',
        url: FUENTE_CHILEATIENDE_PERMISO,
      },
    },
  });

  results.push({
    label: 'Alerta: multa por circular sin SOAP vigente (1 a 1,5 UTM)',
    value: 0,
    format: 'text',
    advisory: true,
    textValue: `${formatCLP(result.multaSinSoapMinCLP)} – ${formatCLP(result.multaSinSoapMaxCLP)} + retiro del vehículo de circulación`,
    note: {
      text: 'Conducir sin SOAP vigente constituye infracción grave (Ley N° 18.290 arts. 200 y 201), expone al retiro del vehículo a corrales municipales y bloquea la renovación del Permiso de Circulación. Simula más infracciones en la ',
      linkText: 'calculadora de multas de tránsito',
      href: '/calculadoras/calculadora-multas-transito',
      textAfter: '.',
      source: { name: 'BCN Ley Chile — Ley 18.290', url: FUENTE_LEY_18290 },
    },
  });

  return results;
}
