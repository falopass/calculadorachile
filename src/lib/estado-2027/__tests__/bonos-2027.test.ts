import { describe, expect, it } from 'vitest';
import {
  BONO_MARZO_2027_BASE,
  PGU_2027_REF,
  SUBSIDIO_ELECTRICO_6A_2027,
  evaluarBonosPerfil2027,
  evaluarSubsidioElectrico2027,
  simularBonoMarzo2027,
  simularPgu2027,
} from '../bonos-2027';

describe('evaluarSubsidioElectrico2027 — 6ª Convocatoria', () => {
  it('calcula montos oficiales exactos para 1, 2–3 y 4+ integrantes en RSH ≤ 40%', () => {
    const fechaAbierta = new Date('2026-12-10T15:00:00Z');

    const uno = evaluarSubsidioElectrico2027({
      edadTitular: 32,
      esClienteResidencial: true,
      tramoRsh: 40,
      integrantesHogar: 1,
      cuentaAlDiaOConvenio: true,
      tieneElectrodependiente: false,
      fechaConsulta: fechaAbierta,
    });
    expect(uno.elegible).toBe(true);
    expect(uno.montoSemestralCLP).toBe(18_216);
    expect(uno.cuotaMensualReferencialCLP).toBe(3_036);
    expect(uno.tramoIntegrantes).toBe('1 integrante');
    expect(uno.plazoPostulacion.estadoVentana).toBe('abierta');
    expect(uno.plazoPostulacion.texto).toBe('7 al 23 de diciembre de 2026');

    const dos = evaluarSubsidioElectrico2027({
      edadTitular: 45,
      esClienteResidencial: true,
      tramoRsh: 40,
      integrantesHogar: 3,
      cuentaAlDiaOConvenio: true,
      tieneElectrodependiente: false,
      fechaConsulta: fechaAbierta,
    });
    expect(dos.elegible).toBe(true);
    expect(dos.montoSemestralCLP).toBe(23_676);
    expect(dos.cuotaMensualReferencialCLP).toBe(3_946);
    expect(dos.tramoIntegrantes).toBe('2 a 3 integrantes');

    const cuatro = evaluarSubsidioElectrico2027({
      edadTitular: 50,
      esClienteResidencial: true,
      tramoRsh: 40,
      integrantesHogar: 5,
      cuentaAlDiaOConvenio: true,
      tieneElectrodependiente: false,
      fechaConsulta: fechaAbierta,
    });
    expect(cuatro.elegible).toBe(true);
    expect(cuatro.montoSemestralCLP).toBe(32_790);
    expect(cuatro.cuotaMensualReferencialCLP).toBe(5_465);
    expect(cuatro.tramoIntegrantes).toBe('4 o más integrantes');
  });

  it('otorga prioridad y excepción de tramo RSH para hogares con paciente electrodependiente', () => {
    const res = evaluarSubsidioElectrico2027({
      edadTitular: 40,
      esClienteResidencial: true,
      tramoRsh: 80,
      integrantesHogar: 4,
      cuentaAlDiaOConvenio: true,
      tieneElectrodependiente: true,
      fechaConsulta: new Date('2026-12-08T15:00:00Z'),
    });

    expect(res.elegible).toBe(true);
    expect(res.prioridadElectrodependiente).toBe(true);
    expect(res.aplicaExcepcionRshPorElectrodependiente).toBe(true);
    expect(res.montoSemestralCLP).toBe(32_790);
    expect(res.advertencias.length).toBeGreaterThan(0);
  });

  it('reporta razones de rechazo claras cuando fallan edad, cliente residencial, RSH o cuenta al día', () => {
    const res = evaluarSubsidioElectrico2027({
      edadTitular: 17,
      esClienteResidencial: false,
      tramoRsh: 60,
      integrantesHogar: 2,
      cuentaAlDiaOConvenio: false,
      tieneElectrodependiente: false,
      fechaConsulta: new Date('2026-12-28T15:00:00Z'),
    });

    expect(res.elegible).toBe(false);
    expect(res.montoSemestralCLP).toBe(0);
    expect(res.montoPotencialTramoCLP).toBe(23_676);
    expect(res.razonesRechazo).toHaveLength(4);
    expect(res.plazoPostulacion.estadoVentana).toBe('cerrada');
  });

  it('detecta ventana próxima antes del 7 de diciembre de 2026', () => {
    const res = evaluarSubsidioElectrico2027({
      edadTitular: 25,
      esClienteResidencial: true,
      tramoRsh: 40,
      integrantesHogar: 1,
      cuentaAlDiaOConvenio: true,
      tieneElectrodependiente: false,
      fechaConsulta: new Date('2026-12-05T15:00:00Z'),
    });
    expect(res.plazoPostulacion.estadoVentana).toBe('proxima');
    expect(SUBSIDIO_ELECTRICO_6A_2027.postulacionDesde).toBe('2026-12-07');
  });
});

