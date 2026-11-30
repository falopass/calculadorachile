import { contextoHonorarios, formatTasa } from '@/lib/values/honorarios-anio';
import { RETENCION_HONORARIOS_CALENDARIO } from '@/lib/values/constants';
import React from 'react';
import { ASIGNACION_FAMILIAR_2026 } from '@/lib/values/constants';
import { formatCLP } from '@/lib/formatters';
import { calculateFactorHoraExtra } from '@/lib/calculations/factor-hora-extra';

interface NormativeTableProps {
  calculatorId: string;
}

interface TableData {
  title: string;
  source: string;
  sourceUrl?: string;
  headers: string[];
  rows: (string | number)[][];
  note?: string;
  noteUrl?: string;
}

function formatFactorHoraExtra(jornadaSemanal: number): string {
  const { factor } = calculateFactorHoraExtra({ sueldoBase: 1, jornadaSemanal });
  return factor.toLocaleString('es-CL', {
    minimumFractionDigits: 7,
    maximumFractionDigits: 7,
  });
}

const NORMATIVE_DATA: Record<string, TableData> = {
  'sueldo-liquido': {
    title: 'Tabla de Tramos del Impuesto Único de Segunda Categoría (IUSC) 2026',
    source: 'Servicio de Impuestos Internos (SII) · D.L. 824 Art. 43',
    sourceUrl: 'https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2026.htm',
    headers: ['Tramo Imponible (UTM)', 'Factor Impuesto', 'Rebaja (UTM)', 'Tasa Máxima'],
    rows: [
      ['0 a 13,5 UTM', '0,00 (Exento)', '0,00 UTM', '0%'],
      ['Más de 13,5 a 30 UTM', '0,04', '0,54 UTM', '4%'],
      ['Más de 30 a 50 UTM', '0,08', '1,74 UTM', '8%'],
      ['Más de 50 a 70 UTM', '0,135', '4,49 UTM', '13,5%'],
      ['Más de 70 a 90 UTM', '0,23', '11,14 UTM', '23%'],
      ['Más de 90 a 120 UTM', '0,304', '17,80 UTM', '30,4%'],
      ['Más de 120 a 310 UTM', '0,35', '23,32 UTM', '35%'],
      ['Más de 310 UTM', '0,40', '38,82 UTM', '40%'],
    ],
    note: 'El impuesto se calcula sobre la remuneración imponible tras descontar AFP (tope 90 UF), salud y seguro de cesantía.',
  },
  'impuesto-segunda-categoria': {
    title: 'Escala Mensual del Impuesto Único de Segunda Categoría (SII)',
    source: 'Servicio de Impuestos Internos (SII) · Ley de la Renta',
    sourceUrl: 'https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2026.htm',
    headers: ['Rango Remuneración Neta (UTM)', 'Factor', 'Cantidad a Rebajar (UTM)'],
    rows: [
      ['0 a 13,5 UTM', 'Exento', '0,00 UTM'],
      ['13,5 a 30 UTM', '0,04', '0,54 UTM'],
      ['30 a 50 UTM', '0,08', '1,74 UTM'],
      ['50 a 70 UTM', '0,135', '4,49 UTM'],
      ['70 a 90 UTM', '0,23', '11,14 UTM'],
      ['90 a 120 UTM', '0,304', '17,80 UTM'],
      ['120 a 310 UTM', '0,35', '23,32 UTM'],
      ['Más de 310 UTM', '0,40', '38,82 UTM'],
    ],
    note: 'Tabla vigente mensual. Para obtener el monto en pesos (CLP), multiplica el valor en UTM por la UTM del mes en curso.',
  },
  'boleta-honorarios': {
    title: 'Retención de la boleta de honorarios por año',
    source: 'Servicio de Impuestos Internos (SII) · Ley 21.133',
    sourceUrl: 'https://www.sii.cl/destacados/boletas_honorarios/',
    headers: ['Año Calendario', 'Tasa de Retención', 'Factor bruto a líquido', 'Estado'],
    rows: Object.entries(RETENCION_HONORARIOS_CALENDARIO).map(([year, rate]) => [
      year === '2028' ? '2028 en adelante' : year,
      formatTasa(rate),
      (1 - rate / 100).toLocaleString('es-CL', { minimumFractionDigits: 4 }),
      Number(year) === contextoHonorarios().anio
        ? 'Vigente hoy'
        : Number(year) < contextoHonorarios().anio
          ? 'Histórico'
          : 'Próximo tramo',
    ]),
    note: 'Calendario de retención para financiar las obligaciones anuales de los trabajadores independientes (SII, Ley 21.133). Desde 2028 se mantiene la tasa final del calendario.',
  },
  'horas-extra': {
    title: 'Factores Oficiales de Horas Extraordinarias según Jornada Semanal',
    source: 'Dirección del Trabajo (DT) · Ley 21.561 (40 Horas)',
    sourceUrl: 'https://www.dt.gob.cl/portal/1628/w3-article-95182.html',
    headers: ['Jornada Semanal', 'Factor con recargo de 50%', 'Normativa Vigente'],
    rows: [
      ['42 horas semanales', formatFactorHoraExtra(42), 'Vigente desde 26 abril 2026 (Ley 21.561)'],
      ['44 horas semanales', formatFactorHoraExtra(44), 'Entre 26 abril 2024 y 25 abril 2026'],
      ['45 horas semanales', formatFactorHoraExtra(45), 'Jornada anterior a la reforma'],
      ['40 horas semanales', formatFactorHoraExtra(40), 'Implementación final (26 abril 2028)'],
    ],
    note: 'Fórmula DT para sueldo mensual: sueldo ÷ 30 × 28 ÷ (jornada semanal × 4) × 1,5. El factor ya incluye el recargo de 50%.',
  },
  'asignacion-familiar': {
    title: 'Tramos y Montos Oficiales de Asignación Familiar 2026',
    source: 'Superintendencia de Seguridad Social (SUSESO) · Ley 21.830',
    sourceUrl: 'https://www.suseso.cl',
    headers: ['Tramo de Ingreso', 'Renta Mensual Imponible', 'Valor por Carga Acreditada'],
    // Umbrales y montos salen de ASIGNACION_FAMILIAR_2026 (Ley 21.830, desde el 01-05-2026).
    // Misma lógica que calculateAsignacionFamiliar y el quick answer: tramo A/B/C «hasta» el
    // tope inclusive; tramo D «sobre» el tope C.
    rows: [
      [
        'Tramo A',
        `hasta ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.ingresoMaximoCLP)}`,
        formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.montoPorCargaCLP),
      ],
      [
        'Tramo B',
        `hasta ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoB.ingresoMaximoCLP)}`,
        formatCLP(ASIGNACION_FAMILIAR_2026.tramoB.montoPorCargaCLP),
      ],
      [
        'Tramo C',
        `hasta ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoC.ingresoMaximoCLP)}`,
        formatCLP(ASIGNACION_FAMILIAR_2026.tramoC.montoPorCargaCLP),
      ],
      [
        'Tramo D',
        `sobre ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoC.ingresoMaximoCLP)}`,
        formatCLP(0),
      ],
    ],
    note: 'Valores reajustados por ley. Si el beneficiario tiene causantes con invalidez, el monto de la asignación familiar se duplica.',
  },
  'comparador-afp': {
    title: 'Comisiones de AFP en Chile 2026 (Superintendencia de Pensiones)',
    source: 'Superintendencia de Pensiones (SP) · Previred',
    sourceUrl: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9897.html',
    headers: ['AFP', 'Comisión Dependiente', 'Cotización Total al Trabajador', 'Ranking Costo'],
    rows: [
      ['Uno', '0,46%', '10,46%', '#1 Más económica'],
      ['Modelo', '0,58%', '10,58%', '#2'],
      ['PlanVital', '1,16%', '11,16%', '#3'],
      ['Habitat', '1,27%', '11,27%', '#4'],
      ['Capital', '1,44%', '11,44%', '#5'],
      ['Cuprum', '1,44%', '11,44%', '#6'],
      ['ProVida', '1,45%', '11,45%', '#7 Más costosa'],
    ],
    note: 'Desde agosto de 2026 el Seguro de Invalidez y Sobrevivencia (SIS) es 1,78% de la remuneración imponible (Superintendencia de Pensiones). Es de cargo del empleador, se financia dentro de la cotización del Seguro Social (Ley 21.735) y no se descuenta al trabajador dependiente.',
    noteUrl: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9917.html',
  },
};

