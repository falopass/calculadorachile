import { buildPageMetadata } from '@/lib/seo/metadata';
import PaginaUtilidad from '../_components/PaginaUtilidad';
import { UTILIDADES_REVISADO, otrasUtilidades } from '../_components/catalogo';
import GeneradorQrCliente from './GeneradorQrCliente';

const PATH = '/utilidades/generador-qr';
const TITULO = 'Generador de código QR gratis';
const RESPUESTA =
  'Escribe un enlace, un texto o los datos de tu red Wi-Fi y descarga el código QR en PNG o SVG. Es estático: no expira, no tiene marcas de agua y no pasa por un acortador.';

export const metadata = buildPageMetadata({
  path: PATH,
  title: TITULO,
  description:
    'Crea códigos QR gratis para enlaces, textos y redes Wi-Fi. Descarga en PNG o SVG, sin registro, sin marca de agua y sin fecha de vencimiento.',
  keywords: ['generador de qr', 'crear código qr', 'qr wifi', 'código qr gratis'],
});

export default function Page() {
  const faqs = [
    {
      question: '¿El código QR vence?',
      answer:
        'No. Es un QR estático: la información va dentro del propio código y no depende de un servidor. Funciona mientras el enlace de destino siga activo.',
    },
    {
      question: '¿Cómo creo un QR para la clave del Wi-Fi?',
      answer:
        'Elige «Red Wi-Fi», escribe el nombre de la red y la contraseña. Al escanearlo, la mayoría de los celulares Android e iPhone ofrecen conectarse sin teclear la clave.',
    },
    {
      question: '¿Qué nivel de corrección uso?',
      answer:
        'El nivel M sirve para casi todo. Usa Q o H si el QR se imprimirá pequeño, en superficies que se desgastan o si le pondrás un logo encima.',
    },
    {
      question: '¿Mis datos se envían a un servidor?',
      answer: 'No. El código se genera en tu navegador; la contraseña del Wi-Fi no sale de tu dispositivo.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Utilidades', path: '/utilidades' }, { name: 'Generador de QR' }]}
      eyebrow="Utilidades diarias"
      titulo={TITULO}
      respuesta={RESPUESTA}
      dateModified={UTILIDADES_REVISADO}
      fuentes={[{ name: 'ISO/IEC 18004:2024 — Especificación del código QR', url: 'https://www.iso.org/standard/83389.html' }]}
      enlaces={otrasUtilidades('generador-qr')}
      faqs={faqs}
    >
      <GeneradorQrCliente />
    </PaginaUtilidad>
  );
}
