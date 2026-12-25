// ============================================
// Simulador Integral de Becas del Estado, FUAS, JUNAEB, ANID y Créditos 2027
// ----------------------------------------------
// Funciones puras y deterministas (sin efectos secundarios).
// Los montos legales en UTM usan `UTM.valor` desde `@/lib/values/constants`.
// ============================================

import {
  BECAS_ESTADO_2027,
  type BecaEstado2027,
  type OrganismoBeca,
} from '@/data/becas-estado-2027';
import { formatCLP } from '@/lib/formatters';
import { UTM } from '@/lib/values/constants';

export type NivelEducacionalBecas =
  | 'basica'
  | 'media'
  | 'pregrado_universidad'
  | 'pregrado_ip_cft'
  | 'magister'
  | 'doctorado';

export type TramoRshBecas = 40 | 50 | 60 | 70 | 80 | 90 | 100;

export type EstadoCalificacionBeca = 'califica' | 'revisar' | 'no_califica';

export const CONSTANTES_BECAS_2027 = {
  bpr: {
    mediaUtm: 6.2,
    superiorUtm: 12.4,
    cuotasMax: 10,
    promedioMediaMin: 6.0,
    promedioSuperiorMin: 5.0,
    paesMinUniversidad: 485,
    rshPostulacionMax: 40,
    /** Renovación: 40% para becados desde 2023; 70% para becados hasta 2022 (Res. Ex. DN-03887/2026). */
    rshRenovacionMax: 40,
    rshRenovacionBecadosHasta2022Max: 70,
  },
  indigena: {
    basicaAnualClp: 100_550,
    basicaCuotas: 2,
    mediaAnualClp: 208_280,
    mediaCuotas: 2,
    superiorAnualClp: 654_600,
    superiorCuotasMax: 10,
    rshPostulacionMax: 60,
    rshRenovacionMax: 70,
    rshRapaNuiMax: 80,
    promedioEscolarMin: 5.0,
    promedioSuperiorMin: 4.5,
  },
  bmes: {
    anualClp: 207_950,
    cuotas: 10,
  },
  practicaTp: {
    pagoUnicoClp: 65_000,
  },
  mineduc: {
    gratuidadRshMax: 60,
    becasArancelRshMax: 70,
    fscuRshMax: 80,
    fscuTasaRealPct: 2,
    fscuPagoIngresoPct: 5,
    caeTasaRealPct: 2,
    caePagoIngresoPct: 10,
    bjgmAnualReferencialClp: 1_150_000,
    bnmNemMin: 5.0,
  },
  anid: {
    saludAnualClp: 407_880,
    asignacionHijoPctMensual: 0.05,
    extensionPrePostnatalMesesMax: 6,
    magister: {
      manutencionBaseAnualClp: 5_883_360,
      arancelTopeAnualClp: 1_000_000,
      maxAnos: 2,
    },
    doctorado: {
      manutencionBaseAnualClp: 7_800_000,
      arancelTopeAnualClp: 2_700_000,
      gastosOperacionalesAnualClp: 2_678_000,
      gastosOperacionalesMaxAnos: 2,
      maxAnos: 4,
      extensionTesisMesesMax: 6,
    },
  },
} as const;

export interface PerfilBecas2027 {
  nivel: NivelEducacionalBecas;
  tramoRsh: TramoRshBecas;
  /** Promedio de notas (escala 1,0 a 7,0). */
  promedioNotas: number;
  /** Puntaje promedio PAES (CL + M1), 0 si aún no rinde o no aplica. */
  puntajePaes: number;
  acreditaConadi: boolean;
  esCruch: boolean;
  adscritaGratuidad: boolean;
  tieneBprMedia: boolean;
  postulaPedagogia: boolean;
  /** Campos opcionales para perfiles específicos JUNAEB. */
  esZonaAislada?: boolean;
  esRapaNui?: boolean;
  egresadoEmtpPractica?: boolean;
  esRenovanteBmes?: boolean;
  /** Override opcional para tests; por defecto usa `UTM.valor` desde `constants.ts`. */
  valorUtm?: number;
}

export interface EvaluacionBecaItem {
  slug: string;
  nombre: string;
  organismo: OrganismoBeca;
  rutaDetalle: string;
  estado: EstadoCalificacionBeca;
  montoEstimadoAnualClp: number | null;
  montoTexto: string;
  motivos: string[];
  alertas: string[];
}

export interface ResultadoSimuladorBecas2027 {
  perfil: PerfilBecas2027;
  valorUtmUsado: number;
  alertasGlobales: string[];
  evaluaciones: EvaluacionBecaItem[];
  resumen: {
    califica: number;
    revisar: number;
    noCalifica: number;
  };
}

export interface CalculoBecaAnidInput {
  tipo: 'magister' | 'doctorado';
  anosDuracion: number;
  numeroHijosMenores18: number;
  arancelAnualPrograma: number;
  /** Monto anual vigente según resolución ANID del año (opcional). */
  manutencionAnualVigente?: number;
  /** Reajuste % acumulado por IPC sobre la base original cuando no se ingresa monto vigente. */
  reajusteIpcPct?: number;
  /** Solo Doctorado Nacional: incluye gastos operacionales de tesis ($2.678.000/año hasta 2 años). */
  incluyeGastosOperacionales?: boolean;
  /** Cantidad de años de gastos operacionales en Doctorado (1 o 2). Por defecto min(2, ceil(anosDuracion)). */
  anosGastosOperacionales?: 1 | 2;
}

export interface ResultadoBecaAnid2027 {
  tipo: 'magister' | 'doctorado';
  anosDuracion: number;
  numeroHijosMenores18: number;
  arancelAnualProgramaClp: number;
  manutencionAnualBaseReferenciaClp: number;
  manutencionAnualClp: number;
  manutencionMensualClp: number;
  asignacionHijoMensualUnitariaClp: number;
  asignacionHijosMensualTotalClp: number;
  asignacionHijosAnualTotalClp: number;
  ingresoMensualTotalClp: number;
  coberturaSaludAnualClp: number;
  topeArancelAnualAnidClp: number;
  aporteArancelAnualAnidClp: number;
  brechaArancelAnualBolsilloClp: number;
  brechaArancelMensualReferencialClp: number;
  brechaArancelTotalProgramaClp: number;
  gastosOperacionalesAnualClp: number;
  anosGastosOperacionalesAplicados: number;
  gastosOperacionalesTotalClp: number;
  totalBeneficioEstatalAnualBaseClp: number;
  totalBeneficioEstatalProgramaClp: number;
  usaBaseOriginalSinReajuste: boolean;
  notas: string[];
}

export interface EquivalenciaBprUtm {
  valorUtm: number;
  mediaUtm: number;
  mediaAnualClp: number;
  mediaCuotaMensual10Clp: number;
  superiorUtm: number;
  superiorAnualClp: number;
  superiorCuotaMensual10Clp: number;
}

