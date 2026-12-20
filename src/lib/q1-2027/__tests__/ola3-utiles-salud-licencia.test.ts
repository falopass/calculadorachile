import { describe, expect, it } from 'vitest';
import { calcularExcedentes, calcularFonasa } from '../arancel-fonasa-isapres';
import { verificarLicencia } from '../licencia-conducir';
import { calcularVueltaAClases } from '../vuelta-a-clases';

describe('Presupuesto escolar con precios SERNAC 2026', () => {
  const hogar = {
    alumnos: { Prebásica: 1, Básica: 1, Media: 1 },
    precio: 'economico',
    uniforme: 'pantalon',
    pue: 10_000,
    marzo: 60_000,
    logro: 20_000,
  };

  it('multiplica las listas y uniformes, pero resta las ayudas del hogar una sola vez', () => {
    expect(calcularVueltaAClases(hogar)).toMatchObject({
      estudiantes: 3, utiles: 149_400, uniformes: 167_760, total: 317_160, porPagar: 227_160,
    });
  });

  it('usa puntos medios y máximos por tipo de uniforme', () => {
    expect(calcularVueltaAClases({ ...hogar, precio: 'intermedio', uniforme: 'ninguno' }))
      .toMatchObject({ porLista: 91_510, uniformes: 0 });
    expect(calcularVueltaAClases({ ...hogar, precio: 'marca', uniforme: 'jumper' }))
      .toMatchObject({ porLista: 133_220, uniformes: 374_760 });
    expect(calcularVueltaAClases({ ...hogar, precio: 'marca' }).uniformes).toBe(440_760);
  });

  it('excluye el set colectivo y no genera saldo a favor', () => {
    expect(calcularVueltaAClases({ ...hogar, pue: 500_000, marzo: 500_000 }))
      .toMatchObject({ ahorroPue: 99_600, bonosAplicados: 217_560, porPagar: 0 });
  });

  it('rechaza hogares vacíos, fracciones y descuentos negativos', () => {
    const vacio = { Prebásica: 0, Básica: 0, Media: 0 };
    expect(() => calcularVueltaAClases({ ...hogar, alumnos: vacio })).toThrow();
    expect(() => calcularVueltaAClases({ ...hogar, alumnos: { ...vacio, Media: 1.5 } })).toThrow();
    expect(() => calcularVueltaAClases({ ...hogar, logro: -1 })).toThrow();
  });
});

describe('Arancel Fonasa y excedentes de Isapre', () => {
  it('aplica Copago Cero en MAI a todos los tramos y restringe la libre elección', () => {
    for (const tramo of ['A', 'B', 'C', 'D']) {
      expect(calcularFonasa(tramo, 'MAI').copago).toBe(0);
    }
    expect(() => calcularFonasa('A', 'MLE', '0101001')).toThrow();
    expect(() => calcularFonasa('A', 'PAD', '2501009')).toThrow();
    expect(() => calcularFonasa('X', 'MAI')).toThrow();
  });

  it('usa la columna BENEF de cada nivel, sin aplicar un porcentaje común', () => {
    expect([1, 2, 3].map((nivel) => calcularFonasa('B', 'MLE', '0101001', nivel).copago))
      .toEqual([4830, 5680, 7880]);
    expect(calcularFonasa('D', 'MLE', '0101204', 2).copago).toBe(11_950);
    expect(calcularFonasa('C', 'MLE', '0101212', 3).copago).toBe(29_180);
    expect(() => calcularFonasa('B', 'MLE', '0101001', 4)).toThrow();
    expect(() => calcularFonasa('C', 'MLE', '0000000')).toThrow();
  });

  it('respeta el copago fijo de parto PAD y rechaza códigos desconocidos', () => {
    expect(calcularFonasa('C', 'PAD', '2501009')).toMatchObject({ total: 1_432_730, copago: 358_180 });
    expect(() => calcularFonasa('C', 'PAD', '0000000')).toThrow();
  });

  it('separa la diferencia del plan, el límite por adecuación y el aporte adicional', () => {
    expect(calcularExcedentes(1_000_000, 60_000, false))
      .toMatchObject({ cotizacion: 70_000, mensual: 10_000, anual: 120_000, adicional: 0 });
    expect(calcularExcedentes(1_000_000, 60_000, true))
      .toMatchObject({ mensual: 3500, anual: 42_000 });
    expect(calcularExcedentes(1_000_000, 80_000, false))
      .toMatchObject({ mensual: 0, adicional: 10_000 });
    expect(calcularExcedentes(1_000_000, 70_000, true).anual).toBe(0);
    expect(() => calcularExcedentes(NaN, 70_000, false)).toThrow();
  });
});

describe('Renovación de licencia de conducir', () => {
  const datos = {
    clase: 'B', antigua: false, hoy: '2027-06-15', vencimiento: '2026-12-15',
    utm: 70_000, tarifa: 0.68, extras: 2000,
  };

  it('incluye el último día de prórroga y suma cargos una sola vez', () => {
    expect(verificarLicencia(datos)).toMatchObject({
      limite: '2027-06-15', estado: 'En prórroga', costo: 49_600, periodo: 6, teorico: false,
    });
    expect(verificarLicencia({ ...datos, hoy: '2027-06-16' }).estado).toBe('Vencida');
  });

  it.each([
    ['2023-04-30', '2024-04-30'],
    ['2024-02-29', '2025-02-28'],
    ['2025-01-01', '2026-12-31'],
    ['2026-08-31', '2027-02-28'],
    ['2026-12-31', '2027-06-30'],
    ['2027-08-12', '2027-08-12'],
  ])('calcula desde %s sin acumular extensiones', (vencimiento, limite) => {
    expect(verificarLicencia({ ...datos, vencimiento }).limite).toBe(limite);
  });

  it('distingue las licencias profesionales antiguas y valida los datos', () => {
    expect(verificarLicencia({ ...datos, clase: 'A2', antigua: true }))
      .toMatchObject({ periodo: 4, teorico: true });
    expect(verificarLicencia({ ...datos, clase: 'A5', vencimiento: '2027-07-01' }))
      .toMatchObject({ estado: 'Vigente', periodo: 4, teorico: false });
    expect(verificarLicencia({ ...datos, clase: 'C' }).periodo).toBe(6);
    expect(() => verificarLicencia({ ...datos, antigua: true })).toThrow();
    expect(() => verificarLicencia({ ...datos, vencimiento: '2026-02-29' })).toThrow();
    expect(() => verificarLicencia({ ...datos, tarifa: 0 })).toThrow();
    expect(() => verificarLicencia({ ...datos, utm: Infinity })).toThrow();
  });
});
