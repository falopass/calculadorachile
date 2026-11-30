import ufDiaria2026 from '@/lib/values/uf-diaria-2026.json';
import {
  CALENDARIO_INGRESO_MINIMO,
  UTM_SII_2026,
  APORTE_FAMILIAR_PERMANENTE,
} from '@/lib/values/constants';
import {
  FERIADOS_2026,
  FERIADOS_2027,
  FERIADOS_NACIONALES_CALCULO,
  diaSemana,
  fechaLarga,
  type Feriado,
} from '@/lib/feriados';
import { formatCLP } from '@/lib/formatters';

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
  const mk = (day: number, titulo: string, detalle: string): VencimientoMes => {
    const base = iso(year, month, day);
    const fecha = siguienteDiaHabil(base);
    return {
      fecha,
      titulo,
      detalle: `${detalle} Fecha referencial calculada al día hábil siguiente si cae sábado, domingo o feriado; confirma el calendario mensual del SII.`,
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
      'Plazo posterior para declaraciones sin movimiento según la regla del SII.',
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
  if (month === 12)
    push({
      estado: 'pendiente',
      titulo: 'Aguinaldos y beneficios de fin de año',
      detalle:
        'Los aguinaldos del sector público y pensionados dependen de la ley anual. Si el monto del año correspondiente no está publicado, esta página lo marca como pendiente y no lo estima.',
      fuente: { label: 'ChileAtiende, beneficios IPS', url: 'https://www.chileatiende.gob.cl/' },
      calculadoras: ['calculadora-aguinaldo'],
      articulos: ['aguinaldo-navidad-2026-sector-publico', 'gratificacion-fin-de-ano-2026'],
    });
  return out;
}

function pendientesDelMes(year: number, month: number): string[] {
  const out: string[] = [];
  if (year === 2027) {
    out.push(
      'UF y UTM: sin valores oficiales publicados para este mes. Se agregarán cuando el Banco Central/SII los publique.',
    );
    out.push(
      'Sueldo mínimo 2027: pendiente del decreto de Hacienda; la Ley 21.830 exige publicarlo a más tardar el 15 de enero de 2027.',
    );
  }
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
const UF_SERIE_2026 = (ufDiaria2026 as { serie: UfSerieItem[] }).serie;

function sueldoMinimoMes(year: number, month: number): MesData['sueldoMinimo'] {
  if (year === 2026 && month <= 4)
    return {
      monto: 539000,
      label: 'Vigente del 1 de enero al 30 de abril de 2026 (Ley 21.751).',
      fuente: {
        label: 'Ministerio del Trabajo, Ley 21.751',
        url: 'https://www.mintrab.gob.cl/reajuste-al-ingreso-minimo-mensual/',
      },
    };
  if (year === 2026) {
    const tramo = CALENDARIO_INGRESO_MINIMO[0];
    return {
      monto: tramo.mensual,
      label: 'Vigente desde el 1 de mayo de 2026 (Ley 21.830).',
      fuente: {
        label: 'Dirección del Trabajo, ingreso mínimo mensual',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html',
      },
    };
  }
  return undefined;
}

export function getMesData(ref: MesRef): MesData {
  const feriados = feriadosDelMes(ref.year, ref.month);
  const prefix = `${ref.year}-${String(ref.month).padStart(2, '0')}`;
  const ufDias = ref.year === 2026 ? UF_SERIE_2026.filter((d) => d.fecha.startsWith(prefix)) : [];
  const utm = ref.year === 2026 ? UTM_SII_2026[ref.month] : undefined;
  const lastUf = ufDias.at(-1);
  return {
    ...ref,
    ufDias,
    ufResumen: lastUf,
    utm,
    uta: utm ? utm * 12 : undefined,
    sueldoMinimo: sueldoMinimoMes(ref.year, ref.month),
    sueldoMinimoPendiente:
      ref.year === 2027
        ? 'Pendiente del decreto de Hacienda que la Ley 21.830 ordena dictar a más tardar el 15 de enero de 2027; el reajuste regirá desde el 1 de enero.'
        : undefined,
    feriados: feriados.verificados,
    feriadosPendientes: feriados.pendientes,
    calendario: construirCalendarioMes(ref.year, ref.month),
    vencimientos: vencimientosDelMes(ref.year, ref.month),
    pendientes: pendientesDelMes(ref.year, ref.month),
    updatedAt: lastUf?.fecha ?? '2026-11-29',
  };
}

export function tituloMes(data: MesRef): string {
  return `${data.nombre[0].toUpperCase()}${data.nombre.slice(1)} ${data.year}`;
}

export function descripcionMes(data: MesData): string {
  const utmText = data.utm ? `UTM ${formatCLP(data.utm)}` : 'UTM pendiente';
  const ufText = data.ufResumen
    ? `UF al ${fechaLarga(data.ufResumen.fecha)} ${formatCLP(data.ufResumen.valor)}`
    : 'UF pendiente';
  return `${tituloMes(data)} en Chile: calendario, feriados, ${ufText}, ${utmText}, sueldo mínimo y vencimientos tributarios con fuentes oficiales.`;
}

export function nombreDiaCorto(index: number): string {
  return ['L', 'M', 'X', 'J', 'V', 'S', 'D'][index];
}

export { diaSemana, fechaLarga };
