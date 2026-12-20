#!/usr/bin/env node
// ============================================
// update-values.mjs
// ----------------------------------------------
// Consulta fuentes oficiales y genera:
//   - `src/lib/values/snapshot.json`       (UF, UTM, dólar, EUR, IPC; diario)
//   - `src/lib/values/tmc-snapshot.json`   (Tasa Máxima Convencional CMF; mensual)
//
// Pensado para correr en CI (GitHub Action diario),
// pero también puede ejecutarse a mano:
//
//   node scripts/update-values.mjs
//
// Estrategia: por cada métrica consultamos varias
// fuentes y nos quedamos con la primera que responda
// con un valor numérico válido. Esto evita depender
// de una sola fuente.
// ============================================

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SNAPSHOT_PATH = path.join(REPO_ROOT, 'src', 'lib', 'values', 'snapshot.json');
const TMC_SNAPSHOT_PATH = path.join(REPO_ROOT, 'src', 'lib', 'values', 'tmc-snapshot.json');
const UF_DIARIA_PATHS = {
  2026: path.join(REPO_ROOT, 'src', 'lib', 'values', 'uf-diaria-2026.json'),
  2027: path.join(REPO_ROOT, 'src', 'lib', 'values', 'uf-diaria-2027.json'),
};
const UTM_MENSUAL_PATH = path.join(REPO_ROOT, 'src', 'lib', 'values', 'utm-mensual.json');

const FETCH_TIMEOUT_MS = 15_000;

function redactUrlSecret(url) {
  return String(url).replace(/([?&](?:apikey|token|ticket)=)[^&\s]+/gi, '$1[redacted]');
}

/** fetch + JSON parse defensivo, nunca lanza. */
async function safeFetchJSON(url, init = {}) {
  const safeUrl = redactUrlSecret(url);
  try {
    const r = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        Accept: 'application/json',
        'User-Agent': 'CalculaChile-AutoUpdate/1.0',
        ...init.headers,
      },
    });
    if (!r.ok) {
      console.error(`[fetch] ${safeUrl} -> HTTP ${r.status}`);
      return null;
    }
    return await r.json();
  } catch (err) {
    console.error(`[fetch] ${safeUrl} -> ${err.message}`);
    return null;
  }
}

/** fetch text defensivo, nunca lanza. */
async function safeFetchText(url, init = {}) {
  const safeUrl = redactUrlSecret(url);
  try {
    const r = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        'User-Agent': 'CalculaChile-AutoUpdate/1.0',
        Accept: 'text/html,application/xhtml+xml',
        ...init.headers,
      },
    });
    if (!r.ok) {
      console.error(`[fetch-text] ${safeUrl} -> HTTP ${r.status}`);
      return null;
    }
    return await r.text();
  } catch (err) {
    console.error(`[fetch-text] ${safeUrl} -> ${err.message}`);
    return null;
  }
}

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

// ============================================
// Fuentes (snapshot diario)
// ============================================

/** Mindicador.cl (público, sin credenciales). Incluye euro. */
async function fromMindicador() {
  const data = await safeFetchJSON('https://mindicador.cl/api');
  if (!data) return null;
  const ymd = (f) => {
    if (!f || typeof f !== 'string') return null;
    // mindicador: "2026-11-06T04:00:00.000Z" → 2026-11-06
    return f.split('T')[0];
  };
  return {
    uf: num(data?.uf?.valor),
    utm: num(data?.utm?.valor),
    dolarObservado: num(data?.dolar?.valor),
    euro: num(data?.euro?.valor),
    ipcMensual: num(data?.ipc?.valor),
    asOf: data?.uf?.fecha ?? data?.dolar?.fecha ?? data?.fecha ?? null,
    dates: {
      dolarObservado: ymd(data?.dolar?.fecha),
      euro: ymd(data?.euro?.fecha),
      uf: ymd(data?.uf?.fecha),
      utm: ymd(data?.utm?.fecha),
    },
  };
}

