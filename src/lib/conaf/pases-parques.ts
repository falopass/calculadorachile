// ============================================
// CONAF — Planificador de Pases Parques Nacionales (pasesparques.cl)
// + Verificador de requisitos y simulador salarial de Brigadistas Forestales
// Fuentes oficiales: conaf.cl, pasesparques.cl, empleospublicos.cl, bcn.cl
// ============================================

import { PARQUES_CONAF, buscarParqueConaf, type ParqueConaf } from '@/data/parques-conaf';
import { calculateHorasExtra } from '@/lib/calculations/horas-extra';
import { calculateSueldoLiquido } from '@/lib/calculations/sueldo-liquido';
import { AFP, HORAS_EXTRA, JORNADA_LEGAL } from '@/lib/values/constants';

export const REGLAS_PASES_PARQUES = {
  portalOficial: 'https://www.pasesparques.cl/',
  edadGratuidadNinosHasta: 12,
  edadGratuidadAdultoMayorDesde: 60,
  horasMinimasAnticipacionSencillito: 48,
  puntosSencillitoReferenciales: 3000,
  notaReajusteTarifas2027:
    'Las tarifas de acceso a las Áreas Silvestres Protegidas se reajustan anualmente por variación del IPC (con pausa técnica hacia fin de año y apertura del calendario 2027 desde diciembre de 2026). No se muestran precios proyectados no publicados: confirma el monto vigente exacto al emitir el pase en pasesparques.cl.',
} as const;

export type MedioPagoPasesParques = 'online' | 'sencillito_efectivo';

export interface PlanVisitaParqueInput {
  parqueSlug: string;
  /** Niños y niñas <= 12 años chilenos o residentes (gratis con ticket digital de cortesía). */
  ninosMenores12Nacionales: number;
  /** Adolescentes 13 a 17 años chilenos o residentes. */
  adolescentes13a17Nacionales: number;
  /** Adultos 18 a 59 años chilenos o residentes. */
  adultos18a59Nacionales: number;
  /** Adultos mayores >= 60 años chilenos o residentes (gratis con ticket digital de cortesía). */
  adultosMayores60Nacionales: number;
  /** Nacionales o residentes con credencial de discapacidad vigente. */
  personasDiscapacidadNacionales: number;
  /** Visitantes extranjeros no residentes (tarifa diferenciada). */
  visitantesExtranjeros: number;
  /** Visitantes extranjeros >= 60 años no residentes (NO exentos de tarifa general salvo norma del parque). */
  extranjerosMayores60?: number;
  medioPago: MedioPagoPasesParques;
  /** Horas de anticipación respecto a la fecha/hora de visita. */
  horasAnticipacion: number;
  llevaMascota: boolean;
  tieneReservaAlojamientoConcesionado: boolean;
  haraCircuitoLargoMacizoPaine?: boolean;
}

export interface AlertaVisitaParque {
  nivel: 'critica' | 'advertencia' | 'info';
  titulo: string;
  detalle: string;
}

export interface PlanVisitaParqueResult {
  parque: ParqueConaf;
  totalVisitantes: number;
  totalTicketsNominativosEmitir: number;
  boletosCortesiaObligatorios: number;
  detalleCortesia: {
    ninosMenores12Nacionales: number;
    adultosMayores60Nacionales: number;
  };
  boletosPagadosNacionales: number;
  detallePagadosNacionales: {
    adolescentes13a17Nacionales: number;
    adultos18a59Nacionales: number;
  };
  boletosDiscapacidadNacionales: number;
  boletosExtranjeros: number;
  detalleExtranjeros: {
    tarifaGeneral: number;
    mayores60NoExentos: number;
  };
  cumplePlazoSencillito: boolean;
  bloqueoMascotas: boolean;
  requiereRegistroComplementario: boolean;
  alertas: AlertaVisitaParque[];
  checklistObligatorio: string[];
  notaTarifas2027: string;
}

function enteroPositivo(valor: number): number {
  if (!Number.isFinite(valor) || valor < 0) return 0;
  return Math.floor(valor);
}

/**
 * Clasifica un grupo visitante para pasesparques.cl: determina cuántos tickets
 * digitales de cortesía (<=12 y >=60 años nacionales/residentes) y cuántos pagados
 * deben emitirse, valida el plazo de 48 horas para Sencillito y levanta alertas
 * críticas de normativa (mascotas Ley SBAP, QR sin señal, registro Macizo Paine).
 */
