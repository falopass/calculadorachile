import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  DECRETO_67_URL,
  EXIGENCIAS_VARIANTE,
  PUNTAJES_VARIANTE,
  calculateEscalaNotas,
} from '@/lib/calculations/escala-notas-programatica';
import PaginaUtilidad from '../utilidades/_components/PaginaUtilidad';
import EscalaNotasCliente from './EscalaNotasCliente';
import { ENLACES_ESCALA, ESCALA_REVISADO, rutaVarianteEscala } from './enlaces';

const PATH = '/escala-de-notas';
const TITULO = 'Escala de notas de 1,0 a 7,0';
const RESPUESTA =
  'Elige el puntaje máximo y la exigencia para obtener la tabla completa de puntaje a nota. Con exigencia de 60%, el 4,0 se alcanza con el 60% del puntaje: en una prueba de 50 puntos, con 30 puntos.';

export const metadata = buildPageMetadata({
  path: PATH,
  // Bonus CTR 2026-12 (Bing 28d: «escala de notas 60%» 1.142 imp, CTR 0,18 %, pos. 7).
  title: 'Escala de notas 60%: tabla de puntaje a nota (1,0 a 7,0)',
  description:
    'Genera la escala de notas de 1,0 a 7,0 con cualquier puntaje y exigencia (50%, 60%, 70%). Tabla completa, puntaje para el 4,0 y descarga en Excel.',
  keywords: ['escala de notas', 'escala de notas 60%', 'tabla de notas', 'puntaje a nota', 'escala de notas chile'],
});

export default function Page() {
  const ejemplo = calculateEscalaNotas({ puntajeMaximo: 50, exigencia: 60 });
  const nota35 = ejemplo.filas.find((f) => f.puntaje === 35)?.nota ?? 0;
  const faqs = [
    {
      question: '¿Cómo se calcula la escala de notas al 60%?',
      answer:
        'Bajo el puntaje de aprobación (60% del máximo) la nota sube en línea recta de 1,0 a 4,0; sobre ese puntaje, sube de 4,0 a 7,0. La nota se aproxima a la décima: 0,05 o más sube.',
    },
    {
      question: '¿Qué nota es 35 de 50 puntos al 60%?',
      answer: `Es un ${nota35.toLocaleString('es-CL', { minimumFractionDigits: 1 })}. El 4,0 está en 30 puntos y cada punto adicional suma 0,15 a la nota hasta llegar a 7,0 con 50 puntos.`,
    },
    {
      question: '¿Qué dice la normativa sobre la exigencia?',
      answer:
        'El Decreto 67 de 2018 del Mineduc fija la escala de 1,0 a 7,0 con 4,0 como nota mínima de aprobación, pero no fija la exigencia: cada establecimiento la define en su reglamento de evaluación. La más usada es 60%.',
    },
    {
      question: '¿Se puede usar para universidad o PAES?',
      answer:
        'Sirve para cualquier evaluación con escala de 1,0 a 7,0 y aprobación lineal. Algunas universidades usan exigencias de 50% o 70%; ajústala en la herramienta. No aplica al puntaje PAES, que usa otra escala.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Escala de notas' }]}
      eyebrow="Educación"
      titulo={TITULO}
      respuesta={RESPUESTA}
      dateModified={ESCALA_REVISADO}
      organismo="tu establecimiento educacional y su reglamento de evaluación"
      fuentes={[{ name: 'Decreto 67 de 2018, Mineduc: normas mínimas de evaluación (BCN)', url: DECRETO_67_URL }]}
      enlaces={ENLACES_ESCALA}
      enlacesTitulo="Calculadoras de notas"
      faqs={faqs}
      despues={
        <>
          <section aria-labelledby="cuando-usar-exigencia">
            <h2 id="cuando-usar-exigencia" className="text-2xl font-bold text-neutral-900">
              ¿Qué exigencia usar: 50%, 60% o 70%?
            </h2>
            <p className="mt-2">
              En Chile, el <strong>Decreto 67 de 2018 del Mineduc</strong> fija la escala de 1,0 a 7,0 con 4,0 como nota mínima de aprobación, pero deja que cada colegio o universidad defina su porcentaje de exigencia en el reglamento interno:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong>60% de exigencia:</strong> es el estándar más habitual en educación básica y media, y también en la mayoría de los ramos universitarios.
              </li>
              <li>
                <strong>50% de exigencia:</strong> suele aplicarse en pruebas de alta dificultad, controles diagnósticos o cursos universitarios donde aprobar la mitad del temario acredita el mínimo esperado.
              </li>
              <li>
                <strong>70% o 75% de exigencia:</strong> frecuente en evaluaciones prácticas, ramos de salud, controles de lectura o colegios con mayor exigencia mínima.
              </li>
            </ul>
            <p className="mt-3 text-sm text-neutral-600">
              Nota sobre aproximación: esta tabla aproxima a la décima (3,95 sube a 4,0). Confirma en tu reglamento si tu institución aproxima o trunca las décimas.
            </p>
          </section>
          <section aria-labelledby="escalas-frecuentes">
            <h2 id="escalas-frecuentes" className="text-2xl font-bold text-neutral-900">
              Escalas listas
            </h2>
            <p className="mt-2">Tablas ya calculadas para las exigencias y puntajes más usados en colegios y universidades.</p>
            <h3 className="mt-5 font-semibold text-neutral-900">Por exigencia (prueba de 100 puntos)</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {EXIGENCIAS_VARIANTE.map((e) => (
                <li key={e}>
                  <Link href={`/escala-de-notas/al-${e}`} className="inline-flex rounded-full border border-neutral-300 px-4 py-1.5 text-sm font-semibold text-neutral-800 hover:bg-neutral-50">
                    Al {e}%
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="mt-5 font-semibold text-neutral-900">Por puntaje máximo (exigencia 60%)</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {PUNTAJES_VARIANTE.map((p) => (
                <li key={p}>
                  <Link href={rutaVarianteEscala(p)} className="inline-flex rounded-full border border-neutral-300 px-3 py-1 text-sm text-neutral-800 hover:bg-neutral-50">
                    {p} puntos
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      }
    >
      <EscalaNotasCliente puntajeMaximoInicial={50} exigenciaInicial={60} />
    </PaginaUtilidad>
  );
}
