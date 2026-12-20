'use client';

import { useState } from 'react';
import {
  Casilla, Fecha, Formulario, Numero, Opcion, Resultado, cifra, valor,
} from '@/app/tramites/_components/formulario';
import { formatCLP, formatUTM } from '@/lib/formatters';
import { useLiveValues } from '@/lib/hooks/useLiveValues';
import { CLASES, TARIFA_NUNOA, verificarLicencia } from '@/lib/q1-2027/licencia-conducir';
import { mostrarFecha } from '@/lib/salud/fechas';
import { fechaHoySantiago } from '@/lib/values/uf-diaria';

export default function LicenciaConducirClient() {
  const [clase, setClase] = useState('B');
  const [utmManual, setUtmManual] = useState<string>();
  const { utm, loading, freshness, source } = useLiveValues();

  return (
    <Formulario
      boton="Verificar plazo y calcular costo"
      resolver={(datos) => {
        const hoy = fechaHoySantiago();
        const r = verificarLicencia({
          clase: valor(datos, 'clase'),
          antigua: datos.has('antigua'),
          vencimiento: valor(datos, 'vencimiento'),
          hoy,
          utm: cifra(datos, 'utm'),
          tarifa: cifra(datos, 'tarifa'),
          extras: cifra(datos, 'extras'),
        });
        return (
          <>
            <Resultado filas={[
              ['Estado al ' + mostrarFecha(hoy), r.estado],
              ['Último día según la fecha ingresada', mostrarFecha(r.limite)],
              ['Control ordinario', 'Cada ' + r.periodo + ' años'],
              ['Costo estimado de renovación', formatCLP(r.costo)],
            ]} />
            {r.estado === 'Vencida' && <p className="font-bold">Renueva antes de conducir.</p>}
            <p>{r.examenes} {r.teorico && 'Además, examen teórico de la clase antigua.'}</p>
            <p className="text-sm">Cálculo con una UTM de {formatCLP(cifra(datos, 'utm'))}.</p>
          </>
        );
      }}
    >
      <Opcion
        nombre="clase"
        label="Clase que renuevas"
        opciones={CLASES.map((item) => [item, item] as const)}
        alCambiar={setClase}
      />
      <Fecha nombre="vencimiento" label="Vencimiento impreso, sin prórroga (desde 2023)" />
      {(clase === 'A1' || clase === 'A2') && (
        <div className="sm:col-span-2">
          <Casilla nombre="antigua" label="Obtuve esta clase antes del 8 de marzo de 1997." />
        </div>
      )}
      <p className="text-sm sm:col-span-2">
        La tarifa inicial de {formatUTM(TARIFA_NUNOA)} corresponde al control de una clase en Ñuñoa.
        Ajusta el valor según tu municipio y agrega solo cargos que se cobren por separado.
      </p>
      <Numero
        nombre="utm"
        label="UTM del mes de pago ($)"
        min={1}
        valor={utmManual ?? String(utm)}
        alCambiar={setUtmManual}
      />
      <Numero nombre="tarifa" label="Tarifa municipal (UTM)" min={0.01} paso={0.01} inicial={TARIFA_NUNOA} />
      <Numero nombre="extras" label="Exámenes, foto u otros cargos adicionales ($)" inicial={0} />
      <p className="self-center text-sm">
        {loading ? 'Consultando la UTM…' : (freshness?.utm ?? source) === 'fallback'
          ? 'UTM de respaldo. Confirma el monto antes de calcular.'
          : 'Confirma el valor de la UTM si pagarás en otro mes.'}
      </p>
    </Formulario>
  );
}
