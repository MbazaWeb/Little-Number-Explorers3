// Age 7 — Standard II — Shapes: triangles, quadrilaterals, circles.
import { pick, shuffle, shapes as SHAPE_DATA } from '../shared.js';
import * as D from '../diagram.js';

export const meta = { id:'shapes', label:'Shapes', icon:'🔷' };

const SHAPES = [
  { name: 'circle',    category: 'circle',       sides: 0, corners: 0 },
  { name: 'oval',      category: 'oval',         sides: 0, corners: 0 },
  { name: 'triangle',  category: 'triangle',     sides: 3, corners: 3 },
  { name: 'square',    category: 'quadrilateral',sides: 4, corners: 4 },
  { name: 'rectangle', category: 'quadrilateral',sides: 4, corners: 4 },
  { name: 'pentagon',  category: 'pentagon',     sides: 5, corners: 5 },
  { name: 'hexagon',   category: 'hexagon',      sides: 6, corners: 6 },
  { name: 'star',      category: 'star',         sides: 10, corners: 5 },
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
    options: options.map(o => o.name),
    data: options.map(o => {
      const name = typeof o === 'string' ? o : (o.name || o.key || o);
      const info = SHAPE_DATA.find(s => s.key === name);
      return info ? { key: info.key, label: info.label, symbol: info.symbol, color: info.color } : { key: name, label: name };
    }),
    hint: 'Count the sides and corners.',
  };
}

// ---- sub-mode 2: category (triangle / quadrilateral / circle) ----
export function category(r, age, profile, level, cc) {
  // Limit to the 3 syllabus categories at Standard II
  const pool = SHAPES.filter(s => ['triangle','quadrilateral','circle'].includes(s.category));
  const s = pick(r, pool);
  const answer = s.category;
  const wrongs = ['triangle','quadrilateral','circle'].filter(c => c !== answer);
  return {
    kind: 'shape',
    prompt: 'What kind of shape is this?',
    speak: 'What kind of shape is this?',
    show: 'A shape',
    diagram: D.forShape(s.name),
    answer,
    options: shuffle(r, [answer, ...wrongs]),
    hint: 'A triangle has 3 sides. A quadrilateral has 4 sides. A circle is completely round with no sides.',
  };
}

// ---- sub-mode 3: how many sides or corners? ----
export function sides(r, age, profile, level, cc) {
  // Only use shapes that have sides (exclude circle and oval)
  const poly = SHAPES.filter(s => s.sides > 0);
  const s = pick(r, poly);
  const askSides = r() < 0.5;
  const ans = askSides ? s.sides : s.corners;
  const wrongs = new Set([ans + 1, ans - 1, ans + 2, ans - 2].filter(v => v > 0 && v !== ans));
  return {
    kind: 'shape',
    prompt: 'How many ' + (askSides ? 'sides' : 'corners') + ' does this ' + s.name + ' have?',
    speak: 'How many ' + (askSides ? 'sides' : 'corners') + ' does this ' + s.name + ' have?',
    show: 'A ' + s.name,
    diagram: D.forShape(s.name),
    answer: ans,
    options: shuffle(r, [ans, ...shuffle(r, [...wrongs]).slice(0, cc - 1)]),
    hint: 'Count the ' + (askSides ? 'sides' : 'corners') + ' around the shape.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['name','category','sides']);
  if (m === 'name') return name(r, age, profile, level, cc);
  if (m === 'category') return category(r, age, profile, level, cc);
  return sides(r, age, profile, level, cc);
}