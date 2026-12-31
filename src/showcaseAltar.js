import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const turn = Math.PI * 2;

function craft(group) {
  const batches = new Map();
  function keep(material, geometry, x = 0, y = 0, z = 0) {
    geometry.translate(x, y, z);
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push(geometry);
  }
  function block(material, x, y, z, width, height, depth, bevel = .008) {
    keep(material, new RoundedBoxGeometry(width, height, depth, 1, bevel), x, y, z);
  }
  function turnProfile(material, x, y, z, profile, segments = 20) {
    keep(material, new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), segments), x, y, z);
  }
  function ball(material, x, y, z, rx, ry = rx, rz = rx) {
    const geometry = new THREE.SphereGeometry(1, 12, 8);
    geometry.scale(rx, ry, rz);
    keep(material, geometry, x, y, z);
  }
  function tube(material, points, radius, segments = 14) {
    const vectors = points.map(point => new THREE.Vector3(...point));
    const path = vectors.length === 2 ? new THREE.LineCurve3(...vectors) : new THREE.CatmullRomCurve3(vectors);
    keep(material, new THREE.TubeGeometry(path, segments, radius, 6));
  }
  function strip(material, start, end, width, depth = .012) {
    const from = new THREE.Vector3(...start);
    const to = new THREE.Vector3(...end);
    const delta = to.clone().sub(from);
    const middle = from.clone().lerp(to, .5);
    const geometry = new RoundedBoxGeometry(width, delta.length(), depth, 1, Math.min(.003, depth / 3));
    const axis = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    geometry.applyQuaternion(axis);
    keep(material, geometry, ...middle.toArray());
  }
  function finish() {
    for (const [material, source] of batches) {
      const meshes = source.map(geometry => geometry.index ? geometry.toNonIndexed() : geometry);
      if (material.transparent) {
        // Glass stays separable so depth sorting still works independently of the furniture.
        for (const geometry of source) group.add(new THREE.Mesh(geometry, material));
        meshes.forEach((geometry, index) => { if (geometry !== source[index]) geometry.dispose(); });
        continue;
      }
      const merged = mergeGeometries(meshes);
      const mesh = new THREE.Mesh(mergeVertices(merged), material);
      mesh.name = material.name;
      group.add(mesh);
      merged.dispose();
      meshes.forEach((geometry, index) => { if (geometry !== source[index]) geometry.dispose(); });
      source.forEach(geometry => geometry.dispose());
    }
  }
  return { keep, block, turnProfile, ball, tube, strip, finish };
}

function semicircle(material, work, radius, height, y) {
  const plan = new THREE.Shape();
  plan.moveTo(radius, 0);
  plan.absarc(0, 0, radius, 0, Math.PI, false);
  plan.lineTo(radius, 0);
  const geometry = new THREE.ExtrudeGeometry(plan, { depth: height, bevelEnabled: false, curveSegments: 36 });
  geometry.rotateX(-Math.PI / 2);
  work.keep(material, geometry, 0, y, -12);
}

