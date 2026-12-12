import { describe, expect, it } from 'vitest';
import { UTM } from '@/lib/values/constants';
import { obtenerUtmVigenteSantiago } from '@/app/utm/multas-y-partes/utm-vigente';
import {
  calcularMontoUtmConProntoPago,
  calculateMultasTransito,
  multasTransitoToResults,
} from '../multas-transito';

describe('calculateMultasTransito', () => {
  it('devuelve rangos legales y no puntos medios inventados', () => {
    expect(calculateMultasTransito({ tipoMulta: 'leve' }).minimoUTM).toBe(0.2);
    expect(calculateMultasTransito({ tipoMulta: 'leve' }).maximoUTM).toBe(0.5);
    expect(calculateMultasTransito({ tipoMulta: 'grave' }).minimoUTM).toBe(1);
    expect(calculateMultasTransito({ tipoMulta: 'grave' }).maximoUTM).toBe(1.5);
    expect(calculateMultasTransito({ tipoMulta: 'gravisima' }).minimoUTM).toBe(1.5);
    expect(calculateMultasTransito({ tipoMulta: 'gravisima' }).maximoUTM).toBe(3);
  });

  it('celular, luz roja, silla infantil y conducir sin licencia son gravísimas', () => {
    expect(calculateMultasTransito({ tipoMulta: 'celular' }).categoriaLegal).toBe('gravisima');
    expect(calculateMultasTransito({ tipoMulta: 'luz_roja' }).categoriaLegal).toBe('gravisima');
    expect(calculateMultasTransito({ tipoMulta: 'sin_licencia' }).categoriaLegal).toBe('gravisima');
    expect(calculateMultasTransito({ tipoMulta: 'sin_silla_infantil' }).categoriaLegal).toBe('gravisima');
  });

  it('no portar licencia vigente (sí la tienes) es falta leve de 0,2 a 0,5 UTM', () => {
    const r = calculateMultasTransito({ tipoMulta: 'no_portar_licencia' });
    expect(r.categoriaLegal).toBe('leve');
    expect(r.minimoUTM).toBe(0.2);
    expect(r.maximoUTM).toBe(0.5);
    expect(r.admiteProntoPago).toBe(true);
  });

  it('clasifica el exceso según kilómetros sobre el límite, incluido sobre 60 km/h', () => {
    expect(calculateMultasTransito({ tipoMulta: 'exceso_hasta_10' }).categoriaLegal).toBe('menos_grave');
    expect(calculateMultasTransito({ tipoMulta: 'exceso_11_a_20' }).categoriaLegal).toBe('grave');
    expect(calculateMultasTransito({ tipoMulta: 'exceso_mas_20' }).categoriaLegal).toBe('gravisima');
    const extremo = calculateMultasTransito({ tipoMulta: 'exceso_mas_60' });
    expect(extremo.categoriaLegal).toBe('velocidad_extrema');
    expect(extremo.minimoUTM).toBe(2);
    expect(extremo.maximoUTM).toBe(10);
    expect(extremo.admiteProntoPago).toBe(false);
  });

  it('primera reincidencia grave duplica y la siguiente triplica', () => {
    const doble = calculateMultasTransito({ tipoMulta: 'grave', reincidenciasPrevias: 1 });
    const triple = calculateMultasTransito({ tipoMulta: 'grave', reincidenciasPrevias: 2 });
    expect(doble.multiplicadorReincidencia).toBe(2);
    expect(doble.minimoUTM).toBe(2);
    expect(triple.multiplicadorReincidencia).toBe(3);
    expect(triple.maximoUTM).toBe(4.5);
  });

  it('no aplica multiplicador automático a infracciones leves o menos graves', () => {
    const result = calculateMultasTransito({
      tipoMulta: 'menos_grave',
      reincidenciasPrevias: 2,
    });
    expect(result.multiplicadorReincidencia).toBe(1);
  });

  it('convierte los extremos del rango a CLP con la UTM del sitio o UTM en vivo', () => {
    const result = calculateMultasTransito({ tipoMulta: 'grave' });
    expect(result.minimoCLP).toBe(Math.round(UTM.valor));
    expect(result.maximoCLP).toBe(Math.round(UTM.valor * 1.5));

    const vivo = calculateMultasTransito({ tipoMulta: 'grave', valorUTM: 72_802 });
    expect(vivo.minimoCLP).toBe(72_802);
    expect(vivo.maximoCLP).toBe(Math.round(72_802 * 1.5));
  });

  it('cantidad de infracciones multiplica ambos extremos', () => {
    const result = calculateMultasTransito({ tipoMulta: 'leve', cantidadMultas: 3 });
    expect(result.totalMinimoCLP).toBe(result.minimoCLP * 3);
    expect(result.totalMaximoCLP).toBe(result.maximoCLP * 3);
  });

  it('aplica 25% de pronto pago en leves, menos graves y graves (Art. 22 Ley 18.287)', () => {
    const grave = calculateMultasTransito({
      tipoMulta: 'grave',
      prontoPago5Dias: true,
      valorUTM: 72_802,
    });
    expect(grave.aplicaProntoPago).toBe(true);
    expect(grave.totalMinimoConDescuentoCLP).toBe(Math.round(72_802 * 0.75));
    expect(grave.ahorroMinimoProntoPagoCLP).toBe(72_802 - grave.totalMinimoConDescuentoCLP);
  });

  it('excluye el 25% del Art. 22 en multas TAG Art. 114 e informa régimen especial Art. 43 bis', () => {
    const tag = calculateMultasTransito({
      tipoMulta: 'sin_tag',
      prontoPago5Dias: true,
      valorUTM: 72_802,
    });
    expect(tag.minimoUTM).toBe(1);
    expect(tag.maximoUTM).toBe(1);
    expect(tag.admiteProntoPago).toBe(false);
    expect(tag.aplicaProntoPago).toBe(false);
    expect(tag.totalMinimoConDescuentoCLP).toBe(72_802);

    const rows = multasTransitoToResults(tag);
    expect(rows.some((r) => r.advisory && r.textValue?.includes('43 bis'))).toBe(true);
  });

  it('excluye el 25% de pronto pago en infracciones gravísimas y avisa en resultados', () => {
    const celular = calculateMultasTransito({
      tipoMulta: 'celular',
      prontoPago5Dias: true,
      valorUTM: 72_802,
    });
    expect(celular.admiteProntoPago).toBe(false);
    expect(celular.aplicaProntoPago).toBe(false);
    expect(celular.totalMinimoConDescuentoCLP).toBe(celular.totalMinimoCLP);
    expect(celular.ahorroMinimoProntoPagoCLP).toBe(0);

    const rows = multasTransitoToResults(celular);
    expect(rows.some((r) => r.advisory && r.textValue?.includes('Ley 18.287'))).toBe(true);
  });

  it('convierte un monto exacto en UTM del parte sin aplicar 25% salvo confirmación explícita', () => {
    const integro = calculateMultasTransito({
      tipoMulta: 'monto_utm_parte',
      montoUTM: 2,
      valorUTM: 72_802,
    });
    expect(integro.aplicaProntoPago).toBe(false);
    expect(integro.totalMinimoConDescuentoCLP).toBe(Math.round(2 * 72_802));

    const rebajado = calculateMultasTransito({
      tipoMulta: 'monto_utm_parte',
      montoUTM: 1.5,
      prontoPago5Dias: true,
      valorUTM: 72_802,
    });
    const bruto = Math.round(1.5 * 72_802);
    expect(rebajado.aplicaProntoPago).toBe(true);
    expect(rebajado.totalMinimoCLP).toBe(bruto);
    expect(rebajado.totalMinimoConDescuentoCLP).toBe(Math.round(bruto * 0.75));
  });

  it('evita doble redondeo al aplicar 25% de pronto pago en 0,75 UTM ($40.951 y no $40.952)', () => {
    const exacto = calcularMontoUtmConProntoPago(0.75, 72_802, true);
    expect(exacto.brutoCLP).toBe(54_602);
    expect(exacto.conDescuentoCLP).toBe(40_951);
    expect(exacto.ahorroCLP).toBe(13_651);

    const calc = calculateMultasTransito({
      tipoMulta: 'monto_utm_parte',
      montoUTM: 0.75,
      prontoPago5Dias: true,
      valorUTM: 72_802,
    });
    expect(calc.totalMinimoCLP).toBe(54_602);
    expect(calc.totalMinimoConDescuentoCLP).toBe(40_951);
  });

  it('obtenerUtmVigenteSantiago en diciembre de 2026 usa diciembre ($72.802) y no enero de 2027 ya publicado', () => {
    const dic2026 = obtenerUtmVigenteSantiago(new Date('2026-12-12T15:00:00-03:00'));
    expect(dic2026).not.toBeNull();
    expect(dic2026!.anio).toBe(2026);
    expect(dic2026!.mes).toBe(12);
    expect(dic2026!.utm).toBe(72_802);
  });
});
