// ============================================
// Descuentos en bencina por día y banco (Chile)
// --------------------------------------------
// Matriz de diciembre de 2026 para Copec, Shell y Aramco, recopilada de
// prensa nacional que resume las promociones vigentes de cada marca.
// Las condiciones (topes, litros, medio de pago) cambian cada mes:
// actualizar `DESCUENTOS_BENCINA_VIGENCIA` y la matriz al renovarlas.
// ============================================

export type DiaSemana = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado' | 'domingo';
export type MarcaBencina = 'Copec' | 'Shell' | 'Aramco';

export const DIAS_SEMANA: { id: DiaSemana; nombre: string }[] = [
  { id: 'lunes', nombre: 'Lunes' },
  { id: 'martes', nombre: 'Martes' },
  { id: 'miercoles', nombre: 'Miércoles' },
  { id: 'jueves', nombre: 'Jueves' },
  { id: 'viernes', nombre: 'Viernes' },
  { id: 'sabado', nombre: 'Sábado' },
  { id: 'domingo', nombre: 'Domingo' },
];

export const MARCAS_BENCINA: MarcaBencina[] = ['Copec', 'Shell', 'Aramco'];

const TODOS: DiaSemana[] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

export interface DescuentoBencina {
  marca: MarcaBencina;
  dias: DiaSemana[];
  entidad: string;
  descuento: string;
  /** Descuento máximo por litro en pesos, para ordenar (null si es porcentaje). */
  porLitroMax: number | null;
  condiciones: string;
}

export const DESCUENTOS_BENCINA_VIGENCIA = {
  desde: '2026-12-01',
  hasta: '2026-12-31',
  revisado: '2026-12-07',
};

export const FUENTES_DESCUENTOS_BENCINA = [
  {
    nombre: 'La Tercera Finde (diciembre de 2026)',
    url: 'https://finde.latercera.com/servicios/noticia/los-descuentos-para-ahorrar-hasta-300-por-litro-en-bencina-durante-diciembre',
  },
  {
    nombre: 'BioBioChile (2 de diciembre de 2026)',
    url: 'https://www.biobiochile.cl/noticias/servicios/toma-nota/2026/12/02/como-ahorrar-bencina-en-diciembre-hasta-300-de-descuento-por-litro-en-las-principales-estaciones.shtml',
  },
];

