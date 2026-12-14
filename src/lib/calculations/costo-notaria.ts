// ============================================
// Calculadora Integral de Costos de Notaría en Chile (2026)
// ----------------------------------------------
// Arancel oficial máximo: Decreto Exento N° 587 (03-12-1998, mod. D.E. 201/2020)
// Conservadores de Bienes Raíces: Decreto Exento N° 588 (03-12-1998, mod. D.E. 200/2020)
// Transferencia vehicular: DL 3.063 / D.S. 2.385 art. 41 N° 7 (1,5%) + D.E. 690/2026 SRCeI
// Timbres y estampillas: DL 3.475 (exención compraventa art. 24 N° 6; mutuo 0,8% art. 1 N° 3)
// Referencias de mercado: aranceles públicos 2026 publicados bajo Ley 21.772 (Art. 401 bis N° 4 COT)
// ============================================

import { ARANCEL_NOTARIOS } from '@/lib/values/constants';
import {
  ARANCEL_CAV_2026,
  ARANCEL_DECLARACION_CONSENSUAL_2026,
  ARANCEL_INSCRIPCION_RVM_2026,
  IMPUESTO_TRANSFERENCIA_PCT,
} from '@/lib/calculations/transferencia-auto-usado';
import { formatCLP } from '@/lib/formatters';
import type { CalculatorResult } from '@/types/calculator';

export const BCN_DECRETO_587_URL =
  'https://www.bcn.cl/leychile/navegar?idNorma=127917';
export const BCN_DECRETO_588_URL =
  'https://www.bcn.cl/leychile/navegar?idNorma=127921';
export const BCN_LEY_21772_URL =
  'https://www.bcn.cl/leychile/navegar?idNorma=1217156';
export const BCN_LEY_21582_URL =
  'https://www.bcn.cl/leychile/navegar?idNorma=1194022';
export const CHILEATIENDE_TRANSFERENCIA_URL =
  'https://www.chileatiende.gob.cl/fichas/3409-transferencia-de-dominio-de-vehiculos-motorizados';
export const CBRS_INSCRIPCION_URL =
  'https://conservador.cl/portal/inscripcion_propiedad';
export const MI_DT_URL = 'https://midt.dirtrab.cl/';

export type ZonaNotaria = 'santiago' | 'regiones';

export type TipoTramiteNotaria =
  | 'compraventa'
  | 'traspaso_vehiculo'
  | 'finiquito'
  | 'hipoteca'
  | 'donacion'
  | 'promesa_compraventa'
  | 'contrato_arriendo'
  | 'autorizacion_viaje_menor'
  | 'declaracion_jurada'
  | 'autorizacion_firma'
  | 'carta_poder'
  | 'carta_renuncia'
  | 'fotocopia_legalizada'
  | 'mandato_escritura'
  | 'empresa_en_un_dia'
  | 'constitucion_sociedad'
  | 'testamento'
  | 'salvoconducto_mudanza'
  | 'protocolizacion'
  | 'visita_domicilio';

export interface TramiteNotariaCatalogoItem {
  id: TipoTramiteNotaria;
  categoria: 'Inmuebles' | 'Vehículos' | 'Laboral' | 'Trámites diarios' | 'Empresas y familia';
  nombre: string;
  arancelOficialResumen: string;
  articuloDecreto587: string;
  rangoMercadoChile2026: string;
  mercadoMin: number;
  mercadoRef: number;
  mercadoMax: number;
  otrosCobros: string;
  alternativaEconomica: string;
  usaMonto: boolean;
  usaZona: boolean;
  usaCopias: boolean;
}

