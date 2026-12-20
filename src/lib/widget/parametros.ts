import {
  fechaIndicadorSantiago,
  type CurrentValues,
  type ValuesSource,
} from '@/lib/api/current-values';
import {
  DT_IRRENUNCIABLES,
  diaSemana,
  fechaLarga,
  type Feriado,
} from '@/lib/feriados';
import { getMesData, mesesDisponibles } from '@/lib/meses';
import {
  AFP,
  AFP_OBLIGATORIA_PCT,
  GRATIFICACION,
  HORAS_EXTRA,
  INGRESO_MINIMO,
  IVA,
  RETENCION_HONORARIOS_CALENDARIO,
  TOPE_IMPOSITIVO,
  VERIFICACION_VALORES,
  fechaISOChile,
  getJornadaLegalVigente,
  getTramoJornadaLegal,
} from '@/lib/values/constants';
import { FALLBACK_VALUES } from '@/lib/values/fallback';
import { topeGratificacion } from '@/lib/values/gratificacion-tope';
import {
  IPC_FECHA_PUBLICACION,
  IPC_FUENTE_URL,
  IPC_SERIE_2023,
  IPC_ULTIMO_MES,
  ipcIndiceMes,
  variacionIpcEntreMeses,
} from '@/lib/values/ipc-serie';

export const API_V1_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
};

export const API_V1_CACHE_CONTROL = 'public, s-maxage=3600, stale-while-revalidate=3600';

export interface IndicadorParametro {
  valor: number;
  unidad: string;
  fecha: string;
  fuente: string;
  url_fuente: string;
}

export interface IndicadorIpcParametro extends IndicadorParametro {
  periodo: string;
  indice_base_2023: number;
  variacion_12_meses: number | null;
}

export interface ComisionAfpParametro {
  id: string;
  nombre: string;
  comision_pct: number;
  tasa_total_trabajador_pct: number;
  fuente: string;
  url_fuente: string;
}

export interface ProximoFeriadoParametro {
  fecha: string;
  nombre: string;
  dia_semana: string;
  fecha_larga: string;
  dias_restantes: number;
  irrenunciable: boolean;
  norma: string;
  url_fuente: string;
}

export interface FeriadoIrrenunciableParametro {
  fecha: string;
  nombre: string;
  dia_semana: string;
  fecha_larga: string;
  norma: string;
  url_fuente: string;
}

export interface ParametrosChilePayload {
  meta: {
    version: '1.0';
    generado_en: string;
    pais: 'CL';
    atribucion: 'CalculaChile (calculadorachile.cl)';
    licencia: 'CC BY 4.0';
    documentacion: 'https://calculadorachile.cl/api-publica';
    openapi: 'https://calculadorachile.cl/api/v1/openapi.json';
  };
  indicadores: {
    uf: IndicadorParametro;
    utm: IndicadorParametro;
    dolar_observado: IndicadorParametro;
    euro: IndicadorParametro;
    ipc: IndicadorIpcParametro;
  };
  laboral: {
    sueldo_minimo: {
      valor: number;
      unidad: 'CLP';
      menor_18_mayor_65: number;
      no_remuneracional: number;
      ley: string;
      fecha_vigencia: string;
      fuente: string;
      url_fuente: string;
    };
    tope_imponible_afp_uf: {
      valor: number;
      unidad: 'UF';
      valor_clp_referencial: number;
      fecha_vigencia: string;
      fuente: string;
      url_fuente: string;
    };
    tope_imponible_afc_uf: {
      valor: number;
      unidad: 'UF';
      valor_clp_referencial: number;
      fecha_vigencia: string;
      fuente: string;
      url_fuente: string;
    };
    factor_horas_extra: {
      '40h': number;
      '42h': number;
      '44h': number;
      '45h': number;
      jornada_vigente_horas: number;
      recargo_minimo_pct: number;
      fecha_vigencia: string;
      fuente: string;
      url_fuente: string;
    };
    gratificacion_tope_imm: {
      valor: number;
      unidad: 'IMM';
      porcentaje_mensual: number;
      tope_anual_clp: number;
      tope_mensual_clp: number;
      fecha_vigencia: string;
      fuente: string;
      url_fuente: string;
    };
  };
  tributario: {
    iva_tasa: {
      valor: number;
      porcentaje: number;
      fecha_vigencia: string;
      fuente: string;
      url_fuente: string;
    };
    retencion_honorarios_2026: {
      valor: number;
      porcentaje: number;
      fecha_vigencia: string;
      fuente: string;
      url_fuente: string;
    };
    retencion_honorarios_2027: {
      valor: number;
      porcentaje: number;
      fecha_vigencia: string;
      fuente: string;
      url_fuente: string;
    };
    retencion_honorarios_2028: {
      valor: number;
      porcentaje: number;
      fecha_vigencia: string;
      fuente: string;
      url_fuente: string;
    };
  };
  previsional: {
    cotizacion_obligatoria_pct: number;
    comisiones_afp: ComisionAfpParametro[];
    fecha_vigencia: string;
    fuente: string;
    url_fuente: string;
  };
  feriados: {
    proximo_feriado: ProximoFeriadoParametro | null;
    feriados_irrenunciables: FeriadoIrrenunciableParametro[];
    fuente: string;
    url_fuente: string;
  };
}

