import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { getQuickAnswer } from '../calculator-quick-answers';
import { calculateCuentaLuz } from '@/lib/calculations/cuenta-luz';
import SeoStructuredData from '@/components/calculator/SeoStructuredData';
import { SITE_URL } from '@/lib/site';
import { FALLBACK_VALUES } from '@/lib/values/fallback';
import {
  AFP,
  HORAS_EXTRA,
  INGRESO_MINIMO,
  JORNADA_LEGAL,
  PENSION_ALIMENTOS,
  PERMISO_CIRCULACION,
  SEGURO_CESANTIA_BENEFICIOS,
  SALUD,
  TOPE_IMPOSITIVO,
  UTM,
} from '@/lib/values/constants';
import { formatCLP, formatCLP2, formatUF } from '@/lib/formatters';
import { calculators } from '../calculators';
import { calculatePensionAlimenticia } from '@/lib/calculations/pension-alimenticia';
import { calculateCostoNotaria } from '@/lib/calculations/costo-notaria';
import { calculateReajusteArriendo } from '@/lib/calculations/reajuste-arriendo';
import { calculateValorHoraTrabajo } from '@/lib/calculations/valor-hora-trabajo';
import { calculateAsignacionFamiliar } from '@/lib/calculations/asignacion-familiar';
import { calculateSueldoLiquido } from '@/lib/calculations/sueldo-liquido';
import { calculateTrabajoEnFeriado } from '@/lib/calculations/trabajo-en-feriado';
import { calculatePermisoCirculacion } from '@/lib/calculations/permiso-circulacion';
import {
  IVA,
  REAL_BRASILENO,
  SOL_PERUANO,
  PESO_COLOMBIANO,
  PESO_MEXICANO,
  BOLIVIANO,
  PESO_ARGENTINO,
  PLUSVALIA_INMOBILIARIA,
} from '@/lib/values/constants';
import {
  DERECHO_AD_VALOREM_GENERAL,
  FUENTE_ADUANAS,
  UMBRAL_REGIMEN_ESPECIAL_USD,
} from '@/lib/calculations/compras-internacionales';
import { calculatePuntajeNemRanking } from '@/lib/calculations/puntaje-nem-ranking';
import { PAES } from '@/lib/values/educacion';
import { calculateIPC } from '@/lib/calculations/ipc';
import { IPC_ULTIMO_MES, variacionIpcEntreMeses, ipcIndiceMes } from '@/lib/values/ipc-serie';
import { formatPercentage } from '@/lib/formatters';

const CTX = { uf: FALLBACK_VALUES.uf, utm: FALLBACK_VALUES.utm };

describe('ejemplos con ingreso mínimo', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([
    ['sueldo-liquido', 1],
    ['horas-extra', 0],
    ['finiquito', 0],
    ['factor-hora-extra', 0],
    ['valor-hora-trabajo', 0],
  ] as const)('%s lee el IMM vigente', (id, fila) => {
    vi.spyOn(INGRESO_MINIMO, 'mensual', 'get').mockReturnValue(600001);
    expect(getQuickAnswer(id, CTX)!.example!.rows[fila][0]).toBe(formatCLP(600001));
  });

  it('mantiene el placeholder de casa particular igual al IMM', () => {
    const calculator = calculators.find((c) => c.id === 'sueldo-casa-particular')!;
    expect(calculator.inputs.find((input) => input.id === 'sueldoBruto')!.placeholder).toBe(
      formatCLP(INGRESO_MINIMO.mensual),
    );
  });
});

const IDS = [
  'cuenta-luz',
  'porcentaje',
  'boleta-honorarios',
  'iva',
  'credito-automotriz',
  'credito-hipotecario',
  'vacaciones-proporcionales',
  'feriado-progresivo',
  'asignacion-familiar',
  'gratificacion-legal',
  'impuesto-herencia',
  'impuesto-segunda-categoria',
  'ppm',
  'subsidio-unificado-empleo',
  'renta-liquida',
  'sueldo-liquido',
  'horas-extra',
  'indemnizacion-anos-servicio',
  'finiquito',
  'utm-clp',
  'uf-clp',
  'contribuciones',
  'credito-cae',
  'patente-comercial',
  'sueldo-part-time',
  'sueldo-docente',
  'factor-hora-extra',
  'tope-imponible-90-uf',
  'sueldo-casa-particular',
  'prenatal-postnatal',
  'licencia-medica',
  'seguro-cesantia',
  'semana-corrida',
  'aguinaldo',
  'capacidad-credito-hipotecario',
  'plusvalia',
  'compras-internacionales',
  'real-brasileno-clp',
  'sol-peruano-clp',
  'trabajo-en-feriado',
  'valor-hora-trabajo',
  'costo-viaje',
  'auto-electrico-vs-bencina',
  'peso-argentino-clp',
  'operacion-renta',
  'permiso-circulacion',
  'dias-habiles',
  'dias-administrativos',
  'pension-alimenticia',
  'conversor-divisas',
  'puntaje-ponderado-paes',
  'puntaje-nem-ranking',
  'peso-colombiano-clp',
  'peso-mexicano-clp',
  'boliviano-clp',
  'comparador-afp',
  'ipc',
  'validador-rut',
  'calculadora-fechas',
  'calculadora-horas',
  'imc',
  'descuentos',
  'notas-porcentajes',
  'costo-tag',
  'multas-transito',
  'calculadora-cuotas-tarjeta-credito',
  'calculadora-transferencia-auto-usado',
  'calculadora-costo-mensual-auto',
  'calculadora-arrendar-vs-comprar',
  'calculadora-nota-para-aprobar',
  'calculadora-asado-chileno',
  'calculadora-dividir-cuenta',
  'bono-mujer-trabajadora',
  'soap-2027',
  'escala-notas',
  'promedio-notas',
  'costo-notaria',
  'reajuste-arriendo',
];

