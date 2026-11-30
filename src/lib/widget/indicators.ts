import type { CurrentValues, ValuesSource } from '@/lib/api/current-values';
import { formatCLP } from '@/lib/formatters';
import {
  MESES_ES_CL,
  formatCLP2,
  formatDDMMYYYY,
  toSantiagoParts,
} from '@/lib/seo/live-value-title';

export const WIDGET_METHODOLOGY =
  'Valores referenciales. Revisa fecha y fuente antes de usarlos en un documento legal o tributario.';

export interface WidgetMinimumWage {
  mensual: number;
  vigente_desde: string;
  ley: string;
}

export type WidgetIndicatorId = 'uf' | 'utm' | 'ingreso-minimo';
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

function buildMarketIndicator(id: 'uf' | 'utm', current: CurrentValues | null): WidgetIndicator {
  const title = id === 'uf' ? 'UF' : 'UTM';
  if (!current) return unavailable(id, title);

  const value = current.values[id];
  if (!isReliableAmount(value)) return unavailable(id, title);

  const source = current.indicatorSources[id] ?? current.values.freshness[id];
  const date = parseIndicatorDate(current.dates[id]);
  const parts = date ? toSantiagoParts(date) : null;
  const isFallback = source === 'fallback' || current.values.freshness[id] === 'fallback';

  let dateLabel = 'fecha no disponible';
  if (date && parts) {
    dateLabel =
      id === 'uf'
        ? `observada el ${formatDDMMYYYY(date)}`
        : `vigente para ${MESES_ES_CL[parts.month - 1]} de ${parts.year}`;
  }

  return {
    id,
    title,
    value,
    valueText: id === 'uf' ? formatCLP2(value) : formatCLP(value),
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
      buildMinimumWageIndicator(minimum),
    ],
    showOfficialSourceWarning: Boolean(
      current?.values.health?.stale || current?.values.health?.alert,
    ),
    methodology: WIDGET_METHODOLOGY,
  };
}
