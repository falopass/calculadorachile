import { describe, expect, it } from 'vitest';
import {
  buildBencinaSeoCopy,
  calcularCalendarioCombustibles,
  CNE_EXPORT_ZONAL_URL,
  ENAP_INFORMES_URL,
  fetchBencinaChile,
  parseCneExportZonalCsv,
  parseEnapLatestReportHtml,
  splitCsvLine,
} from '../bencina';

const LIVE_CNE_CSV_SAMPLE = [
  'combustible_id,zona_geografica_id,zona_geografica_nombre,combustible_nombre_corto,combustible_nombre_largo,precio_promedio,precio_min,precio_max,unidad_cobro_nombre_corto,grupo_tipo_combustible',
  '1,1,"Zona Norte",93,"Gasolina 93",1650.2380000,1582.000,1702.000,$/L,"1,8"',
  '7,1,"Zona Norte",95,"Gasolina 95",1682.5320000,1623.000,1734.000,$/L,"7,9"',
  '10,1,"Zona Norte",A97,"Gasolina 97",1714.0440000,1665.000,1768.000,$/L,"2,10"',
  '12,1,"Zona Norte",AKE,Kerosene,1480.3700000,1340.000,1610.000,$/L,"4,12"',
  '3,1,"Zona Norte",DI,"Petroleo Diesel",1542.6600000,1477.000,1703.000,$/L,"3,11"',
  '6,1,"Zona Norte",GLP,"GLP Vehicular",800.7140000,625.000,864.000,$/m3,6',
  '1,2,"Zona Centro",93,"Gasolina 93",1580.3120000,1209.000,1959.000,$/L,"1,8"',
  '9,2,"Zona Centro",A95,"Gasolina 95",1617.2420000,1492.000,1692.000,$/L,"7,9"',
  '10,2,"Zona Centro",A97,"Gasolina 97",1655.6890000,1517.000,1713.000,$/L,"2,10"',
  '11,2,"Zona Centro",ADI,"Petroleo Diesel",1485.8570000,1.000,1794.000,$/L,"3,11"',
  '6,2,"Zona Centro",GLP,"GLP Vehicular",729.9470000,620.000,886.000,$/m3,6',
  '4,2,"Zona Centro",KE,Kerosene,1406.8200000,1058.000,1518.000,$/L,"4,12"',
  '8,3,Metropolitana,A93,"Gasolina 93",1539.4280000,1.000,1631.000,$/L,"1,8"',
  '9,3,Metropolitana,A95,"Gasolina 95",1584.9270000,1.000,1682.000,$/L,"7,9"',
  '10,3,Metropolitana,A97,"Gasolina 97",1638.6870000,1487.000,1737.000,$/L,"2,10"',
  '3,3,Metropolitana,DI,"Petroleo Diesel",1457.7790000,1.000,1651.000,$/L,"3,11"',
  '6,3,Metropolitana,GLP,"GLP Vehicular",717.4000000,590.000,795.000,$/m3,6',
  '5,3,Metropolitana,GNC,GNC,952.5000000,899.000,1091.000,$/m3,5',
  '4,3,Metropolitana,KE,Kerosene,1406.1520000,1.000,1573.000,$/L,"4,12"',
  '1,4,"Zona Sur",93,"Gasolina 93",1627.6230000,935.000,1899.000,$/L,"1,8"',
  '7,4,"Zona Sur",95,"Gasolina 95",1699.8260000,1580.000,16548.000,$/L,"7,9"',
  '2,4,"Zona Sur",97,"Gasolina 97",1734.7470000,1638.000,17748.000,$/L,"2,10"',
  '11,4,"Zona Sur",ADI,"Petroleo Diesel",1539.6890000,1457.000,1799.000,$/L,"3,11"',
  '6,4,"Zona Sur",GLP,"GLP Vehicular",733.6000000,601.000,861.000,$/m3,6',
  '5,4,"Zona Sur",GNC,GNC,428.0000000,404.000,514.000,$/m3,5',
  '4,4,"Zona Sur",KE,Kerosene,1466.9530000,1310.000,1638.000,$/L,"4,12"',
].join('\n');

const ENAP_HTML_SAMPLE = `
<ul>
  <li>
    <a href="https://www.enap.cl/files/get/3341">
      <span>INFORME DE PRECIOS ESTIMADOS PARA COMBUSTIBLES-26 DE NOVIEMBRE AL 02 DE DICIEMBRE</span>
      <span>247.39 Kb</span>
    </a>
  </li>
</ul>
`;

