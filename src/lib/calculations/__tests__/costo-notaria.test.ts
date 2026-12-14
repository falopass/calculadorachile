// ============================================
// Tests de calculadora de costos de notaría Chile 2026
// ----------------------------------------------
// Verifica aranceles oficiales Decreto Exento N° 587 (notarios),
// Decreto Exento N° 588 (CBR y Registro de Comercio), Decreto Exento N° 11/2019
// (Tu Empresa en un Día), Decreto Exento N° 690/2026 (SRCeI),
// DL 3.063 (1,5% vehículos) y DL 3.475 (timbres hipoteca).
// ============================================

import { describe, it, expect } from 'vitest';
import {
  calculateCostoNotaria,
  costoNotariaToResults,
  TRAMITES_NOTARIA_CATALOGO,
} from '../costo-notaria';
import { ARANCEL_NOTARIOS } from '@/lib/values/constants';
import {
  ARANCEL_CAV_2026,
  ARANCEL_DECLARACION_CONSENSUAL_2026,
  ARANCEL_INSCRIPCION_RVM_2026,
} from '../transferencia-auto-usado';

describe('calculateCostoNotaria', () => {
  describe('compraventa de casa / inmueble (Decretos 587 y 588)', () => {
    it('calcula arancel oficial 1‰ en Santiago y CBR 0,2% sobre $100.000.000', () => {
      const r = calculateCostoNotaria({
        valorPropiedad: 100_000_000,
        tipo: 'compraventa',
        zona: 'santiago',
      });
      // Base $2.500 + 1‰ × $100M ($100.000) + 10 páginas carillaje ($3.000) = $105.500
      expect(r.arancelOficialNotaria).toBe(105_500);
      // CBR: $2.000 + 0,2% × $100M = $202.000
      expect(r.derechosRegistrales).toBe(202_000);
      expect(r.impuestoTimbres).toBe(0);
      expect(r.costoTotal).toBe(r.costoNotarial + r.derechosRegistrales);
    });

    it('soporta combinación Valparaíso / Viña del Mar (notaría regional 2‰ + CBR 0,2%)', () => {
      const r = calculateCostoNotaria({
        valorPropiedad: 100_000_000,
        tipo: 'compraventa',
        zona: 'regiones',
        zonaConservador: 'stgo_valpo_vina_sanmiguel',
      });
      // Notaría fuera de Santiago (2‰): $2.500 + $200.000 + $3.000 = $205.500
      expect(r.arancelOficialNotaria).toBe(205_500);
      // CBR Valparaíso / Viña del Mar (0,2%, D.E. 588 art. 1° N° 1): $2.000 + $200.000 = $202.000
      expect(r.derechosRegistrales).toBe(202_000);
    });

    it('aplica duplo (2‰) en regiones y tope legal de $128.000.000 en notaría y CBR', () => {
      const stgo = calculateCostoNotaria({
        valorPropiedad: 250_000_000,
        tipo: 'compraventa',
        zona: 'santiago',
      });
      const reg = calculateCostoNotaria({
        valorPropiedad: 250_000_000,
        tipo: 'compraventa',
        zona: 'regiones',
        zonaConservador: 'otras_regiones',
      });
      // Tope $128M: Santiago $2.500 + $128.000 + $3.000 = $133.500; Regiones $2.500 + $256.000 + $3.000 = $261.500
      expect(stgo.arancelOficialNotaria).toBe(133_500);
      expect(reg.arancelOficialNotaria).toBe(261_500);
      // Tope arancelario puro CBR (D.E. 588): $258.000 en Santiago ($264.200 con copia en CBRS); $386.000 en regiones
      expect(stgo.derechosRegistrales).toBe(258_000);
      expect(stgo.derechosRegistrales).toBe(ARANCEL_NOTARIOS.derechos_registrales_tope_santiago_clp);
      expect(reg.derechosRegistrales).toBe(ARANCEL_NOTARIOS.derechos_registrales_tope_regiones_clp);
    });

    it('está exenta del impuesto de timbres (DL 3.475 art. 24 N° 6)', () => {
      const r = calculateCostoNotaria({
        valorPropiedad: 200_000_000,
        tipo: 'compraventa',
      });
      expect(r.impuestoTimbres).toBe(0);
    });

    it('marca montoFaltante cuando un trámite dependiente de cuantía recibe monto 0', () => {
      const r = calculateCostoNotaria({ valorPropiedad: 0, tipo: 'hipoteca' });
      expect(r.montoFaltante).toBe(true);
      expect(costoNotariaToResults(r)[0].partial).toBe(true);
    });
  });

  describe('traspaso / compraventa de vehículo usado', () => {
    it('calcula 1,5% sobre el mayor valor entre precio y tasación SII + RVM $39.240 + certificados', () => {
      const r = calculateCostoNotaria({
        valorPropiedad: 8_000_000,
        tasacionFiscal: 10_000_000,
        tipo: 'traspaso_vehiculo',
      });
      expect(r.baseImponibleVehiculo).toBe(10_000_000);
      expect(r.impuestoTransferencia).toBe(150_000);
      expect(r.derechosRegistrales).toBe(ARANCEL_INSCRIPCION_RVM_2026);
      expect(r.certificados).toBe(ARANCEL_CAV_2026 + ARANCEL_NOTARIOS.certificado_multas_vehiculo_clp);
      // Decreto 587 art. 1° N° 11: tope oficial $10.000
      expect(r.arancelOficialNotaria).toBe(10_000);
      expect(r.alternativaEconomica).toBeDefined();
      expect(r.alternativaEconomica!.costoEstimado).toBe(
        150_000 + ARANCEL_INSCRIPCION_RVM_2026 + ARANCEL_DECLARACION_CONSENSUAL_2026,
      );
      expect(r.alternativaEconomica!.ahorroEstimado).toBeGreaterThan(0);
    });

    it('aplica $2.500 + 1‰ sin tope en vehículos de bajo valor', () => {
      const r = calculateCostoNotaria({
        valorPropiedad: 3_000_000,
        tipo: 'traspaso_vehiculo',
      });
      expect(r.arancelOficialNotaria).toBe(5_500);
    });
  });

  describe('firma de finiquito laboral', () => {
    it('aplica tramos oficiales del Decreto 587 art. 1° N° 5 y sugiere alternativa gratis en Mi DT', () => {
      const bajo = calculateCostoNotaria({ valorPropiedad: 120_000, tipo: 'finiquito' });
      const alto = calculateCostoNotaria({ valorPropiedad: 2_500_000, tipo: 'finiquito' });
      expect(bajo.arancelOficialNotaria).toBe(1_000);
      expect(alto.arancelOficialNotaria).toBe(3_000);
      expect(alto.derechosRegistrales).toBe(0);
      expect(alto.impuestoTimbres).toBe(0);
      expect(alto.alternativaEconomica?.costoEstimado).toBe(0);
    });

    it('ignora notariaAdicional si quedó activado desde otro trámite', () => {
      const sin = calculateCostoNotaria({ valorPropiedad: 2_000_000, tipo: 'finiquito' });
      const con = calculateCostoNotaria({
        valorPropiedad: 2_000_000,
        tipo: 'finiquito',
        notariaAdicional: true,
      });
      expect(con.notariaAdicional).toBe(false);
      expect(con.costoNotarial).toBe(sin.costoNotarial);
      expect(con.costoTotal).toBe(sin.costoTotal);
    });
  });

  describe('sociedades y Tu Empresa en un Día', () => {
    it('Tu Empresa en un Día usa 0,26 UF por acto según Decreto Exento N° 11/2019', () => {
      const r = calculateCostoNotaria({
        tipo: 'empresa_en_un_dia',
        ufValor: 40_000,
      });
      expect(r.arancelOficialNotaria).toBe(10_400);
      expect(r.baseLegal).toContain('Decreto Exento N° 11/2019');
      expect(r.baseLegalUrl).toContain('idNorma=1129384');
    });

    it('constitución de sociedad por escritura incluye inscripción del extracto en Registro de Comercio (D.E. 588)', () => {
      const r = calculateCostoNotaria({
        valorPropiedad: 10_000_000,
        tipo: 'constitucion_sociedad',
        zona: 'santiago',
        zonaConservador: 'stgo_valpo_vina_sanmiguel',
        ufValor: 40_000,
      });
      // Registro de Comercio D.E. 588: $2.000 + 0,2% × $10M = $22.000
      expect(r.derechosRegistrales).toBe(22_000);
      expect(r.costoTotal).toBe(r.costoNotarial + 22_000);
      expect(r.alternativaEconomica?.costoEstimado).toBe(10_400);
    });
  });

  describe('mutuo hipotecario y donación', () => {
    it('hipoteca aplica impuesto de timbres 0,8% (DL 3.475)', () => {
      const r = calculateCostoNotaria({ valorPropiedad: 100_000_000, tipo: 'hipoteca' });
      expect(r.impuestoTimbres).toBe(800_000);
      expect(r.costoTotal).toBe(r.costoNotarial + r.derechosRegistrales + r.impuestoTimbres);
    });

    it('donación no paga timbres y aplica CBR', () => {
      const r = calculateCostoNotaria({ valorPropiedad: 100_000_000, tipo: 'donacion' });
      expect(r.impuestoTimbres).toBe(0);
      expect(r.derechosRegistrales).toBe(202_000);
    });
  });

  describe('testamento y trámites diarios', () => {
    it('distingue arancel oficial de testamento abierto ($7.500 + carillas) y cerrado ($10.000 + carillas)', () => {
      const abierto = calculateCostoNotaria({ tipo: 'testamento', modalidadTestamento: 'abierto' });
      const cerrado = calculateCostoNotaria({ tipo: 'testamento', modalidadTestamento: 'cerrado' });
      expect(abierto.arancelOficialNotaria).toBe(8_700);
      expect(cerrado.arancelOficialNotaria).toBe(11_200);
      expect(cerrado.costoNotarial).toBeGreaterThan(abierto.costoNotarial);
      expect(abierto.derechosRegistrales).toBe(0);
      expect(cerrado.derechosRegistrales).toBe(0);
    });

    it('autorización de viaje de menor tiene arancel oficial $1.500 y rango real $6.000–$11.000', () => {
      const r = calculateCostoNotaria({ tipo: 'autorizacion_viaje_menor' });
      expect(r.arancelOficialNotaria).toBe(1_500);
      expect(r.costoNotarialMin).toBe(6_000);
      expect(r.costoNotarialMax).toBe(11_000);
      expect(r.derechosRegistrales).toBe(0);
    });

    it('fotocopia legalizada multiplica por cantidad de copias', () => {
      const r = calculateCostoNotaria({ tipo: 'fotocopia_legalizada', cantidadCopias: 5 });
      expect(r.arancelOficialNotaria).toBe(2_500);
      expect(r.costoNotarial).toBe(7_500);
    });

    it('promesa de compraventa no cobra recargo 1‰ en arancel oficial (D.E. 587 art. 1° N° 1)', () => {
      const r = calculateCostoNotaria({ valorPropiedad: 100_000_000, tipo: 'promesa_compraventa' });
      expect(r.arancelOficialNotaria).toBe(3_700);
      expect(r.derechosRegistrales).toBe(0);
    });

    it('cubre todos los 20 trámites del catálogo y produce filas válidas en costoNotariaToResults', () => {
      expect(TRAMITES_NOTARIA_CATALOGO).toHaveLength(20);
      for (const item of TRAMITES_NOTARIA_CATALOGO) {
        const res = calculateCostoNotaria({
          tipo: item.id,
          valorPropiedad: item.usaMonto ? 10_000_000 : 0,
        });
        expect(res.costoTotal).toBeGreaterThan(0);
        expect(res.arancelOficialNotaria).toBeGreaterThan(0);
        const rows = costoNotariaToResults(res);
        expect(rows.length).toBeGreaterThanOrEqual(3);
        expect(rows[0].highlight).toBe(true);
      }
    });
  });

  it('notariaAdicional aplica recargo sobre el honorario notarial en trámites que lo admiten', () => {
    const sin = calculateCostoNotaria({ valorPropiedad: 100_000_000, tipo: 'compraventa' });
    const con = calculateCostoNotaria({
      valorPropiedad: 100_000_000,
      tipo: 'compraventa',
      notariaAdicional: true,
    });
    expect(con.notariaAdicional).toBe(true);
    expect(con.costoNotarial).toBeGreaterThan(sin.costoNotarial);
  });
});
