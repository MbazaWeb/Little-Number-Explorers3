// Age 9 — Standard IV — Roman numerals up to M (1000).
import { rand, pick, shuffle, word, optionNums } from '../shared.js';

export const meta = { id:'roman', label:'Roman numerals', icon:'🏛️' };

// ---- helpers (do NOT collide with sub-mode names) ----
function intToRoman(n) {
  if (n < 1 || n > 3999) throw new Error('Out of range: ' + n);
  const vals = [1000,900,500,400,100,90,50,40,10,9,5,4,1];
  const syms = ['M','CM','D','CD','C','XC','L','XL','X','IX','V','IV','I'];
  let out = '';
  for (let i = 0; i < vals.length; i++) {
    while (n >= vals[i]) { out += syms[i]; n -= vals[i]; }
  }
  return out;
}

// ---- sub-mode 1: what is the Roman numeral in our numbers? ----
export function toArabic(r, age, profile, level, cc) {
  const max = Math.min(1000, 20 + level * 50);
  const n = rand(r, 1, max);
  const roman = intToRoman(n);
  return {
    kind: 'roman',
    prompt: 'What is ' + roman + ' in our numbers?',
    speak: 'What is the Roman numeral ' + roman + ' in our numbers?',
    show: roman + ' = ?',
    answer: n,
    options: optionNums(r, n, Math.max(n + 20, Math.round(n * 1.5) + 10), cc, 1),
    hint: 'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000. Add the values left to right, unless a smaller value comes before a larger one — then subtract.',
  };
}

// ---- sub-mode 2: write a number in Roman numerals ----
export function toRoman(r, age, profile, level, cc) {
  const max = Math.min(1000, 20 + level * 50);
  const n = rand(r, 1, max);
  const roman = intToRoman(n);
  const wrongs = new Set();
  for (const delta of [1, -1, 2, -2, 5, -5, 10, -10, 50, -50]) {
    const cand = n + delta;
    if (cand >= 1 && cand <= 1000) {
      const s = intToRoman(cand);
      if (s !== roman) wrongs.add(s);
    }
  }
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return {
    kind: 'roman',
    prompt: 'Write ' + n + ' in Roman numerals.',
    speak: 'Write ' + word(n) + ' in Roman numerals.',
    show: n + ' = ?',
    answer: roman,
    options: shuffle(r, [roman, ...pool]),
    hint: 'Break the number into thousands, hundreds, tens and ones, and write each with its Roman symbol.',
  };
}

// ---- sub-mode 3: which is greater? ----
export function compare(r, age, profile, level, cc) {
  const max = Math.min(1000, 30 + level * 50);
  const a = rand(r, 1, max);
  let b = rand(r, 1, max);
  while (b === a) b = rand(r, 1, max);
  const A = intToRoman(a), B = intToRoman(b);
  const answer = a > b ? A : B;
  const wrong = a > b ? B : A;
  return {
    kind: 'roman',
    prompt: 'Which is the greater Roman numeral?',
    speak: 'Which is greater: ' + A + ' or ' + B + '?',
    show: A + '  or  ' + B,
    answer,
    options: shuffle(r, [answer, wrong]),
    hint: 'Convert each Roman numeral to a number, then compare.',
  };
}

// ---- combined generator ----
export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['toArabic','toRoman','compare']);
  if (mode === 'toArabic') return toArabic(r, age, profile, level, cc);
  if (mode === 'toRoman') return toRoman(r, age, profile, level, cc);
  return compare(r, age, profile, level, cc);
}