import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import { PAD_FUENTES, PAD_VIGENCIA } from '@/data/bonos-pad-fonasa';
import { formatCLP } from '@/lib/formatters';
import { CONSULTAS_MLE } from '@/lib/q1-2027/arancel-fonasa-isapres';
import { buildPageMetadata } from '@/lib/seo/metadata';
import FonasaIsapreClient from './FonasaIsapreClient';

const ficha = {
  path: '/salud/arancel-fonasa-isapres-2027',
  title: 'Arancel Fonasa y excedentes de Isapre 2027',
  tituloVisible: 'Simulador de copago Fonasa, Bono PAD y excedentes de Isapre 2027',
  description:
    'Compara Copago Cero, consultas Fonasa por nivel y Bono PAD. Estima tus excedentes de Isapre y revisa cómo funciona la devolución anual de enero.',
  organismo: 'Fonasa y la Superintendencia de Salud',
  vigencia: 'Referencia para planificar 2027 · ' + PAD_VIGENCIA,
  fuentes: [
    { label: 'Fonasa · Cotizar bono', href: 'https://cotizar-bono.cloud-prd.fonasa.cl/' },
    {
      label: 'Fonasa · Arancel 2026 de consultas, página 3',
      href: 'https://redsalud.ssmso.cl/wp-content/uploads/2026/05/1-Libro-Arancel-MLE-2026.pdf#page=3',
    },
    {
      label: 'Superintendencia de Salud · Límites y devolución de excedentes',
      href: 'https://www.superdesalud.gob.cl/app/uploads/2024/10/compendio-procedimientos-ultima-version-09-10-26.pdf#page=190',
    },
    PAD_FUENTES[0],
    PAD_FUENTES[1],
    {
      label: 'ChileAtiende · Copago Cero',
      href: 'https://www.chileatiende.gob.cl/fichas/9793-copago-cero-de-fonasa',
    },
    {
      label: 'Superintendencia de Salud · Devolución anual de excedentes',
      href: 'https://www.superdesalud.gob.cl/noticias/2026/01/isapres-iniciaran-devolucion-masiva-de-excedentes-de-cotizacion-a-fines-de-enero-de-2026/',
    },
    {
      label: 'Superintendencia de Salud · Restitución por tabla de factores',
      href: 'https://www.superdesalud.gob.cl/noticias/2026/08/superintendencia-de-salud-informa-el-estado-de-avance-de-la-restitucion-de-cobros-en-exceso-por-tabla-de-factores/',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function ArancelFonasaPage() {
  return (
    <Pagina ficha={ficha}>
      <FonasaIsapreClient />
      <section className="max-w-3xl space-y-3 leading-relaxed">
        <h2 className="text-2xl font-bold">¿Qué cambia entre MAI, MLE y Bono PAD?</h2>
        <p>
          Los tramos A, B, C y D tienen Copago Cero en las prestaciones cubiertas de la red pública
          bajo Modalidad de Atención Institucional (MAI). En Libre Elección (MLE), los tramos B, C
          y D pueden comprar bonos a prestadores en convenio. El nivel pertenece al prestador.
        </p>
        <p>
          Para medicina general, código {CONSULTAS_MLE[0].codigo}, el copago de referencia es{' '}
          {CONSULTAS_MLE[0].valores.map(([, copago]) => formatCLP(copago)).join(' / ')} en los
          niveles 1, 2 y 3, respectivamente. Antes de comprar, confirma el código y el precio vigente
          en el cotizador de Fonasa.
        </p>
        <p>
          El Bono PAD cubre un paquete a precio conocido. Requiere orden médica y un prestador con
          convenio para ese diagnóstico. Pide el detalle de lo incluido y de posibles cobros extra.
        </p>
        <h2 className="text-2xl font-bold">¿Qué dinero devuelve la Isapre en enero?</h2>
        <p>
          Si el 7% supera el precio pactado, la diferencia puede generar excedentes para copagos y
          otras prestaciones. Tras una oferta de adecuación por excedentes que no aceptaste, puede
          regir un límite del 5% de la cotización legal. Verifica en tu cartola si se aplica.
        </p>
        <p>
          La Isapre tiene hasta el último día hábil de enero para devolver el saldo disponible
          al 31 de diciembre anterior.
          Para estimar enero de 2027 usa datos de 2026. La proyección supone doce meses iguales,
          sin retiros, reajustes ni intereses. Tu Isapre informa la fecha y el saldo efectivos.
        </p>
        <p>
          La Ley Corta de Isapres (21.674) contempla además la restitución de cobros en exceso por
          la tabla de factores. Esas cuotas dependen del plan de pago de cada aseguradora. Consulta
          los abonos en tu cuenta individual, pues el simulador los excluye.
        </p>
      </section>
      <Tarjetas enlaces={[
        { href: '/bono-pad', label: 'Catálogo de prestaciones y préstamos PAD' },
        { href: '/calculadoras/calculadora-licencia-medica', label: 'Calcular pago de licencia médica' },
        {
          href: '/guias/licencia-medica-fonasa-isapre-pago-compin-2027',
          label: 'Guía de licencias médicas, Fonasa, Isapre y COMPIN',
        },
      ]} />
    </Pagina>
  );
}
