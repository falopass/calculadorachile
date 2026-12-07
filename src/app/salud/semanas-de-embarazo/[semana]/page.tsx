import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import {
  CHILE_CRECE_PRENATAL,
  DESARROLLO_PRENATAL,
  GUIA_PRENATAL,
  SEMANAS_EMBARAZO,
  SEMANAS_PREGENERADAS,
} from '@/data/semanas-embarazo';
import { FICHAS_SALUD, SALUD } from '../../fichas';

export const dynamicParams = true;
export const revalidate = 604800;

type Props = { params: Promise<{ semana: string }> };
const pathSemana = (semana: number) => `/salud/semanas-de-embarazo/${semana}`;

export function generateStaticParams() {
  return SEMANAS_PREGENERADAS.map((semana) => ({ semana: String(semana) }));
}

async function encontrar({ params }: Props) {
  const { semana: slug } = await params;
  const semana = SEMANAS_EMBARAZO.find((item) => String(item.semana) === slug);
  if (!semana) notFound();
  return semana;
}

export async function generateMetadata(props: Props) {
  const { semana, desarrollo } = await encontrar(props);
  return buildPageMetadata({
    path: pathSemana(semana),
    title: `Semana ${semana} de embarazo`,
    description: desarrollo,
  });
}

export default async function SemanaPage(props: Props) {
  const { semana, desarrollo, control } = await encontrar(props);
  const trimestre = semana <= 13 ? 'Primer trimestre' : semana <= 27 ? 'Segundo trimestre' : 'Tercer trimestre';
  return (
    <Pagina
      ficha={{
        path: pathSemana(semana),
        title: `Semana ${semana} de embarazo`,
        description: desarrollo,
        vigencia: `${trimestre} · Semana ${semana} de 40`,
        organismo: 'un equipo de salud, según las orientaciones del MINSAL',
        padres: [SALUD],
        fuentes: [GUIA_PRENATAL, CHILE_CRECE_PRENATAL, DESARROLLO_PRENATAL],
      }}
    >
      <section aria-labelledby="control" className="max-w-3xl">
        <h2 id="control" className="mb-2 text-2xl font-semibold">
          Control prenatal en Chile
        </h2>
        <p className="leading-relaxed">{control}</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          Cada embarazo avanza a su propio ritmo. Ante síntomas de alarma —como sangrado vaginal,
          pérdida de líquido, dolor abdominal intenso, fiebre o disminución marcada de movimientos
          fetales en etapas avanzadas— acude a urgencia obstétrica o consulta de inmediato con tu
          matrona o médico.
        </p>
      </section>
      <Tarjetas
        enlaces={[
          ...(semana > 1
            ? [{ href: pathSemana(semana - 1), label: `Anterior · Semana ${semana - 1}` }]
            : []),
          ...(semana < 40
            ? [{ href: pathSemana(semana + 1), label: `Siguiente · Semana ${semana + 1}` }]
            : []),
          { href: FICHAS_SALUD.embarazo.path, label: 'Calcular mi semana de embarazo' },
          ...(semana >= 24 ? [{ href: '/bono-pad/parto', label: 'Ver Bono PAD de parto o cesárea' }] : []),
        ]}
      />
    </Pagina>
  );
}
