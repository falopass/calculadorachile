// API Route: índice de búsqueda ligero para el SearchHero de la home.
// GET /api/search-index -> slug, name, description y keywords deduplicadas.
// Estático: se genera en build y lo cachea el CDN (/api/ ya está fuera de robots).

import { discoverableCalculators } from '@/data/calculators';
import { toSearchItem } from '@/lib/search-items';

export const dynamic = 'force-static';

export function GET() {
  return Response.json(discoverableCalculators.map(toSearchItem), {
    headers: {
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
      'CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=86400',
    },
  });
}
