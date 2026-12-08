import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP } from '@/lib/formatters';
import { PGU_2027_REF } from '@/lib/estado-2027/bonos-2027';
import { SimuladorBonos2027 } from '../SimuladorBonos2027';

const ficha = {
  path: '/bonos-2027/pgu-2027',
  title: 'PGU 2027: aumento 65+ en septiembre y monto',
  tituloVisible: 'Pensión Garantizada Universal (PGU) 2027',
  description:
    'Simula tu PGU 2027 con el hito de septiembre de 2027 para mayores de 65 años (Ley 21.735), tramos de pensión base y reajuste anual IPC de febrero 2027.',
  organismo: 'el Instituto de Previsión Social (IPS) y la Superintendencia de Pensiones',
  vigencia: 'Base verificada feb 2026 · Reajuste IPC 1 feb 2027 · Aumento 65+ en sep 2027',
  padres: [{ href: '/bonos-2027', label: 'Bonos 2027' }],
  fuentes: [
    {
      label: 'ChileAtiende · Aumento gradual PGU Ley 21.735',
      href: 'https://www.chileatiende.gob.cl/fichas/130457-aumento-de-la-pension-garantizada-universal-pgu',
    },
    {
      label: 'Superintendencia de Pensiones · Valores PGU',
      href: 'https://www.spensiones.cl/portal/institucional/594/w3-article-16886.html',
    },
    {
      label: 'BCN · Ley 21.419 (PGU)',
      href: 'https://www.bcn.cl/leychile/navegar?idNorma=1171923',
    },
    {
      label: 'BCN · Ley 21.735 (Reforma de Pensiones)',
      href: 'https://www.bcn.cl/leychile/navegar?idNorma=1212060',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function Pgu2027Page() {
  return (
    <Pagina ficha={ficha}>
      <SimuladorBonos2027 modo="pgu" />

      <section aria-labelledby="calendario-gradual-pgu" className="space-y-4">
        <h2 id="calendario-gradual-pgu" className="text-2xl font-bold text-slate-900">
          Calendario gradual del aumento PGU (Ley 21.735)
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm text-slate-900">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Etapa legal
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Edad que accede al aumento máximo
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Referencia (base feb 2026)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Septiembre 2025</td>
                <td className="px-4 py-3">82 años o más</td>
                <td className="px-4 py-3">
                  Base $250.000 reajustada a {formatCLP(PGU_2027_REF.montoMaximoFeb2026CLP)} en feb 2026
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Septiembre 2026</td>
                <td className="px-4 py-3">75 años o más</td>
                <td className="px-4 py-3">
                  {formatCLP(PGU_2027_REF.montoMaximoFeb2026CLP)} (65–74 años reciben{' '}
                  {formatCLP(PGU_2027_REF.montoBaseFeb2026CLP)})
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-blue-900">Septiembre 2027</td>
                <td className="px-4 py-3 font-bold text-blue-900">Todas las personas de 65 años o más</td>
                <td className="px-4 py-3">
                  Monto máximo reajustado por IPC de febrero 2027 para toda la cohorte 65+
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
          Los umbrales de pensión base autofinanciada verificados a febrero de 2026 son{' '}
          <strong>{formatCLP(PGU_2027_REF.pensionInferiorFeb2026CLP)}</strong> (pensión inferior:
          PGU completa) y <strong>{formatCLP(PGU_2027_REF.pensionSuperiorFeb2026CLP)}</strong>{' '}
          (pensión superior: límite de acceso). Ambos cortes y los montos máximos se reajustan el 1
          de febrero de 2027 conforme a la variación anual del IPC 2026.
        </p>
      </section>

      <section aria-labelledby="enlaces-pgu" className="space-y-4">
        <h2 id="enlaces-pgu" className="text-2xl font-bold text-slate-900">
          Calculadoras previsionales y de beneficios relacionadas
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/calculadoras/calculadora-pgu',
              label: 'Calculadora PGU clásica',
              descripcion: 'Simula PGU mensual y pensión total con el calendario vigente.',
            },
            {
              href: '/calculadoras/calculadora-beneficio-anos-cotizados',
              label: 'Beneficio por Años Cotizados (BAC)',
              descripcion:
                'Calcula el aporte adicional de 0,1 UF por año cotizado creado por la Ley 21.735.',
            },
            {
              href: '/tramites/simulador-tramo-rsh',
              label: 'Simulador de tramo RSH',
              descripcion: 'Revisa tu focalización socioeconómica y beneficios complementarios.',
            },
            {
              href: '/bonos-2027',
              label: 'Hub Bonos 2027 en Chile',
              descripcion: 'Consulta Subsidio Eléctrico, Bono Marzo y el calendario completo 2027.',
            },
          ]}
        />
      </section>

      <section aria-labelledby="faq-pgu-2027" className="max-w-3xl space-y-2">
        <h2 id="faq-pgu-2027" className="mb-3 text-2xl font-bold text-slate-900">
          Preguntas frecuentes sobre la PGU en 2027
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            Si ya recibo PGU y tengo entre 65 y 74 años, ¿debo postular de nuevo en septiembre de 2027?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            No. Si ya eres beneficiario o beneficiaria de la PGU, el IPS aplica automáticamente el
            aumento al monto máximo en septiembre de 2027 (o el mes en que cumplas 75 años si esto
            ocurre antes de septiembre de 2027).
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Puedo recibir PGU en 2027 si sigo trabajando después de los 65 años?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Sí. La Ley 21.419 permite acceder a la PGU aunque continúes trabajando o todavía no te
            hayas pensionado, siempre que cumplas los 65 años, la residencia legal, no integrar el
            10% más rico y tener pensión base bajo el límite superior. Si sigues cotizando o emites
            boletas, revisa la{' '}
            <Link href="/calculadoras/calculadora-boleta-honorarios" className={claseEnlace}>
              calculadora de boleta de honorarios 2027
            </Link>{' '}
            o la{' '}
            <Link href="/calculadoras/calculadora-sueldo-liquido" className={claseEnlace}>
              calculadora de sueldo líquido
            </Link>
            .
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿La PGU se suma al Beneficio por Años Cotizados (BAC)?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Son beneficios distintos contemplados en la Reforma de Pensiones (Ley 21.735). El BAC
            entrega 0,1 UF por cada 12 meses cotizados (tope 2,5 UF) para pensionados de 65+ años
            que cumplan el mínimo de cotizaciones (120 meses mujeres hasta diciembre 2027; 240 meses
            hombres).
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Cuándo se publica el valor exacto en pesos de la PGU para 2027?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            La Superintendencia de Pensiones emite cada enero la resolución oficial con el reajuste
            que rige desde el 1 de febrero de 2027 según el IPC acumulado de 2026 informado por el
            INE. Puedes seguir el calendario completo en{' '}
            <Link href="/mes/enero-2027" className={claseEnlace}>
              enero 2027
            </Link>{' '}
            y en el{' '}
            <Link href="/bonos-2027" className={claseEnlace}>
              hub de bonos 2027
            </Link>
            .
          </p>
        </details>
      </section>
    </Pagina>
  );
}
