// Configuración SEO/presentación de páginas basadas en datos oficiales.

import { FALLBACK_VALUES } from '@/lib/values/fallback';
import { formatCLP2 } from '@/lib/formatters';
import { getOfficialIndicator } from './store';
import type { IndicadorOficial, IndicadorOficialKey } from './types';

export interface IndicatorPageConfig {
  key: IndicadorOficialKey;
  slug: string;
  nombre: string;
  tituloBase: string;
  tituloConValor: (valor: string, fecha: string) => string;
  descripcion: (valor: string, fecha: string, fuente: string) => string;
  respuesta: (valor: string, fecha: string) => string;
  unidadTexto: string;
  fuenteUrl: string;
  keywords: string[];
}

const money = (v: number) => formatCLP2(v);
const pct = (v: number) => `${v.toLocaleString('es-CL', { maximumFractionDigits: 2 })}%`;
const usd = (v: number) => `US$${v.toLocaleString('es-CL', { maximumFractionDigits: 3 })}`;

function fechaCorta(fecha: string): string {
  const d = new Date(fecha.length === 10 ? `${fecha}T12:00:00Z` : fecha);
  if (Number.isNaN(d.getTime())) return fecha;
  return new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', day: 'numeric', month: 'short', year: 'numeric' }).format(d);
}

export function formatFechaDato(fecha: string): string {
  return fechaCorta(fecha);
}

export function formatValorIndicador(indicator: IndicadorOficial): string {
  if (indicator.unidad.includes('%')) return pct(indicator.valor);
  if (indicator.unidad.includes('USD')) return usd(indicator.valor);
  if (indicator.unidad.includes('índice')) return indicator.valor.toLocaleString('es-CL', { maximumFractionDigits: 2 });
  return money(indicator.valor);
}

function baseDescripcion(nombre: string, valor: string, fecha: string, fuente: string): string {
  const text = `${nombre}: ${valor} (${fechaCorta(fecha)}), según ${fuente}. Revisa serie histórica, fecha real del dato y enlace a la fuente oficial.`;
  return text.length <= 155 ? text : `${nombre}: ${valor} (${fechaCorta(fecha)}). Serie histórica y fuente oficial actualizada en CalculaChile.`;
}

