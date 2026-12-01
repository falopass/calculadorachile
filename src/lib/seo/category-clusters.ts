import { getRetencionHonorarios, formatTasa as tasaHonorarios } from '@/lib/values/honorarios-anio';
import type { Calculator } from '@/types/calculator';
import { calculators } from '@/data/calculators';
import { CALCULATOR_CATEGORIES } from '@/lib/calculatorCategories';
import { getGuiaForCalculator } from '@/lib/seo/calculator-guia-map';

export interface ClusterLink {
  href: string;
  label: string;
  desc?: string;
  badge?: string;
}

/**
 * Enlaces específicos curados para calculadoras de alta intención.
 * Concentran link equity en clusters temáticos clave (Laboral, Finiquito, Cesantía, Honorarios vs Contrato).
 */
const SPECIFIC_CLUSTER_MAP: Record<string, ClusterLink[]> = {
  finiquito: [
    { href: '/cesantia', label: 'Hub cesantía', desc: 'Checklist post-despido y plazos DT', badge: 'Hub' },
    {
      href: '/blog/seguro-cesantia-finiquito-2026-afc',
      label: 'Seguro de Cesantía y finiquito',
      desc: 'Giros AFC vs indemnización',
    },
    {
      href: '/blog/checklist-despues-despido-chile-2026',
      label: 'Checklist después del despido',
      desc: 'Qué hacer en los primeros 10 días',
    },
    { href: '/guias/finiquito-laboral-chile', label: 'Guía de finiquito', desc: 'Causales legales y cálculo paso a paso' },
    {
      href: '/calculadoras/calculadora-indemnizacion-anos-servicio',
      label: 'Indemnización por años',
      desc: 'Tope legal 90 UF y 11 años',
    },
    {
      href: '/calculadoras/calculadora-vacaciones-proporcionales',
      label: 'Vacaciones proporcionales',
      desc: 'Días hábiles en el finiquito',
    },
  ],
  'indemnizacion-anos-servicio': [
    { href: '/cesantia', label: 'Hub cesantía', desc: 'Recursos para cesantes en Chile' },
    { href: '/calculadoras/calculadora-finiquito', label: 'Finiquito completo', desc: 'Cálculo integral con vacaciones' },
    {
      href: '/blog/seguro-cesantia-finiquito-2026-afc',
      label: 'Seguro de Cesantía AFC',
      desc: 'Compatibilidad con indemnizaciones',
    },
    { href: '/guias/finiquito-laboral-chile', label: 'Guía finiquito', desc: 'Aspectos legales DT' },
    {
      href: '/calculadoras/calculadora-vacaciones-proporcionales',
      label: 'Vacaciones proporcionales',
      desc: 'Cálculo de días pendientes',
    },
  ],
  'vacaciones-proporcionales': [
    { href: '/cesantia', label: 'Hub cesantía', desc: 'Gestión de finiquito y derechos' },
    { href: '/calculadoras/calculadora-finiquito', label: 'Finiquito completo', desc: 'Incluye aviso previo y años' },
    {
      href: '/calculadoras/calculadora-indemnizacion-anos-servicio',
      label: 'Indemnización por años',
      desc: 'Tope 90 UF',
    },
    { href: '/guias/finiquito-laboral-chile', label: 'Guía finiquito', desc: 'Normativa DT feriado proporcional' },
    { href: '/calculadoras/calculadora-sueldo-liquido', label: 'Sueldo líquido', desc: 'Base para el valor día' },
  ],
  'sueldo-liquido': [
    { href: '/guias/sueldo-liquido-chile', label: 'Guía sueldo líquido', desc: 'Descuentos previsionales e IUSC' },
    {
      href: '/blog/total-haberes-vs-sueldo-bruto-liquidacion',
      label: 'Total haberes vs sueldo bruto',
      desc: 'Diferencias explicadas con liquidación de ejemplo',
      badge: 'Artículo',
    },
    {
      href: '/calculadoras/calculadora-boleta-honorarios',
      label: 'Boleta de honorarios',
      desc: 'Comparar contrato vs honorarios',
    },
    {
      href: '/calculadoras/calculadora-horas-extra',
      label: 'Horas extra',
      desc: 'Jornada 42 horas (Ley 40 Horas)',
    },
    {
      href: '/calculadoras/calculadora-gratificacion-legal',
      label: 'Gratificación legal',
      desc: 'Tope 4,75 IMM ($553.553)',
    },
    {
      href: '/calculadoras/calculadora-comparador-afp',
      label: 'Comparador de AFP',
      desc: 'Comisiones 2026 desde 0,46%',
    },
    {
      href: '/calculadoras/calculadora-impuesto-segunda-categoria',
      label: 'Impuesto 2.ª categoría',
      desc: 'Tramos mensuales en UTM',
    },
  ],
  'boleta-honorarios': [
    {
      href: '/guias/iva-boleta-honorarios-chile',
      label: 'Guía boleta e IVA',
      desc: `Retención ${tasaHonorarios(getRetencionHonorarios())} y obligaciones SII`,
    },
    {
      href: '/calculadoras/calculadora-sueldo-liquido',
      label: 'Sueldo líquido (contrato)',
      desc: 'Comparar con régimen dependiente',
    },
    {
      href: '/calculadoras/calculadora-cotizacion-independientes',
      label: 'Cotización independientes',
      desc: 'Operación Renta: total o parcial',
    },
    {
      href: '/calculadoras/calculadora-impuesto-segunda-categoria',
      label: 'Impuesto 2.ª categoría',
      desc: 'Tramos tributarios',
    },
    {
      href: '/calculadoras/calculadora-ppm',
      label: 'Cálculo de PPM',
      desc: 'Tasa mensual según régimen',
    },
    {
      href: '/calculadoras/calculadora-iva',
      label: 'Calculadora IVA 19%',
      desc: 'Neto a bruto y facturación',
    },
  ],
  'horas-extra': [
    {
      href: '/calculadoras/calculadora-factor-hora-extra',
      label: 'Factor hora extra 42 horas',
      desc: 'Factor legal y valor por hora según sueldo',
    },
    { href: '/guias/sueldo-liquido-chile', label: 'Guía sueldo líquido', desc: 'Conceptos de remuneración imponible' },
    { href: '/calculadoras/calculadora-sueldo-liquido', label: 'Sueldo líquido', desc: 'Calcular sueldo base' },
    { href: '/calculadoras/calculadora-finiquito', label: 'Finiquito', desc: 'Promedio de horas extraordinarias' },
    {
      href: '/blog/horas-extra-jornada-42-horas-chile-2026',
      label: 'Jornada 42 horas 2026',
      desc: 'Factores oficiales y Ley 21.561',
    },
  ],
  iva: [
    { href: '/guias/iva-boleta-honorarios-chile', label: 'Guía tributaria IVA', desc: 'DL 825 y tasa 19%' },
    { href: '/calculadoras/calculadora-boleta-honorarios', label: 'Boleta de honorarios', desc: `Retención ${tasaHonorarios(getRetencionHonorarios())}` },
    { href: '/calculadoras/calculadora-ppm', label: 'Cálculo de PPM', desc: 'Pago mensual F29' },
    { href: '/calculadoras/calculadora-patente-comercial', label: 'Patente comercial', desc: 'Capital Propio y tasas' },
  ],
  'patente-comercial': [
    { href: '/calculadoras/calculadora-costo-empleado-pyme', label: 'Costo empleado PYME', desc: 'Cotización 3,5% y seguros' },
    { href: '/calculadoras/calculadora-iva', label: 'Calculadora IVA 19%', desc: 'Facturación y ventas netas' },
    { href: '/calculadoras/calculadora-ppm', label: 'Cálculo de PPM', desc: 'Tasa Pro Pyme 0,2%' },
    { href: '/calculadoras/calculadora-boleta-honorarios', label: 'Boleta de honorarios', desc: 'Retenciones y prestadores' },
  ],
  'credito-hipotecario': [
    { href: '/guias/credito-hipotecario-chile', label: 'Guía hipotecaria Chile', desc: 'Tasas, dividendos y gastos operacionales' },
    { href: '/calculadoras/calculadora-subsidio-habitacional', label: 'Subsidio habitacional', desc: 'DS1, DS49 y DS19 MINVU' },
    { href: '/calculadoras/calculadora-contribuciones', label: 'Contribuciones', desc: 'Avalúo fiscal SII y cuotas' },
    { href: '/calculadoras/calculadora-reajuste-arriendo', label: 'Reajuste de arriendo', desc: 'Variación por UF o IPC' },
    { href: '/calculadoras/calculadora-uf-clp', label: 'UF a Pesos hoy', desc: 'Valor oficial Banco Central' },
  ],
};

