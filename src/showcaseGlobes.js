import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const W = 768;
const H = 384;
const SPHERE = 0.44;
const CENTER = 2.34;

// Natural Earth 1:110m land polygons, public domain.
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
// Rasterized as delta-coded [start, length] runs of land for each latitude row.
const LAND = `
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
bwcrFWYHAwaUAQIGE68BbgYrFWgGAwmTAQIGFSoBhAFtBR0CAgEHFmwFAwiRAQMGFikBhgFrBR4GBRZuBQIIkQECBhcpAYYBagUfBwMWcAUBCJEB
AgQZIwKLAWoFHAECCQEFggEHkAECBRogBIwBaAUdAgEMhQEIjwEDBRkhBAMBAgGGAWYFHg+GAQeNAQQEGyAFjgFlBR0IBQOHAQaLAQUEHCAFjwFj
BR0HkQEHjAEDBR0eBZEBYgEBAh0GlAEHjAEDAyAeBJQBXgECAR0GlwEFjAECAyMbBZUBfgWYAQmLAQIDJggCAQENBJcBWwEEARwFmAEGiQEDBDEJ
AQMFmAF8BJkBBYkBAgQyCAmZAX0BmgEEiAEDBEOZATwD2QEHiAEDBEOZATkHEQMFBbsBEgEGhwEEAUeYATYJDBS6ARICBYcBTZgBNQoIF7kBEwMF
hgFPlwEzDQUZuAETBASGAVGWASwytwESCAWFAVKYASg0tgEVAwEFB4MBV5cBJTa1ARYDAQEBAgEDBn9clwEkN7MBDgEJBgIEBn9elQElLgMFsQEQ
BAgQCH5glQEDBhsbBBIBBLIBDwYHEQV9YaEBGDazAQ4GDgoIfGKVAQIMFigCBAQDtgELBw4KCnxilAEKCwQBCwgBDgMKMwOTAQoGDwkKe2KQARAX
AQgEDQMJMQiMAQEFCQYSBwt7YgEBjgESHAYMBQcwCosBAwEJAQEGFQUJemMBAo0BEiICCgYFMAuJAQ4IFwQIeWeMARQiAQkGBy8LiAEQBxgEC3hn
AQGLARQSAQ8CCAYHMAmKAQcBBwUaBQp4aooBFBIDDAMHBgcxCY0BBAMFBRsEC3driwETEgMMAgMBAwYCAgUxBpABBA0aBAp3a4sBFBEDCggCCgUC
BCwHkAEDDxcECndsAQKHARURAQkIBBMCEwIWDKABFgMJd3GFARgOAQcHBxQHCgoQCAECogELd3IBAYIBGQwCBQkHEwsEDg4JAQKiARUDCXdyhAEZ
DAIEBwkTHg0KpwETBAEDCHZzgwEbEAcHFh0OCaoBAgIOCAh3c4MBHAEFBwcGGRkQCLMBDAoId3UHAogBFAUGBRwXEQi0AQ0ICHd4BASGARUBCAYc
FRIHtwEMBAh3egMGgwEdBh0KAwYUCbYBCwMHeHsDCH8dAyIHHwi3AQsBBXiIAX1DBwQFFgu0AQh3gAECAgICfkQFBQYXCrUBCAEJd38BAQYBfUcB
CAQbBrYBCAEBAQh3AwFuAQwTAQMCbFcB1QEHAwh3AwFvAgkQAQIEAQNqrwIGAgZ2AwJwAggNDWe0AgUBBnYDAXMCBwwNZ7UCBAIGdAQCdAMFDQtu
rwIEAghyBAJ4CAMJBgECbwECrAIEBQVwBQF8EwV4qgIDBAZuBAKMAQUDbAUKqQIDBAVwkgEEA20MAakCAwMHb2YBLwICbwsEpQIDAxwCB29lAzFj
BAYNBqUCAQQcAwdnAQdjBjFiBwUMBqkCGwUHZgEGZQYxYwYEDgaoAhsFCGUBBmUHMWMHAwsKogIBAxwICWQDBWUHMGQHBwYPAgGaAgQBHAkKamYH
L2YHBgYUBAIEA4QCBAMFARsKCSADR2YGMGgGBAYUAw8EAvkBKQwJIwNDZwkqbQIDCBUDBAES9QErDQklBD1jEiV0AQEGFQQCBw/2ASkNCCkFOGAW
InYFGAUDBg74AScOCCsENl8ZH3gGFwYEBwv5ASYQCS0FBQIrXRwgdggXBAQJCvsBJQ8KLwQDBShYISB3CRkCAgoLAwP2ASQOCDAGAwInWCEgeQQh
CxD3ASQLCTAII18gFQEKewQUBQYMD/oBJgcMJgMBAQEEAQggXyEVBQaTAQgEDQ39ARQBEAcLJhIEAhlfJBIIBJQBCQERDIICAwYFBwwGCh0BCBMD
BRJjJREJApQBHRWMAg4GAgELGwQCGgIHB2slEDUEZx0IBgeOAg4NBAIJHx0BBwNwIxIyBmcbCJ4CCQEFEwgfHwF5Ig4wDWYaCaACBwQEEwcemgEi
DTAOZhoJpAICBwMUCB+bARsCAgsMAyMPZhoIrwICGQYgmwESBBoGJBBoGQfSAgcWAQqdASoIAgQeEmoXB9ACCRIDE5YBCwMGAhIIAQccFmoYBc4C
CSmXAQgGAQUREBwYJw03GAUdAa4CCwwEFAEDnQEDCgcHAhIdGCgQNRgFGASsAgoJBwyqAQIGCxkfGCQVNhUIFQQDBaoCDAABAgEECAusAQICFRAF
BBcbJRI3FQgUC6sCCgITBq0BGg0FBhQiHQYCDDkXAxYNqQIOABQLBAOjAQICFQ4CChInGgILBTssBggDAwI6A+UBCQALAQYTqwEUGBIpZjsHAwM0
BeIBCgAKGKMBAQwKAwYTFSxlOgUEBTUD4gEOAAgZbAMGAw4CCgEQAwsJBQQSGCxlOAcGBTME4AEPAAUZbgwJDQUDDgQJDAIEDh4xYTMKBQoFAxwB
CwLhAQ8AAhtuAwYGBBkIAQQFCgwPJDReLSADCAIDDQUJA+EBDyM3BCUJEAIIBwcDCAIBBwoKFCI3XCY2CQYKAssBBBMTJDEMAQMOAQMDBAkhBAYD
CA0GDBQbBgI6WxoBAzoGCQwCuQEEBQwPDiUlAgIbAwIDBQEQIQYBAwoNDgEXHEVcFE8MA7cBCioSSAUEFw4KBisfPQQCYxBNDAS2ARAABCwGQwIK
HBEJByYoOgEGYwIDBTQHFQ0CeQMsCQEuAxAAA3QIAx8LBAMGByIDASQCAUSdAQkZCQMFAXIFBAIEAxwMdAwCFwEGCQkOICpFnwEIHAkEAgIJAWUY
Fg51DAIVAgUHDAIECBQEBS5AAwKgAQYdCAUBC2cWDw91DwIGAwIEAQMFAQEJBwMIBgcCCQIILUWhAQgcBBRnDHcRFAUGCQMKBQYDBwEILkmhAQcy
UgkJGggIdxEsC0lMnwEINAMDOgEBPQEEdgmIAVCeAQg7MgiOAQceBQQZMFCiAQk5NTkEEQQJhQEZCwYDBgIbLlOiAQs6NTIRAwYJhgENBAcHCwoH
CgguVaYBDTowMg4JegcHBwYEDAsIBi8LAVytAQ9AIQh8Cw4DGgsEGBFougEHRA4BCAZ/CSoDDxITb0cGtAEHCYcBAQcEIAUMBgEOEWxIBwkEqwED
CI8BBhMDBAQVFAhyRgwFBaMBAwiQAQUMCQQFBgoCGgZxRA+tAQoHnwEHEg4EFA9qQRaeAQkCBwa1ARMCGRFkPxIGBZMBDweyARQBIglnQgEFBAIT
jAEPB7IBEQ4aBWxLBwEHLgZZEAW0AQkELgVtiQECWwkDvwE0CFQCFQS9ATYIJAExCgcDxgE1GAQFKALQASsjNQPkAQM8BAQhAAAAAAAAAAAAAAAA
AAA=
`;