export const DESCUENTOS_BENCINA: DescuentoBencina[] = [
  // ---------- Copec ----------
  { marca: 'Copec', dias: ['lunes'], entidad: 'Cencosud Scotiabank Mastercard', descuento: '$100 por litro', porLitroMax: 100, condiciones: 'Pagando con la app Copec.' },
  { marca: 'Copec', dias: ['lunes'], entidad: 'Jumbo Prime', descuento: '$100 por litro', porLitroMax: 100, condiciones: 'Con código de descuento de Jumbo Prime.' },
  { marca: 'Copec', dias: ['martes'], entidad: 'Itaú Legend', descuento: '$100 por litro', porLitroMax: 100, condiciones: 'Con código de descuento.' },
  { marca: 'Copec', dias: ['martes'], entidad: 'Líder BCI', descuento: '$100 por litro', porLitroMax: 100, condiciones: 'Tarjeta de crédito Líder BCI.' },
  { marca: 'Copec', dias: ['martes'], entidad: 'Banco Internacional', descuento: '$100 por litro', porLitroMax: 100, condiciones: 'Mastercard Clásica, Gold y Black.' },
  { marca: 'Copec', dias: ['martes'], entidad: 'BancoEstado (Rutpay)', descuento: '$50 por litro', porLitroMax: 50, condiciones: 'Pagando con QR de Rutpay.' },
  { marca: 'Copec', dias: ['miercoles'], entidad: 'Scotiabank', descuento: 'Hasta $50 por litro', porLitroMax: 50, condiciones: 'Tarjetas de crédito Visa.' },
  { marca: 'Copec', dias: ['jueves'], entidad: 'BCI', descuento: '7% de cashback', porLitroMax: null, condiciones: 'Tope diario de $7.000.' },
  { marca: 'Copec', dias: ['viernes'], entidad: 'Tenpo', descuento: 'Desde $50 por litro', porLitroMax: 50, condiciones: 'Tarjeta Mastercard Tenpo.' },
  { marca: 'Copec', dias: ['viernes'], entidad: 'Coopeuch', descuento: '$100 a $200 por litro', porLitroMax: 200, condiciones: '$100 con débito o prepago Dale; $200 con tarjeta de crédito.' },
  { marca: 'Copec', dias: ['viernes', 'sabado', 'domingo'], entidad: 'Santander Consumer', descuento: '$100 por litro', porLitroMax: 100, condiciones: 'Con código, para titulares de crédito automotriz.' },
  { marca: 'Copec', dias: ['sabado'], entidad: 'Mach', descuento: '$100 por litro', porLitroMax: 100, condiciones: 'Tarjeta de crédito Mach.' },
  { marca: 'Copec', dias: ['domingo'], entidad: 'BICE', descuento: '$100 por litro', porLitroMax: 100, condiciones: 'Tarjetas Limitless.' },
  { marca: 'Copec', dias: TODOS, entidad: 'Caja Los Andes', descuento: '$15 por litro', porLitroMax: 15, condiciones: 'Afiliados, todos los días.' },
  { marca: 'Copec', dias: TODOS, entidad: 'Copec Pay', descuento: '$10 por litro', porLitroMax: 10, condiciones: 'Pagando con Copec Pay, todos los días.' },
  // ---------- Shell ----------
  { marca: 'Shell', dias: ['lunes'], entidad: 'Mercado Pago', descuento: '$50 por litro', porLitroMax: 50, condiciones: 'Una carga al mes, máximo 80 litros y $4.000 de descuento.' },
  { marca: 'Shell', dias: ['miercoles'], entidad: 'Banco Falabella', descuento: '$100 por litro', porLitroMax: 100, condiciones: 'Tarjeta de crédito; tope $7.000, 70 litros y 2 cargas al mes.' },
  { marca: 'Shell', dias: ['jueves'], entidad: 'Scotiabank', descuento: '$50 a $200 por litro', porLitroMax: 200, condiciones: 'Débito Visa/Platinum/Gold $50; Mastercard Black $100; Singular Signature/Infinite Air $150; Wealth Management, ScotiaSingular y Singular Infinite $200. Máximo 40 litros y 2 cargas al mes.' },
  { marca: 'Shell', dias: ['viernes'], entidad: 'Tenpo', descuento: 'Cashback hasta $300 por litro', porLitroMax: 300, condiciones: 'Tope de $4.000.' },
  { marca: 'Shell', dias: ['domingo'], entidad: 'BICE', descuento: '$100 por litro', porLitroMax: 100, condiciones: 'Tope $5.000, una carga al mes.' },
  { marca: 'Shell', dias: ['domingo'], entidad: 'Security', descuento: '$100 por litro', porLitroMax: 100, condiciones: 'Tope $5.000.' },
  // ---------- Aramco ----------
  { marca: 'Aramco', dias: ['lunes'], entidad: 'Consorcio', descuento: '$150 por litro', porLitroMax: 150, condiciones: 'Tope de $10.000 al mes.' },
  { marca: 'Aramco', dias: ['martes'], entidad: 'Hites', descuento: '$200 por litro', porLitroMax: 200, condiciones: 'Tarjeta Hites Visa; tope $10.000.' },
  { marca: 'Aramco', dias: ['miercoles'], entidad: 'Banco Ripley', descuento: '$100 a $150 por litro', porLitroMax: 150, condiciones: 'Plus $100, Silver $125, Gold $150; tope $8.000.' },
  { marca: 'Aramco', dias: ['jueves'], entidad: 'ABC Visa / La Polar', descuento: '$150 por litro', porLitroMax: 150, condiciones: 'Tope de $10.000.' },
  { marca: 'Aramco', dias: ['viernes'], entidad: 'Tenpo', descuento: '$50 a $300 por litro', porLitroMax: 300, condiciones: 'Tope $4.000 y 2 transacciones al mes.' },
  { marca: 'Aramco', dias: ['sabado'], entidad: 'SBPay', descuento: '$100 a $150 por litro', porLitroMax: 150, condiciones: '$100 con tarjeta física y $150 en la app; clientes Prime de viernes a domingo. Tope $10.000.' },
  { marca: 'Aramco', dias: ['domingo'], entidad: 'SPIN', descuento: '$150 por litro', porLitroMax: 150, condiciones: 'Tope de $10.000.' },
];

export function descuentosDelDia(dia: DiaSemana, marca?: MarcaBencina): DescuentoBencina[] {
  return DESCUENTOS_BENCINA.filter((d) => d.dias.includes(dia) && (!marca || d.marca === marca)).sort(
    (a, b) => (b.porLitroMax ?? 0) - (a.porLitroMax ?? 0),
  );
}

export function entidadesBencina(): string[] {
  return Array.from(new Set(DESCUENTOS_BENCINA.map((d) => d.entidad))).sort((a, b) => a.localeCompare(b, 'es'));
}

const MAPA_DIA_JS: DiaSemana[] = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

export function diaSemanaDesdeIso(iso: string): DiaSemana {
  const [a, m, d] = iso.split('-').map(Number);
  return MAPA_DIA_JS[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
}
