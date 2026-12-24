// Age 10 — Standard V — Percentages (convert to fraction/decimal, percentage of a number).
import { rand, pick, shuffle, gcd, word, optionNums } from '../shared.js';

export const meta = { id:'percentages', label:'Percentages', icon:'%' };

// "Friendly" percentages that produce exact results
const FRIENDLY = [5, 10, 15, 20, 25, 50, 75, 100];
const FRACTION_PAIRS = [[1,2],[1,4],[3,4],[1,5],[2,5],[3,5],[1,10],[3,10],[1,20],[7,20]];

function fmtPercent(num, den) {
  const pct = (num / den) * 100;
  return Number.isInteger(pct) ? String(pct) + '%' : pct.toFixed(2) + '%';
}

function optsForPercent(r, ans, cc) {
  const num = parseFloat(ans);
  const wrongs = [num + 5, num - 5, num + 10, num + 20, num + 1, num - 1].filter(v => v > 0 && v !== num);
  return shuffle(r, [ans, ...shuffle(r, wrongs).slice(0, cc - 1).map(v => v + '%')]);
}

// Convert 25% → 1/4
export function toFraction(r, age, profile, level, cc) {
  const pct = pick(r, FRIENDLY);
  const num = pct, den = 100;
  const g = gcd(num, den);
  const N = num / g, D = den / g;
  const answer = D === 1 ? String(N) : N + '/' + D;
  // Distractors: wrong simplifications, unreduced, wrong denominator
  const wrongs = new Set([
    num + '/' + den,
    (num) + '/' + (den + 1),
    (N + 1) + '/' + D,
    N + '/' + (D + 1),
    (N + 1) + '/' + (D + 1),
    pct + '/1000'
  ].filter(s => s !== answer && s !== '0'));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return {
    kind: 'percentages',
    prompt: 'Write ' + pct + '% as a fraction in its lowest terms.',
    speak: 'Write ' + word(pct) + ' percent as a fraction in lowest terms.',
    show: pct + '% = ?',
    answer,
    options: shuffle(r, [answer, ...pool]),
    hint: 'Write the percentage over 100, then simplify.',
  };
}

// Convert 25% → 0.25
export function toDecimal(r, age, profile, level, cc) {
  const pct = pick(r, FRIENDLY);
  const answer = String(pct / 100);
  const wrongs = [pct / 10, pct, pct * 100, pct / 1000, pct / 100 + 0.5].map(v => String(v)).filter(s => s !== answer);
  const pool = shuffle(r, [...new Set(wrongs)]).slice(0, cc - 1);
  return {
    kind: 'percentages',
    prompt: 'Write ' + pct + '% as a decimal.',
    speak: 'Write ' + word(pct) + ' percent as a decimal.',
    show: pct + '% = ?',
    answer,
    options: shuffle(r, [answer, ...pool]),
    hint: 'Divide the percentage by 100.',
  };
}

// Convert 3/4 → 75%
export function fromFraction(r, age, profile, level, cc) {
  const [a, b] = pick(r, FRACTION_PAIRS);
  const pct = Math.round((a / b) * 100);
  const answer = pct + '%';
  const wrongs = [pct / 10, pct / 100, pct * 10].map(v => v + '%').filter(s => s !== answer);
  const pool = shuffle(r, [...new Set(wrongs)]).slice(0, cc - 1);
  return {
    kind: 'percentages',
    prompt: 'Write the fraction as a percentage.',
    speak: 'Write ' + a + ' over ' + b + ' as a percentage.',
    show: a + '/' + b + ' = ?',
    answer,
    options: shuffle(r, [answer, ...pool]),
    hint: 'Multiply by 100: (numerator ÷ denominator) × 100.',
  };
}

// "What is 20% of 60?" → 12
export function ofNumber(r, age, profile, level, cc) {
  const pct = pick(r, [5, 10, 20, 25, 50]);
  // Pick a multiple of 100 / pct so answer is integer
  const base = Math.round(100 / pct) * rand(r, 2, 10);
  const ans = (pct / 100) * base;
  const wrongs = new Set([ans + base/10, ans - base/10, ans + 1, ans - 1, ans + pct, base - ans].filter(v => v > 0 && v !== ans));
  return {
    kind: 'percentages',
    prompt: 'Find ' + pct + '% of ' + base + '.',
    speak: 'What is ' + word(pct) + ' percent of ' + word(base) + '?',
    show: pct + '% of ' + base + ' = ?',
    answer: ans,
    options: shuffle(r, [ans, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'Convert the percentage to a fraction (e.g. 20% = 1/5) and multiply.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['toFraction','toDecimal','fromFraction','ofNumber']);
  if (m === 'toFraction') return toFraction(r, age, profile, level, cc);
  if (m === 'toDecimal') return toDecimal(r, age, profile, level, cc);
  if (m === 'fromFraction') return fromFraction(r, age, profile, level, cc);
  return ofNumber(r, age, profile, level, cc);
}