const HOST = 'calculadorachile.cl';
const INDEXNOW_KEY = '4086dac7730f55ca0838c2cdf52174fe';

/** Avisa a IndexNow qué rutas cambiaron. Nunca debe tumbar el proceso que lo llama. */
export async function avisarIndexNow(rutas: Iterable<string>): Promise<void> {
  const urlList = [...new Set(rutas)].map((ruta) => `https://${HOST}${ruta}`);
  if (!urlList.length) return;
  try {
    await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: HOST,
        key: INDEXNOW_KEY,
        keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`,
        urlList,
      }),
      signal: AbortSignal.timeout(5_000),
    });
  } catch {
    // Aviso de mejor esfuerzo: el dato ya quedó guardado.
  }
}
