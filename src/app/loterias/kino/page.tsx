import { buildPageMetadata } from '@/lib/seo/metadata';
import ResultadosSorteo from '../ResultadosSorteo';

const info = {
  path: '/loterias/kino',
  // W04 (2026-12-20): la intención es revisar el cartón propio.
  title: 'Resultados del Kino en Chile: revisa tu cartón',
  description: 'Consulta el último sorteo de Kino guardado y su calendario. Compara los catorce números de tu cartón.',
};
export const metadata = buildPageMetadata(info);
export const revalidate = 3600;

export default function KinoPage() {
  return <ResultadosSorteo juego="kino" info={info} />;
}
