// Age 4 — Nursery — Simple AB patterns only.
import { pick, shuffle } from '../shared.js';

export const meta = { id:'pattern', label:'Patterns', icon:'🎨' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷'];

export function next(r, age, profile, level, cc) {
  // AB pattern only for age 4
  const icons = shuffle(r, ITEMS).slice(0, 3);
  const unit = [icons[0], icons[1]];
  // Show 3 full repetitions + first element → ask what's next
  const shown = [...unit, ...unit, ...unit, unit[0]];
  const answer = unit[1];
  const wrongs = shuffle(r, icons.filter(x => x !== answer)).slice(0, cc - 1);
  const extra = pick(r, ITEMS.filter(x => !icons.includes(x)));
  const allWrongs = [...new Set([...wrongs, extra])].slice(0, cc - 1);
  return {
    kind: 'pattern',
    prompt: 'What comes next in the pattern?',
    speak: 'What comes next in the pattern?',
    show: shown.join('  ') + '  ?',
    seq: shown,
    answer,
    options: shuffle(r, [answer, ...allWrongs]),
    hint: 'Say the pattern aloud. Watch how the pictures repeat.',
  };
}

export function generate(r, age, profile, level, cc) {
  return next(r, age, profile, level, cc);
}