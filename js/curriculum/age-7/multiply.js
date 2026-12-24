// Age 7 — Standard II — Multiplication (tables 1–12, 2/3-digit × 1-digit).
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'multiply', label:'Multiplication', icon:'✖️' };

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const wrongs = new Set();
  [ans + step, ans - step, ans + 10*step, ans - 10*step, ans + 1, ans - 1].filter(v => v > 0 && v !== ans).forEach(v => wrongs.add(v));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

// ---- sub-mode 1: column multiplication ----
export function column(r, age, profile, level, cc) {
  // A: 2-digit at low levels, 3-digit at high. B: 1-digit 2–9.
  const aLo = level <= 5 ? 10 : level <= 10 ? 10 : 100;
  const aHi = level <= 5 ? 30 : level <= 10 ? 99 : 999;
  const a = rand(r, aLo, aHi);
  const b = rand(r, 2, 9);
  const ans = a * b;
  return {
    kind: 'multiply',
    prompt: 'Multiply these numbers.',
    speak: word(a) + ' times ' + word(b) + '.',
    a, b, answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'Multiply the top number by the single-digit number, carrying when needed.',
    show: a + ' × ' + b + ' = ?',
  };
}

// ---- sub-mode 2: pure table fact ----
export function table(r, age, profile, level, cc) {
  const a = rand(r, 2, level <= 5 ? 5 : level <= 10 ? 9 : 12);
  const b = rand(r, 2, level <= 5 ? 5 : level <= 10 ? 9 : 12);
  const ans = a * b;
  return {
    kind: 'multiply',
    prompt: 'What is ' + a + ' × ' + b + '?',
    speak: 'What is ' + word(a) + ' times ' + word(b) + '?',
    a, b, answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'Use the ' + a + ' times table.',
    show: a + ' × ' + b + ' = ?',
  };
}

// ---- sub-mode 3: missing factor ----
export function missing(r, age, profile, level, cc) {
  const a = rand(r, 2, 9);
  const b = rand(r, 2, 9);
  const prod = a * b;
  return {
    kind: 'multiply',
    prompt: 'Find the missing number.',
    speak: word(a) + ' times what equals ' + word(prod) + '?',
    a, b, answer: b,
    options: optsFor(r, b, cc),
    hint: 'Divide the product by the known factor.',
    show: a + ' × ? = ' + prod,
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['column','table','missing']);
  if (m === 'column') return column(r, age, profile, level, cc);
  if (m === 'table') return table(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}