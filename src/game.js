import * as THREE from 'three';
import { createRenderer, Ps1Pipeline, setMaterialJitter, setSkyJitter, applyPs1Material } from './ps1.js';
import { Input } from './input.js';
import { GameAudio } from './audio.js';
import { createSpyro, createSparx, applySkin, PALETTE } from './models.js';
import { createWorld, spawnLootGem, GEM_COLORS } from './world.js';

const SAVE_KEY = 'summer-forest-slice1';

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ui = ui;
    this.renderer = createRenderer(canvas);
    this.pipeline = new Ps1Pipeline(this.renderer);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 250);
    this.input = new Input(canvas);
    this.audio = new GameAudio();
    this.clock = new THREE.Clock();
    this.mode = 'title';
    this.retro = true;
    this.legend = true;
    this.skins = { bigHead: false, flat: false, color: 'classic' };
    this.camYaw = 0;
    this.camPitch = 0.28;
    this.camDist = 5.3;
    this.portalCooldown = 0;
    this.dialogue = null;
    this.toast = null;
    this.toastTimer = 0;
    this.fps = 60;
    this.frames = 0;
    this.fpsTime = 0;
    this.errors = [];
    this.flight = null;
    this.previewReturn = null;
    this.zoeCooldown = 0;
    this.extraGems = 0;
    this.flameCooldown = 0;
    this.chargeTime = 0;
    this.hoverUsed = false;
    this.health = 3;
    this.invuln = 0;
    this.particles = [];

    window.addEventListener('error', (e) => this.errors.push(String(e.message || e.error)));
    window.addEventListener('unhandledrejection', (e) => this.errors.push(String(e.reason)));

    this.world = createWorld(this.scene);
    this.spyro = createSpyro();
    this.sparx = createSparx();
    this.scene.add(this.spyro, this.sparx);
    this.scene.traverse((obj) => {
      if (!obj.isMesh) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((material) => {
        if (material && material.isMeshLambertMaterial && !material.userData.shader) {
          applyPs1Material(material, true);
        }
      });
    });

    this.player = {
      pos: new THREE.Vector3(-1.5, this.world.groundHeight(-1.5, 46), 46),
      vel: new THREE.Vector3(),
      yaw: Math.PI,
      grounded: true,
      gliding: false,
      hovering: false,
      charging: false,
      flaming: false,
      radius: 0.45,
    };

    this.state = this.load() || {
      gems: 0,
      collected: [],
      dragons: [],
      eggs: 0,
      wallBroken: false,
      thiefCaught: false,
      eggTaken: false,
      saved: false,
    };

    this.applyLoadedState();
    this.buildUi();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.canvas.tabIndex = 0;
    this.canvas.focus();

    this.debug = {
      ready: false,
      get fps() { return window.__gameFps || 0; },
      get gems() { return window.__gameGems || 0; },
      get mode() { return window.__gameMode || 'boot'; },
      get errors() { return window.__gameErrors || []; },
      get dragons() { return window.__gameDragons || 0; },
    };
  }

  start() {
    this.pipeline.setRetro(this.retro);
    setMaterialJitter(this.scene, this.retro);
    setSkyJitter(this.world.skyMat, this.retro);
    this.renderer.domElement.addEventListener('click', () => this.audio.unlock());
    const loop = () => {
      requestAnimationFrame(loop);
      this.frame();
    };
    requestAnimationFrame(loop);
    this.debug.ready = true;
    window.__gameApi = {
      teleport: (x, z, yaw = this.player.yaw) => {
        this.player.pos.set(x, this.world.groundHeight(x, z), z);
        this.player.vel.set(0, 0, 0);
        this.player.yaw = yaw;
        this.camYaw = yaw + Math.PI;
      },
      chargeWall: () => {
        this.player.pos.set(13.7, 2.25, 2.2);
        this.player.charging = true;
        this.breakWall();
      },
      enterPortal: (id) => {
        const portal = this.world.portals.find((p) => p.userData.id === id);
        if (portal) this.enterPreview(portal.userData);
      },
    };
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.pipeline.setSize(w, h);
  }

  load() {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    } catch {
      return null;
    }
  }

  save() {
    const collected = this.world.gems.filter((g) => g.userData.taken).map((g, i) => i);
    const data = {
      gems: this.state.gems,
      collected,
      dragons: this.world.dragons.filter((d) => d.freed).map((d) => d.name),
      eggs: this.state.eggs,
      wallBroken: this.world.cracked.userData.broken,
      thiefCaught: this.world.thief.userData.caught,
      eggTaken: this.world.secretEgg.userData.taken,
      saved: true,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    this.state = { ...this.state, ...data };
  }

  applyLoadedState() {
    if (!this.state) return;
    if (this.state.wallBroken) this.breakWall(true);
    this.world.dragons.forEach((d) => {
      if (this.state.dragons?.includes(d.name)) this.freeDragon(d, true);
    });
    if (this.state.eggTaken) {
      this.world.secretEgg.visible = false;
      this.world.secretEgg.userData.taken = true;
    }
    if (this.state.thiefCaught) {
      this.world.thief.visible = false;
      this.world.thief.userData.caught = true;
    }
    this.updateFrost();
  }

  buildUi() {
    this.ui.innerHTML = `
      <div class="hud-gems" id="gems">0 / ${this.world.gemTotal}</div>
      <div class="hud-dragons" id="dragons">Dragons 0 / 3</div>
      <div class="hud-eggs" id="eggs">Eggs 0 / 2</div>
      <div class="hud-pad off" id="pad">Keyboard ready · plug in Xbox pad</div>
      <div class="hud-hint" id="hint">Walk to the ivy arch. Free Nestor in the courtyard!</div>
      <div class="hud-fps" id="fps">60 fps</div>
      <div class="legend" id="legend">
        <strong>Xbox</strong> · LS move · RS/LB/RB camera · A jump/glide · Y hover · B/RT charge · X/LT flame · LB+RB Sparx finder<br/>
        <strong>Keys</strong> · WASD move · Q/E or drag camera · Space jump/glide · R hover · Shift charge · F flame · Tab finder · H legend · M mute · T retro · Esc pause
      </div>
      <div class="overlay" id="title">
        <div class="panel">
          <h1>Summer Forest</h1>
          <p class="sub">Summer Forest rebuild · Year of the Dragon homeworld feel</p>
          <p>Spyro lands beside a gentle stream. Climb the worn stone steps, pass the ivy arch, and free the dragons trapped in emerald crystal. Ripto and Gulp wait by the keep. Plug in an Xbox controller, or play with keyboard and mouse.</p>
          <div class="menu-actions">
            <button class="ps1" id="startBtn">Start Adventure</button>
          </div>
        </div>
      </div>
      <div class="overlay hidden" id="pause">
        <div class="panel">
          <h2>Paused</h2>
          <p class="sub">Cheat Skins and cozy options</p>
          <div class="menu-actions">
            <button class="ps1" id="resumeBtn">Keep Playing</button>
            <button class="ps1" id="bigHeadBtn">Big Head Spyro</button>
            <button class="ps1" id="flatBtn">Flat Spyro</button>
            <button class="ps1" id="emeraldBtn">Emerald Spyro</button>
            <button class="ps1" id="goldBtn">Gold Spyro</button>
            <button class="ps1" id="classicBtn">Classic Spyro</button>
            <button class="ps1" id="retroBtn">PS1 Retro Flavor</button>
            <button class="ps1" id="muteBtn">Mute Music</button>
            <button class="ps1" id="flightBtn">Test Gem-Flight Home</button>
            <button class="ps1" id="resetBtn">Reset Slice</button>
          </div>
        </div>
      </div>
      <div class="dialogue hidden" id="dialogue"><div class="who" id="who"></div><div id="line"></div></div>
      <div class="toast hidden" id="toast"></div>
    `;

    const $ = (id) => this.ui.querySelector(`#${id}`);
    $('startBtn').onclick = () => this.beginPlay();
    $('resumeBtn').onclick = () => this.setMode('play');
    $('bigHeadBtn').onclick = () => this.toggleSkin('bigHead');
    $('flatBtn').onclick = () => this.toggleSkin('flat');
    $('emeraldBtn').onclick = () => this.setColor('emerald');
    $('goldBtn').onclick = () => this.setColor('gold');
    $('classicBtn').onclick = () => this.setColor('classic');
    $('retroBtn').onclick = () => this.toggleRetro();
    $('muteBtn').onclick = () => this.toggleMute();
    $('flightBtn').onclick = () => {
      this.setMode('play');
      this.startGemFlight('Summer Forest');
    };
    $('resetBtn').onclick = () => {
      localStorage.removeItem(SAVE_KEY);
      location.reload();
    };
    this.els = {
      gems: $('gems'),
      dragons: $('dragons'),
      eggs: $('eggs'),
      pad: $('pad'),
      hint: $('hint'),
      fps: $('fps'),
      legend: $('legend'),
      title: $('title'),
      pause: $('pause'),
      dialogue: $('dialogue'),
      who: $('who'),
      line: $('line'),
      toast: $('toast'),
    };
  }

  async beginPlay() {
    await this.audio.unlock();
    this.setMode('play');
    this.showToast('Summer Forest');
  }

  setMode(mode) {
    this.mode = mode;
    this.els.title.classList.toggle('hidden', mode !== 'title');
    this.els.pause.classList.toggle('hidden', mode !== 'pause');
  }

  toggleSkin(key) {
    this.skins[key] = !this.skins[key];
    this.applySkins();
  }

  setColor(color) {
    this.skins.color = color;
    this.applySkins();
  }

  applySkins() {
    applySkin(this.spyro, this.skins.color);
    const head = this.spyro.userData.head;
    head.scale.setScalar(this.skins.bigHead ? 1.85 : 1);
    const base = this.spyro.userData.baseScale || 1;
    this.spyro.scale.set(base, this.skins.flat ? 0.28 * base : base, base);
  }

  toggleRetro() {
    this.retro = !this.retro;
    this.pipeline.setRetro(this.retro);
    setMaterialJitter(this.scene, this.retro);
    setSkyJitter(this.world.skyMat, this.retro);
    this.showToast(this.retro ? 'PS1 flavor on' : 'PS1 flavor off');
  }

  toggleMute() {
    const muted = this.audio.toggleMute();
    this.showToast(muted ? 'Sound muted' : 'Sound on');
  }

  showToast(text) {
    this.els.toast.textContent = text;
    this.els.toast.classList.remove('hidden');
    this.toastTimer = 2.1;
  }

  showDialogue(who, line) {
    this.dialogue = { who, line };
    this.els.who.textContent = who;
    this.els.line.textContent = line;
    this.els.dialogue.classList.remove('hidden');
    this.mode = 'dialogue';
  }

  frame() {
    const frameStart = performance.now();
    const dt = Math.min(0.033, this.clock.getDelta());
    this.input.beginFrame();
    this.frames += 1;
    this.fpsTime += dt;
    if (this.fpsTime >= 0.4) {
      this.fps = this.frames / this.fpsTime;
      this.frames = 0;
      this.fpsTime = 0;
    }

    if (this.input.legendPressed()) {
      this.legend = !this.legend;
      this.els.legend.classList.toggle('hidden', !this.legend);
    }
    if (this.input.mutePressed()) this.toggleMute();
    if (this.input.retroPressed() && this.mode !== 'title') this.toggleRetro();

    if (this.mode === 'title') {
      if (this.input.confirmPressed()) this.beginPlay();
      this.updateAttract(dt);
    } else if (this.mode === 'dialogue') {
      if (this.input.confirmPressed() || this.input.pausePressed()) {
        this.els.dialogue.classList.add('hidden');
        this.dialogue = null;
        this.mode = 'play';
      }
      this.updateCamera(dt);
    } else if (this.mode === 'pause') {
      if (this.input.pausePressed() || this.input.confirmPressed()) this.setMode('play');
    } else if (this.mode === 'flight') {
      this.updateFlight(dt);
    } else if (this.mode === 'play') {
      if (this.input.pausePressed()) this.setMode('pause');
      this.updatePlay(dt);
    }

    try {
      this.updateWorldFx(dt);
      this.audio.update(dt, this.frostAmount());
      this.pipeline.render(this.scene, this.camera);
      this.syncHud();
    } catch (err) {
      this.errors.push(String(err && err.stack ? err.stack : err));
      this.pipeline.render(this.scene, this.camera);
    }
    this.input.endFrame();

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.els.toast.classList.add('hidden');
    }

    window.__gameFps = this.fps;
    window.__gameFrameMs = performance.now() - frameStart;
    window.__gameGems = this.state.gems;
    window.__gameMode = this.mode;
    window.__gameErrors = this.errors;
    window.__gameDragons = this.world.dragons.filter((d) => d.freed).length;
  }

  updateAttract(dt) {
    const t = this.clock.elapsedTime;
    this.spyro.position.set(-1.5, 0.1, 46);
    this.spyro.rotation.y = Math.PI + Math.sin(t * 0.4) * 0.2;
    this.camera.position.set(Math.sin(t * 0.15) * 10, 5.5, 54);
    this.camera.lookAt(0, 2.2, 20);
    this.sparx.position.set(-0.9, 1.3, 46.4);
  }

  updatePlay(dt) {
    this.portalCooldown = Math.max(0, this.portalCooldown - dt);
    this.invuln = Math.max(0, this.invuln - dt);
    this.flameCooldown = Math.max(0, this.flameCooldown - dt);
    this.updatePlayer(dt);
    this.updateSparx(dt);
    this.updateCamera(dt);
    this.collectGems(dt);
    this.checkDragons();
    this.checkZoe();
    this.checkPortals();
    this.checkSecrets();
    this.checkHazards(dt);
    this.checkButterflies();
    this.animateSpyro(dt);
  }

  updatePlayer(dt) {
    const p = this.player;
    const move = this.input.moveVector();
    const look = this.input.gemFinderDown() ? { x: 0, y: 0 } : this.input.lookVector();
    this.camYaw -= look.x * 2.4 * dt;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + look.y * 1.6 * dt, 0.08, 0.9);
    if (this.input.recenterPressed()) this.camYaw = p.yaw + Math.PI;

    const camForward = new THREE.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    const camRight = new THREE.Vector3(-camForward.z, 0, camForward.x);
    const wish = new THREE.Vector3();
    wish.addScaledVector(camRight, move.x);
    wish.addScaledVector(camForward, -move.y);
    if (wish.lengthSq() > 0.001) wish.normalize();

    const charging = this.input.chargeDown() && p.grounded;
    p.charging = charging;
    if (charging) {
      this.chargeTime += dt;
      if (this.chargeTime < 0.05) this.audio.charge();
    } else this.chargeTime = 0;

    p.flaming = this.input.flameDown();
    if (p.flaming && this.flameCooldown <= 0) {
      this.audio.flame();
      this.flameCooldown = 0.16;
      this.spawnFlame();
      this.applyFlame();
    }

    const speed = charging ? 13.5 : p.gliding || p.hovering ? 8.2 : 6.4;
    if (wish.lengthSq() > 0) {
      p.yaw = Math.atan2(wish.x, wish.z);
      p.vel.x = THREE.MathUtils.damp(p.vel.x, wish.x * speed, 10, dt);
      p.vel.z = THREE.MathUtils.damp(p.vel.z, wish.z * speed, 10, dt);
    } else if (charging) {
      p.vel.x = Math.sin(p.yaw) * speed;
      p.vel.z = Math.cos(p.yaw) * speed;
    } else {
      p.vel.x = THREE.MathUtils.damp(p.vel.x, 0, 12, dt);
      p.vel.z = THREE.MathUtils.damp(p.vel.z, 0, 12, dt);
    }

    if (this.input.jumpPressed()) {
      if (p.grounded) {
        p.vel.y = 8.6;
        p.grounded = false;
        p.gliding = false;
        this.hoverUsed = false;
        this.audio.jump();
      } else if (!p.gliding && p.vel.y < 4) {
        p.gliding = true;
        this.audio.flap();
      }
    }

    if (this.input.hoverPressed() && (p.gliding || (!p.grounded && !this.hoverUsed))) {
      p.hovering = true;
      p.gliding = false;
      this.hoverUsed = true;
      p.vel.y = 5.4;
      this.audio.hover();
    }

    const gravity = p.hovering ? 6 : p.gliding ? 3.4 : 22;
    p.vel.y -= gravity * dt;
    if (p.gliding) p.vel.y = Math.max(p.vel.y, -2.4);
    if (p.hovering) {
      p.vel.y = Math.max(p.vel.y, -1.2);
      if (p.vel.y < 0.2 && p.pos.y < this.world.groundHeight(p.pos.x, p.pos.z) + 1.4) p.hovering = false;
    }

    const prevX = p.pos.x;
    const prevZ = p.pos.z;
    p.pos.x += p.vel.x * dt;
    p.pos.z += p.vel.z * dt;
    p.pos.y += p.vel.y * dt;

    if (!this.world.inBounds(p.pos.x, p.pos.z)) {
      p.pos.x = prevX;
      p.pos.z = prevZ;
      p.vel.x *= -0.2;
      p.vel.z *= -0.2;
    }

    this.resolveWalls();

    const ground = this.world.groundHeight(p.pos.x, p.pos.z);
    const rise = ground - p.pos.y;
    const drop = p.pos.y - ground;
    if (p.grounded && p.vel.y <= 0.05) {
      if (rise > 0.62) {
        p.pos.x = prevX;
        p.pos.z = prevZ;
        p.vel.x = 0;
        p.vel.z = 0;
        p.pos.y = this.world.groundHeight(p.pos.x, p.pos.z);
      } else if (drop > 0.72) {
        p.grounded = false;
      } else {
        p.pos.y = ground;
        p.vel.y = 0;
        p.grounded = true;
        p.gliding = false;
        p.hovering = false;
      }
    } else if (p.pos.y <= ground) {
      p.pos.y = ground;
      p.vel.y = 0;
      p.grounded = true;
      p.gliding = false;
      p.hovering = false;
    } else {
      p.grounded = false;
    }

    if (p.pos.y < -4) {
      p.pos.set(-1.5, 0.2, 46);
      p.vel.set(0, 0, 0);
    }

    this.spyro.position.copy(p.pos);
    this.spyro.rotation.y = p.yaw;
  }

  resolveWalls() {
    const p = this.player;
    // Courtyard cracked wall blocks until charged.
    if (!this.world.cracked.userData.broken) {
      if (p.pos.x > 13.6 && p.pos.x < 15.2 && Math.abs(p.pos.z - 2.2) < 1.8 && p.pos.y < 4.6) {
        if (p.charging) this.breakWall();
        else p.pos.x = 13.55;
      }
    }
    // Keep body.
    if (Math.abs(p.pos.x) < 6.2 && p.pos.z < -12.2 && p.pos.z > -20.2 && p.pos.y < 8) {
      if (p.pos.z > -16) p.pos.z = -12.15;
    }
  }

  updateSparx(dt) {
    const p = this.player;
    const t = this.clock.elapsedTime;
    const finder = this.input.gemFinderDown();
    let target = new THREE.Vector3(
      p.pos.x - Math.sin(p.yaw) * 0.9,
      p.pos.y + 1.25 + Math.sin(t * 6) * 0.08,
      p.pos.z - Math.cos(p.yaw) * 0.9
    );
    if (finder) {
      const gem = this.nearestGem();
      if (gem) {
        const dir = gem.position.clone().sub(p.pos).setY(0).normalize();
        target = p.pos.clone().add(dir.multiplyScalar(1.6));
        target.y = p.pos.y + 1.35;
        this.els.hint.textContent = 'Sparx points to the nearest gem!';
      }
    }
    this.sparx.position.lerp(target, 1 - Math.pow(0.0008, dt));
    this.sparx.lookAt(p.pos.x, p.pos.y + 1, p.pos.z);
    this.sparx.userData.wingL.rotation.z = Math.sin(t * 28) * 0.6;
    this.sparx.userData.wingR.rotation.z = -Math.sin(t * 28) * 0.6;
    const colors = [0x66ff66, 0x66aaff, 0xffe08a, 0xffe08a];
    const c = colors[this.health] || 0xffe08a;
    this.sparx.userData.body.material.color.setHex(c);
    this.sparx.userData.glow.color.setHex(c);
  }

  updateCamera(dt) {
    const p = this.player;
    if (this.mode === 'play' && this.input.moveVector().x === 0 && this.input.moveVector().y === 0 && Math.abs(this.input.lookVector().x) < 0.05) {
      // gentle recenter while idle
    }
    const moving = this.input.moveVector();
    if (Math.hypot(moving.x, moving.y) > 0.2 && Math.abs(this.input.lookVector().x) < 0.05) {
      const desired = p.yaw + Math.PI;
      let diff = desired - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * Math.min(1, dt * 1.6);
    }
    const dist = this.camDist;
    const cx = p.pos.x + Math.sin(this.camYaw) * dist;
    const cz = p.pos.z + Math.cos(this.camYaw) * dist;
    let cy = p.pos.y + 2.1 + this.camPitch * 3.2;
    cy = Math.max(cy, this.world.groundHeight(cx, cz) + 1.5);
    this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), 1 - Math.pow(0.0002, dt));
    this.camera.lookAt(p.pos.x, p.pos.y + 1.15, p.pos.z);
  }

  animateSpyro(dt) {
    const u = this.spyro.userData;
    const t = this.clock.elapsedTime;
    const p = this.player;
    const speed = Math.hypot(p.vel.x, p.vel.z);
    u.legs.forEach((leg, i) => {
      leg.rotation.x = p.grounded ? Math.sin(t * 12 + i) * Math.min(0.7, speed * 0.12) : 0.3;
    });
    u.tail.rotation.y = Math.sin(t * 3) * 0.25;
    u.head.rotation.x = p.charging ? 0.45 : p.flaming ? -0.15 : Math.sin(t * 2) * 0.04;
    u.jaw.position.y = p.flaming ? -0.22 : -0.16;
    if (p.gliding || p.hovering) {
      u.wingL.rotation.z = 0.9 + Math.sin(t * 10) * 0.25;
      u.wingR.rotation.z = -0.9 - Math.sin(t * 10) * 0.25;
      if (Math.sin(t * 10) > 0.95) this.audio.flap();
    } else {
      u.wingL.rotation.z = 0.25 + Math.sin(t * 3) * 0.05;
      u.wingR.rotation.z = -0.25 - Math.sin(t * 3) * 0.05;
    }
    this.spyro.position.y = p.pos.y + (p.grounded ? Math.abs(Math.sin(t * 12)) * Math.min(0.06, speed * 0.01) : 0);
  }

  collectGems(dt) {
    const p = this.player;
    this.world.gems.forEach((gem) => {
      if (gem.userData.taken) return;
      gem.rotation.y += dt * 2.4;
      gem.position.y = gem.userData.baseY + Math.sin(this.clock.elapsedTime * 3 + gem.position.x) * 0.08;
      const d = gem.position.distanceTo(p.pos.clone().setY(p.pos.y + 0.6));
      if (d < 2.4) {
        gem.position.lerp(this.sparx.position, 1 - Math.pow(0.0001, dt));
      }
      if (d < 0.85 || gem.position.distanceTo(this.sparx.position) < 0.45) {
        gem.userData.taken = true;
        gem.visible = false;
        this.state.gems += gem.userData.value;
        this.audio.gem(gem.userData.value);
      }
    });
  }

  nearestGem() {
    let best = null;
    let bestD = Infinity;
    this.world.gems.forEach((g) => {
      if (g.userData.taken) return;
      const d = g.position.distanceTo(this.player.pos);
      if (d < bestD) {
        bestD = d;
        best = g;
      }
    });
    return best;
  }

  checkDragons() {
    this.world.dragons.forEach((d) => {
      if (d.freed) return;
      d.crystal.rotation.y = Math.sin(this.clock.elapsedTime * 1.4) * 0.08;
      d.crystal.userData.crystal.rotation.y += 0.01;
      if (d.crystal.position.distanceTo(this.player.pos) < 2.1) this.freeDragon(d);
    });
  }

  freeDragon(d, silent = false) {
    if (d.freed) return;
    d.freed = true;
    d.crystal.userData.crystal.visible = false;
    d.crystal.userData.glow.intensity = 0.2;
    d.crystal.userData.dragon.position.set(1.15, 0, 0.2);
    d.crystal.userData.dragon.rotation.y = -0.6;
    d.pedestal.visible = true;
    d.pedestal.position.copy(d.crystal.position);
    this.world.zoe.visible = true;
    this.world.zoe.position.copy(d.crystal.position).add(new THREE.Vector3(0.8, 0.2, 0.4));
    this.updateFrost();
    if (!silent) {
      this.audio.shatter();
      this.showToast(`${d.name} is free!`);
      this.showDialogue(d.name, d.line);
      this.save();
    }
  }

  checkZoe() {
    if (!this.world.zoe.visible) return;
    const t = this.clock.elapsedTime;
    this.world.zoe.position.y = this.world.zoe.position.y + Math.sin(t * 4) * 0.002;
    this.world.zoe.userData.wingL.rotation.z = Math.sin(t * 16) * 0.5;
    this.world.zoe.userData.wingR.rotation.z = -Math.sin(t * 16) * 0.5;
    this.zoeCooldown = Math.max(0, this.zoeCooldown - 0.016);
    if (this.zoeCooldown <= 0 && this.world.zoe.position.distanceTo(this.player.pos) < 1.6) {
      this.save();
      this.audio.zoe();
      this.showToast('Progress Saved!');
      this.zoeCooldown = 3.5;
    }
  }

  checkPortals() {
    if (this.portalCooldown > 0) return;
    if (this.previewReturn) {
      if (this.player.pos.distanceTo(this.previewReturn) < 2.2) {
        this.previewReturn = null;
        this.player.pos.set(0, 2.25, 4);
        this.startGemFlight('Summer Forest');
      }
      return;
    }
    this.world.portals.forEach((portal) => {
      const d = portal.position.distanceTo(this.player.pos);
      if (d < 4 && !portal.userData.locked) {
        this.els.hint.textContent = `${portal.userData.name} shimmers ahead. Walk in to visit!`;
      }
      if (d < 1.5) {
        if (portal.userData.locked) {
          this.els.hint.textContent = `${portal.userData.name} is sealed in Ripto's frost.`;
          return;
        }
        this.enterPreview(portal.userData);
      }
    });
  }

  enterPreview(portal) {
    this.audio.portal();
    this.portalCooldown = 1.2;
    this.player.pos.set(200, 0, 8);
    this.player.vel.set(0, 0, 0);
    this.player.yaw = Math.PI;
    this.camYaw = 0;
    this.previewReturn = new THREE.Vector3(200, 0, -8);
    this.showToast(portal.name);
    this.els.hint.textContent = 'A little preview chamber! Walk to the glowing return ring to fly home.';
    if (!this.previewRing) {
      this.previewRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.1, 0.12, 8, 16),
        (() => {
          const material = new THREE.MeshLambertMaterial({ color: 0xffe08a, emissive: 0xaa8020, flatShading: true });
          applyPs1Material(material, this.retro);
          return material;
        })()
      );
      this.previewRing.rotation.x = Math.PI / 2;
      this.scene.add(this.previewRing);
    }
    this.previewRing.position.set(200, 0.3, -8);
    this.previewRing.visible = true;
    // sprinkle a few preview gems once
    if (!this.previewGems) {
      this.previewGems = true;
      [['red', 198, 2], ['green', 202, 1], ['blue', 200, 0], ['yellow', 197, -2]].forEach(([k, x, z]) => {
        spawnLootGem(this.world, x, 0, z, k);
        this.extraGems += GEM_COLORS[k].value;
      });
    }
  }

  checkSecrets() {
    const p = this.player;
    this.world.baskets.forEach((b) => {
      if (b.userData.broken) return;
      if (b.position.distanceTo(p.pos) < 1.2 && (p.charging || p.flaming)) this.breakContainer(b);
    });
    this.world.chests.forEach((c) => {
      if (c.userData.broken) return;
      if (c.position.distanceTo(p.pos) < 1.3 && (p.charging || (!c.userData.armored && p.flaming))) this.breakContainer(c);
    });
    this.world.braziers.forEach((b) => {
      if (!b.userData.lit && p.flaming && b.position.distanceTo(p.pos) < 2.2) {
        b.userData.lit = true;
        b.userData.flame.visible = true;
        this.audio.flame();
      }
    });
    this.world.frostPatches.forEach((f) => {
      if (!f.userData.melted && p.flaming && f.position.distanceTo(p.pos) < 2.6) {
        f.userData.melted = true;
        f.visible = false;
        this.audio.flame();
      }
    });

    const thief = this.world.thief;
    if (!thief.userData.caught) {
      thief.userData.t += 0.016;
      const dist = thief.position.distanceTo(p.pos);
      if (dist < 8) {
        const away = thief.position.clone().sub(p.pos).setY(0).normalize();
        thief.position.addScaledVector(away, dtSafe(0.045));
        thief.position.x = THREE.MathUtils.clamp(thief.position.x, 23, 30);
        thief.position.z = THREE.MathUtils.clamp(thief.position.z, -10, -3);
        thief.position.y = 6.4;
        if (Math.sin(thief.userData.t * 8) > 0.97) this.showToast('Nah-nah-nah!');
      }
      if (dist < 1.3 && p.charging) {
        thief.userData.caught = true;
        thief.visible = false;
        this.state.eggs += 1;
        this.audio.egg();
        this.showToast('Dragon Egg!');
        this.showDialogue('Spyro', 'Gotcha! That egg is coming home with us.');
      }
    }

    if (!this.world.secretEgg.userData.taken && this.world.secretEgg.position.distanceTo(p.pos) < 1.4) {
      this.world.secretEgg.userData.taken = true;
      this.world.secretEgg.visible = false;
      this.state.eggs += 1;
      this.audio.egg();
      this.showToast('Secret Dragon Egg!');
    }
  }

  breakContainer(obj) {
    obj.userData.broken = true;
    obj.visible = false;
    spawnLootGem(this.world, obj.position.x, obj.position.y, obj.position.z, obj.userData.loot);
    this.audio.wall();
  }

  breakWall(silent = false) {
    this.world.cracked.userData.broken = true;
    this.world.cracked.visible = false;
    this.world.crackHint.visible = false;
    if (!silent) {
      this.audio.wall();
      this.showToast('Secret stash!');
      this.els.hint.textContent = 'The cracked wall hid a gem stash!';
    }
  }

  checkHazards(dt) {
    if (this.invuln > 0) return;
    this.world.frostPatches.forEach((f) => {
      if (!f.userData.melted && f.position.distanceTo(this.player.pos) < 1.8) {
        this.health = Math.max(0, this.health - 1);
        this.invuln = 1.4;
        this.audio.hurt();
        if (this.health <= 0) {
          this.health = 3;
          this.player.pos.set(0, 0.2, 46);
        }
      }
    });
  }

  checkButterflies() {
    this.world.butterflies.forEach((b) => {
      if (b.userData.taken) return;
      b.userData.t += 0.03;
      b.position.y = b.userData.base.y + Math.sin(b.userData.t) * 0.2;
      b.userData.w1.rotation.z = Math.sin(b.userData.t * 8) * 0.6;
      b.userData.w2.rotation.z = -Math.sin(b.userData.t * 8) * 0.6;
      if (b.position.distanceTo(this.player.pos) < 1.3) {
        b.userData.taken = true;
        b.visible = false;
        this.health = Math.min(3, this.health + 1);
        this.audio.zoe();
      }
    });
  }

  applyFlame() {
    // handled in secrets/hazards via flaming flag
  }

  spawnFlame() {
    const p = this.player;
    for (let i = 0; i < 5; i++) {
      const fire = new THREE.Mesh(
        new THREE.SphereGeometry(0.12 + Math.random() * 0.1, 5, 4),
        (() => {
          const material = new THREE.MeshLambertMaterial({ color: i % 2 ? 0xffcc55 : 0xff6622, emissive: 0xff4400, flatShading: true });
          applyPs1Material(material, this.retro);
          return material;
        })()
      );
      fire.position.set(
        p.pos.x + Math.sin(p.yaw) * (0.8 + i * 0.28) + (Math.random() - 0.5) * 0.3,
        p.pos.y + 0.9 + Math.random() * 0.2,
        p.pos.z + Math.cos(p.yaw) * (0.8 + i * 0.28) + (Math.random() - 0.5) * 0.3
      );
      fire.userData.life = 0.28;
      this.scene.add(fire);
      this.particles.push(fire);
    }
  }

  startGemFlight(from) {
    this.mode = 'flight';
    this.flight = {
      t: 0,
      from,
      gems: [],
      spawned: false,
    };
    this.world.root.visible = false;
    this.audio.portal();
    if (this.previewRing) this.previewRing.visible = false;
  }

  updateFlight(dt) {
    const f = this.flight;
    f.t += dt;
    const sky = this.world.skyMat;
    sky.uniforms.uWarm.value = 0.75 + this.frostAmount() * -0.2;
    this.spyro.position.set(Math.sin(f.t * 0.7) * 2.4, 10 + Math.sin(f.t * 1.4) * 0.5, -f.t * 5);
    this.spyro.rotation.y = 0;
    this.spyro.userData.wingL.rotation.z = 0.95 + Math.sin(f.t * 8) * 0.3;
    this.spyro.userData.wingR.rotation.z = -0.95 - Math.sin(f.t * 8) * 0.3;
    this.camera.position.set(this.spyro.position.x + 1.4, this.spyro.position.y + 1.8, this.spyro.position.z + 6.5);
    this.camera.lookAt(this.spyro.position.x, this.spyro.position.y + 0.2, this.spyro.position.z - 3);
    this.sparx.position.copy(this.spyro.position).add(new THREE.Vector3(0.6, 0.8, 0.6));

    if (!f.spawned && f.t > 0.4) {
      f.spawned = true;
      const colors = [0xff3b4a, 0x3dff6a, 0x3aa0ff, 0xffe14a, 0xff4ad2];
      const count = Math.min(28, 8 + Math.floor(this.state.gems / 8));
      for (let i = 0; i < count; i++) {
        const gem = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.16, 0),
          (() => {
            const material = new THREE.MeshLambertMaterial({ color: colors[i % colors.length], emissive: colors[i % colors.length], flatShading: true });
            applyPs1Material(material, this.retro);
            return material;
          })()
        );
        gem.position.copy(this.spyro.position);
        gem.userData.vel = new THREE.Vector3((Math.random() - 0.5) * 8, 2 + Math.random() * 4, (Math.random() - 0.5) * 8);
        this.scene.add(gem);
        f.gems.push(gem);
        setTimeout(() => this.audio.gem(1 + (i % 5)), i * 40);
      }
    }

    f.gems.forEach((gem, i) => {
      if (f.t < 2.2) {
        gem.position.addScaledVector(gem.userData.vel, dt);
        gem.userData.vel.y -= 3 * dt;
      } else {
        const target = this.spyro.position.clone().add(new THREE.Vector3(0, -1.2, 1.5));
        gem.position.lerp(target, dt * 1.6);
        gem.position.x += Math.sin(f.t * 4 + i) * 0.04;
      }
      gem.rotation.y += dt * 4;
    });

    this.els.hint.textContent = 'Gems spiral home to the vault...';
    if (f.t > 5.2) {
      f.gems.forEach((g) => this.scene.remove(g));
      this.world.root.visible = true;
      this.flight = null;
      this.player.pos.set(0, 2.25, 3.5);
      this.player.vel.set(0, 0, 0);
      this.camYaw = Math.PI;
      this.portalCooldown = 1.5;
      this.mode = 'play';
      this.showToast('Welcome home!');
      this.els.hint.textContent = 'Welcome back to Summer Forest!';
      this.save();
    }
  }

  updateWorldFx(dt) {
    const t = this.clock.elapsedTime;
    if (this.world.root.userData.water) {
      this.world.root.userData.water.position.y = Math.sin(t * 1.5) * 0.025;
    }
    if (this.world.root.userData.vaultGem) {
      this.world.root.userData.vaultGem.rotation.y += dt * 1.5;
    }
    if (this.world.root.userData.ripto) {
      const ripto = this.world.root.userData.ripto;
      ripto.position.y = ripto.userData.baseY + Math.sin(t * 2.2) * 0.03;
      ripto.rotation.y = 0.35 + Math.sin(t * 0.8) * 0.1;
      if (ripto.userData.scepter) ripto.userData.scepter.rotation.z = Math.sin(t * 1.6) * 0.1;
      if (ripto.userData.cape) ripto.userData.cape.rotation.x = 0.32 + Math.sin(t * 1.3) * 0.05;
    }
    if (this.world.root.userData.gulp) {
      const gulp = this.world.root.userData.gulp;
      gulp.position.y = gulp.userData.baseY + Math.sin(t * 1.4) * 0.03;
      if (gulp.userData.jaw) gulp.userData.jaw.rotation.x = 0.08 + Math.sin(t * 2.4) * 0.1;
    }
    if (this.world.root.userData.waterfall) {
      this.world.root.userData.waterfall.material.opacity = 0.72 + Math.sin(t * 3) * 0.08;
    }
    if (this.world.root.userData.whirl) {
      this.world.root.userData.whirl.rotation.y += dt * 2.4;
      const w = this.world.root.userData.whirl.position;
      if (this.mode === 'play' && this.player.pos.distanceTo(w) < 1.6) {
        this.player.vel.y = 7.2;
        this.player.grounded = false;
        this.player.gliding = true;
      }
    }
    this.world.portals.forEach((p) => {
      if (p.userData.sky) p.userData.sky.rotation.z += dt * 0.4;
    });
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const fire = this.particles[i];
      fire.userData.life -= dt;
      fire.position.y += dt * 0.8;
      fire.scale.multiplyScalar(0.96);
      if (fire.userData.life <= 0) {
        this.scene.remove(fire);
        this.particles.splice(i, 1);
      }
    }
  }

  updateFrost() {
    const freed = this.world.dragons.filter((d) => d.freed).length;
    const scale = Math.max(0.35, 1 - freed * 0.22);
    (this.world.root.userData.frostMeshes || []).forEach((m) => {
      m.scale.setScalar(scale);
      if (m.material && m.material.opacity != null) m.material.opacity = 0.2 + scale * 0.4;
    });
    this.world.skyMat.uniforms.uWarm.value = 0.7 + freed * 0.1;
  }

  frostAmount() {
    return 1 - this.world.dragons.filter((d) => d.freed).length / 3;
  }

  syncHud() {
    this.els.gems.textContent = `${this.state.gems} / ${this.world.gemTotal + this.extraGems}`;
    this.els.dragons.textContent = `Dragons ${this.world.dragons.filter((d) => d.freed).length} / 3`;
    this.els.eggs.textContent = `Eggs ${this.state.eggs} / 2`;
    this.els.pad.textContent = this.input.connected ? 'Xbox controller connected' : 'Keyboard ready · plug in Xbox pad';
    this.els.pad.className = `hud-pad ${this.input.connected ? 'on' : 'off'}`;
    this.els.fps.textContent = `${this.fps.toFixed(0)} fps`;
    if (this.mode === 'play' && !this.input.gemFinderDown()) {
      const p = this.player.pos;
      if (p.z > 30) this.els.hint.textContent = 'Follow the stream to the worn stone steps.';
      else if (p.z > 14) this.els.hint.textContent = 'Climb the steps and pass through the ivy archway.';
      else if (!this.world.dragons[0].freed) this.els.hint.textContent = 'Nestor is trapped in emerald crystal in the courtyard!';
      else this.els.hint.textContent = 'Explore the gardens, free more dragons, and peek into the open portals!';
    }
  }
}

function dtSafe(v) {
  return v;
}
