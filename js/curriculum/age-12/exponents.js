// Age 12 — Standard VII — Squares, cubes, roots of six-digit numbers, powers.
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'exponents', label:'Exponents', icon:'🔺' };

// Distractors around the answer
function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const candidates = new Set();
  [ans + step, ans - step, ans + 10*step, ans - 10*step, ans + 1, ans - 1].filter(v => v > 0 && v !== ans).forEach(v => candidates.add(v));
  const pool = shuffle(r, [...candidates]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

// ---- sub-mode 1: square of a number ----
export function square(r, age, profile, level, cc) {
  // n grows from ~20 at L1 to ~1000 at L20 → n² reaches 1,000,000 (six digits)
  const n = rand(r, Math.max(10, Math.round(15 + level * 5)), Math.round(100 + level * 45));
  const ans = n * n;
  return {
    kind: 'exponents',
    prompt: 'What is ' + n + '\u00b2?',
    speak: 'What is ' + word(n) + ' squared?',
    show: n + '\u00b2 = ?',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'A square means the number multiplied by itself.',
  };
}

// ---- sub-mode 2: cube of a number ----
export function cube(r, age, profile, level, cc) {
  // n up to 100 at L20 → n³ up to 1,000,000
  const hi = Math.max(15, Math.min(100, Math.round(10 + level * 4.5)));
  const n = rand(r, 2, hi);
  const ans = n * n * n;
  return {
    kind: 'exponents',
    prompt: 'What is ' + n + '\u00b3?',
    speak: 'What is ' + word(n) + ' cubed?',
    show: n + '\u00b3 = ?',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'A cube means the number multiplied by itself three times.',
  };
}

// ---- sub-mode 3: square root of a six-digit number (or near-six-digit at low levels) ----
export function root(r, age, profile, level, cc) {
  // Pick an integer root n; the radicand n² should be a 5- or 6-digit number.
  // At L1 pick n in [100, 200] (radicand 10,000–40,000); at L20 pick n in [400, 999] (radicand 160,000–998,001).
  const lo = Math.max(100, Math.round(100 + (level - 1) * 15));
  const hi = Math.max(lo + 10, Math.min(999, Math.round(200 + (level - 1) * 40)));
  const n = rand(r, lo, hi);
  const radicand = n * n;
  return {
    kind: 'exponents',
    prompt: 'What is \u221a' + radicand + '?',
    speak: 'What is the square root of ' + word(radicand) + '?',
    show: '\u221a' + radicand + ' = ?',
    answer: n,
    options: optsFor(r, n, cc),
    hint: 'Find the number that multiplies by itself to give ' + radicand + '. Try nearby multiples of 10.',
  };
}

// ---- sub-mode 4: powers n^p ----
export function power(r, age, profile, level, cc) {
  // base 2..10, exponent 2..6; make sure the result stays manageable
  const exp = rand(r, 2, Math.min(6, 2 + Math.floor(level / 4)));
  const base = rand(r, 2, Math.min(10, 3 + Math.floor(level / 3)));
  let v = Math.pow(base, exp);
  // Keep under 1,000,000
  if (v > 1000000) return power(r, age, profile, level, cc);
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

// ---- combined generator ----
export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['square','cube','root','power']);
  if (mode === 'square') return square(r, age, profile, level, cc);
  if (mode === 'cube') return cube(r, age, profile, level, cc);
  if (mode === 'root') return root(r, age, profile, level, cc);
  return power(r, age, profile, level, cc);
}