'use client';

import { useState } from 'react';
import { calculateDepositoAPlazo } from '@/lib/calculations/deposito-a-plazo';
import { formatCLP, formatUF } from '@/lib/formatters';
import { useLiveUFInput } from '@/lib/hooks/useLiveUFInput';
import {
  Formulario,
  Numero,
  Opcion,
  Resultado,
  cifra,
  valor,
} from '@/app/tramites/_components/formulario';

export function SimuladorDAP() {
  const [moneda, setMoneda] = useState<'CLP' | 'UF'>('CLP');
  const [plazo, setPlazo] = useState('30');
  const ufInput = useLiveUFInput();
  const minimoPlazo = moneda === 'UF' ? 90 : 7;
  const plazos = moneda === 'UF' ? [90, 180, 365] : [7, 30, 60, 90, 180, 365];
  return (
    <Formulario
      resolver={(datos) => {
        const tipo = valor(datos, 'base');
        const plazoDias = cifra(datos, 'plazo');
        if (!Number.isInteger(plazoDias) || plazoDias < minimoPlazo)
          throw new Error(
            `Ingresa un plazo entero de al menos ${minimoPlazo} días para un depósito en ${moneda}.`,
          );
        const resultado = calculateDepositoAPlazo({
          monto: cifra(datos, 'monto'),
          moneda,
          tasaPeriodo: cifra(datos, 'tasa'),
          tipoTasa: tipo === 'anual' ? 'anual' : 'mensual',
          plazoDias,
          valorUF: moneda === 'UF' ? cifra(datos, 'uf') : Number(ufInput.valorUF),
        });
        const interesUF = resultado.interesExacto ?? resultado.interesesGanadosUF;
        const finalUF = resultado.montoFinalExacto ?? resultado.montoFinalUF;
        return (
          <Resultado
            filas={[
              [
                'Interés estimado',
                moneda === 'UF' ? formatUF(interesUF, 4) : formatCLP(resultado.interesesGanadosCLP),
              ],
              [
                'Monto final estimado',
                moneda === 'UF' ? formatUF(finalUF, 4) : formatCLP(resultado.montoFinalCLP),
              ],
              ...(moneda === 'UF'
                ? [
                    [
                      'Equivalente al valor UF ingresado',
                      formatCLP(resultado.montoFinalCLP),
                    ] as const,
                  ]
                : []),
            ]}
          />
        );
      }}
    >
      <Opcion
        nombre="moneda"
        label="Moneda del depósito"
        opciones={[
          ['CLP', 'Pesos (CLP)'],
          ['UF', 'Unidad de Fomento (UF)'],
        ]}
        alCambiar={(nueva) => {
          const monedaNueva = nueva === 'UF' ? 'UF' : 'CLP';
          setMoneda(monedaNueva);
          setPlazo(monedaNueva === 'UF' ? '90' : '30');
        }}
      />
      <Numero
        key={moneda}
        nombre="monto"
        label={`Monto (${moneda})`}
        inicial={moneda === 'UF' ? 25 : 1000000}
        min={0.01}
        max={1000000000000}
        paso={0.01}
      />
      <div className="space-y-2 sm:col-span-2">
        <Numero
          nombre="plazo"
          label={`Plazo en días (mínimo ${minimoPlazo} en ${moneda})`}
          min={minimoPlazo}
          max={3650}
          paso={1}
          valor={plazo}
          alCambiar={setPlazo}
        />
        <div className="flex flex-wrap gap-2" aria-label="Plazos frecuentes">
          {plazos.map((dias) => (
            <button
              key={dias}
              type="button"
              onClick={() => setPlazo(String(dias))}
              className="min-h-11 rounded-lg border border-blue-300 bg-white px-3 py-2 text-sm font-semibold text-blue-900 hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              {dias} días
            </button>
          ))}
        </div>
      </div>
      <Opcion
        nombre="base"
        label="Base de la tasa"
        opciones={[
          ['mensual', '30 días'],
          ['anual', '360 días'],
        ]}
      />
      <Numero nombre="tasa" label="Tasa de tu cotización (%)" min={0} max={100} paso={0.0001} />
      {moneda === 'UF' && (
        <Numero
          nombre="uf"
          label={ufInput.etiquetaUF}
          min={1}
          max={200000}
          paso="any"
          valor={ufInput.valorUF}
          alCambiar={ufInput.alCambiarUF}
        />
      )}
    </Formulario>
  );
}
