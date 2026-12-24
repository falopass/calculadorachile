// ============================================
// UTM del mes siguiente y UF diaria, directo del SII
// ----------------------------------------------
// El SII publica la UTM del mes siguiente el día del IPC (día 8 o el hábil
// anterior) y la UF del 10 al 9 el día 9. `update-values.mjs` solo guarda el
// valor vigente; este script agrega los que ya salieron para los días que vienen.
//
// Uso: node scripts/update-sii.mjs [minutos]
// Revisa cada 5 minutos hasta encontrar algo nuevo o agotar los minutos.
// En GitHub Actions deja `cambios`, `urls`, `ruta` y `valor` en GITHUB_OUTPUT.
// ============================================

import { appendFile, readFile, writeFile } from 'node:fs/promises';

const VALORES = new URL('../src/lib/values/', import.meta.url);
const SII = 'https://www.sii.cl/valores_y_fechas';
const SITIO = 'https://calculadorachile.cl';
const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const PAUSA_MS = 5 * 60_000;

const dos = (n) => String(n).padStart(2, '0');
const numero = (texto) => Number(texto.replaceAll('.', '').replace(',', '.'));
const chileno = (n, decimales) =>
  n.toLocaleString('es-CL', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
    useGrouping: 'always',
  });

async function leerJson(nombre) {
  try {
    return JSON.parse(await readFile(new URL(nombre, VALORES), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

const guardarJson = (nombre, datos) =>
  writeFile(new URL(nombre, VALORES), `${JSON.stringify(datos, null, 2)}\n`, 'utf8');

async function pagina(ruta) {
  const res = await fetch(`${SII}/${ruta}`, {
    headers: { 'cache-control': 'no-cache' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`${ruta}: HTTP ${res.status}`);
  return res.text();
}

/** { mes: utm } de los meses publicados. Exige que la UTA de la tabla sea 12 veces la UTM. */
export function parseUtm(html) {
  const valores = {};
  for (const [, nombre, utm, uta] of html.matchAll(
    /<th>\s*([A-Za-z]+)\s*<\/th>\s*<td[^>]*>\s*([\d.]+)\s*<\/td>\s*<td[^>]*>\s*([\d.]+)\s*<\/td>/g,
  )) {
    const mes = MESES.indexOf(nombre.toLowerCase()) + 1;
    if (!mes) continue;
    if (numero(uta) !== numero(utm) * 12) throw new Error(`UTA de ${nombre} no es 12 UTM`);
    valores[mes] = numero(utm);
  }
  return valores;
}

/** { 'AAAA-MM-DD': uf } de los días publicados. */
export function parseUf(html, anio) {
  const valores = {};
  MESES.forEach((nombre, i) => {
    const bloque = html.match(new RegExp(`id=['"]mes_${nombre}['"][\\s\\S]*?</table>`))?.[0] ?? '';
    for (const [, dia, uf] of bloque.matchAll(
      /<strong>\s*(\d{1,2})\s*<\/strong>\s*<\/th>\s*<td[^>]*>\s*([\d.]+,\d+)\s*<\/td>/g,
    )) {
      valores[`${anio}-${dos(i + 1)}-${dos(dia)}`] = numero(uf);
    }
  });
  return valores;
}

/** Corta si un valor se aleja del anterior más de lo que puede moverlo un IPC mensual. */
function exigirCercano(que, valor, previo, maximo) {
  if (!(valor > 0) || !previo || Math.abs(valor / previo - 1) > maximo) {
    throw new Error(`${que}: ${valor} no calza con el valor previo ${previo}`);
  }
}

async function revisar(hoy) {
  const mes0 = hoy.getUTCFullYear() * 12 + hoy.getUTCMonth();
  const [actual, siguiente] = [mes0, mes0 + 1].map((i) => ({
    anio: Math.floor(i / 12),
    mes: (i % 12) + 1,
  }));
  const fecha = hoy.toISOString().slice(0, 10);
  const urls = new Set();
  // Página y cifra con que se comprueba que la publicación llegó al sitio.
  let ruta = '';
  let valorVisible = '';

  const utm = await leerJson('utm-mensual.json');
  const utmDe = (m) => utm.series[m.anio]?.[m.mes];
  if (!utmDe(siguiente)) {
    const valor = parseUtm(await pagina(`utm/utm${siguiente.anio}.htm`))[siguiente.mes];
    if (valor) {
      const nombre = MESES[siguiente.mes - 1];
      exigirCercano(`UTM de ${nombre}`, valor, utmDe(actual), 0.03);
      utm.series[siguiente.anio] = { ...utm.series[siguiente.anio], [siguiente.mes]: valor };
      utm.actualizadoEl = fecha;
      await guardarJson('utm-mensual.json', utm);
      ruta = `/mes/${nombre}-${siguiente.anio}`;
      valorVisible = chileno(valor, 0);
      for (const u of ['/calculadoras/calculadora-utm-clp', `/utm/${siguiente.anio}`, '/mes']) urls.add(u);
      for (const m of [actual, siguiente]) urls.add(`/mes/${MESES[m.mes - 1]}-${m.anio}`);
      console.log(`UTM de ${nombre} de ${siguiente.anio}: $${valorVisible}`);
    }
  }

  for (const anio of new Set([actual.anio, siguiente.anio])) {
    const nombre = `uf-diaria-${anio}.json`;
    const archivo = await leerJson(nombre);
    // Al día si la serie llega al 9 del mes siguiente (o al fin de su año).
    const meta = anio === siguiente.anio ? `${anio}-${dos(siguiente.mes)}-09` : `${anio}-12-31`;
    const ultima = archivo?.serie.at(-1);
    if (!ultima || ultima.fecha >= meta) continue;
    const nuevas = Object.entries(parseUf(await pagina(`uf/uf${anio}.htm`), anio))
      .filter(([dia]) => dia > ultima.fecha)
      .sort(([a], [b]) => a.localeCompare(b));
    if (!nuevas.length) continue;
    let previo = ultima.valor;
    for (const [dia, valor] of nuevas) {
      exigirCercano(`UF del ${dia}`, valor, previo, 0.005);
      previo = valor;
      archivo.serie.push({ fecha: dia, valor });
      urls.add(`/mes/${MESES[Number(dia.slice(5, 7)) - 1]}-${anio}`);
    }
    archivo.actualizadoEl = fecha;
    await guardarJson(nombre, archivo);
    const [dia, valor] = nuevas.at(-1);
    if (!ruta) {
      ruta = `/mes/${MESES[Number(dia.slice(5, 7)) - 1]}-${anio}`;
      valorVisible = chileno(valor, 2);
    }
    for (const u of ['/uf-hoy', '/calculadoras/calculadora-uf-clp']) urls.add(u);
    console.log(`UF: ${nuevas.length} días nuevos, hasta el ${dia}`);
  }

  return { urls: [...urls].map((u) => SITIO + u), ruta, valor: valorVisible };
}

async function main() {
  const fin = Date.now() + Number(process.argv[2] ?? 0) * 60_000;
  for (;;) {
    let resultado = { urls: [], ruta: '', valor: '' };
    let fallo = null;
    try {
      resultado = await revisar(new Date());
    } catch (error) {
      fallo = error;
      console.error(`[sii] ${error.message}`);
    }
    const hayCambios = resultado.urls.length > 0;
    if (hayCambios || Date.now() + PAUSA_MS > fin) {
      if (fallo) process.exitCode = 1;
      else if (!hayCambios) console.log('Sin valores nuevos en el SII.');
      if (process.env.GITHUB_OUTPUT) {
        await appendFile(
          process.env.GITHUB_OUTPUT,
          `cambios=${hayCambios}\nurls=${resultado.urls.join(' ')}\nruta=${resultado.ruta}\nvalor=${resultado.valor}\n`,
        );
      }
      return;
    }
    await new Promise((listo) => setTimeout(listo, PAUSA_MS));
  }
}

if (process.argv[1]?.endsWith('update-sii.mjs')) await main();
