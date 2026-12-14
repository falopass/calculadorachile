import { describe, it, expect } from 'vitest';
import { calculatePorcentaje, porcentajeToResults, type PorcentajeInput } from '../porcentaje';

describe('calculatePorcentaje', () => {
  describe('porcentaje-de', () => {
    it('calcula el porcentaje de un monto (golden)', () => {
      const result = calculatePorcentaje({
        tipo: 'porcentaje-de',
        valorA: 50000,
        porcentaje: 20,
      });
      expect(result.principal).toBe(10000);
    });

    it('acepta porcentajes con decimales', () => {
      const result = calculatePorcentaje({
        tipo: 'porcentaje-de',
        valorA: 99990,
        porcentaje: 12.5,
      });
      expect(result.principal).toBe(Math.round(99990 * 0.125));
    });

    it('devuelve 0 con porcentaje 0', () => {
      const result = calculatePorcentaje({
        tipo: 'porcentaje-de',
        valorA: 50000,
        porcentaje: 0,
      });
      expect(result.indefinido).toBe(false);
      expect(result.principal).toBe(0);
    });
  });

  describe('que-porcentaje', () => {
    it('calcula qué porcentaje es A de B (golden)', () => {
      const result = calculatePorcentaje({
        tipo: 'que-porcentaje',
        valorA: 15,
        valorB: 200,
      });
      expect(result.principal).toBe(7.5);
      expect(result.porcentajeResultado).toBe(7.5);
    });

    it('devuelve indefinido cuando B es 0 o falta', () => {
      const cero = calculatePorcentaje({
        tipo: 'que-porcentaje',
        valorA: 15,
        valorB: 0,
      });
      expect(cero.indefinido).toBe(true);
      const falta = calculatePorcentaje({
        tipo: 'que-porcentaje',
        valorA: 15,
      });
      expect(falta.indefinido).toBe(true);
      const aviso = porcentajeToResults(cero);
      expect(aviso).toHaveLength(1);
      expect(aviso[0].partial).toBe(true);
    });

    it('supera el 100% cuando A > B', () => {
      const result = calculatePorcentaje({
        tipo: 'que-porcentaje',
        valorA: 300,
        valorB: 200,
      });
      expect(result.principal).toBe(150);
    });
  });

  describe('variacion', () => {
    it('calcula la variación porcentual positiva (golden)', () => {
      const result = calculatePorcentaje({
        tipo: 'variacion',
        valorA: 40000,
        valorB: 50000,
      });
      expect(result.principal).toBe(25);
      expect(result.diferencia).toBe(10000);
    });

    it('calcula la variación porcentual negativa', () => {
      const result = calculatePorcentaje({
        tipo: 'variacion',
        valorA: 50000,
        valorB: 40000,
      });
      expect(result.principal).toBe(-20);
      expect(result.diferencia).toBe(-10000);
    });

    it('devuelve indefinido cuando el valor inicial es 0 o falta B', () => {
      const cero = calculatePorcentaje({
        tipo: 'variacion',
        valorA: 0,
        valorB: 100,
      });
      expect(cero.indefinido).toBe(true);
      const falta = calculatePorcentaje({
        tipo: 'variacion',
        valorA: 100,
      });
      expect(falta.indefinido).toBe(true);
    });
  });

  describe('descuento', () => {
    it('aplica un descuento simple (golden)', () => {
      const result = calculatePorcentaje({
        tipo: 'descuento',
        valorA: 99990,
        porcentaje: 30,
      });
      expect(result.principal).toBe(Math.round(99990 * 0.7));
      expect(result.diferencia).toBe(Math.round(99990 * 0.3));
      expect(result.porcentajeResultado).toBe(30);
    });

    it('aplica dos descuentos sucesivos sin sumarlos', () => {
      const result = calculatePorcentaje({
        tipo: 'descuento',
        valorA: 100000,
        porcentaje: 20,
        descuentoAdicional: 10,
      });
      // 100.000 → 80.000 → 72.000; efectivo 28% (no 30%).
      expect(result.intermedio).toBe(80000);
      expect(result.principal).toBe(72000);
      expect(result.diferencia).toBe(28000);
      expect(result.porcentajeResultado).toBe(28);
    });

    it('mantiene precio final + ahorro = precio original con .5', () => {
      const result = calculatePorcentaje({
        tipo: 'descuento',
        valorA: 99,
        porcentaje: 50,
      });
      expect(result.principal! + result.diferencia!).toBe(99);
      // $99 con 50%: se redondea el precio final (49,5 → 50) y el ahorro se deriva (49).
      expect(result.principal).toBe(50);
      expect(result.diferencia).toBe(49);
    });

    it('un descuento del 100% deja el precio en 0', () => {
      const result = calculatePorcentaje({
        tipo: 'descuento',
        valorA: 50000,
        porcentaje: 100,
      });
      expect(result.principal).toBe(0);
    });

    it('modo 2x1: lleva 2 y paga 1 (50% descuento efectivo)', () => {
      const r = calculatePorcentaje({
        tipo: 'descuento',
        modoOferta: '2x1',
        valorA: 4_990,
      });
      expect(r.principal).toBe(2_495);
      expect(r.totalOferta).toBe(4_990);
      expect(r.precioNormalTotal).toBe(9_980);
      expect(r.diferencia).toBe(4_990);
      expect(r.porcentajeResultado).toBe(50);
      expect(r.unidadesTotales).toBe(2);
    });

    it('modo 3x2: lleva 3 y paga 2 (33,33% descuento efectivo)', () => {
      const r = calculatePorcentaje({
        tipo: 'descuento',
        modoOferta: '3x2',
        valorA: 3_000,
      });
      expect(r.principal).toBe(2_000);
      expect(r.totalOferta).toBe(6_000);
      expect(r.precioNormalTotal).toBe(9_000);
      expect(r.diferencia).toBe(3_000);
      expect(r.porcentajeResultado).toBe(33.33);
      expect(r.unidadesTotales).toBe(3);
    });

    it('modo segunda_unidad_50: 2da unidad al 50% equivale a 25% efectivo sobre el par', () => {
      const r = calculatePorcentaje({
        tipo: 'descuento',
        modoOferta: 'segunda_unidad_50',
        valorA: 4_000,
      });
      expect(r.intermedio).toBe(2_000);
      expect(r.totalOferta).toBe(6_000);
      expect(r.principal).toBe(3_000);
      expect(r.diferencia).toBe(2_000);
      expect(r.porcentajeResultado).toBe(25);
    });

    it('modo segunda_unidad_50 acepta descuento personalizado en la segunda unidad (ej. 70%)', () => {
      const r = calculatePorcentaje({
        tipo: 'descuento',
        modoOferta: 'segunda_unidad_50',
        valorA: 10_000,
        descuentoSegundaUnidad: 70,
      });
      expect(r.intermedio).toBe(3_000);
      expect(r.totalOferta).toBe(13_000);
      expect(r.principal).toBe(6_500);
      expect(r.diferencia).toBe(7_000);
      expect(r.porcentajeResultado).toBe(35);
    });

    it('modo precio_por_unidad (PPUM): compara gramos normalizados a kilo y detecta mejor opción', () => {
      // Opción A: $4.990 por 400 g = $12.475/kg
      // Opción B: $8.490 por 750 g = $11.320/kg (más conveniente)
      const r = calculatePorcentaje({
        tipo: 'descuento',
        modoOferta: 'precio_por_unidad',
        valorA: 4_990,
        cantidadA: 400,
        precioB: 8_490,
        cantidadB: 750,
        unidadMedida: 'g',
      });
      expect(r.indefinido).toBe(false);
      expect(r.unidadReferencia).toBe('kg');
      expect(r.precioPorUnidadMedidaA).toBe(12_475);
      expect(r.precioPorUnidadMedidaB).toBe(11_320);
      expect(r.mejorOpcion).toBe('B');
      expect(r.principal).toBe(11_320);
      expect(r.diferenciaUnidadMedida).toBe(1_155);
      expect(r.porcentajeResultado).toBe(9.26);
    });

    it('modo precio_por_unidad: funciona en mililitros (a litro), empate y opción única A', () => {
      const empate = calculatePorcentaje({
        tipo: 'descuento',
        modoOferta: 'precio_por_unidad',
        valorA: 1_500,
        cantidadA: 500,
        precioB: 3_000,
        cantidadB: 1000,
        unidadMedida: 'ml',
      });
      expect(empate.unidadReferencia).toBe('litro');
      expect(empate.mejorOpcion).toBe('empate');
      expect(empate.precioPorUnidadMedidaA).toBe(3_000);
      expect(empate.precioPorUnidadMedidaB).toBe(3_000);
      expect(empate.diferenciaUnidadMedida).toBe(0);

      const soloA = calculatePorcentaje({
        tipo: 'descuento',
        modoOferta: 'precio_por_unidad',
        valorA: 2_400,
        cantidadA: 12,
        unidadMedida: 'unidad',
      });
      expect(soloA.indefinido).toBe(false);
      expect(soloA.unidadReferencia).toBe('unidad');
      expect(soloA.precioPorUnidadMedidaA).toBe(200);
      expect(soloA.precioPorUnidadMedidaB).toBeUndefined();

      const invalido = calculatePorcentaje({
        tipo: 'descuento',
        modoOferta: 'precio_por_unidad',
        valorA: 2_400,
        cantidadA: 0,
      });
      expect(invalido.indefinido).toBe(true);
    });
  });

  describe('aumento', () => {
    it('aplica un aumento porcentual (golden)', () => {
      const result = calculatePorcentaje({
        tipo: 'aumento',
        valorA: 100000,
        porcentaje: 19,
      });
      expect(result.principal).toBe(119000);
      expect(result.diferencia).toBe(19000);
    });
  });
});

