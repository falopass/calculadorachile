import { APORTE_FAMILIAR_PERMANENTE, SUBSIDIO_FAMILIAR } from '@/lib/values/constants';

// Bono extraordinario de apoyo familiar, Ley 21.866, artículo 104 (Diario Oficial del 24-12-2026).
// https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf
// Es un beneficio distinto del bono de $30.000 de la Ley 21.840.
export const BONO_NINEZ_2027 = {
  base: 50_000,
  conCesantia: 100_000,
  edadMaxima: 16,
  edadMaximaDiscapacidad: 18,
  limiteRsh: 80,
} as const;

export function simularBonoNinez(hijos: number, cesantia: boolean, tramoRsh: number | null) {
  const cantidad = Number.isFinite(hijos) ? Math.max(0, Math.trunc(hijos)) : 0;
  const porHijo = cesantia ? BONO_NINEZ_2027.conCesantia : BONO_NINEZ_2027.base;
  const enTramo =
    tramoRsh !== null && Number.isInteger(tramoRsh) && tramoRsh > 0 && tramoRsh <= 100
      ? tramoRsh <= BONO_NINEZ_2027.limiteRsh
      : null;
  const potencial = cantidad * porHijo;
  return {
    porHijo,
    potencial,
    enTramo,
    total: cantidad === 0 || enTramo === false ? 0 : enTramo === null ? null : potencial,
    // Misma cantidad de cargas ordinarias, sin inferir que tengan pago vigente.
    marzoBase2026: cantidad * APORTE_FAMILIAR_PERMANENTE.montoCLP,
    sufMensual: cantidad * SUBSIDIO_FAMILIAR.montoPorCausanteCLP,
  };
}
