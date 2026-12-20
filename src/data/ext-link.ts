// ============================================
// Enlace externo para el HTML editorial (guías y artículos).
// Defensivo: acepta (url, texto) o (texto, url). Si exactamente uno de los
// dos argumentos es una URL absoluta, la usa como href; si ninguno lo es,
// lanza un error al cargar el módulo para que CI lo detecte antes de
// publicar un enlace relativo roto (p. ej. /blog/centro%20de%20ayuda).
// ============================================

const ABSOLUTE_URL = /^https?:\/\//i;

export function isAbsoluteUrl(value: string): boolean {
  return ABSOLUTE_URL.test(value.trim());
}

export function extLink(first: string, second: string): string {
  const firstIsUrl = isAbsoluteUrl(first);
  const secondIsUrl = isAbsoluteUrl(second);
  if (!firstIsUrl && !secondIsUrl) {
    throw new Error(`extLink: ninguno de los argumentos es una URL absoluta («${first}», «${second}»).`);
  }
  const [url, label] = firstIsUrl && !secondIsUrl ? [first, second] : !firstIsUrl ? [second, first] : [first, second];
  return `<a href="${url.trim()}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}
