// ============================================
// Capa transparente de "siguiente paso" y partners comerciales
// ----------------------------------------------
// Diseñada para cumplir estrictamente YMYL y políticas de AdSense:
// - Si NO hay variable de entorno configurada (o su URL es inválida/insegura),
//   entrega un bloque editorial 100% neutro hacia el organismo oficial gratuito
//   (SII, DT, CMF, ChileAtiende) sin `rel="sponsored"`.
// - Si SÍ hay una URL `https://` válida en la env var correspondiente,
//   activa `mode: 'sponsored'`, exige `rel="sponsored noopener noreferrer"` y
//   expone un aviso transparente de afiliado/socio comercial.
// ============================================

export const PARTNER_CALCULATOR_IDS = [
  'soap-2027',
  'finiquito',
  'credito-hipotecario',
  'boleta-honorarios',
  'iva',
  'patente-comercial',
] as const;

export type PartnerCalculatorId = (typeof PARTNER_CALCULATOR_IDS)[number];
export type PartnerMode = 'official' | 'sponsored';
export type PartnerGroup = 'soap' | 'laboral' | 'hipotecario' | 'pyme';

export type PartnerEnvKey =
  | 'NEXT_PUBLIC_PARTNER_SOAP_URL'
  | 'NEXT_PUBLIC_PARTNER_LABORAL_URL'
  | 'NEXT_PUBLIC_PARTNER_HIPOTECARIO_URL'
  | 'NEXT_PUBLIC_PARTNER_PYME_URL';

export interface PartnerOffer {
  calculatorId: PartnerCalculatorId;
  group: PartnerGroup;
  mode: PartnerMode;
  badge: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  rel: 'noopener noreferrer' | 'sponsored noopener noreferrer';
  /** Presente solo en modo `sponsored` para divulgación transparente. */
  disclosure: string | null;
  sourceName: string;
}

export const SPONSORED_DISCLOSURE_TEXT =
  'Enlace de afiliado / socio comercial — CalculaChile puede recibir una comisión sin costo extra para ti.';

interface PartnerConfigEntry {
  group: PartnerGroup;
  envKey: PartnerEnvKey;
  official: {
    eyebrow: string;
    title: string;
    description: string;
    ctaLabel: string;
    href: string;
    sourceName: string;
  };
  sponsored: {
    eyebrow: string;
    title: string;
    description: string;
    ctaLabel: string;
    sourceName: string;
  };
}

