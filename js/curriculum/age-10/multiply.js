// Age 10 — Standard V — Multiplication of whole numbers.
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'multiply', label:'Multiplication', icon:'✖️' };

function operands(r, level) {
  const t = Math.max(0, Math.min(1, (level - 1) / 19));
  // L1: 2-digit × 2-digit; L20: 3-digit × 2-digit
  const aDigits = Math.round(2 + t * 1);
  const bDigits = Math.round(2);
  const aLo = Math.pow(10, aDigits - 1), aHi = Math.pow(10, aDigits) - 1;
  const bLo = Math.pow(10, bDigits - 1), bHi = Math.pow(10, bDigits) - 1;
  const a = rand(r, aLo, aHi);
  const b = rand(r, bLo, bHi);
  return { a, b, product: a * b };
}

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const candidates = new Set();
  [ans + step, ans - step, ans + 10*step, ans - 10*step, ans + 1, ans - 1].filter(v => v > 0 && v !== ans).forEach(v => candidates.add(v));
  const pool = shuffle(r, [...candidates]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

export function column(r, age, profile, level, cc) {
  const { a, b, product } = operands(r, level);
  return {
    kind: 'multiply',
    prompt: 'Multiply these numbers.',
    speak: word(a) + ' times ' + word(b) + '.',
    a, b, answer: product,
    options: optsFor(r, product, cc),
    hint: 'Multiply the top number by each digit of the bottom number, then add the partial products.',
    show: a.toLocaleString('en-US') + ' × ' + b.toLocaleString('en-US') + ' = ?',
  };
}

export function word_(r, age, profile, level, cc) {
  const { a, b, product } = operands(r, level);
  const [item, container] = pick(r, [
    ['marbles','bags'],
    ['mangoes','crates'],
    ['pencils','boxes'],
    ['bottles','trays'],
    ['books','shelves'],
    ['tiles','rows'],
  ]);
  return {
    kind: 'word',
    op: 'multiply',
    prompt: 'Solve the story.',
    speak: 'There are ' + word(a) + ' ' + container + ' with ' + word(b) + ' ' + item + ' in each. How many ' + item + ' are there altogether?',
    story: 'There are ' + a.toLocaleString('en-US') + ' ' + container + ' with ' + b.toLocaleString('en-US') + ' ' + item + ' in each. How many ' + item + ' are there altogether?',
    a, b, answer: product,
    options: optsFor(r, product, cc),
    hint: 'Multiply the number of groups by the number in each group.',
  };
}

export function missing(r, age, profile, level, cc) {
  const { a, b, product } = operands(r, level);
  return {
    kind: 'multiply',
    prompt: 'Find the missing number.',
    speak: word(a) + ' times what equals ' + word(product) + '?',
    a, b, answer: b,
    options: optsFor(r, b, cc),
    hint: 'Divide the product by the known factor.',
    show: a.toLocaleString('en-US') + ' × ? = ' + product.toLocaleString('en-US'),
  };
}

export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['column','word','missing']);
  if (mode === 'column') return column(r, age, profile, level, cc);
  if (mode === 'word') return word_(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}