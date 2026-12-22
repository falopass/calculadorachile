import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP } from '@/lib/formatters';
import { MOP_PEAJES, RUTAS_PEAJES } from '@/data/peajes-chile';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';

// Mientras alguna ruta siga con el tarifario anterior, la portada no anuncia el año nuevo.
const anio = Math.min(...RUTAS_PEAJES.map((ruta) => ruta.anio));

const ficha = {
  path: '/peajes-chile',
  title: 'Peajes en Chile por ruta y costo de bencina',
  description: `Consulta tarifas ${anio} para autos y camionetas en diez rutas desde Santiago y simula el costo de ida o ida y vuelta.`,
  organismo: 'cada concesionaria',
  vigencia: `Tarifas ${anio}`,
  fuentes: [MOP_PEAJES],
  padres: [{ href: '/movilidad', label: 'Movilidad' }],
};

export const metadata = buildPageMetadata(ficha);

export default function PeajesPage() {
  return (
    <Pagina ficha={ficha}>
      <Tarjetas
        enlaces={RUTAS_PEAJES.map(({ slug, destino, plazas, km }) => ({
          href: `/peajes-chile/${slug}`,
          label: `Santiago a ${destino}`,
          descripcion: `${km} km aprox. · ${formatCLP(plazas.reduce((suma, { tarifa }) => suma + tarifa[0], 0))} en peajes normales de ida.`,
        }))}
      />
    </Pagina>
  );
}
