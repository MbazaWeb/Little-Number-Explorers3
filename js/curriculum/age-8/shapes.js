// Age 8 — Standard III — Shapes: naming, sides/corners, points and lines.
// Each question carries a `diagram` SVG built by ../diagram.js.
import { pick, shuffle, shapes as SHAPE_DATA } from '../shared.js';
import * as D from '../diagram.js';

export const meta = { id:'shapes', label:'Shapes', icon:'🔷' };

const SHAPES = [
  { name: 'circle',    sides: 0,  corners: 0 },
  { name: 'triangle',  sides: 3,  corners: 3 },
  { name: 'square',    sides: 4,  corners: 4 },
  { name: 'rectangle', sides: 4,  corners: 4 },
  { name: 'pentagon',  sides: 5,  corners: 5 },
  { name: 'hexagon',   sides: 6,  corners: 6 },
  { name: 'oval',      sides: 0,  corners: 0 },
  { name: 'star',      sides: 10, corners: 5 },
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
    hint: 'Count the sides and corners of the shape.',
  };
}

// ---- sub-mode 2: how many sides or corners? ----
export function sides(r, age, profile, level, cc) {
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

// ---- sub-mode 3: identify a point / line / segment / ray ----
const LINE_TERMS = [
  { term: 'point',        desc: 'A single exact position — shown as a dot.' },
  { term: 'line',         desc: 'A straight line with arrows at both ends — it goes on forever in both directions.' },
  { term: 'line segment', desc: 'A straight path with two endpoints — it does not go on forever.' },
  { term: 'ray',          desc: 'A straight path with one endpoint — it goes on forever in one direction.' },
];

export function identify(r, age, profile, level, cc) {
  const t = pick(r, LINE_TERMS);
  const wrongs = shuffle(r, LINE_TERMS.filter(x => x.term !== t.term)).slice(0, cc - 1);
  const options = shuffle(r, [t, ...wrongs]);
  return {
    kind: 'shapeName',
    prompt: 'Which term matches this diagram?',
    speak: 'Which term matches this diagram: ' + t.desc + '?',
    show: t.desc,
    diagram: D.forLineTerm(t.term),
    answer: t.term,
    options: options.map(o => o.term),
    data: options.map(o => {
      const term = typeof o === 'string' ? o : (o.term || o);
      return { key: term, label: term };
    }),
    hint: 'A point is just a dot. A line goes on forever in both directions. A segment has two endpoints. A ray has one endpoint.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['name','sides','identify']);
  if (m === 'name') return name(r, age, profile, level, cc);
  if (m === 'sides') return sides(r, age, profile, level, cc);
  return identify(r, age, profile, level, cc);
}