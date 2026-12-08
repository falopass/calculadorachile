// ============================================
// Lógica de elegibilidad y cofinanciamiento de Fondos Concursables 2027
// ----------------------------------------------
// Funciones puras y deterministas (sin efectos secundarios).
// Tasa IVA y valor UF se obtienen de `@/lib/values/constants`.
// ============================================

import {
  FONDOS_CONCURSABLES_2027,
  getFondoBySlug,
  type FondoConcursable,
} from '@/data/fondos-concursables-2027';
import { formatCLP } from '@/lib/formatters';
import { IVA, UF } from '@/lib/values/constants';

export type TipoPostulante = 'persona_sin_inicio' | 'pyme_formalizada' | 'organizacion_social';
export type GeneroPostulante = 'femenino' | 'masculino' | 'otro';
export type TramoRsh = 40 | 50 | 60 | 70 | 80 | 90 | 100;
export type EstadoElegibilidad = 'califica' | 'revisar' | 'no_califica';

export interface PerfilPostulante {
  tipoPostulante: TipoPostulante;
  genero: GeneroPostulante;
  tramoRsh: TramoRsh;
  antiguedadMeses: number;
  tieneVentas: boolean;
  ventasAnualesUF: number;
  tieneInnovacion: boolean;
  esDeudorAlimentos: boolean;
  tieneDeudasMorosas?: boolean;
}

export interface EvaluacionFondo {
  fondo: FondoConcursable;
  estado: EstadoElegibilidad;
  motivos: string[];
  alertas: string[];
  aplicaBonusFemenino: boolean;
  montoMaxAplicableClp: number | null;
  cofinanciamientoAplicablePct: number;
}

export interface ResultadoElegibilidadGeneral {
  bloqueoGeneral: boolean;
  alertasGlobales: string[];
  evaluaciones: EvaluacionFondo[];
  resumen: {
    califica: number;
    revisar: number;
    noCalifica: number;
  };
}

export interface CalculoCofinanciamientoInput {
  fondoSlug: string;
  /** Monto de subsidio solicitado (CLP), o monto del crédito en el caso de Garantía FOGAIN. */
  montoSolicitadoClp: number;
  /** Activa condiciones de liderazgo femenino cuando el instrumento las contempla (ej. CORFO Semilla Inicia). */
  liderazgoFemenino?: boolean;
  /** Porcentaje de aporte propio personalizado (opcional; nunca inferior al mínimo del fondo). */
  aportePropioPctPersonalizado?: number;
  /** Porcentaje del presupuesto neto sujeto a compras afectas a IVA 19% (0 a 100; por defecto 100). */
  porcentajeComprasAfectasIva?: number;
  /** Indica si el beneficiario es contribuyente afecto a IVA en 1ª categoría (recupera IVA como crédito fiscal en F29). */
  esContribuyenteIva?: boolean;
}

export interface ResultadoCofinanciamiento {
  fondo: FondoConcursable;
  esGarantiaCrediticia: boolean;
  subsidioEstatalClp: number;
  subsidioTopeAplicadoClp: number | null;
  excedeTope: boolean;
  aplicaBonusFemenino: boolean;
  aportePropioPct: number;
  cofinanciamientoEstatalPct: number;
  aportePropioClp: number;
  totalNetoProyectoClp: number;
  porcentajeComprasAfectasIva: number;
  tasaIvaPct: number;
  ivaEstimadoClp: number;
  desembolsoBolsilloClp: number;
  totalBrutoProyectoClp: number;
  ivaRecuperableNota: string;
  notas: string[];
}

const ORDEN_ESTADO: Readonly<Record<EstadoElegibilidad, number>> = {
  califica: 0,
  revisar: 1,
  no_califica: 2,
};

