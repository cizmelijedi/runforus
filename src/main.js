// Istanbul Sky Run · Full 3D Edition
// Coordinates live-3D Home & Studio, 3 unlockable 3D Arenas per unit (~10-12 min each),
// continuous 3D parkour, physically embedded 3D language encounters, and sector checkpoints.

import {
  TEAMS,
  loadProfile,
  saveProfile,
  getUnitProgress,
  isArenaUnlocked,
  recordArenaComplete,
  saveCheckpoint,
  clearCheckpoint,
  loadLessons,
  loadUnitBank,
  synthesizeEncounters
} from './data.js';
import { ARENAS, LANE_WIDTH, buildArenaCourse, sampleHeight } from './arenas.js';
import { createAudio } from './audio.js';
import { createWorld3D } from './world3d.js';
import { createEncounters3D } from './encounters3d.js';
import { STUDIO_MOVES, studioPoseState } from './motion.js';

const $ = id => document.getElementById(id);
const show = (id, on = true) => {
  const el = $(id);
  if (el) el.hidden = !on;
};
const safe = s =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

const profile = loadProfile();
const audio = createAudio();
audio.setEnabled(profile.sound);

const world = createWorld3D($('scene3d'));
const encounters3D = createEncounters3D(world);

let lessons = [];
let activeBank = null;
let mode = 'home'; // 'home' | 'studio' | 'play'
let paused = false;
let modalId = '';
let session = null;

// Studio state
let studioRunner = profile.runner;
let studioTeam = profile.team;
let studioMove = 0;
let studioAngle = 2.75;
let studioClock = 0;
let studioDrag = null;

// Banner & toast timers
let toastTimer = null;
let bannerTimer = null;

function toast(msg) {
  clearTimeout(toastTimer);
  $('toast').textContent = msg;
  show('toast', true);
  toastTimer = setTimeout(() => show('toast', false), 2800);
}

function showBanner(msg, tone = '', duration = 2.1) {
  const el = $('banner');
  el.textContent = msg;
  el.className = 'banner' + (tone ? ' ' + tone : '');
  show('banner', true);
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => show('banner', false), duration * 1000);
}

function currentLesson() {
  return lessons.find(l => l[0] === profile.unit) || lessons[0] || ['g8u7', 'Tourism', 8];
}

function syncTeamTheme() {
  const t = TEAMS[profile.team] || TEAMS[0];
  document.documentElement.style.setProperty('--team', t.color);
  $('soundBtn').innerHTML = icon(profile.sound ? 'sound' : 'mute');
}

function renderHomeUI() {
  syncTeamTheme();
  const lesson = currentLesson();
  const unitNum = lesson[0].split('u')[1];
  $('unitLabel').innerHTML = `<strong>Grade ${lesson[2]} · Unit ${unitNum}</strong><small>${safe(lesson[1])}</small>`;
  $('paceLabel').innerHTML = `<strong>Pace</strong><small>${profile.challenge ? 'Challenge' : 'Relaxed'}</small>`;

  // Ensure selected arena is unlocked for this unit (else fall back to Arena 0)
  if (!isArenaUnlocked(profile, profile.unit, profile.arena)) {
    profile.arena = 0;
  }

  const up = getUnitProgress(profile, profile.unit);
  const unlockedCount = profile.teacherUnlock ? 3 : Math.min(3, (up.unlocked || 0) + 1);
  $('unitProgressBadge').textContent = `${unlockedCount} / 3 Unlocked`;

  $('arenaList').innerHTML = ARENAS.map(arena => {
    const unlocked = isArenaUnlocked(profile, profile.unit, arena.id);
    const rec = up.arenas[arena.id];
    const cp = up.checkpoints[arena.id];
    const selected = profile.arena === arena.id;
    const starsHtml = rec ? '★'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars) : '';
    return `
      <button class="arena-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}"
              data-arena="${arena.id}" role="radio" aria-checked="${selected}">
        <div class="arena-num">${unlocked ? arena.id + 1 : icon('lock')}</div>
        <div class="arena-meta">
          <strong>${safe(arena.name)}</strong>
          <small>${safe(unlocked ? arena.subtitle : arena.unlockHint)}</small>
        </div>
        <div class="arena-right">
          ${rec ? starsHtml : unlocked ? arena.durationLabel.split(' · ')[0] : 'Locked'}
          ${cp ? `<small>Sector ${cp.sector + 1} saved</small>` : rec ? `<small>${rec.accuracy}% · ${formatTime(rec.bestTime)}</small>` : ''}
        </div>
      </button>
    `;
  }).join('');

  $('pickKaya').setAttribute('aria-pressed', String(profile.runner === 0));
  $('pickAda').setAttribute('aria-pressed', String(profile.runner === 1));

  $('teamBar').innerHTML = TEAMS.map(
    t => `<button class="crest" data-team="${t.id}" style="--t:${t.color}" title="${t.name}" aria-label="${t.name}" aria-pressed="${profile.team === t.id}">${icon(t.icon)}</button>`
  ).join('');

  const selArena = ARENAS[profile.arena];
  $('startBtnText').textContent = `Enter ${selArena.name}`;
  const savedCp = up.checkpoints[profile.arena];
  if (savedCp && savedCp.sector > 0) {
    show('resumeBtn', true);
    $('resumeBtn').textContent = `Resume from Sector ${savedCp.sector + 1} · ${selArena.sectors[savedCp.sector]?.name || ''}`;
  } else {
    show('resumeBtn', false);
  }

  world.applyArenaTheme(selArena);
  saveProfile(profile);
}

// ---------------- MODALS ----------------
function openModal(title, bodyHtml, id, closable = true) {
  modalId = id;
  $('modal').innerHTML = `
    <header>
      <h2>${title}</h2>
      ${closable ? `<button class="icon-btn small" data-do="close" aria-label="Close">${icon('close')}</button>` : ''}
    </header>
    ${bodyHtml}
  `;
  show('overlay', true);
}

function closeModal() {
  modalId = '';
  show('overlay', false);
}

function openUnitPicker(grade = currentLesson()[2]) {
  const tabs = [5, 6, 7, 8]
    .map(g => `<button data-do="grade-${g}" class="${g === grade ? 'active' : ''}">Grade ${g}</button>`)
    .join('');
  const list = lessons
    .filter(l => l[2] === grade)
    .map(([id, name]) => {
      const up = getUnitProgress(profile, id);
      const cleared = Object.values(up.arenas || {}).filter(a => a.completed).length;
      const active = profile.unit === id;
      return `
        <button class="unit-item ${active ? 'active' : ''}" data-do="unit-${id}">
          <em>U${id.split('u')[1]}</em>
          <span>${safe(name)}</span>
          <small>${cleared}/3 cleared</small>
        </button>
      `;
    })
    .join('');
  openModal('Choose Curriculum Unit', `<div class="grade-tabs">${tabs}</div><div class="unit-list">${list}</div>`, 'units');
}

