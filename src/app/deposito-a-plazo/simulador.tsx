'use client';

import { useState } from 'react';
import { calculateDepositoAPlazo } from '@/lib/calculations/deposito-a-plazo';
import { formatCLP, formatUF } from '@/lib/formatters';
import { UF } from '@/lib/values/constants';
import {
  Formulario,
  Numero,
  Opcion,
  Resultado,
  cifra,
  valor,
} from '@/app/tramites/_components/formulario';

export function SimuladorDAP() {
  const [moneda, setMoneda] = useState('CLP');
  const plazos = moneda === 'UF' ? [90, 180, 360] : [30, 60, 90, 180, 360];
  return (
    <Formulario
      resolver={(datos) => {
        const tipo = valor(datos, 'base');
        const plazoDias = cifra(datos, 'plazo');
        const resultado = calculateDepositoAPlazo({
          monto: cifra(datos, 'monto'),
          moneda: moneda === 'UF' ? 'UF' : 'CLP',
          tasaPeriodo: cifra(datos, 'tasa'),
          tipoTasa: tipo === 'anual' ? 'anual' : 'mensual',
          plazoDias,
          valorUF: moneda === 'UF' ? cifra(datos, 'uf') : UF.valor,
        });
        return (
          <Resultado
            filas={[
              [
                'Interés estimado',
                moneda === 'UF'
                  ? formatUF(resultado.interesesGanadosUF, 4)
                  : formatCLP(resultado.interesesGanadosCLP),
              ],
              [
                'Monto final estimado',
                moneda === 'UF'
                  ? formatUF(resultado.montoFinalUF, 4)
                  : formatCLP(resultado.montoFinalCLP),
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
        alCambiar={setMoneda}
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
      <Opcion
        key={`plazo-${moneda}`}
        nombre="plazo"
        label="Plazo"
        opciones={plazos.map((dias) => [String(dias), `${dias} días`] as const)}
      />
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
          label="Valor de la UF para convertir a pesos"
          min={1}
          max={200000}
          paso="any"
          inicial={UF.valor}
        />
      )}
    </Formulario>
  );
}
