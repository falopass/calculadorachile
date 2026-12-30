import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP, formatPercentage } from '@/lib/formatters';
import { MESES_ES, UF_UTM_REVISADO, ULTIMO_ANIO_UF_UTM, UTM_ACTUALIZADA, aniosUtm, fuenteUtmAnio, resumenUtmAnio } from '@/data/uf-utm-historico';
import ListaAnios from '../../utilidades/_components/ListaAnios';
import PaginaUtilidad from '../../utilidades/_components/PaginaUtilidad';
import { fechaLarga } from '@/lib/feriados';
import { getMesData, getMesRef } from '@/lib/meses';

export const revalidate = 604800;
export const dynamicParams = true;

type Params = Promise<{ anio: string }>;

export function generateStaticParams() {
  return aniosUtm().map((anio) => ({ anio: String(anio) }));
}

function anioValido(texto: string): number | null {
  const anio = Number(texto);
  return /^\d{4}$/.test(texto) && aniosUtm().includes(anio) ? anio : null;
}

export async function generateMetadata({ params }: { params: Params }) {
  const { anio: texto } = await params;
  const anio = anioValido(texto);
  const r = anio ? resumenUtmAnio(anio) : null;
  const path = `/utm/${texto}`;
  if (!anio || !r) return buildPageMetadata({ path, title: 'UTM', description: 'Valores de la UTM.', noIndex: true });
  return buildPageMetadata({
    path,
    title: `UTM ${anio}: valor mensual y UTA`,
    description: r.parcial
      ? `UTM ${anio} por mes según el SII. Consulta el valor en pesos de la UTM y la UTA de los meses publicados y convierte montos a pesos chilenos.`
      : `Valor de la UTM ${anio} mes a mes según el SII: ${formatCLP(r.enero)} en enero${r.diciembre ? ` y ${formatCLP(r.diciembre)} en diciembre` : ''}. Incluye la UTA y la variación del año.`,
    keywords: [`utm ${anio}`, `valor utm ${anio}`, `uta ${anio}`],
  });
}

