import { buildPageMetadata } from '@/lib/seo/metadata';
import ResultadosSorteo from '../ResultadosSorteo';

const info = {
  path: '/loterias/kino',
  title: 'Resultados del Kino: revisa tu cartón y los premios',
  description:
    'Compara tus 14 números con los sorteos guardados del Kino. Consulta días de sorteo, premios por aciertos y cómo revisar tu cartón en Lotería de Concepción.',
};
export const metadata = buildPageMetadata(info);
export const revalidate = 3600;

export default function KinoPage() {
  return <ResultadosSorteo juego="kino" info={info} />;
}