/** Datos oficiales y calendario que complementan calculadoras de alta intención. */
const DATA_CLUSTER_LINKS: Record<string, ClusterLink[]> = {
  'uf-clp': [
    { href: '/mes', label: 'UF y UTM del mes', desc: 'Serie mensual y vencimientos tributarios', badge: 'Dato' },
    { href: '/ipc-del-mes', label: 'IPC del mes', desc: 'Variación mensual publicada por el INE' },
    { href: '/widget', label: 'Widget de indicadores', desc: 'Inserta UF, UTM y dólar en tu sitio web', badge: 'Recurso' },
  ],
  'utm-clp': [
    { href: '/mes', label: 'UTM por mes', desc: 'Valores mensuales y vencimientos tributarios', badge: 'Dato' },
    { href: '/widget', label: 'Widget de indicadores', desc: 'Inserta UF, UTM y dólar en tu sitio web', badge: 'Recurso' },
  ],
  'conversor-divisas': [
    { href: '/dolares-a-pesos-chilenos', label: 'Dólar hoy en Chile', desc: 'Observado, tabla rápida e historial', badge: 'Dato' },
    { href: '/euro-hoy', label: 'Euro hoy en Chile', desc: 'Valor observado con fecha y fuente' },
    { href: '/widget', label: 'Widget de indicadores', desc: 'Inserta UF, UTM y dólar en tu sitio web', badge: 'Recurso' },
  ],
  'trabajo-en-feriado': [
    { href: '/proximo-feriado', label: 'Próximo feriado', desc: 'Fecha verificada y norma legal', badge: 'Dato' },
    { href: '/mes', label: 'Calendario mes a mes', desc: 'Feriados y vencimientos por mes' },
  ],
  'feriado-progresivo': [
    { href: '/proximo-feriado', label: 'Próximo feriado', desc: 'Fecha verificada y norma legal', badge: 'Dato' },
    { href: '/mes', label: 'Calendario mes a mes', desc: 'Feriados confirmados y pendientes' },
  ],
  'credito-hipotecario': [
    { href: '/tasa-de-politica-monetaria-hoy', label: 'TPM hoy', desc: 'Tasa vigente del Banco Central', badge: 'Dato' },
    { href: '/ipc-del-mes', label: 'IPC del mes', desc: 'Contexto de reajustabilidad en UF' },
  ],
  'capacidad-credito-hipotecario': [
    { href: '/tasa-de-politica-monetaria-hoy', label: 'TPM hoy', desc: 'Tasa vigente del Banco Central', badge: 'Dato' },
  ],
  'credito-consumo': [
    { href: '/tasa-maxima-convencional', label: 'Tasa Máxima Convencional', desc: 'Tope publicado por la CMF', badge: 'Dato' },
  ],
  'credito-automotriz': [
    { href: '/tasa-maxima-convencional', label: 'Tasa Máxima Convencional', desc: 'Referencia publicada por la CMF', badge: 'Dato' },
  ],
  'reajuste-arriendo': [
    { href: '/ipc-del-mes', label: 'IPC del mes', desc: 'Variación mensual publicada por el INE', badge: 'Dato' },
    { href: '/mes', label: 'UF del mes', desc: 'Serie diaria y contexto tributario' },
  ],
};

