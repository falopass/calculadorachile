import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { DS_98_2026_URL, ZONAS_CHILE, formatearOffset, offsetMinutos, proximoCambioHora } from '@/lib/calculations/tiempo-chile';
import { RUTAS_DIFERENCIA_HORARIA } from '@/data/diferencia-horaria';
import PaginaUtilidad, { hoyIsoChile } from '../utilidades/_components/PaginaUtilidad';
import RelojesCliente from './RelojesCliente';

export const revalidate = 3600;

const PATH = '/hora-en-chile';
const TITULO = 'Hora en Chile ahora';

function fechaCambio(iso: string): string {
  return new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${iso}T12:00:00Z`));
}

export function generateMetadata() {
  const offset = formatearOffset(offsetMinutos('America/Santiago', new Date()));
  return buildPageMetadata({
    path: PATH,
    title: `Hora en Chile ahora (${offset})`,
    description: `Hora oficial exacta en Chile continental (${offset}), Magallanes y Aysén, e Isla de Pascua. Próximo cambio de hora y diferencia con otros países.`,
    keywords: ['hora en chile', 'hora chile', 'qué hora es en chile', 'hora oficial chile', 'hora santiago'],
  });
}

export default function Page() {
  const ahora = new Date();
  const zonas = ZONAS_CHILE.map((z) => ({
    id: z.id,
    nombre: z.nombre,
    timeZone: z.timeZone,
    offsetTexto: formatearOffset(offsetMinutos(z.timeZone, ahora)),
    detalle: z.detalle,
  }));
  const continental = zonas[0];
  const cambio = proximoCambioHora(ahora);
  const respuesta = `Chile continental está hoy en ${continental.offsetTexto}; Aysén y Magallanes mantienen horario de verano todo el año (UTC−3), e Isla de Pascua (Rapa Nui) va dos horas atrás de Santiago.${
    cambio ? ` El próximo cambio de hora es el ${fechaCambio(cambio.sabado)} a las 24:00.` : ''
  }`;

  const faqs = [
    { question: '¿Qué hora es en Chile?', answer: respuesta },
    {
      question: '¿Chile tiene una sola hora?',
      answer:
        'No. Tiene tres husos horarios oficiales: Chile continental (Arica y Parinacota a Los Lagos), Aysén y Magallanes (UTC−3 permanente todo el año) e Isla de Pascua / Rapa Nui (dos horas menos que el continente).',
    },
    {
      question: '¿Qué norma fija la hora oficial?',
      answer:
        'El Decreto Supremo 98 de 2026 del Ministerio del Interior fija el horario de verano desde el primer sábado de septiembre hasta el primer sábado de abril para los períodos 2026-2027, 2027-2028 y 2028-2029.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Hora en Chile' }]}
      eyebrow="Tiempo"
      titulo={TITULO}
      respuesta={respuesta}
      dateModified={hoyIsoChile()}
      fuentes={[{ name: 'Decreto Supremo 98 de 2026 (Interior): hora oficial (BCN)', url: DS_98_2026_URL }]}
      enlaces={[
        { href: '/cambio-de-hora-chile', label: 'Cambio de hora en Chile', description: 'Fechas de los próximos cambios y qué hacer con el reloj.' },
        { href: '/utilidades/cronometro-temporizador', label: 'Cronómetro y temporizador', description: 'Cronómetro con vueltas, alarma y Pomodoro.' },
        { href: '/calculadoras/calculadora-horas', label: 'Calculadora de horas', description: 'Suma y resta horas y minutos.' },
      ]}
      enlacesTitulo="Herramientas de tiempo"
      faqs={faqs}
      despues={
        <>
          <section aria-labelledby="zonas-chile">
            <h2 id="zonas-chile" className="text-2xl font-bold text-neutral-900">
              Husos horarios de Chile
            </h2>
            <ul className="mt-3 space-y-2">
              {zonas.map((z) => (
                <li key={z.id} className="rounded-2xl bg-neutral-50 px-4 py-3">
                  <span className="font-semibold text-neutral-900">{z.nombre}</span> · {z.offsetTexto}. {z.detalle}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="diferencias">
            <h2 id="diferencias" className="text-2xl font-bold text-neutral-900">
              Diferencia horaria de Chile con otros países
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {RUTAS_DIFERENCIA_HORARIA.map((r) => (
                <li key={r.slug}>
                  <Link href={`/diferencia-horaria/${r.slug}`} className="inline-flex rounded-full border border-neutral-300 px-3 py-1 text-sm text-neutral-800 hover:bg-neutral-50">
                    Chile y {r.pais}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      }
    >
      <RelojesCliente zonas={zonas.map(({ detalle: _detalle, ...z }) => z)} renderIso={ahora.toISOString()} />
      {cambio ? (
        <p className="mt-5 rounded-2xl border border-neutral-200 bg-white p-4 text-neutral-800">
          <strong>Próximo cambio de hora:</strong> {fechaCambio(cambio.sabado)} a las 24:00. {cambio.accion}{' '}
          <Link href="/cambio-de-hora-chile" className="font-semibold text-[var(--color-primary-600)] underline underline-offset-4">
            Ver detalles
          </Link>
        </p>
      ) : null}
    </PaginaUtilidad>
  );
}
