import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = 2 * Math.PI;
const ORBIT_RADII = [0.25, 0.40, 0.55, 0.70, 0.85, 1.00, 1.15, 1.30, 1.45];
const ORBIT_HEIGHTS = [1.10, 1.20, 1.30, 1.40, 1.50, 1.60, 1.70, 1.80, 1.90];
const BODIES = [
  { name: 'Merkúr', diameter: 0.056, tilt: 0.04, speed: 0.142, phase: 2.82, air: 0xaaa2a0 },
  { name: 'Venuša', diameter: 0.089, tilt: -0.07, speed: 0.106, phase: 0.80, air: 0xe9a85d },
  { name: 'Zem', diameter: 0.106, tilt: 0.40, speed: 0.082, phase: 2.15, air: 0x2995ff },
  { name: 'Mars', diameter: 0.072, tilt: 0.44, speed: 0.061, phase: 2.53, air: 0xe39667 },
  { name: 'Jupiter', diameter: 0.200, tilt: 0.08, speed: 0.043, phase: 3.04, air: 0xffc28c },
  { name: 'Saturn', diameter: 0.158, tilt: -0.37, speed: 0.034, phase: -0.75, air: 0xf0c387 },
  { name: 'Urán', diameter: 0.115, tilt: 1.23, speed: 0.028, phase: 0.56, air: 0x4fe9ee },
  { name: 'Neptún', diameter: 0.110, tilt: 0.28, speed: 0.024, phase: -0.28, air: 0x337ded },
  { name: 'Pluto', diameter: 0.057, tilt: -0.49, speed: 0.019, phase: 2.45, air: 0xd8ae95 },
];

const mix = THREE.MathUtils.lerp;
const clamp = THREE.MathUtils.clamp;
const rgb = (hex) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
const swatch = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function edge(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash(x, y, z) {
  let n = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791);
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d);
  return ((n ^ (n >>> 12)) >>> 0) / 4294967295;
}

function noise(x, y, z) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const ux = edge(0, 1, x - ix);
  const uy = edge(0, 1, y - iy);
  const uz = edge(0, 1, z - iz);
  return mix(
    mix(mix(hash(ix, iy, iz), hash(ix + 1, iy, iz), ux),
      mix(hash(ix, iy + 1, iz), hash(ix + 1, iy + 1, iz), ux), uy),
    mix(mix(hash(ix, iy, iz + 1), hash(ix + 1, iy, iz + 1), ux),
      mix(hash(ix, iy + 1, iz + 1), hash(ix + 1, iy + 1, iz + 1), ux), uy),
    uz,
  );
}

function palette(values, t) {
  const position = clamp(t, 0, 0.99999) * (values.length - 1);
  const i = Math.floor(position);
  return swatch(values[i], values[i + 1], position - i);
}

const ROCKS = [
  [0x47474a, 0x8c8173, 0xc5b6a5],
  [0xad7746, 0xdfaa6c, 0xfbe1ab],
  null,
  [0x63302d, 0xae562c, 0xe9a067],
  null, null, null, null,
  [0x5c4c49, 0xa58473, 0xe5cfb6],
].map((set) => set?.map(rgb));

const GAS = [
  [0x703826, 0xa96443, 0xc29573, 0xd8c6a9, 0xf4e7d4],
  [0x866347, 0xb18a5e, 0xc8a578, 0xdfc396, 0xe7c584],
  [0x307b94, 0x499eae, 0x81d0d5, 0xa4dbdc, 0xc6f4f3],
  [0x13245d, 0x1e4294, 0x3f79c8, 0x65a0e3, 0xb5dcfa],
].map((set) => set.map(rgb));

const EARTH = {
  deep: rgb(0x0b2052), shallow: rgb(0x1d7e87), forest: rgb(0x3b6445),
  sand: rgb(0xac8c53), high: rgb(0x747270), cloud: rgb(0xf6f5eb), polar: rgb(0xe4f0ef),
};

