// Age 2 — Nursery (early) — Very simple sequence: 1, 2, ? → 3.
import { rand, shuffle, word } from '../shared.js';

export const meta = { id:'order', label:'Order and sequence', icon:'🚂' };

export function sequence(r, age, profile, level, cc) {
  const ans = 3;
  const wrongs = shuffle(r, [1, 2]).slice(0, 2);
  return {
    kind: 'order',
    prompt: 'What number comes next?',
    speak: 'What number comes next: one, two?',
    show: '1, 2, ?',
    answer: ans,
    options: shuffle(r, [ans, ...wrongs]),
    hint: 'Count on: one, two, three.',
  };
}

export function generate(r, age, profile, level, cc) {
  return sequence(r, age, profile, level, cc);
}