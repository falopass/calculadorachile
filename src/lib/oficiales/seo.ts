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
  contexto: string;
  metodologia: string;
  relatedLinks: { href: string; label: string; description: string }[];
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
    contexto: 'El euro observado es una referencia estadística del tipo de cambio publicada para Chile. No corresponde necesariamente al precio de compra o venta que aplican bancos, casas de cambio o tarjetas.',
    metodologia: 'CalculaChile toma la última observación válida publicada por la fuente, muestra su fecha real y enlaza al sitio oficial. No interpola ni proyecta valores cuando falta un dato.',
    relatedLinks: [
      { href: '/dolares-a-pesos-chilenos', label: 'Dólar hoy en Chile', description: 'Tipo de cambio observado y conversor a pesos.' },
      { href: '/calculadoras/calculadora-conversor-divisas', label: 'Conversor de divisas', description: 'Convierte dólares, euros y pesos chilenos.' },
      { href: '/mes', label: 'Calendario mes a mes', description: 'UF, UTM, feriados y vencimientos.' },
    ],
  },
  'ipc-del-mes': {
    key: 'ipcMensual', slug: '/ipc-del-mes', nombre: 'IPC del mes en Chile', tituloBase: 'IPC del mes en Chile',
    tituloConValor: (v, f) => `IPC del mes: ${v} (${fechaCorta(f)})`,
    descripcion: (v, f, fuente) => baseDescripcion('IPC mensual de Chile', v, f, fuente),
    respuesta: (v, f) => `La variación mensual del IPC publicada es ${v}, correspondiente a ${fechaCorta(f)}.`,
    unidadTexto: 'variación mensual', fuenteUrl: 'https://www.ine.gob.cl/estadisticas/economia/indices-de-precio-e-inflacion',
    keywords: ['ipc del mes', 'ipc chile', 'inflación mensual chile', 'ipc ine'],
    contexto: 'El IPC mide la variación de precios de una canasta representativa de bienes y servicios de los hogares. Se usa como referencia en reajustes contractuales, arriendos e indexación financiera.',
    metodologia: 'La página reproduce la variación mensual publicada por el INE, con el período informado y su serie reciente. No mezcla variación mensual, anual ni acumulada como si fueran el mismo dato.',
    relatedLinks: [
      { href: '/calculadoras/calculadora-reajuste-arriendo', label: 'Reajuste de arriendo', description: 'Estima reajustes por IPC o UF según contrato.' },
      { href: '/calculadoras/calculadora-uf-clp', label: 'Conversor UF a CLP', description: 'Convierte montos en UF con el valor vigente.' },
      { href: '/mes', label: 'Calendario mes a mes', description: 'UF, UTM, feriados y vencimientos.' },
    ],
  },
  'tasa-de-politica-monetaria-hoy': {
    key: 'tpm', slug: '/tasa-de-politica-monetaria-hoy', nombre: 'Tasa de Política Monetaria hoy', tituloBase: 'Tasa de Política Monetaria hoy',
    tituloConValor: (v, f) => `TPM hoy: ${v} (${fechaCorta(f)})`,
    descripcion: (v, f, fuente) => baseDescripcion('Tasa de Política Monetaria', v, f, fuente),
    respuesta: (v, f) => `La Tasa de Política Monetaria vigente publicada por el Banco Central es ${v} al ${fechaCorta(f)}.`,
    unidadTexto: 'tasa anual', fuenteUrl: 'https://www.bcentral.cl/web/banco-central/areas/politica-monetaria/tasa-de-politica-monetaria',
    keywords: ['tasa de política monetaria', 'tpm hoy', 'tasa banco central chile'],
    contexto: 'La TPM es la tasa de interés de referencia definida por el Consejo del Banco Central para conducir la política monetaria. Influye en las tasas de créditos e instrumentos financieros, pero no es la tasa final que cobra cada banco.',
    metodologia: 'Se muestra la tasa vigente informada por el Banco Central con su fecha de publicación. La serie se actualiza cuando la fuente publica una nueva observación.',
    relatedLinks: [
      { href: '/calculadoras/calculadora-credito-hipotecario', label: 'Simulador hipotecario', description: 'Estima dividendo, pie y plazo en UF.' },
      { href: '/calculadoras/calculadora-capacidad-credito-hipotecario', label: 'Capacidad de crédito', description: 'Evalúa dividendo máximo según ingreso.' },
      { href: '/mes', label: 'Calendario mes a mes', description: 'UF, UTM, feriados y vencimientos.' },
    ],
  },
  'precio-del-cobre-hoy': {
    key: 'cobre', slug: '/precio-del-cobre-hoy', nombre: 'Precio del cobre hoy', tituloBase: 'Precio del cobre hoy',
    tituloConValor: (v, f) => `Cobre hoy: ${v}/lb (${fechaCorta(f)})`,
    descripcion: (v, f, fuente) => baseDescripcion('Precio del cobre', v, f, fuente),
    respuesta: (v, f) => `El cobre refinado BML publicado por el Banco Central cotiza en ${v} por libra al ${fechaCorta(f)}.`,
    unidadTexto: 'dólares por libra', fuenteUrl: 'https://si3.bcentral.cl/Siete/ES/Siete/Cuadro/CAP_EI/MN_EI11/EI_PROD_BAS_DIARIO',
    keywords: ['precio del cobre hoy', 'cobre hoy', 'valor libra cobre'],
    contexto: 'El precio del cobre es una referencia internacional por libra que el Banco Central publica dentro de sus series estadísticas. No representa el precio de venta de concentrado, cátodos o productos cupríferos de una empresa específica.',
    metodologia: 'Se reproduce la última observación de la serie oficial disponible, con fecha real y sin convertir el valor a pesos salvo que el usuario use una calculadora o fuente de tipo de cambio.',
    relatedLinks: [
      { href: '/dolares-a-pesos-chilenos', label: 'Dólar hoy en Chile', description: 'Tipo de cambio observado para conversiones.' },
      { href: '/mes', label: 'Calendario mes a mes', description: 'Indicadores tributarios y feriados.' },
    ],
  },
  'tasa-maxima-convencional': {
    key: 'tmc', slug: '/tasa-maxima-convencional', nombre: 'Tasa Máxima Convencional', tituloBase: 'Tasa Máxima Convencional',
    tituloConValor: (v, f) => `TMC: ${v} (${fechaCorta(f)})`,
    descripcion: (v, f, fuente) => baseDescripcion('Tasa Máxima Convencional', v, f, fuente),
    respuesta: (v, f) => `La TMC del tramo de operaciones no reajustables entre 200 y 5.000 UF publicada por la CMF es ${v}, vigente desde ${fechaCorta(f)}.`,
    unidadTexto: 'tasa anual', fuenteUrl: 'https://best.cmfchile.cl/datos/tasas',
    keywords: ['tasa máxima convencional', 'tmc chile', 'tasa máxima crédito consumo'],
    contexto: 'La TMC es un límite legal de interés para operaciones de crédito según su tipo, monto y reajustabilidad. La tasa final de un crédito puede ser menor y debe revisarse en la liquidación de la institución.',
    metodologia: 'La página identifica el tramo de operaciones no reajustables entre 200 y 5.000 UF, muestra la tasa publicada por la CMF y conserva la vigencia informada por la fuente.',
    relatedLinks: [
      { href: '/calculadoras/calculadora-credito-consumo', label: 'Simulador crédito de consumo', description: 'Estima cuota e intereses del crédito.' },
      { href: '/calculadoras/calculadora-intereses-mora', label: 'Intereses por mora', description: 'Calcula recargos según tasa y días de atraso.' },
      { href: '/mes', label: 'Calendario mes a mes', description: 'UF, UTM y vencimientos tributarios.' },
    ],
  },
};

