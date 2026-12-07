// ============================================
// Números a letras (español de Chile)
// --------------------------------------------
// Convierte montos enteros a palabras para cheques, boletas,
// facturas, contratos y pagarés. Escala larga en español:
// mil millones = 10^9, un billón = 10^12. Soporta hasta
// 999.999.999.999.999 (por debajo de Number.MAX_SAFE_INTEGER).
// Reglas RAE: «un millón», «veintiún mil», «ciento un pesos»,
// «un millón de pesos» (con «de» cuando el monto termina en millones).
// ============================================

export const MAXIMO_NUMEROS_A_LETRAS = 999_999_999_999_999;

const UNIDADES = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
const DIEZ_A_VEINTINUEVE = [
  'diez',
  'once',
  'doce',
  'trece',
  'catorce',
  'quince',
  'dieciséis',
  'diecisiete',
  'dieciocho',
  'diecinueve',
  'veinte',
  'veintiuno',
  'veintidós',
  'veintitrés',
  'veinticuatro',
  'veinticinco',
  'veintiséis',
  'veintisiete',
  'veintiocho',
  'veintinueve',
];
const DECENAS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const CENTENAS = [
  '',
  'ciento',
  'doscientos',
  'trescientos',
  'cuatrocientos',
  'quinientos',
  'seiscientos',
  'setecientos',
  'ochocientos',
  'novecientos',
];

/** Aplica apócope: «uno» → «un», «veintiuno» → «veintiún» (antes de sustantivo). */
function apocopar(texto: string): string {
  if (texto.endsWith('veintiuno')) return `${texto.slice(0, -'veintiuno'.length)}veintiún`;
  if (texto.endsWith('uno')) return `${texto.slice(0, -3)}un`;
  return texto;
}

/** 0..999 → palabras (vacío para 0). */
function cientos(n: number, apocope: boolean): string {
  if (n === 0) return '';
  if (n === 100) return 'cien';
  const c = Math.floor(n / 100);
  const resto = n % 100;
  const partes: string[] = [];
  if (c > 0) partes.push(CENTENAS[c]);
  if (resto > 0) {
    if (resto < 10) partes.push(UNIDADES[resto]);
    else if (resto < 30) partes.push(DIEZ_A_VEINTINUEVE[resto - 10]);
    else {
      const d = Math.floor(resto / 10);
      const u = resto % 10;
      partes.push(u === 0 ? DECENAS[d] : `${DECENAS[d]} y ${UNIDADES[u]}`);
    }
  }
  const texto = partes.join(' ');
  return apocope ? apocopar(texto) : texto;
}

/** 0..999.999 → palabras. */
function hastaMillon(n: number, apocope: boolean): string {
  const miles = Math.floor(n / 1000);
  const resto = n % 1000;
  const partes: string[] = [];
  if (miles === 1) partes.push('mil');
  else if (miles > 1) partes.push(`${cientos(miles, true)} mil`);
  if (resto > 0) partes.push(cientos(resto, apocope));
  return partes.join(' ');
}

/**
 * Entero no negativo → palabras en minúscula.
 * `apocopeFinal` convierte el «uno» final en «un» (útil antes de «pesos»).
 */
export function numeroALetras(valor: number, apocopeFinal = false): string {
  if (!Number.isFinite(valor) || valor < 0) {
    throw new Error('Ingresa un número entero mayor o igual a 0.');
  }
  const n = Math.floor(valor);
  if (n > MAXIMO_NUMEROS_A_LETRAS) {
    throw new Error('El número supera 999 billones: no se puede convertir.');
  }
  if (n === 0) return 'cero';

  const billones = Math.floor(n / 1e12);
  const restoBillones = n % 1e12;
  const millones = Math.floor(restoBillones / 1e6);
  const resto = restoBillones % 1e6;

  const partes: string[] = [];
  if (billones === 1) partes.push('un billón');
  else if (billones > 1) partes.push(`${hastaMillon(billones, true)} billones`);
  if (millones === 1) partes.push('un millón');
  else if (millones > 1) partes.push(`${hastaMillon(millones, true)} millones`);
  if (resto > 0) partes.push(hastaMillon(resto, apocopeFinal));
  return partes.join(' ');
}

export interface MontoEnLetrasOpciones {
  /** Moneda singular/plural. Default pesos. */
  moneda?: { singular: string; plural: string };
  mayusculas?: boolean;
  /** Centavos (0–99) para facturas en moneda con decimales. */
  centavos?: number;
}

/**
 * Monto para cheque o documento: «un millón de pesos», «veintiún mil pesos»,
 * «ciento un pesos», «un peso».
 */
export function montoEnLetras(valor: number, opciones: MontoEnLetrasOpciones = {}): string {
  const n = Math.floor(valor);
  const moneda = opciones.moneda ?? { singular: 'peso', plural: 'pesos' };
  const palabras = numeroALetras(n, true);
  let texto: string;
  if (n === 1) texto = `un ${moneda.singular}`;
  else {
    const terminaEnMillones = n >= 1_000_000 && n % 1_000_000 === 0;
    texto = `${palabras}${terminaEnMillones ? ' de' : ''} ${moneda.plural}`;
  }
  if (typeof opciones.centavos === 'number' && opciones.centavos > 0) {
    const c = Math.min(99, Math.round(opciones.centavos));
    texto += ` con ${String(c).padStart(2, '0')}/100`;
  }
  return opciones.mayusculas ? texto.toUpperCase() : texto;
}

/** Normaliza texto ingresado por el usuario: '1.234.567' / '1234567,50' → { entero, centavos }. */
export function parseMontoChileno(texto: string): { entero: number; centavos: number } | null {
  const limpio = texto.trim().replace(/\s|\$/g, '');
  if (!limpio) return null;
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(limpio)) return null;
  const [entero, dec = ''] = limpio.replace(/\./g, '').split(',');
  const valor = Number(entero);
  if (!Number.isSafeInteger(valor)) return null;
  return { entero: valor, centavos: dec ? Number(dec.padEnd(2, '0')) : 0 };
}
