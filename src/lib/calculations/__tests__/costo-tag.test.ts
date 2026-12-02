import { describe, expect, it } from 'vitest';
import {
  calculateCostoTag,
  costoTagToResults,
  FACTOR_BANDA_HORARIA_TAG,
  FACTOR_PTT_SIN_TAG_URBANO,
  MULTA_SIN_TAG_ART_114_UTM,
} from '../costo-tag';

describe('calculateCostoTag', () => {
  it('multiplica la tarifa declarada por las pasadas del mes', () => {
    const result = calculateCostoTag({ tarifaPorPaso: 1_250, pasadasMes: 20 });
    expect(result.costoVariableMensual).toBe(25_000);
    expect(result.costoMensual).toBe(25_000);
    expect(result.modalidad).toBe('con_tag');
    expect(result.bandaHoraria).toBe('normal');
  });

  it('suma cargos fijos y otros cargos separados', () => {
    const result = calculateCostoTag({
      tarifaPorPaso: 1_000,
      pasadasMes: 10,
      cargoFijoMensual: 700,
      otrosCargosMensuales: 2_300,
    });
    expect(result.costoMensual).toBe(13_000);
  });

  it('proyecta doce meses sin inventar descuentos o recargos', () => {
    const result = calculateCostoTag({ tarifaPorPaso: 2_000, pasadasMes: 8 });
    expect(result.costoAnual).toBe(result.costoMensual * 12);
  });

  it('normaliza entradas negativas a cero', () => {
    const result = calculateCostoTag({
      tarifaPorPaso: -1,
      pasadasMes: -4,
      cargoFijoMensual: -2,
    });
    expect(result.costoMensual).toBe(0);
  });

  it('aplica banda horaria punta (2x) y saturación (3x) sobre tarifa base', () => {
    const punta = calculateCostoTag({
      tarifaPorPaso: 500,
      pasadasMes: 20,
      bandaHoraria: 'punta',
    });
    expect(punta.factorBandaHoraria).toBe(FACTOR_BANDA_HORARIA_TAG.punta);
    expect(punta.tarifaEfectivaPorPaso).toBe(1_000);
    expect(punta.costoMensual).toBe(20_000);
    expect(punta.costoAnual).toBe(240_000);

    const saturacion = calculateCostoTag({
      tarifaPorPaso: 500,
      pasadasMes: 20,
      bandaHoraria: 'saturacion',
    });
    expect(saturacion.factorBandaHoraria).toBe(FACTOR_BANDA_HORARIA_TAG.saturacion);
    expect(saturacion.tarifaEfectivaPorPaso).toBe(1_500);
    expect(saturacion.costoMensual).toBe(30_000);

    const rows = costoTagToResults(saturacion);
    expect(rows[3].note?.source?.url).toContain('concesiones.mop.gob.cl');
  });

  it('modalidad sin_tag_ptt aplica factor 2,0 urbano e informa multa preventiva de 1 UTM', () => {
    const result = calculateCostoTag({
      tarifaPorPaso: 1_000,
      pasadasMes: 4,
      modalidad: 'sin_tag_ptt',
      valorUTM: 70_000,
    });
    expect(result.factorSinTag).toBe(FACTOR_PTT_SIN_TAG_URBANO);
    expect(result.tarifaEfectivaPorPaso).toBe(2_000);
    expect(result.costoVariableMensual).toBe(8_000);
    expect(result.recargoSinTagMensual).toBe(4_000);
    expect(result.costoMensual).toBe(8_000);
    expect(result.multaArt114UTM).toBe(MULTA_SIN_TAG_ART_114_UTM);
    expect(result.multaArt114CLP).toBe(70_000);

    const rows = costoTagToResults(result);
    expect(rows[0].highlight).toBe(true);
    expect(rows[0].value).toBe(8_000);
    expect(rows[0].note?.source?.url).toContain('pasastesintag.cl');
    expect(rows[0].note?.text).toContain('día 11');
    expect(rows[0].note?.text).toContain('día 30');
    const multaRow = rows.find((r) => r.label.includes('1 UTM'));
    expect(multaRow?.value).toBe(70_000);
    expect(multaRow?.note?.source?.url).toContain('bcn.cl');
  });

  it('modalidad sin_tag_ptt combina banda horaria punta con factor PTT y permite factor personalizado', () => {
    const result = calculateCostoTag({
      tarifaPorPaso: 400,
      pasadasMes: 5,
      bandaHoraria: 'punta',
      modalidad: 'sin_tag_ptt',
      factorSinTag: 1.25,
      valorUTM: 70_000,
    });
    // 400 * 2 (punta) = 800 base; 800 * 1.25 = 1000 efectivo; 5 pasadas = 5000; recargo = 1000
    expect(result.tarifaEfectivaPorPaso).toBe(1_000);
    expect(result.costoMensual).toBe(5_000);
    expect(result.recargoSinTagMensual).toBe(1_000);
  });

  it('modalidad sin_tag_sin_regularizar suma 1 UTM por día calendario (Art. 114 Ley de Tránsito)', () => {
    const result = calculateCostoTag({
      tarifaPorPaso: 1_000,
      pasadasMes: 6,
      modalidad: 'sin_tag_sin_regularizar',
      diasSinRegularizar: 2,
      valorUTM: 70_000,
    });
    expect(result.diasSinRegularizar).toBe(2);
    expect(result.multaArt114UTM).toBe(2);
    expect(result.multaArt114CLP).toBe(140_000);
    expect(result.costoVariableMensual).toBe(6_000);
    expect(result.costoMensual).toBe(146_000);

    const rows = costoTagToResults(result);
    expect(rows[0].value).toBe(146_000);
    expect(rows[0].note?.source?.url).toContain('bcn.cl');
    expect(rows.find((r) => r.format === 'UTM')?.value).toBe(2);
  });
});
