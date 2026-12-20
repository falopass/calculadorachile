import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { formatCLP, formatCLP2 } from '@/lib/formatters';
import { GIFT_CARD, REFERENCIAS_MILLA } from '@/lib/q1-2027/puntos-cmr-latam';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { faqPageSchema, softwareApplicationSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { FINANZAS } from '../fichas';
import { PuntosCmrLatamClient } from './PuntosCmrLatamClient';

const ficha = {
  path: '/finanzas/calculadora-puntos-cmr-latam-pass',
  title: 'Calculadora de CMR Puntos y Millas LATAM Pass en Chile',
  tituloVisible: 'Calculadora de CMR Puntos y Millas LATAM Pass 2027',
  description:
    'Calcula en pesos chilenos cuánto valen tus CMR Puntos, hoy Fpuntos, o tus Millas LATAM Pass. Compara canjes de gift cards y vuelos con el pago en dinero.',
  organismo: 'Banco Falabella y LATAM Pass',
  padres: [FINANZAS],
  vigencia: 'Chile · Referencias de canje consultadas el 19 de diciembre de 2026',
  fuentes: [
    { label: 'CMR Puntos · Portal de Fpuntos', href: 'https://www.cmrpuntos.cl/' },
    { label: 'Banco Falabella · Valor del Fpunto', href: 'https://www.bancofalabella.cl/fpuntos' },
    { label: 'Banco Falabella · Vigencia', href: 'https://www.bancofalabella.cl/faqs' },
    {
      label: 'Fpuntos · Gift card Grupo Falabella',
      href: 'https://experiencias.fpuntos.cl/experiences/gift-card-de-35-000-multiformato?category=Gift+Card&category_path=Gift+Card',
    },
    {
      label: 'Shopping LATAM Pass · Gift cards en Chile',
      href: 'https://shopping.latampass.latam.com/es_cl/gift-cards/29?page=1&tipo=RESGATE&valorMin=50000',
    },
    {
      label: 'LATAM Pass · Comercios asociados en Chile',
      href: 'https://latampass.latam.com/cl/es/comercios-asociados',
    },
    {
      label: 'LATAM Pass · Comparar millas y dinero',
      href: 'https://web.latampass.latam.com/es_cl/tu-mundo-con-millas/que-rinde-mas-comprar-pasajes-con-dinero-millas-o-millas-dinero',
    },
    {
      label: 'LATAM · Vencimiento de millas',
      href: 'https://www.latamairlines.com/cl/es/centro-ayuda/preguntas/latam-pass/millas/fecha-vencimiento-millas',
    },
  ],
};

const preguntas = [
  {
    question: '¿Puedo convertir CMR Puntos en Millas LATAM Pass?',
    answer:
      'No encontramos una tasa pública de traspaso directo en Chile. Comprar un viaje con Fpuntos es distinto de abonar millas a tu cuenta LATAM Pass. La simulación de traspaso usa solo las cantidades que ingreses.',
  },
  {
    question: '¿Cuándo vencen los Fpuntos?',
    answer:
      'En general duran 12 meses desde la acumulación. Para las categorías Premium y Elite duran 24 meses. Vencen el último día del mes correspondiente. Revisa el detalle en Banco Falabella.',
  },
  {
    question: '¿Cuándo vencen las Millas LATAM Pass?',
    answer:
      'Un vuelo LATAM que acumule al menos una milla renueva el saldo vigente por 36 meses. Las millas de aerolíneas o comercios asociados y de compras de productos o servicios LATAM vencen el 31 de diciembre del tercer año calendario si no se renuevan. Confirma tus fechas en la cuenta.',
  },
];

export const metadata = buildPageMetadata(ficha);

export default function PuntosCmrLatamPage() {
  const aplicacion = softwareApplicationSchema({
    url: absoluteUrl(ficha.path),
    name: ficha.title,
    description: ficha.description,
    isBasedOn: ficha.fuentes.map(({ href }) => href),
  });

  return (
    <Pagina ficha={ficha}>
      <JsonLd data={[{ ...aplicacion, '@type': 'WebApplication' }, faqPageSchema(preguntas)]} />
      <p className="max-w-3xl leading-relaxed">
        <strong>CMR Puntos ahora se llama Fpuntos.</strong> Banco Falabella ajustó los saldos al
        cambiar el programa. Usa el saldo actualizado de la aplicación. Cada Fpunto equivale a $1
        para canjes de productos, viajes y gift cards.
      </p>
      <PuntosCmrLatamClient />
      <section aria-labelledby="referencias" className="max-w-3xl space-y-3 leading-relaxed">
        <h2 id="referencias" className="text-2xl font-bold">Cuánto rinde un punto o una milla</h2>
        <p>
          El ejemplo inicial usa una gift card de {formatCLP(GIFT_CARD)} por{' '}
          {GIFT_CARD.toLocaleString('es-CL')} Fpuntos para Falabella, Sodimac o Tottus.
          Si solo gastarías parte del saldo, baja el precio a lo que pagarías por esa compra.
        </p>
        <p>
          En el catálogo chileno de LATAM Pass, estas dos tarjetas daban una referencia de{' '}
          {REFERENCIAS_MILLA.map(({ clp, millas }) => formatCLP2(clp / millas)).join(' a ')} por
          milla. Son valores observados con los mínimos publicados y pueden cambiar en 2027.
        </p>
        <ul className="list-disc space-y-1 pl-5 tabular-nums">
          {REFERENCIAS_MILLA.map(({ tienda, clp, millas }) => (
            <li key={tienda}>
              {tienda} · {formatCLP(clp)} desde {millas.toLocaleString('es-CL')} millas
              ({formatCLP2(clp / millas)} por milla).
            </li>
          ))}
        </ul>
        <h2 className="pt-3 text-2xl font-bold">Cómo comparar el mismo vuelo</h2>
        <p>
          Resta el copago y las tasas del canje al precio total en dinero. Divide el resultado por
          las millas solicitadas. Hazlo por separado para cada vuelo nacional, regional o de larga
          distancia, porque la disponibilidad y las fechas cambian el valor por milla.
        </p>
        <p>
          Para calcular el retorno, restamos al ahorro en dinero el valor de los puntos o millas
          que entregas. Dividimos esa diferencia por el valor entregado y multiplicamos por 100.
          Un retorno positivo favorece el canje según tu referencia.
        </p>
      </section>
      <section aria-labelledby="faq-canje" className="max-w-3xl">
        <h2 id="faq-canje" className="text-2xl font-bold">Preguntas frecuentes</h2>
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
            href: '/blog/cuanto-valen-puntos-cmr-falabella-millas-latam-2027',
            label: 'Cuánto valen los puntos CMR y las millas LATAM en 2027',
          },
          {
            href: '/calculadoras/calculadora-cuotas-tarjeta-credito',
            label: 'Calcula el costo de pagar en cuotas con tarjeta de crédito',
          },
        ]}
      />
    </Pagina>
  );
}
