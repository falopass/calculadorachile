import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import InternalResourceLinks, {
  WIDGET_RESOURCE_LINK,
  type InternalResourceLink,
} from '@/components/seo/InternalResourceLinks';
import JsonLd from '@/components/seo/JsonLd';
import { formatCLP } from '@/lib/formatters';
import {
  buildBencinaSeoCopy,
  CNE_BENCINA_WEB_URL,
  CNE_EXPORT_ZONAL_URL,
  COMBUSTIBLE_META,
  COMBUSTIBLES_PRINCIPALES,
  ENAP_INFORMES_URL,
  fetchBencinaChile,
  formatFechaHoraChile,
  formatFechaLargaChile,
  formatPrecioLitro,
  type BencinaChileSnapshot,
  type CombustiblePrincipalCodigo,
} from '@/lib/oficiales/bencina';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, webPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';

export const revalidate = 3600;

const PAGE_PATH = '/valor-bencina-hoy';
const TANK_LITERS = [40, 45, 50, 60] as const;
const TANK_FUELS: readonly CombustiblePrincipalCodigo[] = ['93', '95', '97', 'diesel'];

const RELATED_LINKS: InternalResourceLink[] = [
  {
    href: '/calculadoras/calculadora-costo-viaje',
    label: 'Calculadora de costo de viaje en auto',
    description: 'Estima gasto de bencina o diésel, peajes y costo por pasajero según distancia y rendimiento.',
  },
  {
    href: '/calculadoras/auto-electrico-vs-bencina',
    label: 'Auto eléctrico vs. bencina',
    description: 'Compara el costo por kilómetro, carga eléctrica, combustible y mantención en Chile.',
  },
  {
    href: '/calculadoras/calculadora-costo-mensual-auto',
    label: 'Costo mensual de tener un auto',
    description: 'Presupuesta combustible, permiso de circulación, seguro, TAG y mantenciones al mes.',
  },
  {
    href: '/calculadoras/calculadora-costo-tag',
    label: 'Calculadora de costo de TAG',
    description: 'Simula tránsitos por pórticos y gasto mensual en autopistas concesionadas.',
  },
  WIDGET_RESOURCE_LINK,
  {
    href: '/dolares-a-pesos-chilenos',
    label: 'Dólar hoy en Chile',
    description: 'Tipo de cambio observado del Banco Central, factor directo en la paridad de importación.',
  },
];

const getBencinaSnapshot = cache(() => fetchBencinaChile());

