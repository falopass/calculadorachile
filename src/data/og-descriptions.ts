// og:description redactadas a mano, por ruta, para páginas cuya meta description
// supera OG_DESCRIPTION_MAX. Las demás pasan por el recorte de `clampOgDescription`.
export const OG_DESCRIPTIONS: Record<string, string> = {
  '/guias/boleta-honorarios-16-por-ciento-2027-guia':
    'Retención del 16 % en 2027: cómo calcular tu boleta de honorarios y cuánto recibes líquido.',
  '/blog/boleta-honorarios-retencion-16-2027':
    'La retención de honorarios sube al 16 % en 2027: qué cambia y cuánto recibes líquido.',
  '/calculadoras/calculadora-finiquito':
    'Calcula tu finiquito 2027: años de servicio, mes de aviso, vacaciones proporcionales y AFC.',
  '/guias/finiquito-laboral-chile':
    'Qué incluye el finiquito, cómo se calcula cada concepto y qué revisar antes de firmar.',
  '/guias/finiquito-y-sueldo-liquido-chile-2027':
    'Cómo estimar en 2027 tu finiquito y tu sueldo líquido, con los descuentos y topes vigentes.',
  '/guias/sueldo-minimo-chile-2026-2027':
    'Sueldo mínimo vigente, líquido según AFP y cuándo se conocerá el reajuste de enero 2027.',
  '/blog/sueldo-minimo-2027-reajuste-simular-liquido':
    'Cómo se reajusta el sueldo mínimo en enero 2027 por IPC y cuándo se sabrá el monto.',
  '/utm/2027':
    'UTM 2027 mes a mes según el SII, con conversión a pesos chilenos.',
  '/uf/2026':
    'Valor de la UF día a día durante 2026, con conversión a pesos chilenos.',
  '/bonos-2027/bono-marzo-2027':
    'Aporte Familiar Permanente 2027: quién lo recibe, monto de referencia y cómo consultar.',
  '/bonos-2027/pgu-2027':
    'PGU 2027: montos vigentes, reajuste de febrero y ampliación a los 65 años en septiembre.',
  '/blog/pgu-febrero-2027-reajuste-ipc-requisitos-fecha-pago':
    'PGU con reajuste de febrero 2027: cómo se calcula, requisitos y fecha de pago.',
  '/blog/fecha-pago-pgu-enero-2027-afp-suf-sector-publico':
    'Fechas de pago de enero 2027: PGU, pensiones AFP, SUF y sector público.',
  '/calculadoras/calculadora-impuesto-segunda-categoria':
    'Calcula el impuesto único de segunda categoría 2027 sobre tu sueldo con los tramos del SII.',
  '/blog/impuesto-segunda-categoria-2026-ejemplo':
    'Impuesto de segunda categoría explicado con un ejemplo paso a paso y tramos en UTM.',
  '/blog/tope-imponible-asignacion-familiar-2027':
    'Qué cambia en 2027 con el tope imponible y la asignación familiar, y cuándo se confirma.',
  '/guias/resultados-paes-2027-postulacion-matriculas':
    'Resultados PAES 2027 el 4 de enero: plazos de postulación, selección y matrícula.',
  '/guias/paes-2027':
    'PAES 2027: fechas clave, puntajes, postulación y cómo prepararte para la admisión.',
  '/puntajes-de-corte':
    'Puntajes de corte por universidad y carrera para comparar antes de postular.',
  '/cesantia':
    'Seguro de cesantía: cuánto podrías recibir, requisitos y cómo pedirlo en la AFC.',
  '/blog/checklist-despues-despido-chile-2026':
    'Qué hacer después de un despido: finiquito, seguro de cesantía, salud y plazos.',
  '/blog/feriado-irrenunciable-1-enero-2027':
    'El 1 de enero de 2027 es feriado irrenunciable: quién no trabaja y qué excepciones hay.',
  '/guias/anotate-en-la-lista-2027-mineduc':
    'Anótate en la Lista 2027: cómo pedir una vacante escolar si no quedaste en el SAE.',
  '/guias/chao-contribuciones-2027-adultos-mayores-65':
    'Chao Contribuciones 2027: exención para mayores de 65 años, requisitos y plazo.',
  '/guias/reforma-mk4-fonavi-ahorro-vivienda-pie-10-por-ciento':
    'Reforma MK4 y FONAVI: qué cambia para el ahorro y el pie de la vivienda.',
  '/guias/admision-universitaria-2028-cambios-nem-ranking':
    'Admisión 2028: NEM y Ranking parten en 458 puntos y cambian las pruebas de matemática.',
  '/guias/vacaciones-de-invierno-2027-chile-por-region':
    'Vacaciones de invierno 2027: fechas del calendario escolar por región.',
  '/guias/vacunacion-influenza-2027-chile':
    'Vacuna contra la influenza 2027: quiénes la reciben gratis, dónde y cuándo.',
  '/guias/ley-21719-ley-21855-proteccion-datos-dicom-2027':
    'Leyes 21.719 y 21.855: qué cambia en tus datos personales y en DICOM.',
  '/guias/patente-comercial-por-comuna-chile-tasas':
    'Patente comercial: cómo se calcula, tasas por comuna y cuándo se paga.',
  '/guias/licencia-medica-rechazada-compin-suseso-apelar':
    'Licencia médica rechazada: cómo reclamar ante la COMPIN y la SUSESO, y en qué plazos.',
  '/guias/comercio-supermercados-semana-santa-2027':
    'Semana Santa 2027: qué pasa con los supermercados, malls y comercio en cada feriado.',
  '/guias/que-no-se-puede-hacer-semana-santa-chile':
    'Semana Santa en Chile: qué está permitido, qué no y qué es solo tradición.',
  '/guias/que-comer-semana-santa-chile-menu-economico':
    'Qué comer en Semana Santa: ideas de menú económico con pescados y mariscos.',
  '/blog/bonos-sector-publico-2027-vacaciones-escolaridad-ley-21866':
    'Ley 21.866: bonos de vacaciones, escolaridad y aguinaldos del sector público en 2027.',
  '/blog/aguinaldo-fiestas-patrias-2027-feriado-17-septiembre':
    'Fiestas Patrias 2027: aguinaldo, feriados y qué pasa con el 17 de septiembre.',
  '/blog/vivienda-nueva-sin-iva-2027':
    'Vivienda nueva sin IVA: qué se sabe para 2027, a quién aplica y qué revisar.',
  '/blog/peajes-rebajados-plan-contingencia-semana-santa-2027':
    'Semana Santa 2027: peajes, horarios punta y plan de contingencia en las autopistas.',
  '/blog/pascua-de-resurreccion-huevitos-2027-chile':
    'Pascua de Resurrección 2027 en Chile: cuándo es y cómo organizar la búsqueda de huevitos.',
};
