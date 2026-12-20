import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { AEROLINEAS, BODEGA, REVISION, describirLimite } from '@/lib/q1-2027/equipaje-aerolineas';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { faqPageSchema, softwareApplicationSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { EquipajeCheckerClient } from './EquipajeCheckerClient';

const ficha = {
  path: '/equipaje-aerolineas',
  title: 'Equipaje de mano en Chile 2027: medidas, peso y precios',
  tituloVisible: 'Medidas y precios de equipaje de mano en Chile 2027: LATAM, JetSMART y SKY',
  description:
    'Compara tu bolso y maleta con las medidas de LATAM, JetSMART, SKY, Iberia y Copa. Calcula los excesos y el precio de sumar equipaje a tu vuelo.',
  organismo: 'la aerolínea que opera tu vuelo',
  vigencia: REVISION,
  fuentes: AEROLINEAS.flatMap(({ fuentes }) => fuentes),
};

const preguntas = [
  {
    question: '¿Una mochila de 45 × 35 × 25 cm pasa como bolso personal?',
    answer:
      'En JetSMART cumple las medidas si pesa hasta 10 kg. En LATAM y SKY supera el fondo permitido en 5 cm. Mide hasta el punto más saliente del bolsillo lleno.',
  },
  {
    question: '¿Cómo se calculan los centímetros lineales de bodega?',
    answer:
      'Suma alto, ancho y fondo con ruedas y asas. Una maleta de 75 × 50 × 33 cm suma 158 cm. En cabina cada lado debe cumplir su propio límite.',
  },
  {
    question: '¿Cuánto cuesta agregar una maleta en la puerta de embarque?',
    answer:
      'Depende del tramo, la tarifa y el momento de compra. Consulta el adicional antes de salir al aeropuerto. Si excedes la franquicia, pueden cobrar el despacho y el sobrepeso por separado.',
  },
];

export const metadata = buildPageMetadata(ficha);

export default function EquipajePage() {
  const aplicacion = softwareApplicationSchema({
    url: absoluteUrl(ficha.path),
    name: ficha.title,
    description: ficha.description,
    isBasedOn: ficha.fuentes.map(({ href }) => href),
  });

  return (
    <Pagina ficha={ficha}>
      <JsonLd
        data={[
          { ...aplicacion, '@type': 'WebApplication', applicationCategory: 'TravelApplication' },
          faqPageSchema(preguntas),
        ]}
      />
      <EquipajeCheckerClient />
      <section aria-labelledby="limites" className="space-y-3">
        <h2 id="limites" className="text-2xl font-bold">Medidas por aerolínea en clase económica</h2>
        <table className="w-full table-fixed text-left text-sm tabular-nums sm:text-base">
          <caption className="pb-3 text-left">Alto × ancho × fondo. Elige la aerolínea para ver sus tarifas.</caption>
          <thead>
            <tr className="bg-slate-100">
              <th scope="col" className="w-1/4 p-1 sm:p-3">Aerolínea</th>
              <th scope="col" className="p-1 sm:p-3">Bolso personal</th>
              <th scope="col" className="p-1 sm:p-3">Maleta de cabina</th>
            </tr>
          </thead>
          <tbody>
            {AEROLINEAS.map(({ slug, nombre, bolso, cabina }) => (
              <tr key={slug} className="border-b border-slate-200">
                <th scope="row" className="py-3 sm:px-3">
                  <Link href={`/equipaje-aerolineas/${slug}`} className={claseEnlace}>{nombre}</Link>
                </th>
                <td className="p-1 sm:p-3">{describirLimite(bolso)}</td>
                <td className="p-1 sm:p-3">{describirLimite(cabina)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          En las cinco aerolíneas, la referencia de bodega es de {BODEGA.peso} kg y {BODEGA.lineales} cm
          lineales por pieza. Cuando la tabla indica «solo medidas», la fuente no detalla un peso
          independiente para el bolso. Confírmalo con la compañía antes de viajar en 2027.
        </p>
      </section>
      <section aria-labelledby="faq-equipaje" className="max-w-3xl">
        <h2 id="faq-equipaje" className="text-2xl font-bold">Preguntas frecuentes</h2>
        {preguntas.map(({ question, answer }) => (
          <details key={question} className="border-b border-slate-200 py-3">
            <summary className="faq-question min-h-6 cursor-pointer font-semibold">{question}</summary>
            <p className="faq-answer mt-2 leading-relaxed">{answer}</p>
          </details>
        ))}
      </section>
      <Tarjetas
        enlaces={[
          {
            href: '/calculadoras/calculadora-estacionamiento-aeropuerto-santiago',
            label: 'Calcula el estacionamiento en el aeropuerto de Santiago',
          },
          {
            href: '/blog/equipaje-de-mano-latam-2027-medidas-peso-bolso',
            label: 'Bolso y maleta de mano en LATAM',
          },
          {
            href: '/blog/equipaje-de-mano-jetsmart-sky-2027-medidas-precios',
            label: 'Medidas y precios en JetSMART y SKY',
          },
        ]}
      />
    </Pagina>
  );
}
