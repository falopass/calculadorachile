import { redirect } from 'next/navigation';
import { getMesRef, mesSlug } from '@/lib/meses';
import { partesSantiago } from '@/lib/values/fecha-santiago';

export const dynamic = 'force-dynamic';

export function GET() {
  const hoy = partesSantiago();
  const slug = mesSlug(hoy.year, hoy.month);
  redirect(getMesRef(slug) ? `/mes/${slug}` : '/mes');
}
