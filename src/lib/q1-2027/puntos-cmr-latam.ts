// Banco Falabella publica $1 por Fpunto ya revalorizado. No aplica al saldo histórico.
export const CLP_FPUNTO = 1;
export const GIFT_CARD = 35_000;

// Precios «desde» del catálogo Shopping LATAM Pass Chile del 19/12/2026.
// Son alternativas al uso en vuelos, no precios de pasajes ni tasas de conversión.
export const REFERENCIAS_MILLA = [
  { tienda: 'Tottus', clp: 10_000, millas: 1_712 },
  { tienda: 'Unimarc', clp: 40_000, millas: 6_458 },
];

export const CANJES = {
  cmr: [
    ['gift', 'Gift card Grupo Falabella'],
    ['tienda', 'Compra en Falabella, Sodimac o Tottus'],
    ['viaje', 'Viajes Falabella'],
    ['traspaso', 'Simular traspaso a LATAM Pass (hipotético)'],
  ],
  latam: [
    ['nacional', 'Vuelo dentro de Chile'],
    ['regional', 'Vuelo regional'],
    ['largo', 'Vuelo de larga distancia'],
  ],
} as const;

export type Programa = keyof typeof CANJES;
export type Canje = (typeof CANJES)[Programa][number][0];

export function referenciaCanje(tipo: Canje) {
  if (tipo === 'gift' || tipo === 'tienda' || tipo === 'viaje') return CLP_FPUNTO;
  const { clp, millas } = REFERENCIAS_MILLA[0];
  return Math.round((clp / millas) * 100) / 100;
}

export function valorarSaldo(cantidad: number, clpUnidad: number) {
  if (!Number.isSafeInteger(cantidad) || cantidad < 0 || !(clpUnidad > 0)) return null;
  const centesimas = cantidad * Math.round(clpUnidad * 100);
  return Number.isSafeInteger(centesimas) ? centesimas / 100 : null;
}

export function compararCanje({
  tipo,
  cantidad,
  precio,
  copago,
  referencia = referenciaCanje(tipo),
}: {
  tipo: Canje;
  cantidad: number;
  // Precio total en CLP o número de millas ofrecidas en la simulación de traspaso.
  precio: number;
  copago: number;
  referencia?: number;
}) {
  const traspaso = tipo === 'traspaso';
  const valor = valorarSaldo(cantidad, traspaso ? CLP_FPUNTO : referencia);
  const equivalente = traspaso ? valorarSaldo(precio, referencia) : precio;
  if (
    !valor ||
    !equivalente ||
    !Number.isSafeInteger(precio) ||
    precio <= 0 ||
    !Number.isSafeInteger(copago) ||
    copago < 0
  ) {
    return null;
  }

  // El control usa centésimas de peso. Evita redondear el saldo a pesos antes del retorno.
  const costo = Math.round(valor * 100) + copago * 100;
  const beneficio = Math.round(equivalente * 100);
  if (!Number.isSafeInteger(costo) || !Number.isSafeInteger(beneficio)) return null;
  const ahorroEfectivo = (beneficio - copago * 100) / 100;
  const diferencia = (beneficio - costo) / 100;
  return {
    valor,
    equivalente,
    costoCanje: costo / 100,
    ahorroEfectivo,
    clpPorUnidad: ahorroEfectivo / cantidad,
    diferencia,
    retornoPct: (diferencia / valor) * 100,
    millasPorPunto: traspaso ? precio / cantidad : null,
  };
}
