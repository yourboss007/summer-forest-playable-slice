import * as THREE from 'three';
import { applyPs1Material } from './ps1.js';

export const PALETTE = {
  spyro: 0x7a4dff,
  spyroDark: 0x5a32d6,
  belly: 0xffb347,
  horn: 0xffd36a,
  wing: 0xff9a3c,
  grass: 0x3fbf5a,
  grassDark: 0x2f9a48,
  stone: 0xc4b49a,
  stoneDark: 0x9a8a72,
  ivy: 0x2f8a3a,
  water: 0x4ec4e0,
  frost: 0xd7f1ff,
  crystal: 0x3dff8a,
  gold: 0xffd24a,
};

export function mat(color, extras = {}) {
  const flatShading = extras.flatShading !== false;
  const material = new THREE.MeshLambertMaterial({
    color,
    ...extras,
    flatShading,
  });
  applyPs1Material(material, true);
  material.flatShading = flatShading;
  return material;
}

export function mesh(geo, color, extras) {
  const m = new THREE.Mesh(geo, mat(color, extras));
  m.castShadow = false;
  m.receiveShadow = false;
  return m;
}

function add(parent, child, x = 0, y = 0, z = 0) {
  child.position.set(x, y, z);
  parent.add(child);
  return child;
}

function canvasMap(draw, size = 64) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  draw(ctx, size);
  const image = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i] = Math.round(image.data[i] / 8) * 8;
    image.data[i + 1] = Math.round(image.data[i + 1] / 8) * 8;
    image.data[i + 2] = Math.round(image.data[i + 2] / 8) * 8;
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

const SPYRO_SCALES = canvasMap((ctx, size) => {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 8) {
    for (let x = 0; x < size; x += 8) {
      ctx.strokeStyle = 'rgba(50, 20, 100, 0.28)';
      ctx.beginPath();
      ctx.arc(x + ((y / 8) % 2) * 4, y + 2, 4.1, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }
});
SPYRO_SCALES.repeat.set(2, 2);

const BELLY_PLATES = canvasMap((ctx, size) => {
  ctx.fillStyle = '#ffe2b0';
  ctx.fillRect(0, 0, size, size);
  for (let y = 4; y < size; y += 10) {
    ctx.fillStyle = '#f0c878';
    ctx.fillRect(0, y, size, 7);
  }
});

const WING_MEMBRANE = canvasMap((ctx, size) => {
  ctx.fillStyle = '#ffd2a4';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(170, 80, 30, 0.3)';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 6 + i * 9);
    ctx.quadraticCurveTo(size * 0.55, 12 + i * 8, size, 4 + i * 9);
    ctx.stroke();
  }
});

function tube(points, radius, color, extras, tubular = 10, radial = 6) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return mesh(new THREE.TubeGeometry(curve, tubular, radius, radial, false), color, extras);
}

