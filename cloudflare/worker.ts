// Entrypoint personalizado del Worker: conserva el fetch generado por OpenNext
// y agrega el handler scheduled requerido por los cron triggers de wrangler.

// @ts-ignore — `.open-next/worker.js` se genera durante `opennextjs-cloudflare build`.
import handler from '../.open-next/worker.js';
import { updateOfficialData } from '../src/lib/oficiales/update';
import type { OfficialEnv } from '../src/lib/oficiales/types';
import { updateLoteriasChile } from '../src/lib/loterias/update';

export default {
  fetch: handler.fetch,
  async scheduled(controller: unknown, env: OfficialEnv, ctx: { waitUntil(promise: Promise<unknown>): void }) {
    ctx.waitUntil((async () => {
      const cron = (controller as { cron?: string })?.cron;
      try {
        if (cron !== '30 1 * * 1,3,5') await updateOfficialData(env);
      } finally {
        try {
          await updateLoteriasChile(env);
        } catch (error) {
          console.error('[loterías] Error al actualizar R2', error);
        }
      }
    })());
  },
};

// @ts-ignore — reexport requerido por la cola incremental de OpenNext.
export { DOQueueHandler } from '../.open-next/worker.js';
