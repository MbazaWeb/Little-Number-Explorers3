// Age 5 — Pre-primary — Counting objects 1–10 (and small sequences).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'count', label:'Counting', icon:'🌱' };

function rangeFor(level) {
  // L1–L5: 1–5; L6–L10: 1–8; L11–L20: 1–10
  if (level <= 5) return 1 + Math.ceil(level / 5) + 1;  // 1-2 .. up to 5
  if (level <= 10) return 8;
  return 10;
}

// ---- sub-mode 1: how many objects? ----
const ITEMS = ['🍎','🍓','⭐','🐥','🍊','🐝','🌸','🐠','🍉','🌷','🐶','🐱'];

export function objects(r, age, profile, level, cc) {
  const hi = level <= 5 ? 5 : level <= 10 ? 8 : 10;
  const n = rand(r, 1, hi);
  const item = pick(r, ITEMS);
  const display = Array.from({ length: n }, () => item).join('  ');
  return {
    kind: 'count',
    prompt: 'How many ' + item + '?',
    speak: 'How many pictures do you see? Count them, then choose a number.',
    show: display,
    item, n, answer: n,
    options: optionNums(r, n, hi, cc, 0),
    hint: 'Count each picture one at a time. Say the number out loud as you count.',
  };
}

// ---- sub-mode 2: what comes next? (1..20 sequences) ----
export function next(r, age, profile, level, cc) {
  const hi = level <= 5 ? 10 : level <= 10 ? 15 : 20;
  const start = rand(r, 1, Math.max(1, hi - 4));
  const seq = [0,1,2,3].map(i => start + i);
  const ans = start + 4;
  const wrongs = new Set([ans + 1, ans - 1, ans + 2, Math.max(1, ans - 2)].filter(v => v > 0 && v !== ans));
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