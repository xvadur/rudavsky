import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const turn = Math.PI * 2;

function surface(rows, columns, point, reverse = false) {
  const positions = [];
  const uv = [];
  const indices = [];
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= columns; j++) {
      positions.push(...point(i / rows, j / columns, i));
      uv.push(j / columns, i / rows);
      if (i === rows || j === columns) continue;
      const a = i * (columns + 1) + j;
      const b = a + columns + 1;
      if (reverse) indices.push(a, b, a + 1, b, b + 1, a + 1);
      else indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function anglePart(fraction, drift) {
  const angle = fraction * turn;
  const folds = Math.sin(angle * 9 + drift * 2.4) * .46
    + Math.sin(angle * 13 - drift * 1.8) * .32
    + Math.cos(angle * 5 + drift * 1.5) * .22;
  return { angle, folds };
}

function robe({ phase, stance, tilt }) {
  const profile = [
    [.057, .234, .157, .046], [.084, .235, .155, .041], [.18, .220, .155, .038],
    [.31, .213, .147, .039], [.47, .199, .137, .031], [.64, .188, .123, .031],
    [.82, .177, .116, .025], [.96, .163, .111, .018], [1.052, .155, .112, .018],
    [1.17, .170, .116, .017], [1.27, .188, .106, .012], [1.40, .204, .097, .012],
    [1.455, .187, .095, .011], [1.495, .139, .078, .006], [1.53, .096, .064, .005],
  ];
  return surface(profile.length - 1, 44, (height, fraction, row) => {
    const [y, wide, deep, folds] = profile[row];
    const { angle, folds: ridges } = anglePart(fraction, height + phase);
    const center = stance * .028 * Math.cos(height * Math.PI) + tilt * (height - .3);
    const z = .012 * Math.sin(height * 4 + phase) + .022 * height;
    const hem = .017 * Math.cos(angle * 5 + phase) * Math.pow(1 - height, 12);
    return [center + Math.sin(angle) * (wide + ridges * folds), y + hem, z + Math.cos(angle) * (deep + ridges * folds)];
  });
}

function mantle({ phase, tilt }) {
  return surface(12, 42, (v, u) => {
    const { angle, folds } = anglePart(u, phase + v * .75);
    const back = (1 - Math.cos(angle)) / 2;
    const shoulder = Math.sin(v * Math.PI * .58);
    const radiusX = .082 + .149 * shoulder + .014 * v + folds * v * .013;
    const radiusZ = .057 + .075 * shoulder + .020 * v + folds * v * .012;
    const bottomY = 1.34 - .16 * back + .016 * Math.cos(angle * 4 + phase);
    const y = THREE.MathUtils.lerp(1.538, bottomY, Math.pow(v, 1.37));
    return [Math.sin(angle) * radiusX + tilt * .64, y, Math.cos(angle) * radiusZ + .019];
  }, true);
}

function hood() {
  return surface(14, 32, (depth, fraction) => {
    const angle = fraction * turn;
    const fold = Math.sin(angle * 7 - depth * 4) * .005 * Math.sin(depth * Math.PI);
    const crown = Math.sin(depth * Math.PI * .91 + .14);
    const section = Math.pow(Math.max(0, Math.cos(depth * Math.PI / 2)), .62);
    const radius = (.099 + .026 * crown + fold) * section;
    const top = (.112 + .029 * crown + fold) * section;
    const low = (.123 + .025 * crown) * section;
    const y = 1.611 + Math.cos(angle) * (Math.cos(angle) >= 0 ? top : low) - depth * .019;
    const z = .103 - .257 * depth - .025 * Math.max(0, -Math.cos(angle)) * (1 - depth);
    return [Math.sin(angle) * radius - .009 * depth, y, z];
  });
}

function ellipsoid(rx, ry, rz, x, y, z) {
  const geometry = new THREE.SphereGeometry(1, 14, 10);
  geometry.scale(rx, ry, rz);
  geometry.translate(x, y, z);
  return geometry;
}

function sleeve(jointPoints, wristSize, phase) {
  const path = new THREE.CatmullRomCurve3(jointPoints.map(p => new THREE.Vector3(...p)));
  return surface(15, 20, (v, u) => {
    const center = path.getPoint(v);
    const tangent = path.getTangent(v);
    const sideways = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize();
    const front = new THREE.Vector3().crossVectors(sideways, tangent).normalize();
    const { angle, folds } = anglePart(u, v + phase);
    const radius = THREE.MathUtils.lerp(.067, wristSize, v) + Math.sin(v * Math.PI) * .019 + folds * .007;
    return center.addScaledVector(sideways, Math.sin(angle) * radius).addScaledVector(front, Math.cos(angle) * radius * .84).toArray();
  }, true);
}

function contactMaterial() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const feather = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  feather.addColorStop(0, '#15111785');
  feather.addColorStop(.35, '#15111766');
  feather.addColorStop(.69, '#15111726');
  feather.addColorStop(1, '#15111700');
  ctx.fillStyle = feather;
  ctx.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ name: 'Kontaktný tieň', map, color: '#b5a8b1', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
}

