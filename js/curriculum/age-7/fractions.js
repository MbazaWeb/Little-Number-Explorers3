// Age 7 — Standard II — Fractions: one third, two thirds, equal parts.
import { rand, pick, shuffle, gcd, word } from '../shared.js';

export const meta = { id:'fractions', label:'Fractions', icon:'½' };

function fmt(num, den) {
  if (den < 0) { num = -num; den = -den; }
  const g = gcd(Math.abs(num), den);
  const N = num / g, D = den / g;
  return D === 1 ? String(N) : N + '/' + D;
}

// ---- sub-mode 1: identify from words ----
export function identify(r, age, profile, level, cc) {
  const den = rand(r, 3, 6);
  const num = rand(r, 1, den - 1);
  const answer = num + '/' + den;
  const wrongs = new Set();
  [[num + 1, den], [num - 1, den], [num, den + 1], [den - num, den], [num, Math.max(2, den - 1)]].forEach(([n, d]) => {
    if (n >= 1 && d >= 2) {
      const s = n + '/' + d;
      if (s !== answer && !wrongs.has(s)) wrongs.add(s);
    }
  });
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return {
    kind: 'fractions',
    prompt: 'Which fraction shows ' + num + ' out of ' + den + ' equal parts?',
    speak: 'Which fraction shows ' + word(num) + ' out of ' + word(den) + ' equal parts?',
    show: num + ' out of ' + den + ' equal parts',
    answer,
    options: shuffle(r, [answer, ...pool]),
    hint: 'The top number is the number of parts you have. The bottom number is the total number of equal parts.',
  };
}

// ---- sub-mode 2: add same denominator ----
export function add(r, age, profile, level, cc) {
  // Start with thirds specifically (syllabus point), then expand to other small denominators
  const den = level <= 5 ? 3 : level <= 10 ? pick(r, [3, 4]) : pick(r, [3, 4, 5, 6]);
  const a = rand(r, 1, den - 1);
  const c = rand(r, 1, den - a);
  const num = a + c, d = den;
  const answer = fmt(num, d);
  const wrongs = new Set();
  [num + 1, num - 1, d, num + d].forEach(n => {
    if (n > 0) {
      const s = fmt(n, d);
      if (s !== answer) wrongs.add(s);
    }
  });
  wrongs.add((a + c) + '/' + (den * 2));
  wrongs.add((a + c + 1) + '/' + den);
  const pool = shuffle(r, [...wrongs].filter(s => s !== answer)).slice(0, cc - 1);
  return {
    kind: 'fractions',
    prompt: 'Add the fractions.',
    speak: 'What is ' + word(a) + ' over ' + word(den) + ' plus ' + word(c) + ' over ' + word(den) + '?',
    show: a + '/' + den + ' + ' + c + '/' + den + ' = ?',
    answer,
    options: shuffle(r, [answer, ...pool]),
    hint: 'The denominators are the same, so add the numerators and keep the denominator.',
  };
}

// ---- sub-mode 3: compare two same-denominator fractions ----
export function compare(r, age, profile, level, cc) {
  const den = rand(r, 3, 6);
  let a = rand(r, 1, den - 1);
  let c = rand(r, 1, den - 1);
  while (c === a) c = rand(r, 1, den - 1);
  const answer = a > c ? a + '/' + den : c + '/' + den;
  const wrong = a > c ? c + '/' + den : a + '/' + den;
  return {
    kind: 'numberCompare',
    prompt: 'Which fraction is greater?',
    speak: 'Which fraction is greater: ' + word(a) + ' over ' + word(den) + ' or ' + word(c) + ' over ' + word(den) + '?',
    show: a + '/' + den + '  or  ' + c + '/' + den,
    answer,
    options: shuffle(r, [answer, wrong]),
    hint: 'When the denominators are the same, the fraction with the larger numerator is greater.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['identify','add','compare']);
  if (m === 'identify') return identify(r, age, profile, level, cc);
  if (m === 'add') return add(r, age, profile, level, cc);
  return compare(r, age, profile, level, cc);
}