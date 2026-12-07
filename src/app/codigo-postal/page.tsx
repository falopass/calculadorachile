import Link from 'next/link';
import {
  COMUNAS_POSTALES,
  CORREOS_URL,
  GEONAMES_URL,
  REGIONES_POSTALES,
  getComunaPostal,
} from '@/data/codigos-postales-chile';
import { buildPageMetadata } from '@/lib/seo/metadata';
import ProgrammaticPage from '@/app/conversor/ProgrammaticPage';
import { textLinkClass } from '@/app/conversor/styles';
import ComunaDirectory from './ComunaDirectory';

const path = '/codigo-postal';
const title = 'Códigos postales de Chile por comuna';
const description =
  'Busca el código postal de referencia de las 346 comunas de Chile. Filtra por región y consulta en CorreosChile el código exacto de tu calle y número.';
export const metadata = buildPageMetadata({ path, title, description });

const faq = [
  {
    question: '¿Cuál es el código postal de Chile?',
    answer:
      'En Chile no existe un código postal único para todo el país ni uno solo por comuna: cada dirección exacta (calle y número) tiene su propio código postal de 7 dígitos, verificable en correos.cl.',
  },
  {
    question: '¿Sirve el código comunal de 7 dígitos para compras online o encomiendas?',
    answer:
      'El código comunal es solo referencial (por ejemplo, para formularios generales que piden código de comuna o ciudad). Para encomiendas o compras internacionales (AliExpress, Amazon, Shein), conviene confirmar siempre el código exacto de tu calle y número en correos.cl para evitar retrasos.',
  },
];

export default function CodigoPostalPage() {
  return (
    <ProgrammaticPage
      path={path}
      title={title}
      description={description}
      crumbs={[{ label: 'Códigos postales' }]}
      faq={faq}
    >
      <p className="text-sm text-[var(--foreground-secondary)]">
        Importante: el código de 7 dígitos listado abajo es el <strong>código comunal referencial</strong>. En Chile cada calle y número tiene un código postal propio verificable en{' '}
        <a className={textLinkClass} href={CORREOS_URL}>
          correos.cl (buscador oficial de CorreosChile)
        </a>
        .
      </p>
      <ComunaDirectory
        entries={COMUNAS_POSTALES.map(({ slug, nombre, region, codigoPostal }) => ({
          slug,
          nombre,
          region,
          codigoPostal,
        }))}
        regions={REGIONES_POSTALES.map(({ nombre }) => nombre)}
        basePath={path}
      />
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm sm:text-base">
          <caption className="mb-3 text-left text-2xl font-bold">
            Códigos de las capitales regionales
          </caption>
          <thead>
            <tr>
              <th scope="col" className="p-2">
                Región
              </th>
              <th scope="col" className="p-2">
                Capital
              </th>
              <th scope="col" className="p-2">
                Código
              </th>
            </tr>
          </thead>
          <tbody>
            {REGIONES_POSTALES.map(({ nombre, capital }) => {
              const comuna = getComunaPostal(capital)!;
              return (
                <tr key={capital} className="border-t border-[var(--border)]">
                  <th scope="row" className="p-2">
                    {nombre}
                  </th>
                  <td className="p-2">
                    <Link className={textLinkClass} href={path + '/' + capital}>
                      {comuna.nombre}
                    </Link>
                  </td>
                  <td className="p-2 font-mono">{comuna.codigoPostal}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-[var(--foreground-secondary)]">
        Códigos comunales de referencia de{' '}
        <a className={textLinkClass} href={GEONAMES_URL}>
          GeoNames (CC BY 4.0)
        </a>
        . La consulta por dirección corresponde a CorreosChile.
      </p>
    </ProgrammaticPage>
  );
}
