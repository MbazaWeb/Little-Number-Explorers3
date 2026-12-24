// Age 9 — Standard IV — Perimeter and area (rectangle, square, triangle).
import { rand, pick, shuffle, optionNums, word } from '../shared.js';

export const meta = { id:'area', label:'Perimeter and area', icon:'📐' };

function optsFor(r, ans, cc) {
  const step = Math.max(1, Math.round(Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(ans, 10))) - 2))));
  const wrongs = new Set();
  [ans + step, ans - step, ans + 10*step, ans - 10*step, ans + 1, ans - 1].filter(v => v > 0 && v !== ans).forEach(v => wrongs.add(v));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

export function rect(r, age, profile, level, cc) {
  const max = Math.max(8, Math.min(40, 8 + level * 2));
  const a = rand(r, 3, max), b = rand(r, 3, max);
  const askArea = r() < 0.5;
  const ans = askArea ? a * b : 2 * (a + b);
  const unit = askArea ? 'cm²' : 'cm';
  const prompt = askArea ? 'Find the area of the rectangle.' : 'Find the perimeter of the rectangle.';
  const speak = askArea
    ? 'A rectangle has length ' + word(a) + ' centimetres and width ' + word(b) + ' centimetres. What is its area?'
    : 'A rectangle has length ' + word(a) + ' centimetres and width ' + word(b) + ' centimetres. What is its perimeter?';
  return {
    kind: 'area',
    prompt,
    speak,
    show: 'length ' + a + ' cm, width ' + b + ' cm',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: askArea ? 'Area of a rectangle = length × width.' : 'Perimeter of a rectangle = 2 × (length + width).',
    unit,
  };
}

export function square(r, age, profile, level, cc) {
  const max = Math.max(8, Math.min(30, 5 + level * 1.5));
  const s = rand(r, 3, max);
  const askArea = r() < 0.5;
  const ans = askArea ? s * s : 4 * s;
  const prompt = askArea ? 'Find the area of the square.' : 'Find the perimeter of the square.';
  const speak = askArea
    ? 'A square has side ' + word(s) + ' centimetres. What is its area?'
    : 'A square has side ' + word(s) + ' centimetres. What is its perimeter?';
  return {
    kind: 'area',
    prompt,
    speak,
    show: 'side ' + s + ' cm',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: askArea ? 'Area of a square = side × side.' : 'Perimeter of a square = 4 × side.',
    unit: askArea ? 'cm²' : 'cm',
  };
}

export function triangle(r, age, profile, level, cc) {
  const max = Math.max(10, Math.min(30, 6 + level));
  const b = rand(r, 2, max);
  const h = 2 * rand(r, 1, Math.max(2, Math.min(15, 4 + Math.floor(level / 3))));
  const ans = b * h / 2;
  return {
    kind: 'area',
    prompt: 'Find the area of the triangle.',
    speak: 'A triangle has base ' + word(b) + ' centimetres and height ' + word(h) + ' centimetres. What is its area?',
    show: 'base ' + b + ' cm, height ' + h + ' cm',
    answer: ans,
    options: optsFor(r, ans, cc),
    hint: 'Area of a triangle = base × height ÷ 2.',
    unit: 'cm²',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['rect','square','triangle']);
  if (m === 'rect') return rect(r, age, profile, level, cc);
  if (m === 'square') return square(r, age, profile, level, cc);
  return triangle(r, age, profile, level, cc);
}