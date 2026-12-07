import type { InternalResourceLink } from '@/components/seo/InternalResourceLinks';

export const ESCALA_REVISADO = '2026-12-07';

export const ENLACES_ESCALA: InternalResourceLink[] = [
  {
    href: '/calculadoras/calculadora-escala-notas',
    label: 'Calculadora de escala de notas',
    description: 'Calcula la nota de un puntaje puntual con exigencia y notas personalizadas.',
  },
  {
    href: '/calculadoras/calculadora-promedio-notas',
    label: 'Calculadora de promedio de notas',
    description: 'Promedia notas con o sin ponderación y aproxima a la décima.',
  },
  {
    href: '/calculadoras/calculadora-nota-para-aprobar',
    label: 'Nota para aprobar',
    description: 'Cuánto necesitas en la próxima evaluación para llegar al 4,0.',
  },
  {
    href: '/calculadoras/calculadora-notas-con-porcentajes',
    label: 'Notas con porcentajes',
    description: 'Promedio ponderado cuando cada evaluación vale un porcentaje distinto.',
  },
];

/** URL canónica de la escala al 60% para un puntaje (100 puntos = «al-60»). */
export function rutaVarianteEscala(puntajeMaximo: number): string {
  return puntajeMaximo === 100 ? '/escala-de-notas/al-60' : `/escala-de-notas/${puntajeMaximo}-puntos`;
}
