import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import queueCache from "@opennextjs/cloudflare/overrides/queue/queue-cache";

// Costo R2 (dic 2026): con `withRegionalCache(..., { mode: "long-lived" })` +
// `enableCacheInterception` (PR #193) la cola DO pasó de ~15k a ~157k
// revalidaciones/día con tráfico plano, y cada una reescribe la página en R2
// (~280k PutObject/día ≈ US$35/mes en operaciones Class A). Volvemos al cache
// R2 directo, que funcionó estable hasta el 13-12. El ahorro de CPU del HTML
// lo sigue dando el edge cache versionado de `cloudflare/worker.ts`.
//
// `queueCache` deduplica en cada colo los envíos repetidos de la misma ruta
// antes de llegar al Durable Object (menos invocaciones DO).
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  queue: queueCache(doQueue, { regionalCacheTtlSec: 300 }),
});
