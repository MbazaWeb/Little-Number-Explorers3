// Age 5 — mixed world: pick a random topic from the profile's other levels.
import { pick } from '../shared.js';
import { generate as number }    from './number.js';
import { generate as count }     from './count.js';
import { generate as match }     from './match.js';
import { generate as add }       from './add.js';
import { generate as subtract }  from './subtract.js';
import { generate as zero }      from './zero.js';
import { generate as shapes }    from './shapes.js';
import { generate as pattern }   from './pattern.js';
import { generate as compare }   from './compare.js';

export const meta = { id:'mixed', label:'Mixed challenge', icon:'🏰' };

const GENS = { number, count, match, add, subtract, zero, shapes, pattern, compare };

export function generate(r, age, profile, level, cc) {
  const topics = profile.levels.filter(t => t !== 'mixed');
  const chosen = pick(r, topics);
  const gen = GENS[chosen];
  if (!gen) throw new Error('mixed: no generator for ' + chosen);
  return gen(r, age, profile, level, cc);
}