function planetTexture(index) {
  const width = 256;
  const height = 128;
  const data = new Uint8Array(width * height * 4);
  for (let row = 0; row < height; row++) {
    const latitude = ((row + 0.5) / height - 0.5) * Math.PI;
    const y = Math.sin(latitude);
    const crossSection = Math.cos(latitude);
    for (let col = 0; col < width; col++) {
      const longitude = col * TAU / width;
      const x = Math.cos(longitude) * crossSection;
      const z = Math.sin(longitude) * crossSection;
      const continent = noise(x * 2.35 + index * 6, y * 2.35, z * 2.35);
      const ridge = noise(x * 7.3 + 41, y * 7.3 - index * 4, z * 7.3 + 1.5);
      const small = noise(x * 23 + 4.7, y * 23 + 3.1, z * 23 + index);
      const discrete = noise(x * 70 + 75, y * 70, z * 70);
      let color;
      if (index === 2) {
        const elevation = continent * 0.73 + ridge * 0.19 + small * 0.08;
        const land = edge(0.515, 0.542, elevation);
        const water = swatch(EARTH.deep, EARTH.shallow, edge(0.42, 0.54, elevation) * 0.69);
        const foliage = swatch(EARTH.forest, EARTH.sand,
          edge(0.37, 0.78, ridge) * (0.50 + Math.cos(latitude * 3.3) * 0.36));
        let ground = swatch(foliage, EARTH.high, edge(0.62, 0.82, elevation) * small);
        ground = swatch(ground, EARTH.polar, edge(0.76, 0.99, Math.abs(y) + small * 0.052));
        const clouds = noise(x * 7.4 + ridge * 0.77, y * 11.6 + small * 0.83, z * 7.4);
        color = swatch(swatch(water, ground, land), EARTH.cloud,
          edge(0.55, 0.87, clouds + small * 0.06) * 0.78);
      } else if (index >= 4 && index <= 7) {
        const bands = latitude * (index === 4 ? 17 : 35);
        const warp = ridge * 0.78 + continent * 0.50;
        const striae = 0.20 * Math.sin(bands + warp) + 0.14 * Math.sin(bands * 2.73 + warp * 1.1)
          + 0.07 * Math.sin(bands * 4.63 + small * 1.5);
        let shade = 0.51 + striae * (index === 6 ? 0.22 : 0.88) + (small - 0.5) * 0.11;
        if (index === 4 || index === 7) {
          const eye = Math.sqrt((x * (index === 4 ? 1 : 1.75) + 0.61) ** 2 + ((y + 0.23) * 2.45) ** 2
            + (z - 0.73) ** 2);
          const storm = 1 - edge(0.11, 0.235, eye);
          shade = mix(shade, 0.16 + small * 0.19 + Math.sin(eye * 44) * 0.073, storm);
        }
        color = palette(GAS[index - 4], shade);
      } else {
        const fields = clamp(0.15 + continent * 0.51 + ridge * 0.27 + small * 0.14, 0, 1);
        let detail = fields;
        if (index === 0 || index === 8) {
          const craters = (Math.sin(x * 29 + y * 18) * Math.sin(z * 31 + y * 23)) * 0.5 + 0.5;
          detail += edge(0.80, 0.87, craters) * (1 - edge(0.87, 0.94, craters)) * 0.16
            - edge(0.89, 0.98, craters) * 0.16;
        }
        if (index === 1) detail = 0.53 + Math.sin(latitude * 15 + ridge * 1.75) * 0.15 + small * 0.20;
        if (index === 3) detail = mix(detail, 0.9, edge(0.92, 0.98, Math.abs(y)));
        color = palette(ROCKS[index], detail);
      }
      const offset = (row * width + col) * 4;
      const chips = 0.94 + discrete * 0.12;
      data[offset] = color[0] * chips;
      data[offset + 1] = color[1] * chips;
      data[offset + 2] = color[2] * chips;
      data[offset + 3] = 255;
    }
  }
  const map = new THREE.DataTexture(data, width, height);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

function lathe(points, segments = 96) {
  return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments);
}

function hoop(radius, tube, y, segments = 112) {
  return new THREE.TorusGeometry(radius, tube, 8, segments).rotateX(-Math.PI / 2).translate(0, y, 0);
}

function shaft(radius, top, bottom, x = 0, z = 0, segments = 14) {
  return new THREE.CylinderGeometry(radius, radius, top - bottom, segments)
    .translate(x, (top + bottom) / 2, z);
}

