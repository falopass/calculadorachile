// ============================================
// Tope de og:description / twitter:description
// ----------------------------------------------
// La meta description se publica completa; la tarjeta social nunca supera
// OG_DESCRIPTION_MAX. El recorte cae en fin de frase, de cláusula o de palabra,
// sin puntos suspensivos.
// ============================================

export const OG_DESCRIPTION_MAX = 118;

/** Palabras que no pueden quedar colgando al final de un recorte. */
const COLGANTES =
  /\s+(?:a|al|con|de|del|desde|el|en|es|hasta|la|las|lo|los|más|o|para|por|que|según|sin|sobre|su|sus|tu|tus|un|una|y|e|u|se|si|cómo|qué|cuánto|cuándo)$/i;

export function clampOgDescription(texto: string): string {
  const limpio = texto.replace(/\s+/g, ' ').trim();
  if (limpio.length <= OG_DESCRIPTION_MAX) return limpio;

  // 1) La última frase completa que quepa, si no deja el texto demasiado corto.
  let frase = '';
  for (const corte of limpio.matchAll(/(?<!\b(?:art|N|Of|aprox|ej))[.!?](?=\s)/g)) {
    if (corte.index + 1 > OG_DESCRIPTION_MAX) break;
    frase = limpio.slice(0, corte.index + 1);
  }
  if (frase.length >= 50) return frase;

  // Se reserva un carácter para el punto final.
  const ventana = limpio.slice(0, OG_DESCRIPTION_MAX);

  // 2) Fin de cláusula; 3) fin de palabra.
  let fin = -1;
  for (const corte of ventana.matchAll(/[,;:](?=\s)/g)) fin = corte.index;
  if (fin < 60) fin = ventana.lastIndexOf(' ');
  let recorte = ventana.slice(0, fin > 0 ? fin : OG_DESCRIPTION_MAX - 1);

  // Sin paréntesis abiertos ni preposiciones colgando.
  const abierto = recorte.lastIndexOf('(');
  if (abierto > recorte.lastIndexOf(')')) recorte = recorte.slice(0, abierto);
  let previo = '';
  while (previo !== recorte) {
    previo = recorte;
    recorte = recorte.replace(/[\s,;:.–—-]+$/, '').replace(COLGANTES, '');
  }
  return `${recorte}.`;
}
