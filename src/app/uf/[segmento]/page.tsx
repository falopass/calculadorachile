import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP, formatCLP2, formatPercentage } from '@/lib/formatters';
import {
  PRIMER_ANIO_UF,
  PRIMER_ANIO_UTM,
  UF_UTM_REVISADO,
  ULTIMO_ANIO_UF_UTM,
  fuenteUfAnio,
  resumenUfAnio,
  type ResumenUfAnio,
} from '@/data/uf-utm-historico';
import PaginaUtilidad, { hoyIsoChile } from '../../utilidades/_components/PaginaUtilidad';
import { MONTOS_UF, SEGMENTOS_UF_TOP, parseSegmentoUf, slugMontoUf } from '../_lib/segmentos';
import { fechaLargaIso, ufVigente } from '../_lib/uf-vigente';

export const revalidate = 86400;
export const dynamicParams = true;

type Params = Promise<{ segmento: string }>;

export function generateStaticParams() {
  return SEGMENTOS_UF_TOP.map((segmento) => ({ segmento }));
}

/**
 * Piloto CTR 2026-12: montos con title propio, la tabla anual junto al valor
 * y «Convertir otro monto» destacado. El resto de los montos no cambia.
 */
const PILOTO_MONTOS_UF: Partial<Record<number, { seoTitle: string; h1: string }>> = {
  30: {
    seoTitle: '30 UF a pesos chilenos hoy | Valor y comparación anual',
    h1: '30 UF a pesos chilenos hoy: valor y comparación anual',
  },
};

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
  const valor = uf ? ` = ${formatCLP(Math.round(uf.valor * s.monto))}` : '';
  return buildPageMetadata({
    path,
    title:
      PILOTO_MONTOS_UF[s.monto]?.seoTitle ??
      `${s.monto.toLocaleString('es-CL')} UF a pesos chilenos${valor}`.slice(0, 60),
    // Bonus CTR 2026-12 (GSC 28d: «15 uf» 220 imp, «cuanto es 15 uf» 47, pos. ~8): la cifra
    // en pesos responde en la meta; sin UF vigente se mantiene la versión sin monto.
    description: uf
      ? uf.desfasado
        ? `${s.monto.toLocaleString('es-CL')} UF equivalen a ${formatCLP(Math.round(uf.valor * s.monto))} con el último valor publicado (${fechaLargaIso(uf.fecha)}). Compara fechas y convierte otro monto.`
        : `${s.monto.toLocaleString('es-CL')} UF son ${formatCLP(Math.round(uf.valor * s.monto))} hoy (${fechaLargaIso(uf.fecha)}), con la UF oficial del día. Convierte otro monto y revisa su evolución.`
      : `Cuánto son ${s.monto.toLocaleString('es-CL')} UF en pesos chilenos hoy, con la UF oficial del día y su evolución en los últimos años.`,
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
    const anterior = s.anio > PRIMER_ANIO_UF ? s.anio - 1 : null;
    const siguiente = s.anio < ULTIMO_ANIO_UF_UTM ? s.anio + 1 : null;
    const ultimoMes = r.meses[r.meses.length - 1];
    const respuesta = `La UF partió ${s.anio} en ${formatCLP2(r.apertura)} (1 de enero) y ${
      r.parcial ? `llegó a ${formatCLP2(r.cierre)} el ${ultimoMes.dias} de ${ultimoMes.nombre}, último valor publicado` : `cerró en ${formatCLP2(r.cierre)} el 31 de diciembre`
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
        ? [{ question: `¿Cuál fue la UF al 31 de diciembre de ${s.anio}?`, answer: diciembre.parcial ? `Aún no se publica: el último valor disponible es ${formatCLP2(diciembre.fin)} (día ${diciembre.dias}).` : `La UF del 31 de diciembre de ${s.anio} fue ${formatCLP2(diciembre.fin)}.` }]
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
          <nav aria-label="Otros años" className="flex flex-wrap gap-3 text-sm">
            {anterior ? (
              <Link href={`/uf/${anterior}`} className="rounded-full border border-neutral-300 px-4 py-1.5 font-semibold text-neutral-800 hover:bg-neutral-50">
                ← UF {anterior}
              </Link>
            ) : null}
            {siguiente ? (
              <Link href={`/uf/${siguiente}`} className="rounded-full border border-neutral-300 px-4 py-1.5 font-semibold text-neutral-800 hover:bg-neutral-50">
                UF {siguiente} →
              </Link>
            ) : null}
          </nav>
        }
      >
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
      ? 'Si calculas un seguro, cuota o cobro pactado en UF, revisa primero qué fecha de conversión indica tu contrato.'
      : monto <= 80
        ? 'Si calculas un arriendo, colegiatura o plan de isapre, confirma en tu contrato si se usa la UF del día 1, del día 5 o la del día de pago.'
        : 'Para un pie, reserva, propiedad o dividendo hipotecario, revisa la fecha de conversión fijada en la promesa o escritura; pocos días mueven varios miles de pesos.';
  const respuesta = uf.desfasado
    ? `Con la última UF publicada (${fechaLargaIso(uf.fecha)}), ${montoTxt} UF equivalen a ${formatCLP(total)} en pesos chilenos. Multiplica ${montoTxt} por ${formatCLP2(uf.valor)} y redondea ${formatCLP2(exacto)} al peso más cercano. ${usoTipico}`
    : `El ${fechaLargaIso(uf.fecha)}, ${montoTxt} UF equivalen a ${formatCLP(total)} en pesos chilenos. Multiplica ${montoTxt} por ${formatCLP2(uf.valor)} y redondea ${formatCLP2(exacto)} al peso más cercano. ${usoTipico}`;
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
  const piloto = PILOTO_MONTOS_UF[monto];
  if (piloto) {
    return (
      <PaginaUtilidad
        path={path}
        migas={[{ name: 'Inicio', path: '/' }, { name: 'UF hoy', path: '/uf-hoy' }, { name: `${montoTxt} UF a pesos` }]}
        eyebrow="Conversión UF"
        titulo={piloto.h1}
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
          <p className="mt-1 text-4xl font-bold tabular-nums text-neutral-950">{formatCLP(total)}</p>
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
            <a href="#uf-historico-monto" className="text-sm font-semibold text-[var(--color-primary-600)] underline underline-offset-4">
              Comparar con años anteriores
            </a>
          </div>
        </section>

        <section className="mt-6" aria-labelledby="uf-historico-monto">
          <h2 id="uf-historico-monto" className="scroll-mt-24 text-2xl font-bold text-neutral-900">
            {montoTxt} UF hoy y al 1 de enero de cada año
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            Cuánto valían {montoTxt} UF en pesos el 1 de enero de cada año y cuánto más cuestan hoy con la UF de{' '}
            {fechaLargaIso(uf.fecha)}.
          </p>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-neutral-200">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-700">
                  <th scope="col" className="px-3 py-2 font-semibold">Año</th>
                  <th scope="col" className="px-3 py-2 font-semibold">UF al 1 de enero</th>
                  <th scope="col" className="px-3 py-2 font-semibold">{montoTxt} UF</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Diferencia con hoy</th>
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

  return (
    <PaginaUtilidad
      path={path}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'UF hoy', path: '/uf-hoy' }, { name: `${montoTxt} UF a pesos` }]}
      eyebrow="Conversión UF"
      titulo={`${montoTxt} UF a pesos chilenos`}
      respuesta={respuesta}
      dateModified={uf.fecha.length === 10 ? uf.fecha : hoy}
      organismo="el Banco Central de Chile y el SII"
      fuentes={[uf.fuente]}
      enlaces={ENLACES_UF}
      enlacesTitulo="Más sobre UF"
      faqs={faqs}
      despues={
        <>
          <section aria-labelledby="uf-historico-monto">
            <h2 id="uf-historico-monto" className="text-2xl font-bold text-neutral-900">
              {montoTxt} UF en pesos al 1 de enero de cada año
            </h2>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-neutral-200">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-700">
                    <th scope="col" className="px-3 py-2 font-semibold">Año</th>
                    <th scope="col" className="px-3 py-2 font-semibold">UF al 1 de enero</th>
                    <th scope="col" className="px-3 py-2 font-semibold">{montoTxt} UF</th>
                  </tr>
                </thead>
                <tbody>
                  {historico.map((h) => (
                    <tr key={h.anio} className="border-b border-neutral-100">
                      <td className="px-3 py-1.5">
                        <Link href={`/uf/${h.anio}`} className="underline underline-offset-2">
                          {h.anio}
                        </Link>
                      </td>
                      <td className="px-3 py-1.5 tabular-nums">{formatCLP2(h.valor)}</td>
                      <td className="px-3 py-1.5 tabular-nums">{formatCLP(Math.round(h.valor * monto))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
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
        </>
      }
    >
      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm" aria-labelledby="uf-monto-valor">
        <h2 id="uf-monto-valor" className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          {uf.desfasado ? `${montoTxt} UF (último valor publicado)` : `${montoTxt} UF hoy`}
        </h2>
        <p className="mt-1 text-4xl font-bold tabular-nums text-neutral-950">{formatCLP(total)}</p>
        <p className="mt-1 text-sm text-neutral-600">
          UF de {fechaLargaIso(uf.fecha)}: {formatCLP2(uf.valor)}
          {uf.desfasado ? ' · último valor publicado' : ''} · Consulta el valor oficial en el{' '}
          <a href={uf.fuente.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            {uf.fuente.name}
          </a>
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
          <Link href="/calculadoras/calculadora-uf-clp" className="font-semibold text-[var(--color-primary-600)] underline underline-offset-4">
            Convertir otro monto o elegir fecha
          </Link>
          <Link href="/uf-hoy" className="font-semibold text-neutral-700 underline underline-offset-4">
            Ver UF hoy y de mañana
          </Link>
        </div>
      </section>
    </PaginaUtilidad>
  );
}