describe('splitCsvLine', () => {
  it('respeta comas dentro de comillas y comillas escapadas', () => {
    expect(splitCsvLine('1,1,"Zona Norte",93,"Gasolina 93",1650.2,1582,1702,$/L,"1,8"')).toEqual([
      '1',
      '1',
      'Zona Norte',
      '93',
      'Gasolina 93',
      '1650.2',
      '1582',
      '1702',
      '$/L',
      '1,8',
    ]);
    expect(splitCsvLine('"A ""B"" C",123')).toEqual(['A "B" C', '123']);
  });
});

describe('parseCneExportZonalCsv', () => {
  it('normaliza 93, 95, 97, diésel y parafina por zona, RM y promedio nacional', () => {
    const parsed = parseCneExportZonalCsv(`\uFEFF${LIVE_CNE_CSV_SAMPLE.replace(/\n/g, '\r\n')}`);

    expect(parsed.zonas).toHaveLength(4);
    expect(parsed.zonas.map((z) => z.zona)).toEqual(['norte', 'centro', 'metropolitana', 'sur']);
    expect(parsed.resumenRM).toMatchObject({
      '93': 1539.4,
      '95': 1584.9,
      '97': 1638.7,
      diesel: 1457.8,
      parafina: 1406.2,
    });

    // Promedio simple de las 4 zonas para gasolina 93: (1650.2 + 1580.3 + 1539.4 + 1627.6) / 4 = 1599.375 -> 1599.4
    expect(parsed.resumenNacional?.['93']).toBe(1599.4);
    expect(parsed.resumenNacional?.diesel).toBe(1506.5);
    expect(parsed.resumenNacional?.parafina).toBe(1440.1);
  });

  it('descarta extremos imposibles ($1/L o >$10.000/L) sin alterar el promedio CNE', () => {
    const parsed = parseCneExportZonalCsv(LIVE_CNE_CSV_SAMPLE);

    const rm = parsed.zonas.find((z) => z.zona === 'metropolitana');
    const sur = parsed.zonas.find((z) => z.zona === 'sur');

    expect(rm?.precios['93']?.precioPromedio).toBe(1539.4);
    expect(rm?.precios['93']?.precioMin).toBeNull();
    expect(rm?.precios['93']?.precioMax).toBe(1631);

    expect(sur?.precios['95']?.precioPromedio).toBe(1699.8);
    expect(sur?.precios['95']?.precioMax).toBeNull();
    expect(sur?.precios['97']?.precioMax).toBeNull();

    // 5 mínimos de $1/L + 2 máximos > $16.000/L = 7 extremos descartados
    expect(parsed.extremosDescartados).toBe(7);
  });

  it('descarta filas corruptas o fuera de rango y tolera entradas vacías', () => {
    const brokenCsv = [
      'combustible_id,zona_geografica_id,zona_geografica_nombre,combustible_nombre_corto,combustible_nombre_largo,precio_promedio,precio_min,precio_max,unidad_cobro_nombre_corto,grupo_tipo_combustible',
      '1,3,Metropolitana,93,"Gasolina 93",99999.0,1,99999,$/L,"1,8"',
      '1,3,Metropolitana,95,"Gasolina 95",-50,1,2,$/L,"7,9"',
      '1,3,Metropolitana,97,"Gasolina 97",NaN,1,2,$/L,"2,10"',
      'incompleta',
    ].join('\n');

    expect(parseCneExportZonalCsv(brokenCsv).zonas).toEqual([]);
    expect(parseCneExportZonalCsv('').zonas).toEqual([]);
    expect(parseCneExportZonalCsv('foo,bar\n1,2').zonas).toEqual([]);
  });
});

describe('parseEnapLatestReportHtml', () => {
  it('extrae enlace PDF y período del último informe ENAP', () => {
    const report = parseEnapLatestReportHtml(ENAP_HTML_SAMPLE);
    expect(report).toEqual({
      url: 'https://www.enap.cl/files/get/3341',
      titulo: 'INFORME DE PRECIOS ESTIMADOS PARA COMBUSTIBLES-26 DE NOVIEMBRE AL 02 DE DICIEMBRE',
      periodo: '26 DE NOVIEMBRE AL 02 DE DICIEMBRE',
    });
  });

  it('soporta rutas relativas y devuelve null cuando el HTML no contiene informes', () => {
    const rel = parseEnapLatestReportHtml(
      '<a href="/files/get/3400">INFORME DE PRECIOS ESTIMADOS PARA COMBUSTIBLES-03 AL 09 DE DICIEMBRE 240 Kb</a>',
    );
    expect(rel?.url).toBe('https://www.enap.cl/files/get/3400');
    expect(rel?.periodo).toBe('03 AL 09 DE DICIEMBRE');
    expect(parseEnapLatestReportHtml('<html><body>Sin datos</body></html>')).toBeNull();
  });
});

