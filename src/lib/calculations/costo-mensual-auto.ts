// ============================================
// Calculadora de Costo Mensual de Mantener un Auto (Chile 2026)
// Combustible mensual (km/mes, rendimiento, precio $/L),
// TAG/peajes, seguro automotriz y prorrateo mensual (/12)
// de permiso de circulación, SOAP, revisión técnica y mantenciones,
// más costo anual y costo real por kilómetro recorrido.
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const FUENTE_CNE_COMBUSTIBLES =
  'https://www.cne.cl/estadisticas/hidrocarburos/';
export const FUENTE_SII_TASACION_AUTO =
  'https://www.sii.cl/destacados/tasacion_vehiculos/2026/';
export const FUENTE_CMF_SOAP =
  'https://www.cmfchile.cl/educa/621/w3-propertyvalue-565.html';
export const FUENTE_PRT_REVISION =
  'https://www.prt.cl/Paginas/RevisionTecnica.aspx';

export interface CostoMensualAutoInput {
  /** Kilómetros recorridos al mes. */
  kmMensuales: number;
  /** Rendimiento promedio del vehículo (km/L). */
  rendimientoKmL: number;
  /** Precio del combustible (bencina o diésel) en CLP por litro. */
  precioCombustible: number;
  /** Gasto mensual en TAG y peajes en CLP (opcional, default 0). */
  tagPeajesMensual?: number;
  /** Prima mensual del seguro automotriz en CLP (opcional, default 0). */
  seguroAutomotrizMensual?: number;
  /** Permiso de circulación anual en CLP (se prorratea en 12 meses; opcional, default 0). */
  permisoCirculacionAnual?: number;
  /** Seguro Obligatorio de Accidentes Personales (SOAP) anual en CLP (se prorratea en 12; opcional, default 0). */
  soapAnual?: number;
  /** Revisión técnica anual en CLP (se prorratea en 12; opcional, default 0). */
  revisionTecnicaAnual?: number;
  /** Mantenciones anuales estimadas (aceite, filtros, frenos, neumáticos) en CLP (se prorratea en 12; opcional, default 0). */
  mantencionesAnual?: number;
}

export interface CostoMensualAutoResult {
  kmMensuales: number;
  kmAnuales: number;
  /** Litros consumidos al mes (1 decimal). */
  litrosMensuales: number;
  /** Gasto mensual en combustible (CLP). */
  combustibleMensual: number;
  /** Costo de combustible por kilómetro recorrido (CLP/km). */
  costoCombustiblePorKm: number;
  tagPeajesMensual: number;
  seguroAutomotrizMensual: number;
  /** Permiso de circulación prorrateado al mes (anual ÷ 12, CLP). */
  permisoCirculacionMensual: number;
  /** SOAP prorrateado al mes (anual ÷ 12, CLP). */
  soapMensual: number;
  /** Revisión técnica prorrateada al mes (anual ÷ 12, CLP). */
  revisionTecnicaMensual: number;
  /** Mantenciones anuales prorrateadas al mes (anual ÷ 12, CLP). */
  mantencionesMensual: number;
  /** Suma mensual de los 4 gastos anuales prorrateados (CLP). */
  gastosAnualesProrrateadosMensual: number;
  /** Total de gastos anuales ingresados antes de prorratear (CLP). */
  gastosAnualesTotales: number;
  /** Costo mensual total estimado de mantener el auto (CLP). */
  costoMensualTotal: number;
  /** Costo anual total estimado (CLP), sin acumular error de redondeo por división entre 12. */
  costoAnualTotal: number;
  /** Costo real por kilómetro recorrido considerando todos los ítems (CLP/km). */
  costoPorKm: number;
  /** Peso del combustible sobre el costo mensual total (% con 1 decimal). */
  participacionCombustiblePct: number;
}

function safeNonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

/**
 * Calcula el costo mensual, anual y por kilómetro de mantener un vehículo en Chile.
 *
 * Redondeo:
 * - Los prorrateos mensuales (÷ 12) y el combustible se suman con precisión completa y se
 *   redondean al peso chileno (`Math.round`) al final, evitando errores acumulados al anualizar.
 * - Si `rendimientoKmL <= 0`, el combustible se trata como $0 sin dividir por cero.
 * - Si `kmMensuales <= 0`, el costo por kilómetro es $0 (los costos fijos siguen sumándose).
 */
