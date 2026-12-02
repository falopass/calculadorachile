// Tests de nota necesaria en el examen para aprobar (Decreto 67/2018 Mineduc, escala 1,0–7,0).
import { describe, it, expect } from 'vitest';
import {
  calculateNotaParaAprobar,
  notaParaAprobarToResults,
  DECRETO_67_URL,
} from '../nota-para-aprobar';

describe('calculateNotaParaAprobar', () => {
  it('caso estándar: presentación 4,5 con examen 30% en modo exacto vs décima', () => {
    // Presentación 4,5 × 0,70 = 3,15
    // Exacto: (4,00 - 3,15) / 0,30 = 2,8333 → 2,83 exacto; en escala 1 decimal requiere 2,9 (4,02)
    const exacto = calculateNotaParaAprobar({
      promedioPresentacion: 4.5,
      ponderacionExamen: 30,
      notaAprobacion: 4.0,
      redondeo: 'exacto',
    });
    expect(exacto.estado).toBe('alcanzable');
    expect(exacto.umbralAprobacionEfectivo).toBe(4.0);
    expect(exacto.notaExactaRequerida).toBe(2.83);
    expect(exacto.notaExamenMinima).toBe(2.9);
    expect(exacto.promedioFinalEsperado).toBe(4.02);

    // Décima (3,95 → 4,0): (3,95 - 3,15) / 0,30 = 2,6667 → 2,67 exacto; requiere 2,7 (3,96 → 4,0)
    const decima = calculateNotaParaAprobar({
      promedioPresentacion: 4.5,
      ponderacionExamen: 30,
      notaAprobacion: 4.0,
      redondeo: 'decima',
    });
    expect(decima.estado).toBe('alcanzable');
    expect(decima.umbralAprobacionEfectivo).toBe(3.95);
    expect(decima.notaExactaRequerida).toBe(2.67);
    expect(decima.notaExamenMinima).toBe(2.7);
    expect(decima.promedioFinalEsperado).toBe(4.0);
  });

  it('presentación 4,0 y examen 30%: en modo décima basta 3,9 (3,97 → 4,0), en exacto pide 4,0', () => {
    const decima = calculateNotaParaAprobar({
      promedioPresentacion: 4.0,
      ponderacionExamen: 30,
      redondeo: 'decima',
    });
    expect(decima.notaExamenMinima).toBe(3.9);
    expect(decima.promedioFinalEsperado).toBe(4.0);

    const exacto = calculateNotaParaAprobar({
      promedioPresentacion: 4.0,
      ponderacionExamen: 30,
      redondeo: 'exacto',
    });
    expect(exacto.notaExactaRequerida).toBe(4.0);
    expect(exacto.notaExamenMinima).toBe(4.0);
    expect(exacto.promedioFinalEsperado).toBe(4.0);
  });

  it('maneja exactitud de coma flotante: 4,1 al 70% + 3,6 al 30% = 3,95 exacto → 4,0', () => {
    const r = calculateNotaParaAprobar({
      promedioPresentacion: 4.1,
      ponderacionExamen: 30,
      redondeo: 'decima',
    });
    expect(r.notaExactaRequerida).toBe(3.6);
    expect(r.notaExamenMinima).toBe(3.6);
    expect(r.promedioFinalEsperado).toBe(4.0);
  });

  it('caso borde: ya aprobado incluso con 1,0 en el examen', () => {
    // 5,5 × 0,7 + 1,0 × 0,3 = 4,15 ≥ 4,0
    const r = calculateNotaParaAprobar({
      promedioPresentacion: 5.5,
      ponderacionExamen: 30,
      redondeo: 'exacto',
    });
    expect(r.estado).toBe('ya-aprobado');
    expect(r.notaExamenMinima).toBe(1.0);
    expect(r.notaExactaRequerida).toBe(0.5);
    expect(r.promedioConUno).toBe(4.15);
    expect(r.promedioMaximoAlcanzable).toBe(5.95);
  });

  it('caso borde: presentación 5,25 con examen 30% ya aprueba en décima (3,975 → 4,0) pero requiere 1,1 en exacto', () => {
    const decima = calculateNotaParaAprobar({
      promedioPresentacion: 5.25,
      ponderacionExamen: 30,
      redondeo: 'decima',
    });
    expect(decima.estado).toBe('ya-aprobado');
    expect(decima.promedioConUno).toBe(4.0);

    const exacto = calculateNotaParaAprobar({
      promedioPresentacion: 5.25,
      ponderacionExamen: 30,
      redondeo: 'exacto',
    });
    expect(exacto.estado).toBe('alcanzable');
    expect(exacto.notaExamenMinima).toBe(1.1);
  });

  it('caso borde: nota imposible (> 7,0) entrega máximo promedio alcanzable con 7,0', () => {
    // 2,5 × 0,7 + 7,0 × 0,3 = 1,75 + 2,10 = 3,85 (3,9 en décima, bajo 4,0)
    const r = calculateNotaParaAprobar({
      promedioPresentacion: 2.5,
      ponderacionExamen: 30,
      redondeo: 'decima',
    });
    expect(r.estado).toBe('imposible');
    expect(r.notaExamenMinima).toBeNull();
    expect(r.notaExactaRequerida).toBe(7.33);
    expect(r.promedioMaximoExacto).toBe(3.85);
    expect(r.promedioMaximoAlcanzable).toBe(3.9);
  });

  it('frontera 2,7 con examen 30%: alcanzable con 6,9 en décima (3,96 → 4,0), imposible en exacto (máx 3,99)', () => {
    const decima = calculateNotaParaAprobar({
      promedioPresentacion: 2.7,
      ponderacionExamen: 30,
      redondeo: 'decima',
    });
    expect(decima.estado).toBe('alcanzable');
    expect(decima.notaExamenMinima).toBe(6.9);

    const exacto = calculateNotaParaAprobar({
      promedioPresentacion: 2.7,
      ponderacionExamen: 30,
      redondeo: 'exacto',
    });
    expect(exacto.estado).toBe('imposible');
    expect(exacto.notaExamenMinima).toBeNull();
    expect(exacto.promedioMaximoAlcanzable).toBe(3.99);
  });

  it('calcula metas mayores (5,0 y 6,0) con examen de 40%', () => {
    // Presentación 5,0 × 0,6 = 3,0
    // Meta 5,0 exacto: (5,0 - 3,0) / 0,4 = 5,0
    // Meta 6,0 exacto: (6,0 - 3,0) / 0,4 = 7,5 → imposible (máx con 7,0 = 5,8)
    const r = calculateNotaParaAprobar({
      promedioPresentacion: 5.0,
      ponderacionExamen: 40,
      redondeo: 'exacto',
    });
    expect(r.metaCinco.estado).toBe('alcanzable');
    expect(r.metaCinco.notaExamenMinima).toBe(5.0);
    expect(r.metaSeis.estado).toBe('imposible');
    expect(r.metaSeis.notaExamenMinima).toBeNull();
    expect(r.metaSeis.notaExactaRequerida).toBe(7.5);
    expect(r.metaSeis.promedioFinalAlcanzado).toBe(5.8);
  });

  it('soporta nota de aprobación personalizada (ej. 4,5 en postgrado) y examen 100%', () => {
    const postgrado = calculateNotaParaAprobar({
      promedioPresentacion: 4.2,
      ponderacionExamen: 40,
      notaAprobacion: 4.5,
      redondeo: 'exacto',
    });
    // (4,5 - 4,2 × 0,6) / 0,4 = (4,5 - 2,52) / 0,4 = 1,98 / 0,4 = 4,95 → 5,0
    expect(postgrado.notaExactaRequerida).toBe(4.95);
    expect(postgrado.notaExamenMinima).toBe(5.0);

    const examenTotal = calculateNotaParaAprobar({
      promedioPresentacion: 3.0,
      ponderacionExamen: 100,
      notaAprobacion: 4.0,
      redondeo: 'exacto',
    });
    expect(examenTotal.ponderacionPresentacion).toBe(0);
    expect(examenTotal.notaExamenMinima).toBe(4.0);
  });

  it('lanza errores claros ante entradas fuera de rango', () => {
    expect(() =>
      calculateNotaParaAprobar({ promedioPresentacion: 0.9, ponderacionExamen: 30 }),
    ).toThrow();
    expect(() =>
      calculateNotaParaAprobar({ promedioPresentacion: 7.1, ponderacionExamen: 30 }),
    ).toThrow();
    expect(() =>
      calculateNotaParaAprobar({ promedioPresentacion: 5.0, ponderacionExamen: 0 }),
    ).toThrow();
    expect(() =>
      calculateNotaParaAprobar({ promedioPresentacion: 5.0, ponderacionExamen: 105 }),
    ).toThrow();
    expect(() =>
      calculateNotaParaAprobar({
        promedioPresentacion: 5.0,
        ponderacionExamen: 30,
        notaAprobacion: 7.5,
      }),
    ).toThrow();
  });
});

