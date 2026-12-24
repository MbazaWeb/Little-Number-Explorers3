// Age 12 — Standard VII — Multiplication of whole numbers.
import { rand, pick, shuffle, word, difficulty } from '../shared.js';

export const meta = { id:'multiply', label:'Multiplication', icon:'✖️' };

// Build operands whose product fits comfortably within safe-integer range.
// Factor sizes grow with level: L1 = 3-digit × 2-digit, L20 = 4-digit × 3-digit.
function operands(r, level) {
  const t = Math.max(0, Math.min(1, (level - 1) / 19));
  const aDigits = Math.round(3 + t);       // 3 -> 4 digits
  const bDigits = Math.round(2 + t);       // 2 -> 3 digits
  const aLo = Math.pow(10, aDigits - 1), aHi = Math.pow(10, aDigits) - 1;
  const bLo = Math.pow(10, bDigits - 1), bHi = Math.pow(10, bDigits) - 1;
  const a = rand(r, aLo, aHi);
  const b = rand(r, bLo, bHi);
  return { a, b, product: a * b };
}

function optsFor(r, ans, level, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const candidates = new Set();
  [ans + step, ans - step, ans + 10 * step, ans - 10 * step, ans + 100 * step, ans + 1, ans - 1]
    .filter(v => v > 0 && v !== ans).forEach(v => candidates.add(v));
  const pool = shuffle(r, [...candidates]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

// ---- sub-mode 1: column multiplication ----
export function column(r, age, profile, level, cc) {
  const { a, b, product } = operands(r, level);
  return {
    kind: 'multiply',
    prompt: 'Multiply these numbers.',
    speak: word(a) + ' times ' + word(b) + '.',
    a, b,
    answer: product,
    options: optsFor(r, product, level, cc),
    hint: 'Multiply the top number by each digit of the bottom number, then add the partial products.',
    show: a.toLocaleString('en-US') + ' \u00d7 ' + b.toLocaleString('en-US') + ' = ?',
  };
}

// ---- sub-mode 2: word problem ----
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
    a, b,
    answer: product,
    options: optsFor(r, product, level, cc),
    hint: 'Multiply the number of groups by the number in each group.',
  };
}

// ---- sub-mode 3: missing factor ----
export function missing(r, age, profile, level, cc) {
  const { a, b, product } = operands(r, level);
  return {
    kind: 'multiply',
    prompt: 'Find the missing number.',
    speak: word(a) + ' times what equals ' + word(product) + '?',
    a, b,
    answer: b,
    options: optsFor(r, b, level, cc),
    hint: 'Divide the product by the known factor.',
    show: a.toLocaleString('en-US') + ' \u00d7 ? = ' + product.toLocaleString('en-US'),
  };
}

// ---- combined generator ----
export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['column','word','missing']);
  if (mode === 'column') return column(r, age, profile, level, cc);
  if (mode === 'word') return word_(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}