const mix = THREE.MathUtils.lerp;

function hash(x, y) {
  let n = Math.imul(x, 1836311903) ^ Math.imul(y, 2971215073);
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
}

function noise(x, y, period) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const u = x - ix;
  const v = y - iy;
  const a = u * u * (3 - 2 * u);
  const b = v * v * (3 - 2 * v);
  return mix(
    mix(hash(ix % period, iy), hash((ix + 1) % period, iy), a),
    mix(hash(ix % period, iy + 1), hash((ix + 1) % period, iy + 1), a), b,
  );
}

function landMask() {
  const land = new Uint8Array(W * H);
  const code = atob(LAND);
  let at = 0;
  function variableLength() {
    let v = 0;
    let shift = 0;
    for (;;) {
      const n = code.charCodeAt(at++);
      v += (n & 127) << shift;
      if (n < 128) return v;
      shift += 7;
    }
  }
  for (let y = 0; y < H; y++) {
    const runs = code.charCodeAt(at++);
    let x = 0;
    for (let i = 0; i < runs; i++) {
      const start = x + variableLength();
      x = start + variableLength();
      land.fill(1, y * W + start, y * W + x);
    }
  }
  return land;
}

function glazeMaps(isEarth) {
  const land = isEarth ? landMask() : null;
  const pigment = new Uint8Array(W * H * 4);
  const surface = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    const latitude = (y / H - 0.5) * Math.PI;
    const cosLat = Math.cos(latitude);
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const isLand = Boolean(land?.[i]);
      const coast = isLand && !(land[i - 1] && land[i + 1] && land[i - W] && land[i + W]);
      const coarse = noise(x * 13 / W, y * 8 / H, 13);
      const medium = noise(x * 53 / W, y * 28 / H, 53);
      const speckle = hash(x, y);
      const patina = 0.60 * coarse + 0.25 * medium + 0.15 * speckle;
      const flake = 15 * Math.max(0, Math.sin(x * 0.43 + y * 0.54) * coarse);
      const latitudeLine = Math.abs(y * 12 / H - Math.round(y * 12 / H));
      const longitudeLine = Math.abs(x * 24 / W - Math.round(x * 24 / W));
      const graticule = Math.max(0, 1 - latitudeLine * 39, 1 - longitudeLine * 35 * Math.max(0.35, cosLat));
      const stroke = graticule * (isLand ? 0.19 : isEarth ? 0.42 : 0.34);
      const shade = isLand
        ? [139 + 98 * patina + flake, 86 + 91 * patina + flake, 40 + 60 * patina + flake]
        : [4 + 8 * patina, 12 + 19 * patina, 25 + 33 * patina];
      const index = i * 4;
      pigment[index] = mix(shade[0], 174, stroke) + (coast ? 13 : 0);
      pigment[index + 1] = mix(shade[1], 120, stroke) + (coast ? 9 : 0);
      pigment[index + 2] = mix(shade[2], 61, stroke);
      pigment[index + 3] = 255;
      surface[index] = isLand ? 145 + patina * 43 : 106 + patina * 5;
      surface[index + 1] = isLand ? 107 + 46 * speckle : 55 + 35 * coarse;
      surface[index + 2] = isLand ? 207 : 82 + 80 * stroke;
      surface[index + 3] = 255;
    }
  }
  function map(data, space) {
    const texture = new THREE.DataTexture(data, W, H);
    texture.colorSpace = space;
    texture.wrapS = THREE.RepeatWrapping;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
  }
  return { color: map(pigment, THREE.SRGBColorSpace), finish: map(surface, THREE.NoColorSpace) };
}

