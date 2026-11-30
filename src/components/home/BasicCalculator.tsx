'use client';

import { useReducer } from 'react';
import {
  basicCalculatorReducer,
  formatBasicDisplay,
  initialBasicCalculatorState,
  type BasicOperator,
} from '@/lib/calculations/basic-calculator';

const buttonBase =
  'inline-flex h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--border)] text-lg font-medium text-[var(--foreground)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2';
const buttonDefault = `${buttonBase} bg-[var(--surface)] hover:bg-[var(--surface-muted)]`;

export default function BasicCalculator() {
  const [state, dispatch] = useReducer(basicCalculatorReducer, initialBasicCalculatorState);
  const operator = (value: BasicOperator) => () => dispatch({ type: 'operator', operator: value });

  return (
    <section
      aria-labelledby="basic-calculator-heading"
      className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 shadow-sm sm:p-5"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="basic-calculator-heading"
          className="text-base font-semibold text-[var(--foreground)]"
        >
          Calculadora básica
        </h2>
        <span className="text-xs text-[var(--foreground-secondary)]">Gratis y sin registro</span>
      </div>

      <div className="mt-3 rounded-xl bg-[var(--surface-muted)] px-4 py-3 text-right">
        <p
          className="min-h-5 truncate text-xs text-[var(--foreground-secondary)]"
          aria-hidden="true"
        >
          {state.expression || 'Ingresa una operación'}
        </p>
        <output
          aria-label="Resultado de la calculadora"
          aria-live="polite"
          aria-atomic="true"
          className="mt-1 block min-h-10 break-words font-mono text-3xl font-medium tracking-[-0.03em] text-[var(--foreground)]"
        >
          {formatBasicDisplay(state.display)}
        </output>
      </div>
      {state.error && (
        <p role="alert" className="mt-2 text-xs font-medium text-[var(--error)]">
          {state.expression}
        </p>
      )}

      <div
        className="mt-3 grid grid-cols-4 gap-2"
        role="group"
        aria-label="Teclas de la calculadora"
      >
        <button
          type="button"
          className={buttonDefault}
          onClick={() => dispatch({ type: 'clear' })}
          aria-label="Limpiar calculadora"
        >
          AC
        </button>
        <button
          type="button"
          className={buttonDefault}
          onClick={() => dispatch({ type: 'backspace' })}
          aria-label="Borrar último dígito"
        >
          ⌫
        </button>
        <button
          type="button"
          className={buttonDefault}
          onClick={() => dispatch({ type: 'percent' })}
          aria-label="Convertir a porcentaje"
        >
          %
        </button>
        <button
          type="button"
          className={`${buttonBase} bg-[var(--accent-muted)] hover:bg-[var(--surface-muted)]`}
          onClick={operator('/')}
          aria-label="Dividir"
        >
          ÷
        </button>

        {['7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            className={buttonDefault}
            onClick={() => dispatch({ type: 'digit', digit })}
            aria-label={`Número ${digit}`}
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          className={`${buttonBase} bg-[var(--accent-muted)] hover:bg-[var(--surface-muted)]`}
          onClick={operator('*')}
          aria-label="Multiplicar"
        >
          ×
        </button>

        {['4', '5', '6'].map((digit) => (
          <button
            key={digit}
            type="button"
            className={buttonDefault}
            onClick={() => dispatch({ type: 'digit', digit })}
            aria-label={`Número ${digit}`}
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          className={`${buttonBase} bg-[var(--accent-muted)] hover:bg-[var(--surface-muted)]`}
          onClick={operator('-')}
          aria-label="Restar"
        >
          −
        </button>

        {['1', '2', '3'].map((digit) => (
          <button
            key={digit}
            type="button"
            className={buttonDefault}
            onClick={() => dispatch({ type: 'digit', digit })}
            aria-label={`Número ${digit}`}
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          className={`${buttonBase} bg-[var(--accent-muted)] hover:bg-[var(--surface-muted)]`}
          onClick={operator('+')}
          aria-label="Sumar"
        >
          +
        </button>

        <button
          type="button"
          className={buttonDefault}
          onClick={() => dispatch({ type: 'toggle-sign' })}
          aria-label="Cambiar signo"
        >
          ±
        </button>
        <button
          type="button"
          className={buttonDefault}
          onClick={() => dispatch({ type: 'digit', digit: '0' })}
          aria-label="Número 0"
        >
          0
        </button>
        <button
          type="button"
          className={buttonDefault}
          onClick={() => dispatch({ type: 'decimal' })}
          aria-label="Separador decimal"
        >
          ,
        </button>
        <button
          type="button"
          className={`${buttonBase} border-[var(--accent)] bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]`}
          onClick={() => dispatch({ type: 'equals' })}
          aria-label="Calcular resultado"
        >
          =
        </button>
      </div>
    </section>
  );
}
