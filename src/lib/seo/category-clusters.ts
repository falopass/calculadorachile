import { getRetencionHonorarios, formatTasa as tasaHonorarios } from '@/lib/values/honorarios-anio';
import type { Calculator } from '@/types/calculator';
import { OCEANO_AZUL_CLUSTER_LINKS } from '@/data/oceano-azul-2027';
import { calculators } from '@/data/calculators';
import { CALCULATOR_CATEGORIES } from '@/lib/calculatorCategories';
import { getGuiaForCalculator } from '@/lib/seo/calculator-guia-map';

export interface ClusterLink {
  href: string;
  label: string;
  desc?: string;
  badge?: string;
}

/**
 * Enlaces específicos curados para calculadoras de alta intención.
 * Concentran link equity en clusters temáticos clave (Laboral, Finiquito, Cesantía, Honorarios vs Contrato).
 */
const SPECIFIC_CLUSTER_MAP: Record<string, ClusterLink[]> = {
  finiquito: [
    { href: '/cesantia', label: 'Hub cesantía', desc: 'Checklist post-despido y plazos DT', badge: 'Hub' },
    {
      href: '/blog/seguro-cesantia-finiquito-2026-afc',
      label: 'Seguro de Cesantía y finiquito',
      desc: 'Giros AFC vs indemnización',
    },
    {
      href: '/blog/checklist-despues-despido-chile-2026',
      label: 'Checklist después del despido',
      desc: 'Qué hacer en los primeros 10 días',
    },
    { href: '/guias/finiquito-laboral-chile', label: 'Guía de finiquito', desc: 'Causales legales y cálculo paso a paso' },
    {
      href: '/calculadoras/calculadora-indemnizacion-anos-servicio',
      label: 'Indemnización por años',
      desc: 'Tope legal 90 UF y 11 años',
    },
    {
      href: '/calculadoras/calculadora-vacaciones-proporcionales',
      label: 'Vacaciones proporcionales',
      desc: 'Días hábiles en el finiquito',
    },
  ],
  'indemnizacion-anos-servicio': [
    { href: '/cesantia', label: 'Hub cesantía', desc: 'Recursos para cesantes en Chile' },
    { href: '/calculadoras/calculadora-finiquito', label: 'Finiquito completo', desc: 'Cálculo integral con vacaciones' },
    {
      href: '/blog/seguro-cesantia-finiquito-2026-afc',
      label: 'Seguro de Cesantía AFC',
      desc: 'Compatibilidad con indemnizaciones',
    },
    { href: '/guias/finiquito-laboral-chile', label: 'Guía finiquito', desc: 'Aspectos legales DT' },
    {
      href: '/calculadoras/calculadora-vacaciones-proporcionales',
      label: 'Vacaciones proporcionales',
      desc: 'Cálculo de días pendientes',
    },
  ],
  'vacaciones-proporcionales': [
    { href: '/cesantia', label: 'Hub cesantía', desc: 'Gestión de finiquito y derechos' },
    { href: '/calculadoras/calculadora-finiquito', label: 'Finiquito completo', desc: 'Incluye aviso previo y años' },
    {
      href: '/calculadoras/calculadora-indemnizacion-anos-servicio',
      label: 'Indemnización por años',
      desc: 'Tope 90 UF',
    },
    { href: '/guias/finiquito-laboral-chile', label: 'Guía finiquito', desc: 'Normativa DT feriado proporcional' },
    { href: '/calculadoras/calculadora-sueldo-liquido', label: 'Sueldo líquido', desc: 'Base para el valor día' },
  ],
  'sueldo-liquido': [
    { href: '/guias/sueldo-liquido-chile', label: 'Guía sueldo líquido', desc: 'Descuentos previsionales e IUSC' },
    {
      href: '/blog/total-haberes-vs-sueldo-bruto-liquidacion',
      label: 'Total haberes vs sueldo bruto',
      desc: 'Diferencias explicadas con liquidación de ejemplo',
      badge: 'Artículo',
    },
    {
      href: '/calculadoras/calculadora-boleta-honorarios',
      label: 'Boleta de honorarios',
      desc: 'Comparar contrato vs honorarios',
    },
    {
      href: '/calculadoras/calculadora-horas-extra',
      label: 'Horas extra',
      desc: 'Jornada 42 horas (Ley 40 Horas)',
    },
    {
      href: '/calculadoras/calculadora-gratificacion-legal',
      label: 'Gratificación legal',
      desc: 'Tope 4,75 IMM ($553.553)',
    },
    {
      href: '/calculadoras/calculadora-comparador-afp',
      label: 'Comparador de AFP',
      desc: 'Comisiones 2026 desde 0,46%',
    },
    {
      href: '/calculadoras/calculadora-impuesto-segunda-categoria',
      label: 'Impuesto 2.ª categoría',
      desc: 'Tramos mensuales en UTM',
    },
  ],
  'boleta-honorarios': [
    {
      href: '/guias/iva-boleta-honorarios-chile',
      label: 'Guía boleta e IVA',
      desc: `Retención ${tasaHonorarios(getRetencionHonorarios())} y obligaciones SII`,
    },
    {
      href: '/calculadoras/calculadora-sueldo-liquido',
      label: 'Sueldo líquido (contrato)',
      desc: 'Comparar con régimen dependiente',
    },
    {
      href: '/calculadoras/calculadora-cotizacion-independientes',
      label: 'Cotización independientes',
      desc: 'Operación Renta: total o parcial',
    },
    {
      href: '/calculadoras/calculadora-impuesto-segunda-categoria',
      label: 'Impuesto 2.ª categoría',
      desc: 'Tramos tributarios',
    },
    {
      href: '/calculadoras/calculadora-ppm',
      label: 'Cálculo de PPM',
      desc: 'Tasa mensual según régimen',
    },
    {
      href: '/calculadoras/calculadora-iva',
      label: 'Calculadora IVA 19%',
      desc: 'Neto a bruto y facturación',
    },
  ],
  'horas-extra': [
    {
      href: '/calculadoras/calculadora-factor-hora-extra',
      label: 'Factor hora extra 42 horas',
      desc: 'Factor legal y valor por hora según sueldo',
    },
    { href: '/guias/sueldo-liquido-chile', label: 'Guía sueldo líquido', desc: 'Conceptos de remuneración imponible' },
    { href: '/calculadoras/calculadora-sueldo-liquido', label: 'Sueldo líquido', desc: 'Calcular sueldo base' },
    { href: '/calculadoras/calculadora-finiquito', label: 'Finiquito', desc: 'Promedio de horas extraordinarias' },
    {
      href: '/blog/horas-extra-jornada-42-horas-chile-2026',
      label: 'Jornada 42 horas 2026',
      desc: 'Factores oficiales y Ley 21.561',
    },
  ],
  iva: [
    { href: '/guias/iva-boleta-honorarios-chile', label: 'Guía tributaria IVA', desc: 'DL 825 y tasa 19%' },
    { href: '/calculadoras/calculadora-boleta-honorarios', label: 'Boleta de honorarios', desc: `Retención ${tasaHonorarios(getRetencionHonorarios())}` },
    { href: '/calculadoras/calculadora-ppm', label: 'Cálculo de PPM', desc: 'Pago mensual F29' },
    { href: '/calculadoras/calculadora-patente-comercial', label: 'Patente comercial', desc: 'Capital Propio y tasas' },
  ],
  'patente-comercial': [
    { href: '/calculadoras/calculadora-costo-empleado-pyme', label: 'Costo empleado PYME', desc: 'Cotización 3,5% y seguros' },
    { href: '/calculadoras/calculadora-iva', label: 'Calculadora IVA 19%', desc: 'Facturación y ventas netas' },
    { href: '/calculadoras/calculadora-ppm', label: 'Cálculo de PPM', desc: 'Tasa Pro Pyme 0,2%' },
    { href: '/calculadoras/calculadora-boleta-honorarios', label: 'Boleta de honorarios', desc: 'Retenciones y prestadores' },
  ],
  'credito-hipotecario': [
    { href: '/guias/credito-hipotecario-chile', label: 'Guía hipotecaria Chile', desc: 'Tasas, dividendos y gastos operacionales' },
    {
      href: '/calculadoras/calculadora-arrendar-vs-comprar',
      label: 'Arrendar vs Comprar',
      desc: 'Compara dividendo en UF vs arriendo y punto de equilibrio',
    },
    { href: '/calculadoras/calculadora-subsidio-habitacional', label: 'Subsidio habitacional', desc: 'DS1, DS49 y DS19 MINVU' },
    { href: '/calculadoras/calculadora-contribuciones', label: 'Contribuciones', desc: 'Avalúo fiscal SII y cuotas' },
    { href: '/calculadoras/calculadora-reajuste-arriendo', label: 'Reajuste de arriendo', desc: 'Variación por UF o IPC' },
    { href: '/calculadoras/calculadora-uf-clp', label: 'UF a Pesos hoy', desc: 'Valor oficial Banco Central' },
  ],
  'calculadora-arrendar-vs-comprar': [
    { href: '/calculadoras/calculadora-credito-hipotecario', label: 'Crédito hipotecario', desc: 'Simula dividendo, tabla de amortización y CAE en UF' },
    { href: '/calculadoras/calculadora-capacidad-credito-hipotecario', label: 'Capacidad de crédito', desc: 'Renta mínima para el dividendo según banco' },
    { href: '/calculadoras/calculadora-reajuste-arriendo', label: 'Reajuste de arriendo', desc: 'Calcula tu próximo reajuste por IPC o UF' },
    { href: '/calculadoras/calculadora-subsidio-arriendo', label: 'Subsidio de arriendo', desc: 'DS52 MINVU hasta 4,2 o 4,9 UF al mes' },
    { href: '/calculadoras/calculadora-contribuciones', label: 'Contribuciones', desc: 'Avalúo fiscal SII y cuotas trimestrales' },
    { href: '/guias/comprar-vivienda-chile', label: 'Guía comprar vivienda', desc: 'Promesa, escritura, gastos operacionales y subsidios', badge: 'Guía' },
  ],
  'costo-viaje': [
    { href: '/valor-bencina-hoy', label: 'Valor bencina hoy', desc: 'Precios promedio CNE 93, 95, 97, diésel y calendario ENAP/MEPCO', badge: 'Dato' },
    { href: '/calculadoras/calculadora-costo-tag', label: 'TAG y Pasaste sin TAG', desc: 'Bandas 1x/2x/3x, Pago Tardío PTT 2x y multa Art. 114' },
    { href: '/calculadoras/calculadora-costo-mensual-auto', label: 'Costo mensual de un auto', desc: 'Bencina, TAG, seguro, permiso y mantenciones' },
    { href: '/calculadoras/auto-electrico-vs-bencina', label: 'Auto eléctrico vs bencina', desc: 'Compara costo por km y ahorro anual' },
    { href: '/calculadoras/calculadora-transferencia-auto-usado', label: 'Transferencia auto usado', desc: 'Impuesto 1,5% y aranceles Registro Civil 2026' },
    { href: '/guias/vehiculos-chile-permiso-multas', label: 'Guía vehículos Chile', desc: 'Permiso, multas, TAG y compra de auto usado', badge: 'Guía' },
  ],
  'costo-tag': [
    { href: '/calculadoras/calculadora-costo-viaje', label: 'Costo de viaje en auto', desc: 'Bencina y peajes con rutas MOP 2026' },
    { href: '/calculadoras/calculadora-costo-mensual-auto', label: 'Costo mensual de un auto', desc: 'Presupuesto completo de tu vehículo' },
    { href: '/calculadoras/calculadora-multas-transito', label: 'Multas de tránsito', desc: 'Valores en UTM y rebaja por pronto pago' },
    { href: '/calculadoras/calculadora-permiso-circulacion', label: 'Permiso de circulación', desc: 'Tasación SII y cuotas de marzo y agosto' },
    { href: '/valor-bencina-hoy', label: 'Valor bencina hoy', desc: 'Precios promedio CNE y calendario ENAP/MEPCO', badge: 'Dato' },
    { href: '/guias/vehiculos-chile-permiso-multas', label: 'Guía vehículos Chile', desc: 'TAG, multas, SOAP y permiso de circulación', badge: 'Guía' },
  ],
  'calculadora-transferencia-auto-usado': [
    { href: '/calculadoras/calculadora-costo-mensual-auto', label: 'Costo mensual de un auto', desc: 'Estima el presupuesto mensual antes de comprar' },
    { href: '/calculadoras/calculadora-permiso-circulacion', label: 'Permiso de circulación', desc: 'Calcula el permiso anual según tasación SII' },
    { href: '/calculadoras/calculadora-credito-automotriz', label: 'Crédito automotriz', desc: 'Simula pie, cuota y costo total del financiamiento' },
    { href: '/calculadoras/calculadora-costo-tag', label: 'TAG y Pasaste sin TAG', desc: 'Presupuesto de autopistas y regularización PTT' },
    { href: '/valor-bencina-hoy', label: 'Valor bencina hoy', desc: 'Precios promedio CNE 93, 95, 97 y diésel', badge: 'Dato' },
    { href: '/guias/vehiculos-chile-permiso-multas', label: 'Guía vehículos Chile', desc: 'Checklist de compra de auto usado y trámites', badge: 'Guía' },
  ],
  'calculadora-costo-mensual-auto': [
    { href: '/valor-bencina-hoy', label: 'Valor bencina hoy', desc: 'Precios promedio CNE y próxima variación ENAP/MEPCO', badge: 'Dato' },
    { href: '/calculadoras/calculadora-costo-viaje', label: 'Costo de viaje en auto', desc: 'Calcula bencina y peajes por ruta en Chile' },
    { href: '/calculadoras/calculadora-costo-tag', label: 'TAG y Pasaste sin TAG', desc: 'Bandas horarias 1x/2x/3x y Pago Tardío PTT' },
    { href: '/calculadoras/auto-electrico-vs-bencina', label: 'Auto eléctrico vs bencina', desc: 'Compara costo de energía por km y al mes' },
    { href: '/calculadoras/calculadora-transferencia-auto-usado', label: 'Transferencia auto usado', desc: 'Impuesto 1,5% y aranceles Registro Civil 2026' },
    { href: '/calculadoras/calculadora-credito-automotriz', label: 'Crédito automotriz', desc: 'Suma la cuota del financiamiento a tu presupuesto' },
  ],
  'auto-electrico-vs-bencina': [
    { href: '/valor-bencina-hoy', label: 'Valor bencina hoy', desc: 'Precios promedio CNE 93, 95, 97 y diésel', badge: 'Dato' },
    { href: '/calculadoras/calculadora-costo-mensual-auto', label: 'Costo mensual de un auto', desc: 'Combustible, TAG, seguro, permiso y mantenciones' },
    { href: '/calculadoras/calculadora-costo-viaje', label: 'Costo de viaje en auto', desc: 'Bencina y peajes de rutas en Chile' },
    { href: '/calculadoras/calculadora-cuenta-luz', label: 'Cuenta de la luz', desc: 'Estima tu tarifa eléctrica residencial BT1' },
    { href: '/calculadoras/calculadora-credito-automotriz', label: 'Crédito automotriz', desc: 'Compara el financiamiento del vehículo' },
  ],
  'calculadora-cuotas-tarjeta-credito': [
    {
      href: '/tasa-maxima-convencional',
      label: 'Tasa Máxima Convencional (TMC)',
      desc: 'Contrasta la tasa de tus cuotas contra el tope legal vigente de la CMF',
      badge: 'Dato',
    },
    { href: '/calculadoras/calculadora-credito-consumo', label: 'Crédito de consumo', desc: 'Compara financiar en tarjeta vs crédito de consumo' },
    { href: '/calculadoras/calculadora-compras-internacionales', label: 'Compras internacionales', desc: 'IVA 19% y arancel en Temu, AliExpress, Shein y Amazon' },
    { href: '/calculadoras/calculadora-descuentos', label: 'Descuentos y ofertas', desc: 'Descuentos sucesivos, 2x1, 3x2 y PPUM' },
    { href: '/calculadoras/calculadora-credito-automotriz', label: 'Crédito automotriz', desc: 'Cuotas y costo total para financiar vehículo' },
    { href: '/calculadoras/calculadora-porcentaje', label: 'Calculadora de porcentajes', desc: 'Variaciones, aumentos y proporciones' },
  ],
  'compras-internacionales': [
    { href: '/dolares-a-pesos-chilenos', label: 'Dólar hoy en Chile', desc: 'Dólar observado BCCh para convertir tus compras', badge: 'Dato' },
    { href: '/calculadoras/calculadora-cuotas-tarjeta-credito', label: 'Cuotas tarjeta de crédito', desc: 'Calcula si conviene pagar tu compra en cuotas' },
    { href: '/calculadoras/calculadora-descuentos', label: 'Descuentos y ofertas', desc: 'Verifica el descuento efectivo en CyberDay y ofertas' },
    { href: '/calculadoras/calculadora-iva', label: 'Calculadora IVA 19%', desc: 'Agrega o quita IVA en compras y boletas' },
    { href: '/calculadoras/calculadora-conversor-divisas', label: 'Conversor USD / EUR', desc: 'Convierte dólares y euros a pesos chilenos' },
  ],
  descuentos: [
    { href: '/calculadoras/calculadora-porcentaje', label: 'Calculadora de porcentajes', desc: 'X% de un monto, variaciones y aumentos' },
    { href: '/calculadoras/calculadora-cuotas-tarjeta-credito', label: 'Cuotas tarjeta de crédito', desc: 'Evalúa si las cuotas borran el descuento de la oferta' },
    { href: '/calculadoras/calculadora-compras-internacionales', label: 'Compras internacionales', desc: 'IVA 19% y arancel en compras fuera de Chile' },
    { href: '/calculadoras/calculadora-dividir-cuenta', label: 'Dividir la cuenta y propina', desc: 'Reparte gastos con propina sugerida y descuentos' },
    { href: '/calculadoras/calculadora-iva', label: 'Calculadora IVA 19%', desc: 'Calcula neto, IVA y total en Chile' },
  ],
  'calculadora-nota-para-aprobar': [
    { href: '/calculadoras/calculadora-promedio-notas', label: 'Promedio de notas', desc: 'Promedio simple y ponderado en escala 1,0 a 7,0' },
    { href: '/calculadoras/calculadora-notas-con-porcentajes', label: 'Notas con porcentajes', desc: 'Calcula tu promedio de presentación antes del examen' },
    { href: '/calculadoras/calculadora-escala-notas', label: 'Escala de notas', desc: 'Convierte puntaje a nota con exigencia al 60%' },
    { href: '/calculadoras/calculadora-puntaje-nem-ranking', label: 'Puntaje NEM y Ranking', desc: 'Convierte tus notas de enseñanza media a puntaje' },
    { href: '/calculadoras/calculadora-puntaje-ponderado-paes', label: 'Puntaje ponderado PAES', desc: 'Simula tu ponderación universitaria' },
  ],
  'calculadora-asado-chileno': [
    { href: '/calculadoras/calculadora-dividir-cuenta', label: 'Dividir la cuenta y propina', desc: 'Reparte el gasto del asado o salida entre amigos' },
    { href: '/calculadoras/calculadora-descuentos', label: 'Descuentos y PPUM', desc: 'Compara precio por kilo de cortes y ofertas de supermercado' },
    { href: '/calculadoras/calculadora-costo-viaje', label: 'Costo de viaje en auto', desc: 'Calcula bencina y peajes si el asado es fuera de ciudad' },
    { href: '/valor-bencina-hoy', label: 'Valor bencina hoy', desc: 'Precios promedio de combustibles en Chile', badge: 'Dato' },
  ],
  'calculadora-dividir-cuenta': [
    { href: '/calculadoras/calculadora-asado-chileno', label: 'Calculadora de asado chileno', desc: 'Calcula carne, carbón y cuota por adulto' },
    { href: '/calculadoras/calculadora-propina-legal', label: 'Propina legal 10%', desc: 'Cálculo directo de propina voluntaria Ley 20.918' },
    { href: '/calculadoras/calculadora-descuentos', label: 'Descuentos y ofertas', desc: 'Aplica cupones, 2x1 y descuentos de mesa' },
    { href: '/calculadoras/calculadora-porcentaje', label: 'Calculadora de porcentajes', desc: 'Porcentajes rápidos para cuentas y repartos' },
  ],
};