export function planificarVisitaParqueConaf(input: PlanVisitaParqueInput): PlanVisitaParqueResult {
  const parque = buscarParqueConaf(input.parqueSlug);

  const ninos = enteroPositivo(input.ninosMenores12Nacionales);
  const adolescentes = enteroPositivo(input.adolescentes13a17Nacionales);
  const adultos = enteroPositivo(input.adultos18a59Nacionales);
  const mayores60 = enteroPositivo(input.adultosMayores60Nacionales);
  const discapacidad = enteroPositivo(input.personasDiscapacidadNacionales);
  const extranjerosGenerales = enteroPositivo(input.visitantesExtranjeros);
  const extranjerosMayores60 = enteroPositivo(input.extranjerosMayores60 ?? 0);
  const boletosExtranjeros = extranjerosGenerales + extranjerosMayores60;

  const boletosCortesiaObligatorios = ninos + mayores60;
  const boletosPagadosNacionales = adolescentes + adultos;
  const totalVisitantes =
    boletosCortesiaObligatorios + boletosPagadosNacionales + discapacidad + boletosExtranjeros;
  const totalTicketsNominativosEmitir = totalVisitantes;

  const horasAnticipacion = Number.isFinite(input.horasAnticipacion)
    ? Math.max(0, input.horasAnticipacion)
    : 0;
  const cumplePlazoSencillito =
    input.medioPago !== 'sencillito_efectivo' ||
    horasAnticipacion >= REGLAS_PASES_PARQUES.horasMinimasAnticipacionSencillito;

  const bloqueoMascotas = Boolean(input.llevaMascota);
  const requiereRegistroComplementario =
    parque.requiereRegistroComplementario && Boolean(input.haraCircuitoLargoMacizoPaine);

  const alertas: AlertaVisitaParque[] = [];

  if (bloqueoMascotas) {
    alertas.push({
      nivel: 'critica',
      titulo: 'Ingreso estrictamente prohibido con mascotas (Ley SBAP)',
      detalle:
        'CONAF prohíbe el ingreso de perros, gatos y cualquier mascota a las Áreas Silvestres Protegidas del Estado para evitar contagios y ataques a fauna nativa. Si acudes con mascota se te negará la entrada en portería.',
    });
  }

  if (!cumplePlazoSencillito) {
    alertas.push({
      nivel: 'critica',
      titulo: 'Pago en efectivo vía Sencillito exige al menos 48 horas de anticipación',
      detalle: `Indicaste ${horasAnticipacion} horas antes de la visita. Para pagar en efectivo en los más de 3.000 puntos Sencillito debes emitir y pagar con mínimo 48 horas de anticipación; de lo contrario usa pago online con tarjeta o transferencia en pasesparques.cl.`,
    });
  }

  if (requiereRegistroComplementario) {
    alertas.push({
      nivel: 'advertencia',
      titulo: 'Registro complementario obligatorio para circuito Macizo Paine ("La O")',
      detalle:
        'Además del pase de ingreso en pasesparques.cl, los circuitos largos de Torres del Paine requieren registro complementario y acreditación de reservas de campamentos o refugios habilitados.',
    });
  }

  if (boletosCortesiaObligatorios > 0) {
    alertas.push({
      nivel: 'info',
      titulo: `Emite ${boletosCortesiaObligatorios} ticket(s) digital(es) de cortesía igualmente`,
      detalle:
        'Niños y niñas hasta 12 años y adultos mayores desde 60 años (chilenos o residentes) ingresan gratis, pero DEBEN emitir su entrada nominativa a costo $0 en pasesparques.cl para contar dentro del aforo diario.',
    });
  }

  if (extranjerosMayores60 > 0) {
    alertas.push({
      nivel: 'info',
      titulo: `Extranjeros de 60+ años (${extranjerosMayores60}): sin gratuidad general`,
      detalle:
        'La gratuidad para personas mayores desde 60 años aplica solo a chilenos y extranjeros con residencia legal en Chile (RUN/cédula). Los visitantes extranjeros de 60+ años pagan tarifa general extranjera, salvo norma específica del parque en pasesparques.cl.',
    });
  }

  if (input.tieneReservaAlojamientoConcesionado) {
    alertas.push({
      nivel: 'info',
      titulo: 'Reserva concesionada al interior asegura disponibilidad de entrada',
      detalle:
        'Lleva el comprobante de tu reserva de camping, refugio o alojamiento concesionado junto con el pase nominativo y el documento de identidad.',
    });
  }

  if (totalVisitantes === 0) {
    alertas.push({
      nivel: 'advertencia',
      titulo: 'Ingresa al menos un visitante para armar el plan',
      detalle: 'Agrega integrantes del grupo para calcular la distribución de tickets nominativos.',
    });
  }

  const checklistObligatorio: string[] = [
    totalTicketsNominativosEmitir > 0
      ? `Emitir ${totalTicketsNominativosEmitir} entrada(s) nominativa(s) en pasesparques.cl con RUT o pasaporte exacto de cada visitante.`
      : 'Agregar al menos un integrante al grupo para determinar las entradas nominativas a emitir en pasesparques.cl.',
    'Descargar el archivo PDF o captura del código QR en el celular antes de salir: en la mayoría de los parques no hay señal móvil en portería.',
    'Portar cédula de identidad o pasaporte físico para validar gratuidad por edad (<= 12 o >= 60 años nacionales/residentes) o categoría extranjera.',
    ...(boletosExtranjeros > 0
      ? [
          'Seleccionar visitantes nacionales/residentes y visitantes extranjeros por separado en el carro de pasesparques.cl (extranjeros 60+ pagan tarifa general salvo norma específica del parque).',
        ]
      : []),
    ...(discapacidad > 0
      ? [
          'Llevar credencial o certificado vigente de discapacidad (Registro Nacional de la Discapacidad) para acreditar tarifa preferente/gratuita.',
        ]
      : []),
    ...(input.medioPago === 'sencillito_efectivo'
      ? [
          'Pagar el cupón en efectivo en un punto Sencillito con al menos 48 horas de anticipación y verificar la llegada del correo con el QR.',
        ]
      : [
          'Confirmar el correo de respaldo con el código QR inmediatamente después de pagar online con tarjeta o transferencia.',
        ]),
    'Dejar mascotas en casa o en hospedaje externo autorizado (cero excepciones por normativa de conservación).',
    'Revisar en pasesparques.cl y conaf.cl el valor vigente IPC 2027 y posibles cierres preventivos por clima o riesgo de incendios.',
  ];

  return {
    parque,
    totalVisitantes,
    totalTicketsNominativosEmitir,
    boletosCortesiaObligatorios,
    detalleCortesia: {
      ninosMenores12Nacionales: ninos,
      adultosMayores60Nacionales: mayores60,
    },
    boletosPagadosNacionales,
    detallePagadosNacionales: {
      adolescentes13a17Nacionales: adolescentes,
      adultos18a59Nacionales: adultos,
    },
    boletosDiscapacidadNacionales: discapacidad,
    boletosExtranjeros,
    detalleExtranjeros: {
      tarifaGeneral: extranjerosGenerales,
      mayores60NoExentos: extranjerosMayores60,
    },
    cumplePlazoSencillito,
    bloqueoMascotas,
    requiereRegistroComplementario,
    alertas,
    checklistObligatorio,
    notaTarifas2027: REGLAS_PASES_PARQUES.notaReajusteTarifas2027,
  };
}

