import type { CurrentValues, ValuesSource } from '@/lib/api/current-values';
import { formatCLP, formatCLP2 } from '@/lib/formatters';
import { MESES_ES_CL, formatDDMMYYYY, toSantiagoParts } from '@/lib/seo/live-value-title';

export const WIDGET_METHODOLOGY =
  'Valores referenciales. Revisa fecha y fuente antes de usarlos en un documento legal o tributario.';

export interface WidgetMinimumWage {
  mensual: number;
  vigente_desde: string;
  ley: string;
}

export type WidgetIndicatorId = 'uf' | 'utm' | 'dolar' | 'ingreso-minimo';
export type WidgetIndicatorStatus = 'available' | 'fallback' | 'unavailable';

export interface WidgetIndicator {
  id: WidgetIndicatorId;
  title: string;
  value: number | null;
  valueText: string | null;
  dateLabel: string;
  sourceLabel: string;
  status: WidgetIndicatorStatus;
}

export interface IndicatorsWidgetViewModel {
  indicators: WidgetIndicator[];
  showOfficialSourceWarning: boolean;
  methodology: string;
}

const SOURCE_LABELS: Record<ValuesSource, string> = {
  cmf: 'Comisión para el Mercado Financiero',
  bcentral: 'Banco Central de Chile',
  mindicador: 'Mindicador',
  fallback: 'respaldo diario de CalculaChile',
};

function isReliableAmount(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function parseIndicatorDate(value: string | undefined): Date | null {
  if (!value) return null;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00.000Z` : value;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

function unavailable(id: WidgetIndicatorId, title: string): WidgetIndicator {
  return {
    id,
    title,
    value: null,
    valueText: null,
    dateLabel: 'fecha no disponible',
    sourceLabel: 'no disponible',
    status: 'unavailable',
  };
}

function buildMarketIndicator(
  id: 'uf' | 'utm' | 'dolar',
  current: CurrentValues | null,
): WidgetIndicator {
  const title = id === 'uf' ? 'UF' : id === 'utm' ? 'UTM' : 'Dólar observado';
  if (!current) return unavailable(id, title);

  const value = id === 'dolar' ? current.values.dolar.observado : current.values[id];
  if (!isReliableAmount(value)) return unavailable(id, title);

  const freshnessKey = id === 'dolar' ? 'dolarObservado' : id;
  const source = current.indicatorSources[id] ?? current.values.freshness[freshnessKey];
  const date = parseIndicatorDate(current.dates[id]);
  const parts = date ? toSantiagoParts(date) : null;
  const isFallback = source === 'fallback' || current.values.freshness[freshnessKey] === 'fallback';

  let dateLabel = 'fecha no disponible';
  if (date && parts) {
    dateLabel =
      id === 'utm'
        ? `vigente para ${MESES_ES_CL[parts.month - 1]} de ${parts.year}`
        : id === 'dolar'
          ? `observado el ${formatDDMMYYYY(date)}`
          : `observada el ${formatDDMMYYYY(date)}`;
  }

  return {
    id,
    title,
    value,
    valueText: id === 'utm' ? formatCLP(value) : formatCLP2(value),
    dateLabel,
    sourceLabel: SOURCE_LABELS[source],
    status: isFallback ? 'fallback' : 'available',
  };
}

function buildMinimumWageIndicator(minimum: WidgetMinimumWage): WidgetIndicator {
  const id = 'ingreso-minimo' as const;
  const title = 'Ingreso mínimo mensual';
  if (!isReliableAmount(minimum.mensual)) return unavailable(id, title);

  const date = parseIndicatorDate(minimum.vigente_desde);
  const formattedDate = date ? formatDDMMYYYY(date) : '';

  return {
    id,
    title,
    value: minimum.mensual,
    valueText: formatCLP(minimum.mensual),
    dateLabel: formattedDate ? `vigente desde el ${formattedDate}` : 'fecha no disponible',
    sourceLabel: `Dirección del Trabajo · Ley ${minimum.ley}`,
    status: 'available',
  };
}

/**
 * Adapta los contratos existentes sin sustituir fechas ausentes por la fecha
 * del render ni convertir valores inválidos en $0.
 */
export function buildIndicatorsWidgetViewModel(
  current: CurrentValues | null,
  minimum: WidgetMinimumWage,
): IndicatorsWidgetViewModel {
  return {
    indicators: [
      buildMarketIndicator('uf', current),
      buildMarketIndicator('utm', current),
      buildMarketIndicator('dolar', current),
      buildMinimumWageIndicator(minimum),
    ],
    showOfficialSourceWarning: Boolean(
      current?.values.health?.stale || current?.values.health?.alert,
    ),
    methodology: WIDGET_METHODOLOGY,
  };
}
