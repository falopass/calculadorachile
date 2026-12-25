import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo/metadata';
import LoteriasPage from './LoteriasPage';

const info = {
  path: '/loterias',
  title: 'Loterías en Chile: Loto y Kino',
  description: 'Consulta resultados de Loto y Kino, compara un cartón y explora la matemática de los sorteos chilenos.',
};
export const metadata = buildPageMetadata(info);

const paginas = [
  { href: '/loterias/loto', title: 'Resultados del Loto', detalle: 'Último sorteo con comodín, Recargado, Revancha y Desquite, más el comparador de tu cartón.' },
  { href: '/loterias/kino', title: 'Resultados del Kino', detalle: 'Último sorteo con ganadores y premios, ReKino y RequeteKino. Compara tus 14 números.' },
  { href: '/loterias/probabilidades-impuesto-premios', title: 'Probabilidades e impuestos', detalle: 'Combinaciones exactas por categoría y tratamiento tributario de los premios.' },
];

export default function HubLoterias() {
  return (
    <LoteriasPage {...info} organismo="los operadores oficiales y el SII">
      <ul className="grid gap-3 sm:grid-cols-3">
        {paginas.map((pagina) => (
          <li className="rounded-xl border border-neutral-200 bg-neutral-50 p-4" key={pagina.href}>
            <Link className="font-bold text-primary underline underline-offset-4" href={pagina.href}>{pagina.title}</Link>
            <p className="mt-2 text-sm leading-6 text-neutral-700">{pagina.detalle}</p>
          </li>
        ))}
      </ul>
    </LoteriasPage>
  );
}