// ============================================
// Brigadistas Forestales CONAF — Verificador y Simulador
// ============================================

export type CargoBrigadistaId = 'brigadista' | 'jefe_cuadrilla' | 'jefe_brigada';

export interface CargoBrigadistaConaf {
  id: CargoBrigadistaId;
  nombre: string;
  sueldoBaseMinRefCLP: number;
  sueldoBaseMaxRefCLP: number;
  sueldoBaseSugeridoCLP: number;
  rangoTexto: string;
  descripcion: string;
}

export const CARGOS_BRIGADISTA_CONAF: readonly CargoBrigadistaConaf[] = [
  {
    id: 'brigadista',
    nombre: 'Brigadista Forestal (base)',
    sueldoBaseMinRefCLP: 500_000,
    sueldoBaseMaxRefCLP: 600_000,
    sueldoBaseSugeridoCLP: 550_000,
    rangoTexto: '$500.000 – $600.000 bruto base referencial',
    descripcion:
      'Combate directo e indirecto de incendios forestales, construcción de cortafuegos y liquidación de focos en brigadas terrestres o helitransportadas.',
  },
  {
    id: 'jefe_cuadrilla',
    nombre: 'Jefe/a de Cuadrilla',
    sueldoBaseMinRefCLP: 650_000,
    sueldoBaseMaxRefCLP: 690_000,
    sueldoBaseSugeridoCLP: 670_000,
    rangoTexto: '~$670.000 bruto base referencial',
    descripcion:
      'Conducción operativa en línea de fuego de una cuadrilla de brigadistas, control de seguridad en terreno y coordinación táctica.',
  },
  {
    id: 'jefe_brigada',
    nombre: 'Jefe/a de Brigada',
    sueldoBaseMinRefCLP: 750_000,
    sueldoBaseMaxRefCLP: 780_000,
    sueldoBaseSugeridoCLP: 765_000,
    rangoTexto: '$750.000 – $780.000+ bruto base referencial',
    descripcion:
      'Mando integral de la brigada, gestión de recursos, despliegue ante emergencias regionales y enlace con la central de operaciones CONAF.',
  },
];

