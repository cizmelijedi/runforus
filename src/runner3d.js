// Articulated 3D runner rig (Kaya & Ada) with PBR shading, shadows, seamless scarf cloth, and crystal embers.
// Units in metres, Y up, forward is -Z.

import * as T from '../three.module.min.js';
import { TEAMS } from './data.js';
import { animateRig } from './motion.js';

const { sin, cos, min, max, abs, pow, PI, exp } = Math;
const TAU = 2 * PI;
const sat = x => min(1, max(0, x));
const ease = x => {
  const c = sat(x);
  return c * c * (3 - 2 * c);
};
const vec = (...p) => new T.Vector3(...p);

function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

const DYES = TEAMS.map(t => new T.Color(t.color));
const SPARKS = TEAMS.map(t => new T.Color(t.accent));
const TEAM_DYE = -1;
const PALE_DYE = -2;

const IVORY = 0xfff6df;
const INK = 0x192039;
const SLATE = 0x2d3858;
const BLUE_GREY = 0x435377;
const BOOT = 0xff7b12;
const AMBER = 0xffb40e;
const GOLD = 0xffd348;
const TAN = 0xaa4611;
const PEACH = 0xffb678;
const EAR = 0xf58854;
const BROW = 0x351c24;
const LIP = 0x8d392e;

const orbCache = new Map();
function orbGeometry(n) {
  if (!orbCache.has(n)) orbCache.set(n, new T.SphereGeometry(1, n, Math.max(5, (n * 0.66) | 0)));
  return orbCache.get(n);
}

