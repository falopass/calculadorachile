// Clases Tailwind compartidas por las herramientas interactivas de PR 1.
// Colores con tokens del sitio (no existen las utilidades `text-primary`/`bg-primary`).

export const CLASE_INPUT =
  'mt-1 block w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-neutral-900 focus:border-[var(--color-primary-500)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-200)]';
export const CLASE_ETIQUETA = 'block text-sm font-medium text-neutral-800';
export const CLASE_TARJETA = 'rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm';
export const CLASE_BOTON =
  'inline-flex items-center justify-center rounded-full bg-[var(--color-primary-500)] px-5 py-2.5 font-semibold text-white hover:bg-[var(--color-primary-600)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-200)] disabled:cursor-not-allowed disabled:opacity-50';
export const CLASE_BOTON_SECUNDARIO =
  'inline-flex items-center justify-center rounded-full border border-neutral-300 bg-white px-5 py-2.5 font-semibold text-neutral-800 hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-200)]';
export const CLASE_ENLACE = 'font-semibold text-[var(--color-primary-600)] underline underline-offset-4';
export const CLASE_TABLA = 'min-w-full divide-y divide-neutral-200 text-sm';
export const CLASE_TH = 'px-3 py-2 text-left font-semibold text-neutral-700';
export const CLASE_TD = 'px-3 py-2 text-neutral-800 tabular-nums';