export function obtenerCargoBrigadista(id: CargoBrigadistaId): CargoBrigadistaConaf {
  return CARGOS_BRIGADISTA_CONAF.find((c) => c.id === id) ?? CARGOS_BRIGADISTA_CONAF[0];
}

export interface EvaluacionPostulacionBrigadistaInput {
  edad: number;
  octavoBasicoRendido: boolean;
  saludFisicaCompatible: boolean;
  sinInhabilidadesNiDestituciones: boolean;
  disponibilidadTurnosEmergencia: boolean;
}

export interface EvaluacionPostulacionBrigadistaResult {
  habilitadoReferencial: boolean;
  requisitosCumplidos: string[];
  requisitosFaltantes: string[];
  observaciones: string[];
  canalesOficiales: readonly { label: string; url: string }[];
}

/**
 * Evalúa si un postulante cumple los requisitos generales de ingreso a las
 * convocatorias nacionales de Brigadistas Forestales CONAF (Atacama a Magallanes).
 */
export function evaluarPostulacionBrigadistaConaf(
  input: EvaluacionPostulacionBrigadistaInput,
): EvaluacionPostulacionBrigadistaResult {
  const edad = Number.isFinite(input.edad) ? Math.floor(input.edad) : 0;
  const requisitosCumplidos: string[] = [];
  const requisitosFaltantes: string[] = [];

  if (edad >= 18) {
    requisitosCumplidos.push(`Edad habilitante cumplida (${edad} años; mínimo 18 años).`);
  } else {
    requisitosFaltantes.push('Debes tener al menos 18 años cumplidos al momento de postular.');
  }

  if (input.octavoBasicoRendido) {
    requisitosCumplidos.push('Escolaridad mínima acreditable (8° año básico rendido o superior).');
  } else {
    requisitosFaltantes.push('Se exige mínimo 8° año básico rendido y certificado.');
  }

  if (input.saludFisicaCompatible) {
    requisitosCumplidos.push(
      'Condición física y salud compatible con trabajo de alta exigencia en emergencias.',
    );
  } else {
    requisitosFaltantes.push(
      'Debes contar con salud compatible: vértigo severo, epilepsia, dolencias cardíacas o respiratorias crónicas invalidantes o problemas graves de movilidad impiden la habilitación médica.',
    );
  }

  if (input.sinInhabilidadesNiDestituciones) {
    requisitosCumplidos.push('Sin inhabilidades legales ni destituciones previas del servicio público.');
  } else {
    requisitosFaltantes.push(
      'No puedes registrar inhabilidades para cargos públicos ni destituciones disciplinarias vigentes.',
    );
  }

  const observaciones: string[] = [
    'La selección real incluye evaluaciones médicas, pruebas físicas de terreno (resistencia y carga) y entrevistas organizadas por cada dirección regional de CONAF.',
    'Las bases de cada llamado (Atacama a Magallanes) pueden solicitar experiencia previa o licencias específicas para cargos de Jefe de Cuadrilla o Jefe de Brigada.',
  ];

  if (!input.disponibilidadTurnosEmergencia) {
    observaciones.push(
      'Ten presente que la temporada de incendios exige turnos rotativos, acuartelamiento y horas extraordinarias según contingencia.',
    );
  }

  return {
    habilitadoReferencial: requisitosFaltantes.length === 0,
    requisitosCumplidos,
    requisitosFaltantes,
    observaciones,
    canalesOficiales: [
      { label: 'CONAF · Postulación Brigadistas Forestales', url: 'https://www.conaf.cl/' },
      { label: 'Portal Empleos Públicos', url: 'https://www.empleospublicos.cl/' },
    ],
  };
}

export interface SimuladorSueldoBrigadistaInput {
  cargo: CargoBrigadistaId;
  sueldoBaseCLP?: number;
  horasExtraMes: number;
  jornadaSemanal?: 40 | 42 | 44 | 45;
  bonosTurnosOtrosCLP?: number;
  afp?: keyof typeof AFP;
  saludTipo?: 'fonasa' | 'isapre';
  isaprePlanUF?: number;
}

