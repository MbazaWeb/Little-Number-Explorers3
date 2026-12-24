// Age 10 — Standard V — Circles (circumference, area, diameter) using π = 3.14.
import { rand, pick, shuffle, fmt2, word } from '../shared.js';

export const meta = { id:'circles', label:'Circles', icon:'⭕' };

const PI = 3.14;

// hundredths helper — answers are kept in hundredths internally
function fmt(hundredths) { return fmt2(hundredths); }

// Round hundredths, format to 2dp
function optsFor(r, ans, cc) {
  // Build a set of distinct wrong values from multiple step sizes
  const wrongs = new Set();
  const steps = [1, 2, 3, 5, 10, 20, 50, 100];   // in hundredths
  for (const s of steps) {
    for (const v of [ans + s, ans - s]) {
      if (v > 0 && v !== ans) wrongs.add(v);
    }
  }
  let pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  // Safety: keep adding values until we have cc-1 wrongs
  let extra = 100;
  while (pool.length < cc - 1) {
    const v = ans + extra;
    if (v !== ans) pool.push(v);
    extra += 100;
  }
  // Ensure uniqueness after string formatting (hundredths → '12.34')
  const seen = new Set([fmt(ans)]);
  const uniqPool = [];
  for (const v of pool) {
    const s = fmt(v);
    if (!seen.has(s)) { seen.add(s); uniqPool.push(v); }
  }
  let bump = 500;
  while (uniqPool.length < cc - 1) {
    const v = ans + bump;
    const s = fmt(v);
    if (!seen.has(s)) { seen.add(s); uniqPool.push(v); }
    bump += 500;
  }
  return shuffle(r, [ans, ...uniqPool]).map(fmt);
}

// C = π × d = 2π × r
export function circumference(r, age, profile, level, cc) {
  const useDiameter = r() < 0.5;
  const n = rand(r, 2, 10 + level);
  if (useDiameter) {
    const d = n;
    const cHundredths = 314 * d;   // π × d, in hundredths
    return {
      kind: 'circumference',
      prompt: 'Find the circumference of the circle (π = 3.14).',
      speak: 'A circle has diameter ' + word(d) + ' centimetres. What is its circumference? Use pi equals three point one four.',
      show: 'diameter ' + d + ' cm,  π = 3.14',
      answer: fmt(cHundredths),
      options: optsFor(r, cHundredths, cc),
      hint: 'Circumference = π × diameter.',
    };
  }
  const rad = n;
  const cHundredths = 628 * rad;   // 2π × r, in hundredths
  return {
    kind: 'circumference',
    prompt: 'Find the circumference of the circle (π = 3.14).',
    speak: 'A circle has radius ' + word(rad) + ' centimetres. What is its circumference? Use pi equals three point one four.',
    show: 'radius ' + rad + ' cm,  π = 3.14',
    answer: fmt(cHundredths),
    options: optsFor(r, cHundredths, cc),
    hint: 'Circumference = 2 × π × radius.',
  };
}

// A = π × r² (if diameter given, first halve it)
export function area(r, age, profile, level, cc) {
  const useDiameter = r() < 0.4;
  const d = rand(r, 4, 12 + level * 2);
  const rad = useDiameter ? d / 2 : d;   // radius (may be .5 if d odd — avoid)
  // Use even diameters so rad is integer
  const evenD = useDiameter ? Math.ceil(d / 2) * 2 : null;
  const rActual = useDiameter ? evenD / 2 : d;
  const aHundredths = 314 * rActual * rActual;   // π × r², in hundredths
  const show = useDiameter
    ? 'diameter ' + evenD + ' cm,  π = 3.14'
    : 'radius ' + rActual + ' cm,  π = 3.14';
  const speak = useDiameter
    ? 'A circle has diameter ' + word(evenD) + ' centimetres. What is its area? Use pi equals three point one four.'
    : 'A circle has radius ' + word(rActual) + ' centimetres. What is its area? Use pi equals three point one four.';
  return {
    kind: 'area',
    prompt: 'Find the area of the circle (π = 3.14).',
    speak,
    show,
    answer: fmt(aHundredths),
    options: optsFor(r, aHundredths, cc),
    hint: useDiameter ? 'First halve the diameter to get the radius, then Area = π × r².' : 'Area = π × r².',
  };
}

// d = C ÷ π  (reverse)
export function diameter(r, age, profile, level, cc) {
  const d = rand(r, 2, 10 + Math.min(level, 15));
  const cHundredths = 314 * d;
  // answer is d itself (integer)
  const wrongs = [...new Set([d + 1, d - 1, d + 2, d * 2, d + 5].filter(v => v > 0 && v !== d))];
  return {
    kind: 'circles',
    prompt: 'Find the diameter of the circle (π = 3.14).',
    speak: 'A circle has circumference ' + fmt2(cHundredths) + ' centimetres. What is its diameter? Use pi equals three point one four.',
    show: 'circumference ' + fmt2(cHundredths) + ' cm,  π = 3.14',
    answer: String(d),
    options: shuffle(r, [String(d), ...shuffle(r, wrongs).slice(0, cc - 1).map(String)]),
    hint: 'Diameter = circumference ÷ π.',
  };
}

export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['circumference','area','diameter']);
  if (mode === 'circumference') return circumference(r, age, profile, level, cc);
  if (mode === 'area') return area(r, age, profile, level, cc);
  return diameter(r, age, profile, level, cc);
}