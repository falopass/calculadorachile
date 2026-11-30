import type { Metadata } from 'next';
import Link from 'next/link';

import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import CopyWidgetSnippet from '@/components/widget/CopyWidgetSnippet';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  WIDGET_GUIDE_URL,
  WIDGET_IFRAME_HEIGHT,
  WIDGET_IFRAME_TITLE,
  WIDGET_SNIPPET,
} from '@/lib/widget/snippet';

export const metadata: Metadata = buildPageMetadata({
  path: '/widget',
  title: 'Widget de UF, UTM, dólar e ingreso mínimo',
  description:
    'Inserta UF, UTM, dólar e ingreso mínimo con fecha y fuente en tu sitio chileno. Widget estático, sin cookies ni registro, con vista previa y snippet HTML listo para copiar.',
  keywords: [
    'widget UF Chile',
    'widget UTM',
    'widget dólar Chile',
    'indicadores económicos embebibles',
    'ingreso mínimo Chile',
  ],
});

export default function WidgetPage() {
  return (
    <article className="container-base py-8 md:py-12">
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Widget de indicadores' }]} />

      <header className="mt-8 max-w-3xl border-b border-[var(--border)] pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
          Recurso gratuito para sitios chilenos
        </p>
        <h1 className="heading-display mt-3 break-words text-3xl text-[var(--foreground)] md:text-4xl">
          UF, UTM, dólar e ingreso mínimo para tu publicación
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[var(--foreground-secondary)]">
          Un bloque de solo lectura con valores, fechas de observación y fuentes. Se actualiza en el
          servidor y no necesita formularios, JavaScript de seguimiento ni mantenimiento del sitio
          que lo instala.
        </p>
      </header>

      <section aria-labelledby="preview-title" className="mt-10">
        <h2 id="preview-title" className="text-2xl font-semibold tracking-[-0.02em]">
          Vista previa
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-[var(--foreground-secondary)]">
          Así se presenta el recurso. Revisa siempre la fecha y la fuente antes de usar un valor en
          un documento legal o tributario.
        </p>
        <div className="mt-5 max-w-[680px]">
          <iframe
            src="/embed/indicadores"
            title={WIDGET_IFRAME_TITLE}
            width="100%"
            height={WIDGET_IFRAME_HEIGHT}
            loading="lazy"
            sandbox=""
            referrerPolicy="strict-origin-when-cross-origin"
            className="block w-full border-0 bg-transparent"
            style={{ height: WIDGET_IFRAME_HEIGHT }}
          />
          <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
            Indicadores y calculadoras de{' '}
            <a
              href={WIDGET_GUIDE_URL}
              target="_blank"
              rel="noopener"
              className="font-medium text-[var(--accent)] hover:underline"
            >
              CalculaChile
            </a>
            .
          </p>
        </div>
      </section>

      <section aria-labelledby="snippet-title" className="mt-12 max-w-4xl">
        <h2 id="snippet-title" className="text-2xl font-semibold tracking-[-0.02em]">
          Snippet listo para copiar
        </h2>
        <p className="mt-3 leading-relaxed text-[var(--foreground-secondary)]">
          Pega este HTML en una página HTTPS. La altura de {WIDGET_IFRAME_HEIGHT} px queda reservada
          para evitar saltos de diseño; no se necesita un script de redimensionado.
        </p>
        <div className="mt-5">
          <CopyWidgetSnippet snippet={WIDGET_SNIPPET} />
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[var(--foreground-secondary)]">
          El enlace de marca está fuera del iframe y usa <code>rel=&quot;noopener&quot;</code>, sin{' '}
          <code>nofollow</code>, <code>sponsored</code> ni <code>ugc</code>. Si tu política
          editorial exige otra directiva de seguimiento, respétala. Una instalación no garantiza
          indexación ni mejoras de posicionamiento.
        </p>
      </section>

      <section aria-labelledby="install-title" className="mt-12 max-w-3xl">
        <h2 id="install-title" className="text-2xl font-semibold tracking-[-0.02em]">
          Instalación y revisión
        </h2>
        <ol className="mt-5 list-decimal space-y-3 pl-6 leading-relaxed text-[var(--foreground-secondary)]">
          <li>Copia el snippet completo, incluido el párrafo de atribución externo.</li>
          <li>Insértalo en el HTML de una página HTTPS y publica los cambios.</li>
          <li>
            Comprueba que se lean los cuatro valores, sus fechas y el enlace visible a CalculaChile.
          </li>
        </ol>
        <p className="mt-5 leading-relaxed text-[var(--foreground-secondary)]">
          La metodología y las fuentes de los indicadores se explican en la{' '}
          <Link
            href="/guias/uf-utm-indicadores-chile"
            className="font-medium text-[var(--accent)] hover:underline"
          >
            guía de UF, UTM e indicadores de Chile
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
            Privacidad
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--foreground-secondary)]">
            El iframe no contiene formularios, anuncios, analítica, cookies, almacenamiento local ni
            captura de datos personales. El documento se renderiza en el servidor y no ejecuta
            JavaScript de CalculaChile en el navegador.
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
            La UF, la UTM y el dólar pueden mostrar un valor de respaldo con su fecha real; una
            alerta pide verificar la fuente oficial. La etiqueta «valor de respaldo» puede aparecer
            en una tarjeta sin que se encienda esa alerta general: es una señal por indicador, así
            que revisa la fuente oficial si el dato alimenta una cifra publicada. El ingreso mínimo
            corresponde al tramo legal configurado. Son valores referenciales, no asesoría legal ni
            tributaria.
          </p>
        </section>
      </div>
    </article>
  );
}
