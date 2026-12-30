import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP } from '@/lib/formatters';
import { BONO_MARZO_2027_BASE } from '@/lib/estado-2027/bonos-2027';
import { SimuladorBonos2027 } from '../SimuladorBonos2027';

const ficha = {
  path: '/bonos-2027/bono-marzo-2027',
  title: 'Bono Marzo 2027: montos, nóminas y cálculo',
  tituloVisible: 'Aporte Familiar Permanente 2027 (Ex Bono Marzo)',
  description:
    'Simula tu Bono Marzo 2027 por carga o familia sobre la base oficial 2026 ($66.834), conoce el reajuste IPC de febrero 2027 y revisa cuál de las 3 nóminas te toca.',
  organismo: 'el Instituto de Previsión Social (IPS) y la SUSESO',
  vigencia: 'Corte de causantes 31-12-2026 · Reajuste IPC oficial el 1 de febrero de 2027',
  padres: [{ href: '/bonos-2027', label: 'Bonos 2027' }],
  fuentes: [
    { label: 'Portal Aporte Familiar Permanente', href: 'https://www.aportefamiliar.cl/' },
    {
      label: 'ChileAtiende · Ficha Aporte Familiar Permanente',
      href: 'https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente',
    },
    {
      label: 'BCN · Ley 20.743 Aporte Familiar Permanente',
      href: 'https://www.bcn.cl/leychile/navegar?idNorma=1060484',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function BonoMarzo2027Page() {
  return (
    <Pagina ficha={ficha}>
      <SimuladorBonos2027 modo="marzo" />

      <section aria-labelledby="nominas-marzo-2027" className="space-y-4">
        <h2 id="nominas-marzo-2027" className="text-2xl font-bold text-slate-900">
          Las 3 nóminas de pago del Aporte Familiar Permanente 2027
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm text-slate-900">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Nómina
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Ventana de publicación
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Quiénes integran el grupo
                </th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3].map((n) => {
                const nomina = BONO_MARZO_2027_BASE.nominas[n as 1 | 2 | 3];
                return (
                  <tr key={nomina.numero} className="border-b border-slate-200 last:border-b-0">
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-blue-900">
                      Nómina {nomina.numero}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold">{nomina.ventana}</td>
                    <td className="px-4 py-3">{nomina.descripcion}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
          La Ley 20.743 establece que el monto se reajusta automáticamente el 1 de febrero de cada
          año según el 100% de la variación anual del IPC del año anterior. La cifra base verificada
          de 2026 es {formatCLP(BONO_MARZO_2027_BASE.montoBase2026CLP)}; el valor definitivo de
          2027 lo informan la SUSESO y el IPS al entrar febrero de 2027.
        </p>
      </section>

      <section aria-labelledby="enlaces-marzo" className="space-y-4">
        <h2 id="enlaces-marzo" className="text-2xl font-bold text-slate-900">
          Guías y calculadoras relacionadas
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/blog/bono-marzo-2027-fecha-de-pago-quienes-reciben-monto',
              label: 'Consultar Bono Marzo 2027 con RUT y fechas por grupo',
              descripcion: 'Paso a paso en aportefamiliar.cl y ventanas de febrero y marzo.',
            },
            {
              href: '/blog/aporte-familiar-permanente-2027-bono-marzo',
              label: 'Requisitos, monto y reajuste IPC del Aporte Familiar 2027',
              descripcion: 'Qué es, diferencia por carga vs familia y cómo reclamar.',
            },
            {
              href: '/calculadoras/calculadora-aporte-familiar-permanente',
              label: 'Calculadora Aporte Familiar Permanente 2027',
              descripcion: 'Estima tu pago por carga SUF, asignación familiar o grupo.',
            },
            {
              href: '/tramites/simulador-tramo-rsh',
              label: 'Simulador de tramo RSH',
              descripcion: 'Evalúa tu Cartola Hogar y otros beneficios compatibles en 2027.',
            },
          ]}
        />
      </section>

      <section aria-labelledby="faq-marzo" className="max-w-3xl space-y-2">
        <h2 id="faq-marzo" className="mb-3 text-2xl font-bold text-slate-900">
          Preguntas frecuentes sobre el Bono Marzo 2027
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Hay que postular al Aporte Familiar Permanente 2027?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            No existe postulación. El IPS determina automáticamente a quienes tenían causantes
            acreditados con pago vigente de Subsidio Familiar, Asignación Familiar o Maternal, o
            pertenecían a Chile Solidario / Seguridades y Oportunidades al 31 de diciembre de 2026.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Qué pasa si tengo cargas reconocidas pero mi sueldo supera el tramo C de Asignación Familiar?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Para generar derecho al Aporte Familiar Permanente, la carga familiar debe haber dado
            derecho al <strong>pago efectivo</strong> de Asignación Familiar o Maternal al 31 de
            diciembre de 2026 (tramos A, B o C). Quienes están en tramo D ($0 de pago) no generan
            Bono Marzo por esas cargas.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            Si pertenezco a Seguridades y Oportunidades y además tengo cargas con SUF, ¿cobro doble?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            No se duplican ambos conceptos. Cuando una familia cumple simultáneamente por cargas
            (SUF o Asignación Familiar) y por grupo familiar (Seguridades y Oportunidades), prima el
            pago por cada carga acreditada.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Qué plazo tengo para cobrar o reclamar si no aparezco en las nóminas?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Dispones de 9 meses desde la emisión del documento de pago para cobrarlo de forma
            presencial (si tienes CuentaRUT vigente suele depositarse directamente). Si cumples
            requisitos y no figuras en la tercera nómina, puedes ingresar un reclamo en{' '}
            <code>aportefamiliar.cl</code> dentro del plazo legal de un año desde su publicación.
            Revisa también el{' '}
            <Link href="/bonos-2027" className={claseEnlace}>
              calendario general de bonos 2027
            </Link>{' '}
            y los cambios de{' '}
            <Link href="/mes/enero-2027" className={claseEnlace}>
              enero 2027
            </Link>
            .
          </p>
        </details>
      </section>
    </Pagina>
  );
}
