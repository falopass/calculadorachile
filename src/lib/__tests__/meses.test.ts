import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ConversorUtmMes from '@/app/mes/[slug]/ConversorUtmMes';
import { resumenUtmAnio } from '@/data/uf-utm-historico';
import { describe, expect, it } from 'vitest';
import {
  construirCalendarioMes,
  descripcionMes,
  getMesData,
  mesesDisponibles,
  siguienteDiaHabil,
  tituloSeoMes,
} from '@/lib/meses';

describe('meses', () => {
  it('genera 24 meses con slugs únicos', () => {
    expect(mesesDisponibles).toHaveLength(24);
    expect(new Set(mesesDisponibles.map((m) => m.slug)).size).toBe(24);
    expect(mesesDisponibles[0].slug).toBe('enero-2026');
  });

  it('construye calendarios de semana lun-dom con fechas iniciales correctas', () => {
    const dic = construirCalendarioMes(2026, 12).flat();
    expect(dic.find((d) => d.iso === '2026-12-01')).toMatchObject({ inMonth: true, day: 1 });
    expect(dic.filter((d) => d.inMonth)).toHaveLength(31);
    expect(dic.find((d) => d.iso === '2026-12-25')?.feriado).toBe('Navidad');
  });

  it('corre vencimientos al siguiente día hábil sin feriados ni fin de semana', () => {
    expect(siguienteDiaHabil('2026-12-12')).toBe('2026-12-14');
    expect(siguienteDiaHabil('2026-12-25')).toBe('2026-12-28');
  });

  it('incorpora la UTM y la UF publicadas de enero de 2027 sin extrapolar otros indicadores', () => {
    const enero = mesesDisponibles.find((m) => m.slug === 'enero-2027');
    const data = getMesData(enero!);
    // SII, Circular N° 51 (09-12-2026) y tabla UF 2027: solo del 1 al 9 de enero.
    expect(data.ufDias).toHaveLength(9);
    expect(data.ufDias[0]).toEqual({ fecha: '2027-01-01', valor: 41686.55 });
    expect(data.ufDias.at(-1)).toEqual({ fecha: '2027-01-09', valor: 41750.95 });
    expect(data.ufCobertura).toMatchObject({
      desde: '2027-01-01',
      hasta: '2027-01-09',
      completa: false,
      pendienteDesde: '2027-01-10',
      finMes: '2027-01-31',
    });
    expect(data.ufCobertura?.fuente.url).toContain('sii.cl');
    expect(data.pendientes.join(' ')).toContain('UF diaria del 10 al 31 de enero');
    expect(data.utm).toBe(73239);
    expect(data.uta).toBe(878868);
    expect(resumenUtmAnio(2027)?.meses[0]).toMatchObject({
      mes: 1,
      utm: data.utm,
      uta: data.uta,
    });
    expect(data.sueldoMinimo).toBeUndefined();
    expect(data.pendientes.join(' ')).toContain('Sueldo mínimo 2027');
  });

  it('usa la UTM del mes elegido para convertir 6,2 UTM sin reemplazarla por la vigente', () => {
    const convertir = (slug: string) => {
      const data = getMesData(mesesDisponibles.find((m) => m.slug === slug)!);
      return renderToStaticMarkup(
        createElement(ConversorUtmMes, { periodo: slug, valorUTM: data.utm! }),
      );
    };
    expect(convertir('diciembre-2026')).toContain('$451.372');
    expect(convertir('enero-2027')).toContain('$454.082');
  });

  it('mantiene el día 28 sin prórroga para F29 sin pago y sí prorroga pagos', () => {
    const noviembre = mesesDisponibles.find((m) => m.slug === 'noviembre-2026');
    const data = getMesData(noviembre!);
    expect(data.vencimientos.find((v) => v.titulo === 'F29 sin movimiento ni pago')?.fecha).toBe(
      '2026-11-28',
    );
    expect(data.vencimientos.find((v) => v.titulo === 'F29: plazo general')?.fecha).toBe(
      '2026-11-12',
    );
  });

  it('separa aguinaldo sector público y pensionados en diciembre 2026', () => {
    const diciembre = mesesDisponibles.find((m) => m.slug === 'diciembre-2026');
    const data = getMesData(diciembre!);
    expect(
      data.vencimientos.some((v) => v.titulo === 'Aguinaldo de Navidad del sector público'),
    ).toBe(true);
    expect(
      data.vencimientos.some((v) => v.titulo === 'Aguinaldo de Navidad de pensionados IPS'),
    ).toBe(true);
  });

  it('marca la UF de diciembre de 2026 como serie completa', () => {
    const diciembre = getMesData(mesesDisponibles.find((m) => m.slug === 'diciembre-2026')!);
    expect(diciembre.ufCobertura?.completa).toBe(true);
    expect(diciembre.ufCobertura?.pendienteDesde).toBeUndefined();
  });

  it('genera títulos query-first y descripciones sin "pendiente" para meses 2026', () => {
    const diciembre = mesesDisponibles.find((m) => m.slug === 'diciembre-2026')!;
    const noviembre = mesesDisponibles.find((m) => m.slug === 'noviembre-2026')!;
    const dicData = getMesData(diciembre);
    const novData = getMesData(noviembre);

    expect(tituloSeoMes(dicData)).toBe('UTM diciembre 2026: $72.802, UF y feriados en Chile');
    expect(tituloSeoMes(novData)).toBe('UTM noviembre 2026: $72.440, UF y feriados en Chile');
    expect(descripcionMes(dicData)).toContain('UTM diciembre 2026: $72.802');
    expect(descripcionMes(dicData).toLowerCase()).not.toContain('pendiente');
  });

  it('enriquece enero 2027 y meses clave 2027 con hitos oficiales confirmados sin textos pobres', () => {
    const enero = getMesData(mesesDisponibles.find((m) => m.slug === 'enero-2027')!);
    expect(enero.retencionHonorarios).toBe(16);
    expect(enero.feriados).toHaveLength(1);
    expect(enero.feriados[0].nombre).toBe('Año Nuevo');
    expect(
      enero.vencimientos.some(
        (v) => v.titulo.includes('16%') && v.estado === 'confirmado',
      ),
    ).toBe(true);
    expect(
      enero.vencimientos.some(
        (v) => v.titulo.includes('patente comercial') && v.fecha === '2027-01-31',
      ),
    ).toBe(true);
    expect(tituloSeoMes(enero)).toBe('UTM enero 2027 en pesos | Calculadora y UF por día');
    expect(tituloSeoMes(enero).length).toBeLessThanOrEqual(60);
    expect(descripcionMes(enero)).toContain('16%');
    expect(descripcionMes(enero)).toContain('UF diaria del 1 al 9 de enero');
    expect(descripcionMes(enero).length).toBeLessThanOrEqual(155);
    expect(descripcionMes(enero).toLowerCase()).not.toContain('pendiente');

    const agosto = getMesData(mesesDisponibles.find((m) => m.slug === 'agosto-2027')!);
    expect(agosto.vencimientos.some((v) => v.titulo.includes('4,25%'))).toBe(true);

    const septiembre = getMesData(mesesDisponibles.find((m) => m.slug === 'septiembre-2027')!);
    expect(septiembre.vencimientos.some((v) => v.titulo.includes('PGU'))).toBe(true);
  });
});
