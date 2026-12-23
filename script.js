const display = document.getElementById('display');
let justSolved = false;

document.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => press(btn.textContent));
});

function press(key) {
  let text = display.value;
  if (text === 'Error') text = '0';

  if (key === 'C') text = '0';
  else if (key === '⌫') text = text.replace(/(sin\(|cos\(|tan\(|log\(|ln\(|√\(|.)$/, '') || '0';
  else if (key === '=') {
    display.value = solve(text);
    justSolved = true;
    return;
  }
  else if (key === '1/x') text = `1÷(${text})`;
  else {
    let add = key;
    if (['sin', 'cos', 'tan', 'log', 'ln', '√'].includes(key)) add = key + '(';
    if (key === 'x²') add = '²';
    if (key === 'n!') add = '!';

    const usesOld = ['+', '−', '×', '÷', '^', '²', '!', '%'].includes(add);
    if (justSolved && usesOld && text.startsWith('−')) text = `(${text})`;
    if ((justSolved && !usesOld) || (text === '0' && !usesOld && add !== '.')) text = '';
    text += add;
  }

  justSolved = false;
  display.value = text;
}

function factorial(n) {
  if (n < 0 || !Number.isInteger(n) || n > 170) return NaN;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

// sin, cos, tan ডিগ্রিতে হিসাব হয়
const rad = d => d * Math.PI / 180;
const clean = x => Math.abs(x) < 1e-12 ? 0 : x;
const functions = {
  sin: x => clean(Math.sin(rad(x))),
  cos: x => clean(Math.cos(rad(x))),
  tan: x => clean(Math.cos(rad(x))) === 0 ? NaN : clean(Math.tan(rad(x))),
  log: Math.log10,
  ln: Math.log,
  '√': Math.sqrt
};

function solve(input) {
  const tokens = input.match(/(\d+\.?\d*|\.\d+)(E[+−-]?\d+)?|sin|cos|tan|log|ln|./g);
  let i = 0;

  function expression() {
    let value = term();
    while (tokens[i] === '+' || tokens[i] === '−') {
      value = tokens[i++] === '+' ? value + term() : value - term();
    }
    return value;
  }

  function term() {
    let value = unary();
    while (true) {
      const t = tokens[i];
      if (t === '×') { i++; value *= unary(); }
      else if (t === '÷') { i++; value /= unary(); }
      else if (t === '(' || t === 'π' || t === 'e' || t in functions) value *= unary();
      else return value;
    }
  }

  function unary() {
    if (tokens[i] === '−') { i++; return -unary(); }
    let value = primary();
    while (['²', '!', '%'].includes(tokens[i])) {
      const op = tokens[i++];
      if (op === '²') value = value ** 2;
      else if (op === '!') value = factorial(value);
      else value = value / 100;
    }
    if (tokens[i] === '^') { i++; value = value ** unary(); }
    return value;
  }

  function primary() {
    const t = tokens[i++];
    if (t === 'π') return Math.PI;
    if (t === 'e') return Math.E;
    if (t in functions) return functions[t](primary());
    if (t === '(') {
      const value = expression();
      if (tokens[i] === ')') i++;
      return value;
    }
    return Number(String(t).replace('−', '-'));
  }

  const result = expression();
  if (i < tokens.length || !Number.isFinite(result)) return 'Error';
  return String(Number(result.toPrecision(12))).replace('e', 'E').replace(/-/g, '−');
}