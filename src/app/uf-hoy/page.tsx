import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP, formatCLP2 } from '@/lib/formatters';
import { resumenUfAnio, resumenUtmAnio } from '@/data/uf-utm-historico';
import PaginaUtilidad, { hoyIsoChile } from '../utilidades/_components/PaginaUtilidad';
import { MONTOS_UF, slugMontoUf } from '../uf/_lib/segmentos';
import { fechaLargaIso, ufManana, ufVigente } from '../uf/_lib/uf-vigente';

export const revalidate = 3600;

const PATH = '/uf-hoy';
const EQUIVALENCIAS = [1, 5, 10, 20, 30, 50, 100, 200, 500, 1000, 2000];

export async function generateMetadata() {
  const hoy = hoyIsoChile();
  const uf = await ufVigente(hoy);
  if (!uf) {
    return buildPageMetadata({ path: PATH, title: 'UF hoy en Chile', description: 'Valor de la UF en actualización con fuente oficial.', noIndex: true });
  }
  return buildPageMetadata({
    path: PATH,
    title: `${uf.desfasado ? 'Valor UF' : 'UF hoy'}: ${formatCLP2(uf.valor)} (${fechaLargaIso(uf.fecha)})`.slice(0, 60),
    description: uf.desfasado
      ? `Última UF disponible en Chile (${fechaLargaIso(uf.fecha)}): ${formatCLP2(uf.valor)}. Consulta la tabla de equivalencias en pesos y verifica el valor oficial en el SII.`
      : `Valor de la UF hoy ${fechaLargaIso(uf.fecha)}: ${formatCLP2(uf.valor)}. UF de mañana, tabla de equivalencias en pesos y valores de todo el mes según la fuente oficial.`,
    keywords: ['uf hoy', 'valor uf hoy', 'uf hoy chile', 'unidad de fomento hoy', 'uf mañana'],
    modifiedTime: `${uf.fecha.length === 10 ? uf.fecha : `${uf.fecha}-01`}T12:00:00Z`,
  });
}