function podium(group, { marble, black, gold }) {
  const work = craft(group);
  const { block, turnProfile, ball, tube } = work;
  semicircle(black, work, 3, .56, .001);
  semicircle(marble, work, 3, .039, .561);
  block(black, 0, .279, -11.26, 6.96, .558, 1.48);
  block(marble, 0, .581, -11.26, 6.99, .038, 1.48);
  for (let step = 0; step < 3; step++) {
    const height = .2 * (step + 1);
    const front = -9.2 - step * .355;
    const back = -10.52;
    const depth = front - back;
    block(marble, 0, height / 2, (front + back) / 2, 2.64, height, depth, .009);
    block(marble, 0, height - .021, front - .026, 2.68, .042, .052, .009);
    tube(gold, [[-1.30, height + .003, front - .054], [1.30, height + .003, front - .054]], .0025, 1);
  }
  for (const side of [-1, 1]) {
    const x = side * 2.41;
    block(black, x, .278, -9.87, 2.13, .555, 1.32);
    block(marble, x, .578, -9.87, 2.15, .043, 1.32);
    for (const z of [-9.27, -10.08]) {
      block(marble, side * 3.42, .90, z, .094, .60, .12);
    }

    function threadedBaluster(xAt, zAt) {
      turnProfile(marble, xAt, .751, zAt, [
        [0, 0], [.079, 0], [.079, .062], [.059, .081], [.051, .114], [.068, .17],
        [.073, .246], [.057, .319], [.041, .416], [.042, .526], [.058, .568], [.073, .596],
        [.074, .664], [0, .664],
      ], 16);
    }
    function capPost(xAt, zAt) {
      for (const [height, width, y] of [[.096, .26, .652], [.757, .184, 1.059], [.068, .234, 1.465], [.037, .259, 1.51]]) {
        block(marble, xAt, y, zAt, width, height, width);
      }
      turnProfile(marble, xAt, 1.527, zAt, [[.106, 0], [.101, .025], [.071, .044], [.054, .081], [.02, .108], [0, .108]], 18);
      ball(gold, xAt, 1.643, zAt, .025);
    }
    block(marble, side * 2.383, .696, -9.33, 1.99, .108, .205);
    block(marble, side * 2.383, 1.455, -9.33, 2.02, .097, .235);
    block(marble, side * 2.383, 1.514, -9.33, 2.04, .028, .152);
    for (let n = 0; n < 7; n++) threadedBaluster(side * (1.599 + n * .266), -9.33);
    capPost(side * 1.4, -9.33);
    capPost(side * 3.38, -9.33);
    block(marble, side * 3.38, .696, -10.59, .204, .108, 2.52);
    block(marble, side * 3.38, 1.455, -10.59, .226, .097, 2.52);
    block(marble, side * 3.38, 1.514, -10.59, .15, .028, 2.52);
    for (let n = 0; n < 9; n++) threadedBaluster(side * 3.38, -9.57 - n * .26);
    capPost(side * 3.38, -11.88);
  }
  work.finish();
}

function compass(work, material, x, y, z, height, letter = true) {
  const top = y + height * .48;
  const bottom = y - height * .45;
  for (const side of [-1, 1]) {
    work.strip(material, [x, top, z], [x + side * height * .41, bottom, z], height * .055);
    work.strip(material, [x, bottom + height * .045, z + .007], [x + side * height * .43, y + height * .003, z + .007], height * .078);
  }
  work.ball(material, x, top, z + .01, height * .054, height * .054, height * .027);
  if (!letter) return;
  const c = Array.from({ length: 11 }, (_, i) => {
    const angle = .62 + i * turn * .76 / 10;
    return [x + Math.cos(angle) * height * .117, y + Math.sin(angle) * height * .115 + .016, z + .01];
  });
  c.push([x + height * .109, y + height * .016 + .016, z + .01], [x + height * .026, y + height * .016 + .016, z + .01]);
  work.tube(material, c, height * .020, 22);
}

function velvet() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(256, 256);
  let seed = 49;
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const fleck = (seed / 4294967296 - .5) * 13;
      const fold = Math.sin(x / 14 + Math.cos(y / 26)) * 6 + Math.cos((y - x) / 25) * 4;
      const i = (y * 256 + x) * 4;
      image.data.set([13 + fleck * .55, 37 + fold + fleck, 88 + fold * 1.65 + fleck, 255], i);
    }
  }
  ctx.putImageData(image, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshPhysicalMaterial({ name: 'Kráľovská modrá · zamat', map, roughness: .8, sheen: .9, sheenColor: new THREE.Color('#4269a5'), sheenRoughness: .7 });
}