function bar(from, to, radius, segments = 10) {
  const start = new THREE.Vector3(...from);
  const finish = new THREE.Vector3(...to);
  const vector = finish.clone().sub(start);
  return new THREE.CylinderGeometry(radius, radius, vector.length(), segments)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0), vector.normalize(),
    ))
    .translate(...start.lerp(finish, 0.5).toArray());
}

function parts(parent) {
  const batches = new Map();
  return {
    add(material, ...geometries) {
      const batch = batches.get(material) ?? [];
      batch.push(...geometries);
      batches.set(material, batch);
    },
    finish() {
      for (const [material, geometries] of batches) {
        // Extrusions are unindexed; make every batch consistently unindexed.
        const triangles = geometries.map((g) => g.index ? g.toNonIndexed() : g);
        parent.add(new THREE.Mesh(mergeGeometries(triangles), material));
        for (const g of new Set([...triangles, ...geometries])) g.dispose();
      }
    },
  };
}

function knob(radius, x, y, z) {
  return new THREE.SphereGeometry(radius, 12, 8).translate(x, y, z);
}

function spokeGear(radius, teeth, thickness, spokeCount) {
  const rim = new THREE.Shape();
  const pitch = TAU / teeth;
  const offsets = [0, 0.18, 0.31, 0.67, 0.82];
  const inner = radius - Math.min(0.0105, radius * 0.16);
  for (let tooth = 0; tooth < teeth; tooth++) {
    for (let j = 0; j < offsets.length; j++) {
      const angle = pitch * (tooth + offsets[j]);
      const r = j === 2 || j === 3 ? radius : inner;
      const point = [r * Math.cos(angle), r * Math.sin(angle)];
      if (tooth === 0 && j === 0) rim.moveTo(...point);
      else rim.lineTo(...point);
    }
  }
  rim.closePath();
  const bore = new THREE.Path();
  bore.absarc(0, 0, radius * 0.115, 0, TAU, true);
  rim.holes.push(bore);
  for (let i = 0; i < spokeCount; i++) {
    const angle = i * TAU / spokeCount;
    const sweep = TAU / spokeCount;
    const hole = new THREE.Path();
    const outside = radius * 0.72;
    const inside = radius * 0.28;
    const a = angle + sweep * 0.17;
    const b = angle + sweep * 0.83;
    hole.moveTo(outside * Math.cos(b), outside * Math.sin(b));
    hole.absarc(0, 0, outside, b, a, true);
    hole.lineTo(inside * Math.cos(a), inside * Math.sin(a));
    hole.absarc(0, 0, inside, a, b, false);
    hole.closePath();
    rim.holes.push(hole);
  }
  return new THREE.ExtrudeGeometry(rim, {
    depth: thickness, steps: 1, curveSegments: 6,
    bevelEnabled: true, bevelSize: 0.0014, bevelThickness: 0.0012, bevelSegments: 1,
  }).translate(0, 0, -thickness / 2).rotateX(-Math.PI / 2);
}

