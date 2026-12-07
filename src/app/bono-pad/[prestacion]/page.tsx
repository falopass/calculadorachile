import { notFound } from 'next/navigation';
import {
  BONOS_PAD,
  BONOS_PAD_TOP,
  PAD_FUENTES,
  PAD_VIGENCIA,
  type BonoPAD,
} from '@/data/bonos-pad-fonasa';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP } from '@/lib/formatters';
import { PrestamoPAD } from '../prestamo';

export const dynamicParams = true;
export const revalidate = 86400;

type Props = { params: Promise<{ prestacion: string }> };

export function generateStaticParams() {
  return BONOS_PAD_TOP.map(({ slug }) => ({ prestacion: slug }));
}

async function buscar({ params }: Props) {
  const { prestacion } = await params;
  const bono = BONOS_PAD.find(({ slug }) => slug === prestacion);
  if (!bono) notFound();
  return bono;
}

function fichaPAD(bono: BonoPAD) {
  const tituloVisible =
    bono.codigo === '2501009' ? 'Bono PAD de parto o cesárea' : `Bono PAD de ${bono.nombre}`;
  return {
    path: `/bono-pad/${bono.slug}`,
    title: tituloVisible.length <= 60 ? tituloVisible : `Bono PAD Fonasa ${bono.codigo} · Copago`,
    tituloVisible,
    description: `Copago de ${formatCLP(bono.copago)} para ${bono.nombre}. Consulta el arancel Fonasa ${bono.codigo}, los requisitos y el simulador de préstamo.`,
    organismo: 'Fonasa',
    fuentes: PAD_FUENTES,
    vigencia: PAD_VIGENCIA,
    padres: [{ href: '/bono-pad', label: 'Bono PAD' }],
  };
}

export async function generateMetadata(props: Props) {
  return buildPageMetadata(fichaPAD(await buscar(props)));
}

export default async function PrestacionPage(props: Props) {
  const bono = await buscar(props);
  const similares = BONOS_PAD.filter(
    (otra) => otra.especialidad === bono.especialidad && otra.codigo !== bono.codigo,
  ).slice(0, 4);
  return (
    <Pagina ficha={fichaPAD(bono)}>
      <dl className="grid gap-3 sm:grid-cols-3">
        {(
          [
            ['Copago del paciente', bono.copago],
            ['Bonificación Fonasa', bono.bonificacion],
            ['Arancel total', bono.total],
          ] as const
        ).map(([label, monto]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-sm">{label}</dt>
            <dd className="text-2xl font-semibold">{formatCLP(monto)}</dd>
          </div>
        ))}
      </dl>
      <section aria-labelledby="cobertura" className="max-w-3xl">
        <h2 id="cobertura" className="mb-2 text-2xl font-semibold">
          Qué incluye y requisitos
        </h2>
        <p className="leading-relaxed">{bono.requisitos}</p>
        <p className="mt-2 leading-relaxed">{bono.alcance}</p>
      </section>
      <section aria-labelledby="cuotas" className="max-w-3xl">
        <h2 id="cuotas" className="mb-2 text-2xl font-semibold">
          Simular préstamo Fonasa y cuotas
        </h2>
        <p className="mb-3 leading-relaxed">
          Esta simulación divide el monto financiado en cuotas iguales de capital, sin reajustes. En
          la práctica, Fonasa define el plan de pago final (con requisito de aval o codeudor
          solidario según el caso) y cada cuota mensual no puede superar el 10% de tus ingresos.
        </p>
        {bono.prestamo > 0 && (
          <p className="mb-3 font-medium">
            Tope de préstamo referencial publicado para el código {bono.codigo}:{' '}
            {formatCLP(bono.prestamo)}.
          </p>
        )}
        <PrestamoPAD copago={bono.copago} tope={bono.prestamo} />
      </section>
      <section aria-labelledby="comprar" className="max-w-3xl">
        <h2 id="comprar" className="mb-2 text-2xl font-semibold">
          Cómo comprar este bono en Mi Fonasa
        </h2>
        <ol className="list-decimal space-y-2 pl-5 leading-relaxed">
          <li>
            Pide la orden y el programa médico a tu clínica o centro privado en convenio, verificando
            que figure el código <strong>{bono.codigo}</strong>.
          </li>
          <li>
            Entra a{' '}
            <a className={claseEnlace} href="https://www.fonasa.cl/">
              Mi Fonasa
            </a>{' '}
            con tu ClaveÚnica (o acude a una sucursal) y selecciona la valorización y compra de Bono
            PAD.
          </li>
          <li>
            Revisa los datos del beneficiario y el copago fijo de {formatCLP(bono.copago)}, paga el
            bono y preséntalo en la clínica el día de tu atención.
          </li>
        </ol>
      </section>
      <section aria-labelledby="faq-pad" className="max-w-3xl">
        <h2 id="faq-pad" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Aplica Copago Cero en este Bono PAD?
          </summary>
          <p className="mt-2 leading-relaxed">
            No. Copago Cero cubre atenciones gratuitas solo en la red pública (hospitales y CESFAM,
            bajo Modalidad Atención Institucional). El Bono PAD opera en clínicas privadas en
            convenio por Modalidad Libre Elección (MLE), donde siempre pagas el copago fijo de{' '}
            {formatCLP(bono.copago)}.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Puedo usar este bono si soy Fonasa tramo A?
          </summary>
          <p className="mt-2 leading-relaxed">
            No. Quienes pertenecen al tramo A se atienden sin costo en hospitales públicos con Copago
            Cero, pero no tienen acceso a bonos de Modalidad Libre Elección ni PAD. El Bono PAD es
            solo para titulares y cargas de los tramos B, C y D.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Todas las clínicas en convenio ofrecen el código {bono.codigo}?
          </summary>
          <p className="mt-2 leading-relaxed">
            No necesariamente. Cada clínica suscribe convenios para códigos específicos y maneja sus
            propios cupos. Antes de comprar el bono, confirma en el centro que el código{' '}
            {bono.codigo} esté activo y pide el programa médico.
          </p>
        </details>
      </section>
      <Tarjetas
        enlaces={[
          ...similares.map(({ slug, nombre }) => ({ href: `/bono-pad/${slug}`, label: nombre })),
          { href: '/bono-pad', label: 'Volver al catálogo PAD' },
        ]}
      />
    </Pagina>
  );
}
