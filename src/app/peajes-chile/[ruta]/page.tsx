import { notFound } from 'next/navigation';
import { MOP_PEAJES, RUTAS_PEAJES } from '@/data/peajes-chile';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP } from '@/lib/formatters';
import { SimuladorRuta } from '../simulador';

export const dynamicParams = false;
type Props = { params: Promise<{ ruta: string }> };

export function generateStaticParams() {
  return RUTAS_PEAJES.map(({ slug }) => ({ ruta: slug }));
}

async function cargarRuta({ params }: Props) {
  const { ruta: slug } = await params;
  const ruta = RUTAS_PEAJES.find((item) => item.slug === slug);
  if (!ruta) notFound();
  const ficha = {
    path: `/peajes-chile/${ruta.slug}`,
    title: `Peajes de Santiago a ${ruta.destino}`,
    description: ruta.recorrido,
    vigencia: `Tarifas ${ruta.anio} para autos y camionetas`,
    fuentes: [MOP_PEAJES, { href: ruta.fuente, label: 'Tarifario del tramo' }],
    organismo: 'cada concesionaria',
    padres: [
      { href: '/movilidad', label: 'Movilidad' },
      { href: '/peajes-chile', label: 'Peajes' },
    ],
  };
  return { ruta, ficha };
}

export async function generateMetadata(props: Props) {
  return buildPageMetadata((await cargarRuta(props)).ficha);
}

export default async function RutaPage(props: Props) {
  const { ruta, ficha } = await cargarRuta(props);
  return (
    <Pagina ficha={ficha}>
      <section aria-labelledby="plazas">
        <h2 id="plazas" className="mb-3 text-2xl font-semibold">
          Plazas y pórticos por sentido
        </h2>
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th scope="col" className="p-2">
                Peaje
              </th>
              <th scope="col" className="p-2">
                Normal
              </th>
              <th scope="col" className="p-2">
                Punta
              </th>
            </tr>
          </thead>
          <tbody>
            {ruta.plazas.map(({ nombre, tarifa }) => (
              <tr className="border-b border-slate-200" key={nombre}>
                <th scope="row" className="p-2 font-medium">
                  {nombre}
                </th>
                <td className="p-2">{formatCLP(tarifa[0])}</td>
                <td className="p-2">{formatCLP(tarifa[1])}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-slate-100 font-semibold">
              <th scope="row" className="p-2">
                Total de ida
              </th>
              <td className="p-2">
                {formatCLP(ruta.plazas.reduce((suma, { tarifa }) => suma + tarifa[0], 0))}
              </td>
              <td className="p-2">
                {formatCLP(ruta.plazas.reduce((suma, { tarifa }) => suma + tarifa[1], 0))}
              </td>
            </tr>
          </tfoot>
        </table>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed">
          Tarifas oficiales de referencia {ruta.anio} para autos y camionetas
          {ruta.anio < 2027
            ? ' (vigentes al 30 de diciembre de 2026 a la espera de que el MOP o la concesionaria publique el tarifario PDF 2027)'
            : ''}
          . El escenario punta aplica en plazas con tarifa diferenciada (como Ruta 68, accesos Ruta
          5 Norte o F-90 durante salidas y retornos masivos). No incluye pórticos urbanos de
          Santiago previos al enlace de salida.
        </p>
      </section>
      <SimuladorRuta km={ruta.km} tarifas={ruta.plazas.map(({ tarifa }) => tarifa)} />
      <section aria-labelledby="faq-peajes" className="max-w-3xl">
        <h2 id="faq-peajes" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes sobre esta ruta
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Sirve el mismo TAG de Santiago para los pórticos free-flow interurbanos?
          </summary>
          <p className="mt-2 leading-relaxed">
            Sí: tu TAG interoperable habilitado funciona en los pórticos free-flow y vías telepeaje
            de las principales autopistas interurbanas de Chile (Ruta 68, Ruta 5 Norte y Sur, Ruta
            57). Si pasas por un pórtico free-flow sin TAG o con TAG inhabilitado, regulariza dentro
            de 30 días en pasastesintag.cl o en el sitio de la concesionaria.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Cuándo aplica la tarifa punta o medidas como el peaje a luca?
          </summary>
          <p className="mt-2 leading-relaxed">
            La tarifa punta rige en las franjas de mayor flujo vehicular definidas por cada
            concesionaria (especialmente viernes por la tarde, domingos de retorno y fines de semana
            largos). En feriados masivos, el MOP suele anunciar rebajas puntuales (como peaje a
            luca) en horarios acotados antes de las horas peak.
          </p>
        </details>
      </section>
      <Tarjetas
        enlaces={[
          { href: '/peajes-chile', label: 'Ver otras rutas en Chile' },
          { href: '/valor-bencina-hoy', label: 'Consultar precio de la bencina hoy' },
          { href: '/pase-tardio-tag', label: 'Regularizar un paso sin TAG' },
        ]}
      />
    </Pagina>
  );
}
