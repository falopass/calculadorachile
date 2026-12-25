import Link from 'next/link';
import {
  BECAS_ESTADO_2027,
  BECAS_FUENTES_GENERALES,
  BECAS_VIGENCIA,
  FECHAS_CLAVE_BECAS_2027,
} from '@/data/becas-estado-2027';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { collectionPageSchema, faqPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { SimuladorBecas2027 } from './SimuladorBecas2027';

const HUB_FAQ = [
  {
    question: '¿Necesito estar matriculado o tener el año escolar cerrado para postular a JUNAEB 2027?',
    answer:
      'No. La postulación y renovación en el Portal de Becas JUNAEB (abierta del 1 de diciembre de 2026 al 29 de enero de 2027 a las 12:00 horas) permite ingresar datos estimados aunque aún no tengas matrícula definitiva ni cierre de notas; JUNAEB valida posteriormente tus antecedentes con fuentes oficiales. La Beca Práctica Técnico Profesional es la excepción de plazo: se postula hasta el 12 de marzo de 2027 a las 12:00 horas.',
  },
  {
    question: '¿Cuáles son las fechas oficiales de resultados y apelación del FUAS 2027?',
    answer:
      'Para Admisión 2027, el calendario oficial de Mineduc fija los Resultados de Preselección el 14 de enero de 2027, los Resultados de Asignación Inicial el 10 de marzo de 2027 y el Periodo de Apelación online entre el 10 y el 25 de marzo de 2027. El segundo periodo FUAS (febrero–marzo) se confirma directamente en fuas.cl.',
  },
  {
    question: '¿Por qué no basta rellenar el FUAS para la Beca Vocación de Profesor?',
    answer:
      'Porque la Beca Vocación de Profesor (Pedagogías y Licenciados/Profesionales) exige completar un formulario separado y específico en la plataforma oficial de Mineduc. Rellenar únicamente el FUAS general no te postula a la BVP.',
  },
  {
    question: '¿El proyecto FES reemplaza al CAE y al Fondo Solidario en Admisión 2027?',
    answer:
      'No mientras no sea ley promulgada y publicada en el Diario Oficial. El proyecto de Financiamiento Público para la Educación Superior (FES) es una iniciativa legislativa en tramitación; para Admisión 2027 rigen íntegramente las normas vigentes de Gratuidad, becas Mineduc, Fondo Solidario (CRUCH) y CAE.',
  },
  {
    question: '¿La Beca Magíster o Doctorado Nacional ANID cubre todo el arancel del programa?',
    answer:
      'ANID paga directo a la universidad hasta $1.000.000 anuales en Magíster Nacional y hasta $2.700.000 anuales en Doctorado Nacional. Si el arancel de tu programa es superior, la diferencia constituye una brecha de bolsillo que conviene negociar o cubrir con becas internas de tu universidad.',
  },
] as const;

const ficha = {
  path: '/becas-2027',
  title: 'Becas del Estado 2027: simulador y fechas',
  tituloVisible: 'Becas del Estado, FUAS, JUNAEB, ANID y Créditos 2027',
  description:
    'Simula a qué becas JUNAEB, Gratuidad, becas Mineduc/FUAS, ANID Magíster/Doctorado y créditos (FSCU/CAE) calificas en 2027, con montos en UTM/CLP y fechas oficiales.',
  organismo: 'JUNAEB, Mineduc (FUAS), ANID y Comisión Ingresa',
  fuentes: BECAS_FUENTES_GENERALES,
  vigencia: BECAS_VIGENCIA,
};

export const metadata = buildPageMetadata({
  path: ficha.path,
  title: ficha.title,
  description: ficha.description,
  keywords: [
    'becas del estado 2027',
    'becas junaeb 2027',
    'resultados fuas 2027',
    'gratuidad 2027',
    'beca presidente de la republica 2027',
    'beca indigena 2027',
    'beca magister doctorado anid 2027',
    'fondo solidario fscu cae 2027',
  ],
});

export default function Becas2027Page() {
  const url = absoluteUrl(ficha.path);

  return (
    <Pagina ficha={ficha}>
      <JsonLd
        id="becas-2027-hub"
        data={[
          collectionPageSchema({
            url,
            name: ficha.tituloVisible,
            description: ficha.description,
            items: BECAS_ESTADO_2027.map((beca) => ({
              name: beca.nombre,
              url: absoluteUrl(`/becas-2027/${beca.slug}`),
              description: beca.resumen,
            })),
          }),
          faqPageSchema(HUB_FAQ),
        ]}
      />

      {/* Banner de ventanas activas y próximas */}
      <section aria-labelledby="ventanas-activas-2027" className="grid gap-4 md:grid-cols-2">
        <h2 id="ventanas-activas-2027" className="sr-only">
          Ventanas activas y próximas de postulación 2027
        </h2>

        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-emerald-950">
          <p className="inline-flex rounded-full bg-emerald-800 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
            {FECHAS_CLAVE_BECAS_2027.junaebVentana.estado}
          </p>
          <h3 className="mt-2 text-lg font-bold">
            Becas JUNAEB 2027: {FECHAS_CLAVE_BECAS_2027.junaebVentana.inicio} al{' '}
            {FECHAS_CLAVE_BECAS_2027.junaebVentana.termino}
          </h3>
          <p className="mt-2 text-sm leading-relaxed">
            {FECHAS_CLAVE_BECAS_2027.junaebVentana.nota}
          </p>
          <p className="mt-3 text-sm">
            Portal oficial:{' '}
            <a
              className={claseEnlace}
              href="https://www.junaeb.cl/"
              target="_blank"
              rel="noopener"
            >
              junaeb.cl (Portal de Becas)
            </a>
          </p>
          <p className="mt-2 text-sm">
            <Link
              className={claseEnlace}
              href="/becas-2027/beca-presidente-de-la-republica#postular-o-renovar"
            >
              Beca Presidente de la República 2027
            </Link>
            : postulas en enseñanza media y en educación superior solo renuevas. Si vas a
            postular por primera vez, revisa tu{' '}
            <Link className={claseEnlace} href="/calculadoras/calculadora-promedio-notas">
              promedio de notas
            </Link>.
          </p>
        </div>

        <div className="rounded-2xl border border-blue-300 bg-blue-50 p-5 text-slate-900">
          <p className="inline-flex rounded-full bg-blue-800 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
            Calendario FUAS Admisión 2027
          </p>
          <h3 className="mt-2 text-lg font-bold">Resultados y Apelación Mineduc 2027</h3>
          <ul className="mt-2 space-y-1 text-sm leading-relaxed">
            <li>
              <strong>14 de enero de 2027:</strong> Resultados de Preselección.
            </li>
            <li>
              <strong>10 de marzo de 2027:</strong> Resultados de Asignación Inicial (tras matrícula).
            </li>
            <li>
              <strong>10 al 25 de marzo de 2027:</strong> Periodo de Apelación online.
            </li>
            <li>
              <strong>2° periodo FUAS (feb–mar):</strong> confirmar apertura en{' '}
              <a
                className={claseEnlace}
                href="https://www.fuas.cl/"
                target="_blank"
                rel="noopener"
              >
                fuas.cl
              </a>
              .
            </li>
          </ul>
        </div>
      </section>

      {/* Simulador integral + Calculadora ANID + Directorio de las 14 fichas */}
      <SimuladorBecas2027 />

      {/* Preguntas frecuentes */}
      <section aria-labelledby="faq-becas-hub" className="max-w-3xl space-y-2">
        <h2 id="faq-becas-hub" className="text-2xl font-semibold text-slate-900">
          Preguntas frecuentes sobre Becas y Créditos 2027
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

      {/* Herramientas y guías complementarias */}
      <section aria-labelledby="herramientas-becas" className="space-y-4">
        <h2 id="herramientas-becas" className="text-2xl font-semibold text-slate-900">
          Calculadoras educativas y guías prácticas 2027
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
          Complementa tu planificación de financiamiento revisando tu presupuesto de alimentación en{' '}
          <Link className={claseEnlace} href="/educacion/beca-baes">
            Beca BAES
          </Link>
          , comparando el{' '}
          <Link className={claseEnlace} href="/educacion/arancel-referencia">
            arancel real y de referencia
          </Link>{' '}
          o verificando los{' '}
          <Link className={claseEnlace} href="/puntajes-de-corte">
            puntajes de corte universitarios
          </Link>
          .
        </p>
        <Tarjetas
          enlaces={[
            {
              href: '/educacion/beca-baes',
              label: 'Beca BAES: monto mensual y presupuesto diario',
              descripcion:
                'Calcula tu presupuesto diario hábil con la tarjeta de alimentación JUNAEB.',
            },
            {
              href: '/educacion/arancel-referencia',
              label: 'Arancel real vs arancel de referencia Mineduc',
              descripcion:
                'Estima la brecha que queda de bolsillo con becas de arancel, FSCU o CAE.',
            },
            {
              href: '/calculadoras/calculadora-credito-cae',
              label: 'Calculadora de Crédito CAE (UF + 2% y tope 10%)',
              descripcion:
                'Simula cuotas, rebaja al 10% de la renta (Ley 20.634) y ahorro por prepago.',
            },
            {
              href: '/puntajes-de-corte',
              label: 'Puntajes de corte PAES — Admisión universitaria',
              descripcion:
                'Consulta puntajes de referencia por carrera y universidad antes de postular.',
            },
            {
              href: '/guias/becas-junaeb-2027-postulacion-renovacion',
              label: 'Guía Becas JUNAEB 2027: postulación y renovación',
              descripcion:
                'BPR, Beca Indígena, BMES, becas territoriales, BPTP y TNE 2027 paso a paso.',
            },
            {
              href: '/guias/becas-anid-magister-doctorado-2027',
              label: 'Guía Becas ANID Magíster y Doctorado 2027',
              descripcion:
                'Manutención, reajuste IPC, tope de arancel, hijos, tesis y Becas Chile Extranjero.',
            },
            {
              href: '/guias/becas-y-creditos-educacion-superior-chile-2027',
              label: 'Guía Becas y Créditos Educación Superior 2027',
              descripcion:
                'Gratuidad, BB, BJGM, BNM, BVP, Fondo Solidario, CAE y escenario FES explicados.',
            },
            {
              href: '/calculadoras/calculadora-utm-clp',
              label: 'Calculadora UTM a pesos chilenos',
              descripcion:
                'Convierte las cuotas en UTM de la Beca Presidente de la República o saldo FSCU.',
            },
            {
              href: '/blog/resultados-fuas-2027-fechas-apelacion',
              label: 'Resultados FUAS 2027: preselección, asignación y apelación',
              descripcion:
                'Fechas exactas (14 ene, 10 mar y 10–25 mar), acreditación socioeconómica y 13 causales de apelación.',
            },
            {
              href: '/blog/beca-presidente-republica-indigena-junaeb-2027',
              label: 'Beca Presidente de la República y Beca Indígena JUNAEB 2027',
              descripcion:
                'Montos en UTM y pesos, renovación en Superior, CONADI y cómo postular antes del 29 de enero.',
            },
            {
              href: '/blog/beca-magister-nacional-anid-2027-requisitos-montos',
              label: 'Beca Magíster Nacional ANID 2027: montos, requisitos y brecha',
              descripcion:
                'Manutención reajustable por IPC, tope de arancel de $1.000.000, salud, hijos 5% y estrategia.',
            },
            {
              href: '/blog/cae-vs-fondo-solidario-fscu-2027',
              label: 'CAE vs Fondo Solidario (FSCU) 2027: tasas, pagos y estado FES',
              descripcion:
                'Comparativa numérica 5% vs 10% del ingreso, UTM vs UF, condonación a 12/15 años y reglas vigentes.',
            },
          ]}
        />
      </section>
    </Pagina>
  );
}
