'use client';

import { useState } from 'react';
import {
  Formulario, Numero, Opcion, Resultado, cifra, valor,
} from '@/app/tramites/_components/formulario';
import { formatCLP } from '@/lib/formatters';
import { calcularVueltaAClases, NIVELES } from '@/lib/q1-2027/vuelta-a-clases';

export default function UtilesEscolaresClient() {
  const [version, setVersion] = useState(0);
  const [uniforme, setUniforme] = useState(true);

  return (
    <Formulario
      key={version}
      boton="Calcular presupuesto anual"
      resolver={(datos) => {
        const r = calcularVueltaAClases({
          alumnos: {
            Prebásica: cifra(datos, 'Prebásica'),
            Básica: cifra(datos, 'Básica'),
            Media: cifra(datos, 'Media'),
          },
          precio: valor(datos, 'precio'),
          uniforme: datos.has('incluir') ? valor(datos, 'uniforme') : 'ninguno',
          pue: cifra(datos, 'pue'),
          marzo: cifra(datos, 'marzo'),
          logro: cifra(datos, 'logro'),
        });
        return (
          <>
            <h3 className="text-xl font-bold">Resumen familiar · Año escolar 2027</h3>
            <Resultado filas={[
              ['Estudiantes', r.estudiantes],
              ['Útiles por estudiante', formatCLP(r.porLista)],
              ['Útiles del hogar', formatCLP(r.utiles)],
              ['Uniformes', formatCLP(r.uniformes)],
              ['Total antes de ayudas', formatCLP(r.total)],
              ['Ahorro por sets individuales', formatCLP(r.ahorroPue)],
              ['Bonos destinados a la compra', formatCLP(r.bonosAplicados)],
              ['Falta financiar', formatCLP(r.porPagar)],
            ]} />
            {r.ahorroPue < cifra(datos, 'pue') && (
              <p>Solo descontamos útiles de básica y media hasta cubrir el valor de sus listas.</p>
            )}
            <button
              type="button"
              className="min-h-11 font-semibold text-blue-800 underline print:hidden"
              onClick={() => window.print()}
            >
              Imprimir o guardar en PDF
            </button>
          </>
        );
      }}
    >
      <fieldset className="grid gap-3 sm:col-span-2 sm:grid-cols-3">
        <legend className="mb-3 text-lg font-semibold">¿Cuántos estudiantes hay en casa?</legend>
        {NIVELES.map((nivel) => (
          <Numero key={nivel} nombre={nivel} label={nivel} inicial={nivel === 'Básica' ? 1 : 0} />
        ))}
      </fieldset>
      <Opcion nombre="precio" label="Precios para toda la familia" opciones={[
        ['economico', 'Económico · mínimo'],
        ['intermedio', 'Intermedio · punto medio'],
        ['marca', 'De marca · máximo'],
      ]} />
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          name="incluir"
          type="checkbox"
          checked={uniforme}
          onChange={(e) => setUniforme(e.target.checked)}
          className="h-5 w-5 accent-blue-700"
        />
        Incluir un uniforme por estudiante
      </label>
      {uniforme && (
        <Opcion nombre="uniforme" label="Uniforme de referencia" opciones={[
          ['pantalon', 'Pantalón y camisas'],
          ['jumper', 'Jumper y blusas'],
        ]} />
      )}
      <p className="text-sm sm:col-span-2">
        Ingresa montos totales del hogar en pesos. Cuenta solo compras que evitarás gracias al
        set de Junaeb y dinero de bonos que ya tengas disponible.
      </p>
      <Numero nombre="pue" label="Útiles que cubre Junaeb (básica y media)" inicial={0} />
      <Numero nombre="marzo" label="Aporte Familiar Permanente (Bono Marzo)" inicial={0} />
      <Numero nombre="logro" label="Bono Logro Escolar disponible" inicial={0} />
      <button
        type="button"
        className="min-h-11 font-semibold text-blue-800 underline print:hidden"
        onClick={() => {
          setUniforme(true);
          setVersion(version + 1);
        }}
      >
        Restablecer datos
      </button>
    </Formulario>
  );
}