export function createSpyro() {
  const root = new THREE.Group();
  root.name = 'spyro';
  const hide = { map: SPYRO_SCALES };
  const bellyHide = { map: BELLY_PLATES };
  const wingHide = { map: WING_MEMBRANE, side: THREE.DoubleSide };

  const body = add(root, mesh(new THREE.SphereGeometry(0.3, 7, 6), PALETTE.spyro, hide), 0, 0.5, -0.04);
  body.scale.set(0.82, 0.7, 1.55);

  const chest = add(root, mesh(new THREE.SphereGeometry(0.23, 9, 7), PALETTE.spyro, hide), 0, 0.56, 0.3);
  chest.scale.set(0.95, 0.88, 1.08);

  const haunchL = add(root, mesh(new THREE.SphereGeometry(0.16, 10, 8), PALETTE.spyro, hide), -0.16, 0.42, -0.28);
  const haunchR = add(root, mesh(new THREE.SphereGeometry(0.16, 10, 8), PALETTE.spyro, hide), 0.16, 0.42, -0.28);
  haunchL.scale.set(0.9, 0.85, 1.1);
  haunchR.scale.set(0.9, 0.85, 1.1);

  const belly = add(root, mesh(new THREE.SphereGeometry(0.2, 8, 6), PALETTE.belly, bellyHide), 0, 0.4, 0.12);
  belly.scale.set(0.78, 0.52, 1.28);
  for (let i = 0; i < 4; i++) {
    const plate = add(root, mesh(new THREE.SphereGeometry(0.07, 8, 6), PALETTE.belly, bellyHide), 0, 0.38, 0.0 + i * 0.09);
    plate.scale.set(1.55, 0.32, 0.72);
  }

  const neck = add(root, mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.28, 8), PALETTE.spyro, hide), 0, 0.78, 0.34);
  neck.rotation.x = 0.78;
  for (let i = 0; i < 5; i++) {
    const crest = add(root, mesh(new THREE.ConeGeometry(0.04, 0.14 + i * 0.012, 5), PALETTE.wing), 0, 0.86 - i * 0.02, 0.22 - i * 0.07);
    crest.rotation.x = -0.95;
  }

  const head = new THREE.Group();
  head.position.set(0, 1.1, 0.52);
  root.add(head);

  const skull = add(head, mesh(new THREE.SphereGeometry(0.26, 7, 6), PALETTE.spyro, hide), 0, 0.06, -0.02);
  skull.scale.set(1.05, 0.96, 1.0);

  const cheekL = add(head, mesh(new THREE.SphereGeometry(0.11, 10, 8), PALETTE.spyro, hide), -0.18, -0.02, 0.08);
  const cheekR = add(head, mesh(new THREE.SphereGeometry(0.11, 10, 8), PALETTE.spyro, hide), 0.18, -0.02, 0.08);
  cheekL.scale.set(0.8, 0.7, 0.9);
  cheekR.scale.set(0.8, 0.7, 0.9);

  const snout = add(head, mesh(new THREE.SphereGeometry(0.16, 8, 6), PALETTE.belly, bellyHide), 0, -0.04, 0.34);
  snout.scale.set(0.78, 0.55, 1.7);
  add(head, mesh(new THREE.SphereGeometry(0.03, 6, 5), 0x3a2418), -0.05, 0.0, 0.54);
  add(head, mesh(new THREE.SphereGeometry(0.03, 6, 5), 0x3a2418), 0.05, 0.0, 0.54);

  const jaw = add(head, mesh(new THREE.SphereGeometry(0.11, 8, 6), PALETTE.belly, bellyHide), 0, -0.16, 0.22);
  jaw.scale.set(0.82, 0.5, 1.2);
  jaw.name = 'jaw';

  const eyeWhiteL = add(head, mesh(new THREE.SphereGeometry(0.09, 10, 8), 0xffffff), -0.11, 0.09, 0.16);
  const eyeWhiteR = add(head, mesh(new THREE.SphereGeometry(0.09, 10, 8), 0xffffff), 0.11, 0.09, 0.16);
  eyeWhiteL.scale.set(0.85, 1.25, 0.7);
  eyeWhiteR.scale.set(0.85, 1.25, 0.7);
  add(head, mesh(new THREE.SphereGeometry(0.046, 8, 6), 0x1a1430), -0.11, 0.09, 0.23);
  add(head, mesh(new THREE.SphereGeometry(0.046, 8, 6), 0x1a1430), 0.11, 0.09, 0.23);
  add(head, mesh(new THREE.SphereGeometry(0.018, 6, 5), 0xffffff), -0.095, 0.115, 0.265);
  add(head, mesh(new THREE.SphereGeometry(0.018, 6, 5), 0xffffff), 0.125, 0.115, 0.265);
  add(head, mesh(new THREE.SphereGeometry(0.034, 6, 5), PALETTE.spyroDark), -0.17, 0.16, 0.12).scale.set(1.5, 0.4, 0.7);
  add(head, mesh(new THREE.SphereGeometry(0.034, 6, 5), PALETTE.spyroDark), 0.17, 0.16, 0.12).scale.set(1.5, 0.4, 0.7);

  const hornL = makeHorn(1);
  const hornR = makeHorn(-1);
  head.add(hornL, hornR);

  for (let i = 0; i < 4; i++) {
    const crest = add(head, mesh(new THREE.ConeGeometry(0.042, 0.15 + i * 0.018, 5), PALETTE.wing), 0, 0.22 - i * 0.012, -0.04 - i * 0.07);
    crest.rotation.x = -0.88;
  }

  const wingL = makeWing(1, wingHide);
  const wingR = makeWing(-1, wingHide);
  wingL.position.set(-0.18, 0.76, -0.02);
  wingR.position.set(0.18, 0.76, -0.02);
  root.add(wingL, wingR);

  const legs = [];
  const legPos = [
    [-0.15, 0.3, 0.26],
    [0.15, 0.3, 0.26],
    [-0.17, 0.3, -0.3],
    [0.17, 0.3, -0.3],
  ];
  legPos.forEach((p, i) => {
    const leg = new THREE.Group();
    leg.position.set(...p);
    const thigh = add(leg, mesh(new THREE.CapsuleGeometry(0.06, 0.14, 3, 6), PALETTE.spyroDark, hide), 0, -0.08, 0);
    thigh.rotation.x = i < 2 ? 0.18 : -0.12;
    add(leg, mesh(new THREE.CapsuleGeometry(0.048, 0.11, 3, 6), PALETTE.spyro, hide), 0, -0.23, 0.02);
    const foot = add(leg, mesh(new THREE.SphereGeometry(0.07, 8, 6), PALETTE.belly), 0, -0.33, 0.06);
    foot.scale.set(1.15, 0.5, 1.4);
    add(leg, mesh(new THREE.ConeGeometry(0.018, 0.05, 4), PALETTE.horn), -0.03, -0.34, 0.14).rotation.x = 1.2;
    add(leg, mesh(new THREE.ConeGeometry(0.018, 0.05, 4), PALETTE.horn), 0.03, -0.34, 0.14).rotation.x = 1.2;
    root.add(leg);
    legs.push(leg);
  });

  const tail = new THREE.Group();
  tail.position.set(0, 0.54, -0.58);
  root.add(tail);
  const tailSegs = [];
  const tailMesh = tube(
    [
      [0, 0.02, 0],
      [0, 0.04, -0.18],
      [0.02, 0.08, -0.38],
      [0, 0.12, -0.58],
      [0, 0.16, -0.78],
    ],
    0.075,
    PALETTE.spyro,
    hide,
    14,
    7
  );
  tail.add(tailMesh);
  tailSegs.push(tailMesh);
  const spade = add(tail, mesh(new THREE.ConeGeometry(0.1, 0.24, 4), PALETTE.horn), 0, 0.18, -0.92);
  spade.rotation.x = Math.PI / 2;
  spade.scale.set(1.35, 1, 0.42);
  tailSegs.push(spade);

  root.scale.setScalar(1.12);
  root.userData = {
    body,
    belly,
    head,
    jaw,
    wingL,
    wingR,
    legs,
    tail,
    tailSegs,
    hornL,
    hornR,
    baseScale: 1.12,
  };
  return root;
}

