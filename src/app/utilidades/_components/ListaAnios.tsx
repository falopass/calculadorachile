import Link from 'next/link';

interface ListaAniosProps {
  /** Carpeta de la serie: «uf» o «utm». */
  serie: 'uf' | 'utm';
  anios: number[];
  actual: number;
}

/**
 * Todos los años de una serie. Antes solo se enlazaba el año anterior y el
 * siguiente, y los más antiguos quedaban a casi 30 clics de la portada.
 */
export default function ListaAnios({ serie, anios, actual }: ListaAniosProps) {
  const sigla = serie.toUpperCase();
  return (
    <nav aria-labelledby="otros-anios">
      <h2 id="otros-anios" className="text-2xl font-bold text-neutral-900">
        {sigla} de otros años
      </h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {anios.map((anio) => (
          <li key={anio}>
            {anio === actual ? (
              <span aria-current="page" className="inline-flex rounded-full border border-neutral-900 px-3 py-1 text-sm font-semibold tabular-nums text-neutral-900">
                {anio}
              </span>
            ) : (
              <Link
                href={`/${serie}/${anio}`}
                aria-label={`${sigla} ${anio}`}
                className="inline-flex rounded-full border border-neutral-300 px-3 py-1 text-sm tabular-nums text-neutral-800 hover:bg-neutral-50"
              >
                {anio}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
