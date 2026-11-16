import * as THREE from 'three';
import { PROJECTS, EDUCATION, SKILLS, EXPERIENCE, parseGrade } from './data';
import { DETOUR_AT as EDU_AT, PROJECTS_AT, fromScroll, CH_START } from './timeline';

export const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const win = (u, a, b, f = 0.03) => cl((u - a) / f) * cl((b - u) / f);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// one gate per experience entry, spread evenly over the original .38–.62 stretch
const GATE_U = EXPERIENCE.map((_, i, a) => (a.length > 1 ? 0.38 + (i * 0.24) / (a.length - 1) : 0.5));
// fewer gates → each card stays up longer so the stretch doesn't feel empty
const GATE_HALF = Math.max(0.045, (GATE_U.length > 1 ? GATE_U[1] - GATE_U[0] : 0.24) / 2 - 0.02);
const GATE_COLORS =[0xff3d8b, 0xffb347, 0x7a4dff, 0x4fc3ff];

// Academics detour: camera swings left to EDU_X, then steps EDU_GAP per school.
const EDU_X = -14, EDU_GAP = -8, GAUGE_R = 2.4, ARC_SEG = 200, ARC_RAD = 10;

// Circle in the XY plane, starting at 12 o'clock and running clockwise.
class Arc extends THREE.Curve {
  constructor(r) { super(); this.r = r; }
  getPoint(t, o = new THREE.Vector3()) {
    const a = Math.PI / 2 - t * Math.PI * 2;
    return o.set(Math.cos(a) * this.r, Math.sin(a) * this.r, 0);
  }
}

// Skills constellation: a core above the path, one planet per category on a ring;
// the camera orbits the core and pauses at each planet.
const SK_ORBIT = 4.2, SK_CAM_R = 13.5, SK_HUB = [0, 16, -16];
const LABEL_FONT = '600 44px "Bricolage Grotesque", system-ui, sans-serif';

// Draws a pill-shaped label onto `c` and returns its width/height ratio.
function drawLabel(c, text, color) {
  const x = c.getContext('2d');
  x.font = LABEL_FONT;
  const w = Math.ceil(x.measureText(text).width) + 60, h = 84, r = h / 2 - 4;
  c.width = w; c.height = h;
  x.beginPath();
  x.moveTo(r + 3, 3); x.arcTo(w - 3, 3, w - 3, h - 3, r); x.arcTo(w - 3, h - 3, 3, h - 3, r);
  x.arcTo(3, h - 3, 3, 3, r); x.arcTo(3, 3, w - 3, 3, r); x.closePath();
  x.fillStyle = 'rgba(6,4,15,.78)'; x.fill();
  x.lineWidth = 3; x.strokeStyle = color; x.stroke();
  x.font = LABEL_FONT; x.fillStyle = '#ebe8ff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, w / 2, h / 2 + 2);
  return w / h;
}

// --- one themed object per skill category (replaces the plain metallic balls) ---
const SKILL_ICON_ORDER = ['terminal', 'atom', 'server', 'database', 'neural', 'cloud'];

function skillObject(kind, col) {
  const g = new THREE.Group();
  const main = new THREE.MeshStandardMaterial({ color: col, metalness: 0.5, roughness: 0.3, emissive: col, emissiveIntensity: 0.35 });
  const light = new THREE.MeshStandardMaterial({ color: 0xebe8ff, metalness: 0.5, roughness: 0.3, emissive: col, emissiveIntensity: 0.2 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x14092f, metalness: 0.3, roughness: 0.6 });
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = part(geo, mat, x, y, z); g.add(m); return m; };
  // flat bar in the XY plane between two points (for lines, strokes, connections)
  const link = (mat, x1, y1, x2, y2, z, thick = 0.05) => {
    const m = add(new THREE.BoxGeometry(Math.hypot(x2 - x1, y2 - y1), thick, thick), mat, (x1 + x2) / 2, (y1 + y2) / 2, z);
    m.rotation.z = Math.atan2(y2 - y1, x2 - x1); return m;
  };

  if (kind === 'terminal') {
    add(new THREE.BoxGeometry(1.1, 0.8, 0.14), main);
    add(new THREE.BoxGeometry(0.96, 0.58, 0.02), dark, 0, -0.06, 0.08);
    [-0.4, -0.3, -0.2].forEach((x) => add(new THREE.SphereGeometry(0.03, 8, 6), light, x, 0.31, 0.08));
    link(light, -0.36, 0.08, -0.22, -0.04, 0.1); link(light, -0.22, -0.04, -0.36, -0.16, 0.1); // >
    link(light, -0.14, -0.17, 0.08, -0.17, 0.1);                                           // _
  } else if (kind === 'atom') {
    add(new THREE.SphereGeometry(0.17, 20, 14), main);
    g.userData.electrons = [0, 1, 2].map((k) => {
      const orbit = new THREE.Group(); orbit.rotation.z = (k * Math.PI) / 3; g.add(orbit);
      const ring = part(new THREE.TorusGeometry(0.52, 0.025, 8, 60), light); ring.scale.y = 0.36; orbit.add(ring);
      const e = part(new THREE.SphereGeometry(0.06, 10, 8), main); orbit.add(e);
      return e;
    });
  } else if (kind === 'server') {
    [-0.3, 0, 0.3].forEach((y) => {
      add(new THREE.BoxGeometry(0.9, 0.24, 0.6), main, 0, y, 0);
      add(new THREE.BoxGeometry(0.4, 0.04, 0.02), dark, -0.15, y, 0.31);
      g.userData.leds = (g.userData.leds || []).concat([0.25, 0.36].map((x) => add(new THREE.SphereGeometry(0.035, 8, 6), light, x, y, 0.31)));
    });
  } else if (kind === 'database') {
    [-0.3, 0, 0.3].forEach((y) => {
      add(new THREE.CylinderGeometry(0.45, 0.45, 0.22, 32), main, 0, y, 0);
      const rim = add(new THREE.TorusGeometry(0.45, 0.02, 6, 40), light, 0, y + 0.11, 0); rim.rotation.x = Math.PI / 2;
    });
  } else if (kind === 'neural') {
    const layers = [[-0.45, 3], [0, 4], [0.45, 2]].map(([x, n]) => Array.from({ length: n }, (_, k) => [x, (k - (n - 1) / 2) * 0.28]));
    for (let l = 0; l < layers.length - 1; l++) {
      layers[l].forEach(([x1, y1]) => layers[l + 1].forEach(([x2, y2]) => link(main, x1, y1, x2, y2, 0, 0.022)));
    }
    layers.flat().forEach(([x, y]) => add(new THREE.SphereGeometry(0.08, 14, 10), light, x, y, 0));
  } else {
    // cloud with a small container box underneath
    [[0, 0.08, 0.3], [-0.3, -0.02, 0.22], [0.3, -0.02, 0.24], [0.12, 0.26, 0.22], [-0.14, 0.22, 0.2]].forEach(([x, y, r]) => add(new THREE.SphereGeometry(r, 20, 14), main, x, y, 0));
    add(new THREE.BoxGeometry(0.34, 0.2, 0.2), light, 0, -0.38, 0);
    [-0.08, 0, 0.08].forEach((x) => add(new THREE.BoxGeometry(0.03, 0.2, 0.21), dark, x, -0.38, 0));
  }
  return g;
}