function openHelpModal() {
  openModal(
    'How to Play & Settings',
    `
    <p>Each curriculum unit unlocks <strong>3 distinct 3D Istanbul arenas</strong> (10–12 minutes across 5 checkpointed sectors). Complete Stage 1 to unlock Stage 2, and Stage 2 to unlock Stage 3.</p>
    <h3>Controls</h3>
    <p><strong>A / D</strong> or <strong>← / →</strong> (or swipe) — Switch lanes & steer through 3D language gates<br>
    <strong>1 / 2 / 3</strong> — Snap directly into Left / Center / Right 3D lane<br>
    <strong>Space / W / ↑</strong> — Jump (double-jump when Scarf Charge ≥ 2), or <strong>Hold</strong> in Scarf Stream corridors<br>
    <strong>S / ↓</strong> — Slide under teal gates & fast-drop<br>
    <strong>Shift</strong> — Activate Sky Rush at 5/5 Scarf Charge · <strong>R</strong> Replay voice · <strong>C</strong> Captions · <strong>P / Esc</strong> Pause</p>
    <h3>Embedded 3D Language Mechanics</h3>
    <p>• <strong>3D Portals & Audio Beacons:</strong> Read or listen on approach and run straight through the matching 3D archway.<br>
    • <strong>Grammar Breach Walls:</strong> Smash straight through the 3D stone repair slab.<br>
    • <strong>Kinetic Sky-Bridges:</strong> Vault from floating 3D word slab to slab across the chasm.<br>
    • <strong>Updraft Wind-Rings:</strong> Glide through spinning 3D letter rings in mid-air.<br>
    • <strong>Magnetic Scarf Stream:</strong> Hold to pull matching category crystals; release to let decoys pass.</p>
    <div class="toggle-row">
      <div><strong>Teacher Preview (Unlock All 3 Arenas)</strong><div style="font-size:12px;color:var(--muted)">Lets you jump into Bosphorus Skyway & Twilight Citadel immediately</div></div>
      <button data-do="toggle-teacher" class="${profile.teacherUnlock ? 'on' : ''}">${profile.teacherUnlock ? 'ON' : 'OFF'}</button>
    </div>
    <div class="modal-actions">
      <button data-do="close" class="primary-btn" style="font-size:16px">Got it</button>
    </div>
    `,
    'help'
  );
}

function openPauseModal() {
  if (!session || session.phase === 'win') return;
  paused = true;
  audio.setMusic(false);
  audio.stopVoice();
  const arena = session.course.arena;
  const lesson = currentLesson();
  openModal(
    'Expedition Paused',
    `
    <p><strong>${safe(arena.name)}</strong> · Sector ${session.sector + 1} / 5 (${safe(arena.sectors[session.sector].name)})<br>
    Grade ${lesson[2]} · ${safe(lesson[1])} · Elapsed ${formatTime(session.elapsed)}</p>
    <div class="modal-actions">
      <button data-do="toggle-sound">${profile.sound ? 'Sound: ON' : 'Sound: OFF'}</button>
      <button data-do="help">Controls</button>
    </div>
    <div class="modal-actions">
      <button data-do="resume" class="primary-btn" style="font-size:17px">Resume Run</button>
    </div>
    <div class="modal-actions">
      <button data-do="restart">Restart Arena</button>
      <button data-do="home">Exit to Home</button>
    </div>
    `,
    'pause'
  );
}

let reviewIndex = 0;
let reviewRecovered = 0;

function openVictoryModal(newlyUnlocked) {
  const s = session;
  const arena = s.course.arena;
  const lesson = currentLesson();
  const acc = Math.round((100 * s.right) / Math.max(1, s.total));
  const stars = 1 + (acc >= 70 ? 1 : 0) + (acc >= 90 ? 1 : 0);
  const nextArena = ARENAS[arena.id + 1];
  const unreviewed = s.misses.length - s.reviewedCount;

  openModal(
    `${safe(arena.landmarkName)} Reached!`,
    `
    <div class="stars-row">${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></div>
    <p style="text-align:center"><strong>${safe(arena.name)}</strong> · Grade ${lesson[2]} ${safe(lesson[1])}</p>
    ${
      newlyUnlocked && nextArena
        ? `<div class="unlock-callout">NEW 3D STAGE UNLOCKED: ${safe(nextArena.name)}!</div>`
        : ''
    }
    <div class="stats-grid">
      <div class="stat-box"><strong>${acc}%</strong><small>${s.right}/${s.total} First-Try</small></div>
      <div class="stat-box"><strong>${formatTime(s.elapsed)}</strong><small>Time</small></div>
      <div class="stat-box"><strong>${s.gems}</strong><small>Gems</small></div>
    </div>
    ${
      unreviewed > 0
        ? `<button class="secondary-btn" data-do="start-review" style="margin-bottom:8px">Review ${unreviewed} Missed ${unreviewed === 1 ? 'Item' : 'Items'}</button>`
        : ''
    }
    ${
      nextArena
        ? `<button class="primary-btn" data-do="next-arena" style="margin-bottom:8px">Enter ${safe(nextArena.name)}</button>`
        : `<button class="primary-btn" data-do="restart" style="margin-bottom:8px">Replay ${safe(arena.name)}</button>`
    }
    <div class="modal-actions">
      <button data-do="restart">Play Again</button>
      <button data-do="home">Home</button>
    </div>
    `,
    'victory',
    false
  );
}

function openReviewStep() {
  const s = session;
  const miss = s.misses[reviewIndex];
  if (!miss) {
    s.reviewedCount = s.misses.length;
    openVictoryModal(false);
    return;
  }
  const choices = miss.choices || [miss.answer];
  openModal(
    `Second Chance · ${reviewIndex + 1} / ${s.misses.length}`,
    `
    <p style="font-size:18px;font-weight:900;color:#fff">${safe(miss.prompt)}</p>
    <p style="font-size:13px;color:var(--muted)">${safe(miss.note || 'Select the matching answer')}</p>
    <div class="review-choices">
      ${choices.map((c, idx) => `<button class="review-choice" data-do="rev-${idx}">${safe(c)}</button>`).join('')}
    </div>
    `,
    'review',
    false
  );
}

// ---------------- STUDIO ----------------
function openStudio() {
  audio.unlock();
  audio.play('ui');
  mode = 'studio';
  studioRunner = profile.runner;
  studioTeam = profile.team;
  studioMove = 0;
  studioAngle = 2.75;
  studioClock = 0;
  show('home', false);
  show('studio', true);
  $('moveSelect').innerHTML = STUDIO_MOVES.map((m, i) => `<option value="${i}">${m}</option>`).join('');
  syncStudioUI();
}

function syncStudioUI() {
  $('studioKaya').setAttribute('aria-pressed', String(studioRunner === 0));
  $('studioAda').setAttribute('aria-pressed', String(studioRunner === 1));
  const t = TEAMS[studioTeam];
  $('studioHouseName').textContent = `${t.name} · ${t.element}`;
  $('studioTeams').innerHTML = TEAMS.map(
    tm => `<button class="crest" data-steam="${tm.id}" style="--t:${tm.color}" aria-pressed="${studioTeam === tm.id}">${icon(tm.icon)}</button>`
  ).join('');
  $('scarfLabel').textContent = `${$('scarfRange').value} / 5`;
  $('moveSelect').value = String(studioMove);
  $('moveCount').textContent = `${studioMove + 1} / ${STUDIO_MOVES.length}`;
}

