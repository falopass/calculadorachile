import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  DECRETO_67_URL,
  EXIGENCIAS_VARIANTE,
  PUNTAJES_VARIANTE,
  VARIANTES_ESCALA_TOP,
  calculateEscalaNotas,
  parseVarianteEscala,
} from '@/lib/calculations/escala-notas-programatica';
import PaginaUtilidad from '../../utilidades/_components/PaginaUtilidad';
import EscalaNotasCliente from '../EscalaNotasCliente';
import { ENLACES_ESCALA, ESCALA_REVISADO, rutaVarianteEscala } from '../enlaces';

export const revalidate = 604800;
export const dynamicParams = true;

type Params = Promise<{ variante: string }>;

export function generateStaticParams() {
  return VARIANTES_ESCALA_TOP.filter((variante) => !canonicaDe(variante)).map((variante) => ({ variante }));
}

const puntos = (n: number) => n.toLocaleString('es-CL', { maximumFractionDigits: 2 });
const nota1 = (n: number) => n.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/**
 * «al-60-40-puntos» es la misma tabla que «40-puntos» y «100-puntos» la misma
 * que «al-60»: se consolidan en una sola URL para no duplicar contenido.
 */
function canonicaDe(slug: string): string | null {
  if (slug === '100-puntos' || slug === 'al-60-100-puntos') return 'al-60';
  const m = /^al-60-(\d{2,3})-puntos$/.exec(slug);
  return m ? `${m[1]}-puntos` : null;
}

export async function generateMetadata({ params }: { params: Params }) {
  const { variante } = await params;
  const v = parseVarianteEscala(variante);
  if (!v || canonicaDe(variante)) {
    return buildPageMetadata({ path: `/escala-de-notas/${variante}`, title: 'Escala de notas', description: 'Escala de notas de 1,0 a 7,0.', noIndex: true });
  }
  const r = calculateEscalaNotas({ puntajeMaximo: v.puntajeMaximo, exigencia: v.exigencia });
  const titulo = variante.startsWith('al-') ? `Escala de notas al ${v.exigencia}% de exigencia` : `Escala de notas de ${v.puntajeMaximo} puntos al 60%`;
  return buildPageMetadata({
    path: `/escala-de-notas/${variante}`,
    title: titulo,
    description: `Tabla de notas de 1,0 a 7,0 para ${v.puntajeMaximo} puntos con ${v.exigencia}% de exigencia: el 4,0 se obtiene con ${puntos(r.puntajeAprobacion)} puntos. Tabla completa y descarga en Excel.`,
    keywords: [`escala de notas ${v.puntajeMaximo} puntos`, `escala de notas ${v.exigencia}%`, 'tabla de notas', 'escala de notas chile'],
  });
}