function skillPlanet(cat, i, n) {
  const col = new THREE.Color(cat.color), phi = (i / n) * Math.PI * 2;
  const g = new THREE.Group();
  g.position.set(Math.sin(phi) * SK_ORBIT, 0, Math.cos(phi) * SK_ORBIT);
  const planet = skillObject(cat.icon ?? SKILL_ICON_ORDER[i % SKILL_ICON_ORDER.length], col);
  g.add(planet);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.018, 6, 80), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7 }));
  ring.rotation.x = Math.PI / 2.6; g.add(ring);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
  g.add(halo);
  // skill labels + the constellation lines tying them to the planet
  const labels = cat.skills.map((s) => {
    const c = document.createElement('canvas'), aspect = drawLabel(c, s, cat.color);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    sp.userData = { c, text: s, aspect };
    g.add(sp); return sp;
  });
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(labels.length * 6), 3));
  const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.2 }));
  g.add(lines);
  // labels ring in the plane facing outward from the core
  const tangent = V(Math.cos(phi), 0, -Math.sin(phi));
  return { g, planet, ring, halo, labels, lines, lineGeo, tangent, phi, color: cat.color };
}

// --- solid buildings for the Academics dials ---
// triangular prism: triangle (base w, height h) in the XY plane, extruded `len` along Z, centred
function prismGeo(w, h, len) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
  geo.translate(0, 0, -len / 2);
  return geo;
}
const part = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };

// University: podium + steps, central hall with a columned portico and pediment,
// two windowed wings, and a ribbed dome on a colonnaded drum topped by a lantern.
function collegeBuilding(main, detail) {
  const b = new THREE.Group();
  const add = (geo, mat, x, y, z) => { const m = part(geo, mat, x, y, z); b.add(m); return m; };

  // podium and three front steps
  add(new THREE.BoxGeometry(3.0, 0.12, 1.6), detail, 0, -1.04, -0.1);
  [0, 1, 2].forEach((k) => add(new THREE.BoxGeometry(1.5 - k * 0.1, 0.05, 0.14), detail, 0, -1.075 + k * 0.05, 0.84 - k * 0.1));

  // central hall + roof parapet
  add(new THREE.BoxGeometry(1.5, 1.0, 1.0), main, 0, -0.48, -0.15);
  add(new THREE.BoxGeometry(1.58, 0.08, 1.06), detail, 0, 0.06, -0.15);

  // portico: six columns with bases and capitals, entablature, pediment with inset tympanum
  for (let k = 0; k < 6; k++) {
    const x = -0.6 + k * 0.24;
    add(new THREE.CylinderGeometry(0.045, 0.05, 0.84, 10), detail, x, -0.53, 0.5);
    add(new THREE.BoxGeometry(0.12, 0.04, 0.12), main, x, -0.96, 0.5);
    add(new THREE.BoxGeometry(0.13, 0.045, 0.13), main, x, -0.1, 0.5);
  }
  add(new THREE.BoxGeometry(1.5, 0.1, 0.32), main, 0, -0.03, 0.47);
  add(prismGeo(1.56, 0.36, 0.3), main, 0, 0.02, 0.47);
  add(prismGeo(1.2, 0.25, 0.02), detail, 0, 0.07, 0.63);

  // wings: body, cornice, two rows of three windows each
  [-1, 1].forEach((side) => {
    const wx = side * 1.12;
    add(new THREE.BoxGeometry(0.76, 0.74, 0.9), main, wx, -0.61, -0.2);
    add(new THREE.BoxGeometry(0.82, 0.05, 0.96), detail, wx, -0.215, -0.2);
    [-0.78, -0.48].forEach((wy) => [-0.22, 0, 0.22].forEach((dx) => {
      add(new THREE.BoxGeometry(0.11, 0.17, 0.03), detail, wx + dx, wy, 0.26);
    }));
  });

  // dome: base ring, drum with a ring of small columns, cornice, ribbed dome
  const dz = -0.2;
  add(new THREE.CylinderGeometry(0.52, 0.52, 0.1, 28), detail, 0, 0.15, dz);
  add(new THREE.CylinderGeometry(0.4, 0.4, 0.36, 28), main, 0, 0.38, dz);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    add(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 6), detail, Math.cos(a) * 0.45, 0.38, dz + Math.sin(a) * 0.45);
  }
  add(new THREE.CylinderGeometry(0.49, 0.49, 0.05, 28), detail, 0, 0.58, dz);
  add(new THREE.SphereGeometry(0.42, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), main, 0, 0.6, dz);
  for (let k = 0; k < 8; k++) {
    const rib = add(new THREE.TorusGeometry(0.425, 0.012, 4, 24, Math.PI), detail, 0, 0.6, dz);
    rib.rotation.y = (k / 8) * Math.PI;
  }

  // lantern + spire
  add(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 10), detail, 0, 1.1, dz);
  add(new THREE.SphereGeometry(0.11, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), main, 0, 1.18, dz);
  add(new THREE.ConeGeometry(0.03, 0.26, 6), detail, 0, 1.41, dz);
  return b;
}

