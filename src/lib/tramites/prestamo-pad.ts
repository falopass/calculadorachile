export function simularPrestamoPAD(
  copago: number,
  financiado: number,
  cuotas: number,
  tope: number,
) {
  if (
    ![copago, financiado, cuotas, tope].every(Number.isSafeInteger) ||
    copago < 0 ||
    tope < 0 ||
    tope > copago ||
    financiado < 0 ||
    financiado > tope ||
    cuotas < 1
  ) {
    throw new Error('Revisa el monto disponible para el código y el número de cuotas.');
  }
  return { financiado, pie: copago - financiado, cuota: financiado / cuotas };
}
