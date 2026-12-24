import * as THREE from 'three';
import {
  PALETTE,
  mesh,
  mat,
  createTree,
  createFlower,
  createPortal,
  createCrystalDragon,
  createPedestal,
  createBasket,
  createChest,
  createEgg,
  createThief,
  createBrazier,
  createGem,
  createZoe,
  createButterfly,
  createDragonNpc,
  createRipto,
  createGulp,
} from './models.js';
import { makeSkyMaterial, applyPs1Material } from './ps1.js';
import { makeTextures } from './textures.js';

export const GEM_COLORS = {
  red: { color: 0xff3b4a, value: 1 },
  green: { color: 0x3dff6a, value: 2 },
  blue: { color: 0x3aa0ff, value: 5 },
  yellow: { color: 0xffe14a, value: 10 },
  magenta: { color: 0xff4ad2, value: 25 },
};

function smoothstep(edge0, edge1, value) {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function insideRange(value, min, max, blend) {
  return smoothstep(min - blend, min, value) * (1 - smoothstep(max, max + blend, value));
}

export function streamCenterX(z) {
  return 2.15 + Math.sin(z * 0.09) * 0.42;
}

function streamCarve(x, z) {
  if (z < 25.2 || z > 55.2) return 0;
  const across = 1 - smoothstep(1.05, 2.45, Math.abs(x - streamCenterX(z)));
  const along = insideRange(z, 26.2, 54.4, 1.5);
  return -0.34 * across * along;
}

function rollingLand(x, z) {
  const pathClear = 1 - insideRange(x, -5.5, 6.5, 2.2) * insideRange(z, 12, 56, 2);
  const courtClear = 1 - insideRange(x, -16, 16, 2) * insideRange(z, -32, 14, 2);
  const mask = Math.min(pathClear, courtClear);
  return (Math.sin(x * 0.07) * Math.cos(z * 0.06) * 0.42 + Math.sin(x * 0.13 + z * 0.05) * 0.18) * mask;
}

function groundHeight(x, z) {
  // Arrival basin, with a carved stream channel and gentle outer rolls.
  let y = rollingLand(x, z);

  // Worn stone steps climbing toward the archway, with soft shoulders.
  const stepAlong = insideRange(z, 13.2, 24, 0.7);
  const stepAcross = 1 - smoothstep(6.4, 8.2, Math.abs(x));
  const stepT = Math.min(1, Math.max(0, (24 - z) / 10.8));
  y = Math.max(y, stepT * 2.25 * stepAlong * stepAcross);

  // Courtyard plateau with sloped edges, so walking the rim does not snap.
  const court = insideRange(z, -12, 13.2, 1.7) * insideRange(x, -14, 14, 1.7);
  y = Math.max(y, 2.25 * court);

  // Keep stairs.
  const stairAlong = insideRange(z, -20, -12, 0.6);
  const stairAcross = 1 - smoothstep(4.4, 5.6, Math.abs(x));
  const stairT = Math.min(1, Math.max(0, (-12 - z) / 8));
  y = Math.max(y, (2.25 + stairT * 2.4) * stairAlong * stairAcross);

  // Keep balcony.
  const balcony = insideRange(z, -28, -20, 0.8) * insideRange(x, -8, 8, 0.8);
  y = Math.max(y, 4.65 * balcony);

  // Ivy tower platforms, blended so the rim is a slope rather than a cliff.
  const td = Math.hypot(x - 26, z + 6);
  if (td < 4.2) {
    const high = 1 - smoothstep(1.2, 1.8, td);
    const mid = 1 - smoothstep(2.0, 2.7, td);
    const low = 1 - smoothstep(3.1, 4.2, td);
    y = Math.max(y, 2.1 * low, 4.2 * mid, 6.4 * high);
  }

  // Keep balcony for the glide alcove.
  const alcoveWalk = insideRange(z, -31, -26, 0.7) * insideRange(x, -6, 6, 0.7);
  y = Math.max(y, 4.65 * alcoveWalk);

  // Glide alcove island.
  const island = 1 - smoothstep(2.6, 4.0, Math.hypot(x + 2, z + 36));
  y = Math.max(y, 4.85 * island);

  // Preview chambers sit far east.
  if (x > 170) y = 0;
  else if (y < 0.55) y += streamCarve(x, z);
  return y;
}

function inBounds(x, z) {
  if (x > 170) return Math.abs(x - 200) < 18 && Math.abs(z) < 18;
  return Math.hypot(x, z * 0.85) < 62 && z < 58 && z > -52;
}

export function createWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);
  const textures = makeTextures();
  root.userData.textures = textures;

  const skyMat = makeSkyMaterial();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 16, 10), skyMat);
  scene.add(sky);

  const hemi = new THREE.HemisphereLight(0xffe0b4, 0x6a9a4e, 1.38);
  const sun = new THREE.DirectionalLight(0xffe4b0, 1.48);
  sun.position.set(18, 28, 12);
  scene.add(hemi, sun);
  scene.fog = new THREE.Fog(0xf0c4a8, 22, 96);

  addTerrain(root, textures);
  addStream(root, textures);
  addStepsAndArch(root, textures);
  addCourtyard(root, textures);
  addCastle(root, textures);
  addMoat(root, textures);
  addGardens(root, textures);
  addFrost(root, textures);
  addDistant(root, textures);
  addVillains(root, textures);
  addPreviewChambers(root);

  const gems = [];
  const baskets = [];
  const chests = [];
  const dragons = [];
  const portals = [];
  const braziers = [];
  const frostPatches = [];
  const butterflies = [];

  const addGem = (x, z, kind, yOff = 0.45) => {
    const spec = GEM_COLORS[kind];
    const gem = createGem(spec.color, spec.value >= 10 ? 1.15 : 1);
    const y = groundHeight(x, z) + yOff;
    gem.position.set(x, y, z);
    gem.userData = { kind, value: spec.value, taken: false, baseY: y };
    root.add(gem);
    gems.push(gem);
  };

  // Arrival and stream trail.
  const arrival = [
    [0, 50, 'red'], [1.4, 48, 'red'], [-1.3, 47, 'green'], [0.4, 45, 'red'],
    [2.2, 43, 'blue'], [-2, 42, 'red'], [0, 40, 'green'], [1.6, 38, 'red'],
    [-1.5, 36, 'yellow'], [0.2, 34, 'red'], [2, 32, 'green'], [-2.1, 30, 'blue'],
    [0, 28, 'red'], [1.2, 26, 'green'],
  ];
  arrival.forEach(([x, z, k]) => addGem(x, z, k));

  // Behind-start gems.
  addGem(0, 54.5, 'magenta');
  addGem(-3.2, 52, 'blue');
  addGem(3.4, 52.2, 'green');

  // Courtyard gems.
  [[-6, 8, 'red'], [6, 8, 'red'], [-8, 3, 'green'], [8, 3, 'blue'], [-4, -2, 'yellow'], [4, -2, 'green'], [0, -6, 'blue']].forEach(
    ([x, z, k]) => addGem(x, z, k, 0.5)
  );

  // Garden rings.
  [[-16, 10, 'green'], [-20, 4, 'blue'], [-14, -4, 'red'], [16, 10, 'green'], [20, 4, 'yellow'], [14, -4, 'red'],
    [-10, 18, 'red'], [10, 18, 'green'], [-18, 20, 'blue'], [18, 22, 'red'], [0, 16, 'yellow']].forEach(
    ([x, z, k]) => addGem(x, z, k)
  );

  // Outer wall gems.
  [[-22, -18, 'blue'], [22, -18, 'green'], [-8, -24, 'red'], [8, -24, 'yellow'], [0, -30, 'magenta'], [-26, -8, 'red'], [26, -10, 'blue']].forEach(
    ([x, z, k]) => addGem(x, z, k)
  );

  // Secret stash behind cracked wall — 50 gems.
  const stash = [
    [16.6, 2.2, 'yellow'], [17.4, 1.4, 'yellow'], [16.8, 3.0, 'magenta'], [17.8, 2.4, 'blue'],
  ];
  stash.forEach(([x, z, k]) => addGem(x, z, k, 0.55));

  // Tower gems.
  addGem(26, -6, 'yellow', 6.9);
  addGem(25.2, -5.2, 'blue', 4.7);
  addGem(27.1, -6.8, 'green', 2.6);

  // Glide alcove gems.
  addGem(-2, -36, 'magenta', 5.4);
  addGem(-1, -35.2, 'yellow', 5.4);
  addGem(-3.1, -36.6, 'blue', 5.4);

  // Baskets and chests.
  const basketSpots = [[-5, 36], [5, 33], [-9, 12], [9, 14], [-12, -8], [11, -10], [3, 20]];
  basketSpots.forEach(([x, z], i) => {
    const b = createBasket();
    b.position.set(x, groundHeight(x, z), z);
    b.userData = { broken: false, loot: i % 2 === 0 ? 'blue' : 'green' };
    root.add(b);
    baskets.push(b);
  });
  const chestSpots = [[-7, 4, false], [7, -1, true], [-20, -14, true]];
  chestSpots.forEach(([x, z, armored]) => {
    const c = createChest(armored);
    c.position.set(x, groundHeight(x, z), z);
    c.userData = { broken: false, armored, loot: armored ? 'magenta' : 'yellow' };
    root.add(c);
    chests.push(c);
  });

  // Dragons.
  const dragonDefs = [
    {
      name: 'Nestor',
      x: 0,
      z: 6.2,
      color: 0x6ad06a,
      line: 'Thank you for releasing me, Spyro. Ripto\'s frost has trapped the dragons. The Gem Vault waits in the courtyard — keep your horns sharp!',
    },
    {
      name: 'Delbin',
      x: 12.5,
      z: 16.5,
      color: 0x5ab0e0,
      line: 'Keep your horns on, Spyro. You have much to learn first. Charge the cracked courtyard wall if you hear gems humming behind stone.',
    },
    {
      name: 'Tomas',
      x: -18,
      z: -20,
      color: 0xe0a050,
      line: 'Hey, Spyro, press the jump button twice to glide. And, and don\'t be afraid.',
    },
  ];
  dragonDefs.forEach((d) => {
    const crystal = createCrystalDragon(d.color);
    const y = groundHeight(d.x, d.z);
    crystal.position.set(d.x, y, d.z);
    crystal.userData = { ...crystal.userData, ...d, freed: false, y };
    root.add(crystal);
    const pedestal = createPedestal();
    pedestal.position.set(d.x, y, d.z);
    pedestal.visible = false;
    root.add(pedestal);
    dragons.push({ crystal, pedestal, ...d, freed: false });
  });

  // Portals.
  const portalDefs = [
    { id: 'glimmer', name: 'Glimmer', x: -18, z: 6, skyColor: 0x66e0ff, locked: false, yaw: Math.PI / 2 },
    { id: 'idol', name: 'Idol Springs', x: 18, z: 6, skyColor: 0x7dff9a, locked: false, yaw: -Math.PI / 2 },
    { id: 'speedway', name: 'Ocean Speedway', x: -16, z: 24, skyColor: 0x4ab0ff, locked: false, yaw: 0.4 },
    { id: 'hurricos', name: 'Hurricos', x: -24, z: -16, skyColor: 0x88a0c8, locked: true, yaw: 0.8 },
    { id: 'colossus', name: 'Colossus', x: 24, z: -16, skyColor: 0xd0e8ff, locked: true, yaw: -0.8 },
    { id: 'sunny', name: 'Sunny Beach', x: 0, z: -34, skyColor: 0xffd27a, locked: true, yaw: Math.PI },
    { id: 'arena', name: "Ripto's Arena", x: 0, z: -26.5, skyColor: 0xc8e8ff, locked: true, yaw: Math.PI, y: 4.65 },
  ];
  portalDefs.forEach((p) => {
    const portal = createPortal(0xffe08a, p.skyColor, p.locked);
    const y = p.y ?? groundHeight(p.x, p.z);
    portal.position.set(p.x, y, p.z);
    portal.rotation.y = p.yaw;
    portal.userData = { ...portal.userData, ...p, y };
    root.add(portal);
    portals.push(portal);
    const sign = makeLabel(p.name, p.locked);
    sign.position.set(p.x, y + 3.15, p.z);
    root.add(sign);
    portal.userData.sign = sign;
  });

  // Braziers and frost patches.
  [[-4, 10], [4, 10], [-10, -6], [10, -6]].forEach(([x, z]) => {
    const b = createBrazier();
    b.position.set(x, groundHeight(x, z), z);
    b.userData.lit = false;
    root.add(b);
    braziers.push(b);
  });
  [[-20, -22], [20, -22], [0, -38], [-28, -4]].forEach(([x, z]) => {
    const patch = mesh(new THREE.CircleGeometry(2.2, 10), PALETTE.frost, { transparent: true, opacity: 0.7 });
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(x, groundHeight(x, z) + 0.04, z);
    patch.userData = { melted: false };
    root.add(patch);
    frostPatches.push(patch);
  });

  // Egg thief on ivy tower.
  const thief = createThief();
  thief.position.set(26, 6.4, -6);
  thief.userData = { caught: false, home: new THREE.Vector3(26, 6.4, -6), t: 0 };
  root.add(thief);

  const secretEgg = createEgg();
  secretEgg.position.set(-2, 5.3, -36);
  secretEgg.visible = true;
  secretEgg.userData = { taken: false, id: 'alcove' };
  root.add(secretEgg);

  const zoe = createZoe();
  zoe.visible = false;
  root.add(zoe);

  [[-3, 44], [4, 29], [-11, 8], [13, 2], [-6, -14]].forEach(([x, z], i) => {
    const fly = createButterfly(i % 2 ? 0x66aaff : 0xff88cc);
    fly.position.set(x, groundHeight(x, z) + 1.1, z);
    fly.userData = { ...fly.userData, taken: false, base: fly.position.clone(), t: i };
    root.add(fly);
    butterflies.push(fly);
  });

  // Cracked wall.
  const cracked = mesh(new THREE.BoxGeometry(0.5, 2.4, 3.2), 0xb7a48a);
  cracked.position.set(14.2, 2.25 + 1.2, 2.2);
  cracked.userData = { broken: false };
  root.add(cracked);
  const crackHint = mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), 0x6a5a48);
  crackHint.position.set(13.92, 3.3, 2.2);
  crackHint.rotation.z = 0.4;
  root.add(crackHint);

  const gemTotal = gems.reduce((s, g) => s + g.userData.value, 0)
    + baskets.reduce((s, b) => s + GEM_COLORS[b.userData.loot].value, 0)
    + chests.reduce((s, c) => s + GEM_COLORS[c.userData.loot].value, 0);

  scene.traverse((obj) => {
    if (!obj.isMesh) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((material) => {
      if (material && material.isMeshLambertMaterial && !material.userData.shader) {
        applyPs1Material(material, true);
      }
    });
  });

  return {
    root,
    sky,
    skyMat,
    gems,
    baskets,
    chests,
    dragons,
    portals,
    braziers,
    frostPatches,
    butterflies,
    thief,
    secretEgg,
    zoe,
    cracked,
    crackHint,
    gemTotal,
    groundHeight,
    inBounds,
    frostMeshes: root.userData.frostMeshes || [],
  };
}