function buildMovement(group, gold, darkBrass, steel, black, wood) {
  const fixed = parts(group);
  fixed.add(black, lathe([
    [0, 0], [0.562, 0], [0.58, 0.023], [0.60, 0.050],
    [0.60, 0.091], [0.59, 0.102], [0.571, 0.109], [0, 0.109],
  ]), lathe([
    [0, 0.269], [0.551, 0.269], [0.574, 0.282], [0.584, 0.293],
    [0.584, 0.335], [0.57, 0.346], [0.544, 0.352], [0, 0.352],
  ]));
  fixed.add(wood, lathe([
    [0, 0.097], [0.573, 0.097], [0.579, 0.116], [0.574, 0.135],
    [0.561, 0.147], [0.555, 0.249], [0.587, 0.269], [0.577, 0.279], [0, 0.279],
  ]));
  fixed.add(gold, hoop(0.577, 0.009, 0.107), hoop(0.576, 0.008, 0.133),
    hoop(0.561, 0.008, 0.252), hoop(0.578, 0.008, 0.273), hoop(0.55, 0.012, 0.351));
  fixed.add(darkBrass, lathe([
    [0, 0.344], [0.537, 0.344], [0.541, 0.382], [0.529, 0.395], [0, 0.395],
  ]));
  fixed.add(gold, lathe([
    [0, 0.807], [0.481, 0.807], [0.52, 0.817], [0.532, 0.831],
    [0.535, 0.868], [0.526, 0.885], [0.49, 0.90], [0, 0.90],
  ]), hoop(0.535, 0.007, 0.843), hoop(0.499, 0.005, 0.893),
  hoop(0.455, 0.0028, 0.900), hoop(0.413, 0.0028, 0.900));
  fixed.add(darkBrass, lathe([
    [0, 0.9003], [0.409, 0.9003], [0.412, 0.905], [0.396, 0.915],
    [0.32, 0.919], [0.285, 0.929], [0.256, 0.947], [0, 0.947],
  ]));
  fixed.add(gold, hoop(0.392, 0.0040, 0.917), hoop(0.319, 0.0045, 0.919),
    hoop(0.269, 0.0055, 0.942));

  // Gilt panelling, screw heads and the graduated setting circle.
  for (let i = 0; i < 12; i++) {
    const angle = i * TAU / 12;
    const x = 0.568 * Math.cos(angle);
    const z = 0.568 * Math.sin(angle);
    const trim = new THREE.BoxGeometry(0.014, 0.122, 0.018)
      .rotateY(-angle).translate(x, 0.195, z);
    fixed.add(gold, trim, knob(0.012, x, 0.151, z), knob(0.013, x, 0.238, z));
    const panel = angle + TAU / 24;
    const inset = new THREE.TorusGeometry(0.025, 0.0016, 6, 16)
      .scale(0.73, 1, 1).rotateY(Math.PI / 2 - panel)
      .translate(0.558 * Math.cos(panel), 0.200, 0.558 * Math.sin(panel));
    fixed.add(darkBrass, inset);
  }
  for (let i = 0; i < 144; i++) {
    const angle = i * TAU / 144;
    const major = i % 12 === 0;
    const radius = major ? 0.432 : 0.438;
    const mark = new THREE.BoxGeometry(major ? 0.032 : 0.016, 0.0025, major ? 0.0039 : 0.0023)
      .rotateY(-angle).translate(radius * Math.cos(angle), 0.901, radius * Math.sin(angle));
    fixed.add(steel, mark);
  }
  for (let i = 0; i < 6; i++) {
    const angle = (i + 0.5) * TAU / 6;
    const x = 0.474 * Math.cos(angle);
    const z = 0.474 * Math.sin(angle);
    fixed.add(darkBrass, shaft(0.031, 0.81, 0.385, x, z, 12));
    fixed.add(gold, shaft(0.042, 0.415, 0.39, x, z),
      shaft(0.040, 0.803, 0.777, x, z), shaft(0.015, 0.906, 0.90, x, z, 6));
    fixed.add(steel, shaft(0.0056, 0.77, 0.425, x + 0.019, z + 0.012, 8));
  }

  const gears = [];
  function gear(x, y, z, radius, teeth, speed, phase, facing = 0) {
    const wheel = new THREE.Group();
    wheel.position.set(x, y, z);
    wheel.rotation.x = facing;
    const spin = new THREE.Group();
    wheel.add(spin);
    spin.add(new THREE.Mesh(spokeGear(radius, teeth, radius > 0.12 ? 0.022 : 0.016,
      radius > 0.12 ? 5 : 4), gold));
    const hub = parts(spin);
    hub.add(darkBrass, hoop(radius * 0.83, 0.0027, 0.012, 54),
      shaft(radius * 0.21, 0.024, -0.025, 0, 0, 20));
    hub.add(steel, shaft(radius * 0.09, 0.031, 0.022, 0, 0, 6));
    hub.finish();
    group.add(wheel);
    gears.push({ spin, speed, phase });
  }

  // Gearing is layered on the same upright shafts. The adjacent wheels use
  // opposite directions and angular velocities inversely proportional to their teeth.
  const stations = [
    { level: 0.463, main: 0.185, teeth: 40, rate: 0.62, offset: 0.023 },
    { level: 0.600, main: 0.136, teeth: 29, rate: -0.46, offset: 0.39 },
    { level: 0.741, main: 0.196, teeth: 42, rate: 0.30, offset: 0.79 },
  ];
  for (const { level, main, teeth, rate, offset } of stations) {
    gear(0, level, 0, main, teeth, rate, offset);
    for (let i = 0; i < 4; i++) {
      const pinion = 0.117;
      const pinionTeeth = 25;
      const angle = i * Math.PI / 2 + offset;
      const distance = main + pinion - 0.009;
      const x = distance * Math.cos(angle);
      const z = distance * Math.sin(angle);
      gear(x, level, z, pinion, pinionTeeth, -rate * teeth / pinionTeeth,
        angle + Math.PI / pinionTeeth - offset * teeth / pinionTeeth);
      fixed.add(steel, shaft(0.012, 0.805, 0.393, x, z));
      fixed.add(darkBrass, shaft(0.026, level + 0.052, level + 0.024, x, z),
        shaft(0.022, level - 0.027, level - 0.052, x, z));
    }
  }
  fixed.add(steel, shaft(0.040, 1.41, 0.354));
  fixed.add(gold, new THREE.TorusGeometry(0.108, 0.018, 10, 40)
    .rotateY(Math.PI / 2).translate(0.493, 0.6, 0.09),
  bar([0.49, 0.6, 0.09], [0.565, 0.66, 0.09], 0.012),
  bar([0.565, 0.66, 0.09], [0.58, 0.68, 0.162], 0.012));
  fixed.add(wood, bar([0.58, 0.68, 0.151], [0.58, 0.68, 0.222], 0.021, 16));

  // Paired bent brass conduits flank the exposed works, polished at the unions.
  for (const angle of [1.01, 4.12]) {
    const railPoint = (radius, rise, phase) => new THREE.Vector3(
      radius * Math.cos(angle + phase), rise, radius * Math.sin(angle + phase),
    );
    for (let i = 0; i < 2; i++) {
      const sweep = i * 0.082;
      const path = new THREE.CatmullRomCurve3([
        railPoint(0.395, 0.817, -0.07 + sweep),
        railPoint(0.506, 0.745, -0.09 + sweep),
        railPoint(0.557, 0.548, -0.03 + sweep),
        railPoint(0.549, 0.423, 0.21 + sweep),
        railPoint(0.489, 0.390, 0.24 + sweep),
      ]);
      fixed.add(gold, new THREE.TubeGeometry(path, 26, 0.012, 10));
      for (const t of [0.10, 0.28, 0.78, 0.93]) {
        const point = path.getPointAt(t);
        const tangent = path.getTangentAt(t);
        fixed.add(darkBrass, bar(
          point.clone().addScaledVector(tangent, -0.010).toArray(),
          point.clone().addScaledVector(tangent, 0.010).toArray(),
          0.017, 8,
        ));
      }
    }
  }
  fixed.finish();
  return gears;
}

