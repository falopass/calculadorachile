import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina, Tarjetas } from '../_components/pagina';
import { HerramientasTramites } from '../herramientas';

const ficha = {
  path: '/tramites/subsidio-ds1-ds19',
  title: 'Simulador de subsidios habitacionales DS1 y DS19',
  description:
    'Compara el requisito de ahorro y el tramo del Registro Social de Hogares para comprar una vivienda.',
  organismo: 'el MINVU',
  vigencia: 'DS1 · Segundo llamado nacional 2026. DS19 · Folleto de mayo de 2026.',
  padres: [{ href: '/tramites', label: 'Trámites' }],
  fuentes: [
    {
      label: 'MINVU · Segundo llamado DS1 2026',
      href: 'https://www.minvu.gob.cl/postulacion/segundo-llamado-nacional-2026-para-postular-al-subsidio-para-sectores-medios-d-s-1/',
    },
    {
      label: 'MINVU · Programa DS19',
      href: 'https://www.minvu.gob.cl/beneficio/vivienda/subsidio-de-integracion-social-y-territorial-ds19/',
    },
    {
      label: 'MINVU · Requisitos DS19 sin subsidio',
      href: 'https://www.minvu.gob.cl/wp-content/uploads/2026/03/DS19_folleto.pdf',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina ficha={ficha}>
      <HerramientasTramites tipo="vivienda" />
      <p className="max-w-3xl leading-relaxed">
        Esta referencia corresponde a compra de vivienda y no garantiza selección ni puntaje. En el
        subsidio <strong>DS1</strong>, el precio máximo de la vivienda puede subir en zonas extremas
        (norte, sur e insulares) y las personas mayores de 60 años acceden a un tope de RSH
        ampliado hasta el 90% en los tramos 1 y 2. En el tramo 3, si superas el 90% del RSH, el
        MINVU verifica un tope máximo de ingresos del núcleo familiar definido en cada llamado. En
        <strong> DS19</strong> (Integración Social y Territorial), el ahorro, los cupos disponibles
        y el precio final se confirman directamente con la inmobiliaria del proyecto aprobado por
        SERVIU.
      </p>
      <section aria-labelledby="faq-vivienda" className="max-w-3xl">
        <h2 id="faq-vivienda" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes sobre DS1 y DS19
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Cuál es la diferencia práctica entre postular al DS1 y al DS19?
          </summary>
          <p className="mt-2 leading-relaxed">
            Al DS1 postulas en los llamados nacionales que abre el MINVU (si resultas seleccionado,
            luego buscas una vivienda nueva o usada). Al DS19 no postulas a través de un llamado
            central: vas directo a la sala de ventas de un proyecto habitacional con convenio SERVIU
            —con o sin un subsidio DS1/DS49 previo— sujeto a disponibilidad de cupos.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Dónde debo tener depositado el ahorro mínimo en UF?
          </summary>
          <p className="mt-2 leading-relaxed">
            En una cuenta de ahorro para la vivienda a nombre del postulante (o su cónyuge/conviviente
            civil según las bases del llamado), en un banco o cooperativa con convenio MINVU, y con
            la antigüedad mínima exigida para cada llamado vigente.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Si ya cumplo el ahorro en UF y el tramo RSH, me aprueban el subsidio?
          </summary>
          <p className="mt-2 leading-relaxed">
            No automáticamente. Cumplir ahorro y tramo RSH permite postular, pero la adjudicación en
            DS1 depende del puntaje del llamado (grupo familiar, vulnerabilidad, antigüedad del
            ahorro y cupos regionales), y en DS19 depende además de la preaprobación bancaria o
            financiamiento complementario si compras con crédito hipotecario.
          </p>
        </details>
      </section>
      <Tarjetas
        enlaces={[
          {
            href: '/calculadoras/calculadora-subsidio-habitacional',
            label: 'Calcular subsidio habitacional',
          },
          {
            href: '/calculadoras/calculadora-credito-hipotecario',
            label: 'Simular crédito hipotecario',
          },
        ]}
      />
    </Pagina>
  );
}