export default async function Page({ params }: { params: Params }) {
  const { anio: texto } = await params;
  const anio = anioValido(texto);
  if (!anio) notFound();
  const r = resumenUtmAnio(anio);
  if (!r) notFound();
  const ultimo = r.meses[r.meses.length - 1];
  // Cada fila enlaza a su calendario mensual (conversión de UTM, UF por día y
  // feriados) cuando existe /mes/<mes>-<año>.
  const mesSlug = (nombre: string) => {
    const slug = `${nombre}-${anio}`;
    return getMesRef(slug) ? slug : null;
  };
  const ultimoMesSlug = r.parcial ? mesSlug(ultimo.nombre) : null;
  const proximoRef = r.parcial ? getMesRef(`${MESES_ES[ultimo.mes]}-${anio}`) : undefined;
  const proximaUtm = proximoRef ? getMesData(proximoRef).utmProxima : undefined;

  const respuesta = r.parcial
    ? `En ${ultimo.nombre} de ${anio}, la UTM equivale a ${formatCLP(ultimo.utm)} y la UTA a ${formatCLP(ultimo.uta)} según el SII. La tabla muestra solo los meses publicados. Para convertir un monto a pesos chilenos, multiplica la cantidad de UTM por el valor del mes correspondiente.`
    : `La UTM de enero de ${anio} fue ${formatCLP(r.enero)}${
    r.diciembre ? ` y la de diciembre, ${formatCLP(r.diciembre)}` : ''
  }: una variación de ${formatPercentage(r.variacionPct, 2)} en el año. La UTA, que equivale a 12 UTM del mes, se usa en el impuesto anual.`;

  const faqs = [
    { question: `¿Cuánto vale la UTM en ${anio}?`, answer: respuesta },
    {
      question: '¿Cómo se reajusta la UTM?',
      answer:
        'Cada mes, según la variación del IPC del segundo mes anterior. Por ejemplo, la UTM de marzo se reajusta con el IPC de enero. La publica el SII.',
    },
    {
      question: '¿Para qué se usa la UTM?',
      answer:
        'Para multas de tránsito y municipales, patentes, tramos del impuesto de segunda categoría, retenciones y otros montos fijados por ley. La UTA (12 UTM) se usa en la declaración anual de renta.',
    },
  ];

  return (
    <PaginaUtilidad
      path={`/utm/${anio}`}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'UF hoy', path: '/uf-hoy' }, { name: `UTM ${anio}` }]}
      eyebrow="Histórico UTM"
      titulo={`UTM ${anio}: valor mes a mes`}
      respuesta={respuesta}
      dateModified={anio > ULTIMO_ANIO_UF_UTM ? UTM_ACTUALIZADA : UF_UTM_REVISADO}
      organismo="el SII"
      fuentes={[fuenteUtmAnio(anio)]}
      enlaces={[
        { href: '/utm/a-pesos', label: 'Comparar UTM a pesos por mes', description: 'Compara 1,5, 6,2 o 12,4 UTM y otros montos históricos.' },
        { href: '/calculadoras/calculadora-utm-clp', label: 'Conversor UTM de hoy', description: 'Usa el valor del mes vigente.' },
        ...(anio <= ULTIMO_ANIO_UF_UTM
          ? [{ href: `/uf/${anio}`, label: `UF ${anio}`, description: `Valores de la UF mes a mes en ${anio}.` }]
          : []),
        { href: '/utm/multas-y-partes', label: 'Multas y partes en UTM hoy', description: 'Tabla de partes por gravedad, TAG y descuento del 25%.' },
        { href: '/calculadoras/calculadora-multas-transito', label: 'Calculadora de Multas de Tránsito', description: 'Simula tu parte en UTM con reincidencia y pronto pago.' },
        { href: '/uf-hoy', label: 'UF hoy', description: 'Valor oficial de la UF de hoy y mañana.' },
      ]}
      enlacesTitulo="Más sobre UTM y UF"
      faqs={faqs}
      despues={
        <>
          <section aria-labelledby="como-usar-utm">
            <h2 id="como-usar-utm" className="text-2xl font-bold text-neutral-900">
              Cómo aplicar la UTM en multas e impuestos
            </h2>
            <p className="mt-2">
              La Unidad Tributaria Mensual (UTM) la fija mensualmente el SII y se mantiene sin cambios durante todo el mes calendario. Para pagar una multa de tránsito, una patente municipal o calcular tramos del Impuesto Único de Segunda Categoría, se usa la UTM del mes en que corresponde el pago o devengo. Los meses futuros no tienen valor oficial hasta que el SII los publica con el IPC del segundo mes anterior.
            </p>
          </section>
          <ListaAnios serie="utm" anios={aniosUtm()} actual={anio} />
        </>
      }
    >
      {anio < 2027 ? (
        <aside className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <strong>Datos históricos de {anio}.</strong> Para revisar los valores oficiales de 2027
          publicados por el SII, visita{' '}
          <Link href="/utm/2027" className="font-semibold underline underline-offset-4">
            UTM 2027
          </Link>{' '}
          o el{' '}
          <Link
            href="/calculadoras/calculadora-utm-clp"
            className="font-semibold underline underline-offset-4"
          >
            conversor UTM a pesos vigente
          </Link>
          .
        </aside>
      ) : null}
      {ultimoMesSlug ? (
        <p className="mb-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-700">
          ¿Necesitas pasar la UTM de {ultimo.nombre} de {anio} a pesos?{' '}
          <Link href={`/mes/${ultimoMesSlug}`} className="font-semibold text-[var(--color-primary-600)] underline underline-offset-4">
            Convierte la UTM de {ultimo.nombre} {anio} y revisa la UF por día
          </Link>
          .
          {proximoRef && proximaUtm ? (
            <>
              {' '}
              La de {proximoRef.nombre} sale cerca del {fechaLarga(proximaUtm.fecha)}:{' '}
              <Link href={`/mes/${proximoRef.slug}`} className="font-semibold text-[var(--color-primary-600)] underline underline-offset-4">
                mira cuánto quedaría según el IPC
              </Link>
              .
            </>
          ) : null}
        </p>
      ) : null}
      <div className="overflow-x-auto rounded-2xl border border-neutral-200">
        <table className="min-w-full text-sm">
          <caption className="sr-only">UTM y UTA {anio} por mes</caption>
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-700">
              <th scope="col" className="px-3 py-2 font-semibold">Mes</th>
              <th scope="col" className="px-3 py-2 font-semibold">UTM</th>
              <th scope="col" className="px-3 py-2 font-semibold">UTA</th>
            </tr>
          </thead>
          <tbody>
            {r.meses.map((m) => {
              const slugMes = mesSlug(m.nombre);
              return (
              <tr key={m.mes} className="border-b border-neutral-100">
                <td className="px-3 py-1.5 capitalize">
                  {slugMes ? (
                    <Link href={`/mes/${slugMes}`} className="underline underline-offset-2" title={`UTM ${m.nombre} ${anio} en pesos`}>
                      {m.nombre}
                    </Link>
                  ) : (
                    m.nombre
                  )}
                </td>
                <td className="px-3 py-1.5 font-semibold tabular-nums">{formatCLP(m.utm)}</td>
                <td className="px-3 py-1.5 tabular-nums">{formatCLP(m.uta)}</td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </PaginaUtilidad>
  );
}
