import { buildPageMetadata } from '@/lib/seo/metadata';
import { POMODORO_CLASICO } from '@/lib/calculations/cronometro';
import PaginaUtilidad from '../_components/PaginaUtilidad';
import { UTILIDADES_REVISADO, otrasUtilidades } from '../_components/catalogo';
import CronometroCliente from './CronometroCliente';

const PATH = '/utilidades/cronometro-temporizador';
const TITULO = 'Cronómetro y temporizador online';
const RESPUESTA = `Cronómetro con vueltas, temporizador con alarma sonora y modo Pomodoro (${POMODORO_CLASICO.trabajoMin} minutos de concentración, ${POMODORO_CLASICO.pausaCortaMin} de pausa y ${POMODORO_CLASICO.pausaLargaMin} de pausa larga cada ${POMODORO_CLASICO.ciclosAntesPausaLarga} ciclos). Funciona en el navegador, sin instalar nada.`;

export const metadata = buildPageMetadata({
  path: PATH,
  title: TITULO,
  description:
    'Cronómetro online con vueltas, temporizador con alarma y técnica Pomodoro. Gratis, sin anuncios intrusivos y preciso aunque cambies de pestaña.',
  keywords: ['cronómetro online', 'temporizador', 'timer online', 'pomodoro online'],
});

export default function Page() {
  const faqs = [
    {
      question: '¿El cronómetro sigue contando si cambio de pestaña?',
      answer:
        'Sí. Mide el tiempo con el reloj del sistema y no con la cantidad de actualizaciones de pantalla, así que no se atrasa aunque el navegador ponga la pestaña en segundo plano.',
    },
    {
      question: '¿Cómo funciona la técnica Pomodoro?',
      answer:
        'Trabajas 25 minutos sin interrupciones, descansas 5 y, cada cuatro ciclos, tomas una pausa larga de 15 minutos. El temporizador cambia de fase solo y avisa con un sonido.',
    },
    {
      question: '¿Por qué no suena la alarma?',
      answer:
        'Algunos navegadores bloquean el audio hasta que tocas la página. Presiona «Iniciar» con el sonido del dispositivo activado; si igual no suena, verás el aviso en pantalla.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Utilidades', path: '/utilidades' }, { name: 'Cronómetro y temporizador' }]}
      eyebrow="Utilidades diarias"
      titulo={TITULO}
      respuesta={RESPUESTA}
      dateModified={UTILIDADES_REVISADO}
      enlaces={[
        { href: '/hora-en-chile', label: 'Hora oficial en Chile', description: 'Hora exacta en Chile continental, Magallanes e Isla de Pascua.' },
        { href: '/calculadoras/calculadora-horas', label: 'Calculadora de horas', description: 'Suma y resta horas y minutos.' },
        ...otrasUtilidades('cronometro-temporizador', 2),
      ]}
      faqs={faqs}
    >
      <CronometroCliente />
    </PaginaUtilidad>
  );
}
