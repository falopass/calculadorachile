import type { Ficha } from '@/app/tramites/_components/pagina';

export const FINANZAS = { href: '/finanzas', label: 'Finanzas' };
const REVISION = 'Fuentes revisadas el 7 de diciembre de 2026';
export const FICHAS_FINANZAS = {
  global: {
    path: '/finanzas/global-complementario',
    title: 'Calculadora de Impuesto Global Complementario',
    description:
      'Calcula el Impuesto Global Complementario a partir de la renta anual y el crédito por Impuesto Único de Segunda Categoría.',
    organismo: 'el SII',
    vigencia: 'Año tributario 2026 · Rentas de 2025',
    fuentes: [
      {
        label: 'SII · Tabla Impuesto Global Complementario AT 2026',
        href: 'https://www.sii.cl/valores_y_fechas/renta/2026/personas_naturales.html',
      },
      {
        label: 'SII · Crédito por Impuesto Único',
        href: 'https://www.sii.cl/aprenda_sobre_impuestos/impuestos/imp_directos.htm',
      },
    ],
  },
  mercadoLibre: {
    path: '/finanzas/comisiones-mercadolibre',
    title: 'Calculadora de comisiones de Mercado Libre Chile',
    description:
      'Compara una publicación Clásica y una Premium con tu porcentaje, cargo fijo, costos de envío e IVA aplicable.',
    organismo: 'Mercado Libre',
    vigencia: 'Estructura de cargos en Chile desde el 6 de abril de 2026',
    fuentes: [
      {
        label: 'Mercado Libre · Costos por vender',
        href: 'https://developers.mercadolibre.cl/es_cl/comision-por-vender',
      },
      {
        label: 'Mercado Libre · Simulador de costos',
        href: 'https://www.mercadolibre.cl/simulador-de-costos',
      },
    ],
  },
  transbank: {
    path: '/finanzas/comisiones-transbank',
    title: 'Calculadora de comisiones Transbank y Webpay',
    description:
      'Estima el cargo de una venta con crédito, débito o prepago y calcula el IVA sobre la comisión.',
    organismo: 'Transbank',
    vigencia: 'Smart POS para comercios nuevos desde el 1 de septiembre de 2026 · ' + REVISION,
    fuentes: [
      {
        label: 'Transbank · Tarifa Webpay',
        href: 'https://publico.transbank.cl/es/web/centro-de-ayuda/tarifas-vender-webpay',
      },
      {
        label: 'Transbank · Smart POS',
        href: 'https://publico.transbank.cl/productos-y-servicios/soluciones-para-ventas-presenciales/smart-pos',
      },
    ],
  },
  paypal: {
    path: '/finanzas/comisiones-paypal-chile',
    title: 'Calculadora de comisiones de PayPal en Chile',
    description:
      'Estima cuánto recibes en pesos después de la comisión comercial, la conversión desde USD y tu cargo por retiro.',
    organismo: 'PayPal',
    vigencia: 'Tarifario comercial publicado el 28 de octubre de 2026',
    fuentes: [
      {
        label: 'PayPal Chile · Tarifario comercial',
        href: 'https://www.paypal.com/cl/business/paypal-business-fees',
      },
      {
        label: 'PayPal Chile · Comisiones de retiro',
        href: 'https://www.paypal.com/cl/digital-wallet/paypal-consumer-fees',
      },
    ],
  },
  aduana: {
    path: '/finanzas/impuesto-aduana-chile',
    title: 'Calculadora de impuesto de aduana en Chile',
    description:
      'Compara IVA, arancel y costo de una compra internacional según el valor, el flete, el seguro y el IVA cobrado en la plataforma.',
    organismo: 'el SII o el Servicio Nacional de Aduanas',
    vigencia: 'Ley 21.713 · Régimen de compras remotas vigente desde el 25 de octubre de 2025',
    fuentes: [
      { label: 'SII · IVA a las compras remotas', href: 'https://www.sii.cl/vat/faq1_esp.html' },
      {
        label: 'SII · Circular 39 de 2025',
        href: 'https://www.sii.cl/normativa_legislacion/circulares/2025/circu39.pdf',
      },
      {
        label: 'BCN · DL 825, artículo 4',
        href: 'https://www.bcn.cl/leychile/navegar?idNorma=6369',
      },
    ],
  },
} satisfies Record<string, Ficha>;
export type HerramientaFinanzas = keyof typeof FICHAS_FINANZAS;
