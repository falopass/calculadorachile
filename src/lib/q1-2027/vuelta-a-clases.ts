// SERNAC, Reporte escolares 2026, sección 3. La lista anual es común a los niveles.
export const UTILES_ANUALES = { minimo: 49_800, maximo: 133_220 };
export const UNIFORME = { minimo: 55_920, jumper: 124_920, pantalon: 146_920 };
export const NIVELES = ['Prebásica', 'Básica', 'Media'] as const;

type Presupuesto = {
  alumnos: Record<(typeof NIVELES)[number], number>;
  precio: string;
  uniforme: string;
  pue: number;
  marzo: number;
  logro: number;
};

export function calcularVueltaAClases({ alumnos, precio, uniforme, pue, marzo, logro }: Presupuesto) {
  const cantidades = NIVELES.map((nivel) => alumnos[nivel]);
  const estudiantes = cantidades.reduce((suma, cantidad) => suma + cantidad, 0);
  if (
    cantidades.some((n) => !Number.isSafeInteger(n) || n < 0) ||
    estudiantes < 1 ||
    ![pue, marzo, logro].every((n) => Number.isSafeInteger(n) && n >= 0)
  ) {
    throw new Error('Ingresa al menos un estudiante y usa cantidades enteras no negativas.');
  }
  if (uniforme !== 'ninguno' && uniforme !== 'jumper' && uniforme !== 'pantalon') {
    throw new Error('Selecciona un tipo de uniforme.');
  }

  function costo(minimo: number, maximo: number) {
    if (precio === 'economico') return minimo;
    if (precio === 'intermedio') return (minimo + maximo) / 2;
    if (precio === 'marca') return maximo;
    throw new Error('Selecciona un rango de precios.');
  }

  const porLista = costo(UTILES_ANUALES.minimo, UTILES_ANUALES.maximo);
  const utiles = estudiantes * porLista;
  const uniformes =
    uniforme === 'ninguno' ? 0 : estudiantes * costo(UNIFORME.minimo, UNIFORME[uniforme]);
  const total = utiles + uniformes;
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(marzo + logro)) {
    throw new Error('Revisa las cantidades y los montos ingresados.');
  }

  // En prebásica el set es colectivo. El ahorro individual no financia uniformes.
  const ahorroPue = Math.min(pue, (alumnos.Básica + alumnos.Media) * porLista);
  const bonosAplicados = Math.min(marzo + logro, total - ahorroPue);
  return {
    estudiantes,
    porLista,
    utiles,
    uniformes,
    total,
    ahorroPue,
    bonosAplicados,
    porPagar: total - ahorroPue - bonosAplicados,
  };
}
