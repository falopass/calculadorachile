// ============================================
// Divisas adicionales ↔ CLP (yen, libra, dólar canadiense y australiano,
// peso uruguayo, bitcoin y USDT)
// --------------------------------------------
// Prioridad de la tasa:
// 1) Tasa personalizada del usuario.
// 2) Valor oficial inyectado por la UI (pipeline BCCh / CoinGecko).
// 3) Cotización de mercado obtenida en el navegador con timeout
//    (open.er-api.com para monedas, CoinGecko para cripto).
// 4) Referencia fechada (snapshot del 7 de diciembre de 2026).
// Toda tasa fuera de rango se descarta.
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export type CodigoDivisaExtra = 'JPY' | 'GBP' | 'CAD' | 'AUD' | 'UYU' | 'BTC' | 'USDT';
export type DireccionDivisaExtra = 'a_clp' | 'desde_clp';

export interface DivisaExtraConfig {
  singular: string;
  plural: string;
  /** CLP por 1 unidad, snapshot de referencia. */
  referencia: number;
  rango: [number, number];
  cripto: boolean;
  serieBcch?: string;
  coingeckoId?: string;
}

export const FECHA_REFERENCIA_DIVISAS_EXTRA = '2026-12-07';

export const DIVISAS_EXTRA: Record<CodigoDivisaExtra, DivisaExtraConfig> = {
  JPY: { singular: 'yen japonés', plural: 'yenes japoneses', referencia: 6.405, rango: [2, 20], cripto: false, serieBcch: 'F072.CLP.JPY.N.O.D' },
  GBP: { singular: 'libra esterlina', plural: 'libras esterlinas', referencia: 1335.11, rango: [500, 3000], cripto: false, serieBcch: 'F072.CLP.GBP.N.O.D' },
  CAD: { singular: 'dólar canadiense', plural: 'dólares canadienses', referencia: 723.07, rango: [300, 2000], cripto: false, serieBcch: 'F072.CLP.CAD.N.O.D' },
  AUD: { singular: 'dólar australiano', plural: 'dólares australianos', referencia: 677.51, rango: [300, 2000], cripto: false, serieBcch: 'F072.CLP.AUD.N.O.D' },
  UYU: { singular: 'peso uruguayo', plural: 'pesos uruguayos', referencia: 25.18, rango: [5, 100], cripto: false, serieBcch: 'F072.CLP.UYU.N.O.D' },
  BTC: { singular: 'bitcoin', plural: 'bitcoins', referencia: 48_792_211, rango: [5_000_000, 1_000_000_000], cripto: true, coingeckoId: 'bitcoin' },
  USDT: { singular: 'USDT (Tether)', plural: 'USDT', referencia: 1026.52, rango: [300, 2500], cripto: true, coingeckoId: 'tether' },
};

export const BCCH_TIPO_CAMBIO_URL =
  'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL';
export const COINGECKO_API_URL = 'https://docs.coingecko.com/reference/simple-price';
export const EXCHANGE_RATE_API_URL = 'https://www.exchangerate-api.com/docs/free';

export type OrigenTasa = 'personalizada' | 'oficial' | 'mercado' | 'referencia';

export interface TasaDivisa {
  valor: number;
  origen: Exclude<OrigenTasa, 'personalizada'>;
  fecha?: string;
}

export interface DivisaExtraClpInput {
  monto: number;
  direccion: DireccionDivisaExtra;
  tasaPersonalizada?: number;
}

export interface DivisaExtraClpResult {
  codigo: CodigoDivisaExtra;
  monto: number;
  direccion: DireccionDivisaExtra;
  tasa: number;
  origen: OrigenTasa;
  fecha?: string;
  resultado: number;
}

export function tasaEnRango(codigo: CodigoDivisaExtra, valor: unknown): valor is number {
  const [min, max] = DIVISAS_EXTRA[codigo].rango;
  return typeof valor === 'number' && Number.isFinite(valor) && valor >= min && valor <= max;
}

export function calculateDivisaExtraClp(
  codigo: CodigoDivisaExtra,
  input: DivisaExtraClpInput,
  tasaDisponible?: TasaDivisa | null,
): DivisaExtraClpResult {
  const cfg = DIVISAS_EXTRA[codigo];
  const monto = Math.max(0, Number.isFinite(input.monto) ? input.monto : 0);
  let tasa: number;
  let origen: OrigenTasa;
  let fecha: string | undefined;
  if (input.tasaPersonalizada != null && input.tasaPersonalizada > 0) {
    tasa = input.tasaPersonalizada;
    origen = 'personalizada';
  } else if (tasaDisponible && tasaEnRango(codigo, tasaDisponible.valor)) {
    tasa = tasaDisponible.valor;
    origen = tasaDisponible.origen;
    fecha = tasaDisponible.fecha;
  } else {
    tasa = cfg.referencia;
    origen = 'referencia';
    fecha = FECHA_REFERENCIA_DIVISAS_EXTRA;
  }
  const direccion: DireccionDivisaExtra = input.direccion === 'desde_clp' ? 'desde_clp' : 'a_clp';
  const decimales = cfg.cripto ? 8 : 2;
  const resultado =
    direccion === 'a_clp' ? Math.round(monto * tasa) : Number((monto / tasa).toFixed(decimales));
  return { codigo, monto, direccion, tasa, origen, fecha, resultado };
}