function addTerrain(root, textures) {
  const geo = new THREE.PlaneGeometry(128, 120, 48, 44);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, groundHeight(pos.getX(i), pos.getZ(i)));
  }
  geo.computeVertexNormals();
  const land = mesh(geo, 0xffffff, { map: textures.grass, flatShading: false });
  root.add(land);

  const pathGeo = new THREE.PlaneGeometry(3.4, 28, 4, 18);
  pathGeo.rotateX(-Math.PI / 2);
  const pathPos = pathGeo.attributes.position;
  for (let i = 0; i < pathPos.count; i++) {
    const x = pathPos.getX(i) - 1.35;
    const z = pathPos.getZ(i) + 39;
    pathPos.setX(i, x);
    pathPos.setY(i, groundHeight(x, z) + 0.035);
    pathPos.setZ(i, z);
  }
  pathGeo.computeVertexNormals();
  root.add(mesh(pathGeo, 0xffffff, { map: textures.dirt, flatShading: false }));

  const courtTop = mesh(new THREE.CircleGeometry(12.2, 28), 0xffffff, { map: textures.path, flatShading: false });
  courtTop.rotation.x = -Math.PI / 2;
  courtTop.position.set(0, 2.28, 0.4);
  root.add(courtTop);
  for (let i = 0; i < 18; i++) {
    const tile = mesh(new THREE.BoxGeometry(1.5, 0.04, 1.5), i % 2 ? 0xcbb892 : 0xe0d0b0);
    const a = (i / 18) * Math.PI * 2;
    tile.position.set(Math.cos(a) * 7.5, 2.31, 0.4 + Math.sin(a) * 7.5);
    tile.rotation.y = a;
    root.add(tile);
  }
}

