// Age 8 — Standard III — Subtraction of whole numbers (up to 100,000).
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'subtract', label:'Subtraction', icon:'➖' };

function operands(r, level) {
  const digits = level <= 5 ? 3 : level <= 10 ? 4 : 5;
  const lo = Math.pow(10, digits - 1);
  const hi = Math.pow(10, digits) - 1;
  const a = rand(r, lo + 1, hi);
  const b = rand(r, Math.max(1, Math.floor(a * 0.1)), a - 1);
  return { a, b, diff: a - b };
}

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const wrongs = new Set();
  [ans + step, ans - step, ans + 10*step, ans - 10*step, ans + 1, ans - 1].filter(v => v > 0 && v !== ans).forEach(v => wrongs.add(v));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

export function column(r, age, profile, level, cc) {
  const { a, b, diff } = operands(r, level);
  return {
    kind: 'subtract',
    prompt: 'Subtract these numbers.',
    speak: word(a) + ' minus ' + word(b) + '.',
    a, b, answer: diff,
    options: optsFor(r, diff, cc),
    hint: 'Line up the digits by place value and subtract from right to left, borrowing when needed.',
    show: a.toLocaleString('en-US') + ' − ' + b.toLocaleString('en-US') + ' = ?',
  };
}

export function word_(r, age, profile, level, cc) {
  const { a, b, diff } = operands(r, level);
  const [place, thing] = pick(r, [
    ['village','trees'],
    ['market','tomatoes'],
    ['hospital','patients'],
    ['shop','bottles'],
    ['school','books'],
  ]);
  return {
    kind: 'word',
    op: 'subtract',
    prompt: 'Solve the story.',
    speak: 'There were ' + word(a) + ' ' + thing + ' in the ' + place + '. ' + word(b) + ' were removed. How many ' + thing + ' are left?',
    story: 'There were ' + a.toLocaleString('en-US') + ' ' + thing + ' in the ' + place + '. ' + b.toLocaleString('en-US') + ' were removed. How many ' + thing + ' are left?',
    a, b, answer: diff,
    options: optsFor(r, diff, cc),
    hint: 'Subtract the amount removed from the starting amount.',
  };
}

export function missing(r, age, profile, level, cc) {
  const { a, b, diff } = operands(r, level);
  return {
    kind: 'subtract',
    prompt: 'Find the missing number.',
    speak: word(a) + ' minus what equals ' + word(diff) + '?',
    a, b, answer: b,
    options: optsFor(r, b, cc),
    hint: 'Subtract the result from the starting amount.',
    show: a.toLocaleString('en-US') + ' − ? = ' + diff.toLocaleString('en-US'),
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['column','word','missing']);
  if (m === 'column') return column(r, age, profile, level, cc);
  if (m === 'word') return word_(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}