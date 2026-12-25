import { cache } from 'react';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, webPageSchema } from '@/lib/seo/schema';
import { fechaSismo, fetchUltimosSismos, MERCALLI_REFERENCIAL, seleccionarSismoDestacado } from '@/lib/oficiales/sismos';
import { absoluteUrl } from '@/lib/site';
import SismosInteractiveList from './SismosInteractiveList';

export const revalidate = 300;

const path = '/ultimo-sismo-en-chile';
const title = 'Último sismo en Chile';
const description = 'Consulta la magnitud, profundidad y hora del último sismo en Chile, con filtros por zona. Datos del CSN o, si no los entrega, del USGS.';
const tituloCoberturaUsgs = 'Último sismo registrado en el área de cobertura Chile y zona fronteriza (respaldo USGS)';
const descripcionCoberturaUsgs = 'Consulta la magnitud, profundidad y hora del último sismo registrado en el área de cobertura Chile y zona fronteriza. Datos del respaldo regional del USGS.';
const breadcrumbs = [{ name: 'Inicio', path: '/' }, { name: title }];
const eventos = cache(() => fetchUltimosSismos());

export async function generateMetadata() {
  const list = await eventos();
  const seleccion = seleccionarSismoDestacado(list);
  const metadataTitle = seleccion.coberturaUsgs ? tituloCoberturaUsgs : title;
  const metadataDescription = seleccion.coberturaUsgs ? descripcionCoberturaUsgs : description;
  return buildPageMetadata({ path, title: metadataTitle, description: metadataDescription, modifiedTime: list[0]?.fechaUtc });
}