function closeStudio(saveChanges) {
  if (saveChanges) {
    profile.runner = studioRunner;
    profile.team = studioTeam;
    audio.play('correct');
  } else {
    audio.play('ui');
  }
  show('studio', false);
  show('home', true);
  mode = 'home';
  renderHomeUI();
}

// ---------------- START ARENA EXPEDITION ----------------
async function startArena(arenaIndex, resumeFromCheckpoint = false) {
  if (!isArenaUnlocked(profile, profile.unit, arenaIndex)) {
    toast(ARENAS[arenaIndex].unlockHint);
    return;
  }
  audio.unlock();
  closeModal();
  toast(`Preparing ${ARENAS[arenaIndex].name}…`);

  try {
    activeBank = await loadUnitBank(profile.unit);
    const arena = ARENAS[arenaIndex];
    const lesson = currentLesson();
    const encounters = synthesizeEncounters(activeBank, arena.encounterPlan, lesson[2]);
    const course = buildArenaCourse(arena, encounters, profile.challenge);

    const up = getUnitProgress(profile, profile.unit);
    const cp = resumeFromCheckpoint ? up.checkpoints[arenaIndex] : null;
    const startSector = cp && cp.sector > 0 && cp.sector < arena.sectors.length ? cp.sector : 0;
    const startPos = course.sectorStarts[startSector] || { z: 0, y: 0 };

    if (!resumeFromCheckpoint) clearCheckpoint(profile, profile.unit, arenaIndex);

    // Mark earlier encounters & checkpoints as completed if resuming from a saved sector checkpoint
    if (startSector > 0) {
      for (const c of course.checkpoints) {
        if (c.sector <= startSector) c.reached = true;
      }
      for (const e of course.encounters) {
        if (e.sector < startSector) e.resolved = true;
      }
    }

    session = {
      arenaIndex,
      course,
      phase: 'ready',
      readyTimer: 0.85,
      t: 0,
      elapsed: cp?.elapsed || 0,
      stride: 0,
      z: startPos.z,
      x: 0,
      y: 0,
      vy: 0,
      ground: startPos.y,
      lane: 0,
      lean: 0,
      speed: course.cruiseSpeed,
      slide: 0,
      doubleJumped: false,
      vaulting: false,
      gliding: false,
      focusSlow: false,
      magnetActive: false,
      activeMagnetTarget: null,
      boost: 0,
      rush: 0,
      shield: 0,
      stumbleTimer: 0,
      smashTimer: 0,
      consecutiveStumbles: 0,
      launchAt: undefined,
      landedAt: undefined,
      rollAt: undefined,
      winTimer: 0,
      sector: startSector,
      team: profile.team,
      runner: profile.runner,
      charge: cp?.charge || 0,
      gems: cp?.gems || 0,
      right: cp?.right || 0,
      total: cp?.total || 0,
      misses: cp?.misses ? [...cp.misses] : [],
      reviewedCount: 0,
      activeEncounter: null,
      activePromptKey: '',
      captionShown: false
    };

    world.loadCourse(course);
    encounters3D.reset(course);
    encounters3D.updateVisibility(course, session.z, 0, session);

    mode = 'play';
    paused = false;
    document.activeElement?.blur?.();
    show('home', false);
    show('studio', false);
    show('hud', true);
    show('toast', false);
    show('encounterPrompt', false);
    show('rushBtn', false);
    show('magnetBtn', false);
    $('hudArenaName').textContent = arena.name;

    audio.play('checkpoint');
    audio.setMusic(true, false);
    showBanner(`SECTOR ${startSector + 1} · ${arena.sectors[startSector].name.toUpperCase()}`, 'good', 2.4);
    updateHUD();
  } catch (err) {
    console.error(err);
    toast('Could not load this unit. Please try again.');
    exitToHome();
  }
}

function exitToHome() {
  paused = false;
  session = null;
  closeModal();
  audio.setMusic(false);
  audio.stopVoice();
  show('hud', false);
  show('studio', false);
  show('home', true);
  $('rushFX').classList.remove('on');
  mode = 'home';
  renderHomeUI();
}

// ---------------- GAMEPLAY CONTROLS ----------------
function shiftLane(dir) {
  if (!session || paused || session.phase === 'win') return;
  const next = clamp(session.lane + dir, -1, 1);
  if (next !== session.lane) {
    session.lane = next;
    audio.play('lane');
  }
}

function snapLane(lane) {
  if (!session || paused || session.phase === 'win') return;
  const clamped = clamp(lane, -1, 1);
  if (clamped !== session.lane) {
    session.lane = clamped;
    audio.play('lane');
  }
}

function triggerJump() {
  const s = session;
  if (!s || paused || s.phase !== 'run' || s.gliding || s.rush > 0) return;
  // Grounded jump OR mid-air double-jump spin when Scarf Charge >= 2
  if (s.y <= 0.05) {
    s.vy = 10.6;
    s.slide = 0;
    s.vaulting = false;
    s.doubleJumped = false;
    s.launchAt = s.t;
    audio.play('jump');
  } else if (!s.doubleJumped && s.charge >= 2 && s.vy < 4.5) {
    s.vy = 10.2;
    s.doubleJumped = true;
    s.launchAt = s.t;
    audio.play('doubleJump');
    world.spawnBurst(s.x, s.ground + s.y, s.z, 0xffd166, 10, 5, 0.7, 8);
  }
}

function triggerSlide() {
  const s = session;
  if (!s || paused || s.phase !== 'run' || s.gliding || s.rush > 0) return;
  if (s.y > 0.1) s.vy = -15;
  s.slide = 0.82;
  audio.play('slide');
}

function triggerSkyRush() {
  const s = session;
  if (!s || paused || s.phase !== 'run' || s.charge < 5 || s.rush > 0 || s.activeEncounter) return;
  s.charge = 0;
  s.rush = 7.5;
  s.slide = 0;
  s.vy = 0;
  audio.play('rush');
  showBanner('SKY RUSH ACTIVATED!', 'good', 1.8);
  world.spawnBurst(s.x, s.ground + s.y + 1, s.z, 0xffd166, 26, 9, 1.1, 6);
}

function setMagnetHold(on) {
  const s = session;
  if (!s || paused || s.phase !== 'run') return;
  if (s.activeEncounter?.kind !== 'magnet') {
    s.magnetActive = false;
    return;
  }
  if (on && !s.magnetActive) audio.play('magnet');
  s.magnetActive = !!on;
  $('magnetBtn').classList.toggle('active', s.magnetActive);
}

