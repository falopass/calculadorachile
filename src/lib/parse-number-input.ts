/**
 * Convierte lo que el usuario escribe en un campo numérico a número.
 * Formato chileno: "." separa miles y "," es decimal ("1.234,5" → 1234,5).
 * Una parte entera cero ("0.001") nunca puede ser separador de miles y
 * siempre es decimal. En campos decimales (tasas, UF, notas) un único
 * punto cuya parte decimal no tiene exactamente 3 dígitos también se toma
 * como decimal ("3.500" sigue siendo 3500).
 */
export function parseNumberInput(
  value: string,
  allowDotDecimal = false,
  rejectInvalid = false,
): number {
  const v = value.trim();
  const dotMatch = v.match(/^-?(\d*)\.(\d+)$/);
  const integerIsZero =
    dotMatch !== null && (dotMatch[1] === '' || /^0+$/.test(dotMatch[1]));
  const dotIsDecimal =
    !v.includes(',') &&
    dotMatch !== null &&
    (integerIsZero || (allowDotDecimal && dotMatch[2].length !== 3));
  const cleaned = dotIsDecimal ? v : v.replace(/\./g, '').replace(/,/g, '.');
  if (rejectInvalid && !/^-?\d+(?:\.\d*)?$/.test(cleaned)) return NaN;
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : rejectInvalid ? NaN : 0;
}