export const TRAMITES_NOTARIA_CATALOGO: readonly TramiteNotariaCatalogoItem[] = [
  {
    id: 'compraventa',
    categoria: 'Inmuebles',
    nombre: 'Compraventa de casa o inmueble (escritura pública)',
    arancelOficialResumen: '$2.500 + 1‰ Stgo / 2‰ regiones (tope $128M) + carillas',
    articuloDecreto587: 'Art. 1° N° 1 y Art. 2°',
    rangoMercadoChile2026: '$130.000 – $350.000+ (según cuantía, redacción e instrucciones)',
    mercadoMin: 130_000,
    mercadoRef: 180_000,
    mercadoMax: 350_000,
    otrosCobros: 'CBR: 0,2% (tope $264.200 Stgo/Valpo/Viña/San Miguel) o 0,3% (tope $386.000 regiones). Exenta de timbres.',
    alternativaEconomica: 'Cotizar en 2–3 notarías (el CBR es fijo por comuna).',
    usaMonto: true,
    usaZona: true,
    usaCopias: false,
  },
  {
    id: 'traspaso_vehiculo',
    categoria: 'Vehículos',
    nombre: 'Traspaso / compraventa de vehículo usado',
    arancelOficialResumen: '$2.500 + 1‰ sobre tasación SII (tope oficial $10.000)',
    articuloDecreto587: 'Art. 1° N° 11',
    rangoMercadoChile2026: '$20.000 – $60.000 (solo gestión notarial)',
    mercadoMin: 20_000,
    mercadoRef: 33_000,
    mercadoMax: 60_000,
    otrosCobros: 'Impuesto municipal 1,5% (mayor entre precio y tasación SII) + RVM $39.240 + CAV $1.560 + multas $1.430.',
    alternativaEconomica: 'Registro Civil directo: $9.610 declaración consensual (+ $39.240 + 1,5%), sin honorario notarial.',
    usaMonto: true,
    usaZona: false,
    usaCopias: false,
  },
  {
    id: 'finiquito',
    categoria: 'Laboral',
    nombre: 'Firma / ratificación de finiquito laboral',
    arancelOficialResumen: '$500 a $3.000 según monto (tope $3.000 sobre $500.000)',
    articuloDecreto587: 'Art. 1° N° 5',
    rangoMercadoChile2026: '$3.000 – $5.000 (hasta $7.000 con custodia)',
    mercadoMin: 3_000,
    mercadoRef: 4_000,
    mercadoMax: 5_000,
    otrosCobros: 'Sin impuestos ni registro adicional.',
    alternativaEconomica: '$0 GRATIS en Mi DT en línea (ClaveÚnica) o presencial en la Inspección del Trabajo.',
    usaMonto: true,
    usaZona: false,
    usaCopias: true,
  },
  {
    id: 'hipoteca',
    categoria: 'Inmuebles',
    nombre: 'Mutuo hipotecario / Hipoteca de vivienda',
    arancelOficialResumen: '$2.500 + 1‰ Stgo / 2‰ regiones (tope $128M) + carillas',
    articuloDecreto587: 'Art. 1° N° 1 y Art. 2°',
    rangoMercadoChile2026: '$140.000 – $350.000+ (escritura + copias)',
    mercadoMin: 140_000,
    mercadoRef: 200_000,
    mercadoMax: 350_000,
    otrosCobros: 'CBR 0,2%–0,3% (tope $264.200/$386.000) + Impuesto de Timbres DL 3.475 (0,066%/mes, tope 0,8%).',
    alternativaEconomica: 'Revisar exención DFL 2 o rebaja de timbres en refinanciamiento (Ley 21.236).',
    usaMonto: true,
    usaZona: true,
    usaCopias: false,
  },
  {
    id: 'donacion',
    categoria: 'Inmuebles',
    nombre: 'Donación de inmueble (escritura pública)',
    arancelOficialResumen: '$2.500 + 1‰ Stgo / 2‰ regiones (tope $128M) + carillas',
    articuloDecreto587: 'Art. 1° N° 1 y Art. 2°',
    rangoMercadoChile2026: '$130.000 – $300.000+ (requiere insinuación judicial previa)',
    mercadoMin: 130_000,
    mercadoRef: 180_000,
    mercadoMax: 300_000,
    otrosCobros: 'CBR 0,2%–0,3%. Sin impuesto de timbres (puede aplicar Ley 16.271 de Herencias y Donaciones).',
    alternativaEconomica: 'Evaluar tramos exentos por parentesco en Ley 16.271 antes de escriturar.',
    usaMonto: true,
    usaZona: true,
    usaCopias: false,
  },
  {
    id: 'promesa_compraventa',
    categoria: 'Inmuebles',
    nombre: 'Promesa de compraventa de inmueble',
    arancelOficialResumen: '$2.500 escritura (exenta de recargo 1‰) o hasta $3.000 privada',
    articuloDecreto587: 'Art. 1° N° 1 inc. 2 / N° 5',
    rangoMercadoChile2026: '$30.000 – $40.000 (privada) · $60.000 – $150.000 (escritura pública)',
    mercadoMin: 30_000,
    mercadoRef: 60_000,
    mercadoMax: 150_000,
    otrosCobros: 'No se inscribe obligatoriamente en el CBR.',
    alternativaEconomica: 'Instrumento privado con autorización de firma suele costar menos de la mitad que escritura pública.',
    usaMonto: true,
    usaZona: false,
    usaCopias: false,
  },
  {
    id: 'contrato_arriendo',
    categoria: 'Trámites diarios',
    nombre: 'Contrato de arriendo (autorización de firmas)',
    arancelOficialResumen: '$500 a $3.000 según cuantía (cualquiera sea el N° de firmas)',
    articuloDecreto587: 'Art. 1° N° 5',
    rangoMercadoChile2026: '$10.000 – $25.000 (habitacional/comercial; +$2.000 aval)',
    mercadoMin: 10_000,
    mercadoRef: 14_000,
    mercadoMax: 25_000,
    otrosCobros: 'Sin registro obligatorio (salvo escritura pública en arriendos comerciales largos).',
    alternativaEconomica: 'Un contrato de arriendo entre partes es válido sin notaría; llevarlo redactado evita cobro de redacción.',
    usaMonto: true,
    usaZona: false,
    usaCopias: false,
  },
  {
    id: 'autorizacion_viaje_menor',
    categoria: 'Trámites diarios',
    nombre: 'Autorización de viaje de menor al extranjero',
    arancelOficialResumen: '$1.500 (incluye 3 copias del documento)',
    articuloDecreto587: 'Art. 1° N° 8',
    rangoMercadoChile2026: '$6.000 – $11.000 (1 o ambos padres, con FEA)',
    mercadoMin: 6_000,
    mercadoRef: 8_500,
    mercadoMax: 11_000,
    otrosCobros: 'Certificado de nacimiento para todo trámite ($0 gratis en registrocivil.cl).',
    alternativaEconomica: 'Llevar el certificado de nacimiento descargado gratis desde Registro Civil en línea.',
    usaMonto: false,
    usaZona: false,
    usaCopias: false,
  },
  {
    id: 'declaracion_jurada',
    categoria: 'Trámites diarios',
    nombre: 'Declaración jurada simple',
    arancelOficialResumen: '$500 (con una o más firmas)',
    articuloDecreto587: 'Art. 1° N° 10',
    rangoMercadoChile2026: '$3.000 – $6.500 ($6.000–$10.000 con testigos o redacción)',
    mercadoMin: 3_000,
    mercadoRef: 4_000,
    mercadoMax: 6_500,
    otrosCobros: 'Sin impuestos adicionales.',
    alternativaEconomica: 'Verifica si el trámite fue eliminado por la Ley 21.582 ("Chao Notarios") o acepta declaración simple.',
    usaMonto: false,
    usaZona: false,
    usaCopias: true,
  },
  {
    id: 'autorizacion_firma',
    categoria: 'Trámites diarios',
    nombre: 'Autorización de firma en documento privado',
    arancelOficialResumen: '$800 sin cuantía · $500 a $3.000 con cuantía',
    articuloDecreto587: 'Art. 1° N° 5',
    rangoMercadoChile2026: '$2.000 – $6.000 persona natural (hasta $14.000 contratos con monto alto)',
    mercadoMin: 2_000,
    mercadoRef: 3_500,
    mercadoMax: 6_000,
    otrosCobros: 'Sin impuestos adicionales (salvo pagarés/letras con impuesto DL 3.475).',
    alternativaEconomica: 'Consultar si la entidad acepta ClaveÚnica o Firma Electrónica Avanzada.',
    usaMonto: true,
    usaZona: false,
    usaCopias: true,
  },
  {
    id: 'carta_poder',
    categoria: 'Trámites diarios',
    nombre: 'Carta poder simple (o poder compra/venta vehículo)',
    arancelOficialResumen: '$800 ($0 GRATIS para pensiones, montepío y asignación familiar)',
    articuloDecreto587: 'Art. 1° N° 9',
    rangoMercadoChile2026: '$4.000 – $8.000 simple · $10.000 – $17.000 poder vehículo',
    mercadoMin: 4_000,
    mercadoRef: 6_000,
    mercadoMax: 12_000,
    otrosCobros: 'Sin impuestos adicionales.',
    alternativaEconomica: 'Por ley (D.E. 587 art. 1° N° 9) es $0 GRATIS para cobrar pensiones, retiro, montepío o asignación familiar.',
    usaMonto: false,
    usaZona: false,
    usaCopias: true,
  },
  {
    id: 'carta_renuncia',
    categoria: 'Laboral',
    nombre: 'Carta de renuncia laboral voluntaria',
    arancelOficialResumen: '$800 (acto sin apreciación pecuniaria)',
    articuloDecreto587: 'Art. 1° N° 5 inc. final',
    rangoMercadoChile2026: '$3.000 – $6.500 (2 a 3 ejemplares)',
    mercadoMin: 3_000,
    mercadoRef: 4_000,
    mercadoMax: 6_500,
    otrosCobros: 'Sin impuestos adicionales.',
    alternativaEconomica: '$0 GRATIS en línea en portal Mi DT (midt.dirtrab.cl) con ClaveÚnica.',
    usaMonto: false,
    usaZona: false,
    usaCopias: false,
  },
  {
    id: 'fotocopia_legalizada',
    categoria: 'Trámites diarios',
    nombre: 'Fotocopia legalizada / copia autorizada',
    arancelOficialResumen: '$500 por documento / copia',
    articuloDecreto587: 'Art. 1° N° 13 y N° 18',
    rangoMercadoChile2026: '$1.000 – $2.500 por carilla/hoja',
    mercadoMin: 1_000,
    mercadoRef: 1_500,
    mercadoMax: 2_500,
    otrosCobros: 'Sin impuestos adicionales.',
    alternativaEconomica: 'Certificados con código de verificación digital (SRCeI, SII, Poder Judicial) no requieren legalización.',
    usaMonto: false,
    usaZona: false,
    usaCopias: true,
  },
  {
    id: 'mandato_escritura',
    categoria: 'Empresas y familia',
    nombre: 'Mandato general o especial (escritura pública)',
    arancelOficialResumen: '$5.000 ($2.500 base + $2.500 recargo único) + carillaje',
    articuloDecreto587: 'Art. 1° N° 1 inc. 4 y Art. 2°',
    rangoMercadoChile2026: '$20.000 – $70.000 (judicial desde $20.000; general $35.000–$70.000)',
    mercadoMin: 20_000,
    mercadoRef: 40_000,
    mercadoMax: 70_000,
    otrosCobros: 'Copias autorizadas adicionales ($300 oficial / $5.000 mercado).',
    alternativaEconomica: 'Llevar minuta redactada reduce el valor en notarías que cobran redacción aparte.',
    usaMonto: false,
    usaZona: false,
    usaCopias: false,
  },
  {
    id: 'empresa_en_un_dia',
    categoria: 'Empresas y familia',
    nombre: 'Firma "Tu Empresa en un Día" (FEA en notaría)',
    arancelOficialResumen: 'Arancel convencional / autorización firma electrónica',
    articuloDecreto587: 'Ley 20.659 / Art. 401 bis COT',
    rangoMercadoChile2026: '$12.000 por firma (estándar publicado en notarías RM y regiones)',
    mercadoMin: 10_000,
    mercadoRef: 12_000,
    mercadoMax: 15_000,
    otrosCobros: 'Inscripción en Registro de Empresas y Sociedades (RES): $0.',
    alternativaEconomica: 'Si tienes Firma Electrónica Avanzada (FEA) propia, puedes firmar gratis en tuempresaenundia.cl.',
    usaMonto: false,
    usaZona: false,
    usaCopias: false,
  },
  {
    id: 'constitucion_sociedad',
    categoria: 'Empresas y familia',
    nombre: 'Constitución o modificación de sociedad (escritura pública)',
    arancelOficialResumen: '$2.500 + 1‰ Stgo / 2‰ regiones sobre capital (tope $128M) + carillas',
    articuloDecreto587: 'Art. 1° N° 1 y Art. 2°',
    rangoMercadoChile2026: '$120.000 – $250.000+ (escritura + extracto)',
    mercadoMin: 120_000,
    mercadoRef: 150_000,
    mercadoMax: 250_000,
    otrosCobros: 'Inscripción Registro de Comercio (CBR) + publicación Diario Oficial (gratis si capital < 5.000 UF).',
    alternativaEconomica: 'Constituir en Tu Empresa en un Día (tuempresaenundia.cl): solo $12.000 de firma en notaría o $0 con FEA.',
    usaMonto: true,
    usaZona: true,
    usaCopias: false,
  },
  {
    id: 'testamento',
    categoria: 'Empresas y familia',
    nombre: 'Testamento (abierto o cerrado)',
    arancelOficialResumen: '$7.500 abierto · $10.000 cerrado (+ carillaje; duplo a domicilio)',
    articuloDecreto587: 'Art. 1° N° 3',
    rangoMercadoChile2026: '$35.000 (con minuta) · $100.000 – $150.000 (abierto/cerrado sin minuta)',
    mercadoMin: 35_000,
    mercadoRef: 100_000,
    mercadoMax: 150_000,
    otrosCobros: 'Inscripción en Registro Nacional de Testamentos (SRCeI). Sin impuesto de timbres.',
    alternativaEconomica: 'Llevar minuta preparada por abogado reduce el valor de la escritura en notaría.',
    usaMonto: false,
    usaZona: false,
    usaCopias: false,
  },
  {
    id: 'salvoconducto_mudanza',
    categoria: 'Trámites diarios',
    nombre: 'Salvoconducto de mudanza',
    arancelOficialResumen: '$500 – $800 (declaración / autorización simple)',
    articuloDecreto587: 'Art. 1° N° 5 / N° 10',
    rangoMercadoChile2026: '$3.000 – $5.000',
    mercadoMin: 3_000,
    mercadoRef: 3_500,
    mercadoMax: 5_000,
    otrosCobros: 'Sin impuestos adicionales.',
    alternativaEconomica: '$0 GRATIS en línea en Comisaría Virtual de Carabineros (comisariavirtual.cl) con ClaveÚnica.',
    usaMonto: false,
    usaZona: false,
    usaCopias: false,
  },
  {
    id: 'protocolizacion',
    categoria: 'Empresas y familia',
    nombre: 'Protocolización de documentos',
    arancelOficialResumen: '$2.000 (+ $300 por carilla de copia)',
    articuloDecreto587: 'Art. 1° N° 17 y Art. 2°',
    rangoMercadoChile2026: '$20.000 – $35.000',
    mercadoMin: 20_000,
    mercadoRef: 25_000,
    mercadoMax: 35_000,
    otrosCobros: 'Copias autorizadas adicionales según extensión.',
    alternativaEconomica: 'Cotizar valor con copias incluidas antes de protocolizar anexos extensos.',
    usaMonto: false,
    usaZona: false,
    usaCopias: false,
  },
  {
    id: 'visita_domicilio',
    categoria: 'Empresas y familia',
    nombre: 'Salida de notario a domicilio',
    arancelOficialResumen: '$5.000 (+ movilización; horario nocturno 20:00–08:00 o inhábil: convencional)',
    articuloDecreto587: 'Art. 1° N° 15 y N° 23',
    rangoMercadoChile2026: '$40.000 – $80.000 (radio urbano) · $80.000 – $150.000 (fuera de radio urbano)',
    mercadoMin: 40_000,
    mercadoRef: 60_000,
    mercadoMax: 150_000,
    otrosCobros: 'Más el valor propio del documento o escritura a firmar.',
    alternativaEconomica: 'Coordinar en horario hábil dentro del radio urbano evita recargos convencionales.',
    usaMonto: false,
    usaZona: true,
    usaCopias: false,
  },
] as const;