function evaluarFondoIndividual(
  fondo: FondoConcursable,
  perfil: PerfilPostulante,
): EvaluacionFondo {
  const motivos: string[] = [];
  const alertas: string[] = [];

  const aplicaBonusFemenino = Boolean(
    fondo.bonusLiderazgoFemenino && perfil.genero === 'femenino',
  );
  const montoMaxAplicableClp = aplicaBonusFemenino
    ? (fondo.bonusLiderazgoFemenino?.montoMaxClp ?? fondo.montoMaxClp)
    : fondo.montoMaxClp;
  const cofinanciamientoAplicablePct = aplicaBonusFemenino
    ? (fondo.bonusLiderazgoFemenino?.cofinanciamientoPct ?? fondo.cofinanciamientoMaxPct)
    : fondo.cofinanciamientoMaxPct;

  let estado: EstadoElegibilidad = 'califica';

  // 1. Fondos exclusivos para organizaciones sin fines de lucro (Fondo Social / FNDR 8%)
  if (fondo.requierePrimeraCategoria === 'organizacion') {
    if (perfil.tipoPostulante === 'organizacion_social') {
      motivos.push(
        'Perfil compatible con organizaciones sin fines de lucro con personalidad jurídica vigente.',
      );
      if (fondo.slug === 'fndr-8-por-ciento') {
        motivos.push(
          'Revisa la antigüedad mínima de personalidad jurídica y el tope por línea de tu Gobierno Regional (GORE).',
        );
      }
    } else {
      estado = 'no_califica';
      motivos.push(
        'Reservado para organizaciones públicas o privadas sin fines de lucro con personalidad jurídica vigente (no aplica a personas naturales ni pymes privadas).',
      );
    }
  } else if (perfil.tipoPostulante === 'organizacion_social') {
    // Una organización social sin fines de lucro no califica a fondos comerciales SERCOTEC/CORFO/FOSIS
    estado = 'no_califica';
    motivos.push(
      `Instrumento orientado a emprendedores o empresas (${fondo.institucion}); para organizaciones comunitarias revisa Fondo Social y FNDR 8%.`,
    );
  } else {
    // 2. Filtro por inicio de actividades en 1ª categoría SII
    if (fondo.requierePrimeraCategoria === 'no' && perfil.tipoPostulante === 'pyme_formalizada') {
      estado = 'no_califica';
      motivos.push(
        'Exige NO tener inicio de actividades vigente en primera categoría ante el SII al momento de postular.',
      );
    }

    if (fondo.requierePrimeraCategoria === 'si' && perfil.tipoPostulante === 'persona_sin_inicio') {
      estado = 'no_califica';
      motivos.push(
        'Exige empresa o persona con giro formalizada en primera categoría ante el SII.',
      );
    }

    // 3. Regla exclusiva de género (Capital Abeja)
    if (fondo.soloMujeres && perfil.genero !== 'femenino') {
      estado = 'no_califica';
      motivos.push('Exclusivo para mujeres con sexo registral femenino mayores de 18 años.');
    }

    // 4. Tramo Registro Social de Hogares (FOSIS)
    if (fondo.topeRsh !== undefined && perfil.tramoRsh > fondo.topeRsh) {
      estado = 'no_califica';
      motivos.push(
        `Exige pertenecer al tramo de hasta ${fondo.topeRsh}% en el Registro Social de Hogares (tu tramo informado es ${perfil.tramoRsh}%).`,
      );
    }

    // 5. Antigüedad de la empresa formalizada (CORFO)
    if (perfil.tipoPostulante === 'pyme_formalizada') {
      if (
        fondo.antiguedadMaxMeses !== undefined &&
        perfil.antiguedadMeses > fondo.antiguedadMaxMeses
      ) {
        estado = 'no_califica';
        motivos.push(
          `Supera la antigüedad máxima referencial de ${fondo.antiguedadMaxMeses} meses desde inicio de actividades (${perfil.antiguedadMeses} meses informados).`,
        );
      }
      if (
        fondo.antiguedadMinMeses !== undefined &&
        perfil.antiguedadMeses < fondo.antiguedadMinMeses
      ) {
        estado = 'no_califica';
        motivos.push(
          `Exige al menos ${fondo.antiguedadMinMeses} meses desde inicio de actividades en primera categoría (${perfil.antiguedadMeses} meses informados).`,
        );
      }
    }

    // 6. Reglas de ventas (prohibeVentas, requiereVentas, topeVentasUF, topeVentasClp)
    if (fondo.prohibeVentas && perfil.tieneVentas) {
      estado = 'no_califica';
      motivos.push(
        'Está dirigido a emprendimientos innovadores sin ventas previas; si ya facturas, evalúa Semilla Expande.',
      );
    }

    if (fondo.topeVentasUF !== undefined && perfil.tipoPostulante === 'pyme_formalizada') {
      if (perfil.ventasAnualesUF >= fondo.topeVentasUF) {
        if (
          fondo.slug === 'digitaliza-tu-pyme-sercotec' ||
          fondo.slug === 'mejora-negocios-sercotec'
        ) {
          if (perfil.ventasAnualesUF <= 100_000 && estado === 'califica') {
            estado = 'revisar';
            motivos.push(
              'Superas las 25.000 UF de pequeña empresa; revisa si la convocatoria regional incluye medianas empresas.',
            );
          } else {
            estado = 'no_califica';
            motivos.push(
              `Supera el tope de ventas netas anuales de ${fondo.topeVentasUF.toLocaleString('es-CL')} UF.`,
            );
          }
        } else {
          estado = 'no_califica';
          motivos.push(
            `Supera el tope referencial de ventas anuales de ${fondo.topeVentasUF.toLocaleString('es-CL')} UF.`,
          );
        }
      }
    }

    if (fondo.topeVentasClp !== undefined && perfil.tipoPostulante === 'pyme_formalizada') {
      const ventasClpEstimadas = Math.round(perfil.ventasAnualesUF * UF.valor);
      if (ventasClpEstimadas > fondo.topeVentasClp) {
        estado = 'no_califica';
        motivos.push(
          `Ventas estimadas (${formatCLP(ventasClpEstimadas)}) superan el tope referencial anual de ${formatCLP(fondo.topeVentasClp)}.`,
        );
      }
    }

    // Si todavía no ha sido descartado, evaluamos condiciones que pasan a "revisar" o confirman "califica"
    if (estado !== 'no_califica') {
      if (fondo.requiereVentas && !perfil.tieneVentas) {
        if (fondo.slug === 'crece-sercotec') {
          estado = 'revisar';
          motivos.push(
            'Fondo Crece suele exigir ventas demostrables mínimas; verifica si tu región tiene línea especial sin mínimo de ventas.',
          );
        } else if (fondo.slug === 'emprendamos-fosis') {
          estado = 'revisar';
          motivos.push(
            'Emprendamos Básico/Avanzado exige negocio en funcionamiento; si todavía estás en etapa de idea, prioriza Emprendamos Semilla.',
          );
        } else {
          estado = 'no_califica';
          motivos.push('Exige acreditar ventas demostrables del negocio o proyecto.');
        }
      }

      if (estado !== 'no_califica' && fondo.requiereInnovacion && !perfil.tieneInnovacion) {
        estado = 'revisar';
        motivos.push(
          'CORFO evalúa diferenciación innovadora y potencial de escalamiento; si tu proyecto es un negocio local tradicional, SERCOTEC suele ofrecer mayor ajuste.',
        );
      }

      if (estado !== 'no_califica' && fondo.slug === 'almacenes-de-chile-sercotec') {
        estado = 'revisar';
        motivos.push(
          'Cumples perfil MIPYME, pero el programa está acotado al giro de almacén de barrio o minimarket y exige aprobar el curso previo.',
        );
      }

      if (
        estado !== 'no_califica' &&
        fondo.slug === 'emprendamos-fosis' &&
        perfil.tipoPostulante === 'pyme_formalizada'
      ) {
        estado = 'revisar';
        motivos.push(
          'Cumples RSH ≤ 60%; verifica si tu negocio formalizado encaja en los topes de ventas locales de Emprendamos Avanzado.',
        );
      }
    }

    // Motivos positivos cuando califica
    if (estado === 'califica') {
      if (fondo.slug === 'capital-semilla-sercotec') {
        motivos.push(
          'Cumples el perfil sin primera categoría SII para postular a hasta $3.500.000 netos.',
        );
      } else if (fondo.slug === 'capital-abeja-sercotec') {
        motivos.push(
          'Cumples el perfil femenino sin primera categoría SII para la convocatoria ejecutada junto a SernamEG.',
        );
      } else if (fondo.slug === 'semilla-inicia-corfo') {
        motivos.push(
          aplicaBonusFemenino
            ? 'Cumples los requisitos sin ventas y con innovación; además calificas al bono de liderazgo femenino (85% hasta $17.000.000).'
            : 'Cumples los requisitos de proyecto innovador sin ventas para hasta $15.000.000 (75% CORFO).',
        );
      } else if (fondo.slug === 'garantia-fogain-corfo') {
        motivos.push(
          'Cumples el perfil MIPYME formalizada para pedir aval estatal FOGAIN ante un banco (no es subsidio directo, sino garantía de crédito).',
        );
      } else {
        motivos.push(
          `Cumples los criterios base publicados para ${fondo.nombre}. Confirma fechas y cupos en las bases 2027 vigentes.`,
        );
      }
    }
  }

  // 7. Alertas operativas específicas del fondo (cursos SERCOTEC, IVA)
  if (estado !== 'no_califica' && fondo.requiereCursosSercotec) {
    alertas.push(
      'Requisito previo obligatorio: aprobar los cursos virtuales gratuitos en el Portal de Capacitación SERCOTEC antes de postular.',
    );
  }
  if (estado !== 'no_califica' && !fondo.cubreIva && !fondo.esGarantia) {
    alertas.push(
      `El subsidio es neto: debes contemplar aporte propio (${fondo.aportePropioMinPct}% mínimo ref.) más el ${IVA.tasa}% de IVA en flujo de caja.`,
    );
  }

  // 8. Bloqueos legales transversales (Registro Nacional de Deudores de Alimentos y deudas morosas)
  if (perfil.esDeudorAlimentos) {
    const mensajeAlimentos =
      'Bloqueo legal (Ley 21.389): figurar en el Registro Nacional de Deudores de Pensiones de Alimentos impide adjudicar subsidios estatales de emprendimiento.';
    alertas.unshift(mensajeAlimentos);
    if (fondo.requierePrimeraCategoria === 'organizacion') {
      if (estado === 'califica') {
        estado = 'revisar';
        motivos.unshift(
          'La organización postula con personalidad jurídica, pero verifica que representantes legales y directiva no enfrenten inhabilidades en bases.',
        );
      }
    } else {
      estado = 'no_califica';
      motivos.unshift(mensajeAlimentos);
    }
  }

  if (perfil.tieneDeudasMorosas) {
    const mensajeMorosidad =
      'Bloqueo por morosidad: mantener deudas tributarias, laborales o previsionales impagas inhabilita la postulación y formalización en SERCOTEC y CORFO.';
    if (fondo.institucion === 'SERCOTEC' || fondo.institucion === 'CORFO') {
      alertas.unshift(mensajeMorosidad);
      estado = 'no_califica';
      motivos.unshift(mensajeMorosidad);
    } else if (estado === 'califica') {
      alertas.push(
        'Revisa en las bases vigentes si las deudas fiscales o rendiciones impagas afectan la admisibilidad.',
      );
    }
  }

  return {
    fondo,
    estado,
    motivos,
    alertas,
    aplicaBonusFemenino,
    montoMaxAplicableClp,
    cofinanciamientoAplicablePct,
  };
}