function throne(group, { wood, gold }, blueVelvet) {
  const work = craft(group);
  const { keep, block, turnProfile, ball, tube, strip } = work;
  const trim = wood.clone();
  trim.color.set('#aa7f51');
  trim.name = 'Dub · patinované hrany';
  const brocade = new THREE.MeshStandardMaterial({ color: '#b8af95', roughness: .8 });
  brocade.name = 'Svetlá vyšívaná látka';

  for (const x of [-.395, .395]) {
    for (const z of [-.32, .31]) {
      block(wood, x, .054, z, .176, .108, .17);
      block(trim, x, .125, z, .157, .043, .152);
      block(gold, x, .155, z, .142, .014, .136, .003);
      block(wood, x, .301, z, .118, .291, .117);
      block(wood, x, .478, z, .159, .107, .157);
      block(gold, x, .481, z + .08, .069, .069, .020, .009);
    }
    block(wood, x, .491, 0, .111, .14, .63);
    block(wood, x, .738, -.303, .079, .40, .106);
    block(wood, x, .84, .267, .11, .38, .111);
    block(wood, x, 1.029, .005, .134, .10, .621);
    block(blueVelvet, x, 1.094, .005, .127, .074, .586, .033);
    for (let i = 0; i < 13; i++) ball(gold, x + Math.sign(x) * .065, 1.067, -.263 + i * .046, .0105);
    for (const y of [.735, .905]) {
      block(trim, x, y, .326, .087, .035, .022);
    }
    ball(gold, x, .847, .335, .031, .031, .01);
    const petals = Array.from({ length: 10 }, (_, index) => turn * index / 10);
    for (const angle of petals) {
      ball(trim, x + Math.sin(angle) * .027, .847 + Math.cos(angle) * .027, .347, .0095, .0095, .004);
    }

    block(wood, x, 1.32, -.31, .155, .99, .145);
    turnProfile(wood, x, .926, -.224, [[.066, 0], [.072, .029], [.051, .056], [.050, .79], [.066, .813], [.067, .85]], 18);
    for (const y of [.95, .983, 1.743, 1.772]) {
      turnProfile(gold, x, y, -.224, [[.052, 0], [.065, .007], [.065, .017], [.052, .023]], 18);
    }
    for (const dir of [-1, 0, 1]) {
      tube(trim, [[x + dir * .022, 1.02, -.176], [x + dir * .020, 1.715, -.176]], .005, 1);
    }
    block(wood, x, 1.819, -.31, .185, .091, .173);
    block(trim, x, 1.878, -.31, .197, .029, .185);
    turnProfile(gold, x, 1.892, -.31, [[.063, 0], [.046, .026], [.024, .053], [.034, .065]], 18);
    ball(gold, x, 1.988, -.31, .060);
    ball(gold, x, 2.05, -.31, .013);
  }
  block(wood, 0, .366, .278, .685, .112, .123);
  block(trim, 0, .365, .347, .619, .013, .014);
  block(wood, 0, .527, .008, .799, .14, .69);
  block(blueVelvet, 0, .646, .002, .752, .142, .659, .065);
  for (let i = 0; i < 23; i++) ball(gold, -.339 + i * .0308, .622, .327, .0073);
  block(wood, 0, 1.312, -.331, .768, .997, .116);
  block(trim, 0, 1.324, -.258, .730, .933, .049, .014);
  block(blueVelvet, 0, 1.325, -.212, .642, .88, .099, .046);
  for (let i = 0; i < 27; i++) {
    for (const side of [-1, 1]) ball(gold, side * .331, .907 + i * .0321, -.188, .008);
    if (i > 20) continue;
    for (const side of [-1, 1]) ball(gold, -.306 + i * .0306, 1.325 + side * .44, -.188, .008);
  }

  const crest = new THREE.Shape();
  crest.moveTo(-.421, 1.801);
  crest.lineTo(.421, 1.801);
  crest.lineTo(0, 2.193);
  crest.closePath();
  keep(wood, new THREE.ExtrudeGeometry(crest, { depth: .067, bevelEnabled: true, bevelSize: .005, bevelThickness: .005, bevelSegments: 1 }), 0, 0, -.338);
  block(trim, 0, 1.812, -.248, .837, .04, .075);
  for (const side of [-1, 1]) {
    strip(trim, [0, 2.182, -.256], [side * .427, 1.799, -.256], .042, .065);
    strip(gold, [0, 2.143, -.221], [side * .334, 1.841, -.221], .005, .009);
    tube(gold, [[side * .126, 1.85, -.222], [side * .185, 1.873, -.222], [side * .228, 1.905, -.222], [side * .265, 1.881, -.222], [side * .237, 1.859, -.222]], .006);
    tube(trim, [[side * .021, .365, .348], [side * .10, .393, .35], [side * .178, .382, .354], [side * .191, .351, .356], [side * .152, .345, .356], [side * .145, .366, .357]], .008);
    tube(trim, [[side * .187, .367, .349], [side * .24, .392, .352], [side * .29, .369, .354]], .007);
  }
  compass(work, gold, 0, 1.976, -.221, .213);
  const cushion = new RoundedBoxGeometry(.514, .054, .377, 1, .02);
  cushion.rotateX(.21);
  keep(blueVelvet, cushion, 0, .731, .055);
  const apron = new RoundedBoxGeometry(.433, .025, .308, 1, .008);
  apron.rotateX(.21);
  keep(brocade, apron, 0, .761, .06);
  for (const side of [-1, 1]) {
    tube(gold, [[side * .218, .795, -.083], [side * .218, .758, .195], [side * .248, .72, .25]], .0055, 6);
    ball(gold, side * .247, .711, .249, .012, .023, .012);
  }
  work.finish();
}

