// Age 6 — Standard I — Addition (sum not exceeding 99).
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'add', label:'Addition', icon:'➕' };

function operands(r, level) {
  // L1–L5: 1-digit + 1-digit (sum ≤ 20); L6–L10: 2-digit + 1-digit (≤ 50); L11–L20: 2-digit + 2-digit (≤ 99)
  if (level <= 5) {
    const a = rand(r, 1, 10);
    const b = rand(r, 1, 20 - a);
    return { a, b, sum: a + b };
  }
  if (level <= 10) {
    const a = rand(r, 10, 40);
    const b = rand(r, 1, Math.min(9, 50 - a));
    return { a, b, sum: a + b };
  }
  const a = rand(r, 10, 50);
  const b = rand(r, 10, 99 - a);
  return { a, b, sum: a + b };
}

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const wrongs = new Set();
  [ans + step, ans - step, ans + 1, ans - 1, ans + 2, ans - 2].filter(v => v > 0 && v !== ans).forEach(v => wrongs.add(v));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

export function column(r, age, profile, level, cc) {
  const { a, b, sum } = operands(r, level);
  return {
    kind: 'add',
    prompt: 'Add these numbers.',
    speak: word(a) + ' plus ' + word(b) + '.',
    a, b, answer: sum,
    options: optsFor(r, sum, cc),
    hint: 'Add the ones first, then the tens.',
    show: a + ' + ' + b + ' = ?',
  };
}

export function word_(r, age, profile, level, cc) {
  const { a, b, sum } = operands(r, level);
  const [place, thing] = pick(r, [
    ['school','books'],
    ['village','trees'],
    ['market','tomatoes'],
    ['shop','bottles'],
    ['basket','mangoes'],
  ]);
  return {
    kind: 'word',
    op: 'add',
    prompt: 'Solve the story.',
    speak: 'There are ' + word(a) + ' ' + thing + ' in the ' + place + '. ' + word(b) + ' more are added. How many ' + thing + ' are there now?',
    story: 'There are ' + a + ' ' + thing + ' in the ' + place + '. ' + b + ' more are added. How many ' + thing + ' are there now?',
    a, b, answer: sum,
    options: optsFor(r, sum, cc),
    hint: 'Add the two amounts.',
  };
}

export function missing(r, age, profile, level, cc) {
  const { a, b, sum } = operands(r, level);
  return {
    kind: 'add',
    prompt: 'Find the missing number.',
    speak: word(a) + ' plus what equals ' + word(sum) + '?',
    a, b, answer: b,
    options: optsFor(r, b, cc),
    hint: 'Subtract the known addend from the total.',
    show: a + ' + ? = ' + sum,
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['column','word','missing']);
  if (m === 'column') return column(r, age, profile, level, cc);
  if (m === 'word') return word_(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}