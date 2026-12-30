import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP, formatCLP2, formatPercentage } from '@/lib/formatters';
import {
  PRIMER_ANIO_UTM,
  UF_UTM_REVISADO,
  ULTIMO_ANIO_UF_UTM,
  aniosUf,
  fuenteUfAnio,
  resumenUfAnio,
  type ResumenUfAnio,
} from '@/data/uf-utm-historico';
import ListaAnios from '../../utilidades/_components/ListaAnios';
import PaginaUtilidad, { hoyIsoChile } from '../../utilidades/_components/PaginaUtilidad';
import { MONTOS_UF, SEGMENTOS_UF_TOP, parseSegmentoUf, slugMontoUf } from '../_lib/segmentos';
import { fechaLargaIso, ufVigente } from '../_lib/uf-vigente';

export const revalidate = 86400;
export const dynamicParams = true;

type Params = Promise<{ segmento: string }>;

export function generateStaticParams() {
  return SEGMENTOS_UF_TOP.map((segmento) => ({ segmento }));
}

const ENLACES_UF = [
  { href: '/uf-hoy', label: 'UF hoy', description: 'Valor oficial de hoy y de mañana.' },
  { href: '/calculadoras/calculadora-uf-clp', label: 'Conversor UF a pesos', description: 'Convierte cualquier monto con la UF del día.' },
  { href: '/calculadoras/calculadora-reajuste-arriendo', label: 'Reajuste de arriendo', description: 'Calcula reajustes por UF o IPC.' },
];

export async function generateMetadata({ params }: { params: Params }) {
  const { segmento } = await params;
  const s = parseSegmentoUf(segmento);
  const path = `/uf/${segmento}`;
  if (!s) return buildPageMetadata({ path, title: 'UF', description: 'Valores de la UF.', noIndex: true });
  if (s.tipo === 'anio') {
    const r = resumenUfAnio(s.anio);
    if (!r) return buildPageMetadata({ path, title: `UF ${s.anio}`, description: `Valores de la UF ${s.anio}.`, noIndex: true });
    return buildPageMetadata({
      path,
      title: `UF ${s.anio}: valores mes a mes`,
      description: `Valor de la UF en ${s.anio}: ${formatCLP2(r.apertura)} el 1 de enero y ${formatCLP2(r.cierre)} ${r.parcial ? 'al último día publicado' : 'el 31 de diciembre'}. Tabla mensual, promedio y variación según el SII.`,
      keywords: [`uf ${s.anio}`, `valor uf ${s.anio}`, `uf diciembre ${s.anio}`, `uf enero ${s.anio}`],
    });
  }
  const uf = await ufVigente(hoyIsoChile());
  const monto = s.monto.toLocaleString('es-CL');
  const total = uf && formatCLP(Math.round(uf.valor * s.monto));
  const fecha = uf?.fecha.split('-').reverse().join('-');
  return buildPageMetadata({
    path,
    title: uf
      ? `${monto} UF a pesos chilenos: ${total} al ${fecha}`
      : `${monto} UF a pesos chilenos: cálculo y comparación anual`,
    description: uf
      ? `${monto} UF ${s.monto === 1 ? 'equivale' : 'equivalen'} a ${total} con la UF del ${fecha} (${formatCLP2(uf.valor)}). Revisa el cálculo en pesos chilenos, compara años y convierte otro monto.`
      : `Para convertir ${monto} UF a pesos chilenos, multiplica por la UF de la fecha de pago. Consulta el valor oficial en el SII y compara con años anteriores.`,
    keywords: [`${s.monto} uf a pesos`, `${s.monto} uf en pesos`, `cuanto es ${s.monto} uf`],
  });
}

