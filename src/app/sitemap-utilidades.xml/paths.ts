// Rutas indexables de PR 1 (utilidades, escala de notas, UF/UTM histórica,
// tiempo y movilidad). Módulo puro: lo usan el sitemap y la auditoría SEO.
// Solo URLs canónicas: las variantes que redirigen no se listan.

import { ULTIMO_ANIO_UF_UTM, aniosUf, aniosUtm } from '@/data/uf-utm-historico';
import { RUTAS_DIFERENCIA_HORARIA } from '@/data/diferencia-horaria';
import { EVENTOS_CHILE } from '@/data/eventos-chile';
import { EXIGENCIAS_VARIANTE, PUNTAJES_VARIANTE } from '@/lib/calculations/escala-notas-programatica';
import { UTILIDADES_DIARIAS, rutaUtilidad } from '../utilidades/_components/catalogo';
import { MONTOS_UF, slugMontoUf } from '../uf/_lib/segmentos';

export const UTILIDADES_PATHS: string[] = [
  '/utilidades',
  ...UTILIDADES_DIARIAS.map((u) => rutaUtilidad(u.slug)),
  '/escala-de-notas',
  ...EXIGENCIAS_VARIANTE.map((e) => `/escala-de-notas/al-${e}`),
  // 100 puntos al 60% es la misma tabla que «al-60» (redirige allí).
  ...PUNTAJES_VARIANTE.filter((p) => p !== 100).map((p) => `/escala-de-notas/${p}-puntos`),
  '/uf-hoy',
  ...aniosUf().map((a) => `/uf/${a}`),
  ...MONTOS_UF.map((m) => `/uf/${slugMontoUf(m)}`),
  '/utm/a-pesos',
  '/utm/multas-y-partes',
  ...aniosUtm().map((a) => `/utm/${a}`),
  '/hora-en-chile',
  '/cambio-de-hora-chile',
  ...RUTAS_DIFERENCIA_HORARIA.map((r) => `/diferencia-horaria/${r.slug}`),
  ...EVENTOS_CHILE.map((e) => `/cuantos-dias-faltan/${e.slug}`),
  '/fases-de-la-luna',
  '/descuentos-bencina-hoy',
];

/** Rutas que cambian a diario (valor del día o cuenta regresiva). */
export const UTILIDADES_PATHS_DIARIAS: ReadonlySet<string> = new Set([
  '/uf-hoy',
  '/hora-en-chile',
  '/cambio-de-hora-chile',
  '/fases-de-la-luna',
  '/descuentos-bencina-hoy',
  `/uf/${ULTIMO_ANIO_UF_UTM}`,
  ...MONTOS_UF.map((m) => `/uf/${slugMontoUf(m)}`),
  ...EVENTOS_CHILE.map((e) => `/cuantos-dias-faltan/${e.slug}`),
]);
