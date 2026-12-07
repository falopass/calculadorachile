export const MESES_ZODIACO = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
] as const;

type Elemento = 'Fuego' | 'Tierra' | 'Aire' | 'Agua';
type Modalidad = 'Cardinal' | 'Fija' | 'Mutable';

interface Signo {
  nombre: string;
  glifo: string;
  elemento: Elemento;
  modalidad: Modalidad;
  inicio: string;
  fin: string;
  lectura: string;
}

export const SIGNOS: readonly Signo[] = [
  { nombre: 'Aries', glifo: '♈', elemento: 'Fuego', modalidad: 'Cardinal', inicio: '21/03', fin: '19/04', lectura: 'Energía directa y espíritu pionero: suele preferir dar el primer paso antes que quedarse esperando el momento perfecto.' },
  { nombre: 'Tauro', glifo: '♉', elemento: 'Tierra', modalidad: 'Fija', inicio: '20/04', fin: '20/05', lectura: 'Paso firme, gusto por lo concreto y disfrute de los sentidos; en la tradición zodiacal encarna la paciencia y la estabilidad.' },
  { nombre: 'Géminis', glifo: '♊', elemento: 'Aire', modalidad: 'Mutable', inicio: '21/05', fin: '20/06', lectura: 'Mente ágil, conversación viva y curiosidad inagotable para cruzar temas, preguntas y puntos de vista distintos.' },
  { nombre: 'Cáncer', glifo: '♋', elemento: 'Agua', modalidad: 'Cardinal', inicio: '21/06', fin: '22/07', lectura: 'Sensibilidad ligada al hogar, los afectos y la memoria; protege con fuerza aquello que siente como propio.' },
  { nombre: 'Leo', glifo: '♌', elemento: 'Fuego', modalidad: 'Fija', inicio: '23/07', fin: '22/08', lectura: 'Calidez, presencia escénica y generosidad; busca expresarse con sello propio y contagiar entusiasmo a su alrededor.' },
  { nombre: 'Virgo', glifo: '♍', elemento: 'Tierra', modalidad: 'Mutable', inicio: '23/08', fin: '22/09', lectura: 'Mirada analítica y vocación práctica: disfruta ordenar lo complejo, pulir detalles y encontrar soluciones útiles.' },
  { nombre: 'Libra', glifo: '♎', elemento: 'Aire', modalidad: 'Cardinal', inicio: '23/09', fin: '22/10', lectura: 'Sentido estético y oído diplomático; tradicionalmente representa la búsqueda de armonía, diálogo y acuerdos justos.' },
  { nombre: 'Escorpio', glifo: '♏', elemento: 'Agua', modalidad: 'Fija', inicio: '23/10', fin: '21/11', lectura: 'Intensidad emocional, mirada penetrante y resiliencia: simboliza las etapas de transformación profunda y la lealtad sin medias tintas.' },
  { nombre: 'Sagitario', glifo: '♐', elemento: 'Fuego', modalidad: 'Mutable', inicio: '22/11', fin: '21/12', lectura: 'Horizonte abierto, humor franco y sed de aventura; celebra el viaje, el estudio y las preguntas grandes.' },
  { nombre: 'Capricornio', glifo: '♑', elemento: 'Tierra', modalidad: 'Cardinal', inicio: '22/12', fin: '19/01', lectura: 'Disciplina silenciosa y visión de largo plazo: avanza cuesta arriba con método hasta ver resultados concretos.' },
  { nombre: 'Acuario', glifo: '♒', elemento: 'Aire', modalidad: 'Fija', inicio: '20/01', fin: '18/02', lectura: 'Pensamiento independiente y mirada de futuro; suele cuestionar lo establecido para imaginar proyectos colectivos distintos.' },
  { nombre: 'Piscis', glifo: '♓', elemento: 'Agua', modalidad: 'Mutable', inicio: '19/02', fin: '20/03', lectura: 'Imaginación fértil, empatía y mundo interior rico; en la tradición simbólica conecta con el arte y la intuición.' },
];

export const NOMBRE_MESES = MESES_ZODIACO.map((mes) => mes[0].toUpperCase() + mes.slice(1));

export function fichaMes(mes: string) {
  const indice = MESES_ZODIACO.findIndex((item) => item === mes);
  if (indice < 0) return null;
  const primero = SIGNOS[(indice + 9) % 12];
  const segundo = SIGNOS[(indice + 10) % 12];
  return { mes: NOMBRE_MESES[indice], primero, segundo, cambio: Number(segundo.inicio.slice(0, 2)) };
}

export function signoPorLongitud(grados: number) {
  return SIGNOS[Math.floor(((grados % 360 + 360) % 360) / 30)];
}

export function fechaGregoriana(fecha: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return null;
  const valor = new Date(fecha + 'T00:00:00Z');
  return Number.isFinite(valor.getTime()) && valor.toISOString().slice(0, 10) === fecha ? valor : null;
}