const SOURCE_INFO: Record<
  ValuesSource,
  {
    name: string;
    urls: Record<'uf' | 'utm' | 'dolar' | 'euro', string>;
  }
> = {
  bcentral: {
    name: 'Banco Central de Chile',
    urls: {
      uf: 'https://si3.bcentral.cl/Indicadoressiete/secure/Indicadoresdiarios.aspx',
      utm: 'https://www.bcentral.cl/areas/estadisticas/estadisticas-de-precios/utm',
      dolar: 'https://si3.bcentral.cl/Indicadoressiete/secure/Indicadoresdiarios.aspx',
      euro: 'https://si3.bcentral.cl/Indicadoressiete/secure/Indicadoresdiarios.aspx',
    },
  },
  cmf: {
    name: 'Comisión para el Mercado Financiero (CMF)',
    urls: {
      uf: 'https://api.cmfchile.cl/',
      utm: 'https://api.cmfchile.cl/',
      dolar: 'https://api.cmfchile.cl/',
      euro: 'https://api.cmfchile.cl/',
    },
  },
  mindicador: {
    name: 'Mindicador.cl (datos Banco Central de Chile)',
    urls: {
      uf: 'https://mindicador.cl/api/uf',
      utm: 'https://mindicador.cl/api/utm',
      dolar: 'https://mindicador.cl/api/dolar',
      euro: 'https://mindicador.cl/api/euro',
    },
  },
  fallback: {
    name: 'Respaldo diario CalculaChile (Banco Central de Chile)',
    urls: {
      uf: VERIFICACION_VALORES.uf.fuente,
      utm: VERIFICACION_VALORES.utm.fuente,
      dolar: VERIFICACION_VALORES.dolar.fuente,
      euro: 'https://si3.bcentral.cl/Indicadoressiete/secure/Indicadoresdiarios.aspx',
    },
  },
};

