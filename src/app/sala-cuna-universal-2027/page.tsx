import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { faqPageSchema, softwareApplicationSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { formatCLP, formatPercentage } from '@/lib/formatters';
import { COTIZACION_SALA_CUNA_PCT, PLUXEE_2027 } from '@/lib/q1-2027/sala-cuna-universal';
import { SalaCunaClient } from './SalaCunaClient';

const ficha = {
  path: '/sala-cuna-universal-2027',
  title: 'Sala Cuna Universal 2027 en Chile y ahorro familiar',
  description:
    'Estima el ahorro en sala cuna por matrícula y mensualidad para hijos menores de dos años. Revisa el copago, el aporte del empleador y los plazos.',
  ogDescription: 'Simula el gasto en sala cuna con aportes hipotéticos, copago y suplemento solidario.',
  organismo: 'el Ministerio del Trabajo y Previsión Social y el IPS',
  vigencia:
    'Boletín 14.782-13 · Despachado el 25-11-2026 · TC conforme el 23-12-2026 · Pendiente de publicación en el Diario Oficial (al 01-01-2027)',
  fuentes: [
    {
      label: 'Senado · Despacho del 25 de noviembre',
      href: 'https://www.senado.cl/comunicaciones/noticias/sala-cuna-universal-queda-en-condiciones-de-ser-promulgada-como-ley',
    },
    {
      label: 'Ministerio del Trabajo · Financiamiento y suplemento',
      href: 'https://www.mintrab.gob.cl/presidente-kast-y-ministro-tomas-rau-celebran-historica-aprobacion-de-la-ley-de-sala-cuna-universal/',
    },
    {
      label: 'Cámara · Artículo 21 y disposiciones transitorias',
      href: 'https://www.camara.cl/verDoc.aspx?prmID=286437&prmTipo=DOCUMENTO_COMISIONSESIONACTA#page=32',
    },
    {
      label: 'Diario Oficial · Ley 21.866, artículo 80 (tope de cobro)',
      href: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf',
    },
    {
      label: 'Tribunal Constitucional · Rol 18229-26',
      href: 'https://www.tribunalconstitucional.cl/a_jurisdiccional/',
    },
    {
      label: 'Chócale · Proyección de precios de Pluxee',
      href: 'https://chocale.cl/2026/12/mensualidad-de-sala-cuna-superara-los-500-mil-en-13-regiones-en-2027/',
    },
  ],
};

const preguntas = [
  {
    question: '¿Qué es la Sala Cuna Universal y en qué consiste?',
    answer:
      'Es la reforma que garantiza el derecho a sala cuna para hijas e hijos menores de dos años de trabajadoras y trabajadores cubiertos, eliminando el tope actual que solo obliga a empresas con 20 o más trabajadoras. Se financia con un Fondo solidario y tiene gradualidad de cuatro años desde su publicación.',
  },
  {
    question: '¿Cuántas trabajadoras exige la nueva ley de sala cuna?',
    answer:
      'Ninguna: la reforma elimina definitivamente el requisito histórico de 20 o más trabajadoras para acceder al beneficio. El proyecto fue despachado por el Congreso el 25 de noviembre de 2026 y el Tribunal Constitucional lo declaró conforme el 23 de diciembre de 2026; al 1 de enero de 2027 está pendiente de promulgación y publicación en el Diario Oficial.',
  },
  {
    question: '¿Cuánto costaría un año de sala cuna en 2027?',
    answer:
      `Pluxee proyecta ${formatCLP(PLUXEE_2027.mensualidad)} al mes y ${formatCLP(PLUXEE_2027.matricula)} de matrícula. Doce mensualidades y una matrícula suman ${formatCLP(PLUXEE_2027.mensualidad * 12 + PLUXEE_2027.matricula)}. El simulador limita el período a los meses que faltan para cumplir dos años, con un máximo de doce.`,
  },
  {
    question: '¿Qué parte cubre el suplemento solidario?',
    answer:
      'Desde el mes 18 y sujeto a los requisitos del Fondo, cubriría el 50% de la diferencia para el 40% más vulnerable o el 30% entre el 41% y el 60%. El precio considerado se limita a 1,15 veces el aporte respectivo, por separado para la matrícula y cada mensualidad.',
  },
  {
    question: '¿Quién recibe el dinero del Fondo?',
    answer:
      'El aporte se paga al establecimiento adscrito. La familia cubre la diferencia que quede después del aporte y del suplemento, salvo que acuerde otra distribución con el empleador. Usa la edad al inicio de la cobertura para estimar ese período.',
  },
];

export const metadata = buildPageMetadata(ficha);

export default function SalaCunaPage() {
  const aplicacion = softwareApplicationSchema({
    url: absoluteUrl(ficha.path),
    name: ficha.title,
    description: ficha.description,
    isBasedOn: ficha.fuentes.map(({ href }) => href),
  });

  return (
    <Pagina ficha={ficha}>
      <JsonLd data={[{ ...aplicacion, '@type': 'WebApplication' }, faqPageSchema(preguntas)]} />
      <aside
        role="status"
        className="rounded-lg border-l-4 border-amber-600 bg-amber-50 p-4 text-amber-950"
      >
        <strong>
          Despachada el 25 de noviembre de 2026; Tribunal Constitucional conforme el 23 de diciembre
          de 2026. Pendiente de promulgación y publicación en el Diario Oficial: al 1 de enero de
          2027 no es ley vigente.
        </strong>{' '}
        Los plazos (gradualidad de 4 años, elimina el tope de 20 trabajadoras) se cuentan desde la
        publicación en el Diario Oficial. Límite de cobro del artículo 80 de la Ley 21.866: las
        salas cuna del Registro no pueden cobrar una matrícula o mensualidad superior al aporte
        legal incrementado en 20% (no es un tope del 20% del copago). El cálculo de esta página no
        incluye ese límite.
      </aside>
      <SalaCunaClient />

      <section aria-labelledby="plazos" className="max-w-3xl space-y-3 leading-relaxed">
        <h2 id="plazos" className="text-2xl font-bold text-slate-900">
          Cuándo podrían acceder las familias
        </h2>
        <p>
          El texto despachado elimina el requisito de 20 trabajadoras y contempla a hijos
          menores de dos años. Tras el control constitucional corresponden la promulgación,
          la publicación y la implementación mediante reglamentos y decretos.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Desde el sexto mes se contempla la cotización de cargo del empleador del{' '}
            {formatPercentage(COTIZACION_SALA_CUNA_PCT, 2)} de la base imponible, financiada
            mediante una redistribución del Seguro de Cesantía.
          </li>
          <li>
            Desde el mes 12 accederían las trabajadoras regidas por el Código del Trabajo,
            incluidas las de casa particular, y trabajadores con cuidado personal exclusivo
            por resolución judicial. El suplemento solidario se prevé desde el mes 18.
          </li>
          <li>
            Desde el mes 36 se incorporarían padres dependientes si la madre no trabaja y
            estudia o busca empleo con inscripción vigente en la Bolsa Nacional de Empleo.
            La ampliación general se contempla para el mes 48.
          </li>
          <li>
            Para independientes con cotizaciones obligatorias pagadas, el calendario comienza
            en julio del segundo año siguiente a la publicación para las trabajadoras. Para
            los padres hay etapas en julio del tercer y cuarto año.
          </li>
        </ul>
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
              label: 'Calculadora de prenatal y postnatal',
              href: '/calculadoras/calculadora-prenatal-postnatal',
            },
            {
              label: 'Costo de contratar a un trabajador en una pyme',
              href: '/calculadoras/calculadora-costo-empleado-pyme',
            },
          ]}
        />
      </section>
    </Pagina>
  );
}