function makeHorn(side) {
  const horn = new THREE.Group();
  horn.position.set(side * 0.13, 0.2, -0.02);
  const shaft = tube(
    [
      [0, 0, 0],
      [side * 0.03, 0.1, -0.06],
      [side * 0.07, 0.18, -0.16],
      [side * 0.05, 0.2, -0.3],
    ],
    0.048,
    PALETTE.horn,
    {},
    10,
    6
  );
  horn.add(shaft);
  const tip = add(horn, mesh(new THREE.ConeGeometry(0.028, 0.1, 6), PALETTE.horn), side * 0.05, 0.2, -0.34);
  tip.rotation.x = -1.45;
  tip.rotation.z = side * 0.15;
  return horn;
}

function makeWing(side, extras) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.04);
  shape.quadraticCurveTo(side * 0.28, 0.34, side * 0.62, 0.22);
  shape.quadraticCurveTo(side * 0.98, 0.08, side * 1.22, -0.12);
  shape.quadraticCurveTo(side * 0.96, -0.02, side * 0.86, -0.22);
  shape.quadraticCurveTo(side * 0.7, -0.08, side * 0.58, -0.3);
  shape.quadraticCurveTo(side * 0.4, -0.12, side * 0.28, -0.34);
  shape.quadraticCurveTo(side * 0.12, -0.16, 0, -0.08);
  const membrane = mesh(new THREE.ShapeGeometry(shape, 10), PALETTE.wing, extras);
  membrane.rotation.y = side * 0.12;
  g.add(membrane);
  const bone = add(g, mesh(new THREE.CapsuleGeometry(0.024, 0.92, 2, 5), PALETTE.horn), side * 0.46, 0.06, 0);
  bone.rotation.z = side * 1.18;
  const finger = add(g, mesh(new THREE.CapsuleGeometry(0.016, 0.48, 2, 5), PALETTE.horn), side * 0.58, -0.08, 0);
  finger.rotation.z = side * 0.52;
  const finger2 = add(g, mesh(new THREE.CapsuleGeometry(0.014, 0.34, 2, 5), PALETTE.horn), side * 0.4, -0.12, 0);
  finger2.rotation.z = side * 0.28;
  return g;
}