export interface NotariaRegionalEjemplo {
  notaria: string;
  ciudad: string;
  zona: string;
  vigencia: string;
  url: string;
  traspasoVehiculo: string;
  finiquito: string;
  arriendo: string;
  viajeMenor: string;
  declaracionJurada: string;
  fotocopia: string;
}

/**
 * Muestra verificada de aranceles públicos 2026 publicados por notarías en Chile
 * bajo la obligación de transparencia de la Ley 21.772 (Art. 401 bis N° 4 COT).
 */
export const NOTARIAS_CHILE_EJEMPLOS_2026: readonly NotariaRegionalEjemplo[] = [
  {
    notaria: 'Notaría Soto Hernández',
    ciudad: 'Arica',
    zona: 'Norte Grande',
    vigencia: '01-01-2026',
    url: 'https://www.notariasotohernandez.cl/aranceles',
    traspasoVehiculo: '$30.000',
    finiquito: '$4.000 (3 copias)',
    arriendo: '$15.000',
    viajeMenor: '$8.000 – $10.000',
    declaracionJurada: '$3.500',
    fotocopia: '$2.000 – $2.500',
  },
  {
    notaria: 'Sexta Notaría de La Serena',
    ciudad: 'La Serena',
    zona: 'Norte Chico',
    vigencia: '01-09-2026',
    url: 'https://notariaviada.cl/public/assets/documents/Listado%20aranceles%202026.pdf',
    traspasoVehiculo: '$33.000 – $38.000',
    finiquito: '$5.000',
    arriendo: '$25.000 (c/ formato)',
    viajeMenor: '$9.000 – $11.000',
    declaracionJurada: '$5.000',
    fotocopia: '$1.000',
  },
  {
    notaria: 'Sexta Notaría de Puente Alto',
    ciudad: 'Puente Alto',
    zona: 'RM Sur',
    vigencia: '02-09-2026',
    url: 'https://notariapuentealto.cl/aranceles',
    traspasoVehiculo: 'Ver arancel oficina',
    finiquito: '$3.000',
    arriendo: '$14.000 (+$2.000 aval)',
    viajeMenor: '$6.000',
    declaracionJurada: '$3.000',
    fotocopia: '$1.000',
  },
  {
    notaria: 'Notaría Las Condes',
    ciudad: 'Las Condes',
    zona: 'RM Oriente',
    vigencia: '30-07-2026',
    url: 'https://notarialascondes.cl/informe_arancel_notarial.pdf',
    traspasoVehiculo: 'Según cuantía / gestión',
    finiquito: '$4.000 – $5.000',
    arriendo: '$10.000 – $14.000',
    viajeMenor: '$8.000 (4 copias)',
    declaracionJurada: '$6.500',
    fotocopia: '$2.000',
  },
  {
    notaria: 'Notaría Juan Rodríguez',
    ciudad: 'Valdivia',
    zona: 'Zona Sur',
    vigencia: '2026',
    url: 'https://notariajuanrodriguez.cl/aranceles',
    traspasoVehiculo: '$35.000',
    finiquito: '$3.000',
    arriendo: '$12.000 (+$5.000 redacc.)',
    viajeMenor: '$10.000',
    declaracionJurada: '$3.000',
    fotocopia: '$1.000',
  },
] as const;

