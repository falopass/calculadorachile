import { JUEGOS, numerosValidos, type JuegoLoteria } from './types';

export function combinaciones(n: number, k: number): bigint {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(k) || k < 0 || n < k) return BigInt(0);
  const pasos = Math.min(k, n - k);
  let total = BigInt(1);
  for (let i = 1; i <= pasos; i++) total = total * BigInt(n - i + 1) / BigInt(i);
  return total;
}

const CATEGORIAS_LOTO = [
  { nombre: 'Loto', aciertos: 6, comodin: false },
  { nombre: 'Súper Quina', aciertos: 5, comodin: true },
  { nombre: 'Quina', aciertos: 5, comodin: false },
  { nombre: 'Súper Cuaterna', aciertos: 4, comodin: true },
  { nombre: 'Cuaterna', aciertos: 4, comodin: false },
  { nombre: 'Súper Terna', aciertos: 3, comodin: true },
  { nombre: 'Terna', aciertos: 3, comodin: false },
  { nombre: 'Súper Dupla', aciertos: 2, comodin: true },
];

const CATEGORIAS_KINO = [14, 13, 12, 11, 10].map((aciertos) => ({
  nombre: aciertos + ' aciertos', aciertos, comodin: false,
}));

const categorias = { loto: CATEGORIAS_LOTO, kino: CATEGORIAS_KINO };

export function probabilidades(juego: JuegoLoteria) {
  const { universo, elegidos } = JUEGOS[juego];
  const total = combinaciones(universo, elegidos);
  return categorias[juego].map((categoria) => {
    const sinSortear = universo - elegidos - (juego === 'loto' ? 1 : 0);
    const restantes = elegidos - categoria.aciertos - (categoria.comodin ? 1 : 0);
    const favorables = combinaciones(elegidos, categoria.aciertos) * combinaciones(sinSortear, restantes);
    return { ...categoria, favorables, total };
  });
}

export function verificarCarton(juego: JuegoLoteria, carton: number[], numeros: number[], comodin?: number) {
  if (!numerosValidos(juego, carton) || !numerosValidos(juego, numeros)) return null;
  if (juego === 'loto' && (comodin === undefined || !Number.isInteger(comodin) || comodin < 1 || comodin > 41 || numeros.includes(comodin))) return null;
  const aciertos = carton.filter((numero) => numeros.includes(numero));
  const acertoComodin = juego === 'loto' && comodin !== undefined && carton.includes(comodin);
  const categoria = categorias[juego].find((item) => item.aciertos === aciertos.length && item.comodin === acertoComodin);
  return { aciertos, acertoComodin, categoria: categoria?.nombre ?? null };
}

export function generarCombinacion(juego: JuegoLoteria, incluirComodin = false) {
  const { universo, elegidos } = JUEGOS[juego];
  const total = elegidos + (juego === 'loto' && incluirComodin ? 1 : 0);
  const bolillas = Array.from({ length: universo }, (_, i) => i + 1);
  for (let i = 0; i < total; i++) {
    const otra = i + Math.floor(Math.random() * (universo - i));
    [bolillas[i], bolillas[otra]] = [bolillas[otra], bolillas[i]];
  }
  return {
    numeros: bolillas.slice(0, elegidos).sort((a, b) => a - b),
    comodin: total > elegidos ? bolillas[elegidos] : undefined,
  };
}

export const TRATAMIENTO_PREMIOS = [
  {
    titulo: 'Loto de Polla Chilena',
    detalle: 'El artículo 19 del Decreto Supremo 152 establece la exención para los premios de sus sorteos. Polla informa que emite un certificado para acreditar el origen del dinero. Las ganancias posteriores que ese dinero genere siguen sus propias reglas tributarias.',
    url: 'https://www.pollachilena.cl/preguntas-frecuentes/',
    fuente: 'Preguntas frecuentes de Polla Chilena',
  },
  {
    titulo: 'Kino de Lotería de Concepción',
    detalle: 'El artículo 9 de la Ley 18.568 establece la exención para los premios de sus sorteos. La excepción que cita esa ley corresponde al impuesto sobre el precio de venta de los boletos del artículo 2 de la Ley 18.110.',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=29960',
    fuente: 'Ley 18.568, Biblioteca del Congreso Nacional',
  },
  {
    titulo: 'Artículo 17 N° 24 de la Ley sobre Impuesto a la Renta',
    detalle: 'Este numeral clasifica como ingresos no constitutivos de renta los premios de rifas de beneficencia autorizadas previamente por decreto supremo. Los premios de Loto y Kino se rigen por las exenciones especiales de sus operadores.',
    url: 'https://www.sii.cl/normativa_legislacion/dl824.pdf',
    fuente: 'Ley sobre Impuesto a la Renta, SII',
  },
] as const;
