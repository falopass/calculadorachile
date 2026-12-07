import { IVA } from '@/lib/values/constants';

export const UTA_AT_2026 = 834504;
export const TRAMOS_GLOBAL = [
  { hasta: 13.5, tasa: 0, rebaja: 0 },
  { hasta: 30, tasa: 0.04, rebaja: 450632.16 },
  { hasta: 50, tasa: 0.08, rebaja: 1452036.96 },
  { hasta: 70, tasa: 0.135, rebaja: 3746922.96 },
  { hasta: 90, tasa: 0.23, rebaja: 9296374.56 },
  { hasta: 120, tasa: 0.304, rebaja: 14854171.2 },
  { hasta: 310, tasa: 0.35, rebaja: 19460633.28 },
  { hasta: Infinity, tasa: 0.4, rebaja: 32395445.28 },
];

export function globalComplementario(renta: number, credito: number) {
  const tramo = TRAMOS_GLOBAL.find(({ hasta }) => renta <= hasta * UTA_AT_2026) ?? TRAMOS_GLOBAL[7];
  const impuesto = Math.max(0, renta * tramo.tasa - tramo.rebaja);
  return {
    impuesto,
    tasa: tramo.tasa,
    rebaja: tramo.rebaja,
    saldo: Math.max(0, impuesto - credito),
    excesoCredito: Math.max(0, credito - impuesto),
  };
}

export function mercadoLibre(
  precio: number,
  tasa: number,
  cargo: number,
  umbral: number,
  logistica: 'flex' | 'me2' | 'propia',
  envio: number,
  agregaIva: boolean,
) {
  const fijo = precio < umbral && logistica !== 'me2' ? cargo : 0;
  const comision = (precio * tasa) / 100;
  const iva = agregaIva ? (comision + fijo) * (IVA.tasa / 100) : 0;
  return { fijo, comision, iva, envio, neto: precio - fijo - comision - iva - envio };
}

export const TARIFAS_TRANSBANK = {
  webpay: { credito: 2.35, debito: 1.75, prepago: 1.75 },
  pos: { credito: 2.29, debito: 1.49, prepago: 1.49 },
};
export const MINIMOS_TRANSBANK = { credito: 0.003515, debito: 0.00226, prepago: 0.00226 };

export function transbank(venta: number, tasa: number, minimoUF: number, uf: number) {
  const comision = Math.max((venta * tasa) / 100, minimoUF * uf);
  const iva = comision * (IVA.tasa / 100);
  return { comision, iva, total: comision + iva, neto: venta - comision - iva };
}

export function paypal(
  usd: number,
  tasa: number,
  fijo: number,
  tipoCambio: number,
  retiro: number,
) {
  const comision = (usd * tasa) / 100 + fijo;
  const saldoUSD = Math.max(0, usd - comision);
  const convertido = saldoUSD * tipoCambio;
  return { comision, saldoUSD, convertido, neto: convertido - retiro };
}

export function aduana(
  valor: number,
  envio: number,
  seguro: number,
  tipoCambio: number,
  ivaPagado: boolean,
  arancel = 6,
  fleteEnMismaOperacion = true,
  seguroEnMismaOperacion = fleteEnMismaOperacion,
) {
  const valorOperacion =
    valor + (fleteEnMismaOperacion ? envio : 0) + (seguroEnMismaOperacion ? seguro : 0);
  const cifUSD = valor + envio + seguro;
  const cif = cifUSD * tipoCambio;
  const ventaRemotaBajoValor = Math.round(valorOperacion * 100) <= 50000;
  const exencion = ventaRemotaBajoValor && ivaPagado;
  const derecho = ventaRemotaBajoValor ? 0 : (cif * arancel) / 100;
  const iva = exencion ? 0 : (cif + derecho) * (IVA.tasa / 100);
  const ivaCompra = exencion ? valorOperacion * tipoCambio * (IVA.tasa / 100) : 0;
  return {
    valorOperacion,
    cif,
    derecho,
    iva,
    ivaCompra,
    impuestosAduana: derecho + iva,
    total: cif + derecho + iva + ivaCompra,
  };
}