function addStream(root, textures) {
  const geo = new THREE.PlaneGeometry(3.1, 29, 10, 28);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i) + 40.2;
    const x = pos.getX(i) + streamCenterX(z);
    pos.setX(i, x);
    pos.setZ(i, z);
    pos.setY(i, groundHeight(x, z) + 0.1);
  }
  geo.computeVertexNormals();
  const water = mesh(geo, 0xffffff, {
    map: textures.water,
    transparent: true,
    opacity: 0.9,
    flatShading: false,
  });
  water.userData.water = true;
  root.add(water);
  root.userData.water = water;

  for (let i = 0; i < 14; i++) {
    const z = 52.5 - i * 2.05;
    const side = i % 2 ? 1 : -1;
    const x = streamCenterX(z) + side * (1.55 + (i % 3) * 0.12);
    const rock = mesh(new THREE.DodecahedronGeometry(0.26 + (i % 3) * 0.07, 0), 0xffffff, { map: textures.stone });
    rock.position.set(x, groundHeight(x, z) + 0.12, z);
    rock.scale.set(1.15, 0.62, 0.95);
    rock.rotation.set(0.2, i * 0.7, 0.1);
    root.add(rock);
  }
}

function addStepsAndArch(root, textures) {
  for (let i = 0; i < 9; i++) {
    const z = 23.4 - i * 1.15;
    const y = groundHeight(0, z) + 0.07;
    const step = mesh(new THREE.BoxGeometry(8.8 - i * 0.12, 0.2, 1.12), 0xffffff, { map: textures.stone });
    step.position.set(0, y, z);
    root.add(step);
  }
  [-4.7, 4.7].forEach((x) => {
    const wall = mesh(new THREE.BoxGeometry(0.38, 0.55, 10.4), 0xffffff, { map: textures.stone });
    wall.position.set(x, 1.35, 18.4);
    wall.rotation.x = -0.2;
    root.add(wall);
  });

  const leftBase = mesh(new THREE.BoxGeometry(1.5, 0.45, 1.5), 0xffffff, { map: textures.stone });
  const rightBase = mesh(new THREE.BoxGeometry(1.5, 0.45, 1.5), 0xffffff, { map: textures.stone });
  leftBase.position.set(-4.35, 2.48, 13.1);
  rightBase.position.set(4.35, 2.48, 13.1);
  root.add(leftBase, rightBase);

  const left = mesh(new THREE.CylinderGeometry(0.62, 0.78, 4.8, 8), 0xffffff, { map: textures.stone });
  const right = mesh(new THREE.CylinderGeometry(0.62, 0.78, 4.8, 8), 0xffffff, { map: textures.stone });
  left.position.set(-4.35, 4.7, 13.1);
  right.position.set(4.35, 4.7, 13.1);
  root.add(left, right);

  const top = mesh(new THREE.TorusGeometry(4.35, 0.48, 6, 12, Math.PI), 0xffffff, { map: textures.stone });
  top.position.set(0, 7.05, 13.1);
  root.add(top);
  const keystone = mesh(new THREE.BoxGeometry(0.7, 0.55, 0.7), 0xffffff, { map: textures.stone });
  keystone.position.set(0, 11.35, 13.1);
  root.add(keystone);

  for (let i = 0; i < 22; i++) {
    const side = i < 11 ? -1 : 1;
    const t = (i % 11) / 10;
    const ivy = mesh(new THREE.SphereGeometry(0.22 + (i % 3) * 0.04, 7, 5), 0xffffff, { map: textures.leaf });
    ivy.scale.set(1.15, 0.55, 0.7);
    ivy.position.set(side * (4.55 - t * 0.4), 3.3 + t * 3.4, 13.72);
    root.add(ivy);
  }
  for (let i = 0; i < 10; i++) {
    const hang = mesh(new THREE.ConeGeometry(0.16, 0.7 + (i % 3) * 0.18, 5), 0xffffff, { map: textures.leaf });
    hang.position.set(-3.6 + i * 0.8, 6.15 - (i % 2) * 0.25, 13.55);
    hang.rotation.x = Math.PI;
    root.add(hang);
  }
}