const PARTNER_CONFIG: Record<PartnerCalculatorId, PartnerConfigEntry> = {
  'soap-2027': {
    group: 'soap',
    envKey: 'NEXT_PUBLIC_PARTNER_SOAP_URL',
    official: {
      eyebrow: 'Siguiente paso oficial · CMF Chile',
      title: 'Verifica coberturas legales y vigencia del SOAP 2027',
      description:
        'Consulta en CMF Educa los requisitos oficiales del Seguro Obligatorio (Ley 18.490 y Ley Jacinta de 600 UF) antes de contratar y renovar tu permiso de circulación.',
      ctaLabel: 'Ver guía oficial SOAP en CMF Educa',
      href: 'https://www.cmfchile.cl/educa/621/w3-propertyvalue-565.html',
      sourceName: 'CMF Educa',
    },
    sponsored: {
      eyebrow: 'Siguiente paso · Cotizar SOAP 2027',
      title: 'Cotiza y contrata tu SOAP 2027 en línea',
      description:
        'Compara alternativas de SOAP 2027 con cobertura legal Ley Jacinta (600 UF) y descarga tu póliza digital para el Permiso de Circulación.',
      ctaLabel: 'Cotizar SOAP 2027 en línea',
      sourceName: 'Socio comercial SOAP',
    },
  },
  finiquito: {
    group: 'laboral',
    envKey: 'NEXT_PUBLIC_PARTNER_LABORAL_URL',
    official: {
      eyebrow: 'Siguiente paso oficial · Dirección del Trabajo',
      title: 'Revisa plazos legales y firma de finiquito en la DT',
      description:
        'Consulta el plazo de 10 días hábiles, la reserva de derechos y los canales oficiales de ratificación o reclamo en el portal de la Dirección del Trabajo.',
      ctaLabel: 'Consultar guía oficial en dt.gob.cl',
      href: 'https://www.dt.gob.cl/portal/1628/w3-article-109632.html',
      sourceName: 'Dirección del Trabajo',
    },
    sponsored: {
      eyebrow: 'Siguiente paso · Revisión laboral',
      title: '¿Dudas con tu finiquito o causal de despido?',
      description:
        'Accede a orientación laboral especializada para revisar el cálculo de indemnizaciones, descuentos AFC y reserva de derechos antes de firmar.',
      ctaLabel: 'Consultar asesoría laboral',
      sourceName: 'Socio comercial laboral',
    },
  },
  'credito-hipotecario': {
    group: 'hipotecario',
    envKey: 'NEXT_PUBLIC_PARTNER_HIPOTECARIO_URL',
    official: {
      eyebrow: 'Siguiente paso oficial · CMF Chile',
      title: 'Compara tasas y CAE en el simulador oficial de la CMF',
      description:
        'Contrasta dividendos, tasas de interés, gastos operacionales y Carga Anual Equivalente (CAE) entre bancos y mutuarias en la herramienta gratuita de la CMF.',
      ctaLabel: 'Abrir simulador hipotecario oficial CMF',
      href: 'https://servicios.cmfchile.cl/simuladorhipotecario/aplicacion?indice=101.2.1',
      sourceName: 'CMF Chile',
    },
    sponsored: {
      eyebrow: 'Siguiente paso · Comparar financiamiento',
      title: 'Cotiza tasas y condiciones de crédito hipotecario',
      description:
        'Solicita cotizaciones comparables en UF con CAE y seguros desglosados para evaluar alternativas reales de financiamiento en Chile.',
      ctaLabel: 'Cotizar crédito hipotecario',
      sourceName: 'Socio comercial hipotecario',
    },
  },
  'boleta-honorarios': {
    group: 'pyme',
    envKey: 'NEXT_PUBLIC_PARTNER_PYME_URL',
    official: {
      eyebrow: 'Siguiente paso oficial · SII Chile',
      title: 'Emite o revisa tus boletas de honorarios en el SII',
      description:
        'Accede al portal oficial del Servicio de Impuestos Internos para emitir boletas electrónicas, revisar tus retenciones acumuladas y verificar tu resumen anual.',
      ctaLabel: 'Ir a Boletas de Honorarios en sii.cl',
      href: 'https://www.sii.cl/servicios_online/1040-1287.html',
      sourceName: 'SII Chile',
    },
    sponsored: {
      eyebrow: 'Siguiente paso · Gestión independiente y PyME',
      title: 'Ordena tus boletas, cobros y declaraciones mensuales',
      description:
        'Explora herramientas de gestión contable y tributaria diseñadas para trabajadores independientes y emprendedores en Chile.',
      ctaLabel: 'Explorar herramientas PyME',
      sourceName: 'Socio comercial PyME',
    },
  },
  iva: {
    group: 'pyme',
    envKey: 'NEXT_PUBLIC_PARTNER_PYME_URL',
    official: {
      eyebrow: 'Siguiente paso oficial · SII Chile',
      title: 'Revisa tu Registro de Compras y Ventas y F29 en el SII',
      description:
        'Ingresa a Servicios Online del SII para confirmar tu débito y crédito fiscal del período antes de declarar y pagar el Formulario 29.',
      ctaLabel: 'Ir a Impuestos Mensuales (F29) en sii.cl',
      href: 'https://www.sii.cl/servicios_online/1039-1182.html',
      sourceName: 'SII Chile',
    },
    sponsored: {
      eyebrow: 'Siguiente paso · Facturación y control de IVA',
      title: 'Automatiza tu facturación y control de IVA mensual',
      description:
        'Conoce soluciones de facturación y contabilidad compatibles con el SII para reducir errores en tu declaración mensual de IVA.',
      ctaLabel: 'Ver soluciones para PyMEs',
      sourceName: 'Socio comercial PyME',
    },
  },
  'patente-comercial': {
    group: 'pyme',
    envKey: 'NEXT_PUBLIC_PARTNER_PYME_URL',
    official: {
      eyebrow: 'Siguiente paso oficial · SII Chile',
      title: 'Verifica tu Capital Propio Tributario en Servicios Online del SII',
      description:
        'La municipalidad calcula la patente comercial a partir del Capital Propio Tributario informado por el SII. Revisa tus antecedentes tributarios en línea.',
      ctaLabel: 'Ir a Servicios Online en sii.cl',
      href: 'https://www.sii.cl/servicios_online/',
      sourceName: 'SII Chile',
    },
    sponsored: {
      eyebrow: 'Siguiente paso · Formalización y contabilidad PyME',
      title: 'Asesórate en patente municipal y contabilidad de tu empresa',
      description:
        'Accede a servicios de apoyo contable y tributario para mantener al día tu capital propio, declaraciones y patente municipal.',
      ctaLabel: 'Explorar apoyo para PyMEs',
      sourceName: 'Socio comercial PyME',
    },
  },
};

