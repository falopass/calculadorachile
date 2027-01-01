import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { faqPageSchema } from '@/lib/seo/schema';
import { formatCLP } from '@/lib/formatters';
import { SUBSIDIO_UNIFICADO_EMPLEO } from '@/lib/values/constants';

const SUE_IMM = SUBSIDIO_UNIFICADO_EMPLEO.immSubsidioCLP;
const SUE_TRAMO_A = Math.round(SUE_IMM * SUBSIDIO_UNIFICADO_EMPLEO.tramoA_IMM);
const SUE_TOPE = Math.round(SUE_IMM * SUBSIDIO_UNIFICADO_EMPLEO.tope_IMM);
const SUE_PISO = Math.round(
  (SUE_IMM * SUBSIDIO_UNIFICADO_EMPLEO.pisoTrabajadorPctIMM) / 100,
);

const ficha = {
  path: '/bonos-2027/apoyo-contratacion-2027',
  title: 'Apoyo estatal a la contratación 2027: estado oficial',
  tituloVisible: 'Apoyo estatal a la contratación 2027 en Chile',
  description:
    'Seguimiento del anuncio de Cadena Nacional del 31-12-2026: sobre US$ 500 millones para contratación 2027, foco jóvenes y mujeres; sin bases aún.',
  ogDescription:
    'Apoyo a la contratación 2027: anuncio oficial sin bases publicadas y comparación con el SUE vigente.',
  organismo: 'el Ministerio del Trabajo y Previsión Social, el SENCE y el Ministerio de Hacienda',
  vigencia: 'Estado al 1 de enero de 2027 · anuncio presidencial sin bases publicadas',
  padres: [{ label: 'Bonos 2027', href: '/bonos-2027' }],
  fuentes: [
    {
      label: 'Presidencia de la República · Cadena Nacional del 31-12-2026 (video oficial)',
      href: 'https://www.youtube.com/watch?v=In9wXTTB8-E',
    },
    {
      label: 'Ministerio del Trabajo y Previsión Social',
      href: 'https://www.mintrab.gob.cl/',
    },
    {
      label: 'Diario Oficial · Decreto Exento N.º 406 (SUE 2027)',
      href: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/31/44637/01/2927933.pdf',
    },
    {
      label: 'Ventanilla Única Social · ficha del SUE',
      href: 'https://www.ventanillaunicasocial.gob.cl/ficha/640/subsidio-unificado-al-empleo-sue',
    },
  ],
};

const preguntas = [
  {
    question: '¿Ya se puede postular al apoyo estatal a la contratación 2027?',
    answer:
      'No. Al 1 de enero de 2027 el anuncio de la Cadena Nacional no tiene ley, decreto ni bases administrativas publicadas. Todavía no existen requisitos, montos por trabajador, cupos ni plazos oficiales de postulación.',
  },
  {
    question: '¿Cuánto paga el apoyo a la contratación 2027?',
    answer:
      'No hay un monto por trabajador publicado. El discurso presidencial del 31 de diciembre de 2026 anunció que durante 2027 se destinarían “sobre 500 millones de dólares” para apoyar la contratación, partiendo por jóvenes y mujeres. No se deben usar cifras de prensa ni proyecciones como si fueran montos oficiales.',
  },
  {
    question: '¿Es lo mismo que el Subsidio Unificado de Empleo (SUE)?',
    answer:
      'No. El SUE es un beneficio vigente desde el 1 de octubre de 2026, regulado por la Ley 21.808, con postulación en la Ventanilla Única Social y montos reajustados desde el 1 de enero de 2027 por el Decreto Exento N.º 406. El apoyo anunciado para 2027 es un programa distinto, cuyas bases aún no se publican.',
  },
  {
    question: '¿Qué pasa con el SUE 2027 mientras espero las bases del nuevo apoyo?',
    answer:
      'El SUE sigue vigente y puedes revisar si cumples sus requisitos. El ingreso mínimo del subsidio es $554.392 desde el 1 de enero de 2027; los tramos son 1,25 IMM ($692.990) y 2,25 IMM ($1.247.382), con piso del aporte al trabajador de $13.860 y aportes de 10% trabajador / 20% empresa en el primer año.',
  },
  {
    question: '¿Qué otros anuncios de empleo se hicieron el 31 de diciembre de 2026?',
    answer:
      'El Ministerio del Trabajo anunció US$ 150 millones para 100 proyectos de inversión pública, con una estimación de 25.000 empleos, y una futura plataforma llamada “Más y Mejores Empleos”. Son anuncios separados del apoyo a la contratación y tampoco tienen bases publicadas al 1 de enero de 2027.',
  },
];

export const metadata = buildPageMetadata(ficha);