describe('getQuickAnswer', () => {
  it.each([
    'sueldo-part-time', 'licencia-medica', 'uf-clp', 'iva', 'sueldo-liquido',
    'calculadora-horas', 'promedio-notas', 'cuenta-luz', 'patente-comercial', 'porcentaje',
    'costo-notaria', 'calculadora-fechas', 'valor-hora-trabajo', 'costo-viaje',
    'credito-automotriz', 'calculadora-nota-para-aprobar', 'gratificacion-legal',
    'vacaciones-proporcionales', 'asignacion-familiar', 'reajuste-arriendo', 'pension-alimenticia',
  ])('%s ofrece ejemplos completos y FAQ con el mismo texto del catálogo', (id) => {
    const qa = getQuickAnswer(id, CTX)!;
    const table = (qa.example ?? qa.topTable)!;
    expect(table.caption.trim()).not.toBe('');
    expect(table.rows.length).toBeGreaterThan(1);
    for (const row of table.rows) expect(row).toHaveLength(table.headers.length);
    const calculator = calculators.find((c) => c.id === id)!;
    const faq = calculator.faq!;
    expect(faq.length).toBeGreaterThan(0);
    const html = renderToStaticMarkup(createElement(SeoStructuredData, {
      calculator, url: `${SITE_URL}/calculadoras/${calculator.slug}`,
    }));
    const schemas = Array.from(html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g), (match) =>
      JSON.parse(match[1]),
    ).filter((schema) => schema['@type'] === 'FAQPage');
    expect(schemas).toHaveLength(1);
    expect(schemas[0].mainEntity).toMatchObject(
      faq.map(({ question, answer }) => ({ name: question, acceptedAnswer: { text: answer } })),
    );
  });

  it('distingue descuento de precio final, ponderación y cargo fijo sin consumo', () => {
    expect(getQuickAnswer('porcentaje', CTX)!.example!.rows).toContainEqual([
      '20%', formatCLP(10_000), formatCLP(40_000),
    ]);
    expect(getQuickAnswer('promedio-notas', CTX)!.example!.rows.map((row) => row.at(-1)))
      .toEqual(['5,17', '5,10', '5,40']);
    const cargoFijoConIva = formatCLP(calculateCuentaLuz({ consumoKWH: 0 }).total);
    expect(getQuickAnswer('cuenta-luz', CTX)!.example!.rows[0]).toEqual([
      '0 kWh', cargoFijoConIva, cargoFijoConIva,
    ]);
  });

  it.each([
    ['sueldo-liquido', 'uf-clp'], ['iva', 'uf-clp'], ['sueldo-part-time', 'sueldo-liquido'],
    ['calculadora-horas', 'sueldo-part-time'], ['patente-comercial', 'iva'],
    ['porcentaje', 'iva'], ['porcentaje', 'promedio-notas'],
    ['costo-notaria', 'uf-clp'], ['costo-notaria', 'credito-hipotecario'],
    ['calculadora-fechas', 'dias-habiles'], ['calculadora-fechas', 'calculadora-horas'],
    ['valor-hora-trabajo', 'sueldo-liquido'], ['valor-hora-trabajo', 'sueldo-part-time'],
    ['valor-hora-trabajo', 'horas-extra'], ['costo-viaje', 'costo-tag'],
    ['credito-automotriz', 'calculadora-transferencia-auto-usado'],
    ['calculadora-nota-para-aprobar', 'promedio-notas'],
    ['calculadora-nota-para-aprobar', 'escala-notas'],
    ['gratificacion-legal', 'sueldo-liquido'],
    ['vacaciones-proporcionales', 'finiquito'],
    ['asignacion-familiar', 'sueldo-liquido'],
    ['asignacion-familiar', 'subsidio-familiar-suf'],
    ['reajuste-arriendo', 'ipc'], ['reajuste-arriendo', 'uf-clp'],
    ['pension-alimenticia', 'sueldo-liquido'], ['pension-alimenticia', 'asignacion-familiar'],
  ])('%s enlaza a %s desde la respuesta', (id, destino) => {
    const target = calculators.find((c) => c.id === destino)!;
    expect(getQuickAnswer(id, CTX)!.leadParts).toContainEqual(
      expect.objectContaining({ href: `/calculadoras/${target.slug}` }),
    );
  });

  it('ronda 6: ejemplos calculados con los motores del repo y llms.txt actualizado', () => {
    const comp80 = calculateCostoNotaria({ valorPropiedad: 80_000_000, tipo: 'compraventa' });
    const hip100 = calculateCostoNotaria({ valorPropiedad: 100_000_000, tipo: 'hipoteca' });
    const notariaRows = getQuickAnswer('costo-notaria', CTX)!.example!.rows;
    expect(notariaRows[0]).toEqual([
      'Compraventa $80.000.000',
      formatCLP(comp80.costoNotarial),
      formatCLP(comp80.derechosRegistrales),
      formatCLP(0),
      formatCLP(comp80.costoTotal),
    ]);
    expect(notariaRows[2][3]).toBe(formatCLP(hip100.impuestoTimbres));

    const [ultY, ultM] = IPC_ULTIMO_MES.split('-').map(Number);
    const mesHace12 = `${ultY - 1}-${String(ultM).padStart(2, '0')}`;
    const arr400 = calculateReajusteArriendo({
      arriendoActual: 400_000,
      arriendoEnUF: false,
      mesesDesdeUltimoReajuste: 12,
      mesInicial: mesHace12,
      mesFinal: IPC_ULTIMO_MES,
    });
    expect(getQuickAnswer('reajuste-arriendo', CTX)!.example!.rows[0]).toEqual([
      formatCLP(400_000),
      formatPercentage(arr400.variacionIPC, 2),
      formatCLP(arr400.incrementoMensual),
      formatCLP(arr400.nuevoArriendoCLP),
    ]);

    const vh800 = calculateValorHoraTrabajo({
      sueldoBruto: 800_000,
      jornadaSemanal: JORNADA_LEGAL.actual,
    });
    expect(getQuickAnswer('valor-hora-trabajo', CTX)!.example!.rows[1]).toEqual([
      formatCLP(800_000),
      formatCLP(vh800.valorDia),
      formatCLP(vh800.valorHora),
      formatCLP(vh800.valorHoraExtra),
    ]);

    const pen2 = calculatePensionAlimenticia({
      sueldoBruto: 1_000_000,
      numeroHijos: 2,
      tieneOtroIngreso: false,
    });
    expect(getQuickAnswer('pension-alimenticia', CTX)!.example!.rows[1][2]).toBe(
      formatCLP(pen2.pisoLegalTotal),
    );

    const afA2 = calculateAsignacionFamiliar({ sueldoBruto: 500_000, numeroHijos: 2, tramo: 'a' });
    expect(getQuickAnswer('asignacion-familiar', CTX)!.example!.rows[0][3]).toBe(
      formatCLP(afA2.asignacionMensual),
    );

    const llms = readFileSync('public/llms.txt', 'utf8');
    for (const url of [
      '/calculadoras/calculadora-costo-notaria',
      '/calculadoras/calculadora-fechas',
      '/calculadoras/calculadora-valor-hora-trabajo',
      '/calculadoras/calculadora-costo-viaje',
      '/calculadoras/calculadora-credito-automotriz',
      '/calculadoras/calculadora-nota-para-aprobar',
      '/calculadoras/calculadora-gratificacion-legal',
      '/calculadoras/calculadora-vacaciones-proporcionales',
      '/calculadoras/calculadora-asignacion-familiar',
      '/calculadoras/calculadora-reajuste-arriendo',
      '/calculadoras/calculadora-pension-alimenticia',
      '/guias/hogar-servicios-basicos-chile',
    ]) {
      expect(llms).toContain(`https://calculadorachile.cl${url}`);
    }
  });

  it.each([
    ['real-brasileno-clp', REAL_BRASILENO.serie],
    ['sol-peruano-clp', SOL_PERUANO.serie],
    ['peso-colombiano-clp', PESO_COLOMBIANO.serie],
    ['peso-mexicano-clp', PESO_MEXICANO.serie],
    ['boliviano-clp', BOLIVIANO.serie],
    ['peso-argentino-clp', PESO_ARGENTINO.serie],
  ])('%s usa la serie constante y enlaza al Banco Central', (id, serie) => {
    const qa = getQuickAnswer(id, CTX)!;
    expect(qa.lead).toContain(serie);
    expect(qa.lead).toContain('referencial');
    expect(qa.lead).toContain('comisión');
    expect(qa.leadParts).toContainEqual({
      text: 'Banco Central',
      href: 'https://si3.bcentral.cl/Indicadoressiete/secure/Indicadoresdiarios.aspx',
    });
  });

  it('compras usa umbral, IVA y arancel del módulo y fuentes oficiales', () => {
    const qa = getQuickAnswer('compras-internacionales', CTX)!;
    expect(qa.lead).toContain(`US$${UMBRAL_REGIMEN_ESPECIAL_USD}`);
    expect(qa.lead).toContain(`${IVA.tasa} %`);
    expect(qa.lead).toContain(`${DERECHO_AD_VALOREM_GENERAL} %`);
    expect(qa.lead).toContain('origen acreditado');
    expect(qa.leadParts).toContainEqual({ text: 'Aduanas', href: FUENTE_ADUANAS });
    expect(qa.leadParts).toContainEqual({
      text: 'SII',
      href: 'https://www.sii.cl/destacados/iva_bienes/index.html',
    });
  });

  it('admisión usa las constantes y el ejemplo calculado con la tabla NEM', () => {
    const nem = calculatePuntajeNemRanking({
      grupoNem: 'a',
      prom1: 6.2,
      prom2: 6.3,
      prom3: 6.3,
      prom4: 6.3,
    });
    const qa = getQuickAnswer('puntaje-nem-ranking', CTX)!;
    expect(qa.lead).toContain(`${nem.puntajeNem} puntos`);
    expect(qa.lead).toContain(nem.promedioNem.toLocaleString('es-CL'));
    expect(qa.lead).toContain('no como ranking oficial');
    expect(getQuickAnswer('puntaje-ponderado-paes', CTX)!.lead).toContain(`${PAES.pesoMinimoM2} %`);
  });

  it.each(['conversor-divisas', 'plusvalia', 'puntaje-ponderado-paes', 'puntaje-nem-ranking'])(
    '%s conserva el texto concatenado y fuentes oficiales',
    (id) => {
      const qa = getQuickAnswer(id, CTX)!;
      expect(qa.leadParts!.map((p) => (typeof p === 'string' ? p : p.text)).join('')).toBe(qa.lead);
      const links = qa.leadParts!.filter((p) => typeof p !== 'string');
      expect(links.length).toBeGreaterThan(0);
      for (const link of links)
        expect(link.href).toMatch(/^https:\/\/(si3.bcentral.cl|www.sii.cl|demre.cl)\//);
    },
  );

  it('divisas solo anuncia las monedas soportadas y plusvalía conserva sus constantes', () => {
    const lead = getQuickAnswer('conversor-divisas', CTX)!.lead;
    expect(lead).toContain('dólares estadounidenses o euros');
    expect(lead).toContain('divide');
    expect(lead).toContain('comisiones');
    const plusvalia = getQuickAnswer('plusvalia', CTX)!.lead;
    expect(plusvalia).toContain(`${PLUSVALIA_INMOBILIARIA.exencion_uf.toLocaleString('es-CL')} UF`);
    expect(plusvalia).toContain(`${PLUSVALIA_INMOBILIARIA.tasa_impuesto_unico}%`);
  });
  it('limita las respuestas a las calculadoras priorizadas', () => {
    for (const calculator of calculators.filter((calculator) => !IDS.includes(calculator.id))) {
      expect(getQuickAnswer(calculator.id, CTX), calculator.id).toBeNull();
    }
  });

  it('no agrega respuestas a calculadoras no indexables', () => {
    for (const calculator of calculators.filter((calculator) => calculator.noIndex)) {
      expect(getQuickAnswer(calculator.id, CTX), calculator.id).toBeNull();
    }
  });

  it.each(['', 'constructor', '__proto__'])('sin entrada válida (%s) devuelve null', (id) => {
    expect(getQuickAnswer(id, CTX)).toBeNull();
  });

  it('recargos y permiso usan las mismas constantes que los módulos', () => {
    const feriado = calculateTrabajoEnFeriado({
      sueldoBruto: INGRESO_MINIMO.mensual,
      horasTrabajadas: 1,
    });
    expect(feriado.recargo).toBe(HORAS_EXTRA.recargo_normal);
    for (const id of ['trabajo-en-feriado', 'valor-hora-trabajo']) {
      expect(getQuickAnswer(id, CTX)!.lead).toContain(`${feriado.recargo}%`);
    }
    const permiso = calculatePermisoCirculacion({
      valorVehiculo: 0,
      electricoHibridoElegible: false,
    });
    expect(permiso.utmEneroCLP).toBe(PERMISO_CIRCULACION.utmEneroCLP);
    expect(getQuickAnswer('permiso-circulacion', CTX)!.lead).toContain(
      formatCLP(permiso.utmEneroCLP),
    );
  });

  it('pisos de alimentos coinciden con constantes y módulo, no con un porcentaje del sueldo', () => {
    const lead = getQuickAnswer('pension-alimenticia', CTX)!.lead;
    for (const numeroHijos of [1, 2]) {
      const pension = calculatePensionAlimenticia({
        sueldoBruto: 0,
        numeroHijos,
        tieneOtroIngreso: false,
      });
      const porcentaje =
        numeroHijos === 1
          ? PENSION_ALIMENTOS.minimo_imm_un_hijo
          : PENSION_ALIMENTOS.minimo_imm_dos_o_mas_por_hijo;
      expect(pension.porcentajeMinimoPorHijo).toBe(porcentaje);
      expect(lead).toContain(`${porcentaje}%`);
    }
    expect(lead).toContain(`${PENSION_ALIMENTOS.limite_general_ingreso}%`);
    expect(lead).toContain('No es un porcentaje del sueldo');
    expect(lead).toContain('excepciones fundadas');
  });

  it('semana-corrida: 150.000 en 5 días con 1 domingo → $30.000', () => {
    expect(getQuickAnswer('semana-corrida', CTX)!.lead).toContain('corresponden $30.000');
  });

  it('aguinaldo y plusvalía: cifras desde constantes', () => {
    expect(getQuickAnswer('aguinaldo', CTX)!.lead).toContain('$29.055 más $16.415 por carga');
    expect(getQuickAnswer('plusvalia', CTX)!.lead).toContain('8.000 UF');
  });

  it('IVA: neto 100.000 → IVA 19.000 y total 119.000, más 3 fórmulas y shortAnswers', () => {
    const qa = getQuickAnswer('iva', CTX);
    expect(qa).not.toBeNull();
    expect(qa!.h1).toContain('IVA Chile 19%');
    expect(qa!.anchorId).toBe('como-calcular-iva-chile-19');
    expect(qa!.shortAnswers).toHaveLength(3);
    expect(qa!.topTable!.rows).toHaveLength(3);
    const row = qa!.example!.rows.find((r) => r[0] === '$100.000');
    expect(row).toEqual(['$100.000', '$19.000', '$119.000']);
  });

  it('PPM: respuesta directa con tasas SII, F29 y tabla de ejemplos', () => {
    const qa = getQuickAnswer('ppm', CTX);
    expect(qa).not.toBeNull();
    expect(qa!.anchorId).toBe('como-calcular-ppm-chile-f29');
    expect(qa!.lead).toContain('Formulario 29');
    expect(qa!.shortAnswers!.length).toBeGreaterThanOrEqual(2);
    expect(qa!.topTable!.rows.length).toBeGreaterThanOrEqual(3);
    expect(qa!.example!.rows.length).toBeGreaterThanOrEqual(4);
  });

  it('renta-liquida diferencia RLI del sueldo líquido y enlaza a calculadora-sueldo-liquido', () => {
    const qa = getQuickAnswer('renta-liquida', CTX);
    expect(qa).not.toBeNull();
    expect(qa!.lead).toContain('Renta Líquida Imponible');
    expect(
      qa!.leadParts?.some(
        (p) => typeof p !== 'string' && p.href === '/calculadoras/calculadora-sueldo-liquido',
      ),
    ).toBe(true);
    expect(qa!.shortAnswers?.length).toBeGreaterThanOrEqual(2);
  });

  it('cada entrada tiene lead no vacío y filas no vacías', () => {
    for (const id of IDS) {
      const qa = getQuickAnswer(id, CTX);
      expect(qa, `falta quick answer para ${id}`).not.toBeNull();
      expect(qa!.lead.trim().length).toBeGreaterThan(0);
      if (qa!.example) {
        expect(qa!.example.rows.length).toBeGreaterThan(0);
        for (const row of qa!.example.rows) {
          expect(row.length).toBe(qa!.example!.headers.length);
          for (const cell of row) {
            expect(cell.trim().length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('ninguna celda contiene "NaN" ni "undefined"', () => {
    for (const id of IDS) {
      const qa = getQuickAnswer(id, CTX);
      const cells = [
        qa?.lead,
        // h1 es opcional (seguro-cesantia mantiene calculator.name).
        ...(qa?.h1 !== undefined ? [qa.h1] : []),
        ...(qa?.shortAnswers?.flatMap((a) => [a.question, a.answer]) ?? []),
        ...(qa?.topTable ? [qa.topTable.title, qa.topTable.caption] : []),
        ...(qa?.topTable?.headers ?? []),
        ...(qa?.topTable?.rows.flat() ?? []),
        ...(qa?.example?.headers ?? []),
        ...(qa?.example?.rows.flat() ?? []),
      ];
      for (const cell of cells) {
        expect(cell, `${id} contiene NaN/undefined`).not.toMatch(/NaN|undefined/);
      }
    }
  });

  it('hipotecario: escenarios calculados y dividendos base sin cargos inventados', () => {
    const qa = getQuickAnswer('credito-hipotecario', CTX)!;
    expect(qa.example!.rows).toHaveLength(3);
    expect(qa.example!.rows[0]).toEqual([
      '2.000 UF',
      'Sin pie',
      '25 años',
      '11,12 UF',
      formatCLP(Math.round(11.12 * CTX.uf)),
    ]);
    expect(qa.example!.caption).toContain('no incluyen seguros');
    expect(qa.lead).toContain('No incluye seguros, CAE contractual ni aprobación bancaria');
  });

  it('sueldo líquido: tabla de conceptos con tasas, condiciones y topes del módulo', () => {
    const table = getQuickAnswer('sueldo-liquido', CTX)!.topTable!;
    expect(table.rows.map((row) => row[0])).toEqual([
      'AFP',
      'FONASA',
      'Isapre',
      'Seguro de cesantía',
      'Impuesto único',
    ]);
    expect(table.rows[0][1]).toContain('10% + comisión');
    expect(table.rows[2][2]).toContain('salud deducible del IUSC');
    expect(table.rows[2][2]).toContain(
      `${SALUD.fonasa.tasa}% de ${formatUF(TOPE_IMPOSITIVO.afp_salud, 0)}`,
    );
    expect(table.rows[2][2]).toContain(
      formatUF((SALUD.fonasa.tasa / 100) * TOPE_IMPOSITIVO.afp_salud, 1),
    );
    expect(table.rows[2][2]).toContain('6,3 UF');
    expect(table.rows[3][1]).toContain('0,6%');
    expect(table.rows[3][1]).toContain('contrato indefinido');
    expect(table.rows[4][2]).toContain('después de AFP, salud y cesantía');
  });

  it('sueldo líquido: ancla durable, respuesta autocontenida y revisión con fuentes', () => {
    const qa = getQuickAnswer('sueldo-liquido', CTX)!;
    const wordCount = qa.lead.trim().split(/\s+/).length;

    expect(qa.h1).toBe('Calcular sueldo líquido: calculadora de bruto a líquido');
    expect(qa.anchorId).toBe('como-calcular-sueldo-liquido-2026');
    expect(wordCount).toBeGreaterThanOrEqual(40);
    expect(wordCount).toBeLessThanOrEqual(60);
    expect(qa.lead).toContain('10% de AFP más su comisión');
    expect(qa.lead).toContain('0,6% de seguro de cesantía');
    expect(qa.lead).toContain('No uses un porcentaje fijo');
    expect(qa.topTable!.reviewNote).toContain('29 de noviembre de 2026');
    expect(qa.topTable!.reviewNote).toContain('no existe un porcentaje fijo');
    expect(qa.topTable!.sources).toEqual(
      expect.arrayContaining([
        {
          text: 'Superintendencia de Pensiones — cotizaciones y comisiones',
          href: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9893.html',
        },
        {
          text: 'SII — Impuesto único de segunda categoría',
          href: `https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto${UTM.fecha_actualizacion.slice(0, 4)}.htm`,
        },
        { text: 'Metodología', href: '/metodologia' },
        { text: 'Reportar una corrección', href: '/metodologia#reportar-correccion' },
      ]),
    );
    expect(qa.example!.caption).toContain('AFP Habitat (1,27%), Fonasa 7%');
    expect(qa.example!.reviewNote).toContain('calculateSueldoLiquido');
    expect(qa.example!.reviewNote).toContain('29 de noviembre de 2026');
    expect(qa.example!.sources).toEqual(qa.topTable!.sources);
  });

  it('comparador AFP: siete líquidos y diferencias derivados con el mismo bruto', () => {
    const qa = getQuickAnswer('comparador-afp', CTX)!;
    const resultados = (Object.keys(AFP) as (keyof typeof AFP)[])
      .map((afp) => ({
        afp,
        resultado: calculateSueldoLiquido({
          sueldoBruto: 1_000_000,
          afp,
          saludTipo: 'fonasa',
          contratoIndefinido: true,
          valorUF: CTX.uf,
          valorUTM: CTX.utm,
        }),
      }))
      .sort((a, b) => AFP[a.afp].comision - AFP[b.afp].comision);
    const liquidoUno = resultados.find(({ afp }) => afp === 'uno')!.resultado.liquido;

    expect(resultados).toHaveLength(7);
    expect(resultados.every(({ resultado }) => resultado.descuentos.impuesto === 0)).toBe(true);
    expect(qa.example!.title).toBe('Mismo bruto, distinta AFP');
    expect(qa.example!.headers).toEqual([
      'AFP',
      'Comisión',
      'Descuento AFP total',
      'Líquido estimado',
      'Diferencia frente a Uno',
    ]);
    expect(qa.example!.rows).toEqual(
      resultados.map(({ afp, resultado }) => [
        AFP[afp].nombre,
        formatPercentage(AFP[afp].comision, 2),
        formatCLP(resultado.descuentos.afp),
        formatCLP(resultado.liquido),
        formatCLP(resultado.liquido - liquidoUno),
      ]),
    );
    expect(qa.example!.caption).toContain('Fonasa, contrato indefinido');
    expect(qa.example!.caption).toContain('sin bonos ni otros descuentos');
    expect(qa.example!.caption).toContain('IUSC $0 en los siete casos');
    expect(qa.example!.caption).toContain('no es una recomendación de AFP');
    expect(qa.example!.caption).toContain('rentabilidad, servicio o pensión futura');
    expect(qa.example!.reviewNote).toContain('29 de noviembre de 2026');
    expect(qa.example!.sources).toEqual(
      expect.arrayContaining([
        {
          text: 'Superintendencia de Pensiones — comisiones',
          href: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9893.html',
        },
        {
          text: 'Comparador de AFP',
          href: '/calculadoras/calculadora-comparador-afp',
        },
        { text: 'Metodología', href: '/metodologia' },
      ]),
    );
  });

  it('uf-clp (E-018): 20 montos, fila 1.000 UF generada y lead según frescura', () => {
    const fresca = getQuickAnswer('uf-clp', {
      ...CTX,
      ufFecha: '2026-10-29T03:00:00.000Z',
      ufFresca: true,
    })!;
    expect(fresca.h1).toBe('Calculadora UF a pesos chilenos y pesos a UF con tabla');
    expect(fresca.lead).toContain(`30 UF equivalen a ${formatCLP(Math.round(30 * CTX.uf))}`);
    expect(fresca.shortAnswersPlacement).toBe('after-calculator');
    expect(fresca.example!.id).toBe('tabla-uf-pesos');
    const ambos = fresca.topTable!.rows;
    expect(ambos[0]).toEqual(['1 UF a pesos', formatCLP2(CTX.uf)]);
    expect(ambos.at(-1)![0]).toBe(`${formatCLP(10_000_000)} a UF`);
    expect(fresca.topTable!.links).toContainEqual({
      text: 'Ver tabla de 1 a 6.500 UF',
      href: '#tabla-uf-pesos',
    });
    const rows = fresca.example!.rows;
    expect(rows).toHaveLength(20);
    const fila1000 = rows.find((r) => r[0] === '1.000 UF')!;
    expect(fila1000[1]).toBe(formatCLP(Math.round(1000 * CTX.uf)));
    expect(fresca.lead.startsWith('Hoy 29-10-2026 la UF vale')).toBe(true);
    expect(fresca.example!.caption).toContain('UF del 29-10-2026');
    expect(fresca.shortAnswers).toHaveLength(8);
    const fila1 = fresca.shortAnswers!.find((qa) => qa.question.includes('1 UF'))!;
    expect(fila1.answer).toContain('pesos chilenos');
    const fila3000 = fresca.shortAnswers!.find((qa) => qa.question.includes('3.000'))!;
    expect(fila3000.answer).toContain(formatCLP(Math.round(3000 * CTX.uf)));
    const fila200 = fresca.shortAnswers!.find((qa) => qa.question.includes('200 UF'))!;
    expect(fila200.answer).toContain(formatCLP(Math.round(200 * CTX.uf)));

    const vieja = getQuickAnswer('uf-clp', {
      ...CTX,
      ufFecha: '2026-10-25T03:00:00.000Z',
      ufFresca: false,
    })!;
    expect(vieja.lead).not.toContain('Hoy');
    expect(vieja.lead.startsWith('Valor de referencia: la UF del 25-10-2026')).toBe(true);
    expect(vieja.example!.caption).not.toContain('Banco Central');
    expect(fresca.example!.caption).toContain('(Banco Central de Chile)');

    const sinFecha = getQuickAnswer('uf-clp', CTX)!;
    expect(sinFecha.example!.caption).not.toMatch(/hoy|UF del/i);
  });

  it('ipc: variaciones del topTable contra la serie y ejemplo contra calculateIPC', () => {
    const qa = getQuickAnswer('ipc', CTX)!;
    expect(qa.topTable).toBeDefined();
    const [ultY, ultM] = IPC_ULTIMO_MES.split('-').map(Number);
    const prev = ultM === 1 ? `${ultY - 1}-12` : `${ultY}-${String(ultM - 1).padStart(2, '0')}`;
    const dicAnterior = `${ultY - 1}-12`;
    const interanual = `${ultY - 1}-${String(ultM).padStart(2, '0')}`;
    const esperadas = [
      variacionIpcEntreMeses(prev, IPC_ULTIMO_MES).variacionRedondeadaPct,
      variacionIpcEntreMeses(dicAnterior, IPC_ULTIMO_MES).variacionRedondeadaPct,
      variacionIpcEntreMeses(interanual, IPC_ULTIMO_MES).variacionRedondeadaPct,
    ];
    expect(qa.topTable!.rows).toHaveLength(3);
    qa.topTable!.rows.forEach((row, i) => {
      expect(row[1]).toBe(formatPercentage(esperadas[i]));
    });
    const r = calculateIPC({ monto: 100_000, mesInicial: dicAnterior, mesFinal: IPC_ULTIMO_MES });
    expect(qa.example!.rows[0]).toEqual(['$100.000', formatCLP(r.montoReajustado)]);
    expect(qa.lead).toContain(
      ipcIndiceMes(IPC_ULTIMO_MES)!.toLocaleString('es-CL', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    );
    expect(qa.lead).toContain(formatPercentage(esperadas[2]));
  });

  it('gratificación (E-014): tope generado, fila del umbral y sin montos escritos a mano', () => {
    const qa = getQuickAnswer('gratificacion-legal', CTX)!;
    expect(qa.h1).toBe('Calculadora de gratificación legal y tope 2026 (4,75 IMM)');
    expect(qa.lead).toContain('$2.629.377');
    expect(qa.lead).toContain('$219.115');
    expect(qa.lead).toContain('$876.459');
    const rows = qa.example!.rows;
    expect(rows.map((r) => r[0])).toEqual(['$553.553', '$800.000', '$876.459', '$1.500.000']);
    expect(rows[2]).toEqual(['$876.459', '$219.115', '$2.629.377', '4.75 IMM']);
    expect(qa.shortAnswers?.length).toBe(3);
  });

  it('vacaciones (E-017): tabla de 1 a 11 meses; 6 meses = 10,5 corridos y $280.000', () => {
    const qa = getQuickAnswer('vacaciones-proporcionales', CTX)!;
    const rows = qa.example!.rows;
    expect(rows.length).toBe(11);
    expect(rows.map((r) => Number(r[0]))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    const seis = rows.find((r) => r[0] === '6')!;
    expect(seis).toContain('10,5');
    expect(seis).toContain('$280.000');
    expect(rows.find((r) => r[0] === '11')).toContain('20,75');
    expect(qa.shortAnswers?.length).toBe(3);
    expect(qa.lead).toContain('$280.000');
  });

  it('devuelve null para calculadoras sin entrada', () => {
    expect(getQuickAnswer('calculadora-inexistente', CTX)).toBeNull();
  });

  describe('sueldo-part-time: tabla de jornadas', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('filas 18, 20, 25, 30, 36 y la jornada vigente; 4 columnas', () => {
      const qa = getQuickAnswer('sueldo-part-time', CTX)!;
      expect(qa.example!.headers).toHaveLength(4);
      expect(qa.example!.rows.map((r) => r[0])).toEqual([
        '18 horas',
        '20 horas',
        '25 horas',
        '30 horas',
        '36 horas',
        `${JORNADA_LEGAL.actual} horas`,
      ]);
    });

    it('20 h → mínimo proporcional (IMM × 20 ÷ jornada vigente)', () => {
      const qa = getQuickAnswer('sueldo-part-time', CTX)!;
      const row = qa.example!.rows.find((r) => r[0] === '20 horas')!;
      expect(row[1]).toBe('Parcial: mínimo proporcional');
      expect(row[2]).toBe(
        formatCLP(Math.round((INGRESO_MINIMO.mensual * 20) / JORNADA_LEGAL.actual)),
      );
    });

    it('36 h → jornada intermedia con IMM íntegro (no proporcional)', () => {
      const qa = getQuickAnswer('sueldo-part-time', CTX)!;
      const row = qa.example!.rows.find((r) => r[0] === '36 horas')!;
      expect(row[1]).toBe('Intermedia: mínimo íntegro');
      expect(row[2]).toBe(formatCLP(INGRESO_MINIMO.mensual));
    });

    it('lead responde directo: 20 h y 30 h con montos 2026', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-10-29T12:00:00-03:00'));
      if (INGRESO_MINIMO.mensual !== 553_553) return; // cambia con el IMM 2027
      const qa = getQuickAnswer('sueldo-part-time', CTX)!;
      expect(qa.h1).toContain('20 y 30 horas');
      expect(qa.lead).toContain('$263.597');
      expect(qa.lead).toContain('$395.395');
      expect(qa.shortAnswers).toHaveLength(2);
      expect(qa.shortAnswers![0].answer).toContain('$263.597');
      expect(qa.shortAnswers![1].answer).toContain('$395.395');
    });

    it('con IMM $553.553 al 29-10-2026: 20 h = $263.597 y caption con 42 h vigentes', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-10-29T12:00:00-03:00'));
      if (INGRESO_MINIMO.mensual !== 553_553) return; // cambia con el IMM 2027
      const qa = getQuickAnswer('sueldo-part-time', CTX)!;
      const row20 = qa.example!.rows.find((r) => r[0] === '20 horas')!;
      expect(row20[2]).toBe('$263.597');
      expect(qa.example!.rows.at(-1)).toEqual([
        '42 horas',
        'Completa (vigente)',
        '$553.553',
        '$3.075',
      ]);
      expect(qa.example!.caption).toContain('42 horas desde el 26 de abril de 2026');
      expect(qa.example!.caption).toContain('baja a 40 horas el 26 de abril de 2028');
      expect(qa.example!.caption).toContain('hasta 41 horas');
    });

    it('desde el 26-04-2028 la última fila es 40 h y no hay "próximo cambio"', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2028-04-26T12:00:00-04:00'));
      const qa = getQuickAnswer('sueldo-part-time', CTX)!;
      expect(qa.example!.rows.at(-1)![0]).toBe('40 horas');
      expect(qa.example!.caption).not.toContain('baja a');
      expect(qa.example!.caption).toContain('hasta 39 horas');
    });
  });

  describe('licencia-medica: tabla de 1 a 15 días (E-020)', () => {
    it('15 filas; 1 a 3 días sin pago; 10 días → 7 pagados; 11 → 11', () => {
      const qa = getQuickAnswer('licencia-medica', CTX)!;
      const rows = qa.example!.rows;
      expect(rows).toHaveLength(15);
      expect(rows.slice(0, 3).map((r) => r[1])).toEqual(['0', '0', '0']);
      expect(rows[0]).toEqual(['1 día', '0', '$0']);
      expect(rows[3]).toEqual(['4 días', '1', '$30.000']);
      expect(rows[9]).toEqual(['10 días', '7', '$210.000']);
      expect(rows[10]).toEqual(['11 días', '11', '$330.000']);
      expect(rows[14]).toEqual(['15 días', '15', '$450.000']);
      expect(qa.example!.caption).toContain('Con 10 días te pagan 7; con 11, te pagan 11.');
    });

    it('tabla superior: 1 a 15 días, carencia y días pagados', () => {
      const qa = getQuickAnswer('licencia-medica', CTX)!;
      expect(qa.topTable!.headers).toEqual(['Días de licencia', 'Días de carencia', 'Días que te pagan']);
      expect(qa.topTable!.rows).toHaveLength(15);
      expect(qa.topTable!.rows[0]).toEqual(['1 día', '1', '0']);
      expect(qa.topTable!.rows[2]).toEqual(['3 días', '3', '0']);
      expect(qa.topTable!.rows[4]).toEqual(['5 días', '3', '2']);
      expect(qa.topTable!.rows[9]).toEqual(['10 días', '3', '7']);
      expect(qa.topTable!.rows[10]).toEqual(['11 días', '0', '11']);
      expect(qa.topTable!.id).toBe('tabla-dias-licencia');
      expect(qa.topTable!.links?.some((link) => link.href === '#licencia-10-dias')).toBe(true);
    });

    it('h1 propio y lead con fuentes DT y SUSESO', () => {
      const qa = getQuickAnswer('licencia-medica', CTX)!;
      expect(qa.h1).toBe('Calculadora de licencia médica: cuánto y cuántos días te pagan');
      const hrefs = (qa.leadParts ?? []).flatMap((p) => (typeof p === 'string' ? [] : [p.href]));
      expect(hrefs.some((h) => h.includes('dt.gob.cl'))).toBe(true);
      expect(hrefs.some((h) => h.includes('suseso.gob.cl'))).toBe(true);
      expect(hrefs.join(' ')).not.toContain('95312');
      expect(qa.shortAnswers).toHaveLength(3);
      expect(qa.shortAnswers![0].answer).toContain('2 días');
      expect(qa.shortAnswers![1].answer).toContain('4 días');
      expect(qa.shortAnswers![2].answer).toContain('0 días pagados');
      expect(qa.shortAnswers![2].answer).toContain('11 días pagan 11');
    });
  });

  describe('seguro-cesantia: ejemplo $800.000 (E-022)', () => {
    it('no define h1 (se mantiene calculator.name)', () => {
      expect(getQuickAnswer('seguro-cesantia', CTX)!.h1).toBeUndefined();
    });

    it('5 giros generados con la constante, dentro de mínimos y máximos', () => {
      const qa = getQuickAnswer('seguro-cesantia', CTX)!;
      const rows = qa.example!.rows;
      expect(rows).toHaveLength(SEGURO_CESANTIA_BENEFICIOS.fcs.pagos);
      expect(rows[0]).toEqual(['1.º', '70% · $560.000', '60% · $480.000']);
      expect(rows.map((r) => r[1])).toEqual([
        '70% · $560.000',
        '60% · $480.000',
        '45% · $360.000',
        '40% · $320.000',
        '35% · $280.000',
      ]);
      expect(rows.map((r) => r[2])).toEqual([
        '60% · $480.000',
        '40% · $320.000',
        '35% · $280.000',
        '30% · $240.000',
        '30% · $240.000',
      ]);
      expect(qa.example!.caption).toContain('28 de febrero de 2027');
    });

    it('respuesta corta del primer pago con fuente AFC y simulación por contrato', () => {
      const qa = getQuickAnswer('seguro-cesantia', CTX)!;
      expect(qa.shortAnswers).toHaveLength(2);
      expect(qa.shortAnswers![0].answer).toContain('jueves');
      expect(qa.shortAnswers![0].sources[0].href).toContain('afc.cl');
      expect(qa.shortAnswers![1].answer).toContain('contrato indefinido');
      expect(qa.shortAnswers![1].answer).toContain('plazo fijo');
      expect(qa.lead).not.toMatch(/cinco días hábiles|5 días hábiles/);
    });
  });
});
