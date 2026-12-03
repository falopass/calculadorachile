import { serveCachedEmbedHtml } from '@/lib/widget/embed-runtime';
import { renderHonorariosEmbed } from '@/lib/widget/embeds';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  return serveCachedEmbedHtml(request, () => ({
    html: renderHonorariosEmbed(),
  }));
}
