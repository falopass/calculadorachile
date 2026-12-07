import { buildPageMetadata } from '@/lib/seo/metadata';
import AstrologiaPage from '../AstrologiaPage';
import NumerologiaForm from './NumerologiaForm';

const info = {
  path: '/astrologia/numerologia',
  title: 'Numerología pitagórica por nombre y fecha',
  description: 'Calcula tu camino de vida, número de expresión y año personal con reducción pitagórica.',
};

export const metadata = buildPageMetadata(info);
export const revalidate = 86400;

export default function NumerologiaPage() {
  return (
    <AstrologiaPage {...info}>
      <NumerologiaForm anioInicial={Number(new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', year: 'numeric' }).format(new Date()))} />
      <section className="mt-6 max-w-2xl">
        <h2 className="text-xl font-bold">Método de cálculo</h2>
        <p className="mt-2 leading-7 text-neutral-700">El camino de vida suma los dígitos de la fecha de nacimiento. La expresión asigna valores del 1 al 9 a las letras de A a Z en ciclos, tratando los acentos como su letra base. El año personal suma los dígitos del día, mes y año consultado. Cada total se reduce a un dígito o se conserva si llega a 11, 22 o 33.</p>
      </section>
    </AstrologiaPage>
  );
}
