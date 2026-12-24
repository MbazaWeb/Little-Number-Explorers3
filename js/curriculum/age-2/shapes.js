// Age 2 — Nursery (early) — Basic shapes: circle, square, triangle.
import { pick, shuffle } from '../shared.js';
import * as D from '../diagram.js';

export const meta = { id:'shapes', label:'Shapes', icon:'🔷' };

const SHAPES = ['circle', 'square', 'triangle'];

export function name(r, age, profile, level, cc) {
  const chosen = pick(r, SHAPES);
  const options = shuffle(r, SHAPES);
  return {
    kind: 'shape',
    prompt: 'What shape is this?',
    speak: 'What shape is this?',
    show: 'A shape',
    diagram: D.forShape(chosen),
    answer: chosen,
    options,
    data: options.map(o => ({ key: o, label: o })),
    hint: 'Look at the shape. Say its name out loud.',
  };
}

export function generate(r, age, profile, level, cc) {
  return name(r, age, profile, level, cc);
}