'use client';

import {
  Casilla,
  Formulario,
  Numero,
  Opcion,
  Resultado,
  cifra,
  valor,
} from '@/app/tramites/_components/formulario';
import { formatCLP } from '@/lib/formatters';
import { costoRuta } from '@/lib/movilidad/movilidad';

export function SimuladorRuta({
  km,
  tarifas,
}: {
  km: number;
  tarifas: readonly (readonly [number, number])[];
}) {
  return (
    <Formulario
      resolver={(datos) => {
        const r = costoRuta(
          tarifas,
          valor(datos, 'horario') === 'punta',
          datos.has('vuelta'),
          cifra(datos, 'km'),
          cifra(datos, 'rendimiento'),
          cifra(datos, 'litro'),
        );
        return (
          <Resultado
            filas={[
              ['Peajes del recorrido', formatCLP(r.peajes)],
              ['Combustible estimado', formatCLP(r.combustible)],
              ['Total del viaje', formatCLP(r.total)],
            ]}
          />
        );
      }}
    >
      <Numero
        nombre="km"
        label="Distancia de ida (km)"
        inicial={km}
        min={1}
        max={10000}
        paso="any"
      />
      <Numero
        nombre="rendimiento"
        label="Rendimiento (km/L)"
        inicial={12}
        min={1}
        max={60}
        paso="any"
      />
      <Numero nombre="litro" label="Precio por litro de bencina (CLP)" min={1} max={10000} />
      <Opcion
        nombre="horario"
        label="Escenario de tarifas"
        opciones={[
          ['normal', 'Normal'],
          ['punta', 'Punta en los peajes con tarifa diferenciada'],
        ]}
      />
      <Casilla nombre="vuelta" label="Incluir regreso por los mismos peajes" />
    </Formulario>
  );
}
