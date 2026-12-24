// Age 3 — mixed world: pick a random topic from the profile's other levels.
import { pick } from '../shared.js';
import { generate as number }     from './number.js';
import { generate as count }      from './count.js';
import { generate as shapes }     from './shapes.js';
import { generate as color }      from './color.js';
import { generate as drag }       from './drag.js';
import { generate as pattern }    from './pattern.js';
import { generate as order }      from './order.js';
import { generate as shapeName }  from './shapeName.js';
import { generate as compare }    from './compare.js';

export const meta = { id:'mixed', label:'Mixed challenge', icon:'🏰' };

const GENS = { number, count, shapes, color, drag, pattern, order, shapeName, compare };

export function generate(r, age, profile, level, cc) {
  const topics = profile.levels.filter(t => t !== 'mixed');
  const chosen = pick(r, topics);
  const gen = GENS[chosen];
  if (!gen) throw new Error('mixed: no generator for ' + chosen);
  return gen(r, age, profile, level, cc);
}