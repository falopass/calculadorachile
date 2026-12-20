// Proyección comercial 2027 de Pluxee, no es el aporte del Fondo.
export const PLUXEE_2027 = { mensualidad: 532_162, matricula: 461_071 } as const;
export const COTIZACION_SALA_CUNA_PCT = 0.3;

function pesos(valor: number) {
  return Number.isSafeInteger(valor) && valor > 0 ? valor : 0;
}

export function simularSalaCuna(datos: {
  mensualidad: number;
  matricula: number;
  edadMeses: number;
  aporteMensual: number;
  aporteMatricula: number;
  imponible: number;
  suplemento: 'ninguno' | 'hasta40' | 'hasta60';
}) {
  const { edadMeses, suplemento } = datos;
  const meses = Number.isInteger(edadMeses) && edadMeses >= 0
    ? Math.min(12, Math.max(0, 24 - edadMeses))
    : 0;
  const mensualidad = meses ? pesos(datos.mensualidad) : 0;
  const matricula = meses ? pesos(datos.matricula) : 0;
  const porcentaje = suplemento === 'hasta40' ? 50 : suplemento === 'hasta60' ? 30 : 0;

  // Boletín 14.782-13, art. 21. Tope de cálculo de 1,15 veces cada aporte.
  function cobertura(precio: number, monto: number) {
    const aporte = Math.min(precio, pesos(monto));
    const diferenciaCentavos = Math.min((precio - aporte) * 100, aporte * 15);
    const adicional = Math.round((diferenciaCentavos * porcentaje) / 10_000);
    return { aporte, adicional, ahorro: aporte + adicional };
  }

  const { aporte, adicional, ahorro: ahorroMensual } = cobertura(mensualidad, datos.aporteMensual);
  const ahorroMatricula = cobertura(matricula, datos.aporteMatricula).ahorro;
  const costoAnual = mensualidad * meses + matricula;
  const ahorroAnual = ahorroMensual * meses + ahorroMatricula;
  return {
    meses,
    aporte,
    adicional,
    copago: mensualidad - ahorroMensual,
    ahorroMensual,
    ahorroMatricula,
    costoAnual,
    ahorroAnual,
    gastoAnual: costoAnual - ahorroAnual,
    cotizacion: Math.round((pesos(datos.imponible) * COTIZACION_SALA_CUNA_PCT) / 100),
  };
}