function addCourtyard(root, textures) {
  const vault = mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.7, 10), 0xffffff, { map: textures.stone });
  vault.position.set(0, 2.6, -1.5);
  root.add(vault);
  const vaultGem = mesh(new THREE.OctahedronGeometry(0.38, 0), 0xffe08a, { emissive: 0xaa8020, emissiveIntensity: 0.4 });
  vaultGem.position.set(0, 3.2, -1.5);
  root.add(vaultGem);
  root.userData.vaultGem = vaultGem;

  const fountain = mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.4, 12), 0xffffff, { map: textures.stone });
  fountain.position.set(-8.5, 2.45, 1);
  root.add(fountain);
  const pool = mesh(new THREE.CircleGeometry(1.3, 10), PALETTE.water, { transparent: true, opacity: 0.8 });
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(-8.5, 2.68, 1);
  root.add(pool);

  [[-10, 8], [10, 8], [-11, -6], [11, -6]].forEach(([x, z]) => {
    const pillar = mesh(new THREE.CylinderGeometry(0.4, 0.48, 2.6, 8), 0xffffff, { map: textures.stone });
    pillar.position.set(x, 3.55, z);
    root.add(pillar);
  });
}

function addBattlements(root, textures, x, y, z, radius, count) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const merlon = mesh(new THREE.BoxGeometry(0.42, 0.55, 0.42), 0xffffff, { map: textures.stone });
    merlon.position.set(x + Math.cos(a) * radius, y, z + Math.sin(a) * radius);
    merlon.rotation.y = -a;
    root.add(merlon);
  }
}

