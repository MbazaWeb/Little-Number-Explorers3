// Age 12 — Standard VII — Division of whole numbers (with and without remainders).
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'divide', label:'Division', icon:'➗' };

// Generate divisor (2–3 digits) and quotient (2–4 digits). If remainder is allowed,
// dividend = divisor × quotient + remainder. Otherwise remainder = 0.
function operands(r, level, allowRemainder) {
  const t = Math.max(0, Math.min(1, (level - 1) / 19));
  const bDigits = Math.round(2 + t);   // divisor 2 -> 3 digits
  const qDigits = Math.round(2 + 2*t); // quotient 2 -> 4 digits
  const bLo = Math.pow(10, bDigits - 1), bHi = Math.pow(10, bDigits) - 1;
  const qLo = Math.pow(10, qDigits - 1), qHi = Math.pow(10, qDigits) - 1;
  const b = rand(r, bLo, bHi);
  const q = rand(r, qLo, qHi);
  const product = b * q;
  const remainder = allowRemainder ? rand(r, 1, b - 1) : 0;
  const dividend = product + remainder;
  return { a: dividend, b, q, remainder };
}

// Distractors for numeric answers (no remainder)
function optsForNum(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const candidates = new Set();
  [ans + step, ans - step, ans + 10*step, ans - 10*step, ans + 1, ans - 1]
    .filter(v => v > 0 && v !== ans).forEach(v => candidates.add(v));
  const pool = shuffle(r, [...candidates]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

// Distractors for "q r rem" string answers
function optsForRem(r, q, rem, cc) {
  const asStr = (q, r2) => q + ' r ' + r2;
  const answer = asStr(q, rem);
  const wrongs = new Set();
  const tries = [[q+1, rem], [q-1, rem], [q, rem+1], [q, rem-1], [q, rem+2], [q+2, rem]];
  for (const [nq, nr] of tries) {
    if (nq < 1 || nr < 0) continue;
    const s = asStr(nq, nr);
    if (s !== answer) wrongs.add(s);
  }
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [answer, ...pool]);
}

// ---- sub-mode 1: column division ----
export function column(r, age, profile, level, cc) {
  const allowRem = level >= 11;
  const { a, b, q, remainder } = operands(r, level, allowRem);
  if (remainder === 0) {
    return {
      kind: 'divide',
      prompt: 'Divide these numbers.',
      speak: word(a) + ' divided by ' + word(b) + '.',
      a, b,
      answer: q,
      options: optsForNum(r, q, cc),
      hint: 'Use long division: divide the first digits, bring down the next digit, repeat.',
      show: a.toLocaleString('en-US') + ' \u00f7 ' + b.toLocaleString('en-US') + ' = ?',
    };
  }
  return {
    kind: 'divide',
    prompt: 'Divide and give the quotient and remainder.',
    speak: word(a) + ' divided by ' + word(b) + '. Give the quotient and remainder.',
    a, b,
    answer: q + ' r ' + remainder,
    options: optsForRem(r, q, remainder, cc),
    hint: 'Find the largest multiple of the divisor that fits, then the remainder is what is left.',
    show: a.toLocaleString('en-US') + ' \u00f7 ' + b.toLocaleString('en-US') + ' = ?',
  };
}

// ---- sub-mode 2: word problem ----
export function word_(r, age, profile, level, cc) {
  const { a, b, q, remainder } = operands(r, level, false);
  const [item, group] = pick(r, [
    ['books','shelves'],
    ['mangoes','baskets'],
    ['pencils','students'],
    ['bottles','crates'],
    ['tiles','rows'],
    ['marbles','bags'],
  ]);
  return {
    kind: 'word',
    op: 'divide',
    prompt: 'Solve the story.',
    speak: word(a) + ' ' + item + ' are shared equally among ' + word(b) + ' ' + group + '. How many ' + item + ' are in each ' + group.replace(/s$/,'') + '?',
    story: a.toLocaleString('en-US') + ' ' + item + ' are shared equally among ' + b.toLocaleString('en-US') + ' ' + group + '. How many ' + item + ' are in each ' + group.replace(/s$/,'') + '?',
    a, b,
    answer: q,
    options: optsForNum(r, q, cc),
    hint: 'Divide the total by the number of groups.',
  };
}

// ---- sub-mode 3: missing dividend ----
export function missing(r, age, profile, level, cc) {
  const { a, b, q, remainder } = operands(r, level, false);
  return {
    kind: 'divide',
    prompt: 'Find the missing number.',
    speak: 'What number divided by ' + word(b) + ' equals ' + word(q) + '?',
    a, b,
    answer: a,
    options: optsForNum(r, a, cc),
    hint: 'Multiply the quotient by the divisor.',
    show: '? \u00f7 ' + b.toLocaleString('en-US') + ' = ' + q.toLocaleString('en-US'),
  };
}

// ---- combined generator ----
export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['column','word','missing']);
  if (mode === 'column') return column(r, age, profile, level, cc);
  if (mode === 'word') return word_(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}