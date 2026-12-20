import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import { formatCLP } from '@/lib/formatters';
import { UNIFORME, UTILES_ANUALES } from '@/lib/q1-2027/vuelta-a-clases';
import { buildPageMetadata } from '@/lib/seo/metadata';
import UtilesEscolaresClient from './UtilesEscolaresClient';

const ficha = {
  path: '/utiles-escolares-2027',
  title: 'Útiles escolares 2027 y uniformes en Chile',
  tituloVisible: 'Calculadora de presupuesto para la vuelta a clases 2027',
  description:
    'Calcula cuánto gastarás en útiles escolares y uniformes por hijo. Compara precios de referencia del SERNAC y descuenta bonos y útiles de Junaeb.',
  organismo: 'el SERNAC, Junaeb y la Superintendencia de Educación',
  vigencia: 'Proyección para 2027 con precios del estudio escolar 2026, sin reajuste por inflación.',
  fuentes: [
    {
      label: 'SERNAC · Reporte escolares 2026, sección 3',
      href: 'https://www.sernac.cl/portal/604/articles-88088_archivo_01.pdf#page=6',
    },
    { label: 'SERNAC · Cotizador escolar', href: 'https://www.sernac.cl/app/cotizador-escolar/' },
    {
      label: 'Junaeb · Programa de Útiles Escolares',
      href: 'https://www.chileatiende.gob.cl/fichas/2116-programa-de-utiles-escolares-pue',
    },
    {
      label: 'Mineduc y Supereduc · Reglas para las listas escolares',
      href: 'https://www.mineduc.cl/atencion-apoderados-conozcan-la-normativa-respecto-a-utiles-textos-y-uniformes-de-cara-al-regreso-a-clases/',
    },
    { label: 'Supereduc · Consultas y denuncias', href: 'https://www.supereduc.cl/' },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function UtilesEscolaresPage() {
  return (
    <Pagina ficha={ficha}>
      <UtilesEscolaresClient />
      <section className="max-w-3xl space-y-3 leading-relaxed">
        <h2 className="text-2xl font-bold">¿Cuánto cambia el presupuesto al cotizar?</h2>
        <p>
          El SERNAC estimó una lista anual de {formatCLP(UTILES_ANUALES.minimo)} a{' '}
          {formatCLP(UTILES_ANUALES.maximo)} por estudiante. La diferencia es de{' '}
          {formatCLP(UTILES_ANUALES.maximo - UTILES_ANUALES.minimo)} solo en útiles.
          El estudio duplica la lista semestral y considera una sola compra de uniforme.
        </p>
        <p>
          El uniforme parte en {formatCLP(UNIFORME.minimo)}. El máximo llega a{' '}
          {formatCLP(UNIFORME.jumper)} con jumper o {formatCLP(UNIFORME.pantalon)} con pantalón.
          Usamos la misma lista de referencia para los tres niveles. El precio intermedio es el
          punto medio de los extremos y la opción de marca usa el máximo como escenario de gasto.
        </p>
        <h2 className="text-2xl font-bold">¿Qué puedes descontar de la lista?</h2>
        <p>
          Junaeb entrega materiales mediante el Programa de Útiles Escolares (PUE), sin postulación.
          Confirma la cobertura en tu establecimiento. En prebásica los materiales se usan en grupo.
          En básica y media compara el set individual con la lista antes de comprar.
          Reserva los bonos para este cálculo solo si puedes usarlos en la fecha de compra.
        </p>
        <p>
          Según la Superintendencia de Educación, el colegio no puede exigir insumos de aseo u
          oficina ni imponer marcas, salvo excepciones debidamente justificadas. La falta de
          materiales no puede impedir que un estudiante entre a clases.
        </p>
      </section>
      <Tarjetas enlaces={[
        { href: '/bonos-2027/bono-marzo-2027', label: 'Calcular el Bono Marzo 2027' },
        { href: '/tramites/bono-logro-escolar', label: 'Consultar el Bono Logro Escolar' },
        {
          href: '/guias/utiles-escolares-y-uniformes-chile-2027-precios-sernac-junaeb',
          label: 'Guía de precios de útiles y uniformes',
        },
        {
          href: '/blog/lista-utiles-escolares-2027-por-curso-que-no-pueden-exigir',
          label: 'Lista por curso y materiales que no pueden exigir',
        },
      ]} />
    </Pagina>
  );
}