function capitalize(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

function diasLabel(days: number): string {
  if (days === 0) return 'hoy';
  if (days === 1) return 'mañana';
  return `en ${days} días`;
}

function buildDirectAnswer(data: BencinaChileSnapshot): string {
  const { calendario } = data;
  const nextMepcoDate = formatFechaLargaChile(calendario.proximoCambioMepco);
  const nextEnapDate = formatFechaLargaChile(calendario.proximoInformeEnap);

  const resumen = data.resumenRM ?? data.resumenNacional;
  const zonaTexto = data.resumenRM ? 'la Región Metropolitana' : 'las 4 zonas de Chile';

  if (data.estado === 'live' && resumen) {
    const parts: string[] = [];
    if (resumen['93'] != null) parts.push(`gasolina 93 a ${formatPrecioLitro(resumen['93'])}`);
    if (resumen['95'] != null) parts.push(`95 a ${formatPrecioLitro(resumen['95'])}`);
    if (resumen['97'] != null) parts.push(`97 a ${formatPrecioLitro(resumen['97'])}`);
    if (resumen.diesel != null) parts.push(`diésel a ${formatPrecioLitro(resumen.diesel)}`);
    if (resumen.parafina != null) parts.push(`parafina a ${formatPrecioLitro(resumen.parafina)}`);

    if (parts.length > 0) {
      const fechaObs = data.actualizadoEn ? ` (${formatFechaHoraChile(data.actualizadoEn)})` : '';
      return `Según el reporte público de CNE Bencina en Línea${fechaObs}, el precio promedio en ${zonaTexto} es ${parts.join(', ')}. El próximo informe semanal de ENAP se publica el ${nextEnapDate} y el próximo ajuste del ciclo MEPCO cada tres semanas corresponde al ${nextMepcoDate}.`;
    }
  }

  return `La fuente pública de CNE Bencina en Línea no entregó precios en esta actualización; no inventamos ni estimamos valores. El próximo informe semanal de ENAP se publica el ${nextEnapDate} y el próximo ajuste regular de bencinas y diésel bajo MEPCO corresponde al ${nextMepcoDate}.`;
}

function buildDatasetSchema(
  data: BencinaChileSnapshot,
  description: string,
): Record<string, unknown> | null {
  if (data.estado !== 'live' || data.zonas.length === 0 || !data.resumenNacional) {
    return null;
  }

  const variableMeasured = COMBUSTIBLES_PRINCIPALES.map((codigo) => {
    const valor = data.resumenNacional?.[codigo];
    if (valor == null) return null;
    return {
      '@type': 'PropertyValue',
      name: `${COMBUSTIBLE_META[codigo].nombre} (promedio 4 zonas CNE)`,
      value: valor,
      unitText: 'CLP/litro',
    };
  }).filter((item): item is NonNullable<typeof item> => item !== null);

  if (variableMeasured.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Precios promedio de combustibles en Chile por zona (CNE Bencina en Línea)',
    description,
    url: absoluteUrl(PAGE_PATH),
    inLanguage: 'es-CL',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    dateModified: data.actualizadoEn ?? data.fechaObservada ?? undefined,
    spatialCoverage: { '@type': 'Place', name: 'Chile' },
    creator: {
      '@type': 'Organization',
      name: 'Comisión Nacional de Energía (CNE)',
      url: CNE_BENCINA_WEB_URL,
    },
    distribution: {
      '@type': 'DataDownload',
      contentUrl: CNE_EXPORT_ZONAL_URL,
      encodingFormat: 'text/csv',
    },
    variableMeasured,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const data = await getBencinaSnapshot();
  const { title, description } = buildBencinaSeoCopy(data);

  return buildPageMetadata({
    path: PAGE_PATH,
    title,
    description,
    keywords: [
      'valor bencina hoy',
      'precio bencina hoy chile',
      'bencina 93 95 97 hoy',
      'precio diesel hoy chile',
      'precio parafina hoy',
      'cuando cambia la bencina en chile',
      'informe semanal enap mepco',
    ],
    modifiedTime: data.actualizadoEn ?? undefined,
  });
}

export default async function ValorBencinaHoyPage() {
  const data = await getBencinaSnapshot();
  const { description } = buildBencinaSeoCopy(data);
  const directAnswer = buildDirectAnswer(data);
  const datasetSchema = buildDatasetSchema(data, description);
  const { calendario } = data;

  const schemas: Record<string, unknown>[] = [
    webPageSchema({
      url: absoluteUrl(PAGE_PATH),
      name: 'Valor de la bencina hoy en Chile',
      description,
      dateModified: data.actualizadoEn ?? undefined,
      breadcrumb: [{ name: 'Inicio', path: '/' }, { name: 'Valor bencina hoy' }],
      speakableSelectors: ['#respuesta-directa', '#cuando-cambia-bencina'],
    }),
    breadcrumbSchema([{ name: 'Inicio', path: '/' }, { name: 'Valor bencina hoy' }]),
    ...(datasetSchema ? [datasetSchema] : []),
  ];

  const baseTankPrices = data.resumenRM ?? data.resumenNacional;
  const baseTankLabel = data.resumenRM ? 'Región Metropolitana' : 'promedio referencial de las 4 zonas';

  const glpPromedio = data.resumenNacional?.glp ?? null;
  const gncPromedio = data.resumenNacional?.gnc ?? null;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <JsonLd data={schemas} />
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Valor bencina hoy' }]} />

      <header className="mt-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-[var(--accent)]">
          CNE Bencina en Línea · ENAP / MEPCO
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
          Valor de la bencina hoy en Chile
        </h1>
        <p
          id="respuesta-directa"
          className="mt-4 max-w-3xl text-lg leading-8 text-[var(--foreground-secondary)]"
        >
          {directAnswer}
        </p>
        <DisclaimerYMYL
          organismo="la Comisión Nacional de Energía (CNE) y cada estación de servicio"
          className="mt-3"
        />
      </header>

      {/* Bloque 1: Precios en vivo (RM + promedio 4 zonas) o degradación limpia */}
      {data.estado === 'live' && (data.resumenRM || data.resumenNacional) ? (
        <section
          className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-6"
          aria-labelledby="precios-hoy"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="precios-hoy"
                className="text-sm font-semibold uppercase tracking-wide text-[var(--foreground-secondary)]"
              >
                {data.resumenRM
                  ? 'Promedio vigente en Región Metropolitana (CNE)'
                  : 'Promedio vigente en Chile — 4 zonas (CNE)'}
              </h2>
              <p className="mt-1 text-sm text-[var(--foreground-secondary)]">
                Pesos chilenos por litro declarados por estaciones de servicio en Bencina en Línea.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5 text-xs text-[var(--foreground-secondary)]">
              {data.actualizadoEn ? (
                <p>
                  <strong className="text-[var(--foreground)]">Observado:</strong>{' '}
                  {formatFechaHoraChile(data.actualizadoEn)} (hora Chile)
                </p>
              ) : null}
              <p className="mt-1">
                <a
                  href={CNE_BENCINA_WEB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)]"
                >
                  Consultar por comuna en Bencina en Línea
                </a>
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {COMBUSTIBLES_PRINCIPALES.map((codigo) => {
              const meta = COMBUSTIBLE_META[codigo];
              const rmVal = data.resumenRM?.[codigo];
              const nacVal = data.resumenNacional?.[codigo];
              const primaryVal = rmVal ?? nacVal;
              if (primaryVal == null) return null;

              return (
                <article
                  key={codigo}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground-secondary)]">
                    {meta.nombreCorto}
                  </p>
                  <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-[1.65rem]">
                    {formatCLP(Math.round(primaryVal))}
                  </p>
                  <p className="mt-1 text-xs text-[var(--foreground-secondary)]">
                    {rmVal != null ? 'RM · por litro' : '4 zonas · por litro'}
                  </p>
                  {rmVal != null && nacVal != null ? (
                    <p className="mt-2 border-t border-[var(--border)] pt-2 text-xs text-[var(--foreground-secondary)]">
                      4 zonas: <span className="font-mono font-medium text-[var(--foreground)]">{formatPrecioLitro(nacVal)}</span>
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <section
          className="mt-8 rounded-3xl border border-[var(--color-warning-200)] bg-[var(--color-warning-50)] p-6 text-[var(--color-warning-800)]"
          aria-labelledby="datos-en-actualizacion"
        >
          <h2 id="datos-en-actualizacion" className="text-lg font-semibold">
            Precios promedio en actualización
          </h2>
          <p className="mt-2 text-sm leading-6">
            El servicio público de CNE Bencina en Línea no respondió durante esta carga. Para
            respetar la integridad del dato, CalculaChile no inventa ni interpola precios de
            combustibles.
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
            <a
              href={CNE_BENCINA_WEB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              Ver precios por comuna en Bencina en Línea (CNE)
            </a>
            <a
              href={ENAP_INFORMES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              Ver informes semanales de ENAP
            </a>
          </div>
        </section>
      )}

      {/* Bloque 2: Tabla oficial por zona geográfica CNE */}
      {data.estado === 'live' && data.zonas.length > 0 ? (
        <section
          className="mt-8 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-sm"
          aria-labelledby="tabla-zonas"
        >
          <div className="border-b border-[var(--border)] p-5 sm:p-6">
            <h2 id="tabla-zonas" className="text-xl font-bold text-[var(--foreground)]">
              Precio promedio por zona de Chile (CNE)
            </h2>
            <p className="mt-1 text-sm text-[var(--foreground-secondary)]">
              Valores en $/litro publicados por la CNE para las cuatro macrozonas del país. El
              precio final varía según comuna, distribuidora y tipo de atención (asistido o
              autoservicio).
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[var(--border)] text-sm">
              <caption className="sr-only">
                Precios promedio por litro de bencina 93, 95, 97, petróleo diésel y parafina por
                zona geográfica de Chile según CNE Bencina en Línea.
              </caption>
              <thead className="bg-[var(--surface-muted)] text-left text-[var(--foreground-secondary)]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold sm:px-5">
                    Zona CNE
                  </th>
                  {COMBUSTIBLES_PRINCIPALES.map((codigo) => (
                    <th key={codigo} scope="col" className="px-3 py-3 text-right font-semibold sm:px-4">
                      {COMBUSTIBLE_META[codigo].nombreCorto}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {data.zonas.map((zona) => (
                  <tr key={zona.zona} className="bg-[var(--surface)]">
                    <th scope="row" className="px-4 py-3.5 text-left font-medium text-[var(--foreground)] sm:px-5">
                      <span className="block font-semibold">{zona.nombre}</span>
                      <span className="mt-0.5 block text-xs font-normal text-[var(--foreground-secondary)]">
                        {zona.regiones}
                      </span>
                    </th>
                    {COMBUSTIBLES_PRINCIPALES.map((codigo) => {
                      const entry = zona.precios[codigo];
                      return (
                        <td
                          key={codigo}
                          className="whitespace-nowrap px-3 py-3.5 text-right font-mono font-medium text-[var(--foreground)] sm:px-4"
                        >
                          {entry ? formatCLP(Math.round(entry.precioPromedio)) : '—'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {data.resumenNacional ? (
                  <tr className="bg-[var(--accent-muted)]/60">
                    <th scope="row" className="px-4 py-3.5 text-left font-semibold text-[var(--foreground)] sm:px-5">
                      <span className="block">Promedio referencial (4 zonas)</span>
                      <span className="mt-0.5 block text-xs font-normal text-[var(--foreground-secondary)]">
                        Media simple de los promedios zonales CNE (no ponderado por ventas)
                      </span>
                    </th>
                    {COMBUSTIBLES_PRINCIPALES.map((codigo) => {
                      const val = data.resumenNacional?.[codigo];
                      return (
                        <td
                          key={codigo}
                          className="whitespace-nowrap px-3 py-3.5 text-right font-mono font-semibold text-[var(--accent)] sm:px-4"
                        >
                          {val != null ? formatCLP(Math.round(val)) : '—'}
                        </td>
                      );
                    })}
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <div className="border-t border-[var(--border)] bg-[var(--surface-muted)] px-5 py-4 text-xs leading-relaxed text-[var(--foreground-secondary)] sm:px-6">
            <p>
              <strong className="text-[var(--foreground)]">Nota de calidad del dato:</strong> se
              muestran los promedios zonales publicados directamente por la CNE. Los mínimos y
              máximos extremos con posibles errores de digitación en estaciones
              {data.extremosDescartados > 0
                ? ` (${data.extremosDescartados} registros extremos descartados en esta lectura, como precios de $1/L o superiores a $10.000/L)`
                : ''}
              {' '}se excluyen de la tabla.
            </p>
            {glpPromedio != null || gncPromedio != null ? (
              <p className="mt-1.5">
                <strong className="text-[var(--foreground)]">Gas vehicular (en $/m³):</strong>{' '}
                {glpPromedio != null
                  ? `GLP promedio 4 zonas ${formatCLP(Math.round(glpPromedio))}/m³`
                  : ''}
                {glpPromedio != null && gncPromedio != null ? ' · ' : ''}
                {gncPromedio != null
                  ? `GNC zonas informadas ${formatCLP(Math.round(gncPromedio))}/m³`
                  : ''}
                .
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Bloque 3: Calendario oficial ENAP / MEPCO / FEPP (answer-first passage) */}
      <section
        id="cuando-cambia-bencina"
        className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-6"
        aria-labelledby="titulo-cuando-cambia"
      >
        <h2 id="titulo-cuando-cambia" className="text-xl font-bold text-[var(--foreground)]">
          ¿Cuándo cambia el precio de la bencina en Chile?
        </h2>
        <p className="mt-3 text-sm leading-7 text-[var(--foreground-secondary)] sm:text-base">
          En Chile, <strong>ENAP publica su informe de precios estimados todos los miércoles</strong>{' '}
          por la tarde y las variaciones se aplican a partir del <strong>jueves</strong>. Bajo el{' '}
          <strong>MEPCO</strong> (Ley N° 20.765 modificada por la Ley N° 21.537), las{' '}
          <strong>gasolinas de 93 y 97 octanos y el petróleo diésel ajustan cada 21 días</strong>{' '}
          (una vez cada tres semanas); en las dos semanas intermedias no presentan cambios por
          MEPCO. La <strong>parafina (kerosene doméstico)</strong> se rige por el{' '}
          <strong>FEPP</strong> (Ley N° 19.030) y puede variar <strong>todos los jueves</strong>.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground-secondary)]">
              Próximo informe ENAP (miércoles)
            </p>
            <p className="mt-2 font-mono text-base font-semibold text-[var(--foreground)]">
              {capitalize(formatFechaLargaChile(calendario.proximoInformeEnap))}
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--accent)]">
              {calendario.esDiaDeInformeEnap
                ? 'Se publica hoy miércoles'
                : `Publicación ${diasLabel(calendario.diasParaInformeEnap)}`}
            </p>
            <p className="mt-2 text-xs text-[var(--foreground-secondary)]">
              {calendario.proximoInformeIncluyeMepco
                ? 'Este informe incluye revisión MEPCO (bencinas y diésel) y FEPP (parafina).'
                : 'Informe de semana intermedia: solo puede variar parafina (FEPP); bencinas y diésel sin cambio MEPCO.'}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground-secondary)]">
              Próximo ajuste bencinas y diésel
            </p>
            <p className="mt-2 font-mono text-base font-semibold text-[var(--foreground)]">
              {capitalize(formatFechaLargaChile(calendario.proximoCambioMepco))}
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--accent)]">
              {calendario.hoyCambiaMepco
                ? 'Vigencia desde hoy jueves (ciclo 21 días)'
                : `En vigencia ${diasLabel(calendario.diasParaCambioMepco)}`}
            </p>
            <p className="mt-2 text-xs text-[var(--foreground-secondary)]">
              Informe ENAP el {formatFechaLargaChile(calendario.informeProximoCambioMepco)}. Ciclo
              siguiente: {formatFechaLargaChile(calendario.siguienteCambioMepco)}.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground-secondary)]">
              Próximo jueves parafina (FEPP)
            </p>
            <p className="mt-2 font-mono text-base font-semibold text-[var(--foreground)]">
              {capitalize(formatFechaLargaChile(calendario.proximoJuevesSemanal))}
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--accent)]">
              {calendario.diasParaJuevesSemanal === 0
                ? 'Vigencia desde hoy jueves'
                : `Revisión semanal ${diasLabel(calendario.diasParaJuevesSemanal)}`}
            </p>
            <p className="mt-2 text-xs text-[var(--foreground-secondary)]">
              El kerosene doméstico no está cubierto por el ciclo de tres semanas del MEPCO.
            </p>
          </div>
        </div>

        {calendario.topeLey21857Vigente ? (
          <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--accent-muted)] p-4 text-sm leading-6 text-[var(--foreground)]">
            <p className="font-semibold text-[var(--accent)]">
              Regla transitoria vigente: Ley N° 21.857 (hasta el 7 de abril de 2027)
            </p>
            <p className="mt-1 text-[var(--foreground-secondary)]">
              Publicada el 17 de noviembre de 2026, esta ley fija un techo transitorio para el
              componente variable y precio base del impuesto específico hasta el 7 de abril de 2027
              inclusive: las gasolinas automotrices no pueden superar su nivel de referencia al 5 de
              noviembre de 2026 y el diésel queda topado $100/L por debajo de esa referencia (los
              informes pueden mostrar bajas, pero no alzas sobre ese tope). Desde el 8 de abril de
              2027 vuelve a regir íntegramente la Ley N° 20.765.{' '}
              <a
                href="https://www.bcn.cl/leychile/navegar?idNorma=1230385"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Ver Ley 21.857 en BCN
              </a>
              .
            </p>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border)] pt-4 text-sm">
          {data.enapUltimoInforme ? (
            <a
              href={data.enapUltimoInforme.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)]"
            >
              Último boletín ENAP (PDF)
              {data.enapUltimoInforme.periodo ? `: ${data.enapUltimoInforme.periodo}` : ''}
            </a>
          ) : null}
          <a
            href={ENAP_INFORMES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)]"
          >
            Ver archivo de informes semanales ENAP
          </a>
        </div>
        <p className="mt-2 text-xs leading-5 text-[var(--foreground-secondary)]">
          ENAP no fija ni regula los precios de venta al público; comercializa combustibles a
          distribuidoras mayoristas y cada estación de servicio define autónomamente su precio en
          surtidor.
        </p>
      </section>

      {/* Bloque 4: Referencia rápida de llenar estanque (SSR puro con precios vivos) */}
      {data.estado === 'live' && baseTankPrices && baseTankPrices['93'] != null ? (
        <section
          className="mt-8 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-sm"
          aria-labelledby="titulo-estanque"
        >
          <div className="border-b border-[var(--border)] p-5 sm:p-6">
            <h2 id="titulo-estanque" className="text-xl font-bold text-[var(--foreground)]">
              ¿Cuánto cuesta llenar el estanque hoy?
            </h2>
            <p className="mt-1 text-sm text-[var(--foreground-secondary)]">
              Referencia rápida calculada con el precio promedio CNE de {baseTankLabel}. Para
              calcular un trayecto con distancia, rendimiento km/L y peajes, usa la{' '}
              <Link
                href="/calculadoras/calculadora-costo-viaje"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                calculadora de costo de viaje
              </Link>
              .
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[var(--border)] text-sm">
              <thead className="bg-[var(--surface-muted)] text-left text-[var(--foreground-secondary)]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold sm:px-5">
                    Estanque
                  </th>
                  {TANK_FUELS.map((codigo) => (
                    <th key={codigo} scope="col" className="px-3 py-3 text-right font-semibold sm:px-4">
                      {COMBUSTIBLE_META[codigo].nombreCorto}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {TANK_LITERS.map((liters) => (
                  <tr key={liters}>
                    <th scope="row" className="px-4 py-3 text-left font-semibold text-[var(--foreground)] sm:px-5">
                      {liters} litros
                    </th>
                    {TANK_FUELS.map((codigo) => {
                      const price = baseTankPrices[codigo];
                      return (
                        <td
                          key={codigo}
                          className="whitespace-nowrap px-3 py-3 text-right font-mono text-[var(--foreground)] sm:px-4"
                        >
                          {price != null ? formatCLP(Math.round(price * liters)) : '—'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* Bloque 5: Diferencia entre 93, 95, 97 octanos, diésel y parafina */}
      <section className="mt-8" aria-labelledby="titulo-diferencias">
        <h2 id="titulo-diferencias" className="text-2xl font-bold text-[var(--foreground)]">
          Diferencia entre bencina 93, 95, 97 octanos, diésel y parafina
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="text-base font-semibold text-[var(--foreground)]">
              Gasolina 93, 95 y 97 octanos
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              El número indica el <strong>octanaje</strong>, es decir, la resistencia del
              combustible a la autodetonación dentro del cilindro, no su limpieza ni potencia extra.
              Usa siempre el mínimo recomendado por el fabricante en el manual o en la tapa del
              estanque: cargar 97 en un motor diseñado para 93 no entrega rendimiento adicional. En
              Chile, la gasolina 95 se comercializa como mezcla de 93 y 97, por lo que ENAP informa
              las variaciones de 93 y 97 y la 95 refleja el ajuste intermedio.
            </p>
          </article>

          <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="text-base font-semibold text-[var(--foreground)]">
              Petróleo diésel y parafina (kerosene)
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              El <strong>diésel</strong> está formulado para motores de encendido por compresión
              (camionetas, SUV diésel y carga), soporta un componente base de impuesto específico
              menor que las gasolinas (Ley N° 18.502) y ajusta cada 21 días bajo MEPCO. La{' '}
              <strong>parafina (kerosene doméstico)</strong> se destina principalmente a calefacción
              residencial, no paga el impuesto específico vehicular de las gasolinas y se estabiliza
              con el FEPP (Ley N° 19.030), por lo que su valor puede moverse cada jueves.
            </p>
          </article>
        </div>
      </section>

      {/* Bloque 5B: Preguntas frecuentes AEO (bencinas hoy, Shell/Copec/Petrobras, descuentos y alzas) */}
      <section className="mt-8" aria-labelledby="faq-bencina-hoy">
        <h2 id="faq-bencina-hoy" className="text-2xl font-bold text-[var(--foreground)]">
          Preguntas frecuentes sobre bencinas hoy y descuentos en Chile
        </h2>
        <div className="mt-4 space-y-3">
          <details className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5" open>
            <summary className="cursor-pointer font-semibold text-[var(--foreground)]">
              ¿Cuánto sube o baja la bencina hoy en Chile?
            </summary>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              Las gasolinas 93, 95, 97 y el diésel ajustan cada <strong>21 días</strong> bajo el
              mecanismo MEPCO: ENAP publica su informe los miércoles por la tarde y los cambios
              entran en vigencia el jueves siguiente (próximo ajuste MEPCO:{' '}
              <strong>{capitalize(formatFechaLargaChile(calendario.proximoCambioMepco))}</strong>).
              Además, hasta el 7 de abril de 2027 rige el techo transitorio de la Ley N° 21.857 para
              evitar alzas sobre la referencia del 5 de noviembre de 2026. La parafina (FEPP) se
              revisa semanalmente cada jueves.
            </p>
          </details>

          <details className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5" open>
            <summary className="cursor-pointer font-semibold text-[var(--foreground)]">
              ¿Dónde ver el valor de la bencina 93 hoy en Shell, Copec o Petrobras?
            </summary>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              Cada estación de servicio (Shell, Copec, Petrobras/Aramco u otra distribuidora) define
              su propio precio en surtidor según comuna y modalidad (asistido o autoservicio). Los
              promedios por zona de esta página provienen de la CNE; para comparar el precio exacto
              de bencina 93 hoy en estaciones Shell, Copec o Petrobras cerca de tu dirección, usa el
              mapa oficial de{' '}
              <a
                href={CNE_BENCINA_WEB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Bencina en Línea (CNE)
              </a>
              .
            </p>
          </details>

          <details className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <summary className="cursor-pointer font-semibold text-[var(--foreground)]">
              ¿Cómo obtener descuento en bencina hoy en Chile?
            </summary>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              Los descuentos por litro en Chile cambian mes a mes y dependen de convenios entre
              bancos, tarjetas de crédito/prepago, cajas de compensación y las apps oficiales de
              cada red (como Micopiloto en Shell, App Copec o Aramco/Petrobras). Antes de cargar,
              verifica el día de la semana vigente, el tope mensual de devolución y si el descuento
              se aplica al instante en surtidor o como abono en tu estado de cuenta.
            </p>
          </details>
        </div>
      </section>

      {/* Bloque 6: Calculadoras y herramientas relacionadas */}
      <InternalResourceLinks
        links={RELATED_LINKS}
        title="Calculadoras de auto, combustible y datos oficiales"
        description="Lleva el precio del litro a tu presupuesto real de viaje, uso mensual del vehículo o comparación con auto eléctrico."
        className="mt-10"
      />

      {/* Bloque 7: Fuentes oficiales y uso responsable */}
      <section
        className="mt-10 rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)] p-6 text-sm leading-6 text-[var(--foreground-secondary)]"
        aria-labelledby="titulo-fuentes"
      >
        <h2 id="titulo-fuentes" className="font-semibold text-[var(--foreground)]">
          Fuentes oficiales y uso responsable del dato
        </h2>
        <p className="mt-2">
          Los precios promedio por zona provienen del archivo público{' '}
          <a
            href={CNE_BENCINA_WEB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            Bencina en Línea de la Comisión Nacional de Energía (CNE)
          </a>
          . El calendario semanal de anuncios sigue los informes de{' '}
          <a
            href={ENAP_INFORMES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            ENAP
          </a>{' '}
          y la normativa vigente de la{' '}
          <a
            href="https://www.bcn.cl/leychile/navegar?idNorma=1064172"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            Ley N° 20.765 (MEPCO)
          </a>
          ,{' '}
          <a
            href="https://www.bcn.cl/leychile/navegar?idNorma=1188163"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            Ley N° 21.537
          </a>{' '}
          y{' '}
          <a
            href="https://www.bcn.cl/leychile/navegar?idNorma=1230385"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            Ley N° 21.857
          </a>
          . Antes de cargar combustible, revisa el precio actualizado de tu comuna directamente en
          Bencina en Línea.
        </p>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link
            className="font-semibold text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)]"
            href="/metodologia"
          >
            Metodología y fuentes
          </Link>
          <Link
            className="font-semibold text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)]"
            href="/widget"
          >
            Widget de indicadores para tu sitio
          </Link>
        </p>
      </section>
    </main>
  );
}
