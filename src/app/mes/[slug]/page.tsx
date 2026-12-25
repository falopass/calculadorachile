import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CalendarDays, ExternalLink } from 'lucide-react';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import ConversorUtmMes from './ConversorUtmMes';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, faqPageSchema, webPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { formatCLP, formatCLP2 } from '@/lib/formatters';
import { calculators } from '@/data/calculators';
import { aniosUtm } from '@/data/uf-utm-historico';
import {
  descripcionMes,
  diaSemana,
  fechaLarga,
  getMesData,
  getMesRef,
  mesRelativo,
  mesSlug,
  mesesDisponibles,
  nombreDiaCorto,
  tituloMes,
  tituloSeoMes,
} from '@/lib/meses';
import InternalResourceLinks, { OFFICIAL_DATA_LINKS } from '@/components/seo/InternalResourceLinks';

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return mesesDisponibles.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const ref = getMesRef(slug);
  if (!ref)
    return buildPageMetadata({
      path: `/mes/${slug}`,
      title: 'Mes no encontrado',
      description: 'El mes solicitado no existe.',
      noIndex: true,
    });
  const data = getMesData(ref);
  return buildPageMetadata({
    path: `/mes/${slug}`,
    title: tituloSeoMes(data),
    description: descripcionMes(data),
    modifiedTime: data.updatedAt,
  });
}

function formatTasa(tasa: number): string {
  return `${tasa.toLocaleString('es-CL', { maximumFractionDigits: 2 })}%`;
}

