// Age 11 — Standard VI — Squares, cubes, roots, powers (smaller than Age 12).
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'exponents', label:'Exponents', icon:'🔺' };

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const candidates = new Set();
  [ans + step, ans - step, ans + 10*step, ans - 10*step, ans + 1, ans - 1].filter(v => v > 0 && v !== ans).forEach(v => candidates.add(v));
  const pool = shuffle(r, [...candidates]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

export function square(r, age, profile, level, cc) {
  const n = rand(r, 2, Math.round(10 + level));
  const ans = n * n;
  return {
    kind: 'exponents',
    prompt: 'What is ' + n + '²?',
    speak: 'What is ' + word(n) + ' squared?',
    show: n + '² = ?',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'A square means the number multiplied by itself.',
  };
}

export function root(r, age, profile, level, cc) {
  // Radicand = n²; n grows from 10 to 25, so n² up to 625
  const n = rand(r, 4, Math.round(10 + level * 0.7));
  const radicand = n * n;
  return {
    kind: 'exponents',
    prompt: 'What is √' + radicand + '?',
    speak: 'What is the square root of ' + word(radicand) + '?',
    show: '√' + radicand + ' = ?',
    answer: n,
    options: optsFor(r, n, cc),
    hint: 'Find the number that multiplies by itself to give ' + radicand + '.',
  };
}

export function cube(r, age, profile, level, cc) {
  const hi = Math.max(3, Math.min(10, Math.round(4 + level * 0.3)));
  const n = rand(r, 2, hi);
  const ans = n * n * n;
  return {
    kind: 'exponents',
    prompt: 'What is ' + n + '³?',
    speak: 'What is ' + word(n) + ' cubed?',
    show: n + '³ = ?',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'A cube means the number multiplied by itself three times.',
  };
}

export function power(r, age, profile, level, cc) {
  const exp = rand(r, 2, Math.min(4, 2 + Math.floor(level / 7)));
  const base = rand(r, 2, Math.min(7, 3 + Math.floor(level / 4)));
  let v = Math.pow(base, exp);
  if (v > 1000) return power(r, age, profile, level, cc);
  return {
    kind: 'exponents',
    prompt: 'What is ' + base + ' to the power of ' + exp + '?',
    speak: 'What is ' + word(base) + ' to the power of ' + word(exp) + '?',
    show: base + '^' + exp + ' = ?',
    answer: v,
    options: optsFor(r, v, cc),
    hint: 'Multiply ' + base + ' by itself ' + exp + ' times.',
  };
}

export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['square','root','cube','power']);
  if (mode === 'square') return square(r, age, profile, level, cc);
  if (mode === 'root') return root(r, age, profile, level, cc);
  if (mode === 'cube') return cube(r, age, profile, level, cc);
  return power(r, age, profile, level, cc);
}