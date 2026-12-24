// Registry: lazy-loads per-age curriculum modules.
// Each migrated age has a folder `age-N` containing `profile.js` + one file per topic.
// Unmigrated ages return null — game.js falls back to its monolith generators.

const registry = new Map();
const loading = new Map();

// Topics that must be handled specially — e.g. some ages use `word` for word problems
// and the file exports both `word` and `word_` to avoid clashing with the JS reserved word.
const TOPIC_FILE_ALIAS = {
  word: 'word',
  multiStep: 'multiStep',
  profitloss: 'profitloss',
};

// Map the topic id in profile.levels to the file basename inside the age folder.
function topicToFile(topic) {
  return TOPIC_FILE_ALIAS[topic] || topic;
}

// Load one age. Cached after first call. Returns null if the age has no folder.
export async function preloadAge(age) {
  if (registry.has(age)) return registry.get(age);
  if (loading.has(age)) return loading.get(age);
  const promise = (async () => {
    let profileMod;
    try {
      profileMod = await import(`./age-${age}/profile.js`);
    } catch {
      registry.set(age, null);
      return null;
    }
    const profile = profileMod.profile;
    if (!profile || !Array.isArray(profile.levels)) {
      console.warn(`curriculum: age ${age} profile is missing or has no levels`);
      registry.set(age, null);
      return null;
    }
    const gens = {};
    for (const topic of profile.levels) {
      const file = topicToFile(topic);
      try {
        const mod = await import(`./age-${age}/${file}.js`);
        if (typeof mod.generate === 'function') {
          gens[topic] = mod.generate;
        } else {
          console.warn(`curriculum: age ${age} topic "${topic}" file exists but has no generate()`);
        }
      } catch (err) {
        console.warn(`curriculum: age ${age} topic "${topic}" could not be loaded: ${err.message}`);
      }
    }
    const entry = { profile, gens };
    registry.set(age, entry);
    return entry;
  })();
  loading.set(age, promise);
  const result = await promise;
  loading.delete(age);
  return result;
}

// Synchronous lookup — returns the loaded entry if preloadAge has completed, else null.
export function getAge(age) {
  return registry.get(age) || null;
}

// Did this age migrate to the modular curriculum?
export function isMigrated(age) {
  return !!registry.get(age);
}

// Sync helper for direct calls when the age is already preloaded.
export function getProfileFor(age) {
  const e = registry.get(age);
  return e ? e.profile : null;
}

// Sync helper: list topics for an age.
export function getTopicsFor(age) {
  const e = registry.get(age);
  return e ? e.profile.levels : null;
}

// Sync helper: fetch a generator by (age, topic).
export function getGenerator(age, topic) {
  const e = registry.get(age);
  if (!e) return null;
  return e.gens[topic] || null;
}