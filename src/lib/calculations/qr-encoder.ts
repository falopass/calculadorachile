// ============================================
// Codificador QR puro (ISO/IEC 18004), versiones 1 a 10
// --------------------------------------------
// Modo byte (UTF-8), niveles de corrección L/M/Q/H, Reed-Solomon
// sobre GF(256) con polinomio 0x11D, colocación en zigzag, 8 máscaras
// con penalizaciones N1–N4 y bits de formato/versión BCH.
// Sin dependencias: produce una matriz booleana que la UI dibuja
// como SVG (descargable) o PNG vía <canvas>.
// ============================================

export type NivelCorreccion = 'L' | 'M' | 'Q' | 'H';

export interface QrMatriz {
  version: number;
  nivel: NivelCorreccion;
  mascara: number;
  /** Tamaño en módulos (17 + 4·versión). */
  tamano: number;
  /** modulos[y][x] = true si el módulo es oscuro. */
  modulos: boolean[][];
}

/** [ec por bloque, bloques g1, datos g1, bloques g2, datos g2] por versión 1..10. */
const BLOQUES: Record<NivelCorreccion, number[][]> = {
  L: [
    [7, 1, 19, 0, 0],
    [10, 1, 34, 0, 0],
    [15, 1, 55, 0, 0],
    [20, 1, 80, 0, 0],
    [26, 1, 108, 0, 0],
    [18, 2, 68, 0, 0],
    [20, 2, 78, 0, 0],
    [24, 2, 97, 0, 0],
    [30, 2, 116, 0, 0],
    [18, 2, 68, 2, 69],
  ],
  M: [
    [10, 1, 16, 0, 0],
    [16, 1, 28, 0, 0],
    [26, 1, 44, 0, 0],
    [18, 2, 32, 0, 0],
    [24, 2, 43, 0, 0],
    [16, 4, 27, 0, 0],
    [18, 4, 31, 0, 0],
    [22, 2, 38, 2, 39],
    [22, 3, 36, 2, 37],
    [26, 4, 43, 1, 44],
  ],
  Q: [
    [13, 1, 13, 0, 0],
    [22, 1, 22, 0, 0],
    [18, 2, 17, 0, 0],
    [26, 2, 24, 0, 0],
    [18, 2, 15, 2, 16],
    [24, 4, 19, 0, 0],
    [18, 2, 14, 4, 15],
    [22, 4, 18, 2, 19],
    [20, 4, 16, 4, 17],
    [24, 6, 19, 2, 20],
  ],
  H: [
    [17, 1, 9, 0, 0],
    [28, 1, 16, 0, 0],
    [22, 2, 13, 0, 0],
    [16, 4, 9, 0, 0],
    [22, 2, 11, 2, 12],
    [28, 4, 15, 0, 0],
    [26, 4, 13, 1, 14],
    [26, 4, 14, 2, 15],
    [24, 4, 12, 4, 13],
    [28, 6, 15, 2, 16],
  ],
};

const ALINEACION: number[][] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

const BITS_FORMATO_NIVEL: Record<NivelCorreccion, number> = { L: 1, M: 0, Q: 3, H: 2 };

export const VERSION_MAXIMA_QR = 10;

// ---------- Reed-Solomon GF(256) ----------

