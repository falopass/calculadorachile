import { buildPageMetadata } from '@/lib/seo/metadata';
import AstrologiaPage from '../AstrologiaPage';
import CartaForm from './CartaForm';

const info = {
  path: '/astrologia/carta-astral',
  title: 'Carta astral por fecha, hora y ciudad',
  description: 'Calcula las posiciones aproximadas de tu Sol, Luna, Ascendente y Medio Cielo y explóralas en una rueda zodiacal.',
};

export const metadata = buildPageMetadata(info);

export default function CartaAstralPage() {
  return (
    <AstrologiaPage {...info}>
      <CartaForm />
      <section className="mt-6 max-w-2xl">
        <h2 className="text-xl font-bold">Cómo calculamos tu rueda zodiacal</h2>
        <p className="mt-2 leading-7 text-neutral-700">Convertimos tu hora local a UTC considerando la zona horaria histórica de la ciudad elegida (incluyendo los cambios de horario de verano e invierno en Chile continental, y los husos propios de Magallanes, Aysén y Rapa Nui). A partir del día juliano estimamos el Sol y la Luna con las fórmulas astronómicas de Meeus, y con el tiempo sidéreo local ubicamos el horizonte oriental (Ascendente) y el meridiano superior (Medio Cielo) en el zodiaco tropical de doce sectores de 30°.</p>
        <p className="mt-2 text-sm leading-6 text-neutral-600">Dato útil en Chile: si no conoces tu hora de nacimiento, puedes consultarla en el certificado de nacimiento para todo trámite o partida inscrita en el Registro Civil.</p>
      </section>
    </AstrologiaPage>
  );
}
