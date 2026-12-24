// Age 11 — Standard VI — Ratios (simplify, share, missing term).
import { rand, pick, shuffle, gcd, word } from '../shared.js';

export const meta = { id:'ratios', label:'Ratios', icon:'⚖️' };

export function simplify(r, age, profile, level, cc) {
  let a, b;
  do { a = rand(r, 2, 12); b = rand(r, 2, 12); } while (gcd(a, b) !== 1 || a === b);
  const g = rand(r, 2, Math.max(3, Math.min(12, 2 + Math.floor(level / 2))));
  const A = a * g, B = b * g;
  const answer = a + ' : ' + b;
  const wrongs = new Set();
  [[A, B], [A + g, B + g], [a + 1, b], [a, b + 1], [A * 2, B * 2]].forEach(([x, y]) => {
    const s = x + ' : ' + y;
    if (s !== answer) wrongs.add(s);
  });
  let pool = [...wrongs];
  while (pool.length < cc - 1) {
    const x = rand(r, 1, 20), y = rand(r, 1, 20);
    const s = x + ' : ' + y;
    if (s !== answer && !pool.includes(s)) pool.push(s);
  }
  return {
    kind: 'ratios',
    prompt: 'Simplify the ratio ' + A + ' : ' + B,
    speak: 'Simplify the ratio ' + A + ' to ' + B + '.',
    show: A + ' : ' + B,
    answer,
    options: shuffle(r, [answer, ...shuffle(r, pool).slice(0, cc - 1)]),
    hint: 'Divide both parts of the ratio by their highest common factor.',
  };
}

export function share(r, age, profile, level, cc) {
  let a, b;
  do { a = rand(r, 1, 8); b = rand(r, 1, 8); } while (a === b || gcd(a, b) !== 1);
  const unit = rand(r, 2, Math.max(3, Math.min(20, 3 + Math.floor(level / 2))));
  const total = (a + b) * unit;
  const small = Math.min(a, b);
  const ans = small * unit;
  const wrongs = new Set([a * unit, b * unit, total - ans, ans + unit, ans - unit].filter(v => v > 0 && v !== ans));
  return {
    kind: 'ratios',
    prompt: 'Share ' + total + ' in the ratio ' + a + ' : ' + b + '. What is the smaller share?',
    speak: 'Share ' + word(total) + ' in the ratio ' + a + ' to ' + b + '. What is the smaller share?',
    show: total + '  in ratio  ' + a + ' : ' + b,
    answer: ans,
    options: shuffle(r, [ans, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'Add the ratio parts. Divide the total by the sum to get one part. Multiply by the smaller ratio part.',
  };
}

export function missing(r, age, profile, level, cc) {
  let a, b;
  do { a = rand(r, 1, 9); b = rand(r, 1, 9); } while (a === b);
  const g = rand(r, 2, Math.max(3, Math.min(12, 2 + Math.floor(level / 2))));
  const A = a * g, B = b * g;
  const askFirst = r() < 0.5;
  if (askFirst) {
    const wrongs = new Set([a, b, A + g, A - g, g, B].filter(v => v > 0 && v !== A));
    return {
      kind: 'ratios',
      prompt: 'Find the missing term in the ratio.',
      speak: 'Find the missing term. ' + a + ' to ' + b + ' equals what to ' + B + '?',
      show: a + ' : ' + b + ' = ? : ' + B,
      answer: A,
      options: shuffle(r, [A, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
      hint: 'Find the number that multiplies both parts of the ratio.',
    };
  }
  const wrongs = new Set([a, b, B + g, B - g, g, A].filter(v => v > 0 && v !== B));
  return {
    kind: 'ratios',
    prompt: 'Find the missing term in the ratio.',
    speak: 'Find the missing term. ' + a + ' to ' + b + ' equals ' + A + ' to what?',
    show: a + ' : ' + b + ' = ' + A + ' : ?',
    answer: B,
    options: shuffle(r, [B, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'Find the number that multiplies both parts of the ratio.',
  };
}

export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['simplify','share','missing']);
  if (mode === 'simplify') return simplify(r, age, profile, level, cc);
  if (mode === 'share') return share(r, age, profile, level, cc);
  return missing(r, age, profile, level, cc);
}