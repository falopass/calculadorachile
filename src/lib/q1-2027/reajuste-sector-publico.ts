// Boletín 18.940, arts. 1, 2 y 16, aprobados por ambas cámaras sin diferencias
// (oficios 21.832 y 403/SEC/26). Despachado por el Congreso el 22-12-2026; al 24-12 falta el Diario Oficial.
// https://www.camara.cl/verDoc.aspx?prmID=37623&prmTIPO=OFICIOPLEY
export const REAJUSTE = {
  diciembrePct: 2.3,
  septiembrePct: 2.3,
  /** INE, 12 meses a noviembre de 2026: 114,77 / 109,47. El art. 1 aproxima al segundo decimal. */
  ipcNoviembrePct: 4.84,
  corteEspecial: 1_007_361,
  corteAguinaldo: 1_109_276,
  topeBruto: 3_673_343,
  incrementoZona: 54_825,
  especial: [180_000, 90_000],
  navidad: [74_481, 39_399],
  vacaciones: [118_109, 59_054],
  fiestasPatrias: [95_899, 66_573],
} as const;

function reajustar(monto: number, porcentaje: number) {
  return Math.round((monto * (10_000 + Math.round(porcentaje * 100))) / 10_000);
}

export function simularReajuste(bruto: number, liquido: number, zona = false) {
  const base = Number.isSafeInteger(bruto) && bruto > 0 ? bruto : 0;
  const adicional = zona ? REAJUSTE.incrementoZona : 0;
  const corteEspecial = REAJUSTE.corteEspecial + adicional;
  const corteAguinaldo = REAJUSTE.corteAguinaldo + adicional;
  const tope = REAJUSTE.topeBruto + adicional;
  const diciembre = reajustar(base, REAJUSTE.diciembrePct);
  // Cláusula IPC solo para el segundo aumento general. Cada etapa se redondea al peso.
  const septiembrePct = Math.max(
    REAJUSTE.septiembrePct,
    Math.round((REAJUSTE.ipcNoviembrePct - REAJUSTE.diciembrePct) * 100) / 100,
  );
  const septiembre = reajustar(diciembre, septiembrePct);
  const valido = Number.isSafeInteger(liquido) && liquido > 0 && liquido <= base;
  const tramo = liquido <= corteAguinaldo ? 0 : 1;
  const dentro = valido && base <= tope;

  return {
    diciembre,
    septiembre,
    septiembrePct,
    septiembreSinClausula: reajustar(diciembre, REAJUSTE.septiembrePct),
    alzaMensual: septiembre - base,
    corteEspecial,
    corteAguinaldo,
    tope,
    valido,
    especial: dentro ? REAJUSTE.especial[liquido <= corteEspecial ? 0 : 1] : 0,
    navidad: dentro ? REAJUSTE.navidad[tramo] : 0,
    vacaciones: dentro ? REAJUSTE.vacaciones[tramo] : 0,
  };
}
