export type Aerolinea = 'latam' | 'jetsmart' | 'sky' | 'iberia' | 'copa';
export type Maleta = { alto: number; ancho: number; fondo: number; peso: number };
type Limite = [alto: number, ancho: number, fondo: number, kg: number | null];
type Regla = {
  slug: Aerolinea;
  nombre: string;
  bolso: Limite;
  cabina: Limite;
  tarifas: [nombre: string, cabina: boolean, piezasBodega: number][];
  detalle: string;
  fuentes: { label: string; href: string }[];
};

export const REVISION = 'Clase económica · Fuentes revisadas el 19 de diciembre de 2026';
export const BODEGA = { lineales: 158, peso: 23 };

// El peso nulo significa que no se publica un límite independiente para el bolso.
export const AEROLINEAS: Regla[] = [
  {
    slug: 'latam',
    nombre: 'LATAM',
    bolso: [45, 35, 20, 10],
    cabina: [55, 35, 25, 12],
    tarifas: [
      ['Basic', false, 0],
      ['Light', true, 0],
      ['Standard', true, 1],
      ['Full', true, 1],
    ],
    detalle:
      'En vuelos dentro de Chile se ofrecen Basic, Light y Full. Standard aparece en otras rutas internacionales. Una mochila de 25 cm de fondo excede en 5 cm el límite de Basic aunque pese menos de 10 kg.',
    fuentes: [
      {
        label: 'LATAM · Medidas y pesos',
        href: 'https://www.latamairlines.com/cl/es/centro-ayuda/preguntas/equipaje/incluido/dimensiones-peso',
      },
      {
        label: 'LATAM · Chile y vuelos regionales',
        href: 'https://www.latamairlines.com/cl/es/centro-ayuda/preguntas/compras/asistencia/tarifas-pasaje-domestico',
      },
      {
        label: 'LATAM · Otras rutas internacionales',
        href: 'https://www.latamairlines.com/cl/es/centro-ayuda/preguntas/compras/asistencia/tarifas-pasaje-internacional/',
      },
    ],
  },
  {
    slug: 'jetsmart',
    nombre: 'JetSMART',
    bolso: [45, 35, 25, 10],
    cabina: [55, 35, 25, 10],
    tarifas: [
      ['Basic / Vuela ligero', false, 0],
      ['Travel', false, 1],
      ['Light', true, 0],
      ['Smart', true, 1],
      ['Full Flex', true, 1],
    ],
    detalle:
      'La tarifa base SMART incluye el bolso pequeño. El pack Smart suma cabina y bodega. Los nombres y la oferta de packs dependen del canal de venta. Travel figura en el canal de agencias. Revisa cada tramo por separado.',
    fuentes: [
      {
        label: 'JetSMART · Equipaje en Chile',
        href: 'https://www.jetsmart.com/cl/es/PreguntasFrecuentes',
      },
      {
        label: 'JetSMART · Familias de tarifas y packs',
        href: 'https://jetsmart.com/cl/es/minisitios/centro-ayuda-agencias',
      },
    ],
  },
  {
    slug: 'sky',
    nombre: 'SKY',
    bolso: [45, 35, 20, null],
    cabina: [55, 35, 25, 12],
    tarifas: [
      ['Basic', false, 0],
      ['Light', true, 0],
      ['Standard', false, 1],
      ['Max', true, 1],
      ['Max Flex', true, 1],
    ],
    detalle:
      'Light incluye la maleta de cabina y Standard incluye la de bodega. Si tu reserva antigua dice Zero, Plus o Full, revisa las condiciones de emisión. Zero incluía bolso, Plus añadía cabina y bodega y Full sumaba una segunda maleta de bodega.',
    fuentes: [
      { label: 'SKY · Equipaje', href: 'https://www.skyairline.com/es/chile/equipaje' },
      {
        label: 'SKY · Tarifas actuales',
        href: 'https://www.skyairline.com/es/chile/tarifas-y-servicios',
      },
      {
        label: 'SKY · Tarifas anteriores',
        href: 'https://blog.skyairline.com/que-es-el-equipaje-documentado/',
      },
    ],
  },
  {
    slug: 'iberia',
    nombre: 'Iberia',
    bolso: [30, 40, 15, null],
    cabina: [56, 40, 25, 10],
    tarifas: [
      ['Básica', true, 0],
      ['Óptima', true, 1],
      ['Executive', true, 1],
      ['Confort', true, 1],
      ['Flexible', true, 1],
    ],
    detalle:
      'La tabla corresponde a Turista de largo radio, como Santiago a Madrid. En conexiones cortas la tarifa Executive puede cobrar la bodega aparte. Si agregas una pieza, revisa si puedes elegir 15, 23 o 32 kg para tu vuelo.',
    fuentes: [
      { label: 'Iberia · Cabina', href: 'https://www.iberia.com/cl/equipajes/de-mano/' },
      {
        label: 'Iberia · Equipaje facturado',
        href: 'https://www.iberia.com/cl/preguntas-frecuentes/equipaje-facturable/',
      },
      { label: 'Iberia · Turista', href: 'https://www.iberia.com/cl/clases-tarifas/turista/' },
    ],
  },
  {
    slug: 'copa',
    nombre: 'Copa Airlines',
    bolso: [43, 25, 22, null],
    cabina: [56, 36, 26, 10],
    tarifas: [
      ['Basic', true, 0],
      ['Classic', true, 1],
      ['Full', true, 2],
    ],
    detalle:
      'En la ruta de Chile a Panamá, Classic incluye una pieza de bodega y Full incluye dos. El límite se aplica por pieza. Confirma las excepciones por destino y los beneficios de tu categoría ConnectMiles.',
    fuentes: [
      {
        label: 'Copa · Artículo personal y cabina (PDF)',
        href: 'https://www.copaair.com/assets/esp-com-24-025-actualizacion-politica-equipaje-mano.pdf',
      },
      {
        label: 'Copa · Contrato de transporte (PDF)',
        href: 'https://www.copaair.com/assets/Contrato-de-Transporte-es-may-2025.pdf#page=37',
      },
    ],
  },
];

