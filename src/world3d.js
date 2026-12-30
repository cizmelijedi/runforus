// Full 3D Three.js World Renderer:
// - Procedural 3D atmospheric sky dome with sun/moon glow & stars
// - Animated 3D Bosphorus water + distant shoreline hills + cruising 3D ferries
// - Streamed 3D Istanbul architecture per arena (Galata Terraces, Bosphorus Skyway, Twilight Citadel)
// - Hero 3D Landmarks (Galata Tower, Suspension Bridge Pylons, Illuminated Citadel Spire)
// - Live 3D Home & Runner Studio scenes + dynamic chase camera + 3D particle/debris system

import * as T from '../three.module.min.js';
import { LANE_WIDTH, sampleHeight } from './arenas.js';
import { createRunner3D } from './runner3d.js';

const { sin, cos, abs, min, max, PI } = Math;

const GEO = {
  box: new T.BoxGeometry(1, 1, 1),
  cyl: new T.CylinderGeometry(0.5, 0.5, 1, 14),
  cone: new T.ConeGeometry(0.5, 1, 14),
  sphere: new T.SphereGeometry(0.5, 14, 10),
  dome: new T.SphereGeometry(0.5, 14, 10, 0, PI * 2, 0, PI * 0.52),
  gem: new T.OctahedronGeometry(0.46, 0),
  torus: new T.TorusGeometry(0.5, 0.12, 10, 24),
  plane: new T.PlaneGeometry(1, 1)
};

function makeSkyDome(skyCfg, isNight) {
  const geo = new T.SphereGeometry(320, 32, 20);
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenith: { value: new T.Color(skyCfg.zenith) },
      uMid: { value: new T.Color(skyCfg.mid) },
      uHorizon: { value: new T.Color(skyCfg.horizon) },
      uSunColor: { value: new T.Color(skyCfg.sunColor) },
      uSunDir: { value: new T.Vector3(...skyCfg.sunPos).normalize() },
      uNight: { value: isNight ? 1.0 : 0.0 }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uNight;
      varying vec3 vDir;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, -0.25, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(-0.04, 0.28, h));
        col = mix(col, uZenith, smoothstep(0.24, 0.88, h));
        float sunDot = max(dot(d, uSunDir), 0.0);
        col += uSunColor * pow(sunDot, 22.0) * 0.42;
        col += uSunColor * smoothstep(0.9965, 0.9992, sunDot) * 1.1;
        if (uNight > 0.5 && h > 0.08) {
          vec2 starUv = vec2(atan(d.z, d.x) * 26.0, asin(d.y) * 52.0);
          vec2 cell = floor(starUv);
          vec2 f = fract(starUv) - 0.5;
          float rnd = hash(cell);
          if (rnd > 0.945) {
            vec2 jitter = (vec2(hash(cell + 13.7), hash(cell + 71.3)) - 0.5) * 0.55;
            float dist = length(f - jitter);
            float sparkle = smoothstep(0.16, 0.02, dist) * smoothstep(0.08, 0.35, h);
            col += vec3(1.0, 0.95, 0.84) * sparkle * (0.55 + 0.45 * fract(rnd * 97.0));
          }
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  return { mesh: new T.Mesh(geo, mat), mat };
}

