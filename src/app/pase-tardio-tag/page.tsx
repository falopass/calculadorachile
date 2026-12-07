import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { CalculadoraPTT } from '@/app/movilidad/herramientas';

const portal = 'https://www.pasastesintag.cl/';
const ficha = {
  path: '/pase-tardio-tag',
  title: 'Pago tardío TAG: plazo de 30 días y recargo',
  description:
    'Calcula hasta cuándo puedes regularizar un tránsito sin TAG y estima el recargo según la tarifa de la concesionaria.',
  organismo: 'la concesionaria o el Juzgado de Policía Local',
  vigencia: 'Sistema urbano por autopista desde el 1 de julio de 2025',
  padres: [{ href: '/movilidad', label: 'Movilidad' }],
  fuentes: [
    { href: portal, label: 'Pasaste sin TAG · Portal de concesionarias' },
    {
      href: 'https://www.bcn.cl/leychile/navegar?i=1007469',
      label: 'BCN · Artículo 114, Ley de Tránsito',
    },
    {
      href: 'https://concesiones.mop.gob.cl/preguntas-y-respuestas/',
      label: 'MOP · Sistemas de pago y regularización',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function TagPage() {
  return (
    <Pagina ficha={ficha}>
      <CalculadoraPTT />
      <div className="max-w-3xl space-y-3 leading-relaxed">
        <p>
          Desde el <strong>1 de julio de 2025</strong> dejó de existir el antiguo Pase Diario Único
          Interoperable (PDUI): hoy, si circulas sin TAG o con TAG inhabilitado por autopistas
          urbanas adheridas (Autopista Central, Costanera Norte, Vespucio Norte, Vespucio Sur,
          Túnel San Cristóbal y AVO I), debes regularizar tus tránsitos directamente en{' '}
          <a className={claseEnlace} href={portal}>
            pasastesintag.cl
          </a>{' '}
          entre el <strong>día 11 y el día 30 corrido</strong> posterior al paso.
        </p>
        <p>
          Si transitaste por una ruta interurbana con pórtico free-flow (como Ruta 68, Ruta 78, Ruta
          5 o Los Libertadores), revisa tanto en Pasaste sin TAG como en el sitio web de esa
          concesionaria, ya que algunas vías mantienen pago tardío propio o cobro por pasada.
        </p>
        <p>
          Recuerda que pagar el peaje adeudado y responder por una multa de tránsito son dos cosas
          distintas: si se vence el plazo de 30 días, la concesionaria informa la infracción al
          artículo 114 de la Ley de Tránsito, que contempla una multa de <strong>1 UTM</strong>{' '}
          cursada ante el Juzgado de Policía Local (además del cobro de los pórticos).
        </p>
      </div>
      <section aria-labelledby="faq-tag" className="max-w-3xl">
        <h2 id="faq-tag" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes sobre pago tardío TAG
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Por qué mi patente no aparece si consulto al día siguiente de pasar sin TAG?
          </summary>
          <p className="mt-2 leading-relaxed">
            Es normal: las concesionarias procesan y publican los tránsitos sin TAG a partir del
            día 11 corrido desde la fecha del paso. Anota la fecha exacta en el calendario para
            entrar al portal entre el día 11 y el día 30.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Qué pasa si se me pasó el día 30 y ya no aparece para pago tardío?
          </summary>
          <p className="mt-2 leading-relaxed">
            Vencido el plazo de 30 días corridos, se pierde la opción de pago tardío regular y la
            infracción puede ser denunciada al Juzgado de Policía Local correspondiente (multa
            asociada de 1 UTM por día de infracción), además del cobro de los peajes en la
            concesionaria respectiva.
          </p>
        </details>
      </section>
      <Tarjetas
        enlaces={[
          { href: '/calculadoras/calculadora-costo-tag', label: 'Simular costo de TAG' },
          { href: '/peajes-chile', label: 'Consultar peajes por ruta' },
        ]}
      />
    </Pagina>
  );
}
