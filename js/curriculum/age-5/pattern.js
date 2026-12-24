// Age 5 — Pre-primary — Simple repeating patterns (AB, AAB, ABB, ABC).
import { rand, pick, shuffle } from '../shared.js';

export const meta = { id:'pattern', label:'Patterns', icon:'🎨' };

const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷'];

// Build a repeating pattern and ask "what comes next?"
export function next(r, age, profile, level, cc) {
  // Pattern type grows with level
  const patternTypes = level <= 5 ? ['AB'] : level <= 10 ? ['AB','AAB'] : level <= 15 ? ['AB','AAB','ABB','ABC'] : ['AAB','ABB','ABC'];
  const type = pick(r, patternTypes);
  const icons = shuffle(r, ITEMS).slice(0, 3);
  let unit;
  if (type === 'AB') unit = [icons[0], icons[1]];
  else if (type === 'AAB') unit = [icons[0], icons[0], icons[1]];
  else if (type === 'ABB') unit = [icons[0], icons[1], icons[1]];
  else unit = [icons[0], icons[1], icons[2]];

  // Show 2 full repetitions + first element of next → ask what's next
  const shown = [...unit, ...unit, unit[0]];
  const answer = unit[1];
  const wrongs = shuffle(r, icons.filter(x => x !== answer)).slice(0, cc - 1);
  // Add one distractor that isn't in the pattern at all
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