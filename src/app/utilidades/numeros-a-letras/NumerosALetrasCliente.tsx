'use client';

import { useMemo, useState } from 'react';
import { montoEnLetras, numeroALetras, parseMontoChileno } from '@/lib/calculations/numeros-a-letras';
import { CLASE_BOTON_SECUNDARIO, CLASE_ETIQUETA, CLASE_INPUT, CLASE_TARJETA } from '../_components/estilos';

const MONEDAS = {
  pesos: { singular: 'peso', plural: 'pesos' },
  dolares: { singular: 'dólar', plural: 'dólares' },
  euros: { singular: 'euro', plural: 'euros' },
  uf: { singular: 'unidad de fomento', plural: 'unidades de fomento' },
} as const;

type Moneda = keyof typeof MONEDAS;

export default function NumerosALetrasCliente() {
  const [texto, setTexto] = useState('1.250.000');
  const [moneda, setMoneda] = useState<Moneda>('pesos');
  const [mayusculas, setMayusculas] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const resultado = useMemo(() => {
    const monto = parseMontoChileno(texto);
    if (!monto) return { error: 'Escribe un número válido, por ejemplo 1.250.000 o 1250000,50.' };
    try {
      return {
        monto: montoEnLetras(monto.entero, { moneda: MONEDAS[moneda], mayusculas, centavos: monto.centavos }),
        numero: numeroALetras(monto.entero),
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'No se pudo convertir el número.' };
    }
  }, [texto, moneda, mayusculas]);

  async function copiar(valor: string) {
    try {
      await navigator.clipboard.writeText(valor);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1500);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <section className={CLASE_TARJETA} aria-labelledby="herramienta-numeros">
      <h2 id="herramienta-numeros" className="text-xl font-bold text-neutral-900">
        Convierte un número a palabras
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className={CLASE_ETIQUETA}>
          Número o monto
          <input
            className={CLASE_INPUT}
            inputMode="decimal"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="1.250.000"
            autoComplete="off"
          />
        </label>
        <label className={CLASE_ETIQUETA}>
          Moneda
          <select className={CLASE_INPUT} value={moneda} onChange={(e) => setMoneda(e.target.value as Moneda)}>
            <option value="pesos">Pesos chilenos</option>
            <option value="dolares">Dólares</option>
            <option value="euros">Euros</option>
            <option value="uf">Unidades de Fomento (UF)</option>
          </select>
        </label>
      </div>
      <label className="mt-4 inline-flex items-center gap-2 text-sm text-neutral-800">
        <input type="checkbox" checked={mayusculas} onChange={(e) => setMayusculas(e.target.checked)} />
        En mayúsculas (como en un cheque)
      </label>

      <div className="mt-6" aria-live="polite">
        {'error' in resultado ? (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">{resultado.error}</p>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl bg-neutral-50 p-4">
              <p className="text-sm font-semibold text-neutral-600">Monto en letras</p>
              <p className="mt-1 text-lg font-semibold text-neutral-900">{resultado.monto}</p>
              <button type="button" className={`${CLASE_BOTON_SECUNDARIO} mt-3`} onClick={() => copiar(resultado.monto)}>
                {copiado ? 'Copiado' : 'Copiar'}
              </button>
            </div>
            <div className="rounded-2xl bg-neutral-50 p-4">
              <p className="text-sm font-semibold text-neutral-600">Solo el número</p>
              <p className="mt-1 text-neutral-900">{resultado.numero}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
