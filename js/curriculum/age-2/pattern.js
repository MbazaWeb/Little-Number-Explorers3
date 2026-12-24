// Age 2 — Nursery (early) — Very simple AB patterns.
import { pick, shuffle } from '../shared.js';

export const meta = { id:'pattern', label:'Patterns', icon:'🎨' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠'];

export function next(r, age, profile, level, cc) {
  const icons = shuffle(r, ITEMS).slice(0, 3);
  const unit = [icons[0], icons[1]];
  // Only 2 repetitions + first element → very short: 🍎 🍓 🍎 ? → 🍓
  const shown = [...unit, unit[0]];
  const answer = unit[1];
  const wrongs = shuffle(r, icons.filter(x => x !== answer)).slice(0, 2);
  return {
    kind: 'pattern',
    prompt: 'What comes next?',
    speak: 'What comes next in the pattern?',
    show: shown.join('  ') + '  ?',
    seq: shown,
    answer,
    options: shuffle(r, [answer, ...wrongs]),
    hint: 'Say the pattern aloud. Watch how the pictures repeat.',
  };
}

export function generate(r, age, profile, level, cc) {
  return next(r, age, profile, level, cc);
}