export interface CostoNotariaInput {
  valorPropiedad?: number;
  tipo: TipoTramiteNotaria;
  zona?: ZonaNotaria;
  tasacionFiscal?: number;
  cantidadCopias?: number;
  notariaAdicional?: boolean;
}

export interface AlternativaEconomicaInfo {
  label: string;
  costoEstimado: number;
  ahorroEstimado: number;
  detalle: string;
  href?: string;
  linkText?: string;
}

export interface CostoNotariaResult {
  valorPropiedad: number;
  tipoId: TipoTramiteNotaria;
  tipo: string;
  zona: ZonaNotaria;
  cantidadCopias: number;
  /** Arancel oficial máximo según Decreto Exento N° 587 (1998, mod. 2020). */
  arancelOficialNotaria: number;
  /** Costo notarial referencial de mercado en Chile (2026). */
  costoNotarial: number;
  costoNotarialMin: number;
  costoNotarialMax: number;
  /** Derechos del Conservador de Bienes Raíces (D.E. 588) o Inscripción RVM (D.E. 690/2026). */
  derechosRegistrales: number;
  /** Impuesto de Timbres y Estampillas (DL 3.475; solo mutuo hipotecario). */
  impuestoTimbres: number;
  /** Impuesto municipal de transferencia vehicular 1,5% (DL 3.063 art. 41 N° 7). */
  impuestoTransferencia: number;
  /** Base imponible en traspaso vehicular: mayor entre precio y tasación SII. */
  baseImponibleVehiculo: number;
  /** Certificados obligatorios (CAV $1.560 + multas $1.430 en traspaso vehicular). */
  certificados: number;
  notariaAdicional: boolean;
  /** Total estimado usando tarifa referencial real de notaría 2026 + registros + impuestos. */
  costoTotal: number;
  /** Total si la notaría aplicara estrictamente el arancel máximo del Decreto 587 (1998). */
  costoTotalArancelOficial: number;
  baseLegal: string;
  alternativaEconomica?: AlternativaEconomicaInfo;
}