/**
 * Genera enlaces de clúster semántico para CUALQUIER calculadora.
 * Si tiene enlaces curados en `SPECIFIC_CLUSTER_MAP`, los usa.
 * Si no, genera dinámicamente enlaces a calculadoras de la misma categoría,
 * a la guía pillar de la categoría y al índice de la categoría.
 */
export function getCategoryClusterLinks(calculator: Calculator): ClusterLink[] {
  const links: ClusterLink[] = [...(SPECIFIC_CLUSTER_MAP[calculator.id] ?? [])];

  if (links.length === 0) {
    // Guía pillar asociada (si existe)
    const guia = getGuiaForCalculator(calculator);
    if (guia) {
      links.push({
        href: `/guias/${guia.slug}`,
        label: `Guía: ${guia.title.split(':')[0]}`,
        desc: guia.intent,
        badge: 'Guía',
      });
    }

    // Calculadoras hermanas de la misma categoría
    const siblings = calculators
      .filter((c) => c.category === calculator.category && c.id !== calculator.id)
      .slice(0, 4);

    for (const sibling of siblings) {
      links.push({
        href: `/calculadoras/${sibling.slug}`,
        label: sibling.name,
        desc: sibling.description.slice(0, 55) + '…',
      });
    }

    // Enlace a la página de categoría
    const categoryConfig = CALCULATOR_CATEGORIES[calculator.category];
    if (categoryConfig) {
      links.push({
        href: `/categoria/${calculator.category}`,
        label: `Ver todas en ${categoryConfig.label}`,
        desc: categoryConfig.description.slice(0, 60) + '…',
        badge: 'Categoría',
      });
    }
  }

  for (const extra of DATA_CLUSTER_LINKS[calculator.id] ?? []) {
    if (!links.some((link) => link.href === extra.href)) links.push(extra);
  }

  return links;
}
