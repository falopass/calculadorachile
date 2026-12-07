import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import { FICHAS_FINANZAS, FINANZAS } from './fichas';

const ficha = {
  path: FINANZAS.href,
  title: 'Calculadoras financieras y tributarias',
  description:
    'Simula depósitos a plazo, Impuesto Global Complementario, comisiones de venta e impuestos de aduana en Chile.',
  organismo: 'la entidad financiera o tributaria competente',
  vigencia: 'Fuentes revisadas el 7 de diciembre de 2026',
  fuentes: [...FICHAS_FINANZAS.global.fuentes],
};

export const metadata = buildPageMetadata(ficha);

export default function FinanzasPage() {
  return (
    <Pagina ficha={ficha}>
      <Tarjetas
        enlaces={[
          {
            href: '/deposito-a-plazo',
            label: 'Depósitos a plazo por banco',
            descripcion: 'Compara cotizaciones en pesos y UF.',
          },
          ...Object.values(FICHAS_FINANZAS).map(({ path, title, description }) => ({
            href: path,
            label: title,
            descripcion: description,
          })),
        ]}
      />
    </Pagina>
  );
}
