'use client';

import { useState } from 'react';
import {
  Casilla,
  Formulario,
  Numero,
  Opcion,
  Resultado,
  cifra,
  valor,
} from '@/app/tramites/_components/formulario';
import { formatCLP, formatPercentage } from '@/lib/formatters';
import { useLiveUFInput } from '@/lib/hooks/useLiveUFInput';
import {
  aduana,
  globalComplementario,
  mercadoLibre,
  MINIMOS_TRANSBANK,
  paypal,
  TARIFAS_TRANSBANK,
  transbank,
  TRAMOS_GLOBAL,
  UTA_AT_2026,
} from '@/lib/finanzas/finanzas';
import type { HerramientaFinanzas } from './fichas';

export function TablaGlobal() {
  return (
    <section aria-labelledby="tramos">
      <h2 id="tramos" className="mb-3 text-2xl font-semibold">
        Tramos del SII
      </h2>
      <p className="mb-3">UTA de diciembre de 2025: {formatCLP(UTA_AT_2026)}</p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th scope="col" className="p-2">
                Hasta (UTA)
              </th>
              <th scope="col" className="p-2">
                Hasta (pesos)
              </th>
              <th scope="col" className="p-2">
                Tasa marginal
              </th>
            </tr>
          </thead>
          <tbody>
            {TRAMOS_GLOBAL.map(({ hasta, tasa }) => (
              <tr className="border-b border-slate-200" key={hasta}>
                <td className="p-2">
                  {Number.isFinite(hasta) ? hasta.toLocaleString('es-CL') : 'Sobre 310'}
                </td>
                <td className="p-2">
                  {Number.isFinite(hasta) ? formatCLP(hasta * UTA_AT_2026) : 'Sin máximo'}
                </td>
                <td className="p-2">{formatPercentage(tasa * 100, 1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function MercadoLibre() {
  return (
    <Formulario
      resolver={(datos) => {
        const logistica = valor(datos, 'logistica') as Parameters<typeof mercadoLibre>[4];
        const calcular = (publicacion: 'clasica' | 'premium') =>
          mercadoLibre(
            cifra(datos, 'venta'),
            cifra(datos, publicacion),
            cifra(datos, 'fijo'),
            cifra(datos, 'umbral'),
            logistica,
            cifra(datos, 'envio'),
            datos.has('iva'),
          );
        const clasica = calcular('clasica');
        const premium = calcular('premium');
        return (
          <Resultado
            filas={[
              ['Clásica · Comisión', formatCLP(clasica.comision)],
              ['Premium · Comisión', formatCLP(premium.comision)],
              ['Clásica · IVA adicional', formatCLP(clasica.iva)],
              ['Premium · IVA adicional', formatCLP(premium.iva)],
              ['Cargo fijo por unidad', formatCLP(clasica.fijo)],
              ['Costo de envío del vendedor', formatCLP(clasica.envio)],
              ['Clásica · Neto estimado', formatCLP(clasica.neto)],
              ['Premium · Neto estimado', formatCLP(premium.neto)],
            ]}
          />
        );
      }}
    >
      <Numero
        nombre="venta"
        label="Precio por unidad (CLP)"
        inicial={19990}
        min={1}
        max={100000000}
      />
      <Opcion
        nombre="logistica"
        label="Modalidad logística"
        opciones={[
          ['flex', 'Mercado Envíos Flex'],
          ['me2', 'Mercado Envíos 2 sin Flex'],
          ['propia', 'Propia, ME1 u otra'],
        ]}
      />
      <Numero nombre="clasica" label="Comisión Clásica (%)" max={100} paso="any" />
      <Numero nombre="premium" label="Comisión Premium (%)" max={100} paso="any" />
      <Numero
        nombre="fijo"
        label="Cargo fijo cotizado para el precio (CLP)"
        inicial={0}
        max={100000000}
      />
      <Numero
        nombre="umbral"
        label="Umbral de envío gratis (CLP)"
        inicial={19990}
        min={1}
        max={100000000}
      />
      <Numero
        nombre="envio"
        label="Tu costo de envío por unidad (CLP)"
        inicial={0}
        max={100000000}
      />
      <Casilla nombre="iva" label="Agregar IVA a comisión y cargo fijo ingresados sin IVA" />
    </Formulario>
  );
}

function Transbank() {
  const [canal, setCanal] = useState<'webpay' | 'pos'>('webpay');
  const [medio, setMedio] = useState<'credito' | 'debito' | 'prepago'>('credito');
  const ufInput = useLiveUFInput();
  return (
    <Formulario
      resolver={(datos) => {
        const r = transbank(
          cifra(datos, 'venta'),
          cifra(datos, 'tasa'),
          cifra(datos, 'minimo'),
          cifra(datos, 'uf'),
        );
        return (
          <Resultado
            filas={[
              ['Comisión neta (sin IVA)', formatCLP(r.comision)],
              ['IVA sobre la comisión (19%)', formatCLP(r.iva)],
              ['Cargo total Transbank (comisión + IVA)', formatCLP(r.total)],
              ['Monto neto que recibes', formatCLP(r.neto)],
            ]}
          />
        );
      }}
    >
      <Numero
        nombre="venta"
        label="Monto de la transacción (CLP)"
        inicial={20000}
        min={1}
        max={1000000000}
      />
      <Opcion
        nombre="canal"
        label="Canal"
        opciones={[
          ['webpay', 'Webpay (link de pago)'],
          ['pos', 'Smart POS'],
        ]}
        alCambiar={(v) => setCanal(v === 'pos' ? 'pos' : 'webpay')}
      />
      <Opcion
        nombre="medio"
        label="Medio de pago"
        opciones={[
          ['credito', 'Crédito'],
          ['debito', 'Débito'],
          ['prepago', 'Prepago'],
        ]}
        alCambiar={(v) => setMedio(v as typeof medio)}
      />
      <Numero
        key={`tasa-${canal}-${medio}`}
        nombre="tasa"
        label="Comisión (%) sin IVA"
        inicial={TARIFAS_TRANSBANK[canal][medio]}
        max={100}
        paso="any"
      />
      <Numero
        key={`minimo-${medio}`}
        nombre="minimo"
        label="Comisión mínima (UF) sin IVA"
        inicial={MINIMOS_TRANSBANK[medio]}
        max={10}
        paso="any"
      />
      <Numero
        nombre="uf"
        label={ufInput.etiquetaUF}
        min={1}
        max={200000}
        paso="any"
        valor={ufInput.valorUF}
        alCambiar={ufInput.alCambiarUF}
      />
    </Formulario>
  );
}

export function HerramientasFinanzas({ tipo }: { tipo: HerramientaFinanzas }) {
  if (tipo === 'mercadoLibre') return <MercadoLibre />;
  if (tipo === 'transbank') return <Transbank />;
  if (tipo === 'global')
    return (
      <Formulario
        resolver={(datos) => {
          const r = globalComplementario(cifra(datos, 'renta'), cifra(datos, 'credito'));
          return (
            <Resultado
              filas={[
                ['Impuesto determinado', formatCLP(r.impuesto)],
                ['Tasa marginal', formatPercentage(r.tasa * 100)],
                ['Saldo estimado', formatCLP(r.saldo)],
                ['Crédito que excede el impuesto calculado', formatCLP(r.excesoCredito)],
              ]}
            />
          );
        }}
      >
        <Numero nombre="renta" label="Renta imponible anual (CLP)" min={0} max={1000000000000} />
        <Numero
          nombre="credito"
          label="Crédito de Impuesto Único (CLP)"
          inicial={0}
          max={1000000000000}
        />
      </Formulario>
    );
  if (tipo === 'paypal')
    return (
      <Formulario
        resolver={(datos) => {
          const r = paypal(
            cifra(datos, 'venta'),
            cifra(datos, 'tasa'),
            cifra(datos, 'fijo'),
            cifra(datos, 'cambio'),
            cifra(datos, 'retiro'),
          );
          return (
            <Resultado
              filas={[
                [
                  'Comisión (USD)',
                  r.comision.toLocaleString('es-CL', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }),
                ],
                ['Convertido antes del retiro', formatCLP(r.convertido)],
                ['Neto estimado en pesos', formatCLP(r.neto)],
              ]}
            />
          );
        }}
      >
        <Numero
          nombre="venta"
          label="Pago recibido (USD)"
          inicial={100}
          min={0.01}
          max={10000000}
          paso={0.01}
        />
        <Numero
          nombre="tasa"
          label="Comisión comercial PayPal (%)"
          inicial={5.4}
          max={100}
          paso="any"
        />
        <Numero
          nombre="fijo"
          label="Comisión fija por pago (USD)"
          inicial={0.3}
          max={10000}
          paso="any"
        />
        <Numero
          nombre="cambio"
          label="Tipo de cambio efectivo (CLP por USD)"
          min={1}
          max={10000}
          paso="any"
        />
        <Numero nombre="retiro" label="Cargo por retirar (CLP)" inicial={800} max={100000000} />
      </Formulario>
    );
  return (
    <Formulario
      resolver={(datos) => {
        const r = aduana(
          cifra(datos, 'valor'),
          cifra(datos, 'envio'),
          cifra(datos, 'seguro'),
          cifra(datos, 'cambio'),
          datos.has('pagado'),
          cifra(datos, 'arancel'),
          datos.has('fleteMismaOperacion'),
          datos.has('seguroMismaOperacion'),
        );
        return (
          <Resultado
            filas={[
              [
                'Valor de la operación evaluada en el tope de USD 500',
                `USD ${r.valorOperacion.toLocaleString('es-CL', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`,
              ],
              ['Valor CIF (producto + envío + seguro)', formatCLP(r.cif)],
              ['Derecho ad valorem (arancel 6% sobre USD 500)', formatCLP(r.derecho)],
              ['IVA 19% pagado en la plataforma', formatCLP(r.ivaCompra)],
              ['IVA 19% por pagar en Aduanas', formatCLP(r.iva)],
              ['Costo total estimado en pesos', formatCLP(r.total)],
            ]}
          />
        );
      }}
    >
      <Numero
        nombre="valor"
        label="Precio sin IVA (USD)"
        inicial={100}
        min={0.01}
        max={100000000}
        paso={0.01}
      />
      <Numero
        nombre="envio"
        label="Envío internacional (USD)"
        inicial={0}
        max={10000000}
        paso={0.01}
      />
      <Numero nombre="seguro" label="Seguro (USD)" inicial={0} max={10000000} paso={0.01} />
      <Numero
        nombre="cambio"
        label="Tipo de cambio aduanero (CLP por USD)"
        min={1}
        max={10000}
        paso="any"
      />
      <Numero
        nombre="arancel"
        label="Arancel para régimen general (%)"
        inicial={6}
        max={100}
        paso="any"
      />
      <Casilla
        nombre="fleteMismaOperacion"
        label="Envío cobrado por la misma plataforma en la compra"
        inicial
      />
      <Casilla
        nombre="seguroMismaOperacion"
        label="Seguro cobrado por la misma plataforma en la compra"
        inicial
      />
      <Casilla
        nombre="pagado"
        label="La plataforma ya cobró IVA chileno en una compra elegible de hasta USD 500"
      />
    </Formulario>
  );
}