export interface CalculoBrechaArancelInput {
  arancelRealAnual: number;
  arancelReferenciaAnual: number;
  matriculaAnual: number;
  modalidad: 'gratuidad' | 'arancel_referencia' | 'monto_fijo' | 'fscu';
  montoFijoAnualClp?: number;
  porcentajeCoberturaFscu?: number;
}

export interface ResultadoBrechaArancel {
  coberturaArancelAnualClp: number;
  coberturaMatriculaClp: number;
  brechaArancelAnualClp: number;
  copagoTotalAnualClp: number;
  copagoMensual10CuotasClp: number;
  nota: string;
}

const ORDEN_ESTADO: Readonly<Record<EstadoCalificacionBeca, number>> = {
  califica: 0,
  revisar: 1,
  no_califica: 2,
};

export function calcularEquivalenciaBprUtm(valorUtm: number = UTM.valor): EquivalenciaBprUtm {
  const utmSegura = Number.isFinite(valorUtm) && valorUtm > 0 ? valorUtm : UTM.valor;
  const mediaAnualClp = Math.round(CONSTANTES_BECAS_2027.bpr.mediaUtm * utmSegura);
  const superiorAnualClp = Math.round(CONSTANTES_BECAS_2027.bpr.superiorUtm * utmSegura);
  return {
    valorUtm: utmSegura,
    mediaUtm: CONSTANTES_BECAS_2027.bpr.mediaUtm,
    mediaAnualClp,
    mediaCuotaMensual10Clp: Math.round(mediaAnualClp / CONSTANTES_BECAS_2027.bpr.cuotasMax),
    superiorUtm: CONSTANTES_BECAS_2027.bpr.superiorUtm,
    superiorAnualClp,
    superiorCuotaMensual10Clp: Math.round(superiorAnualClp / CONSTANTES_BECAS_2027.bpr.cuotasMax),
  };
}

export function calcularBrechaArancelBeca(
  input: CalculoBrechaArancelInput,
): ResultadoBrechaArancel {
  const seguro = (n: number | undefined, fallback = 0) =>
    n !== undefined && Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;

  const real = seguro(input.arancelRealAnual);
  const ref = seguro(input.arancelReferenciaAnual);
  const matricula = seguro(input.matriculaAnual);

  if (input.modalidad === 'gratuidad') {
    return {
      coberturaArancelAnualClp: real,
      coberturaMatriculaClp: matricula,
      brechaArancelAnualClp: 0,
      copagoTotalAnualClp: 0,
      copagoMensual10CuotasClp: 0,
      nota: 'Dentro de la duración formal y en institución adscrita/elegible no pagas matrícula ni brecha de arancel.',
    };
  }

  let coberturaArancel = 0;
  let nota = '';

  if (input.modalidad === 'arancel_referencia') {
    coberturaArancel = Math.min(real, ref);
    nota =
      'Cubre hasta el 100% del arancel de referencia Mineduc; la matrícula y la diferencia sobre el arancel real se pagan aparte o con beca interna/crédito.';
  } else if (input.modalidad === 'monto_fijo') {
    const tope =
      input.montoFijoAnualClp !== undefined && Number.isFinite(input.montoFijoAnualClp)
        ? Math.max(0, Math.round(input.montoFijoAnualClp))
        : CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp;
    coberturaArancel = Math.min(real, tope);
    nota =
      'Aporte anual fijo directo al arancel (no cubre matrícula). El saldo restante puede financiarse con recursos propios, beca interna o crédito.';
  } else {
    const pctBruto =
      input.porcentajeCoberturaFscu !== undefined && Number.isFinite(input.porcentajeCoberturaFscu)
        ? input.porcentajeCoberturaFscu
        : 100;
    const pct = Math.min(100, Math.max(50, pctBruto));
    const topeFscu = Math.round((ref * pct) / 100);
    coberturaArancel = Math.min(real, topeFscu);
    nota =
      `El Fondo Solidario (FSCU) financia entre 50% y 100% del arancel de referencia (${pct}% simulado) en universidades CRUCH, con tasa real 2% y pago del 5% de ingresos.`;
  }

  const brechaArancelAnualClp = Math.max(0, real - coberturaArancel);
  const copagoTotalAnualClp = brechaArancelAnualClp + matricula;

  return {
    coberturaArancelAnualClp: coberturaArancel,
    coberturaMatriculaClp: 0,
    brechaArancelAnualClp,
    copagoTotalAnualClp,
    copagoMensual10CuotasClp: Math.round(copagoTotalAnualClp / 10),
    nota,
  };
}

function esPregrado(nivel: NivelEducacionalBecas): boolean {
  return nivel === 'pregrado_universidad' || nivel === 'pregrado_ip_cft';
}

