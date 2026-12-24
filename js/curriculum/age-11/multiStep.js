// Age 11 — Standard VI — BODMAS (order of operations) with three-term expressions.
import { rand, pick, shuffle, word, difficulty } from '../shared.js';

export const meta = { id:'multiStep', label:'BODMAS', icon:'🚀' };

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

export function bracket(r, age, profile, level, cc) {
  const d = difficulty(age, level);
  const scale = Math.max(2, Math.round(2 + d.t * 5));
  const a = rand(r, 1, 10 * scale);
  const b = rand(r, 1, 10 * scale);
  const c = rand(r, 2, 9);
  const cap = Math.max(1, (a + b) * c - 1);
  const e = rand(r, 1, Math.min(10 * scale, cap));
  const answer = (a + b) * c - e;
  const trap = (a + b) * c + e;
  return qOf('(' + a + ' + ' + b + ') × ' + c + ' − ' + e, answer, trap,
    'Work out the brackets first, then multiply, then subtract.', cc, r);
}

export function bodmas(r, age, profile, level, cc) {
  const d = difficulty(age, level);
  const scale = Math.max(2, Math.round(2 + d.t * 4));
  const a = rand(r, 1, 15 * scale);
  const b = rand(r, 2, 12 * scale);
  const c = rand(r, 2, 12 * scale);
  const answer = a + b * c;
  const trap = (a + b) * c;
  return qOf(a + ' + ' + b + ' × ' + c, answer, trap, 'Multiply first, then add.', cc, r);
}

export function mixed(r, age, profile, level, cc) {
  const d = difficulty(age, level);
  const scale = Math.max(2, Math.round(2 + d.t * 4));
  const a = rand(r, 2, 12 * scale);
  const b = rand(r, 2, 12 * scale);
  const c = rand(r, 2, 12 * scale);
  const e = rand(r, 2, 12 * scale);
  const answer = a * b + c * e;
  const trap = (a + c) * (b + e);
  return qOf(a + ' × ' + b + ' + ' + c + ' × ' + e, answer, trap, 'Do both multiplications first, then add.', cc, r);
}

export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['bracket','bodmas','mixed']);
  if (mode === 'bracket') return bracket(r, age, profile, level, cc);
  if (mode === 'bodmas') return bodmas(r, age, profile, level, cc);
  return mixed(r, age, profile, level, cc);
}