// ============================================
// Enlaces desde páginas con visitas hacia páginas útiles que Google aún no lee
// ----------------------------------------------
// Mapa curado a mano: cada origen ya recibe visitas y cada destino responde la
// siguiente duda natural de quien lee esa página. Se muestran al final del
// contenido en calculadoras, blog y guías. Los destinos deben ser indexables.
// ============================================

import type { InternalResourceLink } from '@/components/seo/InternalResourceLinks';

const DESTINOS = {
  '/bonos-2027': ['Bonos 2027', 'Bonos del Estado con sus requisitos y fechas de pago.'],
  '/bonos-2027/bono-marzo-2027': ['Bono Marzo 2027', 'Quiénes lo reciben y cuándo se paga.'],
  '/bonos-2027/pgu-2027': ['PGU 2027', 'Monto y requisitos de la Pensión Garantizada Universal.'],
  '/reajuste-sector-publico-2027': [
    'Reajuste del sector público',
    'Simula cómo cambia tu sueldo con el reajuste.',
  ],
  '/sala-cuna-universal-2027': [
    'Sala cuna universal',
    'Simula el ahorro y revisa en qué va la ley.',
  ],
  '/cuantos-dias-faltan/semana-santa': [
    'Días para Semana Santa',
    'Fecha exacta y cuenta regresiva.',
  ],
  '/guias/comercio-supermercados-semana-santa-2027': [
    'Supermercados en Semana Santa 2027',
    'Qué abre, qué cierra y derechos laborales (Ley 19.973).',
  ],
  '/guias/que-no-se-puede-hacer-semana-santa-chile': [
    'Qué está prohibido en Semana Santa',
    'Alcohol (Ley 19.925), carne y Sábado Santo.',
  ],
  '/guias/que-comer-semana-santa-chile-menu-economico': [
    'Qué comer en Semana Santa',
    '10 platos chilenos sin carne y empanadas de mariscos.',
  ],
  '/blog/peajes-rebajados-plan-contingencia-semana-santa-2027': [
    'Peajes Semana Santa 2027',
    'Rutas, tarifas vigentes y estado del plan MOP.',
  ],
  '/blog/pascua-de-resurreccion-huevitos-2027-chile': [
    'Pascua y huevitos 2027',
    'Domingo 28 de marzo, tradición e ideas económicas.',
  ],
  '/cuantos-dias-faltan/paes': ['Días para la PAES', 'Fechas de rendición y cuenta regresiva.'],
  '/empleo-chile': ['Empleo en Chile', 'Empleos públicos, cursos gratis y trámites laborales.'],
  '/empleo-chile/escala-unica-sueldos': [
    'Escala Única de Sueldos',
    'Sueldos de la administración pública según el grado.',
  ],
  '/conaf/parques-nacionales': [
    'Parques nacionales',
    'Información para visitar los parques de CONAF.',
  ],
  '/fondos-concursables': ['Fondos concursables', 'Fondos públicos para emprender o crecer.'],
  '/fondos-concursables/crece-sercotec': [
    'Crece de Sercotec',
    'Fondo para negocios ya formalizados.',
  ],
  '/fondos-concursables/digitaliza-tu-pyme-sercotec': [
    'Digitaliza tu Pyme',
    'Programa de Sercotec para digitalizar tu negocio.',
  ],
  '/fondos-concursables/mejora-negocios-sercotec': [
    'Mejora Negocios de Sercotec',
    'Asesoría para negocios que ya funcionan.',
  ],
  '/fondos-concursables/almacenes-de-chile-sercotec': [
    'Almacenes de Chile',
    'Fondo de Sercotec para almacenes de barrio.',
  ],
  '/fondos-concursables/semilla-expande-corfo': [
    'Semilla Expande de Corfo',
    'Fondo para emprendimientos que buscan crecer.',
  ],
  '/fondos-concursables/innova-region-corfo': [
    'Innova Región de Corfo',
    'Fondo para proyectos de innovación en regiones.',
  ],
  '/fondos-concursables/emprendamos-fosis': [
    'Emprendamos de FOSIS',
    'Apoyo para negocios pequeños que ya están en marcha.',
  ],
  '/becas-2027/beca-indigena-junaeb': ['Beca Indígena', 'Requisitos y postulación en JUNAEB.'],
  '/becas-2027/beca-mantencion-educacion-superior': [
    'Beca de Mantención',
    'Quiénes la mantienen y cómo se renueva.',
  ],
  '/becas-2027/beca-integracion-territorial': [
    'Beca de Integración Territorial',
    'Para estudiantes de zonas alejadas.',
  ],
  '/becas-2027/gratuidad-2027': ['Gratuidad 2027', 'Quiénes pueden estudiar sin pagar arancel.'],
  '/becas-2027/beca-magister-nacional-anid': [
    'Beca Magíster Nacional',
    'Requisitos y postulación en ANID.',
  ],
  '/becas-2027/fondo-solidario-credito-universitario': [
    'Fondo Solidario de Crédito',
    'Crédito universitario: requisitos y forma de pago.',
  ],
  '/calculadora-cientifica': ['Calculadora científica', 'Potencias, raíces y funciones en línea.'],
  '/calculadoras/calculadora-fracciones': [
    'Fracciones',
    'Suma, resta, multiplica y divide paso a paso.',
  ],
  '/calculadoras/calculadora-regla-de-tres': [
    'Regla de tres',
    'Resuelve proporciones directas e inversas.',
  ],
  '/calculadoras/calculadora-btu-aire-acondicionado': [
    'BTU de aire acondicionado',
    'Qué capacidad necesitas según los metros cuadrados.',
  ],
  '/calculadoras/calculadora-paneles-solares-chile': [
    'Paneles solares',
    'Cuántos paneles necesitas para tu consumo.',
  ],
  '/calculadoras/calculadora-litros-piscina': [
    'Litros de piscina',
    'Cuánta agua cabe según forma y medidas.',
  ],
  '/calculadoras/calculadora-cemento-mortero': [
    'Cemento, arena y grava',
    'Cuántos sacos necesitas para tu obra.',
  ],
  '/calculadoras/calculadora-ceramica-m2': [
    'Cerámica por m²',
    'Cuántas cajas y cuánto adhesivo comprar.',
  ],
  '/calculadoras/libra-esterlina-a-peso-chileno': [
    'Libra esterlina a peso chileno',
    'Convierte libras a pesos.',
  ],
  '/guias/calendario-2027-chile': ['Calendario 2027', 'Las fechas importantes del año en Chile.'],
  '/guias/admision-escolar-2027-sae': [
    'Admisión escolar 2027',
    'Etapas y fechas del Sistema de Admisión Escolar.',
  ],
  '/guias/anotate-en-la-lista-2027-mineduc': [
    'Anótate en la Lista 2027',
    'Fechas por zona y cómo pedir vacante en colegios.',
  ],
  '/guias/chao-contribuciones-2027-adultos-mayores-65': [
    'Chao Contribuciones 2027',
    'Exención 100% vivienda principal 65+ (plazo 30 jun).',
  ],
  '/guias/reforma-mk4-fonavi-ahorro-vivienda-pie-10-por-ciento': [
    'Reforma MK4 y FONAVI',
    'Ahorro vivienda 7% + 3% estatal (tope 180 UF) para pie.',
  ],
  '/guias/admision-universitaria-2028-cambios-nem-ranking': [
    'Admisión Universitaria 2028',
    'Nueva escala NEM (458–1.000), Nuevo Ranking y PAES M1/M2.',
  ],
  '/guias/vacaciones-de-invierno-2027-chile-por-region': [
    'Vacaciones de invierno 2027',
    'Fechas Mineduc por región (16 regiones).',
  ],
  '/guias/vacunacion-influenza-2027-chile': [
    'Vacunación influenza 2027',
    'Grupos objetivo gratuitos y esquema de dosis Minsal.',
  ],
  '/blog/bonos-sector-publico-2027-vacaciones-escolaridad-ley-21866': [
    'Bonos sector público 2027',
    'Vacaciones, escolaridad y cargo fiscal (Ley 21.866).',
  ],
  '/guias/ley-21719-ley-21855-proteccion-datos-dicom-2027': [
    'Ley 21.719 y 21.855 (DICOM)',
    'Vigencia 15 oct 2027, nueva Agencia y reglas de datos.',
  ],
  '/guias/patente-comercial-por-comuna-chile-tasas': [
    'Patente comercial por comuna',
    'Tasas publicadas por siete municipios y ejemplo.',
  ],
  '/guias/licencia-medica-rechazada-compin-suseso-apelar': [
    'Apelar licencia rechazada',
    'Plazos en COMPIN (5 y 15 días hábiles) y SUSESO.',
  ],
  '/blog/aguinaldo-fiestas-patrias-2027-feriado-17-septiembre': [
    'Aguinaldo Fiestas Patrias 2027',
    'Sector público, pensionados y feriado del 17.',
  ],
  '/blog/vivienda-nueva-sin-iva-2027': [
    'Vivienda nueva sin IVA',
    'Escritura hasta el 1 de diciembre de 2027.',
  ],
  '/guias/servicio-militar-2027': [
    'Servicio militar 2027',
    'Cómo revisar el llamado y presentar una excusa.',
  ],
  '/guias/como-pagar-cotizaciones-previred': [
    'Pagar cotizaciones en Previred',
    'Paso a paso para empleadores e independientes.',
  ],
  '/guias/como-crear-empresa-en-un-dia': [
    'Crear una empresa en un día',
    'Paso a paso para constituirla en línea.',
  ],
  '/guias/como-vender-al-estado-mercado-publico': [
    'Vender al Estado',
    'Cómo participar en Mercado Público.',
  ],
  '/guias/bono-post-laboral-chile': ['Bono post laboral', 'Quiénes pueden pedirlo y cómo.'],
  '/guias/bono-por-hijo-chile': ['Bono por hijo', 'Aporte a la pensión de las madres desde los 65 años.'],
  '/guias/bono-de-reconocimiento-chile': ['Bono de reconocimiento', 'Qué es y cómo se cobra.'],
  '/guias/sercotec-2027-capital-semilla-abeja-crece': [
    'Fondos de Sercotec 2027',
    'Capital Semilla, Capital Abeja y Crece.',
  ],
  '/guias/corfo-2027-fondos-emprendimiento-innovacion': [
    'Fondos de Corfo 2027',
    'Fondos para emprendimiento e innovación.',
  ],
  '/guias/fondos-concursables-chile-2027-calendario': [
    'Calendario de fondos 2027',
    'Cuándo postular a los fondos públicos.',
  ],
  '/guias/becas-junaeb-2027-postulacion-renovacion': [
    'Becas JUNAEB 2027',
    'Cómo postular y cómo renovar.',
  ],
  '/guias/becas-y-creditos-educacion-superior-chile-2027': [
    'Becas y créditos 2027',
    'Opciones para financiar la educación superior.',
  ],
  '/guias/boleta-honorarios-16-por-ciento-2027-guia': [
    'Boleta de honorarios 2027',
    'La retención de 2027 explicada con ejemplos.',
  ],
  '/guias/finiquito-y-sueldo-liquido-chile-2027': [
    'Finiquito y sueldo líquido 2027',
    'Cómo se calculan y qué descuentos llevan.',
  ],
  '/guias/viajar-a-brasil-desde-chile-2027-requisitos-presupuesto': [
    'Viajar a Brasil desde Chile',
    'Requisitos y presupuesto para 2027.',
  ],
  '/guias/afp-y-dicom-chile-2027-consultar-afiliacion-certificados': [
    'Consultar AFP y Dicom',
    'Cómo saber tu AFP y pedir certificados.',
  ],
  '/guias/poder-simple-chile-modelo': [
    'Modelo de poder simple',
    'Texto para copiar y cuándo sirve.',
  ],
  '/guias/permiso-de-circulacion-2027-pago-atrasado-multas-comunas': [
    'Permiso de circulación atrasado',
    'Cómo pagarlo y qué multas arriesgas.',
  ],
  '/blog/situacion-tributaria-terceros-consulta-rut-sii': [
    'Consultar un RUT en el SII',
    'Cómo ver la situación tributaria de terceros.',
  ],
  '/blog/bono-trabajo-mujer-sej-pago-anual-2026-sue': [
    'Pago anual del Bono Mujer y SEJ',
    'Cómo funciona y cómo consultarlo.',
  ],
  '/blog/uf-a-pesos-chilenos-2026-cuanto-es': ['UF a pesos chilenos', 'Cómo hacer la conversión.'],
  '/blog/boleta-honorarios-retencion-16-2027': [
    'Retención de honorarios 2027',
    'Qué cambia en tus boletas desde enero.',
  ],
  '/blog/fosis-emprendamos-2027-requisitos-montos': [
    'FOSIS Emprendamos 2027',
    'Requisitos y montos del programa.',
  ],
  '/blog/como-calcular-aporte-propio-iva-sercotec-corfo-2027': [
    'Aporte propio e IVA en fondos',
    'Cómo calcularlos en Sercotec y Corfo.',
  ],
  '/blog/como-postular-empleos-publicos-chile-2027': [
    'Postular a empleos públicos',
    'Paso a paso y documentos necesarios.',
  ],
} as const satisfies Record<string, readonly [label: string, description: string]>;

