import { BONOS_PAD } from '@/data/bonos-pad-fonasa';
import { SALUD } from '@/lib/values/constants';

// Libro MLE 2026, pág. 3. Pares TOTAL / BENEF por nivel de inscripción.
const especialidad = [[17_070, 6830], [22_190, 11_950], [27_310, 17_070]] as const;
const psiquiatria = [[29_180, 11_670], [37_930, 20_420], [46_690, 29_180]] as const;

export const CONSULTAS_MLE = [
  {
    codigo: '0101001',
    nombre: 'Medicina general',
    valores: [[12_080, 4830], [12_930, 5680], [15_130, 7880]],
  },
  { codigo: '0101201', nombre: 'Dermatología', valores: especialidad },
  { codigo: '0101202', nombre: 'Geriatría', valores: especialidad },
  { codigo: '0101203', nombre: 'Neurocirugía', valores: especialidad },
  { codigo: '0101204', nombre: 'Oftalmología', valores: especialidad },
  { codigo: '0101205', nombre: 'Otorrinolaringología', valores: especialidad },
  { codigo: '0101206', nombre: 'Reumatología', valores: especialidad },
  { codigo: '0101207', nombre: 'Endocrinología de adultos', valores: especialidad },
  { codigo: '0101208', nombre: 'Endocrinología pediátrica', valores: especialidad },
  { codigo: '0101209', nombre: 'Neurología de adultos', valores: especialidad },
  { codigo: '0101210', nombre: 'Neurología pediátrica', valores: especialidad },
  { codigo: '0101211', nombre: 'Oncología médica', valores: especialidad },
  { codigo: '0101212', nombre: 'Psiquiatría de adultos (primera consulta)', valores: psiquiatria },
  { codigo: '0101213', nombre: 'Psiquiatría infantojuvenil (primera consulta)', valores: psiquiatria },
] as const;

export function calcularFonasa(tramo: string, modalidad: string, codigo = '', nivel = 1) {
  if (!['A', 'B', 'C', 'D'].includes(tramo)) throw new Error('Revisa tu tramo de Fonasa.');
  if (modalidad === 'MAI') return { nombre: 'Red pública · MAI', total: null, copago: 0 };
  if (tramo === 'A') throw new Error('El tramo A tiene Copago Cero en MAI, sin acceso a MLE ni PAD.');
  if (modalidad === 'PAD') {
    const pad = BONOS_PAD.find((item) => item.codigo === codigo);
    if (!pad) throw new Error('Selecciona una prestación PAD.');
    return { nombre: pad.nombre, total: pad.total, copago: pad.copago };
  }
  const consulta = CONSULTAS_MLE.find((item) => item.codigo === codigo);
  if (modalidad !== 'MLE' || !consulta || !Number.isInteger(nivel) || nivel < 1 || nivel > 3) {
    throw new Error('Revisa la consulta y el nivel del prestador.');
  }
  const [total, copago] = consulta.valores[nivel - 1];
  return { nombre: consulta.nombre, total, copago };
}

// La base de salud de la liquidación ya incluye el tope imponible del período.
export function calcularExcedentes(baseSalud: number, plan: number, aplicaLimite: boolean) {
  if (![baseSalud, plan].every((n) => Number.isSafeInteger(n) && n > 0)) {
    throw new Error('Ingresa la base de salud y el precio total del plan en pesos enteros positivos.');
  }
  const cotizacion = Math.round((baseSalud * SALUD.isapre.tasa_minima) / 100);
  const diferencia = Math.max(0, cotizacion - plan);
  // Compendio de Procedimientos, cap. III, título IX. Solo tras la adecuación informada.
  const mensual = aplicaLimite ? Math.min(diferencia, Math.floor((cotizacion * 5) / 100)) : diferencia;
  return {
    cotizacion,
    diferencia,
    mensual,
    anual: mensual * 12,
    adicional: Math.max(0, plan - cotizacion),
  };
}
