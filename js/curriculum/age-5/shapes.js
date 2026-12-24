// Age 5 — Pre-primary — Basic shapes: circle, square, triangle, rectangle, oval, star.
import { pick, shuffle, shapes as SHAPE_DATA } from '../shared.js';
import * as D from '../diagram.js';

export const meta = { id:'shapes', label:'Shapes', icon:'🔷' };

const SHAPES = [
  { name: 'circle',    sides: 0 },
  { name: 'square',    sides: 4 },
  { name: 'triangle',  sides: 3 },
  { name: 'rectangle', sides: 4 },
  { name: 'oval',      sides: 0 },
  { name: 'star',      sides: 10 },
];

// ---- sub-mode 1: name the shape ----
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

// ---- sub-mode 2: how many sides? ----
export function sides(r, age, profile, level, cc) {
  const poly = SHAPES.filter(s => s.sides > 0);
  const s = pick(r, poly);
  const ans = s.sides;
  const wrongs = new Set([ans + 1, ans - 1, ans + 2, ans - 2].filter(v => v > 0 && v !== ans));
  return {
    kind: 'shape',
    prompt: 'How many sides does this ' + s.name + ' have?',
    speak: 'How many sides does this ' + s.name + ' have?',
    show: 'A ' + s.name,
    diagram: D.forShape(s.name),
    answer: ans,
    options: shuffle(r, [ans, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'Count the straight sides around the shape.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['name','sides']);
  if (m === 'name') return name(r, age, profile, level, cc);
  return sides(r, age, profile, level, cc);
}