function gfMultiplicar(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

function divisorRs(grado: number): number[] {
  const resultado = new Array<number>(grado).fill(0);
  resultado[grado - 1] = 1;
  let raiz = 1;
  for (let i = 0; i < grado; i++) {
    for (let j = 0; j < resultado.length; j++) {
      resultado[j] = gfMultiplicar(resultado[j], raiz);
      if (j + 1 < resultado.length) resultado[j] ^= resultado[j + 1];
    }
    raiz = gfMultiplicar(raiz, 0x02);
  }
  return resultado;
}

/** Codewords de corrección Reed-Solomon para un bloque de datos. */
export function restoReedSolomon(datos: number[], grado: number): number[] {
  const divisor = divisorRs(grado);
  const resultado = new Array<number>(grado).fill(0);
  for (const b of datos) {
    const factor = b ^ (resultado.shift() as number);
    resultado.push(0);
    divisor.forEach((coef, i) => {
      resultado[i] ^= gfMultiplicar(coef, factor);
    });
  }
  return resultado;
}

// ---------- Capacidad y codificación de datos ----------

function capacidadDatos(version: number, nivel: NivelCorreccion): number {
  const [, b1, d1, b2, d2] = BLOQUES[nivel][version - 1];
  return b1 * d1 + b2 * d2;
}

function bitsConteo(version: number): number {
  return version <= 9 ? 8 : 16;
}

/** Bytes máximos en modo byte para una versión y nivel. */
export function capacidadBytes(version: number, nivel: NivelCorreccion): number {
  return Math.floor((capacidadDatos(version, nivel) * 8 - 4 - bitsConteo(version)) / 8);
}

export function versionMinima(bytes: number, nivel: NivelCorreccion): number | null {
  for (let v = 1; v <= VERSION_MAXIMA_QR; v++) {
    if (capacidadBytes(v, nivel) >= bytes) return v;
  }
  return null;
}

function codewordsDatos(bytes: Uint8Array, version: number, nivel: NivelCorreccion): number[] {
  const bits: number[] = [];
  const push = (valor: number, largo: number) => {
    for (let i = largo - 1; i >= 0; i--) bits.push((valor >>> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, bitsConteo(version));
  for (const b of bytes) push(b, 8);
  const capacidad = capacidadDatos(version, nivel) * 8;
  push(0, Math.min(4, capacidad - bits.length));
  push(0, (8 - (bits.length % 8)) % 8);
  const salida: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    salida.push(byte);
  }
  for (let pad = 0xec; salida.length < capacidad / 8; pad ^= 0xec ^ 0x11) salida.push(pad);
  return salida;
}

function intercalar(datos: number[], version: number, nivel: NivelCorreccion): number[] {
  const [ec, b1, d1, b2, d2] = BLOQUES[nivel][version - 1];
  const bloques: number[][] = [];
  let k = 0;
  for (let i = 0; i < b1 + b2; i++) {
    const largo = i < b1 ? d1 : d2;
    bloques.push(datos.slice(k, k + largo));
    k += largo;
  }
  const ecc = bloques.map((b) => restoReedSolomon(b, ec));
  const salida: number[] = [];
  const maxDatos = Math.max(d1, d2);
  for (let i = 0; i < maxDatos; i++) {
    for (const b of bloques) if (i < b.length) salida.push(b[i]);
  }
  for (let i = 0; i < ec; i++) for (const e of ecc) salida.push(e[i]);
  return salida;
}

// ---------- Formato y versión (BCH) ----------

/** 15 bits de formato (nivel + máscara) ya enmascarados con 0x5412. */
export function bitsFormato(nivel: NivelCorreccion, mascara: number): number {
  const datos = (BITS_FORMATO_NIVEL[nivel] << 3) | mascara;
  let rem = datos;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((datos << 10) | rem) ^ 0x5412;
}

/** 18 bits de información de versión (solo versiones ≥ 7). */
export function bitsVersion(version: number): number {
  let rem = version;
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  return (version << 12) | rem;
}

// ---------- Construcción de la matriz ----------

class Lienzo {
  readonly modulos: boolean[][];
  readonly funcion: boolean[][];
  constructor(readonly tamano: number) {
    this.modulos = Array.from({ length: tamano }, () => new Array<boolean>(tamano).fill(false));
    this.funcion = Array.from({ length: tamano }, () => new Array<boolean>(tamano).fill(false));
  }
  fijar(x: number, y: number, oscuro: boolean) {
    this.modulos[y][x] = oscuro;
    this.funcion[y][x] = true;
  }
}

function bit(valor: number, i: number): boolean {
  return ((valor >>> i) & 1) !== 0;
}

function dibujarFormato(l: Lienzo, nivel: NivelCorreccion, mascara: number) {
  const bits = bitsFormato(nivel, mascara);
  const n = l.tamano;
  for (let i = 0; i <= 5; i++) l.fijar(8, i, bit(bits, i));
  l.fijar(8, 7, bit(bits, 6));
  l.fijar(8, 8, bit(bits, 7));
  l.fijar(7, 8, bit(bits, 8));
  for (let i = 9; i < 15; i++) l.fijar(14 - i, 8, bit(bits, i));
  for (let i = 0; i < 8; i++) l.fijar(n - 1 - i, 8, bit(bits, i));
  for (let i = 8; i < 15; i++) l.fijar(8, n - 15 + i, bit(bits, i));
  l.fijar(8, n - 8, true);
}

function dibujarPatrones(l: Lienzo, version: number, nivel: NivelCorreccion) {
  const n = l.tamano;
  for (let i = 0; i < n; i++) {
    l.fijar(6, i, i % 2 === 0);
    l.fijar(i, 6, i % 2 === 0);
  }
  const buscador = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        const x = cx + dx;
        const y = cy + dy;
        if (x >= 0 && x < n && y >= 0 && y < n) l.fijar(x, y, d !== 2 && d !== 4);
      }
    }
  };
  buscador(3, 3);
  buscador(n - 4, 3);
  buscador(3, n - 4);
  const pos = ALINEACION[version - 1];
  const ultimo = pos.length - 1;
  for (let i = 0; i < pos.length; i++) {
    for (let j = 0; j < pos.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === ultimo) || (i === ultimo && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          l.fijar(pos[i] + dx, pos[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
  }
  dibujarFormato(l, nivel, 0);
  if (version >= 7) {
    const bits = bitsVersion(version);
    for (let i = 0; i < 18; i++) {
      const a = n - 11 + (i % 3);
      const b = Math.floor(i / 3);
      l.fijar(a, b, bit(bits, i));
      l.fijar(b, a, bit(bits, i));
    }
  }
}

function colocarDatos(l: Lienzo, codewords: number[]) {
  const n = l.tamano;
  let i = 0;
  for (let derecha = n - 1; derecha >= 1; derecha -= 2) {
    if (derecha === 6) derecha = 5;
    for (let vert = 0; vert < n; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = derecha - j;
        const subiendo = ((derecha + 1) & 2) === 0;
        const y = subiendo ? n - 1 - vert : vert;
        if (!l.funcion[y][x] && i < codewords.length * 8) {
          l.modulos[y][x] = bit(codewords[i >>> 3], 7 - (i & 7));
          i++;
        }
      }
    }
  }
}

function condicionMascara(mascara: number, x: number, y: number): boolean {
  switch (mascara) {
    case 0:
      return (x + y) % 2 === 0;
    case 1:
      return y % 2 === 0;
    case 2:
      return x % 3 === 0;
    case 3:
      return (x + y) % 3 === 0;
    case 4:
      return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5:
      return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6:
      return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default:
      return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }
}

function aplicarMascara(l: Lienzo, mascara: number) {
  for (let y = 0; y < l.tamano; y++) {
    for (let x = 0; x < l.tamano; x++) {
      if (!l.funcion[y][x] && condicionMascara(mascara, x, y)) l.modulos[y][x] = !l.modulos[y][x];
    }
  }
}

/** Penalización N1–N4 (ISO/IEC 18004 §7.8.3). */
export function penalizacion(m: boolean[][]): number {
  const n = m.length;
  let total = 0;
  const lineas: boolean[][] = [];
  for (let y = 0; y < n; y++) lineas.push(m[y]);
  for (let x = 0; x < n; x++) lineas.push(m.map((fila) => fila[x]));
  const patronA = [true, false, true, true, true, false, true, false, false, false, false];
  const patronB = [...patronA].reverse();
  for (const linea of lineas) {
    let corrida = 1;
    for (let i = 1; i <= n; i++) {
      if (i < n && linea[i] === linea[i - 1]) corrida++;
      else {
        if (corrida >= 5) total += 3 + (corrida - 5);
        corrida = 1;
      }
    }
    for (let i = 0; i + 11 <= n; i++) {
      let a = true;
      let b = true;
      for (let k = 0; k < 11; k++) {
        if (linea[i + k] !== patronA[k]) a = false;
        if (linea[i + k] !== patronB[k]) b = false;
      }
      if (a) total += 40;
      if (b) total += 40;
    }
  }
  let oscuros = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (m[y][x]) oscuros++;
      if (y + 1 < n && x + 1 < n) {
        const c = m[y][x];
        if (m[y][x + 1] === c && m[y + 1][x] === c && m[y + 1][x + 1] === c) total += 3;
      }
    }
  }
  const pct = (oscuros * 100) / (n * n);
  total += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return total;
}