function batch(group) {
  const sets = new Map();
  return {
    add(material, ...geometries) {
      const list = sets.get(material) ?? [];
      list.push(...geometries);
      sets.set(material, list);
    },
    finish() {
      for (const [material, list] of sets) {
        const input = list.map((item) => item.index ? item.toNonIndexed() : item);
        const geometry = mergeGeometries(input);
        group.add(new THREE.Mesh(geometry, material));
        for (const item of new Set([...input, ...list])) item.dispose();
      }
    },
  };
}

function lathe(profile, step = 80) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), step);
}

function ball(radius, x, y, z) {
  return new THREE.SphereGeometry(radius, 12, 8).translate(x, y, z);
}

function collar(radius, tube, y, segments = 72) {
  return new THREE.TorusGeometry(radius, tube, 8, segments).rotateX(-Math.PI / 2).translate(0, y, 0);
}

function plinth(width, depth, min, max, radius) {
  return new RoundedBoxGeometry(width, max - min, depth, 2, radius).translate(0, (max + min) / 2, 0);
}

function flutedShaft() {
  const rows = 24;
  const sides = 192;
  const positions = [];
  const indices = [];
  const uv = [];
  for (let row = 0; row <= rows; row++) {
    const t = row / rows;
    const y = mix(0.619, 1.68, t);
    const entasis = Math.sin(Math.PI * t) * 0.011;
    const gather = Math.sin(Math.PI * Math.min(1, t * 9, (1 - t) * 10) / 2);
    for (let i = 0; i <= sides; i++) {
      const u = i / sides;
      const theta = u * TAU;
      const flute = (1 + Math.cos(theta * 24)) * 0.5;
      const r = mix(0.207, 0.172, t) + entasis - 0.0145 * Math.pow(flute, 0.78) * gather;
      positions.push(r * Math.cos(theta), y, r * Math.sin(theta));
      uv.push(u, t);
      if (row && i < sides) {
        const low = (row - 1) * (sides + 1) + i;
        const high = low + sides + 1;
        indices.push(low, high, low + 1, high, high + 1, low + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const norms = geo.attributes.normal;
  const normal = new THREE.Vector3();
  const edge = new THREE.Vector3();
  for (let row = 0; row <= rows; row++) {
    const start = row * (sides + 1);
    normal.fromBufferAttribute(norms, start);
    edge.fromBufferAttribute(norms, start + sides);
    normal.add(edge).normalize();
    norms.setXYZ(start, normal.x, normal.y, normal.z);
    norms.setXYZ(start + sides, normal.x, normal.y, normal.z);
  }
  return geo;
}

function vectorLetter(isEarth) {
  const s = new THREE.Shape();
  if (isEarth) {
    s.moveTo(-0.02, 0.115);
    s.lineTo(0.061, 0.115);
    s.lineTo(0.061, 0.106);
    s.quadraticCurveTo(0.036, 0.105, 0.035, 0.085);
    s.lineTo(0.035, -0.035);
    s.bezierCurveTo(0.035, -0.103, 0.008, -0.128, -0.030, -0.125);
    s.bezierCurveTo(-0.070, -0.123, -0.076, -0.089, -0.052, -0.087);
    s.bezierCurveTo(-0.038, -0.085, -0.043, -0.119, -0.019, -0.114);
    s.bezierCurveTo(0.003, -0.109, 0.009, -0.086, 0.009, -0.028);
    s.lineTo(0.009, 0.085);
    s.quadraticCurveTo(0.009, 0.105, -0.02, 0.106);
  } else {
    s.moveTo(-0.072, -0.112);
    s.lineTo(-0.072, -0.103);
    s.quadraticCurveTo(-0.054, -0.103, -0.054, -0.088);
    s.lineTo(-0.054, 0.084);
    s.quadraticCurveTo(-0.054, 0.103, -0.072, 0.103);
    s.lineTo(-0.072, 0.112);
    s.lineTo(-0.009, 0.112);
    s.bezierCurveTo(0.078, 0.112, 0.081, 0.044, 0.031, 0.014);
    s.bezierCurveTo(0.103, 0.008, 0.098, -0.112, 0.014, -0.112);
    s.closePath();
    const upper = new THREE.Path();
    upper.moveTo(-0.030, 0.101);
    upper.lineTo(-0.030, 0.021);
    upper.bezierCurveTo(0.067, 0.015, 0.056, 0.121, -0.030, 0.101);
    upper.closePath();
    const lower = new THREE.Path();
    lower.moveTo(-0.030, 0.008);
    lower.lineTo(-0.030, -0.098);
    lower.bezierCurveTo(0.087, -0.120, 0.075, 0.018, -0.030, 0.008);
    lower.closePath();
    s.holes.push(upper, lower);
  }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.007, bevelEnabled: true, bevelSize: 0.0025, bevelThickness: 0.0017,
    bevelSegments: 2, steps: 1, curveSegments: 12,
  });
}

function compass(outer, inner) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 16; i++) {
    const angle = i * TAU / 16;
    const radius = i % 2 ? inner : i % 4 === 0 ? outer : outer * 0.63;
    const point = [radius * Math.cos(angle), radius * Math.sin(angle)];
    if (i) shape.lineTo(...point);
    else shape.moveTo(...point);
  }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.0045, bevelEnabled: true, bevelSize: 0.0011, bevelThickness: 0.0010,
    bevelSegments: 1, steps: 1,
  });
}