// ---------------- ENCOUNTER RESOLUTION & SIMULATION ----------------
function updateEncounterHUD(s, enc) {
  if (!enc) {
    if (s.activePromptKey) {
      s.activePromptKey = '';
      show('encounterPrompt', false);
      show('magnetBtn', false);
      audio.setMusic(true, false);
    }
    return;
  }

  let sub = '';
  let promptText = enc.prompt;
  let builtText = '';
  let showTools = false;
  let hintText = enc.note;

  if (enc.kind === 'listen') {
    promptText = s.captionShown ? `“${enc.script}”` : enc.prompt;
    showTools = true;
    hintText = 'Press 1–3 or steer into the matching 3D beacon';
  } else if (enc.kind === 'bridge') {
    const st = enc.steps[enc.stepIndex] || enc.steps.at(-1);
    sub = `Step ${Math.min(enc.stepIndex + 1, enc.steps.length)} / ${enc.steps.length}`;
    builtText = st.built || '…';
    hintText = 'Steer onto the next 3D stone slab in sentence order';
  } else if (enc.kind === 'rings') {
    const st = enc.steps[enc.stepIndex] || enc.steps.at(-1);
    sub = `Letter ${Math.min(enc.stepIndex + 1, enc.steps.length)} / ${enc.steps.length}`;
    builtText = st.built;
    showTools = !!enc.audio;
    hintText = 'Weave left & right through the glowing 3D letter rings';
  } else if (enc.kind === 'magnet') {
    sub = `${Math.min(enc.itemIndex + 1, enc.items.length)} / ${enc.items.length}`;
    promptText = `Category: ${enc.category}`;
    hintText = 'Hold Space / Button for matches · Release to pass decoys';
  } else if (enc.kind === 'breach') {
    hintText = 'Steer into the right lane to smash through the repair slab!';
  } else {
    hintText = 'Steer into the matching 3D archway (←/→ or 1–3)';
  }

  const key = `${enc.id}|${enc.stepIndex}|${enc.itemIndex}|${s.captionShown}|${enc.wrongCount}`;
  if (key !== s.activePromptKey) {
    s.activePromptKey = key;
    $('promptTag').textContent = enc.tag;
    $('promptSub').textContent = sub;
    $('promptText').textContent = promptText;
    $('promptBuilt').textContent = builtText;
    show('promptBuilt', !!builtText);
    show('promptTools', showTools);
    show('captionBtn', enc.kind === 'listen');
    $('promptHint').textContent = hintText;
    show('encounterPrompt', true);
    show('magnetBtn', enc.kind === 'magnet');
    audio.setMusic(true, enc.kind === 'listen');
  }
}

function recordAttempt(s, enc, promptStr, answerStr, choicesArr, correct) {
  if (enc.wrongCount === 0) {
    s.total++;
    if (correct) {
      s.right++;
      s.charge = Math.min(5, s.charge + 1);
    } else {
      s.charge = Math.max(0, s.charge - 1);
      s.misses.push({ prompt: promptStr, answer: answerStr, choices: choicesArr, note: enc.note });
    }
  }
}

