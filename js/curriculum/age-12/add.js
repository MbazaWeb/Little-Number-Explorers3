// Age 12 — Standard VII — Addition up to billions.
import { rand, pick, shuffle, optionNums, word, difficulty } from '../shared.js';

export const meta = { id:'add', label:'Addition', icon:'➕' };

// Build an addition operands pair whose sum fits within the age-12 range
function operands(r, level) {
  const d = difficulty(12, level);
  // Scale digits of each addend from ~7-digit at L1 to ~10-digit at L20
  const digits = Math.max(3, Math.min(9, Math.round(6 + d.t * 3)));
  const lo = Math.pow(10, digits - 1);
  const hi = Math.pow(10, digits) - 1;
  const a = rand(r, lo, hi);
  const b = rand(r, lo, hi);
  return { a, b, sum: a + b };
}

function optsFor(r, ans, level, cc) {
  const d = difficulty(12, level);
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const candidates = new Set();
  [ans + step, ans - step, ans + 10 * step, ans - 10 * step, ans + 100 * step, ans + 1, ans - 1]
    .filter(v => v > 0 && v !== ans).forEach(v => candidates.add(v));
  const pool = shuffle(r, [...candidates]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

// ---- sub-mode 1: column addition ----
export function column(r, age, profile, level, cc) {
  const { a, b, sum } = operands(r, level);
  return {
    kind: 'add',
    prompt: 'Add these numbers.',
    speak: word(a) + ' plus ' + word(b) + '.',
    a, b,
    answer: sum,
    options: optsFor(r, sum, level, cc),
    hint: 'Line up the digits by place value and add from right to left, carrying when a column reaches 10 or more.',
    show: a.toLocaleString('en-US') + ' + ' + b.toLocaleString('en-US') + ' = ?',
  };
}

// ---- sub-mode 2: word problem ----
export function word_(r, age, profile, level, cc) {
  const { a, b, sum } = operands(r, level);
  // Realistic-sounding big-number scenarios
  const [name, place, thing] = pick(r, [
    ['Mia','school','books'],
    ['Joshua','region','people'],
    ['Aisha','district','trees'],
    ['Baraka','hospital','patients'],
    ['Neema','market','tomatoes'],
    ['Daniel','factory','bottles'],
  ]);
  return {
    kind: 'word',
    op: 'add',
    prompt: 'Solve the story.',
    speak: 'In a ' + place + ', there are ' + word(a) + ' ' + thing + '. Later, ' + word(b) + ' more are added. How many ' + thing + ' are there now?',
    story: 'In a ' + place + ', there are ' + a.toLocaleString('en-US') + ' ' + thing + '. Later, ' + b.toLocaleString('en-US') + ' more are added. How many ' + thing + ' are there now?',
    a, b,
    answer: sum,
    options: optsFor(r, sum, level, cc),
    hint: 'Add the two amounts.',
  };
}

// ---- sub-mode 3: missing addend ----
export function missing(r, age, profile, level, cc) {
  const { a, b, sum } = operands(r, level);
  return {
    kind: 'add',
    prompt: 'Find the missing number.',
    speak: word(a) + ' plus what equals ' + word(sum) + '?',
    a, b,
    answer: b,
    options: optsFor(r, b, level, cc),
    hint: 'Subtract the known addend from the total.',
    show: a.toLocaleString('en-US') + ' + ? = ' + sum.toLocaleString('en-US'),
  };
}

// ---- combined generator ----
export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['column','word','missing']);
  if (mode === 'column') return column(r, age, profile, level, cc);
  if (mode === 'word') return word_(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}