// School: two-storey block with a pitched roof and chimney, a gabled entrance bay,
// a clock tower with an open belfry and flag, plus a front fence and flagpole.
function schoolBuilding(main, detail) {
  const b = new THREE.Group();
  const add = (geo, mat, x, y, z) => { const m = part(geo, mat, x, y, z); b.add(m); return m; };
  const bz = -0.15; // main block depth centre

  // grounds
  add(new THREE.BoxGeometry(2.6, 0.08, 1.8), detail, 0, -1.04, 0.1);

  // main block: two storeys, floor band, cornice
  add(new THREE.BoxGeometry(2.2, 1.0, 0.9), main, 0, -0.5, bz);
  add(new THREE.BoxGeometry(2.26, 0.04, 0.96), detail, 0, -0.5, bz);
  add(new THREE.BoxGeometry(2.3, 0.06, 1.0), detail, 0, 0.01, bz);

  // windows with sills, two rows, leaving the middle for the entrance
  [-0.75, -0.27].forEach((wy) => [-0.9, -0.62, -0.34, 0.34, 0.62, 0.9].forEach((wx) => {
    add(new THREE.BoxGeometry(0.16, 0.22, 0.03), detail, wx, wy, 0.31);
    add(new THREE.BoxGeometry(0.2, 0.025, 0.06), detail, wx, wy - 0.125, 0.32);
  }));

  // pitched roof + chimney
  const roof = add(prismGeo(1.05, 0.5, 2.36), main, 0, 0.04, bz);
  roof.geometry.rotateY(Math.PI / 2);
  add(new THREE.BoxGeometry(0.14, 0.3, 0.14), detail, 0.75, 0.3, -0.35);

  // entrance bay: projecting block, small gable, arched door, round window, steps
  add(new THREE.BoxGeometry(0.6, 1.0, 0.25), main, 0, -0.5, 0.42);
  add(prismGeo(0.7, 0.3, 0.27), main, 0, 0, 0.42);
  add(new THREE.BoxGeometry(0.26, 0.4, 0.03), detail, 0, -0.8, 0.56);
  add(new THREE.TorusGeometry(0.13, 0.02, 6, 16, Math.PI), detail, 0, -0.6, 0.56);
  add(new THREE.CircleGeometry(0.08, 20), detail, 0, -0.22, 0.551);
  add(new THREE.BoxGeometry(0.5, 0.04, 0.12), detail, 0, -0.98, 0.62);
  add(new THREE.BoxGeometry(0.4, 0.04, 0.08), detail, 0, -0.94, 0.6);

  // clock tower on the ridge: base, clock faces with hands, open belfry with bell, spire + flag
  add(new THREE.BoxGeometry(0.36, 0.4, 0.36), main, 0, 0.55, bz);
  [1, -1].forEach((f) => {
    const fz = bz + f * 0.185;
    const face = add(new THREE.CircleGeometry(0.11, 24), detail, 0, 0.58, fz);
    if (f < 0) face.rotation.y = Math.PI;
    add(new THREE.BoxGeometry(0.015, 0.08, 0.01), main, 0, 0.61, fz + f * 0.005);
    add(new THREE.BoxGeometry(0.06, 0.015, 0.01), main, 0.025, 0.58, fz + f * 0.005);
  });
  add(new THREE.BoxGeometry(0.38, 0.03, 0.38), detail, 0, 0.76, bz);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => {
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 6), detail, sx * 0.15, 0.86, bz + sz * 0.15);
  });
  add(new THREE.ConeGeometry(0.07, 0.1, 12), detail, 0, 0.87, bz);
  add(new THREE.BoxGeometry(0.4, 0.03, 0.4), detail, 0, 0.985, bz);
  const cap = add(new THREE.ConeGeometry(0.3, 0.35, 4), main, 0, 1.17, bz);
  cap.rotation.y = Math.PI / 4;
  add(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 6), detail, 0, 1.48, bz);
  add(new THREE.BoxGeometry(0.14, 0.08, 0.005), main, 0.07, 1.58, bz);

  // front fence with a gap at the entrance
  for (let x = -1.2; x <= 1.21; x += 0.2) {
    if (Math.abs(x) < 0.3) continue;
    add(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6), detail, x, -0.93, 0.78);
  }
  [-1, 1].forEach((side) => [-0.9, -0.95].forEach((ry) => {
    add(new THREE.BoxGeometry(0.9, 0.015, 0.015), detail, side * 0.75, ry, 0.78);
  }));

  // flagpole in the yard
  add(new THREE.CylinderGeometry(0.015, 0.015, 1.0, 6), detail, -1.1, -0.5, 0.6);
  add(new THREE.BoxGeometry(0.22, 0.13, 0.005), main, -0.98, -0.07, 0.6);
  return b;
}

// --- software-engineering icons that orbit the About laptop ---
// Each icon is ~1.2 units across, built facing +z (toward the camera).
const ICON_COLORS = [0x4fc3ff, 0xff3d8b, 0x7a4dff, 0xffb347, 0x7df0c4, 0xff5c7a, 0x9b7bff, 0xffd166];
const metal = (c, e = 0.25) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.7, roughness: 0.25, emissive: c, emissiveIntensity: e });

function gear(r, teeth, depth, mat) {
  const g = new THREE.Group();
  g.add(part(new THREE.CylinderGeometry(r, r, depth, 28), mat, 0, 0, 0));
  for (let k = 0; k < teeth; k++) {
    const a = (k / teeth) * Math.PI * 2;
    const tooth = part(new THREE.BoxGeometry(r * 0.35, depth, r * 0.32), mat, Math.cos(a) * r, 0, Math.sin(a) * r);
    tooth.rotation.y = -a; g.add(tooth);
  }
  g.rotation.x = Math.PI / 2; // face the camera
  return g;
}

