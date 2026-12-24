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
  const material = new THREE.MeshLambertMaterial({
    color,
    flatShading: false,
    ...extras,
  });
  applyPs1Material(material, true);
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

export function createSpyro() {
  const root = new THREE.Group();
  root.name = 'spyro';

  const body = add(root, mesh(new THREE.SphereGeometry(0.34, 12, 10), PALETTE.spyro), 0, 0.58, -0.02);
  body.scale.set(0.95, 0.82, 1.45);

  const chest = add(root, mesh(new THREE.SphereGeometry(0.26, 10, 8), PALETTE.spyro), 0, 0.62, 0.28);
  chest.scale.set(0.9, 0.85, 1);

  const belly = add(root, mesh(new THREE.SphereGeometry(0.24, 10, 8), PALETTE.belly), 0, 0.46, 0.16);
  belly.scale.set(0.78, 0.62, 1.15);

  const neck = add(root, mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.28, 8), PALETTE.spyro), 0, 0.86, 0.34);
  neck.rotation.x = 0.7;

  const head = new THREE.Group();
  head.position.set(0, 1.08, 0.52);
  root.add(head);

  const skull = add(head, mesh(new THREE.SphereGeometry(0.26, 12, 10), PALETTE.spyro), 0, 0.02, 0);
  skull.scale.set(1.05, 0.92, 1.05);

  const snout = add(head, mesh(new THREE.SphereGeometry(0.15, 10, 8), PALETTE.belly), 0, -0.05, 0.28);
  snout.scale.set(0.72, 0.55, 1.45);
  add(head, mesh(new THREE.SphereGeometry(0.035, 6, 5), 0x3a2418), -0.05, -0.02, 0.46);
  add(head, mesh(new THREE.SphereGeometry(0.035, 6, 5), 0x3a2418), 0.05, -0.02, 0.46);

  const jaw = add(head, mesh(new THREE.SphereGeometry(0.11, 8, 6), PALETTE.belly), 0, -0.16, 0.22);
  jaw.scale.set(0.85, 0.55, 1.25);
  jaw.name = 'jaw';

  const eyeWhiteL = add(head, mesh(new THREE.SphereGeometry(0.075, 8, 6), 0xffffff), -0.12, 0.07, 0.18);
  const eyeWhiteR = add(head, mesh(new THREE.SphereGeometry(0.075, 8, 6), 0xffffff), 0.12, 0.07, 0.18);
  add(head, mesh(new THREE.SphereGeometry(0.038, 6, 5), 0x1a1430), -0.12, 0.07, 0.24);
  add(head, mesh(new THREE.SphereGeometry(0.038, 6, 5), 0x1a1430), 0.12, 0.07, 0.24);
  eyeWhiteL.scale.set(0.85, 1.2, 0.7);
  eyeWhiteR.scale.set(0.85, 1.2, 0.7);
  add(head, mesh(new THREE.SphereGeometry(0.03, 6, 5), PALETTE.spyroDark), -0.16, 0.14, 0.12).scale.set(1.4, 0.45, 0.7);
  add(head, mesh(new THREE.SphereGeometry(0.03, 6, 5), PALETTE.spyroDark), 0.16, 0.14, 0.12).scale.set(1.4, 0.45, 0.7);

  const hornL = makeHorn(1);
  const hornR = makeHorn(-1);
  head.add(hornL, hornR);

  for (let i = 0; i < 4; i++) {
    const crest = add(head, mesh(new THREE.ConeGeometry(0.045, 0.16 + i * 0.02, 5), PALETTE.horn), 0, 0.2 - i * 0.01, -0.06 - i * 0.07);
    crest.rotation.x = -0.85;
  }

  const wingL = makeWing(1);
  const wingR = makeWing(-1);
  wingL.position.set(-0.2, 0.78, -0.04);
  wingR.position.set(0.2, 0.78, -0.04);
  root.add(wingL, wingR);

  const legs = [];
  const legPos = [
    [-0.16, 0.3, 0.26],
    [0.16, 0.3, 0.26],
    [-0.18, 0.3, -0.32],
    [0.18, 0.3, -0.32],
  ];
  legPos.forEach((p, i) => {
    const leg = new THREE.Group();
    leg.position.set(...p);
    const thigh = add(leg, mesh(new THREE.CapsuleGeometry(0.065, 0.16, 3, 6), PALETTE.spyroDark), 0, -0.08, 0);
    thigh.rotation.x = i < 2 ? 0.15 : -0.1;
    add(leg, mesh(new THREE.CapsuleGeometry(0.05, 0.12, 3, 6), PALETTE.spyro), 0, -0.24, 0.02);
    const foot = add(leg, mesh(new THREE.SphereGeometry(0.07, 7, 5), PALETTE.belly), 0, -0.34, 0.06);
    foot.scale.set(1.1, 0.55, 1.35);
    root.add(leg);
    legs.push(leg);
  });

  const tail = new THREE.Group();
  tail.position.set(0, 0.56, -0.62);
  root.add(tail);
  const tailSegs = [];
  for (let i = 0; i < 6; i++) {
    const radius = 0.11 - i * 0.012;
    const seg = add(
      tail,
      mesh(new THREE.SphereGeometry(radius, 8, 6), PALETTE.spyro),
      0,
      0.03 * i,
      -0.15 * i
    );
    seg.scale.set(1, 0.85, 1.15);
    tailSegs.push(seg);
  }
  const spade = add(tail, mesh(new THREE.ConeGeometry(0.09, 0.22, 4), PALETTE.horn), 0, 0.16, -0.92);
  spade.rotation.x = Math.PI / 2;
  spade.scale.set(1.3, 1, 0.45);
  tailSegs.push(spade);

  root.scale.setScalar(1.18);
  root.userData = { body, belly, head, jaw, wingL, wingR, legs, tail, tailSegs, hornL, hornR };
  return root;
}

