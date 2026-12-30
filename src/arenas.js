// Three distinct 3D Istanbul arenas per unit, unlocked sequentially.
// Each arena is structured as 5 Acts (4 Sectors + 1 Landmark Finale), calibrated for ~10-12 minutes
// of flowing 3D rooftop parkour with physically embedded language encounters spaced ~35-45s apart.

export const ARENAS = [
  {
    id: 0,
    slug: 'galata',
    name: 'Galata Terraces',
    subtitle: 'Sunlit Ottoman Rooftops & Stone Viaducts',
    durationLabel: '10–12 min · 5 Sectors',
    landmarkName: 'Galata Tower',
    unlockHint: 'Available in every unit',
    description:
      'Sprint across sunlit terracotta rooftops, stone townhouses, and arched courtyards as the monumental Galata Tower rises ahead.',
    baseSpeed: 10.2,
    sky: {
      zenith: 0x1a5fb4,
      mid: 0x5ea9e6,
      horizon: 0xfde2b4,
      sunColor: 0xfff1c2,
      sunPos: [-48, 36, -110],
      fogColor: 0xd9ecfa,
      fogDensity: 0.0068,
      hemiSky: 0xfff7e6,
      hemiGround: 0xc27b52,
      hemiIntensity: 1.05,
      sunIntensity: 1.85,
      waterColor: 0x197da8,
      waterDeep: 0x0d4f78,
      cloudColor: 0xfff7eb
    },
    palette: {
      deckMain: 0xc85b35,
      deckAccent: 0xe38452,
      deckSide: 0x7b3a24,
      trim: 0xf3ba48,
      stone: 0xd8c3a5,
      stoneDark: 0x8e7963,
      wood: 0x7a4226,
      teal: 0x14919b,
      crimson: 0xc9352b,
      buildingWalls: [0xe6ccb2, 0xdcb48d, 0xd69f7e, 0xe8d5bc, 0xc9a68b],
      buildingRoofs: [0xb94a2c, 0xcf5c36, 0x9e3f27]
    },
    sectors: [
      { name: 'Karaköy Slopes', deckStyle: 'terracotta', elevationGain: 14, chunks: ['slalom', 'hurdles', 'doubleDeck'] },
      { name: 'Cumba Alleys', deckStyle: 'stone', elevationGain: 18, chunks: ['hurdles', 'ridge', 'slalom'] },
      { name: 'Bellfry Aqueduct', deckStyle: 'terracotta', elevationGain: 20, chunks: ['doubleDeck', 'gapSprint', 'hurdles'] },
      { name: 'Watchman’s Ridge', deckStyle: 'stone', elevationGain: 22, chunks: ['ridge', 'doubleDeck', 'boostRun'] },
      { name: 'Galata Tower Ascent', deckStyle: 'marble', elevationGain: 26, chunks: ['boostRun', 'slalom'], finale: true }
    ],
    // 15 embedded 3D encounters spread across 5 Acts (~1 every 40s of 3D parkour)
    encounterPlan: [
      { sector: 0, type: 'vocab' },
      { sector: 0, type: 'listen' },
      { sector: 0, type: 'clue' },
      { sector: 1, type: 'rings' },
      { sector: 1, type: 'gap' },
      { sector: 1, type: 'vocab' },
      { sector: 2, type: 'bridge' },
      { sector: 2, type: 'listen' },
      { sector: 2, type: 'breach' },
      { sector: 3, type: 'magnet' },
      { sector: 3, type: 'halves' },
      { sector: 3, type: 'rings' },
      { sector: 4, type: 'bridge', finale: true },
      { sector: 4, type: 'breach', finale: true },
      { sector: 4, type: 'dialogue', finale: true }
    ]
  },
  {
    id: 1,
    slug: 'bosphorus',
    name: 'Bosphorus Skyway',
    subtitle: 'Suspended Tram Viaducts & Bridge Cables',
    durationLabel: '10–12 min · 5 Sectors',
    landmarkName: 'Bosphorus Great Pylon',
    unlockHint: 'Complete Galata Terraces in this unit to unlock',
    description:
      'Race across elevated red tramways, maritime ferry piers, and steel suspension spans high above the shimmering Bosphorus strait.',
    baseSpeed: 11.4,
    sky: {
      zenith: 0x0b4b8a,
      mid: 0x3596d4,
      horizon: 0xc2f0ff,
      sunColor: 0xffffff,
      sunPos: [52, 46, -115],
      fogColor: 0xbce6f7,
      fogDensity: 0.0062,
      hemiSky: 0xe6f8ff,
      hemiGround: 0x2c6e8f,
      hemiIntensity: 1.12,
      sunIntensity: 1.95,
      waterColor: 0x0e8fb8,
      waterDeep: 0x084f73,
      cloudColor: 0xffffff
    },
    palette: {
      deckMain: 0x2e5874,
      deckAccent: 0x457b9d,
      deckSide: 0x183145,
      trim: 0xffc845,
      stone: 0xd4e2ec,
      stoneDark: 0x5c768a,
      wood: 0x8f4325,
      teal: 0x00a8b5,
      crimson: 0xd62828,
      buildingWalls: [0xdbe8f0, 0xc3d8e6, 0xe8dfd1, 0xb8cfde],
      buildingRoofs: [0xc43129, 0x2b5e82, 0x3b6e8c]
    },
    sectors: [
      { name: 'Ferry Pier Viaduct', deckStyle: 'tramway', elevationGain: 16, chunks: ['slalom', 'ridge', 'hurdles'] },
      { name: 'Nostalgic Tram Span', deckStyle: 'steel', elevationGain: 20, chunks: ['doubleDeck', 'gapSprint', 'boostRun'] },
      { name: 'Sea Breeze Cables', deckStyle: 'steel', elevationGain: 22, chunks: ['ridge', 'hurdles', 'doubleDeck'] },
      { name: 'Lighthouse Approach', deckStyle: 'tramway', elevationGain: 24, chunks: ['gapSprint', 'boostRun', 'slalom'] },
      { name: 'Great Pylon Crossing', deckStyle: 'steel', elevationGain: 28, chunks: ['boostRun', 'ridge'], finale: true }
    ],
    encounterPlan: [
      { sector: 0, type: 'halves' },
      { sector: 0, type: 'listen' },
      { sector: 0, type: 'vocab' },
      { sector: 1, type: 'rings' },
      { sector: 1, type: 'dialogue' },
      { sector: 1, type: 'gap' },
      { sector: 2, type: 'magnet' },
      { sector: 2, type: 'breach' },
      { sector: 2, type: 'clue' },
      { sector: 3, type: 'bridge' },
      { sector: 3, type: 'listen' },
      { sector: 3, type: 'halves' },
      { sector: 4, type: 'rings', finale: true },
      { sector: 4, type: 'bridge', finale: true },
      { sector: 4, type: 'breach', finale: true }
    ]
  },
  {
    id: 2,
    slug: 'citadel',
    name: 'Twilight Citadel',
    subtitle: 'Domed Bazaar Vaults & Lantern-Lit Spire',
    durationLabel: '10–12 min · 5 Sectors',
    landmarkName: 'Citadel Star Spire',
    unlockHint: 'Complete Bosphorus Skyway in this unit to unlock',
    description:
      'Glide across gilded bazaar domes, lantern-lit stone aqueducts, and starlit skyways in a dramatic sunset-to-midnight climb.',
    baseSpeed: 12.4,
    sky: {
      zenith: 0x161942,
      mid: 0x52316b,
      horizon: 0xf48c5b,
      sunColor: 0xffb36b,
      sunPos: [18, 17, -120],
      fogColor: 0x3b2c59,
      fogDensity: 0.0065,
      hemiSky: 0xffc799,
      hemiGround: 0x261d42,
      hemiIntensity: 0.95,
      sunIntensity: 1.75,
      waterColor: 0x1d2b57,
      waterDeep: 0x0e1433,
      cloudColor: 0xf7b288
    },
    palette: {
      deckMain: 0x4b3b63,
      deckAccent: 0x6f578c,
      deckSide: 0x261c38,
      trim: 0xffcb47,
      stone: 0xa694b5,
      stoneDark: 0x3b2f4f,
      wood: 0x703429,
      teal: 0x1ee3cf,
      crimson: 0xe64848,
      buildingWalls: [0x5d4c73, 0x735b7e, 0x483c63, 0x826378],
      buildingRoofs: [0x3c3457, 0x995843, 0xc78936]
    },
    sectors: [
      { name: 'Grand Bazaar Domes', deckStyle: 'vault', elevationGain: 18, chunks: ['hurdles', 'doubleDeck', 'slalom'] },
      { name: 'Lantern Arcade', deckStyle: 'marble', elevationGain: 22, chunks: ['boostRun', 'ridge', 'gapSprint'] },
      { name: 'Byzantine Aqueduct', deckStyle: 'vault', elevationGain: 24, chunks: ['doubleDeck', 'hurdles', 'boostRun'] },
      { name: 'Starlight Terrace', deckStyle: 'marble', elevationGain: 26, chunks: ['gapSprint', 'ridge', 'doubleDeck'] },
      { name: 'Citadel Star Spire', deckStyle: 'marble', elevationGain: 32, chunks: ['boostRun', 'hurdles'], finale: true }
    ],
    encounterPlan: [
      { sector: 0, type: 'clue' },
      { sector: 0, type: 'breach' },
      { sector: 0, type: 'listen' },
      { sector: 1, type: 'bridge' },
      { sector: 1, type: 'dialogue' },
      { sector: 1, type: 'rings' },
      { sector: 2, type: 'magnet' },
      { sector: 2, type: 'gap' },
      { sector: 2, type: 'halves' },
      { sector: 3, type: 'breach' },
      { sector: 3, type: 'rings' },
      { sector: 3, type: 'bridge' },
      { sector: 4, type: 'magnet', finale: true },
      { sector: 4, type: 'bridge', finale: true },
      { sector: 4, type: 'dialogue', finale: true }
    ]
  }
];

