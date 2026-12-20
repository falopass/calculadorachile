// Pipeline consolidado de indicadores oficiales. Pensado para el cron del Worker
// y para /api/values/refresh: busca CMF primero, BCentral segundo, y conserva
// el último valor válido cuando una fuente falla.

import { fetchBCentral, fetchLatestEntry, type BCentralCredentials } from '@/lib/api/bcentral';
import { BCENTRAL_CODES } from '@/lib/api/codigos';
import { FALLBACK_VALUES } from '@/lib/values/fallback';
import { fetchMindicadorValores } from '@/lib/api/mindicador';
import { writeLastLiveValues } from '@/lib/api/current-values';
import { currentValuesFromOfficialDocument } from './current-values';
import { fetchCmfIpcSerie, fetchCmfLatest, fetchCmfTmc } from './cmf';
import { readOfficialData, writeOfficialData } from './store';
import type {
  FuenteHealth,
  IndicadorOficial,
  IndicadorOficialKey,
  OfficialDataDocument,
  OfficialEnv,
  ObservacionOficial,
} from './types';

const BCCH_URL = 'https://si3.bcentral.cl/';
const CMF_URL = 'https://api.cmfchile.cl/documentacion/index.html';
const COINGECKO_URL = 'https://docs.coingecko.com/reference/simple-price';
const COINGECKO_API = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,tether&vs_currencies=clp&include_last_updated_at=true';

const RANGOS: Record<IndicadorOficialKey, [number, number]> = {
  uf: [10_000, 100_000],
  utm: [20_000, 150_000],
  dolar: [300, 2_500],
  dolarVenta: [300, 2_500],
  euro: [300, 2_500],
  pesoArgentino: [0.01, 100],
  realBrasileno: [20, 1_000],
  solPeruano: [20, 1_000],
  yuan: [20, 1_000],
  yenJapones: [2, 20],
  libraEsterlina: [500, 3_000],
  dolarCanadiense: [300, 2_000],
  dolarAustraliano: [300, 2_000],
  pesoUruguayo: [5, 100],
  bitcoin: [5_000_000, 1_000_000_000],
  usdt: [300, 2_500],
  cobre: [1, 20],
  tpm: [0, 30],
  imacec: [40, 200],
  ipcMensual: [-10, 15],
  tmc: [0, 100],
  tip: [0, 100],
  tabUf360: [0, 50],
};

export function valorEnRango(key: IndicadorOficialKey, valor: number): boolean {
  const [min, max] = RANGOS[key];
  return Number.isFinite(valor) && valor >= min && valor <= max;
}

function mk(
  key: IndicadorOficialKey,
  valor: number,
  fecha: string,
  fuente: 'cmf' | 'bcentral' | 'mindicador' | 'fallback' | 'coingecko',
  unidad: string,
  frecuencia: 'diaria' | 'mensual',
  detalle?: string,
  serie?: ObservacionOficial[],
): IndicadorOficial | null {
  if (!valorEnRango(key, valor) || !fecha) return null;
  return {
    key,
    valor,
    fecha,
    fuente,
    fuenteNombre:
      fuente === 'cmf'
        ? 'Comisión para el Mercado Financiero (CMF)'
        : fuente === 'bcentral'
          ? 'Banco Central de Chile'
          : fuente === 'mindicador'
            ? 'mindicador.cl'
            : fuente === 'coingecko'
              ? 'CoinGecko (precio de mercado agregado)'
              : 'snapshot local de último valor válido',
    fuenteUrl:
      fuente === 'cmf'
        ? CMF_URL
        : fuente === 'bcentral'
          ? BCCH_URL
          : fuente === 'mindicador'
            ? 'https://mindicador.cl/'
            : fuente === 'coingecko'
              ? COINGECKO_URL
              : 'https://calculadorachile.cl/metodologia',
    unidad,
    frecuencia,
    detalle,
    serie,
  };
}

interface SerieConfig {
  key: IndicadorOficialKey;
  cmf?: 'uf' | 'utm' | 'dolar' | 'euro' | 'ipc' | 'tip' | 'tab';
  bcentral?: string;
  unidad: string;
  frecuencia: 'diaria' | 'mensual';
  detalle?: string;
  mindicador?: 'uf' | 'utm' | 'dolar' | 'euro';
}

