'use client';

import { useState } from 'react';
import {
  Casilla, Formulario, Numero, Opcion, Resultado, cifra, valor,
} from '@/app/tramites/_components/formulario';
import { BONOS_PAD } from '@/data/bonos-pad-fonasa';
import { formatCLP } from '@/lib/formatters';
import { CONSULTAS_MLE, calcularExcedentes, calcularFonasa } from '@/lib/q1-2027/arancel-fonasa-isapres';

export default function FonasaIsapreClient() {
  const [modalidad, setModalidad] = useState('MLE');

  return (
    <>
      <Formulario
        boton="Ver copago Fonasa"
        resolver={(datos) => {
          const r = calcularFonasa(
            valor(datos, 'tramo'),
            valor(datos, 'modalidad'),
            valor(datos, 'codigo'),
            cifra(datos, 'nivel'),
          );
          return (
            <>
              <h3 className="text-lg font-bold">{r.nombre}</h3>
              <p className="text-xl font-bold">Tu copago es {formatCLP(r.copago)}</p>
              {r.total !== null && (
                <Resultado filas={[
                  ['Arancel 2026', formatCLP(r.total)],
                  ['Aporte de Fonasa', formatCLP(r.total - r.copago)],
                ]} />
              )}
            </>
          );
        }}
      >
        <h2 className="text-xl font-bold sm:col-span-2">¿Cuánto pagas con Fonasa?</h2>
        <Opcion nombre="tramo" label="Tramo de Fonasa" opciones={[
          ['B', 'B'], ['C', 'C'], ['D', 'D'], ['A', 'A'],
        ]} />
        <Opcion nombre="modalidad" label="Tipo de atención" alCambiar={setModalidad} opciones={[
          ['MLE', 'Consulta en convenio (MLE)'],
          ['MAI', 'Red pública (MAI)'],
          ['PAD', 'Bono PAD'],
        ]} />
        {modalidad === 'MLE' && (
          <>
            <Opcion nombre="codigo" label="Consulta presencial" opciones={
              CONSULTAS_MLE.map(({ codigo, nombre }) => [codigo, nombre] as const)
            } />
            <Opcion nombre="nivel" label="Nivel del prestador" opciones={[
              ['1', 'Nivel 1'], ['2', 'Nivel 2'], ['3', 'Nivel 3'],
            ]} />
          </>
        )}
        {modalidad === 'PAD' && (
          <div className="min-w-0 sm:col-span-2">
            <Opcion nombre="codigo" label="Paquete PAD en convenio" opciones={
              BONOS_PAD.map(({ codigo, nombre }) => [codigo, nombre + ' · ' + codigo] as const)
            } />
          </div>
        )}
      </Formulario>

      <Formulario
        boton="Estimar excedentes de Isapre"
        resolver={(datos) => {
          const r = calcularExcedentes(cifra(datos, 'base'), cifra(datos, 'plan'), datos.has('limite'));
          return (
            <>
              <Resultado filas={[
                ['Cotización legal', formatCLP(r.cotizacion)],
                ['Adicional para cubrir el plan', formatCLP(r.adicional)],
                ['Excedente mensual', formatCLP(r.mensual)],
                ['En 12 meses iguales, sin uso', formatCLP(r.anual)],
              ]} />
              {r.diferencia > r.mensual && (
                <p>De la diferencia de {formatCLP(r.diferencia)} solo se acumula hasta el límite indicado.</p>
              )}
            </>
          );
        }}
      >
        <h2 className="text-xl font-bold sm:col-span-2">¿Generas excedentes en tu Isapre?</h2>
        <p className="text-sm sm:col-span-2">
          Copia de tu liquidación la renta sobre la que se calculó el 7%, con el tope del mes ya
          aplicado. Incluye GES y demás cargos pactados en el precio del contrato.
        </p>
        <Numero nombre="base" label="Base imponible de salud del mes ($)" min={1} />
        <Numero nombre="plan" label="Precio total del contrato mensual ($)" min={1} />
        <div className="sm:col-span-2">
          <Casilla
            nombre="limite"
            label="Mi Isapre me informó del ajuste por excedentes y no acepté otro plan ni beneficios. Aplicar límite del 5% de la cotización legal."
          />
        </div>
      </Formulario>
    </>
  );
}
