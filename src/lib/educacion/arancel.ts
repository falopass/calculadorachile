export function calcularBrechaArancel(real: number, referencia: number, porcentajeFondo: number) {
  if (
    !Number.isSafeInteger(real) ||
    real < 0 ||
    !Number.isSafeInteger(referencia) ||
    referencia < 0
  ) {
    return null;
  }
  if (!Number.isFinite(porcentajeFondo) || porcentajeFondo < 50 || porcentajeFondo > 100)
    return null;

  const caeMaximo = Math.min(real, referencia);
  const fondoSolidario = Math.min(real, Math.round(referencia * (porcentajeFondo / 100)));
  return {
    diferencia: real - referencia,
    caeMaximo,
    saldoCae: real - caeMaximo,
    fondoSolidario,
    saldoFondo: real - fondoSolidario,
    saldoGratuidad: 0,
  };
}
