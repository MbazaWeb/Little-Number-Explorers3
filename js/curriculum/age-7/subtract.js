// Age 7 — Standard II — Subtraction (numbers less than 1000).
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'subtract', label:'Subtraction', icon:'➖' };

function operands(r, level) {
  // L1–L5: 2-digit; L6–L10: 3-digit − 2-digit; L11–L20: 3-digit − 3-digit
  if (level <= 5) {
    const a = rand(r, 20, 99);
    const b = rand(r, 5, a - 1);
    return { a, b, diff: a - b };
  }
  if (level <= 10) {
    const a = rand(r, 100, 500);
    const b = rand(r, 10, Math.min(a - 1, 99));
    return { a, b, diff: a - b };
  }
  const a = rand(r, 200, 999);
  const b = rand(r, 50, a - 1);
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
    show: a + ' − ' + b + ' = ?',
  };
}

export function word_(r, age, profile, level, cc) {
  const { a, b, diff } = operands(r, level);
  const [place, thing] = pick(r, [
    ['school','books'],
    ['village','trees'],
    ['market','tomatoes'],
    ['shop','bottles'],
    ['basket','mangoes'],
  ]);
  return {
    kind: 'word',
    op: 'subtract',
    prompt: 'Solve the story.',
    speak: 'There were ' + word(a) + ' ' + thing + ' in the ' + place + '. ' + word(b) + ' were removed. How many ' + thing + ' are left?',
    story: 'There were ' + a + ' ' + thing + ' in the ' + place + '. ' + b + ' were removed. How many ' + thing + ' are left?',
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
    show: a + ' − ? = ' + diff,
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['column','word','missing']);
  if (m === 'column') return column(r, age, profile, level, cc);
  if (m === 'word') return word_(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}