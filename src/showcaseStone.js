import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const turn = Math.PI * 2;

function canvasSurface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext('2d')];
}

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function noiseField(seed) {
  const random = randomSource(seed);
  const grid = Float32Array.from({ length: 64 * 64 }, random);
  const smooth = value => value * value * (3 - 2 * value);
  return (u, v, frequencyX, frequencyY = frequencyX) => {
    const x = u * frequencyX;
    const y = v * frequencyY;
    const i = Math.floor(x);
    const j = Math.floor(y);
    const a = smooth(x - i);
    const b = smooth(y - j);
    const left = ((i % frequencyX) + frequencyX) % frequencyX;
    const top = ((j % frequencyY) + frequencyY) % frequencyY;
    const right = (left + 1) % frequencyX;
    const bottom = (top + 1) % frequencyY;
    const first = THREE.MathUtils.lerp(grid[top * 64 + left], grid[top * 64 + right], a);
    const second = THREE.MathUtils.lerp(grid[bottom * 64 + left], grid[bottom * 64 + right], a);
    return THREE.MathUtils.lerp(first, second, b);
  };
}

function rasterTexture(size, renderPixel, seed, colorSpace = THREE.SRGBColorSpace) {
  const [canvas, ctx] = canvasSurface(size, size);
  const pixels = ctx.createImageData(size, size);
  const random = randomSource(seed);
  const noise = noiseField(seed);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      renderPixel(pixels.data, (y * size + x) * 4, x / size, y / size, noise, random());
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return canvasTexture(canvas, colorSpace);
}

function canvasTexture(canvas, colorSpace = THREE.SRGBColorSpace) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = colorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  if (colorSpace === THREE.SRGBColorSpace) texture.userData.mimeType = 'image/jpeg';
  return texture;
}

function writeRgb(data, at, red, green, blue) {
  data[at] = red;
  data[at + 1] = green;
  data[at + 2] = blue;
  data[at + 3] = 255;
}

function marbleTexture(black = false) {
  return rasterTexture(512, (data, at, u, v, noise, random) => {
    const body = noise(u, v, 4) * .59 + noise(u, v, 9) * .27 + noise(u, v, 17) * .14;
    const distortion = noise(u, v, 10) * .14 + noise(u, v, 23) * .072 + noise(u, v, 45) * .025;
    const phase = turn * (u * 2 - v * 2 + body * 1.75 + distortion);
    const crest = Math.abs(Math.sin(phase));
    const shard = Math.abs(Math.sin(phase * 2 + turn * noise(u, v, 9) * 1.4));
    const fine = Math.abs(Math.sin(phase * 3 + turn * noise(u, v, 19) * 2.2));
    const line = Math.exp(-crest * 27);
    const joint = Math.exp(-shard * 34);
    const fissure = Math.exp(-fine * 34);
    const shade = Math.exp(-crest * 6);
    const variation = (body - .5) * (black ? 25 : 39) + (noise(u, v, 51) - .5) * 10 + (random - .5) * 5;
    if (black) {
      const fill = 23 + variation + shade * 5;
      const veins = line * (51 + body * 63) + joint * (13 + body * 41) + fissure * 14;
      writeRgb(data, at, fill + veins * 1.15, fill + veins, fill + 2 + veins * .79);
      return;
    }
    const fill = 192 + variation - shade * 13 - line * (32 + body * 38) - joint * 23 - fissure * 11;
    writeRgb(data, at, fill + 3, fill + 1, fill - 4);
  }, black ? 113 : 428);
}

function oakTexture() {
  return rasterTexture(512, (data, at, u, v, noise, random) => {
    const curl = noise(u, v, 4, 3) * .075 + noise(u, v, 9, 3) * .02;
    const sweep = u + curl + Math.sin(v * turn) * .028;
    const rings = Math.sin(turn * sweep * 39 + noise(u, v, 51, 8) * 2);
    const fibres = noise(sweep, v, 59, 3) - .5;
    const ray = noise(sweep, v, 50, 23);
    const pores = Math.pow(Math.max(0, rings), 12) * (5 + ray * 15);
    const rays = Math.pow(Math.max(0, ray), 10) * 32;
    const color = (noise(sweep, v, 14, 3) - .5) * 29 + fibres * 15 - pores + rays + (random - .5) * 6;
    writeRgb(data, at, 69 + color * 1.22, 41 + color * .93, 25 + color * .7);
  }, 694);
}