/** Banco Central (oficial, requiere credenciales). */
async function fromBCentral() {
  const user = process.env.BCENTRAL_USER;
  const pass = process.env.BCENTRAL_PASS;
  if (!user || !pass) {
    console.log('[bcentral] sin credenciales, omitido');
    return null;
  }

  const today = new Date();
  const since = new Date(today.getTime() - 30 * 24 * 3600 * 1000);
  const fmt = (d) => d.toISOString().split('T')[0];

  const fetchSeries = async (code) => {
    const params = new URLSearchParams({
      user,
      pass,
      function: 'GetSeries',
      timeseries: code,
      firstdate: fmt(since),
      lastdate: fmt(today),
    });
    const data = await safeFetchJSON(
      `https://si3.bcentral.cl/SieteRestWS/SieteRestWS.ashx?${params}`,
    );
    if (!data || data.Codigo !== 0 || !data.Series?.Obs?.length) return null;
    const obs = data.Series.Obs.filter((o) => o.statusCode === 'OK');
    if (!obs.length) return null;
    const last = obs[obs.length - 1];
    const value = num(parseFloat(String(last.value).replace(',', '.')));
    // Contrato BCCh: indexDateString en DD-MM-YYYY (igual que fetchBCentral).
    const [day, month, year] = String(last.indexDateString ?? '').split('-');
    const date =
      /^\d{2}$/.test(day) && /^\d{2}$/.test(month) && /^\d{4}$/.test(year)
        ? `${year}-${month}-${day}`
        : null;
    return value == null ? null : { value, date };
  };

  // Códigos oficiales BCentral
  const [uf, utm, dolar, euro, ars, brl, pen, cop, mxn, bob, ipcVar] = await Promise.all([
    fetchSeries('F073.UFF.PRE.Z.D'),
    fetchSeries('F073.UTR.PRE.Z.M'),
    fetchSeries('F073.TCO.PRE.Z.D'),
    // Paridad EUR/CLP — serie diaria oficial.
    fetchSeries('F072.CLP.EUR.N.O.D'),
    // ARS/CLP — nominal referencial (E-050).
    fetchSeries('F072.CLP.ARS.N.O.D'),
    // Monedas de viaje — nominal referencial (CLP por 1 unidad).
    fetchSeries('F072.CLP.BRL.N.O.D'),
    fetchSeries('F072.CLP.PEN.N.O.D'),
    fetchSeries('F072.CLP.COP.N.O.D'),
    fetchSeries('F072.CLP.MXN.N.O.D'),
    // BCCh usa BOL para el boliviano (ISO BOB).
    fetchSeries('F072.CLP.BOL.N.O.D'),
    // IPC empalmado base 2023, variación mensual (INE redistribuido por BCCh).
    fetchSeries('F074.IPC.VAR.Z.EP23.C.M'),
  ]);
  return {
    uf: uf?.value ?? null,
    utm: utm?.value ?? null,
    dolarObservado: dolar?.value ?? null,
    euro: euro?.value ?? null,
    pesoArgentino: ars?.value ?? null,
    realBrasileno: brl?.value ?? null,
    solPeruano: pen?.value ?? null,
    pesoColombiano: cop?.value ?? null,
    pesoMexicano: mxn?.value ?? null,
    boliviano: bob?.value ?? null,
    ipcMensual: ipcVar?.value ?? null,
    asOf: today.toISOString(),
    dates: {
      uf: uf?.date ?? null,
      utm: utm?.date ?? null,
      dolarObservado: dolar?.date ?? null,
      euro: euro?.date ?? null,
      pesoArgentino: ars?.date ?? null,
      realBrasileno: brl?.date ?? null,
      solPeruano: pen?.date ?? null,
      pesoColombiano: cop?.date ?? null,
      pesoMexicano: mxn?.date ?? null,
      boliviano: bob?.date ?? null,
      ipcMensual: ipcVar?.date ?? null,
    },
  };
}

