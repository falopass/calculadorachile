// ============================================
// Calculadora individual — /calculadoras/[slug]
// ----------------------------------------------
// Server Component que resuelve el slug, genera metadata SEO
// optimizada (sin double-branding) y delega el render al
// CalculatorPageClient (que monta el shell + structured data).
// ============================================

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { calculators, getCalculatorBySlug } from '@/data/calculators';
import { seoOverrides } from '@/data/seo-overrides';
import { absoluteUrl } from '@/lib/site';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getGuiaForCalculator } from '@/lib/seo/calculator-guia-map';
import { getRelatedCalculators } from '@/lib/seo/related-calculators';
import { enlacesDestacados } from '@/lib/seo/enlaces-destacados';
import { getCategoryClusterLinks } from '@/lib/seo/category-clusters';
import { getCurrentValues, type CurrentValues } from '@/lib/api/current-values';
import { readCurrentValuesFromOfficialStore } from '@/lib/oficiales/current-values';
import { FALLBACK_VALUES } from '@/lib/values/fallback';
import { LIVE_UF_QUICK_ANSWER_SLUGS, ufParaRespuestaRapida } from '@/lib/values/quick-answer-uf';
import {
  fechaHoySantiago,
  getUfDiariaOficial,
  getUfMananaOficial,
  isStoredValuesFreshForSantiago,
  reconciliarUfDelDia,
} from '@/lib/values/uf-diaria';
import { formatCLP } from '@/lib/formatters';
import {
  buildLiveValueTitle,
  buildLiveValueDescription,
  buildLiveValueDescriptionWithCalendar,
  isLiveValueFresh,
  toSantiagoParts,
  MESES_ES_CL,
  formatCLP2,
  formatDDMMYYYY,
  type LiveKind,
} from '@/lib/seo/live-value-title';
import { PESO_MEXICANO } from '@/lib/values/constants';
import { aniosUtm } from '@/data/uf-utm-historico';
import { mesRelativo, mesSlug, utmDelMes } from '@/lib/meses';
import { getQuickAnswer } from '@/data/calculator-quick-answers';
import { calculateUTMCLP } from '@/lib/calculations/utm-clp';
import { calculateUFCLP } from '@/lib/calculations/uf-clp';
import InternalResourceLinks from '@/components/seo/InternalResourceLinks';
import UfConversionTable from '@/components/calculator/UfConversionTable';
import NotariaArancelTable from '@/components/calculator/NotariaArancelTable';
import CalculatorPageClient, { type LiveValueBlock } from './CalculatorPageClient';

interface CalculatorPageProps {
  params: Promise<{ slug: string }>;
}

// Regenera las páginas de calculadoras cada 4 h; las calculadoras live
// mantienen el cap de edge en cloudflare/worker.ts y rehidratan UF/UTM/divisas
// desde /api/values en el cliente.
export const revalidate = 14400;

// Generar rutas estáticas para SSG (catálogo activo: 39 calculadoras).
export async function generateStaticParams() {
  return calculators.map((calculator) => ({ slug: calculator.slug }));
}

/** Slugs cuyo HTML muestra el valor vigente del indicador. */
const LIVE_SLUG_KIND: Record<string, LiveKind> = {
  'calculadora-utm-clp': 'utm',
  'calculadora-uf-clp': 'uf',
  'calculadora-conversor-divisas': 'dolar',
};

/**
 * Valores en vivo solo para LIVE_SLUG_KIND y LIVE_UF_QUICK_ANSWER_SLUGS; nunca lanza.
 * Prioriza el store oficial en R2 solo si corresponde al día calendario vigente en
 * America/Santiago; si falta o corresponde a un día anterior, consulta las fuentes
 * vivas (con `cache: 'no-store'`) y concilia UF contra la serie oficial si cayó a respaldo.
 */
async function getLiveContext(
  slug: string,
  now: Date = new Date(),
): Promise<CurrentValues | null> {
  if (!(slug in LIVE_SLUG_KIND) && !LIVE_UF_QUICK_ANSWER_SLUGS.has(slug)) return null;
  try {
    const stored = await readCurrentValuesFromOfficialStore().catch(() => null);
    if (isStoredValuesFreshForSantiago(stored, now)) {
      return stored;
    }
    const live = await getCurrentValues({ live: true });
    return reconciliarUfDelDia(live, now, { onlyIfFallback: true });
  } catch {
    return null;
  }
}

