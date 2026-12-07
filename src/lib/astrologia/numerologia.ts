import { fechaGregoriana } from './zodiaco';

const MAESTROS = [11, 22, 33];
const sumarDigitos = (valor: string) => [...valor].reduce((suma, digito) => suma + Number(digito), 0);

export function reducirPitagorico(valor: number) {
  if (!Number.isSafeInteger(valor) || valor < 0) return 0;
  while (valor > 9 && !MAESTROS.includes(valor)) valor = sumarDigitos(String(valor));
  return valor;
}

export function caminoDeVida(fecha: string) {
  return fechaGregoriana(fecha) ? reducirPitagorico(sumarDigitos(fecha.replace(/-/g, ''))) : null;
}

export function numeroExpresion(nombre: string) {
  const letras = nombre.normalize('NFD').toUpperCase().replace(/[^A-Z]/g, '');
  if (!letras) return null;
  const suma = [...letras].reduce((total, letra) => total + (letra.charCodeAt(0) - 65) % 9 + 1, 0);
  return reducirPitagorico(suma);
}

export function anioPersonal(fecha: string, anio: number) {
  if (!fechaGregoriana(fecha) || !Number.isInteger(anio) || anio < 1900 || anio > 2099) return null;
  return reducirPitagorico(sumarDigitos(fecha.slice(5).replace('-', '') + anio));
}

export const LECTURAS_NUMERO: Readonly<Record<number, string>> = {
  1: 'Impulso de liderazgo, autonomía y ganas de abrir camino propio.',
  2: 'Escucha atenta, cooperación y talento para tender puentes entre personas.',
  3: 'Expresión creativa, sociabilidad y facilidad para comunicar ideas.',
  4: 'Método, disciplina y gusto por construir proyectos estables paso a paso.',
  5: 'Versatilidad, curiosidad y apertura a los cambios y viajes.',
  6: 'Sentido de cuidado, responsabilidad afectiva y compromiso con la comunidad.',
  7: 'Mirada reflexiva, investigación personal y gusto por entender el fondo de las cosas.',
  8: 'Capacidad de gestión, enfoque en metas concretas y visión organizativa.',
  9: 'Vocación de servicio, perspectiva amplia y cierre generoso de etapas.',
  11: 'Número maestro tradicionalmente asociado a la intuición fina y la inspiración creativa.',
  22: 'Número maestro que simboliza proyectos ambiciosos llevados de la idea a la práctica.',
  33: 'Número maestro ligado a la enseñanza, la empatía y el acompañamiento a otros.',
};