function softwareIcons() {
  const white = metal(0xebe8ff, 0.15);
  const icons = [];
  const icon = (i, build) => { const g = new THREE.Group(); build(g, metal(ICON_COLORS[i])); icons.push(g); };
  const bar = (g, mat, w, h, x, y, z, rot = 0) => { const m = part(new THREE.BoxGeometry(w, h, 0.08), mat, x, y, z); m.rotation.z = rot; g.add(m); return m; };

  // 1 programming: tile with </>
  icon(0, (g, m) => {
    g.add(part(new THREE.BoxGeometry(1.1, 1.1, 0.18), m, 0, 0, 0));
    bar(g, white, 0.28, 0.07, -0.3, 0.09, 0.12, 0.6); bar(g, white, 0.28, 0.07, -0.3, -0.09, 0.12, -0.6);
    bar(g, white, 0.07, 0.5, 0, 0, 0.12, -0.35);
    bar(g, white, 0.28, 0.07, 0.3, 0.09, 0.12, -0.6); bar(g, white, 0.28, 0.07, 0.3, -0.09, 0.12, 0.6);
  });
  // 2 implementation: monitor with circuit traces coming out of the top
  icon(1, (g, m) => {
    g.add(part(new THREE.BoxGeometry(1.2, 0.8, 0.1), m, 0, 0, 0));
    g.add(part(new THREE.BoxGeometry(1.02, 0.62, 0.02), white, 0, 0.01, 0.06));
    g.add(part(new THREE.BoxGeometry(0.12, 0.25, 0.08), m, 0, -0.52, 0));
    g.add(part(new THREE.BoxGeometry(0.5, 0.06, 0.25), m, 0, -0.66, 0));
    [-0.3, 0, 0.3].forEach((x, k) => {
      const h = k === 1 ? 0.4 : 0.28;
      g.add(part(new THREE.BoxGeometry(0.04, h, 0.04), white, x, 0.4 + h / 2, 0));
      g.add(part(new THREE.SphereGeometry(0.06, 10, 8), m, x, 0.4 + h, 0));
    });
  });
  // 3 development: three meshing gears
  icon(2, (g, m) => {
    const a = gear(0.42, 10, 0.16, m); a.position.set(-0.22, 0.12, 0); g.add(a);
    const b = gear(0.28, 8, 0.16, m); b.position.set(0.4, -0.25, 0); g.add(b);
    const c = gear(0.2, 7, 0.16, m); c.position.set(0.32, 0.45, 0); g.add(c);
    [[-0.22, 0.12, 0.14], [0.4, -0.25, 0.1], [0.32, 0.45, 0.07]].forEach(([x, y, r]) => {
      const hub = part(new THREE.CylinderGeometry(r, r, 0.18, 16), white, x, y, 0);
      hub.rotation.x = Math.PI / 2; g.add(hub);
    });
    g.userData.gears = [a, b, c]; // spun in the frame loop
  });
  // 4 analyze: magnifying glass over a little node graph
  icon(3, (g, m) => {
    g.add(part(new THREE.TorusGeometry(0.38, 0.07, 12, 32), m, -0.12, 0.12, 0));
    const h = part(new THREE.CylinderGeometry(0.07, 0.08, 0.55, 10), m, 0.33, -0.36, 0); h.rotation.z = Math.PI / 4; g.add(h);
    const nodes = [[-0.27, 0.22], [0.02, 0.27], [-0.12, -0.02]];
    nodes.forEach(([x, y]) => g.add(part(new THREE.SphereGeometry(0.07, 10, 8), white, x, y, 0)));
    [[0, 1], [1, 2], [2, 0]].forEach(([p, q]) => {
      const [x1, y1] = nodes[p], [x2, y2] = nodes[q], len = Math.hypot(x2 - x1, y2 - y1);
      bar(g, white, len, 0.025, (x1 + x2) / 2, (y1 + y2) / 2, 0, Math.atan2(y2 - y1, x2 - x1));
    });
  });
  // 5 planning: clipboard with a pen lying across it
  icon(4, (g, m) => {
    g.add(part(new THREE.BoxGeometry(0.9, 1.2, 0.08), m, 0, 0, 0));
    g.add(part(new THREE.BoxGeometry(0.76, 1.0, 0.02), white, 0, -0.05, 0.05));
    g.add(part(new THREE.BoxGeometry(0.4, 0.14, 0.12), m, 0, 0.6, 0.02));
    // a pen lying across the clipboard (built along its own Y axis, then tilted)
    const pen = new THREE.Group();
    const steel = metal(0xc9c4e8, 0.1);
    pen.add(part(new THREE.CylinderGeometry(0.05, 0.05, 0.62, 16), white, 0, 0.02, 0));         // barrel
    pen.add(part(new THREE.CylinderGeometry(0.054, 0.054, 0.16, 16), m, 0, -0.3, 0));           // grip
    const tip = part(new THREE.ConeGeometry(0.05, 0.13, 16), steel, 0, -0.445, 0);              // metal tip
    tip.rotation.z = Math.PI; pen.add(tip);
    pen.add(part(new THREE.SphereGeometry(0.012, 6, 4), steel, 0, -0.515, 0));                  // ball point
    pen.add(part(new THREE.CylinderGeometry(0.056, 0.056, 0.2, 16), m, 0, 0.28, 0));            // cap
    pen.add(part(new THREE.SphereGeometry(0.056, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.38, 0)); // cap end
    pen.add(part(new THREE.BoxGeometry(0.025, 0.22, 0.03), steel, 0, 0.24, 0.065));             // pocket clip
    pen.position.set(0.05, -0.08, 0.14); pen.rotation.z = 0.62;
    g.add(pen);
  });
  // 6 validation: round badge with a check mark
  icon(5, (g, m) => {
    const disc = part(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 32), m, 0, 0, 0); disc.rotation.x = Math.PI / 2; g.add(disc);
    g.add(part(new THREE.TorusGeometry(0.47, 0.035, 8, 40), white, 0, 0, 0.07));
    bar(g, white, 0.26, 0.09, -0.15, -0.085, 0.1, -0.7); // short stroke of the tick
    bar(g, white, 0.5, 0.09, 0.115, 0.015, 0.1, 0.84);   // long stroke
  });
  // 7 testing: speedometer dial with ticks and a needle
  icon(6, (g, m) => {
    const arc = part(new THREE.TorusGeometry(0.5, 0.08, 10, 32, Math.PI), m, 0, -0.1, 0); g.add(arc);
    for (let k = 0; k <= 6; k++) {
      const a = (k / 6) * Math.PI;
      bar(g, white, 0.03, 0.12, Math.cos(a) * 0.36, -0.1 + Math.sin(a) * 0.36, 0.02, a - Math.PI / 2);
    }
    bar(g, white, 0.05, 0.42, 0.1, 0.08, 0.05, -0.5); // needle
    g.add(part(new THREE.SphereGeometry(0.08, 12, 10), m, 0, -0.1, 0.04));
    g.add(part(new THREE.BoxGeometry(1.16, 0.08, 0.12), m, 0, -0.14, 0));
  });
  // 8 design: pencil crossed over a ruler
  icon(7, (g, m) => {
    const ruler = new THREE.Group();
    ruler.add(part(new THREE.BoxGeometry(1.3, 0.24, 0.06), m, 0, 0, 0));
    for (let k = 0; k < 9; k++) ruler.add(part(new THREE.BoxGeometry(0.02, k % 2 ? 0.07 : 0.12, 0.02), white, -0.56 + k * 0.14, 0.12 - (k % 2 ? 0.035 : 0.06), 0.04));
    ruler.rotation.z = 0.75; g.add(ruler);
    const pencil = new THREE.Group();
    pencil.add(part(new THREE.CylinderGeometry(0.09, 0.09, 0.95, 6), m, 0, 0.1, 0.09));
    const tip = part(new THREE.ConeGeometry(0.09, 0.25, 6), white, 0, -0.5, 0.09);
    tip.rotation.z = Math.PI; pencil.add(tip); // point downwards
    pencil.add(part(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 6), white, 0, 0.64, 0.09));
    pencil.rotation.z = 0.75; g.add(pencil);
  });
  return icons;
}