interface LiveIndicator {
  value: number;
  source: string;
  date?: string;
}

/** Slugs cuyo title no lleva el sufijo " | CalculaChile" (E-018). */
const TITLE_SIN_SUFIJO = new Set(['calculadora-uf-clp', 'peso-mexicano-a-peso-chileno']);

/**
 * Piloto CTR 2026-12: estos conversores mantienen el title estático del
 * override aunque haya dato vivo; la cifra del día va solo en la meta.
 */
const TITLE_ESTATICO_CON_DATO_VIVO = new Set(['calculadora-uf-clp']);

/** «2026-12-18» → «18-12-2026». */
function isoADdMmAaaa(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : iso;
}

function extractLiveIndicator(
  kind: LiveKind,
  live: CurrentValues | null,
): LiveIndicator | null {
  if (!live) return null;
  if (kind === 'utm') {
    return { value: live.values.utm, source: live.indicatorSources.utm, date: live.dates.utm };
  }
  if (kind === 'uf') {
    return { value: live.values.uf, source: live.indicatorSources.uf, date: live.dates.uf };
  }
  return {
    value: live.values.dolar.observado,
    source: live.indicatorSources.dolar,
    date: live.dates.dolar,
  };
}

/** UTM ya publicada del mes siguiente a una fecha, si el SII la sacó. */
function utmMesSiguiente(fecha: Date): { year: number; month: number; valor: number } | null {
  const parts = toSantiagoParts(fecha);
  if (!parts) return null;
  const sig = mesRelativo(parts.year, parts.month, 1);
  const valor = utmDelMes(sig.year, sig.month);
  return valor ? { ...sig, valor } : null;
}

/**
 * El SII publica la UTM antes de que empiece el mes: usa el mes calendario
 * chileno aunque la API/snapshot aún no se haya refrescado el día 1.
 */
function resolveLiveIndicator(
  kind: LiveKind,
  live: CurrentValues | null,
  now: Date,
): LiveIndicator | null {
  if (kind !== 'utm') return extractLiveIndicator(kind, live);
  const parts = toSantiagoParts(now);
  const calendarValue = parts ? utmDelMes(parts.year, parts.month) : null;
  if (parts && calendarValue != null && calendarValue > 0) {
    const month = String(parts.month).padStart(2, '0');
    return {
      value: calendarValue,
      source: 'sii',
      date: `${parts.year}-${month}-01T12:00:00Z`,
    };
  }
  return extractLiveIndicator(kind, live);
}

/** Construye el bloque SSR con el valor vigente y sus equivalencias. */
function buildLiveValueBlock(
  kind: LiveKind,
  indicator: LiveIndicator,
): LiveValueBlock | null {
  const dateObj = indicator.date ? new Date(indicator.date) : null;
  if (!dateObj || Number.isNaN(dateObj.getTime())) return null;
  const parts = toSantiagoParts(dateObj);
  if (!parts) return null;

  // La UTM la fija el SII; UF y dólar mantienen la fuente del dato en vivo.
  const sourceLabel =
    kind === 'utm'
      ? 'Servicio de Impuestos Internos (SII)'
      : indicator.source === 'cmf'
        ? 'Comisión para el Mercado Financiero (CMF)'
        : indicator.source === 'bcentral'
          ? 'Banco Central de Chile'
          : 'mindicador.cl';
  const sourceUrl =
    kind === 'utm' ? `https://www.sii.cl/valores_y_fechas/utm/utm${parts.year}.htm` : undefined;
  const fecha = formatDDMMYYYY(dateObj);

  let heading: string;
  let rows: { label: string; value: string }[];
  let siguiente: LiveValueBlock['siguiente'];

  if (kind === 'utm') {
    const mes = MESES_ES_CL[parts.month - 1];
    heading = `Valor UTM ${mes} ${parts.year}: ${formatCLP(indicator.value)}`;
    const sig = utmMesSiguiente(dateObj);
    if (sig) {
      const nombre = MESES_ES_CL[sig.month - 1];
      siguiente = {
        titulo: `UTM ${nombre} ${sig.year}: ${formatCLP(sig.valor)}`,
        detalle: `Ya la publicó el SII y rige desde el 1 de ${nombre}.`,
        enlace: `Convertir con la UTM de ${nombre} ${sig.year}`,
        href: `/mes/${mesSlug(sig.year, sig.month)}`,
      };
    }
    rows = [1, 1.5, 5, 6.2, 10, 12, 12.4, 50].map((n) => ({
      label: n === 12 ? '12 UTM (1 UTA)' : `${n.toLocaleString('es-CL')} UTM`,
      value: formatCLP(
        Math.round(
          calculateUTMCLP({ monto: n, direccion: 'utm-a-clp', valorUTM: indicator.value })
            .montoConvertido,
        ),
      ),
    }));
  } else if (kind === 'uf') {
    heading = `Valor UF hoy (${fecha}): ${formatCLP2(indicator.value)}`;
    rows = [1, 10, 90, 1000].map((n) => ({
      label: `${n.toLocaleString('es-CL')} UF`,
      value: formatCLP(
        Math.round(
          calculateUFCLP({ monto: n, direccion: 'uf-a-clp', valorUF: indicator.value })
            .montoConvertido,
        ),
      ),
    }));
  } else {
    heading = `Dólar observado hoy (${fecha}): ${formatCLP2(indicator.value)}`;
    rows = [1, 10, 100, 1000].map((n) => ({
      label: `US$${n.toLocaleString('es-CL')}`,
      value: formatCLP(Math.round(n * indicator.value)),
    }));
  }

  return {
    kind,
    value: indicator.value,
    heading,
    date: fecha,
    sourceLabel,
    sourceUrl,
    rows,
    siguiente,
  };
}

