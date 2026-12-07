import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '../_components/pagina';
import { HerramientasTramites } from '../herramientas';

const ficha = {
  path: '/tramites/simulador-tramo-rsh',
  title: 'Simulador de tramo del Registro Social de Hogares',
  description:
    'Calcula el ingreso equivalente de un hogar y explora los tramos del 40% al 100% con umbrales de escenario.',
  organismo: 'el Ministerio de Desarrollo Social y Familia',
  vigencia: 'Metodología CSE · Resolución Exenta 82 de 2023',
  padres: [{ href: '/tramites', label: 'Trámites' }],
  fuentes: [
    {
      label: 'MDSF · Orientaciones para el cálculo de la CSE',
      href: 'https://www.registrosocial.gob.cl/docs/Orientaciones_para_el_calculo_de_la_Calificacion_Socieconomica.pdf',
    },
    {
      label: 'Ventanilla Única Social · Cartola Hogar',
      href: 'https://www.ventanillaunicasocial.gob.cl/',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina ficha={ficha}>
      <HerramientasTramites tipo="rsh" />
      <p className="max-w-3xl leading-relaxed">
        La Calificación Socioeconómica (CSE) oficial la determina exclusivamente el Ministerio de
        Desarrollo Social y Familia (MDSF) cruzando el promedio de ingresos de los últimos 12 meses
        con bases administrativas (SII, Previred, AFC y Registro Civil), factores de edad,
        dependencia o discapacidad y evaluación de medios (como vehículos, bienes raíces o planes de
        salud). Esta herramienta no garantiza un tramo: usa siempre tu Cartola Hogar oficial para
        postular a bonos o subsidios.
      </p>
      <section aria-labelledby="faq-rsh" className="max-w-3xl">
        <h2 id="faq-rsh" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes sobre el RSH
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Por qué mi tramo del RSH puede ser más alto que mi sueldo actual?
          </summary>
          <p className="mt-2 leading-relaxed">
            Porque el MDSF promedia los ingresos formales de los últimos 12 meses de todos los
            integrantes del hogar, y además aplica la evaluación de medios (propiedades, avalúo de
            vehículos, cotización en Isapre o colegios particulares pagados). Si perdiste tu empleo
            hace poco, el cambio no siempre se refleja de inmediato.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Cómo actualizo mi Registro Social de Hogares si bajaron mis ingresos?
          </summary>
          <p className="mt-2 leading-relaxed">
            Ingresa con tu ClaveÚnica en registrosocial.gob.cl o en la Ventanilla Única Social y
            solicita una actualización de ingresos o composición del hogar, o haz el trámite en tu
            municipalidad. Las solicitudes aprobadas suelen reflejarse en el corte mensual siguiente
            de la Cartola Hogar.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Para qué sirve el índice de necesidades del RSH?
          </summary>
          <p className="mt-2 leading-relaxed">
            Reconoce economías de escala y mayores gastos del hogar: no cuesta lo mismo mantener a
            una persona sola que a una familia con niños, personas mayores o integrantes con
            discapacidad o dependencia. Al dividir el ingreso del hogar por ese índice se obtiene el
            ingreso equivalente.
          </p>
        </details>
      </section>
    </Pagina>
  );
}
