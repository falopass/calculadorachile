import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  convert,
  formatConversion,
  getConversionPair,
  lowercaseFirstLetter,
  parseConversionRouteValue,
  PREBUILT_CONVERSIONS,
} from '@/lib/conversions/units';
import { buildPageMetadata } from '@/lib/seo/metadata';
import Converter from '../../Converter';
import ProgrammaticPage from '../../ProgrammaticPage';
import { textLinkClass } from '../../styles';

type Props = { params: Promise<{ par: string; valor: string }> };
export const dynamic = 'force-static';
export const dynamicParams = true;
export const revalidate = 604800;

export function generateStaticParams() {
  return PREBUILT_CONVERSIONS;
}

async function getPage(params: Props['params']) {
  const { par, valor } = await params;
  const pair = getConversionPair(par);
  const value = parseConversionRouteValue(valor);
  if (!pair || value === null) notFound();
  const parent = '/conversor/' + pair.slug;
  const path = parent + '/' + encodeURIComponent(valor);
  const label = formatConversion(value) + ' ' + pair.from[1];
  const title = label + ' a ' + pair.to[1];
  const result = convert(pair, value);
  const context = pair.kind === 'dpi' ? ' a 96 DPI' : pair.kind === 'density' ? ' para agua' : '';
  const description =
    pair.kind === 'shoe'
      ? 'Consulta la equivalencia para ' + label + ' por tipo de calzado y largo del pie.'
      : result === null
        ? 'Convierte ' + label + ' a ' + pair.to[1] + ' y ajusta el valor con el conversor.'
        : label + ' equivalen a ' + formatConversion(result) + ' ' + pair.to[1] + context + '.';
  const noIndex = valor !== String(value) || !pair.values.includes(value);
  return { pair, value, parent, path, title, description, noIndex };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path, title, description, noIndex } = await getPage(params);
  return buildPageMetadata({ path, title, description, noIndex });
}

export default async function ValorPage({ params }: Props) {
  const { pair, value, parent, path, title, description } = await getPage(params);
  const pairTitle = pair.from[0] + ' a ' + lowercaseFirstLetter(pair.to[0]);
  const label = formatConversion(value) + ' ' + pair.from[1];
  const faq =
    pair.kind === 'shoe'
      ? [
          {
            question: '¿Por qué ' + label + ' cambia entre hombre, mujer y niños?',
            answer:
              'Porque las escalas US y CL no coinciden entre categorías y cada marca usa hormas distintas. Selecciona el tipo de calzado arriba y confirma el largo de tu pie en centímetros antes de comprar.',
          },
        ]
      : pair.kind === 'density' || pair.slug.includes('tazas')
        ? [
            {
              question: '¿La equivalencia de ' + label + ' sirve para ingredientes secos y líquidos?',
              answer:
                'La taza de referencia mide 240 ml. En líquidos como el agua 1 ml pesa 1 g, pero en ingredientes secos (harina, azúcar) el peso cambia según su densidad y cómo se llene la taza; elige el ingrediente arriba para ajustar el resultado.',
            },
          ]
        : pair.kind === 'dpi'
          ? [
              {
                question: '¿Cambia la medida de ' + label + ' si voy a imprimir?',
                answer:
                  'Sí: en pantalla suele usarse 96 DPI, mientras que para imprenta o fotografía conviene cambiar la resolución a 300 DPI en el selector superior.',
              },
            ]
          : [
              {
                question: '¿Cómo calculo otra medida distinta a ' + label + '?',
                answer:
                  'Escribe cualquier número en el campo superior (acepta decimales con coma o punto) o toca «Invertir» para pasar de ' +
                  pair.to[1] +
                  ' a ' +
                  pair.from[1] +
                  '.',
              },
            ];

  return (
    <ProgrammaticPage
      path={path}
      title={title}
      description={description}
      crumbs={[
        { label: 'Conversor', href: '/conversor' },
        { label: pairTitle, href: parent },
        { label: title },
      ]}
      faq={faq}
    >
      <Converter pair={pair} initialValue={value} />
      <Link className={textLinkClass} href={parent}>
        Ver tabla de {lowercaseFirstLetter(pairTitle)}
      </Link>
    </ProgrammaticPage>
  );
}