describe('simularBonoMarzo2027 — Aporte Familiar Permanente', () => {
  it('calcula pago por carga SUF con excepción madre SUF y nómina 1', () => {
    const res = simularBonoMarzo2027({
      tipoCausante: 'suf',
      cantidadCargas: 2,
      esMadreSufConHijosMenores: true,
      variacionIpcReferencialPct: 0,
    });

    expect(res.elegible).toBe(true);
    expect(res.modalidadPago).toBe('por_carga');
    expect(res.numeroAportes).toBe(3); // 2 cargas + 1 madre causante
    expect(res.montoUnitarioBase2026CLP).toBe(66_834);
    expect(res.totalBase2026CLP).toBe(200_502);
    expect(res.esEstimacionReferencial).toBe(false);
    expect(res.nominaProbable).toBe(1);
    expect(res.fechaCorteCausantes).toBe('2026-12-31');
    expect(res.plazoCobroMeses).toBe(9);
  });

  it('aplica variación IPC referencial sobre base $66.834 y asigna nómina 3 para empleador', () => {
    const res = simularBonoMarzo2027({
      tipoCausante: 'asignacion_familiar_empleador',
      cantidadCargas: 2,
      variacionIpcReferencialPct: 4,
    });

    expect(res.elegible).toBe(true);
    expect(res.nominaProbable).toBe(3);
    expect(res.esEstimacionReferencial).toBe(true);
    expect(res.montoUnitarioEstimado2027CLP).toBe(Math.round(66_834 * 1.04));
    expect(res.totalEstimado2027CLP).toBe(Math.round(66_834 * 1.04) * 2);
    expect(res.avisoOficial).toContain('SUSESO');
  });

  it('calcula 1 aporte por familia para SSyOO / Chile Solidario en nómina 1', () => {
    const res = simularBonoMarzo2027({
      tipoCausante: 'ssyoo_chile_solidario',
      cantidadCargas: 0,
    });

    expect(res.elegible).toBe(true);
    expect(res.modalidadPago).toBe('por_familia');
    expect(res.numeroAportes).toBe(1);
    expect(res.totalBase2026CLP).toBe(BONO_MARZO_2027_BASE.montoBase2026CLP);
    expect(res.nominaProbable).toBe(1);
  });

  it('asigna nómina 2 a pensionados IPS con cargas y rechaza sin causantes', () => {
    const ips = simularBonoMarzo2027({
      tipoCausante: 'asignacion_familiar_ips',
      cantidadCargas: 1,
    });
    expect(ips.elegible).toBe(true);
    expect(ips.nominaProbable).toBe(2);

    const ninguno = simularBonoMarzo2027({
      tipoCausante: 'ninguno',
      cantidadCargas: 3,
    });
    expect(ninguno.elegible).toBe(false);
    expect(ninguno.nominaProbable).toBeNull();
    expect(ninguno.totalBase2026CLP).toBe(0);
    expect(ninguno.razonesNoAplica.length).toBe(1);
  });
});