function paperMaterial() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const shade = ctx.createLinearGradient(0, 0, 256, 256);
  shade.addColorStop(0, '#ae9167');
  shade.addColorStop(.14, '#d6c3a0');
  shade.addColorStop(.6, '#ded1b1');
  shade.addColorStop(1, '#c2aa81');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#77564786';
  ctx.lineWidth = .8;
  ctx.strokeRect(29, 20, 198, 208);
  ctx.fillStyle = '#8b493363';
  ctx.fillRect(46, 39, 43, 3);
  ctx.fillStyle = '#52453d8b';
  for (let row = 0; row < 17; row++) {
    let x = 46;
    const y = 52 + row * 9.5;
    for (let word = 0; word < 14; word++) {
      x += 2 + (row * 5 + word * 3) % 4;
      const length = 4 + (row * 13 + word * 7) % 8;
      if (x + length >= 211 - row % 3 * 6) break;
      ctx.fillRect(x, y, length, .75);
      x += length;
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ name: 'Pergamen · kreslené riadky bez textu', map, roughness: .76, side: THREE.DoubleSide });
}

function openBook(work, materials) {
  const { wood, gold } = materials;
  const paper = paperMaterial();
  const binding = new THREE.MeshStandardMaterial({ name: 'Hrany pergamenu', color: '#98734b', roughness: .85 });
  const surface = (u, v) => 1.013 + Math.sin(u * Math.PI) * .027 + u * .009 - v * .014;
  for (const side of [-1, 1]) {
    const cover = new RoundedBoxGeometry(.258, .027, .33, 1, .009);
    cover.rotateZ(side * .044);
    work.keep(wood, cover, side * .127, .994, .012);
    const rows = 8;
    const columns = 16;
    const vertices = [];
    const uv = [];
    const indices = [];
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= columns; i++) {
        const u = i / columns;
        const v = j / rows;
        vertices.push(side * u * .247, surface(u, v), .163 - v * .293);
        uv.push(side > 0 ? u : 1 - u, v);
        if (j === rows || i === columns) continue;
        const k = j * (columns + 1) + i;
        const next = k + columns + 1;
        if (side > 0) indices.push(k, k + 1, next, next, k + 1, next + 1);
        else indices.push(k, next, k + 1, next, next + 1, k + 1);
      }
    }
    const page = new THREE.BufferGeometry();
    page.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    page.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    page.setIndex(indices);
    page.computeVertexNormals();
    work.keep(paper, page);
    for (const [v, z] of [[0, .163], [1, -.130]]) {
      for (let n = 0; n < 6; n++) {
        const points = [0, .25, .50, .75, 1].map(u => [side * u * .245, surface(u, v) - n * .0035, z]);
        work.tube(binding, points, .0022, 12);
      }
    }
    work.tube(gold, [[side * .01, .998, .179], [side * .248, 1.003, .179], [side * .252, 1.004, .142]], .0025, 5);
  }
  work.tube(wood, [[0, .995, -.158], [0, .995, .183]], .014, 1);
  work.tube(gold, [[.038, 1.032, .046], [.054, 1.028, .102], [.059, 1.02, .179], [.087, 1.002, .214]], .003, 9);
}

