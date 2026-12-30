// Curriculum data loader, per-unit 3-stage unlock progression, and encounter content synthesis.

export const TEAMS = [
  { id: 0, name: 'Gryffindor', color: '#e5383b', accent: '#ffb703', icon: 'flame', element: 'Flame' },
  { id: 1, name: 'Hufflepuff', color: '#f5b616', accent: '#fff08a', icon: 'swirl', element: 'Wind' },
  { id: 2, name: 'Slytherin', color: '#23a55a', accent: '#7cf59b', icon: 'leaf', element: 'Leaves' },
  { id: 3, name: 'Ravenclaw', color: '#2f8fe8', accent: '#72efdd', icon: 'wave', element: 'Water' }
];

const STORAGE_KEY = 'istanbulSkyRun.v1.profile';

export function loadProfile() {
  const defaults = {
    team: 0,
    runner: 0,
    unit: 'g8u7',
    arena: 0,
    sound: true,
    challenge: false,
    teacherUnlock: false,
    // Per-unit progress: { [unitId]: { unlocked: 0..2, arenas: { [0|1|2]: { stars, accuracy, bestTime, gems, completed } }, checkpoints: { [0|1|2]: { sector, right, total, gems, misses } } } }
    progress: {}
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      ...defaults,
      ...saved,
      progress: saved.progress && typeof saved.progress === 'object' ? saved.progress : {}
    };
  } catch {
    return defaults;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore quota / privacy mode errors
  }
}

export function getUnitProgress(profile, unitId) {
  if (!profile.progress[unitId]) {
    profile.progress[unitId] = { unlocked: 0, arenas: {}, checkpoints: {} };
  }
  const up = profile.progress[unitId];
  if (!up.arenas) up.arenas = {};
  if (!up.checkpoints) up.checkpoints = {};
  return up;
}

export function isArenaUnlocked(profile, unitId, arenaIndex) {
  if (arenaIndex === 0 || profile.teacherUnlock) return true;
  const up = getUnitProgress(profile, unitId);
  return arenaIndex <= (up.unlocked || 0);
}

export function recordArenaComplete(profile, unitId, arenaIndex, stats) {
  const up = getUnitProgress(profile, unitId);
  const prev = up.arenas[arenaIndex] || {};
  const newlyUnlocked = arenaIndex < 2 && (up.unlocked || 0) <= arenaIndex;
  up.unlocked = Math.max(up.unlocked || 0, Math.min(2, arenaIndex + 1));
  up.arenas[arenaIndex] = {
    completed: true,
    stars: Math.max(prev.stars || 0, stats.stars),
    accuracy: Math.max(prev.accuracy || 0, stats.accuracy),
    gems: Math.max(prev.gems || 0, stats.gems),
    bestTime: prev.bestTime ? Math.min(prev.bestTime, stats.elapsed) : stats.elapsed
  };
  delete up.checkpoints[arenaIndex];
  saveProfile(profile);
  return newlyUnlocked;
}

export function saveCheckpoint(profile, unitId, arenaIndex, data) {
  const up = getUnitProgress(profile, unitId);
  up.checkpoints[arenaIndex] = data;
  saveProfile(profile);
}

export function clearCheckpoint(profile, unitId, arenaIndex) {
  const up = getUnitProgress(profile, unitId);
  delete up.checkpoints[arenaIndex];
  saveProfile(profile);
}

const unitCache = new Map();
let lessonsCache = null;

export async function loadLessons() {
  if (!lessonsCache) {
    const res = await fetch('lessons.json');
    if (!res.ok) throw new Error('Could not load lessons.json');
    lessonsCache = await res.json();
  }
  return lessonsCache;
}