type Destino = keyof typeof DESTINOS;

const ENLACES: Record<string, readonly Destino[]> = {
  // Blog
  '/blog/reajuste-sector-publico-2027-bono-termino-conflicto': [
    '/reajuste-sector-publico-2027',
    '/empleo-chile/escala-unica-sueldos',
    '/blog/como-postular-empleos-publicos-chile-2027',
    '/guias/bono-post-laboral-chile',
  ],
  '/blog/bonos-beneficios-diciembre-2026-pagos-ips': [
    '/bonos-2027',
    '/bonos-2027/pgu-2027',
    '/bonos-2027/bono-marzo-2027',
    '/guias/bono-por-hijo-chile',
  ],
  '/blog/bono-marzo-2027-fecha-de-pago-quienes-reciben-monto': [
    '/bonos-2027',
    '/bonos-2027/bono-marzo-2027',
    '/guias/calendario-2027-chile',
  ],
  '/blog/aporte-familiar-permanente-2027-bono-marzo': [
    '/bonos-2027',
    '/guias/bono-por-hijo-chile',
    '/guias/becas-junaeb-2027-postulacion-renovacion',
  ],
  '/blog/fecha-pago-pgu-enero-2027-afp-suf-sector-publico': [
    '/bonos-2027/pgu-2027',
    '/guias/bono-de-reconocimiento-chile',
    '/guias/bono-por-hijo-chile',
  ],
  '/blog/pgu-febrero-2027-reajuste-ipc-requisitos-fecha-pago': [
    '/bonos-2027/pgu-2027',
    '/guias/bono-de-reconocimiento-chile',
    '/guias/afp-y-dicom-chile-2027-consultar-afiliacion-certificados',
  ],
  '/blog/sueldo-minimo-2027-reajuste-simular-liquido': [
    '/guias/finiquito-y-sueldo-liquido-chile-2027',
    '/blog/bono-trabajo-mujer-sej-pago-anual-2026-sue',
    '/empleo-chile',
  ],
  '/blog/permiso-circulacion-2027-calcular-plazo': [
    '/guias/permiso-de-circulacion-2027-pago-atrasado-multas-comunas',
    '/guias/calendario-2027-chile',
  ],
  '/blog/patente-comercial-2027-calcular': [
    '/fondos-concursables',
    '/guias/como-vender-al-estado-mercado-publico',
    '/fondos-concursables/almacenes-de-chile-sercotec',
  ],
  // Guías
  '/guias/proximas-elecciones-chile-2027': [
    '/guias/calendario-2027-chile',
    '/guias/servicio-militar-2027',
  ],
  '/guias/bonos-y-subsidios-chile-2027': [
    '/bonos-2027',
    '/guias/bono-por-hijo-chile',
    '/guias/bono-post-laboral-chile',
  ],
  '/guias/aranceles-carreras-universitarias-chile-2027': [
    '/becas-2027/gratuidad-2027',
    '/becas-2027/fondo-solidario-credito-universitario',
    '/becas-2027/beca-mantencion-educacion-superior',
    '/guias/becas-y-creditos-educacion-superior-chile-2027',
  ],
  '/guias/utiles-escolares-y-uniformes-chile-2027-precios-sernac-junaeb': [
    '/guias/anotate-en-la-lista-2027-mineduc',
    '/guias/vacaciones-de-invierno-2027-chile-por-region',
    '/guias/becas-junaeb-2027-postulacion-renovacion',
    '/guias/admision-escolar-2027-sae',
    '/becas-2027/beca-indigena-junaeb',
    '/becas-2027/beca-integracion-territorial',
  ],
  '/guias/empleos-publicos-escala-unica-sueldos-chile-2027': [
    '/blog/bonos-sector-publico-2027-vacaciones-escolaridad-ley-21866',
    '/empleo-chile',
    '/empleo-chile/escala-unica-sueldos',
    '/blog/como-postular-empleos-publicos-chile-2027',
  ],
  '/guias/licencia-de-conducir-chile-2027-renovacion-prorroga-clases': [
    '/guias/permiso-de-circulacion-2027-pago-atrasado-multas-comunas',
  ],
  '/guias/semana-santa-2027-chile': [
    '/guias/comercio-supermercados-semana-santa-2027',
    '/guias/que-no-se-puede-hacer-semana-santa-chile',
    '/guias/que-comer-semana-santa-chile-menu-economico',
    '/blog/peajes-rebajados-plan-contingencia-semana-santa-2027',
    '/blog/pascua-de-resurreccion-huevitos-2027-chile',
    '/cuantos-dias-faltan/semana-santa',
    '/guias/calendario-2027-chile',
  ],
  '/guias/hogar-servicios-basicos-chile': [
    '/calculadoras/calculadora-paneles-solares-chile',
    '/calculadoras/calculadora-btu-aire-acondicionado',
    '/calculadoras/calculadora-litros-piscina',
  ],
  // Calculadoras
  '/calculadoras/calculadora-costo-viaje': [
    '/conaf/parques-nacionales',
    '/guias/viajar-a-brasil-desde-chile-2027-requisitos-presupuesto',
    '/calculadoras/libra-esterlina-a-peso-chileno',
  ],
  '/calculadoras/calculadora-horas': [
    '/calculadora-cientifica',
    '/calculadoras/calculadora-regla-de-tres',
  ],
  '/calculadoras/calculadora-costo-notaria': [
    '/guias/poder-simple-chile-modelo',
    '/guias/como-crear-empresa-en-un-dia',
  ],
  '/calculadoras/calculadora-cuenta-luz': [
    '/calculadoras/calculadora-btu-aire-acondicionado',
    '/calculadoras/calculadora-paneles-solares-chile',
    '/calculadoras/calculadora-litros-piscina',
  ],
  '/calculadoras/calculadora-valor-hora-trabajo': [
    '/guias/boleta-honorarios-16-por-ciento-2027-guia',
    '/blog/boleta-honorarios-retencion-16-2027',
    '/guias/finiquito-y-sueldo-liquido-chile-2027',
  ],
  '/calculadoras/calculadora-boleta-honorarios': [
    '/blog/boleta-honorarios-retencion-16-2027',
    '/guias/boleta-honorarios-16-por-ciento-2027-guia',
  ],
  '/calculadoras/calculadora-sueldo-docente': [
    '/empleo-chile',
    '/guias/bono-post-laboral-chile',
    '/guias/bono-de-reconocimiento-chile',
  ],
  '/calculadoras/calculadora-credito-cae': [
    '/becas-2027/fondo-solidario-credito-universitario',
    '/becas-2027/gratuidad-2027',
    '/guias/becas-y-creditos-educacion-superior-chile-2027',
    '/becas-2027/beca-magister-nacional-anid',
  ],
  '/calculadoras/calculadora-sueldo-part-time': [
    '/guias/finiquito-y-sueldo-liquido-chile-2027',
    '/blog/bono-trabajo-mujer-sej-pago-anual-2026-sue',
    '/guias/como-pagar-cotizaciones-previred',
  ],
  '/calculadoras/calculadora-patente-comercial': [
    '/guias/patente-comercial-por-comuna-chile-tasas',
    '/fondos-concursables/crece-sercotec',
    '/fondos-concursables/digitaliza-tu-pyme-sercotec',
    '/fondos-concursables/mejora-negocios-sercotec',
    '/fondos-concursables/almacenes-de-chile-sercotec',
  ],
  '/calculadoras/calculadora-iva': [
    '/blog/situacion-tributaria-terceros-consulta-rut-sii',
    '/blog/como-calcular-aporte-propio-iva-sercotec-corfo-2027',
    '/guias/como-vender-al-estado-mercado-publico',
    '/guias/como-crear-empresa-en-un-dia',
  ],
  '/calculadoras/validador-rut': ['/blog/situacion-tributaria-terceros-consulta-rut-sii'],
  '/calculadoras/calculadora-ppm': [
    '/fondos-concursables',
    '/fondos-concursables/semilla-expande-corfo',
    '/fondos-concursables/innova-region-corfo',
    '/guias/corfo-2027-fondos-emprendimiento-innovacion',
  ],
  '/calculadoras/calculadora-operacion-renta': [
    '/guias/sercotec-2027-capital-semilla-abeja-crece',
    '/guias/fondos-concursables-chile-2027-calendario',
    '/fondos-concursables/emprendamos-fosis',
    '/blog/fosis-emprendamos-2027-requisitos-montos',
  ],
  '/calculadoras/calculadora-contribuciones': [
    '/guias/chao-contribuciones-2027-adultos-mayores-65',
    '/guias/reforma-mk4-fonavi-ahorro-vivienda-pie-10-por-ciento',
    '/calculadoras/calculadora-ceramica-m2',
    '/calculadoras/calculadora-cemento-mortero',
  ],
  '/calculadoras/calculadora-reajuste-arriendo': ['/blog/uf-a-pesos-chilenos-2026-cuanto-es'],
  '/calculadoras/calculadora-credito-automotriz': [
    '/guias/afp-y-dicom-chile-2027-consultar-afiliacion-certificados',
    '/guias/permiso-de-circulacion-2027-pago-atrasado-multas-comunas',
  ],
  '/calculadoras/calculadora-promedio-notas': [
    '/calculadoras/calculadora-fracciones',
    '/calculadoras/calculadora-regla-de-tres',
    '/guias/admision-escolar-2027-sae',
  ],
  '/calculadoras/calculadora-porcentaje': [
    '/calculadoras/calculadora-regla-de-tres',
    '/calculadoras/calculadora-fracciones',
    '/calculadora-cientifica',
  ],
  '/calculadoras/calculadora-puntaje-nem-ranking': [
    '/guias/admision-universitaria-2028-cambios-nem-ranking',
    '/becas-2027/gratuidad-2027',
    '/becas-2027/beca-indigena-junaeb',
    '/becas-2027/beca-mantencion-educacion-superior',
    '/cuantos-dias-faltan/paes',
  ],
  '/calculadoras/calculadora-licencia-medica': [
    '/guias/licencia-medica-rechazada-compin-suseso-apelar',
    '/guias/vacunacion-influenza-2027-chile',
  ],
  '/calculadoras/calculadora-credito-hipotecario': [
    '/guias/reforma-mk4-fonavi-ahorro-vivienda-pie-10-por-ciento',
    '/blog/vivienda-nueva-sin-iva-2027',
    '/guias/chao-contribuciones-2027-adultos-mayores-65',
  ],
  '/calculadoras/calculadora-aguinaldo': [
    '/blog/aguinaldo-fiestas-patrias-2027-feriado-17-septiembre',
  ],
  '/guias/dicom-gratis-como-saber-si-estoy': [
    '/guias/ley-21719-ley-21855-proteccion-datos-dicom-2027',
  ],
  '/calculadoras/calculadora-prenatal-postnatal': ['/sala-cuna-universal-2027'],
  '/calculadoras/calculadora-costo-empleado-pyme': ['/sala-cuna-universal-2027'],
};

/** Enlaces curados para una ruta; vacío si la página no tiene. */
export function enlacesDestacados(path: string): InternalResourceLink[] {
  return (ENLACES[path] ?? []).map((href) => {
    const [label, description] = DESTINOS[href];
    return { href, label, description };
  });
}
