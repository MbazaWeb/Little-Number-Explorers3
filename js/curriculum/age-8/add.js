// Age 8 — Standard III — Addition of whole numbers (up to 100,000).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'add', label:'Addition', icon:'➕' };

function operands(r, level) {
  // L1–L5: 3-digit; L6–L10: 4-digit; L11–L20: 5-digit
  const digits = level <= 5 ? 3 : level <= 10 ? 4 : 5;
  const lo = Math.pow(10, digits - 1);
  const hi = Math.pow(10, digits) - 1;
  const a = rand(r, lo, hi);
  const b = rand(r, lo, hi);
  return { a, b, sum: a + b };
}

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const wrongs = new Set();
  [ans + step, ans - step, ans + 10*step, ans - 10*step, ans + 1, ans - 1].filter(v => v > 0 && v !== ans).forEach(v => wrongs.add(v));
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
    hint: 'Line up the digits by place value and add from right to left, carrying when a column reaches 10 or more.',
    show: a.toLocaleString('en-US') + ' + ' + b.toLocaleString('en-US') + ' = ?',
  };
}

export function word_(r, age, profile, level, cc) {
  const { a, b, sum } = operands(r, level);
  const [name, place, thing] = pick(r, [
    ['Mia','school','books'],
    ['Joshua','village','trees'],
    ['Aisha','market','tomatoes'],
    ['Baraka','hospital','patients'],
    ['Neema','shop','bottles'],
  ]);
  return {
    kind: 'word',
    op: 'add',
    prompt: 'Solve the story.',
    speak: 'There are ' + word(a) + ' ' + thing + ' in the ' + place + '. Later, ' + word(b) + ' more are added. How many ' + thing + ' are there now?',
    story: 'There are ' + a.toLocaleString('en-US') + ' ' + thing + ' in the ' + place + '. Later, ' + b.toLocaleString('en-US') + ' more are added. How many ' + thing + ' are there now?',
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
    show: a.toLocaleString('en-US') + ' + ? = ' + sum.toLocaleString('en-US'),
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['column','word','missing']);
  if (m === 'column') return column(r, age, profile, level, cc);
  if (m === 'word') return word_(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}