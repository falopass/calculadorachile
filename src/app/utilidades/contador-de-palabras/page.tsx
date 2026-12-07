import { buildPageMetadata } from '@/lib/seo/metadata';
import { PALABRAS_POR_MINUTO_HABLA, PALABRAS_POR_MINUTO_LECTURA } from '@/lib/calculations/contador-palabras';
import PaginaUtilidad from '../_components/PaginaUtilidad';
import { UTILIDADES_REVISADO, otrasUtilidades } from '../_components/catalogo';
import ContadorPalabrasCliente from './ContadorPalabrasCliente';

const PATH = '/utilidades/contador-de-palabras';
const TITULO = 'Contador de palabras y caracteres online';
const RESPUESTA = `Pega tu texto y verás al instante cuántas palabras, caracteres (con y sin espacios), oraciones y párrafos tiene, además del tiempo de lectura (${PALABRAS_POR_MINUTO_LECTURA} palabras por minuto) y de lectura en voz alta (${PALABRAS_POR_MINUTO_HABLA} ppm).`;

export const metadata = buildPageMetadata({
  path: PATH,
  title: TITULO,
  description:
    'Cuenta palabras, caracteres con y sin espacios, oraciones, párrafos y tiempo de lectura de tu texto. Ideal para ensayos, postulaciones y redes sociales.',
  keywords: ['contador de palabras', 'contar caracteres', 'cuántas palabras tiene', 'contador de caracteres'],
});

export default function Page() {
  const faqs = [
    {
      question: '¿Cuántas palabras tiene una plana?',
      answer:
        'Depende de la letra y el interlineado: en Word con Arial 12 e interlineado 1,5 una plana tiene cerca de 350 a 400 palabras; con interlineado sencillo, unas 500.',
    },
    {
      question: '¿Cómo cuenta los caracteres?',
      answer:
        'Cuenta cada letra, número, signo y espacio. Un emoji se cuenta como un carácter. La cifra «sin espacios» excluye espacios, tabulaciones y saltos de línea.',
    },
    {
      question: '¿Cuánto me demoro en leer un discurso de 1.000 palabras?',
      answer: `En voz alta, a unas ${PALABRAS_POR_MINUTO_HABLA} palabras por minuto, son cerca de 8 minutos. En lectura silenciosa, unos 5 minutos.`,
    },
    {
      question: '¿Mi texto se guarda o se envía?',
      answer: 'No. El conteo ocurre en tu navegador; el texto no sale de tu dispositivo.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Utilidades', path: '/utilidades' }, { name: 'Contador de palabras' }]}
      eyebrow="Utilidades diarias"
      titulo={TITULO}
      respuesta={RESPUESTA}
      dateModified={UTILIDADES_REVISADO}
      enlaces={otrasUtilidades('contador-de-palabras')}
      faqs={faqs}
    >
      <ContadorPalabrasCliente />
    </PaginaUtilidad>
  );
}
