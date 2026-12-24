// Age 7 — Standard II — Number sequences and ordering.
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'order', label:'Order and sequence', icon:'🚂' };

function rangeFor(level) {
  if (level <= 5) return [100, 400];
  if (level <= 10) return [400, 700];
  return [700, 1000];
}

// What comes next?
export function sequence(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  const allSteps = [1, 2, 5, 10, 25, 50, 100];
  const steps = allSteps.filter(s => s * 5 <= hi - lo);
  const step = pick(r, steps.length ? steps : [1]);
  const maxStart = Math.max(lo, hi - 5 * step);
  const startRangeMax = Math.max(1, Math.floor((maxStart - lo) / step) || 1);
  const start = lo + step * rand(r, 0, startRangeMax);
  const seq = [0,1,2,3,4].map(i => start + i * step);
  const ans = start + 5 * step;
  const wrongs = new Set([ans + step, ans - step, ans + rand(r, 1, 3), Math.max(0, ans - rand(r, 1, 3))].filter(v => v !== ans && v >= 0));
  return {
    kind: 'order',
    prompt: 'What number comes next?',
    speak: 'What number comes next in the sequence: ' + seq.map(word).join(', ') + '?',
    show: seq.join(', ') + ', ?',
    answer: ans,
    options: shuffle(r, [ans, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'Find the difference between consecutive numbers.',
  };
}

export function missing(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  const allSteps = [1, 2, 5, 10, 25, 50, 100];
  const steps = allSteps.filter(s => s * 5 <= hi - lo);
  const step = pick(r, steps.length ? steps : [1]);
  const maxStart = Math.max(lo, hi - 5 * step);
  const startRangeMax = Math.max(1, Math.floor((maxStart - lo) / step) || 1);
  const start = lo + step * rand(r, 0, startRangeMax);
  const seq = [0,1,2,3,4].map(i => start + i * step);
  const pos = rand(r, 1, 3);
  const ans = seq[pos];
  const wrongs = new Set([ans + step, ans - step, ans + rand(r, 1, 3) * step, Math.max(1, ans - rand(r, 1, 3) * step)].filter(v => v > 0 && v !== ans));
  const shown = seq.map((v,i) => i === pos ? '?' : v).join(', ');
  return {
    kind: 'order',
    prompt: 'Find the missing number in the sequence.',
    speak: 'What is the missing number in the sequence?',
    show: shown,
    answer: ans,
    options: shuffle(r, [ans, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'Find the step between adjacent numbers, then count on.',
  };
}

export function order(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  const n = level >= 11 ? 4 : 3;
  const used = new Set();
  while (used.size < n) used.add(rand(r, lo, hi));
  const nums = [...used];
  const asc = r() < 0.5;
  const sorted = [...nums].sort((a, b) => asc ? a - b : b - a);
  const sep = asc ? ' < ' : ' > ';
  const answer = sorted.join(sep);
  const wrongs = new Set();
  for (let k = 0; k < 20 && wrongs.size < cc - 1; k++) {
    const cand = shuffle(r, nums);
    const str = cand.join(sep);
    if (str !== answer) wrongs.add(str);
  }
  return {
    kind: 'order',
    prompt: asc ? 'Order these numbers from smallest to largest.' : 'Order these numbers from largest to smallest.',
    speak: asc ? 'Order these numbers from smallest to largest: ' + nums.map(word).join(', ') + '.' : 'Order these numbers from largest to smallest: ' + nums.map(word).join(', ') + '.',
    show: nums.join('   '),
    answer,
    options: shuffle(r, [answer, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'Compare the hundreds digit first, then tens, then ones.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['sequence','missing','order']);
  if (m === 'sequence') return sequence(r, age, profile, level, cc);
  if (m === 'missing') return missing(r, age, profile, level, cc);
  return order(r, age, profile, level, cc);
}