// ============================================
// Fecha del último cambio de contenido por sección, para <lastmod>
// ----------------------------------------------
// Fechas reales, tomadas del historial del repositorio (página y sus datos).
// Actualizar SOLO cuando cambie el contenido visible de la sección: una fecha
// inflada hace que Google deje de confiar en el sitemap.
// Gana el prefijo más largo. Las páginas que cambian solas a diario (valores
// del día, sorteos, sismos) van con null: no declaran fecha.
// ============================================

import type { SitemapEntry } from './sitemap-helpers';

const FECHAS: Record<string, string | null> = {
  // Estado 2027
  '/bonos-2027': '2026-12-30',
  '/bonos-2027/subsidio-electrico-2027': '2026-12-30',
  '/bonos-2027/bono-marzo-2027': '2026-12-30',
  '/bonos-2027/bono-apoyo-ninez-2027': '2026-12-30',
  '/bonos-2027/pgu-2027': '2026-12-08',
  '/reajuste-sector-publico-2027': '2026-12-25',
  '/cuentas-de-luz-enero-2027': '2026-12-19',
  '/sala-cuna-universal-2027': '2026-12-30',
  '/fondos-concursables': '2026-12-30',
  '/becas-2027': '2026-12-30',
  '/sence': '2026-12-08',
  '/empleo-chile': '2026-12-08',
  '/empleo-chile/cursos-sence-gratis': '2026-12-30',
  '/conaf': '2026-12-08',
  // Salud, trámites y finanzas
  '/bono-pad': '2026-12-07',
  '/deposito-a-plazo': '2026-12-20',
  '/peajes-chile': '2027-01-02',
  '/pase-tardio-tag': '2026-12-07',
  '/restriccion-vehicular-santiago': '2026-12-30',
  '/ley-karin-chile': '2026-12-07',
  '/salud': '2026-12-07',
  '/salud/arancel-fonasa-isapres-2027': '2026-12-19',
  '/tramites': '2026-12-07',
  '/finanzas': '2026-12-07',
  '/finanzas/calculadora-puntos-cmr-latam-pass': '2026-12-19',
  '/movilidad': '2026-12-07',
  '/equipaje-aerolineas': '2026-12-19',
  '/utiles-escolares-2027': '2026-12-19',
  '/licencia-de-conducir-2027': '2026-12-19',
  // Territorio
  '/codigo-postal': '2026-12-07',
  '/codigo-postal/': '2026-12-20',
  '/revision-tecnica': '2026-12-07',
  // Conversores y educación
  '/conversor': '2026-12-07',
  '/puntajes-de-corte': '2026-12-30',
  '/educacion': '2026-12-30',
  // Astrología, loterías y sismos
  '/astrologia': '2026-12-07',
  '/loterias': null,
  '/loterias/probabilidades-impuesto-premios': '2026-12-07',
  '/ultimo-sismo-en-chile': null,
  // Utilidades (las rutas diarias se excluyen en su sitemap)
  '/utilidades': '2026-12-29',
  '/utilidades/': '2026-12-07',
  '/escala-de-notas': '2026-12-13',
  '/escala-de-notas/': '2026-12-07',
  '/uf/': '2026-12-30',
  '/utm/': '2026-12-30',
  '/utm/a-pesos': '2026-12-12',
  '/utm/multas-y-partes': '2026-12-12',
  '/diferencia-horaria': '2026-12-19',
};

const PREFIJOS = Object.keys(FECHAS).sort((a, b) => b.length - a.length);

/** Fecha declarable para una ruta, o undefined si no hay una confiable. */
export function fechaSeccion(path: string): Date | undefined {
  const prefijo = PREFIJOS.find(
    (p) => path === p || path.startsWith(p.endsWith('/') ? p : `${p}/`),
  );
  const fecha = prefijo ? FECHAS[prefijo] : null;
  return fecha ? new Date(fecha) : undefined;
}

/** Agrega `lastModified` a una entrada de sitemap cuando la fecha es conocida. */
export function entradaConFecha(siteUrl: string, path: string): SitemapEntry {
  return { url: siteUrl + path, lastModified: fechaSeccion(path) };
}