function normalizeDateDay(value: string | undefined, fallbackIso: string): string {
  const fromSantiago = fechaIndicadorSantiago(value);
  if (fromSantiago) return fromSantiago;
  if (value && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  return fechaIndicadorSantiago(fallbackIso) ?? fallbackIso.slice(0, 10);
}

function factorHoraExtra(jornadaSemanal: number): number {
  const factor = ((28 / 30) / (jornadaSemanal * 4)) * (1 + HORAS_EXTRA.recargo_normal / 100);
  return Number(factor.toFixed(7));
}

function mesAnterior(yyyyMm: string): string {
  const [y, m] = yyyyMm.split('-').map(Number);
  if (m === 1) return `${y - 1}-12`;
  return `${y}-${String(m - 1).padStart(2, '0')}`;
}

function mismoMesAnioAnterior(yyyyMm: string): string {
  const [y, m] = yyyyMm.split('-').map(Number);
  return `${y - 1}-${String(m).padStart(2, '0')}`;
}

function buildIpcIndicador(): IndicadorIpcParametro {
  const ultimoIndice = IPC_SERIE_2023[IPC_ULTIMO_MES];
  const prevMes = mesAnterior(IPC_ULTIMO_MES);
  const prevAnio = mismoMesAnioAnterior(IPC_ULTIMO_MES);
  const variacionMensual =
    ipcIndiceMes(prevMes) !== undefined
      ? variacionIpcEntreMeses(prevMes, IPC_ULTIMO_MES).variacionRedondeadaPct
      : 0;
  const variacion12m =
    ipcIndiceMes(prevAnio) !== undefined
      ? variacionIpcEntreMeses(prevAnio, IPC_ULTIMO_MES).variacionRedondeadaPct
      : null;

  return {
    valor: variacionMensual,
    unidad: '%',
    fecha: IPC_FECHA_PUBLICACION,
    periodo: IPC_ULTIMO_MES,
    indice_base_2023: ultimoIndice,
    variacion_12_meses: variacion12m,
    fuente: 'Instituto Nacional de Estadísticas (INE)',
    url_fuente: IPC_FUENTE_URL,
  };
}

function allVerifiedFeriados(): Feriado[] {
  const seen = new Map<string, Feriado>();
  for (const ref of mesesDisponibles) {
    for (const feriado of getMesData(ref).feriados) {
      if (!seen.has(feriado.fecha)) {
        seen.set(feriado.fecha, feriado);
      }
    }
  }
  return [...seen.values()].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

export function getFeriadosSnapshot(now: Date = new Date()): {
  hoy: string;
  proximo_feriado: ProximoFeriadoParametro | null;
  feriados_irrenunciables: FeriadoIrrenunciableParametro[];
} {
  const hoy = fechaISOChile(now);
  const anioActual = Number(hoy.slice(0, 4));
  const verificados = allVerifiedFeriados();
  const next = verificados.find((f) => f.fecha >= hoy) ?? null;

  const proximo_feriado: ProximoFeriadoParametro | null = next
    ? {
        fecha: next.fecha,
        nombre: next.nombre,
        dia_semana: diaSemana(next.fecha),
        fecha_larga: fechaLarga(next.fecha),
        dias_restantes: Math.max(
          0,
          Math.round(
            (Date.parse(`${next.fecha}T00:00:00Z`) - Date.parse(`${hoy}T00:00:00Z`)) / 86_400_000,
          ),
        ),
        irrenunciable: next.irrenunciable,
        norma: next.norma,
        url_fuente: next.url,
      }
    : null;

  const irrenunciables = verificados.filter((f) => f.irrenunciable);
  const delAnioOProximos = irrenunciables.filter((f) => Number(f.fecha.slice(0, 4)) >= anioActual);
  const listaIrrenunciables = delAnioOProximos.length > 0 ? delAnioOProximos : irrenunciables;

  const feriados_irrenunciables: FeriadoIrrenunciableParametro[] = listaIrrenunciables.map((f) => ({
    fecha: f.fecha,
    nombre: f.nombre,
    dia_semana: diaSemana(f.fecha),
    fecha_larga: fechaLarga(f.fecha),
    norma: f.norma,
    url_fuente: f.url,
  }));

  return { hoy, proximo_feriado, feriados_irrenunciables };
}

export function buildParametrosChilePayload(
  current: CurrentValues | null,
  now: Date = new Date(),
): ParametrosChilePayload {
  const ufValor = current?.values.uf ?? FALLBACK_VALUES.uf;
  const utmValor = current?.values.utm ?? FALLBACK_VALUES.utm;
  const dolarValor = current?.values.dolar.observado ?? FALLBACK_VALUES.dolar.observado;
  const euroValor = current?.values.euro ?? FALLBACK_VALUES.euro;

  const ufSource: ValuesSource =
    current?.indicatorSources.uf ?? current?.values.freshness.uf ?? 'fallback';
  const utmSource: ValuesSource =
    current?.indicatorSources.utm ?? current?.values.freshness.utm ?? 'fallback';
  const dolarSource: ValuesSource =
    current?.indicatorSources.dolar ?? current?.values.freshness.dolarObservado ?? 'fallback';
  const euroSource: ValuesSource = current?.values.freshness.euro ?? 'fallback';

  const ufFecha = normalizeDateDay(
    current?.dates.uf ?? current?.values.ufFecha ?? FALLBACK_VALUES.observedAsOf.uf,
    FALLBACK_VALUES.asOf,
  );
  const utmFecha = normalizeDateDay(
    current?.dates.utm ?? FALLBACK_VALUES.observedAsOf.utm,
    FALLBACK_VALUES.asOf,
  );
  const dolarFecha = normalizeDateDay(
    current?.dates.dolar ?? FALLBACK_VALUES.observedAsOf.dolarObservado,
    FALLBACK_VALUES.asOf,
  );
  const euroFecha = normalizeDateDay(
    current?.dates.dolar ?? FALLBACK_VALUES.observedAsOf.euro,
    FALLBACK_VALUES.asOf,
  );

  const tramoJornada = getTramoJornadaLegal(now);
  const topeGrat = topeGratificacion();
  const feriadosSnap = getFeriadosSnapshot(now);

  const comisiones_afp: ComisionAfpParametro[] = Object.entries(AFP).map(([id, cfg]) => ({
    id,
    nombre: cfg.nombre,
    comision_pct: cfg.comision,
    tasa_total_trabajador_pct: Number((AFP_OBLIGATORIA_PCT + cfg.comision).toFixed(2)),
    fuente: 'Superintendencia de Pensiones',
    url_fuente: VERIFICACION_VALORES.comisionesAfp.fuente,
  }));

  return {
    meta: {
      version: '1.0',
      generado_en: now.toISOString(),
      pais: 'CL',
      atribucion: 'CalculaChile (calculadorachile.cl)',
      licencia: 'CC BY 4.0',
      documentacion: 'https://calculadorachile.cl/api-publica',
      openapi: 'https://calculadorachile.cl/api/v1/openapi.json',
    },
    indicadores: {
      uf: {
        valor: ufValor,
        unidad: 'CLP',
        fecha: ufFecha,
        fuente: SOURCE_INFO[ufSource].name,
        url_fuente: SOURCE_INFO[ufSource].urls.uf,
      },
      utm: {
        valor: utmValor,
        unidad: 'CLP',
        fecha: utmFecha,
        fuente: SOURCE_INFO[utmSource].name,
        url_fuente: SOURCE_INFO[utmSource].urls.utm,
      },
      dolar_observado: {
        valor: dolarValor,
        unidad: 'CLP',
        fecha: dolarFecha,
        fuente: SOURCE_INFO[dolarSource].name,
        url_fuente: SOURCE_INFO[dolarSource].urls.dolar,
      },
      euro: {
        valor: euroValor,
        unidad: 'CLP',
        fecha: euroFecha,
        fuente: SOURCE_INFO[euroSource].name,
        url_fuente: SOURCE_INFO[euroSource].urls.euro,
      },
      ipc: buildIpcIndicador(),
    },
    laboral: {
      sueldo_minimo: {
        valor: INGRESO_MINIMO.mensual,
        unidad: 'CLP',
        menor_18_mayor_65: INGRESO_MINIMO.menor_18_mayor_65,
        no_remuneracional: INGRESO_MINIMO.no_remuneracional,
        ley: INGRESO_MINIMO.ley,
        fecha_vigencia: INGRESO_MINIMO.vigente_desde,
        fuente: `Dirección del Trabajo (Ley ${INGRESO_MINIMO.ley})`,
        url_fuente: VERIFICACION_VALORES.ingresoMinimo.fuente,
      },
      tope_imponible_afp_uf: {
        valor: TOPE_IMPOSITIVO.afp_salud,
        unidad: 'UF',
        valor_clp_referencial: Math.round(TOPE_IMPOSITIVO.afp_salud * ufValor),
        fecha_vigencia: '2026-02-01',
        fuente: 'Superintendencia de Pensiones (Res. Exenta N° 237)',
        url_fuente: VERIFICACION_VALORES.topeAfpSalud.fuente,
      },
      tope_imponible_afc_uf: {
        valor: TOPE_IMPOSITIVO.seguro_cesantia,
        unidad: 'UF',
        valor_clp_referencial: Math.round(TOPE_IMPOSITIVO.seguro_cesantia * ufValor),
        fecha_vigencia: '2026-02-01',
        fuente: 'Superintendencia de Pensiones (Res. Exenta N° 236)',
        url_fuente: VERIFICACION_VALORES.topeCesantia.fuente,
      },
      factor_horas_extra: {
        '40h': factorHoraExtra(40),
        '42h': factorHoraExtra(42),
        '44h': factorHoraExtra(44),
        '45h': factorHoraExtra(45),
        jornada_vigente_horas: getJornadaLegalVigente(now),
        recargo_minimo_pct: HORAS_EXTRA.recargo_normal,
        fecha_vigencia: tramoJornada.vigenteDesde,
        fuente: 'Dirección del Trabajo (Ley 21.561)',
        url_fuente: 'https://www.dt.gob.cl/portal/1626/w3-article-129225.html',
      },
      gratificacion_tope_imm: {
        valor: GRATIFICACION.tope_475_inm,
        unidad: 'IMM',
        porcentaje_mensual: GRATIFICACION.porcentaje,
        tope_anual_clp: topeGrat.anual,
        tope_mensual_clp: topeGrat.mensual,
        fecha_vigencia: topeGrat.vigenteDesde,
        fuente: 'Dirección del Trabajo (Art. 50 Código del Trabajo)',
        url_fuente: VERIFICACION_VALORES.topeGratificacion.fuente,
      },
    },
    tributario: {
      iva_tasa: {
        valor: Number((IVA.tasa / 100).toFixed(4)),
        porcentaje: IVA.tasa,
        fecha_vigencia: '2003-10-01',
        fuente: 'Servicio de Impuestos Internos (DL 825)',
        url_fuente: 'https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_0572.htm',
      },
      retencion_honorarios_2026: {
        valor: Number((RETENCION_HONORARIOS_CALENDARIO[2026] / 100).toFixed(4)),
        porcentaje: RETENCION_HONORARIOS_CALENDARIO[2026],
        fecha_vigencia: '2026-01-01',
        fuente: 'Servicio de Impuestos Internos (Ley 21.133)',
        url_fuente: 'https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html',
      },
      retencion_honorarios_2027: {
        valor: Number((RETENCION_HONORARIOS_CALENDARIO[2027] / 100).toFixed(4)),
        porcentaje: RETENCION_HONORARIOS_CALENDARIO[2027],
        fecha_vigencia: '2027-01-01',
        fuente: 'Servicio de Impuestos Internos (Ley 21.133)',
        url_fuente: 'https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html',
      },
      retencion_honorarios_2028: {
        valor: Number((RETENCION_HONORARIOS_CALENDARIO[2028] / 100).toFixed(4)),
        porcentaje: RETENCION_HONORARIOS_CALENDARIO[2028],
        fecha_vigencia: '2028-01-01',
        fuente: 'Servicio de Impuestos Internos (Ley 21.133)',
        url_fuente: 'https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html',
      },
    },
    previsional: {
      cotizacion_obligatoria_pct: AFP_OBLIGATORIA_PCT,
      comisiones_afp,
      fecha_vigencia: VERIFICACION_VALORES.comisionesAfp.verificadoAl,
      fuente: 'Superintendencia de Pensiones',
      url_fuente: VERIFICACION_VALORES.comisionesAfp.fuente,
    },
    feriados: {
      proximo_feriado: feriadosSnap.proximo_feriado,
      feriados_irrenunciables: feriadosSnap.feriados_irrenunciables,
      fuente: 'Biblioteca del Congreso Nacional / Dirección del Trabajo',
      url_fuente: DT_IRRENUNCIABLES,
    },
  };
}