function profileGeometry(rows, n = 14, curve = 1) {
  const p = [];
  const idx = [];
  const q = v => Math.sign(v) * pow(abs(v), curve);
  for (let j = 0; j < rows.length; j++) {
    const [y, x, z = x, dz = 0, dx = 0] = rows[j];
    for (let i = 0; i < n; i++) {
      p.push(dx + x * q(sin((i * TAU) / n)), y, dz - z * q(cos((i * TAU) / n)));
      if (j) {
        const a = (j - 1) * n + i;
        const b = (j - 1) * n + ((i + 1) % n);
        idx.push(a, a + n, b, b, a + n, b + n);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function tailor(root) {
  const objects = new Map();
  const batches = [];

  function part(parent, geo, dye, x, y, z, a = 1, b = 1, c = 1, rx = 0, ry = 0, rz = 0) {
    if (!objects.has(parent)) objects.set(parent, []);
    const o = new T.Object3D();
    o.position.set(x, y, z);
    o.scale.set(a, b, c);
    o.rotation.set(rx, ry, rz);
    objects.get(parent).push({ geo, dye, o });
    return o;
  }

  const orb = (p, c, x, y, z, a, b = a, d = a, rx = 0, ry = 0, rz = 0, n = 10) =>
    part(p, orbGeometry(n), c, x, y, z, a, b, d, rx, ry, rz);
  const form = (p, c, rows, n, k) => part(p, profileGeometry(rows, n, k), c, 0, 0, 0);
  const line = (p, c, pts, r = 0.01, sides = 5) => {
    const curve = new T.CatmullRomCurve3(pts.map(x => vec(...x)));
    part(p, new T.TubeGeometry(curve, 2 * pts.length, r, sides, false), c, 0, 0, 0);
  };

  // Upgraded MeshStandardMaterial for rich 3D lighting & subtle sheen
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.56,
    metalness: 0.08
  });

  function sew() {
    for (const [parent, list] of objects) {
      const geo = new T.BufferGeometry();
      const pos = [];
      const norm = [];
      const rgb = [];
      const ids = [];
      const patches = [];
      const v = vec();
      const nMat = new T.Matrix3();

      for (const { geo: g, dye, o } of list) {
        o.updateMatrix();
        nMat.getNormalMatrix(o.matrix);
        const off = pos.length / 3;
        const attr = g.attributes;
        const len = attr.position.count;
        const col = dye < 0 ? DYES[0] : new T.Color(dye);
        if (dye < 0) patches.push([off, off + len, dye]);
        for (let j = 0; j < len; j++) {
          v.fromBufferAttribute(attr.position, j).applyMatrix4(o.matrix);
          pos.push(v.x, v.y, v.z);
          v.fromBufferAttribute(attr.normal, j).applyNormalMatrix(nMat);
          norm.push(v.x, v.y, v.z);
          rgb.push(col.r, col.g, col.b);
        }
        for (const i of g.index.array) ids.push(i + off);
      }
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
      geo.setIndex(ids);

      const mesh = new T.Mesh(geo, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      if (patches.length) batches.push([geo.attributes.color, patches]);
    }
    objects.clear();
  }

  function dye(team) {
    for (const [attr, patches] of batches) {
      for (const [first, end, d] of patches) {
        const c = DYES[team].clone();
        if (d === PALE_DYE) c.lerp(new T.Color(0xffffff), 0.31);
        for (let i = first; i < end; i++) attr.setXYZ(i, c.r, c.g, c.b);
      }
      attr.needsUpdate = true;
    }
  }

  return { part, orb, form, line, sew, dye };
}

function makeModel(root, ada) {
  const kit = tailor(root);
  const { orb, form, line } = kit;
  const jacket = ada ? 0x8d41ce : 0x0798a8;
  const shade = ada ? 0x4d2180 : 0x075276;
  const lit = ada ? 0xc581f4 : 0x37d8cf;
  const hair = ada ? 0x4d2530 : 0x291e2b;
  const curl = ada ? 0x6f352d : 0x432633;
  const glint = ada ? 0xad5636 : 0x754237;

  const pivot = group(root);
  const hips = group(pivot);
  const spine = group(hips, 0, 0.012, 0);
  const head = group(spine, 0, 0.656, -0.024);
  const blink = group(head, 0, 0.197, 0);
  const pack = group(spine, 0, 0.345, 0.211);
  const pony = group(head, 0.052, 0.563, 0.272);
  // Anchored cleanly into the back of the neck scarf collar so there is no floating gap
  const knot = group(spine, -0.11, 0.595, 0.165);
  const limbs = [];

  form(
    head,
    PEACH,
    [
      [-0.047, 0, 0, -0.103],
      [-0.033, 0.112, 0.132, -0.114],
      [0.014, 0.211, 0.217, -0.083],
      [0.091, 0.29, 0.266, -0.044],
      [0.17, 0.31, 0.281, -0.029],
      [0.299, 0.318, 0.295, -0.007],
      [0.42, 0.307, 0.284],
      [0.545, 0.21, 0.202],
      [0.58, 0]
    ],
    24,
    0.86
  );
  orb(head, EAR, 0, 0.124, -0.313, 0.033, 0.022, 0.028, 0, 0, 0, 12);
  orb(head, PEACH, 0, 0.135, -0.319, 0.029, 0.022, 0.026);
  line(
    head,
    LIP,
    [
      [-0.082, 0.068, -0.298],
      [-0.036, 0.048, -0.299],
      [0.021, 0.045, -0.299],
      [0.067, 0.055, -0.297],
      [0.096, 0.079, -0.295]
    ],
    0.009
  );

  for (const k of [-1, 1]) {
    orb(head, PEACH, k * 0.31, 0.145, -0.001, 0.064, 0.085, 0.05, 0, 0, -0.19 * k);
    orb(head, EAR, k * 0.34, 0.145, -0.038, 0.026, 0.049, 0.018);
    const eye = group(blink, k * 0.13, 0, -0.292);
    eye.rotation.y = -0.27 * k;
    orb(eye, BROW, 0, 0.009, 0, 0.082, 0.102, 0.026, 0, 0, k * 0.055, 16);
    orb(eye, 0xfffbef, 0, 0, -0.005, 0.079, 0.096, 0.026, 0, 0, k * 0.055, 16);
    orb(eye, 0x241624, -0.007 * k, -0.003, -0.023, 0.062, 0.083, 0.019, 0, 0, 0, 16);
    orb(eye, 0xa74c16, -0.007 * k, -0.009, -0.028, 0.055, 0.072, 0.018, 0, 0, 0, 16);
    orb(eye, 0x271525, -0.008 * k, 0.006, -0.041, 0.046, 0.062, 0.012, 0, 0, 0, 14);
    orb(eye, 0xffffff, 0.013 - k * 0.008, 0.038, -0.054, 0.0175, 0.022, 0.007);
    orb(eye, 0xffd86e, -0.025 - k * 0.008, -0.029, -0.05, 0.009, 0.01, 0.005);
    if (ada) line(eye, BROW, [[k * 0.02, 0.103, -0.008], [k * 0.066, 0.079, -0.009], [k * 0.095, 0.091, -0.004]], 0.009);
    line(
      head,
      BROW,
      [
        [k * 0.046, 0.315, -0.306],
        [k * 0.122, 0.346, -0.288],
        [k * 0.194, 0.347, -0.262],
        [k * 0.224, 0.332, -0.237]
      ],
      0.015,
      7
    );
    for (let j = 0; j < 3; j++) {
      orb(head, 0xc4663c, k * (0.142 + j * 0.031), 0.097 + 0.021 * (j % 2), -0.284 + 0.011 * j, 0.008, 0.008, 0.007, 0, 0, 0, 7);
    }
  }

  orb(head, hair, 0, 0.32, 0.085, 0.36, 0.352, 0.33, 0, 0, 0, 18);
  for (let i = 0; i < 10; i++) {
    const a = (i - 4.5) * 0.43;
    orb(
      head,
      i % 3 ? hair : curl,
      0.269 * sin(a),
      0.286 + 0.087 * abs(a) - 0.08 * cos(a),
      0.273 * cos(a) + 0.044,
      0.103 + 0.02 * sin(i),
      0.204,
      0.115,
      0.18 * sin(a),
      a,
      -0.33 * sin(a),
      12
    );
  }
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.094;
    const y = 0.514 - 0.014 * (i - 3) ** 2 + 0.025 * cos(i * 2.1);
    orb(head, i % 3 === 1 ? curl : hair, x, y, -0.225 + 0.013 * (i - 3) ** 2, 0.117, 0.138 + (i % 2) * 0.025, 0.149, 0.08, 0, x > 0 ? -0.64 : 0.67, 14);
    if (i === 2 || i === 4 || i === 5) orb(head, glint, x - 0.013, y + 0.044, -0.362 + 0.013 * (i - 3) ** 2, 0.016, 0.046, 0.012, 0, 0, x > 0 ? -0.55 : 0.6);
  }
  for (let i = 0; i < 5; i++) {
    orb(head, i % 2 ? curl : hair, (i - 2) * 0.118, 0.578 - 0.026 * (i - 2) ** 2, -0.017, 0.16, 0.119 + 0.025 * sin(i), 0.208, 0.06, 0, -0.32, 12);
  }

  if (ada) {
    orb(pony, AMBER, 0, 0.059, 0.052, 0.163, 0.135, 0.142);
    for (const k of [-1, 1]) {
      orb(pony, AMBER, 0.141 * k, 0.084, 0.077, 0.145, 0.074, 0.062, 0, 0, 0.44 * k, 14);
      orb(pony, GOLD, 0.154 * k, 0.095, 0.095, 0.104, 0.05, 0.058, 0, 0, 0.44 * k, 12);
      line(pony, AMBER, [[0.056 * k, 0.061, 0.123], [0.174 * k, 0.047, 0.247], [0.193 * k, -0.015, 0.356], [0.262 * k, -0.085, 0.376]], 0.024, 6);
    }
    for (let i = 0; i < 5; i++) {
      orb(pony, i % 2 ? curl : hair, 0.052 * sin(i * 2) + i * 0.045, 0.163 - i * 0.061, 0.186 + 0.1 * i, 0.175 - i * 0.013, 0.165, 0.195, 0.22 + 0.05 * i, 0, 0.2 * i, 13);
    }
    orb(pony, curl, 0.128, -0.127, 0.66, 0.078, 0.084, 0.158, -0.37, 0.2, 0, 12);
    line(pony, glint, [[0.108, 0.247, 0.127], [0.197, 0.203, 0.274], [0.246, 0.092, 0.425], [0.264, 0.039, 0.49]], 0.013);
    const star = group(head, -0.255, 0.4, -0.276);
    star.rotation.y = 0.53;
    orb(star, GOLD, 0, 0, 0, 0.048, 0.05, 0.024);
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5 + 0.21;
      orb(star, AMBER, 0.043 * sin(a), 0.043 * cos(a), 0, 0.023, 0.052, 0.018, 0, 0, -a);
    }
  } else {
    for (let i = 0; i < 6; i++) {
      orb(head, i % 2 ? hair : curl, 0.21 * cos(i * 1.08), 0.526 + 0.063 * sin(i * 3), 0.152 * sin(i * 1.08) + 0.09, 0.162, 0.165, 0.134, 0, 0, 0.29 * i, 12);
    }
    orb(head, hair, 0.079, 0.624, -0.137, 0.138, 0.156, 0.161, -0.32, 0.02, -0.86, 14);
  }

  // Torso jacket & scarf collar
  orb(hips, SLATE, 0, 0.005, 0.008, 0.25, 0.149, 0.186);
  form(
    spine,
    jacket,
    [
      [-0.018, 0],
      [0.001, 0.22, 0.151],
      [0.05, 0.242, 0.17],
      [0.087, 0.259, 0.187],
      [0.123, 0.248, 0.179],
      [0.18, 0.266, 0.188],
      [0.258, 0.254, 0.172],
      [0.38, 0.276, 0.203],
      [0.465, 0.293, 0.189],
      [0.536, 0.252, 0.157],
      [0.563, 0.157, 0.144],
      [0.57, 0]
    ],
    16,
    0.82
  );
  orb(spine, shade, 0, 0.019, 0, 0.257, 0.055, 0.181);
  orb(spine, IVORY, 0, 0.448, -0.145, 0.117, 0.128, 0.066);

  for (const k of [-1, 1]) {
    line(spine, shade, [[0.2 * k, 0.264, -0.119], [0.141 * k, 0.196, -0.175], [0.096 * k, 0.145, -0.174]], 0.016);
    line(spine, lit, [[0.2 * k, 0.249, -0.12], [0.141 * k, 0.181, -0.17], [0.096 * k, 0.13, -0.176]], 0.008);
    line(spine, INK, [[k * 0.195, 0.185, 0.095], [k * 0.242, 0.283, -0.081], [k * 0.21, 0.45, -0.139], [k * 0.202, 0.542, 0.032], [k * 0.173, 0.43, 0.204]], 0.04);
    line(spine, AMBER, [[k * 0.23, 0.269, -0.101], [k * 0.207, 0.457, -0.156], [k * 0.2, 0.555, 0], [k * 0.173, 0.459, 0.199]], 0.032);
    orb(spine, INK, k * 0.224, 0.327, -0.134, 0.05, 0.026, 0.03);
  }
  line(spine, GOLD, [[0.004, 0.039, -0.177], [0.009, 0.196, -0.2], [0, 0.382, -0.207], [0.114, 0.511, -0.172]], 0.009);
  line(spine, shade, [[-0.009, 0.051, -0.184], [-0.01, 0.201, -0.201], [-0.012, 0.38, -0.206], [-0.104, 0.524, -0.169]], 0.01);
  orb(spine, AMBER, 0.009, 0.352, -0.222, 0.014, 0.036, 0.01);
  orb(spine, shade, 0, 0.548, 0.093, 0.298, 0.104, 0.212);
  orb(spine, TEAM_DYE, 0, 0.589, -0.013, 0.316, 0.103, 0.262, -0.05, 0.1, 0.061, 18);
  orb(spine, TEAM_DYE, 0, 0.636, -0.004, 0.296, 0.098, 0.277, 0.17, 0.03, -0.072, 18);
  orb(knot, TEAM_DYE, 0, 0, 0, 0.125, 0.105, 0.125);

  // Backpack
  form(
    pack,
    AMBER,
    [
      [-0.248, 0],
      [-0.242, 0.166, 0.104],
      [-0.183, 0.213, 0.145],
      [0.139, 0.21, 0.147],
      [0.215, 0.152, 0.097],
      [0.245, 0]
    ],
    16,
    0.55
  );
  orb(pack, TAN, 0, -0.068, 0.137, 0.19, 0.149, 0.054);
  orb(pack, 0xff8b09, 0, -0.067, 0.149, 0.185, 0.137, 0.059);
  line(pack, IVORY, [[-0.168, -0.024, 0.168], [0, 0.006, 0.199], [0.168, -0.024, 0.168]], 0.01);
  orb(pack, INK, 0, -0.09, 0.204, 0.078, 0.076, 0.022);
  orb(pack, TEAM_DYE, 0, -0.09, 0.215, 0.066, 0.064, 0.016);
  line(pack, IVORY, [[0.017, -0.048, 0.234], [-0.018, -0.094, 0.234], [0.016, -0.084, 0.234], [-0.015, -0.129, 0.234]], 0.009);
  line(pack, TAN, [[-0.211, 0.022, 0.056], [-0.177, 0.189, 0.068], [0, 0.236, 0.07], [0.177, 0.189, 0.068], [0.211, 0.022, 0.056]], 0.012);
  for (const k of [-1, 1]) {
    orb(pack, INK, 0.166 * k, 0.08, 0.117, 0.027, 0.085, 0.027, -0.19, 0, 0.09 * k);
    orb(pack, GOLD, 0.166 * k, 0.056, 0.139, 0.025, 0.025, 0.014);
  }

  for (const k of [-1, 1]) {
    const thigh = group(hips, 0.135 * k, -0.004, 0);
    const calf = group(thigh, 0, -0.36, 0);
    const foot = group(calf, 0, -0.359, 0);
    const arm = group(spine, k * 0.273, 0.45, 0);
    const elbow = group(arm, 0, -0.277, 0);
    const hand = group(elbow, 0, -0.247, 0);
    limbs.push({ k, thigh, calf, foot, arm, elbow, hand });

    form(thigh, SLATE, [[-0.438, 0], [-0.402, 0.086, 0.091], [-0.335, 0.118, 0.117], [-0.277, 0.114, 0.12], [-0.144, 0.125, 0.142], [-0.049, 0.13, 0.155], [0.058, 0.089, 0.091], [0.081, 0]], 12);
    line(thigh, BLUE_GREY, [[k * 0.12, -0.022, 0], [k * 0.119, -0.168, 0.03], [k * 0.108, -0.316, 0.033]], 0.012);
    form(calf, INK, [[-0.3, 0], [-0.285, 0.098], [-0.234, 0.113], [-0.199, 0.106], [-0.168, 0.121, 0.132, 0.01], [-0.134, 0.112, 0.135, 0.016], [-0.075, 0.13, 0.127], [0, 0.111, 0.117], [0.064, 0.083], [0.075, 0]], 12);
    orb(calf, BLUE_GREY, 0, -0.245, 0, 0.111, 0.047, 0.121);
    orb(calf, IVORY, 0, -0.304, 0, 0.092, 0.09, 0.1);
    orb(calf, TEAM_DYE, 0, -0.311, 0, 0.095, 0.025, 0.101);

    form(foot, TAN, [[-0.146, 0, 0, -0.063], [-0.142, 0.102, 0.186, -0.067], [-0.119, 0.12, 0.211, -0.077], [-0.09, 0.11, 0.199, -0.067], [-0.088, 0]], 14, 0.71);
    form(foot, IVORY, [[-0.125, 0], [-0.12, 0.119, 0.209, -0.079], [-0.086, 0.128, 0.214, -0.082], [-0.05, 0.123, 0.208, -0.078], [-0.025, 0]], 14, 0.72);
    form(foot, BOOT, [[-0.074, 0.117, 0.211, -0.077], [-0.032, 0.121, 0.204, -0.074], [0.007, 0.117, 0.157, -0.031], [0.073, 0.106, 0.112], [0.089, 0.092, 0.102], [0.096, 0]], 14, 0.78);
    orb(foot, TEAM_DYE, 0, 0.062, 0.105, 0.055, 0.057, 0.026);
    line(foot, IVORY, [[0.113 * k, 0.019, 0.076], [0.122 * k, -0.023, -0.003], [0.12 * k, -0.009, -0.102]], 0.016);
    for (let i = 0; i < 3; i++) line(foot, IVORY, [[-0.068, 0.056 - i * 0.03, -0.104 - i * 0.04], [0.003, 0.074 - i * 0.03, -0.123 - i * 0.04], [0.068, 0.056 - i * 0.03, -0.104 - i * 0.04]], 0.011);
    for (let i = 0; i < 3; i++) orb(foot, AMBER, 0, -0.144, 0.056 - i * 0.111, 0.087, 0.008, 0.021, 0, 0, 0, 7);

    form(arm, jacket, [[-0.349, 0], [-0.322, 0.074], [-0.257, 0.099], [-0.22, 0.087], [-0.153, 0.109], [-0.119, 0.1], [-0.012, 0.123], [0.065, 0.104], [0.107, 0.061], [0.119, 0]], 12);
    for (const j of [-1, 1]) line(arm, IVORY, [[k * 0.034, 0.109, j * 0.026], [k * 0.11, 0.044, j * 0.026], [k * 0.109, -0.085, j * 0.026], [k * 0.091, -0.237, j * 0.026]], 0.013);
    form(elbow, jacket, [[-0.223, 0], [-0.213, 0.075], [-0.165, 0.099], [-0.127, 0.092], [-0.076, 0.109], [0, 0.095], [0.052, 0.064], [0.06, 0]], 12);
    orb(elbow, shade, 0, -0.19, 0, 0.09, 0.043, 0.09);
    orb(elbow, PEACH, 0, -0.231, 0, 0.065, 0.079, 0.062);
    orb(hand, INK, 0, -0.084, 0, 0.076, 0.094, 0.077);
    orb(hand, TEAM_DYE, 0, -0.037, 0, 0.081, 0.035, 0.079);
    orb(hand, GOLD, k * 0.069, -0.079, 0, 0.012, 0.031, 0.033);
    orb(hand, PEACH, -k * 0.038, -0.099, -0.059, 0.041, 0.052, 0.035);
    for (let i = -1; i <= 1; i++) orb(hand, PEACH, k * 0.002, -0.148, -0.044 * i, 0.046, 0.047 - i * i * 0.007, 0.026, 0, 0, 0, 8);
  }

  kit.sew();
  return { pivot, hips, spine, head, blink, pack, pony, knot, limbs, dye: kit.dye };
}

const N = 26;
const LAYERS = [-1, -0.78, -0.62, 0, 0.62, 0.78, 1];

function createScarfStreamer(parent, secondary) {
  const geo = new T.BufferGeometry();
  const count = LAYERS.length;
  const indices = [];
  const pos = new T.Float32BufferAttribute(new Float32Array((N + 1) * count * 3), 3);
  const colors = new T.Float32BufferAttribute(new Float32Array(pos.array.length), 3);
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < count - 1; j++) {
      const a = i * count + j;
      indices.push(a, a + count, a + 1, a + 1, a + count, a + count + 1);
    }
  }
  geo.setAttribute('position', pos);
  geo.setAttribute('color', colors);
  geo.setIndex(indices);

  const ribbonMat = new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true });
  const ribbon = new T.Mesh(geo, ribbonMat);
  ribbon.frustumCulled = false;
  parent.add(ribbon);

  const points = Array.from({ length: N + 1 }, () => vec());
  const vel = points.map(() => vec());
  const target = vec();
  const tmp = vec();
  const col = new T.Color();
  const trim = new T.Color(0xfff4bf);
  let lastVisible = false;

  function update(origin, s, dt, info, level, team) {
    const t = s.t || 0;
    const side = secondary ? 1 : -1;
    const wind = info.wind;
    ribbon.visible = !secondary || level >= 4;
    if (!ribbon.visible) {
      lastVisible = false;
      return;
    }

    const length =
      (1.38 + (level >= 2 ? 0.36 : 0) + (level >= 5 ? 0.28 : 0) + (s.rush > 0 ? 0.32 : 0)) *
      (secondary ? 0.8 : 1.0);
    const init = dt < 0 || !lastVisible;
    lastVisible = true;
    points[0].copy(origin);

    for (let i = 1; i <= N; i++) {
      const u = i / N;
      const phase = t * (6 + wind * 3) - u * 7.5 + side * 1.15;
      const wobble = 0.18 * sin(phase) + 0.06 * sin(t * 4 + u * 6);
      const lateral = 0.62 + 0.08 * sin(4 * t - u * 6) - 0.18 * wind;
      target.set(
        origin.x + side * length * u * lateral - 0.16 * (s.lean || 0) * u + 0.09 * u * cos(phase),
        origin.y + u * (0.04 + 0.07 * side + wobble + min(0.11, 0.014 * -(s.vy || 0))) - u * u * length * (0.55 / (1 + wind * 5)) + 0.08 * sin(PI * u),
        origin.z + length * u * (0.38 + 0.52 * min(wind, 1.25)) + 0.05 * sin(u * PI)
      );
      target.y = max(0.16, target.y);

      const p = points[i];
      const sp = vel[i];
      const h = max(0, min(dt, 0.044));
      if (init) {
        p.copy(target);
        sp.set(0, 0, 0);
      } else {
        sp.addScaledVector(tmp.copy(target).sub(p), h * (960 - u * 520));
        sp.y -= h * 1.8 * u;
        sp.multiplyScalar(exp(-h * (22 - 10 * u)));
        p.addScaledVector(sp, h);
      }
      tmp.copy(p).sub(points[i - 1]).clampLength(0, (length / N) * 1.12);
      p.copy(points[i - 1]).add(tmp);
    }

    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const p = points[i];
      const wave = sin(t * 6.5 - 8 * u + side);
      const angle = 0.16 * wave + 0.12 * side + u * 0.14 * cos(6 * t - u * 5);
      const before = points[max(0, i - 1)];
      const after = points[min(N, i + 1)];
      const slope = (after.y - before.y) / max(0.03, Math.hypot(after.x - before.x, after.z - before.z));
      const twist = angle - side * 0.25 * Math.atan(slope);
      const knotTaper = 0.72 + 0.28 * ease(u / 0.16);
      const tipTaper = 1 - 0.38 * ease((u - 0.85) / 0.15);
      const width = (0.118 + 0.015 * Number(level >= 3)) * (secondary ? 0.72 : 1) * knotTaper * tipTaper;

      for (let j = 0; j < count; j++) {
        const f = LAYERS[j];
        const idx = i * count + j;
        const w = width * f;
        pos.setXYZ(idx, p.x + w * sin(twist), p.y + w * cos(twist), p.z + w * 0.36 * wave - 0.02 * f * f);
        col.copy(DYES[team]).multiplyScalar(0.88 + 0.28 * wave + 0.14 * f);
        if ((j === 1 || j === 5) && level >= 1) col.lerp(level > 2 ? SPARKS[team] : trim, 0.72);
        if (i === N - 2 || i === N - 4) col.copy(trim);
        if (level >= 3 && abs(f) > 0.82) col.lerp(SPARKS[team], 0.62 + 0.26 * sin(t * 9 - u * 9));
        if (level >= 5) col.lerp(SPARKS[team], 0.48 * pow(0.5 + 0.5 * sin(12 * t - 8 * u), 4));
        colors.setXYZ(idx, col.r, col.g, col.b);
      }
    }
    pos.needsUpdate = true;
    colors.needsUpdate = true;
  }

  return { update, points };
}