function hourglass(work, { wood, gold }) {
  const { turnProfile, tube, ball } = work;
  const glass = new THREE.MeshPhysicalMaterial({ name: 'Jemné fúkané sklo', color: '#c4ddd9', transparent: true, opacity: .31, depthWrite: false, roughness: .1, clearcoat: .9, side: THREE.DoubleSide });
  const sand = new THREE.MeshStandardMaterial({ name: 'Piesok', color: '#ad905b', roughness: .87 });
  const x = -.39;
  const z = -.07;
  for (const y of [1, 1.269]) {
    turnProfile(wood, x, y, z, [[0, 0], [.074, 0], [.081, .012], [.075, .021], [0, .023]]);
    turnProfile(gold, x, y + .004, z, [[.072, 0], [.08, .004], [.080, .009], [.072, .011]]);
  }
  for (let i = 0; i < 4; i++) {
    const angle = turn * i / 4 + turn / 8;
    const side = x + Math.cos(angle) * .067;
    const depth = z + Math.sin(angle) * .067;
    tube(gold, [[side, 1.022, depth], [side, 1.271, depth]], .0045, 1);
    for (const y of [1.035, 1.141, 1.262]) ball(gold, side, y, depth, .006, .008, .006);
  }
  turnProfile(glass, x, 1.023, z, [[.047, 0], [.052, .03], [.046, .063], [.025, .091], [.007, .111], [.006, .128], [.026, .15], [.046, .186], [.052, .218], [.046, .246]]);
  turnProfile(sand, x, 1.024, z, [[0, 0], [.044, 0], [.047, .025], [.036, .032], [.023, .043], [0, .045]]);
  turnProfile(sand, x, 1.147, z, [[.006, 0], [.008, .011], [.029, .038], [.038, .054], [0, .050]]);
  tube(sand, [[x, 1.148, z], [x, 1.073, z]], .0013, 1);
}

function altar(group, materials) {
  const { marble, wood, gold } = materials;
  const recess = marble.clone();
  recess.name = 'Mramor · brúsené výplne';
  recess.color.set('#d7c7b1');
  recess.roughness = .52;
  const work = craft(group);
  const { block, tube, ball, strip } = work;
  for (const [w, y, h, d] of [[1.2, .041, .082, .8], [1.148, .103, .052, .754], [1.091, .15, .043, .717], [1.043, .53, .719, .67], [1.085, .895, .055, .717], [1.133, .936, .040, .758], [1.2, .975, .05, .8]]) {
    block(marble, 0, y, 0, w, h, d, .011);
  }
  for (const side of [-1, 1]) {
    block(marble, side * .489, .532, .343, .025, .674, .018);
    block(marble, side * .232, .532, .343, .026, .665, .014);
    block(marble, side * .526, .533, .028, .027, .651, .523);
    block(marble, side * .546, .534, .028, .010, .592, .448);
    block(recess, side * .36, .531, .337, .222, .601, .007);
    block(recess, side * .552, .534, .028, .008, .528, .388);
  }
  block(recess, 0, .531, .336, .419, .601, .007);
  for (const y of [.21, .854]) block(marble, 0, y, .344, .986, .024, .016);
  compass(work, gold, 0, .55, .356, .337);
  openBook(work, materials);
  hourglass(work, materials);
  const pivot = [.385, 1.241, -.105];
  for (const side of [-1, 1]) {
    const foot = [.385 + side * .092, 1.001, -.054];
    strip(gold, pivot, foot, .015, .011);
    strip(gold, [.383, 1.022, -.047], [.383 + side * .104, 1.09, -.049], .016, .009);
  }
  ball(gold, ...pivot, .020, .020, .012);
  tube(gold, [[-.359, 1.007, .29], [.253, 1.007, .29]], .006, 1);
  tube(wood, [[.230, 1.023, .277], [.462, 1.030, .201]], .018, 2);
  tube(wood, [[.469, 1.036, .159], [.506, 1.036, .238]], .035, 2);
  tube(gold, [[.479, 1.036, .171], [.486, 1.036, .185]], .034, 2);
  work.finish();
}