function etiquetaOrigen(r: DivisaExtraClpResult): string {
  const cfg = DIVISAS_EXTRA[r.codigo];
  if (r.origen === 'personalizada') return 'Tasa ingresada por ti.';
  if (cfg.cripto) {
    if (r.origen === 'oficial') {
      return `Cotización referencial de mercado (CoinGecko)${r.fecha ? ` del ${r.fecha}` : ''}. Los criptoactivos tienen alta volatilidad y cada exchange aplica spread y comisiones propias.`;
    }
    if (r.origen === 'mercado') {
      return `Cotización de mercado (CoinGecko) obtenida al abrir la calculadora${r.fecha ? ` (${r.fecha})` : ''}. Es solo referencial: el precio final varía según liquidez, volatilidad y spread de tu exchange o P2P.`;
    }
    return `Referencia fechada del ${r.fecha ?? FECHA_REFERENCIA_DIVISAS_EXTRA}: no corresponde al precio actual. En criptoactivos el precio cambia minuto a minuto; ingresa la cotización de tu exchange o plataforma P2P.`;
  }
  switch (r.origen) {
    case 'oficial':
      return `Tipo de cambio referencial del Banco Central${r.fecha ? ` (${r.fecha})` : ''}; no incluye spread ni comisiones de bancos, tarjetas o casas de cambio en Chile.`;
    case 'mercado':
      return `Cotización referencial de mercado al abrir la calculadora${r.fecha ? ` (${r.fecha})` : ''}; los bancos, tarjetas y casas de cambio en Chile aplican su propio tipo de cambio de compra y venta.`;
    default:
      return `Referencia fechada del ${r.fecha ?? FECHA_REFERENCIA_DIVISAS_EXTRA}: no corresponde a la cotización de hoy. Ingresa la tasa de tu banco, tarjeta o casa de cambio para un cálculo exacto.`;
  }
}

export function divisaExtraClpToResults(r: DivisaExtraClpResult): CalculatorResult[] {
  const cfg = DIVISAS_EXTRA[r.codigo];
  const fuente = cfg.cripto
    ? { name: 'CoinGecko — API de precios', url: COINGECKO_API_URL }
    : { name: `Banco Central de Chile — serie ${cfg.serieBcch}`, url: `${BCCH_TIPO_CAMBIO_URL}?idSerie=${cfg.serieBcch}` };
  const resultadoTexto =
    r.direccion === 'a_clp'
      ? undefined
      : `${r.resultado.toLocaleString('es-CL', { maximumFractionDigits: cfg.cripto ? 8 : 2 })} ${r.codigo}`;
  return [
    r.direccion === 'a_clp'
      ? { label: `${r.monto.toLocaleString('es-CL', { maximumFractionDigits: cfg.cripto ? 8 : 2 })} ${r.codigo} en pesos chilenos`, value: r.resultado, format: 'CLP', highlight: true }
      : {
          label: `$${r.monto.toLocaleString('es-CL')} en ${cfg.plural}`,
          value: r.resultado,
          format: 'text',
          textValue: resultadoTexto,
          highlight: true,
        },
    {
      label: `Tipo de cambio (CLP por 1 ${r.codigo})`,
      value: Math.round(r.tasa * 10000) / 10000,
      format: 'number',
      note: { text: etiquetaOrigen(r), source: fuente },
    },
  ];
}

// ---------- Cotización en vivo (solo navegador) ----------

const cacheMercado = new Map<CodigoDivisaExtra, TasaDivisa>();

async function fetchJson(url: string, timeoutMs: number): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { accept: 'application/json' } });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Obtiene la cotización de mercado con timeout. Nunca lanza: devuelve null
 * si falla la red, el JSON no trae el dato o el valor está fuera de rango.
 */
export async function obtenerTasaMercado(
  codigo: CodigoDivisaExtra,
  timeoutMs = 3000,
): Promise<TasaDivisa | null> {
  const enCache = cacheMercado.get(codigo);
  if (enCache) return enCache;
  if (typeof fetch !== 'function') return null;
  const cfg = DIVISAS_EXTRA[codigo];
  try {
    let valor: unknown = null;
    let fecha: string | undefined;
    if (cfg.coingeckoId) {
      const data = (await fetchJson(
        `https://api.coingecko.com/api/v3/simple/price?ids=${cfg.coingeckoId}&vs_currencies=clp&include_last_updated_at=true`,
        timeoutMs,
      )) as Record<string, { clp?: number; last_updated_at?: number }> | null;
      const fila = data?.[cfg.coingeckoId];
      valor = fila?.clp;
      if (typeof fila?.last_updated_at === 'number') {
        fecha = new Date(fila.last_updated_at * 1000).toISOString().slice(0, 10);
      }
    } else {
      const data = (await fetchJson('https://open.er-api.com/v6/latest/CLP', timeoutMs)) as {
        rates?: Record<string, number>;
        time_last_update_unix?: number;
      } | null;
      const porClp = data?.rates?.[codigo];
      valor = typeof porClp === 'number' && porClp > 0 ? 1 / porClp : null;
      if (typeof data?.time_last_update_unix === 'number') {
        fecha = new Date(data.time_last_update_unix * 1000).toISOString().slice(0, 10);
      }
    }
    if (!tasaEnRango(codigo, valor)) return null;
    const tasa: TasaDivisa = { valor, origen: 'mercado', fecha };
    cacheMercado.set(codigo, tasa);
    return tasa;
  } catch {
    return null;
  }
}
