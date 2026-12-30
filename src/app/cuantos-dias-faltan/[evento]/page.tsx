import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { proximoHito, semanasYDias, tituloConFecha, type HitoEvento } from '@/lib/calculations/fechas-eventos';
import { EVENTOS_CHILE, getEventoChile, hitosDelEvento } from '@/data/eventos-chile';
import PaginaUtilidad, { hoyIsoChile } from '../../utilidades/_components/PaginaUtilidad';

// Cuenta regresiva: se regenera cada hora para que el número de días cambie a medianoche.
export const revalidate = 3600;
export const dynamicParams = true;

type Params = Promise<{ evento: string }>;

export function generateStaticParams() {
  return EVENTOS_CHILE.map((e) => ({ evento: e.slug }));
}

function fechaLarga(iso: string): string {
  return new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${iso}T12:00:00Z`));
}

function rango(h: HitoEvento): string {
  return h.fin && h.fin !== h.inicio ? `del ${fechaLarga(h.inicio)} al ${fechaLarga(h.fin)}` : `el ${fechaLarga(h.inicio)}`;
}

export async function generateMetadata({ params }: { params: Params }) {
  const { evento } = await params;
  const e = getEventoChile(evento);
  const path = `/cuantos-dias-faltan/${evento}`;
  if (!e) return buildPageMetadata({ path, title: 'Cuántos días faltan', description: 'Cuenta regresiva.', noIndex: true });
  const hoy = hoyIsoChile();
  const p = proximoHito(hitosDelEvento(e, Number(hoy.slice(0, 4))), hoy);
  if (!p) {
    return buildPageMetadata({ path, title: `Cuántos días faltan para ${e.para}`.slice(0, 60), description: e.descripcion, noIndex: true });
  }
  const cuenta = p.enCurso ? 'Es hoy' : `${p.dias} ${p.dias === 1 ? 'día' : 'días'}`;
  return buildPageMetadata({
    path,
    title: e.fechaEnTitulo ? tituloConFecha(e.nombre, p) : `¿Cuántos días faltan para ${e.para}? ${cuenta}`.slice(0, 60),
    description: `${p.enCurso ? `${e.nombre} está en curso.` : `Faltan ${p.dias} días para ${e.para}`} (${rango(p.hito)}). ${e.descripcion}`.slice(0, 160),
    keywords: [`cuántos días faltan para ${e.para}`, `cuenta regresiva ${e.nombre.toLowerCase()}`, `${e.nombre.toLowerCase()} ${hoy.slice(0, 4)}`],
  });
}

export default async function Page({ params }: { params: Params }) {
  const { evento } = await params;
  const e = getEventoChile(evento);
  if (!e) notFound();

  const hoy = hoyIsoChile();
  const anio = Number(hoy.slice(0, 4));
  const hitos = hitosDelEvento(e, anio);
  const p = proximoHito(hitos, hoy);
  const siguientes = hitos
    .filter((h) => h.inicio > hoy && h !== p?.hito)
    .sort((a, b) => (a.inicio < b.inicio ? -1 : 1))
    .slice(0, 4);

  let respuesta: string;
  if (!p) respuesta = `Aún no hay una fecha confirmada para la próxima edición de ${e.nombre}. Revisa la fuente oficial.`;
  else if (p.enCurso) respuesta = `${e.nombre} está en curso: ${rango(p.hito)}.`;
  else {
    const sd = semanasYDias(p.dias);
    respuesta = `Faltan ${p.dias} ${p.dias === 1 ? 'día' : 'días'} para ${e.para}${p.dias >= 14 ? ` (${sd.semanas} semanas y ${sd.dias} días)` : ''}: ${rango(p.hito)}.${
      p.hito.tipo === 'estimada' ? ' Es una fecha estimada que aún no confirma el organizador.' : ''
    }`;
  }

  const anioHito = p?.hito.inicio.slice(0, 4);
  const faqs = [
    ...(e.fechaEnTitulo && p
      ? [
          {
            question: `¿Cuándo es ${e.para} ${anioHito}?`,
            answer: `Es ${rango(p.hito)}.${p.hito.tipo === 'estimada' ? ' Es una fecha estimada que aún no confirma el organizador.' : ''}`,
          },
        ]
      : []),
    { question: `¿Cuántos días faltan para ${e.para}?`, answer: respuesta },
    { question: `¿De dónde sale la fecha de ${e.nombre}?`, answer: `${e.contexto} Fuente: ${e.fuente.nombre}.` },
  ];

  return (
    <PaginaUtilidad
      path={`/cuantos-dias-faltan/${e.slug}`}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Utilidades', path: '/utilidades' }, { name: `Días para ${e.nombre}` }]}
      eyebrow="Cuenta regresiva"
      titulo={e.fechaEnTitulo && p ? `${e.nombre} ${anioHito}: cuándo es y cuántos días faltan` : `¿Cuántos días faltan para ${e.para}?`}
      respuesta={respuesta}
      dateModified={hoy}
      fuentes={[{ name: e.fuente.nombre, url: e.fuente.url }]}
      enlaces={e.enlaces.map((l) => ({ href: l.href, label: l.label, description: `Relacionado con ${e.nombre}.` }))}
      enlacesTitulo="Relacionado"
      faqs={faqs}
      despues={
        <>
          <section aria-labelledby="sobre-evento">
            <h2 id="sobre-evento" className="text-2xl font-bold text-neutral-900">
              Sobre {e.nombre}
            </h2>
            <p className="mt-2">{e.contexto}</p>
          </section>
          <section aria-labelledby="otras-cuentas">
            <h2 id="otras-cuentas" className="text-2xl font-bold text-neutral-900">
              Otras cuentas regresivas
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {EVENTOS_CHILE.filter((x) => x.slug !== e.slug).map((x) => (
                <li key={x.slug}>
                  <Link href={`/cuantos-dias-faltan/${x.slug}`} className="inline-flex rounded-full border border-neutral-300 px-3 py-1 text-sm text-neutral-800 hover:bg-neutral-50">
                    {x.nombre}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      }
    >
      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm" aria-labelledby="cuenta-regresiva">
        <h2 id="cuenta-regresiva" className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          {p ? p.hito.etiqueta : e.nombre}
        </h2>
        {p ? (
          <>
            <p className="mt-2 text-6xl font-bold tabular-nums text-neutral-950">{p.enCurso ? 'Hoy' : p.dias}</p>
            {!p.enCurso ? <p className="text-sm text-neutral-600">{p.dias === 1 ? 'día' : 'días'} restantes</p> : null}
            <p className="mt-3 capitalize text-neutral-800">{rango(p.hito)}</p>
            {p.hito.tipo === 'estimada' ? (
              <p className="mt-2 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Fecha estimada</p>
            ) : (
              <p className="mt-2 inline-flex rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700">
                {p.hito.tipo === 'oficial' ? 'Fecha oficial' : 'Fecha fija por calendario'}
              </p>
            )}
            {p.hito.nota ? <p className="mt-3 text-sm text-neutral-600">{p.hito.nota}</p> : null}
          </>
        ) : (
          <p className="mt-2 text-neutral-700">Sin fecha confirmada.</p>
        )}
        {siguientes.length > 0 ? (
          <div className="mt-6 border-t border-neutral-200 pt-4">
            <h3 className="font-semibold text-neutral-900">Fechas siguientes</h3>
            <ul className="mt-2 space-y-1 text-sm text-neutral-700">
              {siguientes.map((h) => (
                <li key={`${h.etiqueta}-${h.inicio}`}>
                  <span className="font-medium text-neutral-900">{h.etiqueta}:</span> {rango(h)}
                  {h.tipo === 'estimada' ? ' (estimada)' : ''}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </PaginaUtilidad>
  );
}