// Etiquetas legibles para la categoría OG.
const CATEGORY_NAMES: Record<string, string> = {
  sueldo: 'Sueldo y Remuneraciones',
  impuestos: 'Impuestos y Tributos',
  beneficios: 'Beneficios Laborales',
  conversiones: 'Conversores de Moneda',
  vivienda: 'Vivienda y Hogar',
  vehiculos: 'Vehículos y Transporte',
  familia: 'Familia y Dependientes',
  empresas: 'Empresas y PYMEs',
  pension: 'Pensiones y Jubilación',
  educacion: 'Educación',
  hogar: 'Hogar y Servicios',
  servicios: 'Servicios',
};

export async function generateMetadata({ params }: CalculatorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const calculator = getCalculatorBySlug(slug);

  if (!calculator) {
    return buildPageMetadata({
      path: `/calculadoras/${slug}`,
      title: 'Calculadora no encontrada',
      description: 'La calculadora que buscas no existe o ha sido movida.',
      noIndex: true,
    });
  }

  // El root layout ya añade " | CalculaChile" como template. Pasamos
  // un título limpio que indica beneficio (gratuito) sin
  // duplicar el branding ni el año si ya está en el nombre.
  // Si la calculadora declara `seoTitle`, se usa ese (override) en
  // vez del generado, para subir CTR en páginas con tracción real.
  // Prioridad: seoOverrides (global) > calculator.seoTitle > generado.
  const override = seoOverrides[calculator.slug];
  const generatedTitle = (() => {
    const nameAlreadyHasYear = /20\d{2}/.test(calculator.name);
    return nameAlreadyHasYear
      ? `${calculator.name} — Calculadora gratuita`
      : `${calculator.name} — Calculadora gratuita 2026`;
  })();
  let titleClean = override?.seoTitle ?? calculator.seoTitle ?? generatedTitle;

  // Título con valor en vivo para los conversores (solo si el dato
  // está fresco; si no, queda el override estático).
  const kind = LIVE_SLUG_KIND[calculator.slug];
  let liveDesc: string | null = null;
  if (kind) {
    const live = await getLiveContext(calculator.slug);
    const indicator = resolveLiveIndicator(kind, live, new Date());
    if (
      indicator &&
      indicator.date &&
      isLiveValueFresh(kind, indicator, new Date())
    ) {
      const liveTitle = buildLiveValueTitle(
        kind,
        indicator.value,
        new Date(indicator.date),
        new Date(),
      );
      if (liveTitle && !TITLE_ESTATICO_CON_DATO_VIVO.has(calculator.slug)) {
        titleClean = liveTitle;
      }
      liveDesc =
        kind === 'utm'
          ? buildLiveValueDescriptionWithCalendar(
              kind,
              indicator.value,
              new Date(indicator.date),
              utmMesSiguiente(new Date(indicator.date))?.valor,
            )
          : buildLiveValueDescription(kind, indicator.value, new Date(indicator.date));
    }
  }

  // Description enriquecida: si la del data es corta (<70 chars),
  // la complementamos con keywords y CTA. Si es larga, la usamos tal cual.
  // Prioridad: seoOverrides (global) > calculator.seoDescription > description.
  const baseDesc = (
    override?.seoDescription ??
    calculator.seoDescription ??
    calculator.description
  ).trim();
  const enrichedDesc = liveDesc
    ? liveDesc
    : baseDesc.length < 80
      ? `${baseDesc} Cálculo referencial en línea, gratis y sin registro. Revisa fuentes, supuestos y limitaciones.`
      : baseDesc;

  const categoryLabel = CATEGORY_NAMES[calculator.category] ?? calculator.category;

  // OG image dinámica generada por opengraph-image.tsx en esta misma
  // ruta. Next la sirve en `<canonical>/opengraph-image`.
  const ogImageUrl = absoluteUrl(`/calculadoras/${calculator.slug}/opengraph-image`);

  const metadata = buildPageMetadata({
    path: `/calculadoras/${calculator.slug}`,
    title: titleClean,
    description: enrichedDesc,
    // og:description corto solo si no hay descripción en vivo (UF/UTM).
    ogDescription: liveDesc ? undefined : override?.ogDescription,
    modifiedTime: calculator.lastReviewed,
    ogImage: {
      url: ogImageUrl,
      alt: `${calculator.name} — Calculadora gratuita CalculaChile`,
      width: 1200,
      height: 630,
    },
    noIndex: calculator.noIndex === true,
  });

  // `category` es un campo top-level útil para algunos crawlers
  // (Apple News, Pinterest). Lo añadimos sin pisar otros campos.
  metadata.category = categoryLabel;
  // E-018: algunos titles van sin " | CalculaChile" (plantilla del layout).
  if (TITLE_SIN_SUFIJO.has(calculator.slug)) {
    metadata.title = { absolute: titleClean };
  }
  return metadata;
}

