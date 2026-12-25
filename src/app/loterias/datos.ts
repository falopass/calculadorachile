import { cache } from 'react';
import { readLoteriasChile } from '@/lib/loterias/store';
import type { JuegoLoteria, Sorteo } from '@/lib/loterias/types';

/** Una sola lectura de R2 por visita, compartida entre metadata y página. */
export const leerLoterias = cache(readLoteriasChile);

const fechaLarga = new Intl.DateTimeFormat('es-CL', { dateStyle: 'long', timeZone: 'UTC' });
const fechaCorta = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const aFecha = (fecha: string) => new Date(fecha + 'T00:00:00Z');

export const fechaSorteo = (fecha: string) => fechaLarga.format(aFecha(fecha));

/** Con tres sorteos por semana, más de 4 días sin uno nuevo significa que la fuente falló. */
export const sinActualizar = (sorteo: Sorteo) => Date.now() - Date.parse(sorteo.fecha + 'T23:59:59Z') > 4 * 86_400_000;

export interface InfoLoteria {
  path: string;
  title: string;
  description: string;
}

export const INFO: Record<JuegoLoteria, InfoLoteria> = {
  kino: {
    path: '/loterias/kino',
    title: 'Resultados del Kino: revisa tu cartón y los premios',
    description:
      'Compara tus 14 números con los sorteos guardados del Kino. Consulta días de sorteo, premios por aciertos y cómo revisar tu cartón en Lotería de Concepción.',
  },
  loto: {
    path: '/loterias/loto',
    title: 'Resultados del Loto en Chile',
    description: 'Consulta el último sorteo de Loto guardado, la fecha, el comodín y los resultados anteriores. Compara los seis números de tu cartón.',
  },
};

/** Título y descripción con el último sorteo; si el dato está viejo, los genéricos. */
export async function infoLoteria(juego: JuegoLoteria): Promise<InfoLoteria> {
  const { documento } = await leerLoterias();
  const [ultimo] = documento[juego];
  if (!ultimo || sinActualizar(ultimo)) return INFO[juego];
  const { path } = INFO[juego];
  const fecha = fechaCorta.format(aFecha(ultimo.fecha));
  return juego === 'kino'
    ? {
        path,
        title: `Resultados Kino ${ultimo.numero} del ${fecha}: revisa tu cartón`,
        description: `Resultados del Kino ${ultimo.numero}, sorteado el ${fecha}: los 14 números, ganadores y premios por aciertos, ReKino y RequeteKino. Compara tu cartón aquí.`,
      }
    : {
        path,
        title: `Resultados Loto ${ultimo.numero} del ${fecha}: revisa tu cartón`,
        description: `Resultados del Loto ${ultimo.numero}, sorteado el ${fecha}: los seis números y el comodín, Recargado, Revancha y Desquite. Compara tu cartón aquí.`,
      };
}