function stepGameplay(s, dt) {
  s.t += dt;

  if (s.phase === 'win') {
    s.winTimer += dt;
    return;
  }

  if (s.phase === 'ready') {
    s.readyTimer -= dt;
    if (s.readyTimer <= 0) s.phase = 'run';
    return;
  }

  s.elapsed += dt;
  const course = s.course;

  if (s.stumbleTimer > 0) s.stumbleTimer = Math.max(0, s.stumbleTimer - dt);
  if (s.smashTimer > 0) s.smashTimer = Math.max(0, s.smashTimer - dt);
  if (s.boost > 0) s.boost = Math.max(0, s.boost - dt);
  if (s.shield > 0) s.shield = Math.max(0, s.shield - dt);
  if (s.slide > 0) s.slide = Math.max(0, s.slide - dt);
  if (s.rush > 0) {
    s.rush = Math.max(0, s.rush - dt);
    if (s.rush === 0) s.shield = 1.0;
  }

  // Find active embedded 3D encounter (prompt appears cleanly ahead at triggerZ!)
  const enc = course.encounters.find(e => !e.resolved && s.z >= e.triggerZ && s.z <= e.zEnd + 4) || null;
  if (enc !== s.activeEncounter) {
    s.activeEncounter = enc;
    s.captionShown = false;
    s.magnetActive = false;
    s.activeMagnetTarget = null;
    if (!enc) {
      s.gliding = false;
    } else if (enc.kind === 'listen' && !profile.sound) {
      s.captionShown = true;
    }
  }
  updateEncounterHUD(s, enc);

  // Focus Flow speed easing when approaching/navigating a 3D decision plane (never a jarring freeze!)
  s.focusSlow = false;
  if (enc) {
    if ((enc.kind === 'gate' || enc.kind === 'listen' || enc.kind === 'breach') && s.z >= enc.actionZ - 28 && s.z <= enc.actionZ + 1) {
      s.focusSlow = true;
    } else if (enc.kind === 'bridge' && s.z >= enc.zStart - 4 && s.z <= enc.zEnd) {
      s.focusSlow = true;
    } else if (enc.kind === 'rings' && s.z >= enc.zStart && s.z <= enc.zEnd) {
      s.focusSlow = true;
      s.gliding = true;
      s.rush = 0;
    } else if (enc.kind === 'magnet' && s.z >= enc.zStart && s.z <= enc.zEnd) {
      s.focusSlow = true;
      s.rush = 0;
    }
  } else {
    s.gliding = false;
  }

  // Speed calculation
  let speedMult = 1.0;
  if (s.rush > 0) speedMult = 1.48;
  else if (s.boost > 0) speedMult = 1.24;
  else if (s.stumbleTimer > 0) speedMult = 0.55;
  else if (s.focusSlow) speedMult = enc?.kind === 'magnet' ? 0.72 : 0.58;

  s.speed = course.cruiseSpeed * speedMult;
  const prevZ = s.z;
  s.z = Math.min(course.endZ, s.z + s.speed * dt);
  s.stride += s.speed * dt * 1.75;

  // Lateral spring smoothing across the 3 lanes
  const targetX = s.lane * LANE_WIDTH;
  s.lean = clamp((targetX - s.x) * 0.42, -1.2, 1.2);
  s.x += (targetX - s.x) * (1 - Math.exp(-dt * 15));

  // Compute floor support (main deck OR elevated bonus double-deck platform)
  let baseGround = sampleHeight(course, s.z);
  let onElevated = false;
  for (const plat of course.platforms) {
    if (s.z >= plat.zStart - 0.6 && s.z <= plat.zEnd + 0.6 && Math.abs(s.x - plat.lane * LANE_WIDTH) < 1.32) {
      const platY = baseGround + plat.lift;
      if (s.ground + s.y >= platY - 0.65) {
        baseGround = platY;
        onElevated = true;
        break;
      }
    }
  }
  const prevAbsY = s.ground + s.y;
  s.ground = baseGround;
  s.y = Math.max(0, prevAbsY - s.ground);

  // Vertical motion (Sky Rush / Aerial Wind-Ring Glide / Gravity)
  if (s.rush > 0) {
    s.y += (2.1 - s.y) * (1 - Math.exp(-dt * 7));
    s.vy = 0;
  } else if (s.gliding) {
    s.y += (2.05 - s.y) * (1 - Math.exp(-dt * 6));
    s.vy = 0;
  } else if (s.y > 0 || s.vy > 0) {
    s.vy -= 26.5 * dt;
    s.y += s.vy * dt;
    if (s.y <= 0) {
      s.y = 0;
      if (s.doubleJumped || s.vy < -12.5) s.rollAt = s.t;
      s.vy = 0;
      s.doubleJumped = false;
      s.vaulting = false;
      s.landedAt = s.t;
    }
  }

  // Trigger audio automatically when passing the 3D Acoustic Resonance Ring
  if (enc && enc.kind === 'listen' && !enc.audioPlayed && s.z >= enc.zStart + 1) {
    enc.audioPlayed = true;
    if (profile.sound && enc.audio) {
      audio.speakUnitWord(activeBank, enc.audio, () => {
        s.captionShown = true;
      });
    } else {
      s.captionShown = true;
    }
    world.spawnBurst(0, s.ground + 2.4, enc.zStart + 2, 0x38f2e6, 16, 6, 0.85, 4);
  }

  // ---- EMBEDDED 3D ENCOUNTER RESOLUTION ----
  if (enc && !enc.resolved) {
    const vis = encounters3D.getVisual(enc.id);

    if ((enc.kind === 'gate' || enc.kind === 'listen' || enc.kind === 'breach') && prevZ < enc.actionZ && s.z >= enc.actionZ) {
      const choices = enc.choices;
      // Map player's current lane to the closest active choice
      let chosenIdx = choices.length === 2 ? (s.lane <= 0 ? 0 : 1) : s.lane + 1;
      chosenIdx = clamp(chosenIdx, 0, choices.length - 1);
      const chosenVal = choices[chosenIdx];
      const correct = chosenVal === enc.answer;

      recordAttempt(s, enc, enc.kind === 'listen' ? enc.script : enc.prompt, enc.answer, choices, correct);

      if (correct) {
        enc.resolved = true;
        s.gems += 5;
        s.boost = 1.8;
        s.consecutiveStumbles = 0;
        if (enc.kind === 'breach') {
          s.smashTimer = 0.48;
          audio.play('smash');
          world.spawnBurst(s.x, s.ground + 1.6, enc.actionZ, 0xd46233, 32, 10, 1.35, 18);
          world.spawnBurst(s.x, s.ground + 1.8, enc.actionZ, 0xffd166, 14, 8, 0.9, 10);
        } else {
          audio.play('correct');
          world.spawnBurst(s.x, s.ground + 1.8, enc.actionZ, 0xffd166, 22, 8, 0.95, 10);
        }
        if (vis?.lanes[chosenIdx]) vis.lanes[chosenIdx].cleared = true;
        showBanner(`✓ ${enc.summary}`, 'good', 2.0);
        if (enc.audio && enc.kind !== 'listen' && profile.sound) {
          audio.speakUnitWord(activeBank, enc.audio);
        }
      } else {
        enc.wrongCount++;
        audio.play('wrong');
        s.stumbleTimer = 0.6;
        if (vis?.lanes[chosenIdx]) vis.lanes[chosenIdx].eliminated = true;
        world.spawnBurst(s.x, s.ground + 1.6, enc.actionZ, 0xe54b4b, 20, 7, 1.0, 15);
        // Smoothly rewind 20m so player chooses from the remaining physical 3D gates (no neon-green giveaway!)
        s.z = Math.max(enc.zStart - 4, enc.actionZ - 20);
        s.ground = sampleHeight(course, s.z);
        showBanner('That route crumbled — try another lane!', 'warn', 1.8);
      }
    } else if (enc.kind === 'bridge') {
      const stepIdx = enc.stepIndex;
      const st = enc.steps[stepIdx];
      const stepVis = vis?.steps[stepIdx];
      if (st && stepVis && prevZ < stepVis.z - 1.2 && s.z >= stepVis.z - 1.2) {
        let chosenIdx = st.choices.length === 2 ? (s.lane <= 0 ? 0 : 1) : s.lane + 1;
        chosenIdx = clamp(chosenIdx, 0, st.choices.length - 1);
        const correct = st.choices[chosenIdx] === st.answer;

        if (!st._marked) {
          st._marked = true;
          s.total++;
          if (correct) {
            s.right++;
          } else {
            s.misses.push({ prompt: `${st.prompt} (${st.built || 'start'} ___)`, answer: st.answer, choices: st.choices, note: enc.note });
          }
        }

        if (correct) {
          stepVis.resolved = true;
          if (stepVis.platforms[chosenIdx]) stepVis.platforms[chosenIdx].locked = true;
          s.gems += 2;
          s.vy = 8.4;
          s.vaulting = true;
          s.launchAt = s.t;
          audio.play('correct');
          world.spawnBurst(s.x, s.ground + 0.6, stepVis.z, 0x5ef2e6, 16, 7, 0.85, 10);
          enc.stepIndex++;
          if (enc.stepIndex >= enc.steps.length) {
            enc.resolved = true;
            s.charge = Math.min(5, s.charge + 1);
            s.boost = 1.8;
            showBanner(`✓ ${enc.summary}`, 'good', 2.2);
          }
        } else {
          enc.wrongCount++;
          audio.play('wrong');
          s.stumbleTimer = 0.55;
          if (stepVis.platforms[chosenIdx]) stepVis.platforms[chosenIdx].eliminated = true;
          world.spawnBurst(s.x, s.ground + 0.4, stepVis.z, 0xe54b4b, 18, 7, 0.9, 15);
          s.z = stepVis.z - 13.5;
          s.ground = sampleHeight(course, s.z);
          s.vy = 4.5;
          showBanner('Wrong block — pick the next word in order!', 'warn', 1.7);
        }
      }
    } else if (enc.kind === 'rings') {
      const stepIdx = enc.stepIndex;
      const st = enc.steps[stepIdx];
      const stepVis = vis?.steps[stepIdx];
      if (st && stepVis && prevZ < stepVis.z && s.z >= stepVis.z) {
        const chosenIdx = clamp(s.lane + 1, 0, st.choices.length - 1);
        const correct = st.choices[chosenIdx] === st.answer;

        if (!st._marked) {
          st._marked = true;
          s.total++;
          if (correct) {
            s.right++;
          } else {
            s.misses.push({ prompt: `${st.prompt} (${st.built})`, answer: st.answer, choices: st.choices, note: enc.note });
          }
        }

        if (correct) {
          stepVis.resolved = true;
          if (stepVis.rings[chosenIdx]) stepVis.rings[chosenIdx].collected = true;
          s.gems += 2;
          audio.play('correct');
          world.spawnBurst(s.x, s.ground + s.y + 0.5, stepVis.z, 0x5ef2e6, 20, 8, 0.9, 6);
          enc.stepIndex++;
          if (enc.stepIndex >= enc.steps.length) {
            enc.resolved = true;
            s.gliding = false;
            s.charge = Math.min(5, s.charge + 1);
            s.boost = 2.1;
            showBanner(`✓ ${enc.summary}`, 'good', 2.2);
            if (enc.audio && profile.sound) audio.speakUnitWord(activeBank, enc.audio);
          }
        } else {
          enc.wrongCount++;
          audio.play('wrong');
          if (stepVis.rings[chosenIdx]) stepVis.rings[chosenIdx].eliminated = true;
          world.spawnBurst(s.x, s.ground + s.y + 0.5, stepVis.z, 0xe54b4b, 16, 7, 0.85, 6);
          s.z = stepVis.z - 16;
          s.ground = sampleHeight(course, s.z);
          showBanner('Updraft loop — steer through the right letter!', 'warn', 1.6);
        }
      }
    } else if (enc.kind === 'magnet') {
      const idx = enc.itemIndex;
      const item = enc.items[idx];
      const itemVis = vis?.items[idx];
      if (item && itemVis && !itemVis.resolved) {
        const dist = itemVis.z - s.z;
        s.activeMagnetTarget = dist > -1 && dist < 24 ? itemVis : null;
        if (s.z >= itemVis.z - 2.2) {
          itemVis.resolved = true;
          const caught = s.magnetActive;
          const correct = caught === item.match;
          s.total++;
          if (correct) s.right++;
          else s.misses.push({ prompt: item.prompt, answer: item.answer, choices: item.choices, note: enc.note });

          if (caught) {
            itemVis.pulled = true;
            if (correct) {
              s.gems += 3;
              audio.play('correct');
              world.spawnBurst(s.x, s.ground + 1.5, s.z, 0x49f5a0, 16, 7, 0.85, 8);
              showBanner(`Caught: ${item.label} (+3 gems)`, 'good', 1.2);
            } else {
              enc.wrongCount++;
              audio.play('wrong');
              world.spawnBurst(s.x, s.ground + 1.5, s.z, 0xe54b4b, 14, 7, 0.85, 10);
              showBanner(`${item.label} doesn't belong in ${enc.category}`, 'warn', 1.4);
            }
          } else {
            itemVis.passed = true;
            if (correct) {
              s.gems += 2;
              audio.play('gem');
              showBanner(`Good pass: ${item.label}`, 'good', 1.1);
            } else {
              enc.wrongCount++;
              audio.play('wrong');
              showBanner(`Missed match: ${item.label}`, 'warn', 1.4);
            }
          }

          enc.itemIndex++;
          s.activeMagnetTarget = null;
          if (enc.itemIndex >= enc.items.length) {
            enc.resolved = true;
            s.magnetActive = false;
            if (enc.wrongCount <= 1) s.charge = Math.min(5, s.charge + 1);
            s.boost = 1.6;
            showBanner(`Scarf Stream complete · ${enc.category}`, 'good', 2.0);
          }
        }
      }
    }
  }

  // ---- PARKOUR PADS, OBSTACLES, GAPS, GEMS & CHECKPOINTS ----
  for (const pad of course.pads) {
    if (pad.z >= prevZ - 0.5 && pad.z <= s.z + 0.5 && Math.abs(s.x - pad.lane * LANE_WIDTH) < 1.35 && s.y < 0.85) {
      if (pad.kind === 'spring') {
        s.vy = 13.8;
        s.launchAt = s.t;
        s.vaulting = true;
        audio.play('spring');
        world.spawnBurst(s.x, s.ground + 0.3, pad.z, 0xffd166, 14, 7, 0.85, 10);
      } else {
        s.boost = 2.4;
        audio.play('boost');
        world.spawnBurst(s.x, s.ground + 0.4, pad.z, 0x3ef0de, 14, 8, 0.8, 6);
      }
    }
  }

  // Collect golden 3D gems
  for (let i = 0; i < course.gems.length; i++) {
    const g = course.gems[i];
    if (g.taken || g.z < prevZ - 1.2 || g.z > s.z + 1.2) continue;
    const hitDistX = s.rush > 0 ? 5.5 : 1.15;
    const hitDistY = s.rush > 0 ? 3.5 : 1.45;
    if (Math.abs(s.x - g.x) < hitDistX && Math.abs(s.ground + s.y + 0.9 - g.y) < hitDistY) {
      g.taken = true;
      s.gems++;
      audio.play('gem');
    }
  }

  // Obstacles & Gaps (never cost English accuracy! After 2 stumbles, Wind Shield helps cleanly)
  if (s.rush <= 0 && s.shield <= 0 && !s.gliding && s.stumbleTimer <= 0 && !onElevated) {
    for (const obs of course.obstacles) {
      if (obs.z < prevZ - 0.1 || obs.z > s.z + 0.1) continue;
      let hit = false;
      if (obs.kind === 'crate' && Math.abs(s.x - obs.lane * LANE_WIDTH) < 1.12 && s.y < 1.28) hit = true;
      if (obs.kind === 'rail' && s.y < 0.82) hit = true;
      if (obs.kind === 'arch' && (s.slide <= 0 || s.y > 0.25)) hit = true;
      if (hit) {
        s.stumbleTimer = 0.8;
        s.consecutiveStumbles++;
        s.z = Math.max(0, obs.z - 8.5);
        s.ground = sampleHeight(course, s.z);
        s.y = 0;
        s.vy = 0;
        audio.play('stumble');
        world.spawnBurst(s.x, s.ground + 1.0, obs.z, 0xff8c42, 16, 7, 0.85, 14);
        if (s.consecutiveStumbles >= 2) {
          s.shield = 2.6;
          s.consecutiveStumbles = 0;
          showBanner('Wind Shield active — glide past cleanly!', 'good', 1.7);
        } else {
          showBanner(
            obs.kind === 'arch' ? 'Slide under teal gates (S / ↓)!' : obs.kind === 'rail' ? 'Jump red barriers (Space / ↑)!' : 'Switch lanes or jump around obstacles!',
            'warn',
            1.6
          );
        }
        break;
      }
    }

    for (const gap of course.gaps) {
      if (s.z > gap.zStart + 0.35 && s.z < gap.zEnd - 0.35 && s.y < 0.28) {
        s.stumbleTimer = 0.8;
        s.consecutiveStumbles++;
        s.z = Math.max(0, gap.zStart - 9.0);
        s.ground = sampleHeight(course, s.z);
        s.y = 0;
        s.vy = 0;
        audio.play('stumble');
        if (s.consecutiveStumbles >= 2) {
          s.shield = 2.6;
          s.consecutiveStumbles = 0;
          showBanner('Wind Shield active — leap across!', 'good', 1.7);
        } else {
          showBanner('Jump just before the rooftop gap!', 'warn', 1.6);
        }
        break;
      }
    }
  }

  // Sector Checkpoint Arches
  for (const cp of course.checkpoints) {
    if (!cp.reached && s.z >= cp.z) {
      cp.reached = true;
      s.sector = cp.sector;
      s.gems += 10;
      audio.play('checkpoint');
      world.spawnBurst(0, s.ground + 3.0, cp.z, 0x3ef0de, 28, 9, 1.0, 8);
      world.spawnBurst(0, s.ground + 3.5, cp.z, 0xffcb36, 22, 8, 0.9, 8);
      showBanner(`SECTOR ${cp.sector + 1} / 5 · ${cp.name.toUpperCase()} — CHECKPOINT SAVED`, 'good', 3.0);
      saveCheckpoint(profile, profile.unit, s.arenaIndex, {
        sector: cp.sector,
        elapsed: s.elapsed,
        charge: s.charge,
        gems: s.gems,
        right: s.right,
        total: s.total,
        misses: s.misses
      });
    }
  }

  // Summit Reached!
  if (s.z >= course.endZ) {
    s.phase = 'win';
    s.winTimer = 0;
    s.gliding = false;
    s.rush = 0;
    s.activeEncounter = null;
    updateEncounterHUD(s, null);
    audio.setMusic(false);
    audio.play('victory');
    world.spawnBurst(0, s.ground + 3.2, s.z, 0xffcb36, 42, 11, 1.15, 7);
    world.spawnBurst(0, s.ground + 3.6, s.z, 0x3ef0de, 36, 10, 1.0, 7);

    const acc = Math.round((100 * s.right) / Math.max(1, s.total));
    const stars = 1 + (acc >= 70 ? 1 : 0) + (acc >= 90 ? 1 : 0);
    const newlyUnlocked = recordArenaComplete(profile, profile.unit, s.arenaIndex, {
      stars,
      accuracy: acc,
      gems: s.gems,
      elapsed: s.elapsed
    });

    setTimeout(() => {
      if (session === s && mode === 'play') openVictoryModal(newlyUnlocked);
    }, 1700);
  }
}

