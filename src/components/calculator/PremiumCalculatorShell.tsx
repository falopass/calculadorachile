'use client';

import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import type {
  Calculator,
  CalculatorInput as CalculatorInputType,
  CalculatorResult,
} from '@/types/calculator';
import PremiumInputField from './PremiumInputField';
import SelectField from './SelectField';
import PremiumResultCard from './PremiumResultCard';
import PremiumLoadingIndicator from './PremiumLoadingIndicator';
import EmptyState from './EmptyState';
import HistoryPanel from './HistoryPanel';
import { useCalculationHistory } from '@/hooks/useCalculationHistory';
import { buildCarryHref, buildShareQuery, parseShareQuery } from '@/lib/share-state';
import {
  Calculator as CalculatorIcon,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  History,
} from 'lucide-react';
import LegalNote from './LegalNote';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import CrossDomainCta from './CrossDomainCta';
import SitiazoLink from './SitiazoLink';
import NextStepPartnerCard from './NextStepPartnerCard';
import { isCvlistoCtaCalculator } from '@/lib/cvlisto';
import { isSitiazoCtaCalculator } from '@/lib/sitiazo';
import { isPartnerCalculatorId } from '@/lib/partners';
import { trackEvents } from '@/lib/analytics';
import { parseNumberInput } from '@/lib/parse-number-input';
import type { CalculateFn } from '@/lib/calculations/load-calculator';

export interface PremiumCalculatorShellProps {
  calculator: Calculator;
  calculateFn: CalculateFn | null;
}

/** Organismo oficial por categoría (disclaimer YMYL bajo resultados). */
const ORGANISMO_BY_CATEGORY: Partial<Record<Calculator['category'], string>> = {
  sueldo: 'la Dirección del Trabajo y la Superintendencia de Pensiones',
  impuestos: 'el Servicio de Impuestos Internos (SII)',
  beneficios: 'la Dirección del Trabajo',
  conversiones: 'el Banco Central de Chile',
  familia: 'los tribunales de familia y el Registro Civil',
  vivienda: 'el MINVU y el SII',
  vehiculos: 'el municipio y el Ministerio de Transportes',
  empresas: 'el SII y la municipalidad correspondiente',
  servicios: 'el organismo regulador correspondiente',
  pension: 'la Superintendencia de Pensiones y el IPS',
  educacion: 'Ingresa / CAE y el Mineduc',
  hogar: 'la Superintendencia de Servicios Sanitarios u organismo del servicio',
};

/** Organismo específico cuando el de la categoría no corresponde. */
const ORGANISMO_BY_ID: Record<string, string> = {
  'promedio-notas': 'tu establecimiento según su reglamento de evaluación',
  'escala-notas': 'tu establecimiento según su reglamento de evaluación',
  'puntaje-ponderado-paes': 'la Universidad de Chile (DEMRE) y la universidad a la que postulas',
  'puntaje-nem-ranking': 'la Universidad de Chile (DEMRE) y la universidad a la que postulas',
  'semana-corrida': 'la Dirección del Trabajo',
  'ipc': 'el Instituto Nacional de Estadísticas (INE)',
  'dias-habiles': 'el órgano administrativo o tribunal competente',
  'dias-administrativos': 'tu unidad de personal y la autoridad competente de tu institución o municipalidad',
  'credito-consumo': 'la Comisión para el Mercado Financiero (CMF) y tu entidad financiera',
  'interes-compuesto': 'la Comisión para el Mercado Financiero (CMF) y tu entidad financiera',
  'deposito-a-plazo': 'la Comisión para el Mercado Financiero (CMF) y tu entidad financiera',
  'prenatal-postnatal': 'la SUSESO o la entidad que paga tu licencia',
  porcentaje: 'el SERNAC y el precio anunciado por la tienda',
  descuentos: 'el SERNAC y el precio anunciado por la tienda',
  'notas-porcentajes': 'tu establecimiento según su reglamento de evaluación',
  imc: 'un profesional de salud y las guías del MINSAL',
  'calculadora-fechas': 'el instrumento o plazo que estés revisando',
  'calculadora-horas': 'tu empleador y la Dirección del Trabajo',
  'costo-tag': 'la Dirección General de Concesiones (MOP), tu autopista y el Juzgado de Policía Local',
  'calculadora-cuotas-tarjeta-credito':
    'la Comisión para el Mercado Financiero (CMF), el SERNAC y tu emisor de tarjeta',
  'calculadora-transferencia-auto-usado':
    'el Servicio de Registro Civil e Identificación, el SII y tu notaría',
  'calculadora-costo-mensual-auto':
    'la CNE, tu aseguradora, la municipalidad y tu taller de mantención',
  'calculadora-arrendar-vs-comprar':
    'la Comisión para el Mercado Financiero (CMF), tu banco y el SII',
  'calculadora-nota-para-aprobar': 'tu establecimiento según su reglamento de evaluación',
  'calculadora-asado-chileno': 'ODEPA y los precios vigentes de tu carnicería o supermercado',
  'calculadora-dividir-cuenta': 'la Ley 20.918 de propina sugerida y la boleta de tu consumo',
};

