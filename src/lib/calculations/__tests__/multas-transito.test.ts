import { describe, expect, it } from 'vitest';
import { UTM } from '@/lib/values/constants';
import { calculateMultasTransito, multasTransitoToResults } from '../multas-transito';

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

    const vivo = calculateMultasTransito({ tipoMulta: 'grave', valorUTM: 73_239 });
    expect(vivo.minimoCLP).toBe(73_239);
    expect(vivo.maximoCLP).toBe(Math.round(73_239 * 1.5));
  });

  it('cantidad de infracciones multiplica ambos extremos', () => {
    const result = calculateMultasTransito({ tipoMulta: 'leve', cantidadMultas: 3 });
    expect(result.totalMinimoCLP).toBe(result.minimoCLP * 3);
    expect(result.totalMaximoCLP).toBe(result.maximoCLP * 3);
  });

  it('aplica 25% de pronto pago en leves, menos graves, graves y TAG (Art. 22 Ley 18.287)', () => {
    const grave = calculateMultasTransito({
      tipoMulta: 'grave',
      prontoPago5Dias: true,
      valorUTM: 72_802,
    });
    expect(grave.aplicaProntoPago).toBe(true);
    expect(grave.totalMinimoConDescuentoCLP).toBe(Math.round(72_802 * 0.75));
    expect(grave.ahorroMinimoProntoPagoCLP).toBe(72_802 - grave.totalMinimoConDescuentoCLP);

    const tag = calculateMultasTransito({
      tipoMulta: 'sin_tag',
      prontoPago5Dias: true,
      valorUTM: 72_802,
    });
    expect(tag.minimoUTM).toBe(1);
    expect(tag.maximoUTM).toBe(1);
    expect(tag.totalMinimoConDescuentoCLP).toBe(Math.round(72_802 * 0.75));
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

  it('convierte un monto exacto en UTM del parte con y sin 25% de pronto pago', () => {
    const parte = calculateMultasTransito({
      tipoMulta: 'monto_utm_parte',
      montoUTM: 1.5,
      prontoPago5Dias: true,
      valorUTM: 73_239,
    });
    const bruto = Math.round(1.5 * 73_239);
    expect(parte.minimoUTM).toBe(1.5);
    expect(parte.maximoUTM).toBe(1.5);
    expect(parte.totalMinimoCLP).toBe(bruto);
    expect(parte.totalMinimoConDescuentoCLP).toBe(Math.round(bruto * 0.75));
  });
});