function makeWater(skyCfg) {
  const geo = new T.PlaneGeometry(900, 900, 1, 1);
  const mat = new T.ShaderMaterial({
    transparent: false,
    fog: false,
    uniforms: {
      uShallow: { value: new T.Color(skyCfg.waterColor) },
      uDeep: { value: new T.Color(skyCfg.waterDeep) },
      uSunColor: { value: new T.Color(skyCfg.sunColor) },
      uHorizon: { value: new T.Color(skyCfg.fogColor) },
      uTime: { value: 0 },
      uOffsetZ: { value: 0 }
    },
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uShallow;
      uniform vec3 uDeep;
      uniform vec3 uSunColor;
      uniform vec3 uHorizon;
      uniform float uTime;
      uniform float uOffsetZ;
      varying vec3 vWorld;
      void main() {
        vec2 uv = vec2(vWorld.x * 0.045, (vWorld.z + uOffsetZ) * 0.045);
        float w1 = sin(uv.x * 2.1 + uTime * 1.1) * cos(uv.y * 1.7 - uTime * 0.8);
        float w2 = sin((uv.x - uv.y) * 3.4 + uTime * 1.7);
        float crest = smoothstep(0.55, 0.95, (w1 + w2) * 0.5 + 0.45);
        vec3 base = mix(uDeep, uShallow, 0.45 + 0.35 * sin(uv.y * 0.35 + w1));
        base += uSunColor * crest * 0.24;
        float dist = length(vWorld.xz - vec2(0.0, -uOffsetZ));
        float fog = smoothstep(110.0, 340.0, dist);
        gl_FragColor = vec4(mix(base, uHorizon, fog * 0.9), 1.0);
      }
    `
  });
  const mesh = new T.Mesh(geo, mat);
  mesh.rotation.x = -PI / 2;
  return { mesh, mat };
}

export function createWorld3D(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = T.SRGBColorSpace;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(56, 1, 0.2, 420);

  const hemiLight = new T.HemisphereLight(0xfff7e6, 0x8a6450, 1.1);
  scene.add(hemiLight);

  const sunLight = new T.DirectionalLight(0xfff2cc, 1.9);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 110;
  const sc = 26;
  sunLight.shadow.camera.left = -sc;
  sunLight.shadow.camera.right = sc;
  sunLight.shadow.camera.top = sc;
  sunLight.shadow.camera.bottom = -sc;
  sunLight.shadow.bias = -0.0008;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const rimLight = new T.DirectionalLight(0x88d4ff, 0.72);
  scene.add(rimLight);

  // Shared material pool
  const matCache = new Map();
  function mat(color, roughness = 0.72, metalness = 0.08, emissive = 0x000000, emissiveIntensity = 0) {
    const key = `${color}|${roughness}|${metalness}|${emissive}|${emissiveIntensity}`;
    if (!matCache.has(key)) {
      matCache.set(
        key,
        new T.MeshStandardMaterial({
          color,
          roughness,
          metalness,
          emissive,
          emissiveIntensity
        })
      );
    }
    return matCache.get(key);
  }

  function mesh(geo, m, parent, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, castShadow = false) {
    const obj = new T.Mesh(geo, m);
    obj.position.set(x, y, z);
    obj.scale.set(sx, sy, sz);
    obj.castShadow = castShadow;
    obj.receiveShadow = true;
    parent.add(obj);
    return obj;
  }

  // Sky, water, clouds, distant hills, hero landmark
  const envGroup = new T.Group();
  scene.add(envGroup);
  let sky = null;
  let water = null;
  let cloudsGroup = null;
  let ferriesGroup = null;
  let landmarkGroup = null;

  // Dynamic world root (streamed course chunks + encounters + pedestal)
  const worldGroup = new T.Group();
  scene.add(worldGroup);

  const runner = createRunner3D(scene);

  // Studio / Home Rooftop Pedestal
  const pedestalGroup = new T.Group();
  scene.add(pedestalGroup);
  buildPedestal(pedestalGroup);

  function buildPedestal(parent) {
    mesh(GEO.cyl, mat(0x162b46, 0.5, 0.35), parent, 0, -0.34, 0, 3.6, 0.36, 3.6, false);
    mesh(GEO.cyl, mat(0xe6b44c, 0.32, 0.72), parent, 0, -0.14, 0, 3.42, 0.12, 3.42, false);
    mesh(GEO.cyl, mat(0xd8c7aa, 0.62, 0.08), parent, 0, -0.05, 0, 3.16, 0.1, 3.16, false);
    mesh(GEO.torus, mat(0x19a3b0, 0.3, 0.4, 0x0b5866, 0.45), parent, 0, 0.01, 0, 2.7, 2.7, 0.25, false).rotation.x = PI / 2;
    // Surrounding small rooftop terrace for Home/Studio preview
    mesh(GEO.box, mat(0x9e4b2b, 0.78, 0.05), parent, 0, -0.92, -3, 14, 0.8, 16, false);
    mesh(GEO.box, mat(0xd8c3a5, 0.75, 0.05), parent, -6.8, -0.1, -3, 0.55, 1.1, 16, false);
    mesh(GEO.box, mat(0xd8c3a5, 0.75, 0.05), parent, 6.8, -0.1, -3, 0.55, 1.1, 16, false);
    for (let z = -10; z <= 3; z += 4.2) {
      for (const side of [-1, 1]) {
        mesh(GEO.cyl, mat(0x1f3654, 0.4, 0.5), parent, side * 6.8, 1.15, z, 0.16, 1.5, 0.16);
        mesh(GEO.sphere, mat(0xffe17a, 0.2, 0.1, 0xffb703, 0.85), parent, side * 6.8, 2.02, z, 0.34, 0.34, 0.34);
      }
    }
  }

  // Build Hero 3D Landmark per arena
  function buildHeroLandmark(arena) {
    const g = new T.Group();
    const p = arena.palette;
    if (arena.id === 0) {
      // Iconic 3D Galata Tower
      mesh(GEO.cyl, mat(0xd2bda0, 0.78, 0.05), g, 0, 20, 0, 12.5, 40, 12.5);
      mesh(GEO.cyl, mat(0xb59c7e, 0.8, 0.05), g, 0, 39, 0, 13.8, 2.5, 13.8);
      // Observation gallery balcony
      mesh(GEO.cyl, mat(0x3a485e, 0.45, 0.4), g, 0, 41.2, 0, 14.5, 1.4, 14.5);
      // Upper arched drum
      mesh(GEO.cyl, mat(0xdecab0, 0.72, 0.05), g, 0, 45.2, 0, 11.4, 7.2, 11.4);
      for (let i = 0; i < 8; i++) {
        const ang = (i * PI) / 4;
        mesh(GEO.box, mat(0xffe08a, 0.2, 0.1, 0xffb703, 0.75), g, sin(ang) * 5.8, 45.0, cos(ang) * 5.8, 1.5, 3.2, 0.6).rotation.y = ang;
      }
      // Conical slate roof + gold finial spire
      mesh(GEO.cone, mat(0x3b495e, 0.55, 0.22), g, 0, 56.5, 0, 13.6, 16, 13.6);
      mesh(GEO.cyl, mat(0xffc947, 0.25, 0.8), g, 0, 66.5, 0, 0.65, 6.5, 0.65);
      mesh(GEO.sphere, mat(0xffdf6e, 0.2, 0.85, 0xffb703, 0.5), g, 0, 69.8, 0, 1.5, 1.5, 1.5);
    } else if (arena.id === 1) {
      // Monumental Bosphorus Suspension Bridge Twin Pylons
      for (const side of [-1, 1]) {
        const x = side * 22;
        mesh(GEO.box, mat(0xe3edf5, 0.45, 0.45), g, x, 28, 0, 4.2, 58, 4.8);
        mesh(GEO.box, mat(0xc7362e, 0.42, 0.35), g, x, 57.5, 0, 4.6, 2.2, 5.2);
        mesh(GEO.sphere, mat(0xffdf6e, 0.2, 0.2, 0xffb703, 0.9), g, x, 59.5, 0, 1.6, 1.6, 1.6);
      }
      for (const cy of [18, 36, 52]) {
        mesh(GEO.box, mat(0xd3e4f0, 0.45, 0.45), g, 0, cy, 0, 44, 2.4, 3.2);
      }
      // Sweeping golden suspension cables
      for (const side of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
          const t = i / 8;
          const x = side * (22 - t * 20);
          const y = 55 - sin(t * PI * 0.5) * 32;
          mesh(GEO.cyl, mat(0xffc947, 0.3, 0.7), g, x, y * 0.5, 0, 0.28, y, 0.28);
        }
      }
    } else {
      // Illuminated Twilight Citadel & Grand Golden Dome Spire
      mesh(GEO.cyl, mat(0x4b3c66, 0.65, 0.18), g, 0, 14, 0, 26, 28, 26);
      mesh(GEO.dome, mat(0x2d4b6e, 0.35, 0.55), g, 0, 28, 0, 25, 19, 25);
      // Gilded central lantern spire
      mesh(GEO.cyl, mat(0xffc947, 0.25, 0.8), g, 0, 43, 0, 7.5, 14, 7.5);
      for (let i = 0; i < 8; i++) {
        const ang = (i * PI) / 4;
        mesh(GEO.box, mat(0x5ef2e6, 0.15, 0.1, 0x1ee3cf, 1.1), g, sin(ang) * 3.9, 43, cos(ang) * 3.9, 1.4, 7.5, 0.5).rotation.y = ang;
      }
      mesh(GEO.cone, mat(0xffc947, 0.25, 0.85), g, 0, 56, 0, 9, 14, 9);
      mesh(GEO.sphere, mat(0xfff1a8, 0.15, 0.2, 0xffd166, 1.2), g, 0, 64.5, 0, 2.4, 2.4, 2.4);
      // Four flanking illuminated minarets / lantern towers
      for (let i = 0; i < 4; i++) {
        const ang = (i * PI) / 2 + PI / 4;
        const tx = sin(ang) * 18;
        const tz = cos(ang) * 18;
        mesh(GEO.cyl, mat(p.stone, 0.6, 0.15), g, tx, 24, tz, 3.2, 48, 3.2);
        mesh(GEO.cone, mat(0x253257, 0.45, 0.4), g, tx, 52, tz, 3.8, 8.5, 3.8);
        mesh(GEO.sphere, mat(0xffd166, 0.2, 0.2, 0xffb703, 1.0), g, tx, 47.2, tz, 1.9, 1.2, 1.9);
      }
    }
    return g;
  }

  function applyArenaTheme(arena) {
    while (envGroup.children.length) envGroup.remove(envGroup.children[0]);

    const s = arena.sky;
    scene.fog = new T.FogExp2(s.fogColor, s.fogDensity);
    hemiLight.color.setHex(s.hemiSky);
    hemiLight.groundColor.setHex(s.hemiGround);
    hemiLight.intensity = s.hemiIntensity;
    sunLight.color.setHex(s.sunColor);
    sunLight.intensity = s.sunIntensity;
    rimLight.color.setHex(arena.id === 2 ? 0x62f5e6 : 0x99dcff);

    sky = makeSkyDome(s, arena.id === 2);
    envGroup.add(sky.mesh);

    water = makeWater(s);
    envGroup.add(water.mesh);

    // Volumetric 3D cloud clusters (positioned cleanly around skyline, never overlapping text)
    cloudsGroup = new T.Group();
    const cloudMat = mat(s.cloudColor, 0.92, 0.0, arena.id === 2 ? 0x5c2f42 : 0x000000, arena.id === 2 ? 0.25 : 0);
    for (let i = 0; i < 24; i++) {
      const cluster = new T.Group();
      const ang = (i / 24) * PI * 2;
      const dist = 125 + (i % 4) * 32;
      cluster.position.set(cos(ang) * dist, 18 + (i % 5) * 14, sin(ang) * dist);
      for (let k = 0; k < 4; k++) {
        mesh(GEO.sphere, cloudMat, cluster, (k - 1.5) * 7.5, sin(k * 2) * 2.2, cos(k) * 3, 14 + (k % 2) * 6, 6.5 + (k % 3) * 2, 10);
      }
      cloudsGroup.add(cluster);
    }
    envGroup.add(cloudsGroup);

    // Distant smooth rolling Bosphorus shoreline hills
    const hillMat = mat(arena.id === 2 ? 0x221b3d : arena.id === 1 ? 0x457d9e : 0x688ba6, 0.95, 0.0);
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * PI * 2;
      const dist = 225 + (i % 3) * 28;
      const h = 18 + (i % 4) * 7;
      mesh(GEO.dome, hillMat, envGroup, cos(ang) * dist, -34, sin(ang) * dist, 130 + (i % 3) * 35, h * 2, 95);
    }

    // Cruising 3D Bosphorus Ferries down on the water
    ferriesGroup = new T.Group();
    for (let i = 0; i < 5; i++) {
      const ferry = new T.Group();
      mesh(GEO.box, mat(0x162c47, 0.5, 0.2), ferry, 0, 0.6, 0, 3.2, 1.2, 11.5);
      mesh(GEO.box, mat(0xf7f2e4, 0.55, 0.08), ferry, 0, 1.9, -0.5, 2.8, 1.6, 8.2);
      mesh(GEO.cyl, mat(0xffbe2e, 0.4, 0.25), ferry, 0, 3.4, 0.5, 1.1, 2.2, 1.1);
      mesh(GEO.plane, mat(0xdbf6ff, 0.8, 0.0), ferry, 0, 0.15, 9.5, 3.1, 9.0, 1).rotation.x = -PI / 2;
      ferry.userData = {
        side: i % 2 ? 1 : -1,
        baseX: (i % 2 ? 1 : -1) * (34 + i * 16),
        speed: 4.5 + (i % 3) * 1.8,
        offset: i * 55
      };
      ferriesGroup.add(ferry);
    }
    envGroup.add(ferriesGroup);

    landmarkGroup = buildHeroLandmark(arena);
    envGroup.add(landmarkGroup);
  }

  // Streamed 3D course chunk management (each chunk spans CHUNK_LEN metres)
  const CHUNK_LEN = 48;
  const activeChunks = new Map();
  let currentCourse = null;
  let gemPoolMesh = null;
  let gemDummy = new T.Object3D();

  // 3D Particles & Shatter Debris Pool
  const MAX_PARTICLES = 140;
  const particleGeo = new T.BoxGeometry(0.28, 0.28, 0.28);
  const particleMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.2 });
  const particleMesh = new T.InstancedMesh(particleGeo, particleMat, MAX_PARTICLES);
  particleMesh.frustumCulled = false;
  scene.add(particleMesh);
  const particles = Array.from({ length: MAX_PARTICLES }, () => ({
    life: 0,
    maxLife: 1,
    pos: new T.Vector3(),
    vel: new T.Vector3(),
    rot: new T.Euler(),
    spin: new T.Vector3(),
    scale: 1,
    color: new T.Color(0xffd166)
  }));
  let particleCursor = 0;

  function spawnBurst(x, y, z, colorHex, count = 18, speed = 7, scale = 1.0, gravity = 16) {
    for (let i = 0; i < count; i++) {
      const p = particles[particleCursor++ % MAX_PARTICLES];
      p.life = 0.65 + Math.random() * 0.55;
      p.maxLife = p.life;
      p.pos.set(x + (Math.random() - 0.5) * 1.4, y + (Math.random() - 0.5) * 1.0, -z + (Math.random() - 0.5) * 1.2);
      const ang = Math.random() * PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.8);
      p.vel.set(cos(ang) * spd, 2.5 + Math.random() * spd * 0.85, sin(ang) * spd);
      p.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      p.spin.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
      p.scale = scale * (0.55 + Math.random() * 0.8);
      p.gravity = gravity;
      p.color.setHex(colorHex);
    }
  }

  function clearCourse() {
    for (const chunk of activeChunks.values()) {
      worldGroup.remove(chunk);
    }
    activeChunks.clear();
    if (gemPoolMesh) {
      worldGroup.remove(gemPoolMesh);
      gemPoolMesh.dispose();
      gemPoolMesh = null;
    }
  }

  function buildChunk(chunkId) {
    const course = currentCourse;
    const arena = course.arena;
    const pal = arena.palette;
    const g = new T.Group();
    const z0 = chunkId * CHUNK_LEN;
    const z1 = min(course.endZ + 12, z0 + CHUNK_LEN);

    const isGap = z => course.gaps.some(gap => z > gap.zStart && z < gap.zEnd);

    // 1. Build continuous 3D road deck slices (skipping jump gaps and bridge chasms!)
    const sliceLen = 3.0;
    const deckHalfW = LANE_WIDTH * 1.5 + 0.55;
    for (let z = z0; z < z1; z += sliceLen) {
      const midZ = z + sliceLen * 0.5;
      if (isGap(midZ)) continue;

      // Skip main road deck under a Sky-Bridge chasm (so players truly leap across floating 3D word-platforms!)
      const inBridgeChasm = course.encounters.some(
        e => e.kind === 'bridge' && midZ > e.zStart + 5 && midZ < e.zEnd - 5
      );
      if (inBridgeChasm) continue;

      const yA = sampleHeight(course, z);
      const yB = sampleHeight(course, z + sliceLen);
      const dy = yB - yA;
      const len = Math.hypot(sliceLen, dy);
      const slope = Math.atan2(dy, sliceLen);

      const seg = course.segments.find(s => midZ <= s.zEnd) || course.segments.at(-1);
      const style = seg.deckStyle;

      const slice = new T.Group();
      slice.position.set(0, (yA + yB) * 0.5, -midZ);
      slice.rotation.x = slope;

      const mainCol =
        style === 'marble'
          ? pal.stone
          : style === 'tramway'
            ? pal.crimson
            : style === 'steel'
              ? pal.deckMain
              : style === 'vault'
                ? pal.deckMain
                : pal.deckMain;

      // Structural underside beam & rooftop surface
      mesh(GEO.box, mat(pal.deckSide, 0.8, 0.12), slice, 0, -0.58, 0, deckHalfW * 2 + 0.3, 0.9, len + 0.08);
      mesh(GEO.box, mat(mainCol, style === 'steel' ? 0.45 : 0.72, style === 'steel' ? 0.4 : 0.08), slice, 0, -0.08, 0, deckHalfW * 2, 0.18, len + 0.04);

      // Subtle 3D lane divider inlays & metallic parapet rails
      for (const lx of [-LANE_WIDTH * 0.5, LANE_WIDTH * 0.5]) {
        mesh(GEO.box, mat(pal.trim, 0.38, 0.55), slice, lx, 0.02, 0, 0.11, 0.03, len * 0.55);
      }
      for (const side of [-1, 1]) {
        mesh(GEO.box, mat(pal.trim, 0.35, 0.6), slice, side * (deckHalfW - 0.12), 0.12, 0, 0.24, 0.24, len + 0.04);
      }

      // Arena-specific deck details
      if (style === 'tramway') {
        for (const rx of [-LANE_WIDTH - 0.45, -LANE_WIDTH + 0.45, -0.45, 0.45, LANE_WIDTH - 0.45, LANE_WIDTH + 0.45]) {
          mesh(GEO.box, mat(0xdce8f0, 0.32, 0.75), slice, rx, 0.03, 0, 0.07, 0.05, len + 0.05);
        }
      }
      g.add(slice);
    }

    // 2. Elevated double-deck bonus platforms inside this chunk
    for (const plat of course.platforms) {
      if (plat.zEnd < z0 || plat.zStart > z1) continue;
      const pz0 = max(z0, plat.zStart);
      const pz1 = min(z1, plat.zEnd);
      const pMid = (pz0 + pz1) * 0.5;
      const yA = sampleHeight(course, pz0) + plat.lift;
      const yB = sampleHeight(course, pz1) + plat.lift;
      const len = Math.hypot(pz1 - pz0, yB - yA);
      const pGroup = new T.Group();
      pGroup.position.set(plat.lane * LANE_WIDTH, (yA + yB) * 0.5, -pMid);
      pGroup.rotation.x = Math.atan2(yB - yA, pz1 - pz0);
      mesh(GEO.box, mat(pal.teal, 0.4, 0.35), pGroup, 0, -0.14, 0, LANE_WIDTH - 0.22, 0.28, len + 0.06, true);
      mesh(GEO.box, mat(pal.trim, 0.3, 0.7), pGroup, -LANE_WIDTH * 0.44, 0.05, 0, 0.14, 0.12, len + 0.06);
      mesh(GEO.box, mat(pal.trim, 0.3, 0.7), pGroup, LANE_WIDTH * 0.44, 0.05, 0, 0.14, 0.12, len + 0.06);
      g.add(pGroup);
    }

    // 3. 3D Obstacles (arena-themed real 3D geometry with shadows!)
    for (const obs of course.obstacles) {
      if (obs.z < z0 || obs.z >= z1) continue;
      const oy = sampleHeight(course, obs.z);
      const ox = obs.lane * LANE_WIDTH;
      const og = new T.Group();
      og.position.set(ox, oy, -obs.z);

      if (obs.kind === 'crate') {
        if (arena.id === 0) {
          // Terracotta rooftop chimney stack
          mesh(GEO.box, mat(0x9c4529, 0.82, 0.05), og, 0, 0.68, 0, 1.85, 1.36, 1.45, true);
          mesh(GEO.box, mat(pal.stone, 0.72, 0.08), og, 0, 1.42, 0, 2.04, 0.18, 1.62, true);
          mesh(GEO.cyl, mat(0xc9653c, 0.75, 0.05), og, -0.45, 1.72, 0, 0.46, 0.55, 0.46, true);
          mesh(GEO.cyl, mat(0xc9653c, 0.75, 0.05), og, 0.45, 1.72, 0, 0.46, 0.55, 0.46, true);
        } else if (arena.id === 1) {
          // Riveted Bosphorus maritime cargo container
          mesh(GEO.box, mat(0xc9352b, 0.5, 0.38), og, 0, 0.72, 0, 1.96, 1.44, 1.55, true);
          mesh(GEO.box, mat(pal.trim, 0.35, 0.65), og, 0, 1.46, 0, 2.04, 0.14, 1.62, true);
          mesh(GEO.box, mat(0x162c47, 0.45, 0.5), og, 0, 0.72, 0.79, 1.6, 0.22, 0.08);
        } else {
          // Gilded Grand Bazaar spice chest
          mesh(GEO.box, mat(0x63302a, 0.6, 0.22), og, 0, 0.68, 0, 1.9, 1.36, 1.48, true);
          mesh(GEO.box, mat(pal.trim, 0.28, 0.75), og, 0, 1.4, 0, 2.0, 0.18, 1.58, true);
          mesh(GEO.sphere, mat(0xffc947, 0.2, 0.2, 0xff9f1c, 0.8), og, 0, 1.65, 0, 0.42, 0.42, 0.42);
        }
      } else if (obs.kind === 'rail') {
        // Full-width low jump hurdle (crimson & gold)
        const w = LANE_WIDTH * 3 + 0.4;
        for (const side of [-1, 1]) {
          mesh(GEO.cyl, mat(0x1b2d47, 0.45, 0.5), og, side * (w * 0.5), 0.55, 0, 0.24, 1.1, 0.24, true);
          mesh(GEO.sphere, mat(pal.trim, 0.3, 0.7), og, side * (w * 0.5), 1.15, 0, 0.34, 0.34, 0.34);
        }
        mesh(GEO.box, mat(pal.crimson, 0.45, 0.2, 0x8a1111, 0.35), og, 0, 0.82, 0, w, 0.36, 0.36, true);
        mesh(GEO.box, mat(0xfff1c7, 0.4, 0.1), og, 0, 0.82, 0.19, w * 0.92, 0.1, 0.05);
      } else if (obs.kind === 'arch') {
        // High slide-under timber/teal pergola gate
        const w = LANE_WIDTH * 3 + 0.6;
        for (const side of [-1, 1]) {
          mesh(GEO.box, mat(0x182b45, 0.45, 0.45), og, side * (w * 0.5), 1.45, 0, 0.38, 2.9, 0.45, true);
          mesh(GEO.sphere, mat(pal.trim, 0.3, 0.7), og, side * (w * 0.5), 3.0, 0, 0.44, 0.44, 0.44);
        }
        mesh(GEO.box, mat(pal.teal, 0.38, 0.25, 0x055966, 0.4), og, 0, 2.1, 0, w + 0.3, 1.05, 0.52, true);
        mesh(GEO.box, mat(pal.trim, 0.28, 0.75), og, 0, 1.56, 0, w + 0.2, 0.14, 0.58);
      }
      g.add(og);
    }

    // 4. 3D Spring Pads & Speed Boost Strips
    for (const pad of course.pads) {
      if (pad.z < z0 || pad.z >= z1) continue;
      const py = sampleHeight(course, pad.z);
      const px = pad.lane * LANE_WIDTH;
      const pg = new T.Group();
      pg.position.set(px, py + 0.05, -pad.z);
      if (pad.kind === 'spring') {
        mesh(GEO.cyl, mat(0x182c47, 0.4, 0.5), pg, 0, 0.08, 0, 2.0, 0.16, 2.0);
        mesh(GEO.cyl, mat(0xffbe2e, 0.25, 0.5, 0xff9f1c, 0.8), pg, 0, 0.2, 0, 1.55, 0.16, 1.55);
        mesh(GEO.torus, mat(0xfff5b5, 0.2, 0.3, 0xffd166, 0.9), pg, 0, 0.42, 0, 1.4, 1.4, 0.35).rotation.x = PI / 2;
      } else {
        mesh(GEO.box, mat(0x102845, 0.4, 0.4), pg, 0, 0.03, 0, 2.15, 0.06, 4.4);
        for (let k = -1; k <= 1; k++) {
          mesh(GEO.box, mat(0x2cf2de, 0.2, 0.2, 0x0ed4c0, 0.95), pg, 0, 0.08, k * 1.25, 1.65, 0.05, 0.42);
        }
      }
      g.add(pg);
    }

    // 5. Sector Checkpoint Archways
    for (const cp of course.checkpoints) {
      if (cp.z < z0 || cp.z >= z1) continue;
      const cy = sampleHeight(course, cp.z);
      const cg = new T.Group();
      cg.position.set(0, cy, -cp.z);
      const span = LANE_WIDTH * 3 + 1.8;
      for (const side of [-1, 1]) {
        mesh(GEO.box, mat(pal.stone, 0.65, 0.1), cg, side * (span * 0.5), 3.4, 0, 0.95, 6.8, 0.95, true);
        mesh(GEO.cyl, mat(pal.trim, 0.28, 0.75), cg, side * (span * 0.5), 7.1, 0, 1.15, 0.55, 1.15);
        mesh(GEO.sphere, mat(0x63fff0, 0.15, 0.2, 0x1ee3cf, 1.1), cg, side * (span * 0.5), 7.85, 0, 0.85, 0.85, 0.85);
      }
      mesh(GEO.box, mat(0x152c4a, 0.4, 0.35), cg, 0, 6.55, 0, span + 1.2, 1.15, 0.85, true);
      mesh(GEO.box, mat(pal.trim, 0.28, 0.75), cg, 0, 5.95, 0, span + 1.0, 0.18, 0.95);
      g.add(cg);
    }

    // 6. Rich 3D Flanking Istanbul Cityscape (left & right sides!)
    for (let bz = z0 + 6; bz < z1; bz += 13.5) {
      const roadY = sampleHeight(course, bz);
      const hSeed = Math.abs(Math.sin(bz * 12.9898 + arena.id * 78.233) * 43758.5453) % 1;
      for (const side of [-1, 1]) {
        const sSeed = Math.abs(Math.sin((bz + side * 37) * 91.7) * 19283.1) % 1;
        const dist = 12.5 + sSeed * 11.5;
        const bx = side * dist;

        if (arena.id === 1 && sSeed > 0.45) {
          // Arena 2: Towering steel bridge support pylons & maritime beacons rising out of the Bosphorus
          const pylonH = roadY + 26;
          mesh(GEO.box, mat(0xd3e3ef, 0.45, 0.42), g, bx, roadY - pylonH * 0.5 + 14, -bz, 2.4, pylonH + 14, 2.6);
          mesh(GEO.box, mat(pal.crimson, 0.45, 0.3), g, bx, roadY + 14.5, -bz, 2.9, 1.4, 3.0);
          mesh(GEO.sphere, mat(0xffe17a, 0.2, 0.2, 0xffb703, 0.9), g, bx, roadY + 16.0, -bz, 0.85, 0.85, 0.85);
          continue;
        }

        const bw = 6.5 + hSeed * 4.5;
        const bd = 7.5 + sSeed * 3.5;
        const bh = 16 + hSeed * 14;
        const topY = roadY - 1.5 + (sSeed - 0.5) * 6.5;
        const wallCol = pal.buildingWalls[Math.floor(sSeed * pal.buildingWalls.length)];
        const roofCol = pal.buildingRoofs[Math.floor(hSeed * pal.buildingRoofs.length)];

        // Main building mass
        mesh(GEO.box, mat(wallCol, 0.78, 0.05), g, bx, topY - bh * 0.5, -bz, bw, bh, bd);

        // Ottoman cumba overhang on upper story
        mesh(GEO.box, mat(pal.wood, 0.75, 0.05), g, bx - side * (bw * 0.14), topY - 2.6, -bz, bw * 0.96, 3.8, bd * 0.72);

        // Warm lit windows facing the track
        const winMat = mat(
          arena.id === 2 ? 0xffcb66 : 0x2a4f6e,
          0.35,
          0.25,
          arena.id === 2 ? 0xff9f1c : 0x000000,
          arena.id === 2 ? 0.95 : 0
        );
        for (let row = 0; row < 3; row++) {
          for (let col = -1; col <= 1; col += 2) {
            mesh(GEO.box, winMat, g, bx - side * (bw * 0.5 + 0.05), topY - 2.4 - row * 3.6, -bz + col * 1.9, 0.14, 1.8, 1.25);
          }
        }

        // Roof style: pitched terracotta in Galata, gilded/lead Bazaar Domes in Twilight Citadel
        if (arena.id === 2) {
          mesh(GEO.dome, mat(roofCol, 0.45, 0.4), g, bx, topY, -bz, bw * 0.95, 4.8 + hSeed * 2.5, bd * 0.95);
          mesh(GEO.cyl, mat(pal.trim, 0.3, 0.75), g, bx, topY + 2.8 + hSeed * 1.2, -bz, 0.3, 1.8, 0.3);
        } else {
          mesh(GEO.cone, mat(roofCol, 0.76, 0.06), g, bx, topY + 2.2, -bz, bw * 1.32, 4.4, bd * 1.32).rotation.y = PI / 4;
        }

        // Tall Istanbul cypress tree placed cleanly in the courtyard gap between buildings
        if (hSeed > 0.65 && arena.id !== 1) {
          const tx = bx - side * (bw * 0.52 + 1.15);
          const tz = -bz + bd * 0.5 + 2.4;
          mesh(GEO.cyl, mat(0x52311f, 0.85, 0.0), g, tx, topY - 4.2, tz, 0.42, 2.8, 0.42);
          mesh(GEO.cone, mat(arena.id === 2 ? 0x1a423e : 0x265c3b, 0.82, 0.0), g, tx, topY + 0.6, tz, 2.0, 7.6, 2.0);
        }
      }
    }

    // 7. Side streetlamps / Twilight lantern posts along track edge
    for (let lz = z0 + 4; lz < z1; lz += 16) {
      if (isGap(lz)) continue;
      const ly = sampleHeight(course, lz);
      for (const side of [-1, 1]) {
        const lx = side * (deckHalfW + 0.15);
        mesh(GEO.cyl, mat(0x1b2c42, 0.45, 0.5), g, lx, ly + 1.4, -lz, 0.15, 2.8, 0.15);
        mesh(
          GEO.sphere,
          mat(0xffe787, 0.2, 0.1, arena.id === 2 ? 0xffa62b : 0xffcc4d, arena.id === 2 ? 1.15 : 0.65),
          g,
          lx,
          ly + 2.95,
          -lz,
          0.38,
          0.46,
          0.38
        );
      }
    }

    // 8. Summit Celebration Terrace at endZ
    if (z1 >= course.endZ) {
      const sy = course.topY;
      const sz = -course.endZ;
      mesh(GEO.cyl, mat(pal.stone, 0.55, 0.15), g, 0, sy - 0.5, sz - 6, 18, 1.0, 18);
      mesh(GEO.cyl, mat(pal.trim, 0.3, 0.72), g, 0, sy + 0.04, sz - 6, 14, 0.12, 14);
      for (let i = 0; i < 8; i++) {
        const ang = (i * PI) / 4;
        mesh(GEO.cyl, mat(pal.stone, 0.6, 0.1), g, cos(ang) * 8.2, sy + 3.2, sz - 6 + sin(ang) * 8.2, 0.75, 6.4, 0.75);
        mesh(GEO.sphere, mat(0xffe37a, 0.2, 0.2, 0xffb703, 1.1), g, cos(ang) * 8.2, sy + 6.7, sz - 6 + sin(ang) * 8.2, 0.85, 0.85, 0.85);
      }
    }

    worldGroup.add(g);
    activeChunks.set(chunkId, g);
  }

  function loadCourse(course) {
    clearCourse();
    currentCourse = course;
    applyArenaTheme(course.arena);
    runner.reset();

    // Create instanced 3D golden gems pool (rendered in sliding window around player)
    const gemMat = new T.MeshStandardMaterial({
      color: 0xffc425,
      emissive: 0xe68200,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.65
    });
    gemPoolMesh = new T.InstancedMesh(GEO.gem, gemMat, 160);
    gemPoolMesh.frustumCulled = false;
    worldGroup.add(gemPoolMesh);

    streamChunks(0);
  }

  function streamChunks(playerZ) {
    if (!currentCourse) return;
    const minChunk = max(0, Math.floor((playerZ - 48) / CHUNK_LEN));
    const maxChunk = min(Math.ceil((currentCourse.endZ + 12) / CHUNK_LEN), Math.floor((playerZ + 190) / CHUNK_LEN));
    for (const [id, groupObj] of activeChunks) {
      if (id < minChunk || id > maxChunk) {
        worldGroup.remove(groupObj);
        activeChunks.delete(id);
      }
    }
    for (let id = minChunk; id <= maxChunk; id++) {
      if (!activeChunks.has(id)) buildChunk(id);
    }
  }

  // Smooth spring camera state
  const camPos = new T.Vector3(0, 5.5, 9);
  const camLook = new T.Vector3(0, 2.0, -14);
  let currentFov = 56;
  let lastW = 0;
  let lastH = 0;
  let qualityLow = false;

  function setLowQuality(low) {
    if (qualityLow === low) return;
    qualityLow = low;
    renderer.shadowMap.enabled = !low;
    lastW = 0; // force DPR resize
  }

  function resize(w, h) {
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    const maxDpr = qualityLow ? 1.0 : 1.75;
    renderer.setPixelRatio(min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(w, h, false);
    camera.aspect = w / max(1, h);
    camera.updateProjectionMatrix();
  }

  function updateParticles(dt) {
    let active = 0;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i];
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) continue;
      p.vel.y -= (p.gravity ?? 16) * dt;
      p.pos.addScaledVector(p.vel, dt);
      p.rot.x += p.spin.x * dt;
      p.rot.y += p.spin.y * dt;
      p.rot.z += p.spin.z * dt;
      const frac = max(0, p.life / p.maxLife);
      gemDummy.position.copy(p.pos);
      gemDummy.rotation.copy(p.rot);
      gemDummy.scale.setScalar(p.scale * frac);
      gemDummy.updateMatrix();
      particleMesh.setMatrixAt(active, gemDummy.matrix);
      particleMesh.setColorAt(active, p.color);
      active++;
    }
    particleMesh.count = active;
    particleMesh.instanceMatrix.needsUpdate = true;
    if (particleMesh.instanceColor) particleMesh.instanceColor.needsUpdate = true;
  }

  // Render live Home screen OR Runner Studio in the exact same real 3D engine!
  function renderShowcase(arena, state, dt, mode, studioAngle = 2.75) {
    resize(window.innerWidth, window.innerHeight);
    worldGroup.visible = false;
    pedestalGroup.visible = true;

    const t = state.t || 0;
    if (sky) sky.mesh.position.set(0, 0, 0);
    if (water) {
      water.mesh.position.set(0, -18, 0);
      water.mat.uniforms.uTime.value = t;
      water.mat.uniforms.uOffsetZ.value = 0;
    }
    if (landmarkGroup) {
      landmarkGroup.position.set(mode === 'studio' ? 34 : 24, -29, -104);
      landmarkGroup.rotation.y = sin(t * 0.12) * 0.08;
    }
    if (ferriesGroup) {
      ferriesGroup.position.set(0, -17.6, 0);
      for (const f of ferriesGroup.children) {
        const u = f.userData;
        f.position.set(u.baseX, 0, ((t * u.speed + u.offset) % 180) - 110);
      }
    }

    sunLight.position.set(-22, 32, 18);
    sunLight.target.position.set(0, 1, 0);
    rimLight.position.set(18, 12, -16);

    runner.root.position.set(0, 0, 0);
    runner.root.rotation.set(0, mode === 'studio' ? studioAngle : 2.68 + sin(t * 0.45) * 0.16, 0);
    runner.pose(state);

    const portrait = window.innerWidth / max(1, window.innerHeight) < 0.92;
    if (mode === 'studio') {
      const shiftX = portrait ? 0 : 1.15;
      camera.fov = portrait ? 46 : 42;
      camera.position.set(shiftX, portrait ? 1.55 : 1.48, portrait ? 5.6 : 4.75);
      camera.lookAt(shiftX, portrait ? 0.92 : 1.04, 0);
    } else {
      // Home screen: frame Kaya/Ada on the right side (desktop) or upper center (mobile) with Istanbul landmark behind!
      const offsetX = portrait ? 0 : -1.55;
      camera.fov = portrait ? 50 : 46;
      camera.position.set(offsetX + sin(t * 0.35) * 0.28, portrait ? 1.95 : 1.72, portrait ? 6.6 : 5.55);
      camera.lookAt(offsetX, portrait ? 1.1 : 1.15, -3.5);
    }
    camera.updateProjectionMatrix();
    updateParticles(dt);
    renderer.render(scene, camera);
  }

  // Main 3D gameplay frame
  function renderGameplay(state, course, dt) {
    resize(window.innerWidth, window.innerHeight);
    worldGroup.visible = true;
    pedestalGroup.visible = false;

    const t = state.t;
    streamChunks(state.z);

    // Runner placement in 3D world
    runner.root.position.set(state.x, state.ground + state.y, -state.z);
    runner.root.rotation.set(0, state.phase === 'win' ? PI : 0, 0);
    runner.pose(state);

    // Sky, water, clouds, ferries, and Hero Landmark track smoothly with the player's journey!
    const playerWorldY = state.ground + state.y;
    const playerWorldZ = -state.z;
    if (sky) sky.mesh.position.set(state.x, playerWorldY, playerWorldZ);
    if (water) {
      water.mesh.position.set(0, -24 + min(12, state.ground * 0.12), playerWorldZ - 40);
      water.mat.uniforms.uTime.value = t;
      water.mat.uniforms.uOffsetZ.value = state.z;
    }
    if (cloudsGroup) {
      cloudsGroup.position.set(0, playerWorldY * 0.35, playerWorldZ - 20);
      cloudsGroup.rotation.y = t * 0.008;
    }
    if (ferriesGroup) {
      ferriesGroup.position.set(0, (water ? water.mesh.position.y : -24) + 0.4, playerWorldZ);
      for (const f of ferriesGroup.children) {
        const u = f.userData;
        f.position.set(u.baseX, 0, ((t * u.speed + u.offset) % 240) - 140);
      }
    }
    if (landmarkGroup) {
      // Hero 3D Landmark looms ahead and draws genuinely closer as you advance from 0% -> 100%!
      const prog = min(1, state.z / max(1, course.endZ));
      const aheadDist = 185 - prog * 150;
      const sideOffset = (1 - prog) * (course.arena.id === 0 ? 22 : course.arena.id === 1 ? 0 : -18);
      landmarkGroup.position.set(sideOffset, course.topY - 38 + prog * 26, -(state.z + aheadDist));
    }

    // Dynamic shadow-casting sun follows the runner
    sunLight.position.set(state.x - 18, playerWorldY + 30, playerWorldZ + 14);
    sunLight.target.position.set(state.x, playerWorldY, playerWorldZ - 14);
    rimLight.position.set(state.x + 16, playerWorldY + 12, playerWorldZ - 22);

    // Update visible 3D gems in instanced pool
    if (gemPoolMesh) {
      let count = 0;
      for (let i = 0; i < course.gems.length; i++) {
        const gem = course.gems[i];
        if (gem.taken || gem.z < state.z - 4 || gem.z > state.z + 95) continue;
        if (count >= 160) break;
        gemDummy.position.set(gem.x, gem.y + sin(t * 4 + gem.z * 0.4) * 0.14, -gem.z);
        gemDummy.rotation.set(0.25, t * 2.4 + gem.z * 0.25, 0.08);
        gemDummy.scale.set(0.82, 1.05, 0.82);
        gemDummy.updateMatrix();
        gemPoolMesh.setMatrixAt(count++, gemDummy.matrix);
      }
      gemPoolMesh.count = count;
      gemPoolMesh.instanceMatrix.needsUpdate = true;
    }

    // Dynamic cinematic 3D chase camera
    const portrait = window.innerWidth / max(1, window.innerHeight) < 0.88;
    const isWin = state.phase === 'win';
    const smooth = 1 - Math.exp(-dt * 8.5);

    if (isWin) {
      const orbitAng = t * 0.55;
      const tx = state.x + sin(orbitAng) * 5.2;
      const ty = playerWorldY + 2.35;
      const tz = playerWorldZ - cos(orbitAng) * 5.2;
      camPos.lerp(new T.Vector3(tx, ty, tz), smooth);
      camLook.lerp(new T.Vector3(state.x, playerWorldY + 1.25, playerWorldZ), smooth);
    } else {
      const distBack = portrait ? 9.8 : 8.2;
      const heightUp = state.gliding ? 4.4 : state.slide > 0 ? 3.2 : portrait ? 4.9 : 4.25;
      const lookAhead = state.focusSlow ? 20 : 15;
      const targetPos = new T.Vector3(
        state.x * 0.55,
        playerWorldY + heightUp + state.y * 0.22,
        playerWorldZ + distBack + (state.rush > 0 ? 1.4 : 0)
      );
      const targetLook = new T.Vector3(
        state.x * 0.28,
        playerWorldY + 1.65 + (state.gliding ? 0.5 : 0),
        playerWorldZ - lookAhead
      );
      camPos.lerp(targetPos, smooth);
      camLook.lerp(targetLook, smooth);

      const desiredFov = state.rush > 0 ? 67 : state.boost > 0 ? 62 : state.focusSlow ? 53 : portrait ? 60 : 56;
      currentFov += (desiredFov - currentFov) * (1 - Math.exp(-dt * 6));
      camera.fov = currentFov;
      camera.updateProjectionMatrix();
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);
    // Subtle dynamic camera bank on lane switching
    if (!isWin) {
      camera.rotation.z += -state.lean * 0.04;
    }

    updateParticles(dt);
    renderer.render(scene, camera);
  }

  return {
    scene,
    worldGroup,
    camera,
    runner,
    applyArenaTheme,
    loadCourse,
    renderShowcase,
    renderGameplay,
    spawnBurst,
    setLowQuality,
    mat,
    GEO
  };
}