function addCastle(root, textures) {
  const keep = mesh(new THREE.CylinderGeometry(5.4, 6.1, 8.2, 8), 0xffffff, { map: textures.stone });
  keep.position.set(0, 6.3, -16.4);
  root.add(keep);
  const roof = mesh(new THREE.ConeGeometry(6.5, 2.8, 12), 0xffffff, { map: textures.roof });
  roof.position.set(0, 11.7, -16.4);
  root.add(roof);
  addBattlements(root, textures, 0, 10.55, -16.4, 5.55, 14);

  [[-1.8, 7.4], [1.8, 7.4], [-1.8, 5.2], [1.8, 5.2]].forEach(([x, y]) => {
    const windowMesh = mesh(new THREE.BoxGeometry(0.7, 1.05, 0.18), 0x3a2a48);
    windowMesh.position.set(x, y, -10.35);
    root.add(windowMesh);
    const glow = mesh(new THREE.BoxGeometry(0.5, 0.8, 0.08), 0xffd27a, { emissive: 0xaa7020, emissiveIntensity: 0.25 });
    glow.position.set(x, y, -10.28);
    root.add(glow);
  });

  [[-5.6, -14.2], [5.6, -14.2]].forEach(([x, z]) => {
    const turret = mesh(new THREE.CylinderGeometry(1.3, 1.5, 7.2, 8), 0xffffff, { map: textures.stone });
    turret.position.set(x, 5.8, z);
    root.add(turret);
    const cap = mesh(new THREE.ConeGeometry(1.7, 1.6, 8), 0xffffff, { map: textures.roof });
    cap.position.set(x, 10.1, z);
    root.add(cap);
    addBattlements(root, textures, x, 9.5, z, 1.4, 8);
  });
  const door = mesh(new THREE.BoxGeometry(2.2, 3.2, 0.3), 0x6a4a32);
  door.position.set(0, 3.9, -11.9);
  root.add(door);
  const doorArch = mesh(new THREE.TorusGeometry(1.15, 0.16, 8, 12, Math.PI), 0xffffff, { map: textures.stone });
  doorArch.position.set(0, 5.45, -11.85);
  doorArch.rotation.z = 0;
  root.add(doorArch);

  for (let i = 0; i < 6; i++) {
    const step = mesh(new THREE.BoxGeometry(5.2, 0.3, 1.1), 0xffffff, { map: textures.stone });
    step.position.set(0, 2.4 + i * 0.4, -12.4 - i * 1.15);
    root.add(step);
  }

  // Outer walls and towers.
  const wallN = mesh(new THREE.BoxGeometry(48, 3.2, 1.4), 0xffffff, { map: textures.stone });
  wallN.position.set(0, 1.6, -30);
  root.add(wallN);
  for (let i = 0; i < 16; i++) {
    const merlon = mesh(new THREE.BoxGeometry(0.7, 0.55, 0.7), 0xffffff, { map: textures.stone });
    merlon.position.set(-21 + i * 2.8, 3.45, -30);
    root.add(merlon);
  }
  [[-28, -8], [28, -8], [-26, 18], [26, 18]].forEach(([x, z]) => {
    const tower = mesh(new THREE.CylinderGeometry(2.1, 2.4, 6.5, 8), 0xffffff, { map: textures.stone });
    tower.position.set(x, 3.25, z);
    root.add(tower);
    const cap = mesh(new THREE.ConeGeometry(2.6, 1.8, 8), 0xffffff, { map: textures.roof });
    cap.position.set(x, 7.3, z);
    root.add(cap);
    addBattlements(root, textures, x, 6.7, z, 2.2, 8);
  });

  // Ivy tower climb.
  const ivyTower = mesh(new THREE.CylinderGeometry(1.5, 1.8, 7.2, 10), 0xffffff, { map: textures.stone });
  ivyTower.position.set(26, 3.6, -6);
  root.add(ivyTower);
  [[26, 2.1, -4.4], [27.4, 4.2, -6], [26, 6.4, -6]].forEach(([x, y, z], i) => {
    const ledge = mesh(new THREE.CylinderGeometry(1.3 - i * 0.1, 1.3 - i * 0.1, 0.28, 8), 0xffffff, { map: textures.stone });
    ledge.position.set(x, y, z);
    root.add(ledge);
  });
  for (let i = 0; i < 12; i++) {
    const ivy = mesh(new THREE.SphereGeometry(0.26, 6, 5), 0xffffff, { map: textures.leaf });
    ivy.position.set(24.6 + (i % 3) * 0.5, 1.2 + i * 0.5, -4.6);
    root.add(ivy);
  }

  // Glide alcove.
  const alcove = mesh(new THREE.CylinderGeometry(3.1, 3.3, 0.5, 8), PALETTE.stone);
  alcove.position.set(-2, 4.6, -36);
  root.add(alcove);
  const alcoveGemHint = mesh(new THREE.OctahedronGeometry(0.2, 0), 0xff4ad2, { emissive: 0xaa2080 });
  alcoveGemHint.position.set(-2, 5.8, -36);
  root.add(alcoveGemHint);

  const whirl = new THREE.Group();
  whirl.position.set(0, 5.1, -28.5);
  for (let i = 0; i < 10; i++) {
    const spark = mesh(new THREE.SphereGeometry(0.12, 5, 4), 0x9ad8ff, { transparent: true, opacity: 0.8, emissive: 0x66aaff });
    spark.position.set(Math.cos(i) * 0.7, i * 0.28, Math.sin(i) * 0.7);
    whirl.add(spark);
  }
  whirl.userData.whirl = true;
  root.add(whirl);
  root.userData.whirl = whirl;
}