function TablaAnio({ r }: { r: ResumenUfAnio }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-neutral-200">
      <table className="min-w-full text-sm">
        <caption className="sr-only">UF {r.anio} por mes</caption>
        <thead>
          <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-700">
            <th scope="col" className="px-3 py-2 font-semibold">Mes</th>
            <th scope="col" className="px-3 py-2 font-semibold">Día 1</th>
            <th scope="col" className="px-3 py-2 font-semibold">Último día</th>
            <th scope="col" className="px-3 py-2 font-semibold">Promedio</th>
          </tr>
        </thead>
        <tbody>
          {r.meses.map((m) => (
            <tr key={m.mes} className="border-b border-neutral-100">
              <td className="px-3 py-1.5 capitalize">{m.nombre}</td>
              <td className="px-3 py-1.5 tabular-nums">{formatCLP2(m.inicio)}</td>
              <td className="px-3 py-1.5 tabular-nums">
                {formatCLP2(m.fin)}
                {m.parcial ? <span className="ml-1 text-xs text-neutral-500">(día {m.dias})</span> : null}
              </td>
              <td className="px-3 py-1.5 tabular-nums">{formatCLP2(m.promedio)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function Page({ params }: { params: Params }) {
  const { segmento } = await params;
  const s = parseSegmentoUf(segmento);
  if (!s) notFound();
  const path = `/uf/${segmento}`;

  if (s.tipo === 'anio') {
    const r = resumenUfAnio(s.anio);
    if (!r) notFound();
    const ultimoMes = r.meses[r.meses.length - 1];
    const respuesta = `La UF partió ${s.anio} en ${formatCLP2(r.apertura)} (1 de enero) y ${
      r.parcial ? `llegó a ${formatCLP2(r.cierre)} el ${ultimoMes.dias} de ${ultimoMes.nombre}, último valor publicado` : `el 31 de diciembre es de ${formatCLP2(r.cierre)}`
    }: una variación de ${formatPercentage(r.variacionPct, 2)}. El promedio del año fue ${formatCLP2(r.promedio)}.`;
    const diciembre = r.meses.find((m) => m.mes === 12);
    const faqs = [
      {
        question: `¿Cómo se calcula la variación anual de la UF en ${s.anio}?`,
        answer: `Se compara el valor del 1 de enero (${formatCLP2(r.apertura)}) con ${
          r.parcial
            ? `el último día publicado (${ultimoMes.dias} de ${ultimoMes.nombre}: ${formatCLP2(r.cierre)})`
            : `el 31 de diciembre (${formatCLP2(r.cierre)})`
        }: una variación de ${formatPercentage(r.variacionPct, 2)}.${
          r.parcial ? ' Los días posteriores no se proyectan hasta conocer el próximo IPC del INE.' : ''
        }`,
      },
      ...(diciembre
        ? [{ question: `¿Cuál fue la UF al 31 de diciembre de ${s.anio}?`, answer: diciembre.parcial ? `Aún no se publica: el último valor disponible es ${formatCLP2(diciembre.fin)} (día ${diciembre.dias}).` : `La UF del 31 de diciembre de ${s.anio} es ${formatCLP2(diciembre.fin)}.` }]
        : []),
      {
        question: '¿Por qué cambia la UF todos los días?',
        answer: 'Porque el Banco Central la reajusta a diario entre el día 10 de cada mes y el 9 del mes siguiente según la variación del IPC informada por el INE. Los valores posteriores al día 9 del mes siguiente no se publican hasta conocer el próximo IPC.',
      },
    ];
    return (
      <PaginaUtilidad
        path={path}
        migas={[{ name: 'Inicio', path: '/' }, { name: 'UF hoy', path: '/uf-hoy' }, { name: `UF ${s.anio}` }]}
        eyebrow="Histórico UF"
        titulo={`UF ${s.anio}: valores mes a mes`}
        respuesta={respuesta}
        dateModified={UF_UTM_REVISADO}
        organismo="el Banco Central de Chile y el SII"
        fuentes={[fuenteUfAnio(s.anio)]}
        enlaces={[
          ...(s.anio >= PRIMER_ANIO_UTM ? [{ href: `/utm/${s.anio}`, label: `UTM ${s.anio}`, description: `Valor mensual de la UTM y UTA en ${s.anio}.` }] : []),
          ...ENLACES_UF,
        ]}
        enlacesTitulo="Más sobre UF y UTM"
        faqs={faqs}
        despues={
          <ListaAnios serie="uf" anios={aniosUf()} actual={s.anio} />
        }
      >
        {s.anio < 2027 ? (
          <aside className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
            <strong>Datos históricos de {s.anio}.</strong> Para consultar el valor diario vigente y
            las proyecciones oficiales más recientes, visita{' '}
            <Link href="/uf-hoy" className="font-semibold underline underline-offset-4">
              UF hoy
            </Link>{' '}
            o usa el{' '}
            <Link
              href="/calculadoras/calculadora-uf-clp"
              className="font-semibold underline underline-offset-4"
            >
              conversor UF a pesos
            </Link>
            .
          </aside>
        ) : null}
        <dl className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: '1 de enero', v: formatCLP2(r.apertura) },
            { k: r.parcial ? 'Último publicado' : '31 de diciembre', v: formatCLP2(r.cierre) },
            { k: 'Promedio', v: formatCLP2(r.promedio) },
            { k: 'Variación', v: formatPercentage(r.variacionPct, 2) },
          ].map((d) => (
            <div key={d.k} className="rounded-2xl bg-neutral-50 p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{d.k}</dt>
              <dd className="mt-1 text-lg font-bold tabular-nums text-neutral-900">{d.v}</dd>
            </div>
          ))}
        </dl>
        <TablaAnio r={r} />
      </PaginaUtilidad>
    );
  }

  const monto = s.monto;
  const hoy = hoyIsoChile();
  const uf = await ufVigente(hoy);
  if (!uf) notFound();
  const total = Math.round(uf.valor * monto);
  const exacto = Math.round(uf.valor * monto * 100) / 100;
  const historico: { anio: number; valor: number }[] = [];
  for (let a = ULTIMO_ANIO_UF_UTM; a >= ULTIMO_ANIO_UF_UTM - 10; a--) {
    const r = resumenUfAnio(a);
    if (r) historico.push({ anio: a, valor: r.apertura });
  }
  const montoTxt = monto.toLocaleString('es-CL');
  const usoTipico =
    monto <= 10
      ? 'Si pagas un seguro en UF, revisa en la póliza qué día se convierte la prima a pesos.'
      : monto <= 80
        ? 'Si es un arriendo, revisa si tu contrato usa la UF del primer día del mes o la del día de pago.'
        : monto < 1000
          ? 'Si es parte del pie de una vivienda, revisa qué fecha de conversión acordaste en la promesa.'
          : 'Si cotizas una vivienda, revisa qué fecha fija la escritura para convertir el precio de venta a pesos.';
  const respuesta = `${montoTxt} UF ${monto === 1 ? 'equivale' : 'equivalen'} a ${formatCLP(total)} en pesos chilenos con la UF de ${fechaLargaIso(uf.fecha)}${uf.desfasado ? ' (último dato disponible)' : ''}. Multiplica ${montoTxt} por ${formatCLP2(uf.valor)} y redondea ${formatCLP2(exacto)} al peso más cercano. ${usoTipico}`;
  const faqs = [
    {
      question: `¿Cómo se redondea el cálculo de ${montoTxt} UF a pesos?`,
      answer: `Al multiplicar ${montoTxt} por ${formatCLP2(uf.valor)} resulta ${formatCLP2(exacto)}, que redondeado al peso más cercano queda en ${formatCLP(total)}. Si un contrato suma varios ítems en UF, conviene convertir el total primero y redondear una sola vez al final.`,
    },
    {
      question: '¿Qué fecha de UF corresponde usar en un arriendo o dividendo?',
      answer: 'Depende de lo pactado en el contrato o la escritura. Algunos arriendos y seguros fijan la UF del día 1 o del día 5 del mes, mientras que otros usan la del día efectivo de pago. Revisa esa cláusula antes de transferir.',
    },
    {
      question: '¿La UF también corre los fines de semana y feriados?',
      answer: `Sí. El Banco Central publica valores diarios corridos entre el día 10 de cada mes y el día 9 del siguiente, incluidos sábados, domingos y feriados. Consulta el valor oficial en el SII si necesitas verificar una fecha puntual.`,
    },
  ];
  return (
    <PaginaUtilidad
      path={path}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'UF hoy', path: '/uf-hoy' }, { name: `${montoTxt} UF a pesos` }]}
      eyebrow="Conversión UF"
      titulo={`${montoTxt} UF a pesos chilenos: valor y comparación anual`}
      respuesta={respuesta}
      dateModified={uf.fecha.length === 10 ? uf.fecha : hoy}
      organismo="el Banco Central de Chile y el SII"
      fuentes={[uf.fuente]}
      enlaces={ENLACES_UF}
      enlacesTitulo="Más sobre UF"
      faqs={faqs}
      despues={
        <section aria-labelledby="uf-otros-montos">
          <h2 id="uf-otros-montos" className="text-2xl font-bold text-neutral-900">
            Otros montos
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {MONTOS_UF.filter((m) => m !== monto).map((m) => (
              <li key={m}>
                <Link href={`/uf/${slugMontoUf(m)}`} className="inline-flex rounded-full border border-neutral-300 px-3 py-1 text-sm text-neutral-800 hover:bg-neutral-50">
                  {m.toLocaleString('es-CL')} UF
                </Link>
              </li>
            ))}
          </ul>
        </section>
      }
    >
      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm" aria-labelledby="uf-monto-valor">
        <h2 id="uf-monto-valor" className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          {uf.desfasado ? `${montoTxt} UF (último valor publicado)` : `${montoTxt} UF hoy`}
        </h2>
        <p className="mt-1 break-words text-3xl font-bold tabular-nums text-neutral-950 sm:text-4xl">{formatCLP(total)}</p>
        <p className="mt-1 text-sm text-neutral-600">
          UF de {fechaLargaIso(uf.fecha)}: {formatCLP2(uf.valor)}
          {uf.desfasado ? ' · último valor publicado' : ''} · Consulta el valor oficial en el{' '}
          <a href={uf.fuente.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            {uf.fuente.name}
          </a>
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link
            href="/calculadoras/calculadora-uf-clp"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--color-primary-600)] px-5 font-semibold text-white hover:bg-[var(--color-primary-700)]"
          >
            Convertir otro monto
          </Link>
          <Link href="/uf-hoy" className="text-sm font-semibold text-neutral-700 underline underline-offset-4">
            Consultar UF diaria
          </Link>
          <a href="#uf-historico-monto" className="text-sm font-semibold text-[var(--color-primary-600)] underline underline-offset-4">
            Comparar con años anteriores
          </a>
        </div>
      </section>

      <section className="mt-6" aria-labelledby="uf-historico-monto">
        <h2 id="uf-historico-monto" className="scroll-mt-24 text-2xl font-bold text-neutral-900">
          {montoTxt} UF al 1 de enero de cada año
        </h2>
        <p className="mt-2 text-sm text-neutral-600">
          Compara el valor de {montoTxt} UF al inicio de cada año con el de{' '}
          {fechaLargaIso(uf.fecha)}.
        </p>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-neutral-200">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-700">
                <th scope="col" className="px-3 py-2 font-semibold">Año</th>
                <th scope="col" className="px-3 py-2 font-semibold">UF al 1 de enero</th>
                <th scope="col" className="px-3 py-2 font-semibold">{montoTxt} UF</th>
                <th scope="col" className="px-3 py-2 font-semibold">Diferencia con el valor indicado</th>
              </tr>
            </thead>
            <tbody>
              {historico.map((h) => {
                const enPesos = Math.round(h.valor * monto);
                const diferencia = total - enPesos;
                return (
                  <tr key={h.anio} className="border-b border-neutral-100">
                    <td className="px-3 py-1.5">
                      <Link href={`/uf/${h.anio}`} className="underline underline-offset-2">
                        {h.anio}
                      </Link>
                    </td>
                    <td className="px-3 py-1.5 tabular-nums">{formatCLP2(h.valor)}</td>
                    <td className="px-3 py-1.5 tabular-nums">{formatCLP(enPesos)}</td>
                    <td className="px-3 py-1.5 tabular-nums">
                      {diferencia >= 0 ? '+' : '−'}
                      {formatCLP(Math.abs(diferencia))}{' '}
                      <span className="text-neutral-500">
                        ({diferencia >= 0 ? '+' : '−'}
                        {formatPercentage(Math.abs((total / enPesos - 1) * 100), 1)})
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </PaginaUtilidad>
  );
}
