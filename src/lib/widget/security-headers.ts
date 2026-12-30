export const EMBED_HEADERS_SOURCE = '/embed/:path*';
export const SITE_HEADERS_SOURCE = '/((?!embed(?:/|$)).*)';

export const EMBED_WIDGET_PATHS = [
  '/embed/indicadores',
  '/embed/proximo-feriado',
  '/embed/honorarios',
  '/embed/sueldo-minimo',
  '/embed/reajuste-arriendo',
  '/embed/cuenta-luz',
] as const;

export function isEmbedPath(pathname: string): boolean {
  return /^\/embed(?:\/|$)/.test(pathname);
}

export const WIDGET_HEADER_NAMES = {
  frame: 'X-Frame-Options',
  csp: 'Content-Security-Policy',
  robots: 'X-Robots-Tag',
  contentType: 'X-Content-Type-Options',
  referrer: 'Referrer-Policy',
  transport: 'Strict-Transport-Security',
  permissions: 'Permissions-Policy',
} as const;

interface HeaderRule {
  source: string;
  headers: { key: string; value: string }[];
}

// Permisiva a propósito: el HTML se cachea (sin nonce) y AdSense y GA cargan scripts de muchos orígenes.
export const SITE_CONTENT_SECURITY_POLICY =
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; worker-src 'self' blob: https:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";

const sharedSecurityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
];

/** Reglas estructuralmente compatibles con NextConfig['headers']. */
export function getWidgetSecurityHeaderRules({
  allowLocalDevelopment = false,
}: { allowLocalDevelopment?: boolean } = {}): HeaderRule[] {
  const frameAncestors = allowLocalDevelopment
    ? 'frame-ancestors https: http://localhost:* http://127.0.0.1:*'
    : 'frame-ancestors https:';

  return [
    {
      source: EMBED_HEADERS_SOURCE,
      headers: [
        ...sharedSecurityHeaders,
        { key: 'Content-Security-Policy', value: frameAncestors },
        { key: 'X-Robots-Tag', value: 'noindex, follow' },
      ],
    },
    {
      source: SITE_HEADERS_SOURCE,
      headers: [
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Content-Security-Policy', value: SITE_CONTENT_SECURITY_POLICY },
        ...sharedSecurityHeaders,
      ],
    },
  ];
}