describe('calcularCalendarioCombustibles (America/Santiago)', () => {
  it('calcula correctamente en martes de semana con cambio MEPCO', () => {
    // Martes 1 dic 2026 12:00 hora Chile (UTC-3)
    const cal = calcularCalendarioCombustibles(new Date('2026-12-01T15:00:00Z'));
    expect(cal.hoyIso).toBe('2026-12-01');
    expect(cal.proximoInformeEnap).toBe('2026-12-02');
    expect(cal.diasParaInformeEnap).toBe(1);
    expect(cal.esDiaDeInformeEnap).toBe(false);
    expect(cal.proximoJuevesSemanal).toBe('2026-12-03');
    expect(cal.proximoCambioMepco).toBe('2026-12-03');
    expect(cal.diasParaCambioMepco).toBe(2);
    expect(cal.esSemanaDeCambioMepco).toBe(true);
    expect(cal.proximoInformeIncluyeMepco).toBe(true);
    expect(cal.ultimoCambioMepco).toBe('2026-11-12');
    expect(cal.siguienteCambioMepco).toBe('2026-12-24');
    expect(cal.topeLey21857Vigente).toBe(true);
  });

  it('respeta zona horaria America/Santiago cerca de la medianoche UTC', () => {
    // 2026-12-02T01:30:00Z es martes 2026-12-01 a las 22:30 en Santiago (CLST UTC-3)
    const cal = calcularCalendarioCombustibles(new Date('2026-12-02T01:30:00Z'));
    expect(cal.hoyIso).toBe('2026-12-01');
    expect(cal.esDiaDeInformeEnap).toBe(false);
    expect(cal.proximoInformeEnap).toBe('2026-12-02');
    expect(cal.proximoCambioMepco).toBe('2026-12-03');
  });

  it('identifica miércoles de publicación ENAP y jueves de aplicación MEPCO', () => {
    const wed = calcularCalendarioCombustibles(new Date('2026-12-02T19:00:00Z'));
    expect(wed.esDiaDeInformeEnap).toBe(true);
    expect(wed.diasParaInformeEnap).toBe(0);
    expect(wed.proximoInformeEnap).toBe('2026-12-02');
    expect(wed.proximoCambioMepco).toBe('2026-12-03');
    expect(wed.diasParaCambioMepco).toBe(1);
    expect(wed.proximoInformeIncluyeMepco).toBe(true);

    const thu = calcularCalendarioCombustibles(new Date('2026-12-03T15:00:00Z'));
    expect(thu.hoyCambiaMepco).toBe(true);
    expect(thu.diasParaCambioMepco).toBe(0);
    expect(thu.proximoCambioMepco).toBe('2026-12-03');
    expect(thu.siguienteCambioMepco).toBe('2026-12-24');
    // El jueves MEPCO el próximo informe ENAP ya apunta al miércoles de la semana intermedia siguiente.
    expect(thu.proximoInformeEnap).toBe('2026-12-09');
    expect(thu.proximoInformeIncluyeMepco).toBe(false);
  });

  it('diferencia semana intermedia (solo parafina) del ciclo de 21 días MEPCO', () => {
    const tueMid = calcularCalendarioCombustibles(new Date('2026-12-08T15:00:00Z'));
    expect(tueMid.esSemanaDeCambioMepco).toBe(false);
    expect(tueMid.proximoInformeEnap).toBe('2026-12-09');
    expect(tueMid.proximoJuevesSemanal).toBe('2026-12-10');
    expect(tueMid.proximoCambioMepco).toBe('2026-12-24');
    expect(tueMid.informeProximoCambioMepco).toBe('2026-12-23');
    expect(tueMid.ultimoCambioMepco).toBe('2026-12-03');
  });

  it('mantiene el ciclo tras cambio de hora (invierno CLT UTC-4) y vence tope Ley 21.857 el 8-abr-2027', () => {
    const lastDayCap = calcularCalendarioCombustibles(new Date('2027-04-07T20:00:00Z'));
    expect(lastDayCap.topeLey21857Vigente).toBe(true);

    const afterCap = calcularCalendarioCombustibles(new Date('2027-04-08T15:00:00Z'));
    expect(afterCap.topeLey21857Vigente).toBe(false);

    // 2027-06-15T02:30:00Z es lunes 2027-06-14 22:30 en Santiago (CLT UTC-4)
    const winter = calcularCalendarioCombustibles(new Date('2027-06-15T02:30:00Z'));
    expect(winter.hoyIso).toBe('2027-06-14');
    expect(winter.topeLey21857Vigente).toBe(false);
    // Verifica que proximoCambioMepco siempre cae en jueves (getUTCDay() === 4)
    expect(new Date(`${winter.proximoCambioMepco}T12:00:00Z`).getUTCDay()).toBe(4);
  });
});

