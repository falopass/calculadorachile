export function buildOpenApiSpec() {
  return {
    openapi: '3.1.0',
    info: {
      title: 'API Pública Parámetros Chile — CalculaChile',
      version: '1.0.0',
      summary: 'Indicadores económicos, parámetros laborales, tributarios, previsionales y feriados oficiales de Chile.',
      description:
        'API abierta sin clave de acceso con UF, UTM, dólar observado, euro, IPC, sueldo mínimo, topes imponibles, factores de horas extra, tasas de retención de honorarios (Ley 21.133), comisiones de las 7 AFP y feriados oficiales de Chile. Licencia CC BY 4.0 con atribución a CalculaChile (calculadorachile.cl).',
      contact: {
        name: 'CalculaChile',
        url: 'https://calculadorachile.cl/api-publica',
        email: 'contacto@calculadorachile.cl',
      },
      license: {
        name: 'CC BY 4.0',
        url: 'https://creativecommons.org/licenses/by/4.0/deed.es',
      },
    },
    servers: [
      {
        url: 'https://calculadorachile.cl',
        description: 'Producción (Cloudflare Workers)',
      },
    ],
    tags: [
      {
        name: 'Parámetros',
        description: 'Parámetros económicos, laborales, tributarios, previsionales y feriados vigentes en Chile.',
      },
    ],
    paths: {
      '/api/v1/parametros': {
        get: {
          tags: ['Parámetros'],
          operationId: 'getParametrosChile',
          summary: 'Obtiene los parámetros vigentes de Chile',
          description:
            'Devuelve un documento JSON consolidado con indicadores económicos, parámetros laborales, tributarios, previsionales y feriados oficiales de Chile, con fuentes y fechas de vigencia.',
          responses: {
            '200': {
              description: 'Parámetros vigentes de Chile en formato JSON.',
              headers: {
                'Access-Control-Allow-Origin': {
                  description: 'CORS abierto para consumo desde cualquier origen.',
                  schema: { type: 'string', example: '*' },
                },
                'Cache-Control': {
                  description: 'Política de caché pública en edge.',
                  schema: {
                    type: 'string',
                    example: 'public, s-maxage=3600, stale-while-revalidate=3600',
                  },
                },
              },
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ParametrosChileResponse' },
                },
              },
            },
          },
        },
        options: {
          tags: ['Parámetros'],
          operationId: 'optionsParametrosChile',
          summary: 'Preflight CORS para /api/v1/parametros',
          responses: {
            '204': {
              description: 'Preflight CORS aceptado.',
            },
          },
        },
      },
    },
    components: {
      schemas: {
        Indicador: {
          type: 'object',
          required: ['valor', 'unidad', 'fecha', 'fuente', 'url_fuente'],
          properties: {
            valor: { type: 'number' },
            unidad: { type: 'string' },
            fecha: { type: 'string', format: 'date' },
            fuente: { type: 'string' },
            url_fuente: { type: 'string', format: 'uri' },
          },
        },
        IndicadorIpc: {
          type: 'object',
          required: ['valor', 'unidad', 'fecha', 'periodo', 'indice_base_2023', 'fuente', 'url_fuente'],
          properties: {
            valor: { type: 'number', description: 'Variación mensual del IPC (%).' },
            unidad: { type: 'string', example: '%' },
            fecha: { type: 'string', format: 'date' },
            periodo: { type: 'string', example: '2026-10' },
            indice_base_2023: { type: 'number', example: 114.13 },
            variacion_12_meses: { type: ['number', 'null'] },
            fuente: { type: 'string' },
            url_fuente: { type: 'string', format: 'uri' },
          },
        },
        ComisionAfp: {
          type: 'object',
          required: ['id', 'nombre', 'comision_pct', 'tasa_total_trabajador_pct', 'fuente', 'url_fuente'],
          properties: {
            id: { type: 'string' },
            nombre: { type: 'string' },
            comision_pct: { type: 'number' },
            tasa_total_trabajador_pct: { type: 'number' },
            fuente: { type: 'string' },
            url_fuente: { type: 'string', format: 'uri' },
          },
        },
        ProximoFeriado: {
          type: 'object',
          required: [
            'fecha',
            'nombre',
            'dia_semana',
            'fecha_larga',
            'dias_restantes',
            'irrenunciable',
            'norma',
            'url_fuente',
          ],
          properties: {
            fecha: { type: 'string', format: 'date' },
            nombre: { type: 'string' },
            dia_semana: { type: 'string' },
            fecha_larga: { type: 'string' },
            dias_restantes: { type: 'integer', minimum: 0 },
            irrenunciable: { type: 'boolean' },
            norma: { type: 'string' },
            url_fuente: { type: 'string', format: 'uri' },
          },
        },
        FeriadoIrrenunciable: {
          type: 'object',
          required: ['fecha', 'nombre', 'dia_semana', 'fecha_larga', 'norma', 'url_fuente'],
          properties: {
            fecha: { type: 'string', format: 'date' },
            nombre: { type: 'string' },
            dia_semana: { type: 'string' },
            fecha_larga: { type: 'string' },
            norma: { type: 'string' },
            url_fuente: { type: 'string', format: 'uri' },
          },
        },
        ParametrosChileResponse: {
          type: 'object',
          required: ['meta', 'indicadores', 'laboral', 'tributario', 'previsional', 'feriados'],
          properties: {
            meta: {
              type: 'object',
              required: [
                'version',
                'generado_en',
                'pais',
                'atribucion',
                'licencia',
                'documentacion',
                'openapi',
              ],
              properties: {
                version: { type: 'string', enum: ['1.0'] },
                generado_en: { type: 'string', format: 'date-time' },
                pais: { type: 'string', enum: ['CL'] },
                atribucion: { type: 'string' },
                licencia: { type: 'string', enum: ['CC BY 4.0'] },
                documentacion: { type: 'string', format: 'uri' },
                openapi: { type: 'string', format: 'uri' },
              },
            },
            indicadores: {
              type: 'object',
              required: ['uf', 'utm', 'dolar_observado', 'euro', 'ipc'],
              properties: {
                uf: { $ref: '#/components/schemas/Indicador' },
                utm: { $ref: '#/components/schemas/Indicador' },
                dolar_observado: { $ref: '#/components/schemas/Indicador' },
                euro: { $ref: '#/components/schemas/Indicador' },
                ipc: { $ref: '#/components/schemas/IndicadorIpc' },
              },
            },
            laboral: {
              type: 'object',
              required: [
                'sueldo_minimo',
                'tope_imponible_afp_uf',
                'tope_imponible_afc_uf',
                'factor_horas_extra',
                'gratificacion_tope_imm',
              ],
              properties: {
                sueldo_minimo: {
                  type: 'object',
                  required: ['valor', 'unidad', 'fecha_vigencia', 'fuente', 'url_fuente'],
                  properties: {
                    valor: { type: 'number' },
                    unidad: { type: 'string', enum: ['CLP'] },
                    menor_18_mayor_65: { type: 'number' },
                    no_remuneracional: { type: 'number' },
                    ley: { type: 'string' },
                    fecha_vigencia: { type: 'string', format: 'date' },
                    fuente: { type: 'string' },
                    url_fuente: { type: 'string', format: 'uri' },
                  },
                },
                tope_imponible_afp_uf: {
                  type: 'object',
                  required: ['valor', 'unidad', 'fecha_vigencia', 'fuente', 'url_fuente'],
                  properties: {
                    valor: { type: 'number' },
                    unidad: { type: 'string', enum: ['UF'] },
                    valor_clp_referencial: { type: 'number' },
                    fecha_vigencia: { type: 'string', format: 'date' },
                    fuente: { type: 'string' },
                    url_fuente: { type: 'string', format: 'uri' },
                  },
                },
                tope_imponible_afc_uf: {
                  type: 'object',
                  required: ['valor', 'unidad', 'fecha_vigencia', 'fuente', 'url_fuente'],
                  properties: {
                    valor: { type: 'number' },
                    unidad: { type: 'string', enum: ['UF'] },
                    valor_clp_referencial: { type: 'number' },
                    fecha_vigencia: { type: 'string', format: 'date' },
                    fuente: { type: 'string' },
                    url_fuente: { type: 'string', format: 'uri' },
                  },
                },
                factor_horas_extra: {
                  type: 'object',
                  required: ['40h', '42h', '44h', '45h', 'fecha_vigencia', 'fuente', 'url_fuente'],
                  properties: {
                    '40h': { type: 'number' },
                    '42h': { type: 'number' },
                    '44h': { type: 'number' },
                    '45h': { type: 'number' },
                    jornada_vigente_horas: { type: 'integer' },
                    recargo_minimo_pct: { type: 'number' },
                    fecha_vigencia: { type: 'string', format: 'date' },
                    fuente: { type: 'string' },
                    url_fuente: { type: 'string', format: 'uri' },
                  },
                },
                gratificacion_tope_imm: {
                  type: 'object',
                  required: ['valor', 'unidad', 'fecha_vigencia', 'fuente', 'url_fuente'],
                  properties: {
                    valor: { type: 'number' },
                    unidad: { type: 'string', enum: ['IMM'] },
                    porcentaje_mensual: { type: 'number' },
                    tope_anual_clp: { type: 'number' },
                    tope_mensual_clp: { type: 'number' },
                    fecha_vigencia: { type: 'string', format: 'date' },
                    fuente: { type: 'string' },
                    url_fuente: { type: 'string', format: 'uri' },
                  },
                },
              },
            },
            tributario: {
              type: 'object',
              required: [
                'iva_tasa',
                'retencion_honorarios_2026',
                'retencion_honorarios_2027',
                'retencion_honorarios_2028',
              ],
              properties: {
                iva_tasa: { $ref: '#/components/schemas/TasaTributaria' },
                retencion_honorarios_2026: { $ref: '#/components/schemas/TasaTributaria' },
                retencion_honorarios_2027: { $ref: '#/components/schemas/TasaTributaria' },
                retencion_honorarios_2028: { $ref: '#/components/schemas/TasaTributaria' },
              },
            },
            previsional: {
              type: 'object',
              required: ['cotizacion_obligatoria_pct', 'comisiones_afp', 'fecha_vigencia', 'fuente', 'url_fuente'],
              properties: {
                cotizacion_obligatoria_pct: { type: 'number' },
                comisiones_afp: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/ComisionAfp' },
                },
                fecha_vigencia: { type: 'string', format: 'date' },
                fuente: { type: 'string' },
                url_fuente: { type: 'string', format: 'uri' },
              },
            },
            feriados: {
              type: 'object',
              required: ['proximo_feriado', 'feriados_irrenunciables', 'fuente', 'url_fuente'],
              properties: {
                proximo_feriado: {
                  oneOf: [{ $ref: '#/components/schemas/ProximoFeriado' }, { type: 'null' }],
                },
                feriados_irrenunciables: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/FeriadoIrrenunciable' },
                },
                fuente: { type: 'string' },
                url_fuente: { type: 'string', format: 'uri' },
              },
            },
          },
        },
        TasaTributaria: {
          type: 'object',
          required: ['valor', 'porcentaje', 'fecha_vigencia', 'fuente', 'url_fuente'],
          properties: {
            valor: { type: 'number' },
            porcentaje: { type: 'number' },
            fecha_vigencia: { type: 'string', format: 'date' },
            fuente: { type: 'string' },
            url_fuente: { type: 'string', format: 'uri' },
          },
        },
      },
    },
  };
}