/** Datos oficiales y calendario que complementan calculadoras de alta intención. */
const DATA_CLUSTER_LINKS: Record<string, ClusterLink[]> = {
  'uf-clp': [
    { href: '/mes', label: 'UF y UTM del mes', desc: 'Serie mensual y vencimientos tributarios', badge: 'Dato' },
    { href: '/ipc-del-mes', label: 'IPC del mes', desc: 'Variación mensual publicada por el INE' },
    { href: '/widget', label: 'Widget de indicadores', desc: 'Inserta UF, UTM y dólar en tu sitio web', badge: 'Recurso' },
  ],
  'utm-clp': [
    { href: '/mes', label: 'UTM por mes', desc: 'Valores mensuales y vencimientos tributarios', badge: 'Dato' },
    { href: '/widget', label: 'Widget de indicadores', desc: 'Inserta UF, UTM y dólar en tu sitio web', badge: 'Recurso' },
  ],
  'conversor-divisas': [
    { href: '/dolares-a-pesos-chilenos', label: 'Dólar hoy en Chile', desc: 'Observado, tabla rápida e historial', badge: 'Dato' },
    { href: '/euro-hoy', label: 'Euro hoy en Chile', desc: 'Valor observado con fecha y fuente' },
    { href: '/widget', label: 'Widget de indicadores', desc: 'Inserta UF, UTM y dólar en tu sitio web', badge: 'Recurso' },
  ],
  'trabajo-en-feriado': [
    { href: '/proximo-feriado', label: 'Próximo feriado', desc: 'Fecha verificada y norma legal', badge: 'Dato' },
    { href: '/mes', label: 'Calendario mes a mes', desc: 'Feriados y vencimientos por mes' },
  ],
  'feriado-progresivo': [
    { href: '/proximo-feriado', label: 'Próximo feriado', desc: 'Fecha verificada y norma legal', badge: 'Dato' },
    { href: '/mes', label: 'Calendario mes a mes', desc: 'Feriados confirmados y pendientes' },
  ],
  'credito-hipotecario': [
    { href: '/tasa-de-politica-monetaria-hoy', label: 'TPM hoy', desc: 'Tasa vigente del Banco Central', badge: 'Dato' },
    { href: '/ipc-del-mes', label: 'IPC del mes', desc: 'Contexto de reajustabilidad en UF' },
  ],
  'capacidad-credito-hipotecario': [
    { href: '/tasa-de-politica-monetaria-hoy', label: 'TPM hoy', desc: 'Tasa vigente del Banco Central', badge: 'Dato' },
  ],
  'credito-consumo': [
    { href: '/tasa-maxima-convencional', label: 'Tasa Máxima Convencional', desc: 'Tope publicado por la CMF', badge: 'Dato' },
  ],
  'credito-automotriz': [
    { href: '/tasa-maxima-convencional', label: 'Tasa Máxima Convencional', desc: 'Referencia publicada por la CMF', badge: 'Dato' },
  ],
  'reajuste-arriendo': [
    { href: '/ipc-del-mes', label: 'IPC del mes', desc: 'Variación mensual publicada por el INE', badge: 'Dato' },
    { href: '/mes', label: 'UF del mes', desc: 'Serie diaria y contexto tributario' },
  ],
  'calculadora-arrendar-vs-comprar': [
    { href: '/tasa-de-politica-monetaria-hoy', label: 'TPM hoy', desc: 'Tasa de referencia del Banco Central', badge: 'Dato' },
    { href: '/ipc-del-mes', label: 'IPC del mes', desc: 'Inflación mensual que mueve la UF y los arriendos', badge: 'Dato' },
  ],
  'calculadora-cuotas-tarjeta-credito': [
    {
      href: '/tasa-maxima-convencional',
      label: 'Tasa Máxima Convencional (TMC)',
      desc: 'Tope legal vigente publicado por la CMF',
      badge: 'Dato',
    },
  ],
  'costo-viaje': [
    { href: '/valor-bencina-hoy', label: 'Valor bencina hoy', desc: 'Precios promedio CNE 93, 95, 97, diésel y calendario ENAP/MEPCO', badge: 'Dato' },
  ],
  'costo-tag': [
    { href: '/valor-bencina-hoy', label: 'Valor bencina hoy', desc: 'Precios promedio CNE y calendario ENAP/MEPCO', badge: 'Dato' },
  ],
  'auto-electrico-vs-bencina': [
    { href: '/valor-bencina-hoy', label: 'Valor bencina hoy', desc: 'Precios promedio CNE 93, 95, 97 y diésel', badge: 'Dato' },
  ],
  'calculadora-costo-mensual-auto': [
    { href: '/valor-bencina-hoy', label: 'Valor bencina hoy', desc: 'Precios promedio CNE y calendario ENAP/MEPCO', badge: 'Dato' },
  ],
  'compras-internacionales': [
    { href: '/dolares-a-pesos-chilenos', label: 'Dólar hoy en Chile', desc: 'Dólar observado BCCh para estimar tus pagos', badge: 'Dato' },
  ],
  ...OCEANO_AZUL_CLUSTER_LINKS,
};