const SUN_NOISE = `
  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.11, 0.37, 0.73));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise3(vec3 p) {
    vec3 n = floor(p);
    vec3 a = smoothstep(0.0, 1.0, fract(p));
    return mix(
      mix(mix(hash3(n), hash3(n + vec3(1,0,0)), a.x),
          mix(hash3(n + vec3(0,1,0)), hash3(n + vec3(1,1,0)), a.x), a.y),
      mix(mix(hash3(n + vec3(0,0,1)), hash3(n + vec3(1,0,1)), a.x),
          mix(hash3(n + vec3(0,1,1)), hash3(n + vec3(1,1,1)), a.x), a.y), a.z);
  }
`;

function sunGlow(orange) {
  const size = 96;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const distance = Math.hypot((x + 0.5) / size - 0.5, (y + 0.5) / size - 0.5) * 2;
      const fade = 1 - edge(0.58, 1, distance);
      const alpha = (Math.exp(-distance * distance * 10) * 0.46 +
        Math.exp(-distance * distance * 37) * 0.45) * fade;
      data.set([255, 255, 255, Math.round(255 * alpha)], (y * size + x) * 4);
    }
  }
  const map = new THREE.DataTexture(data, size, size);
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map, color: orange, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  }));
  halo.scale.setScalar(0.81);
  halo.position.y = 1.60;
  halo.renderOrder = 1;
  return halo;
}