function addMoat(root, textures) {
  const moat = mesh(new THREE.RingGeometry(11.5, 15.2, 40), 0xffffff, {
    map: textures.water,
    transparent: true,
    opacity: 0.86,
    side: THREE.DoubleSide,
    flatShading: false,
  });
  moat.rotation.x = -Math.PI / 2;
  moat.position.set(0, 0.08, -18.5);
  root.add(moat);

  const fall = mesh(new THREE.PlaneGeometry(2.2, 4.4, 1, 6), 0xffffff, {
    map: textures.water,
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide,
  });
  fall.position.set(0, 2.3, -22.2);
  root.add(fall);
  root.userData.waterfall = fall;
}

function addVillains(root, textures) {
  const gulp = createGulp(textures);
  const gulpX = -7.4;
  const gulpZ = -8.1;
  const gulpY = groundHeight(gulpX, gulpZ);
  gulp.position.set(gulpX, gulpY, gulpZ);
  gulp.rotation.y = 0.2;
  gulp.scale.setScalar(1.05);
  root.add(gulp);

  const ripto = createRipto(textures);
  const riptoX = -4.7;
  const riptoZ = -7.3;
  ripto.position.set(riptoX, groundHeight(riptoX, riptoZ), riptoZ);
  ripto.rotation.y = 0.35;
  ripto.scale.setScalar(1.35);
  root.add(ripto);

  gulp.userData.baseY = gulp.position.y;
  ripto.userData.baseY = ripto.position.y;
  root.userData.gulp = gulp;
  root.userData.ripto = ripto;
}

