import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { formatCLP } from '@/lib/formatters';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { UTM } from '@/lib/values/constants';
import { FranquiciaSenceClient } from '../FranquiciaSenceClient';

const ficha = {
  path: '/sence/franquicia-tributaria',
  title: 'Franquicia SENCE 2027: Ley 21.850',
  tituloVisible: 'Calculadora Franquicia Tributaria SENCE 2027 (Ley N° 21.850)',
  description:
    'Simula el tope anual en UTM y CLP, la baja del 1,0% al 0,7% sobre 900 UTM y el copago obligatorio mínimo del 20% para rentas hasta 25 UTM bajo la Ley N° 21.850.',
  organismo: 'SENCE y el Servicio de Impuestos Internos (SII)',
  vigencia: `UTM referencial: ${formatCLP(UTM.valor)} (${UTM.fecha_actualizacion}) · Ley 19.518 y Ley N° 21.850`,
  padres: [{ href: '/sence', label: 'SENCE 2027' }],
  fuentes: [
    { href: 'https://www.sence.gob.cl/', label: 'SENCE · Franquicia Tributaria de Capacitación' },
    { href: 'https://www.sii.cl/', label: 'SII · Crédito por gastos de capacitación' },
    {
      href: 'https://www.bcn.cl/leychile/navegar?idNorma=1229250',
      label: 'BCN · Ley N° 21.850 (Reforma SENCE)',
    },
    {
      href: 'https://www.bcn.cl/leychile/navegar?idNorma=76201',
      label: 'BCN · Ley N° 19.518',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function FranquiciaTributariaSencePage() {
  return (
    <Pagina ficha={ficha}>
      <FranquiciaSenceClient />

      <section aria-labelledby="como-se-calcula-sence" className="max-w-3xl space-y-3">
        <h2 id="como-se-calcula-sence" className="text-2xl font-bold text-slate-900">
          Cómo funciona el cálculo paso a paso
        </h2>
        <p className="leading-relaxed text-slate-800">
          Primero se verifica si la empresa cumple las condiciones habilitantes: tributar en Primera
          Categoría, tener cotizaciones previsionales íntegramente pagadas y registrar una planilla
          anual de remuneraciones imponibles de al menos <strong>35 UTM</strong> (
          {formatCLP(35 * UTM.valor)}). Bajo ese piso no existe derecho a franquicia tributaria,
          aunque la pyme sí puede postular a programas gratuitos como{' '}
          <Link href="/empleo-chile/cursos-sence-gratis" className={claseEnlace}>
            Despega Mipe
          </Link>
          .
        </p>
        <p className="leading-relaxed text-slate-800">
          Luego se cruza el <strong>tope anual por tamaño de planilla</strong> (7 UTM, 9 UTM o 0,7%
          sobre 900 UTM con la Ley N° 21.850) con la <strong>cobertura individual según renta</strong>{' '}
          del trabajador (80% hasta 25 UTM, 50% entre 25 y 50 UTM, y 15% sobre 50 UTM). El menor
          entre el crédito acumulado de los cursos y el tope anual es el ahorro tributario efectivo
          que la empresa imputa en la Operación Renta del SII.
        </p>
      </section>

      <section aria-labelledby="faq-franquicia-sence" className="max-w-3xl space-y-2">
        <h2 id="faq-franquicia-sence" className="mb-3 text-2xl font-bold text-slate-900">
          Preguntas frecuentes sobre la reforma Ley N° 21.850
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Puede la empresa descontar el 20% de copago al trabajador?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            No. Está estrictamente prohibido trasladar el copago al trabajador mediante descuentos en
            planilla, convenios de devolución o cobros directos. El copago mínimo es de cargo
            exclusivo del empleador.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Qué ocurre si mi pyme tiene una planilla anual de 45 a 900 UTM?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Tu tope anual se mantiene en 9 UTM ({formatCLP(9 * UTM.valor)} con UTM referencial), pero
            en cursos para trabajadores con renta igual o inferior a 25 UTM la cobertura baja de 100%
            a 80%, por lo que la empresa deberá financiar al menos el 20% del valor del curso.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Cómo se controla la asistencia para no perder el crédito tributario?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            SENCE exige registros digitales de asistencia en tiempo real (validación biométrica o
            ClaveÚnica según modalidad presencial o e-learning). Sin el porcentaje mínimo de
            asistencia validado por el sistema oficial, el gasto no puede imputarse como franquicia.
          </p>
        </details>
      </section>

      <section aria-labelledby="enlaces-sence-franquicia" className="space-y-3">
        <h2 id="enlaces-sence-franquicia" className="text-2xl font-bold text-slate-900">
          Herramientas complementarias para empleadores y trabajadores
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/calculadoras/calculadora-costo-empleado-pyme',
              label: 'Calculadora de costo real de un empleado pyme',
              descripcion:
                'Estima remuneración imponible y cotizaciones del empleador para proyectar tu planilla anual.',
            },
            {
              href: '/calculadoras/calculadora-utm-clp',
              label: 'Conversor UTM a pesos chilenos',
              descripcion:
                'Convierte cualquier planilla o tope SENCE en UTM al valor mensual publicado por el SII.',
            },
          ]}
        />
      </section>
    </Pagina>
  );
}
