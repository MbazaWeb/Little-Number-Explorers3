// Age 6 — Standard I — Fractions: half (nusu) and quarter (robo).
import { rand, pick, shuffle, gcd, word } from '../shared.js';

export const meta = { id:'fractions', label:'Half and quarter', icon:'½' };

function fmt(num, den) {
  const g = gcd(Math.abs(num), den);
  const N = num / g, D = den / g;
  return D === 1 ? String(N) : N + '/' + D;
}

// ---- sub-mode 1: identify half or quarter ----
export function identify(r, age, profile, level, cc) {
  // Focus on half (1/2) and quarter (1/4)
  const fractions = [
    { num: 1, den: 2, name: 'one half' },
    { num: 2, den: 2, name: 'two halves' },
    { num: 1, den: 4, name: 'one quarter' },
    { num: 2, den: 4, name: 'two quarters' },
    { num: 3, den: 4, name: 'three quarters' },
  ];
  const f = pick(r, fractions);
  const answer = f.num + '/' + f.den;
  const wrongs = new Set(['1/2', '1/4', '2/4', '3/4', '2/2', '4/4'].filter(x => x !== answer));
  return {
    kind: 'fractions',
    prompt: 'Which fraction shows ' + f.name + '?',
    speak: 'Which fraction shows ' + f.name + '?',
    show: f.name,
    answer,
    options: shuffle(r, [answer, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'A half is 1/2. A quarter is 1/4. Two quarters make one half.',
  };
}

// ---- sub-mode 2: add same-denominator halves or quarters ----
export function add(r, age, profile, level, cc) {
  const den = pick(r, [2, 4]);
  const a = rand(r, 1, den - 1);
  const c = rand(r, 1, den - a);
  const num = a + c;
  const answer = fmt(num, den);
  const wrongs = new Set();
  [num + 1, num - 1, den, num + den].forEach(n => {
    if (n > 0) {
      const s = fmt(n, den);
      if (s !== answer) wrongs.add(s);
    }
  });
  return {
    kind: 'fractions',
    prompt: 'Add the fractions.',
    speak: 'What is ' + word(a) + ' over ' + word(den) + ' plus ' + word(c) + ' over ' + word(den) + '?',
    show: a + '/' + den + ' + ' + c + '/' + den + ' = ?',
    answer,
    options: shuffle(r, [answer, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'Add the top numbers, keep the bottom number the same.',
  };
}

// ---- sub-mode 3: which is bigger — half or quarter? ----
export function compare(r, age, profile, level, cc) {
  // half (1/2) is always bigger than quarter (1/4) — plus variants (2/4 = 1/2)
  const pairs = [
    ['1/2', '1/4', '1/2'],
    ['1/2', '1/2', '='],
    ['2/4', '1/2', '='],
    ['3/4', '1/2', '3/4'],
    ['1/4', '1/2', '1/2'],
    ['1/4', '3/4', '3/4'],
  ];
  const [a, b, answer] = pick(r, pairs);
  return {
    kind: 'numberCompare',
    prompt: 'Which fraction is greater? (or are they equal?)',
    speak: 'Compare ' + a + ' and ' + b + '. Which is greater, or are they equal?',
    show: a + '  or  ' + b,
    answer,
    options: shuffle(r, [answer, ...['1/2', '1/4', '3/4', '='].filter(v => v !== answer).slice(0, cc - 1)]),
    hint: 'A half is bigger than a quarter. Two quarters make one half, so 2/4 = 1/2.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['identify','add','compare']);
  if (m === 'identify') return identify(r, age, profile, level, cc);
  if (m === 'add') return add(r, age, profile, level, cc);
  return compare(r, age, profile, level, cc);
}