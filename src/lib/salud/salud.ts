import { fechaUTC, isoUTC, sumarDias } from './fechas';

export type MetodoEmbarazo = 'fum' | 'concepcion' | 'eco';
export type SexoFormula = 'hombre' | 'mujer';

export function embarazo(
  metodo: MetodoEmbarazo,
  fecha: string,
  referencia: string,
  semanasEco = 0,
  diasEco = 0,
) {
  const inicio = fechaUTC(fecha);
  const corte = fechaUTC(referencia);
  if (!inicio || !corte || inicio > corte) return null;
  const eco = semanasEco * 7 + diasEco;
  if (
    metodo === 'eco' &&
    (!Number.isInteger(semanasEco) ||
      semanasEco < 0 ||
      !Number.isInteger(diasEco) ||
      diasEco < 0 ||
      diasEco > 6 ||
      eco > 294)
  )
    return null;
  const anterior = metodo === 'concepcion' ? 14 : metodo === 'eco' ? eco : 0;
  const diasTotales = (corte.getTime() - inicio.getTime()) / 86400000 + anterior;
  if (diasTotales > 315) return null;
  return {
    semanas: Math.floor(diasTotales / 7),
    dias: diasTotales % 7,
    trimestre: diasTotales < 98 ? 1 : diasTotales < 196 ? 2 : 3,
    parto: isoUTC(sumarDias(inicio, 280 - anterior)),
  };
}

export function fertilidad(fum: string, ciclo: number) {
  const fecha = fechaUTC(fum);
  if (!fecha || !Number.isInteger(ciclo) || ciclo < 21 || ciclo > 35) return null;
  const ovulacion = sumarDias(fecha, ciclo - 15);
  return {
    desde: isoUTC(sumarDias(ovulacion, -5)),
    ovulacion: isoUTC(ovulacion),
    hasta: isoUTC(ovulacion),
  };
}

export function energia(
  peso: number,
  altura: number,
  edad: number,
  sexo: SexoFormula,
  actividad: number,
  deficit: number,
) {
  const basal = 10 * peso + 6.25 * altura - 5 * edad + (sexo === 'hombre' ? 5 : -161);
  const gasto = basal * actividad;
  const objetivo = gasto - deficit;
  return {
    basal,
    gasto,
    objetivo,
    proteina: (objetivo * 0.25) / 4,
    carbohidratos: (objetivo * 0.45) / 4,
    grasa: (objetivo * 0.3) / 9,
  };
}

export function pesoReferencia(cm: number, sexo: SexoFormula) {
  const pulgadasSobreCincoPies = (cm - 152.4) / 2.54;
  const metrosCuadrados = (cm / 100) ** 2;
  return {
    devine: cm < 152.4 ? null : (sexo === 'hombre' ? 50 : 45.5) + 2.3 * pulgadasSobreCincoPies,
    robinson:
      cm < 152.4
        ? null
        : sexo === 'hombre'
          ? 51.65 + 1.85 * pulgadasSobreCincoPies
          : 48.67 + 1.65 * pulgadasSobreCincoPies,
    imcMin: 18.5 * metrosCuadrados,
    imcMax: 24.9 * metrosCuadrados,
  };
}

export function horasSueno(hora: string, objetivo: 'dormir' | 'despertar') {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) return [];
  const [h, m] = hora.split(':').map(Number);
  return [4, 5, 6].map((ciclos) => {
    const delta = (90 * ciclos + 15) * (objetivo === 'dormir' ? -1 : 1);
    const minuto = (h * 60 + m + delta + 1440) % 1440;
    return [Math.floor(minuto / 60), minuto % 60]
      .map((parte) => String(parte).padStart(2, '0'))
      .join(':');
  });
}

export const TRAGOS = {
  cerveza: { ml: 330, graduacion: 5 },
  vino: { ml: 150, graduacion: 12 },
  pisco: { ml: 45, graduacion: 35 },
};

export function gramosAlcohol(cantidad: number, ml: number, graduacion: number) {
  return ((cantidad * ml * graduacion) / 100) * 0.789;
}

export function alcoholemia(gramos: number, kg: number, factor: number, horas: number) {
  return Math.max(0, gramos / (kg * factor) - 0.15 * horas);
}

export function umbralAlcohol(gramosLitro: number) {
  if (gramosLitro >= 0.8) return 'Umbral de estado de ebriedad';
  if (gramosLitro > 0.3) return 'Umbral de conducción bajo la influencia del alcohol';
  return 'Hasta 0,3 g/L en la estimación';
}

export function bordeUmbralAlcohol(
  gramosLitro: number,
): { umbral: 0.3 | 0.8; texto: string } | null {
  const redondeado = Number(gramosLitro.toFixed(1));
  if (umbralAlcohol(redondeado) === umbralAlcohol(gramosLitro)) return null;
  const umbral = redondeado >= 0.8 ? 0.8 : 0.3;
  const etiqueta = umbral === 0.8 ? '0,8' : '0,3';
  const posicion = gramosLitro < umbral ? 'por debajo' : 'sobre';
  return { umbral, texto: `Estimación justo ${posicion} de ${etiqueta} g/L` };
}

export function edadMascota(
  edad: number,
  especie: 'gato' | 'perro',
  talla: 'pequeno' | 'mediano' | 'grande' | 'gigante' = 'mediano',
) {
  if (especie === 'gato') {
    const principal = edad <= 1 ? edad * 15 : edad <= 2 ? 15 + (edad - 1) * 9 : 24 + (edad - 2) * 4;
    return { principal, comparacionTalla: null };
  }
  const ritmo = { pequeno: 4, mediano: 5, grande: 6, gigante: 7 }[talla];
  const primerAnio = talla === 'gigante' ? 12 : 15;
  const segundoAnio = talla === 'gigante' ? 22 : 24;
  // ponytail: usa incrementos promedio en la edad adulta. La tabla completa permite ajustar por año.
  const comparacionTalla =
    edad <= 1
      ? edad * primerAnio
      : edad <= 2
        ? primerAnio + (edad - 1) * (segundoAnio - primerAnio)
        : segundoAnio + (edad - 2) * ritmo;
  return { principal: edad >= 0.25 ? 16 * Math.log(edad) + 31 : null, comparacionTalla };
}
