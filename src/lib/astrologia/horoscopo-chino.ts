import { fechaGregoriana } from './zodiaco';

export const ANIMALES_CHINOS = [
  { slug: 'rata', nombre: 'Rata', lectura: 'En el folklore chino encarna la astucia, el buen ojo para detectar oportunidades y la capacidad de adaptarse rápido a cualquier escenario.' },
  { slug: 'buey', nombre: 'Buey', lectura: 'Emblema de constancia, trabajo bien hecho y temple sereno; prefiere construir bases sólidas sin buscar atajos.' },
  { slug: 'tigre', nombre: 'Tigre', lectura: 'Simboliza el coraje, la independencia y la energía decidida frente a desafíos que otros dudan en enfrentar.' },
  { slug: 'conejo', nombre: 'Conejo', lectura: 'Ligado a la calma, el tacto social y el buen criterio; valora los entornos armónicos y la resolución pacífica de conflictos.' },
  { slug: 'dragon', nombre: 'Dragón', lectura: 'Única criatura mítica del ciclo lunar: la tradición lo celebra como signo de vitalidad, carisma, ambición y auspicios favorables.' },
  { slug: 'serpiente', nombre: 'Serpiente', lectura: 'Figura clásica de sabiduría serena, observación fina y reserva; suele analizar a fondo antes de dar un paso.' },
  { slug: 'caballo', nombre: 'Caballo', lectura: 'Espíritu libre, vital y sociable que disfruta el movimiento, los proyectos dinámicos y la autonomía personal.' },
  { slug: 'cabra', nombre: 'Cabra', lectura: 'Tradicionalmente ligada a la sensibilidad artística, la empatía y el trabajo colaborativo en ambientes cercanos.' },
  { slug: 'mono', nombre: 'Mono', lectura: 'Ingenio rápido, humor agudo y creatividad para improvisar salidas cuando cambia el plan.' },
  { slug: 'gallo', nombre: 'Gallo', lectura: 'Directo, atento al orden y cumplidor; en la tradición lunar destaca por la franqueza y el gusto por la precisión.' },
  { slug: 'perro', nombre: 'Perro', lectura: 'Lealtad, sentido de justicia y vocación protectora hacia su familia, amistades y causas en las que cree.' },
  { slug: 'cerdo', nombre: 'Cerdo', lectura: 'Cierra el ciclo de doce años simbolizando hospitalidad, nobleza, entusiasmo y disfrute genuino de la vida cotidiana.' },
] as const;

export const ELEMENTOS_CHINOS = ['Madera', 'Fuego', 'Tierra', 'Metal', 'Agua'] as const;

// Primer día del primer mes lunar, tablas gregoriano-lunares del
// Hong Kong Observatory: https://www.hko.gov.hk/en/gts/time/conversion.htm
const INICIOS = [
  '02-20', '02-08', '01-28', '02-16', '02-05', '01-24', '02-13', '02-02', '01-23', '02-10', // 1920–29
  '01-30', '02-17', '02-06', '01-26', '02-14', '02-04', '01-24', '02-11', '01-31', '02-19',
  '02-08', '01-27', '02-15', '02-05', '01-25', '02-13', '02-02', '01-22', '02-10', '01-29',
  '02-17', '02-06', '01-27', '02-14', '02-03', '01-24', '02-12', '01-31', '02-18', '02-08',
  '01-28', '02-15', '02-05', '01-25', '02-13', '02-02', '01-21', '02-09', '01-30', '02-17',
  '02-06', '01-27', '02-15', '02-03', '01-23', '02-11', '01-31', '02-18', '02-07', '01-28',
  '02-16', '02-05', '01-25', '02-13', '02-02', '02-20', '02-09', '01-29', '02-17', '02-06',
  '01-27', '02-15', '02-04', '01-23', '02-10', '01-31', '02-19', '02-07', '01-28', '02-16',
  '02-05', '01-24', '02-12', '02-01', '01-22', '02-09', '01-29', '02-18', '02-07', '01-26', // 2000–09
  '02-14', '02-03', '01-23', '02-10', '01-31', '02-19', '02-08', '01-28', '02-16', '02-05',
  '01-25', '02-12', '02-01', '01-22', '02-10', '01-29', '02-17', '02-06', '01-26', '02-13',
  '02-03', '01-23', '02-11', '01-31', '02-19', '02-08',
];

export function fechaAnioNuevoChino(anio: number) {
  const dia = INICIOS[anio - 1920];
  return dia ? anio + '-' + dia : null;
}

export function signoChino(fecha: string) {
  const dia = fechaGregoriana(fecha);
  if (!dia) return null;
  const anio = dia.getUTCFullYear();
  const inicio = fechaAnioNuevoChino(anio);
  if (!inicio) return null;
  const anioLunar = fecha < inicio ? anio - 1 : anio;
  const contador = anioLunar - 1900; // Año de la Rata de Metal.
  return {
    anioLunar,
    animal: ANIMALES_CHINOS[contador % 12],
    elemento: ELEMENTOS_CHINOS[Math.floor((anioLunar - 4) % 10 / 2)],
  };
}
