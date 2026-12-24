// Age 12 — Standard VII — Ordering, sequences, and comparison of big numbers.
import { rand, pick, shuffle, optionNums, word, difficulty } from '../shared.js';

export const meta = { id:'order', label:'Order and sequence', icon:'🚂' };

function stepFor(r, level) {
  // Big-number sequences: step grows with level
  const bases = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000, 2500000, 5000000, 10000000, 25000000];
  return pick(r, [bases[Math.min(level - 1, bases.length - 1)], bases[Math.max(0, level - 2)], Math.max(10, Math.round(bases[level - 1] / 2))]);
}

// ---- sub-mode: what comes next? ----
export function sequence(r, age, profile, level, cc) {
  const d = difficulty(age, level);
  const step = stepFor(r, level);
  const start = step * rand(r, 2, Math.max(3, Math.min(50, 5 + level)));
  const seq = [0,1,2,3,4].map(i => start + i * step);
  const ans = start + 5 * step;
  const shown = seq.join(', ') + ', ?';
  const distractors = [ans + step, ans - step, ans + rand(r, 1, 3), ans - rand(r, 1, 3)].filter(v => v > 0 && v !== ans);
  const opts = shuffle(r, [ans, ...shuffle(r, distractors).slice(0, cc - 1)]);
  return {
    kind: 'order',
    prompt: 'What number comes next?',
    speak: 'What number comes next? ' + seq.map(word).join(', ') + '.',
    seq: [...seq, null],
    answer: ans,
    options: opts,
    hint: 'Find the difference between consecutive terms, then add it again.',
    show: shown,
  };
}

// ---- sub-mode: missing term ----
export function missing(r, age, profile, level, cc) {
  const step = stepFor(r, level);
  const start = step * rand(r, 2, Math.max(3, Math.min(50, 5 + level)));
  const seq = [0,1,2,3,4].map(i => start + i * step);
  const pos = rand(r, 1, 3);
  const ans = seq[pos];
  const shown = seq.map((v,i) => i === pos ? '?' : v).join(', ');
  const near = [...new Set([ans + step, ans - step, ans + rand(r,1,3) * step, ans - rand(r,1,3) * step, ans + 2 * step, ans + 3 * step])].filter(v => v > 0 && v !== ans);
  const opts = shuffle(r, [ans, ...shuffle(r, near).slice(0, cc - 1)]);
  return {
    kind: 'order',
    prompt: 'Find the missing number in the sequence',
    speak: 'What is the missing number in the sequence?',
    seq: seq.map((v,i) => i === pos ? null : v),
    answer: ans,
    options: opts,
    hint: 'Find the step between adjacent terms, then count on.',
    show: shown,
  };
}

// ---- sub-mode: ascending / descending ----
function ordering(r, age, profile, level, cc, direction) {
  const d = difficulty(age, level);
  const top = Math.max(1000, Math.round(d.maxNum / 10));
  const used = new Set();
  while (used.size < 4) used.add(rand(r, 1, top));
  const nums = [...used];
  const sorted = [...nums].sort((x, y) => direction === 'asc' ? x - y : y - x);
  const sep = direction === 'asc' ? ' < ' : ' > ';
  const answer = sorted.join(sep);
  // Distractors: wrong orderings
  const wrongs = new Set();
  for (let k = 0; k < 20 && wrongs.size < cc - 1; k++) {
    const cand = shuffle(r, nums).map(n => n);
    const candSorted = direction === 'asc'
      ? [...cand].sort((x, y) => x - y)
      : [...cand].sort((x, y) => y - x);
    const candStr = cand.join(sep);
    if (candStr !== answer) wrongs.add(candStr);
  }
  const opts = shuffle(r, [answer, ...wrongs].slice(0, cc));
  return {
    kind: 'order',
    prompt: direction === 'asc' ? 'Order these numbers from smallest to largest.' : 'Order these numbers from largest to smallest.',
    speak: direction === 'asc' ? 'Order these numbers from smallest to largest: ' + nums.map(word).join(', ') + '.' : 'Order these numbers from largest to smallest: ' + nums.map(word).join(', ') + '.',
    seq: nums,
    answer,
    options: opts,
    hint: 'Compare the most significant digit first, then the next, and so on.',
    show: nums.join('   '),
  };
}

export function ascending(r, age, profile, level, cc) { return ordering(r, age, profile, level, cc, 'asc'); }
export function descending(r, age, profile, level, cc) { return ordering(r, age, profile, level, cc, 'desc'); }

// ---- combined generator ----
export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['sequence','missing','ascending','descending']);
  if (mode === 'sequence')   return sequence(r, age, profile, level, cc);
  if (mode === 'missing')    return missing(r, age, profile, level, cc);
  if (mode === 'ascending')  return ascending(r, age, profile, level, cc);
  return descending(r, age, profile, level, cc);
}