function arancelAutorizacionFirmaConCuantia(monto: number): number {
  if (monto <= 0) return ARANCEL_NOTARIOS.autorizacion_firma_sin_cuantia_clp;
  for (const tramo of ARANCEL_NOTARIOS.autorizacion_firma_tramos) {
    if (monto <= tramo.hasta_clp) return tramo.valor_clp;
  }
  return 3_000;
}

function arancelOficialEscrituraConCuantia(monto: number, zona: ZonaNotaria): number {
  const baseImponible = Math.min(monto, ARANCEL_NOTARIOS.escritura_tope_cuantia_clp);
  const tasaPct =
    zona === 'regiones'
      ? ARANCEL_NOTARIOS.escritura_recargo_regiones_pct
      : ARANCEL_NOTARIOS.escritura_recargo_santiago_pct;
  // Base $2.500 + recargo 1‰ Santiago (2‰ regiones) hasta $128M + carillaje base referencial (10 págs × $300 = $3.000).
  const carillajeBase = 10 * ARANCEL_NOTARIOS.carillaje_pagina_clp;
  return Math.round(ARANCEL_NOTARIOS.escritura_base_clp + baseImponible * (tasaPct / 100) + carillajeBase);
}

function derechosConservadorInmueble(monto: number, zona: ZonaNotaria): number {
  const baseImponible = Math.min(monto, ARANCEL_NOTARIOS.derechos_registrales_tope_cuantia_clp);
  if (zona === 'regiones') {
    const raw = Math.round(
      ARANCEL_NOTARIOS.derechos_registrales_base_clp +
        baseImponible * (ARANCEL_NOTARIOS.derechos_registrales_regiones_tasa / 100),
    );
    return Math.min(raw, ARANCEL_NOTARIOS.derechos_registrales_tope_regiones_clp);
  }
  const raw = Math.round(
    ARANCEL_NOTARIOS.derechos_registrales_base_clp +
      baseImponible * (ARANCEL_NOTARIOS.derechos_registrales_tasa / 100),
  );
  return Math.min(raw, ARANCEL_NOTARIOS.derechos_registrales_tope_santiago_clp);
}

function costoMercadoEscrituraInmueble(
  monto: number,
  zona: ZonaNotaria,
  arancelOficial: number,
): { min: number; ref: number; max: number } {
  // Referencia basada en tarifarios públicos 2026 (Puente Alto $130k–$200k+, Arica $90k+cuantía, La Serena $50k+2‰+redacción).
  if (monto <= 30_000_000) {
    return { min: Math.max(110_000, arancelOficial), ref: 140_000, max: 210_000 };
  }
  if (monto <= 80_000_000) {
    const ref = zona === 'regiones' ? 195_000 : 170_000;
    return { min: Math.max(135_000, arancelOficial), ref, max: 280_000 };
  }
  if (monto <= 150_000_000) {
    const ref = zona === 'regiones' ? 260_000 : 210_000;
    return { min: Math.max(160_000, arancelOficial), ref, max: 360_000 };
  }
  const ref = zona === 'regiones' ? 320_000 : 260_000;
  return { min: Math.max(200_000, arancelOficial), ref, max: 450_000 };
}

export function getTramiteNotariaMeta(tipo: TipoTramiteNotaria): TramiteNotariaCatalogoItem {
  return (
    TRAMITES_NOTARIA_CATALOGO.find((item) => item.id === tipo) ?? TRAMITES_NOTARIA_CATALOGO[0]
  );
}

/**
 * Calcula el costo notarial oficial (Decreto Exento N° 587/1998) y el valor referencial
 * cobrado en notarías de Chile (2026), junto con Conservador (D.E. 588), Registro Civil
 * (D.E. 690/2026) e impuestos aplicables (DL 3.475 y DL 3.063).
 */
