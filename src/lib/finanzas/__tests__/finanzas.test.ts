import { describe, expect, it } from 'vitest';
import {
  aduana,
  globalComplementario,
  mercadoLibre,
  paypal,
  transbank,
  UTA_AT_2026,
} from '../finanzas';

describe('Finanzas', () => {
  it('aplica el límite exento y descuenta el crédito IUSC', () => {
    expect(globalComplementario(13.5 * UTA_AT_2026, 0).impuesto).toBe(0);
    expect(globalComplementario(20000000, 100000).saldo).toBeCloseTo(249367.84);
  });

  it('cobra cargo fijo bajo el umbral solo en la logística indicada', () => {
    expect(mercadoLibre(9990, 12, 600, 19990, 'flex', 500, false).neto).toBeCloseTo(7691.2);
    expect(mercadoLibre(19990, 12, 600, 19990, 'flex', 500, true).fijo).toBe(0);
    expect(mercadoLibre(9990, 12, 600, 19990, 'me2', 500, true).fijo).toBe(0);
  });

  it('aplica sobre la comisión Transbank el IVA y respeta el mínimo en UF', () => {
    expect(transbank(2000, 1.49, 0.00226, 40000).total).toBeCloseTo(107.576);
    expect(transbank(100000, 2.29, 0.003515, 40000).total).toBeCloseTo(2725.1);
  });

  it('resta comisión y retiro sin aplicar la conversión dos veces', () => {
    expect(paypal(100, 5.4, 0.3, 900, 1000).neto).toBeCloseTo(83870);
  });

  it('distingue IVA pagado en plataforma, importación simplificada y régimen general', () => {
    expect(aduana(500, 0, 0, 1000, true)).toMatchObject({ derecho: 0, iva: 0, ivaCompra: 95000 });
    expect(aduana(500, 0, 0, 1000, false)).toMatchObject({ derecho: 0, iva: 95000 });
    expect(aduana(501, 0, 0, 1000, false)).toMatchObject({ derecho: 30060, iva: 100901.4 });
  });

  it('evalúa el tope de USD 500 solo con flete y seguro cobrados en la misma operación', () => {
    expect(aduana(490, 20, 0, 1000, true, 6, false)).toMatchObject({
      valorOperacion: 490,
      derecho: 0,
      iva: 0,
      ivaCompra: 93100,
    });
    expect(aduana(490, 20, 0, 1000, true, 6, true)).toMatchObject({
      valorOperacion: 510,
      derecho: 30600,
      iva: 102714,
      ivaCompra: 0,
    });
    expect(aduana(395, 100, 10, 1000, true, 6, true, false)).toMatchObject({
      valorOperacion: 495,
      cif: 505000,
      derecho: 0,
      iva: 0,
      ivaCompra: 94050,
    });
    expect(aduana(485, 20, 10, 1000, true, 6, false, true)).toMatchObject({
      valorOperacion: 495,
      cif: 515000,
      derecho: 0,
      iva: 0,
      ivaCompra: 94050,
    });
    expect(aduana(485, 20, 10, 1000, true, 6, true, false)).toMatchObject({
      valorOperacion: 505,
      cif: 515000,
      derecho: 30900,
      iva: 103721,
      ivaCompra: 0,
    });
  });
});
