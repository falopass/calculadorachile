// ============================================
// Paneles solares para autoconsumo (Chile)
// --------------------------------------------
// kWp = consumo mensual ÷ (HSP × 30,4 × rendimiento del sistema).
// HSP: horas sol pico, radiación media diaria en plano inclinado
// (kWh/m²/día) referencial por ciudad, redondeada desde el Explorador
// Solar del Ministerio de Energía. Para un proyecto real se debe
// consultar el punto exacto en el Explorador Solar.
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const EXPLORADOR_SOLAR_URL = 'https://solar.minenergia.cl/exploracion';
export const SEC_NET_BILLING_URL = 'https://www.sec.cl/gda/marco-regulatorio';

export const HSP_CIUDADES: Record<string, { nombre: string; hsp: number }> = {
  arica: { nombre: 'Arica', hsp: 6.0 },
  iquique: { nombre: 'Iquique', hsp: 6.2 },
  antofagasta: { nombre: 'Antofagasta', hsp: 6.5 },
  calama: { nombre: 'Calama', hsp: 7.5 },
  copiapo: { nombre: 'Copiapó', hsp: 6.6 },
  'la-serena': { nombre: 'La Serena', hsp: 5.5 },
  valparaiso: { nombre: 'Valparaíso', hsp: 5.1 },
  santiago: { nombre: 'Santiago', hsp: 5.3 },
  rancagua: { nombre: 'Rancagua', hsp: 5.2 },
  talca: { nombre: 'Talca', hsp: 5.0 },
  concepcion: { nombre: 'Concepción', hsp: 4.5 },
  temuco: { nombre: 'Temuco', hsp: 4.1 },
  'puerto-montt': { nombre: 'Puerto Montt', hsp: 3.5 },
  coyhaique: { nombre: 'Coyhaique', hsp: 3.4 },
  'punta-arenas': { nombre: 'Punta Arenas', hsp: 2.8 },
};

export const DIAS_POR_MES = 30.4;
export const M2_POR_KWP = 4.8;

export interface CalculadoraPanelesSolaresChileInput {
  consumoMensualKwh: number;
  ciudad: string;
  potenciaPanelW: number;
  rendimientoSistema: number;
  precioKwh: number;
}

export interface CalculadoraPanelesSolaresChileResult {
  hsp: number;
  ciudad: string;
  kwp: number;
  paneles: number;
  potenciaInstaladaKwp: number;
  generacionMensualKwh: number;
  ahorroMensual: number;
  superficieM2: number;
}

export function calculateCalculadoraPanelesSolaresChile(
  input: CalculadoraPanelesSolaresChileInput,
): CalculadoraPanelesSolaresChileResult {
  if (!(input.consumoMensualKwh > 0)) throw new Error('Ingresa tu consumo mensual en kWh (aparece en la boleta de luz).');
  const ciudad = HSP_CIUDADES[input.ciudad] ?? HSP_CIUDADES.santiago;
  const pr = Math.min(Math.max(input.rendimientoSistema > 0 ? input.rendimientoSistema : 80, 50), 95) / 100;
  const panelW = input.potenciaPanelW > 0 ? input.potenciaPanelW : 550;
  const kwp = input.consumoMensualKwh / (ciudad.hsp * DIAS_POR_MES * pr);
  const paneles = Math.max(1, Math.ceil((kwp * 1000) / panelW - 1e-9));
  const instalada = (paneles * panelW) / 1000;
  const generacion = instalada * ciudad.hsp * DIAS_POR_MES * pr;
  const autoconsumo = Math.min(generacion, input.consumoMensualKwh);
  return {
    hsp: ciudad.hsp,
    ciudad: ciudad.nombre,
    kwp: Math.round(kwp * 100) / 100,
    paneles,
    potenciaInstaladaKwp: Math.round(instalada * 100) / 100,
    generacionMensualKwh: Math.round(generacion),
    ahorroMensual: input.precioKwh > 0 ? Math.round(autoconsumo * input.precioKwh) : 0,
    superficieM2: Math.round(instalada * M2_POR_KWP * 10) / 10,
  };
}

export function calculadoraPanelesSolaresChileToResults(
  r: CalculadoraPanelesSolaresChileResult,
): CalculatorResult[] {
  const filas: CalculatorResult[] = [
    { label: 'Paneles necesarios', value: r.paneles, format: 'number', highlight: true },
    { label: 'Potencia requerida (kWp)', value: r.kwp, format: 'number' },
    { label: 'Potencia instalada con esos paneles (kWp)', value: r.potenciaInstaladaKwp, format: 'number' },
    {
      label: 'Generación mensual estimada (kWh)',
      value: r.generacionMensualKwh,
      format: 'number',
      note: {
        text: `Radiación referencial de ${r.ciudad}: ${r.hsp.toLocaleString('es-CL')} kWh/m²/día. Consulta tu ubicación exacta en el Explorador Solar.`,
        source: { name: 'Ministerio de Energía — Explorador Solar', url: EXPLORADOR_SOLAR_URL },
      },
    },
    { label: 'Superficie de techo aproximada (m²)', value: r.superficieM2, format: 'number' },
  ];
  if (r.ahorroMensual > 0) {
    filas.push({
      label: 'Ahorro mensual por autoconsumo',
      value: r.ahorroMensual,
      format: 'CLP',
      note: {
        text: 'Solo valora la energía que consumes. Los excedentes inyectados se pagan a un precio regulado menor (Ley 20.571, net billing).',
        source: { name: 'SEC — marco regulatorio generación distribuida', url: SEC_NET_BILLING_URL },
      },
    });
  }
  return filas;
}
