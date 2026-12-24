// Age 12 — Standard VII — Ratios, sharing, missing terms, direct proportion.
import { rand, pick, shuffle, gcd, word } from '../shared.js';

export const meta = { id:'ratios', label:'Ratios', icon:'⚖️' };

// ---- sub-mode 1: simplify a : b ----
export function simplify(r, age, profile, level, cc) {
  // Pick a target reduced ratio (a, b), then scale it by a factor g
  let a, b;
  do { a = rand(r, 2, 12); b = rand(r, 2, 12); } while (gcd(a, b) !== 1 || a === b);
  const g = rand(r, 2, Math.max(3, Math.min(12, 2 + Math.floor(level / 2))));
  const A = a * g, B = b * g;
  const answer = a + ' : ' + b;
  // Wrong answers: don't simplify fully, or swap/scale wrong
  const wrongs = new Set();
  [[A, B], [A + g, B + g], [a + 1, b], [a, b + 1], [A * 2, B * 2]].forEach(([x, y]) => {
    const s = x + ' : ' + y;
    if (s !== answer) wrongs.add(s);
  });
  // Ensure at least 3 wrongs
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

// ---- sub-mode 2: share a total in a given ratio ----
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

// ---- sub-mode 3: missing term in a proportion ----
export function missing(r, age, profile, level, cc) {
  let a, b;
  do { a = rand(r, 1, 9); b = rand(r, 1, 9); } while (a === b);
  const g = rand(r, 2, Math.max(3, Math.min(12, 2 + Math.floor(level / 2))));
  // a : b = ? : (b*g)   OR   a : b = (a*g) : ?
  const askFirst = r() < 0.5;
  const A = a * g, B = b * g;
  if (askFirst) {
    // a : b = ? : B  →  answer = A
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
  // a : b = A : ?  →  answer = B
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

// ---- sub-mode 4: direct proportion (cost, distance, etc.) ----
export function proportion(r, age, profile, level, cc) {
  const [item, unit] = pick(r, [
    ['pens','shillings'],
    ['notebooks','shillings'],
    ['kg of rice','shillings'],
    ['litres of milk','shillings'],
    ['tickets','shillings'],
    ['metres of cloth','shillings'],
  ]);
  const a = rand(r, 2, 9);
  const costA = a * rand(r, 5, 20);
  const b = rand(r, 2, 12);
  const perUnit = costA / a;
  const answer = perUnit * b;
  const wrongs = new Set([costA + perUnit, costA - perUnit, answer + perUnit, answer - perUnit, answer * 2, b * b].filter(v => v > 0 && v !== answer));
  return {
    kind: 'ratios',
    prompt: 'Solve the proportion.',
    speak: 'If ' + a + ' ' + item + ' cost ' + word(costA) + ' ' + unit + ', how much do ' + b + ' ' + item + ' cost?',
    show: a + ' ' + item + ' = ' + costA + ' ' + unit + '.  ' + b + ' ' + item + ' = ?',
    answer,
    options: shuffle(r, [answer, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'Find the cost of one ' + item + ', then multiply by ' + b + '.',
  };
}

// ---- combined generator ----
export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['simplify','share','missing','proportion']);
  if (mode === 'simplify') return simplify(r, age, profile, level, cc);
  if (mode === 'share') return share(r, age, profile, level, cc);
  if (mode === 'missing') return missing(r, age, profile, level, cc);
  return proportion(r, age, profile, level, cc);
}