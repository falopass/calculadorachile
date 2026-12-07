import { buildPageMetadata } from '@/lib/seo/metadata';
import PaginaUtilidad from '../_components/PaginaUtilidad';
import { UTILIDADES_REVISADO, otrasUtilidades } from '../_components/catalogo';
import RuletaCliente from './RuletaCliente';

const PATH = '/utilidades/ruleta-aleatoria';
const TITULO = 'Ruleta aleatoria de nombres online';
const RESPUESTA =
  'Escribe las opciones, una por línea, y gira la ruleta: el resultado se elige primero al azar con probabilidad igual para cada opción y luego la animación se detiene sobre ese sector.';

export const metadata = buildPageMetadata({
  path: PATH,
  title: TITULO,
  description:
    'Ruleta aleatoria gratis para sortear nombres, turnos, premios o tareas. Hasta 100 opciones, resultado imparcial y sin registro.',
  keywords: ['ruleta aleatoria', 'ruleta de nombres', 'sorteo online', 'girar ruleta'],
});

export default function Page() {
  const faqs = [
    {
      question: '¿La ruleta es realmente aleatoria?',
      answer:
        'Sí. El ganador se elige con el generador aleatorio del navegador, con la misma probabilidad para cada opción, antes de que empiece la animación. La velocidad o el lugar donde estaba la ruleta no influyen.',
    },
    {
      question: '¿Sirve para un sorteo con premios?',
      answer:
        'Sirve para sorteos informales. Si el sorteo es promocional o con premios de valor, conviene registrar el procedimiento ante notario según las bases del concurso.',
    },
    {
      question: '¿Puedo repetir una opción para darle más probabilidad?',
      answer: 'Sí: si escribes una opción dos veces, ocupa dos sectores y tiene el doble de probabilidad.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Utilidades', path: '/utilidades' }, { name: 'Ruleta aleatoria' }]}
      eyebrow="Utilidades diarias"
      titulo={TITULO}
      respuesta={RESPUESTA}
      dateModified={UTILIDADES_REVISADO}
      enlaces={otrasUtilidades('ruleta-aleatoria')}
      faqs={faqs}
    >
      <RuletaCliente />
    </PaginaUtilidad>
  );
}
