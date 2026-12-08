import { describe, expect, it } from 'vitest';
import {
  COMPONENTES_REMUNERACION_EUS,
  ESTAMENTOS_EUS,
  GRADOS_EUS,
  REAJUSTE_SECTOR_PUBLICO_REFERENCIAL,
  obtenerEstamentoEus,
  obtenerGradoEus,
  simularRemuneracionEus,
} from '../eus';

describe('Escala Única de Sueldos (EUS) — Catálogo y Simulador', () => {
  describe('Catálogo de estamentos y grados 1–28', () => {
    it('contiene exactamente 28 grados correlativos del 1 al 28', () => {
      expect(GRADOS_EUS).toHaveLength(28);
      expect(GRADOS_EUS[0].grado).toBe(1);
      expect(GRADOS_EUS[27].grado).toBe(28);
    });

    it('mapea correctamente los 5 estamentos referenciales y sus rangos de grados', () => {
      expect(ESTAMENTOS_EUS).toHaveLength(5);
      expect(obtenerEstamentoEus('directivos')).toMatchObject({ gradoMinimo: 1, gradoMaximo: 9 });
      expect(obtenerEstamentoEus('profesionales')).toMatchObject({ gradoMinimo: 4, gradoMaximo: 18 });
      expect(obtenerEstamentoEus('tecnicos')).toMatchObject({ gradoMinimo: 9, gradoMaximo: 24 });
      expect(obtenerEstamentoEus('administrativos')).toMatchObject({
        gradoMinimo: 10,
        gradoMaximo: 25,
      });
      expect(obtenerEstamentoEus('auxiliares')).toMatchObject({ gradoMinimo: 18, gradoMaximo: 28 });
    });

    it('restringe grados fuera de rango y valores no finitos al consultar obtenerGradoEus', () => {
      expect(obtenerGradoEus(0).grado).toBe(1);
      expect(obtenerGradoEus(-10).grado).toBe(1);
      expect(obtenerGradoEus(99).grado).toBe(28);
      expect(obtenerGradoEus(Number.NaN).grado).toBe(12);
      expect(obtenerGradoEus(Number.POSITIVE_INFINITY).grado).toBe(12);
    });

    it('describe los 6 componentes principales de la remuneración EUS', () => {
      expect(COMPONENTES_REMUNERACION_EUS.length).toBeGreaterThanOrEqual(6);
      const ids = COMPONENTES_REMUNERACION_EUS.map((c) => c.id);
      expect(ids).toContain('sueldo_base');
      expect(ids).toContain('asignacion_profesional');
      expect(ids).toContain('modernizacion_pmg');
      expect(ids).toContain('bienios');
      expect(ids).toContain('asignacion_zona');
    });
  });

  describe('simularRemuneracionEus', () => {
    it('simula reajuste escalonado compuesto y descuentos sin seguro de cesantía en modo bruto publicado', () => {
      const res = simularRemuneracionEus({
        modoEntrada: 'bruto_publicado',
        grado: 10,
        estamento: 'profesionales',
        rentaBrutaPublicadaCLP: 2_000_000,
        reajusteTramo1Pct: 2.3,
        reajusteTramo2Pct: 2.3,
        afp: 'uno',
        saludTipo: 'fonasa',
      });

      expect(res.estamentoCompatibleConGrado).toBe(true);
      expect(res.brutoMensualPromedioActualCLP).toBe(2_000_000);
      expect(res.descuentosActual.seguroCesantiaCLP).toBe(0);
      expect(res.descuentosActual.liquidoEstimadoCLP).toBeLessThan(2_000_000);
      expect(res.descuentosActual.liquidoEstimadoCLP).toBeGreaterThan(1_500_000);

      // Reajuste escalonado: 2.000.000 * 1,023 = 2.046.000; * 1,023 = 2.093.058
      expect(res.reajuste.brutoTrasTramo1CLP).toBe(2_046_000);
      expect(res.reajuste.brutoTrasTramo2CLP).toBe(Math.round(2_046_000 * 1.023));
      expect(res.reajuste.variacionAcumuladaPct).toBeCloseTo(4.65, 2);
      expect(res.reajuste.esEscenarioReferencial).toBe(true);
    });

    it('calcula mes normal, mes con bono trimestral y promedio mensual en modo desglose', () => {
      const res = simularRemuneracionEus({
        modoEntrada: 'desglose_componentes',
        grado: 12,
        estamento: 'profesionales',
        sueldoBaseCLP: 520_000,
        asignacionProfesionalCLP: 480_000,
        modernizacionTrimestralCLP: 900_000, // 300.000 mensualizado
        asignacionAntiguedadBieniosCLP: 20_000,
        asignacionZonaCLP: 180_000,
        otrasAsignacionesCLP: 100_000,
        reajusteTramo1Pct: 2.3,
        reajusteTramo2Pct: 2.3,
      });

      expect(res.desglose.modernizacionMensualizadaCLP).toBe(300_000);
      expect(res.brutoMesSinTrimestralCLP).toBe(1_300_000);
      expect(res.brutoMensualPromedioActualCLP).toBe(1_600_000);
      expect(res.brutoMesConTrimestralCLP).toBe(2_200_000);
      expect(res.reajuste.alzaBrutaMensualTotalCLP).toBeGreaterThan(0);
    });

    it('detecta incompatibilidad cuando se combina un estamento con un grado fuera de su rango habitual', () => {
      const res = simularRemuneracionEus({
        modoEntrada: 'bruto_publicado',
        grado: 3,
        estamento: 'auxiliares',
        rentaBrutaPublicadaCLP: 1_000_000,
      });
      expect(res.estamentoCompatibleConGrado).toBe(false);
    });

    it('usa los porcentajes referenciales por defecto (~2,3% + ~2,3%) cuando no se especifican', () => {
      const res = simularRemuneracionEus({
        modoEntrada: 'bruto_publicado',
        grado: 14,
        estamento: 'tecnicos',
        rentaBrutaPublicadaCLP: 1_200_000,
      });
      expect(res.reajuste.tramo1Pct).toBe(REAJUSTE_SECTOR_PUBLICO_REFERENCIAL.tramo1Pct);
      expect(res.reajuste.tramo2Pct).toBe(REAJUSTE_SECTOR_PUBLICO_REFERENCIAL.tramo2Pct);
    });

    it('sanitiza rentas 0, negativas, NaN, reajustes fuera de rango y UF/UTM no finitas', () => {
      const res = simularRemuneracionEus({
        modoEntrada: 'bruto_publicado',
        grado: 10,
        estamento: 'profesionales',
        rentaBrutaPublicadaCLP: Number.NaN,
        reajusteTramo1Pct: -5,
        reajusteTramo2Pct: 99,
        valorUF: Number.POSITIVE_INFINITY,
        valorUTM: Number.NaN,
      });
      expect(res.brutoMensualPromedioActualCLP).toBe(0);
      expect(res.descuentosActual.liquidoEstimadoCLP).toBe(0);
      expect(res.descuentosActual.seguroCesantiaCLP).toBe(0);
      expect(res.reajuste.tramo1Pct).toBe(0);
      expect(res.reajuste.tramo2Pct).toBe(30);
    });

    it('aplica tope imponible 90 UF, plan Isapre en UF y cero seguro de cesantía en rentas altas', () => {
      const resFonasa = simularRemuneracionEus({
        modoEntrada: 'bruto_publicado',
        grado: 2,
        estamento: 'directivos',
        rentaBrutaPublicadaCLP: 5_000_000,
        afp: 'uno',
        saludTipo: 'fonasa',
        reajusteTramo1Pct: 0,
        reajusteTramo2Pct: 0,
      });
      const resIsapre = simularRemuneracionEus({
        modoEntrada: 'bruto_publicado',
        grado: 2,
        estamento: 'directivos',
        rentaBrutaPublicadaCLP: 5_000_000,
        afp: 'uno',
        saludTipo: 'isapre',
        isaprePlanUF: 10,
        reajusteTramo1Pct: 0,
        reajusteTramo2Pct: 0,
      });
      expect(resFonasa.descuentosActual.seguroCesantiaCLP).toBe(0);
      expect(resFonasa.descuentosActual.impuestoUnicoCLP).toBeGreaterThan(0);
      expect(resIsapre.descuentosActual.saludCLP).toBeGreaterThan(resFonasa.descuentosActual.saludCLP);
      expect(resIsapre.descuentosActual.liquidoEstimadoCLP).toBeLessThan(
        resFonasa.descuentosActual.liquidoEstimadoCLP,
      );
      expect(resFonasa.reajuste.alzaBrutaMensualTotalCLP).toBe(0);
    });

    it('excluye la Asignación de Zona (art. 7° DL 249) de AFP, salud e Impuesto Único en escenario actual y reajustes', () => {
      const sinZona = simularRemuneracionEus({
        modoEntrada: 'desglose_componentes',
        grado: 12,
        estamento: 'profesionales',
        sueldoBaseCLP: 500_000,
        asignacionProfesionalCLP: 500_000,
        modernizacionTrimestralCLP: 0,
        asignacionAntiguedadBieniosCLP: 0,
        asignacionZonaCLP: 0,
        otrasAsignacionesCLP: 0,
        afp: 'uno',
        saludTipo: 'fonasa',
        reajusteTramo1Pct: 2.3,
        reajusteTramo2Pct: 2.3,
      });

      const conZona = simularRemuneracionEus({
        modoEntrada: 'desglose_componentes',
        grado: 12,
        estamento: 'profesionales',
        sueldoBaseCLP: 500_000,
        asignacionProfesionalCLP: 500_000,
        modernizacionTrimestralCLP: 0,
        asignacionAntiguedadBieniosCLP: 0,
        asignacionZonaCLP: 200_000,
        otrasAsignacionesCLP: 0,
        afp: 'uno',
        saludTipo: 'fonasa',
        reajusteTramo1Pct: 2.3,
        reajusteTramo2Pct: 2.3,
      });

      // Escenario actual: base imponible $1.000.000 + zona $200.000 = bruto $1.200.000
      expect(conZona.brutoMensualPromedioActualCLP).toBe(1_200_000);
      expect(conZona.descuentosActual.baseImponibleCLP).toBe(1_000_000);
      expect(conZona.descuentosActual.asignacionZonaExentaCLP).toBe(200_000);
      expect(conZona.descuentosActual.saludCLP).toBe(70_000); // 7% de $1.000.000, NO $84.000
      expect(conZona.descuentosActual.afpCLP).toBe(sinZona.descuentosActual.afpCLP);
      expect(conZona.descuentosActual.impuestoUnicoCLP).toBe(
        sinZona.descuentosActual.impuestoUnicoCLP,
      );
      expect(conZona.descuentosActual.seguroCesantiaCLP).toBe(0);
      expect(conZona.descuentosActual.liquidoEstimadoCLP).toBe(
        sinZona.descuentosActual.liquidoEstimadoCLP + 200_000,
      );

      // Escenario reajuste tramo 1 (+2,3%): base $1.023.000, zona $204.600, bruto $1.227.600
      const baseT1 = Math.round(1_000_000 * 1.023);
      const zonaT1 = Math.round(200_000 * 1.023);
      expect(conZona.reajuste.baseImponibleTrasTramo1CLP).toBe(baseT1);
      expect(conZona.reajuste.asignacionZonaTrasTramo1CLP).toBe(zonaT1);
      expect(conZona.reajuste.brutoTrasTramo1CLP).toBe(baseT1 + zonaT1);
      expect(conZona.reajuste.descuentosTrasTramo1.saludCLP).toBe(Math.round(baseT1 * 0.07));
      expect(conZona.reajuste.descuentosTrasTramo1.afpCLP).toBe(
        sinZona.reajuste.descuentosTrasTramo1.afpCLP,
      );
      expect(conZona.reajuste.descuentosTrasTramo1.impuestoUnicoCLP).toBe(
        sinZona.reajuste.descuentosTrasTramo1.impuestoUnicoCLP,
      );
      expect(conZona.reajuste.liquidoTrasTramo1CLP).toBe(
        sinZona.reajuste.liquidoTrasTramo1CLP + zonaT1,
      );

      // Escenario reajuste tramo 2 (+2,3% compuesto): base y zona exenta separadas
      const baseT2 = Math.round(baseT1 * 1.023);
      const zonaT2 = Math.round(zonaT1 * 1.023);
      expect(conZona.reajuste.baseImponibleTrasTramo2CLP).toBe(baseT2);
      expect(conZona.reajuste.asignacionZonaTrasTramo2CLP).toBe(zonaT2);
      expect(conZona.reajuste.brutoTrasTramo2CLP).toBe(baseT2 + zonaT2);
      expect(conZona.reajuste.descuentosTrasTramo2.saludCLP).toBe(Math.round(baseT2 * 0.07));
      expect(conZona.reajuste.descuentosTrasTramo2.afpCLP).toBe(
        sinZona.reajuste.descuentosTrasTramo2.afpCLP,
      );
      expect(conZona.reajuste.descuentosTrasTramo2.impuestoUnicoCLP).toBe(
        sinZona.reajuste.descuentosTrasTramo2.impuestoUnicoCLP,
      );
      expect(conZona.reajuste.liquidoTrasTramo2CLP).toBe(
        sinZona.reajuste.liquidoTrasTramo2CLP + zonaT2,
      );
    });

    it('no aumenta el Impuesto Único en rentas tributables al sumar Asignación de Zona', () => {
      const sinZonaAlta = simularRemuneracionEus({
        modoEntrada: 'desglose_componentes',
        grado: 6,
        estamento: 'profesionales',
        sueldoBaseCLP: 1_200_000,
        asignacionProfesionalCLP: 1_300_000,
        asignacionZonaCLP: 0,
        afp: 'uno',
        saludTipo: 'fonasa',
        reajusteTramo1Pct: 0,
        reajusteTramo2Pct: 0,
      });
      const conZonaAlta = simularRemuneracionEus({
        modoEntrada: 'desglose_componentes',
        grado: 6,
        estamento: 'profesionales',
        sueldoBaseCLP: 1_200_000,
        asignacionProfesionalCLP: 1_300_000,
        asignacionZonaCLP: 400_000,
        afp: 'uno',
        saludTipo: 'fonasa',
        reajusteTramo1Pct: 0,
        reajusteTramo2Pct: 0,
      });

      expect(sinZonaAlta.descuentosActual.impuestoUnicoCLP).toBeGreaterThan(0);
      expect(conZonaAlta.descuentosActual.impuestoUnicoCLP).toBe(
        sinZonaAlta.descuentosActual.impuestoUnicoCLP,
      );
      expect(conZonaAlta.descuentosActual.liquidoEstimadoCLP).toBe(
        sinZonaAlta.descuentosActual.liquidoEstimadoCLP + 400_000,
      );
    });

    it('no infla el líquido con Asignación de Zona cuando AFP + plan Isapre superan la base imponible', () => {
      const sinZona = simularRemuneracionEus({
        modoEntrada: 'desglose_componentes',
        grado: 18,
        estamento: 'administrativos',
        sueldoBaseCLP: 550_000,
        asignacionZonaCLP: 0,
        afp: 'uno',
        saludTipo: 'isapre',
        isaprePlanUF: 13,
        reajusteTramo1Pct: 0,
        reajusteTramo2Pct: 0,
      });

      const conZona = simularRemuneracionEus({
        modoEntrada: 'desglose_componentes',
        grado: 18,
        estamento: 'administrativos',
        sueldoBaseCLP: 550_000,
        asignacionZonaCLP: 200_000,
        afp: 'uno',
        saludTipo: 'isapre',
        isaprePlanUF: 13,
        reajusteTramo1Pct: 0,
        reajusteTramo2Pct: 0,
      });

      expect(conZona.brutoMensualPromedioActualCLP).toBe(750_000);
      expect(conZona.descuentosActual.baseImponibleCLP).toBe(550_000);
      expect(conZona.descuentosActual.asignacionZonaExentaCLP).toBe(200_000);
      expect(conZona.descuentosActual.totalDescuentosCLP).toBeGreaterThan(
        conZona.descuentosActual.baseImponibleCLP,
      );

      // Descuentos legales siguen calculándose solo sobre la base imponible ($550.000)
      expect(conZona.descuentosActual.afpCLP).toBe(sinZona.descuentosActual.afpCLP);
      expect(conZona.descuentosActual.saludCLP).toBe(sinZona.descuentosActual.saludCLP);
      expect(conZona.descuentosActual.impuestoUnicoCLP).toBe(
        sinZona.descuentosActual.impuestoUnicoCLP,
      );

      // El piso 0 se aplica tras restar totalDescuentosCLP de brutoTotal (~$153.000, NO $200.000)
      const liquidoEsperado = Math.max(
        0,
        conZona.descuentosActual.brutoMensualCLP - conZona.descuentosActual.totalDescuentosCLP,
      );
      expect(conZona.descuentosActual.liquidoEstimadoCLP).toBe(liquidoEsperado);
      expect(conZona.descuentosActual.liquidoEstimadoCLP).toBeLessThan(200_000);
      expect(conZona.descuentosActual.liquidoEstimadoCLP).toBeGreaterThan(0);
    });
  });
});
