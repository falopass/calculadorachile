import ufDiaria2026 from '@/lib/values/uf-diaria-2026.json';
import ufDiaria2027 from '@/lib/values/uf-diaria-2027.json';
import utmMensual from '@/lib/values/utm-mensual.json';
import {
  CALENDARIO_INGRESO_MINIMO,
  UTM_SII_2026,
  APORTE_FAMILIAR_PERMANENTE,
  AGUINALDO_2026,
  AGUINALDO_PENSIONADOS_IPS_2026,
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

export interface MesData extends MesRef {
  ufDias: { fecha: string; valor: number }[];
  ufResumen?: { fecha: string; valor: number };
  utm?: number;
  uta?: number;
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
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=3707',
  };
  const permiso = {
    fuente: lrm,
    calculadoras: ['calculadora-permiso-circulacion'],
    articulos: ['permiso-circulacion-2027-calcular-plazo'],
  };
  if (year === 2027 && month === 2)
    push({
      fecha: '2027-02-01',
      estado: 'confirmado',
      titulo: 'Inicio renovación permiso de circulación 2027',
      detalle:
        'Autos, camionetas, motos, furgones y remolques livianos pueden renovar desde febrero. El vencimiento legal es el 31 de marzo.',
      ...permiso,
    });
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
      estado: 'pendiente',
      titulo: 'Aporte Familiar Permanente 2027',
      detalle: `Se paga habitualmente en marzo, pero el monto 2027 aún no tiene ley publicada. El monto 2026 fue ${formatCLP(APORTE_FAMILIAR_PERMANENTE.montoCLP)} por carga causante y no debe proyectarse como monto 2027.`,
      fuente: {
        label: 'ChileAtiende, Aporte Familiar Permanente',
        url: 'https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente',
      },
      calculadoras: ['calculadora-aporte-familiar-permanente'],
    });
  }
  if (year === 2027 && month === 4)
    push({
      estado: 'pendiente',
      titulo: 'Operación Renta 2027',
      detalle:
        'Abril es el mes legal de declaración anual por las rentas de 2026. El calendario específico del Formulario 22 y las devoluciones aún no está publicado.',
      fuente: {
        label: 'BCN, Ley sobre Impuesto a la Renta art. 69',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=6368',
      },
      calculadoras: ['calculadora-operacion-renta', 'calculadora-boleta-honorarios'],
    });
  if (year === 2027 && month === 5)
    push({
      fecha: '2027-05-31',
      estado: 'confirmado',
      titulo: 'Permiso de circulación de taxis y buses',
      detalle:
        'Vencimiento ordinario para taxis, buses y transporte colectivo de pasajeros; la segunda cuota vence en junio.',
      ...permiso,
    });
  if (year === 2027 && month === 8)
    push({
      fecha: '2027-08-31',
      estado: 'confirmado',
      titulo: 'Segunda cuota del permiso de autos',
      detalle:
        'Vence la segunda cuota para quienes fraccionaron en marzo. Se reajusta según el IPC del período legal.',
      ...permiso,
    });
  if (year === 2027 && month === 9)
    push({
      fecha: '2027-09-30',
      estado: 'confirmado',
      titulo: 'Permiso de circulación de camiones y maquinaria',
      detalle:
        'Vencimiento ordinario para camiones, tractocamiones, remolques sobre 1.750 kg y maquinaria motorizada.',
      ...permiso,
    });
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
      detalle: `Beneficio permanente que se paga en diciembre. El texto vigente fija ${formatCLP(AGUINALDO_2026.navidad)} o ${formatCLP(AGUINALDO_2026.navidad_tramo2_referencia_2025)} según la remuneración líquida de noviembre; puede cambiar si se publica una nueva ley de reajuste 2026.`,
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
      estado: 'pendiente',
      titulo: 'Aguinaldos y beneficios de fin de año',
      detalle:
        'Los montos del año correspondiente dependen de la legislación vigente. Si aún no están publicados, esta página los marca como pendientes y no los estima.',
      fuente: { label: 'ChileAtiende, beneficios IPS', url: 'https://www.chileatiende.gob.cl/' },
      calculadoras: ['calculadora-aguinaldo'],
    });
  }
  return out;
}

function pendientesDelMes(
  year: number,
  month: number,
  faltan: { uf: boolean; utm: boolean; sueldoMinimo: boolean },
): string[] {
  const out: string[] = [];
  if (faltan.uf)
    out.push(
      'UF: sin valores oficiales publicados para este mes. Se agregarán cuando la serie del Banco Central esté disponible en la fuente pública de valores.',
    );
  if (faltan.utm)
    out.push(
      'UTM: sin valor oficial publicado para este mes. Se agregará cuando el SII lo publique.',
    );
  if (faltan.sueldoMinimo)
    out.push(
      'Sueldo mínimo 2027: pendiente del decreto de Hacienda; la Ley 21.830 exige publicarlo a más tardar el 15 de enero de 2027.',
    );
  if (year === 2027 && month === 3)
    out.push(
      'Semana Santa 2027: la ley fija la regla, pero el Gobierno aún no publica el calendario oficial de feriados 2027.',
    );
  if (year === 2027 && month === 6)
    out.push('Día Nacional de los Pueblos Indígenas: fecha pendiente de confirmación oficial.');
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

function utmDelMes(year: number, month: number): number | undefined {
  if (year === 2026) return UTM_SII_2026[month];
  return UTM_MENSUALES?.[String(year)]?.[String(month)];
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
  const sueldo = sueldoMinimoMes(ref.year, ref.month);
  const lastUf = ufDias.at(-1);
  const updatedAt = [ufArchivo?.actualizadoEl, UTM_MENSUAL_ARCHIVO.actualizadoEl, '2026-11-30']
    .filter(Boolean)
    .sort()
    .at(-1)!;
  return {
    ...ref,
    ufDias,
    ufResumen: lastUf,
    utm,
    uta: utm ? utm * 12 : undefined,
    sueldoMinimo: sueldo,
    sueldoMinimoPendiente:
      !sueldo && ref.year === 2027
        ? 'Pendiente del decreto de Hacienda que la Ley 21.830 ordena dictar a más tardar el 15 de enero de 2027; el reajuste regirá desde el 1 de enero.'
        : undefined,
    feriados: feriados.verificados,
    feriadosPendientes: feriados.pendientes,
    calendario: construirCalendarioMes(ref.year, ref.month),
    vencimientos: vencimientosDelMes(ref.year, ref.month),
    pendientes: pendientesDelMes(ref.year, ref.month, {
      uf: ufDias.length === 0,
      utm: utm === undefined,
      sueldoMinimo: !sueldo,
    }),
    updatedAt,
  };
}

export function tituloMes(data: MesRef): string {
  return `${data.nombre[0].toUpperCase()}${data.nombre.slice(1)} ${data.year}`;
}

export function descripcionMes(data: MesData): string {
  const utmText = data.utm ? `UTM ${formatCLP(data.utm)}` : 'UTM pendiente';
  const ufText = data.ufResumen
    ? `UF del ${fechaLarga(data.ufResumen.fecha)} ${formatCLP2(data.ufResumen.valor)}`
    : 'UF pendiente';
  return `${tituloMes(data)} en Chile: calendario, feriados, ${ufText}, ${utmText}, sueldo mínimo y vencimientos tributarios con fuentes oficiales.`;
}

export function nombreDiaCorto(index: number): string {
  return ['L', 'M', 'X', 'J', 'V', 'S', 'D'][index];
}

export { diaSemana, fechaLarga };
