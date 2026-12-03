import { resolveEmbedCurrentValues, serveCachedEmbedHtml } from '@/lib/widget/embed-runtime';
import { renderReajusteArriendoEmbed } from '@/lib/widget/embeds';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  return serveCachedEmbedHtml(request, async () => {
    const current = await resolveEmbedCurrentValues();
    return renderReajusteArriendoEmbed(current);
  });
}
