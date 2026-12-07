import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { fichaMes, MESES_ZODIACO, NOMBRE_MESES } from '@/lib/astrologia/zodiaco';
import AstrologiaPage from '../../AstrologiaPage';

export const dynamicParams = false;
export function generateStaticParams() {
  return MESES_ZODIACO.map((mes) => ({ mes }));
}

type Props = { params: Promise<{ mes: string }> };

async function obtenerFicha(params: Props['params']) {
  const { mes } = await params;
  const ficha = fichaMes(mes);
  if (!ficha) notFound();
  return {
    ficha,
    info: {
      path: '/astrologia/signo-zodiacal/' + mes,
      title: 'Signos zodiacales de ' + mes,
      description: 'En ' + mes + ' los signos solares del calendario tradicional son ' + ficha.primero.nombre + ' y ' + ficha.segundo.nombre + '. El cambio orientativo ocurre el día ' + ficha.cambio + '.',
    },
  };
}

export async function generateMetadata({ params }: Props) {
  return buildPageMetadata((await obtenerFicha(params)).info);
}

export default async function FichaMes({ params }: Props) {
  const { ficha, info } = await obtenerFicha(params);
  return (
    <AstrologiaPage {...info}>
      <div className="grid gap-4 sm:grid-cols-2">
        {[ficha.primero, ficha.segundo].map((signo) => (
          <section key={signo.nombre} className="rounded-xl border border-violet-100 bg-violet-50 p-5">
            <h2 className="text-xl font-bold"><span aria-hidden="true">{signo.glifo} </span>{signo.nombre}</h2>
            <p className="mt-2 text-sm font-semibold text-violet-900">{signo.inicio} al {signo.fin} · {signo.elemento} · {signo.modalidad}</p>
            <p className="mt-2 leading-6 text-neutral-700">{signo.lectura}</p>
          </section>
        ))}
      </div>
      <p className="mt-5 leading-7 text-neutral-700">Las fechas son aproximadas. Si naciste cerca del cambio de signo, consulta la <Link className="font-semibold text-primary underline underline-offset-4" href="/astrologia/carta-astral">carta astral</Link> para estimar la posición del Sol con tu hora y ciudad.</p>
      <nav className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label="Signos de otros meses">
        {MESES_ZODIACO.map((mes, i) => NOMBRE_MESES[i] === ficha.mes ? null : (
          <Link key={mes} href={'/astrologia/signo-zodiacal/' + mes} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4">{NOMBRE_MESES[i]}</Link>
        ))}
      </nav>
    </AstrologiaPage>
  );
}
