import { buildPageMetadata } from '@/lib/seo/metadata';
import { NOMBRE_FASE, estadoLunar, fasesDelMes, type FaseLunar } from '@/lib/calculations/fases-luna';
import PaginaUtilidad, { hoyIsoChile } from '../utilidades/_components/PaginaUtilidad';

export const revalidate = 3600;

const PATH = '/fases-de-la-luna';
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function fechaHoraChile(fecha: Date): string {
  return new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(fecha);
}

function fechaCorta(fecha: Date): string {
  return new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', day: 'numeric', month: 'long' }).format(fecha);
}

/**
 * Luna vista desde Chile (hemisferio sur): en fase creciente se ilumina el lado
 * izquierdo y en menguante el derecho, al revés que en el hemisferio norte.
 */
function LunaSvg({ iluminacion, creciente }: { iluminacion: number; creciente: boolean }) {
  const R = 60;
  const k = Math.min(1, Math.max(0, iluminacion));
  const ladoDerecho = !creciente;
  const rx = Math.abs(1 - 2 * k) * R;
  const sweep1 = ladoDerecho ? 1 : 0;
  const sweep2 = ladoDerecho === k > 0.5 ? 1 : 0;
  const d = `M ${R} 0 A ${R} ${R} 0 0 ${sweep1} ${R} ${2 * R} A ${rx} ${R} 0 0 ${sweep2} ${R} 0 Z`;
  return (
    <svg viewBox={`0 0 ${2 * R} ${2 * R}`} width={140} height={140} role="img" aria-label={`Luna iluminada al ${Math.round(k * 100)}%`}>
      <circle cx={R} cy={R} r={R} fill="#262626" />
      {k > 0.01 ? <path d={d} fill="#f5f0dc" /> : null}
      <circle cx={R} cy={R} r={R - 0.5} fill="none" stroke="#a3a3a3" strokeWidth={1} />
    </svg>
  );
}

function ListaFases({ titulo, fases }: { titulo: string; fases: FaseLunar[] }) {
  return (
    <div>
      <h3 className="font-semibold capitalize text-neutral-900">{titulo}</h3>
      <ul className="mt-2 space-y-1 text-sm text-neutral-800">
        {fases.map((f) => (
          <li key={f.fecha.toISOString()} className="flex justify-between gap-3 rounded-xl bg-neutral-50 px-3 py-2">
            <span className="font-medium">{NOMBRE_FASE[f.tipo]}</span>
            <span className="capitalize">{fechaHoraChile(f.fecha)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function generateMetadata() {
  const e = estadoLunar(new Date());
  return buildPageMetadata({
    path: PATH,
    title: `Fase de la luna hoy en Chile: ${e.nombre}`.slice(0, 60),
    description: `Hoy la luna está en fase ${e.nombre.toLowerCase()}, iluminada al ${Math.round(e.iluminacion * 100)}%. Próxima luna llena el ${fechaCorta(e.proximaLlena)} y calendario lunar del mes en hora de Chile.`,
    keywords: ['fase de la luna hoy', 'luna hoy chile', 'calendario lunar', 'luna llena', 'próxima luna llena'],
  });
}

export default function Page() {
  const ahora = new Date();
  const hoy = hoyIsoChile();
  const anio = Number(hoy.slice(0, 4));
  const mes = Number(hoy.slice(5, 7));
  const sigAnio = mes === 12 ? anio + 1 : anio;
  const sigMes = mes === 12 ? 1 : mes + 1;
  const e = estadoLunar(ahora);
  const respuesta = `Hoy la luna está en fase ${e.nombre.toLowerCase()}, con ${e.edad.toLocaleString('es-CL')} días desde la luna nueva y ${Math.round(
    e.iluminacion * 100,
  )}% de su cara visible iluminada. La próxima luna llena es el ${fechaHoraChile(e.proximaLlena)} y la próxima luna nueva, el ${fechaHoraChile(e.proximaNueva)} (hora de Chile continental).`;

  const faqs = [
    { question: '¿En qué fase está la luna hoy?', answer: respuesta },
    {
      question: '¿Por qué la luna creciente se ve al revés en Chile?',
      answer:
        'Desde el hemisferio sur la luna se ve invertida respecto del hemisferio norte: la luna creciente se ilumina por la izquierda y tiene forma de «C», y la menguante se ilumina por la derecha.',
    },
    {
      question: '¿Cómo se calculan las fases?',
      answer:
        'Con los algoritmos astronómicos de Jean Meeus (capítulo 49 de Astronomical Algorithms), que dan el instante de cada fase con un error de pocos minutos, convertido a la hora oficial de Chile continental.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Utilidades', path: '/utilidades' }, { name: 'Fases de la luna' }]}
      eyebrow="Tiempo"
      titulo="Fases de la luna hoy en Chile"
      respuesta={respuesta}
      dateModified={hoy}
      fuentes={[
        { name: 'NASA — Moon Phases', url: 'https://science.nasa.gov/moon/moon-phases/' },
        { name: 'Departamento de Astronomía, Universidad de Chile', url: 'https://das.uchile.cl/' },
      ]}
      enlaces={[
        { href: '/hora-en-chile', label: 'Hora en Chile', description: 'Hora oficial en el continente, Magallanes e Isla de Pascua.' },
        { href: '/cambio-de-hora-chile', label: 'Cambio de hora', description: 'Fechas del horario de verano e invierno.' },
      ]}
      enlacesTitulo="Tiempo y calendario"
      faqs={faqs}
      despues={
        <section aria-labelledby="calendario-lunar">
          <h2 id="calendario-lunar" className="text-2xl font-bold text-neutral-900">
            Calendario lunar
          </h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <ListaFases titulo={`${MESES[mes - 1]} ${anio}`} fases={fasesDelMes(anio, mes)} />
            <ListaFases titulo={`${MESES[sigMes - 1]} ${sigAnio}`} fases={fasesDelMes(sigAnio, sigMes)} />
          </div>
        </section>
      }
    >
      <section className="flex flex-col items-center gap-6 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:flex-row" aria-labelledby="luna-hoy">
        <LunaSvg iluminacion={e.iluminacion} creciente={e.creciente} />
        <div>
          <h2 id="luna-hoy" className="text-2xl font-bold text-neutral-900">
            {e.nombre}
          </h2>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-neutral-700">
            <dt>Iluminación</dt>
            <dd className="font-semibold tabular-nums text-neutral-900">{Math.round(e.iluminacion * 100)}%</dd>
            <dt>Edad lunar</dt>
            <dd className="font-semibold tabular-nums text-neutral-900">{e.edad.toLocaleString('es-CL')} días</dd>
            <dt>Próxima llena</dt>
            <dd className="font-semibold capitalize text-neutral-900">{fechaCorta(e.proximaLlena)}</dd>
            <dt>Próxima nueva</dt>
            <dd className="font-semibold capitalize text-neutral-900">{fechaCorta(e.proximaNueva)}</dd>
          </dl>
        </div>
      </section>
    </PaginaUtilidad>
  );
}
