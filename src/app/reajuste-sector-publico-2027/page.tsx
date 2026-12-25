import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { faqPageSchema, softwareApplicationSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { formatCLP, formatPercentage } from '@/lib/formatters';
import { REAJUSTE, simularReajuste } from '@/lib/q1-2027/reajuste-sector-publico';
import { ReajustePublicoClient } from './ReajustePublicoClient';

const LEY_21866 =
  'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf';

const ejemplo = simularReajuste(1_000_000, 800_000);

const ficha = {
  path: '/reajuste-sector-publico-2027',
  title: 'Reajuste sector público 2027 y bono de término de conflicto',
  description:
    'Simula el reajuste del sector público en dos etapas, el bono de término de conflicto, el aguinaldo de Navidad y las vacaciones según tu renta.',
  ogDescription: 'Revisa los tramos de sueldo, aguinaldos y bonos de la ley de reajuste para 2027.',
  organismo: 'la Dirección de Presupuestos y la unidad de personal de tu servicio',
  vigencia: 'Ley 21.866 · Publicada en el Diario Oficial el 24 de diciembre de 2026',
  fuentes: [
    { label: 'Diario Oficial · Ley 21.866, artículos 1, 2 y 16', href: LEY_21866 },
    {
      label: 'Senado · A ley el reajuste para el sector público, 22 de diciembre',
      href: 'https://www.senado.cl/comunicaciones/noticias/ley-reajuste-para-el-sector-publico',
    },
    {
      label: 'Ministerio de Hacienda · El Congreso despachó la ley de reajuste',
      href: 'https://www.hacienda.cl/noticias-y-eventos/noticias/b2d6cb0c0b2b6',
    },
    {
      label: 'Cámara · Montos de aguinaldos y vacaciones',
      href: 'https://www.camara.cl/verDoc.aspx?prmID=37851&prmTipo=DOCUMENTO_COMISIONDOCUMENTO#page=9',
    },
    {
      label: 'INE · IPC de noviembre de 2026',
      href: 'https://www.ine.gob.cl/docs/default-source/%C3%ADndice-de-precios-al-consumidor/boletines/espa%C3%B1ol/2026/boletin-%C3%ADndice-de-precios-al-consumidor-noviembre-2026.pdf',
    },
  ],
};

const preguntas = [
  {
    question: '¿Qué monto tiene el bono de término de conflicto?',
    answer:
      `La Ley 21.866 fija un pago único no imponible que no constituye renta. Hasta ${formatCLP(REAJUSTE.corteEspecial)} líquidos son ${formatCLP(REAJUSTE.especial[0])}. Sobre ese corte son ${formatCLP(REAJUSTE.especial[1])}, con un máximo de ${formatCLP(REAJUSTE.topeBruto)} brutos permanentes, en el régimen general.`,
  },
  {
    question: '¿Cuánto se recibe por Navidad y vacaciones?',
    answer:
      `Hasta ${formatCLP(REAJUSTE.corteAguinaldo)} líquidos de noviembre, el aguinaldo de Navidad es de ${formatCLP(REAJUSTE.navidad[0])} y el bono de vacaciones de ${formatCLP(REAJUSTE.vacaciones[0])}. Sobre ese corte y dentro del tope bruto, son ${formatCLP(REAJUSTE.navidad[1])} y ${formatCLP(REAJUSTE.vacaciones[1])}, respectivamente.`,
  },
  {
    question: '¿Cómo cambia el cálculo con la asignación de zona?',
    answer:
      `Para quienes reciben la asignación del artículo 7 del DL 249, los cortes líquidos y el máximo bruto suben en ${formatCLP(REAJUSTE.incrementoZona)}. El aumento modifica los límites de ingreso, no el valor de cada bono.`,
  },
  {
    question: '¿Se usa noviembre también para Fiestas Patrias?',
    answer:
      `Para Fiestas Patrias se usa agosto de 2027. La ley fija ${formatCLP(REAJUSTE.fiestasPatrias[0])} hasta ${formatCLP(REAJUSTE.corteAguinaldo)} líquidos y ${formatCLP(REAJUSTE.fiestasPatrias[1])} sobre ese corte dentro del tope bruto general. Revisa entonces tu renta y la asignación de zona.`,
  },
];

export const metadata = buildPageMetadata(ficha);

export default function ReajustePublicoPage() {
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
        <strong>Ya es ley: la Ley 21.866 se publicó el 24 de diciembre de 2026.</strong> Ordena pagar
        el bono de término de conflicto a más tardar en diciembre de 2026. Cada servicio define el
        día.{' '}
        <a className="font-medium underline underline-offset-4" href={LEY_21866}>
          Lee la ley en el Diario Oficial
        </a>
        .
      </aside>
      <ReajustePublicoClient />

      <section aria-labelledby="etapas" className="max-w-3xl space-y-3 leading-relaxed">
        <h2 id="etapas" className="text-2xl font-bold text-slate-900">
          Cómo se aplica el reajuste en dos etapas
        </h2>
        <p>
          La ley fija un {formatPercentage(REAJUSTE.diciembrePct)} desde el 1 de
          diciembre de 2026 y otro {formatPercentage(REAJUSTE.septiembrePct)} desde el 1 de
          septiembre de 2027. El artículo 1 añade a la segunda etapa la parte del IPC anual
          de noviembre que exceda el {formatPercentage(REAJUSTE.diciembrePct + REAJUSTE.septiembrePct)}. El INE informó un 4,8%,
          que con dos decimales es {formatPercentage(REAJUSTE.ipcNoviembrePct, 2)}. Por eso la simulación con
          cláusula usa un {formatPercentage(ejemplo.septiembrePct, 2)} en septiembre, la misma cifra que calculó Hacienda.
        </p>
        <p>
          Aplicamos cada porcentaje al sueldo vigente en esa etapa y redondeamos al peso.
          Así, sobre {formatCLP(1_000_000)}, diciembre queda en {formatCLP(ejemplo.diciembre)} y
          septiembre en {formatCLP(ejemplo.septiembre)} con la cláusula. Los bonos se calculan aparte.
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
              label: 'Calculadora de sueldo líquido',
              href: '/calculadoras/calculadora-sueldo-liquido',
            },
            {
              label: 'Escala Única de Sueldos y estamentos',
              href: '/empleo-chile/escala-unica-sueldos',
            },
            {
              label: 'Guía del reajuste y bono de término de conflicto',
              href: '/blog/reajuste-sector-publico-2027-bono-termino-conflicto',
            },
          ]}
        />
      </section>
    </Pagina>
  );
}
