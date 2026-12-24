// Age 4 — Nursery — Basic shapes: circle, square, triangle, rectangle, star.
import { pick, shuffle, shapes as SHAPE_DATA } from '../shared.js';
import * as D from '../diagram.js';

export const meta = { id:'shapes', label:'Shapes', icon:'🔷' };

const SHAPES = [
  { name: 'circle' },
  { name: 'square' },
  { name: 'triangle' },
  { name: 'rectangle' },
  { name: 'star' },
];

export function name(r, age, profile, level, cc) {
  const s = pick(r, SHAPES);
  const wrongs = shuffle(r, SHAPES.filter(x => x.name !== s.name)).slice(0, cc - 1);
  const options = shuffle(r, [s, ...wrongs]);
  return {
    kind: 'shape',
    prompt: 'What shape is this?',
    speak: 'What shape is this?',
    show: 'A shape',
    diagram: D.forShape(s.name),
    answer: s.name,
    options: options.map(o => o.key || o.label || o),
    data: options.map(o => {
      const name = typeof o === 'string' ? o : (o.name || o.key || o);
      const info = SHAPE_DATA.find(s => s.key === name);
      return info ? { key: info.key, label: info.label, symbol: info.symbol, color: info.color } : { key: name, label: name };
    }),
    hint: 'Look at the shape. Say its name out loud.',
  };
}

export function generate(r, age, profile, level, cc) {
  return name(r, age, profile, level, cc);
}