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

  const body = add(root, mesh(new THREE.SphereGeometry(0.42, 10, 8), PALETTE.spyro), 0, 0.62, 0);
  body.scale.set(1.05, 0.9, 1.35);

  const belly = add(root, mesh(new THREE.SphereGeometry(0.28, 8, 6), PALETTE.belly), 0, 0.5, 0.12);
  belly.scale.set(0.9, 0.75, 1.05);

  const neck = add(root, mesh(new THREE.SphereGeometry(0.18, 8, 6), PALETTE.spyro), 0, 0.86, 0.28);

  const head = new THREE.Group();
  head.position.set(0, 1.02, 0.42);
  root.add(head);
  const skull = add(head, mesh(new THREE.SphereGeometry(0.28, 10, 8), PALETTE.spyro));
  skull.scale.set(1.05, 0.95, 1.1);
  const snout = add(head, mesh(new THREE.SphereGeometry(0.16, 8, 6), PALETTE.belly), 0, -0.06, 0.26);
  snout.scale.set(0.9, 0.7, 1.2);
  const jaw = add(head, mesh(new THREE.SphereGeometry(0.12, 8, 6), PALETTE.belly), 0, -0.16, 0.18);
  jaw.name = 'jaw';

  const eyeWhiteL = add(head, mesh(new THREE.SphereGeometry(0.07, 8, 6), 0xffffff), -0.11, 0.06, 0.2);
  const eyeWhiteR = add(head, mesh(new THREE.SphereGeometry(0.07, 8, 6), 0xffffff), 0.11, 0.06, 0.2);
  add(head, mesh(new THREE.SphereGeometry(0.035, 6, 5), 0x1a1430), -0.11, 0.06, 0.26);
  add(head, mesh(new THREE.SphereGeometry(0.035, 6, 5), 0x1a1430), 0.11, 0.06, 0.26);
  eyeWhiteL.scale.set(1, 1.15, 0.7);
  eyeWhiteR.scale.set(1, 1.15, 0.7);

  const hornL = add(head, mesh(new THREE.ConeGeometry(0.06, 0.34, 6), PALETTE.horn), -0.14, 0.26, -0.02);
  const hornR = add(head, mesh(new THREE.ConeGeometry(0.06, 0.34, 6), PALETTE.horn), 0.14, 0.26, -0.02);
  hornL.rotation.z = 0.45;
  hornR.rotation.z = -0.45;
  hornL.rotation.x = -0.4;
  hornR.rotation.x = -0.4;

  for (let i = 0; i < 3; i++) {
    const crest = add(head, mesh(new THREE.ConeGeometry(0.05, 0.18, 5), PALETTE.horn), 0, 0.24 - i * 0.02, -0.08 - i * 0.08);
    crest.rotation.x = -0.6;
  }

  const wingL = makeWing(1);
  const wingR = makeWing(-1);
  wingL.position.set(-0.22, 0.82, -0.02);
  wingR.position.set(0.22, 0.82, -0.02);
  wingL.scale.setScalar(1.35);
  wingR.scale.setScalar(1.35);
  root.add(wingL, wingR);

  const legs = [];
  const legPos = [
    [-0.18, 0.28, 0.22],
    [0.18, 0.28, 0.22],
    [-0.2, 0.28, -0.28],
    [0.2, 0.28, -0.28],
  ];
  legPos.forEach((p) => {
    const leg = new THREE.Group();
    leg.position.set(...p);
    add(leg, mesh(new THREE.CapsuleGeometry(0.07, 0.22, 3, 6), PALETTE.spyroDark), 0, -0.12, 0);
    add(leg, mesh(new THREE.SphereGeometry(0.08, 6, 5), PALETTE.belly), 0, -0.28, 0.03);
    root.add(leg);
    legs.push(leg);
  });

  const tail = new THREE.Group();
  tail.position.set(0, 0.58, -0.55);
  root.add(tail);
  const tailSegs = [];
  for (let i = 0; i < 5; i++) {
    const seg = add(tail, mesh(new THREE.SphereGeometry(0.12 - i * 0.015, 7, 6), i === 4 ? PALETTE.horn : PALETTE.spyro), 0, 0.02 * i, -0.16 * i);
    tailSegs.push(seg);
  }

  root.scale.setScalar(1.12);
  root.userData = { body, belly, head, jaw, wingL, wingR, legs, tail, tailSegs, hornL, hornR };
  return root;
}

function makeWing(side) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(side * 0.55, 0.18, side * 0.95, -0.05);
  shape.quadraticCurveTo(side * 0.7, -0.28, side * 0.2, -0.22);
  shape.quadraticCurveTo(side * 0.05, -0.1, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 6);
  const wing = mesh(geo, PALETTE.wing, { side: THREE.DoubleSide });
  wing.rotation.y = side * 0.2;
  g.add(wing);
  const bone = add(g, mesh(new THREE.CapsuleGeometry(0.03, 0.7, 2, 5), PALETTE.horn), side * 0.35, 0.02, 0);
  bone.rotation.z = side * 1.2;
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
  const body = add(root, mesh(new THREE.SphereGeometry(0.38, 9, 7), color), 0, 0.55, 0);
  body.scale.set(1, 0.9, 1.25);
  add(root, mesh(new THREE.SphereGeometry(0.24, 8, 6), color), 0, 0.92, 0.28);
  add(root, mesh(new THREE.ConeGeometry(0.05, 0.22, 5), PALETTE.horn), -0.1, 1.12, 0.22).rotation.z = 0.4;
  add(root, mesh(new THREE.ConeGeometry(0.05, 0.22, 5), PALETTE.horn), 0.1, 1.12, 0.22).rotation.z = -0.4;
  add(root, mesh(new THREE.SphereGeometry(0.05, 6, 5), 0xffffff), -0.08, 0.96, 0.46);
  add(root, mesh(new THREE.SphereGeometry(0.05, 6, 5), 0xffffff), 0.08, 0.96, 0.46);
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

export function createTree() {
  const g = new THREE.Group();
  add(g, mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.1, 6), 0x8a5a32), 0, 0.55, 0);
  add(g, mesh(new THREE.SphereGeometry(0.7, 8, 6), 0x3aaa4a), 0, 1.45, 0);
  add(g, mesh(new THREE.SphereGeometry(0.5, 7, 6), 0x4ec45a), 0.25, 1.7, 0.1);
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