export const LANE_WIDTH = 2.65;

// Builds a continuous 3D course with 5 Sectors (~10-12 minutes of real parkour + 15 embedded 3D encounters).
// Every meter along Z has continuous height, lane width, obstacles, gem arcs, boost pads, and 3D encounter zones.
export function buildArenaCourse(arena, encounters, challenge = false) {
  const speedScale = challenge ? 1.16 : 1.0;
  const cruiseSpeed = arena.baseSpeed * speedScale;
  const segments = [];
  const sectorStarts = [];

  let z = 0;
  let y = 0;
  const allObstacles = [];
  const allGems = [];
  const allPads = [];
  const allGaps = [];
  const allPlatforms = [];
  const allEncounters = [];
  const checkpoints = [];

  // Deterministic pseudo-random per arena for consistent, well-paced chunk layouts
  let seed = (arena.id + 1) * 7919;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const pickLane = () => Math.floor(rand() * 3) - 1;

  function addGemArc(zStart, zEnd, lane, baseYFn, peak = 0, count = 5) {
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const gz = zStart + (zEnd - zStart) * t;
      const gy = baseYFn(gz) + 0.95 + Math.sin(t * Math.PI) * peak;
      allGems.push({ z: gz, x: lane * LANE_WIDTH, y: gy, taken: false });
    }
  }

  function addParkourChunk(chunkType, z0, length, seg) {
    const heightAt = gz => {
      const u = Math.max(0, Math.min(1, (gz - seg.zStart) / (seg.zEnd - seg.zStart)));
      return seg.yStart + (seg.yEnd - seg.yStart) * (u * u * (3 - 2 * u));
    };

    if (chunkType === 'slalom') {
      const step = 19;
      let lane = pickLane();
      for (let cz = z0 + 14; cz < z0 + length - 14; cz += step) {
        const nextLane = lane === 0 ? (rand() < 0.5 ? -1 : 1) : 0;
        // Block the two lanes that are NOT `lane` or block one lane + gem curve
        allObstacles.push({ kind: 'crate', lane: nextLane, z: cz, seg });
        if (rand() < 0.55) {
          const alt = lane === 0 ? -nextLane : -lane;
          allObstacles.push({ kind: 'crate', lane: alt, z: cz, seg });
        }
        addGemArc(cz - 6, cz + 6, lane, heightAt, 0, 5);
        lane = nextLane;
      }
    } else if (chunkType === 'hurdles') {
      let idx = 0;
      for (let cz = z0 + 15; cz < z0 + length - 14; cz += 21) {
        const lane = pickLane();
        const mod = idx % 3;
        if (mod === 0) {
          allObstacles.push({ kind: 'rail', lane: 0, z: cz, seg });
          addGemArc(cz - 5, cz + 5, lane, heightAt, 1.85, 5);
        } else if (mod === 1) {
          allObstacles.push({ kind: 'arch', lane: 0, z: cz, seg });
          addGemArc(cz - 4, cz + 4, lane, heightAt, -0.35, 4);
        } else {
          allObstacles.push({ kind: 'crate', lane: lane, z: cz, seg });
          allObstacles.push({ kind: 'crate', lane: lane === 0 ? 1 : 0, z: cz, seg });
          const safe = lane === 0 ? -1 : -lane;
          addGemArc(cz - 5, cz + 5, safe, heightAt, 0, 4);
        }
        idx++;
      }
    } else if (chunkType === 'doubleDeck') {
      // Elevated bonus platform down one lane with a spring pad leading onto it
      const bonusLane = pickLane();
      const padZ = z0 + 14;
      const platStart = padZ + 7;
      const platEnd = Math.min(z0 + length - 16, platStart + 36);
      const platLift = 2.6;
      allPads.push({ kind: 'spring', lane: bonusLane, z: padZ, seg });
      allPlatforms.push({ lane: bonusLane, zStart: platStart, zEnd: platEnd, lift: platLift, seg });
      addGemArc(platStart + 2, platEnd - 2, bonusLane, gz => heightAt(gz) + platLift, 0.25, 8);
      // Ground obstacles underneath for players who stay low
      for (let cz = platStart + 8; cz < platEnd - 6; cz += 18) {
        const blockLane = bonusLane === 0 ? 1 : 0;
        allObstacles.push({ kind: 'crate', lane: blockLane, z: cz, seg });
      }
      // Tail hurdle
      if (platEnd + 14 < z0 + length - 8) {
        allObstacles.push({ kind: 'rail', lane: 0, z: platEnd + 12, seg });
      }
    } else if (chunkType === 'ridge') {
      // High-energy center speed rail with side barriers and boost pad
      allPads.push({ kind: 'boost', lane: 0, z: z0 + 12, seg });
      addGemArc(z0 + 16, z0 + length - 16, 0, heightAt, 0, 7);
      for (let cz = z0 + 24; cz < z0 + length - 16; cz += 20) {
        allObstacles.push({ kind: 'crate', lane: -1, z: cz, seg });
        allObstacles.push({ kind: 'crate', lane: 1, z: cz, seg });
        if (rand() < 0.6) {
          allObstacles.push({ kind: 'rail', lane: 0, z: cz + 9, seg });
        }
      }
    } else if (chunkType === 'gapSprint') {
      for (let cz = z0 + 18; cz < z0 + length - 18; cz += 26) {
        allGaps.push({ zStart: cz - 1.55, zEnd: cz + 1.55, seg });
        const lane = pickLane();
        addGemArc(cz - 5.5, cz + 5.5, lane, heightAt, 2.25, 5);
        if (cz + 13 < z0 + length - 14) {
          allObstacles.push({ kind: 'arch', lane: 0, z: cz + 12, seg });
        }
      }
    } else {
      // boostRun: thrilling high-speed sprint with boost pads and sweeping coin lanes
      const laneA = pickLane();
      const laneB = laneA === 0 ? 1 : -laneA;
      allPads.push({ kind: 'boost', lane: laneA, z: z0 + 12, seg });
      addGemArc(z0 + 15, z0 + length * 0.5, laneA, heightAt, 0, 7);
      allObstacles.push({ kind: 'rail', lane: 0, z: z0 + length * 0.52, seg });
      allPads.push({ kind: 'boost', lane: laneB, z: z0 + length * 0.62, seg });
      addGemArc(z0 + length * 0.66, z0 + length - 12, laneB, heightAt, 0, 6);
    }
  }

  // Build 5 Sectors. Each sector has 3 embedded 3D encounters separated by rich 3D parkour runs!
  // Math check for ~10-12 minutes per arena:
  //   15 encounters × (~14-20s reading + solving + transition) ≈ 240-290s (~4-4.8 min)
  //   15 parkour stretches + 5 finale/sector transitions:
  //     At ~10.8 m/s average, ~235m per stretch × 15 + finale = ~3,800-4,200m of parkour
  //     3,900m / 10.8 m/s ≈ 360s (~6 min)
  //   Total per arena: ~600-660s = 10 to 11 minutes!
  for (let sIdx = 0; sIdx < arena.sectors.length; sIdx++) {
    const sectorDef = arena.sectors[sIdx];
    const sectorEncounters = encounters.filter(e => e.sector === sIdx);
    sectorStarts.push({ sector: sIdx, name: sectorDef.name, z, y });

    if (sIdx > 0) {
      checkpoints.push({ sector: sIdx, name: sectorDef.name, z, y, reached: false });
    }

    const risePerStretch = sectorDef.elevationGain / Math.max(1, sectorEncounters.length);

    for (let eIdx = 0; eIdx < sectorEncounters.length; eIdx++) {
      const enc = sectorEncounters[eIdx];
      // First stretch of sector 0 starts briskly (135m ≈ 13s) so players hook into flow fast,
      // subsequent stretches are generous 240-275m (~22-26s) of uninterrupted 3D rooftop parkour!
      const isOpening = sIdx === 0 && eIdx === 0;
      const runLength = isOpening ? 145 : sectorDef.finale ? 195 : 245 + Math.round(rand() * 35);
      const seg = {
        kind: 'run',
        sector: sIdx,
        deckStyle: sectorDef.deckStyle,
        zStart: z,
        zEnd: z + runLength,
        yStart: y,
        yEnd: y + risePerStretch * 0.65
      };
      segments.push(seg);

      // Populate parkour chunks along this stretch (leaving clean 24m runway before the encounter)
      const playableEnd = z + runLength - 28;
      let cursor = z + (isOpening ? 16 : 12);
      let chunkIdx = (sIdx * 3 + eIdx) % sectorDef.chunks.length;
      while (cursor + 58 <= playableEnd) {
        const chunkLen = Math.min(76, playableEnd - cursor);
        addParkourChunk(sectorDef.chunks[chunkIdx % sectorDef.chunks.length], cursor, chunkLen, seg);
        cursor += chunkLen + 8;
        chunkIdx++;
      }

      z = seg.zEnd;
      y = seg.yEnd;

      // Now place the physically-embedded 3D language encounter segment!
      let encLength = 42;
      let encRise = risePerStretch * 0.35;
      if (enc.kind === 'bridge') {
        encLength = enc.steps.length * 16 + 18;
        encRise = enc.steps.length * 2.8 + 2;
      } else if (enc.kind === 'rings') {
        encLength = enc.steps.length * 24 + 26;
        encRise = 10;
      } else if (enc.kind === 'magnet') {
        encLength = enc.items.length * 22 + 20;
        encRise = 6;
      } else if (enc.kind === 'breach') {
        encLength = 44;
        encRise = 3.2;
      } else {
        // gate / listen
        encLength = 46;
        encRise = 3.5;
      }

      const encSeg = {
        kind: 'encounter',
        encounterType: enc.kind,
        sector: sIdx,
        deckStyle: sectorDef.deckStyle,
        zStart: z,
        zEnd: z + encLength,
        yStart: y,
        yEnd: y + encRise,
        encounter: enc
      };
      segments.push(encSeg);

      enc.zStart = z;
      enc.zEnd = z + encLength;
      enc.yStart = y;
      enc.yEnd = y + encRise;
      // Trigger prompt visibility early (~58m ahead of the decision plane) so the player reads smoothly in stride!
      enc.triggerZ = z - 44;
      enc.actionZ = z + (enc.kind === 'bridge' ? 8 : enc.kind === 'rings' ? 14 : enc.kind === 'magnet' ? 12 : 24);
      enc.resolved = false;
      enc.stepIndex = 0;
      enc.itemIndex = 0;
      enc.seg = encSeg;
      allEncounters.push(enc);

      z = encSeg.zEnd;
      y = encSeg.yEnd;
    }
  }

  // Final victory runway leading onto the Landmark Summit Terrace
  const summitSeg = {
    kind: 'summit',
    sector: arena.sectors.length - 1,
    deckStyle: 'marble',
    zStart: z,
    zEnd: z + 72,
    yStart: y,
    yEnd: y + 8
  };
  segments.push(summitSeg);
  addPadsAndGemsForSummit(summitSeg, allPads, allGems);
  z = summitSeg.zEnd;
  y = summitSeg.yEnd;

  return {
    arena,
    cruiseSpeed,
    segments,
    sectorStarts,
    checkpoints,
    obstacles: allObstacles,
    gems: allGems,
    pads: allPads,
    gaps: allGaps,
    platforms: allPlatforms,
    encounters: allEncounters,
    endZ: z,
    topY: y
  };
}

