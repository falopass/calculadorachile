// ============================================
// Calculadora Integral de Costos de Notaría en Chile (2026)
// ----------------------------------------------
// Arancel oficial máximo: Decreto Exento N° 587 (03-12-1998, mod. D.E. 201/2020)
// Conservadores de Bienes Raíces y de Comercio: Decreto Exento N° 588 (03-12-1998, mod. D.E. 200/2020)
// Firma Tu Empresa en un Día: Decreto Exento N° 11/2019 Ministerio de Economía (0,26 UF por acto)
// Transferencia vehicular: DL 3.063 / D.S. 2.385 art. 41 N° 7 (1,5%) + D.E. 690/2026 SRCeI
// Timbres y estampillas: DL 3.475 (exención compraventa art. 24 N° 6; mutuo 0,8% art. 1 N° 3)
// Referencias de mercado: aranceles públicos 2026 publicados bajo Ley 21.772 (Art. 401 bis N° 4 COT)
// ============================================

import { ARANCEL_NOTARIOS, UF } from '@/lib/values/constants';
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
export const BCN_DECRETO_11_2019_URL =
  'https://www.bcn.cl/leychile/navegar?idNorma=1129384';
export const BCN_LEY_21772_URL =
  'https://www.bcn.cl/leychile/navegar?idNorma=1217156';
export const BCN_LEY_21582_URL =
  'https://www.bcn.cl/leychile/navegar?idNorma=1194043';
export const CHILEATIENDE_TRANSFERENCIA_URL =
  'https://www.chileatiende.gob.cl/fichas/3409-transferencia-de-dominio-de-vehiculos-motorizados';
export const CHILEATIENDE_REGISTRO_COMERCIO_URL =
  'https://www.chileatiende.gob.cl/fichas/6801-inscripcion-de-extracto-de-sociedad-en-el-registro-de-comercio';
export const CBRS_INSCRIPCION_URL =
  'https://conservador.cl/portal/inscripcion_propiedad';
export const MI_DT_URL = 'https://midt.dirtrab.cl/';

export type ZonaNotaria = 'santiago' | 'regiones';
export type ZonaConservador = 'stgo_valpo_vina_sanmiguel' | 'otras_regiones';
export type ModalidadTestamento = 'abierto' | 'cerrado';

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

/** Trámites cuyo total requiere obligatoriamente un monto/cuantía positiva. */
export const TIPOS_CON_MONTO_REQUERIDO: readonly TipoTramiteNotaria[] = [
  'compraventa',
  'traspaso_vehiculo',
  'hipoteca',
  'donacion',
  'constitucion_sociedad',
] as const;

/** Trámites privados donde el monto es opcional (sin monto se aplica tramo base o sin cuantía). */
export const TIPOS_CON_MONTO_OPCIONAL: readonly TipoTramiteNotaria[] = [
  'finiquito',
  'contrato_arriendo',
  'autorizacion_firma',
  'promesa_compraventa',
] as const;

/** Únicos trámites que admiten el recargo opcional `notariaAdicional` (15%). */
export const TIPOS_CON_RECARGO_ADICIONAL: readonly TipoTramiteNotaria[] = [
  'compraventa',
  'hipoteca',
  'donacion',
  'promesa_compraventa',
  'constitucion_sociedad',
] as const;

