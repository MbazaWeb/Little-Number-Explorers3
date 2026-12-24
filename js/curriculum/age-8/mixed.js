// Age 8 — mixed world: pick a random topic from the profile's other levels.
import { pick } from '../shared.js';
import { generate as place }     from './place.js';
import { generate as compare }   from './compare.js';
import { generate as add }       from './add.js';
import { generate as subtract }  from './subtract.js';
import { generate as measure }   from './measure.js';
import { generate as shapes }    from './shapes.js';
import { generate as fractions } from './fractions.js';
import { generate as time }      from './time.js';
import { generate as money }     from './money.js';

export const meta = { id:'mixed', label:'Mixed challenge', icon:'🏰' };

const GENS = { place, compare, add, subtract, measure, shapes, fractions, time, money };

export function generate(r, age, profile, level, cc) {
  const topics = profile.levels.filter(t => t !== 'mixed');
  const chosen = pick(r, topics);
  const gen = GENS[chosen];
  if (!gen) throw new Error('mixed: no generator for ' + chosen);
  return gen(r, age, profile, level, cc);
}