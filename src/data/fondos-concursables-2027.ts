// ============================================
// Fondos Concursables Chile 2027 — Catálogo verificado YMYL
// ----------------------------------------------
// 16 instrumentos públicos de SERCOTEC, CORFO, FOSIS y GORE / Estado.
// Los montos, porcentajes y ventanas corresponden a valores referenciales
// de convocatorias vigentes; cada llamado regional 2027 fija sus bases
// definitivas en el portal oficial correspondiente.
// ============================================

export type InstitucionFondo = 'SERCOTEC' | 'CORFO' | 'FOSIS' | 'Estado / GORE';

export type RequisitoPrimeraCategoria = 'si' | 'no' | 'opcional' | 'organizacion';

export type ModalidadAporte = 'sobre_subsidio' | 'porcentaje_proyecto' | 'sin_aporte' | 'garantia';

export interface FondoFaqItem {
  question: string;
  answer: string;
}

export interface FondoFuente {
  label: string;
  href: string;
}

export interface BonusLiderazgoFemenino {
  montoMaxClp: number;
  cofinanciamientoPct: number;
}

export interface FondoConcursable {
  slug: string;
  nombre: string;
  institucion: InstitucionFondo;
  perfilObjetivo: string;
  /** Tope referencial en CLP cuando existe un máximo nacional publicado; null si varía por base regional o es garantía. */
  montoMaxClp: number | null;
  /** Rango referencial en CLP cuando aplica (etapas CORFO o tramos FOSIS). */
  montoRangoClp?: { min: number; max: number };
  /** Texto visible con la cifra oficial o aclaración de variación regional. */
  montoReferencialTexto: string;
  /** Porcentaje máximo de cofinanciamiento estatal referencial (0 si es garantía crediticia). */
  cofinanciamientoMaxPct: number;
  /** Porcentaje mínimo de aporte propio referencial del beneficiario. */
  aportePropioMinPct: number;
  /** Cómo se calcula el aporte propio: sobre subsidio (SERCOTEC), sobre proyecto total (CORFO), sin aporte (FOSIS/GORE) o garantía (FOGAIN). */
  modalidadAporte: ModalidadAporte;
  /** Si el subsidio cubre el IVA de las compras (false en SERCOTEC y fondos netos; true en presupuestos brutos FOSIS/sociales). */
  cubreIva: boolean;
  requierePrimeraCategoria: RequisitoPrimeraCategoria;
  requiereCursosSercotec?: boolean;
  esGarantia?: boolean;
  topeRsh?: number;
  topeVentasUF?: number;
  topeVentasClp?: number;
  antiguedadMinMeses?: number;
  antiguedadMaxMeses?: number;
  requiereVentas?: boolean;
  prohibeVentas?: boolean;
  requiereInnovacion?: boolean;
  soloMujeres?: boolean;
  bonusLiderazgoFemenino?: BonusLiderazgoFemenino;
  ventanaHabitual: string;
  requisitos: string[];
  pasosPostulacion: string[];
  faq: FondoFaqItem[];
  fuentes: FondoFuente[];
  resumen: string;
  /** Título SEO <= 45 caracteres para encajar con " | CalculaChile" en 60 chars. */
  seoTitle: string;
  seoDescription: string;
}

export const FONDOS_VIGENCIA =
  'Valores referenciales basados en convocatorias vigentes. Revisa siempre las bases 2027 publicadas por cada organismo y región antes de postular.';

export const FONDOS_FUENTES_GENERALES: readonly FondoFuente[] = [
  { label: 'SERCOTEC — Programas de emprendimiento y Pyme', href: 'https://www.sercotec.cl/' },
  { label: 'CORFO — Programas y convocatorias', href: 'https://www.corfo.cl/' },
  { label: 'FOSIS — Programas de emprendimiento', href: 'https://www.fosis.gob.cl/' },
  { label: 'Fondos.gob.cl — Portal único de fondos concursables', href: 'https://www.fondos.gob.cl/' },
  { label: 'ChileAtiende — Beneficios y apoyo a emprendedores', href: 'https://www.chileatiende.gob.cl/' },
  {
    label: 'SII — Inicio de actividades y formalización',
    href: 'https://www.sii.cl/siieduca/aprende-con-nosotros/inicio-de-actividades-y-formalizacion-de-un-negocio.html',
  },
];

