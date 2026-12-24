// Age 8 — Standard III — Fractions (same denominator; identify parts of a whole).
import { rand, pick, shuffle, gcd, word } from '../shared.js';

export const meta = { id:'fractions', label:'Fractions', icon:'½' };

function fmt(num, den) {
  if (den < 0) { num = -num; den = -den; }
  const g = gcd(Math.abs(num), den);
  const N = num / g, D = den / g;
  return D === 1 ? String(N) : N + '/' + D;
}

function distractors(r, num, den, cc) {
  const answer = fmt(num, den);
  const wrongs = new Set();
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

export function add(r, age, profile, level, cc) {
  // Same denominator: a/b + c/b = (a+c)/b
  const b = rand(r, 3, Math.max(4, Math.min(12, 3 + Math.floor(level / 2))));
  const a = rand(r, 1, b - 1);
  const c = rand(r, 1, b - a);
  const num = a + c, den = b;
  const answer = fmt(num, den);
  const wrongs = distractors(r, num, den, cc);
  return {
    kind: 'fractions',
    prompt: 'Add the fractions.',
    speak: 'What is ' + a + ' over ' + b + ' plus ' + c + ' over ' + b + '?',
    show: a + '/' + b + ' + ' + c + '/' + b + ' = ?',
    answer,
    options: shuffle(r, [answer, ...wrongs]),
    hint: 'The denominators are the same, so add the numerators and keep the denominator: ' + a + ' + ' + c + ' over ' + b + '.',
  };
}

export function subtract(r, age, profile, level, cc) {
  const b = rand(r, 3, Math.max(4, Math.min(12, 3 + Math.floor(level / 2))));
  let a = rand(r, 2, b - 1);
  let c = rand(r, 1, a - 1);   // c < a → result positive
  const num = a - c, den = b;
  const answer = fmt(num, den);
  const wrongs = distractors(r, num, den, cc);
  return {
    kind: 'fractions',
    prompt: 'Subtract the fractions.',
    speak: 'What is ' + a + ' over ' + b + ' minus ' + c + ' over ' + b + '?',
    show: a + '/' + b + ' − ' + c + '/' + b + ' = ?',
    answer,
    options: shuffle(r, [answer, ...wrongs]),
    hint: 'The denominators are the same, so subtract the numerators and keep the denominator: ' + a + ' − ' + c + ' over ' + b + '.',
  };
}

export function identify(r, age, profile, level, cc) {
  const den = rand(r, 3, Math.max(4, Math.min(12, 3 + Math.floor(level / 2))));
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

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['add','subtract','identify']);
  if (m === 'add') return add(r, age, profile, level, cc);
  if (m === 'subtract') return subtract(r, age, profile, level, cc);
  return identify(r, age, profile, level, cc);
}