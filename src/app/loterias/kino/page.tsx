import { buildPageMetadata } from '@/lib/seo/metadata';
import { infoLoteria } from '../datos';
import ResultadosSorteo from '../ResultadosSorteo';

// Se arma en cada visita: prerenderizada, cada despliegue la devolvía a la copia de respaldo.
// El Worker guarda la respuesta 5 minutos en el borde.
export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return buildPageMetadata(await infoLoteria('kino'));
}

export default function KinoPage() {
  return <ResultadosSorteo juego="kino" />;
}
