// Age 9 — Standard IV — Fractions (compare, multiply, divide).
import { rand, pick, shuffle, gcd } from '../shared.js';

export const meta = { id:'fractions', label:'Fractions', icon:'½' };

function fmt(num, den) {
  if (den < 0) { num = -num; den = -den; }
  const g = gcd(Math.abs(num), den);
  const N = num / g, D = den / g;
  return D === 1 ? String(N) : N + '/' + D;
}

function distractors(r, num, den, cc) {
  const wrongs = new Set();
  const answer = fmt(num, den);
  const cands = [
    [num + 1, den], [num - 1, den], [num, den + 1], [num, Math.max(1, den - 1)],
    [num + den, den], [num * 2, den], [den, num], [num + 2, den + 1]
  ];
  for (const [n, d] of cands) {
    if (n > 0 && d > 0) {
      const s = fmt(n, d);
      if (s !== answer && s !== '0') wrongs.add(s);
    }
  }
  let pool = [...wrongs];
  while (pool.length < cc - 1) {
    const n = rand(r, 1, Math.max(5, den));
    const d = rand(r, 2, Math.max(6, den + 3));
    const s = fmt(n, d);
    if (s !== answer && !pool.includes(s)) pool.push(s);
  }
  return shuffle(r, pool).slice(0, cc - 1);
}

export function multiply(r, age, profile, level, cc) {
  const max = Math.max(6, Math.min(10, 4 + Math.floor(level / 2)));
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
  const max = Math.max(6, Math.min(10, 4 + Math.floor(level / 2)));
  const a = rand(r, 1, max - 1), b = rand(r, 2, max);
  const c = rand(r, 1, max - 1), e = rand(r, 2, max);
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

// Compare a/b ? c/d using <, >, =
export function compare(r, age, profile, level, cc) {
  const max = Math.max(6, Math.min(12, 4 + Math.floor(level / 2)));
  const a = rand(r, 1, max - 1), b = rand(r, 2, max);
  const c = rand(r, 1, max - 1), e = rand(r, 2, max);
  const lhs = a / b, rhs = c / e;
  const answer = lhs < rhs ? '<' : lhs > rhs ? '>' : '=';
  return {
    kind: 'fractions',
    prompt: 'Choose the correct sign.',
    speak: 'Is ' + a + ' over ' + b + ' less than, greater than, or equal to ' + c + ' over ' + e + '?',
    show: a + '/' + b + '  ?  ' + c + '/' + e,
    answer,
    options: shuffle(r, ['<', '=', '>']),
    hint: 'Cross-multiply: compare a×e with c×b.',
  };
}

// Identify — which fraction matches a simple description?
export function identify(r, age, profile, level, cc) {
  const max = Math.max(4, Math.min(10, 3 + Math.floor(level / 2)));
  const den = rand(r, 3, max);
  const num = rand(r, 1, den - 1);
  const answer = num + '/' + den;
  const wrongs = new Set();
  [[num + 1, den], [num - 1, den], [num, den + 1], [den - num, den], [num, Math.max(2, den - 1)]].forEach(([n, d]) => {
    if (n >= 0 && d >= 2) {
      const s = n + '/' + d;
      if (s !== answer && !wrongs.has(s)) wrongs.add(s);
    }
  });
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return {
    kind: 'fractions',
    prompt: 'Which fraction shows ' + num + ' out of ' + den + ' equal parts?',
    speak: 'Which fraction shows ' + word(num) + ' out of ' + word(den) + ' equal parts?',
    show: num + ' out of ' + den,
    answer,
    options: shuffle(r, [answer, ...pool]),
    hint: 'The numerator is the number of parts you have. The denominator is the total number of equal parts.',
  };
}

import { word } from '../shared.js';

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['multiply','divide','compare','identify']);
  if (m === 'multiply') return multiply(r, age, profile, level, cc);
  if (m === 'divide') return divide(r, age, profile, level, cc);
  if (m === 'compare') return compare(r, age, profile, level, cc);
  return identify(r, age, profile, level, cc);
}