import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const RADIUS = 4;
const UP = new THREE.Vector3(0, 1, 0);

const smooth = (a, b, x) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function grain(x, y, scale) {
  function sample(u, v) {
    const n = Math.sin((u % scale) * 127.1 + (v % scale) * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const i = Math.floor(x * scale);
  const j = Math.floor(y * scale);
  const u = smooth(0, 1, x * scale - i);
  const v = smooth(0, 1, y * scale - j);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(sample(i, j), sample(i + 1, j), u),
    THREE.MathUtils.lerp(sample(i, j + 1), sample(i + 1, j + 1), u),
    v,
  );
}

// Worn high spots, cooler verdigris in the pits, and irregular hammer marks.
function foundryFinish(size) {
  const pigment = new Uint8Array(size * size * 4);
  const relief = new Uint8Array(pigment.length);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const clouds = grain(u, v, 7) * 0.54 + grain(u, v, 19) * 0.29 + grain(u, v, 43) * 0.17;
      const pitting = grain(u, v, 71);
      const abrasion = grain(u, v, 101);
      const toolmark = Math.sin(v * TAU * 58 + grain(u, v, 13) * 4) * 0.11;
      const polish = smooth(0.23, 0.8, clouds) * 0.87 + abrasion * 0.13;
      const oxide = (1 - smooth(0.28, 0.46, clouds)) * smooth(0.46, 0.75, pitting);
      const i = (x + y * size) * 4;
      pigment[i] = Math.round(68 + 145 * polish - 49 * oxide);
      pigment[i + 1] = Math.round(34 + 103 * polish + 26 * oxide);
      pigment[i + 2] = Math.round(18 + 43 * polish + 30 * oxide);
      pigment[i + 3] = 255;
      const height = 121 + 42 * clouds + 26 * pitting + 20 * abrasion + 30 * toolmark;
      relief.set([height, 255 - 86 * polish, height, 255], i);
    }
  }
  function texture(data, colorSpace) {
    const map = new THREE.DataTexture(data, size, size);
    map.colorSpace = colorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.generateMipmaps = true;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.magFilter = THREE.LinearFilter;
    map.anisotropy = 4;
    map.needsUpdate = true;
    return map;
  }
  return {
    map: texture(pigment, THREE.SRGBColorSpace),
    roughnessMap: texture(relief, THREE.NoColorSpace),
  };
}

function lathe(profile, segments) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), segments);
}

function shellProfile(radius) {
  return [
    [-0.20, -0.37], [0.10, -0.37], [0.18, -0.34],
    [0.23, -0.28], [0.16, -0.23], [0.15, -0.17],
    [0.21, 0.07], [0.27, 0.12], [0.275, 0.18],
    [0.23, 0.23], [-0.23, 0.23], [-0.27, 0.19],
    [-0.26, 0.13], [-0.20, 0.07], [-0.15, -0.08],
    [-0.16, -0.19], [-0.23, -0.28], [-0.21, -0.34], [-0.20, -0.37],
  ].map(([offset, y]) => [radius + offset, y]);
}

function rimProfile(radius, y, thickness) {
  return Array.from({ length: 11 }, (_, i) => {
    const phase = i / 10 * TAU;
    return [radius + Math.sin(phase) * thickness, y - Math.cos(phase) * thickness];
  });
}

function byRing(angle, radius, y) {
  return new THREE.Vector3(radius * Math.cos(angle), y, radius * Math.sin(angle));
}

function instanceBatch(group, name, geometry, material, placements) {
  if (!placements.length) {
    geometry.dispose();
    return null;
  }
  const mesh = new THREE.InstancedMesh(geometry, material, placements.length);
  mesh.name = name;
  const transform = new THREE.Object3D();
  for (let i = 0; i < placements.length; i++) {
    const { point, rotation, scale, color } = placements[i];
    transform.position.copy(point);
    transform.quaternion.copy(rotation ?? new THREE.Quaternion());
    transform.scale.copy(scale ?? new THREE.Vector3(1, 1, 1));
    transform.updateMatrix();
    mesh.setMatrixAt(i, transform.matrix);
    if (color) mesh.setColorAt(i, color);
  }
  mesh.computeBoundingSphere();
  group.add(mesh);
  return mesh;
}

