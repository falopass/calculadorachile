import { redirect } from 'next/navigation';
import { mesActualHref } from '@/lib/meses';

export const dynamic = 'force-dynamic';

// Redirect para bookmarks y enlaces externos. Los enlaces internos usan
// `mesActualHref()` directo para no generar un 307 en cada página.
export function GET() {
  redirect(mesActualHref());
}
