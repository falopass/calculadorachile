'use client';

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
import { plazosLeyKarin } from '@/lib/tramites/ley-karin';

export default function CalculadoraKarin() {
  return (
    <Formulario
      resolver={(datos) => {
        const fecha = valor(datos, 'denuncia');
        const canal = valor(datos, 'canal');
        const feriados = valor(datos, 'feriados')
          .split(/[\s,]+/)
          .filter(Boolean);
        if (feriados.some((dia) => !fechaUTC(dia)))
          throw new Error('Ingresa los feriados adicionales en formato AAAA-MM-DD.');
        const r = plazosLeyKarin(
          fecha,
          feriados,
          canal === 'empresa' ? valor(datos, 'fin') : undefined,
          canal === 'empresa' ? valor(datos, 'recepcion') : undefined,
        );
        return (
          <Resultado
            filas={[
              ...(canal === 'empresa'
                ? [
                    ['Resguardo inmediato por el empleador', mostrarFecha(r.resguardo)] as const,
                    [
                      'Límite para derivar o avisar inicio a la DT',
                      mostrarFecha(r.derivacion),
                    ] as const,
                  ]
                : [
                    [
                      'Límite para que la DT solicite resguardo',
                      mostrarFecha(r.solicitudResguardoDT),
                    ] as const,
                  ]),
              [
                'Límite para terminar investigación desde la recepción',
                mostrarFecha(r.investigacion),
              ],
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
        label="Dónde se recibió"
        opciones={[
          ['empresa', 'Empleador'],
          ['dt', 'Dirección del Trabajo'],
        ]}
      />
      <Fecha nombre="fin" label="Término de la investigación interna (opcional)" opcional />
      <Fecha
        nombre="recepcion"
        label="Recepción del informe interno en la DT (opcional)"
        opcional
      />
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
