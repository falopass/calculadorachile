import Link from 'next/link';
import { EVENTOS_CHILE } from '@/data/eventos-chile';

/** Enlaces a todas las páginas de /cuantos-dias-faltan. */
export default function CuentasRegresivas({ className = 'mt-10' }: { className?: string }) {
  return (
    <section className={className} aria-labelledby="cuentas-regresivas">
      <h2 id="cuentas-regresivas" className="text-2xl font-bold text-neutral-900">
        Cuántos días faltan para…
      </h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {EVENTOS_CHILE.map((e) => (
          <li key={e.slug}>
            <Link
              href={`/cuantos-dias-faltan/${e.slug}`}
              className="inline-flex rounded-full border border-neutral-300 px-3 py-1 text-sm text-neutral-800 hover:bg-neutral-50"
            >
              {e.nombre}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