const RECARGO_ADICIONAL_SET = new Set<TipoTramiteNotaria>(TIPOS_CON_RECARGO_ADICIONAL);
const MONTO_REQUERIDO_SET = new Set<TipoTramiteNotaria>(TIPOS_CON_MONTO_REQUERIDO);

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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 1 y Art. 2°',
    rangoMercadoChile2026: '$130.000 – $350.000+ (según cuantía, redacción e instrucciones)',
    mercadoMin: 130_000,
    mercadoRef: 180_000,
    mercadoMax: 350_000,
    otrosCobros: 'CBR (D.E. 588): 0,2% (tope $258.000 / $264.200 c/copia en Stgo, Valpo, Viña y San Miguel) o 0,3% (tope $386.000 otras regiones). Exenta de timbres.',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 11',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 5',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 1 y Art. 2°',
    rangoMercadoChile2026: '$140.000 – $350.000+ (escritura + copias)',
    mercadoMin: 140_000,
    mercadoRef: 200_000,
    mercadoMax: 350_000,
    otrosCobros: 'CBR 0,2%–0,3% (D.E. 588) + Impuesto de Timbres DL 3.475 (0,066%/mes, tope 0,8%).',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 1 y Art. 2°',
    rangoMercadoChile2026: '$130.000 – $300.000+ (requiere insinuación judicial previa)',
    mercadoMin: 130_000,
    mercadoRef: 180_000,
    mercadoMax: 300_000,
    otrosCobros: 'CBR 0,2%–0,3% (D.E. 588). Sin timbres (puede aplicar Ley 16.271 de Herencias y Donaciones).',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 1 inc. 2 / N° 5',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 5',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 8',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 10',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 5',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 9',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 5 inc. final',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 13 y N° 18',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 1 inc. 4 y Art. 2°',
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
    nombre: 'Firma "Tu Empresa en un Día" (suscripción ante notario)',
    arancelOficialResumen: '0,26 UF por acto (sin importar N° de comparecientes) · +0,18 UF revisión doc. si procede',
    articuloDecreto587: 'Decreto Exento N° 11/2019 (Economía)',
    rangoMercadoChile2026: '0,26 UF oficial (~$10.000–$12.000 por acto en notarías RM y regiones)',
    mercadoMin: 10_000,
    mercadoRef: 12_000,
    mercadoMax: 15_000,
    otrosCobros: 'Inscripción en Registro de Empresas y Sociedades (RES): $0. Revisión/incorporación de documentos aparte si procede (0,18 UF / 0,07 UF).',
    alternativaEconomica: 'Con Firma Electrónica Avanzada (FEA) propia firmas gratis ($0) en tuempresaenundia.cl.',
    usaMonto: false,
    usaZona: false,
    usaCopias: false,
  },
  {
    id: 'constitucion_sociedad',
    categoria: 'Empresas y familia',
    nombre: 'Constitución de sociedad (escritura pública)',
    arancelOficialResumen: '$2.500 + 1‰ Stgo / 2‰ regiones sobre capital (tope $128M) + carillas',
    articuloDecreto587: 'D.E. 587 Art. 1° N° 1 + D.E. 588 (Reg. Comercio)',
    rangoMercadoChile2026: '$120.000 – $250.000+ (escritura + extracto notarial)',
    mercadoMin: 120_000,
    mercadoRef: 150_000,
    mercadoMax: 250_000,
    otrosCobros: 'Inscripción extracto en Registro de Comercio (CBR, D.E. 588: 0,2% Stgo/Valpo/Viña/San Miguel o 0,3% otras regiones; en modificaciones solo aplica sobre aumentos de capital) + Diario Oficial ($0 si capital < 5.000 UF).',
    alternativaEconomica: 'Tu Empresa en un Día (Ley 20.659): inscripción $0 y suscripción ante notario de solo 0,26 UF (~$10.000–$12.000; $0 con FEA).',
    usaMonto: true,
    usaZona: true,
    usaCopias: false,
  },
  {
    id: 'testamento',
    categoria: 'Empresas y familia',
    nombre: 'Testamento (abierto o cerrado)',
    arancelOficialResumen: '$7.500 abierto · $10.000 cerrado (+ carillaje; duplo a domicilio)',
    articuloDecreto587: 'D.E. 587 Art. 1° N° 3',
    rangoMercadoChile2026: '$35.000 – $135.000 abierto · $100.000 – $180.000 cerrado',
    mercadoMin: 35_000,
    mercadoRef: 100_000,
    mercadoMax: 180_000,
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 5 / N° 10',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 17 y Art. 2°',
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
    articuloDecreto587: 'D.E. 587 Art. 1° N° 15 y N° 23',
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
  /** Jurisdicción de la notaría (Decreto Exento N° 587: Santiago 1‰ vs. fuera de Santiago 2‰). */
  zona?: ZonaNotaria;
  /** Jurisdicción del Conservador (Decreto Exento N° 588: Stgo/Valpo/Viña/San Miguel 0,2% vs. otras regiones 0,3%). */
  zonaConservador?: ZonaConservador;
  tasacionFiscal?: number;
  cantidadCopias?: number;
  /** Modalidad de testamento (D.E. 587 art. 1° N° 3: abierto $7.500 vs. cerrado $10.000). */
  modalidadTestamento?: ModalidadTestamento;
  notariaAdicional?: boolean;
  /** Valor de la UF en CLP (opcional; por defecto usa el valor vigente de constants.ts). */
  ufValor?: number;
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
  zonaConservador: ZonaConservador;
  modalidadTestamento?: ModalidadTestamento;
  cantidadCopias: number;
  /** Verdadero cuando un trámite que requiere cuantía fue calculado con monto 0. */
  montoFaltante: boolean;
  /** Arancel oficial máximo (Decreto Exento N° 587/1998 o D.E. 11/2019 en Empresa en un Día). */
  arancelOficialNotaria: number;
  /** Costo notarial referencial de mercado en Chile (2026). */
  costoNotarial: number;
  costoNotarialMin: number;
  costoNotarialMax: number;
  /** Derechos del Conservador de Bienes Raíces / Comercio (D.E. 588) o Inscripción RVM (D.E. 690/2026). */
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
  /** Total si la notaría aplicara estrictamente el arancel oficial máximo. */
  costoTotalArancelOficial: number;
  baseLegal: string;
  baseLegalUrl: string;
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

function derechosConservador(monto: number, zonaConservador: ZonaConservador): number {
  const baseImponible = Math.min(monto, ARANCEL_NOTARIOS.derechos_registrales_tope_cuantia_clp);
  if (zonaConservador === 'otras_regiones') {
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
 * Calcula el costo notarial oficial (Decreto Exento N° 587/1998 o D.E. 11/2019 en Empresa en un Día)
 * y el valor referencial cobrado en notarías de Chile (2026), junto con Conservador (D.E. 588),
 * Registro Civil (D.E. 690/2026) e impuestos aplicables (DL 3.475 y DL 3.063).
 */
export function calculateCostoNotaria(input: CostoNotariaInput): CostoNotariaResult {
  const tipo = input.tipo;
  const zona: ZonaNotaria = input.zona ?? 'santiago';
  const zonaConservador: ZonaConservador =
    input.zonaConservador ?? (zona === 'regiones' ? 'otras_regiones' : 'stgo_valpo_vina_sanmiguel');
  const valor = Number.isFinite(input.valorPropiedad) ? Math.max(0, Math.round(input.valorPropiedad!)) : 0;
  const tasacion = Number.isFinite(input.tasacionFiscal) ? Math.max(0, Math.round(input.tasacionFiscal!)) : 0;
  const cantidadCopias = Number.isFinite(input.cantidadCopias)
    ? Math.max(1, Math.min(100, Math.round(input.cantidadCopias!)))
    : 1;
  const modalidadTestamento: ModalidadTestamento | undefined =
    tipo === 'testamento' ? (input.modalidadTestamento === 'cerrado' ? 'cerrado' : 'abierto') : undefined;
  const aplicaRecargoAdicional = Boolean(input.notariaAdicional) && RECARGO_ADICIONAL_SET.has(tipo);
  const ufValor = Number.isFinite(input.ufValor) && input.ufValor! > 0 ? input.ufValor! : UF.valor;
  const montoFaltante = MONTO_REQUERIDO_SET.has(tipo) && valor <= 0 && (tipo !== 'traspaso_vehiculo' || tasacion <= 0);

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
  let baseLegal = `Decreto Exento N° 587/1998 (${meta.articuloDecreto587})`;
  let baseLegalUrl = BCN_DECRETO_587_URL;
  let alternativaEconomica: AlternativaEconomicaInfo | undefined;

  switch (tipo) {
    case 'compraventa': {
      arancelOficialNotaria = arancelOficialEscrituraConCuantia(valor, zona);
      const mkt = costoMercadoEscrituraInmueble(valor, zona, arancelOficialNotaria);
      costoNotarialMin = mkt.min;
      costoNotarial = mkt.ref;
      costoNotarialMax = mkt.max;
      derechosRegistrales = derechosConservador(valor, zonaConservador);
      impuestoTimbres = 0; // Exenta DL 3.475 art. 24 N° 6
      break;
    }

    case 'hipoteca': {
      arancelOficialNotaria = arancelOficialEscrituraConCuantia(valor, zona);
      const mkt = costoMercadoEscrituraInmueble(valor, zona, arancelOficialNotaria);
      costoNotarialMin = mkt.min;
      costoNotarial = mkt.ref;
      costoNotarialMax = mkt.max;
      derechosRegistrales = derechosConservador(valor, zonaConservador);
      impuestoTimbres = Math.round(valor * (ARANCEL_NOTARIOS.timbres_hipoteca_anual / 100));
      break;
    }

    case 'donacion': {
      arancelOficialNotaria = arancelOficialEscrituraConCuantia(valor, zona);
      const mkt = costoMercadoEscrituraInmueble(valor, zona, arancelOficialNotaria);
      costoNotarialMin = mkt.min;
      costoNotarial = mkt.ref;
      costoNotarialMax = mkt.max;
      derechosRegistrales = derechosConservador(valor, zonaConservador);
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
      // Decreto Exento N° 11/2019 (Ministerio de Economía): 0,26 UF por acto de suscripción
      // ante el mismo notario, cualquiera sea el número de comparecientes.
      arancelOficialNotaria = Math.round(ARANCEL_NOTARIOS.empresa_en_un_dia_suscripcion_uf * ufValor);
      costoNotarialMin = arancelOficialNotaria;
      costoNotarial = Math.max(arancelOficialNotaria, 12_000);
      costoNotarialMax = Math.max(arancelOficialNotaria, 15_000);
      baseLegal = 'Decreto Exento N° 11/2019 (Ministerio de Economía — 0,26 UF por acto)';
      baseLegalUrl = BCN_DECRETO_11_2019_URL;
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
      // Inscripción del extracto en el Registro de Comercio del Conservador (Decreto Exento N° 588 art. 1° N° 1).
      derechosRegistrales = derechosConservador(valor, zonaConservador);
      const suscripcionResClp = Math.round(ARANCEL_NOTARIOS.empresa_en_un_dia_suscripcion_uf * ufValor);
      const totalTradicionalBase = costoNotarial + derechosRegistrales;
      alternativaEconomica = {
        label: 'Alternativa oficial: Tu Empresa en un Día (Ley 20.659)',
        costoEstimado: suscripcionResClp,
        ahorroEstimado: Math.max(0, totalTradicionalBase - suscripcionResClp),
        detalle: `Inscripción en el Registro de Empresas y Sociedades: $0. Suscripción ante notario regulada en 0,26 UF (${formatCLP(suscripcionResClp)} por acto, D.E. 11/2019), o $0 con FEA propia.`,
        href: '/guias/empresa-en-un-dia-chile',
        linkText: 'Ver guía Empresa en un Día',
      };
      break;
    }

    case 'testamento': {
      const baseTestamento =
        modalidadTestamento === 'cerrado'
          ? ARANCEL_NOTARIOS.testamento_cerrado_clp
          : ARANCEL_NOTARIOS.testamento_abierto_clp;
      arancelOficialNotaria = baseTestamento + 4 * ARANCEL_NOTARIOS.carillaje_pagina_clp;
      if (modalidadTestamento === 'cerrado') {
        costoNotarialMin = 100_000;
        costoNotarial = 150_000;
        costoNotarialMax = 180_000;
      } else {
        costoNotarialMin = 35_000;
        costoNotarial = 100_000;
        costoNotarialMax = 135_000;
      }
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

  if (aplicaRecargoAdicional) {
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

  // Recalcular ahorro en constitución de sociedad si se aplicó recargo adicional.
  if (tipo === 'constitucion_sociedad' && alternativaEconomica) {
    alternativaEconomica = {
      ...alternativaEconomica,
      ahorroEstimado: Math.max(0, costoTotal - alternativaEconomica.costoEstimado),
    };
  }

  return {
    valorPropiedad: valor,
    tipoId: tipo,
    tipo:
      tipo === 'testamento'
        ? modalidadTestamento === 'cerrado'
          ? 'Testamento cerrado'
          : 'Testamento abierto'
        : meta.nombre,
    zona,
    zonaConservador,
    modalidadTestamento,
    cantidadCopias,
    montoFaltante,
    arancelOficialNotaria: Math.round(arancelOficialNotaria),
    costoNotarial: Math.round(costoNotarial),
    costoNotarialMin: Math.round(costoNotarialMin),
    costoNotarialMax: Math.round(costoNotarialMax),
    derechosRegistrales: Math.round(derechosRegistrales),
    impuestoTimbres: Math.round(impuestoTimbres),
    impuestoTransferencia: Math.round(impuestoTransferencia),
    baseImponibleVehiculo,
    certificados: Math.round(certificados),
    notariaAdicional: aplicaRecargoAdicional,
    costoTotal,
    costoTotalArancelOficial,
    baseLegal,
    baseLegalUrl,
    alternativaEconomica,
  };
}

/**
 * Convierte el resultado a formato de CalculatorResult[] con desglose completo
 * (valor referencial real 2026 + arancel oficial máximo + registros/impuestos).
 */
export function costoNotariaToResults(result: CostoNotariaResult): CalculatorResult[] {
  const isEmpresaDia = result.tipoId === 'empresa_en_un_dia';
  const rows: CalculatorResult[] = [
    {
      label: 'Total estimado (tarifa real notarías Chile 2026)',
      value: result.costoTotal,
      format: 'CLP',
      highlight: true,
      partial: result.montoFaltante || undefined,
      note: {
        text: result.montoFaltante
          ? 'Ingresa el monto de la operación para calcular recargos proporcionales, Conservador e impuestos.'
          : `Incluye referencia notarial (${formatCLP(result.costoNotarialMin)} – ${formatCLP(result.costoNotarialMax)} según aranceles públicos 2026) más registros e impuestos aplicables.`,
        source: { name: 'Ley 21.772 (Art. 401 bis COT)', url: BCN_LEY_21772_URL },
      },
    },
    {
      label: isEmpresaDia
        ? 'Arancel oficial notaría (0,26 UF — D.E. 11/2019)'
        : 'Arancel oficial máximo notaría (Decreto 587)',
      value: result.arancelOficialNotaria,
      format: 'CLP',
      note: {
        text: isEmpresaDia
          ? 'Tarifa fijada por el Decreto Exento N° 11/2019: 0,26 UF por acto de suscripción ante un mismo notario, sin importar el N° de comparecientes. Revisión/incorporación de documentos tiene tarifa aparte (0,18 UF / 0,07 UF) solo si procede.'
          : `Tope legal del Ministerio de Justicia (${result.baseLegal}). En la práctica muchas notarías cobran redacción, copias o gestión adicional; tienes derecho a exigir el cartel de arancel oficial.`,
        source: {
          name: isEmpresaDia ? 'BCN — Decreto Exento N° 11/2019' : 'BCN — Decreto Exento N° 587',
          url: result.baseLegalUrl,
        },
      },
    },
    {
      label: isEmpresaDia
        ? 'Referencia por acto en notarías de Chile (2026)'
        : 'Honorario notarial referencial en Chile (2026)',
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
  } else if (result.tipoId === 'constitucion_sociedad') {
    const esOtrasRegiones = result.zonaConservador === 'otras_regiones';
    rows.push({
      label: 'Inscripción extracto Registro de Comercio (CBR)',
      value: result.derechosRegistrales,
      format: 'CLP',
      note: {
        text: esOtrasRegiones
          ? 'Arancel D.E. 588 en regiones fuera de Santiago/Valparaíso/Viña/San Miguel: base $2.000 + 0,3% del capital hasta $128M (tope $386.000). Diario Oficial es $0 si el capital es menor a 5.000 UF.'
          : 'Arancel D.E. 588 en Santiago, Valparaíso, Viña del Mar y San Miguel: base $2.000 + 0,2% del capital hasta $128M (tope $258.000; ~$264.200 con copia). Diario Oficial es $0 si el capital es menor a 5.000 UF.',
        source: { name: 'ChileAtiende — Registro de Comercio', url: CHILEATIENDE_REGISTRO_COMERCIO_URL },
      },
    });
  } else if (result.derechosRegistrales > 0) {
    const esOtrasRegiones = result.zonaConservador === 'otras_regiones';
    rows.push({
      label: 'Derechos Conservador de Bienes Raíces (CBR)',
      value: result.derechosRegistrales,
      format: 'CLP',
      note: {
        text: esOtrasRegiones
          ? 'Regiones fuera de Santiago/Valparaíso/Viña/San Miguel: base $2.000 + 0,3% hasta $128M (tope $386.000).'
          : 'Santiago, Valparaíso, Viña del Mar y San Miguel: base $2.000 + 0,2% hasta $128M (tope $258.000; $264.200 con copia en CBRS).',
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
      label: isEmpresaDia
        ? 'Total con tarifa oficial D.E. 11/2019 (0,26 UF)'
        : 'Total aplicando solo arancel oficial (Decreto 587)',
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