function gradeGauge(e, i) {
  const col = new THREE.Color(e.color);
  const g = new THREE.Group();
  // faint full track
  g.add(new THREE.Mesh(new THREE.TorusGeometry(GAUGE_R, 0.025, 8, 160), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 })));
  // grade arc: drawn straight to the grade (e.g. 93.2% of the circle)
  const { fraction } = parseGrade(e.grade);
  const arcGeo = new THREE.TubeGeometry(new Arc(GAUGE_R), ARC_SEG, 0.1, ARC_RAD, false);
  arcGeo.setDrawRange(0, Math.floor(ARC_SEG * fraction) * ARC_RAD * 6);
  g.add(new THREE.Mesh(arcGeo, new THREE.MeshBasicMaterial({ color: col })));
  // glow halo behind the arc
  g.add(new THREE.Mesh(new THREE.RingGeometry(GAUGE_R - 0.5, GAUGE_R + 0.5, 96), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
  // 10 tick marks, like a dial
  for (let k = 0; k < 10; k++) {
    const a = Math.PI / 2 - (k / 10) * Math.PI * 2;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.05), new THREE.MeshBasicMaterial({ color: 0xebe8ff, transparent: true, opacity: 0.5 }));
    tick.position.set(Math.cos(a) * (GAUGE_R + 0.45), Math.sin(a) * (GAUGE_R + 0.45), 0);
    tick.rotation.z = a - Math.PI / 2;
    g.add(tick);
  }
  // core: a solid metallic building (university or school) inside the original wireframe shell
  const main = new THREE.MeshStandardMaterial({ color: col, metalness: 0.7, roughness: 0.25, emissive: col, emissiveIntensity: 0.3 });
  const detail = new THREE.MeshStandardMaterial({ color: 0xebe8ff, metalness: 0.5, roughness: 0.3, emissive: col, emissiveIntensity: 0.15 });
  const core = (e.structure ?? (i === 0 ? 'college' : 'school')) === 'college' ? collegeBuilding(main, detail) : schoolBuilding(main, detail);
  core.scale.setScalar(0.56); // sized to sit inside the shell, like the old solid
  g.add(core);
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 1), new THREE.MeshBasicMaterial({ color: 0xb9a6ff, wireframe: true, transparent: true, opacity: 0.35 }));
  g.add(shell);
  // one satellite per course, orbiting on a tilted ring
  const sats = e.coursework.map(() => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), new THREE.MeshStandardMaterial({ color: 0xebe8ff, metalness: 0.6, roughness: 0.3, emissive: col, emissiveIntensity: 0.35 }));
    g.add(s); return s;
  });
  return { g, core, shell, sats };
}

const show = (el, a) => {
  el.style.opacity = a;
  el.style.visibility = a < 0.01 ? 'hidden' : 'visible';
  el.style.transform = `translateY(${(1 - a) * 28}px)`;
};

