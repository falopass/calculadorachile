import { fechaGregoriana } from './zodiaco';

const RAD = Math.PI / 180;
const sin = (grados: number) => Math.sin(grados * RAD);
const cos = (grados: number) => Math.cos(grados * RAD);
const normalizar = (grados: number) => (grados % 360 + 360) % 360;

export function diaJuliano(utc: Date) {
  return utc.getTime() / 86_400_000 + 2440587.5;
}

export function horaLocalAUtc(fecha: string, hora: string, zona: string): Date | null {
  const dia = fechaGregoriana(fecha);
  if (!dia || dia.getUTCFullYear() < 1900 || dia.getUTCFullYear() > 2099 || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) return null;
  const pared = Date.parse(fecha + 'T' + hora + ':00Z');
  let formato: Intl.DateTimeFormat;
  try {
    formato = new Intl.DateTimeFormat('en-GB', {
      timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    });
  } catch {
    return null;
  }
  function horaCivil(ms: number) {
    const partes = Object.fromEntries(formato.formatToParts(ms).map(({ type, value }) => [type, value]));
    return Date.UTC(+partes.year, +partes.month - 1, +partes.day, +partes.hour, +partes.minute, +partes.second);
  }
  // Consulta los offsets a ambos lados de posibles cambios de hora. En una
  // hora repetida se elige la primera ocurrencia. Una hora omitida es inválida.
  const margen = 36 * 3_600_000;
  const instantes = [pared - margen, pared, pared + margen]
    .map((muestra) => pared + muestra - horaCivil(muestra))
    .filter((candidato) => horaCivil(candidato) === pared)
    .sort((a, b) => a - b);
  return instantes.length ? new Date(instantes[0]) : null;
}

// Términos principales de longitud de la tabla 47.A de Astronomical Algorithms
// (Meeus). Columnas D, M, M′, F y amplitud en millonésimas de grado.
const TERMINOS_LUNARES = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314],
  [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322],
  [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980], [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888], [2, 1, 0, 0, -6766],
  [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665],
] as const;

export function calcularCarta(utc: Date, latitud: number, longitud: number) {
  const jd = diaJuliano(utc);
  if (!Number.isFinite(jd) || !Number.isFinite(latitud) || !Number.isFinite(longitud) ||
      Math.abs(latitud) >= 66.5 || Math.abs(longitud) > 180) return null;
  const dias = jd - 2451545;
  const t = dias / 36525;
  const t2 = t * t;
  const t3 = t2 * t;
  const t4 = t3 * t;
  const oblicuidad = 23.4392911 - 0.013004167 * t - 0.000000164 * t2 + 0.000000504 * t3;
  const lst = normalizar(280.46061837 + 360.98564736629 * dias + 0.000387933 * t2 - t3 / 38710000 + longitud);

  // Sol aparente, ecuación del centro y corrección de longitud (Meeus, cap. 25).
  const m = 357.52911 + 35999.05029 * t - 0.0001537 * t2;
  const sol = normalizar(280.46646 + 36000.76983 * t + 0.0003032 * t2 +
    (1.914602 - 0.004817 * t - 0.000014 * t2) * sin(m) +
    (0.019993 - 0.000101 * t) * sin(2 * m) + 0.000289 * sin(3 * m) -
    0.00569 - 0.00478 * sin(125.04 - 1934.136 * t));

  const l = 218.3164477 + 481267.88123421 * t - 0.0015786 * t2 + t3 / 538841 - t4 / 65194000;
  const d = 297.8501921 + 445267.1114034 * t - 0.0018819 * t2 + t3 / 545868 - t4 / 113065000;
  const mp = 134.9633964 + 477198.8675055 * t + 0.0087414 * t2 + t3 / 69699 - t4 / 14712000;
  const f = 93.272095 + 483202.0175233 * t - 0.0036539 * t2 - t3 / 3526000 + t4 / 863310000;
  const e = 1 - 0.002516 * t - 0.0000074 * t2;
  const correccionLunar = TERMINOS_LUNARES.reduce((suma, [a, b, c, coefF, amplitud]) =>
    suma + amplitud * e ** Math.abs(b) * sin(a * d + b * m + c * mp + coefF * f), 0);
  // ponytail: serie truncada y UTC aproximando TT/UT1 para uso recreativo.
  // Una efeméride profesional requiere la serie completa y escalas temporales separadas.
  const a1 = 119.75 + 131.849 * t;
  const correcciones = 3958 * sin(a1) + 1962 * sin(l - f) + 318 * sin(53.09 + 479264.29 * t);
  const luna = normalizar(l + (correccionLunar + correcciones) / 1_000_000);
  const ascendente = normalizar(Math.atan2(cos(lst), -sin(lst) * cos(oblicuidad) - Math.tan(latitud * RAD) * sin(oblicuidad)) / RAD);
  const medioCielo = normalizar(Math.atan2(sin(lst), cos(lst) * cos(oblicuidad)) / RAD);

  return { jd, lst, sol, luna, ascendente, medioCielo };
}
