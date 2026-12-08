import { describe, expect, it } from 'vitest';
import {
  CARGOS_BRIGADISTA_CONAF,
  PARQUES_CONAF,
  REGLAS_PASES_PARQUES,
  evaluarPostulacionBrigadistaConaf,
  planificarVisitaParqueConaf,
  simularSueldoBrigadistaConaf,
} from '../pases-parques';

describe('CONAF — Catálogo Parques, Planificador pasesparques.cl y Brigadistas', () => {
  describe('Catálogo de 20 áreas silvestres protegidas', () => {
    it('contiene exactamente 20 parques/reservas verificados de norte a sur', () => {
      expect(PARQUES_CONAF).toHaveLength(20);
      const slugs = new Set(PARQUES_CONAF.map((p) => p.slug));
      expect(slugs.size).toBe(20);
      expect(slugs.has('lauca')).toBe(true);
      expect(slugs.has('radal-siete-tazas')).toBe(true);
      expect(slugs.has('conguillio')).toBe(true);
      expect(slugs.has('queulat')).toBe(true);
      expect(slugs.has('torres-del-paine')).toBe(true);

      const porSlug = new Map(PARQUES_CONAF.map((p) => [p.slug, p]));
      expect(porSlug.get('radal-siete-tazas')?.categoria).toBe('Parque Nacional');
      expect(porSlug.get('altos-de-lircay')?.categoria).toBe('Reserva Nacional');
      expect(porSlug.get('rio-clarillo')?.categoria).toBe('Parque Nacional');
      expect(porSlug.get('cerro-castillo')?.categoria).toBe('Parque Nacional');
    });
  });

  describe('planificarVisitaParqueConaf', () => {
    it('separa correctamente boletos de cortesía (<=12 y >=60) y boletos pagados, exigiendo tickets nominativos para todos', () => {
      const plan = planificarVisitaParqueConaf({
        parqueSlug: 'vicente-perez-rosales',
        ninosMenores12Nacionales: 2,
        adolescentes13a17Nacionales: 1,
        adultos18a59Nacionales: 2,
        adultosMayores60Nacionales: 1,
        personasDiscapacidadNacionales: 0,
        visitantesExtranjeros: 1,
        medioPago: 'online',
        horasAnticipacion: 24,
        llevaMascota: false,
        tieneReservaAlojamientoConcesionado: false,
      });

      expect(plan.totalVisitantes).toBe(7);
      expect(plan.totalTicketsNominativosEmitir).toBe(7);
      expect(plan.boletosCortesiaObligatorios).toBe(3); // 2 niños + 1 adulto mayor
      expect(plan.boletosPagadosNacionales).toBe(3); // 1 adolescente + 2 adultos
      expect(plan.boletosExtranjeros).toBe(1);
      expect(plan.bloqueoMascotas).toBe(false);
      expect(plan.cumplePlazoSencillito).toBe(true);
      expect(plan.alertas.some((a) => a.titulo.includes('cortesía'))).toBe(true);
    });

    it('levanta alerta crítica si lleva mascota (prohibición Ley SBAP) o paga con Sencillito con menos de 48 horas', () => {
      const plan = planificarVisitaParqueConaf({
        parqueSlug: 'rio-clarillo',
        ninosMenores12Nacionales: 0,
        adolescentes13a17Nacionales: 0,
        adultos18a59Nacionales: 2,
        adultosMayores60Nacionales: 0,
        personasDiscapacidadNacionales: 0,
        visitantesExtranjeros: 0,
        medioPago: 'sencillito_efectivo',
        horasAnticipacion: 24,
        llevaMascota: true,
        tieneReservaAlojamientoConcesionado: false,
      });

      expect(plan.bloqueoMascotas).toBe(true);
      expect(plan.cumplePlazoSencillito).toBe(false);
      const criticas = plan.alertas.filter((a) => a.nivel === 'critica');
      expect(criticas).toHaveLength(2);
    });

    it('permite Sencillito cuando la anticipación es >= 48 horas y activa registro complementario en Torres del Paine', () => {
      const plan = planificarVisitaParqueConaf({
        parqueSlug: 'torres-del-paine',
        ninosMenores12Nacionales: 0,
        adolescentes13a17Nacionales: 0,
        adultos18a59Nacionales: 2,
        adultosMayores60Nacionales: 0,
        personasDiscapacidadNacionales: 0,
        visitantesExtranjeros: 0,
        medioPago: 'sencillito_efectivo',
        horasAnticipacion: REGLAS_PASES_PARQUES.horasMinimasAnticipacionSencillito,
        llevaMascota: false,
        tieneReservaAlojamientoConcesionado: true,
        haraCircuitoLargoMacizoPaine: true,
      });

      expect(plan.cumplePlazoSencillito).toBe(true);
      expect(plan.requiereRegistroComplementario).toBe(true);
      expect(plan.alertas.some((a) => a.titulo.includes('Macizo Paine'))).toBe(true);
      expect(plan.alertas.some((a) => a.titulo.includes('concesionada'))).toBe(true);
    });

    it('sanitiza 0 visitantes, números negativos, NaN e Infinity y advierte cuando el grupo está vacío', () => {
      const plan = planificarVisitaParqueConaf({
        parqueSlug: 'conguillio',
        ninosMenores12Nacionales: -2,
        adolescentes13a17Nacionales: Number.NaN,
        adultos18a59Nacionales: 0,
        adultosMayores60Nacionales: Number.POSITIVE_INFINITY,
        personasDiscapacidadNacionales: -1,
        visitantesExtranjeros: Number.NaN,
        extranjerosMayores60: -3,
        medioPago: 'sencillito_efectivo',
        horasAnticipacion: Number.NaN,
        llevaMascota: false,
        tieneReservaAlojamientoConcesionado: false,
      });

      expect(plan.totalVisitantes).toBe(0);
      expect(plan.totalTicketsNominativosEmitir).toBe(0);
      expect(plan.boletosCortesiaObligatorios).toBe(0);
      expect(plan.boletosExtranjeros).toBe(0);
      expect(plan.cumplePlazoSencillito).toBe(false);
      expect(plan.alertas.some((a) => a.titulo.includes('al menos un visitante'))).toBe(true);
      expect(plan.checklistObligatorio[0]).not.toContain('Emitir 0');
    });

    it('mantiene a extranjeros mayores de 60 años fuera de la cortesía gratuita (tarifa general salvo norma parque)', () => {
      const plan = planificarVisitaParqueConaf({
        parqueSlug: 'torres-del-paine',
        ninosMenores12Nacionales: 0,
        adolescentes13a17Nacionales: 0,
        adultos18a59Nacionales: 1,
        adultosMayores60Nacionales: 1,
        personasDiscapacidadNacionales: 0,
        visitantesExtranjeros: 1,
        extranjerosMayores60: 2,
        medioPago: 'online',
        horasAnticipacion: 72,
        llevaMascota: false,
        tieneReservaAlojamientoConcesionado: false,
      });

      expect(plan.boletosCortesiaObligatorios).toBe(1); // solo el adulto mayor nacional/residente
      expect(plan.boletosExtranjeros).toBe(3); // 1 general + 2 extranjeros 60+ no exentos
      expect(plan.detalleExtranjeros).toEqual({ tarifaGeneral: 1, mayores60NoExentos: 2 });
      expect(plan.totalTicketsNominativosEmitir).toBe(5);
      expect(plan.alertas.some((a) => a.titulo.includes('Extranjeros de 60+'))).toBe(true);
      expect(plan.checklistObligatorio.some((c) => c.includes('extranjeros'))).toBe(true);
    });
  });

  describe('Brigadistas Forestales CONAF', () => {
    it('habilita a un postulante que cumple todos los requisitos obligatorios', () => {
      const res = evaluarPostulacionBrigadistaConaf({
        edad: 25,
        octavoBasicoRendido: true,
        saludFisicaCompatible: true,
        sinInhabilidadesNiDestituciones: true,
        disponibilidadTurnosEmergencia: true,
      });
      expect(res.habilitadoReferencial).toBe(true);
      expect(res.requisitosFaltantes).toHaveLength(0);
      expect(res.requisitosCumplidos).toHaveLength(4);
    });

    it('informa exactamente qué requisitos faltan si el postulante es menor o tiene condición de salud incompatible', () => {
      const res = evaluarPostulacionBrigadistaConaf({
        edad: 17,
        octavoBasicoRendido: true,
        saludFisicaCompatible: false,
        sinInhabilidadesNiDestituciones: false,
        disponibilidadTurnosEmergencia: false,
      });
      expect(res.habilitadoReferencial).toBe(false);
      expect(res.requisitosFaltantes).toHaveLength(3);
      expect(res.observaciones.some((o) => o.includes('turnos rotativos'))).toBe(true);
    });

    it('calcula sueldo mensual estimado con horas extra al 50% usando fórmula oficial DT', () => {
      expect(CARGOS_BRIGADISTA_CONAF).toHaveLength(3);
      const res = simularSueldoBrigadistaConaf({
        cargo: 'brigadista',
        sueldoBaseCLP: 560_000,
        horasExtraMes: 30,
        jornadaSemanal: 42,
        bonosTurnosOtrosCLP: 40_000,
        afp: 'uno',
        saludTipo: 'fonasa',
      });

      // Fórmula DT: (560.000 / 30 * 28) / (42 * 4) = 3.111,11 -> hora extra * 1,5 = 4.666,67 -> 30h = 140.000
      expect(res.recargoHorasExtraPct).toBe(50);
      expect(res.valorHoraOrdinariaCLP).toBe(Math.round(((560_000 / 30) * 28) / 168));
      expect(res.montoHorasExtraCLP).toBe(140_000);
      expect(res.brutoMensualEstimadoCLP).toBe(560_000 + 140_000 + 40_000);
      expect(res.liquidoMensualEstimadoCLP).toBeLessThan(res.brutoMensualEstimadoCLP);
      expect(res.liquidoMensualEstimadoCLP).toBeGreaterThan(550_000);
    });

    it('usa los sueldos base sugeridos de Jefe de Cuadrilla y Jefe de Brigada cuando no se personalizan', () => {
      const cuadrilla = simularSueldoBrigadistaConaf({
        cargo: 'jefe_cuadrilla',
        horasExtraMes: 0,
      });
      const brigada = simularSueldoBrigadistaConaf({
        cargo: 'jefe_brigada',
        horasExtraMes: 0,
      });
      expect(cuadrilla.sueldoBaseCLP).toBe(670_000);
      expect(brigada.sueldoBaseCLP).toBe(765_000);
      expect(brigada.liquidoMensualEstimadoCLP).toBeGreaterThan(cuadrilla.liquidoMensualEstimadoCLP);
    });

    it('sanitiza edad no finita y parámetros inválidos en brigadistas (incluyendo isaprePlanUF NaN/Infinity)', () => {
      const evalInvalida = evaluarPostulacionBrigadistaConaf({
        edad: Number.NaN,
        octavoBasicoRendido: true,
        saludFisicaCompatible: true,
        sinInhabilidadesNiDestituciones: true,
        disponibilidadTurnosEmergencia: true,
      });
      expect(evalInvalida.habilitadoReferencial).toBe(false);

      const simInvalida = simularSueldoBrigadistaConaf({
        cargo: 'brigadista',
        sueldoBaseCLP: Number.NaN,
        horasExtraMes: -15,
        bonosTurnosOtrosCLP: Number.NEGATIVE_INFINITY,
        saludTipo: 'isapre',
        isaprePlanUF: Number.NaN,
      });
      expect(simInvalida.sueldoBaseCLP).toBe(550_000);
      expect(simInvalida.horasExtraMes).toBe(0);
      expect(simInvalida.bonosTurnosOtrosCLP).toBe(0);
      expect(Number.isFinite(simInvalida.liquidoMensualEstimadoCLP)).toBe(true);
      expect(simInvalida.liquidoMensualEstimadoCLP).toBeGreaterThan(0);
    });
  });
});
