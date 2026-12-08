import Link from 'next/link';
import {
  FONDOS_CONCURSABLES_2027,
  FONDOS_FUENTES_GENERALES,
  FONDOS_VIGENCIA,
} from '@/data/fondos-concursables-2027';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { collectionPageSchema, faqPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { SimuladorFondos } from './SimuladorFondos';

const HUB_FAQ = [
  {
    question: '¿Cómo sé si debo postular a SERCOTEC, CORFO o FOSIS en 2027?',
    answer:
      'Depende de tu etapa tributaria, vulnerabilidad RSH y nivel de innovación. FOSIS apoya ideas y negocios iniciales con RSH hasta 40% o 60% sin exigir aporte propio; SERCOTEC financia nuevos negocios sin primera categoría (Capital Semilla/Abeja, $3.500.000 netos) y MIPYMES formalizadas (<25.000 UF en Crece); CORFO apunta a emprendimientos innovadores escalables y proyectos I+D desde $15.000.000 hasta $220.000.000.',
  },
  {
    question: '¿Por qué debo calcular el IVA si el fondo es un subsidio no reembolsable?',
    answer:
      'Porque los subsidios de SERCOTEC y las líneas de cofinanciamiento CORFO financian montos netos: no cubren el 19% de IVA de las facturas. En Capital Semilla ($3.500.000 netos + 3% aporte = $3.605.000 netos), el 19% de IVA asciende a $684.950, exigiendo $789.950 reales de bolsillo.',
  },
  {
    question: '¿Qué pasa si figuro en el Registro Nacional de Deudores de Pensiones de Alimentos?',
    answer:
      'La Ley 21.389 impide la adjudicación y transferencia de beneficios y subsidios económicos estatales (incluidos SERCOTEC, CORFO y otros fondos públicos) mientras exista inscripción vigente en el registro.',
  },
  {
    question: '¿Las fechas y montos 2027 son iguales en todas las regiones de Chile?',
    answer:
      'No. Aunque existen montos referenciales nacionales (como $3.500.000 en Capital Semilla/Abeja o $15M–$17M en Semilla Inicia CORFO), muchas convocatorias de SERCOTEC, CORFO regional y FNDR 8% son fijadas anualmente por cada dirección regional o Gobierno Regional (GORE).',
  },
] as const;

const ficha = {
  path: '/fondos-concursables',
  title: 'Fondos Concursables Chile 2027: simulador',
  tituloVisible: 'Fondos Concursables Chile 2027: simulador de elegibilidad, aporte e IVA',
  description:
    'Evalúa a cuál de los 16 fondos concursables de SERCOTEC, CORFO, FOSIS y GORE calificas en 2027 y calcula tu aporte propio más el 19% de IVA real de bolsillo.',
  organismo: 'SERCOTEC, CORFO, FOSIS y Gobiernos Regionales',
  fuentes: FONDOS_FUENTES_GENERALES,
  vigencia: FONDOS_VIGENCIA,
};

export const metadata = buildPageMetadata({
  path: ficha.path,
  title: ficha.title,
  description: ficha.description,
  keywords: [
    'fondos concursables chile 2027',
    'simulador fondos concursables',
    'capital semilla sercotec 2027',
    'capital abeja 2027',
    'semilla inicia corfo 2027',
    'fosis emprendamos 2027',
    'fndr 8 por ciento 2027',
  ],
});

export default function FondosConcursablesPage() {
  const url = absoluteUrl(ficha.path);

  return (
    <Pagina ficha={ficha}>
      <JsonLd
        id="fondos-concursables-hub"
        data={[
          collectionPageSchema({
            url,
            name: ficha.tituloVisible,
            description: ficha.description,
            items: FONDOS_CONCURSABLES_2027.map((fondo) => ({
              name: fondo.nombre,
              url: absoluteUrl(`/fondos-concursables/${fondo.slug}`),
              description: fondo.resumen,
            })),
          }),
          faqPageSchema(HUB_FAQ),
        ]}
      />

      <SimuladorFondos />

      <section aria-labelledby="faq-fondos-hub" className="max-w-3xl space-y-2">
        <h2 id="faq-fondos-hub" className="text-2xl font-semibold text-slate-900">
          Preguntas frecuentes sobre fondos concursables 2027
        </h2>
        {HUB_FAQ.map((item) => (
          <details key={item.question} className="border-b border-slate-200 py-3">
            <summary className="min-h-6 cursor-pointer font-medium text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
              {item.question}
            </summary>
            <p className="mt-2 leading-relaxed text-slate-700">{item.answer}</p>
          </details>
        ))}
      </section>

      <section aria-labelledby="guias-y-herramientas" className="space-y-4">
        <h2 id="guias-y-herramientas" className="text-2xl font-semibold text-slate-900">
          Guías prácticas y calculadoras para emprendedores
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
          Antes de postular o formalizar tu negocio, revisa nuestras guías detalladas y valida tus
          impuestos y costos de operación con herramientas actualizadas. Si necesitas confirmar tu
          calendario de formalización, revisa también{' '}
          <Link className={claseEnlace} href="/guias/como-crear-empresa-en-un-dia">
            cómo crear tu empresa en un día
          </Link>
          .
        </p>
        <Tarjetas
          enlaces={[
            {
              href: '/guias/sercotec-2027-capital-semilla-abeja-crece',
              label: 'Guía SERCOTEC 2027: Capital Semilla, Abeja y Crece',
              descripcion:
                'Requisitos, cursos obligatorios, distribución Gestión vs Inversión, aporte e IVA.',
            },
            {
              href: '/guias/corfo-2027-fondos-emprendimiento-innovacion',
              label: 'Guía CORFO 2027: Semilla Inicia, Expande, Innova y Crea y Valida',
              descripcion:
                'Escala completa equity-free, liderazgo femenino, TRL y estructura de cofinanciamiento.',
            },
            {
              href: '/guias/fondos-concursables-chile-2027-calendario',
              label: 'Calendario de fondos concursables Chile 2027',
              descripcion:
                'Ventanas habituales mes a mes para SERCOTEC, CORFO, FOSIS, Fondo Social y FNDR 8%.',
            },
            {
              href: '/calculadoras/calculadora-iva',
              label: 'Calculadora de IVA 19% en Chile',
              descripcion:
                'Convierte precios netos a brutos para cotizar compras de tu plan de inversión.',
            },
            {
              href: '/calculadoras/calculadora-patente-comercial',
              label: 'Calculadora de patente comercial municipal',
              descripcion:
                'Estima el costo semestral de tu patente tras iniciar actividades en primera categoría.',
            },
            {
              href: '/guias/como-crear-empresa-en-un-dia',
              label: 'Cómo crear tu empresa en un día',
              descripcion:
                'Paso a paso para formalizar E.I.R.L., SpA o Ltda. cuando adjudicas o postulas a Crece.',
            },
          ]}
        />
      </section>
    </Pagina>
  );
}
