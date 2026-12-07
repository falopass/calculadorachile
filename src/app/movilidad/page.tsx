import { buildPageMetadata } from '@/lib/seo/metadata';
import { MOP_PEAJES } from '@/data/peajes-chile';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';

const ficha = {
  path: '/movilidad',
  title: 'Movilidad en Chile: peajes, TAG y transporte',
  description:
    'Simula peajes y combustible, revisa el pago tardío de TAG, la restricción vehicular y el gasto mensual de transporte en Santiago.',
  organismo: 'la autoridad de transporte o la concesionaria',
  fuentes: [
    MOP_PEAJES,
    {
      href: 'https://www.red.cl/tarifas-y-recargas/conoce-las-tarifas/',
      label: 'Red Movilidad · Tarifas',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function MovilidadPage() {
  return (
    <Pagina ficha={ficha}>
      <Tarjetas
        enlaces={[
          {
            href: '/peajes-chile',
            label: 'Peajes por ruta',
            descripcion: 'Tarifas por plaza y estimador de combustible.',
          },
          {
            href: '/pase-tardio-tag',
            label: 'Pago tardío sin TAG',
            descripcion: 'Calcula el plazo y el recargo de la concesionaria.',
          },
          {
            href: '/restriccion-vehicular-santiago',
            label: 'Restricción vehicular en Santiago',
            descripcion: 'Consulta el calendario 2026 según el dígito y el sello.',
          },
          {
            href: '/movilidad/tarifa-metro-bip',
            label: 'Tarifas Metro y bip!',
            descripcion: 'Estima el gasto mensual con TNE, tarifa adulto mayor y Dale QR.',
          },
        ]}
      />
    </Pagina>
  );
}
