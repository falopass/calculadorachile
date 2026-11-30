// Aritmética básica de uso general para la calculadora de la portada.
// No usa eval ni depende de React/DOM; los decimales se normalizan a 12
// cifras significativas para evitar residuos como 0,1 + 0,2 = 0,30000000000000004.

export type BasicOperator = '+' | '-' | '*' | '/';

export interface BasicCalculatorState {
  display: string;
  previousValue: number | null;
  operator: BasicOperator | null;
  waitingForOperand: boolean;
  expression: string;
  error: boolean;
}

export type BasicCalculatorAction =
  | { type: 'digit'; digit: string }
  | { type: 'decimal' }
  | { type: 'operator'; operator: BasicOperator }
  | { type: 'equals' }
  | { type: 'clear' }
  | { type: 'backspace' }
  | { type: 'toggle-sign' }
  | { type: 'percent' };

export const initialBasicCalculatorState: BasicCalculatorState = {
  display: '0',
  previousValue: null,
  operator: null,
  waitingForOperand: false,
  expression: '',
  error: false,
};

const operatorSymbols: Record<BasicOperator, string> = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

function normalize(value: number): number {
  return Number.parseFloat(value.toPrecision(12));
}

function numberToDisplay(value: number): string {
  return String(normalize(value));
}

function numberToDecimalDisplay(value: number): string {
  const display = numberToDisplay(value);
  const match = /^(-?)(\d+(?:\.\d+)?)e([+-]?\d+)$/i.exec(display);
  if (!match) return display;

  const [, sign, coefficient, exponentText] = match;
  const digits = coefficient.replace('.', '');
  const integerLength =
    coefficient.indexOf('.') === -1 ? coefficient.length : coefficient.indexOf('.');
  const decimalPosition = integerLength + Number(exponentText);

  if (decimalPosition <= 0) {
    return `${sign}0.${'0'.repeat(-decimalPosition)}${digits}`;
  }
  if (decimalPosition >= digits.length) {
    return `${sign}${digits}${'0'.repeat(decimalPosition - digits.length)}`;
  }
  return `${sign}${digits.slice(0, decimalPosition)}.${digits.slice(decimalPosition)}`;
}

export function calculateBasicOperation(
  left: number,
  right: number,
  operator: BasicOperator,
): number | null {
  if (operator === '/' && right === 0) return null;

  const result =
    operator === '+'
      ? left + right
      : operator === '-'
        ? left - right
        : operator === '*'
          ? left * right
          : left / right;

  return Number.isFinite(result) ? normalize(result) : null;
}

function calculationError(expression: string): BasicCalculatorState {
  return {
    display: 'No definido',
    previousValue: null,
    operator: null,
    waitingForOperand: true,
    expression,
    error: true,
  };
}

function calculationErrorFor(
  left: number,
  right: number,
  operator: BasicOperator,
): BasicCalculatorState {
  return calculationError(
    operator === '/' && right === 0 ? 'No se puede dividir por cero' : 'Resultado fuera de rango',
  );
}

function currentValue(state: BasicCalculatorState): number {
  return Number.parseFloat(state.display) || 0;
}

export function basicCalculatorReducer(
  state: BasicCalculatorState,
  action: BasicCalculatorAction,
): BasicCalculatorState {
  if (action.type === 'clear') return initialBasicCalculatorState;

  if (state.error) {
    if (action.type === 'digit') {
      return { ...initialBasicCalculatorState, display: action.digit };
    }
    if (action.type === 'decimal') {
      return { ...initialBasicCalculatorState, display: '0.' };
    }
    return state;
  }

  switch (action.type) {
    case 'digit': {
      if (!/^\d$/.test(action.digit)) return state;
      if (state.display.replace(/[-.]/g, '').length >= 12 && !state.waitingForOperand) {
        return state;
      }
      return {
        ...state,
        display:
          state.waitingForOperand || state.display === '0'
            ? action.digit
            : state.display === '-0'
              ? `-${action.digit}`
              : `${state.display}${action.digit}`,
        waitingForOperand: false,
      };
    }

    case 'decimal':
      if (state.waitingForOperand) {
        return { ...state, display: '0.', waitingForOperand: false };
      }
      if (state.display.includes('.')) return state;
      return { ...state, display: `${state.display}.` };

    case 'backspace': {
      if (state.waitingForOperand) return state;
      const display = state.display.length > 1 ? state.display.slice(0, -1) : '0';
      return {
        ...state,
        display: display === '' || display === '-' ? '0' : display,
      };
    }

    case 'toggle-sign':
      if (state.waitingForOperand && state.previousValue !== null && state.operator) {
        return { ...state, display: '-0', waitingForOperand: false };
      }
      if (state.display === '0' || state.display === '0.') return state;
      return {
        ...state,
        display: state.display.startsWith('-') ? state.display.slice(1) : `-${state.display}`,
      };

    case 'percent': {
      const value = normalize(currentValue(state) / 100);
      return { ...state, display: numberToDecimalDisplay(value), waitingForOperand: false };
    }

    case 'operator': {
      const input = currentValue(state);
      let left = state.previousValue;
      let display = state.display;

      if (left !== null && state.operator && !state.waitingForOperand) {
        const result = calculateBasicOperation(left, input, state.operator);
        if (result === null) return calculationErrorFor(left, input, state.operator);
        left = result;
        display = numberToDisplay(result);
      }

      const operand = left ?? input;
      return {
        display,
        previousValue: operand,
        operator: action.operator,
        waitingForOperand: true,
        expression: `${numberToDisplay(operand)} ${operatorSymbols[action.operator]}`,
        error: false,
      };
    }

    case 'equals': {
      if (state.previousValue === null || !state.operator) return state;
      const right = currentValue(state);
      const left = state.previousValue;
      const operator = state.operator;
      const result = calculateBasicOperation(left, right, operator);
      const expression = `${numberToDisplay(left)} ${operatorSymbols[operator]} ${numberToDisplay(right)} =`;
      if (result === null) return calculationErrorFor(left, right, operator);

      return {
        display: numberToDisplay(result),
        previousValue: null,
        operator: null,
        waitingForOperand: true,
        expression,
        error: false,
      };
    }
  }
}

export function formatBasicDisplay(display: string): string {
  if (!/^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(display)) return display;
  const hasTrailingDecimal = display.endsWith('.');
  const value = Number(display);
  const formatted = new Intl.NumberFormat('es-CL', {
    maximumSignificantDigits: 12,
    useGrouping: true,
  }).format(value);
  return hasTrailingDecimal ? `${formatted},` : formatted;
}
