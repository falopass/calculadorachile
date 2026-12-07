import { describe, expect, it } from 'vitest';
import {
  alcoholemia,
  edadMascota,
  energia,
  embarazo,
  fertilidad,
  horasSueno,
  pesoReferencia,
  bordeUmbralAlcohol,
  umbralAlcohol,
} from '../salud';

describe('Herramientas de salud', () => {
  it('calcula 280 días desde FUM, 266 desde concepción y descuenta la edad ecográfica', () => {
    expect(embarazo('fum', '2026-01-01', '2026-04-09')).toMatchObject({
      semanas: 14,
      dias: 0,
      trimestre: 2,
      parto: '2026-10-08',
    });
    expect(embarazo('concepcion', '2026-01-15', '2026-04-09')?.parto).toBe('2026-10-08');
    expect(embarazo('eco', '2026-04-09', '2026-04-10', 14, 0)?.dias).toBe(1);
    expect(embarazo('fum', '2026-02-30', '2026-04-09')).toBeNull();
  });

  it('estima la ovulación en el día 14 de un ciclo de 28 días', () => {
    expect(fertilidad('2026-01-01', 28)).toEqual({
      desde: '2026-01-09',
      ovulacion: '2026-01-14',
      hasta: '2026-01-14',
    });
    expect(fertilidad('2026-01-01', 15)).toBeNull();
  });

  it('calcula gasto, objetivo y macros consistentes', () => {
    const result = energia(70, 170, 30, 'hombre', 1.2, 300);
    expect(result.basal).toBe(1617.5);
    expect(result.objetivo).toBe(1641);
    expect(result.proteina * 4 + result.carbohidratos * 4 + result.grasa * 9).toBeCloseTo(1641);
  });

  it('calcula un rango IMC y cruza medianoche en ciclos de sueño', () => {
    expect(pesoReferencia(170, 'mujer').imcMin).toBeCloseTo(53.465);
    expect(pesoReferencia(152.4, 'mujer').robinson).toBeCloseTo(48.67);
    expect(pesoReferencia(140, 'hombre').devine).toBeNull();
    expect(horasSueno('00:15', 'dormir')).toContain('15:00');
    expect(horasSueno('23:45', 'despertar')).toContain('09:00');
  });

  it('conserva las fronteras legales, el piso cero y las unidades de Widmark', () => {
    expect(alcoholemia(70, 70, 0.7, 0)).toBeCloseTo(1.4286, 4);
    expect(alcoholemia(5, 70, 0.7, 8)).toBe(0);
    expect(umbralAlcohol(0.3)).toBe('Hasta 0,3 g/L en la estimación');
    expect(umbralAlcohol(0.3001)).toContain('influencia');
    expect(umbralAlcohol(0.8)).toContain('ebriedad');
  });

  it('explicita los bordes que el redondeo visual cruzaría sin cambiar la clasificación exacta', () => {
    expect(umbralAlcohol(0.7995)).toContain('influencia');
    expect(bordeUmbralAlcohol(0.7995)).toEqual({
      umbral: 0.8,
      texto: 'Estimación justo por debajo de 0,8 g/L',
    });
    expect(umbralAlcohol(0.30001)).toContain('influencia');
    expect(bordeUmbralAlcohol(0.30001)).toEqual({
      umbral: 0.3,
      texto: 'Estimación justo sobre 0,3 g/L',
    });
    expect(bordeUmbralAlcohol(0.8)).toBeNull();
  });

  it('distingue el modelo canino de la equivalencia felina', () => {
    expect(edadMascota(1, 'gato').principal).toBe(15);
    expect(edadMascota(2, 'gato').principal).toBe(24);
    expect(edadMascota(4, 'gato').principal).toBe(32);
    expect(edadMascota(1, 'perro', 'mediano').principal).toBeCloseTo(31);
    expect(edadMascota(2, 'perro', 'gigante').comparacionTalla).toBe(22);
  });
});
