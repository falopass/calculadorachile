import type { Metadata } from 'next';
import Link from 'next/link';

import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { buildPageMetadata } from '@/lib/seo/metadata';
import WidgetShowcase from '@/lib/widget/WidgetShowcase';

export const metadata: Metadata = buildPageMetadata({
  path: '/widget',
  title: 'Widgets embebibles gratis para sitios chilenos (UF, feriados, honorarios)',
  description:
    'Suite de 6 widgets embebibles gratuitos para medios, contadores, abogados y corredoras en Chile: UF/UTM/dólar, próximo feriado, boleta de honorarios, sueldo mínimo, arriendo en UF y cuenta de luz. Sin cookies ni registro.',
});

export default function WidgetPage() {
  return (
    <article className="container-base py-8 md:py-12">
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Widgets embebibles' }]} />

      <header className="mt-8 max-w-3xl border-b border-[var(--border)] pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
          Recursos gratuitos para sitios chilenos
        </p>
        <h1 className="heading-display mt-3 break-words text-3xl text-[var(--foreground)] md:text-4xl">
          6 widgets embebibles con datos y calculadoras de Chile
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[var(--foreground-secondary)]">
          Inserta indicadores diarios, el próximo feriado, el sueldo mínimo o mini calculadoras de
          honorarios, arriendo en UF y cuenta de luz en tu medio, estudio o corredora. Se actualizan
          en el servidor, no instalan cookies ni seguimiento y no requieren registro.
        </p>
      </header>

      <WidgetShowcase />

      <section
        aria-labelledby="api-callout-title"
        className="mt-12 max-w-4xl rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent-muted)] p-6"
      >
        <h2 id="api-callout-title" className="text-lg font-semibold text-[var(--foreground)]">
          ¿Necesitas los valores en JSON para tu sistema o ERP?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
          Además de los widgets HTML, ofrecemos la{' '}
          <Link href="/api-publica" className="font-semibold text-[var(--accent)] hover:underline">
            API Pública «Parámetros Chile»
          </Link>{' '}
          sin API key, con CORS abierto, especificación OpenAPI 3.1 y licencia CC BY 4.0.
        </p>
      </section>

      <section aria-labelledby="install-title" className="mt-12 max-w-3xl">
        <h2 id="install-title" className="text-2xl font-semibold tracking-[-0.02em]">
          Instalación y atribución
        </h2>
        <ol className="mt-5 list-decimal space-y-3 pl-6 leading-relaxed text-[var(--foreground-secondary)]">
          <li>Elige uno de los 6 widgets en el selector superior y prueba la vista previa.</li>
          <li>Copia el código completo con el botón «Copiar código &lt;iframe&gt;».</li>
          <li>Pégalo en el HTML de una página HTTPS y publica los cambios.</li>
          <li>
            Verifica que se muestren los valores vigentes y el enlace visible de atribución a
            CalculaChile.
          </li>
        </ol>
        <p className="mt-4 text-sm leading-relaxed text-[var(--foreground-secondary)]">
          El enlace externo usa <code>rel=&quot;noopener&quot;</code>, sin <code>nofollow</code>,{' '}
          <code>sponsored</code> ni <code>ugc</code>. Si tu política editorial exige otra directiva
          de seguimiento, respétala. La metodología y las fuentes se detallan en la{' '}
          <Link
            href="/guias/uf-utm-indicadores-chile"
            className="font-medium text-[var(--accent)] hover:underline"
          >
            guía de UF, UTM e indicadores de Chile
          </Link>{' '}
          y en nuestra{' '}
          <Link href="/prensa" className="font-medium text-[var(--accent)] hover:underline">
            sala de prensa
          </Link>
          .
        </p>
      </section>

      <div className="mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
        <section
          aria-labelledby="privacy-title"
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
        >
          <h2 id="privacy-title" className="text-xl font-semibold">
            Privacidad y rendimiento
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--foreground-secondary)]">
            Ningún widget usa anuncios, analítica, cookies, <code>localStorage</code> ni scripts
            externos. Los widgets de solo lectura no ejecutan JavaScript; los interactivos corren en
            un <code>iframe</code> aislado con JavaScript inline mínimo y sin acceso a tu dominio.
          </p>
        </section>
        <section
          aria-labelledby="limits-title"
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
        >
          <h2 id="limits-title" className="text-xl font-semibold">
            Limitaciones
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--foreground-secondary)]">
            Los valores de UF, UTM y dólar pueden mostrar un respaldo diario con su fecha real si
            las fuentes oficiales no responden temporalmente. Las estimaciones de sueldo líquido y
            cuenta de luz BT1 son referenciales y no reemplazan una liquidación formal ni la boleta
            de tu distribuidora.
          </p>
        </section>
      </div>
    </article>
  );
}