const TRAMOS_RSH_FONDOS: readonly TramoRsh[] = [40, 50, 60, 70, 80, 90, 100];

function normalizarPerfilPostulante(perfil: PerfilPostulante): PerfilPostulante {
  const tramoRshSeguro: TramoRsh = Number.isFinite(perfil.tramoRsh)
    ? (TRAMOS_RSH_FONDOS.find(
        (t) => t === Math.ceil(Math.min(100, Math.max(40, perfil.tramoRsh)) / 10) * 10,
      ) ?? 100)
    : 100;
  const antiguedadMeses = Number.isFinite(perfil.antiguedadMeses)
    ? Math.max(0, Math.round(perfil.antiguedadMeses))
    : 0;
  const ventasAnualesUF = Number.isFinite(perfil.ventasAnualesUF)
    ? Math.max(0, perfil.ventasAnualesUF)
    : 0;

  return {
    ...perfil,
    tramoRsh: tramoRshSeguro,
    antiguedadMeses,
    ventasAnualesUF,
  };
}

export function evaluarElegibilidadFondos(perfil: PerfilPostulante): ResultadoElegibilidadGeneral {
  const perfilSeguro = normalizarPerfilPostulante(perfil);
  const alertasGlobales: string[] = [];
  if (perfilSeguro.esDeudorAlimentos) {
    alertasGlobales.push(
      'Alerta de bloqueo (Ley 21.389): si figuras con inscripción vigente en el Registro Nacional de Deudores de Pensiones de Alimentos, SERCOTEC, CORFO y programas estatales rechazan la adjudicación o transferencia hasta regularizar la deuda.',
    );
  }
  if (perfilSeguro.tieneDeudasMorosas) {
    alertasGlobales.push(
      'Alerta de morosidad: las bases de SERCOTEC y CORFO exigen no registrar deudas laborales, previsionales ni tributarias impagas. Regulariza o pacta convenio ante SII, TGR y Previred antes de postular.',
    );
  }

  const evaluaciones = FONDOS_CONCURSABLES_2027.map((fondo) =>
    evaluarFondoIndividual(fondo, perfilSeguro),
  ).sort((a, b) => ORDEN_ESTADO[a.estado] - ORDEN_ESTADO[b.estado]);

  const resumen = evaluaciones.reduce(
    (acc, item) => {
      if (item.estado === 'califica') acc.califica += 1;
      else if (item.estado === 'revisar') acc.revisar += 1;
      else acc.noCalifica += 1;
      return acc;
    },
    { califica: 0, revisar: 0, noCalifica: 0 },
  );

  return {
    bloqueoGeneral: alertasGlobales.length > 0,
    alertasGlobales,
    evaluaciones,
    resumen,
  };
}