const CONFIG: SerieConfig[] = [
  { key: 'uf', cmf: 'uf', bcentral: BCENTRAL_CODES.UF_DIARIO, mindicador: 'uf', unidad: 'CLP', frecuencia: 'diaria' },
  { key: 'utm', cmf: 'utm', bcentral: BCENTRAL_CODES.UTM_MENSUAL, mindicador: 'utm', unidad: 'CLP', frecuencia: 'mensual' },
  { key: 'dolar', cmf: 'dolar', bcentral: BCENTRAL_CODES.DOLAR_OBSERVADO, mindicador: 'dolar', unidad: 'CLP por dólar', frecuencia: 'diaria' },
  { key: 'dolarVenta', bcentral: BCENTRAL_CODES.DOLAR_VENTA, unidad: 'CLP por dólar', frecuencia: 'diaria' },
  { key: 'euro', cmf: 'euro', bcentral: BCENTRAL_CODES.EURO_OBSERVADO, mindicador: 'euro', unidad: 'CLP por euro', frecuencia: 'diaria' },
  { key: 'pesoArgentino', bcentral: BCENTRAL_CODES.PESO_ARGENTINO, unidad: 'CLP por peso argentino', frecuencia: 'diaria', detalle: 'Tipo de cambio nominal referencial BCCh F072.CLP.ARS.N.O.D' },
  { key: 'realBrasileno', bcentral: BCENTRAL_CODES.REAL_BRASILENO, unidad: 'CLP por real', frecuencia: 'diaria', detalle: 'Tipo de cambio nominal referencial BCCh F072.CLP.BRL.N.O.D' },
  { key: 'solPeruano', bcentral: BCENTRAL_CODES.SOL_PERUANO, unidad: 'CLP por sol', frecuencia: 'diaria', detalle: 'Tipo de cambio nominal referencial BCCh F072.CLP.PEN.N.O.D' },
  { key: 'yuan', bcentral: BCENTRAL_CODES.YUAN, unidad: 'CLP por yuan', frecuencia: 'diaria', detalle: 'Tipo de cambio nominal BCCh F072.CLP.CNY.N.O.D' },
  { key: 'yenJapones', bcentral: BCENTRAL_CODES.YEN_JAPONES, unidad: 'CLP por yen', frecuencia: 'diaria', detalle: 'Tipo de cambio nominal BCCh F072.CLP.JPY.N.O.D' },
  { key: 'libraEsterlina', bcentral: BCENTRAL_CODES.LIBRA_ESTERLINA, unidad: 'CLP por libra esterlina', frecuencia: 'diaria', detalle: 'Tipo de cambio nominal BCCh F072.CLP.GBP.N.O.D' },
  { key: 'dolarCanadiense', bcentral: BCENTRAL_CODES.DOLAR_CANADIENSE, unidad: 'CLP por dólar canadiense', frecuencia: 'diaria', detalle: 'Tipo de cambio nominal BCCh F072.CLP.CAD.N.O.D' },
  { key: 'dolarAustraliano', bcentral: BCENTRAL_CODES.DOLAR_AUSTRALIANO, unidad: 'CLP por dólar australiano', frecuencia: 'diaria', detalle: 'Tipo de cambio nominal BCCh F072.CLP.AUD.N.O.D' },
  { key: 'pesoUruguayo', bcentral: BCENTRAL_CODES.PESO_URUGUAYO, unidad: 'CLP por peso uruguayo', frecuencia: 'diaria', detalle: 'Tipo de cambio nominal referencial BCCh F072.CLP.UYU.N.O.D' },
  { key: 'cobre', bcentral: BCENTRAL_CODES.COBRE_DIARIO, unidad: 'USD por libra', frecuencia: 'diaria', detalle: 'Cobre refinado BML BCCh F019.PPB.PRE.100.D' },
  { key: 'tpm', bcentral: BCENTRAL_CODES.TPM, unidad: '% anual', frecuencia: 'diaria', detalle: 'Tasa de Política Monetaria BCCh F022.TPM.TIN.D001.NO.Z.D' },
  { key: 'imacec', bcentral: BCENTRAL_CODES.IMACEC, unidad: 'índice 2018=100', frecuencia: 'mensual', detalle: 'Imacec empalmado serie original BCCh F032.IMC.IND.Z.Z.EP18.Z.Z.0.M' },
  { key: 'ipcMensual', cmf: 'ipc', bcentral: BCENTRAL_CODES.IPC_VARIACION_MENSUAL, unidad: '% mensual', frecuencia: 'mensual', detalle: 'IPC empalmado base 2023, variación mensual (INE/BCCh F074.IPC.VAR.Z.EP23.C.M)' },
  { key: 'tip', cmf: 'tip', unidad: '% anual', frecuencia: 'mensual', detalle: 'Tasa de Interés Promedio CMF' },
  { key: 'tabUf360', cmf: 'tab', unidad: '% anual', frecuencia: 'diaria', detalle: 'Tasa TAB UF 360 CMF' },
];

