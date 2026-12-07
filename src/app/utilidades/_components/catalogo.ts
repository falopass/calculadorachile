// Catálogo de herramientas de /utilidades (hub, sitemap y enlaces cruzados).

export const UTILIDADES_REVISADO = '2026-12-07';

export interface UtilidadDiaria {
  slug: string;
  titulo: string;
  descripcion: string;
}

export const UTILIDADES_DIARIAS: UtilidadDiaria[] = [
  {
    slug: 'numeros-a-letras',
    titulo: 'Números a letras',
    descripcion: 'Escribe montos en palabras para cheques, facturas y contratos en pesos chilenos.',
  },
  {
    slug: 'generador-rut',
    titulo: 'Generador de RUT de prueba',
    descripcion: 'RUT ficticios con dígito verificador válido para probar sistemas y formularios.',
  },
  {
    slug: 'contador-de-palabras',
    titulo: 'Contador de palabras',
    descripcion: 'Cuenta palabras, caracteres, oraciones y tiempo de lectura de un texto.',
  },
  {
    slug: 'ruleta-aleatoria',
    titulo: 'Ruleta aleatoria',
    descripcion: 'Gira una ruleta con tus opciones para sortear nombres, turnos o premios.',
  },
  {
    slug: 'amigo-secreto',
    titulo: 'Amigo secreto online',
    descripcion: 'Sorteo de amigo secreto con exclusiones y enlaces privados para cada persona.',
  },
  {
    slug: 'generador-qr',
    titulo: 'Generador de código QR',
    descripcion: 'Crea un código QR para un enlace, texto o Wi-Fi y descárgalo en SVG o PNG.',
  },
  {
    slug: 'cronometro-temporizador',
    titulo: 'Cronómetro y temporizador',
    descripcion: 'Cronómetro con vueltas, temporizador con alarma y modo Pomodoro.',
  },
];

export function rutaUtilidad(slug: string): string {
  return `/utilidades/${slug}`;
}

/** Enlaces cruzados para el pie de cada herramienta (excluye la actual). */
export function otrasUtilidades(slugActual: string, max = 4): { href: string; label: string; description: string }[] {
  return UTILIDADES_DIARIAS.filter((u) => u.slug !== slugActual)
    .slice(0, max)
    .map((u) => ({ href: rutaUtilidad(u.slug), label: u.titulo, description: u.descripcion }));
}
