'use client';

import { formatCLP } from '@/lib/formatters';
import { simularPrestamoPAD } from '@/lib/tramites/prestamo-pad';
import { Formulario, Numero, Resultado, cifra } from '@/app/tramites/_components/formulario';

export function PrestamoPAD({ copago, tope }: { copago: number; tope: number }) {
  if (tope === 0) {
    return (
      <p className="rounded-xl border border-slate-200 bg-white p-4 leading-relaxed">
        Esta prestación tiene un copago fijo de <strong>{formatCLP(copago)}</strong> y no contempla
        Préstamo de Salud PAD en el cuadro publicado por Fonasa. Consulta directamente en tu clínica
        o sucursal si existe otra forma de financiamiento.
      </p>
    );
  }

  return (
    <Formulario
      resolver={(datos) => {
        const r = simularPrestamoPAD(
          copago,
          cifra(datos, 'financiado'),
          cifra(datos, 'cuotas'),
          tope,
        );
        return (
          <Resultado
            filas={[
              ['Copago fijo PAD', formatCLP(copago)],
              ['Monto financiado con préstamo', formatCLP(r.financiado)],
              ['Pie o pago directo en caja', formatCLP(r.pie)],
              ['Cuota mensual referencial', formatCLP(r.cuota)],
            ]}
          />
        );
      }}
    >
      <Numero
        nombre="financiado"
        label="Monto a financiar con préstamo (CLP)"
        inicial={tope}
        max={tope}
      />
      <Numero nombre="cuotas" label="Número de cuotas" inicial={12} min={1} max={120} />
    </Formulario>
  );
}
