// Age 2 — Nursery (early) — Counting objects 1–3.
import { rand, pick, shuffle } from '../shared.js';

export const meta = { id:'count', label:'Counting', icon:'🌱' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠'];

function opts3(r, n) {
  const set = new Set([n]);
  while (set.size < 3) set.add(rand(r, 1, 3));
  return shuffle(r, [...set]);
}

export function objects(r, age, profile, level, cc) {
  const n = rand(r, 1, 3);
  const item = pick(r, ITEMS);
  const display = Array.from({ length: n }, () => item).join('  ');
  return {
    kind: 'count',
    prompt: 'How many ' + item + '?',
    speak: 'How many pictures do you see?',
    show: display,
    item, n, answer: n,
    options: opts3(r, n),
    hint: 'Count each picture one at a time. Say the number out loud.',
  };
}

export function next(r, age, profile, level, cc) {
  // 1, 2, ? → 3
  return {
    kind: 'order',
    prompt: 'What number comes next?',
    speak: 'What number comes next: one, two?',
    seq: [1, 2, null],
    show: '1, 2, ?',
    answer: 3,
    options: opts3(r, 3),
    hint: 'Count on: one, two, three.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['objects','next']);
  if (m === 'objects') return objects(r, age, profile, level, cc);
  return next(r, age, profile, level, cc);
}