function createCrystalEmbers(parent) {
  const MAX_SPARKS = 28;
  const geo = new T.OctahedronGeometry(0.055, 0);
  const mat = new T.MeshBasicMaterial({ color: 0xffffff });
  const mesh = new T.InstancedMesh(geo, mat, MAX_SPARKS);
  mesh.frustumCulled = false;
  parent.add(mesh);

  const dummy = new T.Object3D();
  const mid = vec();
  const col = new T.Color();

  return (s, level, team, tails) => {
    mesh.visible = level >= 2;
    if (!mesh.visible) return;
    const count = [0, 0, 6, 12, 18, 28][min(5, level)];
    mesh.count = count;
    const t = s.t || 0;

    for (let i = 0; i < count; i++) {
      const u = (t * (0.9 + 0.16 * (i % 3)) + i * 0.3198) % 1;
      const ang = i * 3.041 - t * 3.2;
      const tail = tails[level >= 4 ? i % 2 : 0].points;
      const h = 0.45 + 0.5 * u;
      const l = min(N - 1, Math.floor(h * N));
      mid.lerpVectors(tail[l], tail[l + 1], h * N - l);

      const r = 0.04 + u * 0.25;
      mid.x += sin(ang) * r;
      mid.z += cos(ang) * r + 0.38 * u;
      mid.y += team === 0 ? u * 0.45 : team === 1 ? sin(u * 10 + i) * r : team === 2 ? sin(i + 6 * u) * 0.2 : -u * u * 0.4 + 0.14;

      const scale = (0.55 + 0.55 * Number(level >= 5)) * sin(PI * u);
      dummy.position.copy(mid);
      dummy.rotation.set(t * 4 + i, t * 5 + i * 2, t * 3);
      dummy.scale.set(scale * 0.75, scale * 1.45, scale * 0.75);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      col.copy(DYES[team]).lerp(SPARKS[team], 0.55 + 0.45 * sin(ang * 2.5));
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
}

export function createRunner3D(parent) {
  const root = group(parent);
  const models = [];
  const tails = [createScarfStreamer(root, false), createScarfStreamer(root, true)];
  const embers = createCrystalEmbers(root);

  const knotPos = vec();
  const shoe = vec();
  let lastT = -1;
  let lastRunner = -1;
  let lastTeam = -1;

  function reset() {
    lastT = -1;
  }

  function pose(s) {
    const runner = s.runner === 1 ? 1 : 0;
    const team = max(0, min(3, s.team ?? 0));
    if (!models[runner]) {
      const rig = group(root);
      models[runner] = { rig, ...makeModel(rig, runner === 1) };
    }
    const r = models[runner];
    const level = s.rush > 0 ? 5 : s.charge || 0;

    if (lastRunner !== runner) {
      if (models[lastRunner]) models[lastRunner].rig.visible = false;
      lastRunner = runner;
      lastTeam = -1;
      lastT = -1;
      r.rig.visible = true;
    }
    if (lastTeam !== team) {
      r.dye(team);
      lastTeam = team;
    }

    const t = s.t || 0;
    const dt = lastT < 0 || t - lastT > 0.18 || t < lastT ? -1 : t - lastT;
    lastT = t;

    const info = animateRig(r, s, dt);
    r.rig.position.y = 0;

    if (!['Jump', 'Sky spin', 'Sky Rush', 'Vault', 'Glide'].includes(info.move)) {
      let lowest = Infinity;
      for (const { foot, hand } of r.limbs) {
        foot.updateWorldMatrix(true, false);
        for (const z of [-0.218, 0.115]) {
          lowest = min(lowest, shoe.set(0, -0.144, z).applyMatrix4(foot.matrixWorld).y - root.position.y);
        }
        if (info.move === 'Slide' || info.move === 'Roll' || info.move === 'Recovery') {
          hand.updateWorldMatrix(true, false);
          lowest = min(lowest, shoe.set(0, -0.156, 0).applyMatrix4(hand.matrixWorld).y - root.position.y);
        }
      }
      if (Number.isFinite(lowest)) {
        r.rig.position.y = max(-0.02, min(info.move === 'Roll' ? 0.43 : 0.22, -lowest));
      }
    }

    r.knot.updateWorldMatrix(true, false);
    knotPos.setFromMatrixPosition(r.knot.matrixWorld).sub(root.position);
    // Transform back to root's local space if root is rotated (e.g., Studio/Home)
    if (root.rotation.y !== 0) {
      knotPos.applyAxisAngle(new T.Vector3(0, 1, 0), -root.rotation.y);
    }
    for (const tail of tails) tail.update(knotPos, s, dt, info, level, team);
    embers(s, level, team, tails);
    return info;
  }

  return { root, pose, reset };
}
