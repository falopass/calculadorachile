// Evaluador aritmético seguro para la calculadora científica (sin eval).
// Soporta + - * / ^, paréntesis, % postfix, pi/e y funciones científicas.
type Token = { type: 'num'; value: number } | { type: 'op'|'func'|'lparen'|'rparen'|'percent'; value: string };
const FUNCS = new Set(['sin','cos','tan','asin','acos','atan','ln','log','sqrt','abs']);
const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E };

export function tokenizeScientific(input: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/\d|\./.test(ch)) {
      let raw = ch; i++;
      while (i < input.length && /[\d.]/.test(input[i])) raw += input[i++];
      const n = Number(raw);
      if (!Number.isFinite(n)) throw new Error('Número inválido.');
      out.push({ type: 'num', value: n }); continue;
    }
    if (/[a-z]/i.test(ch)) {
      let word = ch; i++;
      while (i < input.length && /[a-z]/i.test(input[i])) word += input[i++];
      const w = word.toLowerCase();
      if (w in CONSTS) out.push({ type: 'num', value: CONSTS[w] });
      else if (FUNCS.has(w)) out.push({ type: 'func', value: w });
      else throw new Error(`Función no soportada: ${word}`);
      continue;
    }
    if (ch === '(') out.push({ type: 'lparen', value: ch });
    else if (ch === ')') out.push({ type: 'rparen', value: ch });
    else if (ch === '%') out.push({ type: 'percent', value: ch });
    else if ('+-*/^'.includes(ch)) out.push({ type: 'op', value: ch });
    else throw new Error(`Carácter no soportado: ${ch}`);
    i++;
  }
  return out;
}

const precedence: Record<string, number> = { '+':1, '-':1, '*':2, '/':2, neg:3, '^':4 };
const rightAssoc = new Set(['^','neg']);
function applyFunc(name: string, value: number, degrees: boolean): number {
  const x = degrees ? value * Math.PI / 180 : value;
  // Las inversas devuelven un ángulo: en modo grados se entrega en grados
  // (antes asin(1) daba 1,5708 aunque la calculadora trabaja en grados).
  const ang = (rad: number) => (degrees ? rad * 180 / Math.PI : rad);
  switch (name) {
    case 'sin': return Math.sin(x); case 'cos': return Math.cos(x);
    case 'tan':
      // tan(90°), tan(270°)…: coseno nulo → indefinida (no 1,6·10^16).
      if (Math.abs(Math.cos(x)) < 1e-12) throw new Error('Resultado no definido.');
      return Math.tan(x);
    case 'asin': return ang(Math.asin(value)); case 'acos': return ang(Math.acos(value)); case 'atan': return ang(Math.atan(value));
    case 'ln': return Math.log(value); case 'log': return Math.log10(value); case 'sqrt': return Math.sqrt(value); case 'abs': return Math.abs(value);
    default: throw new Error('Función no soportada.');
  }
}

export function evaluateScientific(expression: string, opts: { degrees?: boolean } = {}): number {
  const tokens = tokenizeScientific(expression.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-'));
  const values: number[] = [];
  const ops: Token[] = [];
  const degrees = opts.degrees !== false;
  const applyTop = () => {
    const op = ops.pop();
    if (!op) throw new Error('Expresión incompleta.');
    if (op.type === 'func') {
      const v = values.pop(); if (v === undefined) throw new Error('Falta el argumento de la función.');
      values.push(applyFunc(op.value, v, degrees)); return;
    }
    if (op.value === 'neg') {
      const v = values.pop(); if (v === undefined) throw new Error('Expresión incompleta.');
      values.push(-v); return;
    }
    const b = values.pop(); const a = values.pop();
    if (a === undefined || b === undefined) throw new Error('Expresión incompleta.');
    const r = op.value === '+' ? a+b : op.value === '-' ? a-b : op.value === '*' ? a*b : op.value === '/' ? a/b : a**b;
    if (!Number.isFinite(r)) throw new Error('Resultado no definido.');
    values.push(r);
  };
  // Empuja un operador respetando precedencia y asociatividad. También se usa
  // para la multiplicación implícita: 2^3(2) = (2^3)·2 = 16, no 2^(3·2).
  const pushOperator = (symbol: string) => {
    while (ops.length) {
      const top = ops[ops.length-1];
      if (top.type === 'lparen') break;
      const topPrec = top.type === 'func' ? 5 : precedence[top.value];
      const prec = precedence[symbol];
      if (topPrec > prec || (topPrec === prec && !rightAssoc.has(symbol))) applyTop(); else break;
    }
    ops.push({ type: 'op', value: symbol });
  };
  let expectValue = true;
  for (const token of tokens) {
    if (token.type === 'num') {
      if (!expectValue) pushOperator('*');
      values.push(token.value); expectValue = false;
    } else if (token.type === 'func') {
      // Multiplicación implícita también antes de una función: 2sin(30) = 2 × sin(30).
      if (!expectValue) pushOperator('*');
      ops.push(token); expectValue = true;
    }
    else if (token.type === 'lparen') {
      if (!expectValue) pushOperator('*');
      ops.push(token); expectValue = true;
    } else if (token.type === 'rparen') {
      while (ops.length && ops[ops.length-1].type !== 'lparen') applyTop();
      if (!ops.length) throw new Error('Paréntesis desbalanceados.');
      ops.pop();
      if (ops.length && ops[ops.length-1].type === 'func') applyTop();
      expectValue = false;
    } else if (token.type === 'percent') {
      const v = values.pop(); if (v === undefined) throw new Error('% sin valor.');
      values.push(v/100); expectValue = false;
    } else {
      let symbol = token.value;
      if (symbol === '-' && expectValue) {
        // Menos unario prefijo: no tiene operando izquierdo, así que no debe
        // aplicar operadores pendientes (antes 2^-3 fallaba con «Expresión incompleta»).
        ops.push({ type: 'op', value: 'neg' }); expectValue = true; continue;
      }
      if (expectValue) throw new Error('Expresión incompleta.');
      pushOperator(symbol); expectValue = true;
    }
  }
  while (ops.length) {
    if (ops[ops.length-1].type === 'lparen') throw new Error('Paréntesis desbalanceados.');
    applyTop();
  }
  if (values.length !== 1) throw new Error('Expresión incompleta.');
  const result = values[0];
  if (!Number.isFinite(result)) throw new Error('Resultado no definido.');
  return Math.abs(result) < 1e-12 ? 0 : result;
}
