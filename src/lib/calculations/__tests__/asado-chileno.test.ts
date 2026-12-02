// Tests de calculadora de asado chileno (cantidades, carbón, presupuesto y resumen WhatsApp).
import { describe, it, expect } from 'vitest';
import {
  calculateAsadoChileno,
  asadoChilenoToResults,
  BOLSA_CARBON_KG,
} from '../asado-chileno';

describe('calculateAsadoChileno', () => {
  it('calcula cantidades y costos para asado estándar: 6 adultos, apetito normal, con embutidos', () => {
    const r = calculateAsadoChileno({
      adultos: 6,
      ninos: 0,
      apetito: 'normal',
      incluirEmbutidos: true,
      precioKgCarne: 12_000,
      presupuestoExtras: 25_000,
    });

    // 6 × 0,35 = 2,1 kg sin hueso; × 1,3 = 2,73 kg con hueso
    expect(r.kgCarneSinHueso).toBe(2.1);
    expect(r.kgCarneConHueso).toBe(2.73);
    // 6 × 0,15 = 0,9 kg chorizos
    expect(r.kgEmbutidos).toBe(0.9);
    expect(r.kgProteinaTotal).toBe(3);
    // 6 × 2 = 12 panes
    expect(r.marraquetasPanes).toBe(12);
    // 3 kg proteína → 3 kg carbón → 2 bolsas de 2,5 kg
    expect(r.kgCarbon).toBe(3);
    expect(r.bolsasCarbon25Kg).toBe(2);
    // Costos: carne 2,1 × 12.000 = 25.200; embutidos 0,9 × 6.000 = 5.400; extras 25.000 → 55.600
    expect(r.costoCarne).toBe(25_200);
    expect(r.costoEmbutidos).toBe(5_400);
    expect(r.costoExtras).toBe(25_000);
    expect(r.costoTotal).toBe(55_600);
    expect(r.costoPorAdulto).toBe(Math.round(55_600 / 6));
  });

  it('respeta mínimo de 2,5 kg de carbón (1 bolsa) en asado pequeño', () => {
    const r = calculateAsadoChileno({
      adultos: 2,
      ninos: 0,
      apetito: 'moderado',
      incluirEmbutidos: false,
      precioKgCarne: 10_000,
    });

    // 2 × 0,35 = 0,7 kg carne; sin embutidos → carbón mínimo 2,5 kg
    expect(r.kgCarneSinHueso).toBe(0.7);
    expect(r.kgEmbutidos).toBe(0);
    expect(r.kgCarbon).toBe(BOLSA_CARBON_KG);
    expect(r.bolsasCarbon25Kg).toBe(1);
    expect(r.costoEmbutidos).toBe(0);
    expect(r.costoTotal).toBe(7_000);
  });

  it('escala correctamente adultos + niños en modo comelón con embutidos', () => {
    const r = calculateAsadoChileno({
      adultos: 8,
      ninos: 4,
      apetito: 'comelon',
      incluirEmbutidos: true,
      precioKgCarne: 14_000,
      presupuestoExtras: 40_000,
    });

    // Carne: 8 × 0,45 + 4 × 0,225 = 3,6 + 0,9 = 4,5 kg
    expect(r.kgCarneSinHueso).toBe(4.5);
    expect(r.kgCarneConHueso).toBe(5.85);
    // Embutidos: 8 × 0,20 + 4 × 0,10 = 1,6 + 0,4 = 2,0 kg
    expect(r.kgEmbutidos).toBe(2);
    expect(r.kgProteinaTotal).toBe(6.5);
    // Panes: 8 × 2,5 + 4 × 1,5 = 20 + 6 = 26
    expect(r.marraquetasPanes).toBe(26);
    // Carbón: 6,5 kg → 3 bolsas de 2,5 kg
    expect(r.kgCarbon).toBe(6.5);
    expect(r.bolsasCarbon25Kg).toBe(3);
  });

  it('sin embutidos aumenta ración de carne y deja embutidos en 0', () => {
    const con = calculateAsadoChileno({ adultos: 4, apetito: 'normal', incluirEmbutidos: true });
    const sin = calculateAsadoChileno({ adultos: 4, apetito: 'normal', incluirEmbutidos: false });

    expect(sin.kgCarneSinHueso).toBeGreaterThan(con.kgCarneSinHueso);
    expect(sin.kgEmbutidos).toBe(0);
    expect(sin.costoEmbutidos).toBe(0);
  });

  it('permite asado solo con niños (adultos = 0) sin dividir por cero', () => {
    const r = calculateAsadoChileno({
      adultos: 0,
      ninos: 5,
      apetito: 'normal',
      incluirEmbutidos: true,
      precioKgCarne: 10_000,
    });
    expect(r.totalPersonas).toBe(5);
    expect(r.costoPorAdulto).toBe(0);
    expect(r.costoPorPersona).toBeGreaterThan(0);
    expect(r.resumenWhatsapp).toContain('5 niños');
    expect(r.resumenWhatsapp).toContain('/persona');
  });

  it('genera texto resumen de WhatsApp limpio con todos los datos clave', () => {
    const r = calculateAsadoChileno({
      adultos: 6,
      ninos: 2,
      apetito: 'normal',
      incluirEmbutidos: true,
      precioKgCarne: 12_000,
      presupuestoExtras: 20_000,
    });
    expect(r.resumenWhatsapp).toContain('6 adultos y 2 niños');
    expect(r.resumenWhatsapp).toContain('carne sin hueso');
    expect(r.resumenWhatsapp).toContain('chorizos/longanizas');
    expect(r.resumenWhatsapp).toContain('carbón');
    expect(r.resumenWhatsapp).toContain('/adulto');
  });

  it('lanza error si no hay asistentes o si hay valores negativos en personas', () => {
    expect(() => calculateAsadoChileno({ adultos: 0, ninos: 0 })).toThrow();
    expect(() => calculateAsadoChileno({ adultos: -2, ninos: 1 })).toThrow();
    expect(() => calculateAsadoChileno({ adultos: 2, ninos: -1 })).toThrow();
  });
});

describe('asadoChilenoToResults', () => {
  it('retorna resultado destacado en kg, costos en CLP y resumen en format text', () => {
    const r = calculateAsadoChileno({
      adultos: 6,
      ninos: 0,
      apetito: 'normal',
      incluirEmbutidos: true,
      precioKgCarne: 12_000,
      presupuestoExtras: 15_000,
    });
    const rows = asadoChilenoToResults(r);
    expect(rows[0].highlight).toBe(true);
    expect(rows[0].value).toBe(r.kgCarneSinHueso);

    const whatsappRow = rows.find((row) => row.format === 'text');
    expect(whatsappRow).toBeDefined();
    expect(whatsappRow?.textValue).toBe(r.resumenWhatsapp);

    const clpRows = rows.filter((row) => row.format === 'CLP');
    expect(clpRows.length).toBe(2);
  });

  it('omite fila de chorizos cuando incluirEmbutidos es false', () => {
    const rows = asadoChilenoToResults(
      calculateAsadoChileno({ adultos: 4, incluirEmbutidos: false }),
    );
    expect(rows.some((row) => row.label.toLowerCase().includes('chorizos'))).toBe(false);
  });
});