/**
 * Para cada métrica, devuelve el primer valor no-null entre las
 * fuentes provistas, junto con el nombre de la fuente elegida.
 */
function pickFirst(metric, sources) {
  for (const [name, payload] of sources) {
    const v = payload?.[metric];
    if (v != null) return { value: v, source: name };
  }
  return { value: null, source: 'unknown' };
}


/** CMF API Bancos v3: fuente primaria de TMC cuando existe CMF_API_KEY. */
async function fromCMFTMCAPI() {
  const key = process.env.CMF_API_KEY;
  if (!key) return null;
  const now = new Date();
  const url = `https://api.cmfchile.cl/api-sbifv3/recursos_api/tmc/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}?apikey=${encodeURIComponent(key)}&formato=json`;
  const data = await safeFetchJSON(url);
  const rows = Array.isArray(data?.TMCs) ? data.TMCs : [];
  const parseNum = (v) => {
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    if (typeof v !== 'string') return null;
    const clean = v.trim();
    let normalized = clean;
    if (clean.includes(',')) normalized = clean.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(clean)) normalized = clean.replace(/\./g, '');
    const n = parseFloat(normalized);
    return Number.isFinite(n) ? n : null;
  };
  const latestDate = rows.map((r) => r.Fecha).filter(Boolean).sort().at(-1);
  if (!latestDate) return null;
  const tramos = {};
  const tipoATramo = {
    45: 'no_reajustables_menor_50uf_mayor_90d',
    44: 'no_reajustables_50_200uf_mayor_90d',
    27: 'no_reajustables_mayor_200uf_menor_5000uf_mayor_90d',
    35: 'no_reajustables_mayor_200uf_menor_5000uf_mayor_90d',
    29: 'no_reajustables_mayor_5000uf_mayor_90d',
    34: 'no_reajustables_mayor_5000uf_mayor_90d',
    25: 'no_reajustables_mayor_5000uf_menor_90d',
    21: 'reajustables_uf_menor_1_anio',
    13: 'reajustables_uf_mayor_1_anio',
    14: 'reajustables_uf_mayor_1_anio',
    20: 'reajustables_uf_mayor_1_anio',
    22: 'reajustables_uf_mayor_1_anio',
    23: 'reajustables_uf_mayor_1_anio',
    24: 'reajustables_uf_mayor_1_anio',
  };
  for (const r of rows.filter((x) => x.Fecha === latestDate)) {
    const valor = parseNum(r.Valor);
    const k = tipoATramo[String(r.Tipo)] ?? null;
    if (valor != null && k && tramos[k] == null) tramos[k] = valor;
  }
  if (!Object.keys(tramos).length) return null;
  return { asOf: latestDate, vigenteDesde: latestDate, fuente: 'CMF API Bancos v3', tramos, source: 'cmf' };
}

// ============================================
// Fuente TMC (CMF) — scraping HTML solo como respaldo legacy
// ============================================

/**
 * Intenta extraer la TMC vigente desde el portal estadístico de la
 * CMF. Estos endpoints HTML cambian con cierta frecuencia, así que
 * el parsing es defensivo: si falla, el caller mantiene el snapshot
 * previo.
 *
 * Formato esperado: tabla con columnas "Operación", "Tasa Corriente",
 * "Tasa Máxima Convencional". Buscamos el primer porcentaje que
 * sigue al texto "Máxima Convencional" para cada categoría conocida.
 */
