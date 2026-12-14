// ============================================
// Tabla SSR nacional de aranceles notariales en Chile (2026)
// ----------------------------------------------
// Server Component (sin JS cliente) renderizado en
// `/calculadoras/calculadora-costo-notaria` con:
//   1. Catálogo oficial de los 20 trámites (Decreto Exento N° 587 vs. 2026).
//   2. Comparativa verificada de notarías reales de Arica a Valdivia (Ley 21.772).
//   3. Derechos ciudadanos, DFL N° 1/2026 y alternativas oficiales gratuitas.
// ============================================

import React from 'react';
import Link from 'next/link';
import {
  BCN_DECRETO_11_2019_URL,
  BCN_DECRETO_587_URL,
  BCN_DECRETO_588_URL,
  BCN_LEY_21582_URL,
  BCN_LEY_21772_URL,
  NOTARIAS_CHILE_EJEMPLOS_2026,
  TRAMITES_NOTARIA_CATALOGO,
} from '@/lib/calculations/costo-notaria';

const CATEGORIAS_ORDEN = [
  'Inmuebles',
  'Vehículos',
  'Laboral',
  'Trámites diarios',
  'Empresas y familia',
] as const;

export default function NotariaArancelTable() {
  return (
    <section
      aria-labelledby="arancel-notarias-chile-heading"
      className="mx-auto max-w-4xl space-y-8 px-4 pb-10 pt-2"
    >
      {/* Bloque 1: Tabla completa de 20 trámites (Arancel oficial vs. mercado Chile 2026) */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">
        <h2
          id="arancel-notarias-chile-heading"
          className="text-lg font-semibold text-[var(--foreground)]"
        >
          Arancel oficial de notarías en Chile vs. precios reales (2026)
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
          En Chile conviven dos referencias: el{' '}
          <a
            href={BCN_DECRETO_587_URL}
            target="_blank"
            rel="noopener"
            className="font-medium text-[var(--color-primary-600)] hover:underline"
          >
            Decreto Exento N° 587 (1998)
          </a>{' '}
          del Ministerio de Justicia, que fija el arancel máximo legal por actuación notarial, y
          los valores efectivos que las notarías publican hoy en sus carteles y sitios web por la{' '}
          <a
            href={BCN_LEY_21772_URL}
            target="_blank"
            rel="noopener"
            className="font-medium text-[var(--color-primary-600)] hover:underline"
          >
            Ley 21.772 (Art. 401 bis N° 4 COT)
          </a>
          . Esta tabla reúne los 20 trámites más solicitados y sus alternativas gratuitas.
        </p>

        {CATEGORIAS_ORDEN.map((categoria) => {
          const items = TRAMITES_NOTARIA_CATALOGO.filter((t) => t.categoria === categoria);
          if (items.length === 0) return null;
          return (
            <div key={categoria} className="mt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--foreground-muted)]">
                {categoria}
              </h3>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-xs font-semibold text-[var(--foreground)]">
                      <th scope="col" className="py-2 pr-3">Trámite</th>
                      <th scope="col" className="py-2 pr-3">Arancel oficial (D.E. 587)</th>
                      <th scope="col" className="py-2 pr-3">Referencia notarías Chile (2026)</th>
                      <th scope="col" className="py-2">Otros cobros / alternativa económica</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-[var(--border)] align-top last:border-0"
                      >
                        <td className="py-2.5 pr-3 font-medium text-[var(--foreground)]">
                          {item.nombre}
                          <span className="mt-0.5 block text-xs font-normal text-[var(--foreground-muted)]">
                            {item.articuloDecreto587}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-[var(--foreground-secondary)]">
                          {item.arancelOficialResumen}
                        </td>
                        <td className="py-2.5 pr-3 font-medium text-[var(--foreground)]">
                          {item.rangoMercadoChile2026}
                        </td>
                        <td className="py-2.5 text-xs leading-relaxed text-[var(--foreground-secondary)]">
                          <span className="block">{item.otrosCobros}</span>
                          <span className="mt-1 block font-medium text-[var(--foreground)]">
                            Ahorro: {item.alternativaEconomica}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bloque 2: Comparativa de notarías reales a lo largo de Chile */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Valores publicados por notarías a lo largo de Chile (muestra 2026)
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
          Ejemplos verificados directamente en los listados públicos vigentes de notarías desde
          Arica hasta Valdivia. Los precios pueden cambiar sin aviso previo; confirma siempre en el
          cartel o sitio web de la notaría que elijas.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] font-semibold text-[var(--foreground)]">
                <th scope="col" className="py-2 pr-3">Notaría y zona</th>
                <th scope="col" className="py-2 pr-3">Traspaso auto*</th>
                <th scope="col" className="py-2 pr-3">Finiquito</th>
                <th scope="col" className="py-2 pr-3">Arriendo</th>
                <th scope="col" className="py-2 pr-3">Viaje menor</th>
                <th scope="col" className="py-2 pr-3">Decl. jurada</th>
                <th scope="col" className="py-2">Copia/hoja</th>
              </tr>
            </thead>
            <tbody>
              {NOTARIAS_CHILE_EJEMPLOS_2026.map((row) => (
                <tr
                  key={row.notaria}
                  className="border-b border-[var(--border)] align-top last:border-0"
                >
                  <td className="py-2.5 pr-3">
                    <a
                      href={row.url}
                      target="_blank"
                      rel="noopener"
                      className="font-medium text-[var(--color-primary-600)] hover:underline"
                    >
                      {row.notaria}
                    </a>
                    <span className="mt-0.5 block text-xs text-[var(--foreground-muted)]">
                      {row.ciudad} ({row.zona}) · Vig. {row.vigencia}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-[var(--foreground-secondary)]">{row.traspasoVehiculo}</td>
                  <td className="py-2.5 pr-3 text-[var(--foreground-secondary)]">{row.finiquito}</td>
                  <td className="py-2.5 pr-3 text-[var(--foreground-secondary)]">{row.arriendo}</td>
                  <td className="py-2.5 pr-3 text-[var(--foreground-secondary)]">{row.viajeMenor}</td>
                  <td className="py-2.5 pr-3 text-[var(--foreground-secondary)]">{row.declaracionJurada}</td>
                  <td className="py-2.5 text-[var(--foreground-secondary)]">{row.fotocopia}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-[var(--foreground-muted)]">
          * En traspaso de vehículos, el cobro notarial no incluye el impuesto municipal del 1,5%
          (DL 3.063 art. 41 N° 7), la inscripción en el Registro Civil ($39.240, D.E. 690/2026) ni
          certificados (CAV $1.560 + multas $1.430).{' '}
          <Link
            href="/calculadoras/calculadora-transferencia-auto-usado"
            className="font-medium text-[var(--color-primary-600)] hover:underline"
          >
            Ir a la calculadora de transferencia de auto usado
          </Link>
          .
        </p>
      </div>

      {/* Bloque 3: Marco legal vigente 2026 y cómo reclamar */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Qué dice la ley en Chile sobre los aranceles notariales (actualización 2026)
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
          <li>
            <strong className="text-[var(--foreground)]">Arancel máximo vigente:</strong> el{' '}
            <a
              href={BCN_DECRETO_587_URL}
              target="_blank"
              rel="noopener"
              className="font-medium text-[var(--color-primary-600)] hover:underline"
            >
              Decreto Exento N° 587 (1998)
            </a>{' '}
            fija los máximos para notarías (incluye recargo del doble en escrituras con cuantía
            fuera de Santiago, hasta $128.000.000) y el{' '}
            <a
              href={BCN_DECRETO_588_URL}
              target="_blank"
              rel="noopener"
              className="font-medium text-[var(--color-primary-600)] hover:underline"
            >
              Decreto Exento N° 588 (1998)
            </a>{' '}
            fija el arancel de Conservadores de Bienes Raíces (0,2% tope $264.200 en Santiago,
            Valparaíso, Viña del Mar y San Miguel; 0,3% tope $386.000 en otras regiones). Algunas
            Cortes de Apelaciones regionales dictan acuerdos de reajuste por IPC.
          </li>
          <li>
            <strong className="text-[var(--foreground)]">Nuevo tarifario máximo en camino (DFL N° 1/2026):</strong>{' '}
            tras la{' '}
            <a
              href={BCN_LEY_21772_URL}
              target="_blank"
              rel="noopener"
              className="font-medium text-[var(--color-primary-600)] hover:underline"
            >
              Ley 21.772
            </a>
            , en octubre de 2026 tomó razón en Contraloría el DFL N° 1/2026 que crea la Comisión
            Técnica para fijar nuevas tarifas máximas actualizables cada dos años (plazo máximo de
            36 meses para dictar el primer tarifario).
          </li>
          <li>
            <strong className="text-[var(--foreground)]">Trámites que ya no requieren notaría:</strong>{' '}
            la{' '}
            <a
              href={BCN_LEY_21582_URL}
              target="_blank"
              rel="noopener"
              className="font-medium text-[var(--color-primary-600)] hover:underline"
            >
              Ley 21.582 ("Chao Notarios")
            </a>{' '}
            suprimió trámites notariales en más de 200 gestiones; además puedes ratificar{' '}
            <Link
              href="/calculadoras/calculadora-finiquito"
              className="font-medium text-[var(--color-primary-600)] hover:underline"
            >
              finiquitos y renuncias gratis en Mi DT
            </Link>
            , obtener salvoconductos gratis en Comisaría Virtual, transferir autos directo en el
            Registro Civil por $9.610 + inscripción e impuesto y suscribir sociedades en Tu Empresa
            en un Día con arancel regulado de 0,26 UF por acto (
            <a
              href={BCN_DECRETO_11_2019_URL}
              target="_blank"
              rel="noopener"
              className="font-medium text-[var(--color-primary-600)] hover:underline"
            >
              Decreto Exento N° 11/2019
            </a>
            , o $0 con FEA propia).
          </li>
          <li>
            <strong className="text-[var(--foreground)]">Cartel visible y reclamos:</strong> toda
            notaría debe exhibir su arancel en cartel visible (D.E. 587 art. 5° y Art. 401 bis COT)
            y detallar los derechos cobrados en cada documento. Ante cobros sobre arancel puedes
            reclamar al Ministro Visitador de la Corte de Apelaciones respectiva o en SERNAC.
          </li>
        </ul>
      </div>
    </section>
  );
}
