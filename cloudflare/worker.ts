// Entrypoint personalizado del Worker: conserva el fetch generado por OpenNext
// y agrega el handler scheduled requerido por los cron triggers de wrangler.

// @ts-ignore — `.open-next/worker.js` se genera durante `opennextjs-cloudflare build`.
import handler from '../.open-next/worker.js';
import { updateOfficialData } from '../src/lib/oficiales/update';

export default {
  fetch: handler.fetch,
  async scheduled(_controller: unknown, env: Parameters<typeof updateOfficialData>[0], ctx: { waitUntil(promise: Promise<unknown>): void }) {
    ctx.waitUntil(updateOfficialData(env));
  },
};

// @ts-ignore — reexport requerido por la cola incremental de OpenNext.
export { DOQueueHandler } from '../.open-next/worker.js';
