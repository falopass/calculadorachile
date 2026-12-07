import { COMUNAS_POSTALES } from './codigos-postales-chile';

export const PRT_URL = 'https://www.prt.cl/';
export const PRT_DIRECTORIO_URL = 'https://www.prt.cl/Paginas/TarifasyHorariosPRT.aspx';

type PlantRow = readonly [
  codigo: string,
  concesionaria: string,
  direccion: string | null,
  clase: 'A' | 'B' | 'A y B',
  laborable: string,
  sabado: string,
  fuente?: string,
  nota?: string,
];

// Listado nacional del MTT (agosto de 2026) y puntos complementarios corroborados
// con el registro de códigos PRT y fuentes del operador o la autoridad local.
// prettier-ignore
const rows: readonly (readonly [slug: string, plantas: readonly PlantRow[]])[] = [
  ["aisen", [
    ["AB1104", "SOREDE LTDA.", "Avda. Pangal Nº1077", "A y B", "9:00 a 17:00", "9:00 a 14:00"],
  ]],
  ["alto-hospicio", [
    ["AB0110", "A. DENHAM Y CÍA. LTDA.", "Santa Rosa de Huara N°4270", "A y B", "9:00 a 17:00", "9:00 a 14:00"],
    ["AB0106", "M&M SERV. Y CONSTRUC. LTDA.", "Santa Rosa de Molle N°4022", "A y B", "9:00 a 17:00", "9:00 a 14:00"],
  ]],
  ["ancud", [
    ["AB1021", "INSPECTORATE LTDA.", "Pupelde S/N", "A y B", "8:30 a 17:00", "8:30 a 14:00"],
  ]],
  ["angol", [
    ["AB0998", "Applus Revisiones Técnicas de Chile S.A.", "Bernardo O’Higgins N°2194", "A y B", "", "", "https://www.prt.cl/Paginas/ReservaHora.aspx", "Confirma horario y disponibilidad en el sistema de reserva."],
  ]],
  ["antofagasta", [
    ["AB0220", "A. DENHAM Y CÍA. LTDA.", "Pedro Aguirre Cerda Nº7939", "A y B", "8:30 a 17:00", "8:30 a 16:30"],
    ["AB0224", "ORMAZABAL E HIJOS LTDA.", "Avda. Industrial Nº7200", "A y B", "8:30 a 17:00", "8:30 a 16:30"],
    ["AB0222", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Héroes de la Concepción Nº14250, La Chimba", "A y B", "8:30 a 16:30", "8:30 a 16:30"],
  ]],
  ["arica", [
    ["AB1505", "MIVAL ARICA SPA.", "Avda. Argentina Nº2759", "A y B", "08:30 a 13:00 y 15:00 a 18:30", "9:00 a 14:00"],
    ["B-1506", "MIVAL ARICA SPA.", "Avda. Alejandro Azola N°2405", "B", "08:30 a 13:00 y 15:00 a 18:30", "9:00 a 14:00"],
    ["AB1507", "SYSTECH CHILE LTDA.", "Calle 3 Norte Nº130, Parque Industrial Puerta de América", "A y B", "08:30 a 17:30", "8:00 a 13:00"],
    ["B-1508", "SYSTECH CHILE LTDA.", "Avda. Argentina Nº3229", "B", "08:30 a 17:30", "8:00 a 13:00"],
  ]],
  ["calama", [
    ["AB0221", "A. DENHAM Y CÍA. LTDA.", "Camino Chiu-Chiu N°446", "A y B", "8:30 a 17:00", "8:30 a 16:30"],
    ["AB0223", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Francisco Martinic S/Nº, Barrio Industrial", "A y B", "8:00 a 19:00 (L-J) y 8:00 a 18:00 (V)", "8:00 - 16:30"],
  ]],
  ["calera", [
    ["B-0532", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Santa Rosa Nº520", "B", "8:00 a 20:00 (l-j) y 8:00 a 19:00 (v)", "7:00 - 16:00"],
  ]],
  ["canete", [
    ["AB0804", "PRESTOTEC LTDA.", "Camino a Curanilahue Nº 1980", "A y B", "8:00 a 13:00 y 14:00 a 17:00", "8:00 a 13:00"],
  ]],
  ["casablanca", [
    ["AB0541", "SYSTECH CHILE LTDA.", "Camino a Tapihue N° 164", "A y B", "08:00 a 17:00", "7:30 a 16:30"],
  ]],
  ["castro", [
    ["AB1098M", "TÜV RHEINLAND ANDINO S.A.", "Galvarino Riveros Nº1712", "A y B", "8:30 a 13:00 y 15:00 a 18:00", "", "https://www.camara.cl/verDoc.aspx?prmID=364758&prmTIPO=DOCUMENTO_COMISION", "Atención fuera de planta; confirma los días de operación."],
  ]],
  ["cauquenes", [
    ["AB0725", "REVISIONES MAULE LTDA.", "Camino a Parral Nº2855", "A y B", "8:00 a 17:00", "8:00 a 16:00"],
  ]],
  ["cerrillos", [
    ["A-1303", "REVISIONES TÉCNICAS UVT S.A.", "Caletera General Velásquez Nº7319", "A", "07:30 a 17:30", "08:00 a 16:00"],
    ["B-1353", "SGS CHILE LTDA.", "Vista Alegre N°2253", "B", "08:00 a 17:00", "07:30 a 16:30"],
  ]],
  ["chanaral", [
    ["AB0304", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Panamericana Norte Nº561, Barrio Industrial", "A y B", "9:00 a 18:00", "9:00 a 14:00"],
  ]],
  ["chillan", [
    ["AB1603", "TÜV RHEINLAND ANDINO S.A.", "Av. O'Higgins N°2774( Chillán 2)", "A y B", "7:00 a 17:00", "7:30 a 13:30"],
    ["AB1601", "DEKRA REVISIÓN TÉCNICA SpA", "Lote A2, Camino a Huape N°2431", "A y B", "8:00 a 17:00", "8:00 a 13:00"],
  ]],
  ["chonchi", [
    ["AB1097", "Inversiones Verosur SpA", "Taller Constructora San Francisco, calle Sargento Candelaria interior", "A y B", "", "", "https://municipalidadchonchi.cl/web/aumenta-atencion-mensual-de-planta-de-revision-tecnica-movil-en-chonchi/", "Punto referencial de la planta móvil. Confirma la ubicación y el calendario del mes con el municipio."],
  ]],
  ["colina", [
    ["B-1341", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Av. Eduardo Frei Montalva con Camino Antiguo Coquimbo (acceso por Ruta 5 Norte - Salida La Montaña)", "B", "08:00 a 17:00", "07:00 a 16:00"],
  ]],
  ["concepcion", [
    ["AB0801", "PRESTOTEC LTDA.", "Avenida Paicaví Nº3275", "A y B", "7:15 a 16:00", "8:15 a 13:15"],
    ["AB0830", "TÜV RHEINLAND ANDINO S.A.", "Avda. General Bonilla Nº2010", "A y B", "8:00 a 20:00", "8:30 a 16:30"],
  ]],
  ["concon", [
    ["B-0544", "REVISIONES TÉCNICAS ACONCAGUA SPA", "Avda. El Parque Nº 470", "B", "8:00 a 18:00", "8:00 a 17:00"],
  ]],
  ["constitucion", [
    ["AB0728", "SYSTECH CHILE LTDA.", "Camino Constitución a Chanco s/Nº; Ruta M-50", "A y B", "9:00 a 17:00", "7:30 a 14:00"],
  ]],
  ["copiapo", [
    ["AB0314", "REVISIONES TÉCNICAS RÍO SAN PEDRO", "Ramón Freire N°516", "A y B", "7:30 a 18:00", "8:30 a 14:00"],
    ["AB0316", "REVISIONES TÉCNICAS OVALLE LTDA.", "Avda. Copayapu N°3508", "A y B", "08:30 a 17:00", "08:00 a 13:00"],
  ]],
  ["coquimbo", [
    ["AB0412", "REVISIONES GUAYACÁN LTDA.", "Avda. La Cantera Nº1351", "A y B", "8:30 a 17:00", "8:00 a 16:00"],
    ["AB0414", "ECA CONTROL Y ASESORAMIENTO S.A.", "Ruta 5 ,Nº2590, sector El Panul", "A y B", "9:00 a 17:00", "9:00 a 17:00"],
  ]],
  ["coronel", [
    ["AB0829", "DEKRA REVISIÓN TÉCNICA SPA", "Avda. Golfo de Arauco N°3643", "A y B", "8:00 a 17:00", "8:00 a 13:00"],
  ]],
  ["coyhaique", [
    ["AB1103", "SOREDE LTDA.", "Camino a Balmaceda Km 2", "A y B", "8:30 a 13:30 y 14:00 a 17:00", "9:00 a 14:00"],
  ]],
  ["curanilahue", [
    ["AB0899", "Prestotec Ltda.", "Parque Industrial N°10", "A y B", "", "08:00 a 14:00", "https://www.prestotec.cl/about.html", "Horario de lunes a viernes según el día; consulta con la concesionaria."],
  ]],
  ["curico", [
    ["AB0726", "SYSTECH CHILE LTDA.", "Los Vidales N°2221, Sector Rauquén", "A y B", "8:00 a 17:00", "7:30 a 14:00"],
  ]],
  ["hualpen", [
    ["AB0835", "APPLUS REVISIONES TÉCNICAS CHILE S.A.", "Camino a Hualpen S/N; Fundo Hualpen , Peñuelas Lote A.", "A y B", "8:00 a 17:00", "8:00 a 13:00"],
  ]],
  ["huechuraba", [
    ["B-1337", "TÜV RHEINLAND ANDINO S.A.", "Avda. Santa Clara Nº523", "B", "07:30 a 16:30", "07:30 a 16:30"],
    ["B-1342", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Avda. Américo Vespucio Nº191-199", "B", "07:00 a 20:00", "07:00 a 16:00"],
  ]],
  ["illapel", [
    ["AB0413", "REVISIONES GUAYACÁN LTDA.", "Felipe Ñiguez Nº50", "A y B", "8:30 a 13:00 y 14:00 a 17:30", "8:30 a 16:30"],
  ]],
  ["independencia", [
    ["B-1355", "DEKRA REVISIÓN TÉCNICA SPA", "Catorce de La Fama N°2850", "B", "08:00 a 17:00", "07:00 a 16:00"],
  ]],
  ["iquique", [
    ["B-0109", "A. DENHAM Y CÍA. LTDA.", "Avda. Circunvalación Nº750", "B", "9:00 a 17:00", "8:30 a 13:30"],
    ["B-0107", "ALGORITMOS Y MEDICIONES AMBIENTALES", "Vía 9, Km 10, Bajo Molle", "B", "9:00 a 17:00", "9:00 a 14:00"],
    ["AB0105", "M&M SERV. Y CONSTRUC. LTDA.", "Bajo Molles, Vía 4, Sitio 8 Manzana M, Lote A2", "A y B", "9:00 a 17:00", "9:00 a 14:00"],
  ]],
  ["isla-de-pascua", [
    ["AB0510", "CARLOS EDMONDS P.", "Hotumatua S/Nº", "A y B", "9:00 a 17:00", "8:30 a 13:30"],
  ]],
  ["la-florida", [
    ["B-1338", "TÜV RHEINLAND ANDINO S.A.", "Avda. Vicuña Mackenna Nº7955", "B", "08:00 a 17:00", "07:30 a 16:30"],
    ["B-1343", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Avda. Tobalaba Nº7609, Lote 3", "B", "07:00 a 20:00", "07:00 a 16:00"],
    ["B-1346", "REVISIONES TÉCNICAS UVT S.A.", "Avda. La Florida Nº11573", "B", "08:30 a 17:30", "08:00 a 17:00"],
  ]],
  ["la-ligua", [
    ["AB0529", "CRISTIAN ROMERO Y CIA. LTDA.", "Parcela 22 B, Ruta E-35", "A y B", "8:00 a 18:00", "8:30 a 13:30"],
  ]],
  ["la-pintana", [
    ["A-1302", "APPLUS CHILE S.A.", "Avda. Gabriela Nº02891", "A", "08:00 a 16:00", "07:30 a 15:30"],
    ["B-1329", "TÜV RHEINLAND ANDINO S.A.", "Avda. Gabriela Nº03470", "B", "07:30 a 16:30", "07:30 a 16:30"],
    ["B-1327", "CHILENA DE REVISIONES TÉCNICAS LTDA.", "Lo Blanco Nº1789", "B", "07:00 a 21:00", "07:00 a 16:00"],
  ]],
  ["la-reina", [
    ["B-1345", "REVISIONES TÉCNICAS UVT S.A.", "Alcalde Fernando Castillo Velasco N° 8712", "B", "08:30 a 17:30", "08:30 a 17:30"],
    ["B-1354", "DEKRA REVISIÓN TÉCNICA SPA", "Los Hilanderos N°8500", "B", "08:00 a 17:00", "07:00 a 16:00"],
  ]],
  ["la-serena", [
    ["AB0410", "REVISIONES TÉCNICAS OVALLE LTDA.", "Avda. Colo Colo Nº4360, La Serena", "A y B", "8:30 a 17:00", "8:00 a 16:00"],
    ["B-0415", "ECA CONTROL Y ASESORAMIENTO S.A.", "Camino El Islón Ruta D-30, Fundo El Olivar", "B", "9:00 a 17:00", "9:00 a 17:00"],
  ]],
  ["la-union", [
    ["AB1404", "REVISIONES LOS LAGOS LTDA.", "Ruta 210, Km 4", "A y B", "8:00 a 17:00", "7:30 a 15:30"],
  ]],
  ["lampa", [
    ["AB-1308", "SYSTECH CHILE LTDA.", "El Otoño N°501", "A y B", "09:00 a 18:00", "08:00 a 13:00"],
  ]],
  ["lautaro", [
    ["AB0917", "INVERSIONES VEROSUR SPA", "Las Industrias , Lote C2", "A y B", "8:00 a 17:00", "8:00 a 13:00"],
  ]],
  ["licanten", [
    ["AB0731", "CHILENA DE REVISIONES TÉCNICAS LTDA.", "Calle Departamental s/n", "A y B", "9:00 a 18:00", "9:00 a 18:00"],
  ]],
  ["linares", [
    ["AB0724", "REVISIONES MAULE LTDA.", "Avda. Aníbal León Bustos Nº1165, Lote 2", "A y B", "8:30 a 17:30", "8:00 a 16:00"],
    ["AB0730", "CHILENA DE REVISIONES TÉCNICAS LTDA.", "Av. Circunvalación Norte s/n", "A y B", "9:00 a 18:00", "9:00 a 18:00"],
  ]],
  ["litueche", [
    ["AB0618", "CHILENA DE REVISIONES TÉCNICAS LTDA.", "Ruta I-80-GT Lote D Los Arrayanes", "A y B", "9:00 a 18:00", "9:00 a 15:00"],
  ]],
  ["los-andes", [
    ["AB0537", "MOODY INTERNATIONAL HOLDINGS CHILE LTDA.", "Calle San Rafael S/Nº, lote A", "A y B", "9:00 a 18:00", "8:00 a 17:00"],
  ]],
  ["los-angeles", [
    ["B-0821", "REVISIONES BÍO-BÍO LTDA.", "Balmaceda Nº399", "B", "8:00 a 17:00", "8:00 a 17:00"],
    ["AB0833", "SYSTECH CHILE LTDA.", "Avda. Las Industrias , Pedro Stark Troncoso N° 12790", "A y B", "8:00 a 17:00", "8:00 a 13:00"],
    ["AB0826", "ECA CONTROL Y ASESORAMIENTO S.A.", "Avda. Las Industrias Nº 705 Los Ángeles.", "A y B", "9:00 a 18:00", "9:00 a 18:00"],
  ]],
  ["lota", [
    ["AB0820", "REVISIONES BÍO-BÍO LTDA.", "Fernando Maira N°580", "A y B", "8:00 a 17:00", "8:00 a 17:00"],
  ]],
  ["macul", [
    ["B-1350", "SGS CHILE LTDA.", "Avda. Marathon N°3401", "B", "08:00 a 17:00", "07:30 a 16:30"],
  ]],
  ["maipu", [
    ["B-1344", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Camino a Melipilla 17600, Parcela 5, Fundo Santa Ana de Chena", "B", "07:00 a 20:00", "07:00 a 16:00"],
    ["B-1348", "REVISIONES TÉCNICAS UVT S.A.", "Caletera Américo Vespucio Nº2562", "B", "08:30 a 17:30", "07:30 a 16:30"],
  ]],
  ["melipilla", [
    ["AB-1307", "SYSTECH CHILE LTDA.", "Avda. Vicuña Mackenna N° 3276 (ex 3850)", "A y B", "09:00 a 18:00", "08:00 a 13:00"],
  ]],
  ["natales", [
    ["AB1207", "SERVIDEN Y CIA. LTDA.", "Huerto Familiar 27-B2 Costado línea sur", "A y B", "9:00 a 17:00", "9:00 a 14:00"],
  ]],
  ["osorno", [
    ["AB1002", "TÜV RHEINLAND ANDINO S.A.", "Avda. Alcalde Fuschlocher Nº1380", "A y B", "8:30 a 13:00 y 15:00 a 18:00", "8:30 a 14:00"],
    ["AB1026", "REVISIONES LOS LAGOS LTDA.", "Errázuriz Nº2149", "A y B", "8:30 a 17:00", "8:30 a 15:30"],
  ]],
  ["ovalle", [
    ["AB0411", "REVISIONES TÉCNICAS OVALLE LTDA.", "Los Industriales Nº265, Parque Industrial Limarí", "A y B", "8:30 a 17:00", "8:00 a 16:00"],
  ]],
  ["padre-las-casas", [
    ["AB0916", "INVERSIONES VEROSUR SPA", "Camino Huichahue N°2340, parcela 1", "A y B", "8:00 a 17:00", "8:00 a 13:00"],
  ]],
  ["paine", [
    ["AB-1311", "ALGORITMOS Y MEDICIONES AMBIENTALES", "Las Acacias, Huerto N°90, Manzana 960, Colonia Kennedy S/N", "A y B", "09:00 a 17:00", "07:30 a 15:30"],
  ]],
  ["panguipulli", [
    ["AB1402", "REVISIONES TÉCNICAS OVALLE LTDA.", "Kilómetro 2,5 Ruta 203, Camino a Lanco, Sector Fundo Palguin Hijuela 2", "A y B", "8:30 a 17:00", "8:00 a 16:00"],
  ]],
  ["parral", [
    ["AB0727", "SYSTECH CHILE LTDA.", "Calle 2 Sur Nº631 esquina Ignacio Carrera Pinto", "A y B", "8:00 a 17:00", "7:30 a 14:00"],
  ]],
  ["penalolen", [
    ["A-1304", "REVISIONES TÉCNICAS UVT S.A.", "Avda. Las Torres Nº6900", "A", "08:30 a 17:30", "08:00 a 16:00"],
    ["B-1326", "CHILENA DE REVISIONES TÉCNICAS LTDA.", "Av. Américo Vespucio N°4446", "B", "07:00 a 21:00", "07:00 a 16:00"],
    ["B-1349", "SGS CHILE LTDA.", "Manuel Carvallo Nº1144", "B", "08:00 a 17:00", "07:30 a 16:30"],
  ]],
  ["pozo-almonte", [
    ["B-0108", "ALGORITMOS Y MEDICIONES AMBIENTALES", "Sitio 5, Manzana A, Sector Industrial", "B", "9:00 a 17:00", "9:00 a 14:00"],
  ]],
  ["pudahuel", [
    ["B-1340", "TÜV RHEINLAND ANDINO S.A.", "Avda. Américo Vespucio Nº1393", "B", "08:00 a 17:00", "07:30 a 16:30"],
    ["A-1315", "DEKRA REVISIÓN TÉCNICA SPA", "Los Alerces N° 10020", "A", "08:00 a 17:30", "07:30 a 15:30"],
  ]],
  ["puente-alto", [
    ["B-1332", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Av. Eyzaguirre N°3709", "B", "08:00 a 17:00", "07:00 a 16:00"],
    ["B-1333", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Avda. Sta. Rosa Nº685", "B", "07:00 a 20:00", "07:00 a 16:00"],
  ]],
  ["puerto-montt", [
    ["AB1020", "INSPECTORATE LTDA.", "Avda. Gabriela Mistral s/Nº, Sector Alerce", "A y B", "8:00 a 17:30", "8:30 a 14:00"],
    ["AB1025", "REVISIONES LOS LAGOS LTDA.", "Ruta 5 Sur Nº552, Sector Urbano", "A y B", "8:00 a 17:00", "7:30 a 13:00"],
    ["AB01029", "INVERSIONES VEROSUR SPA", "Camino a Tepual KM. 4.5, Sector Lagunitas", "A y B", "08:00 a 17:00", "08:00 a 13:00"],
  ]],
  ["puerto-varas", [
    ["B-1022", "INSPECTORATE LTDA.", "Loteo San Juan, Sector B Línea Vieja, Sector, Parcela 3", "B", "8:30 a 17:00", "8:30 a 14:00"],
  ]],
  ["punta-arenas", [
    ["AB1205", "REVISIONES TÉCNICAS DAVISON LTDA.", "Avda. Bulnes Nº04506", "A y B", "8:30 a 16:30", "9:00 a 13:00"],
    ["AB1206", "SERVIDEN Y CIA. LTDA.", "Carlos Condell Nº 01186", "A y B", "9:00 a 17:00", "9:00 a 14:00"],
  ]],
  ["quellon", [
    ["AB01030", "INVERSIONES VEROSUR SPA", "Quellón Viejo ; Lote A-7, ruta W-912", "A y B", "08:00 a 17:00", "08:00 a 13:00"],
  ]],
  ["quilicura", [
    ["A-1301", "APPLUS CHILE S.A.", "Galvarino Nº9430", "A", "07:45 a 16:45", "07:30 a 15:30"],
    ["B-1328", "TÜV RHEINLAND ANDINO S.A.", "Cañaveral Nº500, Parque Industrial Buenaventura", "B", "07:30 a 16:30", "07:30 a 16:30"],
    ["B-1331", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Presidente Eduardo Frei Montalva Nº9500", "B", "07:00 a 17:00", "07:00 a 16:00"],
    ["B-1325", "CHILENA DE REVISIONES TÉCNICAS LTDA.", "Carmen Gloria Quintana N°96", "B", "07:00 a 21:00", "07:00 a 16:00"],
  ]],
  ["quillota", [
    ["AB0543", "REVISIONES TÉCNICAS ACONCAGUA SPA", "Avenida Alberdi N° 1147", "A y B", "8:00 a 18:00", "8:00 a 17:00"],
  ]],
  ["quilpue", [
    ["AB0531", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Avda. del Trabajador Nº 627", "A y B", "7:00 a 19:30 (l-j) y 7:00 a 18:30 (v)", "7:00 a 16:00"],
  ]],
  ["quinta-normal", [
    ["B-1334", "APPLUS CHILE S.A.", "Avda. Carrascal Nº5720", "B", "08:00 a 17:00", "08:00 a 17:00"],
  ]],
  ["quintero", [
    ["B0545", "REVISIONES KING LTDA.", "Avda. El Parque N°1571, lote 51- Sector Loncura", "B", "8:30 a 17:30", "8:00 a 13:00"],
  ]],
  ["quirihue", [
    ["AB1602", "DEKRA REVISIÓN TÉCNICA SpA", "Camino a Cobquecura Km. 1,4", "A y B", "8:00 a 17:00", "8:00 a 13:00"],
  ]],
  ["rancagua", [
    ["AB0610", "SYSTECH CHILE LTDA.", "Salvador Allende Gossen Nº273", "A y B", "8:00 a 17:00", "8:00 a 14:00"],
    ["B-0614", "ROCCO TIFFOU SPA", "Salvador Allende Gossen Nº2581", "B", "8:30 a 17:30", "8:00 a 17:00"],
    ["AB0616", "CHILENA DE REVISIONES TÉCNICAS LTDA.", "Punta de Sol Nº610", "A y B", "9:00 a 18:00", "9:00 a 15:00"],
    ["B-0617", "CHILENA DE REVISIONES TÉCNICAS LTDA.", "Manuel Montt Nº1820", "B", "9:00 a 18:00", "9:00 a 15:00"],
  ]],
  ["recoleta", [
    ["B-1339", "TÜV RHEINLAND ANDINO S.A.", "Avda. Einstein Nº1010", "B", "08:00 a 17:00", "07:30 a 16:30"],
  ]],
  ["renca", [
    ["A-1306", "REVISIONES TÉCNICAS MIVAL ARICA SPA", "Montevideo N°2168", "A", "09:00 a 17:00", "08:00 a 16:00"],
    ["A-1317", "DEKRA REVISIÓN TÉCNICA SPA", "Carlota GuzmanN°1100", "A", "08:00 a 17:30", "07:30 a 15:30"],
    ["A-1310", "ALGORITMOS Y MEDICIONES AMBIENTALES", "José Miguel Infante N°8734", "A", "09:00 a 17:00", "07:30 a 15:30"],
  ]],
  ["rengo", [
    ["AB0613", "INSPECTORATE LTDA.", "Camino Público Rengo – Malloa, Ruta H-60, Nº57", "A y B", "9:00 a 18:00", "9:00 a 18:00"],
  ]],
  ["san-antonio", [
    ["AB0535", "APPLUS REVISIONES TÉCNICAS CHILE S.A.", "Los Molles Nº387", "A y B", "8:00 a 17:00", "8:00 a 17:00"],
    ["AB0539", "CHILENA DE REVISIONES TÉCNICAS LTDA.", "Los Eucaliptos Nº150", "A y B", "9:00 a 18:00", "9:00 a 18:00"],
  ]],
  ["san-bernardo", [
    ["A-1305", "REVISIONES TÉCNICAS MIVAL ARICA SPA", "Camino Los Pinos N°3105", "A", "09:00 a 17:00", "08:00 a 16:00"],
    ["A-1316", "DEKRA REVISIÓN TÉCNICA SPA", "Santa Margarita N°1775", "A", "08:00 a 17:30", "07:30 a 15:30"],
  ]],
  ["san-carlos", [
    ["AB0825", "ECA CONTROL Y ASESORAMIENTO S.A.", "Camino San Agustín Nº1300", "A y B", "9:00 a 18:00", "9:00 a 18:00"],
  ]],
  ["san-felipe", [
    ["AB0526", "CENTROMOTORI LTDA.", "Sargento Aldea Nº30", "A y B", "8:00 a 18:00", "8:30 a 13:30"],
  ]],
  ["san-fernando", [
    ["AB0612", "INSPECTORATE LTDA.", "Ruta I-45, Lote 7-2 , camino Termas Flaco", "A y B", "9:00 a 18:00", "9:00 a 18:00"],
  ]],
  ["san-javier", [
    ["AB0799", "Revisiones Maule Ltda.", "Caletera Ruta 5 Sur, km 274 (ubicación referencial)", "A y B", "", "", "https://www.bcn.cl/leychile/Navegar?idNorma=1224455", "La autorización de atención fuera de planta publicada vence el 31 de diciembre de 2026. Confirma dirección y continuidad para 2027."],
  ]],
  ["san-joaquin", [
    ["B-1335", "APPLUS CHILE S.A.", "Avda. Departamental Nº390", "B", "07:45 a 16:45", "07:30 a 16:30"],
    ["B-1330", "TÜV RHEINLAND ANDINO S.A.", "Avda. Presidente Salvador Allende Nº143", "B", "08:00 a 17:00", "07:30 a 16:30"],
  ]],
  ["san-pedro-de-la-paz", [
    ["AB0834", "SYSTECH CHILE LTDA.", "Calle Uno Norte N°850", "A y B", "8:00 a 17:00", "8:00 a 13:00"],
    ["AB0831", "TÜV RHEINLAND ANDINO S.A.", "Avda. Michaihue N°157", "A y B", "8:00 a 17:00", "8:30 a 13:30"],
  ]],
  ["san-ramon", [
    ["B-1336", "APPLUS CHILE S.A.", "Avda. Américo Vespucio Nº1460", "B", "07:45 a 16:45", "07:30 a 16:30"],
  ]],
  ["san-vicente", [
    ["AB0611", "SYSTECH CHILE LTDA.", "El Algarrobo Nº1721, sector Pueblo de Indios", "A y B", "8:00 a 17:00", "8:00 a 14:00"],
  ]],
  ["santa-cruz", [
    ["AB0615", "ROCCO TIFFOU SPA", "Pacífico Marín Nº123", "A y B", "8:30 a 17:30", "8:00 a 17:00"],
  ]],
  ["talca", [
    ["AB0723", "REVISIONES MAULE LTDA.", "Avda. San Miguel Nº4413", "A y B", "8:00 a 17:00", "7:00 a 15:00"],
    ["AB0729", "CHILENA DE REVISIONES TÉCNICAS LTDA.", "21 y 1/2 Oriente Nº3445, Sector Bicentenario", "A y B", "9:00 a 17:00", "9:00 a 14:00"],
  ]],
  ["talcahuano", [
    ["AB0822", "REVISIONES BÍO-BÍO LTDA.", "Jaime Repullo Nº2280", "A y B", "9:00 a 18:00", "9:00 a 18:00"],
  ]],
  ["temuco", [
    ["AB0910", "APPLUS REVISIONES TÉCNICAS CHILE S.A.", "Calle Reyes Católicos Nº01630", "A y B", "8:30 a 17:30", "8:30 a 13:30"],
    ["AB0914", "TÜV RHEINLAND ANDINO S.A.", "Rudencindo Ortega Nº02351", "A y B", "8:30 a 18:00", "8:30 a 13:30"],
  ]],
  ["tocopilla", [
    ["AB0299", "Alejandro Denham y Cía. Ltda.", null, "A y B", "", "", "https://www.prt.cl/Descargas/", "El registro del MTT identifica el servicio. Confirma punto de atención y horario antes de ir."],
  ]],
  ["tome", [
    ["AB0836", "APPLUS REVISIONES TÉCNICAS CHILE S.A.", "Lote D-2, Ruta 150, Camino Tomé Concepción N4828", "A y B", "8:00 a 17:00", "8:00 a 13:00"],
  ]],
  ["valdivia", [
    ["AB1401", "REVISIONES TÉCNICAS OVALLE LTDA.", "Sevilla Nº275", "A y B", "8:30 a 17:00", "8:00 a 16:00"],
    ["AB1403", "REVISIONES LOS LAGOS LTDA.", "Errázuriz Nº2315", "A y B", "8:30 a 17:00", "8:30 a 16:30"],
  ]],
  ["vallenar", [
    ["AB0317", "REVISIONES TÉCNICAS OVALLE LTDA.", "Llanos de San Antonio , Lote N°3, Km 2,2", "A y B", "08:30 a 17:00", "08:00 a 13:00"],
  ]],
  ["valparaiso", [
    ["B-0540", "CHILENA DE REVISIONES TÉCNICAS LTDA.", "Tupungato Nº3220", "B", "9:00 a 18:00", "9:00 a 18:00"],
    ["B-0538", "MOODY INTERNATIONAL HOLDINGS CHILE LTDA.", "Novena 342-A Lote B, Placilla", "B", "9:00 a 18:00", "8:00 a 17:00"],
    ["B0546", "REVICENTRO VALPARAÍSO SPA", "Décima N°990, Placilla de Peñuelas", "B", "8:30 a 17:30", "8:30 a 17:30"],
    ["A0545", "REVISIONES KING LTDA.", "Cerro El Plomo N°3129; Lote 36 .Sector Placilla de Peñuelas", "A", "8:30 a 17:30", "8:30 a 17:30"],
    ["A-0530", "REVISIONES TÉCNICAS SAN DÁMASO S.A.", "Avda. B. O'Higgins Nº380, Placilla", "A", "8:30 a 17:30", "8:30 a 17:30"],
  ]],
  ["victoria", [
    ["AB0911", "APPLUS REVISIONES TÉCNICAS CHILE S.A.", "Camino Victoria-Traiguén S/N Lote A-14", "A y B", "8:30 a 17:30", "8:30 a 13:30"],
  ]],
  ["villarrica", [
    ["AB0915", "TÜV RHEINLAND ANDINO S.A.", "Av. Pedro de Valdivia 0445 (ex 0245)", "A y B", "8:30 a 17:30", "8:30 a 13:30"],
  ]],
  ["vina-del-mar", [
    ["B-0534", "A. DENHAM Y CÍA. LTDA.", "Camino Internacional Nº2055", "B", "8:00 a 17:00", "8:00 a 17:00"],
    ["B0547", "REVICENTRO VALPARAÍSO SPA", "Calle Limache Nº3677, El Salto", "B", "8:00 a 17:00", "8:00 a 17:00"],
    ["B-0542", "SYSTECH CHILE LTDA.", "Calle Limache Nº4165, El Salto", "B", "08:00 a 17:00", "7:30 a 16:30"],
  ]],
  ["yumbel", [
    ["AB0832", "TÜV RHEINLAND ANDINO S.A.", "Avenida O'Higgins 1850, Yumbel", "A y B", "8:00 a 17:00", "8:30 a 13:30"],
  ]],
  ["yungay", [
    ["AB1604", "TÜV RHEINLAND ANDINO S.A.", "O Higgins Poniente (Antes N-97-Q) Yungay- Cholguán, Campanario", "A y B", "8:00 a 17:00", "8:30 a 13:30"],
  ]],
];

const plantsByComuna = new Map(rows);

export const PLANTAS_REVISION_TECNICA = COMUNAS_POSTALES.flatMap(({ slug, nombre, region }) => {
  const plantas = plantsByComuna.get(slug);
  if (!plantas) return [];
  return [
    {
      slug,
      nombre,
      region,
      plantas: plantas.map(
        ([codigo, concesionaria, direccion, clase, laborable, sabado, fuente, nota]) => ({
          codigo,
          concesionaria,
          direccion,
          clase,
          laborable,
          sabado,
          fuente,
          nota,
        }),
      ),
    },
  ];
});

export const TOP_COMUNAS_PRT = [
  'puente-alto',
  'maipu',
  'la-florida',
  'antofagasta',
  'vina-del-mar',
  'san-bernardo',
  'valparaiso',
  'temuco',
  'puerto-montt',
  'rancagua',
  'penalolen',
  'talca',
  'concepcion',
  'coquimbo',
  'la-serena',
  'pudahuel',
  'quilicura',
  'arica',
  'iquique',
  'chillan',
  'valdivia',
  'talcahuano',
  'osorno',
  'copiapo',
  'curico',
  'los-angeles',
  'calama',
  'quillota',
  'punta-arenas',
  'coyhaique',
];
