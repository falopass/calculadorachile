import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP } from '@/lib/formatters';
import {
  BONO_MARZO_2027_BASE,
  PGU_2027_REF,
} from '@/lib/estado-2027/bonos-2027';
import { INGRESO_MINIMO, RETENCION_HONORARIOS_CALENDARIO } from '@/lib/values/constants';
import { SimuladorBonos2027 } from './SimuladorBonos2027';

const ficha = {
  path: '/bonos-2027',
  title: 'Bonos 2027 en Chile: simulador y calendario',
  tituloVisible: 'Bonos y beneficios estatales 2027 en Chile',
  description:
    'Revisa qué bonos y subsidios 2027 te tocan según tu RSH, edad y cargas: Bono Niñez, Subsidio Eléctrico, Bono Marzo, Bono de Invierno y PGU.',
  organismo: 'el IPS, ChileAtiende, el Ministerio de Energía y el MDSF',
  vigencia: 'Datos verificados al 30 de diciembre de 2026 · Montos IPC 2027 sujetos a decreto',
  fuentes: [
    { label: 'ChileAtiende · Red de Protección Social', href: 'https://www.chileatiende.gob.cl/' },
    { label: 'Subsidio Eléctrico · 6ª Convocatoria', href: 'https://www.subsidioelectrico.cl/' },
    { label: 'Aporte Familiar Permanente · IPS', href: 'https://www.aportefamiliar.cl/' },
    { label: 'BCN · Ley 21.735 Reforma de Pensiones', href: 'https://www.bcn.cl/leychile/navegar?idNorma=1212060' },
    { label: 'BCN · Ley 21.830 Ingreso Mínimo', href: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354' },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function Bonos2027Page() {
  return (
    <Pagina ficha={ficha}>
      <SimuladorBonos2027 modo="hub" />

      <section aria-labelledby="simuladores-especificos" className="space-y-4">
        <h2 id="simuladores-especificos" className="text-2xl font-bold text-slate-900">
          Simuladores específicos de beneficios 2027
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/bonos-2027/apoyo-contratacion-2027',
              label: 'Apoyo a la contratación 2027 (seguimiento)',
              descripcion:
                'Anuncio de Cadena Nacional sin bases publicadas: qué se sabe y comparación con el SUE vigente ($554.392).',
            },
            {
              href: '/bonos-2027/bono-apoyo-ninez-2027',
              label: 'Bono por hijo de $50.000 o $100.000',
              descripcion:
                'Se paga a partir del 13 de enero de 2027: quién lo recibe y cuánto le toca a tu hogar.',
            },
            {
              href: '/bonos-2027/subsidio-electrico-2027',
              label: 'Subsidio Eléctrico 2027 (6ª Convocatoria)',
              descripcion:
                'Cerró el 23 de diciembre: revisa requisito al día (11 ene), resultados (1 mar) y descuentos de $18.216 a $32.790.',
            },
            {
              href: '/guias/chao-contribuciones-2027-adultos-mayores-65',
              label: 'Chao Contribuciones 2027 (65+ años)',
              descripcion:
                'Exención 100% vivienda principal sin límite de renta ni avalúo. Plazo extendido al 30 de junio de 2027.',
            },
            {
              href: '/blog/bonos-sector-publico-2027-vacaciones-escolaridad-ley-21866',
              label: 'Bonos Sector Público 2027 (Ley 21.866)',
              descripcion:
                'Bono de Vacaciones ene ($118.109), Escolaridad mar/jun ($93.266 + $39.399) y Cargo Fiscal ($64.350).',
            },
            {
              href: '/guias/bono-calefaccion-invierno-chile',
              label: 'Bono de Invierno 2027 (IPS)',
              descripcion:
                '$81.257 en mayo de 2027 para pensionados de 65 o más años que cumplan los requisitos (Ley 21.866).',
            },
            {
              href: '/bonos-2027/bono-marzo-2027',
              label: 'Aporte Familiar Permanente 2027 (Ex Bono Marzo)',
              descripcion: `Base 2026 verificada de ${formatCLP(BONO_MARZO_2027_BASE.montoBase2026CLP)} más reajuste IPC de febrero 2027 y consulta de las 3 nóminas.`,
            },
            {
              href: '/bonos-2027/pgu-2027',
              label: 'PGU 2027 y hito 65+ en septiembre',
              descripcion: `Simula el paso desde ${formatCLP(PGU_2027_REF.montoBaseFeb2026CLP)} al monto máximo (${formatCLP(PGU_2027_REF.montoMaximoFeb2026CLP)} base feb 2026) con la Ley 21.735.`,
            },
            {
              href: '/tramites/simulador-tramo-rsh',
              label: 'Simulador de tramo del Registro Social de Hogares',
              descripcion:
                'Calcula tu ingreso equivalente y revisa cómo influye el tramo del 40% al 90% en tu Cartola Hogar.',
            },
          ]}
        />
      </section>

      <section aria-labelledby="hitos-economicos-2027" className="space-y-4">
        <h2 id="hitos-economicos-2027" className="text-2xl font-bold text-slate-900">
          Cambios legales y económicos clave que parten en 2027
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm text-slate-900">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Tema / Beneficio
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Dato oficial verificado
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Qué falta por decreto 2027
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Boleta de Honorarios (Ley 21.133)</td>
                <td className="px-4 py-3">
                  Sube de {RETENCION_HONORARIOS_CALENDARIO[2026].toLocaleString('es-CL')}% a{' '}
                  <strong>{RETENCION_HONORARIOS_CALENDARIO[2027]},0%</strong> el 1 de enero de 2027.
                </td>
                <td className="px-4 py-3">Confirmado por ley; no requiere decreto adicional.</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Subsidio Eléctrico (6ª Convocatoria)</td>
                <td className="px-4 py-3">
                  Cerró 23 dic 2026 · al día al 11 ene 2027 · $18.216 / $23.676 / $32.790 (6 cuotas).
                </td>
                <td className="px-4 py-3">Resultados oficiales el 1 de marzo de 2027.</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Sueldo Mínimo (Ley 21.830)</td>
                <td className="px-4 py-3">
                  {formatCLP(INGRESO_MINIMO.mensual)} vigente desde el 1 de mayo de 2026 (jornada 42 h).
                </td>
                <td className="px-4 py-3">
                  Decreto de Hacienda (hasta 15-01-2027) por IPC acumulado mayo–dic 2026.
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Aporte Familiar Permanente</td>
                <td className="px-4 py-3">
                  Corte de causantes 31-12-2026 · Base 2026: {formatCLP(BONO_MARZO_2027_BASE.montoBase2026CLP)}.
                </td>
                <td className="px-4 py-3">
                  Reajuste IPC anual 2026 informado por SUSESO/IPS el 1 de febrero de 2027.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold">PGU (Ley 21.419 y Ley 21.735)</td>
                <td className="px-4 py-3">
                  Hito septiembre 2027: aumento máximo para todas las personas de 65+ años.
                </td>
                <td className="px-4 py-3">
                  Reajuste automático por IPC del 1 de febrero de 2027 sobre base $231.732 / $250.275.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="herramientas-relacionadas" className="space-y-4">
        <h2 id="herramientas-relacionadas" className="text-2xl font-bold text-slate-900">
          Calculadoras relacionadas para preparar 2027
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/calculadoras/calculadora-boleta-honorarios',
              label: 'Calculadora de Boleta de Honorarios 2027 (16%)',
              descripcion:
                'Calcula el líquido o el bruto exacto con la nueva retención del 16,0% desde el 1 de enero de 2027.',
            },
            {
              href: '/calculadoras/calculadora-sueldo-liquido',
              label: 'Calculadora de Sueldo Líquido',
              descripcion:
                'Estima AFP, salud, seguro de cesantía e impuesto único con tus remuneraciones actuales.',
            },
            {
              href: '/calculadoras/calculadora-bono-mujer-trabajadora',
              label: 'Calculadora Bono al Trabajo de la Mujer (BTM)',
              descripcion:
                'Revisa tramos SENCE, anticipo mensual y reliquidación anual para beneficiarias vigentes.',
            },
            {
              href: '/mes/enero-2027',
              label: 'Enero 2027 en Chile: feriados y vencimientos',
              descripcion:
                'Consulta el calendario oficial de enero 2027, jornada laboral y cambios que entran en vigor.',
            },
          ]}
        />
      </section>

      <section aria-labelledby="faq-bonos-2027" className="max-w-3xl space-y-2">
        <h2 id="faq-bonos-2027" className="mb-3 text-2xl font-bold text-slate-900">
          Preguntas frecuentes sobre los bonos 2027
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Por qué algunos montos 2027 se muestran en base 2026 y otros ya están confirmados?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Porque la 6ª Convocatoria del Subsidio Eléctrico ($18.216, $23.676 y $32.790) y la
            retención de honorarios (16,0%) ya tienen montos o tasas fijados oficialmente. En
            cambio, el Aporte Familiar Permanente, la PGU y el Sueldo Mínimo se reajustan por ley
            con el IPC anual de 2026 que publica el INE en enero de 2027; hasta que se dicte cada
            decreto o resolución, se informa la base verificada más reciente.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Necesito postular a todos los bonos del IPS en 2027?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            No. El Aporte Familiar Permanente (Ex Bono Marzo), el Bono de $30.000 por hijo (Ley
            21.840), el nuevo bono de $50.000 o $100.000 por hijo y los aguinaldos de pensionados IPS son automáticos si cumples los causantes en
            la fecha de corte. En cambio, el Subsidio Eléctrico, la PGU (si aún no la recibes) y el
            Subsidio Unificado de Empleo (SUE) requieren postulación o solicitud formal con
            ClaveÚnica.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Cómo sé si mi tramo del Registro Social de Hogares me sirve para 2027?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Descarga tu Cartola Hogar en registrosocial.gob.cl con ClaveÚnica. Como referencia
            general, el 40% habilita Subsidio Eléctrico (6ª convocatoria) y SUE primer año; el 60%
            habilita SUF y Gratuidad; el 80% habilita programas de vivienda DS1 tramo 2 y Bono
            Bodas de Oro; y la PGU excluye únicamente al 10% más rico. Puedes explorar escenarios en
            nuestro{' '}
            <Link href="/tramites/simulador-tramo-rsh" className={claseEnlace}>
              simulador de tramo RSH
            </Link>
            .
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-semibold text-slate-900">
            ¿Dónde reviso pagos pendientes de bonos sin caer en estafas?
          </summary>
          <p className="mt-2 leading-relaxed text-slate-800">
            Usa solo portales oficiales con dominio <code>.gob.cl</code> o sitios institucionales
            verificados: ChileAtiende (chileatiende.gob.cl), aportefamiliar.cl,
            subsidioelectrico.cl y nolocobraste.cl de BancoEstado. Ningún organismo público cobra
            comisión ni solicita claves bancarias por mensajes de texto o WhatsApp.
          </p>
        </details>
      </section>
    </Pagina>
  );
}
