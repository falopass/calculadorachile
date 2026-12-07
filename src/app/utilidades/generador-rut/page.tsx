import { buildPageMetadata } from '@/lib/seo/metadata';
import PaginaUtilidad from '../_components/PaginaUtilidad';
import { UTILIDADES_REVISADO, otrasUtilidades } from '../_components/catalogo';
import GeneradorRutCliente from './GeneradorRutCliente';

const PATH = '/utilidades/generador-rut';
const TITULO = 'Generador de RUT de prueba con DV válido';
const RESPUESTA =
  'Genera RUT chilenos ficticios con dígito verificador correcto (módulo 11) para probar formularios, bases de datos y sistemas. No corresponden a personas identificadas ni sirven para trámites.';

export const metadata = buildPageMetadata({
  path: PATH,
  title: TITULO,
  description:
    'Genera RUT de prueba con dígito verificador válido (módulo 11) en lote: con puntos, con guion o sin formato. Para testing de software, no para trámites.',
  keywords: ['generador de rut', 'rut de prueba', 'rut aleatorio', 'rut válido para pruebas'],
});

export default function Page() {
  const faqs = [
    {
      question: '¿Cómo se calcula el dígito verificador del RUT?',
      answer:
        'Se multiplica cada dígito del cuerpo, de derecha a izquierda, por la serie 2, 3, 4, 5, 6, 7 (y se repite), se suman los productos y se calcula 11 menos el resto de dividir por 11. Si da 11 el DV es 0 y si da 10 es K.',
    },
    {
      question: '¿Puedo usar estos RUT para un trámite o una compra?',
      answer:
        'No. Son números generados al azar solo para pruebas de software. Usar un RUT ajeno o inventado para identificarte ante un tercero puede constituir un delito.',
    },
    {
      question: '¿Los RUT generados existen?',
      answer:
        'Un número con DV válido puede coincidir por azar con un RUT asignado. Por eso no deben publicarse ni asociarse a datos personales reales; úsalos en ambientes de prueba.',
    },
  ];

  return (
    <PaginaUtilidad
      path={PATH}
      migas={[{ name: 'Inicio', path: '/' }, { name: 'Utilidades', path: '/utilidades' }, { name: 'Generador de RUT' }]}
      eyebrow="Utilidades diarias"
      titulo={TITULO}
      respuesta={RESPUESTA}
      dateModified={UTILIDADES_REVISADO}
      enlaces={[
        { href: '/calculadoras/validador-rut', label: 'Validador de RUT', description: 'Comprueba si un RUT tiene el dígito verificador correcto.' },
        ...otrasUtilidades('generador-rut', 3),
      ]}
      faqs={faqs}
      despues={
        <section aria-labelledby="uso-qa-rut">
          <h2 id="uso-qa-rut" className="text-2xl font-bold text-neutral-900">
            Uso correcto en pruebas QA y desarrollo
          </h2>
          <p className="mt-3">
            Esta herramienta genera números sintéticos entre <strong>5.000.000 y 29.999.999</strong> con dígito verificador válido según módulo 11, pensados para poblar ambientes de desarrollo, bases de datos de staging, pruebas unitarias y validadores de formularios.
          </p>
          <p className="mt-3">
            <strong>No los uses en producción ni para trámites reales:</strong> aunque el número se genere al azar, puede coincidir con el RUN de una persona real. Nunca asocies estos valores a nombres reales ni los emplees para suplantar identidad ante comercios, bancos u organismos públicos.
          </p>
        </section>
      }
    >
      <GeneradorRutCliente />
    </PaginaUtilidad>
  );
}
