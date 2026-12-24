// Age 11 — Standard VI — Fractions (different denominators; mixed numbers).
import { rand, pick, shuffle, gcd, word } from '../shared.js';

export const meta = { id:'fractions', label:'Fractions', icon:'½' };

// Format an improper fraction num/den as "N/D" in lowest terms, or "N" if whole.
function fmt(num, den) {
  if (den < 0) { num = -num; den = -den; }
  const g = gcd(Math.abs(num), den);
  const N = num / g, D = den / g;
  return D === 1 ? String(N) : N + '/' + D;
}

// Distractor pool: wrong fractions near the answer
function distractors(r, num, den, cc) {
  const wrongs = new Set();
  const cands = [
    [num + 1, den], [num - 1, den], [num, den + 1], [num, Math.max(1, den - 1)],
    [num + den, den], [num * 2, den], [den, num],
    [num + 2, den + 1], [Math.max(1, num - 2), den]
  ];
  for (const [n, d] of cands) {
    if (n > 0 && d > 0) {
      const s = fmt(n, d);
      if (s !== fmt(num, den) && s !== '0') wrongs.add(s);
    }
  }
  // Fill if needed
  let pool = [...wrongs];
  while (pool.length < cc - 1) {
    const n = rand(r, 1, Math.max(5, den));
    const d = rand(r, 2, Math.max(6, den + 3));
    const s = fmt(n, d);
    if (s !== fmt(num, den) && !pool.includes(s)) pool.push(s);
  }
  return shuffle(r, pool).slice(0, cc - 1);
}

export function add(r, age, profile, level, cc) {
  const max = Math.max(6, Math.min(12, 4 + Math.floor(level / 2)));
  const a = rand(r, 1, max - 1), b = rand(r, 2, max);
  const c = rand(r, 1, max - 1), e = rand(r, 2, max);
  const num = a * e + c * b, den = b * e;
  const answer = fmt(num, den);
  const wrongs = distractors(r, num, den, cc);
  return {
    kind: 'fractions',
    prompt: 'Work out the fraction sum.',
    speak: 'What is ' + a + ' over ' + b + ' plus ' + c + ' over ' + e + '?',
    show: a + '/' + b + ' + ' + c + '/' + e + ' = ?',
    answer,
    options: shuffle(r, [answer, ...wrongs]),
    hint: 'Find a common denominator first, then add the numerators.',
  };
}

export function subtract(r, age, profile, level, cc) {
  const max = Math.max(6, Math.min(12, 4 + Math.floor(level / 2)));
  let a = rand(r, 1, max - 1), b = rand(r, 2, max);
  let c = rand(r, 1, max - 1), e = rand(r, 2, max);
  // Ensure a/b > c/e
  if (a * e < c * b) { [a, c] = [c, a]; [b, e] = [e, b]; }
  const num = a * e - c * b, den = b * e;
  const answer = fmt(num, den);
  const wrongs = distractors(r, num, den, cc);
  return {
    kind: 'fractions',
    prompt: 'Work out the fraction difference.',
    speak: 'What is ' + a + ' over ' + b + ' minus ' + c + ' over ' + e + '?',
    show: a + '/' + b + ' − ' + c + '/' + e + ' = ?',
    answer,
    options: shuffle(r, [answer, ...wrongs]),
    hint: 'Find a common denominator first, then subtract the numerators.',
  };
}

export function multiply(r, age, profile, level, cc) {
  const max = Math.max(6, Math.min(12, 4 + Math.floor(level / 2)));
  const a = rand(r, 1, max - 1), b = rand(r, 2, max);
  const c = rand(r, 1, max - 1), e = rand(r, 2, max);
  const num = a * c, den = b * e;
  const answer = fmt(num, den);
  const wrongs = distractors(r, num, den, cc);
  return {
    kind: 'fractions',
    prompt: 'Work out the fraction product.',
    speak: 'What is ' + a + ' over ' + b + ' times ' + c + ' over ' + e + '?',
    show: a + '/' + b + ' × ' + c + '/' + e + ' = ?',
    answer,
    options: shuffle(r, [answer, ...wrongs]),
    hint: 'Multiply the numerators. Multiply the denominators. Simplify if possible.',
  };
}

export function divide(r, age, profile, level, cc) {
  const max = Math.max(6, Math.min(12, 4 + Math.floor(level / 2)));
  const a = rand(r, 1, max - 1), b = rand(r, 2, max);
  const c = rand(r, 1, max - 1), e = rand(r, 2, max);
  // a/b ÷ c/e = a/b × e/c
  const num = a * e, den = b * c;
  const answer = fmt(num, den);
  const wrongs = distractors(r, num, den, cc);
  return {
    kind: 'fractions',
    prompt: 'Work out the fraction division.',
    speak: 'What is ' + a + ' over ' + b + ' divided by ' + c + ' over ' + e + '?',
    show: a + '/' + b + ' ÷ ' + c + '/' + e + ' = ?',
    answer,
    options: shuffle(r, [answer, ...wrongs]),
    hint: 'Multiply by the reciprocal: a/b ÷ c/e = a/b × e/c.',
  };
}

// Mixed number addition: x a/b + y c/d (x, y are whole parts; a < b, c < d)
export function mixed(r, age, profile, level, cc) {
  const max = Math.max(4, Math.min(9, 3 + Math.floor(level / 3)));
  const w1 = rand(r, 1, 4), w2 = rand(r, 1, 4);
  const a = rand(r, 1, max - 1), b = rand(r, 2, max);
  const c = rand(r, 1, max - 1), e = rand(r, 2, max);
  // x a/b = (x*b + a)/b
  const A = w1 * b + a, C = w2 * e + c;
  const num = A * e + C * b, den = b * e;
  const answer = fmt(num, den);
  const wrongs = distractors(r, num, den, cc);
  const show = w1 + ' ' + a + '/' + b + ' + ' + w2 + ' ' + c + '/' + e + ' = ?';
  return {
    kind: 'fractions',
    prompt: 'Add the mixed numbers.',
    speak: 'What is ' + w1 + ' and ' + a + ' over ' + b + ' plus ' + w2 + ' and ' + c + ' over ' + e + '?',
    show, answer,
    options: shuffle(r, [answer, ...wrongs]),
    hint: 'Convert each mixed number to an improper fraction, find a common denominator, add, then simplify.',
  };
}

export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['add','subtract','multiply','divide','mixed']);
  if (mode === 'add') return add(r, age, profile, level, cc);
  if (mode === 'subtract') return subtract(r, age, profile, level, cc);
  if (mode === 'multiply') return multiply(r, age, profile, level, cc);
  if (mode === 'divide') return divide(r, age, profile, level, cc);
  return mixed(r, age, profile, level, cc);
}