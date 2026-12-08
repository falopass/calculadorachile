// ============================================
// IndexNow: envia las URLs de los sitemaps publicos
// a api.indexnow.org (Bing, Yandex y crawlers afiliados).
// ----------------------------------------------
// Uso: node scripts/submit-indexnow.mjs [url1 url2 ...]
// Sin argumentos lee los sitemap-*.xml del origen en vivo.
// Requiere que el archivo de clave este servido en
// https://calculadorachile.cl/<INDEXNOW_KEY>.txt
// ============================================

const INDEXNOW_KEY = '4086dac7730f55ca0838c2cdf52174fe';
const HOST = 'calculadorachile.cl';
const ORIGIN = `https://${HOST}`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

function extractOriginLocs(xml) {
  const locs = [];
  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const loc = match[1].trim();
    if (loc === ORIGIN || loc.startsWith(`${ORIGIN}/`)) locs.push(loc);
  }
  return locs;
}

async function urlsFromSitemaps() {
  const indexUrl = `${ORIGIN}/sitemap.xml`;
  const indexRes = await fetch(indexUrl);
  if (!indexRes.ok) throw new Error(`/sitemap.xml: HTTP ${indexRes.status}`);
  const indexXml = await indexRes.text();
  const subSitemaps = [...new Set(extractOriginLocs(indexXml))];

  const urls = [];
  for (const sitemapUrl of subSitemaps) {
    const res = await fetch(sitemapUrl);
    if (!res.ok) throw new Error(`${sitemapUrl}: HTTP ${res.status}`);
    const xml = await res.text();
    urls.push(...extractOriginLocs(xml));
  }
  return [...new Set(urls)];
}

const urlList = process.argv.slice(2);
const urls = urlList.length > 0 ? urlList : await urlsFromSitemaps();
if (urls.length === 0) {
  console.error('No hay URLs para enviar.');
  process.exit(1);
}
// IndexNow acepta hasta 10.000 URLs por POST.
for (let i = 0; i < urls.length; i += 10000) {
  const batch = urls.slice(i, i + 10000);
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: INDEXNOW_KEY,
      keyLocation: `${ORIGIN}/${INDEXNOW_KEY}.txt`,
      urlList: batch,
    }),
  });
  console.log(`Lote ${Math.floor(i / 10000) + 1}: ${batch.length} URLs -> HTTP ${res.status}`);
  if (!res.ok) process.exit(1);
}
