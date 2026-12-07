import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CONVERSION_PAIRS,
  convert,
  formatConversion,
  getConversionPair,
  lowercaseFirstLetter,
  SHOE_SOURCE,
} from '@/lib/conversions/units';
import { buildPageMetadata } from '@/lib/seo/metadata';
import Converter from '../Converter';
import ProgrammaticPage from '../ProgrammaticPage';
import { textLinkClass } from '../styles';

type Props = { params: Promise<{ par: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return CONVERSION_PAIRS.map(({ slug }) => ({ par: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { par } = await params;
  const pair = getConversionPair(par);
  if (!pair) notFound();
  const path = '/conversor/' + pair.slug;
  const title = pair.from[0] + ' a ' + lowercaseFirstLetter(pair.to[0]);
  const description =
    'Convierte ' +
    lowercaseFirstLetter(pair.from[0]) +
    ' a ' +
    lowercaseFirstLetter(pair.to[0]) +
    ' y consulta la tabla de referencia.';
  return buildPageMetadata({ path, title, description });
}

function describePair(pair: NonNullable<ReturnType<typeof getConversionPair>>): string {
  const from = lowercaseFirstLetter(pair.from[0]);
  const to = lowercaseFirstLetter(pair.to[0]);
  if (pair.kind === 'shoe') {
    return (
      'Equivalencia referencial de ' +
      from +
      ' a ' +
      to +
      ' para hombre, mujer y niños, con largo del pie en centímetros. La horma varía según cada marca.'
    );
  }
  if (pair.kind === 'density') {
    return (
      'Convierte ' +
      from +
      ' a ' +
      to +
      ' eligiendo el ingrediente (agua, harina sin polvos o azúcar granulada), con referencia de taza estándar de 240 ml.'
    );
  }
  if (pair.slug.includes('tazas')) {
    return (
      'Convierte ' +
      from +
      ' a ' +
      to +
      ' usando la taza medidora estándar de 240 ml, ideal para recetas de cocina y repostería.'
    );
  }
  if (pair.kind === 'dpi') {
    return (
      'Convierte ' +
      from +
      ' a ' +
      to +
      ' según resolución (72, 96 o 300 DPI) para diseño web, pantallas e impresión.'
    );
  }
  if (pair.family === 'presion') {
    return (
      'Convierte ' +
      from +
      ' a ' +
      to +
      ' al instante, útil para revisar la presión de neumáticos en bencineras de Chile o equipos industriales.'
    );
  }
  return (
    'Convierte ' +
    from +
    ' a ' +
    to +
    ' con el factor exacto del sistema internacional y consulta los valores más buscados en la tabla.'
  );
}

function buildPairFaq(pair: NonNullable<ReturnType<typeof getConversionPair>>) {
  if (pair.kind === 'shoe') {
    return [
      {
        question: '¿Cómo elegir bien mi talla Chile frente a US o EU?',
        answer:
          'Mide tu pie apoyado en el suelo desde el talón hasta el dedo más largo y busca esos centímetros en la tabla. En Chile el número suele diferir en 1 talla respecto de EU y cada marca (zapatillas deportivas, zapatos formales o botas) maneja su propia horma.',
      },
      {
        question: '¿La equivalencia es igual para hombre, mujer y niños?',
        answer:
          'No. Una misma talla US equivale a números chilenos distintos en hombre, mujer e infantil/juvenil. Selecciona primero el tipo de calzado en el conversor.',
      },
    ];
  }
  if (pair.kind === 'density' || pair.slug.includes('tazas')) {
    return [
      {
        question: '¿Cuántos ml tiene una taza estándar de cocina?',
        answer:
          'Una taza medidora estándar equivale a 240 ml (una taza de té o café común suele tener entre 200 y 300 ml). Para repostería precisa conviene usar taza medidora o balanza.',
      },
      {
        question: '¿Por qué 1 taza de harina no pesa lo mismo que 1 taza de agua o azúcar?',
        answer:
          'Porque la taza mide volumen y los gramos miden peso: 1 taza de agua pesa 240 g, pero 1 taza de harina sin polvos pesa cerca de 120 g y 1 taza de azúcar granulada, unos 198 g. Además influye si tamizas o aprietas el ingrediente.',
      },
    ];
  }
  if (pair.kind === 'dpi') {
    return [
      {
        question: '¿Qué resolución conviene elegir: 72, 96 o 300 DPI?',
        answer:
          'Usa 96 DPI como estándar de pantallas y diseño web (CSS), 72 DPI para referencias clásicas de pantalla y 300 DPI si vas a mandar un archivo a imprenta o fotografía.',
      },
      {
        question: '¿Cómo invierto la conversión manteniendo los mismos DPI?',
        answer:
          'Usa el botón «Invertir» debajo del campo de entrada: intercambia las unidades y conserva la resolución elegida.',
      },
    ];
  }
  if (pair.family === 'presion') {
    return [
      {
        question: '¿Qué unidad usan los infladores de neumáticos en Chile?',
        answer:
          'En Chile casi todos los compresores de bencineras marcan en PSI (lo habitual para un auto particular va entre 30 y 35 PSI), mientras muchos autos europeos indican la etiqueta de la puerta en bar o kPa.',
      },
      {
        question: '¿Cómo paso el resultado al sentido inverso?',
        answer:
          'Toca «Invertir» bajo el campo numérico para calcular al revés sin recargar la página.',
      },
    ];
  }
  if (pair.family === 'digital') {
    return [
      {
        question: '¿1 GB equivale a 1.000 MB o a 1.024 MB?',
        answer:
          'En el sistema decimal usado por fabricantes de discos, SSD y planes móviles en Chile, 1 GB equivale exactamente a 1.000 MB. Algunos sistemas operativos (como Windows) muestran gibibytes (1 GiB = 1.024 MiB), por eso un disco de 1 TB aparece con menos espacio nominal.',
      },
      {
        question: '¿Cómo hago la conversión inversa?',
        answer:
          'Haz clic en «Invertir» debajo del campo de entrada para pasar el resultado al sentido contrario.',
      },
    ];
  }
  return [
    {
      question:
        '¿Qué factor se usa para convertir ' +
        lowercaseFirstLetter(pair.from[0]) +
        ' a ' +
        lowercaseFirstLetter(pair.to[0]) +
        '?',
      answer:
        'Aplicamos los factores exactos de equivalencia del NIST (Sistema Internacional). Puedes cambiar el valor en el campo superior o tocar «Invertir» para hacer el cálculo al revés.',
    },
  ];
}

export default async function ParPage({ params }: Props) {
  const { par } = await params;
  const pair = getConversionPair(par);
  if (!pair) notFound();
  const path = '/conversor/' + pair.slug;
  const title = pair.from[0] + ' a ' + lowercaseFirstLetter(pair.to[0]);
  const isShoe = pair.kind === 'shoe';
  const description = describePair(pair);
  const faq = buildPairFaq(pair);
  const values = pair.values.length ? pair.values : [1, 2, 5, 10, 50, 100];

  return (
    <ProgrammaticPage
      path={path}
      title={title}
      description={description}
      crumbs={[{ label: 'Conversor', href: '/conversor' }, { label: title }]}
      faq={faq}
    >
      <Converter pair={pair} showReference />
      {!isShoe && (
        <div className="overflow-x-auto">
          <table className="w-full max-w-xl text-left tabular-nums">
            <caption className="mb-2 text-left text-xl font-bold">
              Tabla de referencia
              {pair.kind === 'dpi' ? ' a 96 DPI' : pair.kind === 'density' ? ' para agua' : ''}
            </caption>
            <thead>
              <tr>
                <th className="p-2" scope="col">
                  {pair.from[1]}
                </th>
                <th className="p-2" scope="col">
                  {pair.to[1]}
                </th>
              </tr>
            </thead>
            <tbody>
              {values.map((value) => (
                <tr key={value} className="border-t border-[var(--border)]">
                  <th scope="row" className="p-2">
                    {pair.values.includes(value) ? (
                      <Link className={textLinkClass} href={path + '/' + value}>
                        {formatConversion(value)}
                      </Link>
                    ) : (
                      formatConversion(value)
                    )}
                  </th>
                  <td className="p-2">{formatConversion(convert(pair, value)!)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {isShoe && pair.values.length > 0 && (
        <ul className="flex flex-wrap gap-3" aria-label="Tallas frecuentes">
          {pair.values.map((value) => (
            <li key={value}>
              <Link className={textLinkClass} href={path + '/' + value}>
                {formatConversion(value)} {pair.from[1]} a {pair.to[1]}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-4">
        <Link className={textLinkClass} href={'/conversor/' + pair.inverse}>
          Conversión inversa
        </Link>
        <a
          className={textLinkClass}
          href={
            isShoe
              ? SHOE_SOURCE
              : pair.kind === 'density'
                ? 'https://www.kingarthurbaking.com/learn/ingredient-weight-chart'
                : 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors'
          }
        >
          {isShoe
            ? 'Guía de tallas Bamers'
            : pair.kind === 'density'
              ? 'Referencia de pesos de ingredientes'
              : 'Factores de conversión del NIST'}
        </a>
      </div>
    </ProgrammaticPage>
  );
}