function makeHorn(side) {
  const horn = new THREE.Group();
  horn.position.set(side * 0.12, 0.2, -0.02);
  const base = add(horn, mesh(new THREE.ConeGeometry(0.055, 0.22, 6), PALETTE.horn), 0, 0.08, -0.02);
  base.rotation.x = -0.9;
  base.rotation.z = side * 0.35;
  const tip = add(horn, mesh(new THREE.ConeGeometry(0.035, 0.2, 6), PALETTE.horn), side * 0.04, 0.16, -0.16);
  tip.rotation.x = -1.35;
  tip.rotation.z = side * 0.2;
  return horn;
}

function makeWing(side) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.02);
  shape.quadraticCurveTo(side * 0.35, 0.28, side * 0.72, 0.16);
  shape.quadraticCurveTo(side * 1.05, 0.02, side * 1.15, -0.18);
  shape.quadraticCurveTo(side * 0.82, -0.08, side * 0.7, -0.28);
  shape.quadraticCurveTo(side * 0.48, -0.12, side * 0.34, -0.32);
  shape.quadraticCurveTo(side * 0.16, -0.14, 0, -0.06);
  const membrane = mesh(new THREE.ShapeGeometry(shape, 8), PALETTE.wing, { side: THREE.DoubleSide });
  membrane.rotation.y = side * 0.15;
  g.add(membrane);
  const bone = add(g, mesh(new THREE.CapsuleGeometry(0.025, 0.85, 2, 5), PALETTE.horn), side * 0.42, 0.04, 0);
  bone.rotation.z = side * 1.15;
  const finger = add(g, mesh(new THREE.CapsuleGeometry(0.018, 0.42, 2, 5), PALETTE.horn), side * 0.55, -0.08, 0);
  finger.rotation.z = side * 0.55;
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
  const body = add(root, mesh(new THREE.SphereGeometry(0.32, 10, 8), color), 0, 0.52, -0.02);
  body.scale.set(0.95, 0.85, 1.4);
  add(root, mesh(new THREE.SphereGeometry(0.2, 8, 6), 0xffe0a0), 0, 0.42, 0.12).scale.set(0.8, 0.6, 1.1);
  const neck = add(root, mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.24, 7), color), 0, 0.78, 0.28);
  neck.rotation.x = 0.65;
  add(root, mesh(new THREE.SphereGeometry(0.22, 10, 8), color), 0, 0.98, 0.4);
  const snout = add(root, mesh(new THREE.SphereGeometry(0.12, 8, 6), 0xffe0a0), 0, 0.9, 0.6);
  snout.scale.set(0.7, 0.55, 1.3);
  add(root, mesh(new THREE.ConeGeometry(0.045, 0.28, 5), PALETTE.horn), -0.1, 1.18, 0.32).rotation.x = -0.8;
  add(root, mesh(new THREE.ConeGeometry(0.045, 0.28, 5), PALETTE.horn), 0.1, 1.18, 0.32).rotation.x = -0.8;
  add(root, mesh(new THREE.SphereGeometry(0.045, 6, 5), 0xffffff), -0.08, 1.02, 0.56);
  add(root, mesh(new THREE.SphereGeometry(0.045, 6, 5), 0xffffff), 0.08, 1.02, 0.56);
  const wingL = makeWing(1);
  const wingR = makeWing(-1);
  wingL.position.set(-0.18, 0.7, -0.02);
  wingR.position.set(0.18, 0.7, -0.02);
  wingL.scale.setScalar(0.7);
  wingR.scale.setScalar(0.7);
  root.add(wingL, wingR);
  for (let i = 0; i < 4; i++) {
    add(root, mesh(new THREE.SphereGeometry(0.08 - i * 0.012, 6, 5), color), 0, 0.5, -0.42 - i * 0.12);
  }
  return root;
}