describe('simularPgu2027 — Hito Septiembre 2027 Ley 21.735', () => {
  it('muestra salto de $231.732 a $250.275 base feb 2026 para persona de 68 años desde septiembre 2027', () => {
    const antes = simularPgu2027({
      edad: 68,
      pensionBaseAutofinanciadaCLP: 350_000,
      enDiezPorCientoMasRico: false,
      cumpleResidenciaChile: true,
      etapa: 'antes_sep_2027',
    });

    const desde = simularPgu2027({
      edad: 68,
      pensionBaseAutofinanciadaCLP: 350_000,
      enDiezPorCientoMasRico: false,
      cumpleResidenciaChile: true,
      etapa: 'desde_sep_2027',
    });

    expect(antes.elegible).toBe(true);
    expect(antes.estado).toBe('completa');
    expect(antes.accedeAumentoLey21735).toBe(false);
    expect(antes.montoMensualBaseFeb2026CLP).toBe(PGU_2027_REF.montoBaseFeb2026CLP);

    expect(desde.elegible).toBe(true);
    expect(desde.estado).toBe('completa');
    expect(desde.accedeAumentoLey21735).toBe(true);
    expect(desde.montoMensualBaseFeb2026CLP).toBe(PGU_2027_REF.montoMaximoFeb2026CLP);
    expect(desde.diferenciaPorHitoSep2027CLP).toBe(
      PGU_2027_REF.montoMaximoFeb2026CLP - PGU_2027_REF.montoBaseFeb2026CLP,
    );
  });

  it('calcula tramo proporcional lineal entre pensión inferior y superior', () => {
    const res = simularPgu2027({
      edad: 76,
      pensionBaseAutofinanciadaCLP: 1_000_000,
      enDiezPorCientoMasRico: false,
      cumpleResidenciaChile: true,
      etapa: 'antes_sep_2027',
    });

    expect(res.elegible).toBe(true);
    expect(res.estado).toBe('proporcional');
    expect(res.accedeAumentoLey21735).toBe(true);
    expect(res.diferenciaPorHitoSep2027CLP).toBe(0); // ya accedía desde 75+
    expect(res.montoMensualBaseFeb2026CLP).toBeGreaterThan(0);
    expect(res.montoMensualBaseFeb2026CLP).toBeLessThan(PGU_2027_REF.montoMaximoFeb2026CLP);
  });

  it('excluye por edad menor a 65, 10% más rico, falta de residencia o pensión sobre tope', () => {
    const joven = simularPgu2027({
      edad: 64,
      pensionBaseAutofinanciadaCLP: 0,
      enDiezPorCientoMasRico: false,
      cumpleResidenciaChile: true,
      etapa: 'desde_sep_2027',
    });
    expect(joven.elegible).toBe(false);
    expect(joven.estado).toBe('excluida_edad');

    const rico = simularPgu2027({
      edad: 70,
      pensionBaseAutofinanciadaCLP: 200_000,
      enDiezPorCientoMasRico: true,
      cumpleResidenciaChile: true,
      etapa: 'desde_sep_2027',
    });
    expect(rico.elegible).toBe(false);
    expect(rico.estado).toBe('excluida_focalizacion');

    const altaPension = simularPgu2027({
      edad: 70,
      pensionBaseAutofinanciadaCLP: 1_300_000,
      enDiezPorCientoMasRico: false,
      cumpleResidenciaChile: true,
      etapa: 'desde_sep_2027',
    });
    expect(altaPension.elegible).toBe(false);
    expect(altaPension.estado).toBe('excluida_pension');
  });

  it('reajusta umbrales de pensión por IPC feb 2027 (Ley 21.419) habilitando PGU proporcional sobre tope 2026', () => {
    const res = simularPgu2027({
      edad: 82,
      pensionBaseAutofinanciadaCLP: 1_270_000,
      enDiezPorCientoMasRico: false,
      cumpleResidenciaChile: true,
      etapa: 'desde_sep_2027',
      variacionIpcFeb2027Pct: 3,
    });

    // Base febrero 2026: excluida porque $1.270.000 >= $1.252.602
    expect(res.elegible).toBe(false);
    expect(res.estado).toBe('excluida_pension');
    expect(res.montoMensualBaseFeb2026CLP).toBe(0);
    expect(res.pensionTotalBaseFeb2026CLP).toBe(1_270_000);

    // Proyección febrero 2027 (+3% IPC): umbrales y tope reajustados
    const inferiorProy = Math.round(PGU_2027_REF.pensionInferiorFeb2026CLP * 1.03); // 812.813
    const superiorProy = Math.round(PGU_2027_REF.pensionSuperiorFeb2026CLP * 1.03); // 1.290.180
    const maximoProy = Math.round(PGU_2027_REF.montoMaximoFeb2026CLP * 1.03); // 257.783
    const proporcionalEsperado = Math.round(
      maximoProy * ((superiorProy - 1_270_000) / (superiorProy - inferiorProy)),
    );

    expect(res.esEstimacionReferencial).toBe(true);
    expect(res.escenarioIpcFeb2027.pensionInferiorCLP).toBe(inferiorProy);
    expect(res.escenarioIpcFeb2027.pensionSuperiorCLP).toBe(superiorProy);
    expect(res.escenarioIpcFeb2027.pensionSuperiorCLP).toBe(1_290_180);
    expect(res.escenarioIpcFeb2027.elegible).toBe(true);
    expect(res.escenarioIpcFeb2027.estado).toBe('proporcional');
    expect(res.escenarioIpcFeb2027.ingresaPorReajusteUmbrales).toBe(true);
    expect(res.montoMensualConIpcReferencialCLP).toBe(proporcionalEsperado);
    expect(res.montoMensualConIpcReferencialCLP).toBeGreaterThan(0);
    expect(res.pensionTotalConIpcReferencialCLP).toBe(1_270_000 + proporcionalEsperado);
  });

  it('recalcula la proporción y cambio de tramo al reajustar umbrales IPC para pensiones en tramo proporcional 2026', () => {
    const proporcional = simularPgu2027({
      edad: 76,
      pensionBaseAutofinanciadaCLP: 1_000_000,
      enDiezPorCientoMasRico: false,
      cumpleResidenciaChile: true,
      etapa: 'desde_sep_2027',
      variacionIpcFeb2027Pct: 3,
    });

    const inferiorProy = Math.round(PGU_2027_REF.pensionInferiorFeb2026CLP * 1.03);
    const superiorProy = Math.round(PGU_2027_REF.pensionSuperiorFeb2026CLP * 1.03);
    const maximoProy = Math.round(PGU_2027_REF.montoMaximoFeb2026CLP * 1.03);
    const esperadoProporcional = Math.round(
      maximoProy * ((superiorProy - 1_000_000) / (superiorProy - inferiorProy)),
    );

    expect(proporcional.estado).toBe('proporcional');
    expect(proporcional.escenarioIpcFeb2027.estado).toBe('proporcional');
    expect(proporcional.montoMensualConIpcReferencialCLP).toBe(esperadoProporcional);
    // Supera el simple reajuste del monto 2026 porque ambos umbrales también suben 3%
    expect(proporcional.montoMensualConIpcReferencialCLP).toBeGreaterThan(
      Math.round(proporcional.montoMensualBaseFeb2026CLP * 1.03),
    );

    // Pensión $800.000: proporcional en 2026 (> $789.139), pero completa con +3% IPC (<= $812.813)
    const pasaACompleta = simularPgu2027({
      edad: 68,
      pensionBaseAutofinanciadaCLP: 800_000,
      enDiezPorCientoMasRico: false,
      cumpleResidenciaChile: true,
      etapa: 'desde_sep_2027',
      variacionIpcFeb2027Pct: 3,
    });
    expect(pasaACompleta.estado).toBe('proporcional');
    expect(pasaACompleta.escenarioIpcFeb2027.estado).toBe('completa');
    expect(pasaACompleta.montoMensualConIpcReferencialCLP).toBe(maximoProy);
    expect(pasaACompleta.escenarioIpcFeb2027.diferenciaPorHitoSep2027CLP).toBe(
      maximoProy - Math.round(PGU_2027_REF.montoBaseFeb2026CLP * 1.03),
    );
  });

  it('diferencia etapa feb–ago 2027 ($238.684) vs desde sep 2027 ($257.783) para 68 años, pensión $300.000 e IPC 3%', () => {
    const febAgo = simularPgu2027({
      edad: 68,
      pensionBaseAutofinanciadaCLP: 300_000,
      enDiezPorCientoMasRico: false,
      cumpleResidenciaChile: true,
      etapa: 'antes_sep_2027',
      variacionIpcFeb2027Pct: 3,
    });

    const desdeSep = simularPgu2027({
      edad: 68,
      pensionBaseAutofinanciadaCLP: 300_000,
      enDiezPorCientoMasRico: false,
      cumpleResidenciaChile: true,
      etapa: 'desde_sep_2027',
      variacionIpcFeb2027Pct: 3,
    });

    const montoFebAgoEsperado = Math.round(PGU_2027_REF.montoBaseFeb2026CLP * 1.03); // 238.684
    const montoDesdeSepEsperado = Math.round(PGU_2027_REF.montoMaximoFeb2026CLP * 1.03); // 257.783

    expect(febAgo.accedeAumentoLey21735).toBe(false);
    expect(febAgo.escenarioIpcFeb2027.accedeAumentoLey21735).toBe(false);
    expect(febAgo.montoMensualConIpcReferencialCLP).toBe(montoFebAgoEsperado);
    expect(febAgo.montoMensualConIpcReferencialCLP).toBe(238_684);
    expect(febAgo.escenarioIpcFeb2027.montoMensualFebAgo2027CLP).toBe(238_684);
    expect(febAgo.escenarioIpcFeb2027.pensionTotalFebAgo2027CLP).toBe(538_684);

    expect(desdeSep.accedeAumentoLey21735).toBe(true);
    expect(desdeSep.escenarioIpcFeb2027.accedeAumentoLey21735).toBe(true);
    expect(desdeSep.montoMensualConIpcReferencialCLP).toBe(montoDesdeSepEsperado);
    expect(desdeSep.montoMensualConIpcReferencialCLP).toBe(257_783);
    expect(desdeSep.escenarioIpcFeb2027.montoMensualFebAgo2027CLP).toBe(238_684);
    expect(desdeSep.escenarioIpcFeb2027.pensionTotalFebAgo2027CLP).toBe(538_684);
    expect(desdeSep.escenarioIpcFeb2027.diferenciaPorHitoSep2027CLP).toBe(257_783 - 238_684);
  });
});