export function calculateCostoMensualAuto(
  input: CostoMensualAutoInput,
): CostoMensualAutoResult {
  const kmMensuales = safeNonNegative(input.kmMensuales);
  const rendimiento = safeNonNegative(input.rendimientoKmL);
  const precioCombustible = safeNonNegative(input.precioCombustible);

  const tagMensual = safeNonNegative(input.tagPeajesMensual ?? 0);
  const seguroMensual = safeNonNegative(input.seguroAutomotrizMensual ?? 0);
  const permisoAnual = safeNonNegative(input.permisoCirculacionAnual ?? 0);
  const soapAnual = safeNonNegative(input.soapAnual ?? 0);
  const revisionAnual = safeNonNegative(input.revisionTecnicaAnual ?? 0);
  const mantencionesAnual = safeNonNegative(input.mantencionesAnual ?? 0);

  const litrosExactos = rendimiento > 0 ? kmMensuales / rendimiento : 0;
  const combustibleExacto = litrosExactos * precioCombustible;
  const costoCombustibleKmExacto = rendimiento > 0 ? precioCombustible / rendimiento : 0;

  const gastosAnualesExactos = permisoAnual + soapAnual + revisionAnual + mantencionesAnual;
  const gastosAnualesMensualExacto = gastosAnualesExactos / 12;

  const costoMensualExacto =
    combustibleExacto + tagMensual + seguroMensual + gastosAnualesMensualExacto;
  const costoAnualExacto =
    (combustibleExacto + tagMensual + seguroMensual) * 12 + gastosAnualesExactos;

  const costoPorKm = kmMensuales > 0 ? Math.round(costoMensualExacto / kmMensuales) : 0;
  const participacionCombustiblePct =
    costoMensualExacto > 0
      ? Math.round((combustibleExacto / costoMensualExacto) * 1000) / 10
      : 0;

  return {
    kmMensuales: Math.round(kmMensuales),
    kmAnuales: Math.round(kmMensuales * 12),
    litrosMensuales: Math.round(litrosExactos * 10) / 10,
    combustibleMensual: Math.round(combustibleExacto),
    costoCombustiblePorKm: Math.round(costoCombustibleKmExacto),
    tagPeajesMensual: Math.round(tagMensual),
    seguroAutomotrizMensual: Math.round(seguroMensual),
    permisoCirculacionMensual: Math.round(permisoAnual / 12),
    soapMensual: Math.round(soapAnual / 12),
    revisionTecnicaMensual: Math.round(revisionAnual / 12),
    mantencionesMensual: Math.round(mantencionesAnual / 12),
    gastosAnualesProrrateadosMensual: Math.round(gastosAnualesMensualExacto),
    gastosAnualesTotales: Math.round(gastosAnualesExactos),
    costoMensualTotal: Math.round(costoMensualExacto),
    costoAnualTotal: Math.round(costoAnualExacto),
    costoPorKm,
    participacionCombustiblePct,
  };
}

export function costoMensualAutoToResults(
  result: CostoMensualAutoResult,
): CalculatorResult[] {
  return [
    {
      label: 'Costo mensual total estimado',
      value: result.costoMensualTotal,
      format: 'CLP',
      highlight: true,
      note: {
        text: 'Incluye combustible, TAG/peajes, seguro automotriz y el prorrateo mensual (÷ 12) de permiso, SOAP, revisión técnica y mantenciones. No incluye cuota de crédito ni depreciación.',
      },
    },
    {
      label: 'Costo anual total estimado',
      value: result.costoAnualTotal,
      format: 'CLP',
      highlight: true,
    },
    {
      label: 'Costo real por kilómetro',
      value: result.costoPorKm,
      format: 'CLP',
      highlight: true,
      note: {
        text:
          result.kmMensuales > 0
            ? `Calculado dividiendo tu gasto mensual total entre ${result.kmMensuales.toLocaleString('es-CL')} km/mes (${result.kmAnuales.toLocaleString('es-CL')} km/año).`
            : 'Ingresa los kilómetros mensuales recorridos para obtener el costo por km.',
      },
    },
    {
      label: 'Combustible mensual',
      value: result.combustibleMensual,
      format: 'CLP',
      note: {
        text: 'Basado en el precio por litro y rendimiento ingresados (puedes consultar precios locales en bencinaenlinea.cl).',
        source: { name: 'CNE — Precios de combustibles', url: FUENTE_CNE_COMBUSTIBLES },
      },
    },
    {
      label: 'Litros estimados al mes',
      value: result.litrosMensuales,
      format: 'number',
    },
    {
      label: 'Solo combustible por kilómetro',
      value: result.costoCombustiblePorKm,
      format: 'CLP',
    },
    {
      label: 'TAG y peajes mensuales',
      value: result.tagPeajesMensual,
      format: 'CLP',
      note: {
        text: '¿Necesitas estimar tus pórticos urbanos? Prueba la ',
        linkText: 'calculadora de costo de TAG',
        href: '/calculadoras/calculadora-costo-tag',
        textAfter: '.',
      },
    },
    {
      label: 'Seguro automotriz mensual',
      value: result.seguroAutomotrizMensual,
      format: 'CLP',
    },
    {
      label: 'Permiso de circulación (mensualizado)',
      value: result.permisoCirculacionMensual,
      format: 'CLP',
      note: {
        text: 'Valor anual dividido en 12 meses. Estima tu permiso con la ',
        linkText: 'calculadora de permiso de circulación',
        href: '/calculadoras/calculadora-permiso-circulacion',
        textAfter: '.',
        source: { name: 'SII — Tasación Fiscal de Vehículos 2026', url: FUENTE_SII_TASACION_AUTO },
      },
    },
    {
      label: 'SOAP anual (mensualizado)',
      value: result.soapMensual,
      format: 'CLP',
      note: {
        text: 'Seguro Obligatorio de Accidentes Personales (Ley 18.490) prorrateado en 12 meses.',
        source: { name: 'CMF Educa — SOAP', url: FUENTE_CMF_SOAP },
      },
    },
    {
      label: 'Revisión técnica (mensualizada)',
      value: result.revisionTecnicaMensual,
      format: 'CLP',
      note: {
        text: 'Tarifa anual de planta de revisión técnica prorrateada en 12 meses.',
        source: { name: 'MTT / PRT — Revisión Técnica', url: FUENTE_PRT_REVISION },
      },
    },
    {
      label: 'Mantenciones anuales (mensualizadas)',
      value: result.mantencionesMensual,
      format: 'CLP',
    },
    {
      label: 'Peso del combustible en el gasto total (%)',
      value: result.participacionCombustiblePct,
      format: 'percentage',
    },
  ];
}