export function createGulp() {
  const root = new THREE.Group();
  root.name = 'gulp';

  const body = add(root, mesh(new THREE.SphereGeometry(0.85, 12, 10), 0x6f8f3a), 0, 1.05, 0);
  body.scale.set(1.15, 0.95, 1.45);
  const belly = add(root, mesh(new THREE.SphereGeometry(0.62, 10, 8), 0xd8c878), 0, 0.82, 0.28);
  belly.scale.set(0.95, 0.75, 1.05);

  const neck = add(root, mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.55, 8), 0x6f8f3a), 0, 1.7, 0.55);
  neck.rotation.x = 0.55;
  const head = add(root, mesh(new THREE.SphereGeometry(0.48, 12, 10), 0x7ea044), 0, 2.05, 0.95);
  head.scale.set(1.05, 0.9, 1.15);
  const snout = add(root, mesh(new THREE.SphereGeometry(0.32, 10, 8), 0x8fb352), 0, 1.88, 1.38);
  snout.scale.set(1.05, 0.7, 1.15);
  const jaw = add(root, mesh(new THREE.SphereGeometry(0.26, 8, 6), 0xd8c878), 0, 1.68, 1.28);
  jaw.scale.set(1, 0.55, 1.1);
  add(root, mesh(new THREE.SphereGeometry(0.08, 8, 6), 0xffffff), -0.18, 2.18, 1.22);
  add(root, mesh(new THREE.SphereGeometry(0.08, 8, 6), 0xffffff), 0.18, 2.18, 1.22);
  add(root, mesh(new THREE.SphereGeometry(0.04, 6, 5), 0x1a1430), -0.18, 2.18, 1.28);
  add(root, mesh(new THREE.SphereGeometry(0.04, 6, 5), 0x1a1430), 0.18, 2.18, 1.28);

  [[-0.42, 0.42, 0.45], [0.42, 0.42, 0.45], [-0.48, 0.42, -0.5], [0.48, 0.42, -0.5]].forEach(([x, y, z]) => {
    add(root, mesh(new THREE.CapsuleGeometry(0.16, 0.42, 3, 6), 0x5d7a30), x, y, z);
    add(root, mesh(new THREE.SphereGeometry(0.18, 7, 5), 0xd8c878), x, 0.12, z + 0.08).scale.set(1.1, 0.5, 1.3);
  });

  const tail = add(root, mesh(new THREE.ConeGeometry(0.22, 1.1, 7), 0x6f8f3a), 0, 0.95, -1.15);
  tail.rotation.x = Math.PI / 2.2;

  root.userData = { body, head, jaw };
  return root;
}