/** Calculadoras cuyos resultados no son partes de un total (gráfico sin sentido). */
const SIN_GRAFICO = new Set([
  'auto-electrico-vs-bencina',
  'costo-tag',
  'promedio-notas',
  'escala-notas',
  'puntaje-ponderado-paes',
  'puntaje-nem-ranking',
  'dias-habiles',
  'dias-administrativos',
  'ipc',
  'prenatal-postnatal',
  'calculadora-fechas',
  'calculadora-horas',
  'imc',
  'descuentos',
  'notas-porcentajes',
  'calculadora-arrendar-vs-comprar',
  'calculadora-nota-para-aprobar',
  'calculadora-asado-chileno',
  'calculadora-dividir-cuenta',
]);

const CALC_DEBOUNCE_MS = 200;

/* ============================================
   Helpers (puros)
   ============================================ */

const UNIT_TO_PREFIX: Partial<Record<NonNullable<CalculatorInputType['unit']>, string>> = {
  CLP: '$',
};

const UNIT_TO_SUFFIX: Partial<Record<NonNullable<CalculatorInputType['unit']>, string>> = {
  UF: 'UF',
  UTM: 'UTM',
  percent: '%',
  years: 'años',
  months: 'meses',
  days: 'días',
  kWh: 'kWh',
  m2: 'm²',
  m3: 'm³',
};

function getInputPrefix(input: CalculatorInputType): string | undefined {
  // Preferimos la unidad explícita si está declarada.
  if (input.unit && UNIT_TO_PREFIX[input.unit]) return UNIT_TO_PREFIX[input.unit];
  if (input.unit) return undefined; // unidad declarada pero sin prefijo (UF, %, etc.)

  // Fallback heurístico para calculadoras que aún no migran a `unit`.
  const text = `${input.label} ${input.id}`.toLowerCase();
  const moneyKeywords = [
    'sueldo',
    'bruto',
    'monto',
    'valor',
    'último',
    'ingreso',
    'precio',
    'avalúo',
    'capital',
    'deuda',
    'arriendo',
    'gasto',
    'ahorro',
    'pie',
    'mejoras',
    'cotización',
    'gratificación',
    'vacaciones',
    'indemnización',
    'finiquito',
    'pensión',
    'patente',
    'permiso',
    'multa',
    'tag',
    'luz',
    'contribución',
    'notaría',
    'plusvalía',
    'subsidio',
    'cae',
    'crédito',
    'dividendo',
    'cuota',
    'total',
    'neto',
    'líquido',
    'base',
    'ppm',
    'operación',
    'renta',
    'asignación',
    'bono',
    'propina',
    'cuenta',
    'costo',
    'cargo',
    'pago',
    'retención',
    'descuento',
    'salario',
    'remuneración',
    'jornal',
    'hora extra',
    'consumo',
    'energía',
  ];
  if (moneyKeywords.some((k) => text.includes(k))) return '$';
  return undefined;
}