export function calculateCostoNotaria(input: CostoNotariaInput): CostoNotariaResult {
  const tipo = input.tipo;
  const zona: ZonaNotaria = input.zona ?? 'santiago';
  const valor = Number.isFinite(input.valorPropiedad) ? Math.max(0, Math.round(input.valorPropiedad!)) : 0;
  const tasacion = Number.isFinite(input.tasacionFiscal) ? Math.max(0, Math.round(input.tasacionFiscal!)) : 0;
  const cantidadCopias = Number.isFinite(input.cantidadCopias)
    ? Math.max(1, Math.min(100, Math.round(input.cantidadCopias!)))
    : 1;
  const notariaAdicional = Boolean(input.notariaAdicional);

  const meta = getTramiteNotariaMeta(tipo);

  let arancelOficialNotaria = 0;
  let costoNotarialMin = meta.mercadoMin;
  let costoNotarial = meta.mercadoRef;
  let costoNotarialMax = meta.mercadoMax;
  let derechosRegistrales = 0;
  let impuestoTimbres = 0;
  let impuestoTransferencia = 0;
  let baseImponibleVehiculo = 0;
  let certificados = 0;
  let alternativaEconomica: AlternativaEconomicaInfo | undefined;

  switch (tipo) {
    case 'compraventa': {
      arancelOficialNotaria = arancelOficialEscrituraConCuantia(valor, zona);
      const mkt = costoMercadoEscrituraInmueble(valor, zona, arancelOficialNotaria);
      costoNotarialMin = mkt.min;
      costoNotarial = mkt.ref;
      costoNotarialMax = mkt.max;
      derechosRegistrales = derechosConservadorInmueble(valor, zona);
      impuestoTimbres = 0; // Exenta DL 3.475 art. 24 N° 6
      break;
    }

    case 'hipoteca': {
      arancelOficialNotaria = arancelOficialEscrituraConCuantia(valor, zona);
      const mkt = costoMercadoEscrituraInmueble(valor, zona, arancelOficialNotaria);
      costoNotarialMin = mkt.min;
      costoNotarial = mkt.ref;
      costoNotarialMax = mkt.max;
      derechosRegistrales = derechosConservadorInmueble(valor, zona);
      impuestoTimbres = Math.round(valor * (ARANCEL_NOTARIOS.timbres_hipoteca_anual / 100));
      break;
    }

    case 'donacion': {
      arancelOficialNotaria = arancelOficialEscrituraConCuantia(valor, zona);
      const mkt = costoMercadoEscrituraInmueble(valor, zona, arancelOficialNotaria);
      costoNotarialMin = mkt.min;
      costoNotarial = mkt.ref;
      costoNotarialMax = mkt.max;
      derechosRegistrales = derechosConservadorInmueble(valor, zona);
      impuestoTimbres = 0;
      break;
    }

    case 'traspaso_vehiculo': {
      baseImponibleVehiculo = Math.max(valor, tasacion);
      arancelOficialNotaria = Math.min(
        ARANCEL_NOTARIOS.compraventa_mueble_tope_clp,
        Math.round(
          ARANCEL_NOTARIOS.compraventa_mueble_base_clp +
            baseImponibleVehiculo * (ARANCEL_NOTARIOS.compraventa_mueble_tasa_pct / 100),
        ),
      );
      costoNotarialMin = 20_000;
      costoNotarial = baseImponibleVehiculo > 10_000_000 ? 38_000 : 33_000;
      costoNotarialMax = 60_000;
      impuestoTransferencia = Math.round(baseImponibleVehiculo * (IMPUESTO_TRANSFERENCIA_PCT / 100));
      derechosRegistrales = ARANCEL_INSCRIPCION_RVM_2026;
      certificados = ARANCEL_CAV_2026 + ARANCEL_NOTARIOS.certificado_multas_vehiculo_clp;

      const totalRegistroCivil =
        impuestoTransferencia + ARANCEL_INSCRIPCION_RVM_2026 + ARANCEL_DECLARACION_CONSENSUAL_2026;
      const totalNotariaBase =
        costoNotarial + derechosRegistrales + impuestoTransferencia + certificados;
      alternativaEconomica = {
        label: 'Alternativa más económica: Registro Civil directo',
        costoEstimado: totalRegistroCivil,
        ahorroEstimado: Math.max(0, totalNotariaBase - totalRegistroCivil),
        detalle: `Declaración consensual ante Oficial Civil (${formatCLP(ARANCEL_DECLARACION_CONSENSUAL_2026)}) + inscripción RVM (${formatCLP(ARANCEL_INSCRIPCION_RVM_2026)}) + impuesto 1,5%, sin honorario notarial.`,
        href: '/calculadoras/calculadora-transferencia-auto-usado',
        linkText: 'Simular traspaso en Registro Civil vs. notaría',
      };
      break;
    }

    case 'finiquito': {
      arancelOficialNotaria =
        valor > 0 ? arancelAutorizacionFirmaConCuantia(valor) : 3_000;
      const copiasExtra = Math.max(0, cantidadCopias - 1);
      costoNotarialMin = 3_000 + copiasExtra * 500;
      costoNotarial = 4_000 + copiasExtra * 500;
      costoNotarialMax = 5_000 + copiasExtra * 1_000;
      alternativaEconomica = {
        label: 'Alternativa oficial gratuita: Dirección del Trabajo (Mi DT)',
        costoEstimado: 0,
        ahorroEstimado: costoNotarial,
        detalle: 'Ratificar el finiquito en midt.dirtrab.cl con ClaveÚnica o en la Inspección del Trabajo cuesta $0.',
        href: '/calculadoras/calculadora-finiquito',
        linkText: 'Calcular tu finiquito laboral',
      };
      break;
    }

    case 'promesa_compraventa': {
      // Decreto 587 art. 1° N° 1 inc. 2: las promesas NO pagan el recargo de 1‰.
      arancelOficialNotaria = ARANCEL_NOTARIOS.escritura_base_clp + 4 * ARANCEL_NOTARIOS.carillaje_pagina_clp;
      costoNotarialMin = 30_000;
      costoNotarial = valor > 100_000_000 ? 100_000 : 60_000;
      costoNotarialMax = 150_000;
      break;
    }

    case 'contrato_arriendo': {
      arancelOficialNotaria = arancelAutorizacionFirmaConCuantia(valor);
      costoNotarialMin = 10_000;
      costoNotarial = 14_000;
      costoNotarialMax = 25_000;
      break;
    }

    case 'autorizacion_viaje_menor': {
      arancelOficialNotaria = ARANCEL_NOTARIOS.viaje_menor_clp;
      costoNotarialMin = 6_000;
      costoNotarial = 8_500;
      costoNotarialMax = 11_000;
      break;
    }

    case 'declaracion_jurada': {
      arancelOficialNotaria = ARANCEL_NOTARIOS.declaracion_jurada_clp * cantidadCopias;
      costoNotarialMin = 3_000 * cantidadCopias;
      costoNotarial = 4_000 * cantidadCopias;
      costoNotarialMax = 6_500 * cantidadCopias;
      alternativaEconomica = {
        label: 'Revisa si aplica Ley 21.582 ("Chao Notarios")',
        costoEstimado: 0,
        ahorroEstimado: costoNotarial,
        detalle: 'La Ley 21.582 eliminó la exigencia de declaración jurada ante notario en diversos trámites públicos y privados.',
      };
      break;
    }

    case 'autorizacion_firma': {
      arancelOficialNotaria = arancelAutorizacionFirmaConCuantia(valor) * cantidadCopias;
      const baseRef = valor > 5_000_000 ? 10_000 : valor > 500_000 ? 7_000 : 3_500;
      costoNotarialMin = 2_000 * cantidadCopias;
      costoNotarial = baseRef * cantidadCopias;
      costoNotarialMax = (valor > 500_000 ? 14_000 : 6_000) * cantidadCopias;
      break;
    }

    case 'carta_poder': {
      arancelOficialNotaria = ARANCEL_NOTARIOS.carta_poder_clp * cantidadCopias;
      costoNotarialMin = 4_000 * cantidadCopias;
      costoNotarial = 6_000 * cantidadCopias;
      costoNotarialMax = 12_000 * cantidadCopias;
      alternativaEconomica = {
        label: 'Gratuidad legal para pensiones y asignación familiar',
        costoEstimado: 0,
        ahorroEstimado: costoNotarial,
        detalle: 'Por Decreto 587 art. 1° N° 9, las cartas poder para cobrar pensiones, retiro, montepío o asignación familiar deben extenderse sin costo ($0).',
      };
      break;
    }

    case 'carta_renuncia': {
      arancelOficialNotaria = ARANCEL_NOTARIOS.autorizacion_firma_sin_cuantia_clp;
      costoNotarialMin = 3_000;
      costoNotarial = 4_000;
      costoNotarialMax = 6_500;
      alternativaEconomica = {
        label: 'Alternativa oficial gratuita: portal Mi DT',
        costoEstimado: 0,
        ahorroEstimado: costoNotarial,
        detalle: 'Puedes ratificar tu renuncia voluntaria gratis con ClaveÚnica en midt.dirtrab.cl.',
        href: '/calculadoras/calculadora-finiquito',
        linkText: 'Estimar tu finiquito por renuncia',
      };
      break;
    }

    case 'fotocopia_legalizada': {
      arancelOficialNotaria = ARANCEL_NOTARIOS.copia_certificada_clp * cantidadCopias;
      costoNotarialMin = 1_000 * cantidadCopias;
      costoNotarial = 1_500 * cantidadCopias;
      costoNotarialMax = 2_500 * cantidadCopias;
      break;
    }

    case 'mandato_escritura': {
      arancelOficialNotaria =
        ARANCEL_NOTARIOS.escritura_base_clp +
        ARANCEL_NOTARIOS.escritura_sin_cuantia_recargo_clp +
        4 * ARANCEL_NOTARIOS.carillaje_pagina_clp;
      costoNotarialMin = 20_000;
      costoNotarial = 40_000;
      costoNotarialMax = 70_000;
      break;
    }

    case 'empresa_en_un_dia': {
      arancelOficialNotaria = ARANCEL_NOTARIOS.autorizacion_firma_sin_cuantia_clp;
      costoNotarialMin = 10_000;
      costoNotarial = 12_000;
      costoNotarialMax = 15_000;
      alternativaEconomica = {
        label: 'Alternativa con FEA propia ($0 en notaría)',
        costoEstimado: 0,
        ahorroEstimado: costoNotarial,
        detalle: 'Si cuentas con Firma Electrónica Avanzada (FEA), firmas directo en tuempresaenundia.cl sin ir a notaría.',
        href: '/guias/empresa-en-un-dia-chile',
        linkText: 'Ver guía Empresa en un Día',
      };
      break;
    }

    case 'constitucion_sociedad': {
      arancelOficialNotaria = arancelOficialEscrituraConCuantia(valor, zona);
      costoNotarialMin = Math.max(120_000, arancelOficialNotaria);
      costoNotarial = Math.max(150_000, arancelOficialNotaria + 45_000);
      costoNotarialMax = Math.max(250_000, arancelOficialNotaria + 120_000);
      alternativaEconomica = {
        label: 'Alternativa oficial: Tu Empresa en un Día (Ley 20.659)',
        costoEstimado: 12_000,
        ahorroEstimado: Math.max(0, costoNotarial - 12_000),
        detalle: 'Crear SpA o Ltda. en el Registro de Empresas y Sociedades cuesta $0 de inscripción y solo ~$12.000 de firma en notaría ($0 con FEA).',
        href: '/guias/empresa-en-un-dia-chile',
        linkText: 'Ver guía Empresa en un Día',
      };
      break;
    }

    case 'testamento': {
      arancelOficialNotaria =
        ARANCEL_NOTARIOS.testamento_abierto_clp + 4 * ARANCEL_NOTARIOS.carillaje_pagina_clp;
      costoNotarialMin = 35_000;
      costoNotarial = 100_000;
      costoNotarialMax = 150_000;
      break;
    }

    case 'salvoconducto_mudanza': {
      arancelOficialNotaria = ARANCEL_NOTARIOS.declaracion_jurada_clp;
      costoNotarialMin = 3_000;
      costoNotarial = 3_500;
      costoNotarialMax = 5_000;
      alternativaEconomica = {
        label: 'Alternativa oficial gratuita: Comisaría Virtual',
        costoEstimado: 0,
        ahorroEstimado: costoNotarial,
        detalle: 'El salvoconducto de mudanza se obtiene gratis en comisariavirtual.cl con ClaveÚnica.',
      };
      break;
    }

    case 'protocolizacion': {
      arancelOficialNotaria = ARANCEL_NOTARIOS.protocolizacion_clp;
      costoNotarialMin = 20_000;
      costoNotarial = 25_000;
      costoNotarialMax = 35_000;
      break;
    }

    case 'visita_domicilio': {
      arancelOficialNotaria = ARANCEL_NOTARIOS.diligencia_fuera_oficina_clp;
      costoNotarialMin = zona === 'regiones' ? 40_000 : 50_000;
      costoNotarial = zona === 'regiones' ? 60_000 : 80_000;
      costoNotarialMax = 150_000;
      break;
    }
  }

  if (notariaAdicional) {
    const mult = 1 + ARANCEL_NOTARIOS.recargo_notaria_adicional / 100;
    costoNotarial = Math.round(costoNotarial * mult);
    costoNotarialMin = Math.round(costoNotarialMin * mult);
    costoNotarialMax = Math.round(costoNotarialMax * mult);
  }

  const otros =
    Math.round(derechosRegistrales) +
    Math.round(impuestoTimbres) +
    Math.round(impuestoTransferencia) +
    Math.round(certificados);

  const costoTotal = Math.round(costoNotarial) + otros;
  const costoTotalArancelOficial = Math.round(arancelOficialNotaria) + otros;

  return {
    valorPropiedad: valor,
    tipoId: tipo,
    tipo: meta.nombre,
    zona,
    cantidadCopias,
    arancelOficialNotaria: Math.round(arancelOficialNotaria),
    costoNotarial: Math.round(costoNotarial),
    costoNotarialMin: Math.round(costoNotarialMin),
    costoNotarialMax: Math.round(costoNotarialMax),
    derechosRegistrales: Math.round(derechosRegistrales),
    impuestoTimbres: Math.round(impuestoTimbres),
    impuestoTransferencia: Math.round(impuestoTransferencia),
    baseImponibleVehiculo,
    certificados: Math.round(certificados),
    notariaAdicional,
    costoTotal,
    costoTotalArancelOficial,
    baseLegal: `Decreto Exento N° 587/1998 (${meta.articuloDecreto587})`,
    alternativaEconomica,
  };
}

