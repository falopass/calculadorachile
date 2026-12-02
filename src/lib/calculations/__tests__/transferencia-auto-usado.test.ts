import { describe, expect, it } from 'vitest';
import {
  ARANCEL_DECLARACION_CONSENSUAL_2026,
  ARANCEL_INSCRIPCION_RVM_2026,
  IMPUESTO_TRANSFERENCIA_PCT,
  calculateTransferenciaAutoUsado,
  transferenciaAutoUsadoToResults,
} from '../transferencia-auto-usado';

describe('calculateTransferenciaAutoUsado', () => {
  it('golden: precio mayor que tasación en modalidad Registro Civil con aranceles oficiales 2026', () => {
    const r = calculateTransferenciaAutoUsado({
      precioCompraventa: 10_000_000,
      tasacionFiscal: 8_500_000,
      modalidad: 'registro_civil',
    });
    expect(r.baseImponible).toBe(10_000_000);
    expect(r.criterioBaseImponible).toBe('precio_compraventa');
    expect(r.tasaImpuestoPct).toBe(IMPUESTO_TRANSFERENCIA_PCT);
    expect(r.impuestoTransferencia).toBe(150_000);
    expect(r.arancelInscripcion).toBe(ARANCEL_INSCRIPCION_RVM_2026);
    expect(r.costoContrato).toBe(ARANCEL_DECLARACION_CONSENSUAL_2026);
    expect(r.totalAPagar).toBe(150_000 + 39_240 + 9_610);
    expect(r.porcentajeSobrePrecio).toBe(2);
  });

  it('usa tasación fiscal SII como mínimo imponible cuando supera al precio de venta (DL 3.063 art. 41 N° 7)', () => {
    const r = calculateTransferenciaAutoUsado({
      precioCompraventa: 6_000_000,
      tasacionFiscal: 8_000_000,
      modalidad: 'notaria',
      costoContrato: 35_000,
    });
    expect(r.baseImponible).toBe(8_000_000);
    expect(r.criterioBaseImponible).toBe('tasacion_fiscal');
    expect(r.impuestoTransferencia).toBe(120_000);
    expect(r.arancelInscripcion).toBe(39_240);
    expect(r.costoContrato).toBe(35_000);
    expect(r.totalAPagar).toBe(194_240);
    expect(r.porcentajeSobrePrecio).toBe(3.2);
  });

  it('permite editar el arancel de inscripción y soporta modalidad digital sin inventar tarifa si se omite', () => {
    const sinTarifa = calculateTransferenciaAutoUsado({
      precioCompraventa: 5_000_000,
      tasacionFiscal: 5_000_000,
      modalidad: 'digital',
    });
    expect(sinTarifa.criterioBaseImponible).toBe('iguales');
    expect(sinTarifa.costoContrato).toBe(0);
    expect(sinTarifa.totalAPagar).toBe(75_000 + 39_240);

    const personalizada = calculateTransferenciaAutoUsado({
      precioCompraventa: 5_000_000,
      tasacionFiscal: 5_000_000,
      modalidad: 'digital',
      arancelInscripcion: 40_000,
      costoContrato: 45_000,
    });
    expect(personalizada.arancelInscripcion).toBe(40_000);
    expect(personalizada.costoContrato).toBe(45_000);
    expect(personalizada.totalAPagar).toBe(160_000);
  });

  it('maneja valores en cero o negativos sin NaN y respeta costoContrato = 0 explícito en Registro Civil', () => {
    const r = calculateTransferenciaAutoUsado({
      precioCompraventa: -1_000_000,
      tasacionFiscal: 0,
      modalidad: 'registro_civil',
      arancelInscripcion: 0,
      costoContrato: 0,
    });
    expect(r.baseImponible).toBe(0);
    expect(r.impuestoTransferencia).toBe(0);
    expect(r.arancelInscripcion).toBe(0);
    expect(r.costoContrato).toBe(0);
    expect(r.totalAPagar).toBe(0);
    expect(r.porcentajeSobrePrecio).toBe(0);
  });

  it('transferenciaAutoUsadoToResults devuelve el desglose completo con fuentes oficiales', () => {
    const r = calculateTransferenciaAutoUsado({
      precioCompraventa: 7_000_000,
      tasacionFiscal: 9_000_000,
      modalidad: 'notaria',
      costoContrato: 30_000,
    });
    const rows = transferenciaAutoUsadoToResults(r);
    expect(rows).toHaveLength(6);
    expect(rows[0]).toMatchObject({
      label: 'Total a pagar por la transferencia',
      value: r.totalAPagar,
      format: 'CLP',
      highlight: true,
    });
    expect(rows[1].value).toBe(9_000_000);
    expect(rows[1].note?.text).toContain('tasación fiscal');
    expect(rows[2].value).toBe(135_000);
    expect(rows[2].note?.source?.url).toContain('bcn.cl');
    expect(rows[3].value).toBe(39_240);
    expect(rows[4].label).toContain('Notaría');
    expect(rows[4].value).toBe(30_000);
  });
});
