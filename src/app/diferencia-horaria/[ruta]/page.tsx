import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { describirDiferencia, diferenciaConChile, formatearOffset, offsetMinutos } from '@/lib/calculations/tiempo-chile';
import { RUTAS_DIFERENCIA_HORARIA, getRutaDiferenciaHoraria } from '@/data/diferencia-horaria';
import PaginaUtilidad, { hoyIsoChile } from '../../utilidades/_components/PaginaUtilidad';
import RelojesCliente from '../../hora-en-chile/RelojesCliente';

export const revalidate = 86400;
export const dynamicParams = true;

type Params = Promise<{ ruta: string }>;

export function generateStaticParams() {
  return RUTAS_DIFERENCIA_HORARIA.map((r) => ({ ruta: r.slug }));
}

const HORAS_EJEMPLO = [8, 12, 15, 18, 21];

function horasTxt(h: number): string {
  const abs = Math.abs(h);
  return `${abs.toLocaleString('es-CL', { maximumFractionDigits: 2 })} ${abs === 1 ? 'hora' : 'horas'}`;
}

function horaEn(horaChile: number, diferencia: number): string {
  const total = (((horaChile + diferencia) % 24) + 24) % 24;
  const h = Math.floor(total);
  const m = Math.round((total - h) * 60);
  const sufijo = horaChile + diferencia >= 24 ? ' (día siguiente)' : horaChile + diferencia < 0 ? ' (día anterior)' : '';
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}${sufijo}`;
}

export async function generateMetadata({ params }: { params: Params }) {
  const { ruta } = await params;
  const r = getRutaDiferenciaHoraria(ruta);
  if (!r) return buildPageMetadata({ path: `/diferencia-horaria/${ruta}`, title: 'Diferencia horaria', description: 'Diferencia horaria con Chile.', noIndex: true });
  const dif = diferenciaConChile(r.principal.timeZone, new Date());
  return buildPageMetadata({
    path: `/diferencia-horaria/${r.slug}`,
    title: `Diferencia horaria Chile ${r.pais}: ${dif === 0 ? 'misma hora' : `${dif > 0 ? '+' : '−'}${horasTxt(dif)}`}`.slice(0, 60),
    description: `${describirDiferencia(dif, r.principal.ciudad)} Hora actual en ${r.pais} y Chile, tabla de conversión y cambios por horario de verano.`,
    keywords: [`diferencia horaria chile ${r.pais.toLowerCase()}`, `hora en ${r.pais.toLowerCase()}`, `qué hora es ${r.enPais}`],
  });
}

export default async function Page({ params }: { params: Params }) {
  const { ruta } = await params;
  const r = getRutaDiferenciaHoraria(ruta);
  if (!r) notFound();

  const ahora = new Date();
  const dif = diferenciaConChile(r.principal.timeZone, ahora);
  const ciudades = [r.principal, ...r.otras];
  const respuesta = `${describirDiferencia(dif, r.principal.ciudad)} ${
    dif !== 0 ? `Cuando en Santiago son las 12:00, ${r.enPais} (${r.principal.ciudad}) son las ${horaEn(12, dif)}.` : ''
  } ${r.nota}`.trim();

  const zonas = [
    { id: 'chile', nombre: 'Santiago, Chile', timeZone: 'America/Santiago', offsetTexto: formatearOffset(offsetMinutos('America/Santiago', ahora)) },
    ...ciudades.slice(0, 2).map((c) => ({ id: c.timeZone, nombre: c.ciudad, timeZone: c.timeZone, offsetTexto: formatearOffset(offsetMinutos(c.timeZone, ahora)) })),
  ];

  const faqs = [
    { question: `¿Cuántas horas de diferencia hay entre Chile y ${r.pais}?`, answer: respuesta },
    {
      question: '¿La diferencia cambia durante el año?',
      answer: `Puede cambiar cuando Chile o ${r.pais} aplican horario de verano. Chile continental adelanta el reloj el primer sábado de septiembre y lo atrasa el primer sábado de abril. ${r.nota}`,
    },
    {
      question: `¿Qué hora es ahora ${r.enPais}?`,
      answer: `Revisa el reloj de esta página: se actualiza cada segundo con la zona horaria oficial ${r.principal.timeZone}.`,
    },
  ];

  return (
    <PaginaUtilidad
      path={`/diferencia-horaria/${r.slug}`}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Hora en Chile', path: '/hora-en-chile' }, { name: `Chile y ${r.pais}` }]}
      eyebrow="Diferencia horaria"
      titulo={`Diferencia horaria entre Chile y ${r.pais}`}
      respuesta={respuesta}
      dateModified={hoyIsoChile()}
      fuentes={[{ name: 'IANA Time Zone Database', url: 'https://www.iana.org/time-zones' }]}
      enlaces={[
        { href: '/hora-en-chile', label: 'Hora en Chile', description: 'Hora oficial en el continente, Magallanes e Isla de Pascua.' },
        { href: '/cambio-de-hora-chile', label: 'Cambio de hora en Chile', description: 'Fechas del horario de verano e invierno.' },
      ]}
      enlacesTitulo="Hora en Chile"
      faqs={faqs}
      despues={
        <>
          <section aria-labelledby="tabla-conversion">
            <h2 id="tabla-conversion" className="text-2xl font-bold text-neutral-900">
              Tabla de conversión de horas
            </h2>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-neutral-200">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-700">
                    <th scope="col" className="px-3 py-2 font-semibold">Santiago</th>
                    {ciudades.map((c) => (
                      <th key={c.timeZone} scope="col" className="px-3 py-2 font-semibold">
                        {c.ciudad}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {HORAS_EJEMPLO.map((h) => (
                    <tr key={h} className="border-b border-neutral-100">
                      <td className="px-3 py-1.5 tabular-nums">{String(h).padStart(2, '0')}:00</td>
                      {ciudades.map((c) => (
                        <td key={c.timeZone} className="px-3 py-1.5 tabular-nums">
                          {horaEn(h, diferenciaConChile(c.timeZone, ahora))}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-neutral-500">Calculado con las zonas horarias vigentes a la fecha de esta página.</p>
          </section>
          <section aria-labelledby="otros-paises">
            <h2 id="otros-paises" className="text-2xl font-bold text-neutral-900">
              Otros países
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {RUTAS_DIFERENCIA_HORARIA.filter((x) => x.slug !== r.slug).map((x) => (
                <li key={x.slug}>
                  <Link href={`/diferencia-horaria/${x.slug}`} className="inline-flex rounded-full border border-neutral-300 px-3 py-1 text-sm text-neutral-800 hover:bg-neutral-50">
                    {x.pais}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      }
    >
      <RelojesCliente zonas={zonas} renderIso={ahora.toISOString()} />
    </PaginaUtilidad>
  );
}