export default async function UltimoSismoPage() {
  const list = await eventos();
  const seleccion = seleccionarSismoDestacado(list);
  const first = seleccion.evento;
  const pageTitle = seleccion.coberturaUsgs ? tituloCoberturaUsgs : title;
  const pageDescription = seleccion.coberturaUsgs ? descripcionCoberturaUsgs : description;
  const pageBreadcrumbs = seleccion.coberturaUsgs
    ? [{ name: 'Inicio', path: '/' }, { name: pageTitle }]
    : breadcrumbs;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <JsonLd data={[
        webPageSchema({ url: absoluteUrl(path), name: pageTitle, description: pageDescription, dateModified: list[0]?.fechaUtc, speakableSelectors: ['#respuesta-directa', '#mediciones-sismo'] }),
        breadcrumbSchema(pageBreadcrumbs),
      ]} />
      <Breadcrumbs items={pageBreadcrumbs.map(({ name, path }) => ({ label: name, href: path }))} />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{pageTitle}</h1>
      {first ? (
        <section className="mt-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 sm:p-7" aria-label={seleccion.coberturaUsgs ? tituloCoberturaUsgs : 'Último evento publicado'}>
          {(seleccion.coberturaUsgs || seleccion.usaEventoChilenoPosterior) && (
            <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-900">
              {seleccion.coberturaUsgs
                ? 'La lista del respaldo USGS no contiene un evento con referencia claramente chilena; este destacado corresponde al último sismo registrado en el área de cobertura Chile y zona fronteriza.'
                : 'El catálogo USGS reporta primero un evento fuera de Chile o sin referencia claramente chilena; este destacado muestra el evento más reciente con referencia claramente chilena dentro de la lista regional.'}
            </p>
          )}
          <p id="respuesta-directa" className="text-lg font-semibold">{first.referencia} · {first.zona}</p>
          <dl id="mediciones-sismo" className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div><dt className="text-sm text-neutral-600">Magnitud</dt><dd className="text-2xl font-bold tabular-nums">{first.magnitud.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} {first.tipoMagnitud}</dd></div>
            <div><dt className="text-sm text-neutral-600">Profundidad</dt><dd className="font-semibold">{Math.round(first.profundidadKm)} km</dd></div>
            <div><dt className="text-sm text-neutral-600">Hora de Santiago</dt><dd className="font-semibold"><time dateTime={first.fechaUtc}>{fechaSismo(first.fechaUtc)}</time></dd></div>
            <div><dt className="text-sm text-neutral-600">Fuente</dt><dd className="font-semibold">{first.fuente}{first.fuente === 'USGS' && ' (respaldo)'}</dd></div>
          </dl>
        </section>
      ) : <p id="respuesta-directa" className="mt-4 text-neutral-700">Los catálogos del CSN y del USGS no entregaron eventos. Puedes consultar los enlaces oficiales al pie de la página.</p>}
      <DisclaimerYMYL organismo="el Centro Sismológico Nacional de la Universidad de Chile" className="mt-3" />
      {list.length > 0 && <SismosInteractiveList eventos={list} ahora={Date.now()} />}
      {first?.fuente === 'USGS' && (
        <p className="mt-3 text-sm leading-6 text-neutral-700">El USGS publica casi solo sismos de magnitud 4 o más en esta zona. Si sentiste uno más pequeño, búscalo en el <a href="https://www.sismologia.cl/" className="font-semibold text-primary underline underline-offset-4">listado del Centro Sismológico Nacional</a>.</p>
      )}
      <section className="mt-8 border-t border-neutral-200 pt-6">
        <h2 className="text-xl font-bold">Magnitud (Richter / Mw) e intensidad Mercalli</h2>
        <p className="mt-2 max-w-3xl leading-7 text-neutral-700">La <strong>magnitud</strong> (ML o magnitud de momento Mw) mide la energía liberada en la fuente del sismo y es un solo número para todo el evento. La <strong>intensidad Mercalli Modificada (MMI)</strong> describe cómo se sintió y qué efectos produjo en cada ciudad, por lo que cambia según la distancia al epicentro, la profundidad y el tipo de suelo.</p>
        <table className="mt-4 w-full divide-y divide-neutral-200 text-left text-sm">
          <caption className="pb-2 text-left text-neutral-600">Referencia orientativa cerca del epicentro</caption>
          <thead className="bg-neutral-50"><tr><th scope="col" className="p-2">Magnitud</th><th scope="col" className="p-2">MMI</th><th scope="col" className="p-2">Efecto orientativo</th></tr></thead>
          <tbody className="divide-y divide-neutral-100">{MERCALLI_REFERENCIAL.map((fila) => <tr key={fila.magnitud}><td className="p-2">{fila.magnitud}</td><td className="p-2">{fila.intensidad}</td><td className="p-2">{fila.efecto}</td></tr>)}</tbody>
        </table>
      </section>
      <section className="mt-8 max-w-3xl border-t border-neutral-200 pt-6">
        <h2 className="text-xl font-bold">Preguntas frecuentes sobre sismos en Chile</h2>
        <details className="border-b border-neutral-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">¿Por qué la magnitud puede cambiar minutos después del temblor?</summary>
          <p className="mt-2 text-sm leading-6 text-neutral-700">El primer dato publicado por el CSN suele ser automático o preliminar para informar rápido. Cuando un analista revisa más estaciones sismológicas y calcula la magnitud de momento (Mw), la cifra y la profundidad se refinan.</p>
        </details>
        <details className="border-b border-neutral-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">¿Por qué a veces aparece USGS como fuente de respaldo?</summary>
          <p className="mt-2 text-sm leading-6 text-neutral-700">Consultamos primero al Centro Sismológico Nacional (Universidad de Chile). Si su servicio falla, tarda demasiado o no entrega eventos, mostramos automáticamente el catálogo del USGS (Servicio Geológico de EE. UU.), que cubre un rectángulo sobre Chile y puede incluir eventos cercanos en zonas fronterizas. El USGS informa casi solo los de magnitud 4 o más, así que los temblores pequeños aparecen únicamente en el listado del CSN.</p>
        </details>
        <details className="border-b border-neutral-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">¿Cuándo debo evacuar por riesgo de tsunami en la costa?</summary>
          <p className="mt-2 text-sm leading-6 text-neutral-700">Si estás en un área de evacuación por tsunami y el sismo te dificulta mantenerte en pie, evacúa de inmediato, sin esperar una alerta. Dirígete a terrenos elevados, a un punto de encuentro o a un área de seguridad. Consulta las <a href="https://www.senapred.cl/tsunami/" className="font-semibold text-primary underline underline-offset-4">recomendaciones de SENAPRED</a>.</p>
        </details>
      </section>
      <section className="mt-8 rounded-xl bg-neutral-50 p-5">
        <h2 className="font-bold">Fuentes oficiales y seguridad ante emergencias</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-neutral-700">El CSN es la autoridad técnica sismológica en Chile y USGS opera aquí solo como respaldo ante caídas del servicio. Ante un sismo fuerte, mantén la calma, aléjate de ventanales, sigue las alertas SAE en tu teléfono y acata únicamente las instrucciones de <strong>SENAPRED</strong> y del <strong>SHOA</strong>.</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-primary">
          <li><a className="underline" href="https://www.csn.uchile.cl/">Centro Sismológico Nacional (CSN)</a></li>
          <li><a className="underline" href="https://www.senapred.cl/">SENAPRED</a></li>
          <li><a className="underline" href="https://www.snamchile.cl/">SHOA · Sistema Nacional de Alarma de Maremotos</a></li>
          <li><a className="underline" href="https://pubs.usgs.gov/gip/2006/16/gip-16.pdf#page=21">Escalas sísmicas del USGS</a></li>
        </ul>
      </section>
    </main>
  );
}
