import Link from 'next/link';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, collectionPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import CuentasRegresivas from './_components/CuentasRegresivas';
import { UTILIDADES_DIARIAS, rutaUtilidad } from './_components/catalogo';

const PATH = '/utilidades';
const TITULO = 'Utilidades diarias gratis';
const DESCRIPCION =
  'Herramientas rápidas para el día a día en Chile: números a letras, generador de RUT de prueba, contador de palabras, ruleta, amigo secreto, código QR y cronómetro.';

export const metadata = buildPageMetadata({
  path: PATH,
  title: TITULO,
  description: DESCRIPCION,
  keywords: ['utilidades online', 'herramientas gratis', 'números a letras', 'amigo secreto', 'generador qr'],
});

const DATOS_Y_TIEMPO = [
  { href: '/escala-de-notas', titulo: 'Escala de notas', descripcion: 'Tabla de puntaje a nota de 1,0 a 7,0 con la exigencia que elijas.' },
  { href: '/uf-hoy', titulo: 'UF hoy', descripcion: 'Valor oficial de la UF de hoy, mañana y del mes.' },
  { href: '/hora-en-chile', titulo: 'Hora en Chile', descripcion: 'Hora oficial en el continente, Magallanes e Isla de Pascua.' },
  { href: '/cambio-de-hora-chile', titulo: 'Cambio de hora', descripcion: 'Fechas del próximo cambio de horario y el decreto vigente.' },
  { href: '/fases-de-la-luna', titulo: 'Fases de la luna', descripcion: 'Luna de hoy y calendario lunar del mes en hora de Chile.' },
  { href: '/descuentos-bencina-hoy', titulo: 'Descuentos en bencina', descripcion: 'Qué banco o app descuenta en cada bencinera según el día.' },
  { href: '/finanzas', titulo: 'Finanzas', descripcion: 'Comisiones de Mercado Libre, Transbank y PayPal, impuesto de aduana y puntos.' },
];

export default function Page() {
  const migas = [{ name: 'Inicio', path: '/' }, { name: 'Utilidades' }];
  const items = UTILIDADES_DIARIAS.map((u) => ({ name: u.titulo, url: absoluteUrl(rutaUtilidad(u.slug)), description: u.descripcion }));

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <JsonLd
        data={[
          collectionPageSchema({ url: absoluteUrl(PATH), name: TITULO, description: DESCRIPCION, items, breadcrumb: migas }),
          breadcrumbSchema(migas),
        ]}
      />
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Utilidades' }]} />
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">{TITULO}</h1>
      <p className="mt-4 text-lg leading-8 text-neutral-700">{DESCRIPCION} Todas funcionan en tu navegador: lo que escribes no se envía ni se guarda.</p>

      <section className="mt-8" aria-labelledby="utilidades-herramientas">
        <h2 id="utilidades-herramientas" className="sr-only">
          Herramientas
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {UTILIDADES_DIARIAS.map((u) => (
            <li key={u.slug}>
              <Link
                href={rutaUtilidad(u.slug)}
                className="block h-full rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:border-[var(--color-primary-500)]"
              >
                <span className="text-lg font-semibold text-neutral-900">{u.titulo}</span>
                <span className="mt-1 block text-sm leading-6 text-neutral-600">{u.descripcion}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="utilidades-datos">
        <h2 id="utilidades-datos" className="text-2xl font-bold text-neutral-900">
          Datos útiles de Chile
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {DATOS_Y_TIEMPO.map((d) => (
            <li key={d.href}>
              <Link href={d.href} className="block rounded-2xl bg-neutral-50 p-4 hover:bg-neutral-100">
                <span className="font-semibold text-neutral-900">{d.titulo}</span>
                <span className="mt-1 block text-sm text-neutral-600">{d.descripcion}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CuentasRegresivas />
    </main>
  );
}
