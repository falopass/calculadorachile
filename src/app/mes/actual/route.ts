import { redirect } from 'next/navigation';
import { mesSlug } from '@/lib/meses';
import { partesSantiago } from '@/lib/values/fecha-santiago';

export const dynamic = 'force-dynamic';

export function GET() {
  const hoy = partesSantiago();
  redirect(`/mes/${mesSlug(hoy.year, hoy.month)}`);
}