export interface OpcionesQr {
  nivel?: NivelCorreccion;
  /** Fuerza una máscara 0–7 (por defecto elige la de menor penalización). */
  mascara?: number;
}

/** Codifica texto (UTF-8) como QR. Lanza error si no cabe en la versión 10. */
export function codificarQr(texto: string, opciones: OpcionesQr = {}): QrMatriz {
  const nivel = opciones.nivel ?? 'M';
  const bytes = new TextEncoder().encode(texto);
  if (bytes.length === 0) throw new Error('Escribe un texto o enlace para generar el QR.');
  const version = versionMinima(bytes.length, nivel);
  if (version === null) {
    throw new Error(
      `El texto es muy largo: el máximo con corrección ${nivel} es ${capacidadBytes(VERSION_MAXIMA_QR, nivel)} bytes.`,
    );
  }
  const codewords = intercalar(codewordsDatos(bytes, version, nivel), version, nivel);
  const tamano = 17 + 4 * version;
  const construir = (mascara: number) => {
    const l = new Lienzo(tamano);
    dibujarPatrones(l, version, nivel);
    colocarDatos(l, codewords);
    aplicarMascara(l, mascara);
    dibujarFormato(l, nivel, mascara);
    return l;
  };
  let mejor: { mascara: number; l: Lienzo; puntos: number } | null = null;
  const candidatas =
    typeof opciones.mascara === 'number' && opciones.mascara >= 0 && opciones.mascara <= 7
      ? [Math.floor(opciones.mascara)]
      : [0, 1, 2, 3, 4, 5, 6, 7];
  for (const mascara of candidatas) {
    const l = construir(mascara);
    const puntos = penalizacion(l.modulos);
    if (!mejor || puntos < mejor.puntos) mejor = { mascara, l, puntos };
  }
  const elegido = mejor as { mascara: number; l: Lienzo };
  return { version, nivel, mascara: elegido.mascara, tamano, modulos: elegido.l.modulos };
}

/** SVG autónomo (con zona de silencio) listo para descargar. */
export function qrASvg(qr: QrMatriz, opciones: { borde?: number; escala?: number; oscuro?: string; claro?: string } = {}): string {
  const borde = opciones.borde ?? 4;
  const lado = qr.tamano + borde * 2;
  const escala = opciones.escala ?? 8;
  const partes: string[] = [];
  for (let y = 0; y < qr.tamano; y++) {
    for (let x = 0; x < qr.tamano; x++) {
      if (qr.modulos[y][x]) partes.push(`M${x + borde},${y + borde}h1v1h-1z`);
    }
  }
  const oscuro = opciones.oscuro ?? '#000000';
  const claro = opciones.claro ?? '#ffffff';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" width="${lado * escala}" height="${lado * escala}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${claro}"/><path d="${partes.join('')}" fill="${oscuro}"/></svg>`;
}
