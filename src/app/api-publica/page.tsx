import type { Metadata } from 'next';
import Link from 'next/link';
import { Code2, ExternalLink, FileJson, Scale } from 'lucide-react';

import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { getCurrentValues, type CurrentValues } from '@/lib/api/current-values';
import { formatCLP, formatCLP2 } from '@/lib/formatters';
import { readCurrentValuesFromOfficialStore } from '@/lib/oficiales/current-values';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, webPageSchema } from '@/lib/seo/schema';
import { absoluteUrl, SITE_NAME } from '@/lib/site';
import { buildParametrosChilePayload } from '@/lib/widget/parametros';

export const revalidate = 3600;

const PAGE_TITLE = 'API Pública Parámetros Chile (JSON gratis sin API key)';
const PAGE_DESCRIPTION =
  'API pública JSON sin API key ni registro con UF, UTM, dólar, euro, IPC, sueldo mínimo, topes imponibles, retención de honorarios, comisiones AFP y feriados de Chile. Licencia CC BY 4.0 y OpenAPI 3.1.';

export const metadata: Metadata = buildPageMetadata({
  path: '/api-publica',
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
});

const ENDPOINT_URL = 'https://calculadorachile.cl/api/v1/parametros';
const OPENAPI_URL = 'https://calculadorachile.cl/api/v1/openapi.json';

const CURL_EXAMPLE = `curl -s ${ENDPOINT_URL} | jq '{
  uf: .indicadores.uf.valor,
  utm: .indicadores.utm.valor,
  sueldo_minimo: .laboral.sueldo_minimo.valor,
  honorarios_2026: .tributario.retencion_honorarios_2026.valor,
  proximo_feriado: .feriados.proximo_feriado.nombre
}'`;

const JS_EXAMPLE = `const res = await fetch('${ENDPOINT_URL}');
if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
const data = await res.json();

console.log('UF hoy:', data.indicadores.uf.valor, data.indicadores.uf.fecha);
console.log('Sueldo mínimo:', data.laboral.sueldo_minimo.valor);
console.log('Próximo feriado:', data.feriados.proximo_feriado?.nombre);`;

const PYTHON_EXAMPLE = `import requests

resp = requests.get('${ENDPOINT_URL}', timeout=10)
resp.raise_for_status()
data = resp.json()

print("UF:", data["indicadores"]["uf"]["valor"], data["indicadores"]["uf"]["fecha"])
print("UTM:", data["indicadores"]["utm"]["valor"])
print("Retención honorarios 2027:", data["tributario"]["retencion_honorarios_2027"]["valor"])`;

const ATTRIBUTION_HTML = `<p>Datos: <a href="https://calculadorachile.cl/api-publica" rel="noopener">CalculaChile (calculadorachile.cl)</a> · Licencia CC BY 4.0</p>`;

async function loadValues(): Promise<CurrentValues | null> {
  const stored = await readCurrentValuesFromOfficialStore().catch(() => null);
  if (stored) return stored;
  return getCurrentValues().catch(() => null);
}

function formatPct(value: number): string {
  return `${value.toLocaleString('es-CL', { maximumFractionDigits: 2 })}%`;
}