function getInputSuffix(input: CalculatorInputType): string | undefined {
  if (input.unit && UNIT_TO_SUFFIX[input.unit]) return UNIT_TO_SUFFIX[input.unit];
  if (input.unit) return undefined;

  // Fallback heurístico
  const text = `${input.label} ${input.id}`.toLowerCase();
  if (text.includes(' uf') || text.endsWith('uf') || text.includes('en uf')) return 'UF';
  if (text.includes(' utm') || text.endsWith('utm') || text.includes('en utm')) return 'UTM';
  if (text.includes('tasa') || text.includes('porcentaje') || text.includes('%')) return '%';
  if (text.includes('año') || text.includes('plazo')) return 'años';
  if (text.includes('mes')) return 'meses';
  if (text.includes('día') || text.includes('dia')) return 'días';
  if (text.includes('kwh')) return 'kWh';
  if (text.includes('hijo')) return 'hijos';
  return undefined;
}

const formatNumber = (value: number) =>
  value === 0 ? '' : value.toLocaleString('es-CL', { maximumFractionDigits: 8 });

/* ============================================
   Toggle booleano
   ============================================ */

interface BooleanToggleProps {
  label: string;
  value: boolean;
  onChange: (val: boolean) => void;
  error?: string;
}

function BooleanToggle({ label, value, onChange, error }: BooleanToggleProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-[var(--foreground)]">{label}</label>
      <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
        <button
          type="button"
          onClick={() => onChange(true)}
          aria-pressed={value === true}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-md px-5 py-2.5 text-sm font-medium transition-colors ${
            value
              ? 'bg-[var(--color-primary-600)] text-white shadow-sm'
              : 'text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
          }`}
        >
          <CheckCircle2 className={`h-3.5 w-3.5 ${value ? 'opacity-100' : 'opacity-0'}`} />
          Sí
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          aria-pressed={value === false}
          className={`min-h-11 rounded-md px-5 py-2.5 text-sm font-medium transition-colors ${
            !value
              ? 'bg-[var(--background-secondary)] text-[var(--foreground)]'
              : 'text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
          }`}
        >
          No
        </button>
      </div>
      {error && (
        <p className="text-sm text-[var(--color-error-600)] flex items-center gap-1">
          <AlertCircle className="h-4 w-4" />
          {error}
        </p>
      )}
    </div>
  );
}

/* ============================================
   Campo numérico con borrador de texto
   --------------------------------------------
   Mientras el usuario escribe se muestra el texto tal cual (para no
   borrar la coma de "4," ni el "0" de "4,0"); el número se parsea en
   cada tecla y se formatea al salir del campo.
   ============================================ */

function inputNeedsDecimal(input: CalculatorInputType): boolean {
  return (
    input.allowDotDecimal === true ||
    ['kmMensuales', 'rendimientoKmL', 'precioBencina', 'consumoKwh100km', 'precioKwh'].includes(input.id) ||
    input.unit === 'percent' ||
    input.unit === 'UF' ||
    input.unit === 'UTM' ||
    input.unit === 'grade' ||
    /tasa|porcentaje|%/i.test(`${input.label} ${input.id}`)
  );
}

function NumberField({
  input,
  value,
  onChange,
  error,
}: {
  input: CalculatorInputType;
  value: number | '';
  onChange: (id: string, value: string | number | boolean) => void;
  error?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const needsDecimal = inputNeedsDecimal(input);
  const prefix = getInputPrefix(input);
  const display =
    draft ??
    (input.allowZero && value === 0
      ? '0'
      : typeof value === 'number' && Number.isFinite(value) && value !== 0
        ? formatNumber(value)
        : '');
  return (
    <PremiumInputField
      label={input.label}
      name={input.id}
      type="text"
      inputMode={needsDecimal ? 'decimal' : 'numeric'}
      enterKeyHint="done"
      autoComplete="off"
      value={display}
      onChange={(e) => {
        setDraft(e.target.value);
        onChange(input.id, input.allowZero && e.target.value.trim() === '' ? '' : parseNumberInput(e.target.value, needsDecimal, input.rejectInvalidNumber));
      }}
      onBlur={() => setDraft(null)}
      placeholder={prefix ? input.placeholder?.replace(/^\$\s*/, '') : input.placeholder}
      required={input.required}
      min={input.min}
      max={input.max}
      prefix={prefix}
      suffix={getInputSuffix(input)}
      error={error}
    />
  );
}

/* ============================================
   Render input por tipo
   ============================================ */

function renderInput(
  input: CalculatorInputType,
  value: string | number | boolean,
  onChange: (id: string, value: string | number | boolean) => void,
  error?: string,
) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const newValue = input.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
    onChange(input.id, newValue);
  };

  switch (input.type) {
    case 'boolean':
      return (
        <BooleanToggle
          key={input.id}
          label={input.label}
          value={value as boolean}
          onChange={(val) => onChange(input.id, val)}
          error={error}
        />
      );
    case 'select':
      return (
        <SelectField
          key={input.id}
          label={input.label}
          name={input.id}
          options={input.options || []}
          value={value as string}
          onChange={handleChange}
          required={input.required}
          error={error}
          placeholder={input.placeholder || 'Selecciona una opción'}
        />
      );
    case 'number':
      return (
        <NumberField
          key={input.id}
          input={input}
          value={value as number | ''}
          onChange={onChange}
          error={error}
        />
      );
    case 'text':
    default:
      return (
        <PremiumInputField
          key={input.id}
          label={input.label}
          name={input.id}
          type="text"
          value={typeof value === 'string' ? value : ''}
          inputMode={
            input.unit === 'CLP' || input.unit === 'percent' ? 'decimal' : undefined
          }
          prefix={input.unit ? UNIT_TO_PREFIX[input.unit] : undefined}
          suffix={input.unit ? UNIT_TO_SUFFIX[input.unit] : undefined}
          onChange={handleChange}
          placeholder={input.placeholder}
          required={input.required}
          helperText={input.unit ? input.tooltip : undefined}
          tooltip={input.unit ? undefined : input.tooltip}
          error={error}
        />
      );
  }
}

/* ============================================
   Shell principal
   ============================================ */

const RISKY_CALCULATOR_IDS = new Set([
  'pension-alimenticia',
  'finiquito',
  'indemnizacion-anos-servicio',
  'sueldo-liquido',
]);

/**
 * Shell del formulario de calculadora.
 *
 * Diseñado sobre los design tokens. Sin fondos forzados, sin
 * gradientes pesados detrás del texto. Cualquier color decorativo
 * está sólo en el ícono del header o en estados (focus, error).
 */
function buildInitialValues(
  inputs: Calculator['inputs'],
): Record<string, string | number | boolean> {
  const initial: Record<string, string | number | boolean> = {};
  inputs.forEach((input) => {
    if (input.defaultValue !== undefined) {
      initial[input.id] = input.defaultValue as string | number | boolean;
    } else if (input.type === 'number') {
      initial[input.id] = input.allowZero ? '' : 0;
    } else if (input.type === 'boolean') {
      initial[input.id] = false;
    } else {
      initial[input.id] = '';
    }
  });
  return initial;
}

function isInputVisible(
  input: Calculator['inputs'][number],
  values: Record<string, string | number | boolean>,
): boolean {
  if (!input.visibleWhen) return true;
  const current = String(values[input.visibleWhen.inputId] ?? '');
  return Array.isArray(input.visibleWhen.value)
    ? input.visibleWhen.value.includes(current)
    : current === input.visibleWhen.value;
}

function collectFieldErrors(
  inputs: Calculator['inputs'],
  values: Record<string, string | number | boolean>,
): Record<string, string> {
  const newErrors: Record<string, string> = {};
  inputs.forEach((input) => {
    if (!isInputVisible(input, values)) return;
    const value = values[input.id];
    if (input.required && input.type !== 'boolean') {
      if (value === '' || value === undefined || value === null) {
        newErrors[input.id] = 'Este campo es requerido';
      } else if (input.type === 'number' && (value as number) <= 0 && !(input.allowZero && value === 0)) {
        newErrors[input.id] = 'El valor debe ser mayor a 0';
      } else if (input.type === 'select' && value === '') {
        newErrors[input.id] = 'Debes seleccionar una opción';
      }
    }
    if (input.min !== undefined && typeof value === 'number' && value < input.min) {
      newErrors[input.id] = `El valor mínimo es ${formatNumber(input.min)}`;
    }
    if (input.max !== undefined && typeof value === 'number' && value > input.max) {
      newErrors[input.id] = `El valor máximo es ${formatNumber(input.max)}`;
    }
  });
  return newErrors;
}

function hasSignificantInputValues(
  inputs: Calculator['inputs'],
  values: Record<string, string | number | boolean>,
): boolean {
  return inputs.some((input) => {
    const value = values[input.id];
    if (input.type === 'number') return (value as number) > 0;
    if (input.type === 'select') return value !== '' && value !== undefined;
    if (input.type === 'boolean') return value === true;
    if (input.type === 'text') return typeof value === 'string' && value.trim().length > 0;
    return false;
  });
}

export default function PremiumCalculatorShell({
  calculator,
  calculateFn,
}: PremiumCalculatorShellProps) {
  const resultsRef = useRef<HTMLDivElement>(null);
  const hasScrolledToResults = useRef(false);
  const hasTrackedStart = useRef(false);
  const hasTrackedComplete = useRef(false);
  // Campos editados por el usuario: los errores solo se muestran
  // en campos tocados, para no pintar validaciones en rojo al cargar.
  const touchedFields = useRef<Set<string>>(new Set());

  const [inputValues, setInputValues] = useState(() => buildInitialValues(calculator.inputs));
  const [debouncedValues, setDebouncedValues] = useState(inputValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [results, setResults] = useState<CalculatorResult[] | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [hasCalculated, setHasCalculated] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [initialSearch, setInitialSearch] = useState('');

  const {
    entries: historyEntries,
    addEntry,
    removeEntry,
    clearHistory,
  } = useCalculationHistory(calculator.id);

  // Enlace compartido: precarga los inputs que vienen en la URL.
  useEffect(() => {
    setInitialSearch(window.location.search);
    const shared = parseShareQuery(window.location.search, calculator.inputs);
    if (Object.keys(shared).length > 0) setInputValues((prev) => ({ ...prev, ...shared }));
  }, [calculator.inputs]);

  const shareQuery = useMemo(
    () =>
      buildShareQuery(calculator.inputs, debouncedValues, buildInitialValues(calculator.inputs)),
    [calculator.inputs, debouncedValues],
  );

  // Debounce: no recalcular en cada tecla (mobile teclado + CPU).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedValues(inputValues);
    }, CALC_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [inputValues]);

  const hasSignificantValues = useMemo(
    () => hasSignificantInputValues(calculator.inputs, debouncedValues),
    [debouncedValues, calculator.inputs],
  );

  // Embudo: primera interacción con datos útiles.
  useEffect(() => {
    if (!hasSignificantValues || hasTrackedStart.current) return;
    hasTrackedStart.current = true;
    trackEvents.calculatorStarted(calculator.id);
  }, [hasSignificantValues, calculator.id]);

  const handleInputChange = useCallback((id: string, value: string | number | boolean) => {
    touchedFields.current.add(id);
    setInputValues((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => {
      if (!prev[id] && !prev._form) return prev;
      const next = { ...prev };
      delete next[id];
      delete next._form;
      return next;
    });
  }, []);

  const applyPreset = useCallback((values: Record<string, string | number | boolean>) => {
    Object.keys(values).forEach((id) => touchedFields.current.add(id));
    setInputValues((prev) => ({ ...prev, ...values }));
    setErrors({});
  }, []);

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      calculator.inputs.forEach((input) => touchedFields.current.add(input.id));
      const fieldErrors = collectFieldErrors(calculator.inputs, inputValues);
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
        setResults(null);
        setHasCalculated(false);
        setIsCalculating(false);
        return;
      }
      setDebouncedValues({ ...inputValues });
      if (!calculateFn && hasSignificantInputValues(calculator.inputs, inputValues)) {
        setIsCalculating(true);
      }
    },
    [calculator.inputs, inputValues, calculateFn],
  );

  // Cálculo puro en efecto (sin setState dentro de useMemo).
  useEffect(() => {
    const fieldErrors = collectFieldErrors(calculator.inputs, debouncedValues);
    if (!hasSignificantValues) {
      // Sin datos útiles no queda un resultado anterior a la vista. Los errores
      // solo aparecen si el usuario tocó campos o envió el formulario.
      setErrors(
        Object.fromEntries(
          Object.entries(fieldErrors).filter(([id]) => touchedFields.current.has(id)),
        ),
      );
      setResults(null);
      setHasCalculated(false);
      setIsCalculating(false);
      return;
    }

    if (Object.keys(fieldErrors).length > 0) {
      // Se omite el cálculo igual que antes, pero solo se muestran
      // los errores de campos que el usuario ya editó.
      const visibleErrors = Object.fromEntries(
        Object.entries(fieldErrors).filter(([id]) => touchedFields.current.has(id)),
      );
      setErrors(visibleErrors);
      // Un resultado calculado con otros datos no puede quedar junto a un error.
      setResults(null);
      setIsCalculating(false);
      return;
    }

    if (!calculateFn) return;

    setIsCalculating(true);
    try {
      const calculated = calculateFn(debouncedValues);
      setErrors({});
      setResults(calculated);
      setHasCalculated(true);
      setIsCalculating(false);

      // Una sola vez por sesión de cálculo (evita spam en cada debounce).
      if (!hasTrackedComplete.current) {
        hasTrackedComplete.current = true;
        trackEvents.calculatorCompleted(calculator.id);
      }

      if (calculated.length > 0 && !calculated.some((r) => r.partial) &&
          (calculator.id !== 'dias-administrativos' || touchedFields.current.size > 0)) {
        const mainResult = calculated.find((r) => r.highlight);
        addEntry({
          calculatorId: calculator.id,
          calculatorName: calculator.name,
          inputs: debouncedValues as Record<string, unknown>,
          results: calculated.map((r) => ({
            label: r.label,
            value: r.textValue ?? String(r.value),
          })),
          mainResult: mainResult
            ? { label: mainResult.label, value: mainResult.textValue ?? String(mainResult.value) }
            : undefined,
        });
      }

      // Scroll solo la primera vez que hay resultado (evita saltos al tipear en mobile).
      if (!hasScrolledToResults.current && resultsRef.current) {
        resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        hasScrolledToResults.current = true;
      }
    } catch (error) {
      console.error('[Calculator] error:', error);
      const message =
        error instanceof Error && error.message
          ? error.message
          : 'No se pudo calcular. Revisa los datos e intenta de nuevo.';
      setErrors({ _form: message });
      setResults(null);
      setIsCalculating(false);
    }
  }, [
    debouncedValues,
    calculateFn,
    hasSignificantValues,
    calculator.inputs,
    calculator.id,
    calculator.name,
    addEntry,
  ]);

  const handleReset = useCallback(() => {
    const initial = buildInitialValues(calculator.inputs);
    setInputValues(initial);
    setDebouncedValues(initial);
    setErrors({});
    setResults(null);
    setHasCalculated(false);
    hasScrolledToResults.current = false;
    hasTrackedStart.current = false;
    hasTrackedComplete.current = false;
    touchedFields.current.clear();
  }, [calculator.inputs]);

  const organismo =
    ORGANISMO_BY_ID[calculator.id] ??
    ORGANISMO_BY_CATEGORY[calculator.category] ??
    'el organismo oficial competente';

  const isVisible = (i: (typeof calculator.inputs)[number]) =>
    i.visibleWhen === undefined ||
    (Array.isArray(i.visibleWhen.value)
      ? i.visibleWhen.value.includes(String(inputValues[i.visibleWhen.inputId]))
      : inputValues[i.visibleWhen.inputId] === i.visibleWhen.value);
  const optionalInputs = calculator.inputs.filter(
    (i) => !i.required && i.defaultValue === undefined && isVisible(i),
  );
  const essentialInputs = calculator.inputs.filter(
    (i) => (i.required || i.defaultValue !== undefined) && isVisible(i),
  );
  const isRiskyCalc = RISKY_CALCULATOR_IDS.has(calculator.id);

  return (
    <section
      id="calculator-form"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm overflow-hidden"
      role="form"
      aria-label={`Calculadora de ${calculator.name}`}
    >
      {/* Header sobrio: solo ícono coloreado, fondo neutro */}
      <header className="flex items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--background-secondary)]/40 px-5 py-4 md:px-6 md:py-5">
        <div className="flex items-center gap-3 min-w-0">
          <span className="grid h-10 w-10 flex-none place-items-center rounded-lg bg-[var(--color-primary-100)] text-[var(--color-primary-600)] dark:bg-[var(--color-primary-500)]/15 dark:text-[var(--color-primary-400)]">
            <CalculatorIcon className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div className="min-w-0">
            <h2 className="text-base md:text-lg font-semibold text-[var(--foreground)] leading-snug">
              {calculator.name}
            </h2>
            <p className="hidden sm:block text-xs md:text-sm text-[var(--foreground-secondary)] truncate">
              Estimación según los datos ingresados
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsHistoryOpen(true)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--foreground-secondary)] hover:text-[var(--foreground)] hover:border-[var(--border-hover)] transition-colors"
          title="Ver historial de cálculos"
          aria-label="Ver historial de cálculos anteriores"
        >
          <History className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Historial</span>
        </button>
      </header>

      {/* Body */}
      <form className="p-5 md:p-6" method="post" onSubmit={handleSubmit} noValidate>
        {/* Montos rápidos (solo calculadoras que los declaran) */}
        {calculator.presets && calculator.presets.length > 0 && (
          <div className="mb-5" role="group" aria-labelledby={`${calculator.id}-presets`}>
            <p
              id={`${calculator.id}-presets`}
              className="mb-2 text-xs font-medium text-[var(--foreground-muted)]"
            >
              {calculator.presetsLabel ?? 'Montos rápidos'}
            </p>
            <div className="flex flex-wrap gap-2">
              {calculator.presets.map((preset) => {
                const active = Object.entries(preset.values).every(
                  ([id, value]) => String(inputValues[id]) === String(value),
                );
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => applyPreset(preset.values)}
                    className={`min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors ${
                      active
                        ? 'border-[var(--color-primary-500)] bg-[var(--color-primary-50)] text-[var(--color-primary-700)] dark:bg-[var(--color-primary-500)]/15 dark:text-[var(--color-primary-300)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--foreground)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Inputs esenciales */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {essentialInputs.map((input) => (
            <div key={input.id}>
              {renderInput(input, inputValues[input.id], handleInputChange, errors[input.id])}
            </div>
          ))}
        </div>

        {/* Inputs opcionales colapsables */}
        {optionalInputs.length > 0 && (
          <details className="group mt-6 rounded-xl border border-[var(--border)] bg-[var(--background-secondary)]/30 overflow-hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-[var(--foreground-secondary)] hover:text-[var(--foreground)] transition-colors">
              <span className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 transition-transform group-open:rotate-90"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.25}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
                {calculator.id === 'prenatal-postnatal'
                  ? 'Fecha real del parto y subsidio maternal (opcional)'
                  : `Opciones avanzadas (${optionalInputs.length})`}
              </span>
              <span className="hidden sm:inline text-xs text-[var(--foreground-muted)]">Mostrar/ocultar</span>
            </summary>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-[var(--border)] p-4 md:p-5 bg-[var(--surface)]">
              {optionalInputs.map((input) => (
                <div key={input.id}>
                  {renderInput(input, inputValues[input.id], handleInputChange, errors[input.id])}
                </div>
              ))}
            </div>
          </details>
        )}

        {/* Error global */}
        {errors._form && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-lg border border-[var(--color-error-200)] bg-[var(--color-error-50)] p-3 text-sm text-[var(--color-error-700)]"
          >
            <AlertCircle className="h-4 w-4 flex-none mt-0.5" />
            <span>{errors._form}</span>
          </div>
        )}

        {/* Acciones */}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="btn-secondary min-h-11 px-4"
            aria-label="Limpiar todos los campos"
          >
            <RotateCcw className="h-4 w-4" />
            Limpiar todo
          </button>
          <button type="submit" className="btn-primary min-h-11 px-5">
            Calcular ahora
          </button>
        </div>
        <noscript>
          <p className="mt-4 text-sm text-[var(--foreground-secondary)]">
            Esta calculadora necesita JavaScript para ejecutar la estimación. La metodología y las
            fuentes oficiales están disponibles más abajo en esta página.
          </p>
        </noscript>
      </form>

      {/* Resultados / Empty / Loading */}
      {!hasCalculated && !hasSignificantValues ? (
        <div className="border-t border-[var(--border)] bg-[var(--background-secondary)]/30 px-5 py-8 md:px-6 md:py-10">
          <EmptyState calculatorId={calculator.id} />
        </div>
      ) : isCalculating && !results ? (
        <div className="border-t border-[var(--border)] bg-[var(--background-secondary)]/30 px-5 py-8 md:px-6 md:py-10">
          <PremiumLoadingIndicator
            isLoading={true}
            message="Calculando resultados..."
            variant="spinner"
          />
        </div>
      ) : results ? (
        <div
          ref={resultsRef}
          className="border-t border-[var(--border)] bg-[var(--background-secondary)]/30 p-3 sm:p-5 md:p-6"
        >
          {isRiskyCalc && (
            <div className="mb-5">
              <LegalNote type="legal">
                <strong>Aviso legal:</strong> Esta calculadora entrega una estimación referencial.
                Los valores reales pueden variar según convenios, causales de término del contrato o
                circunstancias particulares. Consulta con un profesional para tu caso concreto.
              </LegalNote>
            </div>
          )}
          <PremiumResultCard
            results={results || []}
            title="Resultados"
            calculatorId={calculator.id}
            shareQuery={shareQuery}
            showChart={!SIN_GRAFICO.has(calculator.id)}
          />
          <DisclaimerYMYL organismo={organismo} className="mt-4" />
          {calculator.postResultLink && !calculator.postResultLink.conserva && (
            <p className="mt-4 text-sm">
              <a
                href={calculator.postResultLink.href}
                className="font-semibold text-[var(--color-primary-600)] hover:underline"
              >
                {calculator.postResultLink.text} →
              </a>
            </p>
          )}
          {isCvlistoCtaCalculator(calculator.id) && (
            <CrossDomainCta
              calculatorId={calculator.id}
              placement="after_result"
              className="mt-5"
            />
          )}
          {isSitiazoCtaCalculator(calculator.id) && (
            <SitiazoLink calculatorId={calculator.id} className="mt-5" />
          )}
          {isPartnerCalculatorId(calculator.id) && (
            <NextStepPartnerCard calculatorId={calculator.id} className="mt-4" />
          )}
        </div>
      ) : null}

      {calculator.postResultLink?.conserva && (
        <p className="border-t border-[var(--border)] px-5 py-4 md:px-6">
          <a
            href={buildCarryHref({
              href: calculator.postResultLink.href,
              shareQuery,
              currentSearch: initialSearch,
              conserva: calculator.postResultLink.conserva,
              results,
            })}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--color-primary-600)] hover:underline"
          >
            {calculator.postResultLink.text} →
          </a>
        </p>
      )}

      <HistoryPanel
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        entries={historyEntries}
        onSelectEntry={(entry) => {
          calculator.inputs.forEach((i) => touchedFields.current.add(i.id));
          setInputValues({
            ...buildInitialValues(calculator.inputs),
            ...(entry.inputs as Record<string, string | number | boolean>),
          });
          setIsHistoryOpen(false);
        }}
        onClearHistory={clearHistory}
        onDeleteEntry={removeEntry}
      />
    </section>
  );
}
