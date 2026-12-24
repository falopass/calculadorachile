import Link from 'next/link';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { faqPageSchema, softwareApplicationSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { formatCLP } from '@/lib/formatters';
import { BONO_NINEZ_2027 } from '@/lib/q1-2027/bono-ninez-subsidios';
import { BONO_APOYO_NINEZ } from '@/lib/values/constants';
import { BonoNinezClient } from './BonoNinezClient';

const TEXTO_APROBADO = 'https://www.camara.cl/verDoc.aspx?prmID=37667&prmTIPO=OFICIOPLEY';
const FICHA_OFICIAL =
  'https://www.ventanillaunicasocial.gob.cl/ficha/644/bono-extraordinario-de-apoyo-a-la-ninez';
const ANUNCIO_PAGO =
  'https://www.cnnchile.com/servicios/bono-ninez-2027-fecha-pago-montos-requisitos-beneficiarios/';

const base = formatCLP(BONO_NINEZ_2027.base);
const doble = formatCLP(BONO_NINEZ_2027.conCesantia);

const ficha = {
  path: '/bonos-2027/bono-apoyo-ninez-2027',
  title: 'Bono por hijo 2027 de $50.000 o $100.000: quién lo recibe',
  tituloVisible: 'Bono de Apoyo a la Niñez 2027: $50.000 o $100.000 por hijo',
  description:
    'Bono de Apoyo a la Niñez: $50.000 por hijo de hasta 16 años o $100.000 si hubo cesantía. Revisa los requisitos, cuándo se paga y calcula tu monto.',
  ogDescription: 'Requisitos, fecha de pago y cálculo del bono de $50.000 o $100.000 por hijo.',
  organismo: 'el Ministerio de Desarrollo Social y Familia y el IPS',
  vigencia: 'Aprobado por el Congreso el 22 de diciembre de 2026 · Revisado el 24 de diciembre',
  padres: [{ href: '/bonos-2027', label: 'Bonos 2027' }],
  fuentes: [
    { label: 'Cámara · Texto del bono resuelto en la comisión mixta (artículo 101)', href: TEXTO_APROBADO },
    { label: 'Ventanilla Única Social · Ficha del bono y consulta', href: FICHA_OFICIAL },
    {
      label: 'Ministerio de Desarrollo Social · Aprobación en el Congreso',
      href: 'https://www.midesof.gob.cl/en-24-horas-congreso-aprueba-bono-de-hasta-100-mil-por-hijo-que-llegara-a-29-millones-de-ninos-y-adolescentes/',
    },
    {
      label: 'Senado · A ley el reajuste para el sector público',
      href: 'https://www.senado.cl/comunicaciones/noticias/ley-reajuste-para-el-sector-publico',
    },
    { label: 'CNN Chile · Fecha de pago informada por la ministra', href: ANUNCIO_PAGO },
  ],
};

const preguntas = [
  {
    question: '¿Hay que postular al bono de $50.000 o $100.000 por hijo?',
    answer:
      'No. Es automático y no tiene cupos. El Estado revisa los requisitos con el Registro Social de Hogares y otros registros, y el IPS paga el bono. Tampoco debes acreditar la cesantía por separado.',
  },
  {
    question: '¿Cuándo pagan el bono por hijo de 2027?',
    answer:
      'La ministra de Desarrollo Social anunció que llegará durante la primera quincena de enero de 2027. Antes, la ley debe publicarse en el Diario Oficial. Para los niños nacidos entre el 2 de diciembre de 2026 y el 15 de septiembre de 2027, el pago es después de esa última fecha.',
  },
  {
    question: '¿Hay un máximo de hijos por familia?',
    answer: `No. Cada niño, niña o adolescente que cumple los requisitos da derecho a un bono. Con tres hijos son ${formatCLP(3 * BONO_NINEZ_2027.base)}, o ${formatCLP(3 * BONO_NINEZ_2027.conCesantia)} si corresponde el monto por cesantía.`,
  },
  {
    question: '¿Lo recibo si ya me pagaron el bono de $30.000 por hijo?',
    answer: `Son dos beneficios distintos. El de ${formatCLP(BONO_APOYO_NINEZ.montoPorNinoCLP)} es de la Ley 21.840 y llegaba hasta los 13 años. El nuevo usa los datos del 1 de diciembre de 2026, así que haber recibido el anterior no asegura este ni te deja fuera.`,
  },
  {
    question: '¿El bono paga impuestos o tiene descuentos?',
    answer:
      'No. El texto aprobado dice que no es remuneración ni renta, no es imponible ni tributable y no se puede embargar ni retener.',
  },
];

export const metadata = buildPageMetadata(ficha);

const h2 = 'text-2xl font-bold text-slate-900';
const enlace =
  'font-medium text-blue-800 underline underline-offset-4 hover:text-blue-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
const seccion = 'max-w-3xl space-y-3 leading-relaxed';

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
        <strong>El Congreso lo aprobó el 22 de diciembre de 2026 y no se postula.</strong> El
        Gobierno anunció el pago para la primera quincena de enero de 2027. Al 24 de diciembre
        falta que la ley se publique en el Diario Oficial.
      </aside>
      <BonoNinezClient />

      <section aria-labelledby="requisitos" className={seccion}>
        <h2 id="requisitos" className={h2}>
          Quién recibe el bono de {base} por hijo
        </h2>
        <p>Se revisa la situación del 1 de diciembre de 2026. Da derecho al bono cada:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Niño, niña o adolescente de hasta {BONO_NINEZ_2027.edadMaxima} años en un hogar del{' '}
            {BONO_NINEZ_2027.limiteRsh}% más vulnerable del Registro Social de Hogares.
          </li>
          <li>
            Joven de hasta {BONO_NINEZ_2027.edadMaximaDiscapacidad} años que recibe el subsidio de
            discapacidad, con el mismo tramo del Registro.
          </li>
          <li>
            Bebé nacido entre el 2 de diciembre de 2026 y el 15 de septiembre de 2027, si el hogar
            de la madre estaba en ese {BONO_NINEZ_2027.limiteRsh}%. Lo cobra la madre y siempre es
            de {base}.
          </li>
          <li>
            Niño o niña en cuidado alternativo familiar, como una familia de acogida, sin exigir
            tramo.
          </li>
        </ul>
        <p>
          ¿No conoces tu tramo? Estímalo con el{' '}
          <Link className={enlace} href="/tramites/simulador-tramo-rsh">
            simulador del Registro Social de Hogares
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="cesantia" className={seccion}>
        <h2 id="cesantia" className={h2}>
          Cuándo son {doble} por hijo
        </h2>
        <p>
          El monto sube si la madre, el padre, la jefatura de hogar o quien cobra el bono tiene
          entre 18 y 64 años, vive con el niño y estuvo cesante. El{' '}
          <a className={enlace} href={TEXTO_APROBADO}>
            texto que resolvió la comisión mixta
          </a>{' '}
          lo comprueba así:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Con contrato:</strong> sin cotizaciones de pensión entre junio y octubre de
            2026, y al menos una entre mayo de 2025 y mayo de 2026.
          </li>
          <li>
            <strong>A honorarios:</strong> sin boletas por un ingreso mínimo mensual o más entre
            junio y octubre de 2026, y al menos una entre mayo de 2025 y mayo de 2026.
          </li>
          <li>
            <strong>Con Seguro de Cesantía:</strong> giros entre junio y octubre de 2026 por un
            contrato terminado antes del 1 de junio, sin cotizar ni emitir esas boletas.
          </li>
        </ul>
        <p>
          La{' '}
          <a className={enlace} href={FICHA_OFICIAL}>
            ficha del Gobierno
          </a>{' '}
          habla de cesantía entre junio y noviembre. Vale el período que quede en la ley publicada.
          Si quien cobra recibe una pensión de vejez o de invalidez total, el monto es de {base}.
        </p>
      </section>

      <section aria-labelledby="pago" className={seccion}>
        <h2 id="pago" className={h2}>
          Fecha de pago y cómo consultar con tu ClaveÚnica
        </h2>
        <p>
          El IPS lo paga una sola vez. La ministra{' '}
          <a className={enlace} href={ANUNCIO_PAGO}>
            informó
          </a>{' '}
          que llegará en la primera quincena de enero de 2027, con prioridad para el depósito
          electrónico. Desde que se emite el pago hay nueve meses para cobrarlo.
        </p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            Entra a la{' '}
            <a className={enlace} href={FICHA_OFICIAL}>
              Ventanilla Única Social
            </a>{' '}
            y presiona «Consultar».
          </li>
          <li>Inicia sesión con tu ClaveÚnica.</li>
          <li>Revisa el monto y la fecha en «Pagos y Ayudas».</li>
        </ol>
        <p>
          Si no apareces y cumples los requisitos, llama al 101 de ChileAtiende. El texto aprobado
          da 15 meses desde la publicación de la ley para reclamar ante el IPS.
        </p>
      </section>

      <section aria-labelledby="quien-cobra" className={seccion}>
        <h2 id="quien-cobra" className={h2}>
          Quién cobra el bono en cada hogar
        </h2>
        <p>
          Lo recibe quien ya cobra por ese hijo el Subsidio Familiar, la asignación familiar, el
          subsidio de discapacidad o las transferencias de Seguridades y Oportunidades, en ese
          orden. Si no hay ninguno, le corresponde a la madre, luego al padre y después a la
          jefatura de hogar.
        </p>
        <p>
          Quien figura en el Registro de Deudores de Pensiones de Alimentos no puede cobrarlo,
          salvo que no exista otra persona que pueda recibirlo por ese niño.
        </p>
      </section>

      <section aria-labelledby="preguntas" className="max-w-3xl space-y-2">
        <h2 id="preguntas" className={h2}>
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
        <h2 id="relacionados" className={h2}>
          Otros apoyos para tu familia
        </h2>
        <Tarjetas
          enlaces={[
            {
              label: 'Bono de $30.000 por hijo (Ley 21.840)',
              href: '/blog/bono-30-mil-por-hijo-2026-quien-recibe-pago',
            },
            {
              label: 'Bono Marzo 2027 por carga o familia',
              href: '/bonos-2027/bono-marzo-2027',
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
