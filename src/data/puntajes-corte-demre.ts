// Admisión 2026. Último matriculado = menor puntaje ponderado válido de la vía regular
// (VIA_INGRESO = 1), por código DEMRE. Se muestran las carreras con más primeras preferencias
// regulares por universidad. Si se repite el nombre de un programa, se conserva la sede
// con mayor demanda.
export const PAES_CUTS_YEAR = 2026;
export const DEMRE_URL = 'https://demre.cl/';
export const PAES_DATABASE_URL =
  'https://datosabiertos.mineduc.cl/pruebas-de-admision-a-la-educacion-superior/';
export const PAES_OFFER_URL =
  'https://acceso.mineduc.cl/wp-content/uploads/2026/10/oferta-202730-10-26_compressed-1.pdf';

export type PaesWeights = readonly [
  nem: number,
  ranking: number,
  lectora: number,
  m1: number,
  historia: number,
  ciencias: number,
  m2: number,
];

export interface CarreraPaes {
  codigo: string;
  nombre: string;
  sede: string;
  ultimoMatriculado: number;
  ponderaciones: PaesWeights;
}

export interface UniversidadPaes {
  slug: string;
  nombre: string;
  sigla: string;
  carreras: CarreraPaes[];
}

type CarreraRow = readonly [string, string, string, number, PaesWeights];
// prettier-ignore
const rows: readonly (readonly [string, string, string, readonly CarreraRow[]])[] = [
  ["universidad-de-chile", "Universidad de Chile", "U. de Chile", [
    ["11045", "Ingeniería y Ciencias - Plan Común", "Santiago", 832.4, [10, 25, 10, 20, 0, 15, 20]],
    ["11083", "Medicina", "Santiago", 930.4, [10, 20, 15, 20, 0, 35, 0]],
    ["11055", "Derecho", "Santiago", 851.2, [20, 20, 25, 10, 25, 0, 0]],
    ["11042", "Ingeniería Comercial", "Santiago", 829.6, [10, 20, 10, 35, 10, 10, 15]],
    ["11069", "Psicología", "Santiago", 865.55, [10, 30, 25, 20, 15, 15, 0]],
    ["11022", "Medicina Veterinaria", "Santiago", 770.95, [10, 20, 20, 35, 0, 15, 0]],
    ["11085", "Obstetricia y Puericultura", "Santiago", 725.75, [10, 20, 15, 20, 0, 35, 0]],
    ["11026", "Contador Auditor", "Santiago", 775.55, [10, 20, 10, 35, 10, 10, 15]],
    ["11037", "Química y Farmacia", "Santiago", 807.6, [10, 20, 10, 20, 0, 30, 10]],
    ["11086", "Tecnología Médica", "Santiago", 787.6, [10, 20, 15, 20, 0, 35, 0]],
  ]],
  ["pontificia-universidad-catolica-de-chile", "Pontificia Universidad Católica de Chile", "UC", [
    ["12039", "Ingeniería", "Santiago", 898.1, [20, 20, 10, 25, 0, 15, 10]],
    ["12058", "Medicina", "Santiago", 958.35, [20, 20, 15, 20, 0, 25, 0]],
    ["12014", "Ingeniería Comercial", "Santiago", 870.1, [20, 20, 10, 30, 10, 10, 10]],
    ["12021", "Derecho", "Santiago", 871.9, [20, 20, 25, 10, 25, 0, 0]],
    ["12017", "Psicología", "Santiago", 871.65, [25, 25, 10, 20, 20, 20, 0]],
    ["12055", "Química y Farmacia", "Santiago", 905.1, [20, 20, 10, 35, 0, 15, 0]],
    ["12004", "Arquitectura", "Santiago", 855.2, [20, 20, 15, 35, 10, 10, 0]],
    ["12057", "Enfermería", "Santiago", 831.25, [20, 25, 10, 20, 0, 25, 0]],
    ["12033", "Medicina Veterinaria", "Santiago", 826.8, [20, 20, 20, 25, 0, 15, 0]],
    ["12046", "Periodismo - Dirección Audiovisual - Publicidad", "Santiago", 816.3, [15, 25, 25, 20, 15, 0, 0]],
  ]],
  ["universidad-de-santiago-de-chile", "Universidad de Santiago de Chile", "USACH", [
    ["16003", "Ingeniería Civil Industrial", "Región Metropolitana", 805.9, [25, 25, 10, 15, 0, 10, 15]],
    ["16004", "Ingeniería Civil en Informática", "Región Metropolitana", 787.8, [25, 25, 15, 10, 0, 10, 15]],
    ["16035", "Ingeniería Comercial", "Región Metropolitana", 741.75, [10, 40, 10, 25, 10, 10, 5]],
    ["16091", "Medicina", "Región Metropolitana", 937.8, [10, 40, 15, 15, 0, 20, 0]],
    ["16060", "Psicología", "Región Metropolitana", 812.5, [10, 40, 25, 15, 10, 0, 0]],
    ["16007", "Ingeniería Civil en Minas", "Región Metropolitana", 784.3, [25, 25, 10, 15, 0, 10, 15]],
    ["16054", "Licenciatura en Ling. Aplic. a la Trad. Inglés - Japonés e Inglés Portug.", "Región Metropolitana", 770.7, [10, 40, 30, 10, 10, 0, 0]],
    ["16039", "Química y Farmacia", "Región Metropolitana", 862.3, [10, 40, 15, 20, 0, 15, 0]],
    ["16100", "Derecho", "Región Metropolitana", 775.3, [10, 40, 20, 10, 20, 0, 0]],
    ["16036", "Contador Público y Auditor (Diurno)", "Región Metropolitana", 709.05, [10, 40, 10, 25, 10, 10, 5]],
  ]],
  ["universidad-de-concepcion", "Universidad de Concepción", "UdeC", [
    ["13086", "Medicina", "Concepción", 952.15, [15, 25, 15, 35, 0, 10, 0]],
    ["13024", "Derecho", "Concepción", 803.9, [15, 25, 25, 25, 10, 0, 0]],
    ["13049", "Química y Farmacia", "Concepción", 875.2, [15, 25, 15, 30, 0, 15, 0]],
    ["13072", "Ingeniería Civil Industrial", "Concepción", 800.1, [20, 15, 15, 25, 0, 10, 15]],
    ["13067", "Psicología", "Concepción", 789.1, [15, 25, 20, 30, 0, 10, 0]],
    ["13088", "Obstetricia y Puericultura", "Concepción", 743.45, [15, 25, 20, 25, 0, 15, 0]],
    ["13011", "Medicina Veterinaria (Concepción)", "Concepción", 776.25, [15, 25, 15, 35, 0, 10, 0]],
    ["13087", "Enfermería (Concepción)", "Concepción", 755.55, [15, 25, 25, 25, 0, 10, 0]],
    ["13073", "Ingeniería Civil Informática", "Concepción", 804.75, [20, 15, 15, 25, 0, 10, 15]],
    ["13083", "Kinesiología", "Concepción", 735.85, [15, 25, 20, 25, 0, 15, 0]],
  ]],
  ["universidad-tecnica-federico-santa-maria", "Universidad Técnica Federico Santa María", "USM", [
    ["15360", "Ingeniería Civil Informática", "Campus Santiago San Joaquín", 820.05, [15, 20, 10, 35, 10, 10, 10]],
    ["15270", "Ingeniería Civil Industrial", "Campus Santiago Vitacura", 835.8, [15, 20, 10, 35, 10, 10, 10]],
    ["15271", "Ingeniería Comercial", "Campus Santiago Vitacura", 786.9, [15, 25, 10, 40, 10, 10, 0]],
    ["15312", "Ingeniería Civil de Minas", "Campus Santiago San Joaquín", 797.8, [15, 20, 10, 35, 10, 10, 10]],
    ["15330", "Ingeniería Civil Eléctrica", "Campus Santiago San Joaquín", 822.5, [15, 20, 10, 35, 10, 10, 10]],
    ["15340", "Ingeniería Civil Mecánica", "Campus Santiago San Joaquín", 822.6, [15, 20, 10, 35, 10, 10, 10]],
    ["15300", "Ingeniería Civil Plan Común", "Campus Santiago San Joaquín", 825.45, [15, 20, 10, 35, 10, 10, 10]],
    ["15311", "Ingeniería Civil", "Campus Santiago San Joaquín", 811.05, [15, 20, 10, 35, 10, 10, 10]],
    ["15180", "Arquitectura", "Campus Casa Central Valparaíso", 706.5, [15, 25, 10, 40, 10, 10, 0]],
    ["15220", "Ingeniería en Aviación Comercial", "Campus Santiago Vitacura", 710.6, [15, 20, 10, 35, 10, 10, 10]],
  ]],
  ["pontificia-universidad-catolica-de-valparaiso", "Pontificia Universidad Católica de Valparaíso", "PUCV", [
    ["14030", "Derecho", "Valparaíso", 776.9, [20, 20, 30, 20, 10, 10, 0]],
    ["14040", "Psicología", "Viña del Mar", 768.05, [20, 20, 25, 25, 10, 10, 0]],
    ["14063", "Ingeniería Civil Industrial", "Valparaíso", 788.0, [20, 20, 15, 30, 10, 10, 5]],
    ["14083", "Ingeniería Civil de Minas", "Valparaíso", 723.35, [20, 20, 15, 30, 10, 10, 5]],
    ["14002", "Arquitectura", "Viña del Mar", 729.7, [20, 20, 25, 25, 10, 10, 0]],
    ["14015", "Kinesiología", "Valparaíso", 691.85, [20, 20, 25, 25, 10, 10, 0]],
    ["14064", "Ingeniería Civil Informática", "Valparaíso", 725.6, [20, 20, 15, 30, 10, 10, 5]],
    ["14107", "Química y Farmacia", "Valparaíso", 800.6, [20, 20, 20, 30, 10, 10, 0]],
    ["14005", "Ingeniería Comercial", "Viña del Mar", 693.5, [20, 20, 15, 30, 10, 10, 5]],
    ["14082", "Tecnología Médica", "Valparaíso", 714.3, [20, 20, 20, 30, 10, 10, 0]],
  ]],
  ["universidad-adolfo-ibanez", "Universidad Adolfo Ibáñez", "UAI", [
    ["42001", "Ingeniería Comercial", "Santiago", 808.2, [10, 30, 10, 40, 10, 10, 0]],
    ["42002", "Ingeniería Civil (Plan Común) – 7 Carreras o Especialidades", "Santiago", 813.0, [10, 30, 10, 35, 10, 10, 5]],
    ["42003", "Derecho", "Santiago", 765.0, [10, 30, 40, 10, 10, 10, 0]],
    ["42201", "International Management", "Santiago", 889.0, [10, 30, 10, 40, 10, 10, 0]],
    ["42004", "Psicología", "Santiago", 739.65, [10, 30, 35, 15, 10, 10, 0]],
    ["42122", "Ingeniería Civil Industrial", "Viña del Mar", 761.05, [10, 30, 10, 35, 10, 10, 5]],
    ["42103", "Doble Grado Derecho + Ingeniería Comercial", "Santiago", 837.25, [10, 30, 25, 25, 10, 10, 0]],
    ["42011", "Bachillerato de Ingeniería Comercial", "Santiago", 767.1, [10, 30, 10, 40, 10, 10, 0]],
    ["42106", "Doble Título Arquitectura + Ingeniería Civil Industrial", "Santiago", 781.05, [10, 30, 10, 35, 10, 10, 5]],
    ["42022", "Ingeniería Civil (Plan Común) – 4 Carreras o Especialidades", "Viña del Mar", 700.05, [10, 30, 10, 35, 10, 10, 5]],
  ]],
  ["universidad-de-los-andes", "Universidad de los Andes", "UANDES", [
    ["43014", "Medicina", "Santiago", 943.75, [10, 15, 20, 35, 0, 20, 0]],
    ["43012", "Derecho", "Santiago", 759.5, [10, 15, 30, 20, 25, 0, 0]],
    ["43010", "Ingeniería Comercial", "Santiago", 763.1, [10, 25, 10, 40, 10, 10, 5]],
    ["43013", "Ingeniería Civil (Plan Común)", "Santiago", 764.85, [10, 25, 10, 40, 0, 10, 5]],
    ["43040", "International Business", "Santiago", 798.0, [10, 25, 10, 40, 10, 10, 5]],
    ["43025", "Psicología", "Santiago", 781.85, [20, 25, 20, 20, 15, 15, 0]],
    ["43001", "Bachillerato de Medicina", "Santiago", 905.55, [10, 15, 20, 35, 0, 20, 0]],
    ["43024", "Enfermería", "Santiago", 714.3, [20, 20, 20, 30, 0, 10, 0]],
    ["43018", "Odontología", "Santiago", 806.95, [20, 20, 15, 30, 0, 15, 0]],
    ["43037", "Marketing y Publicidad", "Santiago", 629.4, [10, 25, 40, 15, 10, 10, 0]],
  ]],
  ["universidad-diego-portales", "Universidad Diego Portales", "UDP", [
    ["38005", "Psicología", "Santiago", 772.15, [10, 20, 35, 25, 10, 10, 0]],
    ["38004", "Derecho", "Santiago", 772.5, [10, 20, 40, 20, 10, 10, 0]],
    ["38003", "Ingeniería Comercial", "Santiago", 702.45, [10, 35, 10, 35, 10, 10, 0]],
    ["38174", "Ingeniería Civil Industrial", "Santiago", 756.2, [10, 30, 10, 35, 10, 10, 5]],
    ["38175", "Ingeniería Civil en Informática y Telecomunicaciones", "Santiago", 748.7, [10, 30, 10, 35, 10, 10, 5]],
    ["38323", "Obstetricia y Neonatología", "Santiago", 731.95, [10, 20, 25, 35, 0, 10, 0]],
    ["38013", "Publicidad", "Santiago", 664.2, [10, 30, 40, 10, 10, 10, 0]],
    ["38006", "Contador Auditor-Contador Público", "Santiago", 675.85, [10, 35, 10, 35, 10, 10, 0]],
    ["38172", "Tecnología Médica", "Santiago", 730.65, [10, 20, 25, 35, 0, 10, 0]],
    ["38009", "Periodismo", "Santiago", 671.5, [10, 30, 40, 10, 10, 10, 0]],
  ]],
  ["universidad-andres-bello", "Universidad Andrés Bello", "UNAB", [
    ["41095", "Medicina", "Viña del Mar", 890.5, [10, 30, 15, 20, 0, 25, 0]],
    ["41058", "Química y Farmacia", "Santiago", 726.4, [20, 30, 10, 30, 0, 10, 0]],
    ["41015", "Psicología", "Santiago", 444.5, [10, 20, 40, 10, 20, 20, 0]],
    ["41026", "Medicina Veterinaria", "Santiago", 436.5, [20, 10, 10, 30, 0, 30, 0]],
    ["41009", "Kinesiología", "Santiago", 415.7, [10, 40, 20, 20, 0, 10, 0]],
    ["41032", "Enfermería (República)", "Santiago", 438.0, [10, 30, 20, 20, 0, 20, 0]],
    ["41217", "Ingeniería en Negocios Internacionales", "Santiago", 472.5, [10, 40, 10, 30, 10, 10, 0]],
    ["41060", "Odontología", "Santiago", 475.75, [10, 40, 10, 15, 0, 25, 0]],
    ["41029", "Ingeniería en Administración de Empresas", "Santiago", 430.8, [10, 40, 10, 30, 10, 10, 0]],
    ["41046", "Ingeniería Civil Industrial (Antonio Varas)", "Santiago", 456.6, [20, 25, 10, 30, 0, 10, 5]],
  ]],
  ["universidad-del-desarrollo", "Universidad del Desarrollo", "UDD", [
    ["44019", "Medicina", "Santiago", 956.4, [20, 20, 10, 40, 0, 10, 0]],
    ["44008", "Ingeniería Comercial", "Santiago", 772.8, [10, 30, 10, 40, 10, 10, 0]],
    ["44007", "Diseño", "Santiago", 551.7, [25, 25, 20, 20, 10, 10, 0]],
    ["44006", "Derecho", "Santiago", 740.4, [10, 30, 40, 10, 10, 10, 0]],
    ["44005", "Publicidad y Marketing", "Santiago", 615.2, [25, 25, 30, 10, 10, 10, 0]],
    ["44023", "Psicología", "Santiago", 752.0, [25, 25, 20, 20, 10, 10, 0]],
    ["44031", "Ingeniería Civil Industrial", "Concepción", 502.05, [10, 25, 10, 40, 10, 10, 5]],
    ["44016", "Enfermería", "Santiago", 672.0, [25, 25, 20, 20, 10, 10, 0]],
    ["44001", "Arquitectura", "Santiago", 527.85, [10, 25, 25, 30, 10, 10, 0]],
    ["44051", "Ingeniería Civil en Biomedicina", "Santiago", 882.1, [10, 25, 10, 40, 10, 10, 5]],
  ]],
  ["universidad-austral-de-chile", "Universidad Austral de Chile", "UACh", [
    ["17013", "Medicina: Campo Clínico Valdivia", "Campus Isla Teja - Valdivia", 922.75, [10, 30, 15, 30, 0, 15, 0]],
    ["17014", "Medicina Veterinaria (Valdivia)", "Campus Isla Teja - Valdivia", 701.85, [15, 30, 10, 25, 0, 20, 0]],
    ["17082", "Derecho (Valdivia)", "Campus Isla Teja - Valdivia", 697.8, [10, 30, 30, 10, 20, 0, 0]],
    ["17826", "Psicología (Valdivia)", "Campus Isla Teja - Valdivia", 713.3, [20, 30, 20, 20, 10, 10, 0]],
    ["17034", "Química y Farmacia (Valdivia)", "Campus Isla Teja - Valdivia", 780.1, [15, 35, 15, 15, 0, 20, 0]],
    ["17009", "Ingeniería Comercial (Valdivia)", "Campus Isla Teja - Valdivia", 651.55, [20, 30, 15, 25, 10, 10, 0]],
    ["17822", "Ingeniería Civil Industrial (Valdivia)", "Campus Miraflores - Valdivia", 752.85, [10, 30, 10, 35, 0, 10, 5]],
    ["17088", "Psicología (Puerto Montt)", "Sede Puerto Montt", 632.6, [20, 30, 20, 20, 10, 10, 0]],
    ["17052", "Ingeniería Civil Industrial (Puerto Montt)", "Sede Puerto Montt", 644.2, [10, 30, 10, 35, 0, 10, 5]],
    ["17033", "Arquitectura (Valdivia)", "Campus Isla Teja - Valdivia", 633.85, [20, 20, 15, 35, 10, 10, 0]],
  ]],
  ["universidad-de-talca", "Universidad de Talca", "U. de Talca", [
    ["34020", "Medicina", "Talca", 914.5, [20, 30, 10, 25, 0, 15, 0]],
    ["34051", "Derecho", "Talca", 748.3, [20, 30, 25, 10, 15, 0, 0]],
    ["34041", "Psicología", "Talca", 705.7, [20, 30, 20, 20, 10, 10, 0]],
    ["34105", "Química y Farmacia", "Talca", 814.6, [20, 30, 10, 25, 0, 15, 0]],
    ["34018", "Ingeniería Comercial", "Talca", 662.1, [20, 30, 10, 30, 10, 10, 0]],
    ["34003", "Agronomía", "Talca", 658.0, [20, 30, 10, 30, 0, 10, 0]],
    ["34104", "Ingeniería Civil Industrial", "Talca", 789.3, [20, 30, 10, 20, 0, 10, 10]],
    ["34023", "Odontología", "Talca", 807.25, [20, 30, 15, 20, 0, 15, 0]],
    ["34021", "Obstetricia y Puericultura", "Talca", 720.1, [20, 30, 10, 25, 0, 15, 0]],
    ["34101", "Terapia Ocupacional", "Talca", 704.45, [20, 30, 15, 25, 10, 10, 0]],
  ]],
  ["universidad-de-valparaiso", "Universidad de Valparaíso", "UV", [
    ["19040", "Medicina", "Casa Central", 919.3, [10, 30, 20, 20, 0, 20, 0]],
    ["19041", "Enfermería", "Casa Central", 717.4, [15, 25, 20, 20, 0, 20, 0]],
    ["19047", "Obstetricia y Puericultura", "Casa Central", 689.7, [10, 20, 30, 20, 0, 20, 0]],
    ["19045", "Psicología", "Casa Central", 707.9, [10, 30, 30, 20, 10, 0, 0]],
    ["19030", "Derecho", "Casa Central", 713.0, [10, 25, 25, 25, 15, 15, 0]],
    ["19090", "Química y Farmacia", "Casa Central", 825.6, [10, 45, 15, 20, 0, 10, 0]],
    ["19050", "Odontología", "Casa Central", 767.45, [25, 25, 20, 20, 0, 10, 0]],
    ["19088", "Ingeniería en Negocios Internacionales", "Casa Central", 627.0, [10, 30, 20, 30, 10, 10, 0]],
    ["19043", "Kinesiología", "Casa Central", 627.05, [10, 20, 25, 20, 0, 25, 0]],
    ["19060", "Ingeniería Comercial", "Casa Central", 602.5, [10, 40, 20, 20, 10, 10, 0]],
  ]],
  ["universidad-catolica-del-norte", "Universidad Católica del Norte", "UCN", [
    ["18087", "Medicina", "Campus Guayacán Coquimbo", 896.15, [10, 20, 25, 25, 0, 20, 0]],
    ["18062", "Ingeniería Civil Industrial", "Casa Central Antofagasta", 738.1, [10, 25, 15, 35, 10, 10, 5]],
    ["18072", "Ingeniería Civil de Minas", "Casa Central Antofagasta", 717.95, [15, 20, 15, 35, 10, 10, 5]],
    ["18061", "Psicología", "Casa Central Antofagasta", 705.45, [20, 30, 25, 15, 10, 10, 0]],
    ["18083", "Derecho", "Campus Guayacán Coquimbo", 734.45, [15, 25, 40, 10, 10, 0, 0]],
    ["18084", "Ingeniería Comercial", "Campus Guayacán Coquimbo", 678.5, [15, 30, 15, 30, 10, 10, 0]],
    ["18092", "Ingeniería Civil en Computación e Informática", "Campus Guayacán Coquimbo", 683.85, [15, 25, 15, 30, 10, 10, 5]],
    ["18063", "Química y Farmacia", "Casa Central Antofagasta", 718.15, [20, 20, 20, 25, 0, 15, 0]],
    ["18069", "Ingeniería Civil Metalúrgica", "Casa Central Antofagasta", 682.75, [10, 25, 10, 40, 10, 10, 5]],
    ["18040", "Arquitectura", "Casa Central Antofagasta", 608.25, [20, 25, 20, 25, 10, 10, 0]],
  ]],
  ["universidad-de-la-frontera", "Universidad de La Frontera", "UFRO", [
    ["30026", "Medicina", "Temuco", 917.2, [10, 30, 15, 25, 0, 20, 0]],
    ["30032", "Obstetricia y Puericultura", "Temuco", 699.45, [10, 30, 15, 25, 0, 20, 0]],
    ["30064", "Psicología", "Temuco", 732.5, [10, 40, 20, 20, 10, 10, 0]],
    ["30020", "Enfermería", "Temuco", 728.25, [10, 30, 15, 25, 0, 20, 0]],
    ["30013", "Ingeniería Civil Industrial", "Temuco", 709.0, [10, 40, 10, 20, 0, 10, 10]],
    ["30024", "Química y Farmacia", "Temuco", 831.3, [10, 30, 15, 25, 0, 20, 0]],
    ["30023", "Kinesiología", "Temuco", 686.0, [10, 30, 15, 25, 0, 20, 0]],
    ["30033", "Odontología", "Temuco", 760.6, [10, 40, 20, 20, 0, 10, 0]],
    ["30085", "Ingeniería Comercial", "Temuco", 678.2, [10, 30, 20, 30, 10, 10, 0]],
    ["30035", "Tecnología Médica", "Temuco", 733.2, [10, 30, 15, 25, 0, 20, 0]],
  ]],
  ["universidad-del-bio-bio", "Universidad del Bío-Bío", "UBB", [
    ["29065", "Medicina", "Chillán", 900.35, [15, 25, 15, 25, 0, 20, 0]],
    ["29067", "Psicología", "Chillán", 724.55, [20, 20, 25, 25, 10, 10, 0]],
    ["29052", "Enfermería", "Chillán", 664.45, [10, 20, 25, 15, 0, 30, 0]],
    ["29061", "Química y Farmacia", "Chillán", 809.2, [20, 20, 15, 30, 0, 15, 0]],
    ["29020", "Ingeniería Civil Industrial", "Concepción", 756.95, [10, 45, 10, 15, 10, 10, 10]],
    ["29057", "Ingeniería Civil en Informática", "Chillán", 721.6, [10, 40, 15, 15, 10, 10, 10]],
    ["29001", "Arquitectura", "Concepción", 709.7, [10, 40, 20, 20, 10, 10, 0]],
    ["29059", "Ingeniería Comercial", "Chillán", 668.6, [20, 30, 15, 25, 10, 10, 0]],
    ["29029", "Ingeniería Civil Eléctrica", "Concepción", 711.65, [10, 45, 10, 15, 10, 10, 10]],
    ["29063", "Contador Público y Auditor", "Chillán", 709.8, [20, 40, 10, 20, 10, 10, 0]],
  ]],
  ["universidad-mayor", "Universidad Mayor", "U. Mayor", [
    ["39119", "Medicina Veterinaria", "Santiago", 656.85, [10, 20, 20, 35, 15, 15, 0]],
    ["39411", "Medicina", "Temuco", 873.5, [10, 20, 15, 25, 0, 30, 0]],
    ["39414", "Obstetricia y Puericultura", "Temuco", 692.0, [10, 30, 20, 20, 20, 20, 0]],
    ["39102", "Animación Digital", "Santiago", 647.4, [10, 20, 35, 25, 10, 10, 0]],
    ["39122", "Odontología", "Santiago", 738.1, [10, 20, 20, 40, 10, 10, 0]],
    ["39129", "Psicología", "Santiago", 651.9, [10, 10, 50, 20, 10, 10, 0]],
    ["39109", "Enfermería", "Santiago", 671.0, [10, 15, 35, 30, 10, 10, 0]],
    ["39117", "Kinesiología", "Santiago", 613.25, [10, 10, 20, 45, 15, 15, 0]],
    ["39112", "Ingeniería Civil en Computación e Informática", "Santiago", 595.4, [10, 10, 10, 55, 10, 10, 5]],
    ["39420", "Tecnología Médica", "Temuco", 682.05, [10, 20, 15, 30, 25, 25, 0]],
  ]],
];

export const UNIVERSIDADES_PAES: UniversidadPaes[] = rows.map(
  ([slug, nombre, sigla, carreras]) => ({
    slug,
    nombre,
    sigla,
    carreras: carreras.map(([codigo, nombre, sede, ultimoMatriculado, ponderaciones]) => ({
      codigo,
      nombre,
      sede,
      ultimoMatriculado,
      ponderaciones,
    })),
  }),
);
