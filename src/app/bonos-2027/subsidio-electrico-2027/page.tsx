import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP } from '@/lib/formatters';
import { SUBSIDIO_ELECTRICO_6A_2027 } from '@/lib/estado-2027/bonos-2027';
import { SimuladorBonos2027 } from '../SimuladorBonos2027';

const ficha = {
  path: '/bonos-2027/subsidio-electrico-2027',
  // W10 (2026-12-20): title y meta para 2027, no atados solo al plazo de diciembre.
  title: 'Subsidio Eléctrico 2027: requisitos y simulador de descuento',
  tituloVisible: 'Subsidio Eléctrico 2027 — 6ª Convocatoria',
  description:
    'Requisitos del Subsidio Eléctrico 2027 (6ª convocatoria, postulación del 7 al 23-12-2026) y simula tu descuento semestral: $18.216, $23.676 o $32.790.',
  organismo: 'el Ministerio de Energía y la Superintendencia de Electricidad y Combustibles (SEC)',
  vigencia: 'Postulaciones 7 al 23 de diciembre de 2026 · Descuento desde marzo 2027',
  padres: [{ href: '/bonos-2027', label: 'Bonos 2027' }],
  fuentes: [
    { label: 'Portal oficial Subsidio Eléctrico', href: 'https://www.subsidioelectrico.cl/' },
    {
      label: 'ChileAtiende · Ficha Subsidio Eléctrico',
      href: 'https://www.chileatiende.gob.cl/fichas/124375-subsidio-electrico',
    },
    {
      label: 'BCN · Ley 21.667 de estabilización tarifaria',
      href: 'https://www.bcn.cl/leychile/navegar?idNorma=1203005',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function SubsidioElectrico2027Page() {
  return (
    <Pagina ficha={ficha}>
      <SimuladorBonos2027 modo="electrico" />

      <section aria-labelledby="tabla-montos-6a" className="space-y-4">
        <h2 id="tabla-montos-6a" className="text-2xl font-bold text-slate-900">
          Montos oficiales de la 6ª convocatoria (1er semestre 2027)
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm text-slate-900">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Integrantes del hogar (RSH)
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Descuento semestral oficial
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Referencia mensual (6 cuotas)
                </th>
              </tr>
            </thead>
            <tbody>
              {SUBSIDIO_ELECTRICO_6A_2027.tramos.map((tramo) => (
                <tr key={tramo.id} className="border-b border-slate-200 last:border-b-0">
                  <td className="px-4 py-3 font-semibold">{tramo.etiqueta}</td>
                  <td className="px-4 py-3 font-bold text-blue-900">
                    {formatCLP(tramo.montoSemestralCLP)}
                  </td>
                  <td className="px-4 py-3">{formatCLP(tramo.cuotaMensualReferencialCLP)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
          El descuento se aplica directamente sobre la cuenta de electricidad a partir de marzo de
          2027. Si en un mes el descuento supera el monto facturado, el saldo remanente se abona a
          las boletas siguientes dentro del semestre correspondiente.
        </p>
      </section>

      <section aria-labelledby="pasos-postulacion" className="max-w-3xl space-y-3">
        <h2 id="pasos-postulacion" className="text-2xl font-bold text-slate-900">
          Cómo postular a la 6ª convocatoria (7 al 23 de diciembre de 2026)
        </h2>
        <ol className="list-decimal space-y-2 pl-5 text-slate-800">
          <li>
            Verifica que tu hogar figure en el <strong>40% más vulnerable del RSH</strong> (o que
            cuente con un paciente electrodependiente inscrito en el registro oficial).
          </li>
          <li>
            Confirma que la cuenta de electricidad esté <strong>al día o con convenio de pago</strong>{' '}
            vigente con tu distribuidora o cooperativa eléctrica.
          </li>
          <li>
            Anota el <strong>Número de Cliente</strong> que aparece en la parte superior de tu
            boleta (sin dígito verificador ni guion, según indique tu empresa distribuidora).
          </li>
          <li>
            Ingresa a <code>subsidioelectrico.cl</code> con tu <strong>ClaveÚnica</strong>,
            selecciona región, comuna, empresa eléctrica, ingresa el número de cliente y un correo
            electrónico o teléfono para recibir el comprobante.
          </li>
        </ol>
      </section>

      <section aria-labelledby="enlaces-electrico" className="space-y-4">
        <h2 id="enlaces-electrico" className="text-2xl font-bold text-slate-900">
          Herramientas útiles para tu cuenta y presupuesto 2027
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/calculadoras/calculadora-cuenta-luz',
              label: 'Calculadora de Cuenta de Luz',
              descripcion: 'Estima tu consumo mensual en kWh y el impacto del subsidio en tu boleta.',
            },
            {
              href: '/tramites/simulador-tramo-rsh',
              label: 'Simulador de tramo RSH',
              descripcion: 'Comprueba cómo se calcula el ingreso equivalente de tu Cartola Hogar.',
            },
            {
              href: '/bonos-2027',
              label: 'Hub Bonos 2027 en Chile',
              descripcion: 'Cruza todos los beneficios 2027 compatibles con tu grupo familiar.',
            },
            {
              href: '/calculadoras/calculadora-sueldo-liquido',
              label: 'Calculadora de Sueldo Líquido',
              descripcion: 'Ordena tus ingresos netos mensuales junto a tus gastos fijos.',
            },
          ]}
        />
      </section>

      <section aria-labelledby="faq-electrico" className="max-w-3xl space-y-2">
        <h2 id="faq-electrico" className="mb-3 text-2xl font-bold text-slate-900">
          Preguntas frecuentes sobre la 6ª convocatoria
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Puedo postular si soy arrendatario y la boleta está a nombre del dueño?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Sí. El beneficio no exige ser propietario de la vivienda ni titular comercial de la
            cuenta: basta ser cliente residencial (arrendatario, allegado o propietario) e ingresar
            el Número de Cliente del medidor donde reside tu hogar inscrito en el RSH.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Qué ocurre si tengo un paciente electrodependiente y mi tramo RSH es superior al 40%?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Los hogares con personas inscritas en el Registro de Pacientes Electrodependientes
            tienen prioridad de asignación y flexibilidad normativa respecto del corte general del
            40%, además de canales de convenio con la distribuidora. Revisa que tu inscripción esté
            vigente ante la SEC y tu empresa eléctrica.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Cuándo veré el descuento en mi boleta de electricidad?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Los resultados de la 6ª convocatoria y el inicio de la aplicación del descuento en las
            boletas de electricidad están programados a partir de marzo de 2027 para cubrir el
            primer semestre de 2027.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Cómo se compara con otras ayudas del primer trimestre 2027?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            El Subsidio Eléctrico es compatible con el{' '}
            <Link href="/bonos-2027/bono-marzo-2027" className={claseEnlace}>
              Aporte Familiar Permanente 2027 (Ex Bono Marzo)
            </Link>{' '}
            y con la{' '}
            <Link href="/bonos-2027/pgu-2027" className={claseEnlace}>
              PGU 2027
            </Link>
            . También puedes revisar el calendario general en{' '}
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