function evaluarBecaIndividual(
  beca: BecaEstado2027,
  perfil: PerfilBecas2027,
  valorUtm: number,
): EvaluacionBecaItem {
  const motivos: string[] = [];
  const alertas: string[] = [];
  const base = {
    slug: beca.slug,
    nombre: beca.nombreCorto,
    organismo: beca.organismo,
    rutaDetalle: `/becas-2027/${beca.slug}`,
  };

  const bprClp = calcularEquivalenciaBprUtm(valorUtm);

  switch (beca.slug) {
    case 'beca-presidente-de-la-republica': {
      if (perfil.nivel === 'media') {
        const cumpleRsh = perfil.tramoRsh <= CONSTANTES_BECAS_2027.bpr.rshPostulacionMax;
        const cumpleNotas = perfil.promedioNotas >= CONSTANTES_BECAS_2027.bpr.promedioMediaMin;
        if (cumpleRsh && cumpleNotas) {
          motivos.push(
            `Cumples RSH ≤ 40% (${perfil.tramoRsh}%) y promedio ≥ 6,0 (${perfil.promedioNotas.toFixed(1).replace('.', ',')}) para postular en Enseñanza Media.`,
          );
          alertas.push('Ventana JUNAEB 2027 abierta del 1 dic 2026 al 29 ene 2027 (12:00 h).');
          return {
            ...base,
            estado: 'califica',
            montoEstimadoAnualClp: bprClp.mediaAnualClp,
            montoTexto: `${formatCLP(bprClp.mediaAnualClp)}/año (6,2 UTM · ~${formatCLP(bprClp.mediaCuotaMensual10Clp)}/cuota)`,
            motivos,
            alertas,
          };
        }
        if (!cumpleRsh) {
          motivos.push(`Tu tramo RSH (${perfil.tramoRsh}%) supera el máximo del 40% exigido para postular en Media.`);
        }
        if (!cumpleNotas) {
          motivos.push(`Tu promedio (${perfil.promedioNotas.toFixed(1).replace('.', ',')}) es inferior al mínimo de 6,0 exigido en Media.`);
        }
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: bprClp.mediaAnualClp,
          montoTexto: `${formatCLP(bprClp.mediaAnualClp)}/año (6,2 UTM)`,
          motivos,
          alertas,
        };
      }

      if (esPregrado(perfil.nivel)) {
        alertas.push(
          'SOLO RENOVACIÓN EN EDUCACIÓN SUPERIOR: no existen postulaciones nuevas para quienes no tuvieron la BPR en Enseñanza Media.',
        );
        if (!perfil.tieneBprMedia) {
          motivos.push('Indicas no haber sido beneficiario de la BPR en Enseñanza Media; en Educación Superior solo opera renovación.');
          return {
            ...base,
            estado: 'no_califica',
            montoEstimadoAnualClp: bprClp.superiorAnualClp,
            montoTexto: `${formatCLP(bprClp.superiorAnualClp)}/año (12,4 UTM · solo renovación)`,
            motivos,
            alertas,
          };
        }

        const cumpleNotaSup = perfil.promedioNotas >= CONSTANTES_BECAS_2027.bpr.promedioSuperiorMin;
        if (!cumpleNotaSup) {
          motivos.push(`El promedio ingresado (${perfil.promedioNotas.toFixed(1).replace('.', ',')}) es menor al mínimo de 5,0 requerido para renovar en Educación Superior.`);
          return {
            ...base,
            estado: 'no_califica',
            montoEstimadoAnualClp: bprClp.superiorAnualClp,
            montoTexto: `${formatCLP(bprClp.superiorAnualClp)}/año (12,4 UTM)`,
            motivos,
            alertas,
          };
        }

        if (perfil.tramoRsh > CONSTANTES_BECAS_2027.bpr.rshRenovacionBecadosHasta2022Max) {
          motivos.push(`Tu tramo RSH (${perfil.tramoRsh}%) supera el máximo para renovar la BPR: 40% si te becaron desde 2023 o 70% si te becaron hasta 2022.`);
          return {
            ...base,
            estado: 'no_califica',
            montoEstimadoAnualClp: bprClp.superiorAnualClp,
            montoTexto: `${formatCLP(bprClp.superiorAnualClp)}/año (12,4 UTM)`,
            motivos,
            alertas,
          };
        }

        if (perfil.nivel === 'pregrado_universidad') {
          if (perfil.puntajePaes > 0 && perfil.puntajePaes < CONSTANTES_BECAS_2027.bpr.paesMinUniversidad) {
            motivos.push(
              `Al ingresar a carreras universitarias se exige puntaje PAES promedio ≥ 485 (CL + M1); ingresaste ${perfil.puntajePaes}.`,
            );
            return {
              ...base,
              estado: 'no_califica',
              montoEstimadoAnualClp: bprClp.superiorAnualClp,
              montoTexto: `${formatCLP(bprClp.superiorAnualClp)}/año (12,4 UTM)`,
              motivos,
              alertas,
            };
          }
          if (perfil.puntajePaes === 0) {
            motivos.push('Mantienes BPR de Media y nota ≥ 5,0; verifica cumplir PAES promedio ≥ 485 (CL + M1) si ingresas por primera vez a universidad.');
            return {
              ...base,
              estado: 'revisar',
              montoEstimadoAnualClp: bprClp.superiorAnualClp,
              montoTexto: `${formatCLP(bprClp.superiorAnualClp)}/año (12,4 UTM · ~${formatCLP(bprClp.superiorCuotaMensual10Clp)}/cuota)`,
              motivos,
              alertas,
            };
          }
        }

        if (perfil.tramoRsh > CONSTANTES_BECAS_2027.bpr.rshRenovacionMax) {
          motivos.push(`Con tu tramo RSH (${perfil.tramoRsh}%) solo puedes renovar si te becaron hasta 2022 (tope 70%). Si te becaron desde 2023, el tope es 40%.`);
          return {
            ...base,
            estado: 'revisar',
            montoEstimadoAnualClp: bprClp.superiorAnualClp,
            montoTexto: `${formatCLP(bprClp.superiorAnualClp)}/año (12,4 UTM · ~${formatCLP(bprClp.superiorCuotaMensual10Clp)}/cuota)`,
            motivos,
            alertas,
          };
        }

        motivos.push('Cumples los criterios de renovación de BPR en Educación Superior (becario de Media y rendimiento vigente).');
        return {
          ...base,
          estado: 'califica',
          montoEstimadoAnualClp: bprClp.superiorAnualClp,
          montoTexto: `${formatCLP(bprClp.superiorAnualClp)}/año (12,4 UTM · ~${formatCLP(bprClp.superiorCuotaMensual10Clp)}/cuota)`,
          motivos,
          alertas,
        };
      }

      motivos.push('La BPR aplica a Enseñanza Media (postulación/renovación) y pregrado en Educación Superior (solo renovación).');
      return {
        ...base,
        estado: 'no_califica',
        montoEstimadoAnualClp: null,
        montoTexto: 'No aplica a este nivel',
        motivos,
        alertas,
      };
    }

    case 'beca-indigena-junaeb': {
      if (perfil.nivel === 'magister' || perfil.nivel === 'doctorado') {
        motivos.push('La Beca Indígena JUNAEB cubre Educación Básica (5°–8°), Media y pregrado en Educación Superior, no postgrado.');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'Solo Básica, Media y Pregrado',
          motivos,
          alertas,
        };
      }

      const esSup = esPregrado(perfil.nivel);
      const montoClp =
        perfil.nivel === 'basica'
          ? CONSTANTES_BECAS_2027.indigena.basicaAnualClp
          : perfil.nivel === 'media'
            ? CONSTANTES_BECAS_2027.indigena.mediaAnualClp
            : CONSTANTES_BECAS_2027.indigena.superiorAnualClp;
      const cuotasTexto = esSup ? 'hasta 10 cuotas' : '2 cuotas';

      if (!perfil.acreditaConadi) {
        motivos.push('Requiere Certificado de Acreditación de Calidad Indígena emitido por CONADI.');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: montoClp,
          montoTexto: `${formatCLP(montoClp)}/año (${cuotasTexto})`,
          motivos,
          alertas,
        };
      }

      const notaMin = esSup
        ? CONSTANTES_BECAS_2027.indigena.promedioSuperiorMin
        : CONSTANTES_BECAS_2027.indigena.promedioEscolarMin;
      const rshMaxPost = perfil.esRapaNui
        ? CONSTANTES_BECAS_2027.indigena.rshRapaNuiMax
        : CONSTANTES_BECAS_2027.indigena.rshPostulacionMax;

      if (perfil.promedioNotas < notaMin) {
        motivos.push(
          `El promedio ingresado (${perfil.promedioNotas.toFixed(1).replace('.', ',')}) es menor al mínimo de ${notaMin.toFixed(1).replace('.', ',')} para este nivel.`,
        );
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: montoClp,
          montoTexto: `${formatCLP(montoClp)}/año (${cuotasTexto})`,
          motivos,
          alertas,
        };
      }

      if (perfil.tramoRsh <= rshMaxPost) {
        motivos.push(
          `Acreditas calidad indígena CONADI, promedio ≥ ${notaMin.toFixed(1).replace('.', ',')} y RSH ≤ ${rshMaxPost}%.`,
        );
        if (perfil.nivel === 'basica') {
          alertas.push('En Básica rige desde 5° a 8° básico (desde 1° básico solo para pueblos Yagán y Kawésqar).');
        }
        if (esSup && perfil.promedioNotas < CONSTANTES_BECAS_2027.indigena.promedioEscolarMin) {
          alertas.push(
            'El mínimo de 4,5 aplica para renovación en Educación Superior; si ingresas a primer año desde Enseñanza Media se exige promedio ≥ 5,0.',
          );
        }
        return {
          ...base,
          estado: 'califica',
          montoEstimadoAnualClp: montoClp,
          montoTexto: `${formatCLP(montoClp)}/año (${cuotasTexto})`,
          motivos,
          alertas,
        };
      }

      if (perfil.tramoRsh <= CONSTANTES_BECAS_2027.indigena.rshRenovacionMax) {
        motivos.push(
          'Tu RSH (70%) supera el 60% que se pide para postular, pero sirve si estás RENOVANDO la Beca Indígena en el mismo nivel.',
        );
        alertas.push('El tope de 70% rige solo para renovar (80% en Isla de Pascua). Si pasas a Media o a Educación Superior, debes postular de nuevo y el tope es 60%.');
        return {
          ...base,
          estado: 'revisar',
          montoEstimadoAnualClp: montoClp,
          montoTexto: `${formatCLP(montoClp)}/año (${cuotasTexto})`,
          motivos,
          alertas,
        };
      }

      motivos.push(`Tu tramo RSH (${perfil.tramoRsh}%) excede el tope permitido por bases JUNAEB.`);
      return {
        ...base,
        estado: 'no_califica',
        montoEstimadoAnualClp: montoClp,
        montoTexto: `${formatCLP(montoClp)}/año (${cuotasTexto})`,
        motivos,
        alertas,
      };
    }

    case 'beca-mantencion-educacion-superior': {
      alertas.push(
        'SIN POSTULACIONES NUEVAS: la BMES opera únicamente por renovación automática para cohortes vigentes con beneficio de arancel Mineduc.',
      );
      if (!esPregrado(perfil.nivel)) {
        motivos.push('Solo corresponde a estudiantes renovantes de pregrado en Educación Superior.');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'No aplica a este nivel',
          motivos,
          alertas,
        };
      }
      if (perfil.esRenovanteBmes) {
        motivos.push('Indicaste pertenecer a una cohorte renovante vigente de BMES con beneficio de arancel Mineduc.');
        return {
          ...base,
          estado: 'califica',
          montoEstimadoAnualClp: CONSTANTES_BECAS_2027.bmes.anualClp,
          montoTexto: `${formatCLP(CONSTANTES_BECAS_2027.bmes.anualClp)}/año (10 cuotas · renovación automática)`,
          motivos,
          alertas,
        };
      }
      motivos.push('No admite nuevos postulantes en 2027. Si ingresas a educación superior con beneficio Mineduc, revisa la asignación automática de la Beca BAES.');
      return {
        ...base,
        estado: 'no_califica',
        montoEstimadoAnualClp: CONSTANTES_BECAS_2027.bmes.anualClp,
        montoTexto: `${formatCLP(CONSTANTES_BECAS_2027.bmes.anualClp)}/año (solo renovación automática)`,
        motivos,
        alertas,
      };
    }

    case 'beca-integracion-territorial': {
      if (perfil.nivel === 'media' || esPregrado(perfil.nivel)) {
        if (perfil.esZonaAislada && perfil.tramoRsh > 80) {
          motivos.push(`Tu RSH (${perfil.tramoRsh}%) supera el 80% que JUNAEB fija como tope para esta beca.`);
          return {
            ...base,
            estado: 'no_califica',
            montoEstimadoAnualClp: null,
            montoTexto: '18,7 UTM al año más traslado',
            motivos,
            alertas,
          };
        }
        if (perfil.esZonaAislada) {
          motivos.push('Indicaste residencia en zona aislada con desplazamiento geográfico; verifica que tu comuna figure en la nómina de BIT, Beca Patagonia Aysén o Residencia Indígena.');
          return {
            ...base,
            estado: 'revisar',
            montoEstimadoAnualClp: null,
            montoTexto: '18,7 UTM al año en 10 cuotas más traslado (3,73 a 18,65 UTM según tu origen)',
            motivos,
            alertas: ['Postulación hasta el 29 de enero de 2027 (12:00 h) en Portal JUNAEB.'],
          };
        }
        motivos.push('Requiere residir en una zona aislada definida por JUNAEB y desplazarte por falta de oferta educativa local.');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: '18,7 UTM al año más traslado',
          motivos,
          alertas,
        };
      }
      motivos.push('Orientada principalmente a Enseñanza Media y Educación Superior desde zonas aisladas.');
      return {
        ...base,
        estado: 'no_califica',
        montoEstimadoAnualClp: null,
        montoTexto: 'No aplica a este nivel',
        motivos,
        alertas,
      };
    }

    case 'beca-practica-tecnico-profesional': {
      if (perfil.egresadoEmtpPractica) {
        motivos.push('Cumples el perfil de estudiante/egresado de Enseñanza Media Técnico Profesional matriculado en práctica supervisada.');
        alertas.push('Tu liceo EMTP debe validar la práctica en la plataforma JUNAEB para cursar el pago.');
        alertas.push('Postulación hasta el 12 de marzo de 2027 (12:00 h) en el Portal de Becas JUNAEB.');
        return {
          ...base,
          estado: 'califica',
          montoEstimadoAnualClp: CONSTANTES_BECAS_2027.practicaTp.pagoUnicoClp,
          montoTexto: `${formatCLP(CONSTANTES_BECAS_2027.practicaTp.pagoUnicoClp)} en una cuota`,
          motivos,
          alertas,
        };
      }
      if (perfil.nivel === 'media') {
        motivos.push('Aplica solo si cursas o egresaste de Enseñanza Media Técnico Profesional (EMTP) y estás matriculado en práctica supervisada.');
        return {
          ...base,
          estado: 'revisar',
          montoEstimadoAnualClp: null,
          montoTexto: 'Aporte único EMTP (confirmar práctica)',
          motivos,
          alertas,
        };
      }
      motivos.push('Exclusiva para egresados de Enseñanza Media Técnico Profesional en práctica supervisada.');
      return {
        ...base,
        estado: 'no_califica',
        montoEstimadoAnualClp: null,
        montoTexto: 'Solo egresados EMTP en práctica',
        motivos,
        alertas,
      };
    }

    case 'tne-2027-revalidacion': {
      if (perfil.nivel === 'magister' || perfil.nivel === 'doctorado') {
        motivos.push('En postgrado la TNE no es automática: requiere acreditar situación socioeconómica según norma JUNAEB a través de tu universidad.');
        return {
          ...base,
          estado: 'revisar',
          montoEstimadoAnualClp: null,
          montoTexto: 'Tarifa rebajada 365 días (con acreditación IES)',
          motivos,
          alertas,
        };
      }
      motivos.push('Derecho a tarifa escolar los 365 días del año en transporte público (5° básico a 4° medio y Educación Superior regular).');
      alertas.push('Colegios particulares pagados requieren carta de desmedro socioeconómico. Revalidación habitual hasta mayo (tótems bip! en RM o sello regional).');
      return {
        ...base,
        estado: 'califica',
        montoEstimadoAnualClp: null,
        montoTexto: perfil.nivel === 'basica' ? 'Tarifa liberada (Básica) 365 días' : 'Tarifa rebajada 365 días del año',
        motivos,
        alertas,
      };
    }

    case 'gratuidad-2027': {
      if (!esPregrado(perfil.nivel)) {
        motivos.push('Gratuidad rige exclusivamente para carreras de pregrado en universidades, IP y CFT adscritos.');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'Solo pregrado en IES adscritas',
          motivos,
          alertas,
        };
      }
      const cumpleRsh = perfil.tramoRsh <= CONSTANTES_BECAS_2027.mineduc.gratuidadRshMax;
      if (cumpleRsh && perfil.adscritaGratuidad) {
        motivos.push(`Cumples RSH ≤ 60% (${perfil.tramoRsh}%) y te matriculas en una institución adscrita a Gratuidad.`);
        alertas.push('Hitos FUAS 2027: Preselección 14 ene · Asignación 10 mar · Apelación 10–25 mar. Además habilita asignación automática de BAES.');
        return {
          ...base,
          estado: 'califica',
          montoEstimadoAnualClp: null,
          montoTexto: '100% matrícula y arancel (duración formal)',
          motivos,
          alertas,
        };
      }
      if (cumpleRsh && !perfil.adscritaGratuidad) {
        motivos.push('Cumples el requisito socioeconómico (RSH ≤ 60%), pero indicaste una institución NO adscrita a Gratuidad.');
        alertas.push('Si cambias tu matrícula a una universidad, IP o CFT adscrito a Gratuidad 2027, podrás activar la cobertura del 100%.');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'Requiere institución adscrita a Gratuidad',
          motivos,
          alertas,
        };
      }
      motivos.push(`Tu tramo RSH (${perfil.tramoRsh}%) supera el 60% máximo exigido para Gratuidad.`);
      return {
        ...base,
        estado: 'no_califica',
        montoEstimadoAnualClp: null,
        montoTexto: 'Exige RSH ≤ 60%',
        motivos,
        alertas,
      };
    }

    case 'beca-bicentenario-2027': {
      if (perfil.nivel !== 'pregrado_universidad') {
        motivos.push('Exclusiva para carreras universitarias en universidades del CRUCH y privadas adscritas elegibles.');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'Solo universidades elegibles',
          motivos,
          alertas,
        };
      }
      if (perfil.tramoRsh > CONSTANTES_BECAS_2027.mineduc.becasArancelRshMax) {
        motivos.push(`Tu tramo RSH (${perfil.tramoRsh}%) supera el 70% exigido para Beca Bicentenario.`);
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'Hasta 100% arancel de referencia',
          motivos,
          alertas,
        };
      }
      if (perfil.puntajePaes <= 0) {
        motivos.push('Cumples RSH ≤ 70%, pero debes acreditar el puntaje PAES promedio vigente definido por Mineduc para 2027.');
        return {
          ...base,
          estado: 'revisar',
          montoEstimadoAnualClp: null,
          montoTexto: 'Arancel de referencia anual (verificar PAES)',
          motivos,
          alertas: ['No cubre matrícula ni brecha sobre el arancel de referencia.'],
        };
      }
      if (!perfil.esCruch) {
        motivos.push('Cumples RSH ≤ 70% y cuentas con PAES; confirma que tu universidad privada esté adscrita como elegible para Beca Bicentenario en beneficiosestudiantiles.cl.');
        return {
          ...base,
          estado: 'revisar',
          montoEstimadoAnualClp: null,
          montoTexto: 'Hasta 100% arancel de referencia',
          motivos,
          alertas: ['Confirma el puntaje PAES de corte vigente en bases Mineduc 2027.'],
        };
      }
      motivos.push(`Cumples RSH ≤ 70% (${perfil.tramoRsh}%), universidad CRUCH y PAES registrado (${perfil.puntajePaes}); valida el umbral PAES exacto en la Preselección del 14 de enero.`);
      return {
        ...base,
        estado: perfil.puntajePaes >= 510 ? 'califica' : 'revisar',
        montoEstimadoAnualClp: null,
        montoTexto: 'Hasta 100% arancel de referencia',
        motivos,
        alertas: ['Compara el arancel real de tu carrera contra el arancel de referencia Mineduc para estimar la brecha de bolsillo.'],
      };
    }

    case 'beca-nuevo-milenio-2027': {
      if (perfil.nivel !== 'pregrado_ip_cft') {
        motivos.push('Destinada exclusivamente a carreras técnicas o profesionales en CFT e IP acreditados.');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'Solo CFT e IP acreditados',
          motivos,
          alertas,
        };
      }
      const cumpleRsh = perfil.tramoRsh <= CONSTANTES_BECAS_2027.mineduc.becasArancelRshMax;
      const cumpleNem = perfil.promedioNotas >= CONSTANTES_BECAS_2027.mineduc.bnmNemMin;
      if (cumpleRsh && cumpleNem) {
        motivos.push(
          `Cumples RSH ≤ 70% (${perfil.tramoRsh}%) y promedio NEM ≥ 5,0 (${perfil.promedioNotas.toFixed(1).replace('.', ',')}) para CFT/IP acreditados (no exige PAES).`,
        );
        return {
          ...base,
          estado: 'califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'Aporte anual según tramo y acreditación IP/CFT',
          motivos,
          alertas: ['El monto exacto varía según años de acreditación del CFT/IP en bases Mineduc 2027.'],
        };
      }
      if (!cumpleRsh) motivos.push(`Tu tramo RSH (${perfil.tramoRsh}%) supera el 70% exigido.`);
      if (!cumpleNem) motivos.push(`Tu promedio NEM (${perfil.promedioNotas.toFixed(1).replace('.', ',')}) es inferior al mínimo de 5,0.`);
      return {
        ...base,
        estado: 'no_califica',
        montoEstimadoAnualClp: null,
        montoTexto: 'Aporte anual según tramo IP/CFT',
        motivos,
        alertas,
      };
    }

    case 'beca-juan-gomez-millas-2027': {
      if (!esPregrado(perfil.nivel)) {
        motivos.push('Aplica a carreras de pregrado en universidades, IP y CFT acreditados.');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: `${formatCLP(CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp)}/año (solo pregrado)`,
          motivos,
          alertas,
        };
      }
      if (perfil.tramoRsh > CONSTANTES_BECAS_2027.mineduc.becasArancelRshMax) {
        motivos.push(`Tu tramo RSH (${perfil.tramoRsh}%) excede el tope del 70% exigido para la BJGM.`);
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp,
          montoTexto: `${formatCLP(CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp)}/año ref.`,
          motivos,
          alertas,
        };
      }
      if (perfil.puntajePaes <= 0) {
        motivos.push('Cumples RSH ≤ 70%, pero requiere puntaje PAES vigente (CL + M1) según bases Mineduc 2027.');
        return {
          ...base,
          estado: 'revisar',
          montoEstimadoAnualClp: CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp,
          montoTexto: `${formatCLP(CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp)}/año ref. (validar PAES)`,
          motivos,
          alertas,
        };
      }
      motivos.push(
        `Cumples RSH ≤ 70% (${perfil.tramoRsh}%) en institución acreditada; confirma el puntaje PAES exigido en la Preselección FUAS del 14 de enero.`,
      );
      return {
        ...base,
        estado: perfil.puntajePaes >= 510 ? 'califica' : 'revisar',
        montoEstimadoAnualClp: CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp,
        montoTexto: `${formatCLP(CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp)}/año referencial`,
        motivos,
        alertas: ['También existe la modalidad BJGM Extranjeros para estudiantes de América Latina y el Caribe con Enseñanza Media en Chile.'],
      };
    }

    case 'beca-vocacion-de-profesor-2027': {
      alertas.push(
        'ALERTA CRÍTICA: exige completar un formulario SEPARADO y específico en la plataforma oficial de Mineduc — NO basta con llenar el FUAS general.',
      );
      if (perfil.nivel !== 'pregrado_universidad' || !perfil.postulaPedagogia) {
        motivos.push(
          'Exclusiva para carreras universitarias acreditadas de Pedagogía, Educación Parvularia, Educación Diferencial o programas de Licenciados/Profesionales elegibles (Ley 20.903).',
        );
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: '100% matrícula y arancel en Pedagogías elegibles',
          motivos,
          alertas,
        };
      }
      motivos.push(
        'No exige tope RSH: evalúa puntaje PAES vigente, elegibilidad de la carrera de Pedagogía y firma de compromiso de ejercicio docente.',
      );
      return {
        ...base,
        estado: perfil.puntajePaes >= 625 ? 'califica' : 'revisar',
        montoEstimadoAnualClp: null,
        montoTexto: 'Hasta 100% matrícula y arancel (sin tope RSH)',
        motivos,
        alertas,
      };
    }

    case 'beca-magister-nacional-anid': {
      if (perfil.nivel !== 'magister') {
        motivos.push('Exclusiva para programas de Magíster acreditados en Chile (postgrado).');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'Solo programas de Magíster acreditados',
          motivos,
          alertas,
        };
      }
      const totalAnualRef =
        CONSTANTES_BECAS_2027.anid.magister.manutencionBaseAnualClp +
        CONSTANTES_BECAS_2027.anid.magister.arancelTopeAnualClp +
        CONSTANTES_BECAS_2027.anid.saludAnualClp;
      motivos.push('No exige RSH: concurso nacional por mérito académico para programas de Magíster acreditados ante la CNA (hasta 2 años).');
      alertas.push('El aporte de arancel tiene tope de $1.000.000/año: calcula tu brecha real en la Calculadora ANID más abajo.');
      return {
        ...base,
        estado: 'califica',
        montoEstimadoAnualClp: totalAnualRef,
        montoTexto: `Hasta ${formatCLP(totalAnualRef)}/año base (manutención + arancel + salud, sin hijos)`,
        motivos,
        alertas,
      };
    }

    case 'beca-doctorado-nacional-anid': {
      if (perfil.nivel !== 'doctorado') {
        motivos.push('Exclusiva para programas de Doctorado acreditados en Chile (postgrado).');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'Solo programas de Doctorado acreditados',
          motivos,
          alertas,
        };
      }
      const totalAnualRef =
        CONSTANTES_BECAS_2027.anid.doctorado.manutencionBaseAnualClp +
        CONSTANTES_BECAS_2027.anid.doctorado.arancelTopeAnualClp +
        CONSTANTES_BECAS_2027.anid.saludAnualClp;
      motivos.push('No exige RSH: concurso nacional por mérito académico e investigación para Doctorados acreditados CNA (hasta 4 años + 6 meses tesis).');
      alertas.push('La manutención base ($7.800.000) se reajusta cada año por IPC acumulado en resolución ANID; además puedes postular a gastos operacionales hasta $2.678.000/año.');
      return {
        ...base,
        estado: 'califica',
        montoEstimadoAnualClp: totalAnualRef,
        montoTexto: `Desde ${formatCLP(totalAnualRef)}/año base (reajustable por IPC + gastos tesis opcionales)`,
        motivos,
        alertas,
      };
    }

    case 'fondo-solidario-credito-universitario': {
      if (perfil.nivel !== 'pregrado_universidad') {
        motivos.push('El Fondo Solidario (FSCU) es exclusivo para carreras universitarias en universidades del CRUCH.');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'Exclusivo universidades del CRUCH',
          motivos,
          alertas,
        };
      }
      if (!perfil.esCruch) {
        motivos.push('Tu universidad no pertenece al Consejo de Rectores (CRUCH); en instituciones privadas no CRUCH evalúa Crédito CAE.');
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'Solo universidades del CRUCH',
          motivos,
          alertas,
        };
      }
      if (perfil.tramoRsh > CONSTANTES_BECAS_2027.mineduc.fscuRshMax) {
        motivos.push(`Tu tramo RSH (${perfil.tramoRsh}%) supera el máximo del 80% exigido para el Fondo Solidario.`);
        return {
          ...base,
          estado: 'no_califica',
          montoEstimadoAnualClp: null,
          montoTexto: 'Hasta 100% arancel de referencia (RSH ≤ 80%)',
          motivos,
          alertas,
        };
      }
      motivos.push(`Cumples RSH ≤ 80% (${perfil.tramoRsh}%) en universidad del CRUCH: tasa real 2% anual, pago contingente al 5% del ingreso y límite de 12 o 15 años según saldo en UTM.`);
      alertas.push('Para Admisión 2027 rigen las reglas actuales del FSCU (el proyecto FES sigue en tramitación legislativa).');
      return {
        ...base,
        estado: 'califica',
        montoEstimadoAnualClp: null,
        montoTexto: 'Hasta 100% arancel de referencia (tasa 2% · pago 5% ingreso)',
        motivos,
        alertas,
      };
    }

    default:
      return {
        ...base,
        estado: 'revisar',
        montoEstimadoAnualClp: null,
        montoTexto: beca.montoReferencialTexto,
        motivos: ['Revisa las bases oficiales vigentes del organismo.'],
        alertas,
      };
  }
}