export function createSparx() {
  const root = new THREE.Group();
  const body = add(root, mesh(new THREE.SphereGeometry(0.09, 8, 6), PALETTE.gold), 0, 0, 0);
  body.scale.set(0.8, 0.8, 1.4);
  const head = add(root, mesh(new THREE.SphereGeometry(0.06, 7, 6), 0xfff1a0), 0, 0.02, 0.1);
  const wingL = add(root, mesh(new THREE.SphereGeometry(0.08, 6, 5), 0xfff6c8, { transparent: true, opacity: 0.75 }), -0.1, 0.04, 0);
  const wingR = add(root, mesh(new THREE.SphereGeometry(0.08, 6, 5), 0xfff6c8, { transparent: true, opacity: 0.75 }), 0.1, 0.04, 0);
  wingL.scale.set(1.4, 0.25, 0.8);
  wingR.scale.set(1.4, 0.25, 0.8);
  const glow = new THREE.PointLight(0xffe08a, 0.7, 4);
  root.add(glow);
  root.userData = { body, head, wingL, wingR, glow };
  return root;
}

export function createZoe() {
  const root = new THREE.Group();
  add(root, mesh(new THREE.SphereGeometry(0.16, 8, 6), 0xffe0b0), 0, 0.55, 0);
  add(root, mesh(new THREE.SphereGeometry(0.18, 8, 6), 0xffcc55), 0, 0.32, 0).scale.set(0.9, 1.1, 0.8);
  add(root, mesh(new THREE.SphereGeometry(0.13, 8, 6), 0xff8a3a), 0, 0.68, -0.02);
  const wingL = add(root, mesh(new THREE.SphereGeometry(0.12, 6, 5), 0xfff4c8, { transparent: true, opacity: 0.7 }), -0.16, 0.42, -0.04);
  const wingR = add(root, mesh(new THREE.SphereGeometry(0.12, 6, 5), 0xfff4c8, { transparent: true, opacity: 0.7 }), 0.16, 0.42, -0.04);
  wingL.scale.set(1.3, 0.7, 0.2);
  wingR.scale.set(1.3, 0.7, 0.2);
  root.userData = { wingL, wingR };
  return root;
}

export function createDragonNpc(color = 0x6ad06a) {
  const root = new THREE.Group();
  const hide = {};
  const body = add(root, mesh(new THREE.SphereGeometry(0.3, 8, 6), color, hide), 0, 0.5, -0.02);
  body.scale.set(0.82, 0.72, 1.4);
  add(root, mesh(new THREE.SphereGeometry(0.18, 10, 8), 0xffe0a0), 0, 0.4, 0.12).scale.set(0.8, 0.55, 1.15);
  const neck = add(root, mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.26, 7), color), 0, 0.76, 0.3);
  neck.rotation.x = 0.7;
  const head = add(root, mesh(new THREE.SphereGeometry(0.24, 8, 6), color), 0, 1.02, 0.46);
  head.scale.set(1.08, 0.95, 1);
  const snout = add(root, mesh(new THREE.SphereGeometry(0.12, 8, 6), 0xffe0a0), 0, 0.94, 0.68);
  snout.scale.set(0.7, 0.52, 1.3);
  add(root, mesh(new THREE.ConeGeometry(0.04, 0.26, 5), PALETTE.horn), -0.1, 1.22, 0.36).rotation.x = -0.85;
  add(root, mesh(new THREE.ConeGeometry(0.04, 0.26, 5), PALETTE.horn), 0.1, 1.22, 0.36).rotation.x = -0.85;
  add(root, mesh(new THREE.SphereGeometry(0.045, 6, 5), 0xffffff), -0.08, 1.06, 0.62);
  add(root, mesh(new THREE.SphereGeometry(0.045, 6, 5), 0xffffff), 0.08, 1.06, 0.62);
  const wingL = makeWing(1, { side: THREE.DoubleSide });
  const wingR = makeWing(-1, { side: THREE.DoubleSide });
  wingL.position.set(-0.16, 0.7, -0.02);
  wingR.position.set(0.16, 0.7, -0.02);
  wingL.scale.setScalar(0.72);
  wingR.scale.setScalar(0.72);
  root.add(wingL, wingR);
  const tail = tube(
    [
      [0, 0.48, -0.4],
      [0, 0.5, -0.58],
      [0, 0.54, -0.76],
    ],
    0.06,
    color,
    {},
    8,
    6
  );
  root.add(tail);
  [[-0.14, 0.28, 0.22], [0.14, 0.28, 0.22], [-0.16, 0.28, -0.26], [0.16, 0.28, -0.26]].forEach(([x, y, z]) => {
    add(root, mesh(new THREE.CapsuleGeometry(0.05, 0.16, 3, 6), color), x, y, z);
    add(root, mesh(new THREE.SphereGeometry(0.06, 6, 5), 0xffe0a0), x, 0.08, z + 0.05).scale.set(1.1, 0.5, 1.3);
  });
  return root;
}

