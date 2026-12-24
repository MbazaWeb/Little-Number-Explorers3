// Age 2 — Nursery (early) — Drag and drop: shape or color matching (3 options).
import { pick, shuffle } from '../shared.js';
import { shapes as SHAPES, colors as COLORS } from '../shared.js';

export const meta = { id:'drag', label:'Drag and drop', icon:'👆' };

export function shape(r, age, profile, level, cc) {
  const pool = SHAPES.filter(s => ['circle','square','triangle'].includes(s.key));
  const target = pick(r, pool);
  const opts = shuffle(r, pool);
  return {
    kind: 'drag',
    prompt: 'Drag the matching shape into the box.',
    speak: 'Drag the matching shape into the box.',
    answer: target.key,
    options: opts.map(o => o.key),
    data: opts,
    target,
    hint: 'Look at the shape in the box. Find the same shape below.',
  };
}

export function color(r, age, profile, level, cc) {
  const pool = COLORS.filter(c => ['red','blue','yellow'].includes(c.key));
  const target = pick(r, pool);
  const opts = shuffle(r, pool);
  return {
    kind: 'drag',
    prompt: 'Drag the matching color into the box.',
    speak: 'Drag the matching color into the box.',
    answer: target.key,
    options: opts.map(o => o.key),
    data: opts,
    target,
    hint: 'Look at the color in the box. Find the same color below.',
  };
}

export function generate(r, age, profile, level, cc) {
  const m = pick(r, ['shape','color']);
  if (m === 'shape') return shape(r, age, profile, level, cc);
  return color(r, age, profile, level, cc);
}