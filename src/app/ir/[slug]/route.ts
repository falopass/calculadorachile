import { NextResponse } from 'next/server';
import { resolveRedirectSlug } from '@/lib/omil/metrics';
import { redirectOmil } from '@/lib/omil/redirect';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const target = resolveRedirectSlug(slug);
  if (!target) {
    return NextResponse.json({ error: 'Enlace no encontrado' }, { status: 404 });
  }
  return redirectOmil(request, target);
}
