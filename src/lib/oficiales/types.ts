// Tipos compartidos del pipeline de datos oficiales en vivo.

export type FuenteOficial = 'cmf' | 'bcentral' | 'mindicador' | 'fallback' | 'csn' | 'coingecko';

export type IndicadorOficialKey =
  | 'uf'
  | 'utm'
  | 'dolar'
  | 'dolarVenta'
  | 'euro'
  | 'pesoArgentino'
  | 'realBrasileno'
  | 'solPeruano'
  | 'yuan'
  | 'yenJapones'
  | 'libraEsterlina'
  | 'dolarCanadiense'
  | 'dolarAustraliano'
  | 'pesoUruguayo'
  | 'bitcoin'
  | 'usdt'
  | 'cobre'
  | 'tpm'
  | 'imacec'
  | 'ipcMensual'
  | 'tmc'
  | 'tip'
  | 'tabUf360';

export interface ObservacionOficial {
  fecha: string;
  valor: number;
}

export interface IndicadorOficial {
  key: IndicadorOficialKey;
  valor: number;
  unidad: string;
  /** Fecha real de la observación (ISO o AAAA-MM-DD), nunca la fecha del render. */
  fecha: string;
  fuente: FuenteOficial;
  fuenteNombre: string;
  fuenteUrl: string;
  frecuencia: 'diaria' | 'mensual';
  serie?: ObservacionOficial[];
  detalle?: string;
}

export interface FuenteHealth {
  fuente: string;
  estado: 'ok' | 'sin_credenciales' | 'error' | 'sin_datos';
  ultimoExito?: string;
  mensaje?: string;
}

export interface OfficialDataDocument {
  version: 1;
  generatedAt: string;
  indicadores: Partial<Record<IndicadorOficialKey, IndicadorOficial>>;
  health: FuenteHealth[];
}

export interface R2LikeBucket {
  get(key: string): Promise<{ json(): Promise<unknown> } | null>;
  put(key: string, value: string, options?: unknown): Promise<unknown>;
}

export interface OfficialEnv {
  CMF_API_KEY?: string;
  BCENTRAL_USER?: string;
  BCENTRAL_PASS?: string;
  NEXT_INC_CACHE_R2_BUCKET?: R2LikeBucket;
}
