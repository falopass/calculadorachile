import { describe, it, expect } from 'vitest';
import {
  calculateComprasInternacionales,
  comprasInternacionalesToResults,
} from '../compras-internacionales';

const base = { envioUSD: 0, seguroUSD: 0, valorDolar: 1000 };

describe('compras-internacionales', () => {
  it('ejemplo oficial de Aduanas: CIF US$1.000 → derecho 60 + IVA 201,40 = 261,40', () => {
    const r = calculateComprasInternacionales({
      ...base,
      precioUSD: 900,
      envioUSD: 90,
      seguroUSD: 10,
      plataformaInscrita: true,
    });
    expect(r.regimen).toBe('sobre500');
    expect(r.valorCifUSD).toBe(1000);
    expect(r.derechoUSD).toBe(60);
    expect(r.ivaUSD).toBe(201.4);
    expect(r.totalImpuestosUSD).toBe(261.4);
    expect(r.impuestosAlLlegarUSD).toBe(261.4);
    expect(r.impuestosAlLlegarCLP).toBe(261_400);
    expect(r.ivaEnCompraCLP).toBe(0);
    expect(r.totalImpuestosCLP).toBe(261_400);
    expect(r.costoTotalCLP).toBe(1_261_400);
  });

  it('≤ US$500 plataforma inscrita: solo IVA 19 % cobrado al pagar, sin arancel', () => {
    const r = calculateComprasInternacionales({
      ...base,
      precioUSD: 100,
      envioUSD: 20,
      plataformaInscrita: true,
    });
    expect(r.regimen).toBe('hasta500_inscrita');
    expect(r.derechoUSD).toBe(0);
    expect(r.ivaUSD).toBe(22.8);
    expect(r.ivaEnCompraUSD).toBe(22.8);
    expect(r.ivaEnCompraCLP).toBe(22_800);
    expect(r.impuestosAlLlegarUSD).toBe(0);
    expect(r.impuestosAlLlegarCLP).toBe(0);
    expect(r.pagoEnPlataformaUSD).toBe(142.8);
    expect(r.pagoEnPlataformaCLP).toBe(142_800);
  });

  it('≤ US$500 plataforma no inscrita: IVA al llegar, sin arancel', () => {
    const r = calculateComprasInternacionales({
      ...base,
      precioUSD: 50,
      plataformaInscrita: false,
    });
    expect(r.regimen).toBe('hasta500_no_inscrita');
    expect(r.derechoUSD).toBe(0);
    expect(r.ivaEnCompraUSD).toBe(0);
    expect(r.impuestosAlLlegarUSD).toBe(9.5);
    expect(r.impuestosAlLlegarCLP).toBe(9_500);
  });

  it('borde: US$500 exactos sigue en el régimen especial; US$500,01 pasa al general', () => {
    expect(
      calculateComprasInternacionales({ ...base, precioUSD: 500, plataformaInscrita: true })
        .regimen,
    ).toBe('hasta500_inscrita');
    const r = calculateComprasInternacionales({
      ...base,
      precioUSD: 500.01,
      plataformaInscrita: true,
    });
    expect(r.regimen).toBe('sobre500');
    expect(r.derechoUSD).toBe(30);
  });

  it('borde Ley 21.713: compra de US$1 ya paga IVA 19 % (fin franquicia US$41)', () => {
    const r = calculateComprasInternacionales({
      ...base,
      precioUSD: 1,
      escenarioTienda: 'aliexpress-temu-shein',
    });
    expect(r.regimen).toBe('hasta500_inscrita');
    expect(r.derechoUSD).toBe(0);
    expect(r.ivaUSD).toBe(0.19);
    expect(r.ivaEnCompraUSD).toBe(0.19);
    expect(r.impuestosAlLlegarUSD).toBe(0);
  });

  it('sobre US$500 con trato preferencial (TLC): derecho 0 %, IVA sobre CIF', () => {
    const r = calculateComprasInternacionales({
      ...base,
      precioUSD: 1000,
      plataformaInscrita: false,
      tratamientoArancel: 'preferencial',
    });
    expect(r.derechoUSD).toBe(0);
    expect(r.ivaUSD).toBe(190);
  });

  it('el tratamiento arancelario no altera compras ≤ US$500', () => {
    const r = calculateComprasInternacionales({
      ...base,
      precioUSD: 200,
      plataformaInscrita: false,
      tratamientoArancel: 'general',
    });
    expect(r.derechoUSD).toBe(0);
  });

  it('escenarios precargados: aliexpress-temu-shein, amazon-usa, tienda-no-inscrita y compra-mayor-500', () => {
    const ali = calculateComprasInternacionales({
      ...base,
      precioUSD: 80,
      envioUSD: 10,
      escenarioTienda: 'aliexpress-temu-shein',
    });
    expect(ali.plataformaInscritaEfectiva).toBe(true);
    expect(ali.regimen).toBe('hasta500_inscrita');
    expect(ali.ivaEnCompraCLP).toBe(17_100);
    expect(ali.impuestosAlLlegarCLP).toBe(0);

    const amazonSmall = calculateComprasInternacionales({
      ...base,
      precioUSD: 200,
      envioUSD: 25,
      escenarioTienda: 'amazon-usa',
    });
    expect(amazonSmall.plataformaInscritaEfectiva).toBe(true);
    expect(amazonSmall.regimen).toBe('hasta500_inscrita');
    expect(amazonSmall.ivaEnCompraUSD).toBe(42.75);
    expect(amazonSmall.impuestosAlLlegarUSD).toBe(0);

    const noInscrita = calculateComprasInternacionales({
      ...base,
      precioUSD: 100,
      escenarioTienda: 'tienda-no-inscrita',
    });
    expect(noInscrita.plataformaInscritaEfectiva).toBe(false);
    expect(noInscrita.regimen).toBe('hasta500_no_inscrita');
    expect(noInscrita.ivaEnCompraUSD).toBe(0);
    expect(noInscrita.impuestosAlLlegarUSD).toBe(19);

    const mayor500 = calculateComprasInternacionales({
      ...base,
      precioUSD: 600,
      envioUSD: 50,
      escenarioTienda: 'compra-mayor-500',
    });
    expect(mayor500.regimen).toBe('sobre500');
    expect(mayor500.derechoUSD).toBe(39);
    expect(mayor500.ivaUSD).toBe(130.91);
    expect(mayor500.impuestosAlLlegarUSD).toBe(169.91);
    expect(mayor500.ivaEnCompraUSD).toBe(0);
  });

  it('escenario compra-mayor-500 con monto ≤ US$500 respeta umbral legal y advierte en nota', () => {
    const r = calculateComprasInternacionales({
      ...base,
      precioUSD: 300,
      escenarioTienda: 'compra-mayor-500',
    });
    expect(r.regimen).toBe('hasta500_no_inscrita');
    expect(r.derechoUSD).toBe(0);
    const rows = comprasInternacionalesToResults(r);
    expect(rows[0].note?.text).toContain('no supera US$500');
  });

  it('rechaza precio cero o negativo', () => {
    expect(() =>
      calculateComprasInternacionales({ ...base, precioUSD: 0, plataformaInscrita: true }),
    ).toThrow();
  });

  it('ignora flete y seguro negativos', () => {
    const r = calculateComprasInternacionales({
      precioUSD: 100,
      envioUSD: -5,
      seguroUSD: -1,
      plataformaInscrita: true,
      valorDolar: 1000,
    });
    expect(r.valorCifUSD).toBe(100);
  });

  it('results: total destacado en CLP con fuente Aduanas y desglose plataforma vs Aduanas', () => {
    const rows = comprasInternacionalesToResults(
      calculateComprasInternacionales({ ...base, precioUSD: 100, plataformaInscrita: true }),
    );
    expect(rows[0]).toMatchObject({ value: 19_000, format: 'CLP', highlight: true });
    expect(rows[0].note?.source?.url).toContain('aduana.cl');
    const enPlataforma = rows.find((row) => row.label.includes('plataforma al pagar'));
    const enAduanas = rows.find((row) => row.label.includes('Aduanas al llegar'));
    expect(enPlataforma?.value).toBe(19_000);
    expect(enAduanas?.value).toBe(0);
  });
});