export function calcularCofinanciamientoFondo(
  input: CalculoCofinanciamientoInput,
): ResultadoCofinanciamiento {
  const fondo = getFondoBySlug(input.fondoSlug);
  if (!fondo) {
    throw new Error(`No encontramos un fondo concursable con el identificador "${input.fondoSlug}".`);
  }
  if (!Number.isFinite(input.montoSolicitadoClp) || input.montoSolicitadoClp < 0) {
    throw new Error('Ingresa un monto en pesos chilenos válido mayor o igual a cero.');
  }

  const tasaIvaPct = IVA.tasa;
  const porcentajeComprasAfectasIva = Number.isFinite(input.porcentajeComprasAfectasIva)
    ? Math.min(100, Math.max(0, input.porcentajeComprasAfectasIva as number))
    : 100;
  const aplicaBonusFemenino = Boolean(input.liderazgoFemenino && fondo.bonusLiderazgoFemenino);

  const topeSubsidio = aplicaBonusFemenino
    ? (fondo.bonusLiderazgoFemenino?.montoMaxClp ?? fondo.montoMaxClp)
    : fondo.montoMaxClp;

  const cofinanciamientoBasePct = aplicaBonusFemenino
    ? (fondo.bonusLiderazgoFemenino?.cofinanciamientoPct ?? fondo.cofinanciamientoMaxPct)
    : fondo.cofinanciamientoMaxPct;

  const aporteBasePct =
    fondo.modalidadAporte === 'porcentaje_proyecto'
      ? 100 - cofinanciamientoBasePct
      : fondo.aportePropioMinPct;

  const notas: string[] = [];

  // Caso especial: Garantía FOGAIN (no es subsidio en efectivo)
  if (fondo.esGarantia || fondo.modalidadAporte === 'garantia') {
    const montoCredito = Math.round(input.montoSolicitadoClp);
    notas.push(
      'FOGAIN no entrega dinero no reembolsable: actúa como aval parcial del Estado sobre el crédito que solicitas en tu banco o institución financiera.',
    );
    notas.push(
      'El porcentaje de cobertura, comisión y tasa de interés dependen del tamaño de tu empresa y de la evaluación crediticia de la institución financiera.',
    );
    return {
      fondo,
      esGarantiaCrediticia: true,
      subsidioEstatalClp: 0,
      subsidioTopeAplicadoClp: null,
      excedeTope: false,
      aplicaBonusFemenino: false,
      aportePropioPct: 0,
      cofinanciamientoEstatalPct: 0,
      aportePropioClp: 0,
      totalNetoProyectoClp: montoCredito,
      porcentajeComprasAfectasIva: 0,
      tasaIvaPct,
      ivaEstimadoClp: 0,
      desembolsoBolsilloClp: 0,
      totalBrutoProyectoClp: montoCredito,
      ivaRecuperableNota: 'No aplica cálculo de IVA de subsidio porque FOGAIN respalda deuda bancaria.',
      notas,
    };
  }

  const montoSolicitadoRedondeado = Math.round(input.montoSolicitadoClp);
  const excedeTope = topeSubsidio !== null && montoSolicitadoRedondeado > topeSubsidio;
  const subsidioEstatalClp =
    topeSubsidio !== null ? Math.min(montoSolicitadoRedondeado, topeSubsidio) : montoSolicitadoRedondeado;

  if (excedeTope && topeSubsidio !== null) {
    notas.push(
      `El monto ingresado supera el tope referencial del fondo (${formatCLP(topeSubsidio)}); el cálculo se ajustó al máximo financiable.`,
    );
  }
  if (aplicaBonusFemenino) {
    notas.push(
      `Se aplicó la bonificación por liderazgo femenino (${cofinanciamientoBasePct}% CORFO y tope de ${formatCLP(topeSubsidio ?? 0)}).`,
    );
  }

  let aportePropioPct = aporteBasePct;
  if (
    input.aportePropioPctPersonalizado !== undefined &&
    Number.isFinite(input.aportePropioPctPersonalizado)
  ) {
    const minValido = aporteBasePct;
    const maxValido = fondo.modalidadAporte === 'porcentaje_proyecto' ? 95 : 100;
    aportePropioPct = Math.min(maxValido, Math.max(minValido, input.aportePropioPctPersonalizado));
  }

  let aportePropioClp = 0;
  let totalNetoProyectoClp = subsidioEstatalClp;
  let cofinanciamientoEstatalPct = cofinanciamientoBasePct;

  if (fondo.modalidadAporte === 'sobre_subsidio') {
    // Regla SERCOTEC: aporte empresarial = % sobre el subsidio estatal; total neto = subsidio + aporte.
    aportePropioClp = Math.round(subsidioEstatalClp * (aportePropioPct / 100));
    totalNetoProyectoClp = subsidioEstatalClp + aportePropioClp;
    cofinanciamientoEstatalPct =
      totalNetoProyectoClp > 0
        ? Math.round((subsidioEstatalClp / totalNetoProyectoClp) * 1000) / 10
        : cofinanciamientoBasePct;
    notas.push(
      `En ${fondo.institucion}, el aporte empresarial se calcula sobre el subsidio neto (${aportePropioPct}% de ${formatCLP(subsidioEstatalClp)}).`,
    );
  } else if (fondo.modalidadAporte === 'porcentaje_proyecto') {
    // Regla CORFO: cofinanciamiento estatal cubre (100 - aportePropioPct)% del costo total neto del proyecto.
    cofinanciamientoEstatalPct = Math.round((100 - aportePropioPct) * 10) / 10;
    totalNetoProyectoClp =
      cofinanciamientoEstatalPct > 0
        ? Math.round(subsidioEstatalClp / (cofinanciamientoEstatalPct / 100))
        : subsidioEstatalClp;
    aportePropioClp = Math.max(0, totalNetoProyectoClp - subsidioEstatalClp);
    notas.push(
      `En ${fondo.institucion}, el porcentaje se aplica sobre el presupuesto total del proyecto: ${cofinanciamientoEstatalPct}% estatal y ${aportePropioPct}% aporte del beneficiario (revisa proporción pecuniaria vs valorizada en bases).`,
    );
  } else {
    // sin_aporte (FOSIS, Fondo Social, FNDR 8%)
    aportePropioClp = Math.round(subsidioEstatalClp * (aportePropioPct / 100));
    totalNetoProyectoClp = subsidioEstatalClp + aportePropioClp;
    cofinanciamientoEstatalPct =
      totalNetoProyectoClp > 0
        ? Math.round((subsidioEstatalClp / totalNetoProyectoClp) * 1000) / 10
        : 100;
    notas.push(
      'Este instrumento opera habitualmente con presupuesto bruto (IVA incluido) y sin aporte porcentual obligatorio en efectivo.',
    );
  }

  const baseAfectaIvaClp = Math.round(totalNetoProyectoClp * (porcentajeComprasAfectasIva / 100));
  const ivaEstimadoClp = fondo.cubreIva ? 0 : Math.round(baseAfectaIvaClp * (tasaIvaPct / 100));
  const desembolsoBolsilloClp = aportePropioClp + ivaEstimadoClp;
  const totalBrutoProyectoClp = totalNetoProyectoClp + ivaEstimadoClp;

  let ivaRecuperableNota = '';
  if (fondo.cubreIva) {
    ivaRecuperableNota =
      'El presupuesto del fondo considera montos brutos (IVA incluido); no corresponde pagar un 19% adicional sobre el subsidio.';
  } else if (input.esContribuyenteIva || fondo.requierePrimeraCategoria === 'si') {
    ivaRecuperableNota =
      'Deberás contar con liquidez para pagar el 19% de IVA al emitir las facturas, pero si tu empresa es contribuyente afecta en 1ª categoría podrás rebajarlo luego como crédito fiscal en el Formulario 29 (DL 825).';
  } else {
    ivaRecuperableNota =
      'Como el subsidio cubre valores netos, deberás pagar el 19% de IVA sobre todas las compras afectas. Si te formalizas en 1ª categoría afecto a IVA al ejecutar el fondo, el IVA de facturas de compra relacionadas con el giro podrá usarse como crédito fiscal en tu F29.';
  }

  if (!fondo.cubreIva && porcentajeComprasAfectasIva < 100) {
    notas.push(
      `IVA calculado sobre el ${porcentajeComprasAfectasIva}% del proyecto neto (${formatCLP(baseAfectaIvaClp)}), excluyendo partidas exentas como remuneraciones u honorarios.`,
    );
  }

  return {
    fondo,
    esGarantiaCrediticia: false,
    subsidioEstatalClp,
    subsidioTopeAplicadoClp: topeSubsidio,
    excedeTope,
    aplicaBonusFemenino,
    aportePropioPct,
    cofinanciamientoEstatalPct,
    aportePropioClp,
    totalNetoProyectoClp,
    porcentajeComprasAfectasIva,
    tasaIvaPct,
    ivaEstimadoClp,
    desembolsoBolsilloClp,
    totalBrutoProyectoClp,
    ivaRecuperableNota,
    notas,
  };
}