export async function loadUnitBank(unitId) {
  if (unitCache.has(unitId)) return unitCache.get(unitId);
  const res = await fetch(`bank/${unitId}.json`);
  if (!res.ok) throw new Error(`Could not load bank/${unitId}.json`);
  const data = await res.json();
  unitCache.set(unitId, data);
  return data;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function norm(str) {
  return String(str || '').trim().toLowerCase().replace(/[.,!?…]/g, '');
}

function pickFresh(list, usedSet, keyFn = x => JSON.stringify(x)) {
  if (!list || !list.length) return null;
  const fresh = list.filter(item => !usedSet.has(keyFn(item)));
  const pool = fresh.length ? fresh : list;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  usedSet.add(keyFn(chosen));
  return chosen;
}

function makeChoices(answer, distractors, count = 3) {
  const unique = [];
  const seen = new Set([norm(answer)]);
  for (const d of shuffle(distractors)) {
    const clean = String(d || '').trim();
    if (!clean || seen.has(norm(clean))) continue;
    seen.add(norm(clean));
    unique.push(clean);
    if (unique.length >= count - 1) break;
  }
  return shuffle([String(answer).trim(), ...unique]);
}

// Synthesizes rich, physically-embedded 3D language encounters tailored to the chosen unit & arena.
// Encounter kinds:
//   'gate'     -> 3D Architectural Split-Lane Portals (vocab, clues, gaps, halves, questions, Q&A)
//   'listen'   -> 3D Acoustic Resonance Beacons (spoken English -> 3D Turkish meaning gates)
//   'bridge'   -> 3D Kinetic Sky-Bridge Platforms (step across 3D word slabs in sentence order)
//   'breach'   -> 3D Shatter-Wall Grammar Breach (smash through the correct repair masonry slab)
//   'rings'    -> 3D Aerial Wind-Ring Spelling Stream (weave through floating 3D letter rings in motion)
//   'magnet'   -> 3D Magnetic Scarf Cargo Corridor (hold to pull category matches, release to pass)
export function synthesizeEncounters(bank, plan, grade = 8) {
  const used = new Set();
  const words = (bank.words || []).filter(([en, tr]) => en && tr && en.length <= 20 && tr.length <= 26);
  const audioWords = words.filter(([en]) => bank.audio && bank.audio[en]);
  const spellWords = words.filter(([en, tr]) => /^[a-zA-Z]{4,7}$/.test(en) && tr.length <= 24);
  const sentences = (bank.sentences || []).filter(
    s => s.tr && Array.isArray(s.blocks) && s.blocks.length >= 3 && s.blocks.length <= 4 &&
      new Set(s.blocks).size === s.blocks.length
  );
  const repairs = (bank.repairs || []).filter(r => r.prompt && r.broken && r.answer && r.options?.length >= 2);
  const gaps = (bank.gaps || []).filter(g => g.prompt && g.answer && g.options?.length >= 2);
  const halves = (bank.halves || []).filter(h => h.start && h.end && h.wrongEndings?.length >= 2);
  const descriptions = (bank.descriptions || []).filter(d => d.clue && d.answer && d.options?.length >= 2);
  const questions = (bank.questions || []).filter(q => q.prompt && q.answer && q.options?.length >= 2);
  const categories = (bank.categories || []).filter(c => c.title && c.yes?.length >= 3 && c.no?.length >= 3);
  const qMatches = bank.questionMatches || [];
  const qGroups = (bank.questionMatchGroups || [])
    .map(ids => ids.map(id => qMatches.find(q => q.id === id)).filter(Boolean))
    .filter(g => g.length >= 3);

  function buildVocabGate() {
    const pair = pickFresh(words, used, w => 'w:' + w[0]);
    if (!pair) return null;
    const [en, tr] = pair;
    const toEnglish = Math.random() < 0.65;
    const prompt = toEnglish ? tr : en;
    const answer = toEnglish ? en : tr;
    const distractors = words
      .filter(([a, b]) => norm(a) !== norm(en) && norm(b) !== norm(tr))
      .map(w => (toEnglish ? w[0] : w[1]));
    return {
      kind: 'gate',
      tag: toEnglish ? 'Rooftop Gate · Vocabulary' : 'Rooftop Gate · Meaning',
      prompt,
      answer,
      choices: makeChoices(answer, distractors, 3),
      summary: `${en} · ${tr}`,
      note: toEnglish ? 'Run through the matching English archway' : 'Run through the matching Turkish archway',
      audio: bank.audio?.[en] ? en : null
    };
  }

  function buildListenGate() {
    const pair = pickFresh(audioWords.length ? audioWords : words, used, w => 'l:' + w[0]);
    if (!pair) return buildVocabGate();
    const [en, tr] = pair;
    const distractors = words
      .filter(([a, b]) => norm(a) !== norm(en) && norm(b) !== norm(tr))
      .map(w => w[1]);
    return {
      kind: 'listen',
      tag: 'Acoustic Beacon · Listen',
      prompt: 'Listen to the call and pass the matching gate',
      script: en,
      audio: bank.audio?.[en] ? en : null,
      answer: tr,
      choices: makeChoices(tr, distractors, 3),
      summary: `${en} · ${tr}`,
      note: 'Steer into the beacon matching the spoken word'
    };
  }

  function buildClueGate() {
    const item = pickFresh(descriptions, used, d => 'd:' + d.clue);
    if (!item) return buildVocabGate();
    return {
      kind: 'gate',
      tag: 'Skyline Clue · Identify',
      prompt: item.clue,
      answer: item.answer,
      choices: makeChoices(item.answer, item.options, 3),
      summary: `${item.answer}`,
      note: 'Steer through the landmark gate that fits the clue'
    };
  }

  function buildGapGate() {
    const item = pickFresh(gaps, used, g => 'g:' + g.prompt);
    if (!item) return buildClueGate();
    return {
      kind: 'gate',
      tag: 'Aqueduct Span · Fill the Gap',
      prompt: item.prompt,
      answer: item.answer,
      choices: makeChoices(item.answer, item.options, 3),
      summary: item.prompt.replace('___', item.answer),
      note: 'Pass through the missing word to complete the sentence'
    };
  }

  function buildHalvesGate() {
    const item = pickFresh(halves, used, h => 'h:' + h.start);
    if (!item) return buildGapGate();
    const cleanEnd = item.end.replace(/^…/, '').trim();
    const cleanWrong = item.wrongEndings.map(w => w.replace(/^…/, '').trim());
    return {
      kind: 'gate',
      tag: 'Tram Junction · Complete the Thought',
      prompt: item.start,
      answer: cleanEnd,
      choices: makeChoices(cleanEnd, cleanWrong, 3),
      summary: `${item.start.replace(/…$/, '')} ${cleanEnd}`,
      note: 'Board the tram lane that completes the sentence'
    };
  }

  function buildDialogueGate() {
    const group = pickFresh(qGroups, used, g => 'qm:' + g[0].id);
    if (group) {
      const target = group[Math.floor(Math.random() * group.length)];
      return {
        kind: 'gate',
        tag: 'Transit Exchange · Best Reply',
        prompt: target.prompt,
        answer: target.answer,
        choices: makeChoices(target.answer, group.map(g => g.answer), 3),
        summary: `${target.prompt} → ${target.answer}`,
        note: 'Choose the right reply lane'
      };
    }
    const q = pickFresh(questions, used, x => 'q:' + x.prompt);
    if (!q) return buildHalvesGate();
    return {
      kind: 'gate',
      tag: 'Courier Dispatch · Answer',
      prompt: q.prompt,
      answer: q.answer,
      choices: makeChoices(q.answer, q.options, 3),
      summary: q.answer,
      note: 'Steer into the correct answer gate'
    };
  }

  function buildBreach() {
    const item = pickFresh(repairs, used, r => 'r:' + r.prompt + r.broken);
    if (!item) return buildGapGate();
    const wrongSentence = item.prompt.replace('___', `[ ${item.broken} ]`);
    return {
      kind: 'breach',
      tag: 'Grammar Breach · Smash the Fix',
      prompt: wrongSentence,
      broken: item.broken,
      answer: item.answer,
      choices: makeChoices(item.answer, item.options.filter(o => norm(o) !== norm(item.broken)), 3),
      summary: item.fullCorrect || item.prompt.replace('___', item.answer),
      note: `Replace [${item.broken}] by smashing straight through the right stone slab`
    };
  }

  function buildBridge() {
    const item = pickFresh(sentences, used, s => 's:' + s.answer);
    if (!item) return buildGapGate();
    const blocks = [...item.blocks];
    // For each step, present 3 lane options (the needed block + 2 remaining or decoy blocks)
    const steps = blocks.map((needed, idx) => {
      const remaining = blocks.slice(idx + 1);
      const decoys = blocks.slice(0, idx);
      const pool = [...remaining, ...decoys];
      const choices = makeChoices(needed, pool, Math.min(3, blocks.length));
      return {
        prompt: item.tr,
        built: blocks.slice(0, idx).join(' '),
        answer: needed,
        choices
      };
    });
    return {
      kind: 'bridge',
      tag: 'Sky-Bridge · Build the Sentence',
      prompt: item.tr,
      answer: item.answer,
      steps,
      summary: item.answer,
      note: 'Vault across the 3D stone platforms in sentence order'
    };
  }

  function buildRings() {
    const pool = spellWords.length ? spellWords : words.filter(([a]) => /^[a-zA-Z]{3,8}$/.test(a));
    const pair = pickFresh(pool, used, w => 'sp:' + w[0]);
    if (!pair) return buildVocabGate();
    const [en, tr] = pair;
    const word = en.toUpperCase();
    const letters = [...word];
    // Keep 3-4 missing letters so aerial ring-gliding feels snappy and rewarding
    const missingCount = Math.min(letters.length, grade >= 7 ? 4 : 3);
    const missingIdx = shuffle(letters.map((_, i) => i)).slice(0, missingCount).sort((a, b) => a - b);
    const mask = letters.map((ch, i) => (missingIdx.includes(i) ? '_' : ch));
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const steps = missingIdx.map(slot => {
      const answer = letters[slot];
      const built = mask.join(' ');
      mask[slot] = answer;
      const nearby = shuffle(letters.filter(c => c !== answer));
      const choices = makeChoices(answer, [...nearby, ...shuffle(alphabet)], 3);
      return { slot, built, answer, choices, prompt: tr };
    });
    return {
      kind: 'rings',
      tag: 'Updraft Wind-Rings · Spell in Flight',
      prompt: tr,
      word,
      steps,
      answer: en,
      summary: `${en} · ${tr}`,
      note: 'Weave left & right through the glowing 3D letter rings',
      audio: bank.audio?.[en] ? en : null
    };
  }

  function buildMagnet() {
    const cat = pickFresh(categories, used, c => 'c:' + c.title);
    if (!cat) return buildClueGate();
    const yes = shuffle(cat.yes).slice(0, 3);
    const no = shuffle(cat.no.filter(n => !cat.yes.includes(n))).slice(0, 2);
    const items = shuffle([...yes, ...no]);
    // Ensure not all 3 yes or all no appear back-to-back at the very start
    if (items.slice(0, 3).every(x => yes.includes(x))) {
      [items[1], items[3]] = [items[3], items[1]];
    }
    return {
      kind: 'magnet',
      tag: 'Scarf Stream · Catch the Category',
      prompt: cat.title,
      category: cat.title,
      items: items.map(label => ({
        label,
        match: yes.includes(label),
        prompt: `${cat.title} · ${label}`,
        answer: yes.includes(label) ? 'Catch' : 'Pass',
        choices: ['Catch', 'Pass']
      })),
      answer: yes.join(', '),
      summary: `${cat.title}: ${yes.join(', ')}`,
      note: 'Hold Space / Touch to magnetize matching cargo · Release to let others pass'
    };
  }

  const builders = {
    vocab: buildVocabGate,
    listen: buildListenGate,
    clue: buildClueGate,
    gap: buildGapGate,
    halves: buildHalvesGate,
    dialogue: buildDialogueGate,
    breach: buildBreach,
    bridge: buildBridge,
    rings: buildRings,
    magnet: buildMagnet
  };

  return plan.map((slot, index) => {
    const built = (builders[slot.type] || buildVocabGate)();
    return {
      ...built,
      id: index,
      sector: slot.sector,
      isFinale: !!slot.finale,
      wrongCount: 0,
      eliminated: []
    };
  });
}
