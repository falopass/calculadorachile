import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP } from '@/lib/formatters';
import { MOP_PEAJES, RUTAS_PEAJES } from '@/data/peajes-chile';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';

const anios = [...new Set(RUTAS_PEAJES.map((ruta) => ruta.anio))].sort().join(' y ');

const ficha = {
  path: '/peajes-chile',
  title: 'Peajes en Chile por ruta y costo de bencina',
  description: `Consulta tarifas de ${anios} para autos y camionetas en diez rutas desde Santiago y simula el costo de ida o ida y vuelta.`,
  organismo: 'cada concesionaria',
  vigencia: `Tarifas de ${anios} según la ruta`,
  fuentes: [MOP_PEAJES],
  padres: [{ href: '/movilidad', label: 'Movilidad' }],
};

export const metadata = buildPageMetadata(ficha);

export default function PeajesPage() {
  return (
    <Pagina ficha={ficha}>
      <Tarjetas
        enlaces={RUTAS_PEAJES.map(({ slug, destino, plazas, km, anio }) => ({
          href: `/peajes-chile/${slug}`,
          label: `Santiago a ${destino}`,
          descripcion: `${km} km aprox. · ${formatCLP(plazas.reduce((suma, { tarifa }) => suma + tarifa[0], 0))} en peajes normales de ida (tarifas ${anio}).`,
        }))}
      />
    </Pagina>
  );
}