export const FONDOS_CONCURSABLES_2027: readonly FondoConcursable[] = [
  // ============================================
  // SERCOTEC (1–6)
  // ============================================
  {
    slug: 'capital-semilla-sercotec',
    nombre: 'Capital Semilla Emprende (SERCOTEC)',
    institucion: 'SERCOTEC',
    perfilObjetivo:
      'Personas naturales mayores de 18 años con una idea de negocio y SIN inicio de actividades en primera categoría ante el SII.',
    montoMaxClp: 3_500_000,
    montoReferencialTexto:
      '$3.500.000 netos ($200.000 a $500.000 en Gestión Empresarial obligatorio y hasta $3.300.000 en Inversiones)',
    cofinanciamientoMaxPct: 97,
    aportePropioMinPct: 3,
    modalidadAporte: 'sobre_subsidio',
    cubreIva: false,
    requierePrimeraCategoria: 'no',
    requiereCursosSercotec: true,
    ventanaHabitual: 'Primer semestre (habitualmente entre abril y junio, según calendario regional)',
    requisitos: [
      'Ser persona natural mayor de 18 años con cédula de identidad vigente.',
      'NO tener inicio de actividades en primera categoría ante el Servicio de Impuestos Internos (SII) al momento de postular.',
      'Aprobar previamente los cursos virtuales obligatorios y gratuitos en el Portal de Capacitación de SERCOTEC.',
      'No registrar deudas laborales, previsionales ni tributarias impagas.',
      'No figurar con inscripción vigente en el Registro Nacional de Deudores de Pensiones de Alimentos (Ley 21.389).',
      'Contar con liquidez para aportar el porcentaje empresarial habitual (3% sobre el subsidio) más el 19% de IVA de todas las compras.',
    ],
    pasosPostulacion: [
      'Regístrate o actualiza tu cuenta con ClaveÚnica en sercotec.cl y completa los cursos obligatorios en capacitacion.sercotec.cl.',
      'Descarga y lee las bases regionales de tu convocatoria vigente para verificar rubros excluidos y porcentaje exacto de aporte.',
      'Completa el formulario del plan de negocio (Canvas) y sube el video pitch de presentación dentro del plazo fijado.',
      'Responde el test de caracterización empresarial y envía la postulación antes de la hora de cierre.',
      'Si resultas preseleccionado, prepara la entrevista de evaluación técnica y la validación documental de requisitos.',
      'Al adjudicar, realiza la formalización en primera categoría SII en el plazo indicado por tu agente operador para ejecutar las compras.',
    ],
    faq: [
      {
        question: '¿Cuánto dinero de mi bolsillo necesito realmente en Capital Semilla SERCOTEC?',
        answer:
          'Con un subsidio neto de $3.500.000 y un aporte empresarial del 3% ($105.000), el total neto del proyecto es $3.605.000. Como SERCOTEC no financia impuestos, debes pagar el 19% de IVA sobre el neto ($684.950), lo que suma $789.950 de desembolso total de bolsillo.',
      },
      {
        question: '¿Puedo postular si emito boletas de honorarios (segunda categoría)?',
        answer:
          'Sí, siempre que no tengas inicio de actividades vigente en primera categoría ante el SII. Tener boletas de honorarios en segunda categoría no inhabilita, pero debes revisar en las bases regionales que no existan restricciones adicionales.',
      },
      {
        question: '¿Es obligatorio formalizar la empresa después de ganar Capital Semilla?',
        answer:
          'Sí. El subsidio exige que el beneficiario inicie actividades en primera categoría ante el SII y formalice el negocio en la etapa de ejecución junto al agente operador asignado.',
      },
      {
        question: '¿Debo devolver el dinero de Capital Semilla SERCOTEC?',
        answer:
          'No. Es un subsidio no reembolsable siempre que ejecutes las compras autorizadas en el plan de inversión y rindas correctamente facturas y comprobantes dentro del plazo.',
      },
    ],
    fuentes: [
      { label: 'SERCOTEC — Sitio oficial', href: 'https://www.sercotec.cl/' },
      { label: 'Portal de Capacitación SERCOTEC', href: 'https://capacitacion.sercotec.cl/' },
      { label: 'ChileAtiende — Capital Semilla Emprende', href: 'https://www.chileatiende.gob.cl/' },
      {
        label: 'SII — Formalización e inicio de actividades',
        href: 'https://www.sii.cl/siieduca/aprende-con-nosotros/inicio-de-actividades-y-formalizacion-de-un-negocio.html',
      },
    ],
    resumen:
      'Subsidio no reembolsable de $3.500.000 netos para poner en marcha un nuevo negocio en Chile. Exige no tener primera categoría SII, aprobar cursos gratuitos previos y financiar el 3% de aporte más el 19% de IVA.',
    seoTitle: 'Capital Semilla SERCOTEC 2027: monto y base',
    seoDescription:
      'Requisitos, monto de $3.500.000 netos, aporte propio del 3%, cálculo de IVA 19% y pasos para postular a Capital Semilla Emprende SERCOTEC 2027.',
  },
  {
    slug: 'capital-abeja-sercotec',
    nombre: 'Capital Abeja Emprende (SERCOTEC)',
    institucion: 'SERCOTEC',
    perfilObjetivo:
      'Mujeres mayores de 18 años (sexo registral femenino) con una idea de negocio y SIN inicio de actividades en primera categoría ante el SII.',
    montoMaxClp: 3_500_000,
    montoReferencialTexto:
      '$3.500.000 netos ($200.000 a $500.000 en Gestión Empresarial y hasta $3.300.000 en Inversiones)',
    cofinanciamientoMaxPct: 97,
    aportePropioMinPct: 3,
    modalidadAporte: 'sobre_subsidio',
    cubreIva: false,
    requierePrimeraCategoria: 'no',
    requiereCursosSercotec: true,
    soloMujeres: true,
    ventanaHabitual: 'Primer semestre (habitualmente entre abril y junio, ejecutado junto a SernamEG)',
    requisitos: [
      'Ser mujer (sexo registral femenino) mayor de 18 años con cédula de identidad vigente.',
      'NO tener inicio de actividades en primera categoría ante el SII al momento de postular.',
      'Aprobar los cursos virtuales gratuitos previos exigidos en el Portal de Capacitación SERCOTEC.',
      'No tener deudas tributarias, laborales ni previsionales impagas.',
      'No estar inscrita como deudora vigente en el Registro Nacional de Deudores de Pensiones de Alimentos.',
      'Disponer del aporte empresarial (habitualmente 3% sobre el subsidio) más el 19% de IVA de las facturas del proyecto.',
    ],
    pasosPostulacion: [
      'Crea tu perfil en sercotec.cl con ClaveÚnica y aprueba los módulos obligatorios en capacitacion.sercotec.cl.',
      'Revisa las bases de Capital Abeja correspondientes a tu región y confirma fechas de cierre y cupos.',
      'Formula tu modelo de negocio Canvas indicando la distribución entre Gestión Empresarial ($200.000–$500.000) e Inversiones.',
      'Graba y adjunta el video pitch de presentación explicando el problema, solución y clientes.',
      'Envía la postulación y, en caso de avanzar a evaluación, presenta tu proyecto ante el comité regional.',
      'Al adjudicar, formaliza tu negocio en primera categoría SII y coordina compras y rendiciones con el agente operador.',
    ],
    faq: [
      {
        question: '¿Cuál es la diferencia entre Capital Abeja y Capital Semilla SERCOTEC?',
        answer:
          'Ambos entregan $3.500.000 netos con estructura similar de aporte propio (3%) e IVA (19%) sin inicio de actividades en primera categoría. La diferencia clave es que Capital Abeja es exclusivo para mujeres y se ejecuta en alianza con SernamEG, con convocatorias y cupos propios.',
      },
      {
        question: '¿Puedo postular el mismo año a Capital Abeja y a Capital Semilla?',
        answer:
          'Generalmente las bases impiden adjudicar ambos fondos en el mismo periodo y fijan restricciones si ya fuiste beneficiaria anteriormente. Revisa la sección de incompatibilidades en las bases vigentes de tu región.',
      },
      {
        question: '¿Cuánto debo tener ahorrado para el IVA y el aporte empresarial?',
        answer:
          'Para el tope de $3.500.000 netos con 3% de aporte ($105.000), el 19% de IVA sobre el proyecto neto ($3.605.000) equivale a $684.950. El desembolso total de bolsillo es de $789.950.',
      },
      {
        question: '¿Puedo gastar todo el subsidio en mercadería o materia prima?',
        answer:
          'No. Una fracción obligatoria entre $200.000 y $500.000 debe ir a Gestión Empresarial (asistencia técnica, capacitación o marketing), y las bases regionales fijan topes para capital de trabajo frente a activos fijos y habilitación.',
      },
    ],
    fuentes: [
      { label: 'SERCOTEC — Sitio oficial', href: 'https://www.sercotec.cl/' },
      { label: 'Portal de Capacitación SERCOTEC', href: 'https://capacitacion.sercotec.cl/' },
      { label: 'ChileAtiende — Capital Abeja Emprende', href: 'https://www.chileatiende.gob.cl/' },
      {
        label: 'SII — Inicio de actividades y formalización',
        href: 'https://www.sii.cl/siieduca/aprende-con-nosotros/inicio-de-actividades-y-formalizacion-de-un-negocio.html',
      },
    ],
    resumen:
      'Subsidio no reembolsable de $3.500.000 netos exclusivo para mujeres sin primera categoría SII, ejecutado junto a SernamEG. Cubre gestión empresarial e inversiones con 3% de aporte propio más 19% de IVA.',
    seoTitle: 'Capital Abeja SERCOTEC 2027: monto y bases',
    seoDescription:
      'Guía de Capital Abeja Emprende SERCOTEC 2027 para mujeres: $3.500.000 netos, requisitos sin 1ª categoría, cursos previos y cálculo de aporte e IVA.',
  },
  {
    slug: 'crece-sercotec',
    nombre: 'Fondo Crece (SERCOTEC)',
    institucion: 'SERCOTEC',
    perfilObjetivo:
      'Micro y pequeñas empresas formalizadas con inicio de actividades en primera categoría SII y ventas anuales demostrables menores a 25.000 UF.',
    montoMaxClp: 5_000_000,
    montoReferencialTexto:
      'En torno a $5.000.000 netos referenciales (puede variar según convocatoria regional o línea sostenible)',
    cofinanciamientoMaxPct: 98,
    aportePropioMinPct: 2,
    modalidadAporte: 'sobre_subsidio',
    cubreIva: false,
    requierePrimeraCategoria: 'si',
    topeVentasUF: 25_000,
    requiereVentas: true,
    ventanaHabitual: 'Primer a segundo trimestre (según convocatoria regional y líneas sectoriales)',
    requisitos: [
      'Empresa formalizada con inicio de actividades vigente en primera categoría ante el SII (persona natural con giro o persona jurídica).',
      'Ventas anuales demostrables inferiores a 25.000 UF (y cumplimiento del piso mínimo de ventas fijado en la convocatoria regional).',
      'Sin deudas laborales, previsionales ni tributarias morosas al postular y formalizar.',
      'Representante legal o titular sin inscripción vigente en el Registro Nacional de Deudores de Pensiones de Alimentos.',
      'Aporte empresarial porcentual fijado en las bases regionales (habitualmente 2% a 5% sobre el subsidio) más el 19% de IVA de las facturas.',
    ],
    pasosPostulacion: [
      'Verifica tu carpeta tributaria del SII, formularios F29 de los últimos 12 meses y ausencia de multas laborales o previsionales.',
      'Ingresa a sercotec.cl con la cuenta de tu empresa y selecciona la convocatoria Crece abierta en tu región.',
      'Completa el diagnóstico empresarial y detalla el plan de inversión en activos productivos, infraestructura, capital de trabajo o gestión.',
      'Adjunta el video pitch y la documentación exigida por las bases regionales antes del cierre.',
      'Supera la evaluación técnica y de comité; al adjudicar, firma el contrato con el agente operador y aporta tu cofinanciamiento e IVA.',
    ],
    faq: [
      {
        question: '¿El IVA que pago en Fondo Crece se pierde o se recupera?',
        answer:
          'A diferencia de una persona sin inicio de actividades, una empresa afecta a IVA en primera categoría debe desembolsar el 19% en caja al momento de facturar las compras, pero luego lo declara como crédito fiscal IVA en su Formulario 29 mensual contra sus ventas afectas.',
      },
      {
        question: '¿Puedo postular a Crece si mi empresa tiene menos de un año y aún no vende?',
        answer:
          'Por regla general Crece exige ventas demostrables en el periodo tributario previo; solo algunas convocatorias regionales especiales flexibilizan el mínimo de ventas. Si todavía no tienes ventas ni primera categoría, corresponde Capital Semilla o Capital Abeja.',
      },
      {
        question: '¿Cuánto es el aporte empresarial en Crece SERCOTEC?',
        answer:
          'Cada región publica su porcentaje en las bases vigentes (habitualmente entre 2% y 5% del subsidio). Para un subsidio referencial de $5.000.000 con 2% de aporte son $100.000 netos, más el IVA del 19% sobre el total neto facturado.',
      },
    ],
    fuentes: [
      { label: 'SERCOTEC — Fondo Crece', href: 'https://www.sercotec.cl/' },
      { label: 'ChileAtiende — Crece Fondo de Desarrollo de Negocios', href: 'https://www.chileatiende.gob.cl/' },
      { label: 'SII — IVA y créditos fiscales', href: 'https://www.sii.cl/destacados/iva/' },
    ],
    resumen:
      'Subsidio referencial en torno a $5.000.000 netos para fortalecer micro y pequeñas empresas formalizadas con ventas anuales bajo 25.000 UF. Cubre inversión productiva y gestión con aporte empresarial e IVA a cargo de la empresa.',
    seoTitle: 'Fondo Crece SERCOTEC 2027: requisitos Pyme',
    seoDescription:
      'Fondo Crece SERCOTEC 2027 para micro y pequeñas empresas (<25.000 UF): subsidio referencial de $5.000.000 netos, aporte propio, IVA crédito fiscal y requisitos.',
  },
  {
    slug: 'digitaliza-tu-pyme-sercotec',
    nombre: 'Digitaliza tu Pyme / Ruta Digital (SERCOTEC)',
    institucion: 'SERCOTEC',
    perfilObjetivo:
      'MIPYMES formalizadas en primera categoría SII que buscan incorporar herramientas digitales, hardware, software, e-commerce o marketing digital.',
    montoMaxClp: null,
    montoReferencialTexto:
      'Variable según convocatoria regional vigente (Kit Digital / fortalecimiento digital con aporte propio e IVA)',
    cofinanciamientoMaxPct: 95,
    aportePropioMinPct: 5,
    modalidadAporte: 'sobre_subsidio',
    cubreIva: false,
    requierePrimeraCategoria: 'si',
    requiereCursosSercotec: true,
    topeVentasUF: 25_000,
    ventanaHabitual: 'Convocatorias regionales a lo largo del año (sujetas a disponibilidad presupuestaria)',
    requisitos: [
      'Micro o pequeña empresa con inicio de actividades vigente en primera categoría SII.',
      'Aprobar los cursos o diagnósticos de madurez digital en la plataforma Ruta Digital / SERCOTEC cuando las bases lo exijan.',
      'No registrar deudas laborales, previsionales ni tributarias morosas.',
      'Sin inscripción vigente en el Registro Nacional de Deudores de Pensiones de Alimentos.',
      'Aporte empresarial definido en las bases regionales más el 19% de IVA de las compras.',
    ],
    pasosPostulacion: [
      'Realiza el autodiagnóstico digital y completa los módulos gratuitos en la plataforma de capacitación de SERCOTEC.',
      'Revisa en sercotec.cl si existe convocatoria regional activa de Ruta Digital o Kit Digital para tu región.',
      'Define tu presupuesto de software, equipamiento tecnológico, tienda en línea o pauta digital según los ítems financiables.',
      'Postula en línea adjuntando carpeta tributaria y respaldos exigidos; ejecuta las adquisiciones tras firmar contrato.',
    ],
    faq: [
      {
        question: '¿Qué gastos suelen ser financiables en Digitaliza tu Pyme?',
        answer:
          'Según las bases de cada convocatoria regional, suele incluir computadores o puntos de venta (POS), licencias de software contable o ERP, desarrollo de sitio web o e-commerce y capacitación digital. Siempre confirma los topes por ítem en las bases.',
      },
      {
        question: '¿El subsidio cubre el IVA de los computadores o licencias?',
        answer:
          'No. Como los demás subsidios SERCOTEC, el financiamiento es neto de impuestos: la empresa paga el aporte empresarial y el 19% de IVA de las facturas.',
      },
      {
        question: '¿Puedo hacer los cursos de Ruta Digital antes de que abra el concurso?',
        answer:
          'Sí. Completar los cursos gratuitos con anticipación evita quedar fuera por plazos cortos cuando se abre la ventanilla regional.',
      },
    ],
    fuentes: [
      { label: 'SERCOTEC — Programas de digitalización', href: 'https://www.sercotec.cl/' },
      { label: 'Portal de Capacitación SERCOTEC', href: 'https://capacitacion.sercotec.cl/' },
      { label: 'ChileAtiende — Apoyo a MIPYMES', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Línea de fortalecimiento digital de SERCOTEC para MIPYMES formalizadas en primera categoría. Apoya hardware, software, e-commerce y marketing digital según montos de bases regionales vigentes.',
    seoTitle: 'Digitaliza tu Pyme SERCOTEC 2027: bases',
    seoDescription:
      'Requisitos, ítems financiables, cálculo de aporte propio e IVA y pasos para postular a Digitaliza tu Pyme / Ruta Digital SERCOTEC 2027.',
  },
  {
    slug: 'mejora-negocios-sercotec',
    nombre: 'MejoraNegocios (SERCOTEC)',
    institucion: 'SERCOTEC',
    perfilObjetivo:
      'MIPYMES formalizadas en primera categoría SII que requieren asesoría técnica especializada y mejora de gestión empresarial.',
    montoMaxClp: null,
    montoReferencialTexto:
      'Variable según convocatoria regional vigente (asesoría técnica especializada y gestión empresarial)',
    cofinanciamientoMaxPct: 90,
    aportePropioMinPct: 10,
    modalidadAporte: 'sobre_subsidio',
    cubreIva: false,
    requierePrimeraCategoria: 'si',
    topeVentasUF: 25_000,
    ventanaHabitual: 'Convocatorias regionales periódicas según presupuesto anual de cada dirección regional',
    requisitos: [
      'Empresa formalizada con inicio de actividades en primera categoría SII dentro de los tramos de ventas fijados por SERCOTEC.',
      'Contar con diagnóstico o necesidad concreta de asesoría técnica (finanzas, procesos, normativa, marca o gestión).',
      'Sin deudas laborales, previsionales ni tributarias morosas.',
      'Sin inscripción vigente en el Registro Nacional de Deudores de Pensiones de Alimentos.',
      'Disponibilidad para aportar el cofinanciamiento empresarial y el IVA correspondiente a las prestaciones afectas.',
    ],
    pasosPostulacion: [
      'Consulta en sercotec.cl o en tu Centro de Negocios SERCOTEC si la línea MejoraNegocios está abierta en tu región.',
      'Identifica la brecha técnica de tu empresa y cotiza el servicio con consultores o proveedores habilitados según bases.',
      'Completa el formulario de postulación en línea con tus antecedentes tributarios vigentes.',
      'Ejecuta el plan de asesoría junto al agente operador y rinde los entregables e hitos pactados.',
    ],
    faq: [
      {
        question: '¿MejoraNegocios financia maquinaria o solo asesoría?',
        answer:
          'El foco principal de MejoraNegocios es la asesoría técnica y gestión empresarial especializada. Para compra de maquinaria o infraestructura productiva conviene revisar Fondo Crece.',
      },
      {
        question: '¿Los Centros de Negocios SERCOTEC reemplazan a MejoraNegocios?',
        answer:
          'Son complementarios. Los Centros de Negocios ofrecen acompañamiento gratuito continuo durante todo el año, mientras MejoraNegocios cofinancia consultorías técnicas específicas sujetas a convocatoria.',
      },
      {
        question: '¿Si contrato un consultor con boleta de honorarios pago IVA?',
        answer:
          'Las boletas de honorarios están exentas de IVA (tienen retención de segunda categoría), mientras las facturas de consultoras afectas sí pagan 19% de IVA a cargo de la empresa. Confirma qué tipo de proveedor admiten las bases.',
      },
    ],
    fuentes: [
      { label: 'SERCOTEC — Programas de asesoría y gestión', href: 'https://www.sercotec.cl/' },
      { label: 'ChileAtiende — Apoyo a empresas', href: 'https://www.chileatiende.gob.cl/' },
      {
        label: 'SII — Formalización empresarial',
        href: 'https://www.sii.cl/siieduca/aprende-con-nosotros/inicio-de-actividades-y-formalizacion-de-un-negocio.html',
      },
    ],
    resumen:
      'Cofinanciamiento SERCOTEC orientado a asesoría técnica y mejora de gestión empresarial para MIPYMES formalizadas en primera categoría, sujeto a bases y montos de cada convocatoria regional.',
    seoTitle: 'MejoraNegocios SERCOTEC 2027: asesoría',
    seoDescription:
      'Cómo funciona MejoraNegocios de SERCOTEC en 2027: asesoría técnica para MIPYMES formalizadas, requisitos, aporte propio y relación con Centros de Negocios.',
  },
  {
    slug: 'almacenes-de-chile-sercotec',
    nombre: 'Almacenes de Chile (SERCOTEC)',
    institucion: 'SERCOTEC',
    perfilObjetivo:
      'Almacenes de barrio y minimarkets formalizados en primera categoría SII que buscan capacitación, equipamiento, infraestructura y capital de trabajo.',
    montoMaxClp: null,
    montoReferencialTexto:
      'Variable según convocatoria regional vigente (capacitación + inversión en equipamiento, infraestructura y capital de trabajo)',
    cofinanciamientoMaxPct: 95,
    aportePropioMinPct: 5,
    modalidadAporte: 'sobre_subsidio',
    cubreIva: false,
    requierePrimeraCategoria: 'si',
    requiereCursosSercotec: true,
    topeVentasUF: 25_000,
    ventanaHabitual: 'Convocatorias regionales anuales (sujetas a calendario SERCOTEC)',
    requisitos: [
      'Tener un almacén de barrio o negocio del giro compatible con inicio de actividades vigente en primera categoría SII.',
      'Aprobar el curso en línea gratuito de Almacenes de Chile en el Portal de Capacitación SERCOTEC.',
      'Ventas netas anuales dentro de los topes MIPYME definidos por las bases regionales (generalmente bajo 25.000 UF o tramo menor específico del giro).',
      'Sin deudas laborales, previsionales ni tributarias morosas ni Registro Nacional de Deudores de Pensiones de Alimentos.',
      'Contar con el aporte empresarial fijado en bases más el 19% de IVA de las compras netas.',
    ],
    pasosPostulacion: [
      'Inscríbete gratis en el curso virtual de Almacenes de Chile en capacitacion.sercotec.cl y obtén tu certificado de aprobación.',
      'Verifica que tu código de actividad económica en el SII y patente comercial correspondan al giro de almacén.',
      'Revisa la apertura de la convocatoria en tu región en sercotec.cl y descarga las bases oficiales.',
      'Formula tu plan de inversiones (vitrinas refrigeradas, balanzas, estanterías, punto de venta, habilitación o mercadería según tope).',
      'Envía la postulación con tus respaldos tributarios y ejecuta las compras junto al agente operador si adjudicas.',
    ],
    faq: [
      {
        question: '¿Qué giro del SII debe tener mi negocio para Almacenes de Chile?',
        answer:
          'Las bases especifican los códigos de actividad económica habilitados (almacenes pequeños, minimarkets, bazares de alimentos, panaderías o rubros afines según convocatoria). Revisa el anexo de giros antes de postular.',
      },
      {
        question: '¿Puedo comprar mercadería para reventa con el fondo?',
        answer:
          'Las convocatorias suelen permitir un porcentaje acotado para capital de trabajo (mercadería e insumos), reservando la mayor parte a equipamiento, infraestructura y asistencia técnica.',
      },
      {
        question: '¿El curso en línea es requisito aunque lleve años atendiendo mi almacén?',
        answer:
          'Sí. Aprobar la capacitación virtual de Almacenes de Chile suele ser requisito habilitante para postular al fondo concursable cuando abre la convocatoria regional.',
      },
    ],
    fuentes: [
      { label: 'SERCOTEC — Almacenes de Chile', href: 'https://www.sercotec.cl/' },
      { label: 'Portal de Capacitación SERCOTEC', href: 'https://capacitacion.sercotec.cl/' },
      { label: 'ChileAtiende — Programas SERCOTEC', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Programa SERCOTEC especializado para almacenes de barrio formalizados en primera categoría. Combina capacitación gratuita obligatoria con subsidio regional para equipamiento, infraestructura y capital de trabajo.',
    seoTitle: 'Almacenes de Chile SERCOTEC 2027: requisitos',
    seoDescription:
      'Requisitos, curso previo obligatorio, cálculo de aporte e IVA y rubros cubiertos por el fondo Almacenes de Chile SERCOTEC 2027.',
  },

  // ============================================
  // CORFO (7–12)
  // ============================================
  {
    slug: 'semilla-inicia-corfo',
    nombre: 'Semilla Inicia (CORFO)',
    institucion: 'CORFO',
    perfilObjetivo:
      'Emprendimientos innovadores SIN ventas previas: personas naturales mayores de 18 años o personas jurídicas con hasta 18 meses de inicio de actividades.',
    montoMaxClp: 15_000_000,
    montoRangoClp: { min: 15_000_000, max: 17_000_000 },
    montoReferencialTexto:
      'Hasta $15.000.000 (75% cofinanciamiento CORFO) o hasta $17.000.000 (85% CORFO) con liderazgo femenino',
    cofinanciamientoMaxPct: 75,
    aportePropioMinPct: 25,
    modalidadAporte: 'porcentaje_proyecto',
    cubreIva: false,
    requierePrimeraCategoria: 'opcional',
    antiguedadMaxMeses: 18,
    prohibeVentas: true,
    requiereInnovacion: true,
    bonusLiderazgoFemenino: {
      montoMaxClp: 17_000_000,
      cofinanciamientoPct: 85,
    },
    ventanaHabitual: 'Convocatorias nacionales y regionales (habitualmente 1 a 2 llamados al año en corfo.cl)',
    requisitos: [
      'Persona natural mayor de 18 años con residencia en Chile, o persona jurídica constituida en Chile con hasta 18 meses desde inicio de actividades en primera categoría SII.',
      'NO registrar ventas ni facturación previa vinculada al emprendimiento postulado.',
      'Presentar una solución con grado de innovación, diferenciación verificable y potencial de escalamiento nacional o internacional.',
      'Aportar al menos 25% del costo total del proyecto (o 15% si cumple criterios de liderazgo femenino establecidos en las bases).',
      'Sin deudas tributarias ni laborales impagas y sin inscripción vigente en el Registro Nacional de Deudores de Pensiones de Alimentos.',
    ],
    pasosPostulacion: [
      'Revisa las bases técnicas y administrativas de la convocatoria abierta en corfo.cl o fondos.gob.cl.',
      'Prepara el formulario de proyecto detallando problema, innovación frente a competidores, modelo de negocio, plan de trabajo y equipo.',
      'Estructura el presupuesto total del proyecto respetando el tope CORFO (75% hasta $15M u 85% hasta $17M con liderazgo femenino) y tu aporte.',
      'Graba un video pitch breve según las instrucciones exactas del llamado y verifica si exige entidad patrocinadora o incubadora.',
      'Envía la postulación en la plataforma CORFO antes de la fecha y hora de cierre (usualmente 15:00 o 16:00 horas).',
    ],
    faq: [
      {
        question: '¿Cuánto debo aportar en CORFO Semilla Inicia si pido el monto máximo?',
        answer:
          'Con el esquema estándar (75% CORFO hasta $15.000.000), el proyecto total alcanza $20.000.000 y tu aporte mínimo es $5.000.000 (25%). Con liderazgo femenino (85% CORFO hasta $17.000.000), el proyecto total sigue en $20.000.000 y tu aporte baja a $3.000.000 (15%).',
      },
      {
        question: '¿CORFO Semilla Inicia pide participación societaria (equity)?',
        answer:
          'No. Es un subsidio equity-free y no reembolsable: CORFO no toma acciones de tu empresa ni cobra intereses, siempre que rindas los gastos conforme a bases.',
      },
      {
        question: '¿Qué acredita el beneficio de liderazgo femenino en Semilla Inicia?',
        answer:
          'Las bases detallan el porcentaje mínimo de participación societaria de mujeres (o postulación como persona natural mujer) y roles de representación exigidos para acceder al 85% de cofinanciamiento y tope de $17.000.000.',
      },
      {
        question: '¿Puedo postular con un negocio tradicional como una cafetería o tienda de ropa?',
        answer:
          'Solo si incorpora un componente real de innovación tecnológica, de modelo de negocio o proceso escalable. Para negocios locales tradicionales sin innovación tecnológica suelen encajar mejor Capital Semilla o Capital Abeja de SERCOTEC.',
      },
    ],
    fuentes: [
      { label: 'CORFO — Semilla Inicia', href: 'https://www.corfo.cl/' },
      { label: 'Fondos.gob.cl — Convocatorias CORFO', href: 'https://www.fondos.gob.cl/' },
      { label: 'ChileAtiende — Semilla Inicia CORFO', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Subsidio equity-free de CORFO para emprendimientos innovadores sin ventas (persona natural o empresa hasta 18 meses). Financia hasta $15.000.000 (75%) o hasta $17.000.000 (85%) con liderazgo femenino.',
    seoTitle: 'Semilla Inicia CORFO 2027: hasta $17 millones',
    seoDescription:
      'CORFO Semilla Inicia 2027: hasta $15M (75%) o $17M (85%) con liderazgo femenino para proyectos innovadores sin ventas. Calcula tu aporte y revisa requisitos.',
  },
  {
    slug: 'semilla-expande-corfo',
    nombre: 'Semilla Expande (CORFO)',
    institucion: 'CORFO',
    perfilObjetivo:
      'Empresas innovadoras formalizadas con menos de 36 meses de inicio de actividades y primeras ventas demostrables (hasta $80.000.000 anuales referenciales).',
    montoMaxClp: 45_000_000,
    montoRangoClp: { min: 25_000_000, max: 45_000_000 },
    montoReferencialTexto:
      'Hasta $45.000.000 en dos etapas: Etapa 1 hasta $25.000.000 + Etapa 2 hasta $20.000.000 (hasta 75% CORFO)',
    cofinanciamientoMaxPct: 75,
    aportePropioMinPct: 25,
    modalidadAporte: 'porcentaje_proyecto',
    cubreIva: false,
    requierePrimeraCategoria: 'si',
    antiguedadMaxMeses: 36,
    topeVentasClp: 80_000_000,
    requiereVentas: true,
    requiereInnovacion: true,
    ventanaHabitual: 'Convocatorias nacionales y regionales (1 a 2 llamados al año según presupuesto CORFO)',
    requisitos: [
      'Persona jurídica constituida en Chile con menos de 36 meses de inicio de actividades en primera categoría ante el SII.',
      'Acreditar primeras ventas netas demostrables del producto o servicio innovador, hasta un techo referencial de $80.000.000 anuales.',
      'Contar con tracción comercial inicial y plan claro de crecimiento, expansión comercial o levantamiento de capital.',
      'Aporte empresarial mínimo del 25% del costo total del proyecto (verifica si existen bonificaciones de género vigentes en las bases del llamado).',
      'Situación tributaria, laboral y previsional al día, sin deuda vigente en el Registro Nacional de Deudores de Pensiones de Alimentos.',
    ],
    pasosPostulacion: [
      'Verifica en tu carpeta tributaria del SII la fecha exacta de inicio de actividades (<36 meses) y ventas netas acumuladas.',
      'Descarga las bases de Semilla Expande en corfo.cl y confirma si exige entidad patrocinadora para la ejecución.',
      'Estructura el plan de expansión comercial de Etapa 1 (hasta $25.000.000 CORFO) y las métricas que gatillan la extensión de Etapa 2 (hasta $20.000.000 adicionales).',
      'Presupuesta tu aporte mínimo del 25% y asegúrate de contemplar flujo de caja para el IVA de compras afectas.',
      'Envía formulario, estados de ventas y video pitch dentro del plazo oficial.',
    ],
    faq: [
      {
        question: '¿Los $45.000.000 de Semilla Expande se entregan todos juntos al inicio?',
        answer:
          'No. El financiamiento se divide en dos fases: una Etapa 1 de hasta $25.000.000 y una extensión opcional de Etapa 2 por hasta $20.000.000 adicionales condicionada al cumplimiento de metas comerciales y evaluación de avance.',
      },
      {
        question: '¿Cuánto aporte propio exige Etapa 1 al máximo ($25.000.000 CORFO)?',
        answer:
          'Con 75% de cofinanciamiento CORFO, pedir $25.000.000 implica un proyecto neto total de $33.333.333 y un aporte empresarial mínimo de $8.333.333 (25%). Al completar los $45.000.000 totales, el aporte acumulado alcanza $15.000.000.',
      },
      {
        question: '¿Puedo postular como persona natural sin empresa constituida?',
        answer:
          'No. A diferencia de Semilla Inicia, Semilla Expande exige empresa formalizada en primera categoría con ventas facturadas demostrables.',
      },
    ],
    fuentes: [
      { label: 'CORFO — Semilla Expande', href: 'https://www.corfo.cl/' },
      { label: 'Fondos.gob.cl — Semilla Expande', href: 'https://www.fondos.gob.cl/' },
      { label: 'ChileAtiende — Semilla Expande', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Subsidio equity-free de CORFO para startups y empresas innovadoras con menos de 36 meses y primeras ventas (hasta $80M ref.). Entrega hasta $45.000.000 en dos etapas con hasta 75% de cofinanciamiento.',
    seoTitle: 'Semilla Expande CORFO 2027: hasta $45M',
    seoDescription:
      'Semilla Expande CORFO 2027: hasta $25M en Etapa 1 y $20M en Etapa 2 (75% cofinanciamiento) para empresas innovadoras <36 meses con primeras ventas.',
  },
  {
    slug: 'innova-region-corfo',
    nombre: 'Innova Región (CORFO)',
    institucion: 'CORFO',
    perfilObjetivo:
      'Empresas formalizadas en primera categoría SII que desarrollan prototipos o soluciones innovadoras con impacto productivo en su región.',
    montoMaxClp: 60_000_000,
    montoReferencialTexto:
      'Hasta $60.000.000 referenciales (70% a 80% de cofinanciamiento según comité regional y enfoque)',
    cofinanciamientoMaxPct: 80,
    aportePropioMinPct: 20,
    modalidadAporte: 'porcentaje_proyecto',
    cubreIva: false,
    requierePrimeraCategoria: 'si',
    requiereInnovacion: true,
    ventanaHabitual: 'Convocatorias focalizadas por Comité de Desarrollo Productivo Regional a lo largo del año',
    requisitos: [
      'Empresa o persona natural con giro en primera categoría SII con pertinencia territorial en la región convocante.',
      'Propuesta de desarrollo y validación técnica/comercial de un prototipo o solución innovadora nueva o significativamente mejorada.',
      'Cofinanciamiento propio entre 20% y 30% según tamaño de empresa y reglas del comité regional (revisar proporción pecuniaria vs valorizada).',
      'Situación tributaria, laboral y previsional vigente, sin bloqueo en el Registro Nacional de Deudores de Pensiones de Alimentos.',
    ],
    pasosPostulacion: [
      'Identifica el llamado regional vigente de Innova Región en corfo.cl o el sitio del Comité de Desarrollo Productivo de tu región.',
      'Verifica la focalización temática (sostenibilidad, descarbonización, agroindustria, turismo, minería u otra prioridad regional).',
      'Prepara el plan de validación del prototipo, hitos técnicos, presupuesto neto y cartas de respaldo si participan asociados.',
      'Ingresa la postulación en la plataforma de CORFO y responde eventuales aclaraciones de admisibilidad.',
    ],
    faq: [
      {
        question: '¿Innova Región aplica en todo Chile con las mismas fechas?',
        answer:
          'No. Cada dirección regional o Comité de Desarrollo Productivo Regional abre sus propias convocatorias, focos temáticos y porcentajes de cofinanciamiento (habitualmente 70% a 80%, con mayor cobertura para MIPYMES o proyectos sostenibles).',
      },
      {
        question: '¿Puedo incluir sueldos del equipo técnico en el presupuesto de Innova Región?',
        answer:
          'Las bases técnicas de CORFO suelen permitir cofinanciar personal preexistente o nuevo dedicado al proyecto dentro de topes porcentuales específicos y sin IVA en remuneraciones. Revisa el manual de rendiciones vigente.',
      },
      {
        question: '¿Qué diferencia a Innova Región de Crea y Valida?',
        answer:
          'Innova Región se orienta a innovación productiva y validación de prototipos de impacto regional (hasta ~$60M ref.), mientras Crea y Valida apunta a proyectos de mayor complejidad tecnológica con I+D formal y madurez TRL ≥ 4 (hasta $180M–$220M).',
      },
    ],
    fuentes: [
      { label: 'CORFO — Innova Región', href: 'https://www.corfo.cl/' },
      { label: 'Fondos.gob.cl — Convocatorias regionales CORFO', href: 'https://www.fondos.gob.cl/' },
      { label: 'ChileAtiende — Fondos de innovación CORFO', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Instrumento regional de CORFO para empresas en primera categoría que desarrollan y validan prototipos innovadores con impacto territorial. Cofinancia hasta $60.000.000 referenciales (70%–80%).',
    seoTitle: 'Innova Región CORFO 2027: bases y monto',
    seoDescription:
      'Innova Región CORFO 2027: hasta $60.000.000 referenciales (70%–80% cofinanciamiento) para empresas en 1ª categoría con prototipos de impacto regional.',
  },
  {
    slug: 'crea-y-valida-corfo',
    nombre: 'Crea y Valida I+D (CORFO)',
    institucion: 'CORFO',
    perfilObjetivo:
      'Empresas formalizadas con al menos 24 meses de inicio de actividades y ventas demostrables que validan innovaciones basadas en I+D (TRL ≥ 4).',
    montoMaxClp: 180_000_000,
    montoRangoClp: { min: 180_000_000, max: 220_000_000 },
    montoReferencialTexto:
      'Hasta $180.000.000 en proyectos individuales y hasta $220.000.000 en proyectos colaborativos (aprox. 60%–80% para MIPYMES)',
    cofinanciamientoMaxPct: 80,
    aportePropioMinPct: 20,
    modalidadAporte: 'porcentaje_proyecto',
    cubreIva: false,
    requierePrimeraCategoria: 'si',
    antiguedadMinMeses: 24,
    requiereVentas: true,
    requiereInnovacion: true,
    ventanaHabitual: 'Convocatorias nacionales anuales en corfo.cl (línea I+D empresarial y colaborativa)',
    requisitos: [
      'Empresa constituida en Chile con al menos 24 meses de antigüedad desde inicio de actividades en primera categoría SII.',
      'Acreditar ventas demostrables en los períodos tributarios exigidos por las bases.',
      'Proyecto con componente verificable de Investigación y Desarrollo (I+D), incertidumbre tecnológica y madurez mínima (referencia TRL ≥ 4 al validar).',
      'Cofinanciamiento empresarial creciente según tamaño de empresa (en MIPYMES el subsidio suele moverse entre 60% y 80%; menor en empresas grandes).',
      'En modalidad colaborativa (hasta $220M), vincular a una entidad de investigación, universidad o centro tecnológico inscrito o habilitado.',
    ],
    pasosPostulacion: [
      'Evalúa si tu iniciativa tiene desafío real de I+D (riesgo tecnológico no resoluble con ingeniería estándar) y define si postulas individual o colaborativo.',
      'Descarga las bases de Crea y Valida en corfo.cl y revisa el porcentaje exacto de cofinanciamiento según tu tamaño de ventas SII.',
      'Formula el plan de trabajo técnico, ensayos de validación, equipo I+D, propiedad intelectual y presupuesto con aportes pecuniarios y valorizados.',
      'Reúne las cartas de compromiso de la entidad colaboradora (si corresponde) y respaldos financieros/tributarios.',
      'Envía la postulación en la plataforma CORFO dentro de la ventana vigente.',
    ],
    faq: [
      {
        question: '¿Qué significa que un proyecto tenga TRL ≥ 4 en Crea y Valida?',
        answer:
          'La escala TRL (Technology Readiness Level) mide la madurez de una tecnología del 1 al 9. Un proyecto orientado a validación desde TRL 4 ya superó la prueba de concepto inicial y busca validar componentes o prototipos en entorno de laboratorio relevante o piloto.',
      },
      {
        question: '¿Por qué el tope sube de $180.000.000 a $220.000.000 en modalidad colaborativa?',
        answer:
          'CORFO incentiva la vinculación empresa-academia o centros de I+D permitiendo un subsidio mayor cuando parte sustancial de la investigación y validación se ejecuta en colaboración con una entidad especialista.',
      },
      {
        question: '¿Cómo cambia el porcentaje de aporte propio si mi empresa es mediana o grande?',
        answer:
          'El cofinanciamiento estatal de Crea y Valida es decreciente según el tamaño de la empresa: micro y pequeñas acceden a porcentajes más altos (hasta ~80% según bases y enfoque sostenible), mientras empresas medianas y grandes aportan una fracción mayor.',
      },
    ],
    fuentes: [
      { label: 'CORFO — Crea y Valida', href: 'https://www.corfo.cl/' },
      { label: 'Fondos.gob.cl — Innovación e I+D', href: 'https://www.fondos.gob.cl/' },
      { label: 'SII — Beneficios y normas tributarias I+D', href: 'https://www.sii.cl/' },
    ],
    resumen:
      'Fondo de CORFO para empresas con ≥24 meses y ventas que desarrollan y validan innovación con I+D. Cofinancia hasta $180.000.000 en proyectos individuales y hasta $220.000.000 en modalidad colaborativa.',
    seoTitle: 'Crea y Valida CORFO 2027: I+D y requisitos',
    seoDescription:
      'Crea y Valida CORFO 2027: hasta $180M individual y $220M colaborativo para empresas con ≥24 meses y proyectos I+D. Calcula aporte y revisa bases.',
  },
  {
    slug: 'activa-inversion-corfo',
    nombre: 'Activa Inversión / PAR (CORFO)',
    institucion: 'CORFO',
    perfilObjetivo:
      'PYMES formalizadas en primera categoría SII que requieren cofinanciar inversión productiva, equipamiento y capital de trabajo en su región.',
    montoMaxClp: null,
    montoReferencialTexto:
      'Monto y porcentaje definidos por cada Comité de Desarrollo Productivo Regional según foco productivo',
    cofinanciamientoMaxPct: 70,
    aportePropioMinPct: 30,
    modalidadAporte: 'porcentaje_proyecto',
    cubreIva: false,
    requierePrimeraCategoria: 'si',
    topeVentasUF: 100_000,
    ventanaHabitual: 'Convocatorias regionales focalizadas vía Comités de Desarrollo Productivo Regional',
    requisitos: [
      'Empresa formalizada en primera categoría SII que cumpla el tramo de ventas netas anuales definido por la convocatoria regional.',
      'Proyecto de inversión productiva (maquinaria, infraestructura, equipamiento, tecnología o capital de trabajo asociado) dentro de los sectores priorizados por la región.',
      'Aporte empresarial según las bases del comité regional (referencia habitual 30% a 40% del proyecto, sujeto a bono sostenible o emergencia).',
      'Situación tributaria y laboral al día y sin inscripción vigente en el Registro Nacional de Deudores de Pensiones de Alimentos.',
    ],
    pasosPostulacion: [
      'Consulta las convocatorias abiertas en corfo.cl filtrando por tu región o en el sitio del Comité de Desarrollo Productivo Regional.',
      'Revisa las bases específicas para confirmar el monto tope, porcentaje de cofinanciamiento y rubros habilitados.',
      'Reúne cotizaciones formales de la inversión productiva y tu carpeta tributaria del SII.',
      'Postula a través de la plataforma oficial o del agente operador intermediario designado por la convocatoria.',
    ],
    faq: [
      {
        question: '¿Activa Inversión exige que el proyecto sea innovación tecnológica disruptiva?',
        answer:
          'No necesariamente. A diferencia de Semilla o Crea y Valida, Activa Inversión / PAR busca impulsar inversión productiva, modernización, sostenibilidad o recuperación en PYMES tradicionales y regionales.',
      },
      {
        question: '¿Dónde veo si mi región tiene abierto un PAR o Activa Inversión en 2027?',
        answer:
          'Las convocatorias se publican de manera descentralizada en corfo.cl (buscador de programas por región) y en fondos.gob.cl.',
      },
      {
        question: '¿Activa Inversión cubre el IVA de las máquinas compradas?',
        answer:
          'No. El subsidio cofinancia montos netos; la empresa asume el flujo de caja del 19% de IVA al comprar y luego lo rebaja como crédito fiscal en su F29 si es contribuyente afecto.',
      },
    ],
    fuentes: [
      { label: 'CORFO — Programas y convocatorias regionales', href: 'https://www.corfo.cl/' },
      { label: 'Fondos.gob.cl — Fomento productivo regional', href: 'https://www.fondos.gob.cl/' },
      { label: 'ChileAtiende — Apoyo a PYMES', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Cofinanciamiento de inversión productiva y capital de trabajo para PYMES formalizadas operado mediante Comités de Desarrollo Productivo Regional de CORFO, con montos y focos definidos por cada región.',
    seoTitle: 'Activa Inversión CORFO 2027: PAR regional',
    seoDescription:
      'Activa Inversión y PAR CORFO 2027: cómo funcionan las convocatorias regionales para PYMES formalizadas, inversión productiva, aporte propio e IVA.',
  },
  {
    slug: 'garantia-fogain-corfo',
    nombre: 'Garantía FOGAIN (CORFO)',
    institucion: 'CORFO',
    perfilObjetivo:
      'Micro, pequeñas y medianas empresas formalizadas en primera categoría SII que solicitan créditos bancarios de inversión o capital de trabajo.',
    montoMaxClp: null,
    montoReferencialTexto:
      'Cobertura de garantía estatal parcial sobre créditos en bancos e instituciones financieras (no es subsidio directo)',
    cofinanciamientoMaxPct: 0,
    aportePropioMinPct: 0,
    modalidadAporte: 'garantia',
    cubreIva: true,
    requierePrimeraCategoria: 'si',
    esGarantia: true,
    topeVentasUF: 100_000,
    ventanaHabitual: 'Operación permanente durante todo el año a través de bancos e instituciones financieras intermediarias',
    requisitos: [
      'Ser empresa formalizada con ventas anuales dentro de los límites MIPYME definidos por CORFO (hasta 100.000 UF según línea vigente).',
      'Solicitar un crédito de inversión, capital de trabajo o refinanciamiento ante un banco, cooperativa o institución financiera con convenio FOGAIN.',
      'Aprobar la evaluación de riesgo crediticio de la institución financiera intermediaria.',
      'Cumplir el destino productivo de los recursos exigido por el reglamento FOGAIN.',
    ],
    pasosPostulacion: [
      'Prepara tu carpeta tributaria, balances o F29 y el detalle del crédito de inversión o capital de trabajo que necesitas.',
      'Acércate a tu banco, cooperativa de ahorro y crédito o entidad financiera que opere con garantías CORFO.',
      'Solicita expresamente que el financiamiento evalúe la incorporación de cobertura FOGAIN para reducir exigencias de garantías reales.',
      'Revisa la tasa de interés, comisión de garantía y condiciones del crédito antes de firmar el pagaré.',
    ],
    faq: [
      {
        question: '¿FOGAIN entrega dinero gratis que no se devuelve?',
        answer:
          'No. FOGAIN NO es un subsidio ni un bono: es un aval o garantía estatal que respalda parcialmente tu crédito frente al banco para facilitar el acceso o mejorar condiciones. El crédito siempre debe pagarse íntegramente al banco.',
      },
      {
        question: '¿Se postula a FOGAIN directamente en corfo.cl?',
        answer:
          'No. Se tramita directamente a través de los bancos, cooperativas e instituciones financieras intermediarias que mantienen convenios activos con CORFO.',
      },
      {
        question: '¿Puedo combinar un crédito con garantía FOGAIN y un subsidio SERCOTEC o CORFO?',
        answer:
          'En muchos casos las empresas usan crédito bancario con garantía estatal para financiar capital de trabajo o el aporte propio de inversiones, pero debes revisar en las bases del subsidio específico que no exista prohibición de doble financiamiento estatal del mismo ítem.',
      },
    ],
    fuentes: [
      { label: 'CORFO — Garantías FOGAIN', href: 'https://www.corfo.cl/' },
      { label: 'ChileAtiende — Acceso a financiamiento MIPYME', href: 'https://www.chileatiende.gob.cl/' },
      {
        label: 'SII — Carpeta tributaria electrónica',
        href: 'https://www.sii.cl/siieduca/aprende-con-nosotros/inicio-de-actividades-y-formalizacion-de-un-negocio.html',
      },
    ],
    resumen:
      'Aval estatal administrado por CORFO ante bancos e instituciones financieras para facilitar créditos de inversión y capital de trabajo a MIPYMES. No es subsidio en efectivo sino garantía crediticia.',
    seoTitle: 'Garantía FOGAIN CORFO 2027: aval créditos',
    seoDescription:
      'Qué es la Garantía FOGAIN CORFO 2027, cómo solicitarla en bancos, en qué se diferencia de un subsidio no reembolsable y requisitos para MIPYMES.',
  },

  // ============================================
  // FOSIS (13–14)
  // ============================================
  {
    slug: 'emprendamos-semilla-fosis',
    nombre: 'Emprendamos Semilla (FOSIS)',
    institucion: 'FOSIS',
    perfilObjetivo:
      'Personas mayores de 18 años con una idea de negocio o emprendimiento inicial, dentro del 40% más vulnerable del Registro Social de Hogares (RSH), sin exigencia de inicio de actividades.',
    montoMaxClp: 600_000,
    montoRangoClp: { min: 430_000, max: 600_000 },
    montoReferencialTexto:
      '$430.000 a $600.000 referenciales en capital (IVA incluido) + capacitación y asesoría gratuita',
    cofinanciamientoMaxPct: 100,
    aportePropioMinPct: 0,
    modalidadAporte: 'sin_aporte',
    cubreIva: true,
    requierePrimeraCategoria: 'no',
    topeRsh: 40,
    ventanaHabitual: 'Convocatoria nacional habitual entre abril y mayo (postulación en fosis.gob.cl o ventanillaunicasocial.gob.cl)',
    requisitos: [
      'Ser mayor de 18 años con cédula de identidad vigente.',
      'Pertenecer al tramo del 40% de mayor vulnerabilidad según el Registro Social de Hogares (RSH).',
      'Tener una idea de negocio o un emprendimiento en etapa muy inicial y residir en una comuna con cupos disponibles.',
      'NO requiere inicio de actividades en el SII ni aporte propio en efectivo.',
      'Compromiso de asistir a los talleres de capacitación y asesoría gratuita que acompañan el capital.',
    ],
    pasosPostulacion: [
      'Verifica que tu Registro Social de Hogares esté actualizado y en tramo igual o inferior al 40% antes de abril.',
      'Durante la ventana de postulación, ingresa con ClaveÚnica a fosis.gob.cl o a ventanillaunicasocial.gob.cl.',
      'Completa el formulario de postulación describiendo tu idea de negocio, comuna y disponibilidad para capacitación.',
      'Si resultas seleccionado, asiste a los talleres obligatorios y arma tu plan de compras junto al equipo ejecutor FOSIS.',
      'Ejecuta las compras de herramientas, máquinas o insumos con boleta o factura respaldada según instrucciones del programa.',
    ],
    faq: [
      {
        question: '¿Debo poner plata de mi bolsillo o pagar el IVA aparte en Emprendamos Semilla FOSIS?',
        answer:
          'No. A diferencia de SERCOTEC, el capital de Emprendamos Semilla FOSIS ($430.000 a $600.000 referenciales) se ejecuta con presupuesto bruto (IVA incluido) y no exige cofinanciamiento obligatorio en efectivo.',
      },
      {
        question: '¿Puedo postular si mi RSH está en 50% o 60%?',
        answer:
          'Emprendamos Semilla exige RSH hasta 40%. Si tu hogar está entre 41% y 60% y ya tienes un negocio en funcionamiento, revisa las líneas Emprendamos Básico o Avanzado del FOSIS.',
      },
      {
        question: '¿Necesito iniciar actividades en el SII para postular a FOSIS Emprendamos Semilla?',
        answer:
          'No. El programa está diseñado justamente para personas sin formalización tributaria previa que necesitan despegar su actividad económica.',
      },
    ],
    fuentes: [
      { label: 'FOSIS — Programas Emprendamos', href: 'https://www.fosis.gob.cl/' },
      { label: 'Ventanilla Única Social — Postulación FOSIS', href: 'https://www.ventanillaunicasocial.gob.cl/' },
      { label: 'ChileAtiende — Emprendamos Semilla FOSIS', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Programa gratuito del FOSIS (ex Yo Emprendo Semilla) para personas mayores de 18 años con RSH ≤ 40% y sin inicio de actividades. Entrega $430.000 a $600.000 referenciales más capacitación y asesoría.',
    seoTitle: 'FOSIS Emprendamos Semilla 2027: fechas y postulación',
    seoDescription:
      'Requisitos, capital referencial ($430.000 a $600.000), RSH ≤ 40% y fechas esperadas para postular a FOSIS Emprendamos Semilla 2027 con ClaveÚnica.',
  },
  {
    slug: 'emprendamos-fosis',
    nombre: 'Emprendamos Básico / Avanzado (FOSIS)',
    institucion: 'FOSIS',
    perfilObjetivo:
      'Personas mayores de 18 años con un negocio en funcionamiento y Registro Social de Hogares (RSH) igual o inferior al 60%.',
    montoMaxClp: 800_000,
    montoRangoClp: { min: 600_000, max: 800_000 },
    montoReferencialTexto:
      '$600.000 a $800.000 referenciales en capital (IVA incluido) + talleres y acompañamiento gratuito',
    cofinanciamientoMaxPct: 100,
    aportePropioMinPct: 0,
    modalidadAporte: 'sin_aporte',
    cubreIva: true,
    requierePrimeraCategoria: 'opcional',
    topeRsh: 60,
    requiereVentas: true,
    ventanaHabitual: 'Convocatoria nacional habitual entre abril y mayo (fosis.gob.cl / ventanillaunicasocial.gob.cl)',
    requisitos: [
      'Ser mayor de 18 años con cédula de identidad vigente.',
      'Pertenecer al tramo de hasta el 60% en el Registro Social de Hogares (RSH).',
      'Tener un emprendimiento o microempresa ya en funcionamiento con ingresos regulares.',
      'Para la línea Avanzado, las bases regionales suelen exigir inicio de actividades en el SII (o formalización vigente) y cumplir topes de ventas.',
      'Disponibilidad para participar en los talleres de gestión y visitas de acompañamiento del programa.',
    ],
    pasosPostulacion: [
      'Actualiza tu ficha del Registro Social de Hogares para confirmar tramo ≤ 60% y revisa si tu comuna tiene cupos en Básico o Avanzado.',
      'Ingresa a fosis.gob.cl o ventanillaunicasocial.gob.cl con ClaveÚnica durante la convocatoria anual (habitualmente abril–mayo).',
      'Declara el rubro, antigüedad e ingresos estimados de tu negocio en funcionamiento y envía la postulación.',
      'Si eres seleccionado, cumple los talleres obligatorios y ejecuta el plan de compras autorizado junto a tu asesor FOSIS.',
    ],
    faq: [
      {
        question: '¿Cuándo conviene postular a Emprendamos Básico y cuándo a Avanzado?',
        answer:
          'Básico apunta a emprendimientos en funcionamiento aún informales o con ingresos iniciales, mientras Avanzado apoya negocios más consolidados y suele exigir inicio de actividades ante el SII y mayor grado de formalización.',
      },
      {
        question: '¿El capital de $600.000 a $800.000 exige poner un aporte propio?',
        answer:
          'En términos generales no exige un aporte porcentual como SERCOTEC ni separa el IVA; algunas líneas avanzadas regionales pueden contemplar aporte voluntario o contraparte menor según bases, por lo que conviene revisar el llamado de tu región.',
      },
      {
        question: '¿Puedo postular a FOSIS y a SERCOTEC al mismo tiempo?',
        answer:
          'Cada organismo revisa compatibilidad y doble financiamiento del Estado en sus bases. Quienes tienen RSH ≤ 60% suelen postular a FOSIS por su menor barrera de entrada y, si buscan montos mayores ($3,5M–$5M netos), evalúan SERCOTEC verificando sus requisitos de aporte e IVA.',
      },
    ],
    fuentes: [
      { label: 'FOSIS — Emprendamos Básico y Avanzado', href: 'https://www.fosis.gob.cl/' },
      { label: 'Ventanilla Única Social', href: 'https://www.ventanillaunicasocial.gob.cl/' },
      { label: 'ChileAtiende — Programas de emprendimiento FOSIS', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Apoyo del FOSIS para negocios en funcionamiento de personas con RSH ≤ 60%. Entrega entre $600.000 y $800.000 referenciales más talleres y acompañamiento (iniciación de actividades exigida en líneas avanzadas).',
    seoTitle: 'Emprendamos FOSIS 2027: Básico y Avanzado',
    seoDescription:
      'Emprendamos Básico y Avanzado FOSIS 2027: requisitos de RSH ≤ 60%, negocio en marcha, montos referenciales de $600.000 a $800.000 y fechas habituales.',
  },

  // ============================================
  // OTROS FONDOS CONCURSABLES ESTATALES (15–16)
  // ============================================
  {
    slug: 'fondo-social-presidente-republica',
    nombre: 'Fondo Social Presidente de la República',
    institucion: 'Estado / GORE',
    perfilObjetivo:
      'Organizaciones públicas o privadas sin fines de lucro (juntas de vecinos, clubes deportivos, centros de madres, fundaciones) con personalidad jurídica vigente.',
    montoMaxClp: null,
    montoReferencialTexto:
      'Montos definidos por línea (equipamiento comunitario o infraestructura social) en las bases vigentes de la Subsecretaría del Interior',
    cofinanciamientoMaxPct: 100,
    aportePropioMinPct: 0,
    modalidadAporte: 'sin_aporte',
    cubreIva: true,
    requierePrimeraCategoria: 'organizacion',
    ventanaHabitual: 'Convocatorias anuales (líneas FONDES / Nacional / Desconcentrado) publicadas en fondos.gob.cl',
    requisitos: [
      'Ser entidad pública o privada sin fines de lucro (junta de vecinos, club, corporación, fundación, comunidad indígena u organización comunitaria).',
      'Contar con personalidad jurídica vigente y directiva al día acreditada mediante certificado oficial.',
      'Inscripción vigente en el Registro Central de Colaboradores del Estado y Municipalidades (Ley 19.862).',
      'No mantener rendiciones de cuentas pendientes o rechazadas con el Ministerio del Interior ni organismos públicos.',
      'Cuenta bancaria a nombre de la organización (no se transfieren fondos a cuentas personales de dirigentes).',
    ],
    pasosPostulacion: [
      'Actualiza el certificado de vigencia de personalidad jurídica, directorio y Registro Ley 19.862 de tu organización.',
      'Ingresa a fondos.gob.cl con ClaveÚnica del representante legal y selecciona la convocatoria vigente del Fondo Social Presidente de la República.',
      'Elige la línea adecuada (equipamiento comunitario o infraestructura social) y reúne las cotizaciones formales solicitadas.',
      'Completa el formulario de impacto comunitario, adjunta el acta de asamblea que aprueba postular y envía antes del cierre.',
      'Si se adjudica, firma el convenio, ejecuta el gasto respetando las cotizaciones aprobadas y rinde el 100% de boletas o facturas.',
    ],
    faq: [
      {
        question: '¿Puede postular una pyme o emprendedor individual al Fondo Social Presidente de la República?',
        answer:
          'No. Este fondo está reservado exclusivamente para organizaciones públicas o privadas sin fines de lucro que ejecuten proyectos de beneficio comunitario.',
      },
      {
        question: '¿Se puede recibir el dinero en la CuentaRUT del presidente de la junta de vecinos?',
        answer:
          'No. Las bases exigen una cuenta bancaria institucional a nombre de la persona jurídica sin fines de lucro para garantizar trazabilidad y rendición.',
      },
      {
        question: '¿El presupuesto de la organización debe incluir IVA?',
        answer:
          'Sí. Las organizaciones sin fines de lucro que no recuperan IVA cotizan y rinden sus proyectos con montos brutos (IVA incluido).',
      },
    ],
    fuentes: [
      { label: 'Fondos.gob.cl — Fondo Social Presidente de la República', href: 'https://www.fondos.gob.cl/' },
      { label: 'ChileAtiende — Fondo Social Presidente de la República', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Fondo de la Subsecretaría del Interior para organizaciones públicas y privadas sin fines de lucro con personalidad jurídica vigente. Financia equipamiento comunitario e infraestructura social según bases anuales.',
    seoTitle: 'Fondo Social Presidente de la República 2027',
    seoDescription:
      'Requisitos, personalidad jurídica, líneas de equipamiento e infraestructura social y pasos para postular al Fondo Social Presidente de la República 2027.',
  },
  {
    slug: 'fndr-8-por-ciento',
    nombre: 'FNDR 8% de Vinculación con la Comunidad (GORE)',
    institucion: 'Estado / GORE',
    perfilObjetivo:
      'Organizaciones privadas sin fines de lucro (juntas de vecinos, clubes, agrupaciones culturales, ambientales o deportivas) y municipalidades según bases de cada Gobierno Regional.',
    montoMaxClp: null,
    montoReferencialTexto:
      'Topes y líneas fijados anualmente por cada Gobierno Regional (GORE) en cultura, deporte, seguridad, social, medio ambiente e inclusión',
    cofinanciamientoMaxPct: 100,
    aportePropioMinPct: 0,
    modalidadAporte: 'sin_aporte',
    cubreIva: true,
    requierePrimeraCategoria: 'organizacion',
    ventanaHabitual: 'Primer semestre y convocatorias por etapas según el calendario propio de cada uno de los 16 Gobiernos Regionales',
    requisitos: [
      'Organización privada sin fines de lucro con personalidad jurídica vigente (usualmente con antigüedad mínima de 2 años según bases del GORE) o municipalidad habilitada.',
      'Directiva vigente, RUT institucional y registro activo en Ley 19.862 (Registro de Receptores de Fondos Públicos).',
      'Sin rendiciones pendientes ni observaciones impagas ante el Gobierno Regional.',
      'Proyecto enmarcado en alguna de las líneas habilitadas por el GORE: cultura, deporte, seguridad ciudadana, social, medio ambiente o inclusión.',
      'Cuenta bancaria a nombre de la organización y cumplimiento de los topes por línea fijados por el Consejo Regional (CORE).',
    ],
    pasosPostulacion: [
      'Ubica el portal del Gobierno Regional (GORE) de tu región o ingresa a fondos.gob.cl para descargar el instructivo 8% vigente.',
      'Revisa la antigüedad mínima de personalidad jurídica, los montos máximos por línea temática y los gastos financiables vs excluidos.',
      'Prepara el proyecto comunitario con objetivos medibles, beneficiarios directos, cronograma y al menos las cotizaciones exigidas por el GORE.',
      'Sube los certificados de vigencia, directorio, cuenta bancaria y declaración de no deuda a la plataforma regional antes del cierre.',
      'Al adjudicar, suscribe el convenio con el GORE, ejecuta las actividades y presenta la rendición financiera documentada en plazo.',
    ],
    faq: [
      {
        question: '¿Por qué cambian los montos y fechas del FNDR 8% entre regiones?',
        answer:
          'Cada uno de los 16 Gobiernos Regionales y su Consejo Regional (CORE) aprueba sus propias bases anuales, prioridades territoriales, topes por proyecto y fechas de apertura, por lo que no existe un monto único nacional.',
      },
      {
        question: '¿Las organizaciones recién creadas pueden postular al FNDR 8%?',
        answer:
          'Muchos GORE exigen al menos 2 años de antigüedad de la personalidad jurídica para líneas concursables abiertas, aunque algunos contemplan líneas iniciales con topes menores. Revisa la sección de admisibilidad de tu región.',
      },
      {
        question: '¿El FNDR 8% financia emprendimientos privados con fines de lucro?',
        answer:
          'No. El 8% de Vinculación con la Comunidad financia iniciativas de interés comunitario presentadas por instituciones sin fines de lucro y municipios. Para negocios privados corresponden SERCOTEC, CORFO o FOSIS.',
      },
    ],
    fuentes: [
      { label: 'Fondos.gob.cl — Concursos FNDR 8% Gobiernos Regionales', href: 'https://www.fondos.gob.cl/' },
      { label: 'ChileAtiende — Fondos concursables para organizaciones', href: 'https://www.chileatiende.gob.cl/' },
    ],
    resumen:
      'Fondo regional de Vinculación con la Comunidad (8% del FNDR) administrado por cada Gobierno Regional para organizaciones sin fines de lucro y municipios en cultura, deporte, seguridad, social, medio ambiente e inclusión.',
    seoTitle: 'FNDR 8% GORE 2027: bases y líneas regionales',
    seoDescription:
      'Cómo postular al FNDR 8% de Vinculación con la Comunidad 2027: líneas cultura, deporte, seguridad y social, requisitos de personalidad jurídica y bases GORE.',
  },
];

export function getFondoBySlug(slug: string): FondoConcursable | undefined {
  return FONDOS_CONCURSABLES_2027.find((fondo) => fondo.slug === slug);
}

export function normalizarTextoFondo(texto: string): string {
  return texto
    .toLocaleLowerCase('es-CL')
    .normalize('NFD')
    .replace(/\p{M}/gu, '');
}