export function createGulp(textures) {
  const root = new THREE.Group();
  root.name = 'gulp';
  const hide = textures?.gulpHide ? { map: textures.gulpHide } : {};
  const bellyHide = textures?.hide ? { map: textures.hide } : {};

  const body = add(root, mesh(new THREE.SphereGeometry(0.86, 7, 6), 0x7eae48, hide), 0, 1.05, -0.15);
  body.scale.set(1.05, 0.92, 1.45);
  const belly = add(root, mesh(new THREE.SphereGeometry(0.58, 8, 6), 0xd8c878, bellyHide), 0, 0.82, 0.22);
  belly.scale.set(0.95, 0.75, 1.05);

  const neck = add(root, mesh(new THREE.CylinderGeometry(0.26, 0.36, 0.5, 8), 0x6d9a3c, hide), 0, 1.78, 0.62);
  neck.rotation.x = 0.55;
  const head = add(root, mesh(new THREE.SphereGeometry(0.48, 7, 6), 0x8fbc52, hide), 0, 2.22, 1.05);
  head.scale.set(1.1, 0.95, 1.12);
  const snout = add(root, mesh(new THREE.SphereGeometry(0.32, 8, 6), 0x8fb852, hide), 0, 2.02, 1.48);
  snout.scale.set(1.15, 0.72, 1.2);
  add(root, mesh(new THREE.SphereGeometry(0.05, 6, 5), 0x3a4a20), -0.1, 2.0, 1.72);
  add(root, mesh(new THREE.SphereGeometry(0.05, 6, 5), 0x3a4a20), 0.1, 2.0, 1.72);

  const jaw = new THREE.Group();
  jaw.position.set(0, 1.82, 1.32);
  const jawMesh = add(jaw, mesh(new THREE.SphereGeometry(0.28, 10, 8), 0xd8c878, bellyHide), 0, 0, 0.08);
  jawMesh.scale.set(1.05, 0.52, 1.15);
  add(jaw, mesh(new THREE.ConeGeometry(0.04, 0.1, 4), 0xfff4d0), -0.12, 0.08, 0.22);
  add(jaw, mesh(new THREE.ConeGeometry(0.04, 0.1, 4), 0xfff4d0), 0.12, 0.08, 0.22);
  root.add(jaw);

  add(root, mesh(new THREE.SphereGeometry(0.11, 8, 6), 0xffffff), -0.2, 2.38, 1.32);
  add(root, mesh(new THREE.SphereGeometry(0.11, 8, 6), 0xffffff), 0.2, 2.38, 1.32);
  add(root, mesh(new THREE.SphereGeometry(0.055, 6, 5), 0x1a1430), -0.2, 2.38, 1.41);
  add(root, mesh(new THREE.SphereGeometry(0.055, 6, 5), 0x1a1430), 0.2, 2.38, 1.41);
  add(root, mesh(new THREE.SphereGeometry(0.05, 6, 5), 0x4a6a28), -0.22, 2.4, 1.16).scale.set(1.4, 0.45, 0.7);
  add(root, mesh(new THREE.SphereGeometry(0.05, 6, 5), 0x4a6a28), 0.22, 2.4, 1.16).scale.set(1.4, 0.45, 0.7);

  [[-0.46, 0.46, 0.48], [0.46, 0.46, 0.48], [-0.52, 0.46, -0.52], [0.52, 0.46, -0.52]].forEach(([x, y, z]) => {
    add(root, mesh(new THREE.CapsuleGeometry(0.17, 0.46, 3, 6), 0x587c30, hide), x, y, z);
    add(root, mesh(new THREE.SphereGeometry(0.2, 8, 6), 0xd8c878), x, 0.12, z + 0.1).scale.set(1.15, 0.48, 1.35);
  });

  add(root, mesh(new THREE.CapsuleGeometry(0.1, 0.28, 3, 6), 0x6d9a3c, hide), -0.55, 1.35, 0.35).rotation.z = 0.8;
  add(root, mesh(new THREE.CapsuleGeometry(0.1, 0.28, 3, 6), 0x6d9a3c, hide), 0.55, 1.35, 0.35).rotation.z = -0.8;

  const tail = tube(
    [
      [0, 1.0, -1.05],
      [0, 0.92, -1.4],
      [0.04, 0.78, -1.75],
    ],
    0.16,
    0x6d9a3c,
    hide,
    8,
    6
  );
  root.add(tail);

  const saddle = add(root, mesh(new THREE.SphereGeometry(0.42, 10, 8), 0x8a3a28), 0, 1.72, -0.05);
  saddle.scale.set(1.05, 0.28, 0.85);

  root.userData = { body, head, jaw };
  return root;
}