/**
 * Lee las variables `NEXT_PUBLIC_PARTNER_*` con acceso estático para que
 * Next.js pueda inlinearlas en bundles cliente y Vitest pueda stubbearlas
 * en tiempo de ejecución.
 */
function readPartnerEnvUrl(envKey: PartnerEnvKey): string | undefined {
  switch (envKey) {
    case 'NEXT_PUBLIC_PARTNER_SOAP_URL':
      return process.env.NEXT_PUBLIC_PARTNER_SOAP_URL;
    case 'NEXT_PUBLIC_PARTNER_LABORAL_URL':
      return process.env.NEXT_PUBLIC_PARTNER_LABORAL_URL;
    case 'NEXT_PUBLIC_PARTNER_HIPOTECARIO_URL':
      return process.env.NEXT_PUBLIC_PARTNER_HIPOTECARIO_URL;
    case 'NEXT_PUBLIC_PARTNER_PYME_URL':
      return process.env.NEXT_PUBLIC_PARTNER_PYME_URL;
  }
}

/**
 * Valida que una URL externa sea estrictamente `https://`, sin credenciales
 * embebidas y con hostname público válido. Rechaza `javascript:`, `http://`,
 * `data:`, strings vacíos o URLs malformadas.
 */
export function sanitizePartnerUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isPartnerCalculatorId(id: string): id is PartnerCalculatorId {
  return (PARTNER_CALCULATOR_IDS as readonly string[]).includes(id);
}

/**
 * Devuelve la oferta de siguiente paso para una calculadora habilitada.
 * - `null` si `calculatorId` está fuera de la allowlist.
 * - `mode: 'sponsored'` si existe env var válida `https://`.
 * - `mode: 'official'` (por defecto) apuntando al organismo oficial gratuito.
 */
export function getPartnerOffer(calculatorId: string): PartnerOffer | null {
  if (!isPartnerCalculatorId(calculatorId)) {
    return null;
  }

  const config = PARTNER_CONFIG[calculatorId];
  const sponsoredUrl = sanitizePartnerUrl(readPartnerEnvUrl(config.envKey));

  if (sponsoredUrl) {
    return {
      calculatorId,
      group: config.group,
      mode: 'sponsored',
      badge: 'Socio comercial',
      eyebrow: config.sponsored.eyebrow,
      title: config.sponsored.title,
      description: config.sponsored.description,
      ctaLabel: config.sponsored.ctaLabel,
      href: sponsoredUrl,
      rel: 'sponsored noopener noreferrer',
      disclosure: SPONSORED_DISCLOSURE_TEXT,
      sourceName: config.sponsored.sourceName,
    };
  }

  return {
    calculatorId,
    group: config.group,
    mode: 'official',
    badge: 'Recurso oficial',
    eyebrow: config.official.eyebrow,
    title: config.official.title,
    description: config.official.description,
    ctaLabel: config.official.ctaLabel,
    href: config.official.href,
    rel: 'noopener noreferrer',
    disclosure: null,
    sourceName: config.official.sourceName,
  };
}
