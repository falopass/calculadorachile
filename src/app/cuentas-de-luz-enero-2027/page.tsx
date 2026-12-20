import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { faqPageSchema, softwareApplicationSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { formatPercentage } from '@/lib/formatters';
import { VARIACION_LUZ } from '@/lib/q1-2027/cuentas-luz-2027';
import { CuentasLuz2027Client } from './CuentasLuz2027Client';

const ficha = {
  path: '/cuentas-de-luz-enero-2027',
  title: 'Cuentas de luz en enero de 2027 por región de Chile',
  description:
    'Calcula cuánto subiría o bajaría tu cuenta de luz en enero de 2027 por región. Compara el cambio mensual y anual y simula el Subsidio Eléctrico.',
  ogDescription: 'Revisa las 16 variaciones regionales y estima tu próxima boleta en pesos o con tu consumo en kWh.',
  organismo: 'la Comisión Nacional de Energía y tu distribuidora',
  vigencia: 'Primer semestre de 2027 · Antecedentes revisados al 19 de diciembre de 2026',
  fuentes: [
    {
      label: 'Ministerio de Energía · Promedios de las 16 regiones',
      href: 'https://www.energia.gob.cl/noticias/nacional/ministra-rincon-confirma-baja-en-las-cuentas-de-electricidad-para-13-regiones-del-pais',
    },
    {
      label: 'CNE · Fijación de enero de 2027 y rectificación del 10 de diciembre',
      href: 'https://www.cne.cl/tarificacion/electrica/precio-nudo-promedio/fijaciones-2027/',
    },
    {
      label: 'La Tercera · Desglose regional informado por Energía',
      href: 'https://www.latercera.com/servicios/noticia/anuncian-baja-de-la-luz-en-gran-parte-del-pais-cuanto-cambia-por-region/',
    },
    {
      label: 'El Mostrador · Variaciones por región del 15 de diciembre',
      href: 'https://www.elmostrador.cl/datos-utiles/2026/12/15/cuentas-de-la-luz-bajaran-en-algunas-regiones-revisa-cuanto-disminuiran-en-tu-zona/',
    },
    {
      label: 'Diario Oficial · Montos y calendario del subsidio',
      href: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/05/44617/01/2914337.pdf',
    },
    {
      label: 'Ministerio de Energía · Subsidio Eléctrico',
      href: 'https://www.subsidioelectrico.cl/',
    },
  ],
};

const preguntas = [
  {
    question: '¿Por qué el cambio anual puede ser distinto del ahorro real?',
    answer:
      'La comparación multiplica por doce la diferencia de enero, manteniendo el consumo y la tarifa. La fijación corresponde al primer semestre. El consumo del invierno y las tarifas del segundo semestre pueden cambiar.',
  },
  {
    question: '¿Qué monto ingreso si ya tengo un descuento en la boleta?',
    answer:
      'Usa el costo del suministro antes del Subsidio Eléctrico. Excluye cuotas de convenios, intereses y saldos anteriores. Así evitas descontar dos veces el mismo aporte.',
  },
  {
    question: '¿Cuándo se aplica el Subsidio Eléctrico de 2027?',
    answer:
      'El Diario Oficial fija el 1 de marzo de 2027 para publicar la asignación del primer semestre. La simulación divide el monto base en seis cuotas de referencia. La distribuidora informa cómo se refleja el beneficio en cada boleta.',
  },
];

export const metadata = buildPageMetadata(ficha);

export default function CuentasLuz2027Page() {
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
        <strong>La variación nacional de {formatPercentage(VARIACION_LUZ['Promedio nacional'])} es un promedio.</strong> En Los Ríos, Los Lagos y
        Magallanes se proyectan alzas. Tu boleta depende del consumo, de tu distribuidora
        y de los cargos de tu comuna.
      </aside>
      <CuentasLuz2027Client />

      <section aria-labelledby="variaciones" className="space-y-4">
        <h2 id="variaciones" className="text-2xl font-bold text-slate-900">
          Dónde sube y dónde baja la luz en enero de 2027
        </h2>
        <dl className="grid gap-x-8 sm:grid-cols-2">
          {Object.entries(VARIACION_LUZ).map(([region, tasa]) => (
            <div key={region} className="flex justify-between gap-2 border-b border-slate-200 py-2">
              <dt>{region}</dt>
              <dd className="whitespace-nowrap font-semibold tabular-nums">
                {tasa > 0 ? '+' : ''}{formatPercentage(tasa)}
              </dd>
            </div>
          ))}
        </dl>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
          El informe técnico definitivo de la CNE es del 17 de noviembre, con rectificación del
          10 de diciembre. La tabla recoge los promedios residenciales difundidos por Energía
          y publicados por La Tercera y El Mostrador. Aplica solo la variación de tu región.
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
              label: 'Calculadora de cuenta de luz por consumo',
              href: '/calculadoras/calculadora-cuenta-luz',
            },
            {
              label: 'Requisitos del Subsidio Eléctrico 2027',
              href: '/bonos-2027/subsidio-electrico-2027',
            },
            {
              label: 'Por qué sube o baja la luz en cada región',
              href: '/blog/cuentas-de-luz-enero-2027-regiones-baja-sube',
            },
          ]}
        />
      </section>
    </Pagina>
  );
}