export function describirLimite([alto, ancho, fondo, kg]: Limite) {
  return [alto, ancho, fondo].join(' × ') + ' cm · ' + (kg === null ? 'solo medidas' : kg + ' kg');
}

// Centésimas para que 55,1 − 55 no produzca un exceso de 0,10000000000000142.
function exceso(valor: number, limite: number) {
  return Math.max(0, Math.round((valor - limite) * 100)) / 100;
}

function verificarPieza(m: Maleta, [alto, ancho, fondo, peso]: Limite) {
  const excesos = {
    alto: exceso(m.alto, alto),
    ancho: exceso(m.ancho, ancho),
    fondo: exceso(m.fondo, fondo),
    peso: peso === null ? null : exceso(m.peso, peso),
  };
  return { cumple: !Object.values(excesos).some(Boolean), excesos };
}

export function verificarEquipaje(m: Maleta, filtro?: Aerolinea) {
  const valores = [m.alto, m.ancho, m.fondo, m.peso];
  if (valores.some((n) => !Number.isFinite(n) || n <= 0 || n > 1000 || n !== Number(n.toFixed(2)))) {
    return null;
  }

  const lineales = exceso(m.alto + m.ancho + m.fondo, BODEGA.lineales);
  return AEROLINEAS.filter(({ slug }) => !filtro || slug === filtro).map((regla) => ({
    regla,
    bolso: verificarPieza(m, regla.bolso),
    cabina: verificarPieza(m, regla.cabina),
    bodega: (regla.slug === 'iberia' ? [15, BODEGA.peso, 32] : [BODEGA.peso]).map((kg) => {
      const peso = exceso(m.peso, kg);
      return { kg, cumple: !lineales && !peso, excesos: { lineales, peso } };
    }),
  }));
}

export function compararTarifas(base: number, adicional: number, paquete: number) {
  const separado = base + adicional;
  if ([base, adicional, paquete, separado].some((n) => !Number.isSafeInteger(n) || n < 0)) {
    return null;
  }
  return { separado, paquete, ahorroPaquete: separado - paquete };
}
