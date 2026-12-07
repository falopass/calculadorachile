import { buildPageMetadata } from '@/lib/seo/metadata';
import { montoEnLetras } from '@/lib/calculations/numeros-a-letras';
import PaginaUtilidad from '../_components/PaginaUtilidad';
import { UTILIDADES_REVISADO, otrasUtilidades } from '../_components/catalogo';
import NumerosALetrasCliente from './NumerosALetrasCliente';

const PATH = '/utilidades/numeros-a-letras';
const TITULO = 'Números a letras: montos para cheques';
const RESPUESTA =
  'Escribe la cifra y obtén el monto en palabras como se escribe en un cheque o factura en Chile: por ejemplo, 1.250.000 pesos se escribe «un millón doscientos cincuenta mil pesos».';

export const metadata = buildPageMetadata({
  path: PATH,
  title: TITULO,
  description:
    'Convierte números a letras en español de Chile: montos para cheques, facturas y contratos, con centavos, mayúsculas y moneda. Gratis y sin registro.',
  keywords: ['números a letras', 'convertir número a letras', 'monto en palabras', 'cheque en letras'],
});

const EJEMPLOS = [21_000, 101, 1_000_000, 2_500_000, 15_990];

export default function Page() {
  const faqs = [
    {
      question: '¿Cómo se escribe un millón de pesos en un cheque?',
      answer: `Se escribe «${montoEnLetras(1_000_000)}». Cuando la cifra termina en millones exactos se agrega «de» antes de la moneda.`,
    },
    {
      question: '¿Se escribe «veintiún mil» o «veintiuno mil»?',
      answer:
        'Antes de «mil» y de un sustantivo masculino se usa la forma apocopada: «veintiún mil pesos», «un millón». Ante un sustantivo femenino la RAE acepta «veintiún mil» o «veintiuna mil» (por ejemplo, toneladas).',
    },
    {
      question: '¿Cómo escribo los centavos?',
      answer:
        'Escribe la cifra con coma decimal (por ejemplo 1.500,75) y el resultado agrega «con 75/100», la forma habitual en facturas y documentos comerciales.',
    },
    {
      question: '¿Los datos que escribo se envían a algún servidor?',
      answer: 'No. La conversión ocurre en tu navegador y no se guarda ningún monto.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Utilidades', path: '/utilidades' }, { name: 'Números a letras' }]}
      eyebrow="Utilidades diarias"
      titulo={TITULO}
      respuesta={RESPUESTA}
      dateModified={UTILIDADES_REVISADO}
      fuentes={[
        { name: 'RAE — Ortografía de los numerales cardinales', url: 'https://www.rae.es/ortograf%C3%ADa/ortograf%C3%ADa-de-los-numerales-cardinales' },
        { name: 'Ley 18.092 sobre letras de cambio y pagarés (BCN)', url: 'https://www.bcn.cl/leychile/navegar?idLey=18092' },
      ]}
      enlaces={otrasUtilidades('numeros-a-letras')}
      faqs={faqs}
      despues={
        <>
          <section aria-labelledby="como-llenar-cheque">
            <h2 id="como-llenar-cheque" className="text-2xl font-bold text-neutral-900">
              Cómo escribir el monto en un cheque en Chile
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong>Comienza pegado al margen izquierdo</strong> y, al terminar el monto en palabras, traza una línea horizontal hasta el borde derecho para evitar que alguien agregue texto.
              </li>
              <li>
                <strong>Usa mayúsculas si buscas mayor claridad:</strong> marca la casilla superior para copiar el texto listo (por ejemplo, «UN MILLÓN DOSCIENTOS CINCUENTA MIL PESOS»).
              </li>
              <li>
                <strong>Si los números y las letras no coinciden, prevalece lo escrito en letras</strong> (Ley 18.092). Evita borrones o enmiendas: un cheque corregido puede ser rechazado por el banco.
              </li>
              <li>
                <strong>Pesos chilenos sin centavos:</strong> en cheques en CLP no se escriben centavos; la opción con coma decimal sirve para facturas, pagarés o contratos expresados en dólares, euros o UF.
              </li>
            </ul>
          </section>
          <section aria-labelledby="ejemplos-numeros">
            <h2 id="ejemplos-numeros" className="text-2xl font-bold text-neutral-900">
              Ejemplos frecuentes
            </h2>
            <ul className="mt-3 space-y-2">
              {EJEMPLOS.map((n) => (
                <li key={n} className="rounded-2xl border border-neutral-200 bg-white px-4 py-3">
                  <span className="font-semibold tabular-nums text-neutral-900">${n.toLocaleString('es-CL')}</span>
                  <span className="text-neutral-700"> → {montoEnLetras(n)}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      }
    >
      <NumerosALetrasCliente />
    </PaginaUtilidad>
  );
}
