// Adapta el documento cron-fed `official-data` al contrato `CurrentValues`
// usado por widgets y páginas. No inventa campos: si un valor central falta,
// el caller debe seguir con LAST_LIVE/fuentes vivas/snapshot.

import {
  getValuesHealth,
  normalizeIndicatorDate,
  fechaIndicadorSantiago,
  type CurrentValues,
  type DivisaExtraCode,
  type DivisasExtraMap,
  type ValuesSource,
} from '@/lib/api/current-values';
import { FALLBACK_VALUES } from '@/lib/values/fallback';
import { readOfficialData } from './store';
import type { IndicadorOficial, OfficialDataDocument } from './types';

function sourceOf(indicator: IndicadorOficial): ValuesSource {
  return indicator.fuente === 'cmf' || indicator.fuente === 'bcentral' || indicator.fuente === 'mindicador'
    ? indicator.fuente
    : 'fallback';
}

function dateOf(indicator: IndicadorOficial): string | undefined {
  return normalizeIndicatorDate(indicator.fecha);
}

/** Devuelve null si UF, UTM o dólar observado no están en el store cron-fed. */
export function currentValuesFromOfficialDocument(doc: OfficialDataDocument): CurrentValues | null {
  const uf = doc.indicadores.uf;
  const utm = doc.indicadores.utm;
  const dolar = doc.indicadores.dolar;
  if (!uf || !utm || !dolar) return null;

  // Dólar venta y euro no alimentan el widget; si aún no están en el store,
  // se completa con el snapshot local para mantener el contrato aditivo de
  // `/api/values` sin impedir el uso de los valores centrales oficiales.
  const venta = doc.indicadores.dolarVenta;
  const euro = doc.indicadores.euro;
  const freshness = {
    uf: sourceOf(uf),
    utm: sourceOf(utm),
    dolarObservado: sourceOf(dolar),
    dolarVenta: venta ? sourceOf(venta) : 'fallback' as const,
    euro: euro ? sourceOf(euro) : 'fallback' as const,
  };

  const extraPairs: ReadonlyArray<readonly [DivisaExtraCode, IndicadorOficial | undefined]> = [
    ['JPY', doc.indicadores.yenJapones],
    ['GBP', doc.indicadores.libraEsterlina],
    ['CAD', doc.indicadores.dolarCanadiense],
    ['AUD', doc.indicadores.dolarAustraliano],
    ['UYU', doc.indicadores.pesoUruguayo],
    ['BTC', doc.indicadores.bitcoin],
    ['USDT', doc.indicadores.usdt],
  ];
  const divisasExtra: DivisasExtraMap = {};
  let divisasExtraFecha: string | undefined;
  let hasDivisasExtra = false;
  for (const [code, ind] of extraPairs) {
    if (!ind || !Number.isFinite(ind.valor) || ind.valor <= 0) continue;
    divisasExtra[code] = ind.valor;
    hasDivisasExtra = true;
    const dia = fechaIndicadorSantiago(dateOf(ind));
    if (dia && (!divisasExtraFecha || dia > divisasExtraFecha)) {
      divisasExtraFecha = dia;
    }
  }

  const ufDate = dateOf(uf);
  const utmDate = dateOf(utm);
  const dolarDate = dateOf(dolar);
  return {
    values: {
      uf: uf.valor,
      utm: utm.valor,
      dolar: {
        observado: dolar.valor,
        venta: venta?.valor ?? FALLBACK_VALUES.dolar.venta,
      },
      euro: euro?.valor ?? FALLBACK_VALUES.euro,
      ...(hasDivisasExtra ? { divisasExtra, divisasExtraFecha } : {}),
      updatedAt: doc.generatedAt,
      ufFecha: fechaIndicadorSantiago(ufDate),
      utmFecha: fechaIndicadorSantiago(utmDate),
      dolarFecha: fechaIndicadorSantiago(dolarDate),
      source: sourceOf(uf),
      freshness,
      health: getValuesHealth(freshness, FALLBACK_VALUES.asOf),
    },
    dates: {
      uf: ufDate,
      utm: utmDate,
      dolar: dolarDate,
    },
    indicatorSources: {
      uf: sourceOf(uf),
      utm: sourceOf(utm),
      dolar: sourceOf(dolar),
    },
  };
}

export async function readCurrentValuesFromOfficialStore(): Promise<CurrentValues | null> {
  const doc = await readOfficialData();
  return doc ? currentValuesFromOfficialDocument(doc) : null;
}
