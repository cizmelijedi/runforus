// Physically & mentally embedded 3D language encounters built natively in Three.js.
// Zero flat 2D canvas worksheets: every choice is a real 3D architectural portal, breach wall,
// floating sky-bridge slab, spinning wind-ring, or magnetic cargo crystal in world space.

import * as T from '../three.module.min.js';
import { LANE_WIDTH, sampleHeight } from './arenas.js';

const { sin, cos, PI, min, max } = Math;

function makeSignTexture(text, laneNum, style = 'portal', accentHex = '#ffc845') {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = style === 'letter' ? 320 : 300;
  const g = c.getContext('2d');
  const W = c.width;
  const H = c.height;

  // High-contrast engraved dark slate / bronze enamel backdrop
  const bg = g.createLinearGradient(0, 0, 0, H);
  if (style === 'breach') {
    bg.addColorStop(0, '#44261e');
    bg.addColorStop(1, '#1a0d0b');
  } else if (style === 'bridge') {
    bg.addColorStop(0, '#163554');
    bg.addColorStop(1, '#091729');
  } else if (style === 'letter') {
    bg.addColorStop(0, '#0e3c63');
    bg.addColorStop(1, '#061a30');
  } else if (style === 'cargo') {
    bg.addColorStop(0, '#104457');
    bg.addColorStop(1, '#071f2b');
  } else {
    bg.addColorStop(0, '#133154');
    bg.addColorStop(1, '#07162a');
  }

  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(10, 10, W - 20, H - 20, 26);
  g.fill();

  g.strokeStyle = accentHex;
  g.lineWidth = 10;
  g.stroke();

  const sheen = g.createLinearGradient(0, 14, 0, H * 0.42);
  sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sheen;
  g.beginPath();
  g.roundRect(18, 18, W - 36, H * 0.36, 18);
  g.fill();

  // Prominent golden lane badge (1 / 2 / 3) on top-center keystone bar
  const hasBadge = laneNum > 0;
  if (hasBadge) {
    g.fillStyle = accentHex;
    g.beginPath();
    g.roundRect(W * 0.5 - 62, 10, 124, 66, [0, 0, 20, 20]);
    g.fill();
    g.fillStyle = '#071629';
    g.font = '400 50px Lilita, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(laneNum), W * 0.5, 45);
  }

  // Fit text large and crisp below the keystone badge with generous side padding
  const str = String(text || '');
  const maxW = W - 104;
  const topOffset = hasBadge ? 84 : 24;
  const areaH = H - topOffset - 22;

  let fontSize = style === 'letter' ? 190 : 84;
  let lines = [str];
  while (fontSize > 26) {
    g.font = style === 'letter' ? `400 ${fontSize}px Lilita, sans-serif` : `900 ${fontSize}px Nunito, sans-serif`;
    const words = str.split(' ');
    const attempt = [''];
    let overflow = false;
    for (const word of words) {
      const prev = attempt[attempt.length - 1];
      const next = prev ? prev + ' ' + word : word;
      if (g.measureText(next).width <= maxW) {
        attempt[attempt.length - 1] = next;
      } else if (prev && g.measureText(word).width <= maxW) {
        attempt.push(word);
      } else {
        overflow = true;
        break;
      }
    }
    const totalH = attempt.length * fontSize * 1.12;
    if (!overflow && attempt.length <= 3 && totalH <= areaH) {
      lines = attempt;
      break;
    }
    fontSize -= 3;
  }

  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const lineH = fontSize * 1.12;
  const centerY = topOffset + areaH * 0.5;
  const startY = centerY - ((lines.length - 1) * lineH) * 0.5;
  for (let i = 0; i < lines.length; i++) {
    g.fillText(lines[i], W * 0.5, startY + i * lineH, maxW);
  }

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createEncounters3D(world) {
  const { worldGroup, mat, GEO } = world;
  const root = new T.Group();
  worldGroup.add(root);

  const ownedMaterials = [];
  const ownedTextures = [];
  const encounterVisuals = new Map();

  // Dynamic 3D Scarf Magnet Tether Beam (visible during Magnetic Scarf Corridor when holding Space/Touch)
  const beamGeo = new T.CylinderGeometry(0.08, 0.08, 1, 10);
  beamGeo.rotateX(PI / 2);
  const beamMat = new T.MeshBasicMaterial({ color: 0x5ef2e6, transparent: true, opacity: 0.85 });
  const magnetBeam = new T.Mesh(beamGeo, beamMat);
  magnetBeam.visible = false;
  root.add(magnetBeam);

  function trackSignMat(tex) {
    ownedTextures.push(tex);
    // Crisp self-illuminated enamel sign so 3D plaques remain high-contrast in any lighting/sunset!
    const m = new T.MeshBasicMaterial({ map: tex, fog: false });
    ownedMaterials.push(m);
    return m;
  }

  function addBox(parent, m, x, y, z, sx, sy, sz, cast = true) {
    const o = new T.Mesh(GEO.box, m);
    o.position.set(x, y, z);
    o.scale.set(sx, sy, sz);
    o.castShadow = cast;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  }

  function buildEncounterVisual(enc, course) {
    const pal = course.arena.palette;
    const g = new T.Group();
    const record = { group: g, kind: enc.kind, lanes: [], steps: [], items: [], ringBeacon: null };
    const accentCSS = '#' + pal.trim.toString(16).padStart(6, '0');

    if (enc.kind === 'gate' || enc.kind === 'listen') {
      const z = enc.actionZ;
      const y = sampleHeight(course, z);

      // For listening encounters, add a glowing 3D Acoustic Resonance Ring on the approach
      if (enc.kind === 'listen') {
        const ringZ = enc.zStart + 2;
        const ringY = sampleHeight(course, ringZ);
        const beacon = new T.Group();
        beacon.position.set(0, ringY + 2.4, -ringZ);
        const ringMesh = new T.Mesh(GEO.torus, mat(0x38f2e6, 0.2, 0.4, 0x0ec7bc, 0.95));
        ringMesh.scale.set(5.4, 5.4, 0.9);
        beacon.add(ringMesh);
        g.add(beacon);
        record.ringBeacon = beacon;
      }

      // Three monumental 3D architectural portals spanning the 3 lanes
      for (let i = 0; i < enc.choices.length; i++) {
        const lane = i - 1; // -1, 0, +1 (or centered if 2 choices)
        const lx = enc.choices.length === 2 ? (i === 0 ? -LANE_WIDTH : LANE_WIDTH) : lane * LANE_WIDTH;
        const portal = new T.Group();
        portal.position.set(lx, y, -z);

        const pillarMat = mat(pal.stone, 0.65, 0.14);
        const trimMat = mat(pal.trim, 0.28, 0.72);
        const housingMat = mat(0x13243b, 0.42, 0.38);

        // Two sturdy 3D pillars framing this lane's archway
        for (const side of [-1, 1]) {
          addBox(portal, pillarMat, side * 1.2, 2.05, 0, 0.28, 4.1, 0.42);
          addBox(portal, trimMat, side * 1.2, 0.18, 0, 0.38, 0.36, 0.52, false);
          addBox(portal, trimMat, side * 1.2, 4.15, 0, 0.36, 0.24, 0.52, false);
        }

        // Lintel plaque housing mounted proudly in front of the stone pillars (zero edge clipping!)
        addBox(portal, housingMat, 0, 3.74, 0.1, 2.58, 1.4, 0.34);
        addBox(portal, trimMat, 0, 4.5, 0.1, 2.66, 0.12, 0.4, false);

        // Front sign face inset proudly on the lintel fascia
        const tex = makeSignTexture(enc.choices[i], i + 1, 'portal', accentCSS);
        const signMesh = new T.Mesh(GEO.plane, trackSignMat(tex));
        signMesh.position.set(0, 3.74, 0.29);
        signMesh.scale.set(2.5, 1.3, 1);
        portal.add(signMesh);

        // Translucent shimmering 3D energy veil inside the doorway (you physically burst through it!)
        const veilMat = new T.MeshBasicMaterial({
          color: enc.kind === 'listen' ? 0x2cf2de : pal.trim,
          transparent: true,
          opacity: 0.22,
          side: T.DoubleSide
        });
        ownedMaterials.push(veilMat);
        const veil = new T.Mesh(GEO.plane, veilMat);
        veil.position.set(0, 1.55, 0);
        veil.scale.set(2.05, 2.9, 1);
        portal.add(veil);

        // Glowing 3D floor approach chevrons guiding player smoothly into this lane
        const guideStrip = addBox(
          portal,
          mat(pal.teal, 0.25, 0.4, pal.teal, 0.55),
          0,
          0.04,
          7.5,
          1.35,
          0.05,
          12.0,
          false
        );

        g.add(portal);
        record.lanes.push({ index: i, lane: enc.choices.length === 2 ? (i === 0 ? -1 : 1) : lane, x: lx, group: portal, veil, guideStrip, cleared: false, eliminated: false });
      }
    } else if (enc.kind === 'breach') {
      const z = enc.actionZ;
      const y = sampleHeight(course, z);

      // Massive 3D Masonry Breach Wall spanning all 3 lanes
      for (let i = 0; i < enc.choices.length; i++) {
        const lane = enc.choices.length === 2 ? (i === 0 ? -1 : 1) : i - 1;
        const lx = lane * LANE_WIDTH;
        const slab = new T.Group();
        slab.position.set(lx, y, -z);

        // Thick 3D stone & timber breach wall panel with carved metallic border
        addBox(slab, mat(0x7c3b28, 0.84, 0.08), 0, 1.65, 0, 2.48, 3.3, 0.65);
        addBox(slab, mat(pal.trim, 0.3, 0.72), 0, 3.35, 0, 2.56, 0.16, 0.72, false);
        addBox(slab, mat(pal.trim, 0.3, 0.72), 0, 0.12, 0, 2.56, 0.22, 0.72, false);

        // Recessed luminous repair plaque directly on the masonry face
        const tex = makeSignTexture(enc.choices[i], i + 1, 'breach', '#ffbe3b');
        const face = new T.Mesh(GEO.plane, trackSignMat(tex));
        face.position.set(0, 2.05, 0.34);
        face.scale.set(2.3, 1.12, 1);
        slab.add(face);

        // Crack energy accents along the base so it clearly reads as smashable
        const crackBar = addBox(slab, mat(0xff8c42, 0.2, 0.2, 0xff6b2b, 0.8), 0, 0.72, 0.34, 1.85, 0.1, 0.06, false);

        g.add(slab);
        record.lanes.push({ index: i, lane, x: lx, group: slab, crackBar, cleared: false, eliminated: false });
      }
    } else if (enc.kind === 'bridge') {
      // Multi-tier 3D Kinetic Sky-Bridge spanning an open chasm!
      for (let sIdx = 0; sIdx < enc.steps.length; sIdx++) {
        const st = enc.steps[sIdx];
        const tierZ = enc.zStart + 14 + sIdx * 16;
        const tierY = sampleHeight(course, tierZ);
        const tierPlatforms = [];

        for (let i = 0; i < st.choices.length; i++) {
          const lane = st.choices.length === 2 ? (i === 0 ? -1 : 1) : i - 1;
          const lx = lane * LANE_WIDTH;
          const plat = new T.Group();
          plat.position.set(lx, tierY, -tierZ);

          // Floating 3D stone & brass sky-slab with glowing underside rune crystal
          addBox(plat, mat(pal.stone, 0.62, 0.15), 0, -0.32, 0, 2.42, 0.62, 6.2);
          addBox(plat, mat(pal.trim, 0.3, 0.72), 0, 0.02, 0, 2.48, 0.08, 6.28, false);
          addBox(plat, mat(pal.teal, 0.2, 0.3, pal.teal, 0.75), 0, -0.78, 0, 1.5, 0.28, 3.8, false);

          // Angled 3D lectern plaque at the leading edge of the platform so it's crystal-clear in stride
          const holder = new T.Group();
          holder.position.set(0, 1.15, 1.5);
          addBox(holder, mat(0x13243b, 0.4, 0.35), 0, 0, -0.1, 2.38, 1.08, 0.18);
          const tex = makeSignTexture(st.choices[i], i + 1, 'bridge', '#5ef2e6');
          const face = new T.Mesh(GEO.plane, trackSignMat(tex));
          face.position.set(0, 0, 0.01);
          face.scale.set(2.3, 1.0, 1);
          holder.add(face);
          plat.add(holder);

          g.add(plat);
          tierPlatforms.push({ index: i, lane, x: lx, z: tierZ, y: tierY, group: plat, holder, eliminated: false, locked: false });
        }
        record.steps.push({ stepIndex: sIdx, z: tierZ, y: tierY, platforms: tierPlatforms, resolved: false });
      }
    } else if (enc.kind === 'rings') {
      // Aerial 3D Wind-Ring Spelling Stream!
      for (let sIdx = 0; sIdx < enc.steps.length; sIdx++) {
        const st = enc.steps[sIdx];
        const waveZ = enc.zStart + 18 + sIdx * 24;
        const waveY = sampleHeight(course, waveZ) + 2.45;
        const waveRings = [];

        for (let i = 0; i < st.choices.length; i++) {
          const lane = i - 1;
          const lx = lane * LANE_WIDTH;
          const ringGroup = new T.Group();
          ringGroup.position.set(lx, waveY, -waveZ);

          // Spinning 3D Golden-Cyan Wind Ring
          const outer = new T.Mesh(GEO.torus, mat(pal.trim, 0.25, 0.72, 0xffaa00, 0.45));
          outer.scale.set(2.3, 2.3, 1.1);
          ringGroup.add(outer);

          const inner = new T.Mesh(GEO.torus, mat(0x4bf5e8, 0.2, 0.3, 0x1ee3cf, 0.9));
          inner.scale.set(1.88, 1.88, 0.7);
          ringGroup.add(inner);

          // Crisp floating 3D letter crystal centered inside the ring
          const tex = makeSignTexture(st.choices[i], 0, 'letter', '#5ef2e6');
          const core = new T.Mesh(GEO.plane, trackSignMat(tex));
          core.scale.set(1.45, 1.45, 1);
          ringGroup.add(core);

          g.add(ringGroup);
          waveRings.push({ index: i, lane, x: lx, z: waveZ, y: waveY, group: ringGroup, outer, inner, eliminated: false, collected: false });
        }
        record.steps.push({ stepIndex: sIdx, z: waveZ, y: waveY, rings: waveRings, resolved: false });
      }
    } else if (enc.kind === 'magnet') {
      // 3D Magnetic Scarf Cargo Corridor with floating crystal crates down center lane
      for (let i = 0; i < enc.items.length; i++) {
        const item = enc.items[i];
        const iz = enc.zStart + 18 + i * 22;
        const iy = sampleHeight(course, iz) + 2.35;
        const crate = new T.Group();
        crate.position.set(0, iy, -iz);

        // Glowing faceted 3D crystal container with floating word plaque
        const shell = new T.Mesh(GEO.gem, mat(pal.teal, 0.22, 0.5, 0x0ec7bc, 0.65));
        shell.scale.set(1.1, 1.35, 1.1);
        shell.position.y = -0.75;
        crate.add(shell);

        addBox(crate, mat(0x0f253d, 0.38, 0.4), 0, 0.45, -0.1, 3.1, 1.18, 0.22);
        const tex = makeSignTexture(item.label, 0, 'cargo', '#5ef2e6');
        const face = new T.Mesh(GEO.plane, trackSignMat(tex));
        face.position.set(0, 0.45, 0.03);
        face.scale.set(2.98, 1.08, 1);
        crate.add(face);

        g.add(crate);
        record.items.push({ index: i, z: iz, y: iy, group: crate, shell, resolved: false, pulled: false, passed: false, animT: 0 });
      }
    }

    root.add(g);
    encounterVisuals.set(enc.id, record);
    return record;
  }

  function reset(course) {
    while (root.children.length) root.remove(root.children[0]);
    root.add(magnetBeam);
    magnetBeam.visible = false;
    encounterVisuals.clear();
    for (const m of ownedMaterials) m.dispose();
    for (const t of ownedTextures) t.dispose();
    ownedMaterials.length = 0;
    ownedTextures.length = 0;
    if (course) {
      updateVisibility(course, 0, 0, null);
    }
  }

  function updateVisibility(course, playerZ, t, state) {
    if (!course) return;
    for (const enc of course.encounters) {
      const inRange = enc.zEnd > playerZ - 35 && enc.zStart < playerZ + 175;
      let vis = encounterVisuals.get(enc.id);
      if (inRange && !vis) {
        vis = buildEncounterVisual(enc, course);
      } else if (!inRange && vis) {
        root.remove(vis.group);
        encounterVisuals.delete(enc.id);
        continue;
      }
      if (!vis) continue;

      // Animate live 3D encounter geometry
      if (vis.ringBeacon) {
        vis.ringBeacon.rotation.z = t * 1.4;
        const pulse = 1 + sin(t * 4) * 0.06;
        vis.ringBeacon.scale.setScalar(pulse);
      }

      if (vis.kind === 'gate' || vis.kind === 'listen') {
        for (const l of vis.lanes) {
          l.group.visible = !l.eliminated;
          if (l.veil) {
            l.veil.visible = !l.cleared;
            l.veil.material.opacity = 0.18 + 0.09 * sin(t * 4 + l.index);
          }
          if (l.guideStrip && state) {
            const aligned = state.lane === l.lane;
            l.guideStrip.scale.x = aligned ? 1.75 : 1.1;
          }
        }
      } else if (vis.kind === 'breach') {
        for (const l of vis.lanes) {
          l.group.visible = !l.eliminated && !l.cleared;
        }
      } else if (vis.kind === 'bridge') {
        for (const stepRec of vis.steps) {
          for (const p of stepRec.platforms) {
            p.group.visible = !p.eliminated;
            const hover = p.locked ? 0 : sin(t * 2.8 + p.index * 1.7) * 0.14;
            p.group.position.y = p.y + hover;
            if (p.holder) p.holder.visible = !stepRec.resolved;
          }
        }
      } else if (vis.kind === 'rings') {
        for (const stepRec of vis.steps) {
          for (const r of stepRec.rings) {
            r.group.visible = !r.eliminated && !r.collected;
            r.outer.rotation.z = t * 2.2 + r.index;
            r.inner.rotation.z = -t * 3.1;
            r.group.position.y = r.y + sin(t * 3.2 + r.index * 2) * 0.22;
          }
        }
      } else if (vis.kind === 'magnet') {
        for (const it of vis.items) {
          if (it.pulled) {
            it.animT = min(1, it.animT + 0.06);
            if (state) {
              it.group.position.lerp(new T.Vector3(state.x, state.ground + state.y + 1.2, -state.z), 0.22);
            }
            it.group.scale.setScalar(max(0.01, 1 - it.animT));
            if (it.animT >= 0.98) it.group.visible = false;
          } else if (it.passed) {
            it.animT = min(1, it.animT + 0.05);
            it.group.position.y += 0.24;
            it.group.scale.setScalar(max(0.01, 1 - it.animT));
            if (it.animT >= 0.98) it.group.visible = false;
          } else {
            it.shell.rotation.y = t * 2.6 + it.index;
            it.group.position.y = it.y + sin(t * 3.4 + it.index) * 0.2;
          }
        }
      }
    }

    // Update 3D Magnetic Scarf Tether Beam when actively magnetizing cargo
    if (state?.magnetActive && state.activeMagnetTarget) {
      const start = new T.Vector3(state.x, state.ground + state.y + 1.15, -state.z);
      const end = state.activeMagnetTarget.group.position.clone();
      const dist = start.distanceTo(end);
      if (dist > 0.4 && dist < 30) {
        magnetBeam.visible = true;
        magnetBeam.position.copy(start).lerp(end, 0.5);
        magnetBeam.lookAt(end);
        magnetBeam.scale.set(1 + sin(t * 25) * 0.3, 1 + sin(t * 25) * 0.3, dist);
      } else {
        magnetBeam.visible = false;
      }
    } else {
      magnetBeam.visible = false;
    }
  }

  function getVisual(encId) {
    return encounterVisuals.get(encId);
  }

  return { reset, updateVisibility, getVisual };
}