export default function ApoyoContratacion2027Page() {
  return (
    <Pagina ficha={ficha}>
      <JsonLd data={faqPageSchema(preguntas)} />

      <aside
        role="status"
        className="rounded-lg border-l-4 border-amber-600 bg-amber-50 p-4 text-amber-950"
      >
        <strong>
          Anunciado en Cadena Nacional (31-dic-2026) — Bases, montos por trabajador y requisitos
          oficiales aún no publicados (esperados primera semana de enero 2027)
        </strong>
      </aside>

      <section aria-labelledby="que-se-sabe" className="max-w-3xl space-y-3">
        <h2 id="que-se-sabe" className="text-2xl font-bold text-slate-900">
          Qué se sabe oficialmente al 1 de enero de 2027
        </h2>
        <p>
          En la Cadena Nacional del 31 de diciembre de 2026, el Presidente de la República anunció
          que durante 2027 se destinarían <strong>“sobre 500 millones de dólares”</strong> para
          apoyar la contratación, <strong>partiendo por los jóvenes y las mujeres</strong>. Es lo
          único que está contenido en el anuncio oficial: no hay texto legal, decreto, reglamento ni
          bases administrativas publicadas con montos, requisitos, plazos o cupos.
        </p>
        <p>
          El Ministerio del Trabajo también informó el 31 de diciembre de 2026 un anuncio separado:
          <strong>US$ 150 millones</strong> para 100 proyectos de inversión pública, con una
          estimación de 25.000 empleos, además de una futura plataforma denominada “Más y Mejores
          Empleos”. Tampoco existen bases publicadas para postular a esos proyectos.
        </p>
        <aside className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
          <strong>Qué no debes hacer todavía:</strong> no pagues gestores ni entregues datos
          personales a anuncios que prometan postulaciones o montos del nuevo apoyo. Cuando se
          publiquen las bases, los canales oficiales serán los sitios del Ministerio del Trabajo,
          el SENCE y ChileAtiende.
        </aside>
      </section>

      <section aria-labelledby="comparacion-sue" className="max-w-3xl space-y-3">
        <h2 id="comparacion-sue" className="text-2xl font-bold text-slate-900">
          Qué sí está vigente hoy: Subsidio Unificado de Empleo (SUE 2027)
        </h2>
        <p>
          Mientras se publican las bases del nuevo apoyo, el beneficio de empleo vigente es el{' '}
          <strong>Subsidio Unificado de Empleo (SUE)</strong>, creado por la Ley 21.808. Desde el 1
          de enero de 2027 su ingreso mínimo del subsidio es{' '}
          <strong>{formatCLP(SUE_IMM)}</strong>, conforme al Decreto Exento N.º 406 de Hacienda
          (Diario Oficial del 31 de diciembre de 2026), para postulaciones desde esa fecha.
        </p>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm text-slate-900">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Aspecto
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  SUE 2027 (vigente)
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Nuevo apoyo a la contratación 2027
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Norma</td>
                <td className="px-4 py-3">
                  Ley 21.808 y Decreto Exento N.º 406 (D.O. 31-12-2026)
                </td>
                <td className="px-4 py-3">Sin ley, decreto ni bases publicadas</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Vigencia</td>
                <td className="px-4 py-3">
                  Desde el 1 de octubre de 2026; reajuste desde el 1 de enero de 2027
                </td>
                <td className="px-4 py-3">Anunciado para 2027</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Monto de referencia</td>
                <td className="px-4 py-3">
                  IMM del subsidio {formatCLP(SUE_IMM)}; 1,25 IMM = {formatCLP(SUE_TRAMO_A)}; 2,25
                  IMM = {formatCLP(SUE_TOPE)}; piso trabajador {formatCLP(SUE_PISO)}
                </td>
                <td className="px-4 py-3">
                  Sin monto por trabajador ni porcentajes oficiales
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Grupos</td>
                <td className="px-4 py-3">
                  Jóvenes de 18 a 24, mujeres de 25 a 54, personas de 55 o más y personas con
                  discapacidad inscritas en el RND, con requisitos de desempleo previo y RSH
                </td>
                <td className="px-4 py-3">
                  Foco anunciado: jóvenes y mujeres (requisitos aún no publicados)
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold">Postulación</td>
                <td className="px-4 py-3">Ventanilla Única Social, con ClaveÚnica</td>
                <td className="px-4 py-3">No disponible al 1 de enero de 2027</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Tarjetas
          enlaces={[
            {
              href: '/calculadoras/calculadora-subsidio-unificado-empleo',
              label: 'Calculadora del SUE 2027',
              descripcion:
                'Estima el aporte mensual para trabajador y empresa con los valores vigentes desde el 1 de enero de 2027.',
            },
            {
              href: '/blog/subsidio-unificado-empleo-ley-21808-octubre-2026',
              label: 'Guía de la Ley 21.808 y el SUE',
              descripcion:
                'Requisitos, tramos, duración y cómo postular en la Ventanilla Única Social.',
            },
          ]}
        />
      </section>

      <section aria-labelledby="preguntas-apoyo" className="max-w-3xl space-y-2">
        <h2 id="preguntas-apoyo" className="text-2xl font-bold text-slate-900">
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
    </Pagina>
  );
}