function buildStand(group, isEarth, gold, darkGold, marble, black, wood) {
  const cast = batch(group);
  cast.add(black, plinth(0.90, 0.90, 0, 0.033, 0.009));
  cast.add(marble, plinth(0.90, 0.90, 0.032, 0.125, 0.012),
    plinth(0.838, 0.838, 0.115, 0.157, 0.011), plinth(0.788, 0.788, 0.153, 0.193, 0.011),
    plinth(0.733, 0.733, 0.182, 0.462, 0.010), plinth(0.768, 0.768, 0.441, 0.478, 0.009),
    plinth(0.842, 0.842, 0.474, 0.512, 0.009), plinth(0.755, 0.755, 0.508, 0.535, 0.008),
    flutedShaft());
  cast.add(gold, lathe([
    [0, 0.534], [0.252, 0.534], [0.265, 0.543], [0.265, 0.556],
    [0.256, 0.566], [0.222, 0.577], [0.220, 0.585], [0.235, 0.602],
    [0.232, 0.612], [0.211, 0.628], [0.210, 0.64], [0, 0.64],
  ]), collar(0.229, 0.0065, 0.606), collar(0.260, 0.0045, 0.553),
  collar(0.210, 0.0040, 0.632));
  cast.add(darkGold, collar(0.230, 0.004, 0.577), collar(0.220, 0.003, 0.619));

  for (let face = 0; face < 4; face++) {
    const angle = face * Math.PI / 2;
    const y = 0.322;
    const z = 0.369;
    const onFace = (geometry) => geometry.rotateY(angle);
    cast.add(gold, onFace(new RoundedBoxGeometry(0.441, 0.237, 0.017, 2, 0.006).translate(0, y, z)));
    cast.add(wood, onFace(new RoundedBoxGeometry(0.420, 0.216, 0.029, 2, 0.006).translate(0, y, z + 0.004)));
    for (const x of [-0.193, 0.193]) {
      for (const dy of [-0.092, 0.092]) {
        cast.add(gold, onFace(ball(0.008, x, y + dy, z + 0.018)));
      }
    }

    if (face === 0 || face === 2) {
      cast.add(gold, onFace(vectorLetter(isEarth).scale(0.72, 0.72, 0.72).translate(0, y, z + 0.018)));
      for (const offset of [-0.142, 0.142]) {
        cast.add(gold, onFace(compass(0.042, 0.009).translate(offset, y, z + 0.018)));
      }
    } else {
      cast.add(gold, onFace(compass(0.082, 0.017).translate(0, y, z + 0.018)),
        onFace(new THREE.TorusGeometry(0.055, 0.002, 6, 44).translate(0, y, z + 0.020)));
    }
  }

  cast.add(darkGold, lathe([
    [0, 1.665], [0.181, 1.665], [0.193, 1.675], [0.193, 1.692],
    [0.18, 1.706], [0.176, 1.729], [0.195, 1.787], [0.222, 1.841],
    [0.251, 1.877], [0.263, 1.897], [0, 1.897],
  ]));
  cast.add(gold, collar(0.187, 0.006, 1.680), collar(0.186, 0.006, 1.701),
    collar(0.237, 0.008, 1.873), collar(0.263, 0.007, 1.898),
    plinth(0.538, 0.538, 1.876, 1.908, 0.011),
    lathe([[0, 1.897], [0.269, 1.897], [0.283, 1.909], [0.279, 1.925],
      [0.237, 1.943], [0.219, 1.941], [0.212, 1.919], [0, 1.915]]));

  // The acanthus leaves are raised, double-sided castings; separate reeds
  // follow their central spines, while the paired volutes carry the abacus.
  function acanthus(large) {
    const positions = [];
    const uv = [];
    const triangles = [];
    const strips = 14;
    const ribs = 10;
    for (let row = 0; row <= strips; row++) {
      const t = row / strips;
      const y = mix(large ? 1.715 : 1.700, large ? 1.881 : 1.813, t);
      const scale = (large ? 0.050 : 0.038) * Math.pow(Math.sin(Math.PI * t), 0.55);
      const outer = 0.174 + (large ? 0.092 : 0.062) * Math.pow(t, 1.5);
      for (let i = 0; i <= ribs; i++) {
        const u = i / ribs;
        const across = u * 2 - 1;
        const serration = 0.86 + 0.14 * Math.cos(t * TAU * 4.5);
        const ridge = (1 - Math.abs(across)) * 0.012 * Math.sin(t * Math.PI);
        positions.push(across * scale * serration, y, outer + ridge - across * across * 0.012);
        uv.push(u, t);
        if (row && i < ribs) {
          const a = (row - 1) * (ribs + 1) + i;
          const b = a + ribs + 1;
          triangles.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    return geometry;
  }

  for (let i = 0; i < 8; i++) {
    const angle = i * TAU / 8;
    cast.add(gold, acanthus(true).rotateY(angle), acanthus(false).rotateY(angle + TAU / 16));
    const spine = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.717, 0.179), new THREE.Vector3(0, 1.757, 0.197),
      new THREE.Vector3(0, 1.821, 0.233), new THREE.Vector3(0, 1.873, 0.264),
    ]);
    cast.add(gold, new THREE.TubeGeometry(spine, 12, 0.0038, 6).rotateY(angle));
    for (const sign of [-1, 1]) {
      const scroll = [];
      for (let j = 0; j <= 24; j++) {
        const t = j / 24;
        const radius = mix(0.041, 0.004, t);
        const theta = t * TAU * 1.35 - Math.PI / 2;
        scroll.push(new THREE.Vector3(sign * (0.092 + radius * Math.cos(theta)),
          1.852 + radius * Math.sin(theta), 0.230 + t * 0.022));
      }
      cast.add(gold, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(scroll), 34, 0.0070, 8)
        .rotateY(angle));
    }
  }
  cast.finish();
}

