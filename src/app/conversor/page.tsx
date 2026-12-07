import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { CONVERSION_PAIRS, FAMILIES, lowercaseFirstLetter } from '@/lib/conversions/units';
import ConversionDirectory from './ConversionDirectory';
import ProgrammaticPage from './ProgrammaticPage';
import { textLinkClass } from './styles';

const path = '/conversor';
const title = 'Conversor de unidades';
const description =
  'Convierte medidas de longitud, peso, presión de neumáticos, cocina (tazas, ml y gramos), superficie, píxeles, archivos y tallas de calzado Chile, EE. UU. y Europa.';
export const metadata = buildPageMetadata({ path, title, description });

const faq = [
  {
    question: '¿Cómo se convierten tazas a mililitros o gramos en cocina?',
    answer:
      'Usamos la taza medidora estándar de 240 ml. En líquidos como el agua, 1 taza pesa unos 240 g; en ingredientes secos cambia por densidad (1 taza de harina sin polvos son aprox. 120 g y de azúcar granulada, 198 g). Elige el ingrediente en el conversor.',
  },
  {
    question: '¿Las tallas de calzado Chile (CL) coinciden siempre con US y EU?',
    answer:
      'No siempre: la tabla es referencial y la equivalencia cambia entre hombre, mujer, niños y según la horma de cada marca. Lo más seguro al comprar online es medir el largo de tu pie en centímetros.',
  },
  {
    question: '¿Cómo invierto las unidades?',
    answer:
      'Haz clic en el enlace «Invertir» debajo del campo de entrada: el resultado pasa a ser el dato inicial para calcular en sentido contrario.',
  },
];

export default function ConversorPage() {
  return (
    <ProgrammaticPage
      path={path}
      title={title}
      description={description}
      crumbs={[{ label: 'Conversor' }]}
      faq={faq}
    >
      <ConversionDirectory />
      <section aria-labelledby="conversiones-disponibles">
        <h2 id="conversiones-disponibles" className="mb-4 text-2xl font-bold">
          Conversiones disponibles
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(FAMILIES).map(([key, family]) => (
            <div key={key}>
              <h3 className="mb-2 font-semibold">{family}</h3>
              <ul className="space-y-2 text-sm">
                {CONVERSION_PAIRS.filter((pair) => pair.family === key).map((pair) => (
                  <li key={pair.slug}>
                    <Link className={textLinkClass} href={'/conversor/' + pair.slug}>
                      {pair.from[0]} a {lowercaseFirstLetter(pair.to[0])}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </ProgrammaticPage>
  );
}