export default async function CalculatorPage({ params }: CalculatorPageProps) {
  const { slug } = await params;
  const calculator = getCalculatorBySlug(slug);

  if (!calculator) notFound();

  const canonicalUrl = absoluteUrl(`/calculadoras/${calculator.slug}`);
  const ogImageUrl = absoluteUrl(`/calculadoras/${calculator.slug}/opengraph-image`);
  const relatedGuia = getGuiaForCalculator(calculator);
  const guideUrl = relatedGuia ? absoluteUrl(`/guias/${relatedGuia.slug}`) : undefined;

  // Valor en vivo (solo conversores; fresco o se omite el bloque).
  let liveValue: LiveValueBlock | undefined;
  const kind = LIVE_SLUG_KIND[calculator.slug];
  let live: CurrentValues | null = null;
  let utmFresca: { value: number; date: string } | null = null;
  let ufFresca = false;
  if (kind) {
    live = await getLiveContext(calculator.slug);
    const indicator = resolveLiveIndicator(kind, live, new Date());
    if (indicator && isLiveValueFresh(kind, indicator, new Date())) {
      liveValue = buildLiveValueBlock(kind, indicator) ?? undefined;
      if (kind === 'utm' && indicator.date) {
        utmFresca = { value: indicator.value, date: indicator.date };
      }
      // E-018: el lead dice "Hoy" solo con la UF del Banco Central fechada
      // hoy en Santiago (la frescura de 48 h no basta, ni Mindicador/snapshot).
      if (kind === 'uf' && indicator.date) {
        ufFresca =
          (indicator.source === 'cmf' || indicator.source === 'bcentral') &&
          formatDDMMYYYY(new Date(indicator.date)) === formatDDMMYYYY(new Date());
      }
    }
  } else if (LIVE_UF_QUICK_ANSWER_SLUGS.has(calculator.slug)) {
    // Solo la UF (y su fecha) para la respuesta rápida; sin bloque de valor en vivo.
    live = await getLiveContext(calculator.slug);
  }

  // Quick answer (answer-first) para las calculadoras hero. Las páginas
  // sin valor en vivo usan el snapshot local (cero fetches extra), salvo
  // LIVE_UF_QUICK_ANSWER_SLUGS, que usan la UF del día con el snapshot de respaldo.
  const ufQA = ufParaRespuestaRapida(live);
  const quickAnswer = getQuickAnswer(calculator.id, {
    uf: ufQA.uf,
    utm: live?.values.utm ?? FALLBACK_VALUES.utm,
    utmFecha: live?.dates.utm ?? FALLBACK_VALUES.asOf,
    utmFresca,
    ufFecha: ufQA.ufFecha,
    ufFresca,
  });

  const ufTableProps = (() => {
    if (calculator.slug !== 'calculadora-uf-clp') return null;
    const now = new Date();
    const hoyISO = fechaHoySantiago(now);
    const liveUfFechaISO =
      live?.values.ufFecha ??
      (live?.dates.uf ? fechaHoySantiago(new Date(live.dates.uf)) : undefined);
    const oficialHoy = getUfDiariaOficial(hoyISO);
    const liveUf =
      liveValue &&
      liveValue.kind === 'uf' &&
      liveUfFechaISO != null &&
      liveUfFechaISO >= hoyISO
        ? liveValue
        : null;
    const ufValue = liveUf
      ? liveUf.value
      : (oficialHoy?.valor ?? liveValue?.value ?? ufQA.uf);
    const ufFechaISO =
      liveUf && liveUfFechaISO
        ? liveUfFechaISO
        : (oficialHoy?.fecha ?? liveUfFechaISO ?? hoyISO);
    const sourceLabel = liveUf
      ? liveUf.sourceLabel
      : oficialHoy
        ? 'Banco Central de Chile'
        : (liveValue?.sourceLabel ?? 'Banco Central de Chile (respaldo)');
    return {
      ufValue,
      ufFechaISO,
      sourceLabel,
      tomorrow: getUfMananaOficial(ufFechaISO, ufValue),
    };
  })();

  // Fecha del dato separada de la revisión editorial (piloto CTR UF y MXN).
  const dataDate = ufTableProps
    ? {
        label: 'Dato',
        value: `UF del ${isoADdMmAaaa(ufTableProps.ufFechaISO)} · ${ufTableProps.sourceLabel}`,
      }
    : calculator.slug === 'peso-mexicano-a-peso-chileno' && PESO_MEXICANO.fecha_actualizacion
      ? {
          label: 'Cotización',
          value: `tipo de cambio del Banco Central del ${isoADdMmAaaa(PESO_MEXICANO.fecha_actualizacion)} (referencial)`,
        }
      : undefined;

  return (
    <>
      <CalculatorPageClient
        calculator={calculator}
        dataDate={dataDate}
        canonicalUrl={canonicalUrl}
        ogImageUrl={ogImageUrl}
        guideUrl={guideUrl}
        guideTitle={relatedGuia?.title}
        guideReadingTime={relatedGuia?.readingTime}
        liveValue={liveValue}
        quickAnswer={quickAnswer}
        clusterLinks={getCategoryClusterLinks(calculator)}
        related={getRelatedCalculators(calculator, calculators, 6).map(
          ({ id, slug, name, description, category }) => ({ id, slug, name, description, category }),
        )}
      />
      {calculator.slug === 'calculadora-utm-clp' && (
        <div className="mx-auto flex max-w-4xl flex-wrap gap-x-6 gap-y-2 px-4 py-5">
          <Link className="font-semibold underline underline-offset-4" href="/utm/a-pesos">
            Comparar 6,2 UTM, 12,4 UTM y otros montos en pesos mes a mes
          </Link>
          <Link className="font-semibold underline underline-offset-4" href="/utm/multas-y-partes">
            Ver tabla de multas y partes en UTM hoy (con 25% pronto pago)
          </Link>
          {aniosUtm()
            .slice(0, 2)
            .map((anio) => (
              <Link
                key={anio}
                className="font-semibold underline underline-offset-4"
                href={`/utm/${anio}`}
              >
                UTM {anio} mes a mes y UTA
              </Link>
            ))}
        </div>
      )}
      {calculator.slug === 'calculadora-multas-transito' && (
        <p className="mx-auto max-w-4xl px-4 py-5">
          <Link className="font-semibold underline underline-offset-4" href="/utm/multas-y-partes">
            Ver tabla completa de multas y partes en UTM hoy (0,2 a 10 UTM y descuento 25%)
          </Link>
        </p>
      )}
      {ufTableProps && <UfConversionTable {...ufTableProps} />}
      {calculator.slug === 'calculadora-costo-notaria' && <NotariaArancelTable />}
      <InternalResourceLinks
        links={enlacesDestacados(`/calculadoras/${calculator.slug}`)}
        title="También te puede servir"
        className="mx-auto max-w-4xl px-4 py-6"
      />
    </>
  );
}
