// Age 11 — Standard VI — Decimals (2 decimal places; add, subtract, multiply, divide).
import { rand, pick, shuffle, fmt2, numChoices, word } from '../shared.js';

export const meta = { id:'decimals', label:'Decimals', icon:'🔢' };

// Hundredths helpers
const fmt = h => fmt2(h);

function optsFor(r, ans, cc) {
  const step = 10;
  const wrongs = new Set();
  [ans + step, ans - step, ans + 100, ans - 100, ans + 1, ans - 1].forEach(v => { if (v > 0 && v !== ans) wrongs.add(v); });
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

export function add(r, age, profile, level, cc) {
  const scale = Math.min(9999, 200 + level * 300);
  const a = rand(r, 100, scale);
  const b = rand(r, 100, scale);
  const ans = a + b;
  const show = fmt(a) + ' + ' + fmt(b) + ' = ?';
  return {
    kind: 'decimals',
    prompt: 'Add the decimals.',
    speak: 'What is ' + fmt(a) + ' plus ' + fmt(b) + '?',
    show, answer: fmt(ans),
    options: optsFor(r, ans, cc).map(fmt),
    hint: 'Line up the decimal points, then add.',
  };
}

export function subtract(r, age, profile, level, cc) {
  const scale = Math.min(9999, 200 + level * 300);
  let a = rand(r, 200, scale), b = rand(r, 100, scale);
  if (a < b) [a, b] = [b, a];
  const ans = a - b;
  const show = fmt(a) + ' − ' + fmt(b) + ' = ?';
  return {
    kind: 'decimals',
    prompt: 'Subtract the decimals.',
    speak: 'What is ' + fmt(a) + ' minus ' + fmt(b) + '?',
    show, answer: fmt(ans),
    options: optsFor(r, ans, cc).map(fmt),
    hint: 'Line up the decimal points, then subtract.',
  };
}

export function multiply(r, age, profile, level, cc) {
  const t = rand(r, 11, 99);
  const m = rand(r, 2, 9);
  const ans = t * m;              // hundredths result: e.g. t=25 (0.25) × m=4 → 100 (1.00)
  const show = fmt(t) + ' × ' + m + ' = ?';
  return {
    kind: 'decimals',
    prompt: 'Multiply the decimal by the whole number.',
    speak: 'What is ' + fmt(t) + ' times ' + word(m) + '?',
    show, answer: fmt(ans),
    options: optsFor(r, ans, cc).map(fmt),
    hint: 'Multiply as whole numbers, then put the decimal point back. ' + fmt(t) + ' has two decimal places.',
  };
}

export function divide(r, age, profile, level, cc) {
  const dv = rand(r, 2, 9);
  const q = rand(r, 25, 200);     // hundredths quotient
  const a = dv * q;               // so a ÷ dv = q exactly
  const show = fmt(a) + ' ÷ ' + dv + ' = ?';
  return {
    kind: 'decimals',
    prompt: 'Divide the decimal by the whole number.',
    speak: 'What is ' + fmt(a) + ' divided by ' + word(dv) + '?',
    show, answer: fmt(q),
    options: optsFor(r, q, cc).map(fmt),
    hint: 'Divide as whole numbers, then put the decimal point back. Answer has two decimal places.',
  };
}

export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['add','subtract','multiply','divide']);
  if (mode === 'add') return add(r, age, profile, level, cc);
  if (mode === 'subtract') return subtract(r, age, profile, level, cc);
  if (mode === 'multiply') return multiply(r, age, profile, level, cc);
  return divide(r, age, profile, level, cc);
}