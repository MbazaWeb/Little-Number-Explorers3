// Curriculum generator tests: every topic of every age must produce well-formed questions.
// Run with: npm test
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const CUR = path.join(__dirname, '..', 'js', 'curriculum');
const SEEDS = 40;
const LEVELS = [1, 5, 10, 15, 20];
const CHOICE_COUNTS = [3, 4];

(async () => {
  const { rng } = await import(pathToFileURL(path.join(CUR, 'shared.js')).href);
  const failures = [];
  let checked = 0;

  const ages = fs.readdirSync(CUR).filter(d => /^age-\d+$/.test(d));
  for (const dir of ages) {
    const age = Number(dir.split('-')[1]);
    const { profile } = await import(pathToFileURL(path.join(CUR, dir, 'profile.js')).href);
    for (const topic of profile.levels) {
      const file = path.join(CUR, dir, topic + '.js');
      if (!fs.existsSync(file)) { failures.push(`${dir}/${topic}: file missing`); continue; }
      const mod = await import(pathToFileURL(file).href);
      if (typeof mod.generate !== 'function') { failures.push(`${dir}/${topic}: no generate()`); continue; }

      for (const cc of CHOICE_COUNTS) for (const level of LEVELS) for (let seed = 1; seed <= SEEDS; seed++) {
        checked++;
        const where = `${dir}/${topic} L${level} seed${seed} cc${cc}`;
        let q;
        try { q = mod.generate(rng(seed * 7919 + level), age, profile, level, cc); }
        catch (e) { failures.push(`${where}: threw ${e.message}`); continue; }
        const json = JSON.stringify(q);
        if (/NaN|undefined|Infinity/.test(json)) failures.push(`${where}: NaN/undefined in output`);
        if (Array.isArray(q.options) && q.options.length) {
          if (new Set(q.options.map(String)).size !== q.options.length) failures.push(`${where}: duplicate options ${json}`);
          if (q.answer !== undefined && !q.options.some(o => String(o) === String(q.answer))) failures.push(`${where}: answer not among options`);
        }
      }
    }
  }

  console.log(`checked ${checked} generated questions across ${ages.length} ages`);
  if (failures.length) {
    console.error(`${failures.length} failure(s):`);
    for (const f of failures.slice(0, 50)) console.error('  ' + f);
    process.exit(1);
  }
  console.log('all curriculum tests passed');
})();
