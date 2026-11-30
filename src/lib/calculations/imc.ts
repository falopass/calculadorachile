// Índice de Masa Corporal (IMC) adulto: peso kg / estatura².
// Rangos OMS para adultos. No es diagnóstico médico.
import type { CalculatorResult } from '@/types/calculator';

export interface IMCInput { pesoKg: number; estaturaCm: number }
export interface IMCResult {
  imc: number;
  categoria: 'bajo-peso' | 'normal' | 'sobrepeso' | 'obesidad';
  categoriaLabel: string;
  pesoMinimoNormal: number;
  pesoMaximoNormal: number;
}

export function calculateIMC(input: IMCInput): IMCResult {
  const { pesoKg, estaturaCm } = input;
  if (!Number.isFinite(pesoKg) || pesoKg < 20 || pesoKg > 400) throw new Error('Ingresa un peso entre 20 y 400 kg.');
  if (!Number.isFinite(estaturaCm) || estaturaCm < 100 || estaturaCm > 230) throw new Error('Ingresa una estatura entre 100 y 230 cm.');
  const m = estaturaCm / 100;
  const imcRaw = pesoKg / (m * m);
  const imc = Math.round(imcRaw * 10) / 10;
  const categoria = imcRaw < 18.5 ? 'bajo-peso' : imcRaw < 25 ? 'normal' : imcRaw < 30 ? 'sobrepeso' : 'obesidad';
  const categoriaLabel = categoria === 'bajo-peso' ? 'Bajo peso' : categoria === 'normal' ? 'Rango saludable' : categoria === 'sobrepeso' ? 'Sobrepeso' : 'Obesidad';
  return { imc, categoria, categoriaLabel, pesoMinimoNormal: Math.round(18.5*m*m*10)/10, pesoMaximoNormal: Math.round(24.9*m*m*10)/10 };
}

export function imcToResults(r: IMCResult): CalculatorResult[] {
  return [
    { label: `IMC: ${r.imc.toLocaleString('es-CL')} — ${r.categoriaLabel}`, value: r.imc, format: 'number', highlight: true,
      note: { text: 'Clasificación OMS para adultos: bajo peso <18,5; rango saludable 18,5–24,9; sobrepeso 25–29,9; obesidad ≥30. No evalúa composición corporal ni reemplaza evaluación médica.', source: { name: 'Organización Mundial de la Salud', url: 'https://www.who.int/es/news-room/fact-sheets/detail/obesity-and-overweight' } } },
    { label: 'Peso mínimo del rango 18,5–24,9', value: r.pesoMinimoNormal, format: 'number' },
    { label: 'Peso máximo del rango 18,5–24,9', value: r.pesoMaximoNormal, format: 'number' },
  ];
}
