// ============================================
// Tests de cotización-independientes (Ley 21.133)
// ----------------------------------------------
// Verifica que la base imponible sea 80% de la renta bruta anual,
// con tope 90 UF mensuales, y que el SIS se cobre con la tasa del año
// tributario según el SII (1,50% AT2025 y AT2026).
// ============================================

import { describe, it, expect } from 'vitest';
import {
  calculateCotizacionIndependientes,
  cotizacionIndependientesToResults,
} from '../cotizacion-independientes';
import {
  UF,
  AFP,
  TOPE_IMPOSITIVO,
  getTasaSISIndependientes,
} from '@/lib/values/constants';

describe('calculateCotizacionIndependientes', () => {
  it('base imponible mensual es 80% de la renta bruta', () => {
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: 1_000_000,
      afp: 'habitat',
      salud: 'fonasa',
    });
    expect(r.baseImponibleMensual).toBe(800_000);
    expect(r.aplicaTopeImponible).toBe(false);
  });

  it('aplica tope de 90 UF mensuales para rentas altas', () => {
    const renta = 10_000_000; // muy sobre el tope
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: renta,
      afp: 'modelo',
      salud: 'fonasa',
    });
    const topeMensualCLP = TOPE_IMPOSITIVO.afp_salud * UF.valor;
    expect(r.aplicaTopeImponible).toBe(true);
    expect(r.baseImponibleMensual).toBe(Math.round(topeMensualCLP));
  });

  it('AFP descuenta 10% obligatorio + comisión', () => {
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: 1_000_000,
      afp: 'habitat',
      salud: 'fonasa',
    });
    // Base 800.000, AFP 10% + 1.27% = 11.27%
    const esperado = Math.round(800_000 * ((10 + AFP.habitat.comision) / 100));
    expect(r.cotizacionAFP).toBe(esperado);
  });

  it('SIS usa por defecto la última tasa publicada (AT2026: 1,50%)', () => {
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: 1_000_000,
      afp: 'habitat',
      salud: 'fonasa',
    });
    // 800.000 × 1,50% = 12.000
    expect(r.tasaSIS).toBe(1.5);
    expect(r.anioTributarioSIS).toBe(2026);
    expect(r.cotizacionSIS).toBe(12_000);
  });

  it('SIS AT2026 coincide con el ejemplo de la Guía Práctica Renta 2026 del SII', () => {
    // Honorarios $5.000.000 anuales → base $4.000.000, SIS $60.000.
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: 5_000_000 / 12,
      afp: 'habitat',
      salud: 'fonasa',
      anioTributario: 2026,
    });
    expect(r.cotizacionSIS * 12).toBe(60_000);
  });

  it('SIS AT2025 coincide con el ejemplo del SII (1,50% sobre la base)', () => {
    // SII, ejemplo "Pamela" Operación Renta 2025: honorarios $3.000.000
    // anuales → base $2.400.000, SIS $36.000 (= $3.000 mensuales).
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: 250_000,
      afp: 'habitat',
      salud: 'fonasa',
      anioTributario: 2025,
    });
    expect(r.tasaSIS).toBe(1.5);
    expect(r.cotizacionSIS * 12).toBe(36_000);
  });

  it('SIS para un año sin tasa publicada usa la última publicada', () => {
    expect(getTasaSISIndependientes(2027)).toEqual({ tasa: 1.5, anioAplicado: 2026 });
    expect(getTasaSISIndependientes(2020)).toEqual({ tasa: 1.5, anioAplicado: 2025 });
  });

  it('SIS respeta el tope imponible', () => {
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: 10_000_000,
      afp: 'modelo',
      salud: 'fonasa',
    });
    const topeMensualCLP = TOPE_IMPOSITIVO.afp_salud * UF.valor;
    expect(r.cotizacionSIS).toBe(Math.round(topeMensualCLP * 0.015));
  });

  it('resultados muestran la línea SIS con tasa y año tributario', () => {
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: 1_000_000,
      afp: 'habitat',
      salud: 'fonasa',
    });
    const fila = cotizacionIndependientesToResults(r).find((x) => x.label.includes('SIS'));
    expect(fila?.label).toBe(
      'Seguro de Invalidez y Sobrevivencia (SIS 1,50% de la base imponible, Operación Renta 2026)',
    );
    expect(fila?.value).toBe(12_000);
  });

  it('salud cotiza 7% sobre la base imponible', () => {
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: 1_000_000,
      afp: 'habitat',
      salud: 'fonasa',
    });
    expect(r.cotizacionSalud).toBe(56_000);
  });

  it('mutual de seguridad cotiza ~0,95% sobre la base', () => {
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: 1_000_000,
      afp: 'habitat',
      salud: 'fonasa',
    });
    expect(r.cotizacionMutual).toBe(7_600);
  });

  it('total cotizaciones suma AFP + salud + SIS + mutual', () => {
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: 1_500_000,
      afp: 'modelo',
      salud: 'fonasa',
    });
    expect(r.totalCotizaciones).toBe(
      r.cotizacionAFP + r.cotizacionSalud + r.cotizacionSIS + r.cotizacionMutual,
    );
  });

  it('renta cero retorna cotizaciones cero', () => {
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: 0,
      afp: 'habitat',
      salud: 'fonasa',
    });
    expect(r.totalCotizaciones).toBe(0);
  });
});

describe('calculateCotizacionIndependientes — auditoría 2026-12', () => {
  it('NaN/Infinity en la renta → cotizaciones en cero, sin NaN', () => {
    for (const rentaBrutaMensual of [Number.NaN, Number.POSITIVE_INFINITY, -5]) {
      const r = calculateCotizacionIndependientes({ rentaBrutaMensual, afp: 'habitat', salud: 'fonasa' });
      expect(r.totalCotizaciones).toBe(0);
      expect(r.baseImponibleMensual).toBe(0);
    }
  });

  it('la etiqueta de mutual muestra la tasa realmente cobrada', () => {
    const r = calculateCotizacionIndependientes({ rentaBrutaMensual: 1_000_000, afp: 'habitat', salud: 'fonasa' });
    const fila = cotizacionIndependientesToResults(r).find((x) => x.label.startsWith('Mutual'));
    expect(fila!.label).toBe('Mutual de Seguridad (0,95%)');
    expect(fila!.value).toBe(Math.round(800_000 * 0.0095));
  });

  it('usa la UF en vivo para el tope imponible cuando se informa', () => {
    const r = calculateCotizacionIndependientes({
      rentaBrutaMensual: 10_000_000,
      afp: 'modelo',
      salud: 'fonasa',
      valorUF: 40_000,
    });
    expect(r.topeImponibleMensual).toBe(TOPE_IMPOSITIVO.afp_salud * 40_000);
    const invalida = calculateCotizacionIndependientes({ rentaBrutaMensual: 10_000_000, afp: 'modelo', salud: 'fonasa', valorUF: 0 });
    expect(invalida.topeImponibleMensual).toBe(Math.round(TOPE_IMPOSITIVO.afp_salud * UF.valor));
  });
});