function evaluarCae2027(perfil: PerfilBecas2027): EvaluacionBecaItem {
  const base = {
    slug: 'credito-cae-2027',
    nombre: 'Crédito con Garantía Estatal (CAE)',
    organismo: 'Créditos' as const,
    rutaDetalle: '/calculadoras/calculadora-credito-cae',
  };

  if (!esPregrado(perfil.nivel)) {
    return {
      ...base,
      estado: 'no_califica',
      montoEstimadoAnualClp: null,
      montoTexto: 'Solo carreras de pregrado acreditadas',
      motivos: ['El CAE aplica a carreras técnicas y profesionales de pregrado en universidades, IP y CFT acreditados participantes.'],
      alertas: [],
    };
  }

  return {
    ...base,
    estado: 'califica',
    montoEstimadoAnualClp: null,
    montoTexto: 'Hasta 100% arancel de referencia (UF + 2% · cuota tope 10% renta)',
    motivos: [
      'No tiene tope estricto de RSH para postular vía FUAS; la asignación considera acreditación institucional y cupos de Comisión Ingresa.',
      'Permite rebajar la cuota al 10% de tu renta bruta promedio (Ley 20.634) y complementar brechas junto con becas estatales.',
    ],
    alertas: [
      'Debate FES: es una iniciativa en tramitación legislativa; para Admisión 2027 rigen las reglas vigentes de CAE y FSCU hasta que exista ley publicada en el Diario Oficial.',
    ],
  };
}