let lastHudSync = 0;
function updateHUD() {
  const s = session;
  if (!s) return;
  const pct = clamp((s.z / Math.max(1, s.course.endZ)) * 100, 0, 100);
  $('hudSectorText').textContent = `Sector ${s.sector + 1} / 5 · ${s.course.arena.sectors[s.sector].name}`;
  $('hudTimer').textContent = formatTime(s.elapsed);
  $('hudProgressFill').style.width = pct.toFixed(1) + '%';
  $('hudAltitude').textContent = `↑ ${Math.floor(24 + s.ground + s.y)} m`;
  $('hudGems').textContent = String(s.gems);

  const bars = $('hudCharge').children;
  for (let i = 0; i < bars.length; i++) {
    bars[i].classList.toggle('lit', i < s.charge);
  }

  const canRush = s.phase === 'run' && s.charge >= 5 && s.rush <= 0 && !s.activeEncounter;
  show('rushBtn', canRush);
  $('rushFX').classList.toggle('on', s.rush > 0 && s.phase === 'run');
}

// ---------------- MAIN RAF LOOP ----------------
let lastFrame = performance.now();
let slowFrames = 0;
let showcaseT = 0;

function loop(now) {
  const rawDt = (now - lastFrame) * 0.001;
  lastFrame = now;
  const dt = clamp(rawDt, 0.001, 0.06);

  // Adaptive quality scaling for slower school Chromebooks (keeps full 3D smooth!)
  if (rawDt > 0.065) {
    slowFrames++;
    if (slowFrames >= 15) world.setLowQuality(true);
  } else if (slowFrames > 0) {
    slowFrames--;
  }

  if (mode === 'home') {
    showcaseT += dt;
    const state = {
      phase: 'home',
      t: showcaseT,
      team: profile.team,
      runner: profile.runner,
      charge: 4,
      x: 0,
      y: 0,
      z: 0,
      lean: 0
    };
    world.renderShowcase(ARENAS[profile.arena], state, dt, 'home');
  } else if (mode === 'studio') {
    showcaseT += dt;
    studioClock += dt;
    const charge = Number($('scarfRange').value);
    const state = studioPoseState(STUDIO_MOVES[studioMove], showcaseT, studioClock, studioTeam, studioRunner, charge);
    world.renderShowcase(ARENAS[profile.arena], state, dt, 'studio', studioAngle);
  } else if (mode === 'play' && session) {
    if (!paused && !modalId) {
      const subSteps = Math.ceil(dt / 0.016);
      for (let i = 0; i < subSteps; i++) {
        stepGameplay(session, dt / subSteps);
      }
      encounters3D.updateVisibility(session.course, session.z, session.t, session);
      if (now - lastHudSync > 90) {
        updateHUD();
        lastHudSync = now;
      }
    }
    world.renderGameplay(session, session.course, dt);
  }

  requestAnimationFrame(loop);
}