/**
 * Genera enlaces de clúster semántico para CUALQUIER calculadora.
 * Si tiene enlaces curados en `SPECIFIC_CLUSTER_MAP`, los usa.
 * Si no, genera dinámicamente enlaces a calculadoras de la misma categoría,
 * a la guía pillar de la categoría y al índice de la categoría.
 */
export function getCategoryClusterLinks(calculator: Calculator): ClusterLink[] {
  const links: ClusterLink[] = [...(SPECIFIC_CLUSTER_MAP[calculator.id] ?? [])];

  if (links.length === 0) {
    // Guía pillar asociada (si existe)
    const guia = getGuiaForCalculator(calculator);
    if (guia) {
      links.push({
        href: `/guias/${guia.slug}`,
        label: `Guía: ${guia.title.split(':')[0]}`,
        desc: guia.intent,
        badge: 'Guía',
      });
    }

    // Calculadoras hermanas de la misma categoría
    const siblings = calculators
      .filter((c) => c.category === calculator.category && c.id !== calculator.id)
      .slice(0, 4);

    for (const sibling of siblings) {
      links.push({
        href: `/calculadoras/${sibling.slug}`,
        label: sibling.name,
        desc: sibling.description.slice(0, 55) + '…',
      });
    }

    // Enlace a la página de categoría
    const categoryConfig = CALCULATOR_CATEGORIES[calculator.category];
    if (categoryConfig) {
      links.push({
        href: `/categoria/${calculator.category}`,
        label: `Ver todas en ${categoryConfig.label}`,
        desc: categoryConfig.description.slice(0, 60) + '…',
        badge: 'Categoría',
      });
    }
  }

  for (const extra of DATA_CLUSTER_LINKS[calculator.id] ?? []) {
    if (!links.some((link) => link.href === extra.href)) links.push(extra);
  }

  return links;
}
