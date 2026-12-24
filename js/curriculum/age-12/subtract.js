// Age 12 — Standard VII — Subtraction up to billions.
import { rand, pick, shuffle, word, difficulty } from '../shared.js';

export const meta = { id:'subtract', label:'Subtraction', icon:'➖' };

// Build operands (a > b, both positive, result > 0)
function operands(r, level) {
  const d = difficulty(12, level);
  const digits = Math.max(3, Math.min(9, Math.round(6 + d.t * 3)));
  const lo = Math.pow(10, digits - 1);
  const hi = Math.pow(10, digits) - 1;
  const a = rand(r, lo + 1, hi);
  const b = rand(r, Math.max(1, Math.floor(a * 0.1)), a - 1);
  return { a, b, diff: a - b };
}

function optsFor(r, ans, level, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const candidates = new Set();
  [ans + step, ans - step, ans + 10 * step, ans - 10 * step, ans + 100 * step, ans + 1, ans - 1]
    .filter(v => v > 0 && v !== ans).forEach(v => candidates.add(v));
  const pool = shuffle(r, [...candidates]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

// ---- sub-mode 1: column subtraction ----
export function column(r, age, profile, level, cc) {
  const { a, b, diff } = operands(r, level);
  return {
    kind: 'subtract',
    prompt: 'Subtract these numbers.',
    speak: word(a) + ' minus ' + word(b) + '.',
    a, b,
    answer: diff,
    options: optsFor(r, diff, level, cc),
    hint: 'Line up the digits by place value and subtract from right to left, borrowing when needed.',
    show: a.toLocaleString('en-US') + ' \u2212 ' + b.toLocaleString('en-US') + ' = ?',
  };
}

// ---- sub-mode 2: word problem ----
export function word_(r, age, profile, level, cc) {
  const { a, b, diff } = operands(r, level);
  const [place, thing] = pick(r, [
    ['region','people'],
    ['district','trees'],
    ['hospital','patients'],
    ['market','tomatoes'],
    ['factory','bottles'],
    ['school','books'],
  ]);
  return {
    kind: 'word',
    op: 'subtract',
    prompt: 'Solve the story.',
    speak: 'In a ' + place + ', there were ' + word(a) + ' ' + thing + '. ' + word(b) + ' were removed. How many ' + thing + ' are left?',
    story: 'In a ' + place + ', there were ' + a.toLocaleString('en-US') + ' ' + thing + '. ' + b.toLocaleString('en-US') + ' were removed. How many ' + thing + ' are left?',
    a, b,
    answer: diff,
    options: optsFor(r, diff, level, cc),
    hint: 'Subtract the amount removed from the starting amount.',
  };
}

// ---- sub-mode 3: missing subtrahend ----
export function missing(r, age, profile, level, cc) {
  const { a, b, diff } = operands(r, level);
  return {
    kind: 'subtract',
    prompt: 'Find the missing number.',
    speak: word(a) + ' minus what equals ' + word(diff) + '?',
    a, b,
    answer: b,
    options: optsFor(r, b, level, cc),
    hint: 'Subtract the result from the starting amount.',
    show: a.toLocaleString('en-US') + ' \u2212 ? = ' + diff.toLocaleString('en-US'),
  };
}

// ---- combined generator ----
export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['column','word','missing']);
  if (mode === 'column') return column(r, age, profile, level, cc);
  if (mode === 'word') return word_(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}