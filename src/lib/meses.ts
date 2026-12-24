import ufDiaria2026 from '@/lib/values/uf-diaria-2026.json';
import ufDiaria2027 from '@/lib/values/uf-diaria-2027.json';
import utmMensual from '@/lib/values/utm-mensual.json';
import {
  CALENDARIO_INGRESO_MINIMO,
  UTM_SII_2026,
  APORTE_FAMILIAR_PERMANENTE,
  AGUINALDO_2026,
  AGUINALDO_PENSIONADOS_IPS_2026,
  RETENCION_HONORARIOS_CALENDARIO,
  getIngresoMinimoVigente,
} from '@/lib/values/constants';
import {
  FERIADOS_2026,
  FERIADOS_2027,
  FERIADOS_NACIONALES_CALCULO,
  diaSemana,
  fechaLarga,
  type Feriado,
} from '@/lib/feriados';
import { formatCLP, formatCLP2 } from '@/lib/formatters';
import { partesSantiago } from '@/lib/values/fecha-santiago';

export const MESES_NOMBRES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

export interface MesRef {
  year: number;
  month: number;
  slug: string;
  nombre: string;
}

export interface DiaCalendario {
  iso: string;
  day: number;
  inMonth: boolean;
  feriado?: string;
  feriadoPendiente?: boolean;
}

export interface VencimientoMes {
  fecha?: string;
  titulo: string;
  detalle: string;
  fuente: { label: string; url: string };
  estado: 'confirmado' | 'referencial' | 'pendiente';
  calculadoras?: string[];
  articulos?: string[];
}

/**
 * Tramo de la UF diaria ya publicado para el mes. La UF de los días 10 al 9 del
 * mes siguiente se publica el día 9 (BCCh/SII), así que al inicio de un mes la
 * serie puede cubrir solo hasta el día 9.
 */
export interface UfCoberturaMes {
  /** Primer día con valor publicado (YYYY-MM-DD). */
  desde: string;
  /** Último día con valor publicado (YYYY-MM-DD). */
  hasta: string;
  /** true si la serie llega al último día del mes. */
  completa: boolean;
  /** Primer día del mes aún sin valor publicado (solo si no está completa). */
  pendienteDesde?: string;
  /** Último día del mes (YYYY-MM-DD). */
  finMes: string;
  fuente: { label: string; url: string };
}

export interface UtmProxima {
  /** Día en que el INE informa el IPC que la reajusta (YYYY-MM-DD). */
  fecha: string;
  /** UTM del mes anterior, la última publicada. */
  previa: number;
  previaNombre: string;
  /** Mes del IPC que la reajusta (dos meses antes). */
  ipcNombre: string;
}

export interface MesData extends MesRef {
  ufDias: { fecha: string; valor: number }[];
  ufResumen?: { fecha: string; valor: number };
  ufCobertura?: UfCoberturaMes;
  utm?: number;
  uta?: number;
  /** Solo en el primer mes sin UTM publicada: cuándo sale y desde qué valor se reajusta. */
  utmProxima?: UtmProxima;
  /** Tasa legal de retención de boletas de honorarios vigente ese año (Ley 21.133). */
  retencionHonorarios: number;
  sueldoMinimo?: {
    monto: number;
    label: string;
    fuente: { label: string; url: string };
  };
  sueldoMinimoPendiente?: string;
  feriados: Feriado[];
  feriadosPendientes: Feriado[];
  calendario: DiaCalendario[][];
  vencimientos: VencimientoMes[];
  pendientes: string[];
  updatedAt: string;
}

const MESES: MesRef[] = [];
for (const year of [2026, 2027]) {
  for (let month = 1; month <= 12; month++) {
    const nombre = MESES_NOMBRES[month - 1];
    MESES.push({ year, month, nombre, slug: `${nombre}-${year}` });
  }
}

export const mesesDisponibles = MESES;

export function getMesRef(slug: string): MesRef | undefined {
  return MESES.find((m) => m.slug === slug);
}

export function mesSlug(year: number, month: number): string {
  return `${MESES_NOMBRES[month - 1]}-${year}`;
}

/**
 * Ruta canónica del mes en curso en hora de Chile (p. ej. `/mes/diciembre-2026`).
 * La usan `/mes/actual` (redirect para bookmarks y tráfico externo) y los enlaces
 * internos, que apuntan directo al destino para no pasar por un 307.
 * Si el mes cae fuera del rango publicado, vuelve al índice `/mes`.
 */
export function mesActualHref(date: Date = new Date()): string {
  const hoy = partesSantiago(date);
  const slug = mesSlug(hoy.year, hoy.month);
  return getMesRef(slug) ? `/mes/${slug}` : '/mes';
}