const TRAMOS_RSH_VALIDOS: readonly TramoRshBecas[] = [40, 50, 60, 70, 80, 90, 100];

function sanitizarTramoRsh(tramo: number): TramoRshBecas {
  if (Number.isFinite(tramo)) {
    for (const valido of TRAMOS_RSH_VALIDOS) {
      if (tramo === valido) return valido;
    }
  }
  return 100;
}

export function evaluarBecasEstado2027(perfilEntrada: PerfilBecas2027): ResultadoSimuladorBecas2027 {
  const perfil: PerfilBecas2027 = {
    ...perfilEntrada,
    tramoRsh: sanitizarTramoRsh(perfilEntrada.tramoRsh),
    promedioNotas: Number.isFinite(perfilEntrada.promedioNotas)
      ? Math.min(7, Math.max(1, perfilEntrada.promedioNotas))
      : 1.0,
    puntajePaes: Number.isFinite(perfilEntrada.puntajePaes) && perfilEntrada.puntajePaes > 0
      ? Math.min(1000, Math.round(perfilEntrada.puntajePaes))
      : 0,
  };
  const valorUtmUsado =
    perfil.valorUtm !== undefined && Number.isFinite(perfil.valorUtm) && perfil.valorUtm > 0
      ? perfil.valorUtm
      : UTM.valor;

  const alertasGlobales: string[] = [];

  if (perfil.nivel === 'basica' || perfil.nivel === 'media' || esPregrado(perfil.nivel)) {
    alertasGlobales.push(
      'Ventana JUNAEB 2027 ABIERTA del 1 de diciembre de 2026 al 29 de enero de 2027 (12:00 h) en junaeb.cl — no necesitas matrícula ni notas cerradas para iniciar.',
    );
  }
  if (esPregrado(perfil.nivel)) {
    alertasGlobales.push(
      'Calendario FUAS Admisión 2027: Preselección 14 de enero · Asignación Inicial 10 de marzo · Apelación online 10 al 25 de marzo de 2027.',
    );
  }
  if (perfil.postulaPedagogia && perfil.nivel === 'pregrado_universidad') {
    alertasGlobales.push(
      'Recuerda completar el formulario SEPARADO de Beca Vocación de Profesor en Mineduc: rellenar solo el FUAS general no te postula a la BVP.',
    );
  }

  const evaluaciones: EvaluacionBecaItem[] = [
    ...BECAS_ESTADO_2027.map((beca) => evaluarBecaIndividual(beca, perfil, valorUtmUsado)),
    evaluarCae2027(perfil),
  ].sort((a, b) => ORDEN_ESTADO[a.estado] - ORDEN_ESTADO[b.estado]);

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
    perfil,
    valorUtmUsado,
    alertasGlobales,
    evaluaciones,
    resumen,
  };
}

