// Age 3 — Nursery — Simple number sequences and ordering (1–5).
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'order', label:'Order and sequence', icon:'🚂' };

export function sequence(r, age, profile, level, cc) {
  // Only step-1 sequences with answer ≤ 5
  const start = 1;   // 1, 2, 3, 4, ? → 5
  const seq = [start, start + 1, start + 2, start + 3];
  const ans = start + 4;   // 5
  const wrongs = [1, 2, 3, 4].filter(v => v !== ans);
  return {
    kind: 'order',
    prompt: 'What number comes next?',
    speak: 'What number comes next: ' + seq.map(word).join(', ') + '?',
    show: seq.join(', ') + ', ?',
    answer: ans,
    options: shuffle(r, [ans, ...shuffle(r, wrongs).slice(0, cc - 1)]),
    hint: 'Count on from the last number.',
  };
}

export function order(r, age, profile, level, cc) {
  // 3 numbers from 1–5
  const used = new Set();
  while (used.size < 3) used.add(rand(r, 1, 5));
  const nums = [...used];
  const sorted = [...nums].sort((a, b) => a - b);
  const answer = sorted.join(' < ');
  const wrongs = new Set();
  for (let k = 0; k < 20 && wrongs.size < cc - 1; k++) {
    const cand = shuffle(r, nums);
    const str = cand.join(' < ');
    if (str !== answer) wrongs.add(str);
  }
  return {
    kind: 'order',
    prompt: 'Order these numbers from smallest to largest.',
    speak: 'Order these numbers from smallest to largest: ' + nums.map(word).join(', ') + '.',
    show: nums.join('   '),
    answer,
    options: shuffle(r, [answer, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'Compare the numbers one at a time.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['sequence','order']);
  if (m === 'sequence') return sequence(r, age, profile, level, cc);
  return order(r, age, profile, level, cc);
}