function iso(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function addDaysISO(base: string, days: number): string {
  const d = new Date(`${base}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function siguienteDiaHabil(
  fecha: string,
  feriados: ReadonlySet<string> = FERIADOS_NACIONALES_CALCULO,
): string {
  let out = fecha;
  for (;;) {
    const dow = new Date(`${out}T00:00:00Z`).getUTCDay();
    if (dow !== 0 && dow !== 6 && !feriados.has(out)) return out;
    out = addDaysISO(out, 1);
  }
}

/** Mes calendario a `delta` meses de distancia (delta puede ser negativo). */
export function mesRelativo(year: number, month: number, delta: number) {
  const i = year * 12 + (month - 1) + delta;
  return { year: Math.floor(i / 12), month: (i % 12) + 1 };
}

/**
 * Fecha del IPC que fija la UTM de un mes: el INE lo informa el día 8 del mes
 * anterior o, si no es hábil, el día hábil inmediatamente anterior. El SII
 * actualiza su tabla de UTM con ese dato (la de enero de 2027, el mismo día).
 */
export function fechaIpcDeUtm(year: number, month: number): string {
  const previo = mesRelativo(year, month, -1);
  let fecha = iso(previo.year, previo.month, 8);
  while (siguienteDiaHabil(fecha) !== fecha) fecha = addDaysISO(fecha, -1);
  return fecha;
}

const FERIADOS_2026_META: Record<string, { nombre: string; irrenunciable?: boolean }> = {
  '2026-01-01': { nombre: 'Año Nuevo', irrenunciable: true },
  '2026-04-03': { nombre: 'Viernes Santo' },
  '2026-04-04': { nombre: 'Sábado Santo' },
  '2026-05-01': { nombre: 'Día Nacional del Trabajo', irrenunciable: true },
  '2026-05-21': { nombre: 'Día de las Glorias Navales' },
  '2026-06-21': { nombre: 'Día Nacional de los Pueblos Indígenas' },
  '2026-06-29': { nombre: 'San Pedro y San Pablo' },
  '2026-07-16': { nombre: 'Virgen del Carmen' },
  '2026-08-15': { nombre: 'Asunción de la Virgen' },
  '2026-09-18': { nombre: 'Independencia Nacional', irrenunciable: true },
  '2026-09-19': { nombre: 'Día de las Glorias del Ejército', irrenunciable: true },
  '2026-10-12': { nombre: 'Encuentro de Dos Mundos' },
  '2026-10-31': { nombre: 'Día de las Iglesias Evangélicas y Protestantes' },
  '2026-11-01': { nombre: 'Día de Todos los Santos' },
  '2026-12-08': { nombre: 'Inmaculada Concepción' },
  '2026-12-25': { nombre: 'Navidad', irrenunciable: true },
};

const GOB_FERIADOS_2026 =
  'https://www.gob.cl/noticias/feriados-2026-revisa-cuantos-habra-y-cuales-son-irrenunciables/';

function feriadosDelMes(
  year: number,
  month: number,
): { verificados: Feriado[]; pendientes: Feriado[] } {
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  if (year === 2026) {
    return {
      verificados: FERIADOS_2026.filter((f) => f.startsWith(prefix)).map((fecha) => ({
        fecha,
        nombre: FERIADOS_2026_META[fecha]?.nombre ?? 'Feriado nacional',
        norma: 'Calendario oficial de feriados 2026',
        url: GOB_FERIADOS_2026,
        irrenunciable: FERIADOS_2026_META[fecha]?.irrenunciable ?? false,
        estado: 'verificado',
      })),
      pendientes: [],
    };
  }
  const lista = FERIADOS_2027.filter((f) => f.fecha.startsWith(prefix));
  return {
    verificados: lista.filter((f) => f.estado === 'verificado'),
    pendientes: lista.filter((f) => f.estado === 'pendiente'),
  };
}

export function construirCalendarioMes(year: number, month: number): DiaCalendario[][] {
  const first = `${year}-${String(month).padStart(2, '0')}-01`;
  const firstDow = new Date(`${first}T00:00:00Z`).getUTCDay();
  const mondayOffset = (firstDow + 6) % 7;
  const start = addDaysISO(first, -mondayOffset);
  const feriados = feriadosDelMes(year, month);
  const porFecha = new Map<string, { nombre: string; pendiente: boolean }>();
  for (const f of [...feriados.verificados, ...feriados.pendientes]) {
    porFecha.set(f.fecha, { nombre: f.nombre, pendiente: f.estado === 'pendiente' });
  }
  const weeks: DiaCalendario[][] = [];
  for (let w = 0; w < 6; w++) {
    const week: DiaCalendario[] = [];
    for (let d = 0; d < 7; d++) {
      const current = addDaysISO(start, w * 7 + d);
      const ymd = current.split('-').map(Number);
      const fer = porFecha.get(current);
      week.push({
        iso: current,
        day: ymd[2],
        inMonth: ymd[0] === year && ymd[1] === month,
        feriado: fer?.nombre,
        feriadoPendiente: fer?.pendiente,
      });
    }
    weeks.push(week);
  }
  if (weeks[5].every((d) => !d.inMonth)) weeks.pop();
  return weeks;
}

function f29Vencimientos(year: number, month: number): VencimientoMes[] {
  const mk = (day: number, titulo: string, detalle: string, prorroga = true): VencimientoMes => {
    const base = iso(year, month, day);
    const fecha = prorroga ? siguienteDiaHabil(base) : base;
    const regla = prorroga
      ? 'Fecha referencial calculada al día hábil siguiente si cae sábado, domingo o feriado; confirma el calendario mensual del SII.'
      : 'El día 28 de una declaración sin pago no se prorroga aunque caiga sábado, domingo o feriado; confirma el calendario mensual del SII.';
    return {
      fecha,
      titulo,
      detalle: `${detalle} ${regla}`,
      estado: 'referencial',
      fuente: {
        label: 'SII, plazos del Formulario 29',
        url: 'https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1060.htm',
      },
      calculadoras: ['calculadora-iva', 'calculadora-ppm'],
      articulos: ['formulario-29-iva-mensual-plazos-2026'],
    };
  };
  return [
    mk(12, 'F29: plazo general', 'Declaración y pago del período tributario anterior.'),
    mk(
      20,
      'F29: contribuyentes electrónicos',
      'Plazo extendido para quienes cumplen los requisitos del SII y pagan por internet.',
    ),
    mk(
      28,
      'F29 sin movimiento ni pago',
      'Plazo para declaraciones por internet cuyo total a pagar es cero, incluidas las declaraciones sin movimiento.',
      false,
    ),
  ];
}

function vencimientosDelMes(year: number, month: number): VencimientoMes[] {
  const out = f29Vencimientos(year, month);
  const push = (v: VencimientoMes) => out.push(v);
  const lrm = {
    label: 'BCN, Ley de Rentas Municipales art. 15',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=18967',
  };
  const permiso = {
    fuente: lrm,
    calculadoras: ['calculadora-permiso-circulacion'],
    articulos: ['permiso-circulacion-2027-calcular-plazo'],
  };

  if (year === 2027 && month === 1) {
    push({
      fecha: '2027-01-01',
      estado: 'confirmado',
      titulo: 'Retención de boletas de honorarios sube a 16%',
      detalle:
        'Desde el 1 de enero de 2027 la tasa legal de retención pasa de 15,25% a 16% sobre el monto bruto de cada boleta emitida en el año comercial 2027 (calendario progresivo Ley 21.133).',
      fuente: {
        label: 'BCN, Ley 21.133 (cotizaciones independientes)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1128420',
      },
      calculadoras: ['calculadora-boleta-honorarios'],
      articulos: ['feriado-irrenunciable-1-enero-2027'],
    });
    push({
      fecha: '2027-01-15',
      estado: 'confirmado',
      titulo: 'Plazo legal para decreto de sueldo mínimo 2027',
      detalle:
        'La Ley 21.830 (art. 6) ordena al Ministerio de Hacienda dictar el decreto con el reajuste del ingreso mínimo (por IPC acumulado mayo–diciembre 2026 sobre $553.553) a más tardar el 15 de enero de 2027, con efecto desde el 1 de enero.',
      fuente: {
        label: 'BCN, Ley 21.830 art. 6',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354',
      },
      calculadoras: ['calculadora-sueldo-liquido'],
    });
    push({
      fecha: '2027-01-31',
      estado: 'confirmado',
      titulo: 'Segunda cuota de la patente comercial 2026–2027',
      detalle:
        'Vence la segunda cuota del período julio 2026–junio 2027 de la patente comercial, industrial o profesional (DL 3.063, art. 29). El 31 de enero de 2027 cae domingo: paga antes o confirma el último día con tu municipalidad.',
      fuente: {
        label: 'BCN, Ley de Rentas Municipales art. 29',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=18967',
      },
      calculadoras: ['calculadora-patente-comercial'],
      articulos: ['patente-comercial-2027-calcular'],
    });
  }

  if (year === 2027 && month === 2) {
    push({
      fecha: '2027-02-01',
      estado: 'confirmado',
      titulo: 'Inicio renovación permiso de circulación 2027',
      detalle:
        'Autos, camionetas, motos, furgones y remolques livianos pueden renovar desde febrero. El vencimiento legal es el 31 de marzo.',
      ...permiso,
    });
    push({
      fecha: '2027-02-28',
      estado: 'confirmado',
      titulo: 'Cierre de vigencia anual de tabla Fondo de Cesantía Solidario',
      detalle:
        'Hasta el 28 de febrero de 2027 rigen los valores mínimos y máximos del Fondo de Cesantía Solidario fijados por la Resolución Exenta N° 383 de la Superintendencia de Pensiones.',
      fuente: {
        label: 'Superintendencia de Pensiones, Res. Ex. N° 383',
        url: 'https://www.spensiones.cl/',
      },
    });
  }

  if (year === 2027 && month === 3) {
    push({
      fecha: '2027-03-31',
      estado: 'confirmado',
      titulo: 'Vence permiso de circulación de autos y motos',
      detalle:
        'Plazo ordinario para pago total o primera cuota de autos, camionetas, motos, station wagons, furgones y remolques hasta 1.750 kg.',
      ...permiso,
    });
    push({
      estado: 'referencial',
      titulo: 'Aporte Familiar Permanente 2027',
      detalle: `Se paga habitualmente entre febrero y marzo; el monto 2027 se fija por reajuste legal anual. Referencia 2026: ${formatCLP(APORTE_FAMILIAR_PERMANENTE.montoCLP)} por carga causante (no se proyecta el monto 2027 antes de su publicación).`,
      fuente: {
        label: 'ChileAtiende, Aporte Familiar Permanente',
        url: 'https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente',
      },
      calculadoras: ['calculadora-aporte-familiar-permanente'],
    });
  }

  if (year === 2027 && month === 4) {
    push({
      estado: 'confirmado',
      titulo: 'Operación Renta 2027 (Formulario 22)',
      detalle:
        'Abril es el mes legal de declaración anual de renta por el año comercial 2026 (Ley sobre Impuesto a la Renta, art. 69). El SII publica el calendario específico de tramos de devolución al abrir el proceso.',
      fuente: {
        label: 'BCN, Ley sobre Impuesto a la Renta art. 69',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=6368',
      },
      calculadoras: ['calculadora-operacion-renta', 'calculadora-boleta-honorarios'],
    });
  }

  if (year === 2027 && month === 5) {
    push({
      fecha: '2027-05-31',
      estado: 'confirmado',
      titulo: 'Permiso de circulación de taxis y buses',
      detalle:
        'Vencimiento ordinario para taxis, buses y transporte colectivo de pasajeros; la segunda cuota vence en junio.',
      ...permiso,
    });
  }

  if (year === 2027 && month === 7) {
    push({
      fecha: '2027-07-31',
      estado: 'confirmado',
      titulo: 'Primera cuota o pago al contado de la patente comercial 2027–2028',
      detalle:
        'Parte el período julio 2027–junio 2028 de la patente comercial, industrial o profesional. Se paga al contado o en dos cuotas, en julio y enero (DL 3.063, art. 29).',
      fuente: {
        label: 'BCN, Ley de Rentas Municipales art. 29',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=18967',
      },
      calculadoras: ['calculadora-patente-comercial'],
      articulos: ['patente-comercial-2027-calcular'],
    });
  }

  if (year === 2027 && month === 8) {
    push({
      fecha: '2027-08-01',
      estado: 'confirmado',
      titulo: 'Aporte previsional del empleador sube a 4,25%',
      detalle:
        'Desde las remuneraciones de agosto de 2027, la cotización de cargo del empleador de la Reforma de Pensiones (Ley 21.735) sube de 3,5% a 4,25% de la renta imponible (incluye SIS y 0,25% a la cuenta individual AFP).',
      fuente: {
        label: 'ChileAtiende, Reforma de Pensiones (Ley 21.735)',
        url: 'https://www.chileatiende.gob.cl/fichas/130987-reforma-de-pensiones',
      },
      calculadoras: ['calculadora-sueldo-liquido', 'calculadora-costo-empleado-pyme'],
    });
    push({
      fecha: '2027-08-31',
      estado: 'confirmado',
      titulo: 'Segunda cuota del permiso de autos',
      detalle:
        'Vence la segunda cuota para quienes fraccionaron en marzo. Se reajusta según el IPC del período legal.',
      ...permiso,
    });
  }

  if (year === 2027 && month === 9) {
    push({
      fecha: '2027-09-01',
      estado: 'confirmado',
      titulo: 'PGU monto máximo alcanza a personas de 65 años o más',
      detalle:
        'A partir de septiembre de 2027, el monto máximo de la Pensión Garantizada Universal se extiende a todos los beneficiarios de 65 años o más conforme al calendario gradual de la Ley 21.735.',
      fuente: {
        label: 'ChileAtiende, Pensión Garantizada Universal (PGU)',
        url: 'https://www.chileatiende.gob.cl/fichas/130457-pension-garantizada-universal-pgu',
      },
      calculadoras: ['calculadora-pgu'],
    });
    push({
      fecha: '2027-09-30',
      estado: 'confirmado',
      titulo: 'Permiso de circulación de camiones y maquinaria',
      detalle:
        'Vencimiento ordinario para camiones, tractocamiones, remolques sobre 1.750 kg y maquinaria motorizada.',
      ...permiso,
    });
  }

  const contribuciones = (titulo: string): VencimientoMes => ({
    estado: 'referencial',
    titulo,
    detalle:
      'Mes de pago del impuesto territorial. Revisa el aviso y la liquidación exacta de tu rol en TGR/SII; el monto depende del avalúo y de la tabla vigente.',
    fuente: {
      label: 'TGR, pago de contribuciones',
      url: 'https://www.tgr.cl/pago-de-contribuciones-en-linea/',
    },
    calculadoras: ['calculadora-contribuciones'],
  });
  if (month === 4) push(contribuciones('Primera cuota de contribuciones'));
  if (month === 6) push(contribuciones('Segunda cuota de contribuciones'));
  if (month === 9) push(contribuciones('Tercera cuota de contribuciones'));
  if (month === 11) push(contribuciones('Cuarta cuota de contribuciones'));

  if (year === 2026 && month === 12) {
    push({
      estado: 'confirmado',
      titulo: 'Aguinaldo de Navidad del sector público',
      detalle: `Beneficio permanente que se paga en diciembre. El texto vigente fija ${formatCLP(AGUINALDO_2026.navidad)} o ${formatCLP(AGUINALDO_2026.navidad_tramo2)} según la remuneración líquida de noviembre; puede subir si el proyecto de reajuste se publica como ley.`,
      fuente: {
        label: 'BCN, Ley 21.724 y modificación Ley 21.806',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1209939',
      },
      calculadoras: ['calculadora-aguinaldo'],
      articulos: ['aguinaldo-navidad-2026-sector-publico'],
    });
    push({
      estado: 'confirmado',
      titulo: 'Aguinaldo de Navidad de pensionados IPS',
      detalle: `Monto fijo 2026: ${formatCLP(AGUINALDO_PENSIONADOS_IPS_2026.navidad_base)} por beneficiario, más ${formatCLP(AGUINALDO_PENSIONADOS_IPS_2026.navidad_por_carga)} por carga acreditada al 30 de noviembre. Se paga automáticamente con la pensión de diciembre.`,
      fuente: {
        label: 'BCN, Ley 21.806 art. 5',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1221118',
      },
      calculadoras: ['calculadora-aguinaldo'],
      articulos: ['aguinaldo-navidad-pensionados-2026'],
    });
  } else if (month === 12) {
    push({
      estado: 'referencial',
      titulo: 'Aguinaldos de Navidad (sector público y pensionados IPS)',
      detalle:
        'Se pagan en diciembre junto con la remuneración o pensión mensual; los montos exactos de 2027 se definen en la ley anual de reajuste del sector público.',
      fuente: { label: 'ChileAtiende, beneficios IPS', url: 'https://www.chileatiende.gob.cl/' },
      calculadoras: ['calculadora-aguinaldo'],
    });
  }
  return out;
}

/**
 * Fuente oficial específica de la UF publicada para un mes. Los días 1 al 9 de
 * un mes vienen en la circular del SII del día 9 del mes anterior.
 */
const FUENTES_UF_SII: Record<string, { label: string; url: string }> = {
  '2027-01': {
    label: 'SII, Circular N° 51 del 9 de diciembre de 2026 (UF del 10-12-2026 al 09-01-2027)',
    url: 'https://www.sii.cl/normativa_legislacion/circulares/2026/circu51.pdf',
  },
};

export function fuenteUfSiiAnio(year: number): { label: string; url: string } {
  return {
    label: `SII, valores de la UF ${year}`,
    url: `https://www.sii.cl/valores_y_fechas/uf/uf${year}.htm`,
  };
}

function coberturaUfMes(
  year: number,
  month: number,
  ufDias: { fecha: string; valor: number }[],
): UfCoberturaMes | undefined {
  if (ufDias.length === 0) return undefined;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const finMes = iso(year, month, lastDay);
  const desde = ufDias[0].fecha;
  const hasta = ufDias[ufDias.length - 1].fecha;
  const completa = hasta >= finMes;
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  return {
    desde,
    hasta,
    completa,
    pendienteDesde: completa ? undefined : addDaysISO(hasta, 1),
    finMes,
    // La circular cubre solo hasta el día 9; el mes completo está en la tabla anual.
    fuente: (completa ? undefined : FUENTES_UF_SII[prefix]) ?? fuenteUfSiiAnio(year),
  };
}

function pendientesDelMes(
  year: number,
  month: number,
  faltan: { uf: boolean; utm: boolean; sueldoMinimo: boolean },
  ufCobertura?: UfCoberturaMes,
  utmProxima?: UtmProxima,
): string[] {
  const out: string[] = [];
  if (faltan.uf)
    out.push(
      'UF diaria: el Banco Central publica los valores del mes el día 9 del mes anterior según el IPC del INE; se incorporarán automáticamente al publicarse.',
    );
  if (ufCobertura && !ufCobertura.completa && ufCobertura.pendienteDesde)
    out.push(
      `UF diaria del ${Number(ufCobertura.pendienteDesde.slice(8, 10))} al ${Number(ufCobertura.finMes.slice(8, 10))} de ${MESES_NOMBRES[month - 1]}: la publican el Banco Central y el SII el día 9 de ${MESES_NOMBRES[month - 1]}, con el IPC del mes anterior; se agregará al publicarse.`,
    );
  if (faltan.utm)
    out.push(
      utmProxima
        ? `UTM de ${MESES_NOMBRES[month - 1]}: sale cerca del ${fechaLarga(utmProxima.fecha)} de ${utmProxima.fecha.slice(0, 4)}, con el IPC de ${utmProxima.ipcNombre}; se agregará al publicarla el SII.`
        : 'UTM mensual: el SII la publica mensualmente en función del IPC; se agregará apenas exista valor oficial.',
    );
  if (faltan.sueldoMinimo)
    out.push(
      'Sueldo mínimo 2027: pendiente del decreto de Hacienda; la Ley 21.830 exige publicarlo a más tardar el 15 de enero de 2027 con efecto desde el 1 de enero.',
    );
  if (year === 2027 && month === 3)
    out.push(
      'Semana Santa 2027: la Ley 2.977 fija la regla (26 y 27 de marzo por Pascua 28-03-2027), sujeto a confirmación del calendario oficial de gob.cl.',
    );
  if (year === 2027 && month === 6)
    out.push('Día Nacional de los Pueblos Indígenas: fecha exacta del solsticio según publicación oficial del SHOA.');
  return out;
}

interface UfSerieItem {
  fecha: string;
  valor: number;
}
interface UfSerieArchivo {
  actualizadoEl?: string;
  serie: UfSerieItem[];
}
const UF_SERIES: Record<number, UfSerieArchivo> = {
  2026: ufDiaria2026 as UfSerieArchivo,
  2027: ufDiaria2027 as UfSerieArchivo,
};
const UTM_MENSUAL_ARCHIVO = utmMensual as {
  series?: Record<string, Record<string, number>>;
  actualizadoEl?: string;
};
const UTM_MENSUALES = UTM_MENSUAL_ARCHIVO.series;

/** UTM publicada por el SII para un mes; undefined si todavía no sale. */
export function utmDelMes(year: number, month: number): number | undefined {
  if (year === 2026) return UTM_SII_2026[month];
  return UTM_MENSUALES?.[String(year)]?.[String(month)];
}

function utmProximaDe(year: number, month: number): UtmProxima | undefined {
  const previo = mesRelativo(year, month, -1);
  const previa = utmDelMes(previo.year, previo.month);
  if (!previa || utmDelMes(year, month)) return undefined;
  return {
    fecha: fechaIpcDeUtm(year, month),
    previa,
    previaNombre: MESES_NOMBRES[previo.month - 1],
    ipcNombre: MESES_NOMBRES[mesRelativo(year, month, -2).month - 1],
  };
}

function retencionHonorariosAnio(year: number): number {
  if (year === 2027) return RETENCION_HONORARIOS_CALENDARIO[2027];
  return RETENCION_HONORARIOS_CALENDARIO[2026];
}

function sueldoMinimoMes(year: number, month: number): MesData['sueldoMinimo'] {
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const finMes = iso(year, month, lastDay);
  if (year === 2026 && finMes < CALENDARIO_INGRESO_MINIMO[0].vigente_desde)
    return {
      monto: 539000,
      label: 'Vigente del 1 de enero al 30 de abril de 2026 (Ley 21.751).',
      fuente: {
        label: 'Ministerio del Trabajo, Ley 21.751',
        url: 'https://www.mintrab.gob.cl/reajuste-al-ingreso-minimo-mensual/',
      },
    };
  if (finMes < CALENDARIO_INGRESO_MINIMO[0].vigente_desde) return undefined;
  let tramo = CALENDARIO_INGRESO_MINIMO[0];
  if (year >= 2027) {
    const delAnio = CALENDARIO_INGRESO_MINIMO.filter(
      (t) => t.vigente_desde.startsWith(String(year)) && t.vigente_desde <= finMes,
    ).at(-1);
    if (!delAnio) return undefined;
    tramo = delAnio;
  } else {
    tramo = getIngresoMinimoVigente(new Date(`${finMes}T12:00:00-03:00`));
  }
  return {
    monto: tramo.mensual,
    label: `Vigente desde el ${fechaLarga(tramo.vigente_desde)} de ${tramo.vigente_desde.slice(0, 4)} (Ley ${tramo.ley}).`,
    fuente: {
      label: 'Dirección del Trabajo, ingreso mínimo mensual',
      url: 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html',
    },
  };
}

export function getMesData(ref: MesRef): MesData {
  const feriados = feriadosDelMes(ref.year, ref.month);
  const prefix = `${ref.year}-${String(ref.month).padStart(2, '0')}`;
  const ufArchivo = UF_SERIES[ref.year];
  const ufDias = (ufArchivo?.serie ?? []).filter((d) => d.fecha.startsWith(prefix));
  const utm = utmDelMes(ref.year, ref.month);
  const utmProxima = utmProximaDe(ref.year, ref.month);
  const sueldo = sueldoMinimoMes(ref.year, ref.month);
  const lastUf = ufDias.at(-1);
  const ufCobertura = coberturaUfMes(ref.year, ref.month, ufDias);
  const updatedAt = [ufArchivo?.actualizadoEl, UTM_MENSUAL_ARCHIVO.actualizadoEl, '2026-12-01']
    .filter(Boolean)
    .sort()
    .at(-1)!;
  return {
    ...ref,
    ufDias,
    ufResumen: lastUf,
    ufCobertura,
    utm,
    uta: utm ? utm * 12 : undefined,
    utmProxima,
    retencionHonorarios: retencionHonorariosAnio(ref.year),
    sueldoMinimo: sueldo,
    sueldoMinimoPendiente:
      !sueldo && ref.year === 2027
        ? 'Reajuste por decreto de Hacienda que la Ley 21.830 ordena dictar a más tardar el 15 de enero de 2027 (vigente desde el 1 de enero).'
        : undefined,
    feriados: feriados.verificados,
    feriadosPendientes: feriados.pendientes,
    calendario: construirCalendarioMes(ref.year, ref.month),
    vencimientos: vencimientosDelMes(ref.year, ref.month),
    pendientes: pendientesDelMes(
      ref.year,
      ref.month,
      {
        uf: ufDias.length === 0,
        utm: utm === undefined,
        sueldoMinimo: !sueldo,
      },
      ufCobertura,
      utmProxima,
    ),
    updatedAt,
  };
}

export function tituloMes(data: MesRef): string {
  return `${data.nombre[0].toUpperCase()}${data.nombre.slice(1)} ${data.year}`;
}

function formatTasaCL(tasa: number): string {
  return `${tasa.toLocaleString('es-CL', { maximumFractionDigits: 2 })}%`;
}

// Query-first ("utm enero 2027", "uf enero 2027") y ≤ 60 caracteres.
const TITULO_SEO_2027: Partial<Record<number, string>> = {
  1: 'UTM y UF enero 2027: feriado 1 enero, boletas 16% y SII',
  2: 'UTM y UF febrero 2027: permiso de circulación y SII',
  3: 'UTM y UF marzo 2027: permiso de circulación y feriados',
  4: 'UTM y UF abril 2027: Operación Renta y contribuciones',
  5: 'UTM y UF mayo 2027: feriados 1 y 21 de mayo y SII',
  8: 'UTM y UF agosto 2027: feriados y cotización 4,25%',
  9: 'UTM y UF septiembre 2027: Fiestas Patrias y PGU 65+',
};

// Cortos para que la description sin UTM quede entre ~135 y 160 caracteres.
const HITO_DESC_2027: Partial<Record<number, string>> = {
  1: ', sueldo mínimo y patente comercial',
  2: ', inicio del permiso de circulación',
  3: ', vence el permiso de circulación',
  4: ', Operación Renta F22 y contribuciones',
  5: ', permiso de taxis y buses (31 may)',
  6: ', feriado trasladado y 2ª cuota contribuciones',
  7: ', 1ª cuota de patente comercial',
  8: ', alza cotización empleador a 4,25% (Ley 21.735)',
  9: ', Fiestas Patrias y 3ª cuota contribuciones',
  10: ', feriado trasladado 11 oct',
  11: ', 4ª cuota de contribuciones',
  12: ', Navidad irrenunciable (25 dic) y aguinaldos',
};

/**
 * Title SEO query-first para `/mes/[slug]`:
 * - Con UTM publicada (2026 y meses vigentes): "UTM diciembre 2026: $72.802, UF y feriados en Chile"
 * - Meses sin UTM publicada: "UTM y UF <mes> <año>: …" con hitos legales confirmados.
 */
export function tituloSeoMes(data: MesData): string {
  if (data.utm && data.year === 2027 && data.month === 1) {
    // Plan de clics 2026-12-19: «utm enero 2027» cayó de pos. 4,6 a 8,1. El
    // title promete la tarea completa (convertir y ver la UF por día).
    return 'UTM enero 2027 en pesos | Calculadora y UF por día';
  }
  if (data.utm) {
    return `UTM ${data.nombre} ${data.year}: ${formatCLP(data.utm)}, UF y feriados en Chile`;
  }
  if (data.utmProxima) {
    // Search Console 2026-12: antes de publicarse la UTM, el mes siguiente se
    // busca por «feriados» y «calendario» («calendario febrero 2027 chile»).
    return `${tituloMes(data)}: feriados, calendario, UTM y UF en Chile`;
  }
  if (data.year === 2027 && TITULO_SEO_2027[data.month]) {
    return TITULO_SEO_2027[data.month]!;
  }
  return `UTM y UF ${data.nombre} ${data.year}: feriados, boletas ${formatTasaCL(data.retencionHonorarios)} y SII`;
}

export function descripcionMes(data: MesData): string {
  const feriadosText =
    data.feriados.length === 1
      ? `1 feriado legal (${data.feriados[0].nombre})`
      : data.feriados.length > 1
        ? `${data.feriados.length} feriados legales`
        : 'sin feriados nacionales confirmados';

  if (data.utm && data.year === 2027 && data.month === 1) {
    const uf = data.ufCobertura
      ? `la UF diaria del ${Number(data.ufCobertura.desde.slice(8, 10))} al ${Number(data.ufCobertura.hasta.slice(8, 10))} de enero`
      : 'la UF';
    return `UTM enero 2027: ${formatCLP(data.utm)} según el SII. Convierte UTM a pesos y revisa ${uf}, Año Nuevo, plazos F29 y boletas al ${formatTasaCL(data.retencionHonorarios)}.`;
  }
  if (data.utm && data.ufResumen) {
    return `UTM ${data.nombre} ${data.year}: ${formatCLP(data.utm)} (SII), UF ${formatCLP2(data.ufResumen.valor)}, ${feriadosText} y plazos F29 en Chile. Convierte UF y UTM a pesos.`;
  }
  if (data.utm) {
    return `UTM ${data.nombre} ${data.year}: ${formatCLP(data.utm)} (SII), ${feriadosText} y vencimientos tributarios en Chile. Calcula UF y UTM a pesos.`;
  }
  if (data.utmProxima) {
    const n = data.feriados.length;
    const feriadosProximo =
      n > 0
        ? `${n} feriado${n === 1 ? '' : 's'} legal${n === 1 ? '' : 'es'}`
        : data.feriadosPendientes.length > 0
          ? 'feriados por confirmar'
          : 'sin feriados nacionales';
    return `${tituloMes(data)} en Chile: ${feriadosProximo}. La UTM sale cerca del ${fechaLarga(data.utmProxima.fecha)}; la de ${data.utmProxima.previaNombre} es ${formatCLP(data.utmProxima.previa)}. Calendario, UF, boletas y plazos F29.`;
  }
  const hito = data.year === 2027 ? (HITO_DESC_2027[data.month] ?? '') : '';
  const feriadosCorto =
    data.feriados.length === 0
      ? 'sin feriados confirmados'
      : data.feriados.length === 1 && data.feriados[0].nombre.length > 20
        ? '1 feriado legal'
        : feriadosText;
  return `UTM y UF ${data.nombre} ${data.year} (${data.ufResumen ? 'UTM por publicar' : 'por publicar'}), ${feriadosCorto}, boletas de honorarios al ${formatTasaCL(data.retencionHonorarios)}${hito} y plazos F29 del SII.`;
}

export function nombreDiaCorto(index: number): string {
  return ['L', 'M', 'X', 'J', 'V', 'S', 'D'][index];
}

export { diaSemana, fechaLarga };
