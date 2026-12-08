import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { buildPageMetadata } from '@/lib/seo/metadata';

const ficha = {
  path: '/empleo-chile/cursos-sence-gratis',
  title: 'Cursos SENCE gratis 2027 en Chile',
  tituloVisible: 'Cursos SENCE Gratis 2027: Despega Mipe, Talento Digital y Subsidios',
  description:
    'Guía operativa de cursos gratuitos SENCE en 2027: Despega Mipe para micro y pequeñas empresas, becas Talento Digital en tecnología y subsidios de empleo compatibles.',
  organismo: 'el Servicio Nacional de Capacitación y Empleo (SENCE)',
  vigencia: 'Programas públicos vigentes revisados al 8 de diciembre de 2026',
  padres: [{ href: '/empleo-chile', label: 'Empleo Chile 2027' }],
  fuentes: [
    { href: 'https://www.sence.gob.cl/', label: 'SENCE · Catálogo de Cursos Gratuitos' },
    { href: 'https://www.talentodigitalparachile.cl/', label: 'Talento Digital para Chile' },
    { href: 'https://www.chileatiende.gob.cl/', label: 'ChileAtiende · Programas SENCE' },
    { href: 'https://www.bne.cl/', label: 'Bolsa Nacional de Empleo (BNE)' },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function CursosSenceGratisPage() {
  return (
    <Pagina ficha={ficha}>
      <section aria-labelledby="programas-estrella" className="space-y-4">
        <h2 id="programas-estrella" className="text-2xl font-bold text-slate-900">
          Principales programas gratuitos SENCE para capacitarse en 2027
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-blue-800">
              Para pymes y emprendedores
            </p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">Despega Mipe</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-800">
              Programa de cursos gratuitos (principalmente en modalidad e-learning y también
              presenciales/semipresenciales según convocatoria) orientado a{' '}
              <strong>dueños, socios, representantes legales y trabajadores</strong> de micro y
              pequeñas empresas formalizadas.
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
              <li>
                Áreas clave: <strong>marketing digital, finanzas, contabilidad, e-commerce y ofimática</strong>.
              </li>
              <li>
                Ideal cuando la empresa no alcanza el piso de 35 UTM anuales para usar{' '}
                <Link href="/sence/franquicia-tributaria" className={claseEnlace}>
                  Franquicia Tributaria SENCE
                </Link>
                .
              </li>
              <li>Postulación con ClaveÚnica directamente en el portal de SENCE.</li>
            </ul>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-blue-800">
              Becas 100% gratuitas en tecnología
            </p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">
              Talento Digital para Chile (Reinvéntate / Trainee)
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-800">
              Iniciativa público-privada impulsada por SENCE, Corfo y el sector tecnológico que
              otorga becas 100% gratuitas en bootcamps intensivos para reconversión laboral e
              inserción en empleos TI.
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
              <li>
                Especialidades: <strong>programación, análisis y ciencia de datos, ciberseguridad y desarrollo de software</strong>.
              </li>
              <li>
                Contempla <strong>subsidio de conectividad o avance</strong> y{' '}
                <strong>apoyo económico para cuidado de dependientes</strong> según las bases de cada convocatoria.
              </li>
              <li>Requiere ClaveÚnica, pruebas de admisión online y cumplimiento de asistencia.</li>
            </ul>
          </article>
        </div>
      </section>

      <section aria-labelledby="comparativa-programas" className="space-y-4">
        <h2 id="comparativa-programas" className="text-2xl font-bold text-slate-900">
          Comparativa rápida: qué línea SENCE elegir según tu perfil
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm text-slate-900">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Programa SENCE
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Público objetivo
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Costo y apoyos
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Acceso oficial
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Despega Mipe</td>
                <td className="px-4 py-3">Dueños, socios, representantes y trabajadores de Mipes</td>
                <td className="px-4 py-3">100% gratuito · e-learning y presencial</td>
                <td className="px-4 py-3">sence.gob.cl con ClaveÚnica</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Talento Digital</td>
                <td className="px-4 py-3">Personas buscando reconversión TI (Reinvéntate / Trainee)</td>
                <td className="px-4 py-3">Beca 100% + subsidio conectividad/avance y cuidado</td>
                <td className="px-4 py-3">talentodigitalparachile.cl / sence.gob.cl</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-3 font-semibold">Cursos en Línea SENCE</td>
                <td className="px-4 py-3">Mayores de 18 años con RUT y ClaveÚnica (abiertos)</td>
                <td className="px-4 py-3">100% gratis, autoaprendizaje con certificado</td>
                <td className="px-4 py-3">eligetucurso.sence.cl</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold">Franquicia Tributaria (Ley 21.850)</td>
                <td className="px-4 py-3">Empresas 1ª Categoría con planilla &gt;= 35 UTM</td>
                <td className="px-4 py-3">Crédito SII (80%/50%/15%) con copago empresa obligatorio</td>
                <td className="px-4 py-3">
                  <Link href="/sence/franquicia-tributaria" className={claseEnlace}>
                    Simulador Ley 21.850
                  </Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="pasos-postular-cursos" className="max-w-3xl space-y-3">
        <h2 id="pasos-postular-cursos" className="text-2xl font-bold text-slate-900">
          Cómo postular sin perder el cupo en 2027
        </h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-800">
          <li>
            Activa tu <strong>ClaveÚnica</strong> y verifica que tu Registro Social de Hogares (RSH)
            esté actualizado si postulas a líneas focalizadas por tramo socioeconómico.
          </li>
          <li>
            Revisa la inscripción en la{' '}
            <a
              href="https://www.bne.cl/"
              target="_blank"
              rel="noopener noreferrer"
              className={claseEnlace}
            >
              Bolsa Nacional de Empleo (bne.cl)
            </a>
            , ya que varios cursos y los pagos del Fondo de Cesantía Solidario exigen perfil activo.
          </li>
          <li>
            Verifica los requisitos de asistencia digital en tiempo real (ClaveÚnica / registro en
            plataforma) antes de matricularte: abandonar sin justificación puede bloquear nuevas
            postulaciones durante el periodo.
          </li>
          <li>
            Al terminar, descarga el diploma o certificado SENCE e incorpóralo en tu currículum para{' '}
            <Link href="/empleo-chile" className={claseEnlace}>
              postulaciones en el sector privado o Empleos Públicos
            </Link>
            .
          </li>
        </ol>
      </section>

      <section aria-labelledby="subsidios-compatibles" className="space-y-3">
        <h2 id="subsidios-compatibles" className="text-2xl font-bold text-slate-900">
          Subsidios laborales SENCE y lecturas relacionadas
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/calculadoras/calculadora-bono-mujer-trabajadora',
              label: 'Calculadora Bono al Trabajo de la Mujer (BTM)',
              descripcion:
                'Revisa si calificas para el aporte SENCE mientras trabajas y te capacitas.',
            },
            {
              href: '/calculadoras/calculadora-subsidio-unificado-empleo',
              label: 'Calculadora Subsidio Unificado al Empleo (Ley 21.808)',
              descripcion:
                'Explora el nuevo marco que integra gradualmente BTM y SEJ.',
            },
            {
              href: '/blog/cursos-sence-gratis-despega-mipe-talento-digital-2027',
              label: 'Artículo: Cursos SENCE gratis 2027 (Despega Mipe y Talento Digital)',
              descripcion:
                'Detalle de fechas referenciales, filtros de admisión y consejos para elegir un curso con alta empleabilidad.',
            },
            {
              href: '/sence',
              label: 'Hub SENCE 2027',
              descripcion:
                'Todas las herramientas de Franquicia Tributaria, capacitación y subsidios SENCE en un lugar.',
            },
          ]}
        />
      </section>
    </Pagina>
  );
}