const poses = [
  { height: 1.78, body: '#302836', cape: '#423642', skin: '#9f795f', phase: .32, tilt: .017, stance: -1, yaw: .23, glance: .22, elbow: .005, wrists: .148 },
  { height: 1.66, body: '#3d302a', cape: '#4b3b34', skin: '#805748', phase: 1.19, tilt: -.022, stance: 1, yaw: -.25, glance: -.18, elbow: .067, wrists: .126 },
  { height: 1.82, body: '#253337', cape: '#344348', skin: '#b68667', phase: 2.54, tilt: .011, stance: -.12, yaw: .05, glance: -.09, elbow: .028, wrists: .082 },
];

function visitor(pose, index, shadowMaterial) {
  const group = new THREE.Group();
  group.name = `Anonymný návštevník ${index + 1}`;
  function wool(name, color) {
    return new THREE.MeshStandardMaterial({ name, color, roughness: .93, side: THREE.DoubleSide });
  }
  const body = wool('Farbená vlna · rúcho', pose.body);
  const cape = wool('Farbená vlna · pelerína', pose.cape);
  const skin = new THREE.MeshStandardMaterial({ name: 'Tvár a ruky', color: pose.skin, roughness: .84 });
  const shoes = new THREE.MeshStandardMaterial({ name: 'Tmavá koža', color: '#1e1618', roughness: .8 });

  const dress = [robe(pose)];
  const hands = [];
  const toes = [];
  for (const side of [-1, 1]) {
    const offset = pose.stance * side * .027;
    const arm = [
      [side * .107, 1.413 - offset, .026], [side * (.181 + pose.elbow * .23), 1.266 - offset, .049],
      [side * (.189 + pose.elbow * side * .65), 1.105 - offset, .071 + pose.elbow],
      [side * pose.wrists, 1.025 + offset * .65, .163 + pose.elbow * side],
    ];
    dress.push(sleeve(arm, .049, pose.phase + side));
    const [x, y, z] = arm.at(-1);
    hands.push(ellipsoid(.042, .060, .036, x - side * .004, y - .030, z + .021));
    const shoe = ellipsoid(.060, .041, .125, 0, 0, 0);
    shoe.rotateY(side * (.12 + (index === 2 ? .14 : 0)));
    shoe.translate(side * .10, .041, .069 + offset * 1.8);
    toes.push(shoe);
  }

  const top = hood();
  const head = [
    ellipsoid(.075, .101, .060, 0, 1.610, .053),
    ellipsoid(.020, .025, .023, .004, 1.603, .110),
  ];
  for (const geometry of [top, ...head]) {
    geometry.translate(0, -1.60, -.008);
    geometry.rotateX(index === 2 ? -.075 : -.032);
    geometry.rotateY(pose.glance);
    geometry.translate(pose.tilt * .62, 1.60, .008);
  }
  top.computeBoundingBox();
  const heightScale = pose.height / top.boundingBox.max.y;
  for (const [material, meshes] of [[body, dress], [cape, [mantle(pose), top]], [skin, [...head, ...hands]], [shoes, toes]]) {
    const geometry = mergeGeometries(meshes);
    geometry.scale(heightScale, heightScale, heightScale);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = material.name;
    group.add(mesh);
    meshes.forEach(part => part.dispose());
  }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.02, .72), shadowMaterial);
  shadow.name = 'Mäkký kontaktný tieň';
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = .004;
  group.add(shadow);
  group.rotation.y = pose.yaw;
  return group;
}

export function createVisitors() {
  const shadowMaterial = contactMaterial();
  return poses.map((pose, index) => visitor(pose, index, shadowMaterial));
}