const blobMaterial = () => new THREE.ShaderMaterial({
  uniforms: { t: { value: 0 } },
  vertexShader: `uniform float t;varying vec3 vN;varying vec3 vP;void main(){vN=normalize(normalMatrix*normal);vec3 p=position;float d=sin(p.x*2.+t)*.18+sin(p.y*2.3+t*1.3)*.18+sin(p.z*2.6+t*.8)*.18;p+=normal*d;vP=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader: `uniform float t;varying vec3 vN;varying vec3 vP;void main(){float f=pow(1.-abs(dot(normalize(vN),vec3(0.,0.,1.))),1.8);vec3 a=vec3(.48,.3,1.);vec3 b=vec3(1.,.24,.55);vec3 c=vec3(1.,.7,.28);vec3 col=mix(a,b,smoothstep(-1.,1.,vP.y+sin(t)*.3));col=mix(col,c,f*.9);gl_FragColor=vec4(col*(.35+f*1.4),1.);}`,
});

// Project screens: a floating "browser window" showing the project's screenshot.
const SCR_W = 7.2, SCR_H = 4.5, SCR_GAP = 9.5, SCR_Z = -115;
const CW = 1280, CH = 800, BAR = 52;

function projectScreen(p) {
  const c = document.createElement('canvas');
  c.width = CW; c.height = CH;
  const x = c.getContext('2d'), tex = new THREE.CanvasTexture(c);
  const chrome = () => {
    x.fillStyle = '#14092f'; x.fillRect(0, 0, CW, BAR);
    x.fillStyle = p.color;
    for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(32 + k * 30, BAR / 2, 8, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#ebe8ff99'; x.font = '24px monospace'; x.fillText(p.name, 140, BAR / 2 + 8);
    x.strokeStyle = p.color; x.lineWidth = 6; x.strokeRect(3, 3, CW - 6, CH - 6);
  };
  // placeholder until (or if) the screenshot loads
  const g = x.createLinearGradient(0, 0, CW, CH);
  g.addColorStop(0, '#14092f'); g.addColorStop(1, '#06040f');
  x.fillStyle = g; x.fillRect(0, 0, CW, CH);
  x.fillStyle = p.color; x.font = '800 84px sans-serif'; x.fillText(p.name, 60, 260);
  x.fillStyle = '#ebe8ff'; x.font = '34px monospace';
  p.tech.slice(0, 4).forEach((l, k) => x.fillText('▸ ' + l, 60, 360 + k * 60));
  chrome();
  if (p.image) {
    const img = new Image();
    img.onload = () => {
      const w = CW, h = CH - BAR;
      x.fillStyle = '#06040f'; x.fillRect(0, 0, CW, CH);
      if (p.fit === 'contain') {
        // show the whole screenshot, centred, with dark bars where it doesn't fill
        const s = Math.min(w / img.width, h / img.height), dw = img.width * s, dh = img.height * s;
        x.drawImage(img, (w - dw) / 2, BAR + (h - dh) / 2, dw, dh);
      } else {
        // cover-fit: fill the screen, cropping the edges
        const s = Math.max(w / img.width, h / img.height), sw = w / s, sh = h / s;
        x.drawImage(img, (img.width - sw) / 2, 0, sw, sh, 0, BAR, w, h);
      }
      chrome();
      tex.needsUpdate = true;
    };
    img.src = p.image;
  }
  return tex;
}

/**
 * Builds the 3D world and runs the scroll-driven animation loop.
 * `ui` holds DOM refs that are updated every frame (kept outside React state
 * on purpose so nothing re-renders 60 times a second).
 * Returns a cleanup function.
 */
export function startWorld(canvas, ui, onChapter) {
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.setClearColor(0x06040f);
  const S = new THREE.Scene();
  S.fog = new THREE.Fog(0x06040f, 18, 95);
  const C = new THREE.PerspectiveCamera(58, 1, 0.1, 300);
  const rs = () => { R.setSize(innerWidth, innerHeight); C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); };
  rs();
  addEventListener('resize', rs);

  S.add(new THREE.AmbientLight(0x6a5cff, 0.6));
  const L1 = new THREE.PointLight(0xff3d8b, 2.2, 60); S.add(L1);
  const L2 = new THREE.PointLight(0x7a4dff, 2, 60); S.add(L2);

  // camera paths
  const P = new THREE.CatmullRomCurve3([V(0, 0, 9), V(4, 1.5, -16), V(0, 0, -62), V(-3, 0, -100), V(0, 0, -140)]);
  const K = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 0, -25), V(0, 0, -85), V(-3, 0, -115), V(0, 0, -160)]);

  // hero blob
  const hm = blobMaterial();
  const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 5), hm); S.add(blob);
  const wf = new THREE.Mesh(new THREE.IcosahedronGeometry(3.4, 2), new THREE.MeshBasicMaterial({ color: 0xb9a6ff, wireframe: true, transparent: true, opacity: 0.22 })); S.add(wf);

  // stars
  const sg = new THREE.BufferGeometry(), sp = new Float32Array(4200 * 3);
  for (let i = 0; i < 4200; i++) {
    sp[i * 3] = (Math.random() - 0.5) * 90;
    sp[i * 3 + 1] = (Math.random() - 0.5) * 60;
    sp[i * 3 + 2] = 20 - Math.random() * 200;
  }
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  S.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcbbcff, size: 0.11, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })));

  // about: orbiting solids
  const ab = new THREE.Group(); ab.position.set(3, 0, -26); S.add(ab);
  // software-engineering icons (code, monitor, gears, magnifier, plan, check, gauge, design tools)
  const orb = softwareIcons();
  orb.forEach((o) => ab.add(o));
  // white wireframe laptop at the centre of the orbit (same mesh style as before)
  const meshMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.3 });
  const fineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.2 }); // small details, lighter so it stays clean
  const laptop = new THREE.Group();
  const lp = (parent, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };

  // base: chassis, keyboard, trackpad, hinge, ports, front notch, feet
  lp(laptop, new THREE.BoxGeometry(3.2, 0.14, 2.2, 16, 1, 11), meshMat, 0, -0.7, 0);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 12; c++) lp(laptop, new THREE.BoxGeometry(0.17, 0.03, 0.17), fineMat, -1.155 + c * 0.21, -0.615, -0.8 + r * 0.21);
  }
  lp(laptop, new THREE.BoxGeometry(1.1, 0.03, 0.17), fineMat, 0, -0.615, 0.04); // spacebar
  [-1.155, -0.945, -0.735, 0.735, 0.945, 1.155].forEach((x) => lp(laptop, new THREE.BoxGeometry(0.17, 0.03, 0.17), fineMat, x, -0.615, 0.04));
  lp(laptop, new THREE.BoxGeometry(1.0, 0.012, 0.55, 4, 1, 2), meshMat, 0, -0.625, 0.55); // trackpad
  const hingeBar = lp(laptop, new THREE.CylinderGeometry(0.06, 0.06, 2.6, 10, 1), meshMat, 0, -0.63, -1.06);
  hingeBar.rotation.z = Math.PI / 2;
  [-0.45, -0.15, 0.15].forEach((z) => lp(laptop, new THREE.BoxGeometry(0.02, 0.05, 0.16), fineMat, -1.6, -0.7, z)); // ports
  lp(laptop, new THREE.BoxGeometry(0.4, 0.03, 0.05), fineMat, 0, -0.66, 1.1); // finger notch
  [[-1.4, -0.9], [1.4, -0.9], [-1.4, 0.9], [1.4, 0.9]].forEach(([x, z]) => lp(laptop, new THREE.CylinderGeometry(0.07, 0.07, 0.03, 8), fineMat, x, -0.785, z)); // feet

  // lid: pivots at the back edge so it tilts naturally
  const lapHinge = new THREE.Group();
  lapHinge.position.set(0, -0.63, -1.1); lapHinge.rotation.x = -0.28; laptop.add(lapHinge);
  lp(lapHinge, new THREE.BoxGeometry(3.2, 2.1, 0.1, 16, 10, 1), meshMat, 0, 1.05, 0);
  lp(lapHinge, new THREE.BoxGeometry(2.9, 1.8, 0.02, 8, 5, 1), meshMat, 0, 1.07, 0.06); // display panel
  lp(lapHinge, new THREE.SphereGeometry(0.035, 8, 6), meshMat, 0, 2.03, 0.06); // webcam
  // code editor on the display: title bar, window dots, indented code lines
  lp(lapHinge, new THREE.BoxGeometry(2.9, 0.12, 0.01), fineMat, 0, 1.91, 0.075);
  [-1.3, -1.18, -1.06].forEach((x) => lp(lapHinge, new THREE.SphereGeometry(0.03, 6, 4), meshMat, x, 1.91, 0.08));
  [[0, 1.0], [1, 1.5], [2, 0.9], [2, 1.3], [1, 0.6], [0, 0.8], [1, 1.7], [2, 1.1], [1, 0.5], [0, 0.4]].forEach(([indent, w], k) => {
    lp(lapHinge, new THREE.BoxGeometry(w, 0.05, 0.01), fineMat, -1.3 + indent * 0.2 + w / 2, 1.72 - k * 0.14, 0.075);
  });
  // logo ring on the back of the lid
  lp(lapHinge, new THREE.TorusGeometry(0.2, 0.025, 6, 24), meshMat, 0, 1.1, -0.06);

  laptop.position.y = 0.2;
  ab.add(laptop);

  // experience gates
  const gates = GATE_U.map((u, i) => {
    const p = P.getPoint(u), tg = P.getTangent(u);
    const g = new THREE.Group(); g.position.copy(p); g.lookAt(p.clone().add(tg));
    g.add(new THREE.Mesh(new THREE.TorusGeometry(5, 0.09, 12, 120), new THREE.MeshBasicMaterial({ color: GATE_COLORS[i % GATE_COLORS.length] })));
    g.add(new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.03, 8, 120), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 })));
    S.add(g); return g;
  });

  // project screens
  // a row of screens, centred on the flight path at the projects stop
  const pjBase = P.getPoint(PROJECTS_AT), NP = PROJECTS.length;
  const scrX = (f) => pjBase.x + (f - (NP - 1) / 2) * SCR_GAP;
  const scr = PROJECTS.map((p, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(SCR_W, SCR_H), new THREE.MeshBasicMaterial({ map: projectScreen(p) }));
    m.position.set(scrX(i), 0, SCR_Z); S.add(m);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(SCR_W + 0.6, SCR_H + 0.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(p.color), transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false }));
    gl.position.copy(m.position).add(V(0, 0, -0.1)); S.add(gl);
    m.userData.glow = gl;
    return m;
  });
  const camPj = V(0, 0, 0), lookPj = V(0, 0, 0);

  // finale
  const fm = blobMaterial();
  const fin = new THREE.Mesh(new THREE.IcosahedronGeometry(5, 5), fm); fin.position.set(5, 0, -160); S.add(fin);
  const fw = new THREE.Mesh(new THREE.IcosahedronGeometry(7.5, 2), new THREE.MeshBasicMaterial({ color: 0xffb347, wireframe: true, transparent: true, opacity: 0.25 }));
  fw.position.copy(fin.position); S.add(fw);

  // academics: one grade gauge per school, parked left of the flight path
  const eduBase = P.getPoint(EDU_AT);
  const eduDir = K.getPoint(EDU_AT).sub(eduBase).normalize();
  const gauges = EDUCATION.map((e, i) => { const gg = gradeGauge(e, i); S.add(gg.g); return gg; });

  // skills: core + orbit ring + planets, floating above the path
  const hub = eduBase.clone().add(V(...SK_HUB));
  const sk = new THREE.Group(); sk.position.copy(hub); S.add(sk);
  const skm = blobMaterial();
  sk.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 4), skm));
  const skShell = new THREE.Mesh(new THREE.IcosahedronGeometry(2, 1), new THREE.MeshBasicMaterial({ color: 0xb9a6ff, wireframe: true, transparent: true, opacity: 0.25 }));
  sk.add(skShell);
  const skTrack = new THREE.Mesh(new THREE.TorusGeometry(SK_ORBIT, 0.02, 6, 200), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 }));
  skTrack.rotation.x = Math.PI / 2; sk.add(skTrack);
  const planets = SKILLS.map((c, i) => { const p = skillPlanet(c, i, SKILLS.length); sk.add(p.g); return p; });
  // labels are drawn before the web font may have loaded; redraw once it has
  document.fonts?.ready.then(() => planets.forEach((p) => p.labels.forEach((sp) => {
    const d = sp.userData; d.aspect = drawLabel(d.c, d.text, p.color); sp.material.map.needsUpdate = true;
  })));
  const camOrbit = V(0, 0, 0), lookOrbit = V(0, 0, 0), tmp = V(0, 0, 0);

  // input
  let ch = -1, us = 0, px = 0, py = 0, mxs = 0, mys = 0;
  const onMove = (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; };
  addEventListener('mousemove', onMove);

  const clock = new THREE.Clock();
  let raf;
  function frame() {
    const t = clock.getElapsedTime(), max = document.body.scrollHeight - innerHeight, u = cl(scrollY / max);
    us += (u - us) * (RM ? 1 : 0.06); mxs += (px - mxs) * 0.05; mys += (py - mys) * 0.05;
    // us = smoothed scroll; s = story progress (original timing); q/qs/qp = detour progress
    const { u: s, edu: q, skills: qs, projects: qp } = fromScroll(us);
    const pos = P.getPoint(s), look = K.getPoint(s);
    // academics: swing out, glide from school to school, swing back
    const me = sm(0, 0.2, q) * (1 - sm(0.8, 1, q));
    const estp = sm(0.4, 0.6, cl((q - 0.2) / 0.6)) * (EDUCATION.length - 1);
    const eoff = (EDU_X + estp * EDU_GAP) * me;
    pos.x += eoff; look.x += eoff;
    // projects: glide along the row of screens, pausing at each one
    const mp = sm(0, 0.1, qp) * (1 - sm(0.9, 1, qp));
    const ppf = cl((qp - 0.1) / 0.75) * (NP - 1), pk = Math.floor(Math.min(ppf, NP - 1.001));
    const pst = pk + sm(0.5, 0.9, ppf - pk);
    if (mp > 0) {
      const wideP = C.aspect > 1, cx = scrX(pst) - (wideP ? 3.7 : 0);
      camPj.set(cx, 0, SCR_Z + (wideP ? 9 : 17)); lookPj.set(cx, wideP ? 0 : -4.6, SCR_Z);
      pos.lerp(camPj, mp); look.lerp(lookPj, mp);
    }
    // skills: rise up to the constellation and orbit the core, pausing at each planet
    const wide = C.aspect > 1, N = SKILLS.length;
    const msk = sm(0, 0.14, qs) * (1 - sm(0.88, 1, qs));
    const spf = cl((qs - 0.14) / 0.66) * (N - 1), sk0 = Math.floor(Math.min(spf, N - 1.001));
    const sst = sk0 + sm(0.45, 0.9, spf - sk0);
    if (msk > 0) {
      const th = (sst / N) * Math.PI * 2 - (wide ? 0.5 : 0); // offset puts the planet right of centre
      const R2 = wide ? SK_CAM_R : SK_CAM_R + 4;
      camOrbit.set(Math.sin(th) * R2, wide ? 2.6 : 1.4, Math.cos(th) * R2).add(hub);
      lookOrbit.copy(hub).add(V(0, wide ? 0 : -3.6, 0));
      pos.lerp(camOrbit, msk); look.lerp(lookOrbit, msk);
    }
    pos.x += mxs * 2.2; pos.y += -mys * 1.4;
    C.position.copy(pos); C.lookAt(look); C.rotation.z += Math.sin(t * 0.4) * 0.01;
    L1.position.copy(pos).add(V(6, 4, -6)); L2.position.copy(pos).add(V(-6, -3, -10));
    hm.uniforms.t.value = fm.uniforms.t.value = skm.uniforms.t.value = t;
    blob.rotation.y = t * 0.15 + mxs * 1.5; blob.rotation.x = mys * 1.2;
    wf.rotation.y = -t * 0.1; wf.rotation.x = t * 0.07;
    blob.scale.setScalar(1 + Math.sin(t) * 0.03);
    orb.forEach((o, i) => {
      const a = t * 0.4 + (i / orb.length) * Math.PI * 2;
      o.position.set(Math.cos(a) * 4.2, Math.sin(a * 1.3) * 1.4, Math.sin(a) * 4.2);
      // face forward and sway gently so each icon stays readable
      o.rotation.y = Math.sin(t * 0.8 + i) * 0.45; o.rotation.z = Math.sin(t * 0.6 + i * 2) * 0.12;
      o.userData.gears?.forEach((gr, k) => { gr.rotation.y = (k % 2 ? -1 : 1) * t * (1.2 + k * 0.4); });
    });
    // turn slowly and rock a little, so it always reads as a laptop
    laptop.rotation.y = t * 0.3; laptop.rotation.x = 0.25 + Math.sin(t * 0.6) * 0.08;
    gates.forEach((g, i) => { g.children[0].rotation.z = t * 0.3 * (i % 2 ? -1 : 1); g.children[1].rotation.z = -t * 0.2; });
    scr.forEach((sc, i) => {
      sc.position.y = Math.sin(t + i) * 0.15; sc.userData.glow.position.y = sc.position.y;
      // the screen in focus is bright, the rest dim back so only one project reads at a time
      const act = mp > 0 ? cl(1 - Math.abs(pst - i)) : qp > 1 ? 0 : 1; // dim once we've flown past
      sc.material.color.setScalar(0.3 + act * 0.7);
      sc.userData.glow.material.opacity = 0.02 + act * 0.06;
    });
    fin.rotation.y = t * 0.1; fw.rotation.y = -t * 0.08; fw.rotation.x = t * 0.05;
    // gauges sit right of centre on wide screens, above the card on narrow ones
    // constellation: the active planet swells and its skills bloom around it
    skShell.rotation.y = t * 0.12; skShell.rotation.x = t * 0.08;
    planets.forEach((p, i) => {
      const act = cl(1 - Math.abs(sst - i) * 1.6) * (msk > 0.3 ? 1 : 0.25);
      // face outward (toward the orbiting camera) and sway, so the object reads clearly
      p.planet.scale.setScalar(1 + act * 0.35);
      p.planet.rotation.y = p.phi + Math.sin(t * 0.6 + i) * 0.55;
      p.planet.userData.electrons?.forEach((e, k) => {
        const a = t * (1.6 + k * 0.3) + k * 2;
        e.position.set(Math.cos(a) * 0.52, Math.sin(a) * 0.52 * 0.36, 0);
      });
      p.planet.userData.leds?.forEach((l, k) => l.scale.setScalar(Math.sin(t * 5 + k * 1.7) > 0 ? 1 : 0.35));
      p.ring.rotation.z = t * 0.3; p.halo.material.opacity = act * 0.07;
      p.halo.lookAt(C.position);
      const n = p.labels.length, rad = (wide ? 2.2 : 1.6) * (0.55 + act * 0.45), arr = p.lineGeo.attributes.position.array;
      p.labels.forEach((sp, j) => {
        const a = (j / n) * Math.PI * 2 + t * 0.15;
        tmp.copy(p.tangent).multiplyScalar(Math.cos(a) * rad);
        tmp.y = Math.sin(a) * rad * 0.8;
        sp.position.copy(tmp);
        const h = (wide ? 0.42 : 0.34) * (0.4 + act * 0.6);
        sp.scale.set(h * sp.userData.aspect, h, 1);
        sp.material.opacity = 0.12 + act * 0.88;
        arr.set([0, 0, 0, tmp.x, tmp.y, tmp.z], j * 6);
      });
      p.lineGeo.attributes.position.needsUpdate = true;
      p.lines.material.opacity = 0.06 + act * 0.4;
    });
    const side = wide ? 3.6 : 0, lift = wide ? 0 : 3.1;
    gauges.forEach((gg, i) => {
      gg.g.position.copy(eduBase).addScaledVector(eduDir, 9).add(V(EDU_X + i * EDU_GAP + side, lift, 0));
      gg.g.visible = msk < 0.6; // keep them out of the skills shot below the constellation
      gg.g.rotation.y = -0.18 + Math.sin(t * 0.5 + i) * 0.06;
      gg.g.scale.setScalar(wide ? 1 : 0.62);
      gg.shell.rotation.y = t * 0.5; gg.shell.rotation.x = t * 0.3; // shell tumbles as before
      gg.core.rotation.y = t * 0.4; gg.core.rotation.x = 0.18; // building turns upright, tipped toward the camera
      gg.sats.forEach((sat, j) => {
        const a = t * 0.6 + (j / gg.sats.length) * Math.PI * 2;
        sat.position.set(Math.cos(a) * 1.75, Math.sin(a) * 0.55, Math.sin(a) * 1.75);
        sat.rotation.x += 0.02; sat.rotation.y += 0.015;
      });
    });
    R.render(S, C);

    // overlays
    // About only fades out into the detour; Experience only fades in after it
    const O = ui.overlays, ev = win(q, 0, 1, 0.12);
    const sv = win(qs, 0, 1, 0.08);
    const aboutK = q < 0 ? 1 : q < 0.5 ? 1 - ev : 0, expK = qs > 1 ? 1 : qs > 0.5 ? 1 - sv : 0;
    show(O[0], 1 - sm(0, 0.08, s)); show(O[1], win(s, 0.15, 0.34) * aboutK); show(O[2], win(s, 0.33, 0.66, 0.02) * expK);
    show(O[3], win(qp, 0, 1, 0.06)); show(O[4], sm(0.9, 0.97, s)); show(ui.edu, ev); show(ui.skills, sv);
    show(ui.achievements, win(s, 0.73, 0.88, 0.02)); // simple overlay on the flight to the finale
    const si = Math.round(sst);
    ui.skillItems.forEach((li, i) => li.classList.toggle('on', i == si));
    const ei = Math.round(estp);
    ui.eduCards.forEach((c, i) => c.classList.toggle('on', i == ei && me > 0.3));
    ui.experience.forEach((x, i) => {
      const c = GATE_U[i], a = win(s, c - GATE_HALF, c + GATE_HALF, 0.015);
      x.style.opacity = a;
      x.style.transform = `translateY(${(1 - a) * 30}px) scale(${0.96 + a * 0.04})`;
      x.style.visibility = a < 0.01 ? 'hidden' : 'visible';
    });
    const pi = Math.round(pst);
    ui.projects.forEach((p, i) => p.classList.toggle('on', i == pi && mp > 0.4));
    ui.progress.style.height = us * 100 + '%';
    let c2 = 0; CH_START.forEach((a, i) => { if (us >= a) c2 = i; });
    if (c2 !== ch) { ch = c2; onChapter(ch); }
    raf = requestAnimationFrame(frame);
  }
  frame();

  return () => {
    cancelAnimationFrame(raf);
    removeEventListener('resize', rs);
    removeEventListener('mousemove', onMove);
    S.traverse((o) => {
      o.geometry?.dispose();
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      mats.forEach((mt) => { mt.map?.dispose(); mt.dispose(); });
    });
    R.dispose();
  };
}
