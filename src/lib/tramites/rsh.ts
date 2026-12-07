export const TRAMOS_RSH = [40, 50, 60, 70, 80, 90, 100] as const;

export function estimarTramo(
  ingreso: number,
  integrantes: number,
  indice: number,
  umbrales: readonly number[],
) {
  if (
    !Number.isFinite(ingreso) ||
    ingreso < 0 ||
    !Number.isInteger(integrantes) ||
    integrantes < 1 ||
    !Number.isFinite(indice) ||
    indice < 1 ||
    umbrales.length !== 6 ||
    umbrales.some((valor, i) => !Number.isFinite(valor) || valor <= (umbrales[i - 1] ?? 0))
  ) {
    throw new Error('Ingresa un hogar válido y seis umbrales positivos en orden ascendente.');
  }
  const equivalente = ingreso / indice;
  const posicion = umbrales.findIndex((limite) => equivalente <= limite);
  return {
    perCapita: ingreso / integrantes,
    equivalente,
    tramo: TRAMOS_RSH[posicion === -1 ? 6 : posicion],
  };
}

export const BENEFICIOS_RSH = [
  {
    tope: 40,
    nombre: 'Fondo Solidario de Elección de Vivienda DS49',
    fuente:
      'https://www.chileatiende.gob.cl/fichas/37960-subsidio-para-comprar-una-vivienda-construida-de-hasta-950-uf-ds49',
  },
  {
    tope: 60,
    nombre: 'DS1 Tramo 1 (regla general)',
    fuente:
      'https://www.minvu.gob.cl/postulacion/segundo-llamado-nacional-2026-para-postular-al-subsidio-para-sectores-medios-d-s-1/',
  },
  {
    tope: 80,
    nombre: 'DS1 Tramo 2 (regla general)',
    fuente:
      'https://www.minvu.gob.cl/postulacion/segundo-llamado-nacional-2026-para-postular-al-subsidio-para-sectores-medios-d-s-1/',
  },
  {
    tope: 90,
    nombre: 'DS19 para sectores medios, sujeto a cupos',
    fuente:
      'https://www.minvu.gob.cl/beneficio/vivienda/subsidio-de-integracion-social-y-territorial-ds19/',
  },
] as const;