export function createRipto(textures) {
  const root = new THREE.Group();
  root.name = 'ripto';
  const hide = textures?.hide ? { map: textures.hide } : {};
  const capeMap = textures?.cape ? { map: textures.cape, side: THREE.DoubleSide } : { side: THREE.DoubleSide };

  const body = add(root, mesh(new THREE.SphereGeometry(0.3, 7, 5), 0xe89840, hide), 0, 0.46, 0);
  body.scale.set(1.18, 0.92, 0.95);
  add(root, mesh(new THREE.SphereGeometry(0.22, 10, 8), 0xf0c070), 0, 0.38, 0.16).scale.set(0.95, 0.68, 0.72);

  const head = add(root, mesh(new THREE.SphereGeometry(0.3, 7, 5), 0xf0a24c, hide), 0, 0.9, 0.08);
  head.scale.set(1.22, 0.98, 1.02);
  const snout = add(root, mesh(new THREE.SphereGeometry(0.17, 10, 8), 0xf0c070), 0, 0.8, 0.3);
  snout.scale.set(1.2, 0.68, 0.95);
  add(root, mesh(new THREE.SphereGeometry(0.03, 6, 5), 0x5a3010), -0.05, 0.8, 0.44);
  add(root, mesh(new THREE.SphereGeometry(0.03, 6, 5), 0x5a3010), 0.05, 0.8, 0.44);

  add(root, mesh(new THREE.SphereGeometry(0.075, 8, 6), 0xffffff), -0.13, 0.98, 0.24);
  add(root, mesh(new THREE.SphereGeometry(0.075, 8, 6), 0xffffff), 0.13, 0.98, 0.24);
  add(root, mesh(new THREE.SphereGeometry(0.038, 6, 5), 0x1a1430), -0.13, 0.97, 0.3);
  add(root, mesh(new THREE.SphereGeometry(0.038, 6, 5), 0x1a1430), 0.13, 0.97, 0.3);
  const browL = add(root, mesh(new THREE.BoxGeometry(0.14, 0.035, 0.04), 0x6a3010), -0.13, 1.1, 0.26);
  const browR = add(root, mesh(new THREE.BoxGeometry(0.14, 0.035, 0.04), 0x6a3010), 0.13, 1.1, 0.26);
  browL.rotation.z = 0.42;
  browR.rotation.z = -0.42;
  const mouth = add(root, mesh(new THREE.TorusGeometry(0.08, 0.018, 5, 8, Math.PI), 0x6a3010), 0, 0.72, 0.36);
  mouth.rotation.x = Math.PI;
  mouth.rotation.z = Math.PI;

  add(root, mesh(new THREE.ConeGeometry(0.05, 0.16, 5), 0xe8c060), -0.08, 1.18, -0.02).rotation.x = -0.4;
  add(root, mesh(new THREE.ConeGeometry(0.05, 0.16, 5), 0xe8c060), 0.08, 1.18, -0.02).rotation.x = -0.4;

  const cape = mesh(new THREE.SphereGeometry(0.46, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.82), 0x6a2f9a, capeMap);
  cape.position.set(0, 0.52, -0.22);
  cape.scale.set(1.28, 1.45, 1.05);
  cape.rotation.x = 0.42;
  root.add(cape);
  const capeTail = mesh(new THREE.ConeGeometry(0.34, 0.7, 8), 0x5a2788, capeMap);
  capeTail.position.set(0, 0.18, -0.42);
  capeTail.rotation.x = 0.55;
  root.add(capeTail);
  add(root, mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 10), 0xc9a24a), 0, 0.7, 0.02).rotation.x = Math.PI / 2;

  add(root, mesh(new THREE.CapsuleGeometry(0.06, 0.16, 3, 6), 0xe08a32, hide), -0.3, 0.42, 0.1).rotation.z = 0.5;
  add(root, mesh(new THREE.CapsuleGeometry(0.06, 0.16, 3, 6), 0xe08a32, hide), 0.3, 0.42, 0.1).rotation.z = -0.5;
  add(root, mesh(new THREE.SphereGeometry(0.09, 7, 5), 0xf0c070), -0.16, 0.1, 0.1).scale.set(1.1, 0.55, 1.3);
  add(root, mesh(new THREE.SphereGeometry(0.09, 7, 5), 0xf0c070), 0.16, 0.1, 0.1).scale.set(1.1, 0.55, 1.3);

  const scepter = new THREE.Group();
  scepter.position.set(0.4, 0.52, 0.14);
  add(scepter, mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.92, 6), 0xc9a24a), 0, 0.22, 0);
  add(scepter, mesh(new THREE.SphereGeometry(0.05, 8, 6), 0xc9a24a), 0, 0.68, 0);
  add(scepter, mesh(new THREE.OctahedronGeometry(0.11, 0), 0x66e0ff, { emissive: 0x2288aa, emissiveIntensity: 0.5 }), 0, 0.82, 0);
  root.add(scepter);

  root.userData = { body, head, cape, scepter };
  return root;
}