describe('fetchBencinaChile y degradación segura', () => {
  it('devuelve snapshot live con timestamp real Last-Modified y último informe ENAP', async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url === CNE_EXPORT_ZONAL_URL) {
        return new Response(LIVE_CNE_CSV_SAMPLE, {
          status: 200,
          headers: {
            'content-type': 'text/plain; charset=UTF-8',
            'last-modified': 'Tue, 01 Dec 2026 23:08:33 GMT',
          },
        });
      }
      if (url === ENAP_INFORMES_URL) {
        return new Response(ENAP_HTML_SAMPLE, {
          status: 200,
          headers: { 'content-type': 'text/html; charset=utf-8' },
        });
      }
      return new Response('Not found', { status: 404 });
    };

    const result = await fetchBencinaChile({
      fetchImpl: mockFetch,
      now: new Date('2026-12-01T23:10:00Z'),
    });

    expect(result.estado).toBe('live');
    expect(result.actualizadoEn).toBe('2026-12-01T23:08:33.000Z');
    expect(result.fechaObservada).toBe('2026-12-01');
    expect(result.zonas).toHaveLength(4);
    expect(result.resumenRM?.['93']).toBe(1539.4);
    expect(result.enapUltimoInforme?.url).toBe('https://www.enap.cl/files/get/3341');

    const seo = buildBencinaSeoCopy(result);
    expect(`${seo.title} | CalculaChile`.length).toBeLessThanOrEqual(60);
    expect(seo.description.length).toBeLessThanOrEqual(155);
  });

  it('mantiene datos CNE live aunque ENAP falle', async () => {
    const mockFetch: typeof fetch = async (input) => {
      if (String(input) === CNE_EXPORT_ZONAL_URL) {
        return new Response(LIVE_CNE_CSV_SAMPLE, {
          status: 200,
          headers: { 'last-modified': 'Tue, 01 Dec 2026 23:08:33 GMT' },
        });
      }
      return new Response('Error', { status: 500 });
    };

    const result = await fetchBencinaChile({
      fetchImpl: mockFetch,
      now: new Date('2026-12-01T23:10:00Z'),
    });

    expect(result.estado).toBe('live');
    expect(result.zonas).toHaveLength(4);
    expect(result.enapUltimoInforme).toBeNull();
  });

  it('degrada limpiamente ante HTTP 503 sin inventar precios', async () => {
    const mockFetch: typeof fetch = async () => new Response('Unavailable', { status: 503 });

    const result = await fetchBencinaChile({
      fetchImpl: mockFetch,
      now: new Date('2026-12-01T15:00:00Z'),
    });

    expect(result.estado).toBe('no_disponible');
    expect(result.zonas).toEqual([]);
    expect(result.resumenRM).toBeNull();
    expect(result.resumenNacional).toBeNull();
    expect(result.actualizadoEn).toBeNull();
    expect(result.calendario.proximoCambioMepco).toBe('2026-12-03');

    const seo = buildBencinaSeoCopy(result);
    expect(`${seo.title} | CalculaChile`.length).toBeLessThanOrEqual(60);
    expect(seo.description.length).toBeLessThanOrEqual(155);
  });

  it('degrada limpiamente ante error de red o timeout colgado', async () => {
    const throwingFetch: typeof fetch = async () => {
      throw new TypeError('network down');
    };

    const netErr = await fetchBencinaChile({
      fetchImpl: throwingFetch,
      now: new Date('2026-12-01T15:00:00Z'),
    });
    expect(netErr.estado).toBe('no_disponible');
    expect(netErr.resumenRM).toBeNull();

    const hangingFetch: typeof fetch = () => new Promise<Response>(() => {});
    const timedOut = await fetchBencinaChile({
      fetchImpl: hangingFetch,
      timeoutMs: 30,
      now: new Date('2026-12-01T15:00:00Z'),
    });
    expect(timedOut.estado).toBe('no_disponible');
    expect(timedOut.zonas).toEqual([]);
    expect(timedOut.calendario.proximoInformeEnap).toBe('2026-12-02');
  });

  it('degrada limpiamente si CNE responde 200 con CSV vacío o inválido', async () => {
    const badBodyFetch: typeof fetch = async () =>
      new Response('<html>Mantenimiento</html>', { status: 200 });

    const result = await fetchBencinaChile({
      fetchImpl: badBodyFetch,
      now: new Date('2026-12-01T15:00:00Z'),
    });
    expect(result.estado).toBe('no_disponible');
    expect(result.zonas).toEqual([]);
  });
});
