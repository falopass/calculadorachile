import type { Ficha } from '@/app/tramites/_components/pagina';
import { GUIA_PRENATAL } from '@/data/semanas-embarazo';

export const SALUD = { href: '/salud', label: 'Salud' };
export const OMS = {
  label: 'OMS · Alimentación saludable',
  href: 'https://www.who.int/europe/news-room/fact-sheets/item/nutrition---maintaining-a-healthy-lifestyle',
};
const DATACION = {
  label: 'ACOG · Cálculo de fecha probable de parto',
  href: 'https://www.acog.org/clinical/clinical-guidance/committee-opinion/articles/2017/05/methods-for-estimating-the-due-date',
};
const MIFFLIN = {
  label: 'Mifflin–St Jeor · Ecuación de gasto en reposo',
  href: 'https://pubmed.ncbi.nlm.nih.gov/2305711/',
};
const LEY_ALCOHOL = {
  label: 'BCN · Ley 20.580',
  href: 'https://www.bcn.cl/leychile/navegar?idNorma=1037847',
};

export const FICHAS_SALUD = {
  embarazo: {
    path: '/salud/calculadora-embarazo',
    title: 'Calculadora de embarazo por semanas',
    description:
      'Estima semanas y días de gestación, trimestre y fecha probable de parto desde la última menstruación, concepción o ecografía.',
    fuentes: [GUIA_PRENATAL, DATACION],
  },
  parto: {
    path: '/salud/calculadora-fecha-parto',
    title: 'Calculadora de fecha probable de parto',
    description:
      'Calcula la fecha probable de parto con la regla de Naegele o con una fecha de concepción o ecografía.',
    fuentes: [GUIA_PRENATAL, DATACION],
  },
  fertilidad: {
    path: '/salud/calculadora-dias-fertiles',
    title: 'Calculadora de días fértiles y ovulación',
    description:
      'Estima la ovulación y la ventana fértil en ciclos regulares. No uses el calendario como método anticonceptivo.',
    fuentes: [
      GUIA_PRENATAL,
      {
        label: 'ASRM · Ventana fértil',
        href: 'https://integration.asrm.org/globalassets/_asrm/practice-guidance/practice-guidelines/pdf/optimizing_natural_fertility.pdf#page=3',
      },
    ],
  },
  deficit: {
    path: '/salud/calculadora-deficit-calorico',
    title: 'Calculadora de déficit calórico',
    description:
      'Estima el gasto energético de mantenimiento y simula cómo un déficit elegido cambia la ingesta diaria.',
    fuentes: [OMS, MIFFLIN],
  },
  macros: {
    path: '/salud/calculadora-calorias-macros',
    title: 'Calculadora de calorías y macronutrientes',
    description:
      'Obtén un ejemplo de calorías, proteínas, carbohidratos y grasas a partir del gasto energético estimado en adultos.',
    fuentes: [OMS, MIFFLIN],
  },
  peso: {
    path: '/salud/calculadora-peso-ideal',
    title: 'Calculadora de peso de referencia e IMC',
    description:
      'Consulta el rango de peso asociado al IMC adulto y las estimaciones históricas de Devine y Robinson.',
    fuentes: [
      OMS,
      {
        label: 'Robinson et al. · Peso de referencia',
        href: 'https://pubmed.ncbi.nlm.nih.gov/6869387/',
      },
      {
        label: 'Origen de la fórmula de Devine',
        href: 'https://pubmed.ncbi.nlm.nih.gov/10981254/',
      },
    ],
  },
  sueno: {
    path: '/salud/calculadora-ciclos-sueno',
    title: 'Calculadora de ciclos de sueño',
    description:
      'Explora a qué hora acostarte o levantarte usando ciclos aproximados de 90 minutos y 15 minutos para conciliar el sueño.',
    fuentes: [
      { label: 'OMS · Salud mental', href: 'https://www.who.int/health-topics/mental-health' },
      {
        label: 'NIH · Fases y ciclos de sueño',
        href: 'https://www.nhlbi.nih.gov/health/sleep/stages-of-sleep',
      },
    ],
  },
  alcohol: {
    path: '/salud/calculadora-alcoholemia-chile',
    title: 'Calculadora de alcoholemia en Chile',
    description:
      'Estima la alcoholemia teórica (Widmark) frente a la Ley Tolerancia Cero (0,3 g/L) y la Ley Emilia (0,8 g/L). La única cifra segura para manejar es 0.',
    fuentes: [
      LEY_ALCOHOL,
      { label: 'BCN · Ley Emilia', href: 'https://www.bcn.cl/leychile/navegar?idNorma=1066775' },
      {
        label: 'BCN · Artículo 111 de la Ley de Tránsito',
        href: 'https://www.bcn.cl/leychile/navegar?i=1007469',
      },
      {
        label: 'Widmark · Método e incertidumbre',
        href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4361698/',
      },
    ],
  },
  mascota: {
    path: '/salud/edad-perro-gato',
    title: 'Edad de perros y gatos en años humanos',
    description:
      'Compara la edad de tu mascota con una equivalencia humana y revisa cómo influye el tamaño en la estimación canina.',
    fuentes: [
      {
        label: 'MINSAL · Tenencia responsable de mascotas',
        href: 'https://www.minsal.cl/tenencia-responsable-de-mascotas-y-salud/',
      },
      {
        label: 'UC San Diego · Estudio de edad canina',
        href: 'https://idekerlab.ucsd.edu/wp-content/uploads/2020/07/Wang_CellSystems2020.pdf#page=6',
      },
      {
        label: 'AVMA · Equivalencias de edad felina',
        href: 'https://ebusiness.avma.org/files/productdownloads/petsagefaster.pdf',
      },
      {
        label: 'AKC · Edad canina y tamaño',
        href: 'https://www.akc.org/expert-advice/lifestyle/how-to-calculate-dog-years-to-human-years/',
      },
    ],
  },
} satisfies Record<string, Pick<Ficha, 'path' | 'title' | 'description' | 'fuentes'>>;

export type HerramientaSalud = keyof typeof FICHAS_SALUD;
