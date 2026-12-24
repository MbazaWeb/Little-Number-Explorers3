// Age 8 — Standard III — Compare numbers (=, <, >), number sequences, ordering.
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'compare', label:'Compare and sequence', icon:'⚖️' };

function rangeFor(level) {
  if (level <= 5) return [100, 999];
  if (level <= 10) return [1000, 9999];
  return [10000, 99999];
}

// Which is greater: a or b?
export function compare(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  let a = rand(r, lo, hi), b = rand(r, lo, hi);
  while (b === a) b = rand(r, lo, hi);
  const askGreater = r() < 0.5;
  const answer = askGreater ? Math.max(a, b) : Math.min(a, b);
  const wrong = askGreater ? Math.min(a, b) : Math.max(a, b);
  return {
    kind: 'numberCompare',
    prompt: 'Which number is the ' + (askGreater ? 'greater' : 'smaller') + '?',
    speak: 'Which number is ' + (askGreater ? 'greater' : 'smaller') + ': ' + word(a) + ' or ' + word(b) + '?',
    show: a.toLocaleString('en-US') + '  or  ' + b.toLocaleString('en-US'),
    answer: answer,
    options: shuffle(r, [answer, wrong]),
    hint: 'Compare the digits starting from the leftmost place.',
  };
}

// Which symbol makes the sentence true? (=, <, >)
export function symbol(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  let a = rand(r, lo, hi), b = rand(r, lo, hi);
  if (r() < 0.2) b = a;
  const answer = a < b ? '<' : a > b ? '>' : '=';
  return {
    kind: 'numberCompare',
    prompt: 'Which sign makes this true?',
    speak: 'Is ' + word(a) + ' less than, greater than, or equal to ' + word(b) + '?',
    show: a.toLocaleString('en-US') + '  ?  ' + b.toLocaleString('en-US'),
    answer: answer,
    options: shuffle(r, ['<', '=', '>']),
    hint: 'The open end of < or > points to the bigger number.',
  };
}

// What comes next in the sequence?
export function sequence(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  // Only allow steps that fit: step × 5 must fit inside (hi - lo)
  const allSteps = [1, 2, 5, 10, 25, 50, 100, 1000];
  const steps = allSteps.filter(s => s * 5 <= hi - lo);
  const step = pick(r, steps.length ? steps : [1]);
  // Choose a start so the 6-term sequence fits under hi
  const maxStart = Math.max(lo, hi - 5 * step);
  const startRangeMax = Math.max(1, Math.floor((maxStart - lo) / step) || 1);
  const start = lo + step * rand(r, 0, startRangeMax);
  const seq = [0,1,2,3,4].map(i => start + i * step);
  const ans = start + 5 * step;
  const wrongs = new Set([ans + step, ans - step, ans + rand(r, 1, 3), Math.max(0, ans - rand(r, 1, 3))].filter(v => v !== ans && v >= 0));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return {
    kind: 'order',
    prompt: 'What number comes next?',
    speak: 'What number comes next in the sequence: ' + seq.map(word).join(', ') + '?',
    show: seq.join(', ') + ', ?',
    answer: ans,
    options: shuffle(r, [ans, ...pool]),
    hint: 'Find the difference between consecutive terms.',
  };
}

// Order 3 or 4 numbers smallest → largest
export function order(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  const n = level >= 11 ? 4 : 3;
  const used = new Set();
  while (used.size < n) used.add(rand(r, lo, hi));
  const nums = [...used];
  const sorted = [...nums].sort((a, b) => a - b);
  const answer = sorted.join(' < ');
  const wrongs = new Set();
  for (let k = 0; k < 20 && wrongs.size < cc - 1; k++) {
    const cand = shuffle(r, nums);
    const str = cand.join(' < ');
    if (str !== answer) wrongs.add(str);
  }
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return {
    kind: 'order',
    prompt: 'Order these numbers from smallest to largest.',
    speak: 'Order these numbers from smallest to largest: ' + nums.map(word).join(', ') + '.',
    show: nums.join('   '),
    answer,
    options: shuffle(r, [answer, ...pool]),
    hint: 'Compare the leftmost digit first, then the next, and so on.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['compare','symbol','sequence','order']);
  if (m === 'compare') return compare(r, age, profile, level, cc);
  if (m === 'symbol') return symbol(r, age, profile, level, cc);
  if (m === 'sequence') return sequence(r, age, profile, level, cc);
  return order(r, age, profile, level, cc);
}