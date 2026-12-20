import { notFound } from 'next/navigation';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { AEROLINEAS, BODEGA, REVISION, describirLimite } from '@/lib/q1-2027/equipaje-aerolineas';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { softwareApplicationSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { EquipajeCheckerClient } from '../EquipajeCheckerClient';

const textos = {
  latam: {
    title: 'Medidas de maleta de cabina LATAM y bolso en Chile 2027',
    description:
      'Comprueba si tu bolso cabe bajo el asiento de LATAM y cuánto pesa tu maleta de cabina. Compara Basic, Light y Full para viajar desde Chile en 2027.',
  },
  jetsmart: {
    title: 'Equipaje JetSMART Chile 2027: medidas, peso y tarifas',
    description:
      'Mide tu mochila para viajar con JetSMART desde Chile. Revisa los límites de cabina y bodega y compara el costo de agregar una maleta con un pack.',
  },
  sky: {
    title: 'Equipaje SKY Airline Chile 2027: precio, peso y medidas',
    description:
      'Revisa si tu bolso cumple las medidas de SKY Airline. Compara el precio de sumar una maleta a Basic con las tarifas Light, Standard, Max y Max Flex.',
  },
  iberia: {
    title: 'Equipaje de mano Iberia 2027: medidas y peso desde Chile',
    description:
      'Comprueba el tamaño de tu bolso y maleta de cabina en Iberia. Compara las tarifas de Turista y las opciones de bodega en vuelos de Chile a Madrid.',
  },
  copa: {
    title: 'Equipaje de mano Copa Airlines 2027: medidas y tarifas',
    description:
      'Comprueba las medidas del artículo personal y la maleta de cabina de Copa Airlines. Compara Basic, Classic y Full en vuelos desde Chile a Panamá.',
  },
};

type Props = { params: Promise<{ aerolinea: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return AEROLINEAS.map(({ slug }) => ({ aerolinea: slug }));
}

async function obtenerFicha({ params }: Props) {
  const { aerolinea } = await params;
  const regla = AEROLINEAS.find(({ slug }) => slug === aerolinea);
  if (!regla) notFound();
  const ficha = {
    ...textos[regla.slug],
    path: `/equipaje-aerolineas/${regla.slug}`,
    padres: [{ href: '/equipaje-aerolineas', label: 'Equipaje por aerolínea' }],
    organismo: regla.nombre,
    vigencia: REVISION,
    fuentes: regla.fuentes,
  };
  return { regla, ficha };
}

export async function generateMetadata(props: Props) {
  return buildPageMetadata((await obtenerFicha(props)).ficha);
}

export default async function AerolineaPage(props: Props) {
  const { regla, ficha } = await obtenerFicha(props);
  const aplicacion = softwareApplicationSchema({
    url: absoluteUrl(ficha.path),
    name: ficha.title,
    description: ficha.description,
    isBasedOn: ficha.fuentes.map(({ href }) => href),
  });

  return (
    <Pagina ficha={ficha}>
      <JsonLd data={{ ...aplicacion, '@type': 'WebApplication', applicationCategory: 'TravelApplication' }} />
      <dl className="grid gap-3 rounded-lg bg-blue-50 p-4 tabular-nums text-blue-950 sm:grid-cols-3">
        <div>
          <dt className="font-bold">Bolso bajo el asiento</dt>
          <dd>{describirLimite(regla.bolso)}</dd>
        </div>
        <div>
          <dt className="font-bold">Maleta de cabina</dt>
          <dd>{describirLimite(regla.cabina)}</dd>
        </div>
        <div>
          <dt className="font-bold">Bodega estándar</dt>
          <dd>{BODEGA.lineales} cm lineales · {BODEGA.peso} kg</dd>
        </div>
      </dl>
      {regla.bolso[3] === null && (
        <p>Confirma el peso del bolso con {regla.nombre}. La ficha de cabina solo indica sus medidas.</p>
      )}
      <EquipajeCheckerClient key={regla.slug} aerolinea={regla.slug} />
      <section aria-labelledby="tarifas" className="space-y-3">
        <h2 id="tarifas" className="text-2xl font-bold">Qué incluye cada tarifa de {regla.nombre}</h2>
        <p className="max-w-3xl leading-relaxed">{regla.detalle}</p>
        <table className="w-full table-fixed text-left text-sm sm:text-base">
          <caption className="pb-3 text-left">
            Todas incluyen un bolso personal. El equipaje adicional se cotiza por tramo.
          </caption>
          <thead>
            <tr className="bg-slate-100">
              <th scope="col" className="p-2">Tarifa</th>
              <th scope="col" className="p-2">Cabina · {regla.cabina[3]} kg</th>
              <th scope="col" className="p-2">Bodega · {BODEGA.peso} kg</th>
            </tr>
          </thead>
          <tbody>
            {regla.tarifas.map(([nombre, cabina, piezas]) => (
              <tr key={nombre} className="border-b border-slate-200">
                <th scope="row" className="p-2">{nombre}</th>
                <td className="p-2">{cabina ? '1 pieza' : 'Con costo'}</td>
                <td className="p-2">{piezas === 0 ? 'Con costo' : piezas === 1 ? '1 pieza' : '2 piezas'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>Revisa tu reserva para 2027, especialmente si otra compañía opera una conexión.</p>
      </section>
      <section aria-labelledby="otras" className="space-y-3">
        <h2 id="otras" className="text-2xl font-bold">Compara con otras aerolíneas</h2>
        <Tarjetas
          enlaces={AEROLINEAS.filter(({ slug }) => slug !== regla.slug).map(({ slug, nombre }) => ({
            href: `/equipaje-aerolineas/${slug}`,
            label: `Equipaje de ${nombre}`,
          }))}
        />
      </section>
    </Pagina>
  );
}