export function calcularBecaAnid2027(input: CalculoBecaAnidInput): ResultadoBecaAnid2027 {
  const { tipo, anosDuracion, numeroHijosMenores18, arancelAnualPrograma } = input;
  const config =
    tipo === 'magister' ? CONSTANTES_BECAS_2027.anid.magister : CONSTANTES_BECAS_2027.anid.doctorado;

  if (!Number.isFinite(anosDuracion) || anosDuracion < 1 || anosDuracion > config.maxAnos) {
    throw new Error(
      `La duración de la beca de ${tipo === 'magister' ? 'Magíster' : 'Doctorado'} debe estar entre 1 y ${config.maxAnos} años.`,
    );
  }
  if (!Number.isInteger(numeroHijosMenores18) || numeroHijosMenores18 < 0 || numeroHijosMenores18 > 15) {
    throw new Error('Ingresa un número entero válido de hijos/as menores de 18 años (0 o más).');
  }
  if (!Number.isFinite(arancelAnualPrograma) || arancelAnualPrograma < 0) {
    throw new Error('El arancel anual del programa debe ser un monto mayor o igual a cero.');
  }

  const reajusteIpcPct =
    input.reajusteIpcPct !== undefined && Number.isFinite(input.reajusteIpcPct)
      ? Math.max(0, input.reajusteIpcPct)
      : 0;

  let manutencionAnualClp: number;
  let usaBaseOriginalSinReajuste = false;

  if (input.manutencionAnualVigente !== undefined) {
    if (!Number.isFinite(input.manutencionAnualVigente) || input.manutencionAnualVigente <= 0) {
      throw new Error('La manutención anual vigente debe ser un monto mayor a cero.');
    }
    manutencionAnualClp = Math.round(input.manutencionAnualVigente);
  } else {
    manutencionAnualClp = Math.round(config.manutencionBaseAnualClp * (1 + reajusteIpcPct / 100));
    usaBaseOriginalSinReajuste = reajusteIpcPct === 0;
  }

  const manutencionMensualClp = Math.round(manutencionAnualClp / 12);
  const asignacionHijoMensualUnitariaClp = Math.round(
    manutencionMensualClp * CONSTANTES_BECAS_2027.anid.asignacionHijoPctMensual,
  );
  const asignacionHijosMensualTotalClp = asignacionHijoMensualUnitariaClp * numeroHijosMenores18;
  const asignacionHijosAnualTotalClp = asignacionHijosMensualTotalClp * 12;
  const ingresoMensualTotalClp = manutencionMensualClp + asignacionHijosMensualTotalClp;

  const coberturaSaludAnualClp = CONSTANTES_BECAS_2027.anid.saludAnualClp;
  const topeArancelAnualAnidClp = config.arancelTopeAnualClp;
  const arancelRedondeado = Math.round(arancelAnualPrograma);
  const aporteArancelAnualAnidClp = Math.min(arancelRedondeado, topeArancelAnualAnidClp);
  const brechaArancelAnualBolsilloClp = Math.max(0, arancelRedondeado - topeArancelAnualAnidClp);
  const brechaArancelMensualReferencialClp = Math.round(brechaArancelAnualBolsilloClp / 12);
  const brechaArancelTotalProgramaClp = Math.round(brechaArancelAnualBolsilloClp * anosDuracion);

  const incluyeGastos = tipo === 'doctorado' && Boolean(input.incluyeGastosOperacionales);
  const topeAnosGastos = Math.min(
    CONSTANTES_BECAS_2027.anid.doctorado.gastosOperacionalesMaxAnos,
    Math.ceil(anosDuracion),
  );
  const anosGastosSolicitados =
    input.anosGastosOperacionales !== undefined && Number.isFinite(input.anosGastosOperacionales)
      ? Math.max(0, Math.floor(input.anosGastosOperacionales))
      : topeAnosGastos;
  const anosGastosOperacionalesAplicados = incluyeGastos
    ? Math.min(topeAnosGastos, anosGastosSolicitados)
    : 0;
  const gastosOperacionalesAnualClp = incluyeGastos
    ? CONSTANTES_BECAS_2027.anid.doctorado.gastosOperacionalesAnualClp
    : 0;
  const gastosOperacionalesTotalClp =
    gastosOperacionalesAnualClp * anosGastosOperacionalesAplicados;

  const totalBeneficioEstatalAnualBaseClp =
    manutencionAnualClp +
    asignacionHijosAnualTotalClp +
    coberturaSaludAnualClp +
    aporteArancelAnualAnidClp;

  const totalBeneficioEstatalProgramaClp =
    Math.round(totalBeneficioEstatalAnualBaseClp * anosDuracion) + gastosOperacionalesTotalClp;

  const notas: string[] = [];
  if (usaBaseOriginalSinReajuste) {
    notas.push(
      tipo === 'doctorado'
        ? 'Se usó la manutención base original ($7.800.000/año). El monto efectivo se actualiza cada año por resolución ANID según IPC acumulado: ingresa el valor vigente o el % de reajuste para tu proyección exacta.'
        : 'Se usó la manutención base referencial ($5.883.360/año), reajustable anualmente por IPC según acto administrativo de ANID.',
    );
  }
  if (brechaArancelAnualBolsilloClp > 0) {
    notas.push(
      `El arancel supera el tope ANID (${formatCLP(topeArancelAnualAnidClp)}/año): consulta en tu universidad por rebaja o exención de brecha para becarios ANID.`,
    );
  }
  if (tipo === 'doctorado') {
    notas.push(
      'Doctorado Nacional contempla además extensión de hasta 6 meses para redacción de tesis, pasantías/cotutelas en el extranjero (concursables) y extensión pre/postnatal hasta 6 meses.',
    );
  } else {
    notas.push(
      'Magíster Nacional incluye extensión pre y postnatal de hasta 6 meses cuando corresponda.',
    );
  }

  return {
    tipo,
    anosDuracion,
    numeroHijosMenores18,
    arancelAnualProgramaClp: arancelRedondeado,
    manutencionAnualBaseReferenciaClp: config.manutencionBaseAnualClp,
    manutencionAnualClp,
    manutencionMensualClp,
    asignacionHijoMensualUnitariaClp,
    asignacionHijosMensualTotalClp,
    asignacionHijosAnualTotalClp,
    ingresoMensualTotalClp,
    coberturaSaludAnualClp,
    topeArancelAnualAnidClp,
    aporteArancelAnualAnidClp,
    brechaArancelAnualBolsilloClp,
    brechaArancelMensualReferencialClp,
    brechaArancelTotalProgramaClp,
    gastosOperacionalesAnualClp,
    anosGastosOperacionalesAplicados,
    gastosOperacionalesTotalClp,
    totalBeneficioEstatalAnualBaseClp,
    totalBeneficioEstatalProgramaClp,
    usaBaseOriginalSinReajuste,
    notas,
  };
}