export function createCrystalDragon(color = 0x6ad06a) {
  const root = new THREE.Group();
  const dragon = createDragonNpc(color);
  dragon.scale.setScalar(0.92);
  root.add(dragon);
  const crystal = mesh(new THREE.IcosahedronGeometry(1.05, 0), PALETTE.crystal, {
    transparent: true,
    opacity: 0.62,
    emissive: 0x22cc66,
    emissiveIntensity: 0.55,
  });
  crystal.position.y = 0.95;
  crystal.scale.set(0.9, 1.35, 0.9);
  root.add(crystal);
  const glow = new THREE.PointLight(0x66ff99, 1.4, 8);
  glow.position.y = 0.9;
  root.add(glow);
  root.userData = { dragon, crystal, glow };
  return root;
}

export function createGem(color, scale = 1) {
  const geo = new THREE.OctahedronGeometry(0.18 * scale, 0);
  const m = mesh(geo, color, { emissive: color, emissiveIntensity: 0.25 });
  m.scale.y = 1.25;
  return m;
}

export function createBasket() {
  const g = new THREE.Group();
  add(g, mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.32, 8), 0xc48a3a), 0, 0.16, 0);
  add(g, mesh(new THREE.TorusGeometry(0.28, 0.04, 5, 10), 0xa86a28), 0, 0.32, 0).rotation.x = Math.PI / 2;
  return g;
}

export function createChest(armored = false) {
  const g = new THREE.Group();
  add(g, mesh(new THREE.BoxGeometry(0.55, 0.32, 0.38), armored ? 0x8a9098 : 0xb56a2a), 0, 0.16, 0);
  add(g, mesh(new THREE.BoxGeometry(0.57, 0.12, 0.4), armored ? 0x6a7078 : 0x8a4e1c), 0, 0.36, 0);
  add(g, mesh(new THREE.SphereGeometry(0.05, 6, 5), PALETTE.gold), 0, 0.22, 0.2);
  return g;
}

export function createEgg() {
  const g = new THREE.Group();
  const egg = add(g, mesh(new THREE.SphereGeometry(0.22, 8, 7), 0xfff1c8), 0, 0.24, 0);
  egg.scale.set(0.85, 1.15, 0.85);
  add(g, mesh(new THREE.SphereGeometry(0.06, 6, 5), 0xff9ad0), 0.08, 0.3, 0.12);
  add(g, mesh(new THREE.SphereGeometry(0.05, 6, 5), 0x9ad0ff), -0.07, 0.22, 0.14);
  return g;
}

export function createThief() {
  const g = new THREE.Group();
  add(g, mesh(new THREE.SphereGeometry(0.22, 8, 6), 0x3a6ad0), 0, 0.4, 0);
  add(g, mesh(new THREE.SphereGeometry(0.16, 8, 6), 0xffe0b0), 0, 0.68, 0.04);
  add(g, mesh(new THREE.ConeGeometry(0.18, 0.22, 6), 0x2a4aaa), 0, 0.86, 0);
  const egg = createEgg();
  egg.scale.setScalar(0.7);
  egg.position.set(0.22, 0.35, 0.1);
  g.add(egg);
  return g;
}

export function createPortal(labelColor, skyColor, locked = false) {
  const g = new THREE.Group();
  const left = add(g, mesh(new THREE.BoxGeometry(0.45, 2.6, 0.45), PALETTE.stone), -0.95, 1.3, 0);
  const right = add(g, mesh(new THREE.BoxGeometry(0.45, 2.6, 0.45), PALETTE.stone), 0.95, 1.3, 0);
  add(g, mesh(new THREE.BoxGeometry(2.4, 0.45, 0.5), PALETTE.stoneDark), 0, 2.7, 0);
  add(g, mesh(new THREE.BoxGeometry(2.6, 0.22, 0.7), PALETTE.stoneDark), 0, 0.11, 0);
  const sky = mesh(new THREE.CircleGeometry(0.95, 16), skyColor, {
    emissive: skyColor,
    emissiveIntensity: locked ? 0.05 : 0.35,
    transparent: true,
    opacity: locked ? 0.35 : 0.9,
    side: THREE.DoubleSide,
  });
  sky.position.set(0, 1.45, 0.02);
  g.add(sky);
  if (locked) {
    const ice = mesh(new THREE.IcosahedronGeometry(1.05, 0), PALETTE.frost, {
      transparent: true,
      opacity: 0.55,
    });
    ice.position.set(0, 1.4, 0);
    ice.scale.set(1.1, 1.4, 0.4);
    g.add(ice);
    g.userData.ice = ice;
  }
  g.userData.sky = sky;
  g.userData.labelColor = labelColor;
  return g;
}

