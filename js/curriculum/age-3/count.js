// Age 3 — Nursery — Counting objects 1–5 (and small sequences).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'count', label:'Counting', icon:'🌱' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷'];

export function objects(r, age, profile, level, cc) {
  const n = rand(r, 1, 5);
  const item = pick(r, ITEMS);
  const display = Array.from({ length: n }, () => item).join('  ');
  return {
    kind: 'count',
    prompt: 'How many ' + item + '?',
    speak: 'How many pictures do you see? Count them, then choose a number.',
    show: display,
    item, n, answer: n,
    options: optionNums(r, n, 5, cc, 1),
    hint: 'Count each picture one at a time. Say the number out loud as you count.',
  };
}

export function next(r, age, profile, level, cc) {
  // only step-1 sequences: 1,2,3,4,? or 2,3,4,5,?
  const start = rand(r, 1, 2);
  const seq = [0,1,2,3].map(i => start + i);
  const ans = start + 4;
  if (ans > 5) {
    // For start=2, ans=6 — not in 1–5 range. Shift start.
    return next(r, age, profile, level, cc);
  }
  const wrongs = new Set([ans + 1, ans - 1, ans + 2, ans - 2].filter(v => v >= 1 && v <= 5 && v !== ans));
  return {
    kind: 'count',
    prompt: 'What number comes next?',
    speak: 'What number comes next: ' + seq.map(word).join(', ') + '?',
    show: seq.join(', ') + ', ?',
    answer: ans,
    options: shuffle(r, [ans, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'Count on from the last number.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['objects','next']);
  if (m === 'objects') return objects(r, age, profile, level, cc);
  return next(r, age, profile, level, cc);
}