export function formatearResumenBecas2027(
  datos:
    | { modo: 'elegibilidad'; resultado: ResultadoSimuladorBecas2027 }
    | { modo: 'anid'; resultado: ResultadoBecaAnid2027 },
): string {
  if (datos.modo === 'anid') {
    const r = datos.resultado;
    const titulo =
      r.tipo === 'magister' ? 'Beca Magíster Nacional ANID 2027' : 'Beca Doctorado Nacional ANID 2027';
    const anosTexto = String(r.anosDuracion).replace('.', ',');
    const lineas = [
      `Simulación ${titulo} (${anosTexto} ${r.anosDuracion === 1 ? 'año' : 'años'})`,
      `Manutención anual: ${formatCLP(r.manutencionAnualClp)} (${formatCLP(r.manutencionMensualClp)}/mes)`,
      `Asignación por hijos/as menores de 18 (${r.numeroHijosMenores18}): ${formatCLP(r.asignacionHijosMensualTotalClp)}/mes (${formatCLP(r.asignacionHijosAnualTotalClp)}/año)`,
      `Ingreso mensual estimado (manutención + hijos): ${formatCLP(r.ingresoMensualTotalClp)}/mes`,
      `Cobertura de salud anual: ${formatCLP(r.coberturaSaludAnualClp)}/año`,
      `Aporte ANID al arancel (tope ${formatCLP(r.topeArancelAnualAnidClp)}): ${formatCLP(r.aporteArancelAnualAnidClp)}/año`,
      `Brecha de arancel de bolsillo: ${formatCLP(r.brechaArancelAnualBolsilloClp)}/año (${formatCLP(r.brechaArancelTotalProgramaClp)} total programa)`,
    ];
    if (r.gastosOperacionalesTotalClp > 0) {
      lineas.push(
        `Gastos operacionales tesis (${r.anosGastosOperacionalesAplicados} ${r.anosGastosOperacionalesAplicados === 1 ? 'año' : 'años'}): ${formatCLP(r.gastosOperacionalesTotalClp)}`,
      );
    }
    lineas.push(
      `Total beneficio estatal estimado en el programa: ${formatCLP(r.totalBeneficioEstatalProgramaClp)}`,
      'Referencia CalculaChile (/becas-2027). Confirmar resolución anual vigente en anid.cl.',
    );
    return lineas.join('\n');
  }

  const r = datos.resultado;
  const califican = r.evaluaciones.filter((e) => e.estado === 'califica');
  const revisar = r.evaluaciones.filter((e) => e.estado === 'revisar');
  const lineas = [
    `Simulación Becas y Créditos del Estado 2027 — Nivel: ${r.perfil.nivel} | RSH: ${r.perfil.tramoRsh}% | Nota: ${r.perfil.promedioNotas.toFixed(1).replace('.', ',')} | PAES: ${r.perfil.puntajePaes || 'No informado'}`,
    `UTM de referencia: ${formatCLP(r.valorUtmUsado)}`,
    `Resumen: ${r.resumen.califica} califican · ${r.resumen.revisar} por revisar bases · ${r.resumen.noCalifica} no califican`,
  ];
  if (califican.length > 0) {
    lineas.push('', 'Beneficios donde calificas:');
    for (const item of califican) {
      lineas.push(`- ${item.nombre} (${item.organismo}): ${item.montoTexto}`);
    }
  }
  if (revisar.length > 0) {
    lineas.push('', 'Beneficios para revisar bases:');
    for (const item of revisar) {
      lineas.push(`- ${item.nombre} (${item.organismo}): ${item.montoTexto}`);
    }
  }
  lineas.push(
    '',
    'Fuente referencial: CalculaChile (/becas-2027). Verifica bases oficiales en junaeb.cl, beneficiosestudiantiles.cl, ingresa.cl y anid.cl.',
  );
  return lineas.join('\n');
}