async function fromCMFTMC() {
  const candidateUrls = [
    'https://www.cmfchile.cl/institucional/estadisticas/tasas_int_g.php?lang=es',
    'https://www.cmfchile.cl/institucional/estadisticas/tasas_int.php',
    'https://www.cmfchile.cl/portal/estadisticas/617/w3-propertyvalue-19272.html',
  ];

  let html = null;
  for (const url of candidateUrls) {
    html = await safeFetchText(url);
    if (html && html.length > 1000) {
      console.log(`[cmf-tmc] datos obtenidos desde ${url}`);
      break;
    }
  }
  if (!html) {
    console.warn('[cmf-tmc] no se pudo obtener HTML de la CMF');
    return null;
  }

  // Limpiamos HTML a texto plano para parsear porcentajes.
  const text = html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ');

  // Heurística: buscar tasas asociadas a las categorías típicas de la
  // tabla CMF. Cada categoría aparece junto con dos números (corriente
  // y máxima convencional). Tomamos el segundo, que es la TMC.
  const findRate = (label) => {
    const re = new RegExp(
      `${label}[^\\d%]{0,200}?(\\d{1,3}[.,]\\d{1,3})\\s*%[^\\d%]{0,200}?(\\d{1,3}[.,]\\d{1,3})\\s*%`,
      'i',
    );
    const m = text.match(re);
    if (!m) return null;
    const tmc = parseFloat(m[2].replace(',', '.'));
    return Number.isFinite(tmc) ? tmc : null;
  };

  const tramos = {
    no_reajustables_mayor_5000uf_mayor_90d: findRate('5\\.?000\\s*UF[^.]{0,80}superior'),
    no_reajustables_mayor_200uf_menor_5000uf_mayor_90d: findRate(
      '200\\s*UF[^.]{0,80}5\\.?000\\s*UF',
    ),
    no_reajustables_50_200uf_mayor_90d: findRate('50\\s*UF[^.]{0,80}200\\s*UF'),
    no_reajustables_menor_50uf_mayor_90d: findRate('inferiores\\s*o\\s*iguales[^.]{0,40}50\\s*UF'),
    reajustables_uf_mayor_1_anio: findRate('reajustables[^.]{0,80}superior\\s*a\\s*un\\s*a'),
    reajustables_uf_menor_1_anio: findRate('reajustables[^.]{0,80}inferior\\s*a\\s*un\\s*a'),
  };

  const haveAny = Object.values(tramos).some((v) => v != null);
  if (!haveAny) {
    console.warn('[cmf-tmc] HTML obtenido pero no se pudieron parsear tasas');
    return null;
  }

  return {
    asOf: new Date().toISOString().split('T')[0],
    vigenteDesde: new Date().toISOString().split('T')[0],
    fuente: 'CMF — scraping mensual de tasas vigentes',
    tramos,
    source: 'cmf',
  };
}

async function updateTMCSnapshot() {
  let previous = null;
  try {
    const raw = await fs.readFile(TMC_SNAPSHOT_PATH, 'utf8');
    previous = JSON.parse(raw);
  } catch {
    previous = null;
  }

  const cmf = (await fromCMFTMCAPI()) ?? (await fromCMFTMC());
  if (!cmf) {
    console.log('[tmc] manteniendo snapshot previo (CMF inaccesible)');
    return;
  }

  // Mezclar con previo: si algún tramo falló en el parseo, conservar el valor anterior.
  const mergedTramos = { ...(previous?.tramos ?? {}) };
  for (const [k, v] of Object.entries(cmf.tramos)) {
    if (v != null) mergedTramos[k] = v;
  }

  const tmcSnapshot = {
    asOf: cmf.asOf,
    vigenteDesde: cmf.vigenteDesde,
    fuente: cmf.fuente,
    tramos: mergedTramos,
    generatedAt: new Date().toISOString(),
    source: cmf.source,
  };

  await fs.writeFile(TMC_SNAPSHOT_PATH, JSON.stringify(tmcSnapshot, null, 2) + '\n', 'utf8');
  console.log('[tmc] snapshot escrito');
}

async function readJsonIfExists(filePath) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return null;
  }
}