function addGardens(root, textures) {
  const spots = [
    [-12, 28], [12, 30], [-22, 12], [22, 14], [-14, -2], [15, 0], [-8, 20], [9, 22],
    [-30, 4], [30, 2], [-18, 32], [16, 34], [-6, -22], [7, -22],
  ];
  spots.forEach(([x, z], i) => {
    const tree = createTree(textures);
    tree.position.set(x, groundHeight(x, z), z);
    tree.scale.setScalar(0.9 + (i % 3) * 0.12);
    root.add(tree);
  });
  const flowerColors = [0xff6a9a, 0xffe14a, 0xff9a3c, 0xc48aff, 0xfff0a0];
  for (let i = 0; i < 36; i++) {
    const x = Math.sin(i * 2.1) * (10 + (i % 7) * 3);
    const z = 8 + Math.cos(i * 1.7) * 18;
    if (Math.abs(x) < 4 && z > 24) continue;
    const f = createFlower(flowerColors[i % flowerColors.length]);
    f.position.set(x, groundHeight(x, z), z);
    root.add(f);
  }
}

function addFrost(root, textures) {
  const frostMeshes = [];
  const rim = mesh(new THREE.RingGeometry(40, 62, 24), PALETTE.frost, { transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = 0.05;
  root.add(rim);
  frostMeshes.push(rim);

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const r = 44 + (i % 3) * 4;
    const ice = mesh(new THREE.ConeGeometry(0.35, 1.4 + (i % 4) * 0.3, 5), 0xe8f7ff, { transparent: true, opacity: 0.8 });
    ice.position.set(Math.cos(a) * r, 0.7, Math.sin(a) * r);
    root.add(ice);
    frostMeshes.push(ice);
  }
  for (let i = 0; i < 7; i++) {
    const icicle = mesh(new THREE.ConeGeometry(0.08, 0.55 + (i % 3) * 0.12, 5), 0xe8f7ff, { transparent: true, opacity: 0.82 });
    icicle.position.set(-3.2 + i * 1.05, 6.35, 13.35);
    icicle.rotation.x = Math.PI;
    root.add(icicle);
    frostMeshes.push(icicle);
  }
  root.userData.frostMeshes = frostMeshes;
  root.userData.textures = textures;
}

function addDistant(root, textures) {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const hill = mesh(new THREE.SphereGeometry(12 + (i % 3) * 3.5, 7, 5), i % 2 ? 0x8aafc4 : 0x9bb8a4);
    hill.position.set(Math.cos(a) * 96, -3.5, Math.sin(a) * 96);
    hill.scale.set(1.15, 0.32, 1);
    root.add(hill);
  }
  [
    [-38, 15.8, -58],
    [36, 17.4, -60],
    [4, 19.2, -66],
    [-54, 14.8, 8],
    [56, 16.2, 6],
    [-16, 21.2, -54],
  ].forEach(([x, y, z], i) => {
    const island = new THREE.Group();
    island.position.set(x, y, z);
    const rock = mesh(new THREE.SphereGeometry(3.6 + (i % 2) * 0.5, 9, 7), 0xffffff, { map: textures.stone });
    rock.scale.set(1.35, 0.55, 1.15);
    island.add(rock);
    const grass = mesh(new THREE.SphereGeometry(3.1, 9, 7), 0xffffff, { map: textures.grass });
    grass.position.y = 1.15;
    grass.scale.set(1.2, 0.28, 1.05);
    island.add(grass);
    const tip = mesh(new THREE.ConeGeometry(1.25, 3.1, 6), 0xffffff, { map: textures.stone });
    tip.position.y = -2.3;
    tip.rotation.x = Math.PI;
    island.add(tip);
    if (i % 2 === 0) {
      const tree = createTree(textures);
      tree.position.set(0.3, 1.35, 0.1);
      tree.scale.setScalar(0.7);
      island.add(tree);
    }
    root.add(island);
  });
  for (let i = 0; i < 8; i++) {
    const cloud = mesh(new THREE.SphereGeometry(3.8, 6, 4), 0xfff4ea, { transparent: true, opacity: 0.72 });
    cloud.position.set(-36 + i * 11, 17 + (i % 3) * 2.4, -48 - (i % 3) * 7);
    cloud.scale.set(1.9, 0.52, 1.05);
    root.add(cloud);
  }
}