function fallbackValue(key: IndicadorOficialKey): { valor: number; fecha: string } | null {
  const observed = FALLBACK_VALUES.observedAsOf as Record<string, string | undefined>;
  const map: Partial<Record<IndicadorOficialKey, number>> = {
    uf: FALLBACK_VALUES.uf,
    utm: FALLBACK_VALUES.utm,
    dolar: FALLBACK_VALUES.dolar.observado,
    euro: FALLBACK_VALUES.euro,
    pesoArgentino: FALLBACK_VALUES.pesoArgentino,
    ipcMensual: FALLBACK_VALUES.ipcMensual ?? undefined,
  };
  const valor = map[key];
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return null;
  // El IPC mensual solo vale con su propio período; nunca con la fecha de otra serie.
  const fecha = key === 'ipcMensual'
    ? observed.ipcMensual
    : (observed[key] ?? observed.dolarObservado ?? FALLBACK_VALUES.asOf);
  if (!fecha) return null;
  return { valor, fecha };
}

async function serieRecienteBCentral(
  code: string,
  credentials: BCentralCredentials,
  months: number,
): Promise<ObservacionOficial[]> {
  const hasta = new Date();
  const desde = new Date(Date.UTC(hasta.getUTCFullYear(), hasta.getUTCMonth() - months, 1));
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  const rows = await fetchBCentral(code, fmt(desde), fmt(hasta), credentials);
  return rows
    .filter((r) => Number.isFinite(r.valor))
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .slice(0, months)
    .map((r) => ({ fecha: r.fecha, valor: r.valor }));
}


interface CoinGeckoPrecio {
  clp?: number;
  last_updated_at?: number;
}

/** BTC y USDT en CLP desde CoinGecko. Nunca lanza: si falla, devuelve null y se conserva el último valor válido. */
async function fetchCoinGecko(): Promise<{ bitcoin?: CoinGeckoPrecio; tether?: CoinGeckoPrecio } | null> {
  try {
    const res = await fetch(COINGECKO_API, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(3_500) });
    if (!res.ok) return null;
    const json = (await res.json()) as { bitcoin?: CoinGeckoPrecio; tether?: CoinGeckoPrecio };
    return json && typeof json === 'object' ? json : null;
  } catch {
    return null;
  }
}

function fechaCoinGecko(precio: CoinGeckoPrecio | undefined): string {
  const ts = precio?.last_updated_at;
  return typeof ts === 'number' && Number.isFinite(ts) ? new Date(ts * 1000).toISOString() : new Date().toISOString();
}

const INDEXNOW_KEY = '4086dac7730f55ca0838c2cdf52174fe';
const INDEXNOW_URLS: Partial<Record<IndicadorOficialKey, string[]>> = {
  euro: ['https://calculadorachile.cl/euro-hoy', 'https://calculadorachile.cl/calculadoras/calculadora-conversor-divisas'],
  ipcMensual: ['https://calculadorachile.cl/ipc-del-mes', 'https://calculadorachile.cl/calculadoras/calculadora-ipc'],
  tpm: ['https://calculadorachile.cl/tasa-de-politica-monetaria-hoy'],
  cobre: ['https://calculadorachile.cl/precio-del-cobre-hoy'],
  tmc: ['https://calculadorachile.cl/tasa-maxima-convencional', 'https://calculadorachile.cl/calculadoras/calculadora-credito-consumo'],
  uf: ['https://calculadorachile.cl/calculadoras/calculadora-uf-clp'],
  utm: ['https://calculadorachile.cl/calculadoras/calculadora-utm-clp'],
  dolar: ['https://calculadorachile.cl/calculadoras/calculadora-conversor-divisas'],
};