// A small selection of recognizable asterisms in equatorial coordinates
// (right ascension in hours; declination in degrees, rounded for engraving).
const CONSTELLATIONS = [
  { stars: [[5.92, 7.4], [5.42, 6.3], [5.53, -0.3], [5.60, -1.2], [5.68, -1.9],
    [5.24, -8.2], [5.80, -9.7], [5.59, -5.9]], trails: [[0, 1, 2, 3, 4, 0], [2, 5, 6, 4], [3, 7]] },
  { stars: [[4.60, 16.5], [4.48, 15.9], [4.38, 17.5], [4.33, 15.6], [5.44, 28.6],
    [5.63, 21.1], [3.79, 24.1]], trails: [[5, 0, 1, 3, 2, 4], [2, 6]] },
  { stars: [[5.28, 46.0], [5.99, 44.9], [6.00, 37.2], [5.11, 41.2], [5.44, 28.6],
    [5.00, 39.4]], trails: [[0, 1, 2, 4, 5, 0], [0, 3, 5]] },
  { stars: [[7.57, 31.9], [7.75, 28.0], [7.34, 21.9], [7.07, 20.6], [6.73, 25.1],
    [6.38, 22.5], [6.25, 22.5]], trails: [[0, 4, 5, 6], [1, 2, 3, 5], [0, 1]] },
  { stars: [[3.41, 49.9], [3.14, 40.9], [3.08, 53.5], [2.84, 55.9], [3.74, 47.8],
    [3.96, 40.0], [3.90, 31.9]], trails: [[3, 2, 0, 1], [0, 4, 5, 6]] },
  { stars: [[5.13, -5.1], [4.76, -3.2], [4.61, -3.3], [4.20, -6.8], [3.97, -13.5],
    [3.77, -12.1], [3.55, -9.5], [3.33, -21.8], [3.81, -37.6], [4.40, -34.0]],
    trails: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]] },
  { stars: [[11.06, 61.8], [11.03, 56.4], [11.90, 53.7], [12.26, 57.0], [12.90, 55.9],
    [13.40, 54.9], [13.79, 49.3]], trails: [[0, 1, 2, 3, 0], [3, 4, 5, 6]] },
  { stars: [[2.53, 89.2], [17.54, 86.6], [16.77, 82.0], [15.73, 77.8],
    [14.85, 74.2], [15.35, 71.8], [16.29, 75.8]], trails: [[0, 1, 2, 3, 4, 5, 6, 3]] },
  { stars: [[0.15, 59.2], [0.68, 56.5], [0.95, 60.7], [1.43, 60.2], [1.91, 63.7]],
    trails: [[0, 1, 2, 3, 4]] },
  { stars: [[20.69, 45.3], [20.37, 40.3], [19.51, 27.9], [20.77, 33.9],
    [19.75, 45.1], [19.29, 53.4]], trails: [[0, 1, 2], [3, 1, 4, 5]] },
  { stars: [[18.62, 38.8], [18.75, 37.6], [18.74, 39.7], [18.83, 33.4], [18.98, 32.7]],
    trails: [[0, 2, 1, 3, 4, 1, 0]] },
  { stars: [[16.49, -26.4], [16.10, -19.8], [16.01, -22.6], [15.98, -26.1],
    [16.84, -34.3], [16.87, -38.0], [17.20, -43.2], [17.62, -43.0],
    [17.79, -40.1], [17.56, -37.1]], trails: [[1, 2, 0, 4, 5, 6, 7, 8, 9], [2, 3]] },
  { stars: [[6.75, -16.7], [6.38, -17.9], [7.05, -23.8], [6.98, -28.9],
    [7.14, -26.4], [7.40, -29.3]], trails: [[0, 1], [0, 2, 3, 4, 5]] },
  { stars: [[12.44, -63.1], [12.80, -59.7], [12.52, -57.1], [12.25, -58.7]],
    trails: [[0, 2], [1, 3]] },
  { stars: [[10.14, 11.9], [10.33, 19.8], [10.28, 23.4], [9.88, 26.0],
    [9.76, 23.8], [11.24, 20.5], [11.82, 14.6], [11.24, 15.4]],
    trails: [[0, 1, 2, 3, 4], [2, 5, 6, 7, 0]] },
  { stars: [[23.08, 15.2], [23.06, 28.1], [0.14, 29.1], [0.22, 15.2], [22.72, 10.8],
    [22.17, 6.2], [21.74, 9.9]], trails: [[0, 1, 2, 3, 0, 4, 5, 6]] },
];