function addPadsAndGemsForSummit(seg, pads, gems) {
  pads.push({ kind: 'boost', lane: 0, z: seg.zStart + 10, seg });
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const gz = seg.zStart + 14 + t * 44;
    const gy = seg.yStart + (seg.yEnd - seg.yStart) * t + 1.05;
    gems.push({ z: gz, x: Math.sin(t * Math.PI * 2) * 1.4, y: gy, taken: false });
  }
}

export function sampleHeight(course, z) {
  const segs = course.segments;
  if (!segs.length) return 0;
  if (z <= segs[0].zStart) return segs[0].yStart;
  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i];
    if (z <= seg.zEnd || i === segs.length - 1) {
      const u = Math.max(0, Math.min(1, (z - seg.zStart) / Math.max(0.01, seg.zEnd - seg.zStart)));
      // Smooth S-curve easement for comfortable camera & slope feel
      const ease = u * u * (3 - 2 * u);
      return seg.yStart + (seg.yEnd - seg.yStart) * ease;
    }
  }
  return segs[segs.length - 1].yEnd;
}

export function segmentAt(course, z) {
  for (let i = 0; i < course.segments.length; i++) {
    const seg = course.segments[i];
    if (z <= seg.zEnd) return seg;
  }
  return course.segments[course.segments.length - 1];
}
