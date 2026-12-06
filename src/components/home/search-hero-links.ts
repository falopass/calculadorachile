// Enlaces rápidos del SearchHero de la home, en módulo plano para que el
// Server Component de la portada los filtre contra el catálogo sin pasar
// el listado completo de calculadoras al cliente.

/** Destacados home: prioriza URLs con impresiones GSC / intención de cobro AdSense. */
const quickSlugs = [
  'calculadora-iva',
  'calculadora-credito-cae',
  'calculadora-patente-comercial',
  'calculadora-sueldo-liquido',
  'calculadora-vacaciones-proporcionales',
  'calculadora-permiso-circulacion',
  'calculadora-finiquito',
  'calculadora-seguro-cesantia',
  'calculadora-multas-transito',
];

/** Frase en lenguaje natural para la línea de enlaces, por slug. */
const quickPhrases: Record<string, string> = {
  'calculadora-iva': 'el IVA de un monto',
  'calculadora-credito-cae': 'la cuota del CAE',
  'calculadora-patente-comercial': 'la patente comercial',
  'calculadora-sueldo-liquido': 'cuánto te queda líquido',
  'calculadora-vacaciones-proporcionales': 'tus vacaciones proporcionales',
  'calculadora-permiso-circulacion': 'el permiso de circulación',
  'calculadora-finiquito': 'tu finiquito',
  'calculadora-seguro-cesantia': 'tu seguro de cesantía',
  'calculadora-multas-transito': 'una multa de tránsito',
};

export const HOME_QUICK_LINKS: ReadonlyArray<{ slug: string; phrase: string }> = quickSlugs.map(
  (slug) => ({ slug, phrase: quickPhrases[slug] }),
);