function equatorial(ra, dec, r = SPHERE + 0.0014) {
  const phi = ra * TAU / 24 + 0.09;
  const latitude = THREE.MathUtils.degToRad(dec);
  return new THREE.Vector3(-r * Math.cos(latitude) * Math.cos(phi),
    r * Math.sin(latitude), r * Math.cos(latitude) * Math.sin(phi));
}

function buildSkyEngraving(sphere, gold) {
  const casts = batch(sphere);
  const starlight = new THREE.MeshStandardMaterial({
    color: 0xffc07a, metalness: 0.30, roughness: 0.29, emissive: 0xfc9b3b, emissiveIntensity: 0.9,
  });
  const hotInk = new THREE.MeshStandardMaterial({
    color: 0xffda8c, metalness: 0.54, roughness: 0.42, emissive: 0xa0601b, emissiveIntensity: 0.21,
  });
  const linkMaterial = gold.clone();
  linkMaterial.color.setHex(0xb78d57);
  linkMaterial.roughness = 0.51;

  for (let i = 0; i < 288; i++) {
    const latitude = Math.asin((i + 0.5) * 2 / 288 - 1) * 180 / Math.PI;
    const ra = ((i * 0.61803398875 + hash(i, 2) * 0.054) % 1) * 24;
    const point = equatorial(ra, latitude);
    const radius = 0.0012 + Math.pow(hash(i, 23), 4) * 0.0030;
    casts.add(hotInk, new THREE.IcosahedronGeometry(radius, 0).translate(...point.toArray()));
  }

  for (const { stars, trails } of CONSTELLATIONS) {
    const points = stars.map(([ra, dec]) => equatorial(ra, dec));
    for (let i = 0; i < points.length; i++) {
      const point = points[i];
      casts.add(starlight, ball(i === 0 ? 0.0061 : 0.0040, ...point.toArray()));
      if (i === 0) {
        const facing = point.clone().normalize();
        const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), facing);
        casts.add(hotInk, compass(0.013, 0.0021).scale(1, 1, 0.19).applyQuaternion(rotation)
          .translate(...point.toArray()));
      }
    }
    for (const trail of trails) {
      for (let i = 1; i < trail.length; i++) {
        const start = points[trail[i - 1]];
        const finish = points[trail[i]];
        const link = new THREE.CatmullRomCurve3(Array.from({ length: 5 }, (_, step) =>
          start.clone().lerp(finish, step / 4).normalize().multiplyScalar(SPHERE + 0.0007)));
        casts.add(linkMaterial, new THREE.TubeGeometry(link, 6, 0.00125, 6));
      }
    }
  }
  casts.finish();
}

