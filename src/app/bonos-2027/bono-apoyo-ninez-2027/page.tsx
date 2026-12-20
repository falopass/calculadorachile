import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { faqPageSchema, softwareApplicationSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { formatCLP } from '@/lib/formatters';
import { PROPUESTA_NINEZ } from '@/lib/q1-2027/bono-ninez-subsidios';
import { BONO_APOYO_NINEZ } from '@/lib/values/constants';
import { BonoNinezClient } from './BonoNinezClient';

const ficha = {
  path: '/bonos-2027/bono-apoyo-ninez-2027',
  title: 'Bono de Apoyo a la Niñez 2027 y Plan Chile Despega',
  description:
    'Estima el bono propuesto por cada hijo de hasta 13 años según el tramo RSH y la cesantía de sus padres. Compara el resultado con el SUF y el Bono Marzo.',
  ogDescription: 'Simula el aporte anunciado para la niñez según el RSH, los hijos y los meses de cesantía.',
  organismo: 'el Ministerio de Desarrollo Social y Familia y el IPS',
  vigencia: 'Anuncio del 18 de diciembre de 2026 · Antecedentes revisados el 19 de diciembre',
  padres: [{ href: '/bonos-2027', label: 'Bonos 2027' }],
  fuentes: [
    {
      label: 'T13 · Requisitos anunciados por la ministra de Desarrollo Social',
      href: 'https://www.t13.cl/noticia/te-puede-servir/bono-extraordinario-apoyo-ninez-requisitos-para-recibir-100-mil-19-12-2026',
    },
    {
      label: 'Ministerio del Trabajo · Balance de Chile Despega',
      href: 'https://www.mintrab.gob.cl/ministro-tomas-rau-participo-en-balance-del-plan-chile-despega/',
    },
    {
      label: 'La Tercera · Nuevos recursos para empleo',
      href: 'https://www.latercera.com/pulso/noticia/expertos-calculan-efectos-de-plan-por-550-mil-millones-para-enfrentar-el-desempleo/',
    },
    {
      label: 'Diario Financiero · Inversión de Chile Despega',
      href: 'https://www.df.cl/economia-y-politica/laboral-personas/gobierno-anuncia-nuevas-medidas-pro-empleo-con-foco-en-reforzar-los',
    },
    {
      label: 'Ventanilla Única Social · Bono de la Ley 21.840',
      href: 'https://www.ventanillaunicasocial.gob.cl/ficha/644/bono-extraordinario-de-apoyo-a-la-ninez',
    },
    {
      label: 'ChileAtiende · Subsidio Familiar',
      href: 'https://www.chileatiende.gob.cl/fichas/33112-subsidio-familiar-suf',
    },
    {
      label: 'IPS · Aporte Familiar Permanente',
      href: 'https://www.aportefamiliar.cl/',
    },
    {
      label: 'SENCE · Subsidio al Empleo Joven',
      href: 'https://sence.gob.cl/subsidio/subsidio-al-empleo-joven',
    },
  ],
};

const preguntas = [
  {
    question: '¿Qué pasa al cumplir exactamente seis meses de cesantía?',
    answer:
      'La condición anunciada exige más de seis meses. Si se cumplen justo seis meses, el cálculo conserva el monto base. Aunque ambos padres superen el plazo, el aporte se calcula una sola vez por hijo.',
  },
  {
    question: '¿Es el mismo beneficio de la Ley 21.840?',
    answer:
      `La Ley 21.840 estableció un bono de ${formatCLP(BONO_APOYO_NINEZ.montoPorNinoCLP)} por niño con sus propias fechas de corte. El anuncio de diciembre corresponde a una nueva propuesta. Recibir el beneficio anterior no garantiza el nuevo.`,
  },
  {
    question: '¿Puedo sumar el Bono Marzo, el SUF y el Subsidio al Empleo Joven?',
    answer:
      'Cada programa tiene requisitos y plazos propios. El Bono Marzo puede pagarse por carga o por familia y su monto de 2027 depende del IPC. El SUF es mensual. SENCE cerró las nuevas postulaciones al SEJ y sus anticipos dependen de la renta del trabajador.',
  },
];

export const metadata = buildPageMetadata(ficha);

export default function BonoNinezPage() {
  const aplicacion = softwareApplicationSchema({
    url: absoluteUrl(ficha.path),
    name: ficha.title,
    description: ficha.description,
    isBasedOn: ficha.fuentes.map(({ href }) => href),
  });

  return (
    <Pagina ficha={ficha}>
      <JsonLd data={[{ ...aplicacion, '@type': 'WebApplication' }, faqPageSchema(preguntas)]} />
      <aside className="rounded-lg border-l-4 border-amber-600 bg-amber-50 p-4 text-amber-950">
        <strong>Proyecto de ley anunciado el 18–19 dic 2026 (pendiente de tramitación y
          aprobación en el Congreso).</strong>{' '}
        El anuncio del 18 y las precisiones del 19 permiten simular el monto. Aún no hay
        un pago garantizado ni una fecha de cobro confirmada.
      </aside>
      <BonoNinezClient />

      <section aria-labelledby="despega" className="max-w-3xl space-y-3 leading-relaxed">
        <h2 id="despega" className="text-2xl font-bold text-slate-900">
          Qué incluye el Plan Chile Despega
        </h2>
        <p>
          El plan inicial contempla movilizar US$1.300 millones. La meta de 100.000 cupos
          para subsidios a la contratación incluye los que ya se otorgaron. El 18 de diciembre,
          el presidente José Antonio Kast anunció hasta $550 mil millones adicionales para
          programas de empleo, con énfasis en jóvenes.
        </p>
        <p>
          El Bono Extraordinario de Apoyo a la Niñez se propuso por separado. Para los hogares
          dentro del {PROPUESTA_NINEZ.limiteRsh}% más vulnerable, el monto base sería de{' '}
          {formatCLP(PROPUESTA_NINEZ.base)} por hijo. Si el padre o la madre supera seis meses
          de cesantía, el total por hijo subiría a {formatCLP(PROPUESTA_NINEZ.conCesantia)}.
        </p>
      </section>

      <section aria-labelledby="preguntas" className="max-w-3xl space-y-2">
        <h2 id="preguntas" className="text-2xl font-bold text-slate-900">
          Preguntas frecuentes
        </h2>
        {preguntas.map(({ question, answer }) => (
          <details key={question} className="border-b border-slate-200 py-3">
            <summary className="faq-question min-h-6 cursor-pointer font-semibold text-slate-900">
              {question}
            </summary>
            <p className="faq-answer mt-2 leading-relaxed text-slate-800">{answer}</p>
          </details>
        ))}
      </section>

      <section aria-labelledby="relacionados" className="space-y-3">
        <h2 id="relacionados" className="text-2xl font-bold text-slate-900">
          Herramientas y guías relacionadas
        </h2>
        <Tarjetas
          enlaces={[
            {
              label: 'Bono Marzo 2027 por carga o familia',
              href: '/bonos-2027/bono-marzo-2027',
            },
            {
              label: 'Simulador del tramo RSH',
              href: '/tramites/simulador-tramo-rsh',
            },
            {
              label: 'Calculadora de Subsidio Familiar (SUF)',
              href: '/calculadoras/calculadora-subsidio-familiar-suf',
            },
          ]}
        />
      </section>
    </Pagina>
  );
}
