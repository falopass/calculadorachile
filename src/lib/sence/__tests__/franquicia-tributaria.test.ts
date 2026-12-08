import { describe, expect, it } from 'vitest';
import {
  FRANQUICIA_SENCE_PARAMETROS,
  REGLAS_OBLIGATORIAS_SENCE,
  calcularCoberturaTrabajador,
  calcularTopeAnualFranquicia,
  simularFranquiciaSence,
} from '../franquicia-tributaria';
import { UTM } from '@/lib/values/constants';

const UTM_TEST = 72_802;

describe('SENCE Franquicia Tributaria — Ley 19.518 y Reforma Ley N° 21.850', () => {
  describe('calcularTopeAnualFranquicia', () => {
    it('retorna 0 UTM cuando la planilla anual es inferior a 35 UTM', () => {
      const res = calcularTopeAnualFranquicia(34 * UTM_TEST, UTM_TEST);
      expect(res.tramoPlanilla).toBe('sin_derecho');
      expect(res.topeAnteriorUTM).toBe(0);
      expect(res.topeLey21850UTM).toBe(0);
      expect(res.topeLey21850CLP).toBe(0);
    });

    it('retorna tope de 7 UTM cuando la planilla anual está entre 35 UTM y menos de 45 UTM', () => {
      const resMin = calcularTopeAnualFranquicia(35 * UTM_TEST, UTM_TEST);
      const resMax = calcularTopeAnualFranquicia(44.9 * UTM_TEST, UTM_TEST);
      expect(resMin.tramoPlanilla).toBe('tramo_7_utm');
      expect(resMin.topeAnteriorUTM).toBe(7);
      expect(resMin.topeLey21850UTM).toBe(7);
      expect(resMin.topeLey21850CLP).toBe(7 * UTM_TEST);
      expect(resMax.tramoPlanilla).toBe('tramo_7_utm');
      expect(resMax.diferenciaTopeCLP).toBe(0);
    });

    it('retorna tope de 9 UTM cuando la planilla anual está entre 45 UTM y 900 UTM inclusive', () => {
      const res45 = calcularTopeAnualFranquicia(45 * UTM_TEST, UTM_TEST);
      const res900 = calcularTopeAnualFranquicia(900 * UTM_TEST, UTM_TEST);
      expect(res45.tramoPlanilla).toBe('tramo_9_utm');
      expect(res45.topeAnteriorUTM).toBe(9);
      expect(res45.topeLey21850UTM).toBe(9);
      expect(res900.tramoPlanilla).toBe('tramo_9_utm');
      expect(res900.topeLey21850CLP).toBe(9 * UTM_TEST);
      expect(res900.diferenciaTopeCLP).toBe(0);
    });

    it('reduce el tope del 1,0% al 0,7% bajo Ley 21.850 para planillas mayores a 900 UTM', () => {
      const planilla = 2_000 * UTM_TEST; // 2.000 UTM
      const res = calcularTopeAnualFranquicia(planilla, UTM_TEST);
      expect(res.tramoPlanilla).toBe('porcentual');
      expect(res.tasaPlanillaAnteriorPct).toBe(1.0);
      expect(res.tasaPlanillaLey21850Pct).toBe(0.7);
      expect(res.topeAnteriorUTM).toBe(20);
      expect(res.topeLey21850UTM).toBe(14);
      expect(res.topeAnteriorCLP).toBe(Math.round(20 * UTM_TEST));
      expect(res.topeLey21850CLP).toBe(Math.round(14 * UTM_TEST));
      expect(res.diferenciaTopeUTM).toBe(-6);
      expect(res.diferenciaTopeCLP).toBe(res.topeLey21850CLP - res.topeAnteriorCLP);
    });

    it('usa UTM.valor del snapshot por defecto cuando no se pasa valorUTM', () => {
      const res = calcularTopeAnualFranquicia(50 * UTM.valor);
      expect(res.valorUTM).toBe(UTM.valor);
      expect(res.topeLey21850CLP).toBe(Math.round(9 * UTM.valor));
    });

    it('sanitiza planilla igual a 0, negativa, NaN o Infinity retornando sin_derecho y tope 0', () => {
      for (const invalida of [0, -500_000, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
        const res = calcularTopeAnualFranquicia(invalida, UTM_TEST);
        expect(res.planillaAnualCLP).toBe(0);
        expect(res.planillaEnUTM).toBe(0);
        expect(res.tramoPlanilla).toBe('sin_derecho');
        expect(res.topeAnteriorCLP).toBe(0);
        expect(res.topeLey21850CLP).toBe(0);
      }
    });

    it('recurre a UTM.valor cuando valorUTM es 0, negativo, NaN o Infinity', () => {
      for (const utmInvalida of [0, -100, Number.NaN, Number.POSITIVE_INFINITY]) {
        const res = calcularTopeAnualFranquicia(50 * UTM.valor, utmInvalida);
        expect(res.valorUTM).toBe(UTM.valor);
        expect(res.tramoPlanilla).toBe('tramo_9_utm');
      }
    });
  });

  describe('calcularCoberturaTrabajador', () => {
    it('reduce cobertura de 100% a 80% (copago mínimo 20%) para rentas <= 25 UTM', () => {
      const res = calcularCoberturaTrabajador(25 * UTM_TEST, UTM_TEST);
      expect(res.tramoRenta).toBe('hasta_25_utm');
      expect(res.coberturaAnteriorPct).toBe(100);
      expect(res.copagoAnteriorPct).toBe(0);
      expect(res.coberturaLey21850Pct).toBe(80);
      expect(res.copagoLey21850Pct).toBe(20);
    });

    it('cambia a 50% justo sobre 25 UTM y mantiene 50% en el borde exacto de 50 UTM', () => {
      const sobre25 = calcularCoberturaTrabajador(25.01 * UTM_TEST, UTM_TEST);
      const exacto50 = calcularCoberturaTrabajador(50 * UTM_TEST, UTM_TEST);
      expect(sobre25.tramoRenta).toBe('entre_25_y_50_utm');
      expect(sobre25.coberturaLey21850Pct).toBe(50);
      expect(sobre25.copagoLey21850Pct).toBe(50);
      expect(exacto50.tramoRenta).toBe('entre_25_y_50_utm');
      expect(exacto50.coberturaAnteriorPct).toBe(50);
      expect(exacto50.coberturaLey21850Pct).toBe(50);
      expect(exacto50.copagoLey21850Pct).toBe(50);
    });

    it('mantiene 15% de cobertura y 85% de copago para rentas > 50 UTM (incluyendo 50,01 UTM)', () => {
      const sobre50 = calcularCoberturaTrabajador(50.01 * UTM_TEST, UTM_TEST);
      const res = calcularCoberturaTrabajador(60 * UTM_TEST, UTM_TEST);
      expect(sobre50.tramoRenta).toBe('sobre_50_utm');
      expect(sobre50.coberturaLey21850Pct).toBe(15);
      expect(res.tramoRenta).toBe('sobre_50_utm');
      expect(res.coberturaAnteriorPct).toBe(15);
      expect(res.coberturaLey21850Pct).toBe(15);
      expect(res.copagoLey21850Pct).toBe(85);
    });

    it('sanitiza rentas 0, negativas o NaN manteniéndolas en el tramo <= 25 UTM', () => {
      for (const invalida of [0, -100_000, Number.NaN]) {
        const res = calcularCoberturaTrabajador(invalida, UTM_TEST);
        expect(res.rentaMensualImponibleCLP).toBe(0);
        expect(res.tramoRenta).toBe('hasta_25_utm');
        expect(res.coberturaLey21850Pct).toBe(80);
      }
    });
  });

  describe('simularFranquiciaSence', () => {
    it('compara ahorro tributario y mayor copago empresa bajo Ley 21.850 en pyme con renta <= 25 UTM', () => {
      const res = simularFranquiciaSence({
        planillaAnualImponibleCLP: 200 * UTM_TEST, // tramo 9 UTM
        rentaMensualTrabajadorCLP: 900_000, // <= 25 UTM
        costoCursoPorTrabajadorCLP: 250_000,
        cantidadTrabajadores: 2, // total $500.000 (< 9 UTM)
        valorUTM: UTM_TEST,
      });

      expect(res.elegible).toBe(true);
      expect(res.costoTotalCapacitacionCLP).toBe(500_000);
      expect(res.regimenAnterior.ahorroTributarioEfectivoCLP).toBe(500_000);
      expect(res.regimenAnterior.copagoEmpresaTotalCLP).toBe(0);
      expect(res.ley21850.ahorroTributarioEfectivoCLP).toBe(400_000);
      expect(res.ley21850.copagoEmpresaTotalCLP).toBe(100_000);
      expect(res.impactoReforma.diferenciaAhorroTributarioCLP).toBe(-100_000);
      expect(res.impactoReforma.mayorCopagoEmpresaCLP).toBe(100_000);
    });

    it('aplica el tope anual cuando el crédito bruto de capacitación supera el máximo anual', () => {
      const planilla = 3_000 * UTM_TEST; // anterior 30 UTM, Ley 21.850 21 UTM
      const res = simularFranquiciaSence({
        planillaAnualImponibleCLP: planilla,
        rentaMensualTrabajadorCLP: 1_000_000,
        costoCursoPorTrabajadorCLP: 300_000,
        cantidadTrabajadores: 15, // costo total $4.500.000; 80% = $3.600.000 > 21 UTM ($1.528.842)
        valorUTM: UTM_TEST,
      });

      expect(res.ley21850.excedeTopeAnual).toBe(true);
      expect(res.ley21850.ahorroTributarioEfectivoCLP).toBe(Math.round(21 * UTM_TEST));
      expect(res.regimenAnterior.ahorroTributarioEfectivoCLP).toBe(Math.round(30 * UTM_TEST));
      expect(res.ley21850.copagoEmpresaTotalCLP).toBe(
        4_500_000 - res.ley21850.ahorroTributarioEfectivoCLP,
      );
    });

    it('marca inelegible si no es contribuyente de Primera Categoría o tiene cotizaciones morosas', () => {
      const res = simularFranquiciaSence({
        planillaAnualImponibleCLP: 100 * UTM_TEST,
        rentaMensualTrabajadorCLP: 800_000,
        costoCursoPorTrabajadorCLP: 200_000,
        esPrimeraCategoria: false,
        cotizacionesAlDia: false,
        valorUTM: UTM_TEST,
      });

      expect(res.elegible).toBe(false);
      expect(res.motivosInhabilidad).toHaveLength(2);
      expect(res.ley21850.ahorroTributarioEfectivoCLP).toBe(0);
      expect(res.ley21850.copagoEmpresaTotalCLP).toBe(200_000);
    });

    it('advierte en el rango >900 a 1.285,7 UTM donde el 0,7% resulta menor que 9 UTM y se apaga desde 1.286 UTM', () => {
      const res901 = simularFranquiciaSence({
        planillaAnualImponibleCLP: 901 * UTM_TEST,
        rentaMensualTrabajadorCLP: 900_000,
        costoCursoPorTrabajadorCLP: 300_000,
        valorUTM: UTM_TEST,
      });
      const res1285_7 = simularFranquiciaSence({
        planillaAnualImponibleCLP: 1_285.7 * UTM_TEST, // 0,7% = 8,9999 UTM < 9 UTM
        rentaMensualTrabajadorCLP: 900_000,
        costoCursoPorTrabajadorCLP: 300_000,
        valorUTM: UTM_TEST,
      });
      const res1286 = simularFranquiciaSence({
        planillaAnualImponibleCLP: 1_286 * UTM_TEST, // 0,7% = 9,002 UTM >= 9 UTM
        rentaMensualTrabajadorCLP: 900_000,
        costoCursoPorTrabajadorCLP: 300_000,
        valorUTM: UTM_TEST,
      });
      expect(res901.alertaPlanillaLimite900UTM).toBe(true);
      expect(res1285_7.alertaPlanillaLimite900UTM).toBe(true);
      expect(res1286.alertaPlanillaLimite900UTM).toBe(false);
    });

    it('sanitiza costoCurso negativo/0/NaN y cantidadTrabajadores 0/negativa/NaN sin producir NaN', () => {
      const res = simularFranquiciaSence({
        planillaAnualImponibleCLP: 100 * UTM_TEST,
        rentaMensualTrabajadorCLP: 800_000,
        costoCursoPorTrabajadorCLP: Number.NaN,
        cantidadTrabajadores: -3,
        valorUTM: UTM_TEST,
      });
      expect(res.elegible).toBe(true);
      expect(res.cantidadTrabajadores).toBe(1);
      expect(res.costoTotalCapacitacionCLP).toBe(0);
      expect(res.ley21850.ahorroTributarioEfectivoCLP).toBe(0);
      expect(res.ley21850.copagoEmpresaTotalCLP).toBe(0);
    });

    it('aplica la cobertura sobre el monto imputable SENCE y conserva el costo total para el copago empresa', () => {
      const res = simularFranquiciaSence({
        planillaAnualImponibleCLP: 200 * UTM_TEST, // tope 9 UTM ($655.218), cupo suficiente
        rentaMensualTrabajadorCLP: 900_000, // <= 25 UTM
        costoCursoPorTrabajadorCLP: 320_000,
        montoImputablePorTrabajadorCLP: 200_000,
        cantidadTrabajadores: 1,
        valorUTM: UTM_TEST,
      });

      expect(res.elegible).toBe(true);
      expect(res.costoTotalCapacitacionCLP).toBe(320_000);
      expect(res.baseImputablePorTrabajadorCLP).toBe(200_000);
      expect(res.baseImputableTotalCLP).toBe(200_000);
      expect(res.excedenteNoImputableCLP).toBe(120_000);

      // Ley 21.850 (80% sobre $200.000 = $160.000 crédito; copago = $40.000 + $120.000 = $160.000)
      expect(res.ley21850.creditoBrutoPorTrabajadorCLP).toBe(160_000);
      expect(res.ley21850.creditoBrutoTotalCLP).toBe(160_000);
      expect(res.ley21850.ahorroTributarioEfectivoCLP).toBe(160_000);
      expect(res.ley21850.copagoEmpresaTotalCLP).toBe(160_000);
      expect(res.ley21850.copagoEmpresaPorTrabajadorCLP).toBe(160_000);

      // Régimen anterior (100% sobre $200.000 = $200.000 crédito; copago = $120.000 no imputable)
      expect(res.regimenAnterior.creditoBrutoTotalCLP).toBe(200_000);
      expect(res.regimenAnterior.ahorroTributarioEfectivoCLP).toBe(200_000);
      expect(res.regimenAnterior.copagoEmpresaTotalCLP).toBe(120_000);
      expect(res.impactoReforma.diferenciaAhorroTributarioCLP).toBe(-40_000);
      expect(res.impactoReforma.mayorCopagoEmpresaCLP).toBe(40_000);
    });

    it('acota el monto imputable al costo del curso si lo supera y sanitiza valores negativos o 0', () => {
      const imputableMayor = simularFranquiciaSence({
        planillaAnualImponibleCLP: 200 * UTM_TEST,
        rentaMensualTrabajadorCLP: 900_000,
        costoCursoPorTrabajadorCLP: 250_000,
        montoImputablePorTrabajadorCLP: 400_000,
        cantidadTrabajadores: 2,
        valorUTM: UTM_TEST,
      });
      expect(imputableMayor.baseImputablePorTrabajadorCLP).toBe(250_000);
      expect(imputableMayor.baseImputableTotalCLP).toBe(500_000);
      expect(imputableMayor.excedenteNoImputableCLP).toBe(0);
      expect(imputableMayor.ley21850.ahorroTributarioEfectivoCLP).toBe(400_000);
      expect(imputableMayor.ley21850.copagoEmpresaTotalCLP).toBe(100_000);

      const imputableNegativo = simularFranquiciaSence({
        planillaAnualImponibleCLP: 200 * UTM_TEST,
        rentaMensualTrabajadorCLP: 900_000,
        costoCursoPorTrabajadorCLP: 320_000,
        montoImputablePorTrabajadorCLP: -50_000,
        cantidadTrabajadores: 1,
        valorUTM: UTM_TEST,
      });
      expect(imputableNegativo.baseImputableTotalCLP).toBe(0);
      expect(imputableNegativo.excedenteNoImputableCLP).toBe(320_000);
      expect(imputableNegativo.ley21850.ahorroTributarioEfectivoCLP).toBe(0);
      expect(imputableNegativo.ley21850.copagoEmpresaTotalCLP).toBe(320_000);
    });

    it('expone parámetros y reglas obligatorias verificadas', () => {
      expect(FRANQUICIA_SENCE_PARAMETROS.porcentajePlanillaLey21850).toBe(0.7);
      expect(REGLAS_OBLIGATORIAS_SENCE.some((r) => r.includes('prohibido trasladar'))).toBe(true);
    });
  });
});
