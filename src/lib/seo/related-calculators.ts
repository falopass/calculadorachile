// ============================================
// Related calculators — clusters de dinero / SEO
// ----------------------------------------------
// Prioriza páginas con impresiones GSC o clusters
// temáticos (más pageviews internos → más AdSense).
// ============================================

import type { Calculator } from '@/types/calculator';
import { OCEANO_AZUL_RELATED } from '@/data/oceano-azul-2027';

/**
 * Relacionados explícitos por slug (orden = prioridad de link).
 * Fuente: GSC 24h jul-2026 + clusters editoriales.
 */
const RELATED_BY_SLUG: Record<string, string[]> = {
  // Tributario (IVA sangra imp sin clic)
  'calculadora-iva': [
    'calculadora-porcentaje',
    'calculadora-descuentos',
    'calculadora-boleta-honorarios',
    'calculadora-utm-clp',
    'calculadora-ppm',
    'calculadora-operacion-renta',
    'calculadora-patente-comercial',
  ],
  'calculadora-boleta-honorarios': [
    'calculadora-sueldo-liquido',
    'calculadora-iva',
    'calculadora-cotizacion-independientes',
    'calculadora-impuesto-segunda-categoria',
    'calculadora-ppm',
    'calculadora-contribuciones',
  ],
  'calculadora-ppm': [
    'calculadora-iva',
    'calculadora-boleta-honorarios',
    'calculadora-operacion-renta',
    'calculadora-impuesto-primera-categoria',
  ],
  'calculadora-operacion-renta': [
    'calculadora-boleta-honorarios',
    'calculadora-iva',
    'calculadora-ppm',
    'calculadora-impuesto-segunda-categoria',
    'calculadora-impuesto-primera-categoria',
  ],
  'calculadora-impuesto-primera-categoria': [
    'calculadora-ppm',
    'calculadora-operacion-renta',
    'calculadora-iva',
    'calculadora-boleta-honorarios',
  ],
  'calculadora-densidad-oguc': [
    'calculadora-contribuciones',
    'calculadora-credito-hipotecario',
    'calculadora-subsidio-habitacional',
    'calculadora-arrendar-vs-comprar',
  ],

  // Educación / CAE (alta búsqueda)
  'calculadora-credito-cae': [
    'calculadora-uf-clp',
    'calculadora-credito-hipotecario',
    'calculadora-sueldo-liquido',
    'calculadora-simulador-apv',
  ],

  // Estudios (E-033 a E-036, 04-11-2026): clúster escolar → NEM/ranking → PAES → financiamiento
  'calculadora-puntaje-ponderado-paes': [
    'calculadora-puntaje-nem-ranking',
    'calculadora-promedio-notas',
    'calculadora-becas-gratuidad',
    'calculadora-credito-cae',
    'calculadora-escala-notas',
  ],
  'calculadora-puntaje-nem-ranking': [
    'calculadora-puntaje-ponderado-paes',
    'calculadora-promedio-notas',
    'calculadora-becas-gratuidad',
    'calculadora-escala-notas',
  ],
  'calculadora-promedio-notas': [
    'calculadora-nota-para-aprobar',
    'calculadora-notas-con-porcentajes',
    'calculadora-escala-notas',
    'calculadora-puntaje-nem-ranking',
    'calculadora-puntaje-ponderado-paes',
    'calculadora-becas-gratuidad',
  ],
  'calculadora-escala-notas': [
    'calculadora-nota-para-aprobar',
    'calculadora-notas-con-porcentajes',
    'calculadora-promedio-notas',
    'calculadora-puntaje-nem-ranking',
    'calculadora-puntaje-ponderado-paes',
    'calculadora-becas-gratuidad',
  ],
  'calculadora-nota-para-aprobar': [
    'calculadora-promedio-notas',
    'calculadora-notas-con-porcentajes',
    'calculadora-escala-notas',
    'calculadora-puntaje-nem-ranking',
    'calculadora-puntaje-ponderado-paes',
  ],

  // Sueldo / Laboral y Trámites (E-037 a E-043)
  'calculadora-semana-corrida': [
    'calculadora-sueldo-liquido',
    'calculadora-horas-extra',
    'calculadora-gratificacion-legal',
    'calculadora-finiquito',
  ],
  'calculadora-ipc': [
    'calculadora-reajuste-arriendo',
    'calculadora-uf-clp',
    'calculadora-utm-clp',
    'calculadora-deposito-a-plazo',
  ],
  'calculadora-reajuste-arriendo': [
    'calculadora-arrendar-vs-comprar',
    'calculadora-ipc',
    'calculadora-uf-clp',
    'calculadora-subsidio-arriendo',
    'calculadora-credito-hipotecario',
  ],
  'calculadora-dias-habiles': [
    'calculadora-fechas',
    'calculadora-vacaciones-proporcionales',
    'calculadora-finiquito',
    'calculadora-licencia-medica',
  ],
  'calculadora-credito-consumo': [
    'calculadora-cuotas-tarjeta-credito',
    'calculadora-credito-hipotecario',
    'calculadora-credito-automotriz',
    'calculadora-intereses-mora',
    'calculadora-uf-clp',
  ],
  'calculadora-cuotas-tarjeta-credito': [
    'calculadora-credito-consumo',
    'calculadora-compras-internacionales',
    'calculadora-descuentos',
    'calculadora-credito-automotriz',
    'calculadora-porcentaje',
  ],
  'calculadora-interes-compuesto': [
    'calculadora-deposito-a-plazo',
    'calculadora-simulador-apv',
    'calculadora-uf-clp',
  ],
  'calculadora-deposito-a-plazo': [
    'calculadora-interes-compuesto',
    'calculadora-uf-clp',
    'calculadora-ipc',
    'calculadora-simulador-apv',
  ],

  // Empresas / patente (top clics)
  'calculadora-patente-comercial': [
    'calculadora-iva',
    'calculadora-costo-empleado-pyme',
    'calculadora-contribuciones',
    'calculadora-ppm',
    'calculadora-boleta-honorarios',
  ],
  'calculadora-costo-empleado-pyme': [
    'calculadora-sueldo-liquido',
    'calculadora-patente-comercial',
    'calculadora-gratificacion-legal',
    'calculadora-finiquito',
  ],

  // Laboral (clúster embudo: 5 links fuertes + puente cesantía vía page)
  'calculadora-sueldo-liquido': [
    'calculadora-finiquito',
    'calculadora-horas-extra',
    'calculadora-boleta-honorarios',
    'calculadora-impuesto-segunda-categoria',
    'calculadora-gratificacion-legal',
  ],
  'calculadora-finiquito': [
    'calculadora-indemnizacion-anos-servicio',
    'calculadora-seguro-cesantia',
    'calculadora-vacaciones-proporcionales',
    'calculadora-sueldo-liquido',
    'calculadora-gratificacion-legal',
  ],
  'calculadora-vacaciones-proporcionales': [
    'calculadora-finiquito',
    'calculadora-sueldo-liquido',
    'calculadora-indemnizacion-anos-servicio',
    'calculadora-horas-extra',
    'calculadora-gratificacion-legal',
  ],
  'calculadora-horas-extra': [
    'calculadora-factor-hora-extra',
    'calculadora-horas',
    'calculadora-valor-hora-trabajo',
    'calculadora-sueldo-liquido',
    'calculadora-finiquito',
    'calculadora-gratificacion-legal',
    'calculadora-vacaciones-proporcionales',
    'calculadora-costo-empleado-pyme',
  ],
  'calculadora-trabajo-en-feriado': [
    'calculadora-horas-extra',
    'calculadora-sueldo-liquido',
    'calculadora-vacaciones-proporcionales',
    'calculadora-gratificacion-legal',
  ],
  'calculadora-valor-hora-trabajo': [
    'calculadora-horas-extra',
    'calculadora-trabajo-en-feriado',
    'calculadora-sueldo-liquido',
    'calculadora-sueldo-part-time',
  ],
  'calculadora-gratificacion-legal': [
    'calculadora-sueldo-liquido',
    'calculadora-finiquito',
    'calculadora-costo-empleado-pyme',
    'calculadora-horas-extra',
    'calculadora-vacaciones-proporcionales',
  ],
  'calculadora-indemnizacion-anos-servicio': [
    'calculadora-finiquito',
    'calculadora-seguro-cesantia',
    'calculadora-vacaciones-proporcionales',
    'calculadora-sueldo-liquido',
    'calculadora-gratificacion-legal',
  ],
  'calculadora-seguro-cesantia': [
    'calculadora-finiquito',
    'calculadora-indemnizacion-anos-servicio',
    'calculadora-vacaciones-proporcionales',
    'calculadora-sueldo-liquido',
    'calculadora-gratificacion-legal',
  ],
  'calculadora-impuesto-segunda-categoria': [
    'calculadora-sueldo-liquido',
    'calculadora-boleta-honorarios',
    'calculadora-comparador-afp',
    'calculadora-operacion-renta',
  ],
  'calculadora-comparador-afp': [
    'calculadora-sueldo-liquido',
    'calculadora-simulador-apv',
    'calculadora-pgu',
  ],

  // Utilidades generales (ola 3): reciprocidad dentro del cluster hogar/educación
  'calculadora-fechas': [
    'calculadora-dias-habiles',
    'calculadora-horas',
    'calculadora-vacaciones-proporcionales',
    'calculadora-licencia-medica',
    'calculadora-feriado-progresivo',
  ],
  'calculadora-horas': [
    'calculadora-horas-extra',
    'calculadora-valor-hora-trabajo',
    'calculadora-factor-hora-extra',
  ],
  'calculadora-imc': [
    'calculadora-fechas',
    'calculadora-horas',
    'calculadora-descuentos',
  ],
  'calculadora-descuentos': [
    'calculadora-porcentaje',
    'calculadora-cuotas-tarjeta-credito',
    'calculadora-compras-internacionales',
    'calculadora-dividir-cuenta',
    'calculadora-iva',
  ],
  'calculadora-compras-internacionales': [
    'calculadora-cuotas-tarjeta-credito',
    'calculadora-descuentos',
    'calculadora-conversor-divisas',
    'calculadora-iva',
    'calculadora-porcentaje',
  ],
  'calculadora-asado-chileno': [
    'calculadora-dividir-cuenta',
    'calculadora-descuentos',
    'calculadora-costo-viaje',
    'calculadora-porcentaje',
  ],
  'calculadora-dividir-cuenta': [
    'calculadora-asado-chileno',
    'calculadora-propina-legal',
    'calculadora-descuentos',
    'calculadora-porcentaje',
  ],
  'calculadora-notas-con-porcentajes': [
    'calculadora-nota-para-aprobar',
    'calculadora-promedio-notas',
    'calculadora-escala-notas',
    'calculadora-puntaje-nem-ranking',
    'calculadora-becas-gratuidad',
  ],

  // Vehículos
  'calculadora-permiso-circulacion': [
    'calculadora-transferencia-auto-usado',
    'calculadora-costo-mensual-auto',
    'calculadora-multas-transito',
    'calculadora-costo-tag',
    'calculadora-credito-automotriz',
  ],
  'calculadora-multas-transito': [
    'calculadora-costo-tag',
    'calculadora-permiso-circulacion',
    'calculadora-utm-clp',
    'calculadora-transferencia-auto-usado',
  ],
  'calculadora-credito-automotriz': [
    'calculadora-transferencia-auto-usado',
    'calculadora-costo-mensual-auto',
    'calculadora-cuotas-tarjeta-credito',
    'calculadora-credito-consumo',
    'calculadora-permiso-circulacion',
  ],
  'calculadora-costo-viaje': [
    'auto-electrico-vs-bencina',
    'calculadora-costo-tag',
    'calculadora-costo-mensual-auto',
    'peso-colombiano-a-peso-chileno',
    'peso-mexicano-a-peso-chileno',
    'boliviano-a-peso-chileno',
    'calculadora-transferencia-auto-usado',
    'calculadora-permiso-circulacion',
  ],
  'auto-electrico-vs-bencina': [
    'calculadora-costo-mensual-auto',
    'calculadora-costo-viaje',
    'calculadora-cuenta-luz',
    'calculadora-credito-automotriz',
    'calculadora-costo-tag',
  ],
  'calculadora-costo-tag': [
    'calculadora-costo-viaje',
    'calculadora-costo-mensual-auto',
    'calculadora-multas-transito',
    'calculadora-permiso-circulacion',
    'calculadora-transferencia-auto-usado',
  ],
  'calculadora-transferencia-auto-usado': [
    'calculadora-costo-mensual-auto',
    'calculadora-permiso-circulacion',
    'calculadora-credito-automotriz',
    'calculadora-costo-tag',
    'calculadora-costo-viaje',
  ],
  'calculadora-costo-mensual-auto': [
    'calculadora-costo-viaje',
    'calculadora-costo-tag',
    'auto-electrico-vs-bencina',
    'calculadora-transferencia-auto-usado',
    'calculadora-permiso-circulacion',
    'calculadora-credito-automotriz',
  ],

  // Vivienda
  'calculadora-credito-hipotecario': [
    'calculadora-arrendar-vs-comprar',
    'calculadora-uf-clp',
    'calculadora-subsidio-habitacional',
    'calculadora-contribuciones',
    'calculadora-costo-notaria',
  ],
  'calculadora-arrendar-vs-comprar': [
    'calculadora-credito-hipotecario',
    'calculadora-capacidad-credito-hipotecario',
    'calculadora-reajuste-arriendo',
    'calculadora-subsidio-arriendo',
    'calculadora-contribuciones',
    'calculadora-uf-clp',
  ],
  'calculadora-contribuciones': [
    'calculadora-credito-hipotecario',
    'calculadora-plusvalia',
    'calculadora-utm-clp',
    'calculadora-boleta-honorarios',
    'calculadora-iva',
  ],
  'calculadora-subsidio-habitacional': [
    'calculadora-credito-hipotecario',
    'calculadora-uf-clp',
    'calculadora-contribuciones',
  ],
  'calculadora-costo-notaria': [
    'calculadora-credito-hipotecario',
    'calculadora-uf-clp',
    'calculadora-contribuciones',
    'calculadora-plusvalia',
    'calculadora-arrendar-vs-comprar',
    'calculadora-subsidio-habitacional',
  ],

  // Familia
  'calculadora-asignacion-familiar': [
    'calculadora-sueldo-liquido',
    'calculadora-subsidio-familiar-suf',
    'calculadora-pension-alimenticia',
    'calculadora-aporte-familiar-permanente',
    'calculadora-gratificacion-legal',
    'calculadora-sueldo-part-time',
  ],
  'calculadora-pension-alimenticia': [
    'calculadora-sueldo-liquido',
    'calculadora-asignacion-familiar',
    'calculadora-utm-clp',
    'calculadora-subsidio-familiar-suf',
    'calculadora-ipc',
    'calculadora-renta-liquida',
  ],

  // Conversores
  'calculadora-uf-clp': [
    'calculadora-utm-clp',
    'calculadora-credito-hipotecario',
    'calculadora-iva',
    'calculadora-conversor-divisas',
  ],
  'calculadora-utm-clp': [
    'calculadora-uf-clp',
    'calculadora-multas-transito',
    'calculadora-patente-comercial',
  ],
  // Bonus CTR 2026-12 R2 — clúster divisas (UF/USD/ARS/MXN/BRL/PEN/COP/BOB):
  // el conversor hub primero, luego monedas hermanas de viaje y la UF.
  'calculadora-conversor-divisas': [
    'calculadora-uf-clp',
    'peso-argentino-a-chileno',
    'peso-mexicano-a-peso-chileno',
    'real-brasileno-a-peso-chileno',
    'calculadora-compras-internacionales',
    'calculadora-utm-clp',
  ],
  'peso-mexicano-a-peso-chileno': [
    'calculadora-conversor-divisas',
    'peso-argentino-a-chileno',
    'real-brasileno-a-peso-chileno',
    'sol-peruano-a-peso-chileno',
    'calculadora-costo-viaje',
    'calculadora-uf-clp',
  ],
  'peso-argentino-a-chileno': [
    'calculadora-conversor-divisas',
    'peso-mexicano-a-peso-chileno',
    'real-brasileno-a-peso-chileno',
    'sol-peruano-a-peso-chileno',
    'calculadora-costo-viaje',
    'calculadora-uf-clp',
  ],
  'real-brasileno-a-peso-chileno': [
    'calculadora-conversor-divisas',
    'peso-argentino-a-chileno',
    'peso-mexicano-a-peso-chileno',
    'sol-peruano-a-peso-chileno',
    'calculadora-costo-viaje',
    'calculadora-uf-clp',
  ],
  'sol-peruano-a-peso-chileno': [
    'calculadora-conversor-divisas',
    'peso-argentino-a-chileno',
    'peso-mexicano-a-peso-chileno',
    'real-brasileno-a-peso-chileno',
    'calculadora-costo-viaje',
    'calculadora-uf-clp',
  ],
  'peso-colombiano-a-peso-chileno': [
    'calculadora-conversor-divisas',
    'peso-argentino-a-chileno',
    'peso-mexicano-a-peso-chileno',
    'sol-peruano-a-peso-chileno',
    'calculadora-costo-viaje',
    'calculadora-uf-clp',
  ],
  'boliviano-a-peso-chileno': [
    'calculadora-conversor-divisas',
    'peso-argentino-a-chileno',
    'peso-mexicano-a-peso-chileno',
    'sol-peruano-a-peso-chileno',
    'calculadora-costo-viaje',
    'calculadora-uf-clp',
  ],
  ...OCEANO_AZUL_RELATED,
};

