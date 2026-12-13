import { buildPageMetadata } from '@/lib/seo/metadata';
import ResultadosSorteo from '../ResultadosSorteo';

const info = {
  path: '/loterias/loto',
  title: 'Resultados del Loto en Chile',
  description: 'Consulta el último sorteo de Loto guardado, la fecha, el comodín y los resultados anteriores. Compara los seis números de tu cartón.',
};
export const metadata = buildPageMetadata(info);
export const revalidate = 1800;

export default function LotoPage() {
  return <ResultadosSorteo juego="loto" info={info} />;
}