export function createTree(textures) {
  const g = new THREE.Group();
  const bark = textures ? { map: textures.bark } : {};
  const leaf = textures ? { map: textures.leaf } : {};
  const trunk = add(g, mesh(new THREE.CylinderGeometry(0.14, 0.26, 1.45, 8), 0x8a5a32, bark), 0, 0.72, 0);
  trunk.rotation.z = 0.04;
  add(g, mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 5), 0x7a4e2c, bark), 0.22, 1.15, 0.05).rotation.z = -0.8;
  const crown = add(g, mesh(new THREE.SphereGeometry(0.78, 7, 5), 0x3aaa4a, leaf), 0, 1.72, 0);
  crown.scale.set(1.12, 0.92, 1.05);
  add(g, mesh(new THREE.SphereGeometry(0.5, 6, 5), 0x4ec45a, leaf), 0.34, 1.95, 0.1);
  add(g, mesh(new THREE.SphereGeometry(0.46, 6, 5), 0x349644, leaf), -0.32, 1.88, -0.08);
  add(g, mesh(new THREE.SphereGeometry(0.38, 6, 5), 0x45b852, leaf), 0.05, 2.18, -0.12);
  return g;
}

export function createFlower(color) {
  const g = new THREE.Group();
  add(g, mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.3, 5), 0x2f8a3a), 0, 0.15, 0);
  add(g, mesh(new THREE.SphereGeometry(0.05, 6, 5), 0xffe14a), 0, 0.34, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const petal = add(g, mesh(new THREE.SphereGeometry(0.06, 6, 5), color), Math.cos(a) * 0.08, 0.34, Math.sin(a) * 0.08);
    petal.scale.set(1.1, 0.45, 0.8);
  }
  return g;
}

export function createBrazier() {
  const g = new THREE.Group();
  add(g, mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.7, 6), PALETTE.stoneDark), 0, 0.35, 0);
  add(g, mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.16, 8), 0x6a5a48), 0, 0.74, 0);
  const flame = mesh(new THREE.ConeGeometry(0.12, 0.32, 6), 0xff7a22, { emissive: 0xff5500, emissiveIntensity: 0.2 });
  flame.position.y = 0.95;
  flame.visible = false;
  g.add(flame);
  g.userData.flame = flame;
  return g;
}

export function createPedestal() {
  const g = new THREE.Group();
  add(g, mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.28, 8), PALETTE.stone), 0, 0.14, 0);
  add(g, mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.12, 8), PALETTE.stoneDark), 0, 0.32, 0);
  return g;
}

export function createButterfly(color = 0x66aaff) {
  const g = new THREE.Group();
  add(g, mesh(new THREE.SphereGeometry(0.05, 6, 5), 0x222244), 0, 0, 0);
  const w1 = add(g, mesh(new THREE.SphereGeometry(0.1, 6, 5), color), -0.08, 0.02, 0);
  const w2 = add(g, mesh(new THREE.SphereGeometry(0.1, 6, 5), color), 0.08, 0.02, 0);
  w1.scale.set(1.2, 0.3, 0.8);
  w2.scale.set(1.2, 0.3, 0.8);
  g.userData = { w1, w2 };
  return g;
}

export function applySkin(spyro, skin) {
  const colors = {
    classic: { body: PALETTE.spyro, belly: PALETTE.belly, wing: PALETTE.wing },
    emerald: { body: 0x2fbf6a, belly: 0xb8ffcf, wing: 0x3dff8a },
    gold: { body: 0xe0b030, belly: 0xfff1a0, wing: 0xffe08a },
  };
  const c = colors[skin] || colors.classic;
  spyro.traverse((obj) => {
    if (!obj.isMesh || !obj.material || !obj.material.color) return;
    const hex = obj.material.color.getHex();
    if (hex === PALETTE.spyro || hex === PALETTE.spyroDark || hex === 0x2fbf6a || hex === 0xe0b030) {
      obj.material.color.setHex(c.body);
    }
    if (hex === PALETTE.belly || hex === 0xb8ffcf || hex === 0xfff1a0) {
      obj.material.color.setHex(c.belly);
    }
    if (hex === PALETTE.wing || hex === 0x3dff8a || hex === 0xffe08a) {
      obj.material.color.setHex(c.wing);
    }
  });
}