describe('porcentajeToResults', () => {
  it('marca como highlight el resultado principal de cada modo', () => {
    const modos: PorcentajeInput[] = [
      { tipo: 'porcentaje-de', valorA: 1000, porcentaje: 10 },
      { tipo: 'que-porcentaje', valorA: 10, valorB: 40 },
      { tipo: 'variacion', valorA: 100, valorB: 120 },
      { tipo: 'descuento', valorA: 1000, porcentaje: 10 },
      { tipo: 'descuento', modoOferta: '2x1', valorA: 4000 },
      { tipo: 'descuento', modoOferta: '3x2', valorA: 3000 },
      { tipo: 'descuento', modoOferta: 'segunda_unidad_50', valorA: 4000 },
      {
        tipo: 'descuento',
        modoOferta: 'precio_por_unidad',
        valorA: 4990,
        cantidadA: 400,
        precioB: 8490,
        cantidadB: 750,
        unidadMedida: 'g',
      },
      {
        tipo: 'descuento',
        modoOferta: 'precio_por_unidad',
        valorA: 2400,
        cantidadA: 12,
        unidadMedida: 'unidad',
      },
      { tipo: 'aumento', valorA: 1000, porcentaje: 10 },
    ];
    for (const input of modos) {
      const results = porcentajeToResults(calculatePorcentaje(input));
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].highlight).toBe(true);
    }
  });
});