export function createRipto() {
  const root = new THREE.Group();
  root.name = 'ripto';

  const body = add(root, mesh(new THREE.SphereGeometry(0.32, 10, 8), 0xe08a32), 0, 0.48, 0);
  body.scale.set(1.05, 0.95, 0.9);
  add(root, mesh(new THREE.SphereGeometry(0.22, 8, 6), 0xf0c070), 0, 0.4, 0.16).scale.set(0.9, 0.7, 0.7);

  const head = add(root, mesh(new THREE.SphereGeometry(0.28, 10, 8), 0xe89840), 0, 0.92, 0.06);
  head.scale.set(1.15, 0.95, 1);
  const snout = add(root, mesh(new THREE.SphereGeometry(0.16, 8, 6), 0xf0c070), 0, 0.82, 0.28);
  snout.scale.set(1.15, 0.7, 0.9);
  add(root, mesh(new THREE.SphereGeometry(0.07, 8, 6), 0xffffff), -0.12, 0.98, 0.22);
  add(root, mesh(new THREE.SphereGeometry(0.07, 8, 6), 0xffffff), 0.12, 0.98, 0.22);
  add(root, mesh(new THREE.SphereGeometry(0.035, 6, 5), 0x1a1430), -0.12, 0.98, 0.28);
  add(root, mesh(new THREE.SphereGeometry(0.035, 6, 5), 0x1a1430), 0.12, 0.98, 0.28);
  const browL = add(root, mesh(new THREE.BoxGeometry(0.12, 0.03, 0.04), 0x6a3010), -0.12, 1.08, 0.24);
  const browR = add(root, mesh(new THREE.BoxGeometry(0.12, 0.03, 0.04), 0x6a3010), 0.12, 1.08, 0.24);
  browL.rotation.z = 0.35;
  browR.rotation.z = -0.35;

  const cape = mesh(new THREE.SphereGeometry(0.38, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.72), 0x5a2d8a, {
    side: THREE.DoubleSide,
  });
  cape.position.set(0, 0.62, -0.12);
  cape.scale.set(1.05, 1.15, 0.85);
  cape.rotation.x = 0.35;
  root.add(cape);

  add(root, mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.18, 6), 0xe08a32), -0.28, 0.42, 0.08);
  add(root, mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.18, 6), 0xe08a32), 0.28, 0.42, 0.08);
  add(root, mesh(new THREE.SphereGeometry(0.08, 6, 5), 0xf0c070), -0.16, 0.12, 0.08);
  add(root, mesh(new THREE.SphereGeometry(0.08, 6, 5), 0xf0c070), 0.16, 0.12, 0.08);

  const scepter = new THREE.Group();
  scepter.position.set(0.38, 0.55, 0.12);
  add(scepter, mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.85, 6), 0xc9a24a), 0, 0.2, 0);
  add(scepter, mesh(new THREE.OctahedronGeometry(0.1, 0), 0x66e0ff, { emissive: 0x2288aa, emissiveIntensity: 0.45 }), 0, 0.68, 0);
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
  add(g, mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.2, 7), 0x8a5a32, bark), 0, 0.6, 0);
  const crown = add(g, mesh(new THREE.SphereGeometry(0.72, 9, 7), 0x3aaa4a, leaf), 0, 1.5, 0);
  crown.scale.set(1.05, 0.9, 1);
  add(g, mesh(new THREE.SphereGeometry(0.48, 8, 6), 0x4ec45a, leaf), 0.28, 1.78, 0.08);
  add(g, mesh(new THREE.SphereGeometry(0.4, 8, 6), 0x349644, leaf), -0.26, 1.7, -0.06);
  return g;
}

export function createFlower(color) {
  const g = new THREE.Group();
  add(g, mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 5), 0x2f8a3a), 0, 0.14, 0);
  add(g, mesh(new THREE.SphereGeometry(0.1, 6, 5), color), 0, 0.32, 0);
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