describe('evaluarBonosPerfil2027 — Perfil integral y calendario', () => {
  it('prioriza Subsidio Eléctrico, Bono Marzo y Asignación Familiar para familia RSH 40%', () => {
    const perfil = evaluarBonosPerfil2027({
      tramoRsh: 40,
      edad: 34,
      integrantesHogar: 4,
      cantidadCargas: 2,
      cuentaLuzAlDia: true,
      tieneElectrodependiente: false,
      recibeSufOAsignacionFamiliar: true,
      enSsyooChileSolidario: false,
      empleoFormal: true,
      esMujer: true,
      ingresoMensualBrutoCLP: 600_000,
    });

    expect(perfil.cantidadCompatibles).toBeGreaterThanOrEqual(4);
    expect(perfil.beneficiosPriorizados[0].estado).toBe('alta_probabilidad');
    const electrico = perfil.beneficiosPriorizados.find((b) => b.id === 'subsidio-electrico-2027');
    expect(electrico?.estado).toBe('alta_probabilidad');
    expect(electrico?.montoReferencia).toContain('$32.790');

    const marzo = perfil.beneficiosPriorizados.find((b) => b.id === 'bono-marzo-2027');
    expect(marzo?.estado).toBe('alta_probabilidad');

    expect(perfil.calendarioAnual.length).toBeGreaterThanOrEqual(6);
    expect(perfil.textoResumenWhatsapp).toContain('Resumen Bonos 2027');
    expect(perfil.textoResumenWhatsapp).toContain('RSH 40%');
  });

  it('identifica PGU 2027 y BAC para persona mayor de 67 años con pensión baja', () => {
    const perfil = evaluarBonosPerfil2027({
      tramoRsh: 60,
      edad: 67,
      integrantesHogar: 2,
      cantidadCargas: 0,
      cuentaLuzAlDia: true,
      tieneElectrodependiente: false,
      recibeSufOAsignacionFamiliar: false,
      enSsyooChileSolidario: false,
      empleoFormal: false,
      esMujer: true,
      ingresoMensualBrutoCLP: 0,
      pensionBaseCLP: 220_000,
    });

    const pgu = perfil.beneficiosPriorizados.find((b) => b.id === 'pgu-2027');
    expect(pgu?.estado).toBe('alta_probabilidad');
    expect(pgu?.motivo).toContain('septiembre de 2027');

    const bac = perfil.beneficiosPriorizados.find((b) => b.id === 'bac-2027');
    expect(bac?.estado).toBe('revisar_condiciones');
    expect(bac?.motivo).toContain('120 meses');
  });

  it('no inventa pago de Bono Marzo si cantidadCargas es 0 aunque se marque SUF/AF, y sanitiza NaN en tramoRsh', () => {
    const perfil = evaluarBonosPerfil2027({
      tramoRsh: Number.NaN as unknown as 40,
      edad: Number.NaN,
      integrantesHogar: -2,
      cantidadCargas: 0,
      cuentaLuzAlDia: true,
      tieneElectrodependiente: false,
      recibeSufOAsignacionFamiliar: true,
      enSsyooChileSolidario: false,
      empleoFormal: true,
      esMujer: false,
      ingresoMensualBrutoCLP: -50_000,
    });

    // tramoRsh NaN debe degradar conservadoramente a 100%, nunca a 40%
    expect(perfil.resumenPerfil.tramoRsh).toBe(100);
    expect(perfil.resumenPerfil.edad).toBe(0);
    expect(perfil.resumenPerfil.integrantesHogar).toBe(1);
    expect(perfil.resumenPerfil.cantidadCargas).toBe(0);

    const electrico = perfil.beneficiosPriorizados.find((b) => b.id === 'subsidio-electrico-2027');
    expect(electrico?.estado).toBe('no_aplica');

    const marzo = perfil.beneficiosPriorizados.find((b) => b.id === 'bono-marzo-2027');
    expect(marzo?.estado).toBe('revisar_condiciones');
    expect(marzo?.motivo).toContain('0 cargas');
  });
});