export default async function ApiPublicaPage() {
  const current = await loadValues();
  const data = buildParametrosChilePayload(current);

  const url = absoluteUrl('/api-publica');
  const schemas = [
    webPageSchema({
      url,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      datePublished: '2026-12-03',
      dateModified: data.meta.generado_en.slice(0, 10),
    }),
    breadcrumbSchema([{ name: 'Inicio', path: '/' }, { name: 'API Pública' }]),
  ];

  const liveRows = [
    {
      grupo: 'Indicadores',
      campo: 'indicadores.uf.valor',
      label: 'Unidad de Fomento (UF)',
      valor: formatCLP2(data.indicadores.uf.valor),
      vigencia: data.indicadores.uf.fecha,
      fuente: data.indicadores.uf.fuente,
      url: data.indicadores.uf.url_fuente,
    },
    {
      grupo: 'Indicadores',
      campo: 'indicadores.utm.valor',
      label: 'Unidad Tributaria Mensual (UTM)',
      valor: formatCLP(data.indicadores.utm.valor),
      vigencia: data.indicadores.utm.fecha,
      fuente: data.indicadores.utm.fuente,
      url: data.indicadores.utm.url_fuente,
    },
    {
      grupo: 'Indicadores',
      campo: 'indicadores.dolar_observado.valor',
      label: 'Dólar observado',
      valor: formatCLP2(data.indicadores.dolar_observado.valor),
      vigencia: data.indicadores.dolar_observado.fecha,
      fuente: data.indicadores.dolar_observado.fuente,
      url: data.indicadores.dolar_observado.url_fuente,
    },
    {
      grupo: 'Indicadores',
      campo: 'indicadores.euro.valor',
      label: 'Euro observado',
      valor: formatCLP2(data.indicadores.euro.valor),
      vigencia: data.indicadores.euro.fecha,
      fuente: data.indicadores.euro.fuente,
      url: data.indicadores.euro.url_fuente,
    },
    {
      grupo: 'Indicadores',
      campo: 'indicadores.ipc.valor',
      label: `IPC mensual (${data.indicadores.ipc.periodo})`,
      valor: formatPct(data.indicadores.ipc.valor),
      vigencia: data.indicadores.ipc.fecha,
      fuente: data.indicadores.ipc.fuente,
      url: data.indicadores.ipc.url_fuente,
    },
    {
      grupo: 'Laboral',
      campo: 'laboral.sueldo_minimo.valor',
      label: 'Sueldo mínimo (18 a 65 años)',
      valor: formatCLP(data.laboral.sueldo_minimo.valor),
      vigencia: data.laboral.sueldo_minimo.fecha_vigencia,
      fuente: data.laboral.sueldo_minimo.fuente,
      url: data.laboral.sueldo_minimo.url_fuente,
    },
    {
      grupo: 'Laboral',
      campo: 'laboral.tope_imponible_afp_uf.valor',
      label: 'Tope imponible AFP y salud',
      valor: `${data.laboral.tope_imponible_afp_uf.valor.toLocaleString('es-CL')} UF (${formatCLP(data.laboral.tope_imponible_afp_uf.valor_clp_referencial)})`,
      vigencia: data.laboral.tope_imponible_afp_uf.fecha_vigencia,
      fuente: data.laboral.tope_imponible_afp_uf.fuente,
      url: data.laboral.tope_imponible_afp_uf.url_fuente,
    },
    {
      grupo: 'Laboral',
      campo: 'laboral.tope_imponible_afc_uf.valor',
      label: 'Tope imponible seguro de cesantía (AFC)',
      valor: `${data.laboral.tope_imponible_afc_uf.valor.toLocaleString('es-CL')} UF (${formatCLP(data.laboral.tope_imponible_afc_uf.valor_clp_referencial)})`,
      vigencia: data.laboral.tope_imponible_afc_uf.fecha_vigencia,
      fuente: data.laboral.tope_imponible_afc_uf.fuente,
      url: data.laboral.tope_imponible_afc_uf.url_fuente,
    },
    {
      grupo: 'Laboral',
      campo: 'laboral.gratificacion_tope_imm.valor',
      label: 'Tope gratificación legal (4,75 IMM)',
      valor: `${formatCLP(data.laboral.gratificacion_tope_imm.tope_anual_clp)} / año`,
      vigencia: data.laboral.gratificacion_tope_imm.fecha_vigencia,
      fuente: data.laboral.gratificacion_tope_imm.fuente,
      url: data.laboral.gratificacion_tope_imm.url_fuente,
    },
    {
      grupo: 'Laboral',
      campo: 'laboral.factor_horas_extra',
      label: `Factor hora extra (${data.laboral.factor_horas_extra.jornada_vigente_horas} h vigentes)`,
      valor: `${data.laboral.factor_horas_extra['42h']} (42 h) · ${data.laboral.factor_horas_extra['40h']} (40 h)`,
      vigencia: data.laboral.factor_horas_extra.fecha_vigencia,
      fuente: data.laboral.factor_horas_extra.fuente,
      url: data.laboral.factor_horas_extra.url_fuente,
    },
    {
      grupo: 'Tributario',
      campo: 'tributario.iva_tasa.valor',
      label: 'Tasa IVA general',
      valor: `${data.tributario.iva_tasa.valor} (${data.tributario.iva_tasa.porcentaje}%)`,
      vigencia: data.tributario.iva_tasa.fecha_vigencia,
      fuente: data.tributario.iva_tasa.fuente,
      url: data.tributario.iva_tasa.url_fuente,
    },
    {
      grupo: 'Tributario',
      campo: 'tributario.retencion_honorarios_2026.valor',
      label: 'Retención boleta de honorarios 2026',
      valor: `${data.tributario.retencion_honorarios_2026.valor} (${formatPct(data.tributario.retencion_honorarios_2026.porcentaje)})`,
      vigencia: data.tributario.retencion_honorarios_2026.fecha_vigencia,
      fuente: data.tributario.retencion_honorarios_2026.fuente,
      url: data.tributario.retencion_honorarios_2026.url_fuente,
    },
    {
      grupo: 'Tributario',
      campo: 'tributario.retencion_honorarios_2027.valor',
      label: 'Retención boleta de honorarios 2027',
      valor: `${data.tributario.retencion_honorarios_2027.valor} (${formatPct(data.tributario.retencion_honorarios_2027.porcentaje)})`,
      vigencia: data.tributario.retencion_honorarios_2027.fecha_vigencia,
      fuente: data.tributario.retencion_honorarios_2027.fuente,
      url: data.tributario.retencion_honorarios_2027.url_fuente,
    },
    {
      grupo: 'Tributario',
      campo: 'tributario.retencion_honorarios_2028.valor',
      label: 'Retención boleta de honorarios 2028',
      valor: `${data.tributario.retencion_honorarios_2028.valor} (${formatPct(data.tributario.retencion_honorarios_2028.porcentaje)})`,
      vigencia: data.tributario.retencion_honorarios_2028.fecha_vigencia,
      fuente: data.tributario.retencion_honorarios_2028.fuente,
      url: data.tributario.retencion_honorarios_2028.url_fuente,
    },
  ];

  return (
    <>
      <JsonLd id="api-publica-schemas" data={schemas} />

      <article className="container-base py-8 md:py-12">
        <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'API Pública' }]} />

        <div className="mx-auto mt-8 max-w-4xl">
          <header className="border-b border-[var(--border)] pb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
              Datos abiertos para Chile · v{data.meta.version}
            </p>
            <h1 className="heading-display mt-3 break-words text-3xl text-[var(--foreground)] md:text-4xl">
              API Pública «Parámetros Chile»
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-[var(--foreground-secondary)]">
              Un solo endpoint JSON gratuito, sin API key ni registro, con indicadores diarios del
              Banco Central, parámetros laborales, tasas tributarias, comisiones de las 7 AFP y
              feriados oficiales de Chile. Pensado para software de remuneraciones, estudios
              contables, medios y aplicaciones locales.
            </p>

            <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <span className="inline-block rounded-md bg-[var(--accent-muted)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
                    GET
                  </span>
                  <code className="ml-2 break-all font-mono text-sm font-medium text-[var(--foreground)]">
                    {ENDPOINT_URL}
                  </code>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="/api/v1/parametros"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    <FileJson className="h-4 w-4" aria-hidden="true" />
                    Abrir JSON
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="/api/v1/openapi.json"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-white px-4 py-2 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
                  >
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                    OpenAPI 3.1
                  </a>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-4 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-[var(--foreground-muted)]">Autenticación</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--foreground)]">Sin API key</dd>
                </div>
                <div>
                  <dt className="text-[var(--foreground-muted)]">CORS</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-[var(--foreground)]">
                    Access-Control-Allow-Origin: *
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--foreground-muted)]">Caché CDN</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--foreground)]">
                    1 hora (SWR 1 h)
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--foreground-muted)]">Licencia</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--foreground)]">
                    {data.meta.licencia}
                  </dd>
                </div>
              </dl>
            </div>
          </header>

          {/* Tabla en vivo */}
          <section aria-labelledby="tabla-vivo-title" className="mt-10">
            <h2
              id="tabla-vivo-title"
              className="text-2xl font-semibold tracking-[-0.02em] text-[var(--foreground)]"
            >
              Valores servidos en vivo
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              Lectura actual del mismo pipeline que responde en{' '}
              <code className="font-mono text-xs">/api/v1/parametros</code>. Cada parámetro incluye
              fecha de observación o vigencia legal y enlace a la fuente oficial.
            </p>

            <div className="mt-5 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-xs uppercase tracking-wide text-[var(--foreground-muted)]">
                    <th className="px-4 py-3 font-semibold">Parámetro</th>
                    <th className="px-4 py-3 font-semibold">Ruta JSON</th>
                    <th className="px-4 py-3 text-right font-semibold">Valor actual</th>
                    <th className="px-4 py-3 font-semibold">Vigencia / Fuente</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {liveRows.map((row) => (
                    <tr key={row.campo} className="align-top">
                      <td className="px-4 py-3 font-medium text-[var(--foreground)]">
                        {row.label}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[var(--foreground-secondary)]">
                        {row.campo}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-[var(--foreground)]">
                        {row.valor}
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--foreground-muted)]">
                        <span className="font-mono">{row.vigencia}</span> ·{' '}
                        <a
                          href={row.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[var(--accent)] hover:underline"
                        >
                          {row.fuente}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Comisiones AFP + Próximo feriado */}
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <section
              aria-labelledby="afp-table-title"
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <h2 id="afp-table-title" className="text-lg font-semibold text-[var(--foreground)]">
                Comisiones AFP ({data.previsional.comisiones_afp.length} administradoras)
              </h2>
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                <code>previsional.comisiones_afp</code> · Cotización obligatoria{' '}
                {data.previsional.cotizacion_obligatoria_pct}% + comisión ·{' '}
                <a
                  href={data.previsional.url_fuente}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent)] hover:underline"
                >
                  {data.previsional.fuente}
                </a>
              </p>
              <dl className="mt-4 divide-y divide-[var(--border)] text-sm">
                {data.previsional.comisiones_afp.map((afp) => (
                  <div key={afp.id} className="flex items-center justify-between py-2">
                    <dt className="font-medium text-[var(--foreground)]">AFP {afp.nombre}</dt>
                    <dd className="font-mono tabular-nums text-[var(--foreground)]">
                      {formatPct(afp.comision_pct)}{' '}
                      <span className="text-xs text-[var(--foreground-muted)]">
                        (total {formatPct(afp.tasa_total_trabajador_pct)})
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section
              aria-labelledby="feriados-card-title"
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <h2
                id="feriados-card-title"
                className="text-lg font-semibold text-[var(--foreground)]"
              >
                Feriados oficiales
              </h2>
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                <code>feriados.proximo_feriado</code> y{' '}
                <code>feriados.feriados_irrenunciables</code>
              </p>
              {data.feriados.proximo_feriado ? (
                <div className="mt-4 rounded-xl border border-[var(--border)] bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                    Próximo feriado
                  </p>
                  <p className="mt-1 text-lg font-semibold text-[var(--foreground)]">
                    {data.feriados.proximo_feriado.nombre}
                  </p>
                  <p className="mt-1 text-sm text-[var(--foreground-secondary)]">
                    {data.feriados.proximo_feriado.dia_semana}{' '}
                    {data.feriados.proximo_feriado.fecha_larga} (
                    <code className="font-mono text-xs">{data.feriados.proximo_feriado.fecha}</code>
                    ) ·{' '}
                    <strong>
                      {data.feriados.proximo_feriado.dias_restantes === 0
                        ? 'Hoy'
                        : `En ${data.feriados.proximo_feriado.dias_restantes} ${
                            data.feriados.proximo_feriado.dias_restantes === 1 ? 'día' : 'días'
                          }`}
                    </strong>
                  </p>
                  <p className="mt-2 text-xs text-[var(--foreground-muted)]">
                    {data.feriados.proximo_feriado.irrenunciable
                      ? 'Irrenunciable para el comercio (Ley 19.973).'
                      : 'Feriado nacional legal.'}{' '}
                    Norma: {data.feriados.proximo_feriado.norma}.
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-[var(--foreground-secondary)]">
                  Calendario en actualización.
                </p>
              )}
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground-muted)]">
                  Irrenunciables incluidos ({data.feriados.feriados_irrenunciables.length})
                </p>
                <ul className="mt-2 space-y-1 text-xs text-[var(--foreground-secondary)]">
                  {data.feriados.feriados_irrenunciables.slice(0, 6).map((item) => (
                    <li key={item.fecha} className="flex justify-between gap-2">
                      <span>{item.nombre}</span>
                      <span className="font-mono text-[var(--foreground-muted)]">{item.fecha}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* Ejemplos de consumo */}
          <section aria-labelledby="ejemplos-title" className="mt-12">
            <h2
              id="ejemplos-title"
              className="text-2xl font-semibold tracking-[-0.02em] text-[var(--foreground)]"
            >
              Ejemplos de integración
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              Usa cualquier cliente HTTP estándar. Respeta la caché de 1 hora para evitar consultas
              repetitivas por usuario final.
            </p>

            <div className="mt-5 space-y-5">
              <CodeBlock title="cURL" lang="bash" code={CURL_EXAMPLE} />
              <CodeBlock title="JavaScript (fetch)" lang="javascript" code={JS_EXAMPLE} />
              <CodeBlock title="Python (requests)" lang="python" code={PYTHON_EXAMPLE} />
            </div>
          </section>

          {/* Licencia CC BY 4.0 y atribución */}
          <section
            aria-labelledby="licencia-title"
            className="mt-12 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
          >
            <div className="flex items-start gap-3">
              <Scale className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <div className="min-w-0">
                <h2 id="licencia-title" className="text-xl font-semibold text-[var(--foreground)]">
                  Licencia CC BY 4.0 y atribución
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
                  Esta API se publica bajo licencia{' '}
                  <a
                    href="https://creativecommons.org/licenses/by/4.0/deed.es"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[var(--accent)] hover:underline"
                  >
                    Creative Commons Atribución 4.0 Internacional (CC BY 4.0)
                  </a>
                  . Puedes usarla libremente en sitios web, apps, ERPs, planillas o notas
                  periodísticas, incluso con fines comerciales, indicando atribución a{' '}
                  <strong>{SITE_NAME}</strong>.
                </p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[var(--foreground-muted)]">
                  Snippet sugerido de atribución HTML
                </p>
                <pre className="mt-2 overflow-x-auto rounded-xl border border-[var(--border)] bg-white p-3.5 font-mono text-xs leading-relaxed text-[var(--foreground)]">
                  <code>{ATTRIBUTION_HTML}</code>
                </pre>
                <p className="mt-3 text-xs leading-relaxed text-[var(--foreground-muted)]">
                  Especificación máquina:{' '}
                  <a
                    href={OPENAPI_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[var(--accent)] hover:underline"
                  >
                    {OPENAPI_URL}
                  </a>
                </p>
              </div>
            </div>
          </section>

          <DisclaimerYMYL
            organismo="Banco Central de Chile, SII, Dirección del Trabajo, Superintendencia de Pensiones e INE"
            className="mt-10"
          />

          <nav className="mt-6 flex flex-wrap gap-x-5 gap-y-3 border-t border-[var(--border)] pt-7 text-sm font-medium">
            <Link href="/widget" className="text-[var(--accent)] hover:underline">
              Suite de 6 widgets embebibles
            </Link>
            <Link
              href="/prensa"
              className="text-[var(--foreground-secondary)] hover:text-[var(--foreground)] hover:underline"
            >
              Sala de prensa y tabla citable
            </Link>
            <Link
              href="/metodologia"
              className="text-[var(--foreground-secondary)] hover:text-[var(--foreground)] hover:underline"
            >
              Metodología y fuentes
            </Link>
            <Link
              href="/calculadoras"
              className="text-[var(--foreground-secondary)] hover:text-[var(--foreground)] hover:underline"
            >
              Ver todas las calculadoras
            </Link>
          </nav>
        </div>
      </article>
    </>
  );
}

function CodeBlock({ title, lang, code }: { title: string; lang: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5">
        <span className="text-xs font-semibold text-[var(--foreground)]">{title}</span>
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--foreground-muted)]">
          {lang}
        </span>
      </div>
      <pre className="overflow-x-auto bg-white p-4 font-mono text-xs leading-relaxed text-[var(--foreground)]">
        <code>{code}</code>
      </pre>
    </div>
  );
}
