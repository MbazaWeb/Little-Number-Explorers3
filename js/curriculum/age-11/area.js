// Age 11 — Standard VI — Area and volume (rectangle, square, triangle, circle; cube, cuboid, cylinder).
import { rand, pick, shuffle, optionNums, fmt2, numChoices } from '../shared.js';

export const meta = { id:'area', label:'Area and volume', icon:'📐' };

// Hundredths formatting (π·r² can give fractional results at 2dp)
function fmtArea(v) { return fmt2(v); }  // v is hundredths

// ---- 2D areas: whole-number answers ----
export function rect(r, age, profile, level, cc) {
  const max = Math.max(10, Math.min(80, 10 + level * 3));
  const a = rand(r, 3, max), b = rand(r, 3, max);
  const ans = a * b;
  return {
    kind: 'area',
    prompt: 'Find the area of the rectangle.',
    speak: 'A rectangle has length ' + a + ' centimetres and width ' + b + ' centimetres. What is its area?',
    show: 'length ' + a + ' cm, width ' + b + ' cm',
    answer: ans,
    options: optionNums(r, ans, Math.max(ans + 20, ans * 2), cc),
    hint: 'Area of a rectangle = length × width.',
  };
}

export function square(r, age, profile, level, cc) {
  const max = Math.max(10, Math.min(50, 5 + level * 2));
  const s = rand(r, 3, max);
  const ans = s * s;
  return {
    kind: 'area',
    prompt: 'Find the area of the square.',
    speak: 'A square has side ' + s + ' centimetres. What is its area?',
    show: 'side ' + s + ' cm',
    answer: ans,
    options: optionNums(r, ans, Math.max(ans + 20, ans * 2), cc),
    hint: 'Area of a square = side × side.',
  };
}

export function triangle(r, age, profile, level, cc) {
  const max = Math.max(10, Math.min(60, 8 + level * 2));
  const b = rand(r, 2, max);
  const h = 2 * rand(r, 1, Math.max(2, Math.min(20, 5 + Math.floor(level / 2)))); // h even so area is integer
  const ans = b * h / 2;
  return {
    kind: 'area',
    prompt: 'Find the area of the triangle.',
    speak: 'A triangle has base ' + b + ' centimetres and height ' + h + ' centimetres. What is its area?',
    show: 'base ' + b + ' cm, height ' + h + ' cm',
    answer: ans,
    options: optionNums(r, ans, Math.max(ans + 20, ans * 2), cc),
    hint: 'Area of a triangle = base × height ÷ 2.',
  };
}

// ---- circle area: π = 3.14, answer to 2 decimal places ----
export function circle(r, age, profile, level, cc) {
  const max = Math.max(8, Math.min(20, 5 + Math.floor(level / 2)));
  const rad = rand(r, 2, max);
  // Answer = 3.14 × rad² in hundredths = 314 × rad² ÷ 100 ... wait, 3.14*rad² = 3.14*r², so hundredths = 314*r²
  const hundredths = 314 * rad * rad;
  const answer = fmt2(hundredths);
  const wrongs = numChoices(r, hundredths, 100, fmt2);
  return {
    kind: 'area',
    prompt: 'Find the area of the circle (π = 3.14).',
    speak: 'A circle has radius ' + rad + ' centimetres. What is its area, using pi equals three point one four?',
    show: 'radius ' + rad + ' cm,  π = 3.14',
    answer,
    options: wrongs.options,
    hint: 'Area of a circle = π × r².',
  };
}

// ---- 3D volumes: whole numbers ----
export function cubeVol(r, age, profile, level, cc) {
  const max = Math.max(5, Math.min(15, 4 + Math.floor(level / 3)));
  const s = rand(r, 2, max);
  const ans = s * s * s;
  return {
    kind: 'area',
    prompt: 'Find the volume of the cube.',
    speak: 'A cube has edge ' + s + ' centimetres. What is its volume?',
    show: 'edge ' + s + ' cm',
    answer: ans,
    options: optionNums(r, ans, Math.max(ans + 50, ans * 2), cc),
    hint: 'Volume of a cube = edge × edge × edge.',
  };
}

export function cuboid(r, age, profile, level, cc) {
  const max = Math.max(8, Math.min(30, 5 + level));
  const a = rand(r, 2, max), b = rand(r, 2, max), h = rand(r, 2, max);
  const ans = a * b * h;
  return {
    kind: 'area',
    prompt: 'Find the volume of the cuboid (rectangular prism).',
    speak: 'A cuboid has length ' + a + ' centimetres, width ' + b + ' centimetres and height ' + h + ' centimetres. What is its volume?',
    show: 'length ' + a + ' cm, width ' + b + ' cm, height ' + h + ' cm',
    answer: ans,
    options: optionNums(r, ans, Math.max(ans + 50, ans * 2), cc),
    hint: 'Volume of a cuboid = length × width × height.',
  };
}

// ---- cylinder volume: π = 3.14, answer to 2 decimal places ----
export function cylinderVol(r, age, profile, level, cc) {
  const maxR = Math.max(4, Math.min(10, 3 + Math.floor(level / 4)));
  const rad = rand(r, 2, maxR);
  const h = rand(r, 2, Math.max(5, Math.min(15, 4 + Math.floor(level / 3))));
  // Volume = 3.14 × r² × h. In hundredths = 314 × r² × h.
  const hundredths = 314 * rad * rad * h;
  const answer = fmt2(hundredths);
  const wrongs = numChoices(r, hundredths, 100, fmt2);
  return {
    kind: 'area',
    prompt: 'Find the volume of the cylinder (π = 3.14).',
    speak: 'A cylinder has radius ' + rad + ' centimetres and height ' + h + ' centimetres. What is its volume, using pi equals three point one four?',
    show: 'radius ' + rad + ' cm, height ' + h + ' cm,  π = 3.14',
    answer,
    options: wrongs.options,
    hint: 'Volume of a cylinder = π × r² × h.',
  };
}

export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['rect','square','triangle','circle','cubeVol','cuboid','cylinderVol']);
  switch (mode) {
    case 'rect': return rect(r, age, profile, level, cc);
    case 'square': return square(r, age, profile, level, cc);
    case 'triangle': return triangle(r, age, profile, level, cc);
    case 'circle': return circle(r, age, profile, level, cc);
    case 'cubeVol': return cubeVol(r, age, profile, level, cc);
    case 'cuboid': return cuboid(r, age, profile, level, cc);
    case 'cylinderVol': return cylinderVol(r, age, profile, level, cc);
  }
}