async function updateUfDiarias() {
  for (const year of [2026, 2027]) {
    const data = await safeFetchJSON(`https://mindicador.cl/api/uf/${year}`);
    if (!Array.isArray(data?.serie)) continue;
    const serie = data.serie
      .map((x) => ({ fecha: String(x.fecha).slice(0, 10), valor: x.valor }))
      .filter((x) => typeof x.valor === 'number')
      .sort((a, b) => a.fecha.localeCompare(b.fecha));
    const filePath = UF_DIARIA_PATHS[year];
    const previous = await readJsonIfExists(filePath);
    // Fusión por fecha: Mindicador manda en cada día que entrega, pero una
    // respuesta vacía o parcial (p. ej. /uf/2027 antes del 1 de enero) no borra
    // los valores ya publicados por el SII/BCCh que el repo guarda.
    const porFecha = new Map(
      (Array.isArray(previous?.serie) ? previous.serie : [])
        .filter((x) => typeof x?.fecha === 'string' && typeof x?.valor === 'number')
        .map((x) => [x.fecha, x.valor]),
    );
    for (const x of serie) porFecha.set(x.fecha, x.valor);
    const merged = [...porFecha]
      .map(([fecha, valor]) => ({ fecha, valor }))
      .sort((a, b) => a.fecha.localeCompare(b.fecha));
    if (JSON.stringify(previous?.serie ?? []) === JSON.stringify(merged)) continue;
    await fs.writeFile(
      filePath,
      JSON.stringify(
        {
          fuente: `mindicador.cl/api/uf/${year}`,
          fuenteOficialReferencia:
            'Banco Central de Chile (serie UF); Mindicador actúa como espejo público usado por el pipeline de valores del repo',
          unidad: 'CLP',
          actualizadoEl: new Date().toISOString().slice(0, 10),
          ...(previous?.complementoOficial ? { complementoOficial: previous.complementoOficial } : {}),
          serie: merged,
        },
        null,
        2,
      ) + '\n',
      'utf8',
    );
    console.log(`[uf-diaria] ${year}: ${merged.length} observaciones escritas`);
  }
}

async function updateUtmMensual(valor, observedDate) {
  if (typeof valor !== 'number' || !/^\d{4}-\d{2}-\d{2}$/.test(observedDate ?? '')) return;
  const year = observedDate.slice(0, 4);
  const month = String(Number(observedDate.slice(5, 7)));
  const previous = (await readJsonIfExists(UTM_MENSUAL_PATH)) ?? {
    fuente:
      'Pipeline diario de valores; la UTM corresponde a la serie mensual publicada por el SII',
    series: {},
  };
  if (previous.series?.[year]?.[month] === valor) return;
  const series = { ...(previous.series ?? {}) };
  series[year] = { ...(series[year] ?? {}), [month]: valor };
  await fs.writeFile(
    UTM_MENSUAL_PATH,
    JSON.stringify(
      {
        fuente:
          'Pipeline diario de valores; la UTM corresponde a la serie mensual publicada por el SII',
        actualizadoEl: new Date().toISOString().slice(0, 10),
        series,
      },
      null,
      2,
    ) + '\n',
    'utf8',
  );
  console.log(`[utm-mensual] ${year}-${month}: ${valor}`);
}