function plasterTexture() {
  return rasterTexture(256, (data, at, u, v, noise, random) => {
    const trowel = noise(u, v, 5) * 9 + noise(u + v * .06, v, 16, 8) * 6;
    const grain = trowel + (random - .5) * 13 + (noise(u, v, 53) - .5) * 8;
    writeRgb(data, at, 191 + grain, 189 + grain, 182 + grain);
  }, 544);
}

function plasterNormalTexture() {
  return rasterTexture(256, (data, at, u, v, noise) => {
    const texel = 1 / 256;
    const height = (x, y) => noise(x, y, 52) + noise(x, y, 23) * .5;
    const dx = (height(u - texel, v) - height(u + texel, v)) * .68;
    const dy = (height(u, v + texel) - height(u, v - texel)) * .68;
    const scale = 127.5 / Math.hypot(dx, dy, 1);
    writeRgb(data, at, 127.5 + dx * scale, 127.5 + dy * scale, 127.5 + scale);
  }, 536, THREE.NoColorSpace);
}

function brassTexture() {
  return rasterTexture(256, (data, at, u, v, noise, random) => {
    const bloom = (noise(u, v, 6) - .5) * 32 + (noise(u, v, 47, 14) - .5) * 12;
    const polish = bloom + (random - .5) * 6;
    writeRgb(data, at, 218 + polish, 164 + polish, 83 + polish * .8);
  }, 223);
}

function marbleFloor(marble, black) {
  const columns = 20;
  const rows = 40;
  const pixelsPerTile = 96;
  const [canvas, ctx] = canvasSurface(columns * pixelsPerTile, rows * pixelsPerTile);
  const random = randomSource(126);
  ctx.fillStyle = '#66625a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let z = 0; z < rows; z++) {
    for (let x = 0; x < columns; x++) {
      const dark = (x + z) % 2 === 0;
      const stone = dark ? black.map.image : marble.map.image;
      const section = 230 + random() * 170;
      const sourceX = random() * (stone.width - section);
      const sourceY = random() * (stone.height - section);
      ctx.save();
      ctx.translate((x + .5) * pixelsPerTile, (z + .5) * pixelsPerTile);
      ctx.rotate(Math.floor(random() * 4) * turn / 4);
      const edge = pixelsPerTile / 2 - .45;
      ctx.drawImage(stone, sourceX, sourceY, section, section, -edge, -edge, edge * 2, edge * 2);
      const tint = random();
      ctx.fillStyle = tint < .5 ? `rgba(15, 11, 6, ${(.5 - tint) * .14})` : `rgba(253, 241, 220, ${(tint - .5) * .1})`;
      ctx.fillRect(-edge, -edge, edge * 2, edge * 2);
      ctx.strokeStyle = dark ? 'rgba(204, 194, 169, .18)' : 'rgba(251, 238, 210, .48)';
      ctx.lineWidth = .55;
      ctx.strokeRect(-edge + .44, -edge + .44, edge * 2 - .88, edge * 2 - .88);
      ctx.restore();
    }
  }
  const map = canvasTexture(canvas);
  const material = new THREE.MeshPhysicalMaterial({
    name: 'Leštená čiernobiela mramorová šachovnica',
    map, roughness: .225, metalness: .02, clearcoat: .67, clearcoatRoughness: .135,
  });
  const geometry = new THREE.PlaneGeometry(12, 24);
  geometry.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(geometry, material);
  floor.name = 'Dlážka · 20 × 40 polí';
  return floor;
}

