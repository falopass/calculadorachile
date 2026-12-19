import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  describirDiferencia,
  diferenciaConChile,
  fechaLargaConDia,
  formatearOffset,
  horaLocalDelCambio,
  offsetMinutos,
  transicionesOffset,
} from '@/lib/calculations/tiempo-chile';
import {
  RUTAS_DIFERENCIA_HORARIA,
  getRutaDiferenciaHoraria,
  type RutaDiferenciaHoraria,
} from '@/data/diferencia-horaria';
import PaginaUtilidad, { hoyIsoChile } from '../../utilidades/_components/PaginaUtilidad';
import RelojesCliente from '../../hora-en-chile/RelojesCliente';
import ComparadorHorario, { RelojesEnVivo } from './ComparadorHorario';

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

interface EventoCambioHora {
  instante: Date;
  /** «domingo 28 de marzo de 2027, a las 02:00 en Madrid». */
  cuando: string;
  /** «España (Madrid y Canarias) adelanta 1 hora (UTC+1 → UTC+2)». */
  cambio: string;
  /** Diferencia de cada ciudad con Santiago desde ese instante. */
  diferencias: { ciudad: string; horas: number }[];
}

/**
 * Próximos cambios de hora de Chile y del país de la ruta, agrupados por
 * instante, con la diferencia que queda después de cada uno (tzdata vía Intl).
 */
function eventosCambioHora(r: RutaDiferenciaHoraria, desde: Date, hasta: Date): EventoCambioHora[] {
  const ciudades = [r.principal, ...r.otras];
  const zonas = [{ nombre: 'Chile continental', ciudad: 'Santiago', timeZone: 'America/Santiago' }].concat(
    ciudades.map((c) => ({ nombre: c.ciudad, ciudad: c.ciudad, timeZone: c.timeZone })),
  );
  const porInstante = new Map<number, { instante: Date; zonas: { nombre: string; ciudad: string; timeZone: string; antes: number; despues: number }[] }>();
  for (const z of zonas) {
    for (const t of transicionesOffset(z.timeZone, desde, hasta)) {
      const clave = t.instante.getTime();
      const grupo = porInstante.get(clave) ?? { instante: t.instante, zonas: [] };
      grupo.zonas.push({ ...z, antes: t.antes, despues: t.despues });
      porInstante.set(clave, grupo);
    }
  }
  return [...porInstante.values()]
    .sort((a, b) => a.instante.getTime() - b.instante.getTime())
    .map(({ instante, zonas: cambian }) => {
      const primera = cambian[0];
      const local = horaLocalDelCambio(primera.timeZone, instante);
      const esChile = primera.timeZone === 'America/Santiago';
      const quien = esChile
        ? 'Chile continental'
        : cambian.length > 1
          ? `${r.pais} (${cambian.map((c) => c.nombre).join(' y ')})`
          : cambian[0].nombre;
      const delta = (primera.despues - primera.antes) / 60;
      const verbo = cambian.length > 1 && !esChile ? (delta > 0 ? 'adelantan' : 'atrasan') : delta > 0 ? 'adelanta' : 'atrasa';
      return {
        instante,
        cuando: `${fechaLargaConDia(local.fecha)}, a las ${local.hora} en ${primera.ciudad}`,
        cambio: `${quien} ${verbo} ${horasTxt(delta)} (${cambian.length > 1 ? `${primera.ciudad}: ` : ''}${formatearOffset(primera.antes)} → ${formatearOffset(primera.despues)})`,
        diferencias: ciudades.map((c) => ({ ciudad: c.ciudad, horas: diferenciaConChile(c.timeZone, instante) })),
      };
    });
}

