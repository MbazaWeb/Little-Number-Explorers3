// Age 3 — Nursery — Drag and drop: shape-to-shape and color-to-color matching.
import { pick, shuffle } from '../shared.js';
import { shapes as SHAPES, colors as COLORS } from '../shared.js';

export const meta = { id:'drag', label:'Drag and drop', icon:'👆' };

// ---- sub-mode 1: drag a shape to the matching shape box ----
export function shape(r, age, profile, level, cc) {
  // Only basic shapes at age 3
  const pool = SHAPES.filter(s => ['circle','square','triangle','star'].includes(s.key));
  const target = pick(r, pool);
  const wrongs = shuffle(r, pool.filter(s => s.key !== target.key)).slice(0, cc - 1);
  const opts = shuffle(r, [target, ...wrongs]);
  return {
    kind: 'drag',
    prompt: 'Drag the matching shape into the box.',
    speak: 'Drag the matching shape into the box.',
    answer: target.key,
    options: opts.map(o => o.key),
    data: opts,
    target,
    hint: 'Look at the shape in the box. Find the same shape in the cards below.',
  };
}

// ---- sub-mode 2: drag a color to the matching color box ----
export function color(r, age, profile, level, cc) {
  // Only basic colors at age 3
  const pool = COLORS.filter(c => ['red','blue','yellow','green'].includes(c.key));
  const target = pick(r, pool);
  const wrongs = shuffle(r, pool.filter(c => c.key !== target.key)).slice(0, cc - 1);
  const opts = shuffle(r, [target, ...wrongs]);
  return {
    kind: 'drag',
    prompt: 'Drag the matching color into the box.',
    speak: 'Drag the matching color into the box.',
    answer: target.key,
    options: opts.map(o => o.key),
    data: opts,
    target,
    hint: 'Look at the color in the box. Find the same color in the cards below.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['shape','color']);
  if (m === 'shape') return shape(r, age, profile, level, cc);
  return color(r, age, profile, level, cc);
}