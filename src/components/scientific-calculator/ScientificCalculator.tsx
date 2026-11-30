'use client';

import { useState } from 'react';
import { evaluateScientific } from '@/lib/calculations/scientific-calculator';

const KEYS = [
  ['C','⌫','(',')','/'],
  ['sin(','cos(','tan(','sqrt(','*'],
  ['7','8','9','^','-'],
  ['4','5','6','pi','+'],
  ['1','2','3','log(','ln('],
  ['0','.','%','e','='],
];

export default function ScientificCalculator() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const press = (key: string) => {
    setError('');
    if (key === 'C') { setExpression(''); setResult(''); return; }
    if (key === '⌫') { setExpression((v) => v.slice(0, -1)); return; }
    if (key === '=') {
      try {
        const value = evaluateScientific(expression || '0');
        const rendered = Number.isInteger(value) ? String(value) : String(Number(value.toPrecision(12)));
        setResult(rendered);
        setExpression(rendered);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Expresión inválida.');
      }
      return;
    }
    setExpression((v) => v + key);
  };

  return (
    <section aria-label="Calculadora científica" className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <label htmlFor="scientific-display" className="sr-only">Expresión</label>
      <input
        id="scientific-display"
        value={expression}
        onChange={(e) => { setExpression(e.target.value); setError(''); }}
        onKeyDown={(e) => { if (e.key === 'Enter') press('='); }}
        inputMode="decimal"
        className="h-14 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 text-right font-mono text-2xl text-slate-950 outline-none focus:border-emerald-500"
        placeholder="sin(90)+sqrt(9)"
      />
      <div aria-live="polite" className="mt-3 min-h-8 text-right font-mono text-xl font-semibold text-emerald-700">
        {error ? <span className="text-red-700">{error}</span> : result ? `= ${result}` : 'Lista para calcular'}
      </div>
      <div className="mt-4 grid grid-cols-5 gap-2">
        {KEYS.flat().map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => press(key)}
            className={`min-h-12 rounded-xl border text-base font-semibold transition focus:outline-none focus:ring-2 focus:ring-emerald-500 ${key === '=' ? 'border-emerald-700 bg-emerald-700 text-white' : key === 'C' || key === '⌫' ? 'border-red-200 bg-red-50 text-red-800' : 'border-slate-200 bg-slate-100 text-slate-900 hover:bg-slate-200'}`}
          >
            {key === 'sqrt(' ? '√' : key === 'pi' ? 'π' : key}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-slate-600">Funciones en grados: sin, cos, tan. También sqrt, log, ln, π, e, potencias ^, porcentaje % y paréntesis. Todo se calcula en tu navegador.</p>
    </section>
  );
}