function addPreviewChambers(root) {
  const chamber = mesh(new THREE.CircleGeometry(16, 16), 0x4ec8d8);
  chamber.rotation.x = -Math.PI / 2;
  chamber.position.set(200, 0.01, 0);
  root.add(chamber);
  const cave = mesh(new THREE.SphereGeometry(15, 12, 8), 0x7ad8ea, { side: THREE.BackSide });
  cave.position.set(200, 3, 0);
  root.add(cave);
  const caveLight = new THREE.PointLight(0xa8f0ff, 2.2, 28);
  caveLight.position.set(200, 6, 0);
  root.add(caveLight);
  for (let i = 0; i < 10; i++) {
    const crystal = mesh(new THREE.OctahedronGeometry(0.7, 0), 0x66e0ff, { emissive: 0x33ccee, emissiveIntensity: 0.7 });
    crystal.position.set(200 + Math.cos(i) * 6.2, 0.8, Math.sin(i) * 6.2);
    root.add(crystal);
  }
}

function makeLabel(text, locked) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = locked ? 'rgba(180, 220, 240, 0.85)' : 'rgba(255, 230, 150, 0.92)';
  ctx.fillRect(8, 8, 240, 48);
  ctx.fillStyle = '#2a1848';
  ctx.font = 'bold 22px Trebuchet MS';
  ctx.textAlign = 'center';
  ctx.fillText(locked ? `${text} ❄` : text, 128, 40);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  const matSprite = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(matSprite);
  sprite.scale.set(3.4, 0.85, 1);
  return sprite;
}

export function spawnLootGem(world, x, y, z, kind) {
  const spec = GEM_COLORS[kind];
  const gem = createGem(spec.color);
  gem.position.set(x, y + 0.5, z);
  gem.userData = { kind, value: spec.value, taken: false, baseY: y + 0.5 };
  world.root.add(gem);
  world.gems.push(gem);
  return gem;
}

export { groundHeight, inBounds };
