// Procedural skeletal animation system for Kaya & Ada in 3D gameplay and Runner Studio.

const { sin, cos, min, max, abs, PI, exp } = Math;
const TAU = 2 * PI;
const sat = x => min(1, max(0, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = x => {
  const c = sat(x);
  return c * c * (3 - 2 * c);
};
const interval = (x, a, b, c, d) => ease((x - a) / (b - a)) * ease((d - x) / (d - c));

export const STUDIO_MOVES = [
  'Ready',
  'Run',
  'Sprint',
  'Jump',
  'Vault',
  'Slide',
  'Roll',
  'Glide',
  'Smash',
  'Recovery',
  'Sky spin',
  'Sky Rush',
  'Victory'
];

export function selectPose(state) {
  const { phase, t } = state;
  const air = state.y > 0.04;

  if (phase === 'home') return { move: 'Ready', progress: 0 };
  if (phase === 'win') return { move: 'Victory', progress: sat((state.winTimer || 0) / 1.8) };
  if (state.stumbleTimer > 0) {
    return { move: 'Recovery', progress: sat(1 - state.stumbleTimer / 0.85) };
  }
  if (state.smashTimer > 0) {
    return { move: 'Smash', progress: sat(1 - state.smashTimer / 0.45) };
  }
  if (state.gliding) {
    return { move: 'Glide', progress: 0.5 + 0.25 * sin(t * 3.2) };
  }
  if (state.rush > 0) {
    return { move: 'Sky Rush', progress: sat((8 - state.rush) * 2.5) };
  }
  if (state.slide > 0) {
    return { move: 'Slide', progress: sat(1 - state.slide / 0.82) };
  }
  if (air || state.vy > 0.1) {
    if (state.doubleJumped) {
      return { move: 'Sky spin', progress: sat((t - (state.launchAt ?? t)) / 0.72) };
    }
    if (state.vaulting) {
      return { move: 'Vault', progress: sat((t - (state.launchAt ?? t)) / 0.62) };
    }
    return { move: 'Jump', progress: sat((t - (state.launchAt ?? t)) / 0.78) };
  }
  if (state.rollAt !== undefined && t - state.rollAt < 0.46) {
    return { move: 'Roll', progress: sat((t - state.rollAt) / 0.46) };
  }
  if (phase === 'ready') return { move: 'Ready', progress: 0 };
  return { move: state.boost > 0 || state.speed > 12.2 ? 'Sprint' : 'Run', progress: 0 };
}

export function studioPoseState(move, t, clock, team, runner, charge) {
  const loop =
    {
      Jump: 1.55,
      Vault: 1.5,
      Roll: 1.55,
      Slide: 1.75,
      Smash: 1.4,
      Recovery: 1.7,
      'Sky spin': 1.75,
      Victory: 2.5
    }[move] || 2.0;
  const u = (clock % loop) / loop;
  const s = {
    move,
    demo: true,
    t,
    team,
    runner,
    charge,
    progress: u,
    stride: t * (move === 'Sprint' ? 15.5 : 11.5),
    x: 0,
    y: 0,
    z: 0,
    lean: 0,
    vy: 0,
    rush: move === 'Sky Rush' ? 6 : 0
  };
  if (['Ready', 'Run', 'Sprint', 'Sky Rush', 'Glide'].includes(move)) {
    s.progress = 1;
    if (move === 'Glide') s.y = 0.28 + 0.08 * sin(t * 3.5);
  } else if (move === 'Victory') {
    s.progress = sat(u * 1.45);
  } else {
    s.progress = sat((u - 0.12) / 0.66);
    const a = s.progress;
    if (['Jump', 'Vault', 'Recovery', 'Sky spin'].includes(move)) {
      s.y = (move === 'Vault' ? 0.52 : move === 'Recovery' ? 0.24 : 0.65) * sin(a * PI);
      s.vy = 6 * cos(a * PI);
    }
    if (u > 0.78) {
      s.landedAt = t - (u - 0.78) * loop;
      s.move = move === 'Recovery' ? 'Ready' : 'Run';
    } else if (u < 0.12) {
      s.move = 'Run';
    }
  }
  return s;
}

export function animateRig(r, s, dt) {
  const { move, progress: u } = s.demo ? s : selectPose(s);
  const { pivot, hips, spine, head, blink, pack, pony, limbs } = r;
  const t = s.t || 0;
  const f = s.stride || 0;
  const lean = s.lean || 0;
  const team = s.team || 0;

  const run = move === 'Run' || move === 'Sprint';
  const sprint = move === 'Sprint';
  const ready = move === 'Ready';
  const win = move === 'Victory';
  const roll = move === 'Roll';
  const slide = move === 'Slide';
  const jump = move === 'Jump';
  const fly = move === 'Sky Rush';
  const glide = move === 'Glide';
  const smash = move === 'Smash';
  const spin = move === 'Sky spin';
  const vault = move === 'Vault';
  const recover = move === 'Recovery';

  const ex = sin(PI * u);
  const land = s.landedAt === undefined ? 0 : sin(PI * sat((t - s.landedAt) / 0.22));
  const breath = sin(3.4 * t);
  const low = slide ? interval(u, -0.015, 0.14, 0.81, 1) : 0;
  const tuck = roll ? interval(u, 0, 0.19, 0.79, 0.99) : 0;
  const hand = vault ? interval(u, 0, 0.36, 0.62, 1) : 0;
  const turn = spin ? ease((u - 0.06) / 0.83) : 0;
  const gather = jump ? interval(u, -0.02, 0.055, 0.07, 0.19) : 0;
  const happy = win ? interval(u, 0, 0.23, 0.79, 0.995) : 0;

  const flyAmt = fly ? ease(u) : 0;
  const hit = land + gather;
  const weight = ready || win ? 0 : 1;

  let lift = 0.87 + (run ? -0.032 + 0.048 * cos(f * 2) : breath * 0.01) - 0.12 * hit;
  let pitch = -0.046 - 0.016 * breath - 0.34 * hit;
  let yaw = 0;
  let tilt = -lean * 0.24;
  let nod = 0;
  let look = 0;

  if (run) {
    pitch -= sprint ? 0.46 : 0.27;
    yaw = 0.2 * cos(f);
    tilt += 0.048 * sin(f);
  }
  if (ready) {
    yaw = 0.15 + sin(1.7 * t) * 0.035;
    look = -0.16 + sin(1.4 * t) * 0.09;
    tilt += 0.035 * breath;
  }
  if (jump || spin) {
    pitch -= 0.18 + 0.24 * ex;
    tilt += 0.12 * ex;
    yaw += 0.26 * ex;
    lift += 0.02 * ex;
  }
  if (vault) {
    pitch -= 0.31 + 0.65 * hand;
    tilt -= 0.66 * hand;
    yaw += 0.66 * hand;
    lift -= 0.18 * hand;
  }
  if (slide) {
    lift -= 0.64 * low;
    pitch += 0.96 * low;
    tilt += 0.26 * low;
    yaw -= 0.42 * low;
  }
  if (recover) {
    pitch -= 0.9 * (1 - u);
    tilt += 0.28 * ex;
    lift -= 0.4 * (1 - u);
    nod += 0.26 * (1 - u);
  }
  if (roll) {
    lift -= 0.185 * tuck;
    pitch -= 1.25 * tuck;
    tilt -= 0.32 * tuck;
    nod -= 0.74 * tuck;
  }
  if (fly) {
    pitch -= 1.05 * flyAmt;
    tilt += 0.14 * sin(5 * t);
    yaw += 0.18;
    lift += 0.1 * breath;
  }
  if (glide) {
    pitch -= 0.78;
    tilt += -lean * 0.48 + 0.08 * sin(4 * t);
    lift += 0.08 * sin(3.5 * t);
  }
  if (smash) {
    pitch -= 0.52 * ex;
    yaw += 0.85 * sin(u * PI);
    tilt -= 0.28 * ex;
  }
  if (win) {
    pitch -= 0.24 * sin(TAU * u);
    yaw = 0.24 * sin(TAU * u);
    tilt = [-0.16, 0.17, -0.095, 0.08][team] * happy;
    lift += 0.24 * sin(PI * sat((u - 0.09) / 0.52)) - 0.09 * interval(u, 0.55, 0.61, 0.65, 0.73);
    look = -yaw;
    nod = 0.08 * happy;
  }

  const speed = dt < 0 ? 1 : 1 - exp(-dt * 24);
  const follow = (a, b) => mix(a, b, speed);

  pivot.position.set(0, follow(pivot.position.y, lift), 0);
  pivot.rotation.set(roll ? -TAU * ease((u - 0.06) / 0.87) : 0, TAU * turn - lean * 0.34, spin ? -0.38 * ex : 0, 'YXZ');
  hips.position.set(0, -0.106 * tuck, 0);
  hips.rotation.set(0, -yaw * 0.41, -0.07 * lean);
  spine.rotation.set(follow(spine.rotation.x, pitch), follow(spine.rotation.y, yaw * 1.32), follow(spine.rotation.z, tilt), 'ZXY');
  head.rotation.set(follow(head.rotation.x, -pitch * 0.66 + nod), follow(head.rotation.y, -yaw * 0.58 + look), -0.52 * tilt + 0.03 * sin(4 * t));
  blink.scale.y = 1 - 0.96 * interval(t % 3.24, 2.82, 2.894, 2.907, 2.98);

  const bounce = weight * (run ? 0.026 * sin(2 * f - 1.1) : 0.018 * breath) + 0.055 * hit;
  pack.position.y = follow(pack.position.y, 0.345 + bounce);
  pack.rotation.set(0.055 * weight + abs(bounce) * 2, 0.085 * sin(f) * weight, -0.5 * tilt);
  pony.rotation.set(-0.074 + 0.14 * sin(8 * t) + 0.06 * weight + 0.03 * (s.vy || 0), 0.28 + 0.22 * sin(t * 5) + lean, -0.15 * tilt);

  for (const { k, thigh, calf, foot, arm, elbow, hand: palm } of limbs) {
    const stepPhase = f + (k > 0 ? PI : 0);
    const p = sin(stepPhase);
    const q = cos(stepPhase);
    const right = k > 0;
    let leg = 0.105;
    let knee = -0.21;
    let ankle = 0.1;
    let wide = 0.086;
    let shoulder = -0.16;
    let swing = 0.181;
    let bend = 0.37;
    let twist = 0;

    if (run) {
      const swingLeg = max(0, -q);
      const drive = max(0, p);
      leg = 0.355 + (sprint ? 1.06 : 0.91) * p + 0.165 * swingLeg;
      knee = -0.31 - 1.265 * swingLeg - 0.29 * drive;
      ankle = 0.193 - 0.38 * max(0, -p) - 0.23 * swingLeg;
      shoulder = -0.29 - p * (sprint ? 1.04 : 0.87);
      bend = 1.26 + 0.22 * p;
      swing = 0.235;
      twist = -0.12;
    } else if (ready) {
      leg += k * 0.075;
      knee -= right ? 0.03 : 0.071;
      shoulder += 0.055 * breath;
      swing = right ? 0.43 : 0.177;
      bend = right ? 1.02 : 0.36;
      twist = right ? 0.49 : 0;
    } else if (slide) {
      leg = mix(0.24, right ? 1.56 : 2.15, low);
      knee = mix(-0.42, right ? -0.13 : -1.33, low);
      ankle = 0.12;
      wide = 0.195;
      shoulder = right ? 0.25 : -1.82;
      swing = right ? 0.69 : 0.41;
      bend = 0.31;
    } else if (fly) {
      leg = right ? -0.73 : -0.31;
      knee = right ? -0.32 : -0.93;
      ankle = -0.35;
      shoulder = right ? 2.11 : -0.72;
      swing = right ? 0.78 : 1.32;
      bend = 0.21;
    } else if (glide) {
      leg = right ? -0.45 : -0.22;
      knee = right ? -0.42 : -0.75;
      ankle = -0.25;
      shoulder = 0.45;
      swing = 1.32 + 0.08 * sin(t * 5);
      bend = 0.18;
    } else if (smash) {
      leg = 0.6 * ex;
      knee = -0.62 * ex;
      shoulder = right ? 2.4 - 1.9 * u : -0.6;
      swing = right ? 0.35 : 0.75;
      bend = 0.85;
    } else if (roll) {
      leg = 0.45 + 1.81 * tuck;
      knee = -0.57 - 1.55 * tuck;
      ankle = 0.3;
      shoulder = 1.51 + 0.59 * tuck;
      swing = 0.36;
      bend = 0.61 + 0.9 * tuck;
    } else if (vault) {
      leg = right ? 1.66 : 1.2;
      knee = right ? -1.13 : -1.72;
      wide = 0.22 + k * 0.51 * hand;
      shoulder = right ? 0.95 : -0.75;
      swing = right ? 0.18 : 1.28;
      bend = right ? 0.12 : 0.46;
    } else if (recover) {
      leg = right ? 1.58 * (1 - u) : -0.56 * ex;
      knee = right ? -1.83 * (1 - u) : -0.94 * ex;
      shoulder = (right ? 1.53 : 2) * (1 - u);
      swing = 0.39;
      bend = 0.28 + 0.72 * ex;
    } else if (jump || spin) {
      const open = spin ? ex : 0;
      leg = right ? 1.52 + 0.31 * ex : -0.24 + 0.31 * ex;
      knee = right ? -1.27 : -1.19 + 0.64 * open;
      ankle = -0.21;
      wide = 0.16 + 0.59 * open;
      shoulder = right ? -0.77 : 1.77;
      swing = 0.46 + 0.57 * ex + 0.24 * open;
      bend = (right ? 0.57 : 0.75) - 0.31 * ex;
    } else if (win) {
      shoulder = mix(-0.22, [[2.98, -0.32], [2.39, 2.39], [1.37, 0.52], [2.63, 2.18]][team][+right], happy);
      swing += happy * [[0.22, 0.38], [0.65, 0.65], [0.73, 0.83], [1.02, 0.25]][team][+right];
      bend += happy * [[0.15, 0.98], [0.22, 0.22], [0.73, 1.53], [0.02, 0.18]][team][+right];
      leg += happy * (right ? 0.42 : -0.08);
      knee -= happy * (right ? 0.8 : 0.22);
    }

    leg += 0.44 * hit;
    knee -= 0.88 * hit;
    ankle += 0.42 * hit;

    thigh.rotation.set(follow(thigh.rotation.x, leg), 0, follow(thigh.rotation.z, k * wide), 'ZXY');
    calf.rotation.x = follow(calf.rotation.x, knee);
    foot.rotation.x = follow(foot.rotation.x, ankle);
    arm.rotation.set(follow(arm.rotation.x, shoulder), k * twist, follow(arm.rotation.z, k * swing), 'ZXY');
    elbow.rotation.x = follow(elbow.rotation.x, bend);
    palm.rotation.x = 0.12 + 0.23 * hand;
  }

  const wind = run
    ? sprint
      ? 1.15
      : 0.9
    : fly || glide
      ? 1.55
      : jump || spin || vault || roll
        ? 0.95
        : slide
          ? 0.65
          : 0.28;

  return { move, wind, turn, low };
}
