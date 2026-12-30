import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  DS_1286_2018_URL,
  DS_98_2026_URL,
  cambiosHoraVigentes,
  diasHasta,
  proximoCambioHora,
} from '@/lib/calculations/tiempo-chile';
import PaginaUtilidad, { hoyIsoChile } from '../utilidades/_components/PaginaUtilidad';

export const revalidate = 3600;

const PATH = '/cambio-de-hora-chile';

function fechaLarga(iso: string): string {
  return new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${iso}T12:00:00Z`));
}

export function generateMetadata() {
  const cambio = proximoCambioHora();
  const anio = cambio?.sabado.slice(0, 4) ?? '';
  const fechaAb = cambio
    ? new Intl.DateTimeFormat('es-CL', {
        timeZone: 'UTC',
        weekday: 'long',
        day: 'numeric',
        month: 'short',
      })
        .format(new Date(`${cambio.sabado}T12:00:00Z`))
        .replace('.', '')
        .replace(',', '')
    : '';
  const accion = cambio?.tipo === 'verano' ? 'se adelanta' : 'se atrasa';
  const titulo = cambio
    ? `Cambio de hora ${anio} Chile: ${fechaAb} (${accion})`
    : 'Cambio de hora en Chile';
  return buildPageMetadata({
    path: PATH,
    title: titulo.slice(0, 60),
    description: cambio
      ? `El próximo cambio de hora en Chile es el ${fechaLarga(cambio.sabado)} a las 24:00: ${accion} 1 hora (${cambio.tipo === 'verano' ? 'UTC-3' : 'UTC-4'}). Fechas DS 98/2026 y regiones sin cambio.`
      : 'Fechas del cambio de hora en Chile según el decreto vigente.',
    keywords: ['cambio de hora chile', 'cuándo se cambia la hora', 'horario de verano chile', 'horario de invierno chile'],
  });
}

export default function Page() {
  const ahora = new Date();
  const cambios = cambiosHoraVigentes();
  const cambio = proximoCambioHora(ahora);
  const dias = cambio ? diasHasta(cambio.instante, ahora) : null;

  const respuesta = cambio
    ? `El próximo cambio de hora en Chile continental es el ${fechaLarga(cambio.sabado)} a las 24:00, en ${dias} ${dias === 1 ? 'día' : 'días'}: ${
        cambio.tipo === 'verano' ? 'se adelanta el reloj una hora y comienza el horario de verano (UTC−3)' : 'se atrasa el reloj una hora y comienza el horario de invierno (UTC−4)'
      }. En Isla de Pascua (Rapa Nui) el ajuste es el mismo sábado a las 22:00 hora local; Aysén y Magallanes no cambian la hora (UTC−3 todo el año).`
    : 'El decreto vigente (DS 98/2026) no fija nuevos cambios de hora después de abril de 2029. Revisa la publicación de un nuevo decreto en el Diario Oficial.';

  const faqs = [
    { question: '¿Cuándo es el próximo cambio de hora en Chile?', answer: respuesta },
    {
      question: '¿Hay que adelantar o atrasar el reloj?',
      answer:
        'En septiembre se adelanta (a las 24:00 del sábado pasa a ser la 01:00 del domingo) y en abril se atrasa (a las 24:00 del sábado vuelve a ser las 23:00). Los celulares cambian solos.',
    },
    {
      question: '¿Magallanes, Aysén e Isla de Pascua cambian la hora?',
      answer:
        'Aysén y Magallanes mantienen el horario de verano (UTC−3) durante todo el año y no modifican sus relojes. Isla de Pascua (Rapa Nui) sí cambia junto al continente, a las 22:00 hora local del mismo sábado (pasa entre UTC−5 en verano y UTC−6 en invierno).',
    },
    {
      question: '¿Hasta cuándo rige este calendario?',
      answer:
        'El DS 98 de 2026 fija los períodos 2026-2027, 2027-2028 y 2028-2029. Para años posteriores el Gobierno debe dictar un nuevo decreto.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Hora en Chile', path: '/hora-en-chile' }, { name: 'Cambio de hora' }]}
      eyebrow="Tiempo"
      titulo="Cambio de hora en Chile"
      respuesta={respuesta}
      dateModified={hoyIsoChile()}
      organismo="el Ministerio del Interior y el Diario Oficial"
      fuentes={[
        { name: 'Decreto Supremo 98 de 2026 (Interior): horario de verano 2026-2029 (BCN)', url: DS_98_2026_URL },
        { name: 'Decreto Supremo 1.286 de 2018: hora oficial de Chile (BCN)', url: DS_1286_2018_URL },
      ]}
      enlaces={[
        { href: '/hora-en-chile', label: 'Hora en Chile ahora', description: 'Hora exacta en el continente, Magallanes e Isla de Pascua.' },
        { href: '/proximo-feriado', label: 'Próximo feriado', description: 'Fecha y norma del próximo feriado nacional.' },
      ]}
      enlacesTitulo="Relacionado"
      faqs={faqs}
      despues={
        <section aria-labelledby="husos-cambio-hora">
          <h2 id="husos-cambio-hora" className="text-2xl font-bold text-neutral-900">
            Cómo aplica el DS 98/2026 en los tres husos horarios de Chile
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>Chile continental (Arica y Parinacota a Los Lagos):</strong> cambia a las 24:00 del primer sábado de septiembre (pasa a UTC−3) y a las 24:00 del primer sábado de abril (vuelve a UTC−4).
            </li>
            <li>
              <strong>Aysén y Magallanes (Coyhaique y Punta Arenas):</strong> mantienen UTC−3 todo el año, sin cambio de hora (DS 93/2025 y DS 98/2026).
            </li>
            <li>
              <strong>Isla de Pascua / Rapa Nui (Chile Insular Occidental):</strong> cambia el mismo sábado a las 22:00 hora local (UTC−5 en verano y UTC−6 en invierno), siempre dos horas atrás del continente.
            </li>
          </ul>
        </section>
      }
    >
      <div className="overflow-x-auto rounded-2xl border border-neutral-200">
        <table className="min-w-full text-sm">
          <caption className="sr-only">Calendario de cambios de hora fijado por el DS 98/2026</caption>
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-700">
              <th scope="col" className="px-3 py-2 font-semibold">Fecha (sábado a las 24:00)</th>
              <th scope="col" className="px-3 py-2 font-semibold">Cambio</th>
              <th scope="col" className="px-3 py-2 font-semibold">Reloj</th>
            </tr>
          </thead>
          <tbody>
            {cambios.map((c) => {
              const pasado = c.instante.getTime() <= ahora.getTime();
              const esProximo = cambio?.sabado === c.sabado;
              return (
                <tr key={c.sabado} className={`border-b border-neutral-100 ${esProximo ? 'bg-amber-50 font-semibold' : ''} ${pasado ? 'text-neutral-400' : 'text-neutral-800'}`}>
                  <td className="px-3 py-2 capitalize">{fechaLarga(c.sabado)}</td>
                  <td className="px-3 py-2">{c.tipo === 'verano' ? 'Inicio horario de verano (UTC−3)' : 'Inicio horario de invierno (UTC−4)'}</td>
                  <td className="px-3 py-2">{c.tipo === 'verano' ? 'Adelantar 1 hora' : 'Atrasar 1 hora'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </PaginaUtilidad>
  );
}
