// Age 11 — Standard VI — Pythagoras' theorem.
import { rand, pick, shuffle, word } from '../shared.js';

export const meta = { id:'pythagoras', label:'Pythagoras', icon:'📐' };

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [9, 12, 15],
  [12, 16, 20],
  [6, 8, 10],
];

function pickTriple(r, level) {
  const maxC = Math.min(25, Math.round(5 + level * 0.8));
  const pool = TRIPLES.filter(t => t[2] <= maxC);
  return pick(r, pool.length ? pool : TRIPLES);
}

function scaleFor(r, level) {
  const maxScale = Math.max(1, Math.round(1 + level * 0.25));
  return rand(r, 1, maxScale);
}

function optsFor(r, ans, a, b, cc) {
  const step = Math.max(1, Math.round(ans * 0.05));
  const wrongs = new Set();
  [ans + step, ans - step, ans + 1, ans - 1, a + b].filter(v => v > 0 && v !== ans).forEach(v => wrongs.add(v));
  const pool = shuffle(r, [...wrongs]).slice(0, cc - 1);
  return shuffle(r, [ans, ...pool]);
}

export function hypotenuse(r, age, profile, level, cc) {
  const [a, b, c] = pickTriple(r, level);
  const s = scaleFor(r, level);
  const A = a * s, B = b * s, C = c * s;
  return {
    kind: 'pythagoras',
    prompt: 'Find the hypotenuse of this right-angled triangle.',
    speak: 'A right-angled triangle has legs ' + word(A) + ' centimetres and ' + word(B) + ' centimetres. What is the hypotenuse?',
    show: 'a = ' + A + ' cm, b = ' + B + ' cm, c = ?',
    answer: C,
    options: optsFor(r, C, A, B, cc),
    hint: 'Use a² + b² = c². Square both legs, add, then find the square root.',
  };
}

export function leg(r, age, profile, level, cc) {
  const [a, b, c] = pickTriple(r, level);
  const s = scaleFor(r, level);
  const A = a * s, B = b * s, C = c * s;
  const askForA = r() < 0.5;
  const missing = askForA ? A : B;
  const knownLeg = askForA ? B : A;
  return {
    kind: 'pythagoras',
    prompt: 'Find the missing leg of this right-angled triangle.',
    speak: 'A right-angled triangle has a leg of ' + word(knownLeg) + ' centimetres and a hypotenuse of ' + word(C) + ' centimetres. What is the other leg?',
    show: 'a = ?, b = ' + knownLeg + ' cm, c = ' + C + ' cm',
    answer: missing,
    options: optsFor(r, missing, A, B, cc),
    hint: 'Use c² − b² = a². Square the hypotenuse, subtract the square of the known leg, then find the square root.',
  };
}

export function word_(r, age, profile, level, cc) {
  const [a, b, c] = pickTriple(r, level);
  const s = scaleFor(r, level);
  const A = a * s, B = b * s, C = c * s;
  const scenario = pick(r, ['ladder','rope','rectangle','ramp']);
  if (scenario === 'ladder') {
    return {
      kind: 'word',
      op: 'pythagoras',
      prompt: 'Solve the story.',
      speak: 'A ladder of length ' + word(C) + ' metres leans against a wall. Its foot is ' + word(A) + ' metres from the wall. How high up the wall does the ladder reach?',
      story: 'A ladder of length ' + C + ' m leans against a wall. Its foot is ' + A + ' m from the wall. How high up the wall does the ladder reach?',
      answer: B,
      options: optsFor(r, B, A, C, cc),
      hint: 'The ladder is the hypotenuse. Use c² − b² = a².',
    };
  }
  if (scenario === 'rope') {
    return {
      kind: 'word',
      op: 'pythagoras',
      prompt: 'Solve the story.',
      speak: 'A rope is tied from the top of a ' + word(A) + ' metre pole to a point ' + word(B) + ' metres from the base. How long is the rope?',
      story: 'A rope is tied from the top of a ' + A + ' m pole to a point ' + B + ' m from the base. How long is the rope?',
      answer: C,
      options: optsFor(r, C, A, B, cc),
      hint: 'The pole, the ground and the rope form a right triangle. The rope is the hypotenuse.',
    };
  }
  if (scenario === 'rectangle') {
    return {
      kind: 'word',
      op: 'pythagoras',
      prompt: 'Solve the story.',
      speak: 'A rectangle has length ' + word(A) + ' centimetres and width ' + word(B) + ' centimetres. What is the length of its diagonal?',
      story: 'A rectangle has length ' + A + ' cm and width ' + B + ' cm. What is the length of its diagonal?',
      answer: C,
      options: optsFor(r, C, A, B, cc),
      hint: 'The diagonal of a rectangle is the hypotenuse of the right triangle formed by its length and width.',
    };
  }
  return {
    kind: 'word',
    op: 'pythagoras',
    prompt: 'Solve the story.',
    speak: 'A ramp rises ' + word(A) + ' metres over a horizontal distance of ' + word(B) + ' metres. How long is the ramp?',
    story: 'A ramp rises ' + A + ' m over a horizontal distance of ' + B + ' m. How long is the ramp?',
    answer: C,
    options: optsFor(r, C, A, B, cc),
    hint: 'The ramp is the hypotenuse of the right triangle.',
  };
}

export function generate(r, age, profile, level, cc) {
  const mode = pick(r, ['hypotenuse','leg','word_']);
  if (mode === 'hypotenuse') return hypotenuse(r, age, profile, level, cc);
  if (mode === 'leg') return leg(r, age, profile, level, cc);
  return word_(r, age, profile, level, cc);
}