function fallbackIndicator(key: IndicadorOficialKey): IndicadorOficial | null {
  const observed = FALLBACK_VALUES.observedAsOf as Record<string, string | undefined>;
  const values: Partial<Record<IndicadorOficialKey, { valor: number; unidad: string; fecha?: string }>> = {
    euro: { valor: FALLBACK_VALUES.euro, unidad: 'CLP por euro', fecha: observed.euro ?? FALLBACK_VALUES.asOf },
    // El IPC es mensual: solo se usa con su propio período observado, nunca
    // con la fecha de otra serie ni la del job (evita rotular mal el mes).
    ipcMensual: { valor: FALLBACK_VALUES.ipcMensual ?? Number.NaN, unidad: '% mensual', fecha: observed.ipcMensual },
  };
  const item = values[key];
  if (!item || !Number.isFinite(item.valor) || !item.fecha) return null;
  return {
    key,
    valor: item.valor,
    unidad: item.unidad,
    fecha: item.fecha,
    fuente: 'fallback',
    fuenteNombre: 'snapshot local de último valor válido',
    fuenteUrl: 'https://calculadorachile.cl/metodologia',
    frecuencia: key === 'ipcMensual' ? 'mensual' : 'diaria',
  };
}

export async function resolveIndicator(config: IndicatorPageConfig): Promise<IndicadorOficial | null> {
  return (await getOfficialIndicator(config.key)) ?? fallbackIndicator(config.key);
}