export async function generateMetadata({ params }: { params: Params }) {
  const { ruta } = await params;
  const r = getRutaDiferenciaHoraria(ruta);
  if (!r) return buildPageMetadata({ path: `/diferencia-horaria/${ruta}`, title: 'Diferencia horaria', description: 'Diferencia horaria con Chile.', noIndex: true });
  const dif = diferenciaConChile(r.principal.timeZone, new Date());
  if (r.comparador && r.seoTitle) {
    // Piloto CTR 2026-12: title estático; la diferencia vigente va en la meta.
    return buildPageMetadata({
      path: `/diferencia-horaria/${r.slug}`,
      title: r.seoTitle,
      description: `${describirDiferencia(dif, r.principal.ciudad)} Convierte una fecha y hora entre Santiago, ${r.principal.ciudad} y ${r.otras.map((o) => o.ciudad.replace(/^Islas /, '')).join(', ')}, y revisa cuándo cambia la hora.`,
      keywords: [`hora en chile y ${r.pais.toLowerCase()}`, `diferencia horaria chile ${r.pais.toLowerCase()}`, `qué hora es ${r.enPais}`],
    });
  }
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

  const piloto = r.comparador === true;
  const eventos = piloto ? eventosCambioHora(r, ahora, new Date(ahora.getTime() + 400 * 86_400_000)) : [];
  const zonasComparador = [
    { id: 'santiago', nombre: 'Santiago', timeZone: 'America/Santiago' },
    ...ciudades.map((c) => ({ id: c.timeZone, nombre: c.ciudad.replace(/^Islas /, ''), timeZone: c.timeZone })),
  ];

  const faqs = [
    { question: `¿Cuántas horas de diferencia hay entre Chile y ${r.pais}?`, answer: respuesta },
    ...(eventos.length > 0
      ? [
          {
            question: `¿Cuándo cambia la hora en ${r.pais} y en Chile?`,
            answer: `${eventos
              .map(
                (e) =>
                  `${e.cuando.charAt(0).toUpperCase()}${e.cuando.slice(1)}: ${e.cambio}; desde ahí ${r.principal.ciudad} queda ${horasTxt(e.diferencias[0].horas)} ${e.diferencias[0].horas >= 0 ? 'adelante' : 'atrás'} de Santiago.`,
              )
              .join(' ')}`,
          },
        ]
      : []),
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
      titulo={r.h1 ?? `Diferencia horaria entre Chile y ${r.pais}`}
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
          {eventos.length > 0 && (
            <section aria-labelledby="cambios-de-hora">
              <h2 id="cambios-de-hora" className="text-2xl font-bold text-neutral-900">
                Cuándo cambia la diferencia horaria
              </h2>
              <p className="mt-2">
                Chile continental y {r.pais} cambian de hora en fechas distintas y en sentido inverso.
                Hasta el {eventos[0].cuando.split(',')[0]}, {r.principal.ciudad} está{' '}
                {horasTxt(diferenciaConChile(r.principal.timeZone, ahora))} adelante de Santiago. Después de cada
                cambio, la diferencia queda así:
              </p>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-neutral-200">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-700">
                      <th scope="col" className="px-3 py-2 font-semibold">Fecha y hora local</th>
                      <th scope="col" className="px-3 py-2 font-semibold">Qué cambia</th>
                      {ciudades.map((c) => (
                        <th key={c.timeZone} scope="col" className="px-3 py-2 font-semibold">
                          {c.ciudad.replace(/^Islas /, '')} vs. Santiago
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {eventos.map((e) => (
                      <tr key={e.instante.toISOString()} className="border-b border-neutral-100 align-top">
                        <td className="px-3 py-1.5">{e.cuando}</td>
                        <td className="px-3 py-1.5">{e.cambio}</td>
                        {e.diferencias.map((d) => (
                          <td key={d.ciudad} className="px-3 py-1.5 tabular-nums">
                            {d.horas >= 0 ? '+' : '−'}
                            {horasTxt(d.horas)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-sm text-neutral-500">
                Fechas según la base de zonas horarias IANA y, para Chile, el{' '}
                <Link href="/cambio-de-hora-chile" className="underline underline-offset-4">
                  calendario de cambio de hora
                </Link>{' '}
                fijado por decreto.
                {r.pais === 'España' && ' España sigue la regla de la Unión Europea: último domingo de marzo y de octubre.'}
              </p>
            </section>
          )}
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
      {piloto ? (
        <>
          <RelojesEnVivo zonas={zonasComparador} />
          <div className="mt-6">
            <ComparadorHorario zonas={zonasComparador} />
          </div>
        </>
      ) : (
        <RelojesCliente zonas={zonas} renderIso={ahora.toISOString()} />
      )}
    </PaginaUtilidad>
  );
}