export function getNormativeTable(calculatorId: string): TableData | undefined {
  return NORMATIVE_DATA[calculatorId];
}

export default function CalculatorNormativeTable({ calculatorId }: NormativeTableProps) {
  const data = getNormativeTable(calculatorId);
  if (!data) return null;

  return (
    <section
      className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:mt-10 md:p-7"
      aria-label={data.title}
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary-600)]">
            Datos normativos oficiales 2026
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[var(--foreground)] md:text-xl">
            {data.title}
          </h2>
        </div>
        {data.sourceUrl ? (
          <a
            href={data.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-[var(--color-primary-600)] hover:underline self-start sm:self-auto mt-1 sm:mt-0"
          >
            Fuente: {data.source} ↗
          </a>
        ) : (
          <span className="text-xs text-[var(--foreground-muted)]">{data.source}</span>
        )}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--background-secondary)]/60">
              {data.headers.map((header, index) => (
                <th
                  key={index}
                  scope="col"
                  className="px-3.5 py-2.5 font-semibold text-[var(--foreground)] first:rounded-l-lg last:rounded-r-lg"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {data.rows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="hover:bg-[var(--background-secondary)]/30 transition-colors"
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={`px-3.5 py-2.5 text-[var(--foreground-secondary)] ${
                      cellIndex === 0 ? 'font-medium text-[var(--foreground)]' : ''
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.note && (
        <p className="mt-3 text-xs leading-relaxed text-[var(--foreground-muted)] border-t border-[var(--border)] pt-3">
          💡 <strong>Nota técnica:</strong> {data.note}
          {data.noteUrl && (
            <>
              {' '}
              <a
                href={data.noteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--color-primary-600)] hover:underline"
              >
                Ver fuente ↗
              </a>
            </>
          )}
        </p>
      )}
    </section>
  );
}