export interface SimuladorSueldoBrigadistaResult {
  cargo: CargoBrigadistaConaf;
  sueldoBaseCLP: number;
  jornadaSemanal: number;
  horasExtraMes: number;
  recargoHorasExtraPct: number;
  valorHoraOrdinariaCLP: number;
  valorHoraExtraCLP: number;
  montoHorasExtraCLP: number;
  bonosTurnosOtrosCLP: number;
  brutoMensualEstimadoCLP: number;
  descuentos: {
    afpCLP: number;
    saludCLP: number;
    impuestoUnicoCLP: number;
    totalDescuentosCLP: number;
  };
  liquidoMensualEstimadoCLP: number;
  notaReferencial: string;
}

/**
 * Simula la remuneración mensual estimada de un brigadista forestal CONAF
 * combinando el sueldo base referencial del cargo, horas extraordinarias con
 * recargo legal mínimo del 50% (fórmula oficial Dirección del Trabajo) y
 * descuentos previsionales estimados (contrato de temporada / plazo fijo).
 */
export function simularSueldoBrigadistaConaf(
  input: SimuladorSueldoBrigadistaInput,
): SimuladorSueldoBrigadistaResult {
  const cargo = obtenerCargoBrigadista(input.cargo);
  const sueldoBaseCLP = Math.round(
    typeof input.sueldoBaseCLP === 'number' &&
      Number.isFinite(input.sueldoBaseCLP) &&
      input.sueldoBaseCLP > 0
      ? input.sueldoBaseCLP
      : cargo.sueldoBaseSugeridoCLP,
  );
  const horasExtraMes = Number.isFinite(input.horasExtraMes)
    ? Math.max(0, Math.min(200, input.horasExtraMes))
    : 0;
  const jornadaSemanal = input.jornadaSemanal ?? (JORNADA_LEGAL.actual as 40 | 42 | 44 | 45);
  const bonosTurnosOtrosCLP =
    typeof input.bonosTurnosOtrosCLP === 'number' &&
    Number.isFinite(input.bonosTurnosOtrosCLP) &&
    input.bonosTurnosOtrosCLP > 0
      ? Math.round(input.bonosTurnosOtrosCLP)
      : 0;

  const he = calculateHorasExtra({
    sueldoBruto: sueldoBaseCLP,
    horasExtra: horasExtraMes,
    jornadaSemanal,
    recargoPersonalizado: HORAS_EXTRA.recargo_normal,
  });

  const brutoMensualEstimadoCLP = sueldoBaseCLP + he.totalHorasExtra + bonosTurnosOtrosCLP;

  const isaprePlanUF =
    typeof input.isaprePlanUF === 'number' &&
    Number.isFinite(input.isaprePlanUF) &&
    input.isaprePlanUF > 0
      ? input.isaprePlanUF
      : 0;

  // Contratación de temporada / plazo fijo bajo Código del Trabajo: el trabajador
  // no paga 0,6% de seguro de cesantía (lo aporta íntegro el empleador).
  const liq = calculateSueldoLiquido({
    sueldoBruto: brutoMensualEstimadoCLP,
    afp: input.afp && AFP[input.afp] ? input.afp : 'uno',
    saludTipo: input.saludTipo === 'isapre' ? 'isapre' : 'fonasa',
    isapreMonto: input.saludTipo === 'isapre' ? isaprePlanUF : 0,
    contratoIndefinido: false,
  });

  const afpCLP = Math.round(liq.descuentos.afp);
  const saludCLP = Math.round(liq.descuentos.salud);
  const impuestoUnicoCLP = Math.round(liq.descuentos.impuesto);
  const totalDescuentosCLP = afpCLP + saludCLP + impuestoUnicoCLP;
  const liquidoMensualEstimadoCLP = Math.max(0, brutoMensualEstimadoCLP - totalDescuentosCLP);

  return {
    cargo,
    sueldoBaseCLP,
    jornadaSemanal,
    horasExtraMes,
    recargoHorasExtraPct: he.recargo,
    valorHoraOrdinariaCLP: he.valorHoraNormal,
    valorHoraExtraCLP: he.valorHoraExtra,
    montoHorasExtraCLP: he.totalHorasExtra,
    bonosTurnosOtrosCLP,
    brutoMensualEstimadoCLP,
    descuentos: {
      afpCLP,
      saludCLP,
      impuestoUnicoCLP,
      totalDescuentosCLP,
    },
    liquidoMensualEstimadoCLP,
    notaReferencial:
      'Estimación referencial con sueldo base publicado en convocatorias recientes y recargo mínimo legal del 50% por hora extraordinaria (DT). El monto definitivo depende de la región, zona extrema, viáticos y horas de combate efectivas fijadas en el contrato CONAF.',
  };
}

export { PARQUES_CONAF };
