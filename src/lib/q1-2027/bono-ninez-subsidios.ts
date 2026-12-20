import { APORTE_FAMILIAR_PERMANENTE, SUBSIDIO_FAMILIAR } from '@/lib/values/constants';

// Anuncio del 18-12-2026, precisiones de Desarrollo Social del 19.
// Es una propuesta distinta del bono de la Ley 21.840.
export const PROPUESTA_NINEZ = {
  base: 50_000,
  conCesantia: 100_000,
  edadMaxima: 13,
  limiteRsh: 80,
} as const;

export function simularBonoNinez(
  hijos: number,
  cesantiaMayorSeisMeses: boolean,
  tramoRsh: number | null,
  anticipoSej: number | null = null,
) {
  const cantidad = Number.isFinite(hijos) ? Math.max(0, Math.trunc(hijos)) : 0;
  const porHijo = cesantiaMayorSeisMeses ? PROPUESTA_NINEZ.conCesantia : PROPUESTA_NINEZ.base;
  const enTramo =
    tramoRsh !== null && Number.isInteger(tramoRsh) && tramoRsh > 0 && tramoRsh <= 100
      ? tramoRsh <= PROPUESTA_NINEZ.limiteRsh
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
    sejMensual:
      anticipoSej !== null && Number.isSafeInteger(anticipoSej) && anticipoSej >= 0
        ? anticipoSej
        : null,
  };
}