async function main() {
  console.log('[update-values] consultando fuentes...');
  const [mindicador, bcentral] = await Promise.all([fromMindicador(), fromBCentral()]);

  const sourcesByPriority = [
    ['bcentral', bcentral],
    ['mindicador', mindicador],
  ];

  const uf = pickFirst('uf', sourcesByPriority);
  const utm = pickFirst('utm', sourcesByPriority);
  const dolar = pickFirst('dolarObservado', sourcesByPriority);
  const euro = pickFirst('euro', sourcesByPriority);
  const pesoArgentino = pickFirst('pesoArgentino', sourcesByPriority);
  const realBrasileno = pickFirst('realBrasileno', sourcesByPriority);
  const solPeruano = pickFirst('solPeruano', sourcesByPriority);
  const pesoColombiano = pickFirst('pesoColombiano', sourcesByPriority);
  const pesoMexicano = pickFirst('pesoMexicano', sourcesByPriority);
  const boliviano = pickFirst('boliviano', sourcesByPriority);
  const ipc = pickFirst('ipcMensual', sourcesByPriority);

  if (uf.value == null && utm.value == null && dolar.value == null) {
    console.error('[update-values] FATAL: ninguna fuente respondio con valores validos');
    process.exit(1);
  }

  const asOf =
    bcentral?.asOf ?? mindicador?.asOf ?? new Date().toISOString().split('T')[0] + 'T00:00:00.000Z';

  // Leer snapshot anterior (si existe) para preservar campos que hoy no llegaron.
  let previous = {};
  try {
    const raw = await fs.readFile(SNAPSHOT_PATH, 'utf8');
    previous = JSON.parse(raw);
  } catch {
    // archivo no existe o no es valido aun; ok
  }

  const prevObs = previous.observedAsOf ?? {};
  const pickObs = (key) =>
    bcentral?.dates?.[key] ?? mindicador?.dates?.[key] ?? prevObs[key] ?? null;

  const snapshot = {
    uf: uf.value ?? previous.uf ?? null,
    utm: utm.value ?? previous.utm ?? null,
    dolarObservado: dolar.value ?? previous.dolarObservado ?? null,
    euro: euro.value ?? previous.euro ?? null,
    pesoArgentino:
      (typeof pesoArgentino !== 'undefined' ? pesoArgentino.value : null) ??
      previous.pesoArgentino ??
      null,
    realBrasileno: realBrasileno.value ?? previous.realBrasileno ?? null,
    solPeruano: solPeruano.value ?? previous.solPeruano ?? null,
    pesoColombiano: pesoColombiano.value ?? previous.pesoColombiano ?? null,
    pesoMexicano: pesoMexicano.value ?? previous.pesoMexicano ?? null,
    boliviano: boliviano.value ?? previous.boliviano ?? null,
    ipcMensual: ipc.value ?? previous.ipcMensual ?? null,
    asOf,
    /** Fecha de la observación por serie (YYYY-MM-DD), distinta del asOf del job. */
    observedAsOf: {
      uf: pickObs('uf'),
      utm: pickObs('utm'),
      dolarObservado: pickObs('dolarObservado'),
      euro: pickObs('euro'),
      pesoArgentino: pickObs('pesoArgentino'),
      realBrasileno: pickObs('realBrasileno'),
      solPeruano: pickObs('solPeruano'),
      pesoColombiano: pickObs('pesoColombiano'),
      pesoMexicano: pickObs('pesoMexicano'),
      boliviano: pickObs('boliviano'),
      // Período del IPC (YYYY-MM-01): lo usa el fallback de /ipc-del-mes.
      ipcMensual: pickObs('ipcMensual'),
    },
    sources: {
      uf: uf.source,
      utm: utm.source,
      dolarObservado: dolar.source,
      euro: euro.source,
      pesoArgentino: pesoArgentino.source,
      realBrasileno: realBrasileno.source,
      solPeruano: solPeruano.source,
      pesoColombiano: pesoColombiano.source,
      pesoMexicano: pesoMexicano.source,
      boliviano: boliviano.source,
      ipcMensual: ipc.source,
    },
    generatedAt: new Date().toISOString(),
  };

  // Validar mínimos: UF y UTM son críticos para casi todas las calculadoras.
  if (snapshot.uf == null || snapshot.utm == null) {
    console.error('[update-values] FATAL: faltan UF o UTM tras consolidar');
    process.exit(1);
  }

  await fs.writeFile(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');

  console.log('[update-values] snapshot escrito:');
  console.log(JSON.stringify(snapshot, null, 2));

  // Series mensuales usadas por /mes (best-effort, no bloquea).
  try {
    await updateUfDiarias();
    await updateUtmMensual(snapshot.utm, snapshot.observedAsOf?.utm);
  } catch (err) {
    console.error('[series-mes] error no fatal:', err);
  }

  // TMC mensual (best-effort, no bloquea)
  try {
    await updateTMCSnapshot();
  } catch (err) {
    console.error('[tmc] error no fatal:', err);
  }
}

main().catch((err) => {
  console.error('[update-values] error fatal:', err);
  process.exit(1);
});