describe('Edge cases y sanitización de inputs en bonos-2027', () => {
  it('sanitiza NaN y valores fuera de rango en Subsidio Eléctrico y Bono Marzo', () => {
    const elecNaN = evaluarSubsidioElectrico2027({
      edadTitular: 35,
      esClienteResidencial: true,
      tramoRsh: Number.NaN,
      integrantesHogar: 2.6,
      cuentaAlDiaOConvenio: true,
      tieneElectrodependiente: false,
      fechaConsulta: new Date('2026-12-10T15:00:00Z'),
    });
    expect(elecNaN.elegible).toBe(false);
    expect(elecNaN.integrantesHogar).toBe(3);

    const marzoExtremos = simularBonoMarzo2027({
      tipoCausante: 'asignacion_familiar_empleador',
      cantidadCargas: -5,
      variacionIpcReferencialPct: 45,
    });
    expect(marzoExtremos.elegible).toBe(false);
    expect(marzoExtremos.numeroAportes).toBe(0);
    expect(marzoExtremos.variacionIpcAplicadaPct).toBe(20);

    const marzoNaN = simularBonoMarzo2027({
      tipoCausante: 'suf',
      cantidadCargas: 2,
      variacionIpcReferencialPct: Number.NaN,
    });
    expect(marzoNaN.variacionIpcAplicadaPct).toBe(0);
    expect(marzoNaN.esEstimacionReferencial).toBe(false);
    expect(marzoNaN.totalEstimado2027CLP).toBe(BONO_MARZO_2027_BASE.montoBase2026CLP * 2);
  });
});