/** Slugs “money” para rellenar si faltan slots (GSC + monedas). */
const MONEY_FILLER = [
  'calculadora-iva',
  'calculadora-credito-cae',
  'calculadora-patente-comercial',
  'calculadora-sueldo-liquido',
  'calculadora-vacaciones-proporcionales',
  'calculadora-finiquito',
  'calculadora-permiso-circulacion',
  'calculadora-multas-transito',
  'calculadora-credito-automotriz',
  'calculadora-contribuciones',
];

/**
 * Devuelve hasta `limit` calculadoras relacionadas.
 * 1) Mapa explícito por slug
 * 2) Misma categoría
 * 3) Relleno con páginas de alto tráfico
 */
export function getRelatedCalculators(
  current: Calculator,
  all: Calculator[],
  limit = 6,
): Calculator[] {
  const bySlug = new Map(all.map((c) => [c.slug, c]));
  const seen = new Set<string>([current.slug]);
  const out: Calculator[] = [];

  const push = (slug: string) => {
    if (seen.has(slug) || out.length >= limit) return;
    const c = bySlug.get(slug);
    if (!c || c.noIndex) return;
    seen.add(slug);
    out.push(c);
  };

  for (const slug of RELATED_BY_SLUG[current.slug] ?? []) {
    push(slug);
  }

  for (const c of all) {
    if (c.category === current.category) push(c.slug);
  }

  for (const slug of MONEY_FILLER) {
    push(slug);
  }

  return out.slice(0, limit);
}
