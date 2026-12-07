import { buildPageMetadata } from '@/lib/seo/metadata';
import PaginaUtilidad from '../_components/PaginaUtilidad';
import { UTILIDADES_REVISADO, otrasUtilidades } from '../_components/catalogo';
import AmigoSecretoCliente from './AmigoSecretoCliente';

const PATH = '/utilidades/amigo-secreto';
const TITULO = 'Amigo secreto online: sorteo con enlaces';
const RESPUESTA =
  'Escribe los nombres, agrega exclusiones si alguien no debe regalarle a otra persona y sortea: cada participante recibe un enlace privado que le muestra solo a quién le regala, sin registro ni correo.';

export const metadata = buildPageMetadata({
  path: PATH,
  title: TITULO,
  description:
    'Sorteo de amigo secreto gratis: hasta 60 participantes, exclusiones, presupuesto y un enlace privado para cada persona. Sin registro y sin guardar datos.',
  keywords: ['amigo secreto online', 'sorteo amigo secreto', 'amigo secreto whatsapp', 'amigo invisible'],
});

export default function Page() {
  const faqs = [
    {
      question: '¿Cómo funciona el amigo secreto con enlaces?',
      answer:
        'El sorteo se hace en tu navegador. Para cada persona se genera un enlace que contiene, codificado, solo su resultado. Al abrirlo, la persona toca «Ver a quién le regalo» y ve únicamente su asignación.',
    },
    {
      question: '¿Se guardan los nombres en algún servidor?',
      answer:
        'No. Los nombres viajan dentro de cada enlace y no se almacenan. Por lo mismo, si pierdes un enlace, hay que repetir el sorteo.',
    },
    {
      question: '¿Puedo evitar que una pareja se regale entre sí?',
      answer:
        'Sí: en exclusiones escribe «Ana > Benja» y «Benja > Ana». La opción de evitar regalos mutuos impide además que A le regale a B y B a A.',
    },
    {
      question: '¿El enlace es totalmente secreto?',
      answer:
        'Es privado mientras no se comparta. No está cifrado con contraseña: cualquiera que reciba el enlace puede ver ese resultado, así que envíalo por un canal personal.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Utilidades', path: '/utilidades' }, { name: 'Amigo secreto' }]}
      eyebrow="Utilidades diarias"
      titulo={TITULO}
      respuesta={RESPUESTA}
      dateModified={UTILIDADES_REVISADO}
      enlaces={[
        { href: '/calculadoras/calculadora-aguinaldo', label: 'Aguinaldo de Navidad', description: 'Calcula el aguinaldo del sector público y privado.' },
        ...otrasUtilidades('amigo-secreto', 3),
      ]}
      faqs={faqs}
    >
      <AmigoSecretoCliente />
    </PaginaUtilidad>
  );
}
