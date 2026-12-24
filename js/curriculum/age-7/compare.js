// Age 7 — Standard II — Compare numbers using =, <, >.
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'compare', label:'Compare', icon:'⚖️' };

function rangeFor(level) {
  if (level <= 5) return [100, 400];
  if (level <= 10) return [400, 700];
  return [700, 1000];
}

export function compare(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  let a = rand(r, lo, hi), b = rand(r, lo, hi);
  while (b === a) b = rand(r, lo, hi);
  const askGreater = r() < 0.5;
  const answer = askGreater ? Math.max(a, b) : Math.min(a, b);
  const wrong = askGreater ? Math.min(a, b) : Math.max(a, b);
  return {
    kind: 'numberCompare',
    prompt: 'Which number is the ' + (askGreater ? 'greater' : 'smaller') + '?',
    speak: 'Which number is ' + (askGreater ? 'greater' : 'smaller') + ': ' + word(a) + ' or ' + word(b) + '?',
    show: a + '  or  ' + b,
    answer,
    options: shuffle(r, [answer, wrong]),
    hint: 'Compare the hundreds digit first, then the tens, then the ones.',
  };
}

export function symbol(r, age, profile, level, cc) {
  const [lo, hi] = rangeFor(level);
  let a = rand(r, lo, hi), b = rand(r, lo, hi);
  if (r() < 0.2) b = a;
  const answer = a < b ? '<' : a > b ? '>' : '=';
  return {
    kind: 'numberCompare',
    prompt: 'Which sign makes this true?',
    speak: 'Is ' + word(a) + ' less than, greater than, or equal to ' + word(b) + '?',
    show: a + '  ?  ' + b,
    answer,
    options: shuffle(r, ['<', '=', '>']),
    hint: 'The open end of < or > points to the bigger number.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['compare','symbol']);
  if (m === 'compare') return compare(r, age, profile, level, cc);
  return symbol(r, age, profile, level, cc);
}