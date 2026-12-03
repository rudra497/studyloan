/* ==========================================================================
   StudyLoan — hero3d.js
   Brushed-gold metal card in Three.js (r170, vendored locally).
   Imported dynamically by main.js; any failure falls back to the CSS card.
   ========================================================================== */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const INK = 'rgba(11, 11, 15, ';

/* reduceMotion: the card is drawn once as a still frame — no idle float, no pointer tilt,
   no scroll parallax, no drifting dust — so the hero keeps its depth without movement. */
export function initHero3D({ canvas, host, hero, reduceMotion = false } = {}) {
  if (!canvas || !host) throw new Error('hero3d: canvas or host missing');

  /* ---------- renderer ---------- */

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0.32, 7.8);

  /* studio reflections */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
  pmrem.dispose();

  /* ---------- gold card ---------- */

  const group = new THREE.Group();
  group.position.set(0.15, 0, 0);
  scene.add(group);

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xd9b36a),
    metalness: 1.0,
    roughness: 0.42,
    clearcoat: 0.5,
    clearcoatRoughness: 0.5,
    envMapIntensity: 1.1,
  });

  const card = new THREE.Mesh(new RoundedBoxGeometry(3.4, 2.15, 0.07, 5, 0.12), goldMat);
  group.add(card);

  /* ---------- printed face (CanvasTexture) ---------- */

  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 1024;
  faceCanvas.height = 640;

  const drawFace = () => {
    const ctx = faceCanvas.getContext('2d');
    ctx.clearRect(0, 0, 1024, 640);

    /* brand — top right */
    ctx.fillStyle = INK + '0.9)';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'right';
    ctx.font = '600 56px Cormorant, Georgia, "Times New Roman", serif';
    ctx.fillText('StudyLoan', 962, 118);
    ctx.beginPath();
    ctx.arc(972, 104, 6, 0, Math.PI * 2);
    ctx.fill();

    /* chip — top left */
    ctx.strokeStyle = INK + '0.55)';
    ctx.lineWidth = 3;
    const rx = 62, ry = 62, rw = 84, rh = 62;
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, 10);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx + rw / 2, ry);
    ctx.lineTo(rx + rw / 2, ry + rh);
    ctx.moveTo(rx, ry + rh / 2);
    ctx.lineTo(rx + rw / 2 - 12, ry + rh / 2);
    ctx.moveTo(rx + rw / 2 + 12, ry + rh / 2);
    ctx.lineTo(rx + rw, ry + rh / 2);
    ctx.stroke();

    /* mid line */
    ctx.textAlign = 'left';
    ctx.fillStyle = INK + '0.78)';
    ctx.font = '600 30px Montserrat, system-ui, sans-serif';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '9px';
    ctx.fillText('0% INTEREST · £0 FEE', 64, 336);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

    /* range */
    ctx.fillStyle = INK + '0.9)';
    ctx.font = '600 76px Cormorant, Georgia, "Times New Roman", serif';
    ctx.fillText('£1,000 — £3,000', 64, 470);

    /* domain */
    ctx.textAlign = 'right';
    ctx.fillStyle = INK + '0.5)';
    ctx.font = '500 24px Montserrat, system-ui, sans-serif';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
    ctx.fillText('studyloan.online', 962, 572);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  };

  drawFace();
  const faceTexture = new THREE.CanvasTexture(faceCanvas);
  faceTexture.colorSpace = THREE.SRGBColorSpace;
  faceTexture.anisotropy = 8;

  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(3.3, 2.05),
    new THREE.MeshBasicMaterial({ map: faceTexture, transparent: true, toneMapped: false })
  );
  plate.position.z = 0.0368;
  group.add(plate);

  /* fixed resting pose, used when motion is reduced */
  const still = () => {
    group.position.set(0.15, 0, 0);
    group.rotation.set(0.07, -0.32, 0);
    group.scale.setScalar(1);
    renderer.render(scene, camera);
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      drawFace();
      faceTexture.needsUpdate = true;
      if (reduceMotion) still();
    });
  }

  /* ---------- dark card behind ---------- */

  const darkMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x11131a),
    metalness: 0.9,
    roughness: 0.42,
    envMapIntensity: 0.7,
  });
  const darkCard = new THREE.Mesh(new RoundedBoxGeometry(2.9, 1.8, 0.06, 4, 0.1), darkMat);
  darkCard.position.set(0.62, -0.46, -0.85);
  darkCard.rotation.set(0.05, 0.35, 0.12);
  darkCard.scale.setScalar(1.1);
  group.add(darkCard);

  /* ---------- gold dust ---------- */

  const COUNT = 170;
  const positions = new Float32Array(COUNT * 3);
  const speeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 9.2;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 5.6;
    positions[i * 3 + 2] = -2.5 + Math.random() * 3.0;
    speeds[i] = 0.05 + Math.random() * 0.12;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = 64;
  spriteCanvas.height = 64;
  const sctx = spriteCanvas.getContext('2d');
  const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 244, 214, 1)');
  grad.addColorStop(0.4, 'rgba(232, 200, 116, 0.55)');
  grad.addColorStop(1, 'rgba(232, 200, 116, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 64, 64);
  const spriteTex = new THREE.CanvasTexture(spriteCanvas);
  spriteTex.colorSpace = THREE.SRGBColorSpace;

  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      size: 0.055,
      map: spriteTex,
      transparent: true,
      opacity: 0.75,
      color: new THREE.Color(0xe8c874),
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
  );
  scene.add(dust);

  /* ---------- sizing ---------- */

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (reduceMotion) still();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  if (reduceMotion) {
    still();
    window.__slHero = { group, dust, darkCard, plate, renderer, scene, reduceMotion: true };
    return;
  }

  /* ---------- interaction state ---------- */

  const state = {
    tx: 0, ty: 0,          /* pointer target (-1..1) */
    x: 0, y: 0,            /* eased pointer */
    scroll: 0,             /* 0 = hero in view, 1 = scrolled past */
  };

  if (hero) {
    hero.addEventListener(
      'pointermove',
      (e) => {
        const r = hero.getBoundingClientRect();
        state.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
        state.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      },
      { passive: true }
    );
    hero.addEventListener(
      'pointerleave',
      () => {
        state.tx = 0;
        state.ty = 0;
      },
      { passive: true }
    );
  }

  const updateScroll = () => {
    if (!hero) return;
    const r = hero.getBoundingClientRect();
    const span = Math.max(1, r.height * 0.9);
    state.scroll = Math.max(0, Math.min(1, -r.top / span));
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  /* ---------- render loop (paused off-screen / hidden tab) ---------- */

  const clock = new THREE.Clock();
  let inView = true;
  let rafId = 0;

  const tick = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    state.x += (state.tx - state.x) * Math.min(1, dt * 3.2);
    state.y += (state.ty - state.y) * Math.min(1, dt * 3.2);

    const s = state.scroll;
    group.position.y = Math.sin(t * 0.7) * 0.055 - s * 0.9;
    group.position.z = -s * 1.6;
    const scale = 1 - s * 0.1;
    group.scale.setScalar(scale);

    group.rotation.y = -0.32 + state.x * 0.24 + Math.sin(t * 0.35) * 0.06 - s * 0.5;
    group.rotation.x = 0.07 + state.y * -0.13 - s * 0.35;

    dust.rotation.z = t * 0.01;
    const pos = dustGeo.attributes.position;
    for (let i = 0; i < COUNT; i++) {
      let y = pos.getY(i) + speeds[i] * dt;
      if (y > 2.9) y = -2.9;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;

    renderer.render(scene, camera);
    rafId = inView && !document.hidden ? requestAnimationFrame(tick) : 0;
  };

  const ensureLoop = () => {
    if (inView && !document.hidden && rafId === 0) {
      clock.getDelta();
      rafId = requestAnimationFrame(tick);
    } else if ((!inView || document.hidden) && rafId !== 0) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
      ensureLoop();
    },
    { threshold: 0.02 }
  );
  io.observe(host);

  document.addEventListener('visibilitychange', ensureLoop);
  ensureLoop();

  /* debug/QA handle (harmless: no secrets, single page) */
  window.__slHero = { group, dust, darkCard, plate, renderer, scene, reduceMotion: false };
}
