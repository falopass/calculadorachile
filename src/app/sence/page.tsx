import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { formatCLP } from '@/lib/formatters';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { UTM } from '@/lib/values/constants';

const ficha = {
  path: '/sence',
  title: 'SENCE 2027: franquicia, cursos y subsidios',
  tituloVisible: 'SENCE en Chile 2027: Franquicia Tributaria, Cursos Gratis y Subsidios',
  description:
    'Guía práctica de SENCE 2027: simula la reforma de Franquicia Tributaria (Ley N° 21.850), accede a cursos gratis Despega Mipe y Talento Digital, y revisa BTM, SEJ y SUE.',
  organismo: 'el Servicio Nacional de Capacitación y Empleo (SENCE) y el SII',
  vigencia: `Valores en UTM referenciales con UTM ${formatCLP(UTM.valor)} (${UTM.fecha_actualizacion}) · Ley 19.518 y Ley N° 21.850`,
  fuentes: [
    { href: 'https://www.sence.gob.cl/', label: 'SENCE · Servicio Nacional de Capacitación y Empleo' },
    { href: 'https://www.sii.cl/', label: 'SII · Servicio de Impuestos Internos' },
    {
      href: 'https://www.bcn.cl/leychile/navegar?idNorma=1229250',
      label: 'BCN · Ley N° 21.850 (Reforma Franquicia SENCE)',
    },
    {
      href: 'https://www.bcn.cl/leychile/navegar?idNorma=76201',
      label: 'BCN · Ley N° 19.518 (Estatuto de Capacitación)',
    },
    { href: 'https://www.chileatiende.gob.cl/', label: 'ChileAtiende · Subsidios al Empleo' },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function SenceHubPage() {
  return (
    <Pagina ficha={ficha}>
      <section aria-labelledby="herramientas-sence" className="space-y-4">
        <h2 id="herramientas-sence" className="text-2xl font-bold text-slate-900">
          Herramientas y rutas clave de SENCE 2027
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/sence/franquicia-tributaria',
              label: 'Calculadora Franquicia Tributaria SENCE 2027 (Ley 21.850)',
              descripcion:
                'Compara el tope anual (1,0% a 0,7% sobre 900 UTM) y el nuevo copago obligatorio mínimo de 20% para rentas hasta 25 UTM.',
            },
            {
              href: '/empleo-chile/cursos-sence-gratis',
              label: 'Cursos SENCE gratis 2027: Despega Mipe y Talento Digital',
              descripcion:
                'Requisitos, becas 100% gratuitas en programación, datos, e-commerce y subsidios de conectividad y cuidado.',
            },
            {
              href: '/calculadoras/calculadora-bono-mujer-trabajadora',
              label: 'Calculadora Bono al Trabajo de la Mujer (BTM)',
              descripcion:
                'Simula anticipo mensual, reliquidación anual y tramos de renta SENCE para trabajadoras dependientes e independientes.',
            },
            {
              href: '/calculadoras/calculadora-subsidio-unificado-empleo',
              label: 'Calculadora Subsidio Unificado al Empleo (Ley 21.808)',
              descripcion:
                'Revisa la transición de BTM y SEJ hacia el Subsidio Unificado al Empleo y los aportes al trabajador y empleador.',
            },
          ]}
        />
      </section>

      <section aria-labelledby="resumen-reforma-sence" className="space-y-4">
        <h2 id="resumen-reforma-sence" className="text-2xl font-bold text-slate-900">
          Qué cambia en la Franquicia Tributaria SENCE desde 2027 (Ley N° 21.850)
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm text-slate-900">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Parámetro legal
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Esquema anterior (hasta 2026)
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Reforma Ley N° 21.850 (desde 2027)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-medium">Planilla anual &lt; 35 UTM</td>
                <td className="px-4 py-3">Sin derecho (0 UTM)</td>
                <td className="px-4 py-3">Sin derecho (0 UTM)</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-medium">Planilla 35 a menos de 45 UTM</td>
                <td className="px-4 py-3">Tope 7 UTM ({formatCLP(7 * UTM.valor)})</td>
                <td className="px-4 py-3">Tope 7 UTM ({formatCLP(7 * UTM.valor)})</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-medium">Planilla 45 a 900 UTM</td>
                <td className="px-4 py-3">Tope 9 UTM ({formatCLP(9 * UTM.valor)})</td>
                <td className="px-4 py-3">Tope 9 UTM ({formatCLP(9 * UTM.valor)})</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-medium">Planilla superior a 900 UTM</td>
                <td className="px-4 py-3">1,0% de la planilla anual imponible</td>
                <td className="px-4 py-3 font-semibold text-blue-900">
                  0,7% de la planilla anual imponible
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-medium">Cobertura renta &lt;= 25 UTM</td>
                <td className="px-4 py-3">100% (0% copago obligatorio)</td>
                <td className="px-4 py-3 font-semibold text-blue-900">
                  80% (copago mínimo 20% empresa)
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-medium">Cobertura renta &gt; 25 y &lt;= 50 UTM</td>
                <td className="px-4 py-3">50% (50% copago empresa)</td>
                <td className="px-4 py-3">50% (50% copago empresa)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">Cobertura renta &gt; 50 UTM</td>
                <td className="px-4 py-3">15% (85% copago empresa)</td>
                <td className="px-4 py-3">15% (85% copago empresa)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-800">
          El copago obligatorio de la empresa <strong>nunca puede trasladarse al trabajador</strong>{' '}
          ni descontarse de su liquidación de sueldo. Además, las capacitaciones requieren registro
          digital de asistencia en tiempo real y cotizaciones previsionales al día.
        </p>
      </section>

      <section aria-labelledby="subsidios-programas-sence" className="space-y-4">
        <h2 id="subsidios-programas-sence" className="text-2xl font-bold text-slate-900">
          Subsidios al empleo y ecosistema laboral conectado
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-lg font-semibold text-slate-900">
              Capacitación gratuita sin usar franquicia
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Si tu pyme tiene planilla menor a 35 UTM o eres persona natural buscando reconversión,
              existen programas públicos financiados al 100% por SENCE como{' '}
              <strong>Despega Mipe</strong> (marketing digital, finanzas, contabilidad, e-commerce y
              ofimática) y <strong>Talento Digital para Chile</strong> (programación, datos y
              ciberseguridad).
            </p>
            <p className="mt-3">
              <Link href="/empleo-chile/cursos-sence-gratis" className={claseEnlace}>
                Ver requisitos de cursos SENCE gratis 2027
              </Link>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-lg font-semibold text-slate-900">
              BTM, SEJ y transición al Subsidio Unificado al Empleo
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              SENCE administra el Bono al Trabajo de la Mujer (BTM), el Subsidio al Empleo Joven
              (SEJ) y la transición gradual hacia el Subsidio Unificado al Empleo (Ley 21.808). Revisa
              también nuestras herramientas de búsqueda laboral y sector público en el hub de empleo.
            </p>
            <p className="mt-3 flex flex-wrap gap-4">
              <Link href="/empleo-chile" className={claseEnlace}>
                Ir al hub Empleo Chile 2027
              </Link>
              <Link href="/cesantia" className={claseEnlace}>
                Hub Cesantía y AFC
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="guias-sence" className="space-y-3">
        <h2 id="guias-sence" className="text-2xl font-bold text-slate-900">
          Lecturas y guías en profundidad
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/guias/sence-2027-franquicia-tributaria-cursos-subsidios',
              label: 'Guía completa SENCE 2027: franquicia, cursos y subsidios',
              descripcion:
                'Explicación normativa de la Ley 21.850, flujo con OTIC/OTEC, declaración en el SII y compatibilidad con programas gratuitos.',
            },
            {
              href: '/blog/franquicia-tributaria-sence-ley-21850-2027',
              label: 'Reforma Franquicia Tributaria SENCE 2027 (Ley 21.850)',
              descripcion:
                'Ejemplos prácticos en pesos de cuánto sube el copago de la empresa y cómo planificar el presupuesto anual.',
            },
          ]}
        />
      </section>
    </Pagina>
  );
}