export function formatearResumenFondos(
  evaluacion: ResultadoElegibilidadGeneral,
  calculo?: ResultadoCofinanciamiento,
): string {
  const lineas: string[] = [
    'Resumen de Elegibilidad — Fondos Concursables Chile 2027 (CalculaChile)',
    `Resultados: ${evaluacion.resumen.califica} califica · ${evaluacion.resumen.revisar} por revisar · ${evaluacion.resumen.noCalifica} no califica`,
  ];

  if (evaluacion.alertasGlobales.length > 0) {
    lineas.push('', 'Alertas de bloqueo:');
    for (const alerta of evaluacion.alertasGlobales) {
      lineas.push(`- ${alerta}`);
    }
  }

  const calificados = evaluacion.evaluaciones.filter((item) => item.estado === 'califica');
  if (calificados.length > 0) {
    lineas.push('', 'Fondos donde calificas:');
    for (const item of calificados) {
      const monto =
        item.montoMaxAplicableClp !== null
          ? `hasta ${formatCLP(item.montoMaxAplicableClp)}`
          : item.fondo.montoReferencialTexto;
      lineas.push(`- ${item.fondo.nombre} (${item.fondo.institucion}): ${monto}`);
    }
  }

  if (calculo) {
    lineas.push(
      '',
      `Simulación de cofinanciamiento — ${calculo.fondo.nombre}:`,
      calculo.esGarantiaCrediticia
        ? `- Crédito referencial evaluado: ${formatCLP(calculo.totalNetoProyectoClp)} (garantía estatal, no subsidio directo)`
        : `- Subsidio estatal estimado: ${formatCLP(calculo.subsidioEstatalClp)}`,
    );
    if (!calculo.esGarantiaCrediticia) {
      lineas.push(
        `- Aporte propio mínimo (${calculo.aportePropioPct}%): ${formatCLP(calculo.aportePropioClp)}`,
        `- IVA estimado (${calculo.tasaIvaPct}%): ${formatCLP(calculo.ivaEstimadoClp)}`,
        `- Desembolso total de bolsillo estimado: ${formatCLP(calculo.desembolsoBolsilloClp)}`,
        `- Costo total bruto del proyecto: ${formatCLP(calculo.totalBrutoProyectoClp)}`,
      );
    }
  }

  lineas.push(
    '',
    'Referencia informativa basada en convocatorias vigentes. Verifica las bases 2027 en sercotec.cl, corfo.cl, fosis.gob.cl o fondos.gob.cl.',
  );

  return lineas.join('\n');
}