// ---------------- EVENT BINDINGS ----------------
$('unitBtn').onclick = () => {
  audio.unlock();
  audio.play('ui');
  openUnitPicker();
};
$('paceBtn').onclick = () => {
  audio.unlock();
  profile.challenge = !profile.challenge;
  audio.play('ui');
  renderHomeUI();
};
$('arenaList').onclick = e => {
  const card = e.target.closest('[data-arena]');
  if (!card) return;
  audio.unlock();
  const id = Number(card.dataset.arena);
  if (!isArenaUnlocked(profile, profile.unit, id)) {
    audio.play('wrong');
    toast(ARENAS[id].unlockHint);
    return;
  }
  profile.arena = id;
  audio.play('ui');
  renderHomeUI();
};
$('pickKaya').onclick = () => {
  audio.unlock();
  profile.runner = 0;
  audio.play('ui');
  renderHomeUI();
};
$('pickAda').onclick = () => {
  audio.unlock();
  profile.runner = 1;
  audio.play('ui');
  renderHomeUI();
};
$('teamBar').onclick = e => {
  const b = e.target.closest('[data-team]');
  if (!b) return;
  audio.unlock();
  profile.team = Number(b.dataset.team);
  audio.play('ui');
  renderHomeUI();
};
$('studioBtn').onclick = openStudio;
$('startBtn').onclick = () => startArena(profile.arena, false);
$('resumeBtn').onclick = () => startArena(profile.arena, true);
$('soundBtn').onclick = () => {
  audio.unlock();
  profile.sound = !profile.sound;
  audio.setEnabled(profile.sound);
  saveProfile(profile);
  syncTeamTheme();
  audio.play('ui');
};
$('helpBtn').onclick = () => {
  audio.unlock();
  audio.play('ui');
  openHelpModal();
};

// Studio controls
$('studioKaya').onclick = () => {
  studioRunner = 0;
  audio.play('ui');
  syncStudioUI();
};
$('studioAda').onclick = () => {
  studioRunner = 1;
  audio.play('ui');
  syncStudioUI();
};
$('studioTeams').onclick = e => {
  const b = e.target.closest('[data-steam]');
  if (!b) return;
  studioTeam = Number(b.dataset.steam);
  audio.play('ui');
  syncStudioUI();
};
$('scarfRange').oninput = () => syncStudioUI();
$('moveSelect').onchange = e => {
  studioMove = Number(e.target.value);
  studioClock = 0;
  audio.play('ui');
  syncStudioUI();
};
$('prevMove').onclick = () => {
  studioMove = (studioMove - 1 + STUDIO_MOVES.length) % STUDIO_MOVES.length;
  studioClock = 0;
  audio.play('ui');
  syncStudioUI();
};
$('nextMove').onclick = () => {
  studioMove = (studioMove + 1) % STUDIO_MOVES.length;
  studioClock = 0;
  audio.play('ui');
  syncStudioUI();
};
$('studioTurnL').onclick = () => { studioAngle -= 0.5; };
$('studioTurnR').onclick = () => { studioAngle += 0.5; };
$('studioClose').onclick = () => closeStudio(false);
$('studioSave').onclick = () => closeStudio(true);

// HUD buttons
$('pauseBtn').onclick = openPauseModal;
$('rushBtn').onpointerdown = e => {
  e.preventDefault();
  triggerSkyRush();
};
$('magnetBtn').onpointerdown = e => {
  e.preventDefault();
  setMagnetHold(true);
};
$('magnetBtn').onpointerup = () => setMagnetHold(false);
$('magnetBtn').onpointercancel = () => setMagnetHold(false);
$('magnetBtn').onpointerleave = () => setMagnetHold(false);

$('listenBtn').onclick = () => {
  const enc = session?.activeEncounter;
  if (!enc?.audio) return;
  audio.unlock();
  audio.speakUnitWord(activeBank, enc.audio, () => {
    session.captionShown = true;
    updateEncounterHUD(session, enc);
  });
};
$('captionBtn').onclick = () => {
  if (!session?.activeEncounter) return;
  session.captionShown = !session.captionShown;
  updateEncounterHUD(session, session.activeEncounter);
};

