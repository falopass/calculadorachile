import { describe, it, expect } from 'vitest';
import {
  isLiveValueFresh,
  buildLiveValueTitle,
  buildLiveValueDescription,
  buildLiveValueDescriptionWithCalendar,
} from '../live-value-title';

// "Ahora" de referencia: 23-09-2026 12:00 en America/Santiago (UTC-4 en sept).
const NOW = new Date('2026-09-23T16:00:00.000Z');

describe('isLiveValueFresh', () => {
  it('UTM del mismo mes es fresco', () => {
    expect(
      isLiveValueFresh(
        'utm',
        { value: 71721, source: 'bcentral', date: '2026-09-01T12:00:00.000Z' },
        NOW,
      ),
    ).toBe(true);
  });

  it('UTM del mes anterior no es fresco', () => {
    expect(
      isLiveValueFresh(
        'utm',
        { value: 71721, source: 'bcentral', date: '2026-08-01T03:00:00.000Z' },
        NOW,
      ),
    ).toBe(false);
  });

  it('UF de hace 49 horas no es fresca', () => {
    const ufDate = new Date(NOW.getTime() - 49 * 60 * 60 * 1000);
    expect(
      isLiveValueFresh(
        'uf',
        { value: 40901.94, source: 'mindicador', date: ufDate.toISOString() },
        NOW,
      ),
    ).toBe(false);
  });

  it('UF de hace 24 horas sí es fresca', () => {
    const ufDate = new Date(NOW.getTime() - 24 * 60 * 60 * 1000);
    expect(
      isLiveValueFresh(
        'uf',
        { value: 40901.94, source: 'mindicador', date: ufDate.toISOString() },
        NOW,
      ),
    ).toBe(true);
  });

  it("source 'fallback' nunca es fresco", () => {
    expect(
      isLiveValueFresh(
        'uf',
        { value: 40901.94, source: 'fallback', date: NOW.toISOString() },
        NOW,
      ),
    ).toBe(false);
  });

  it('valor <= 0 o fecha inválida no son frescos', () => {
    expect(
      isLiveValueFresh(
        'uf',
        { value: 0, source: 'bcentral', date: NOW.toISOString() },
        NOW,
      ),
    ).toBe(false);
    expect(
      isLiveValueFresh(
        'uf',
        { value: 40901.94, source: 'bcentral', date: 'no-es-fecha' },
        NOW,
      ),
    ).toBe(false);
    expect(
      isLiveValueFresh(
        'uf',
        { value: 40901.94, source: 'bcentral' },
        NOW,
      ),
    ).toBe(false);
  });

  it('dólar de hace 80 horas (fin de semana) sigue fresco', () => {
    const dolarDate = new Date(NOW.getTime() - 80 * 60 * 60 * 1000);
    expect(
      isLiveValueFresh(
        'dolar',
        { value: 937.17, source: 'mindicador', date: dolarDate.toISOString() },
        NOW,
      ),
    ).toBe(true);
  });

  it('UF normalizada a las 12:00 UTC del mismo día es fresca a las 05:40Z', () => {
    // Fecha solo-día BCentral normalizada: ~6 h "en el futuro" respecto a now.
    expect(
      isLiveValueFresh(
        'uf',
        { value: 40999.93, source: 'bcentral', date: '2026-09-23T12:00:00.000Z' },
        new Date('2026-09-23T05:40:00.000Z'),
      ),
    ).toBe(true);
  });

  it('UF con fecha 2 días en el futuro no es fresca', () => {
    expect(
      isLiveValueFresh(
        'uf',
        { value: 40999.93, source: 'bcentral', date: '2026-09-25T12:00:00.000Z' },
        NOW,
      ),
    ).toBe(false);
  });

  it('dólar normalizado a las 12:00 UTC del mismo día es fresco a las 05:40Z', () => {
    expect(
      isLiveValueFresh(
        'dolar',
        { value: 945.87, source: 'bcentral', date: '2026-09-23T12:00:00.000Z' },
        new Date('2026-09-23T05:40:00.000Z'),
      ),
    ).toBe(true);
  });

  it('dólar con fecha 2 días en el futuro no es fresco', () => {
    expect(
      isLiveValueFresh(
        'dolar',
        { value: 945.87, source: 'bcentral', date: '2026-09-25T12:00:00.000Z' },
        NOW,
      ),
    ).toBe(false);
  });
});

describe('buildLiveValueTitle', () => {
  it('UTM: mes en español y formato CLP sin decimales', () => {
    const title = buildLiveValueTitle(
      'utm',
      71721,
      new Date('2026-09-01T12:00:00.000Z'),
      NOW,
    );
    expect(title).toBe('UTM septiembre 2026: $71.721 | UTM a pesos');
  });

  it('UF: fecha dd-mm-aaaa y dos decimales es-CL', () => {
    const title = buildLiveValueTitle(
      'uf',
      40901.94,
      new Date('2026-09-23T03:00:00.000Z'),
      NOW,
    );
    expect(title).toBe('Valor UF hoy: $40.901,94 (23-09-2026) | 1 UF a pesos');
  });

  it('UF: no dice hoy si el dato fresco corresponde a otro día en Santiago', () => {
    const title = buildLiveValueTitle(
      'uf',
      40901.94,
      new Date('2026-09-23T02:00:00.000Z'),
      NOW,
    );
    expect(title).toBe('Valor UF: $40.901,94 (22-09-2026) | 1 UF a pesos (CLP)');
  });

  it('dólar: fecha dd-mm-aaaa y dos decimales es-CL', () => {
    const title = buildLiveValueTitle(
      'dolar',
      5906,
      new Date('2026-09-23T03:00:00.000Z'),
      NOW,
    );
    expect(title).toBe('Dólar hoy 23-09-2026: $5.906,00 | Dólar a pesos');
  });
});

describe('buildLiveValueDescriptionWithCalendar', () => {
  it('agrega el mes siguiente si el SII ya lo publicó', () => {
    const desc = buildLiveValueDescriptionWithCalendar(
      'utm',
      72440,
      new Date('2026-11-01T12:00:00.000Z'),
      72802,
    );
    expect(desc).toContain('$72.440');
    expect(desc).toContain('1,5 UTM = $108.660 y 10 UTM = $724.400. Convierte UTM a pesos chilenos.');
    expect(desc).toContain('Diciembre: $72.802');
    expect(desc!.length).toBeLessThanOrEqual(155);
  });

  it('UF: genera descripción en vivo con 1 UF a pesos chilenos <= 155 chars', () => {
    const desc = buildLiveValueDescription('uf', 40901.94, new Date('2026-09-23T03:00:00.000Z'));
    expect(desc).toContain('1 UF a pesos chilenos (23-09-2026): $40.901,94.');
    expect(desc!.length).toBeLessThanOrEqual(155);
  });

  it('en diciembre anuncia enero con su año y sin valor no anuncia nada', () => {
    const dic = new Date('2026-12-01T12:00:00.000Z');
    const desc = buildLiveValueDescriptionWithCalendar('utm', 72802, dic, 73239);
    expect(desc).toContain('Enero 2027: $73.239.');
    expect(desc!.length).toBeLessThanOrEqual(155);
    expect(buildLiveValueDescriptionWithCalendar('utm', 72802, dic, undefined)).not.toContain('Enero');
  });
});
