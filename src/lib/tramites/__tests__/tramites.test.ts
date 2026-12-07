import { describe, expect, it } from 'vitest';
import { bonoControlNino, bonoLogro, subsidioVivienda } from '../beneficios';
import { plazosLeyKarin } from '../ley-karin';
import { estimarTramo } from '../rsh';

describe('Trámites', () => {
  it('excluye fines de semana y feriados al derivar a la DT', () => {
    expect(
      plazosLeyKarin({
        denuncia: '2026-05-19',
        escenario: 'dt-derivada',
        feriados: ['2026-05-21'],
      }).derivacion,
    ).toBe('2026-05-25');
    expect(
      plazosLeyKarin({ denuncia: '2026-05-19', escenario: 'interna', feriados: [] }).resguardo,
    ).toBe('2026-05-19');
    expect(
      plazosLeyKarin({
        denuncia: '2026-05-19',
        escenario: 'interna',
        feriados: [],
        finInvestigacion: '2026-05-22',
      }).remisionInforme,
    ).toBe('2026-05-26');
    expect(() =>
      plazosLeyKarin({
        denuncia: '2026-05-19',
        escenario: 'interna',
        feriados: [],
        finInvestigacion: '2026-05-18',
      }),
    ).toThrow();
  });

  it('parte la investigación derivada desde la recepción en la DT sin mover el cómputo de derivación', () => {
    const r = plazosLeyKarin({
      denuncia: '2026-12-07',
      escenario: 'dt-derivada',
      feriados: [],
      fechaRecepcionDT: '2026-12-10',
    });
    expect(r.inicioDerivacion).toBe('2026-12-07');
    expect(r.derivacion).toBe('2026-12-11');
    expect(r.inicioInvestigacion).toBe('2026-12-10');
    expect(r.investigacion).toBe('2027-01-25');
    expect(r.investigacionEstimada).toBe(false);
  });

  it('cuenta los días hábiles desde la fecha real cuando la recepción cae en fin de semana o feriado', () => {
    const sabado = plazosLeyKarin({
      denuncia: '2026-12-05',
      escenario: 'dt-derivada',
      feriados: [],
    });
    expect(sabado.inicioDerivacion).toBe('2026-12-05');
    expect(sabado.derivacion).toBe('2026-12-10');

    const feriado = plazosLeyKarin({
      denuncia: '2026-05-21',
      escenario: 'interna',
      feriados: ['2026-05-21'],
    });
    expect(feriado.inicioDerivacion).toBe('2026-05-21');
    expect(feriado.derivacion).toBe('2026-05-26');
  });

  it('distingue ingreso per cápita de equivalente y clasifica límites del escenario', () => {
    expect(
      estimarTramo(600000, 3, 2, [250000, 300000, 400000, 500000, 600000, 800000]),
    ).toMatchObject({ perCapita: 200000, equivalente: 300000, tramo: 50 });
    expect(estimarTramo(900000, 1, 1, [250000, 300000, 400000, 500000, 600000, 800000]).tramo).toBe(
      100,
    );
  });

  it('aplica requisitos y bordes de los beneficios de niñez', () => {
    expect(bonoLogro(23, 5, 15, true, true)).toBe(85057);
    expect(bonoLogro(23, 12, 30, true, true)).toBe(51036);
    expect(bonoLogro(24, 5, 15, true, true)).toBe(0);
    expect(bonoControlNino(5, true, true, true)).toBe(10000);
    expect(bonoControlNino(6, true, true, true)).toBe(0);
  });

  it('separa ahorro DS1, DS19 y Topes RSH', () => {
    expect(subsidioVivienda('ds1-2', 39, 80, false)).toMatchObject({ faltante: 1, rsh: true });
    expect(subsidioVivienda('ds19-2', 40, 100, false)).toMatchObject({ faltante: 0, rsh: false });
    expect(subsidioVivienda('ds1-3', 80, 100, false)).toMatchObject({
      rsh: true,
      requiereRevisionIngreso: true,
    });
    expect(subsidioVivienda('ds1-3', 80, 90, false)).toMatchObject({
      rsh: true,
      requiereRevisionIngreso: false,
    });
  });
});
