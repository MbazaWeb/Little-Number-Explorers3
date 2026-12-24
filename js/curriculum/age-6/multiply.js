// Age 6 — Standard I — Starter tables: 2, 5, 10.
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'multiply', label:'Multiplication', icon:'✖️' };

const TABLES = [2, 5, 10];

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const wrongs = new Set();
  [ans + step, ans - step, ans + 1, ans - 1, ans + 2, ans - 2].filter(v => v > 0 && v !== ans).forEach(v => wrongs.add(v));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

export function table(r, age, profile, level, cc) {
  const t = pick(r, TABLES);
  // factor grows from 1..5 at low levels to 1..12 at high
  const maxF = level <= 5 ? 5 : level <= 10 ? 10 : 12;
  const b = rand(r, 1, maxF);
  const a = t;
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

export function missing(r, age, profile, level, cc) {
  const t = pick(r, TABLES);
  const maxF = level <= 5 ? 5 : level <= 10 ? 10 : 12;
  const b = rand(r, 2, maxF);
  const prod = t * b;
  return {
    kind: 'multiply',
    prompt: 'Find the missing number.',
    speak: word(t) + ' times what equals ' + word(prod) + '?',
    a: t, b, answer: b,
    options: optsFor(r, b, cc),
    hint: 'Use the ' + t + ' times table: which number times ' + t + ' is ' + prod + '?',
    show: t + ' × ? = ' + prod,
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['table','missing']);
  if (m === 'table') return table(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}