/**
 * Convierte el resultado a formato de CalculatorResult[] con desglose completo
 * (valor referencial real 2026 + arancel oficial máximo Decreto 587 + registros/impuestos).
 */
export function costoNotariaToResults(result: CostoNotariaResult): CalculatorResult[] {
  const rows: CalculatorResult[] = [
    {
      label: 'Total estimado (tarifa real notarías Chile 2026)',
      value: result.costoTotal,
      format: 'CLP',
      highlight: true,
      note: {
        text: `Incluye referencia notarial (${formatCLP(result.costoNotarialMin)} – ${formatCLP(result.costoNotarialMax)} según aranceles públicos 2026) más registros e impuestos aplicables.`,
        source: { name: 'Ley 21.772 (Art. 401 bis COT)', url: BCN_LEY_21772_URL },
      },
    },
    {
      label: 'Arancel oficial máximo notaría (Decreto 587)',
      value: result.arancelOficialNotaria,
      format: 'CLP',
      note: {
        text: `Tope legal del Ministerio de Justicia (${result.baseLegal}). En la práctica muchas notarías cobran redacción, copias o gestión adicional; tienes derecho a exigir el cartel de arancel oficial.`,
        source: { name: 'BCN — Decreto Exento N° 587', url: BCN_DECRETO_587_URL },
      },
    },
    {
      label: 'Honorario notarial referencial en Chile (2026)',
      value: result.costoNotarial,
      format: 'text',
      textValue: `${formatCLP(result.costoNotarial)} (rango ${formatCLP(result.costoNotarialMin)} – ${formatCLP(result.costoNotarialMax)})`,
    },
  ];

  if (result.tipoId === 'traspaso_vehiculo') {
    rows.push(
      {
        label: `Impuesto municipal transferencia (${IMPUESTO_TRANSFERENCIA_PCT}%)`,
        value: result.impuestoTransferencia,
        format: 'CLP',
        note: {
          text: `Calculado sobre el mayor valor entre precio y tasación SII (${formatCLP(result.baseImponibleVehiculo)}).`,
          source: { name: 'ChileAtiende — Transferencia vehicular', url: CHILEATIENDE_TRANSFERENCIA_URL },
        },
      },
      {
        label: 'Inscripción Registro Civil (RVM 2026)',
        value: result.derechosRegistrales,
        format: 'CLP',
        note: {
          text: 'Arancel oficial vigente desde abril 2026 (Decreto Exento N° 690/2026).',
        },
      },
      {
        label: 'Certificados oficiales (CAV + multas)',
        value: result.certificados,
        format: 'CLP',
        note: {
          text: `CAV (${formatCLP(ARANCEL_CAV_2026)}) + certificado de multas no pagadas (${formatCLP(ARANCEL_NOTARIOS.certificado_multas_vehiculo_clp)}).`,
        },
      },
    );
  } else if (result.derechosRegistrales > 0) {
    const esRegiones = result.zona === 'regiones';
    rows.push({
      label: 'Derechos Conservador de Bienes Raíces (CBR)',
      value: result.derechosRegistrales,
      format: 'CLP',
      note: {
        text: esRegiones
          ? 'Regiones fuera de Santiago/Valparaíso/Viña/San Miguel: base $2.000 + 0,3% hasta $128M (tope $386.000).'
          : 'Santiago, Valparaíso, Viña del Mar y San Miguel: 0,2% con tope $264.200 (incluye copia).',
        source: { name: 'BCN — Decreto Exento N° 588', url: BCN_DECRETO_588_URL },
      },
    });
  }

  if (result.tipoId === 'hipoteca' || result.impuestoTimbres > 0) {
    rows.push({
      label: 'Impuesto de Timbres y Estampillas (DL 3.475)',
      value: result.impuestoTimbres,
      format: 'CLP',
      note: {
        text: 'Mutuo hipotecario: 0,066% mensual con tope total 0,8% (alcanzado desde 12 meses).',
      },
    });
  } else if (result.tipoId === 'compraventa') {
    rows.push({
      label: 'Impuesto de Timbres y Estampillas',
      value: 0,
      format: 'CLP',
      note: {
        text: 'Exenta en compraventa de inmuebles (DL 3.475 art. 24 N° 6). Solo aplica si firmas mutuo hipotecario.',
      },
    });
  }

  if (result.costoTotalArancelOficial !== result.costoTotal) {
    rows.push({
      label: 'Total aplicando solo arancel oficial (Decreto 587)',
      value: result.costoTotalArancelOficial,
      format: 'CLP',
    });
  }

  if (result.alternativaEconomica) {
    const alt = result.alternativaEconomica;
    rows.push({
      label: alt.label,
      value: alt.costoEstimado,
      format: 'text',
      textValue:
        alt.costoEstimado === 0
          ? `$0 (ahorras aprox. ${formatCLP(alt.ahorroEstimado)})`
          : `${formatCLP(alt.costoEstimado)} (ahorras aprox. ${formatCLP(alt.ahorroEstimado)})`,
      note: {
        text: alt.detalle,
        linkText: alt.linkText,
        href: alt.href,
      },
    });
  }

  return rows;
}