export default async function MesPage({ params }: Props) {
  const { slug } = await params;
  const ref = getMesRef(slug);
  if (!ref) notFound();
  const data = getMesData(ref);
  const title = `${tituloMes(data)} en Chile`;
  const seoTitle = tituloSeoMes(data);
  const url = absoluteUrl(`/mes/${slug}`);
  const tasaHonorariosLabel = formatTasa(data.retencionHonorarios);
  const proxima = data.utmProxima;
  const vecinos = [-1, 1]
    .map((delta) => mesRelativo(data.year, data.month, delta))
    .map((m) => getMesRef(mesSlug(m.year, m.month)));
  const cobertura = data.ufCobertura;
  const ufParcial = cobertura && !cobertura.completa ? cobertura : undefined;
  const diaNum = (fecha: string) => Number(fecha.slice(8, 10));
  const tablaUtmAnual = aniosUtm().includes(data.year) ? `/utm/${data.year}` : null;
  const ufPrimerDia = data.ufDias[0];

  const calcSlugs = [
    ...new Set([
      'calculadora-uf-clp',
      'calculadora-utm-clp',
      ...(data.year === 2027 ? ['calculadora-boleta-honorarios'] : []),
      ...data.vencimientos.flatMap((v) => v.calculadoras ?? []),
    ]),
  ];
  const calcLinks = calcSlugs.map((s) => calculators.find((c) => c.slug === s)).filter(Boolean);
  const articleSlugs = [...new Set(data.vencimientos.flatMap((v) => v.articulos ?? []))];

  const faq = [
    {
      question: `¿Cuántos feriados tiene ${data.nombre} de ${data.year}?`,
      answer:
        data.feriados.length > 0
          ? `${data.nombre[0].toUpperCase()}${data.nombre.slice(1)} de ${data.year} tiene ${data.feriados.length} feriado(s) nacional(es) con fecha confirmada por ley (${data.feriados.map((f) => `${fechaLarga(f.fecha)}: ${f.nombre}`).join('; ')})${data.feriadosPendientes.length ? `, además de ${data.feriadosPendientes.length} fecha(s) sujeta(s) a confirmación del calendario oficial` : ''}.`
          : data.feriadosPendientes.length > 0
            ? `Hay ${data.feriadosPendientes.length} fecha(s) regulada(s) por ley (${data.feriadosPendientes.map((f) => `${f.nombre}, ${fechaLarga(f.fecha)}`).join('; ')}) a la espera de confirmación en el calendario oficial de gob.cl.`
            : `No hay feriados nacionales en ${data.nombre} de ${data.year}.`,
    },
    {
      question: `¿Cuál es la UTM de ${data.nombre} de ${data.year}?`,
      answer: data.utm
        ? `La UTM publicada por el SII para ${data.nombre} de ${data.year} es ${formatCLP(data.utm)} (1 UTA = ${formatCLP(data.utm * 12)}).`
        : proxima
          ? `La UTM de ${data.nombre} de ${data.year} sale cerca del ${fechaLarga(proxima.fecha)} de ${proxima.fecha.slice(0, 4)}, cuando el INE informa el IPC de ${proxima.ipcNombre} y el SII actualiza su tabla. La última publicada es la de ${proxima.previaNombre}: ${formatCLP(proxima.previa)}.`
          : `La UTM de ${data.nombre} de ${data.year} la publica el SII mensualmente según la variación del IPC. Apenas exista valor oficial se muestra en esta página; mientras tanto puedes convertir el valor vigente en la calculadora de UTM a pesos.`,
    },
    ...(data.year === 2027
      ? [
          {
            question: `¿Cuál es la retención de boletas de honorarios en ${data.nombre} de 2027?`,
            answer: `Desde el 1 de enero de 2027 la retención legal de boletas de honorarios sube a ${tasaHonorariosLabel} sobre el monto bruto (Ley 21.133), frente al 15,25% que rigió durante 2026.`,
          },
        ]
      : []),
    {
      question: `¿Cuál es el sueldo mínimo en ${data.nombre} de ${data.year}?`,
      answer: data.sueldoMinimo
        ? `El ingreso mínimo mensual general es ${formatCLP(data.sueldoMinimo.monto)}. ${data.sueldoMinimo.label}`
        : 'La Ley 21.830 fija el reajuste del ingreso mínimo (sobre la base de $553.553) desde el 1 de enero de 2027 según el IPC acumulado de mayo a diciembre de 2026, mediante decreto de Hacienda que debe dictarse a más tardar el 15 de enero de 2027.',
    },
  ];

  const ufResumenTexto =
    ufParcial && ufPrimerDia && data.ufResumen
      ? `, la UF publicada va del ${diaNum(ufParcial.desde)} al ${diaNum(ufParcial.hasta)} de ${data.nombre} (${formatCLP2(ufPrimerDia.valor)} a ${formatCLP2(data.ufResumen.valor)})`
      : data.ufResumen
        ? `, la UF registrada al ${fechaLarga(data.ufResumen.fecha)} es ${formatCLP2(data.ufResumen.valor)}`
        : '';
  const n = data.feriados.length;
  const feriadosTexto =
    n > 0
      ? `hay ${n} feriado${n === 1 ? '' : 's'} legal${n === 1 ? '' : 'es'}`
      : data.feriadosPendientes.length > 0
        ? 'hay feriados por confirmar'
        : 'no hay feriados nacionales';
  const resumenMes = data.utm
    ? `En ${data.nombre} de ${data.year} la UTM oficial del SII es ${formatCLP(data.utm)}${ufResumenTexto}, ${feriadosTexto} y rige retención de boletas de ${tasaHonorariosLabel}.`
    : `En ${data.nombre} de ${data.year} ${feriadosTexto} en Chile, la retención de boletas de honorarios es de ${tasaHonorariosLabel} (Ley 21.133) y corren los vencimientos tributarios del SII. La UF y la UTM del mes se incorporan automáticamente al ser publicadas por el Banco Central y el SII.`;

  const schemas = [
    webPageSchema({
      url,
      name: seoTitle,
      description: descripcionMes(data),
      dateModified: data.updatedAt,
    }),
    breadcrumbSchema([
      { name: 'Inicio', path: '/' },
      { name: 'Mes a mes', path: '/mes' },
      { name: tituloMes(data) },
    ]),
    faqPageSchema(faq),
  ];

  const ufSection = (
    <section
      id="uf-dia-a-dia"
      className={`mx-auto max-w-6xl scroll-mt-24 ${ufParcial ? 'mt-8' : 'mt-12'}`}
    >
      <h2 className="text-2xl font-bold">
        UF día a día en {data.nombre} de {data.year}
      </h2>
      {ufParcial && (
        <p className="mt-2 text-sm text-[var(--foreground-secondary)]">
          Valores confirmados del {fechaLarga(ufParcial.desde)} al {fechaLarga(ufParcial.hasta)} de{' '}
          {data.year}. Del {diaNum(ufParcial.pendienteDesde!)} al {diaNum(ufParcial.finMes)} de{' '}
          {data.nombre}, la UF queda pendiente de la próxima publicación del SII, que se hace el
          día 9 con el IPC del mes anterior.
        </p>
      )}
      {data.ufDias.length ? (
        <div className="mt-4 overflow-x-auto rounded-2xl border bg-[var(--surface)]">
          <table className="w-full text-sm">
            <caption className="sr-only">
              Valor diario de la UF en {data.nombre} de {data.year}
            </caption>
            <thead>
              <tr className="text-left">
                <th scope="col" className="p-3">Fecha</th>
                <th scope="col" className="p-3">Día</th>
                <th scope="col" className="p-3">Valor UF</th>
              </tr>
            </thead>
            <tbody>
              {data.ufDias.map((d) => (
                <tr key={d.fecha} className="border-t">
                  <td className="p-3">{fechaLarga(d.fecha)}</td>
                  <td className="p-3 capitalize">{diaSemana(d.fecha)}</td>
                  <td className="p-3 font-semibold tabular-nums">{formatCLP2(d.valor)}</td>
                </tr>
              ))}
              {ufParcial && (
                <tr className="border-t bg-amber-50">
                  <td className="p-3">
                    {diaNum(ufParcial.pendienteDesde!)} al {diaNum(ufParcial.finMes)} de{' '}
                    {data.nombre}
                  </td>
                  <td className="p-3">—</td>
                  <td className="p-3 text-[var(--foreground-secondary)]">
                    Pendiente de publicación SII
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--foreground-secondary)]">
          <p>
            El Banco Central de Chile publica la serie diaria de la UF el día 9 de cada mes para
            el período que va del día 10 al día 9 del mes siguiente. Apenas se publique la serie
            oficial de {data.nombre} de {data.year}, aparecerá completa en esta tabla.
          </p>
          <p className="mt-2">
            <Link
              href="/calculadoras/calculadora-uf-clp"
              className="font-medium text-[var(--accent)] hover:underline"
            >
              Consultar el valor de la UF hoy y convertir a pesos →
            </Link>
          </p>
        </div>
      )}
      {cobertura && (
        <p className="mt-2 text-xs text-[var(--foreground-muted)]">
          Fuente oficial:{' '}
          <a
            href={cobertura.fuente.url}
            target="_blank"
            rel="noopener"
            className="font-medium text-[var(--accent)] hover:underline"
          >
            {cobertura.fuente.label}
          </a>
          .{' '}
          {ufParcial && (
            <Link href="/calculadoras/calculadora-uf-clp" className="text-[var(--accent)] hover:underline">
              Convertir UF a pesos con el valor del día
            </Link>
          )}
        </p>
      )}
      <p className="mt-2 text-xs text-[var(--foreground-muted)]">
        Serie UF incorporada al repositorio desde mindicador.cl, espejo público utilizado por el
        pipeline de valores, y complementada con los valores ya publicados por el SII; la serie
        oficial de referencia es el Banco Central de Chile.
      </p>
    </section>
  );

  return (
    <>
      <JsonLd id="mes-schemas" data={schemas} />
      <div className="container-base py-8 md:py-12">
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: '/' },
            { label: 'Mes a mes', href: '/mes' },
            { label: tituloMes(data) },
          ]}
        />
        <header className="mx-auto mt-6 max-w-4xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[var(--accent-muted)] px-3 py-1.5 text-sm font-semibold text-[var(--accent)]">
            <CalendarDays className="h-4 w-4" /> Calendario mensual oficial Chile
          </div>
          <h1 className="heading-display text-3xl md:text-5xl">
            {data.utm && data.year >= 2027
              ? `UTM ${data.nombre} ${data.year} en pesos: ${formatCLP(data.utm)}, calculadora y UF por día`
              : data.utm
                ? `${title}: UTM ${formatCLP(data.utm)}, UF y feriados`
                : proxima
                  ? `${title}: feriados, calendario, UTM y UF`
                  : `${title}: feriados, boletas ${tasaHonorariosLabel} y plazos SII`}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[var(--foreground-secondary)]">
            {descripcionMes(data)}
          </p>
          <p className="mt-3 text-sm text-[var(--foreground-muted)]">
            Actualizado con normativa e indicadores publicados al {fechaLarga(data.updatedAt)} de{' '}
            {data.updatedAt.slice(0, 4)}.
          </p>
          <p className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-relaxed text-[var(--foreground-secondary)]">
            <strong className="text-[var(--foreground)]">Resumen oficial:</strong> {resumenMes}
          </p>

          {/* Accesos directos prominentes a los conversores de UF y UTM */}
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/calculadoras/calculadora-uf-clp"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
            >
              Convertir UF a pesos hoy
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={data.utm ? '#convertir-utm' : '/calculadoras/calculadora-utm-clp'}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {data.utm
                ? `Calcular UTM ${data.nombre} (${formatCLP(data.utm)})`
                : 'Convertir UTM a pesos hoy'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            {data.year === 2027 && (
              <Link
                href="/calculadoras/calculadora-boleta-honorarios"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Boleta de honorarios 16% (2027)
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </header>

        <section className="mx-auto mt-8 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ufParcial && ufPrimerDia ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="text-xs uppercase text-[var(--foreground-muted)]">
                UF del {diaNum(ufParcial.desde)} al {diaNum(ufParcial.hasta)} de {data.nombre}
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums">
                {formatCLP2(ufPrimerDia.valor)}
              </p>
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                Valor del {fechaLarga(ufPrimerDia.fecha)}. Del {diaNum(ufParcial.pendienteDesde!)}{' '}
                al {diaNum(ufParcial.finMes)}: pendiente de la próxima publicación del SII.
              </p>
              <a
                href="#uf-dia-a-dia"
                className="mt-2 inline-block text-xs font-medium text-[var(--accent)] hover:underline"
              >
                Ver los {data.ufDias.length} valores diarios →
              </a>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="text-xs uppercase text-[var(--foreground-muted)]">UF del mes</p>
              <p className="mt-2 text-2xl font-bold tabular-nums">
                {data.ufResumen ? formatCLP2(data.ufResumen.valor) : 'Por publicar'}
              </p>
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                {data.ufResumen
                  ? `Valor para el ${fechaLarga(data.ufResumen.fecha)}`
                  : 'BCCh publica el día 9 del mes previo'}
              </p>
              <Link
                href="/calculadoras/calculadora-uf-clp"
                className="mt-2 inline-block text-xs font-medium text-[var(--accent)] hover:underline"
              >
                {data.ufResumen ? 'Convertir UF a pesos →' : 'Ver valor UF hoy →'}
              </Link>
            </div>
          )}

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs uppercase text-[var(--foreground-muted)]">UTM</p>
            <p className="mt-2 text-2xl font-bold tabular-nums">
              {data.utm ? formatCLP(data.utm) : 'Por publicar'}
            </p>
            <p className="mt-1 text-xs text-[var(--foreground-muted)]">
              {data.utm
                ? 'Valor mensual SII'
                : proxima
                  ? `Sale cerca del ${fechaLarga(proxima.fecha)}; la de ${proxima.previaNombre} es ${formatCLP(proxima.previa)}`
                  : 'Publicación mensual SII según IPC'}
            </p>
            <Link
              href={data.utm ? '#convertir-utm' : '/calculadoras/calculadora-utm-clp'}
              className="mt-2 inline-block text-xs font-medium text-[var(--accent)] hover:underline"
            >
              {data.utm ? 'Convertir UTM a pesos →' : 'Ver UTM vigente →'}
            </Link>
            {tablaUtmAnual && (
              <Link
                href={tablaUtmAnual}
                className="mt-1 block text-xs font-medium text-[var(--accent)] hover:underline"
              >
                Valores UTM y UTA de {data.year} →
              </Link>
            )}
          </div>

          {data.uta ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="text-xs uppercase text-[var(--foreground-muted)]">UTA</p>
              <p className="mt-2 text-2xl font-bold tabular-nums">{formatCLP(data.uta)}</p>
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">12 veces la UTM</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="text-xs uppercase text-[var(--foreground-muted)]">
                Retención honorarios
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums">{tasaHonorariosLabel}</p>
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                Vigente todo {data.year} (Ley 21.133)
              </p>
              <Link
                href="/calculadoras/calculadora-boleta-honorarios"
                className="mt-2 inline-block text-xs font-medium text-[var(--accent)] hover:underline"
              >
                Calcular boleta {tasaHonorariosLabel} →
              </Link>
            </div>
          )}

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs uppercase text-[var(--foreground-muted)]">Sueldo mínimo</p>
            <p className="mt-2 text-2xl font-bold tabular-nums">
              {data.sueldoMinimo ? formatCLP(data.sueldoMinimo.monto) : '$553.553 + IPC'}
            </p>
            <p className="mt-1 text-xs text-[var(--foreground-muted)]">
              {data.sueldoMinimo
                ? data.sueldoMinimo.label
                : 'Ley 21.830: decreto de Hacienda hasta 15-01-2027'}
            </p>
          </div>
        </section>

        {data.utm ? (
          <ConversorUtmMes periodo={`${data.nombre} de ${data.year}`} valorUTM={data.utm} />
        ) : null}

        {proxima && (
          <section
            aria-labelledby="cuando-sale-utm"
            className="mx-auto mt-6 max-w-5xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <h2 id="cuando-sale-utm" className="text-xl font-bold">
              ¿Cuándo sale la UTM de {data.nombre} de {data.year}?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              Cerca del{' '}
              <strong className="text-[var(--foreground)]">
                {diaSemana(proxima.fecha)} {fechaLarga(proxima.fecha)} de {proxima.fecha.slice(0, 4)}
              </strong>
              . Ese día corresponde que el{' '}
              <a
                href="https://www.ine.gob.cl/inicio/agendaestadistica"
                target="_blank"
                rel="noopener"
                className="font-medium text-[var(--accent)] hover:underline"
              >
                INE
              </a>{' '}
              informe el IPC de {proxima.ipcNombre} (lo publica el día 8 de cada mes o el hábil
              anterior), y con ese dato el{' '}
              <a
                href={`https://www.sii.cl/valores_y_fechas/utm/utm${data.year}.htm`}
                target="_blank"
                rel="noopener"
                className="font-medium text-[var(--accent)] hover:underline"
              >
                SII
              </a>{' '}
              fija la UTM de {data.nombre}. La de {proxima.previaNombre} es{' '}
              {formatCLP(proxima.previa)}.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="pb-2 text-left text-[var(--foreground-secondary)]">
                  Cuánto quedaría según el IPC de {proxima.ipcNombre}
                </caption>
                <thead>
                  <tr className="text-left">
                    <th scope="col" className="py-2 pr-4">Si el IPC es</th>
                    <th scope="col" className="py-2 pr-4">UTM de {data.nombre}</th>
                    <th scope="col" className="py-2">Cambio</th>
                  </tr>
                </thead>
                <tbody>
                  {[-0.2, 0, 0.2, 0.4, 0.6].map((ipc) => {
                    const utm = Math.round(proxima.previa * (1 + ipc / 100));
                    const cambio = utm - proxima.previa;
                    return (
                      <tr key={ipc} className="border-t border-[var(--border)]">
                        <th scope="row" className="py-2 pr-4 text-left font-medium">
                          {ipc < 0 ? '−' : ''}
                          {Math.abs(ipc).toLocaleString('es-CL', { minimumFractionDigits: 1 })}%
                        </th>
                        <td className="py-2 pr-4 font-semibold tabular-nums">{formatCLP(utm)}</td>
                        <td className="py-2 tabular-nums">
                          {cambio > 0 ? '+' : cambio < 0 ? '−' : ''}
                          {formatCLP(Math.abs(cambio))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-[var(--foreground-muted)]">
              Es solo la cuenta «UTM de {proxima.previaNombre} más el IPC», no un pronóstico. El
              valor oficial es el que publica el SII y aparecerá en esta página.
            </p>
          </section>
        )}

        <nav aria-label="Mes anterior y siguiente" className="mx-auto mt-4 flex max-w-5xl flex-wrap gap-3 text-sm">
          {vecinos.map(
            (m) =>
              m && (
                <Link
                  key={m.slug}
                  href={`/mes/${m.slug}`}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-semibold hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  UTM y UF de {m.nombre} {m.year}
                </Link>
              ),
          )}
        </nav>

        {ufParcial && ufSection}

        <div className="mx-auto mt-4 max-w-5xl">
          <DisclaimerYMYL organismo="los organismos oficiales citados en cada tarjeta" />
          <p className="mt-1 text-sm text-[var(--foreground-muted)]">
            Los plazos marcados como referenciales se calculan con la regla general y deben
            confirmarse con el calendario oficial del SII o el organismo correspondiente.
          </p>
        </div>

        <div className="mx-auto mt-10 grid max-w-6xl gap-8 lg:grid-cols-12">
          <section className="min-w-0 lg:col-span-7">
            <h2 className="text-2xl font-bold">
              Calendario de {data.nombre} de {data.year}
            </h2>
            <div className="mt-4 overflow-x-auto rounded-2xl border bg-[var(--surface)] p-3">
              <table className="w-full table-fixed border-separate border-spacing-1 text-center text-sm">
                <thead>
                  <tr>
                    {Array.from({ length: 7 }, (_, i) => (
                      <th key={i} className="p-2 text-xs font-bold text-[var(--foreground-muted)]">
                        {nombreDiaCorto(i)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.calendario.map((week, wi) => (
                    <tr key={wi}>
                      {week.map((d) => (
                        <td
                          key={d.iso}
                          className={`rounded-lg px-0.5 py-2 align-top sm:px-2 ${d.inMonth ? 'bg-[var(--background)]' : 'text-[var(--foreground-muted)] opacity-45'} ${d.feriado ? 'border border-[var(--accent)] bg-[var(--accent-muted)] font-semibold' : ''}`}
                          title={d.feriado}
                        >
                          <span className="block text-sm">{d.day}</span>
                          {d.feriado && (
                            <span className="block text-[10px] leading-tight text-[var(--accent)]">
                              {d.feriadoPendiente ? 'por confirmar' : 'feriado'}
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-[var(--foreground-muted)]">
              Semana comenzando el lunes. Las fechas móviles se ajustan al calendario oficial de
              gob.cl apenas se publica.
            </p>

            <h2 className="mt-10 text-2xl font-bold">Feriados de {data.nombre}</h2>
            {data.feriados.length ? (
              <div className="mt-4 overflow-x-auto rounded-2xl border bg-[var(--surface)]">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left">
                      <th className="p-3">Fecha</th>
                      <th className="p-3">Día</th>
                      <th className="p-3">Feriado</th>
                      <th className="p-3">Irrenunciable</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.feriados.map((f) => (
                      <tr key={f.fecha} className="border-t">
                        <td className="p-3">{fechaLarga(f.fecha)}</td>
                        <td className="p-3 capitalize">{diaSemana(f.fecha)}</td>
                        <td className="p-3">{f.nombre}</td>
                        <td className="p-3">{f.irrenunciable ? 'Sí' : 'No'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-[var(--foreground-secondary)]">
                No hay feriados nacionales fijos en este mes.
              </p>
            )}
            {data.feriadosPendientes.length > 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
                <strong>Fechas sujetas a confirmación oficial:</strong>{' '}
                {data.feriadosPendientes
                  .map(
                    (f) =>
                      `${f.nombre} (${fechaLarga(f.fecha)} según regla legal ${f.norma}, por confirmar en gob.cl)`,
                  )
                  .join('; ')}
                .
                {data.year === 2027 && data.month === 3 && (
                  <>
                    {' '}
                    <Link
                      className="font-semibold text-[var(--accent)] hover:underline"
                      href="/guias/semana-santa-2027-chile"
                    >
                      Semana Santa 2027: cuántos días libres tienes según tu jornada
                    </Link>
                    .
                  </>
                )}
              </div>
            )}
          </section>

          <aside className="lg:col-span-5">
            <section className="rounded-2xl border bg-[var(--surface)] p-5">
              <h2 className="text-xl font-bold">Vencimientos, hitos y pagos del mes</h2>
              <div className="mt-4 space-y-4">
                {data.vencimientos.map((v) => (
                  <article
                    key={`${v.titulo}-${v.fecha ?? 'sin-fecha'}`}
                    className="border-b pb-4 last:border-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{v.titulo}</h3>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {v.estado}
                      </span>
                    </div>
                    {v.fecha && (
                      <p className="mt-1 text-sm font-medium text-[var(--accent)]">
                        {fechaLarga(v.fecha)} de {v.fecha.slice(0, 4)}
                      </p>
                    )}
                    <p className="mt-1 text-sm text-[var(--foreground-secondary)]">{v.detalle}</p>
                    <a
                      href={v.fuente.url}
                      target="_blank"
                      rel="noopener"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]"
                    >
                      {v.fuente.label}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </article>
                ))}
              </div>
            </section>
            {data.pendientes.length > 0 && (
              <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <h2 className="text-lg font-bold">Publicaciones oficiales en curso</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
                  {data.pendientes.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </section>
            )}
            {calcLinks.length > 0 && (
              <section className="mt-6 rounded-2xl border bg-[var(--surface)] p-5">
                <h2 className="text-lg font-bold">Calculadoras útiles este mes</h2>
                <div className="mt-3 grid gap-2">
                  {calcLinks.map((c) => (
                    <Link
                      key={c!.id}
                      href={`/calculadoras/${c!.slug}`}
                      className="rounded-xl border p-3 text-sm font-medium hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {c!.name}
                    </Link>
                  ))}
                </div>
              </section>
            )}
            <section className="mt-6 rounded-2xl border bg-[var(--surface)] p-5">
              <h2 className="text-lg font-bold">Leer más</h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    className="text-[var(--accent)] hover:underline"
                    href="/guias/feriados-chile-2027"
                  >
                    Feriados Chile 2027: calendario completo
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-[var(--accent)] hover:underline"
                    href="/guias/preparacion-operacion-renta-2027-checklist"
                  >
                    Operación Renta 2027: checklist
                  </Link>
                </li>
                {articleSlugs.map((a) => (
                  <li key={a}>
                    <Link className="text-[var(--accent)] hover:underline" href={`/blog/${a}`}>
                      {a.replaceAll('-', ' ')}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        {!ufParcial && ufSection}

        <section className="mx-auto mt-12 max-w-3xl rounded-2xl border bg-[var(--surface)] p-6">
          <h2 className="text-2xl font-bold">Preguntas frecuentes</h2>
          <div className="mt-5 space-y-4">
            {faq.map((f) => (
              <div key={f.question} className="rounded-xl bg-[var(--background)] p-4">
                <h3 className="font-semibold" itemProp="name">
                  {f.question}
                </h3>
                <p className="mt-2 text-sm text-[var(--foreground-secondary)]" itemProp="text">
                  {f.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        <InternalResourceLinks
          links={OFFICIAL_DATA_LINKS.filter((link) =>
            ['/proximo-feriado', '/ipc-del-mes', '/dolares-a-pesos-chilenos'].includes(link.href),
          )}
          title="Datos oficiales relacionados"
          description="Indicadores vigentes que complementan el calendario de este mes."
          className="mx-auto mt-12 max-w-6xl"
        />
      </div>
    </>
  );
}