export default async function Page() {
  const hoy = hoyIsoChile();
  const anio = Number(hoy.slice(0, 4));
  const uf = await ufVigente(hoy);
  const manana = uf && !uf.desfasado ? ufManana(hoy, uf.valor) : null;
  const resumen = resumenUfAnio(anio) ?? resumenUfAnio(anio - 1);
  const utm = resumenUtmAnio(anio);
  const utmMes = utm?.meses.find((m) => m.mes === Number(hoy.slice(5, 7)));

  if (!uf) {
    return (
      <PaginaUtilidad
        path={PATH}
        migas={[{ name: 'Inicio', path: '/' }, { name: 'UF hoy' }]}
        eyebrow="Indicadores"
        titulo="UF hoy en Chile"
        respuesta="El valor de la UF está en actualización. Revisa la fuente oficial del SII o del Banco Central mientras tanto."
        dateModified={hoy}
        faqs={[]}
      >
        <p className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">Sin dato vigente en este momento.</p>
      </PaginaUtilidad>
    );
  }

  const respuesta = uf.desfasado
    ? `El último valor oficial publicado de la UF (${fechaLargaIso(uf.fecha)}) es ${formatCLP2(uf.valor)}. Aún no hay dato disponible para hoy en la serie local; consulta el valor vigente en el SII.`
    : `La UF hoy, ${fechaLargaIso(uf.fecha)}, vale ${formatCLP2(uf.valor)}.${
        manana ? ` Mañana (${fechaLargaIso(manana.fecha)}) valdrá ${formatCLP2(manana.valor)}.` : ''
      }`;

  const faqs = [
    {
      question: '¿Dónde verificar el valor oficial de la UF?',
      answer: `El valor mostrado (${formatCLP2(uf.valor)}, vigencia ${fechaLargaIso(uf.fecha)}) proviene de ${uf.fuente.name}. Puedes contrastarlo directamente en la tabla anual de UF del SII. Si una fecha aún no está publicada, el sitio no la proyecta y muestra el último valor oficial con su fecha real.`,
    },
    {
      question: '¿Por qué ya se sabe el valor de la UF de mañana?',
      answer:
        'Porque la UF se reajusta cada día según el IPC del mes anterior informado por el INE. Cada día 9, el Banco Central publica los valores diarios que regirán entre el día 10 de ese mes y el día 9 del mes siguiente. Las fechas posteriores al 9 del mes siguiente aún no existen oficialmente hasta el próximo IPC.',
    },
    {
      question: '¿Cuánto son 100 UF en pesos?',
      answer: `100 UF equivalen a ${formatCLP(Math.round(uf.valor * 100))}, con la UF de ${fechaLargaIso(uf.fecha)} (${formatCLP2(uf.valor)}).`,
    },
    {
      question: '¿En qué se usa la UF?',
      answer:
        'En créditos hipotecarios, arriendos reajustables, planes de isapre, seguros, contribuciones y depósitos reajustables. Mantiene el poder adquisitivo porque se ajusta por la inflación.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'UF hoy' }]}
      eyebrow="Indicadores"
      titulo="UF hoy en Chile"
      respuesta={respuesta}
      dateModified={uf.fecha.length === 10 ? uf.fecha : hoy}
      organismo="el Banco Central de Chile y el SII"
      fuentes={[uf.fuente]}
      enlaces={[
        { href: '/calculadoras/calculadora-uf-clp', label: 'Conversor UF a pesos', description: 'Convierte cualquier monto entre UF y pesos con la UF del día.' },
        { href: `/uf/${resumen?.anio ?? anio}`, label: `UF ${resumen?.anio ?? anio} mes a mes`, description: 'Valores de inicio, cierre y promedio de cada mes.' },
        { href: `/utm/${anio}`, label: `UTM ${anio}`, description: 'Valor de la UTM y UTA de cada mes del año.' },
        { href: '/calculadoras/calculadora-credito-hipotecario', label: 'Simulador hipotecario', description: 'Dividendo en UF y pesos según tasa y plazo.' },
      ]}
      enlacesTitulo="Herramientas con UF"
      faqs={faqs}
      despues={
        <>
          <section aria-labelledby="como-leer-uf">
            <h2 id="como-leer-uf" className="text-2xl font-bold text-neutral-900">
              Cómo leer la UF en contratos de arriendo, dividendos y seguros
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong>Fecha de conversión pactada:</strong> en arriendos, seguros y planes de salud, el contrato indica qué UF se aplica (la del día efectivo de pago, la del día 1 o la del día 5 de cada mes).
              </li>
              <li>
                <strong>Calendario de publicación (10 al 9):</strong> el Banco Central fija la tabla diaria desde el 10 de cada mes hasta el 9 del siguiente según el último IPC del INE. No existen valores oficiales para días posteriores mientras no se publique el IPC siguiente.
              </li>
              <li>
                <strong>UF vs. UTM:</strong> la UF cambia todos los días y se usa en contratos y créditos; la UTM la fija el SII una vez al mes para multas, impuestos y patentes.
              </li>
            </ul>
          </section>
          {resumen ? (
            <section aria-labelledby="uf-meses">
              <h2 id="uf-meses" className="text-2xl font-bold text-neutral-900">
                UF {resumen.anio} mes a mes
              </h2>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-neutral-200">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-700">
                      <th scope="col" className="px-3 py-2 font-semibold">Mes</th>
                      <th scope="col" className="px-3 py-2 font-semibold">Día 1</th>
                      <th scope="col" className="px-3 py-2 font-semibold">Último día publicado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resumen.meses.map((m) => (
                      <tr key={m.mes} className="border-b border-neutral-100">
                        <td className="px-3 py-1.5 capitalize">{m.nombre}</td>
                        <td className="px-3 py-1.5 tabular-nums">{formatCLP2(m.inicio)}</td>
                        <td className="px-3 py-1.5 tabular-nums">
                          {formatCLP2(m.fin)}
                          {m.parcial ? <span className="ml-1 text-xs text-neutral-500">(al día {m.dias})</span> : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-sm">
                <Link href={`/uf/${resumen.anio}`} className="font-semibold text-[var(--color-primary-600)] underline underline-offset-4">
                  Ver promedios y variación de {resumen.anio}
                </Link>
              </p>
            </section>
          ) : null}
          <section aria-labelledby="uf-montos">
            <h2 id="uf-montos" className="text-2xl font-bold text-neutral-900">
              Montos frecuentes en UF
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {MONTOS_UF.map((m) => (
                <li key={m}>
                  <Link href={`/uf/${slugMontoUf(m)}`} className="inline-flex rounded-full border border-neutral-300 px-3 py-1 text-sm text-neutral-800 hover:bg-neutral-50">
                    {m.toLocaleString('es-CL')} UF
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      }
    >
      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm" aria-labelledby="uf-valor">
        <h2 id="uf-valor" className="sr-only">
          Valor de la UF
        </h2>
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
              {uf.desfasado ? 'Última UF disponible' : 'UF hoy'}
            </p>
            <p className="mt-1 text-4xl font-bold tabular-nums text-neutral-950">{formatCLP2(uf.valor)}</p>
            <p className="text-sm text-neutral-600">{fechaLargaIso(uf.fecha)}</p>
            {uf.desfasado ? <p className="mt-1 text-xs text-amber-800">Último valor disponible; puede no ser el de hoy.</p> : null}
          </div>
          {manana ? (
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">UF mañana</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900">{formatCLP2(manana.valor)}</p>
              <p className="text-sm text-neutral-600">
                {fechaLargaIso(manana.fecha)}
                {typeof manana.variacionCLP === 'number' ? ` · ${manana.variacionCLP >= 0 ? '+' : ''}${manana.variacionCLP.toLocaleString('es-CL')}` : ''}
              </p>
            </div>
          ) : null}
          {utmMes ? (
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">UTM del mes</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900">{formatCLP(utmMes.utm)}</p>
              <p className="text-sm capitalize text-neutral-600">
                {utmMes.nombre} {anio}
              </p>
            </div>
          ) : null}
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <caption className="text-left font-semibold text-neutral-900">Equivalencias con la UF de {fechaLargaIso(uf.fecha)}</caption>
            <thead>
              <tr className="border-b border-neutral-200 text-left text-neutral-700">
                <th scope="col" className="px-3 py-2 font-semibold">UF</th>
                <th scope="col" className="px-3 py-2 font-semibold">Pesos chilenos</th>
              </tr>
            </thead>
            <tbody>
              {EQUIVALENCIAS.map((n) => (
                <tr key={n} className="border-b border-neutral-100">
                  <th scope="row" className="px-3 py-1.5 text-left font-normal tabular-nums">
                    <Link href={`/uf/${slugMontoUf(n)}`} className="underline underline-offset-4">
                      {n.toLocaleString('es-CL')} UF a pesos
                    </Link>
                  </th>
                  <td className="px-3 py-1.5 font-semibold tabular-nums">{formatCLP(Math.round(n * uf.valor))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </PaginaUtilidad>
  );
}
