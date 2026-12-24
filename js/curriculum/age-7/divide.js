// Age 7 — Standard II — Division (exact division from tables 1–12).
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'divide', label:'Division', icon:'➗' };

function operands(r, level) {
  const b = rand(r, 2, level <= 5 ? 5 : level <= 10 ? 9 : 12);
  const q = level <= 5 ? rand(r, 2, 10) : level <= 10 ? rand(r, 2, 12) : rand(r, 2, 99);
  const a = b * q;
  return { a, b, q };
}

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const wrongs = new Set();
  [ans + step, ans - step, ans + 1, ans - 1, ans + 2, ans - 2].filter(v => v > 0 && v !== ans).forEach(v => wrongs.add(v));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

export function column(r, age, profile, level, cc) {
  const { a, b, q } = operands(r, level);
  return {
    kind: 'divide',
    prompt: 'Divide these numbers.',
    speak: word(a) + ' divided by ' + word(b) + '.',
    a, b, answer: q,
    options: optsFor(r, q, cc),
    hint: 'Use the ' + b + ' times table: what times ' + b + ' equals ' + a + '?',
    show: a + ' ÷ ' + b + ' = ?',
  };
}

export function word_(r, age, profile, level, cc) {
  const { a, b, q } = operands(r, level);
  const [item, group] = pick(r, [
    ['books','shelves'],
    ['mangoes','baskets'],
    ['pencils','students'],
    ['bottles','crates'],
    ['marbles','bags'],
  ]);
  return {
    kind: 'word',
    op: 'divide',
    prompt: 'Solve the story.',
    speak: word(a) + ' ' + item + ' are shared equally among ' + word(b) + ' ' + group + '. How many ' + item + ' are in each ' + group.replace(/s$/,'') + '?',
    story: a + ' ' + item + ' are shared equally among ' + b + ' ' + group + '. How many ' + item + ' are in each ' + group.replace(/s$/,'') + '?',
    a, b, answer: q,
    options: optsFor(r, q, cc),
    hint: 'Divide the total by the number of groups.',
  };
}

export function missing(r, age, profile, level, cc) {
  const { a, b, q } = operands(r, level);
  return {
    kind: 'divide',
    prompt: 'Find the missing number.',
    speak: 'What number divided by ' + word(b) + ' equals ' + word(q) + '?',
    a, b, answer: a,
    options: optsFor(r, a, cc),
    hint: 'Multiply the quotient by the divisor.',
    show: '? ÷ ' + b + ' = ' + q,
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['column','word','missing']);
  if (m === 'column') return column(r, age, profile, level, cc);
  if (m === 'word') return word_(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}