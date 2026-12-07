'use client';

import { useState } from 'react';
import {
  Campo,
  Fecha,
  Formulario,
  Opcion,
  Resultado,
  claseCampo,
  valor,
} from '@/app/tramites/_components/formulario';
import { fechaUTC, mostrarFecha } from '@/lib/salud/fechas';
import { plazosLeyKarin, type EscenarioLeyKarin } from '@/lib/tramites/ley-karin';

export default function CalculadoraKarin() {
  const [canal, setCanal] = useState<EscenarioLeyKarin>('interna');
  return (
    <Formulario
      resolver={(datos) => {
        const fecha = valor(datos, 'denuncia');
        const escenarioFormulario = valor(datos, 'canal');
        if (
          escenarioFormulario !== 'interna' &&
          escenarioFormulario !== 'dt-directa' &&
          escenarioFormulario !== 'dt-derivada'
        )
          throw new Error('Selecciona dónde se recibió la denuncia.');
        const escenario = escenarioFormulario;
        const feriados = valor(datos, 'feriados')
          .split(/[\s,]+/)
          .filter(Boolean);
        if (feriados.some((dia) => !fechaUTC(dia)))
          throw new Error('Ingresa los feriados adicionales en formato AAAA-MM-DD.');
        const opcional = (nombre: string) => valor(datos, nombre) || undefined;
        const r = plazosLeyKarin({
          denuncia: fecha,
          escenario,
          feriados,
          finInvestigacion: escenario === 'interna' ? opcional('fin') : undefined,
          recepcionInformeDT: escenario === 'interna' ? opcional('recepcionInforme') : undefined,
          fechaRecepcionDT: escenario === 'dt-derivada' ? opcional('fechaRecepcionDT') : undefined,
        });
        const investigacionEtiqueta =
          escenario === 'interna'
            ? 'Límite para terminar la investigación interna'
            : r.investigacionEstimada
              ? 'Límite estimado para terminar la investigación de la DT'
              : 'Límite para terminar la investigación de la DT';
        return (
          <Resultado
            filas={[
              ...(escenario !== 'dt-directa'
                ? [
                    ['Resguardo inmediato por el empleador', mostrarFecha(r.resguardo)] as const,
                    [
                      escenario === 'dt-derivada'
                        ? 'Límite para derivar a la DT desde la recepción del empleador'
                        : 'Límite para derivar o avisar inicio a la DT',
                      mostrarFecha(r.derivacion),
                    ] as const,
                  ]
                : []),
              ...(r.solicitudResguardoDT
                ? [
                    [
                      'Límite para que la DT indique medidas de resguardo',
                      mostrarFecha(r.solicitudResguardoDT),
                    ] as const,
                  ]
                : []),
              [
                investigacionEtiqueta,
                <>
                  {mostrarFecha(r.investigacion)}
                  <span className="block text-sm font-normal text-slate-700">
                    Cómputo desde el {mostrarFecha(r.inicioInvestigacion)}
                    {r.investigacionEstimada
                      ? ', estimado con el plazo máximo de derivación porque falta la fecha de recepción en la DT.'
                      : '.'}
                  </span>
                </>,
              ] as const,
              ...(r.remisionInforme
                ? [['Límite para remitir el informe', mostrarFecha(r.remisionInforme)] as const]
                : []),
              ...(r.pronunciamiento
                ? [['Límite de pronunciamiento DT', mostrarFecha(r.pronunciamiento)] as const]
                : []),
            ]}
          />
        );
      }}
    >
      <Fecha nombre="denuncia" label="Fecha de recepción de la denuncia" />
      <Opcion
        nombre="canal"
        label="Escenario de la denuncia"
        opciones={[
          ['interna', 'Empleador · investigación interna'],
          ['dt-directa', 'Dirección del Trabajo · denuncia directa'],
          ['dt-derivada', 'Empleador · derivada a la DT'],
        ]}
        alCambiar={(nuevo) => setCanal(nuevo as EscenarioLeyKarin)}
      />
      {canal === 'interna' && (
        <>
          <Fecha nombre="fin" label="Término de la investigación interna (opcional)" opcional />
          <Fecha
            nombre="recepcionInforme"
            label="Recepción del informe interno en la DT (opcional)"
            opcional
          />
        </>
      )}
      {canal === 'dt-derivada' && (
        <Fecha
          nombre="fechaRecepcionDT"
          label="Recepción de la derivación en la DT (opcional; si falta, se estima)"
          opcional
        />
      )}
      <Campo label="Feriados regionales o adicionales AAAA-MM-DD (opcional)">
        <input
          className={claseCampo}
          name="feriados"
          placeholder="Ej: 2026-06-07 2026-08-20"
          maxLength={300}
        />
      </Campo>
    </Formulario>
  );
}
