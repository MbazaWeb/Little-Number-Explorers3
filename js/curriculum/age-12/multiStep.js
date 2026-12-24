// Age 12 — Standard VII — BODMAS (order of operations), three-term expressions.
import { rand, pick, shuffle, word, difficulty } from '../shared.js';

export const meta = { id:'multiStep', label:'BODMAS', icon:'🚀' };

// Distractors: scaled around the answer, plus a "wrong BODMAS" trap that equals
// what you'd get if you did left-to-right instead of BODMAS.
function optsFor(r, ans, trap, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const candidates = new Set();
  [ans + step, ans - step, ans + 10*step, ans - 10*step, ans + 1, ans - 1].filter(v => v > 0 && v !== ans).forEach(v => candidates.add(v));
  if (trap && trap > 0 && trap !== ans) candidates.add(trap);
  const pool = shuffle(r, [...candidates]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

function qOf(expr, answer, trap, hint, cc, r) {
  return {
    kind: 'multiStep',
    prompt: 'Solve using BODMAS.',
    speak: 'Solve ' + expr.replace(/×/g,' times ').replace(/÷/g,' divided by ').replace(/\+/g,' plus ').replace(/−/g,' minus ').replace(/\(/g,' open bracket ').replace(/\)/g,' close bracket ') + '.',
    expression: expr,
    answer,
    options: optsFor(r, answer, trap, cc),
    hint,
  };
}

// ---- sub-mode 1: bracket expression ----
export function bracket(r, age, profile, level, cc) {
  const d = difficulty(12, level);
  const scale = Math.max(2, Math.round(2 + d.t * 8));
  const a = rand(r, 1, 12 * scale);
  const b = rand(r, 1, 12 * scale);
  const c = rand(r, 2, 9);
  // Guarantee a positive answer: e must be less than (a + b) × c
  const cap = Math.max(1, (a + b) * c - 1);
  const e = rand(r, 1, Math.min(15 * scale, cap));
  // ((a + b) × c) − e
  const answer = (a + b) * c - e;
  const trap = (a + b) * c + e;            // plus instead of minus
  const expr = '(' + a + ' + ' + b + ') × ' + c + ' − ' + e;
  return qOf(expr, answer, trap, 'First work out the brackets, then multiply, then subtract.', cc, r);
}

// ---- sub-mode 2: multiplication before addition (no brackets) ----
export function bodmas(r, age, profile, level, cc) {
  const d = difficulty(12, level);
  const scale = Math.max(2, Math.round(2 + d.t * 6));
  const a = rand(r, 1, 20 * scale);
  const b = rand(r, 2, 12 * scale);
  const c = rand(r, 2, 12 * scale);
  // a + b × c
  const answer = a + b * c;
  const trap = (a + b) * c;                // left-to-right mistake
  const expr = a + ' + ' + b + ' × ' + c;
  return qOf(expr, answer, trap, 'Multiply first, then add.', cc, r);
}

// ---- sub-mode 3: mixed operations (no brackets) ----
export function mixed(r, age, profile, level, cc) {
  const d = difficulty(12, level);
  const scale = Math.max(2, Math.round(2 + d.t * 6));
  const a = rand(r, 2, 12 * scale);
  const b = rand(r, 2, 12 * scale);
  const c = rand(r, 2, 12 * scale);
  const e = rand(r, 2, 12 * scale);
  // a × b + c × e
  const answer = a * b + c * e;
  const trap = (a + c) * (b + e);          // common wrong factorization
  const expr = a + ' × ' + b + ' + ' + c + ' × ' + e;
  return qOf(expr, answer, trap, 'Do both multiplications first, then add.', cc, r);
}

// ---- sub-mode 4: subtraction of two products ----
export function threeTerm(r, age, profile, level, cc) {
  const d = difficulty(12, level);
  const scale = Math.max(2, Math.round(2 + d.t * 4));
  // Make sure a*b > c*e so the answer is positive
  let a, b, c, e, p1, p2;
  do {
    a = rand(r, 2, 9 * scale); b = rand(r, 2, 9 * scale);
    c = rand(r, 2, 9 * scale); e = rand(r, 2, 9 * scale);
    p1 = a * b; p2 = c * e;
  } while (p1 <= p2);
  const answer = p1 - p2;
  const trap = p1 + p2;
  const expr = a + ' × ' + b + ' − ' + c + ' × ' + e;
  return qOf(expr, answer, trap, 'Do both multiplications first, then subtract.', cc, r);
}

// ---- combined generator ----
export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['bracket','bodmas','mixed','threeTerm']);
  if (mode === 'bracket') return bracket(r, age, profile, level, cc);
  if (mode === 'bodmas') return bodmas(r, age, profile, level, cc);
  if (mode === 'mixed') return mixed(r, age, profile, level, cc);
  return threeTerm(r, age, profile, level, cc);
}