function shaftGeometry() {
  const positions = [];
  const uvs = [];
  const indices = [];
  const steps = 6;
  const sectors = 24 * steps;
  const profile = [
    [.62, .391, 0], [.65, .398, 0], [.69, .4, .21], [.73, .399, .76], [.79, .399, 1],
    [1.01, .4, 1], [1.61, .396, 1], [2.26, .388, 1], [3.02, .376, 1], [3.7, .363, 1],
    [4.38, .346, 1], [4.85, .335, 1], [4.98, .332, 1], [5.035, .331, .75],
    [5.073, .33, .24], [5.09, .332, 0], [5.12, .341, 0],
  ];
  for (const [row, [y, radius, depth]] of profile.entries()) {
    for (let s = 0; s <= sectors; s++) {
      const angle = turn * s / sectors;
      const trough = Math.abs(Math.sin(Math.PI * s / steps));
      const r = radius - Math.pow(trough, .9) * .014 * depth;
      positions.push(r * Math.sin(angle), y, r * Math.cos(angle));
      uvs.push(s / sectors, (y - profile[0][0]) / 1.9);
      if (row === profile.length - 1 || s === sectors) continue;
      const a = row * (sectors + 1) + s;
      const b = a + sectors + 1;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  return surfaceGeometry(positions, uvs, indices);
}

function surfaceGeometry(positions, uv, indices) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// The fan is a cut leaf rather than a silhouette: each lobe lifts from the bell,
// and its tip rolls forward and down where it catches the light.
function acanthus(angle, base, height, spread, slope) {
  const positions = [];
  const uv = [];
  const indices = [];
  const colors = [];
  const rows = 14;
  const ribs = 8;
  const radial = [Math.sin(angle), Math.cos(angle)];
  const lateral = [Math.cos(angle), -Math.sin(angle)];
  for (let row = 0; row <= rows; row++) {
    const t = row / rows;
    const fan = Math.pow(Math.sin(Math.PI * (.025 + .965 * t)), .72);
    const lobe = .79 + .21 * Math.cos(t * turn * 3.18);
    const curl = Math.pow(Math.max(0, t - .61) / .39, 1.6);
    for (let rib = 0; rib <= ribs; rib++) {
      const side = rib / ribs * 2 - 1;
      const edge = side * spread * fan * lobe;
      const veins = .012 * Math.exp(-Math.abs(side) * 5) + Math.cos(side * 13 + t * 20) * .0055;
      const lift = .303 + .118 * t + .106 * curl + slope + veins * fan - .035 * Math.abs(side) * fan;
      positions.push(
        radial[0] * lift + lateral[0] * edge,
        base + t * height - .052 * curl - Math.abs(side) * .036 * fan,
        radial[1] * lift + lateral[1] * edge,
      );
      uv.push(rib / ribs, t);
      const flute = Math.pow(Math.abs(Math.cos(side * 4 + t * 11)), 5);
      const patina = .77 + Math.min(t * 1.1, 1) * .19 - .1 * flute * fan;
      colors.push(patina, patina * .975, patina * .91);
      if (row === rows || rib === ribs) continue;
      const a = row * (ribs + 1) + rib;
      const b = a + ribs + 1;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = surfaceGeometry(positions, uv, indices);
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

function columnModel(marble, black, gold) {
  const column = new THREE.Group();
  column.name = 'Korintský stĺp · Ø 0,8 m × 6 m';
  const parts = new Map([[marble, [shaftGeometry()]], [black, []], [gold, []]]);

  function turning(material, profile, segments = 48, phase = 0) {
    const geometry = new THREE.LatheGeometry(profile.map(([y, r]) => new THREE.Vector2(r, y)), segments, phase);
    // Rectangular abaci should retain a crisp corner, unlike the turned mouldings.
    if (segments > 8) {
      parts.get(material).push(geometry);
      return;
    }
    const faceted = geometry.toNonIndexed();
    faceted.computeVertexNormals();
    faceted.setIndex(Array.from({ length: faceted.attributes.position.count }, (_, index) => index));
    parts.get(material).push(faceted);
    geometry.dispose();
  }

  function ring(material, y, radius, thickness) {
    const geometry = new THREE.TorusGeometry(radius, thickness, 5, 48);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, y, 0);
    parts.get(material).push(geometry);
  }

  function carving(material, points, radius, n = 22) {
    const curve = new THREE.CatmullRomCurve3(points);
    parts.get(material).push(new THREE.TubeGeometry(curve, n, radius, 6));
  }

  turning(black, [[0, 0], [0, .666], [.044, .692], [.105, .692], [.134, .663], [.285, .663], [.328, .69], [.365, .69], [.383, 0]], 4, Math.PI / 4);
  turning(marble, [
    [.382, 0], [.382, .465], [.401, .48], [.431, .473], [.456, .445], [.481, .424],
    [.51, .42], [.548, .451], [.58, .453], [.606, .427], [.63, .399], [.655, .399],
  ]);
  ring(gold, .392, .469, .011);
  ring(gold, .58, .446, .009);

  turning(marble, [
    [5.079, .331], [5.106, .358], [5.140, .363], [5.168, .328], [5.238, .322],
    [5.38, .334], [5.53, .356], [5.68, .385], [5.79, .428], [5.854, .485], [5.882, .51],
  ]);
  ring(gold, 5.144, .358, .011);
  ring(marble, 5.205, .338, .021);
  ring(gold, 5.215, .343, .008);
  for (let i = 0; i < 8; i++) {
    const angle = (i + .5) * turn / 8;
    parts.get(marble).push(acanthus(angle, 5.184, .49, .122, .014));
    parts.get(marble).push(acanthus(angle + turn / 16, 5.407, .46, .118, .044));
    const stem = [.12, .28, .46, .62, .78].map(t => {
      const curl = Math.pow(Math.max(0, t - .61) / .39, 1.6);
      const radius = .331 + .118 * t + .106 * curl;
      return new THREE.Vector3(Math.sin(angle) * radius, 5.184 + .49 * t - .052 * curl, Math.cos(angle) * radius);
    });
    carving(gold, stem, .005, 10);
  }

  for (let i = 0; i < 4; i++) {
    const face = i * turn / 4;
    for (const direction of [-1, 1]) {
      const scroll = Array.from({ length: 24 }, (_, step) => {
        const t = step / 23;
        const angle = -Math.PI * .83 + t * turn * 1.12;
        const spiral = .13 * Math.pow(1 - t, 1.12) + .008;
        const spread = direction * (.318 + Math.sin(angle) * spiral);
        const radial = .447 + t * .016;
        return new THREE.Vector3(
          Math.sin(face) * radial + Math.cos(face) * spread,
          5.74 + Math.cos(angle) * spiral,
          Math.cos(face) * radial - Math.sin(face) * spread,
        );
      });
      carving(marble, scroll, .030, 22);
      carving(gold, scroll.map(point => point.clone().add(new THREE.Vector3(Math.sin(face) * .024, 0, Math.cos(face) * .024))), .0075, 20);
    }
    for (let petal = 0; petal < 5; petal++) {
      const angle = petal * turn / 5;
      const shape = new THREE.SphereGeometry(1, 8, 6);
      shape.scale(.016, .027, .011);
      shape.rotateZ(-angle);
      shape.translate(Math.sin(angle) * .028, 5.855 + Math.cos(angle) * .028, .505);
      shape.rotateY(face);
      parts.get(gold).push(shape);
    }
  }

  turning(marble, [[5.87, 0], [5.87, .634], [5.901, .705], [5.937, .705], [5.952, .677], [5.952, 0]], 8, Math.PI / 8);
  turning(gold, [[5.952, 0], [5.952, .684], [5.969, .684], [5.969, 0]], 8, Math.PI / 8);
  turning(marble, [[5.969, 0], [5.969, .698], [5.994, .698], [6, .674], [6, 0]], 8, Math.PI / 8);

  for (const [material, geometries] of parts) {
    if (material === marble) {
      for (const geometry of geometries) {
        if (geometry.hasAttribute('color')) continue;
        const colors = new Float32Array(geometry.attributes.position.count * 3).fill(1);
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      }
    }
    const finish = material === marble ? marble.clone() : material;
    if (finish !== material) finish.vertexColors = true;
    const mesh = new THREE.Mesh(mergeGeometries(geometries), finish);
    mesh.name = material.name;
    column.add(mesh);
    geometries.forEach(geometry => geometry.dispose());
  }
  return column;
}

export function createStone() {
  const marble = new THREE.MeshStandardMaterial({
    name: 'Biely žilkovaný mramor', map: marbleTexture(), roughness: .32,
  });
  const black = new THREE.MeshStandardMaterial({
    name: 'Čierny žilkovaný mramor', map: marbleTexture(true), roughness: .27,
  });
  const wood = new THREE.MeshStandardMaterial({
    name: 'Tmavý dub', map: oakTexture(), roughness: .43,
  });
  const plaster = new THREE.MeshStandardMaterial({
    name: 'Biela vápenná omietka', map: plasterTexture(), roughness: .89,
    normalMap: plasterNormalTexture(), normalScale: new THREE.Vector2(.29, .29),
  });
  const gold = new THREE.MeshStandardMaterial({
    name: 'Leštená mosadz', map: brassTexture(), roughness: .25, metalness: .76,
  });
  return { column: columnModel(marble, black, gold), floor: marbleFloor(marble, black), marble, black, wood, plaster, gold };
}