function buildSun(group, gold, darkBrass) {
  const cage = parts(group);
  cage.add(gold, hoop(0.236, 0.0065, 1.60, 96), hoop(0.247, 0.004, 1.60, 96),
    hoop(0.195, 0.005, 1.716, 96), hoop(0.195, 0.005, 1.484, 96));
  for (let i = 0; i < 4; i++) {
    const angle = i * TAU / 8;
    cage.add(gold, new THREE.TorusGeometry(0.225, 0.0045, 8, 120).rotateY(angle).translate(0, 1.60, 0),
      new THREE.TorusGeometry(0.238, 0.0030, 8, 120).rotateY(angle + 0.026).translate(0, 1.60, 0));
  }
  // An angled ecliptic and the turned cap that tops the armillary.
  cage.add(darkBrass, new THREE.TorusGeometry(0.254, 0.0065, 9, 124)
    .rotateX(0.97).rotateY(0.7).translate(0, 1.60, 0));
  cage.add(gold, lathe([
    [0, 1.817], [0.021, 1.817], [0.020, 1.833], [0.034, 1.844],
    [0.021, 1.854], [0.012, 1.869], [0, 1.873],
  ], 38), knob(0.024, 0, 1.891, 0), knob(0.009, 0, 1.917, 0));
  for (let i = 0; i < 36; i++) {
    const angle = i * TAU / 36;
    const radius = 0.243;
    cage.add(gold, knob(i % 3 === 0 ? 0.0082 : 0.0043,
      radius * Math.cos(angle), 1.603, radius * Math.sin(angle)));
  }
  cage.add(gold, lathe([
    [0, 0.94], [0.175, 0.94], [0.181, 0.967], [0.155, 0.989],
    [0.11, 1.02], [0.10, 1.06], [0.133, 1.09], [0.152, 1.12], [0.128, 1.144],
    [0.071, 1.168], [0.066, 1.328], [0.102, 1.344], [0.142, 1.362],
    [0.149, 1.389], [0.105, 1.415], [0, 1.42],
  ]), hoop(0.146, 0.004, 1.38), hoop(0.168, 0.005, 0.978));
  cage.finish();

  const material = new THREE.ShaderMaterial({
    uniforms: { seconds: { value: 0 } },
    vertexShader: `
      varying vec3 localPoint;
      varying vec3 norm;
      varying vec3 eye;
      void main() {
        localPoint = normalize(position);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        norm = normalize(normalMatrix * normal);
        eye = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3 localPoint;
      varying vec3 norm;
      varying vec3 eye;
      uniform float seconds;
      ${SUN_NOISE}
      void main() {
        vec3 p = normalize(localPoint);
        float convective = noise3(p * 3.4 + seconds * 0.028);
        vec3 q = p * 9.0 + vec3(convective * 0.9, convective * 1.7, convective * 0.73);
        float blotch = noise3(q + vec3(27.5, seconds * 0.061, 13.7));
        float marble = noise3(q * 2.76 + blotch * 1.33);
        float fine = noise3(q * 4.1 + seconds * 0.14);
        float veins = 1.0 - smoothstep(0.005, 0.17, abs(marble - 0.52 + fine * 0.061));
        float flame = smoothstep(0.20, 0.86, blotch * 0.62 + fine * 0.11 + veins * 0.25);
        vec3 shade = mix(vec3(0.57, 0.034, 0.005), vec3(1.45, 0.37, 0.021), flame);
        shade = mix(shade, vec3(1.52, 0.88, 0.25), veins * smoothstep(0.24, 0.86, flame + 0.14));
        float margin = pow(1.0 - max(0.0, dot(normalize(norm), normalize(eye))), 3.2);
        shade += vec3(0.21, 0.085, 0.012) * margin;
        gl_FragColor = vec4(shade, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const photosphere = new THREE.Mesh(new THREE.SphereGeometry(0.15, 64, 42), material);
  photosphere.name = 'Slnko';
  photosphere.position.y = 1.60;
  group.add(photosphere, sunGlow(0xff6a24));
  const bounce = new THREE.PointLight(0xff7430, 0.21, 0.66, 2);
  bounce.position.y = 1.60;
  group.add(bounce);
  return (seconds) => {
    photosphere.rotation.y = seconds * 0.12;
    material.uniforms.seconds.value = seconds;
    bounce.intensity = 0.21 + Math.sin(seconds * 3.3) * 0.014;
  };
}

function atmosphere(radius, color, strength) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius * 1.039, 30, 18), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { air: { value: new THREE.Color(color) }, strength: { value: strength } },
    vertexShader: `
      varying vec3 N;
      varying vec3 V;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        V = -mv.xyz;
        N = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 air;
      uniform float strength;
      varying vec3 N;
      varying vec3 V;
      void main() {
        float limb = pow(1.0 - abs(dot(normalize(N), normalize(V))), 2.0);
        gl_FragColor = vec4(air, limb * strength);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }));
}