export const INDICATOR_PAGES: Record<string, IndicatorPageConfig> = {
  'euro-hoy': {
    key: 'euro', slug: '/euro-hoy', nombre: 'Euro hoy en Chile', tituloBase: 'Euro hoy en Chile',
    tituloConValor: (v, f) => `Euro hoy: ${v} (${fechaCorta(f)})`,
    descripcion: (v, f, fuente) => baseDescripcion('Euro hoy en Chile', v, f, fuente),
    respuesta: (v, f) => `El euro observado publicado para Chile es ${v} al ${fechaCorta(f)}.`,
    unidadTexto: 'pesos chilenos por euro', fuenteUrl: 'https://www.bcentral.cl/web/banco-central/areas/estadisticas/tipos-de-cambios-y-paridades',
    keywords: ['euro hoy', 'euro hoy en chile', 'precio euro hoy', 'valor euro'],
  },
  'ipc-del-mes': {
    key: 'ipcMensual', slug: '/ipc-del-mes', nombre: 'IPC del mes en Chile', tituloBase: 'IPC del mes en Chile',
    tituloConValor: (v, f) => `IPC del mes: ${v} (${fechaCorta(f)})`,
    descripcion: (v, f, fuente) => baseDescripcion('IPC mensual de Chile', v, f, fuente),
    respuesta: (v, f) => `La variación mensual del IPC publicada es ${v}, correspondiente a ${fechaCorta(f)}.`,
    unidadTexto: 'variación mensual', fuenteUrl: 'https://www.ine.gob.cl/estadisticas/economia/indices-de-precio-e-inflacion',
    keywords: ['ipc del mes', 'ipc chile', 'inflación mensual chile', 'ipc ine'],
  },
  'tasa-de-politica-monetaria-hoy': {
    key: 'tpm', slug: '/tasa-de-politica-monetaria-hoy', nombre: 'Tasa de Política Monetaria hoy', tituloBase: 'Tasa de Política Monetaria hoy',
    tituloConValor: (v, f) => `TPM hoy: ${v} (${fechaCorta(f)})`,
    descripcion: (v, f, fuente) => baseDescripcion('Tasa de Política Monetaria', v, f, fuente),
    respuesta: (v, f) => `La Tasa de Política Monetaria vigente publicada por el Banco Central es ${v} al ${fechaCorta(f)}.`,
    unidadTexto: 'tasa anual', fuenteUrl: 'https://www.bcentral.cl/web/banco-central/areas/politica-monetaria/tasa-de-politica-monetaria',
    keywords: ['tasa de política monetaria', 'tpm hoy', 'tasa banco central chile'],
  },
  'precio-del-cobre-hoy': {
    key: 'cobre', slug: '/precio-del-cobre-hoy', nombre: 'Precio del cobre hoy', tituloBase: 'Precio del cobre hoy',
    tituloConValor: (v, f) => `Cobre hoy: ${v}/lb (${fechaCorta(f)})`,
    descripcion: (v, f, fuente) => baseDescripcion('Precio del cobre', v, f, fuente),
    respuesta: (v, f) => `El cobre refinado BML publicado por el Banco Central cotiza en ${v} por libra al ${fechaCorta(f)}.`,
    unidadTexto: 'dólares por libra', fuenteUrl: 'https://si3.bcentral.cl/Siete/ES/Siete/Cuadro/CAP_EI/MN_EI11/EI_PROD_BAS_DIARIO',
    keywords: ['precio del cobre hoy', 'cobre hoy', 'valor libra cobre'],
  },
  'tasa-maxima-convencional': {
    key: 'tmc', slug: '/tasa-maxima-convencional', nombre: 'Tasa Máxima Convencional', tituloBase: 'Tasa Máxima Convencional',
    tituloConValor: (v, f) => `TMC: ${v} (${fechaCorta(f)})`,
    descripcion: (v, f, fuente) => baseDescripcion('Tasa Máxima Convencional', v, f, fuente),
    respuesta: (v, f) => `La TMC del tramo de operaciones no reajustables entre 200 y 5.000 UF publicada por la CMF es ${v}, vigente desde ${fechaCorta(f)}.`,
    unidadTexto: 'tasa anual', fuenteUrl: 'https://www.cmfchile.cl/institucional/estadisticas/tasas_int_g.php',
    keywords: ['tasa máxima convencional', 'tmc chile', 'tasa máxima crédito consumo'],
  },
};

function fallbackIndicator(key: IndicadorOficialKey): IndicadorOficial | null {
  const values: Partial<Record<IndicadorOficialKey, { valor: number; unidad: string }>> = {
    euro: { valor: FALLBACK_VALUES.euro, unidad: 'CLP por euro' },
    ipcMensual: { valor: (FALLBACK_VALUES as unknown as { ipcMensual?: number }).ipcMensual ?? Number.NaN, unidad: '% mensual' },
  };
  const item = values[key];
  if (!item || !Number.isFinite(item.valor)) return null;
  const observed = FALLBACK_VALUES.observedAsOf as Record<string, string | undefined>;
  return {
    key,
    valor: item.valor,
    unidad: item.unidad,
    fecha: observed[key] ?? observed.euro ?? FALLBACK_VALUES.asOf,
    fuente: 'fallback',
    fuenteNombre: 'snapshot local de último valor válido',
    fuenteUrl: 'https://calculadorachile.cl/metodologia',
    frecuencia: key === 'ipcMensual' ? 'mensual' : 'diaria',
  };
}

export async function resolveIndicator(config: IndicatorPageConfig): Promise<IndicadorOficial | null> {
  return (await getOfficialIndicator(config.key)) ?? fallbackIndicator(config.key);
}