function buildGlobe(group, isEarth, gold, darkGold) {
  const ornament = new THREE.Group();
  ornament.position.y = CENTER;
  ornament.rotation.set(isEarth ? 0.05 : -0.11, isEarth ? -0.14 : 0.16, isEarth ? 0.02 : -0.09);
  group.add(ornament);
  const { color, finish } = glazeMaps(isEarth);
  const surface = new THREE.Mesh(new THREE.SphereGeometry(SPHERE, 128, 72), new THREE.MeshPhysicalMaterial({
    map: color, roughnessMap: finish, metalnessMap: finish, bumpMap: finish,
    bumpScale: 0.0040, metalness: 0.74, roughness: 0.84,
    clearcoat: 0.89, clearcoatRoughness: 0.29, envMapIntensity: 0.75,
    emissive: isEarth ? 0xd7d5fd : 0x9caee2, emissiveMap: color, emissiveIntensity: 0.19,
  }));
  surface.name = isEarth ? 'Glóbus Zeme' : 'Nebeská sféra';
  ornament.add(surface);
  if (!isEarth) buildSkyEngraving(ornament, gold);

  const frame = new THREE.Group();
  frame.position.y = CENTER;
  frame.rotation.set(isEarth ? -0.11 : 0.15, isEarth ? 0.64 : -0.57, isEarth ? -0.28 : 0.33);
  group.add(frame);
  const posts = batch(frame);
  posts.add(darkGold, new THREE.TorusGeometry(0.470, 0.012, 10, 160));
  posts.add(gold, new THREE.TorusGeometry(0.478, 0.0051, 8, 160).translate(0, 0, 0.009),
    new THREE.TorusGeometry(0.478, 0.0041, 8, 160).translate(0, 0, -0.009));
  for (let i = 0; i < 96; i++) {
    const angle = i * TAU / 96;
    const r = 0.472;
    const long = i % 8 === 0;
    posts.add(gold, new THREE.BoxGeometry(long ? 0.016 : 0.010, long ? 0.0023 : 0.0014, 0.0032)
      .rotateZ(angle).translate(r * Math.cos(angle), r * Math.sin(angle), 0.011));
  }
  posts.add(gold, ball(0.018, 0, 0.474, 0), ball(0.013, 0, 0.493, 0),
    ball(0.018, 0, -0.474, 0), ball(0.013, 0, -0.493, 0),
    lathe([[0, 0.428], [0.013, 0.428], [0.013, 0.460], [0.022, 0.462],
      [0.021, 0.474], [0, 0.474]], 24),
    lathe([[0, -0.474], [0.021, -0.474], [0.021, -0.462], [0.013, -0.460],
      [0.013, -0.428], [0, -0.428]], 24));
  posts.finish();
}

export function createGlobes({ gold, marble, black, wood }) {
  const darkGold = gold.clone();
  darkGold.color.multiply(new THREE.Color(0xb08961));
  darkGold.roughness = Math.min(0.75, gold.roughness + 0.18);
  const earth = new THREE.Group();
  const sky = new THREE.Group();
  earth.name = 'Jachin';
  sky.name = 'Boaz';
  for (const [group, isEarth] of [[earth, true], [sky, false]]) {
    buildStand(group, isEarth, gold, darkGold, marble, black, wood);
    buildGlobe(group, isEarth, gold, darkGold);
  }
  return { earth, sky };
}