function join(group, name, geometries, material) {
  const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
  mesh.name = name;
  group.add(mesh);
  for (const geometry of geometries) geometry.dispose();
  return mesh;
}

function waxCrown(radius, height, index) {
  const segments = 36;
  const rows = [
    [0.0, 0.88], [0.025, 1.0], [0.24, 1.025], [0.59, 0.985],
    [0.83, 0.976], [0.95, 0.955], [1.0, 0.90], [0.98, 0.77],
    [0.929, 0.61], [0.911, 0.35], [0.899, 0.0],
  ];
  const points = [];
  const colors = [];
  const triangles = [];
  for (let row = 0; row < rows.length; row++) {
    const [rise, width] = rows[row];
    for (let i = 0; i <= segments; i++) {
      const angle = i * TAU / segments;
      const fingerprint = Math.sin(angle * 4 + index * 1.8) * 0.57 +
        Math.sin(angle * 7 - index * 0.4) * 0.26 + Math.sin(angle * 13 + index) * 0.17;
      const irregular = Math.sin(angle * 2 + index) * 0.034 + fingerprint * 0.024;
      const ripple = radius * width * (1 + irregular);
      const lip = Math.pow(smooth(0.66, 0.98, rise), 2) * (row > 7 ? width : 1);
      const y = rise * height + lip * (0.066 * fingerprint + 0.030 * Math.sin(angle + index));
      points.push(ripple * Math.cos(angle), y, ripple * Math.sin(angle));
      const body = new THREE.Color('#a15a28').lerp(new THREE.Color('#edbf78'), smooth(0, 0.75, rise));
      body.lerp(new THREE.Color('#c07431'), smooth(0.88, 1, rise) * (0.07 + 0.28 * Math.abs(fingerprint)));
      if (row > 7) body.lerp(new THREE.Color('#853815'), (row - 7) * 0.17);
      body.multiplyScalar(1 + irregular * 1.5);
      colors.push(body.r, body.g, body.b);
      if (row > 0 && i < segments) {
        const a = (row - 1) * (segments + 1) + i;
        const b = a + segments + 1;
        triangles.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(triangles);
  geo.computeVertexNormals();
  // Smooth the wraparound seam of the hand-modelled wax.
  const normals = geo.attributes.normal;
  const normal = new THREE.Vector3();
  const end = new THREE.Vector3();
  for (let row = 0; row < rows.length; row++) {
    const first = row * (segments + 1);
    normal.fromBufferAttribute(normals, first);
    end.fromBufferAttribute(normals, first + segments);
    normal.add(end).normalize();
    normals.setXYZ(first, normal.x, normal.y, normal.z);
    normals.setXYZ(first + segments, normal.x, normal.y, normal.z);
  }
  return geo;
}

function makeFlames(group, placements) {
  const geometry = new THREE.PlaneGeometry(2.6, 2.24);
  geometry.translate(0, 0.62, 0);
  geometry.setAttribute(
    'flameSeed',
    new THREE.InstancedBufferAttribute(new Float32Array(placements.map((_, i) => i * 7.187 + 1)), 1),
  );
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { seconds: { value: 0 } },
    vertexShader: `
      attribute float flameSeed;
      varying vec2 flamePoint;
      varying float seed;
      void main() {
        vec4 anchor = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mat4 pose = modelViewMatrix * instanceMatrix;
        vec3 right = normalize(cross(pose[1].xyz, vec3(0.0, 0.0, 1.0)));
        anchor.xyz += position.x * length(pose[0].xyz) * right + position.y * pose[1].xyz;
        flamePoint = position.xy;
        seed = flameSeed;
        gl_Position = projectionMatrix * anchor;
      }
    `,
    fragmentShader: `
      uniform float seconds;
      varying vec2 flamePoint;
      varying float seed;
      void main() {
        float flicker = sin(seconds * 5.2 + seed) * 0.054
                      + sin(seconds * 13.7 + seed * 1.92) * 0.022;
        float height = 1.0 + flicker;
        float y = flamePoint.y / height;
        float lean = 0.077 * sin(seconds * 3.9 + seed)
                   + 0.031 * sin(seconds * 9.1 + seed * 0.61);
        float x = flamePoint.x - pow(max(y, 0.0), 1.52) * (lean + 0.079);
        float rise = clamp(y, 0.0, 1.0);
        float envelope = pow(clamp(1.0 - rise, 0.0, 1.0), 0.79);
        float base = smoothstep(-0.027, 0.14, y);
        float width = (0.181 + 0.158 * smoothstep(0.04, 0.40, y)) * envelope * base;
        float d = width - abs(x);
        float shell = smoothstep(-0.038, 0.017, d) * base * (1.0 - smoothstep(0.92, 1.09, y));
        float hot = smoothstep(0.015, 0.11, d)
                    * smoothstep(0.013, 0.26, y) * (1.0 - smoothstep(0.62, 0.98, y));
        vec3 flame = mix(vec3(1.0, 0.196, 0.014), vec3(1.35, 0.65, 0.101), smoothstep(-0.016, 0.085, d));
        flame = mix(flame, vec3(1.8, 1.55, 1.03), hot);
        float blue = exp(-24.0 * abs(x)) * exp(-160.0 * pow(y - 0.066, 2.0));
        flame = mix(flame, vec3(0.32, 0.38, 0.73), blue * 0.30);
        vec2 haloPoint = vec2(x * 1.59, (flamePoint.y - 0.42) * 1.35);
        float halo = exp(-2.87 * dot(haloPoint, haloPoint)) * (0.40 + flicker);
        halo *= 1.0 - smoothstep(0.65, 1.17, abs(flamePoint.x));
        halo *= smoothstep(-0.49, -0.20, flamePoint.y)
              * (1.0 - smoothstep(1.43, 1.72, flamePoint.y));
        float alpha = shell + halo * (1.0 - shell);
        vec3 color = mix(vec3(1.0, 0.275, 0.018), flame, shell / max(alpha, 0.0001));
        gl_FragColor = vec4(color, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = instanceBatch(group, 'Flames and warm halos', geometry, material, placements);
  mesh.renderOrder = 2;
  return (seconds) => { material.uniforms.seconds.value = seconds; };
}

export function createChandelier({ hero = false } = {}) {
  const group = new THREE.Group();
  group.name = hero ? 'Foreground bronze corona' : 'Suspended bronze corona';
  const finish = foundryFinish(hero ? 128 : 64);
  const bronze = new THREE.MeshStandardMaterial({
    ...finish,
    color: 0xe7be96,
    metalness: 0.51,
    roughness: 0.54,
    bumpMap: hero ? finish.roughnessMap : null,
    bumpScale: 0.049,
  });
  const gilt = new THREE.MeshStandardMaterial({
    color: 0xcc9149,
    metalness: 0.55,
    roughness: 0.38,
    emissive: 0x190a03,
    emissiveIntensity: 0.43,
  });
  const wax = new THREE.MeshStandardMaterial({
    color: hero ? 0xffffff : 0xe2a451,
    vertexColors: hero,
    metalness: 0,
    roughness: 0.49,
    emissive: 0x6a2a08,
    emissiveIntensity: 0.26,
  });

  const segments = hero ? 192 : 64;
  const bodyParts = [lathe(shellProfile(RADIUS), segments)];
  const brightParts = [
    lathe(rimProfile(3.77, 0.186, 0.037), segments),
    lathe(rimProfile(4.241, 0.173, 0.032), segments),
    lathe(rimProfile(3.817, -0.245, 0.034), segments),
    lathe(rimProfile(4.18, -0.285, 0.037), segments),
  ];
  const cupProfile = [
    [0, -0.04], [0.28, -0.04], [0.32, -0.006], [0.32, 0.03],
    [0.215, 0.057], [0.18, 0.119], [0.21, 0.21], [0.29, 0.245],
    [0.35, 0.28], [0.385, 0.32], [0.41, 0.39], [0.43, 0.46],
    [0.407, 0.487], [0.371, 0.48], [0.335, 0.401], [0.28, 0.359],
    [0.2, 0.353], [0, 0.353],
  ];
  const fixtures = [];
  const flames = [];
  const candles = [];
  const waxDetails = [];
  const wicks = [];
  const candleAngles = hero
    ? [-0.407, Math.PI + 0.407, 0.44, 1.05, 1.66, 2.27, 2.72]
    : Array.from({ length: 15 }, (_, i) => i * TAU / 15);

  for (let i = 0; i < candleAngles.length; i++) {
    const angle = candleAngles[i];
    const radius = hero ? 0.282 + 0.032 * Math.sin(i * 5.3) : 0.149;
    const height = hero ? 1.21 + 0.10 * Math.cos(i * 2.88) : 0.61 + 0.12 * Math.cos(i * 3.4);
    const foot = byRing(angle, RADIUS, 0.165);
    const base = foot.clone().add(new THREE.Vector3(0, hero ? 0.379 : 0.244, 0));
    const flameBase = base.clone().add(new THREE.Vector3(0, height * (hero ? 0.906 : 1) + 0.041, 0));
    const flameScale = (hero ? 0.79 : 0.66) + Math.cos(i * 7.87) * 0.05;
    fixtures.push({ point: foot, scale: hero ? undefined : new THREE.Vector3(0.69, 0.63, 0.69) });
    flames.push({ point: flameBase, scale: new THREE.Vector3(flameScale, flameScale, flameScale) });
    if (!hero) {
      candles.push({
        point: base.clone().add(new THREE.Vector3(0, height * 0.5, 0)),
        scale: new THREE.Vector3(radius, height, radius),
        color: new THREE.Color().setScalar(0.84 + 0.14 * Math.cos(i * 5.17)),
      });
      continue;
    }

    waxDetails.push(waxCrown(radius, height, i).translate(base.x, base.y, base.z));
    brightParts.push(lathe(rimProfile(0.414, 0.463, 0.029), 36).translate(foot.x, foot.y, foot.z));
    brightParts.push(lathe(rimProfile(0.224, 0.116, 0.017), 24).translate(foot.x, foot.y, foot.z));

    // The highest drips are still rounded at their ends and sink into the body.
    for (let j = 0; j < 5; j++) {
      const phase = j * TAU / 5 + i * 1.69;
      const reach = 0.23 + 0.38 * Math.pow((Math.sin(j * 3.91 + i) + 1) * 0.5, 2);
      const drop = new THREE.CatmullRomCurve3([
        byRing(phase, radius * 0.93, height - 0.04),
        byRing(phase + 0.025, radius * 0.99, height - 0.15),
        byRing(phase + 0.037, radius * 0.96, height - reach),
      ]);
      const drip = new THREE.TubeGeometry(drop, 8, 0.024 + j * 0.0018, 7);
      const pigment = new THREE.Color('#e3ab61');
      const colors = [];
      for (let k = 0; k < drip.attributes.position.count; k++) colors.push(pigment.r, pigment.g, pigment.b);
      drip.deleteAttribute('uv');
      drip.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      waxDetails.push(drip.translate(base.x, base.y, base.z));
    }
    const wickTail = flameBase.clone().add(new THREE.Vector3(0.022, 0.119, 0));
    const wickRoot = flameBase.clone().add(new THREE.Vector3(-0.012, -0.068, 0));
    wicks.push(new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([wickRoot, flameBase, wickTail]), 7, 0.028, 6,
    ));
  }

  join(group, 'Cast corona and recessed panels', bodyParts, bronze);
  instanceBatch(group, 'Sculpted candle cups', lathe(cupProfile, hero ? 36 : 12), bronze, fixtures);

  const anchorAngles = hero ? [-0.52, Math.PI + 0.52, Math.PI * 0.5] : [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6];
  const links = [];
  for (let i = 0; i < anchorAngles.length; i++) {
    const angle = anchorAngles[i];
    const root = byRing(angle, RADIUS - 0.06, 0.28);
    // Hero chains leave the image at the sides, never spanning the painted face.
    const tip = byRing(angle, hero ? 5.0 : 0.30, 28);
    const heading = tip.clone().sub(root);
    const span = heading.length();
    const orientation = new THREE.Quaternion().setFromUnitVectors(UP, heading.normalize());
    const pitch = hero ? 0.387 : 0.66;
    const count = Math.ceil(span / pitch);

    brightParts.push(lathe([
      [0, -0.076], [0.275, -0.075], [0.291, -0.031],
      [0.234, 0.043], [0.17, 0.068], [0.13, 0.16], [0, 0.19],
    ], hero ? 28 : 12).translate(root.x, root.y, root.z));

    for (let k = 0; k < count; k++) {
      const point = root.clone().lerp(tip, (k + 0.5) / count);
      const turn = 0.32 + Math.PI * 0.50 * k + Math.sin(k * 1.91 + i) * 0.13;
      const rotation = orientation.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, turn));
      const scale = hero ? new THREE.Vector3(1, 1.0 + Math.sin(k * 2.41) * 0.06, 1) : new THREE.Vector3(1.3, 1.62, 1.3);
      links.push({
        point, rotation, scale,
        color: new THREE.Color().setScalar(0.63 + 0.30 * Math.pow((1 + Math.cos(k * 3.53 + i)) * 0.5, 2)),
      });
    }
  }
  const link = new THREE.TorusGeometry(0.167, 0.051, hero ? 8 : 5, hero ? 24 : 10);
  link.scale(1.05, 1.54, 1);
  link.computeVertexNormals();
  instanceBatch(group, 'Forged and interwoven chain links', link, bronze, links);

  if (hero) {
    const studs = [];
    const rosettes = [];
    for (let i = 0; i < 128; i++) {
      const angle = i * TAU / 128;
      const color = new THREE.Color().setScalar(i % 4 === 0 ? 1 : 0.64 + 0.12 * Math.cos(i * 5.8));
      studs.push({ point: byRing(angle, 3.758, 0.103), color });
      studs.push({ point: byRing(angle, 4.241, 0.095), color });
    }
    for (let i = 0; i < 64; i++) {
      const angle = (i + 0.5) * TAU / 64;
      const inward = byRing(angle, -1, 0);
      const roll = new THREE.Quaternion().setFromUnitVectors(UP, inward);
      rosettes.push({
        point: byRing(angle, 3.831, -0.085), rotation: roll,
        color: new THREE.Color().setScalar(0.7 + 0.22 * Math.cos(i * 2.16)),
      });
    }
    const flower = new THREE.SphereGeometry(0.104, 24, 10);
    const points = flower.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const angle = Math.atan2(points.getZ(i), points.getX(i));
      const petal = 0.88 + 0.16 * Math.cos(angle * 6);
      points.setXYZ(i, points.getX(i) * petal, points.getY(i) * 0.44, points.getZ(i) * petal);
    }
    flower.computeVertexNormals();
    instanceBatch(group, 'Six-lobed cast florets', flower, gilt, rosettes);
    instanceBatch(group, 'Chased beadwork', new THREE.SphereGeometry(0.032, 10, 7), gilt, studs);
    join(group, 'Hand-dipped beeswax and frozen drips', waxDetails, wax);
    join(group, 'Bent charred wicks', wicks, new THREE.MeshStandardMaterial({ color: 0x322014, roughness: 0.91 }));
  } else {
    instanceBatch(group, 'Beeswax candles', new THREE.CylinderGeometry(0.94, 1, 1, 9), wax, candles);
  }
  join(group, 'Polished mouldings and suspension collars', brightParts, gilt);

  return { group, tick: makeFlames(group, flames) };
}
