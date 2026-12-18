import { buildPageMetadata } from '@/lib/seo/metadata';
import ResultadosSorteo from '../ResultadosSorteo';

const info = {
  path: '/loterias/kino',
  title: 'Resultados del Kino en Chile',
  description: 'Consulta el último sorteo de Kino guardado y su calendario. Compara los catorce números de tu cartón.',
};
export const metadata = buildPageMetadata(info);
export const revalidate = 3600;

export default function KinoPage() {
  return <ResultadosSorteo juego="kino" info={info} />;
}