describe('calculatePorcentaje — redondeo de ,5 exactos (auditoría 2026-12)', () => {
  it('58% de 25 = 14,5 → 15 (antes 14 por coma flotante)', () => {
    expect(calculatePorcentaje({ tipo: 'porcentaje-de', valorA: 25, porcentaje: 58 }).principal).toBe(15);
    expect(calculatePorcentaje({ tipo: 'porcentaje-de', valorA: 50, porcentaje: 29 }).principal).toBe(15);
  });

  it('descuento y aumento redondean el ,5 exacto hacia arriba', () => {
    // 25 × (1 − 0,34) = 16,499… → 16 antes; 25 × 66 ÷ 100 = 16,5 → 17.
    const d = calculatePorcentaje({ tipo: 'descuento', valorA: 25, porcentaje: 34 });
    expect(d.principal).toBe(17);
    expect(d.principal! + d.diferencia!).toBe(25);
    // 50 × 1,13 = 56,499… → 56 antes; 50 × 113 ÷ 100 = 56,5 → 57.
    expect(calculatePorcentaje({ tipo: 'aumento', valorA: 50, porcentaje: 13 }).principal).toBe(57);
  });

  it('la etiqueta usa coma decimal chilena', () => {
    const rows = porcentajeToResults(calculatePorcentaje({ tipo: 'porcentaje-de', valorA: 1000, porcentaje: 12.5 }));
    expect(rows[0].label.startsWith('12,5% de ')).toBe(true);
  });
});

describe('redondeo exacto de medio peso con porcentajes decimales', () => {
  it('9,2% de $375 = $35 y descuento de 16,4% sobre $375 = $314', () => {
    expect(calculatePorcentaje({ tipo: 'porcentaje-de', valorA: 375, porcentaje: 9.2 }).principal).toBe(35);
    expect(calculatePorcentaje({ tipo: 'descuento', valorA: 375, porcentaje: 16.4 }).principal).toBe(314);
  });
});