/** IndexNow solo para URLs cuyo valor observado realmente cambió. */
async function submitChangedUrls(previous: OfficialDataDocument | null, next: OfficialDataDocument): Promise<void> {
  const urls = new Set<string>();
  for (const [key, urlsForKey] of Object.entries(INDEXNOW_URLS) as [IndicadorOficialKey, string[]][]) {
    const before = previous?.indicadores[key];
    const after = next.indicadores[key];
    if (after && (!before || before.valor !== after.valor || before.fecha !== after.fecha)) {
      for (const url of urlsForKey) urls.add(url);
    }
  }
  if (!urls.size) return;
  try {
    await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: 'calculadorachile.cl',
        key: INDEXNOW_KEY,
        keyLocation: `https://calculadorachile.cl/${INDEXNOW_KEY}.txt`,
        urlList: [...urls],
      }),
      signal: AbortSignal.timeout(5_000),
    });
  } catch {
    // IndexNow es best-effort y nunca debe tumbar el pipeline de datos.
  }
}


export interface OfficialDataUpdateResult {
  document: OfficialDataDocument;
  written: boolean;
  indicadoresVigentes: number;
}

export async function updateOfficialData(env: OfficialEnv = {}): Promise<OfficialDataUpdateResult> {
  const previous = await readOfficialData(env);
  const credentials = { user: env.BCENTRAL_USER ?? process.env.BCENTRAL_USER, pass: env.BCENTRAL_PASS ?? process.env.BCENTRAL_PASS };
  const cmfKey = env.CMF_API_KEY ?? process.env.CMF_API_KEY;
  const health: FuenteHealth[] = [];
  const indicadores: OfficialDataDocument['indicadores'] = { ...(previous?.indicadores ?? {}) };
  let cmfOk = false;
  let bcentralOk = false;
  let mindicadorOk = false;
  let mindicadorConsultado = false;
  let mindicadorPromise: ReturnType<typeof fetchMindicadorValores> | null = null;
  let coingeckoOk = false;
  const coingeckoPromise = fetchCoinGecko();
  const mindicador = () => {
    mindicadorPromise ??= fetchMindicadorValores();
    return mindicadorPromise;
  };

  await Promise.all(
    CONFIG.map(async (cfg) => {
      let next: IndicadorOficial | null = null;
      if (cfg.cmf && cmfKey) {
        const rows = cfg.key === 'ipcMensual' ? await fetchCmfIpcSerie(cmfKey, 2) : null;
        const row = rows?.[0] ?? (rows ? null : await fetchCmfLatest(cfg.cmf, cmfKey));
        if (row) {
          cmfOk = true;
          const serie = rows?.slice(0, 24).map((r) => ({ fecha: r.fecha, valor: r.valor }));
          next = mk(cfg.key, row.valor, row.fecha, 'cmf', cfg.unidad, cfg.frecuencia, cfg.detalle, serie);
        }
      }
      if (!next && cfg.bcentral) {
        const row = await fetchLatestEntry(cfg.bcentral, credentials);
        if (row) {
          bcentralOk = true;
          const serie = cfg.key === 'ipcMensual' || cfg.key === 'imacec' ? await serieRecienteBCentral(cfg.bcentral, credentials, 24) : undefined;
          next = mk(cfg.key, row.valor, row.fecha, 'bcentral', cfg.unidad, cfg.frecuencia, cfg.detalle, serie);
        }
      }
      if (!next && cfg.mindicador) {
        mindicadorConsultado = true;
        const row = await mindicador();
        const valor = row[cfg.mindicador];
        if (valor != null) {
          mindicadorOk = true;
          const fecha = row.fechas[cfg.mindicador] ?? row.asOf;
          if (fecha) next = mk(cfg.key, valor, fecha, 'mindicador', cfg.unidad, cfg.frecuencia, cfg.detalle);
        }
      }
      if (!next && !indicadores[cfg.key]) {
        const fb = fallbackValue(cfg.key);
        if (fb) next = mk(cfg.key, fb.valor, fb.fecha, 'fallback', cfg.unidad, cfg.frecuencia, cfg.detalle);
      }
      // Solo se pisa el valor persistido cuando la observación nueva pasa validación.
      if (next) indicadores[cfg.key] = next;
    }),
  );

  // TMC por tramos: se publica como indicador de referencia usando el tramo
  // 200–5.000 UF (el más consultado en crédito de consumo) y se conserva el detalle.
  if (cmfKey) {
    const tmc = await fetchCmfTmc(cmfKey);
    if (tmc) {
      cmfOk = true;
      const valor = tmc.tramos.no_reajustables_mayor_200uf_menor_5000uf_mayor_90d;
      const detalle = `TMC CMF por tramos: ${Object.entries(tmc.tramos).map(([k, v]) => `${k}=${v}%`).join('; ')}`;
      const next = mk('tmc', valor, tmc.fecha, 'cmf', '% anual', 'mensual', detalle);
      if (next) indicadores.tmc = next;
    }
  }

  // Cripto: CoinGecko en paralelo con el resto. No hay respaldo local: si falla
  // se conserva el último valor persistido o la calculadora usa su referencia fechada.
  const cripto = await coingeckoPromise;
  if (cripto) {
    const btc = cripto.bitcoin?.clp;
    const usdt = cripto.tether?.clp;
    const nextBtc = typeof btc === 'number' ? mk('bitcoin', btc, fechaCoinGecko(cripto.bitcoin), 'coingecko', 'CLP por bitcoin', 'diaria', 'Precio spot agregado CoinGecko BTC/CLP') : null;
    const nextUsdt = typeof usdt === 'number' ? mk('usdt', usdt, fechaCoinGecko(cripto.tether), 'coingecko', 'CLP por USDT', 'diaria', 'Precio spot agregado CoinGecko USDT/CLP') : null;
    if (nextBtc) indicadores.bitcoin = nextBtc;
    if (nextUsdt) indicadores.usdt = nextUsdt;
    coingeckoOk = Boolean(nextBtc || nextUsdt);
  }

  const indicadoresVigentes = Object.values(indicadores).filter(Boolean).length;

  health.push(
    cmfKey
      ? { fuente: 'CMF API Bancos v3', estado: cmfOk ? 'ok' : 'error',
 ultimoExito: cmfOk ? new Date().toISOString() : undefined, mensaje: cmfOk ? undefined : 'sin datos válidos' }
      : { fuente: 'CMF API Bancos v3', estado: 'sin_credenciales', mensaje: 'CMF_API_KEY no configurada' },
    credentials.user && credentials.pass
      ? { fuente: 'Banco Central SIETE', estado: bcentralOk ? 'ok' : 'error', ultimoExito: bcentralOk ? new Date().toISOString() : undefined, mensaje: bcentralOk ? undefined : 'sin datos válidos' }
      : { fuente: 'Banco Central SIETE', estado: 'sin_credenciales', mensaje: 'BCENTRAL_USER/BCENTRAL_PASS no configuradas' },
    { fuente: 'CoinGecko', estado: coingeckoOk ? 'ok' : 'error', ultimoExito: coingeckoOk ? new Date().toISOString() : undefined, mensaje: coingeckoOk ? undefined : 'sin datos válidos de BTC/USDT' },
    { fuente: 'mindicador.cl', estado: mindicadorOk ? 'ok' : mindicadorConsultado ? 'error' : 'sin_datos', ultimoExito: mindicadorOk ? new Date().toISOString() : undefined, mensaje: mindicadorOk ? undefined : mindicadorConsultado ? 'sin datos válidos' : 'no requerido: CMF o BCentral entregaron los valores' },
  );

  const doc: OfficialDataDocument = {
    version: 1,
    generatedAt: new Date().toISOString(),
    indicadores,
    health,
  };
  const written = await writeOfficialData(doc, env);
  if (written) {
    // Mantener LAST_LIVE alineado para páginas ISR que históricamente leen
    // esa llave. Solo se publica si al menos un campo central no es respaldo.
    const current = currentValuesFromOfficialDocument(doc);
    if (current && !current.values.health?.allFallback) {
      await writeLastLiveValues(current, env);
    }
    await submitChangedUrls(previous, doc);
  }
  if (!written) console.error('[oficiales] no se pudo escribir official-data en R2');
  return { document: doc, written, indicadoresVigentes };
}