// Touch pads
document.querySelectorAll('#touchControls [data-act]').forEach(btn => {
  btn.onpointerdown = e => {
    e.preventDefault();
    const act = btn.dataset.act;
    if (act === 'left') shiftLane(-1);
    else if (act === 'right') shiftLane(1);
    else if (act === 'jump') triggerJump();
    else if (act === 'slide') triggerSlide();
  };
});

// Canvas swipe (gameplay) & drag orbit (Studio)
let pointerSwipe = null;
$('scene3d').onpointerdown = e => {
  if (mode === 'studio') {
    studioDrag = { x: e.clientX, angle: studioAngle, id: e.pointerId };
    $('scene3d').setPointerCapture?.(e.pointerId);
    return;
  }
  if (mode === 'play' && session && !paused && !modalId) {
    if (session.activeEncounter?.kind === 'magnet') {
      setMagnetHold(true);
      return;
    }
    pointerSwipe = { x: e.clientX, y: e.clientY, id: e.pointerId };
    $('scene3d').setPointerCapture?.(e.pointerId);
  }
};
$('scene3d').onpointermove = e => {
  if (studioDrag && e.pointerId === studioDrag.id) {
    studioAngle = studioDrag.angle + ((e.clientX - studioDrag.x) * 6.5) / Math.max(300, window.innerWidth);
  }
};
$('scene3d').onpointerup = e => {
  if (studioDrag && e.pointerId === studioDrag.id) {
    studioDrag = null;
    return;
  }
  if (session?.magnetActive) setMagnetHold(false);
  if (!pointerSwipe || e.pointerId !== pointerSwipe.id) return;
  const dx = e.clientX - pointerSwipe.x;
  const dy = e.clientY - pointerSwipe.y;
  pointerSwipe = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) {
    triggerJump();
  } else if (Math.abs(dx) > Math.abs(dy)) {
    shiftLane(dx > 0 ? 1 : -1);
  } else {
    if (dy < 0) triggerJump();
    else triggerSlide();
  }
};
$('scene3d').onpointercancel = () => {
  studioDrag = null;
  pointerSwipe = null;
  if (session?.magnetActive) setMagnetHold(false);
};

// Modal actions delegation
$('modal').onclick = e => {
  const b = e.target.closest('[data-do]');
  if (!b) return;
  const act = b.dataset.do;
  if (act === 'close') {
    if (modalId === 'pause') {
      paused = false;
      closeModal();
      audio.setMusic(true, session?.activeEncounter?.kind === 'listen');
    } else {
      closeModal();
    }
  } else if (act === 'resume') {
    paused = false;
    closeModal();
    audio.setMusic(true, session?.activeEncounter?.kind === 'listen');
  } else if (act === 'restart') {
    if (session) startArena(session.arenaIndex, false);
  } else if (act === 'next-arena') {
    if (session) {
      const next = Math.min(2, session.arenaIndex + 1);
      profile.arena = next;
      startArena(next, false);
    }
  } else if (act === 'home') {
    exitToHome();
  } else if (act === 'help') {
    openHelpModal();
  } else if (act === 'toggle-sound') {
    profile.sound = !profile.sound;
    audio.setEnabled(profile.sound);
    saveProfile(profile);
    syncTeamTheme();
    openPauseModal();
  } else if (act === 'toggle-teacher') {
    profile.teacherUnlock = !profile.teacherUnlock;
    saveProfile(profile);
    audio.play('ui');
    if (mode === 'home') renderHomeUI();
    openHelpModal();
  } else if (act.startsWith('grade-')) {
    audio.play('ui');
    openUnitPicker(Number(act.slice(6)));
  } else if (act.startsWith('unit-')) {
    profile.unit = act.slice(5);
    audio.play('ui');
    closeModal();
    renderHomeUI();
  } else if (act === 'start-review') {
    reviewIndex = 0;
    reviewRecovered = 0;
    openReviewStep();
  } else if (act.startsWith('rev-')) {
    const idx = Number(act.slice(4));
    const miss = session.misses[reviewIndex];
    const buttons = $('modal').querySelectorAll('.review-choice');
    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (miss.choices[i] === miss.answer) btn.classList.add('right');
      else if (i === idx) btn.classList.add('wrong');
    });
    const ok = miss.choices[idx] === miss.answer;
    audio.play(ok ? 'correct' : 'wrong');
    if (ok) {
      reviewRecovered++;
      session.gems += 2;
    }
    setTimeout(() => {
      reviewIndex++;
      openReviewStep();
    }, ok ? 650 : 1200);
  }
};

// Keyboard Controls
window.addEventListener('keydown', e => {
  if (e.repeat) return;
  if (mode === 'studio') {
    if (e.key === 'Escape') closeStudio(false);
    if (e.key === 'ArrowLeft') studioAngle -= 0.35;
    if (e.key === 'ArrowRight') studioAngle += 0.35;
    return;
  }
  if (modalId) {
    if (e.key === 'Escape' && modalId !== 'victory' && modalId !== 'review') {
      if (modalId === 'pause') {
        paused = false;
        closeModal();
        audio.setMusic(true, session?.activeEncounter?.kind === 'listen');
      } else {
        closeModal();
      }
    }
    return;
  }
  if (mode !== 'play' || !session) return;

  if (e.code === 'KeyP' || e.key === 'Escape' || e.code === 'Escape') {
    e.preventDefault();
    openPauseModal();
    return;
  }
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
    e.preventDefault();
    shiftLane(-1);
  } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
    e.preventDefault();
    shiftLane(1);
  } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    if (session.activeEncounter?.kind === 'magnet') setMagnetHold(true);
    else triggerJump();
  } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
    e.preventDefault();
    triggerSlide();
  } else if (e.key === 'Shift') {
    triggerSkyRush();
  } else if (e.key === '1' || e.key === '2' || e.key === '3') {
    const enc = session.activeEncounter;
    const count =
      enc?.kind === 'bridge'
        ? enc.steps[enc.stepIndex]?.choices.length
        : enc?.kind === 'rings'
          ? enc.steps[enc.stepIndex]?.choices.length
          : enc?.choices?.length;
    if (count === 2) {
      if (e.key === '1') snapLane(-1);
      if (e.key === '2') snapLane(1);
    } else {
      snapLane(Number(e.key) - 2);
    }
  } else if (e.code === 'KeyR' && session.activeEncounter?.audio) {
    audio.speakUnitWord(activeBank, session.activeEncounter.audio);
  } else if (e.code === 'KeyC' && session.activeEncounter?.kind === 'listen') {
    session.captionShown = !session.captionShown;
    updateEncounterHUD(session, session.activeEncounter);
  }
});

window.addEventListener('keyup', e => {
  if (mode === 'play' && session && ['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
    if (session.magnetActive) setMagnetHold(false);
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'play' && session && !paused && !modalId && session.phase !== 'win') {
    openPauseModal();
  }
});

// ---------------- BOOT ----------------
(async () => {
  try {
    lessons = await loadLessons();
  } catch (err) {
    console.error(err);
    lessons = [['g8u7', 'Tourism', 8]];
  }
  renderHomeUI();
  requestAnimationFrame(loop);
})();