function candlework(group, { gold }) {
  const work = craft(group);
  const { turnProfile, ball, tube } = work;
  const oldBrass = gold.clone();
  oldBrass.color.set('#aa7f4e');
  oldBrass.roughness = .41;
  oldBrass.name = 'Patinovaná mosadz';
  const wax = new THREE.MeshStandardMaterial({ name: 'Včelí vosk', color: '#d8b88b', roughness: .63 });
  const wick = new THREE.MeshStandardMaterial({ name: 'Knôt', color: '#292018', roughness: .9 });
  const flame = new THREE.MeshBasicMaterial({ name: 'Plameň sviece', color: '#ffac50', toneMapped: false });
  const heart = new THREE.MeshBasicMaterial({ name: 'Jadro plameňa', color: '#fff2b0', toneMapped: false });
  for (const x of [-1.57, 1.57]) {
    turnProfile(oldBrass, x, 0, 0, [
      [0, 0], [.132, 0], [.152, .027], [.151, .058], [.115, .078], [.113, .102],
      [.128, .113], [.124, .135], [.083, .149], [.058, .244], [.067, .28],
      [.054, .329], [.043, .364], [.043, .532], [.063, .56], [.065, .594],
      [.052, .64], [.037, .676], [.034, 1.276], [.073, 1.298], [.076, 1.341],
      [.058, 1.37], [.103, 1.399], [.105, 1.425], [.069, 1.435], [0, 1.435],
    ], 28);
    for (const [y, radius] of [[.055, .15], [.131, .122], [.277, .066], [.596, .068], [.633, .056], [1.32, .076], [1.422, .104]]) {
      turnProfile(gold, x, y, 0, [[radius - .004, 0], [radius + .003, .005], [radius + .003, .012], [radius - .005, .017]], 28);
    }
    for (let i = 0; i < 10; i++) {
      const a = i * turn / 10;
      tube(gold, [[x + Math.sin(a) * .039, .692, Math.cos(a) * .039], [x + Math.sin(a) * .035, 1.274, Math.cos(a) * .035]], .0025, 1);
    }
    turnProfile(wax, x, 1.428, 0, [[0, 0], [.034, 0], [.032, .138], [.033, .236], [.026, .243], [.018, .237], [0, .234]], 22);
    ball(wax, x + .027, 1.598, .006, .007, .063, .007);
    tube(wick, [[x, 1.659, 0], [x - .003, 1.69, .002]], .0025, 1);
    turnProfile(flame, x, 1.679, 0, [[0, 0], [.014, .013], [.019, .042], [.013, .079], [.003, .1], [0, .121]], 14);
    ball(heart, x, 1.709, .013, .010, .023, .009);
  }
  work.finish();
}

export function createAltar(materials) {
  const assembly = new THREE.Group();
  assembly.name = 'Východ · pódium a oltár';
  for (const [name, x, y, z, make] of [
    ['Mramorové pódium a balustrády', 0, 0, 0, podium],
    ['Mramorový oltár s nástrojmi', 0, .6, -10.7, altar],
    ['Kreslo Majstra', 0, .6, -12.5, (group, shared) => throne(group, shared, velvet())],
    ['Dvojica mosadzných svietnikov', 0, .6, -11.58, candlework],
  ]) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, y, z);
    make(group, materials);
    assembly.add(group);
  }
  return assembly;
}
