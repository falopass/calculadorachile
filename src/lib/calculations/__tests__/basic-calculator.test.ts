import { describe, expect, it } from 'vitest';
import {
  basicCalculatorReducer,
  calculateBasicOperation,
  initialBasicCalculatorState,
  type BasicCalculatorAction,
  type BasicCalculatorState,
} from '../basic-calculator';

function run(actions: BasicCalculatorAction[]): BasicCalculatorState {
  return actions.reduce(basicCalculatorReducer, initialBasicCalculatorState);
}

const digits = (value: string): BasicCalculatorAction[] =>
  [...value].map((digit) =>
    digit === '.' ? ({ type: 'decimal' } as const) : ({ type: 'digit', digit } as const),
  );

describe('calculateBasicOperation', () => {
  it.each([
    [12, 3, '+', 15],
    [12, 3, '-', 9],
    [12, 3, '*', 36],
    [12, 3, '/', 4],
  ] as const)('%i y %i con %s → %i', (left, right, operator, expected) => {
    expect(calculateBasicOperation(left, right, operator)).toBe(expected);
  });

  it('normaliza el residuo binario de los decimales', () => {
    expect(calculateBasicOperation(0.1, 0.2, '+')).toBe(0.3);
  });

  it('no define división por cero ni resultados infinitos', () => {
    expect(calculateBasicOperation(8, 0, '/')).toBeNull();
    expect(calculateBasicOperation(Number.MAX_VALUE, Number.MAX_VALUE, '*')).toBeNull();
  });
});

describe('basicCalculatorReducer', () => {
  it('resuelve una operación completa y conserva la expresión', () => {
    const result = run([
      ...digits('12'),
      { type: 'operator', operator: '+' },
      ...digits('3,5'.replace(',', '.')),
      { type: 'equals' },
    ]);
    expect(result.display).toBe('15.5');
    expect(result.expression).toBe('12 + 3.5 =');
    expect(result.error).toBe(false);
  });

  it('encadena operaciones usando el resultado anterior', () => {
    const result = run([
      ...digits('10'),
      { type: 'operator', operator: '+' },
      ...digits('5'),
      { type: 'operator', operator: '*' },
      ...digits('2'),
      { type: 'equals' },
    ]);
    expect(result.display).toBe('30');
    expect(result.expression).toBe('15 × 2 =');
  });

  it('permite cambiar de operador antes de ingresar el siguiente número', () => {
    const result = run([
      ...digits('8'),
      { type: 'operator', operator: '+' },
      { type: 'operator', operator: '-' },
      ...digits('3'),
      { type: 'equals' },
    ]);
    expect(result.display).toBe('5');
  });

  it('convierte porcentaje, cambia signo y borra sin perder el control', () => {
    const percent = run([...digits('50'), { type: 'percent' }]);
    expect(percent.display).toBe('0.5');

    const negative = run([...digits('25'), { type: 'toggle-sign' }]);
    expect(negative.display).toBe('-25');

    const erased = run([...digits('123'), { type: 'backspace' }]);
    expect(erased.display).toBe('12');
  });

  it('conserva el signo negativo al iniciar el segundo operando con ±', () => {
    const entero = run([
      ...digits('8'),
      { type: 'operator', operator: '*' },
      { type: 'toggle-sign' },
      ...digits('3'),
      { type: 'equals' },
    ]);
    expect(entero.display).toBe('-24');
    expect(entero.expression).toBe('8 × -3 =');

    const decimal = run([
      ...digits('8'),
      { type: 'operator', operator: '*' },
      { type: 'toggle-sign' },
      { type: 'decimal' },
      ...digits('5'),
      { type: 'equals' },
    ]);
    expect(decimal.display).toBe('-4');
    expect(decimal.expression).toBe('8 × -0.5 =');
  });

  it('mantiene editable un porcentaje pequeño sin notación científica', () => {
    const percent = run([...digits('0.00001'), { type: 'percent' }]);
    expect(percent.display).toBe('0.0000001');

    const typed = basicCalculatorReducer(percent, { type: 'digit', digit: '2' });
    expect(typed.display).toBe('0.00000012');

    const erased = basicCalculatorReducer(percent, { type: 'backspace' });
    expect(erased.display).toBe('0.000000');

    const decimal = basicCalculatorReducer(percent, { type: 'decimal' });
    expect(decimal.display).toBe('0.0000001');
  });

  it('informa división por cero y permite recuperarse con un dígito o AC', () => {
    const error = run([
      ...digits('8'),
      { type: 'operator', operator: '/' },
      ...digits('0'),
      { type: 'equals' },
    ]);
    expect(error.error).toBe(true);
    expect(error.display).toBe('No definido');
    expect(error.expression).toBe('No se puede dividir por cero');

    const recovered = basicCalculatorReducer(error, { type: 'digit', digit: '4' });
    expect(recovered).toEqual({ ...initialBasicCalculatorState, display: '4' });
    expect(basicCalculatorReducer(error, { type: 'clear' })).toEqual(initialBasicCalculatorState);
  });
  it('informa resultado fuera de rango al terminar una multiplicación', () => {
    let result = run(digits('999999999999'));
    for (let index = 0; index < 30 && !result.error; index += 1) {
      const actions: BasicCalculatorAction[] = [
        { type: 'operator', operator: '*' },
        ...digits('999999999999'),
        { type: 'equals' },
      ];
      for (const action of actions) result = basicCalculatorReducer(result, action);
    }

    expect(result.error).toBe(true);
    expect(result.display).toBe('No definido');
    expect(result.expression).toBe('Resultado fuera de rango');
  });

  it('informa resultado fuera de rango al encadenar operadores', () => {
    let result = run(digits('999999999999'));
    for (let index = 0; index < 30 && !result.error; index += 1) {
      result = basicCalculatorReducer(result, { type: 'operator', operator: '*' });
      if (result.error) break;
      for (const action of digits('999999999999')) {
        result = basicCalculatorReducer(result, action);
      }
    }

    expect(result.error).toBe(true);
    expect(result.expression).toBe('Resultado fuera de rango');
  });
});
