// Age 4 — Nursery — Counting objects 1–10 (and small sequences).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'count', label:'Counting', icon:'🌱' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷'];

// Strict 1–10
export function objects(r, age, profile, level, cc) {
  const n = rand(r, 1, 10);
  const item = pick(r, ITEMS);
  const display = Array.from({ length: n }, () => item).join('  ');
  return {
    kind: 'count',
    prompt: 'How many ' + item + '?',
    speak: 'How many pictures do you see? Count them, then choose a number.',
    show: display,
    item, n, answer: n,
    options: optionNums(r, n, 10, cc, 1),
    hint: 'Count each picture one at a time. Say the number out loud as you count.',
  };
}

// Simple sequences: 1, 2, 3, ? — small step-1 only
export function next(r, age, profile, level, cc) {
  const start = rand(r, 1, 6);
  const seq = [0,1,2,3].map(i => start + i);
  const ans = start + 4;
  if (ans > 10) return next(r, age, profile, level, cc);
  const wrongs = new Set([ans + 1, ans - 1, ans + 2, ans - 2].filter(v => v >= 1 && v <= 10 && v !== ans));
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