export default async function Page({ params }: { params: Params }) {
  const { variante } = await params;
  const canonica = canonicaDe(variante);
  if (canonica && parseVarianteEscala(variante)) permanentRedirect(`/escala-de-notas/${canonica}`);
  const v = parseVarianteEscala(variante);
  if (!v) notFound();

  const r = calculateEscalaNotas({ puntajeMaximo: v.puntajeMaximo, exigencia: v.exigencia });
  const porExigencia = variante.startsWith('al-');
  const titulo = porExigencia ? `Escala de notas al ${v.exigencia}%` : `Escala de notas de ${v.puntajeMaximo} puntos`;
  const mitad = r.filas.find((f) => f.puntaje === Math.round(v.puntajeMaximo / 2));
  const respuesta = `Con ${v.puntajeMaximo} puntos y ${v.exigencia}% de exigencia, el 4,0 se obtiene con ${puntos(r.puntajeAprobacion)} puntos${
    mitad ? `; con ${puntos(mitad.puntaje)} puntos la nota es ${nota1(mitad.nota)}` : ''
  } y el 7,0 se alcanza con los ${v.puntajeMaximo} puntos.`;

  const otrasExigencias = EXIGENCIAS_VARIANTE.filter((e) => e !== v.exigencia).map((e) => ({
    e,
    aprobacion: calculateEscalaNotas({ puntajeMaximo: v.puntajeMaximo, exigencia: e }).puntajeAprobacion,
  }));
  const tablaAprobacion = PUNTAJES_VARIANTE.filter((p) => p % 10 === 0 || p === 25).map((p) => ({
    p,
    aprobacion: calculateEscalaNotas({ puntajeMaximo: p, exigencia: v.exigencia }).puntajeAprobacion,
  }));

  const faqs = [
    {
      question: `¿Con cuántos puntos se aprueba una prueba de ${v.puntajeMaximo} puntos al ${v.exigencia}%?`,
      answer:
        r.puntajeMinimoAprobatorio < r.puntajeAprobacion
          ? `El corte exacto del 4,0 es ${puntos(r.puntajeAprobacion)} puntos. Como la nota se aproxima a la décima (3,95 sube a 4,0), el primer puntaje entero que aprueba en la tabla es ${puntos(r.puntajeMinimoAprobatorio)}.`
          : `Con ${puntos(r.puntajeAprobacion)} puntos se obtiene exactamente un 4,0. En la tabla, el primer puntaje entero con nota 4,0 o superior es ${puntos(r.puntajeMinimoAprobatorio)}.`,
    },
    {
      question: '¿Cómo se redondea la nota?',
      answer: 'Se aproxima a la décima: 3,95 sube a 4,0 y 3,94 queda en 3,9. Revisa el reglamento de evaluación de tu colegio, porque algunos truncan en vez de aproximar.',
    },
    {
      question: '¿La exigencia la fija el Mineduc?',
      answer:
        'No. El Decreto 67 de 2018 fija la escala de 1,0 a 7,0 y el 4,0 como nota mínima de aprobación; la exigencia la define cada establecimiento en su reglamento de evaluación.',
    },
  ];

  return (
    <PaginaUtilidad
      path={`/escala-de-notas/${variante}`}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Escala de notas', path: '/escala-de-notas' }, { name: titulo }]}
      eyebrow="Escala de notas"
      titulo={titulo}
      respuesta={respuesta}
      dateModified={ESCALA_REVISADO}
      organismo="tu establecimiento educacional y su reglamento de evaluación"
      fuentes={[{ name: 'Decreto 67 de 2018, Mineduc: normas mínimas de evaluación (BCN)', url: DECRETO_67_URL }]}
      enlaces={[{ href: '/escala-de-notas', label: 'Escala de notas personalizada', description: 'Elige cualquier puntaje máximo, exigencia y notas.' }, ...ENLACES_ESCALA]}
      enlacesTitulo="Más herramientas de notas"
      faqs={faqs}
      despues={
        <>
          <section aria-labelledby="otras-exigencias">
            <h2 id="otras-exigencias" className="text-2xl font-bold text-neutral-900">
              Puntaje para el 4,0 con otras exigencias ({v.puntajeMaximo} puntos)
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-3">
              {otrasExigencias.map((o) => (
                <li key={o.e} className="rounded-2xl bg-neutral-50 px-4 py-3">
                  <span className="font-semibold text-neutral-900">Al {o.e}%:</span> {puntos(o.aprobacion)} puntos
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="tabla-aprobacion">
            <h2 id="tabla-aprobacion" className="text-2xl font-bold text-neutral-900">
              Puntaje para el 4,0 al {v.exigencia}% según el puntaje total
            </h2>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-neutral-200">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50">
                    <th scope="col" className="px-3 py-2 text-left font-semibold text-neutral-700">
                      Puntaje total
                    </th>
                    <th scope="col" className="px-3 py-2 text-left font-semibold text-neutral-700">
                      Puntos para el 4,0
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tablaAprobacion.map((t) => (
                    <tr key={t.p} className="border-b border-neutral-100">
                      <td className="px-3 py-1.5 tabular-nums">
                        {v.exigencia === 60 ? (
                          <Link href={rutaVarianteEscala(t.p)} className="underline underline-offset-2">
                            {t.p} puntos
                          </Link>
                        ) : (
                          `${t.p} puntos`
                        )}
                      </td>
                      <td className="px-3 py-1.5 tabular-nums">{puntos(t.aprobacion)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      }
    >
      <EscalaNotasCliente key={variante} puntajeMaximoInicial={v.puntajeMaximo} exigenciaInicial={v.exigencia} />
    </PaginaUtilidad>
  );
}