function saturnRings(radius) {
  const inner = radius * 1.29;
  const outer = radius * 2.05;
  const geo = new THREE.RingGeometry(inner, outer, 104, 3).rotateX(-Math.PI / 2);
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
    uniforms: { inner: { value: inner }, outer: { value: outer } },
    vertexShader: `
      varying vec2 planePoint;
      void main() {
        planePoint = position.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 planePoint;
      uniform float inner;
      uniform float outer;
      void main() {
        float r = clamp((length(planePoint) - inner) / (outer - inner), 0.0, 1.0);
        float grain = 0.45 + 0.22*sin(r*94.) + 0.19*sin(r*212.) + 0.14*sin(r*367.);
        float gap = smoothstep(0.058, 0.099, abs(r - 0.69));
        float alpha = (0.70 + grain * 0.22) * smoothstep(0.0, 0.055, r)
          * (1.0 - smoothstep(0.945, 1.0, r)) * (0.29 + gap * 0.71);
        vec3 bronze = vec3(0.28, 0.18, 0.095);
        vec3 limestone = vec3(0.84, 0.67, 0.44);
        gl_FragColor = vec4(mix(bronze, limestone, grain * 0.69 + gap * 0.23), alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  return new THREE.Mesh(geo, material);
}

function buildCircle(group, gold, darkBrass) {
  const graduated = parts(group);
  const height = 1.033;
  const outer = 1.495;
  // Fixed, concentric reading tracks below the moving arms. Their outer edge
  // is the full Ø 3 m in the plan; the nine planetary radii are measured separately.
  graduated.add(gold, hoop(outer, 0.005, height, 192),
    hoop(1.463, 0.0033, height - 0.011, 192),
    hoop(1.178, 0.0040, height + 0.016, 144), hoop(0.886, 0.0042, height + 0.028, 128),
    hoop(0.612, 0.004, height + 0.037, 96));
  for (let i = 0; i < 4; i++) {
    const angle = (i + 0.5) * TAU / 4;
    const along = (r, y) => [r * Math.cos(angle), y, r * Math.sin(angle)];
    const arc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(...along(0.401, 0.911)), new THREE.Vector3(...along(0.59, 1.062)),
      new THREE.Vector3(...along(0.89, 1.047)), new THREE.Vector3(...along(1.20, 1.036)),
      new THREE.Vector3(...along(1.49, 1.028)),
    ]);
    graduated.add(darkBrass, new THREE.TubeGeometry(arc, 23, 0.008, 8));
    for (const r of [0.612, 0.886, 1.178, outer]) {
      graduated.add(gold, knob(0.011, ...along(r, height + (outer - r) * 0.034)));
    }
  }
  for (let i = 0; i < 48; i++) {
    const angle = i * TAU / 48;
    const big = i % 4 === 0;
    graduated.add(gold, new THREE.BoxGeometry(big ? 0.031 : 0.019, 0.0024, big ? 0.0041 : 0.0027)
      .rotateY(-angle).translate(1.479 * Math.cos(angle), height + 0.002, 1.479 * Math.sin(angle)));
  }
  graduated.finish();
}

function buildPlanets(group, gold, darkBrass, steel) {
  return BODIES.map((spec, i) => {
    const radius = ORBIT_RADII[i];
    const y = ORBIT_HEIGHTS[i];
    const sphereRadius = spec.diameter / 2;
    const planetArm = new THREE.Group();
    planetArm.name = spec.name + ' · orbit';
    planetArm.userData = { orbitRadius: radius, centerHeight: y };
    planetArm.position.y = y;
    const arm = parts(planetArm);
    const heightBelow = sphereRadius + 0.025;
    const cageCrossesArm = y > 1.38 && y < 1.83;
    const start = cageCrossesArm ? 0.275 : 0.062;
    const drop = Math.max(heightBelow, 0.084);
    const journal = Math.max(start + 0.018, radius * 0.58);
    arm.add(gold, bar([start, -drop, 0], [radius, -drop, 0], i < 3 ? 0.0065 : 0.009),
      bar([radius, -drop - 0.028, 0], [radius, -sphereRadius * 0.65, 0], 0.0065),
      knob(0.016, radius, -drop, 0), knob(0.014, radius, -drop - 0.041, 0),
      shaft(0.018, -sphereRadius + 0.010, -sphereRadius - 0.017, radius, 0, 14),
      bar([start, -drop, 0], [journal, -drop - 0.031, 0], 0.0033));
    arm.add(darkBrass, knob(0.014, journal, -drop, 0), knob(0.013, start, -drop, 0),
      shaft(0.014, -drop + 0.011, -drop - 0.018, radius, 0, 8));
    if (cageCrossesArm) {
      // A cranked sleeve comes up outside the Sun's rings instead of passing through them.
      const bend = 0.275;
      const lineY = 1.12 + (i - 3) * 0.035 - y;
      arm.add(gold, bar([0.062, lineY, 0], [bend, lineY, 0], 0.008),
        bar([bend, lineY, 0], [bend, -drop, 0], 0.007),
        knob(0.011, bend, lineY, 0));
      arm.add(steel, shaft(0.079 + i * 0.002, lineY + 0.011, lineY - 0.009, 0, 0, 24));
    } else {
      arm.add(steel, shaft(0.081, -drop + 0.012, -drop - 0.010, 0, 0, 24));
    }
    arm.finish();

    const planet = new THREE.Group();
    planet.name = spec.name;
    planet.position.x = radius;
    planet.rotation.z = spec.tilt;
    const map = planetTexture(i);
    const material = new THREE.MeshStandardMaterial({
      map, roughness: i === 2 ? 0.53 : 0.67, metalness: 0.02,
      emissive: i === 2 ? 0xb3cfe8 : 0xe8c39b, emissiveMap: map, emissiveIntensity: 0.15,
      bumpMap: i === 0 || i === 3 || i === 8 ? map : null, bumpScale: sphereRadius * 0.039,
    });
    const surface = new THREE.Mesh(new THREE.SphereGeometry(sphereRadius, 48, 30), material);
    planet.add(surface, atmosphere(sphereRadius, spec.air, i === 2 ? 0.67 : i === 0 || i === 8 ? 0.10 : 0.31));
    if (i === 5) planet.add(saturnRings(sphereRadius));
    planetArm.add(planet);
    group.add(planetArm);
    return { planetArm, surface, ...spec };
  });
}

export function createOrrery({ gold, black, wood }) {
  const group = new THREE.Group();
  group.name = 'Mosadzné orrery';
  const darkBrass = gold.clone();
  darkBrass.color.multiply(new THREE.Color(0x9d7751));
  darkBrass.roughness = Math.min(0.70, gold.roughness + 0.18);
  const steel = new THREE.MeshStandardMaterial({
    color: 0x7d7772, roughness: 0.30, metalness: 0.78,
  });

  const gears = buildMovement(group, gold, darkBrass, steel, black, wood);
  const tickSun = buildSun(group, gold, darkBrass);
  buildCircle(group, gold, darkBrass);
  const planets = buildPlanets(group, gold, darkBrass, steel);
  const tick = (seconds) => {
    for (const gear of gears) gear.spin.rotation.y = gear.phase + seconds * gear.speed;
    for (const planet of planets) {
      planet.planetArm.rotation.y = planet.phase + seconds * planet.speed;
      planet.surface.rotation.y = seconds * (planet.speed + 0.23);
    }
    tickSun(seconds);
  };
  tick(0);
  return { group, tick };
}