describe('notaParaAprobarToResults', () => {
  it('incluye resultado destacado, referencia al Decreto 67/2018 y metas 5,0 y 6,0', () => {
    const r = calculateNotaParaAprobar({
      promedioPresentacion: 4.5,
      ponderacionExamen: 30,
      redondeo: 'decima',
    });
    const rows = notaParaAprobarToResults(r);
    expect(rows[0].highlight).toBe(true);
    expect(rows[0].value).toBe(2.7);
    expect(rows[0].format).toBe('number');
    expect(rows[0].note?.source?.url).toBe(DECRETO_67_URL);
    expect(rows.some((row) => row.label.includes('5,0'))).toBe(true);
    expect(rows.some((row) => row.label.includes('6,0'))).toBe(true);
  });

  it('usa formato texto claro para casos ya-aprobado e imposible', () => {
    const aprobadoRows = notaParaAprobarToResults(
      calculateNotaParaAprobar({ promedioPresentacion: 5.8, ponderacionExamen: 30 }),
    );
    expect(aprobadoRows[0].format).toBe('text');
    expect(aprobadoRows[0].textValue).toContain('Ya aprobado');

    const imposibleRows = notaParaAprobarToResults(
      calculateNotaParaAprobar({ promedioPresentacion: 2.0, ponderacionExamen: 30 }),
    );
    expect(imposibleRows[0].format).toBe('text');
    expect(imposibleRows[0].textValue).toContain('Imposible');
    expect(imposibleRows[0].note?.text).toContain('3,5');
  });
});
