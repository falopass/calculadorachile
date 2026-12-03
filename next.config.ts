import type { NextConfig } from 'next';

import { getWidgetSecurityHeaderRules } from './src/lib/widget/security-headers';

/**
 * Headers de seguridad estándar.
 *
 * Notas:
 * - No agregamos CSP estricta al sitio porque carga AdSense, GA y fuentes
 *   de Google. La excepción de /embed solo declara frame-ancestors.
 * - X-Frame-Options=SAMEORIGIN se conserva fuera de la familia /embed.
 * - Strict-Transport-Security activa HSTS en todos los documentos.
 */

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    // Sólo añadir orígenes externos cuando se usen explícitamente.
    // El proyecto actualmente sólo sirve imágenes locales desde /public.
    remotePatterns: [],
  },
  compress: true,
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  reactStrictMode: true,
  // Limita stale-while-revalidate emitido por Next.js 15 en rutas ISR
  // (el default es 1 año) para evitar servir indicadores atrasados.
  expireTime: 1800,

  async headers() {
    // Matchers mutuamente excluyentes; /embed nunca hereda X-Frame-Options.
    return [
      ...getWidgetSecurityHeaderRules({
        allowLocalDevelopment: process.env.NODE_ENV === 'development',
      }),
      // Conversores con cambio diario (UF y divisas): acotar CDN-Cache-Control
      // para evitar que Cloudflare retenga respuestas stale de OpenNext (30 días).
      {
        source: '/calculadoras/:slug(calculadora-uf-clp|calculadora-conversor-divisas)',
        headers: [
          {
            key: 'CDN-Cache-Control',
            value: 'public, s-maxage=900, stale-while-revalidate=300',
          },
        ],
      },
      // Sitemaps XML: evitar SWR de 30 días de OpenNext para que Googlebot/Bingbot
      // lean siempre las nuevas URLs apenas se despliega e invoca IndexNow.
      {
        source: '/:sitemap(sitemap\\.xml|sitemap-[a-z-]+\\.xml)',
        headers: [
          {
            key: 'CDN-Cache-Control',
            value: 'public, s-maxage=1800, stale-while-revalidate=300',
          },
        ],
      },
    ];
  },

  async redirects() {
    return [
      // Higiene de dominio canónico: consolidar www → apex con 301 permanente.
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.calculadorachile.cl',
          },
        ],
        destination: 'https://calculadorachile.cl/:path*',
        statusCode: 301,
      },
      {
        source: '/blog/tope-imponible-89-9-uf-explicado',
        destination: '/blog/tope-imponible-2026',
        permanent: true,
      },
      {
        source: '/blog/guia-horas-extra-chile',
        destination: '/blog/horas-extra-jornada-42-horas-chile-2026',
        permanent: true,
      },
      {
        source: '/blog/vacaciones-proporcionales-guia',
        destination: '/calculadoras/calculadora-vacaciones-proporcionales',
        permanent: true,
      },
      {
        source: '/blog/como-calcular-finiquito-chile',
        destination: '/guias/finiquito-laboral-chile',
        permanent: true,
      },
      {
        source: '/blog/boleta-honorarios-completo',
        destination: '/guias/iva-boleta-honorarios-chile',
        permanent: true,
      },
      {
        source: '/blog/guia-iva-chile-2026',
        destination: '/calculadoras/calculadora-iva',
        permanent: true,
      },
      // URLs antiguas sin prefijo "calculadora-" (verificadas 404 el 2026-09-23).
      {
        source: '/calculadoras/patente-comercial',
        destination: '/calculadoras/calculadora-patente-comercial',
        permanent: true,
      },
      {
        source: '/calculadoras/patente-comercial-municipal',
        destination: '/calculadoras/calculadora-patente-comercial',
        permanent: true,
      },
      {
        source: '/calculadoras/costo-notaria',
        destination: '/calculadoras/calculadora-costo-notaria',
        permanent: true,
      },
      {
        source: '/calculadoras/costo-costo-notaria',
        destination: '/calculadoras/calculadora-costo-notaria',
        permanent: true,
      },
      {
        source: '/calculadoras/sueldo-liquido',
        destination: '/calculadoras/calculadora-sueldo-liquido',
        permanent: true,
      },
      {
        source: '/calculadoras/credito-automotriz',
        destination: '/calculadoras/calculadora-credito-automotriz',
        permanent: true,
      },
      {
        source: '/calculadoras/costo-empleado-pyme',
        destination: '/calculadoras/calculadora-costo-empleado-pyme',
        permanent: true,
      },
      // Renombres de artículos (verificados 404 el 2026-09-23).
      {
        source: '/blog/aguinaldo-fiestas-patrias-pensionados-sector-publico',
        destination: '/blog/aguinaldo-fiestas-patrias-2026-pensionados-sector-publico',
        permanent: true,
      },
      {
        source: '/blog/sueldo-2026-sueldo-minimo-liquido-calculo',
        destination: '/blog/sueldo-minimo-2026-calcular-liquido',
        permanent: true,
      },
      // Artículos consolidados en guías/calculadoras (contenido fusionado).
      {
        source: '/blog/diferencia-sueldo-bruto-liquido',
        destination: '/guias/sueldo-liquido-chile',
        permanent: true,
      },
      {
        source: '/blog/como-funciona-gratificacion-legal',
        destination: '/calculadoras/calculadora-gratificacion-legal',
        permanent: true,
      },
      {
        source: '/blog/calcular-indemnizacion-por-anos',
        destination: '/calculadoras/calculadora-indemnizacion-anos-servicio',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
