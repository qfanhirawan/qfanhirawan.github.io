import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

function createRoundedBoxGeo(width, height, depth, radius = 0.04) {
  const r = Math.min(radius, width * 0.25, height * 0.25, depth * 0.4);
  const w = Math.max(0.01, width - r * 2);
  const h = Math.max(0.01, height - r * 2);
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;

  shape.moveTo(x, y - r);
  shape.lineTo(x + w, y - r);
  shape.quadraticCurveTo(x + w + r, y - r, x + w + r, y);
  shape.lineTo(x + w + r, y + h);
  shape.quadraticCurveTo(x + w + r, y + h + r, x + w, y + h + r);
  shape.lineTo(x, y + h + r);
  shape.quadraticCurveTo(x - r, y + h + r, x - r, y + h);
  shape.lineTo(x - r, y);
  shape.quadraticCurveTo(x - r, y - r, x, y - r);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.004, depth - r * 2),
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: r,
    bevelThickness: r
  });
  geo.center();
  return geo;
}

function createMaterials() {
  return {
    anodized: new THREE.MeshStandardMaterial({
      color: 0x283146,
      roughness: 0.4,
      metalness: 0.52
    }),
    slate: new THREE.MeshStandardMaterial({
      color: 0x192030,
      roughness: 0.62,
      metalness: 0.22
    }),
    brushed: new THREE.MeshStandardMaterial({
      color: 0x52607d,
      roughness: 0.32,
      metalness: 0.72
    }),
    accent: new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      roughness: 0.36,
      metalness: 0.24
    }),
    offWhite: new THREE.MeshStandardMaterial({
      color: 0xeef0f5,
      roughness: 0.46,
      metalness: 0.1
    }),
    ok: new THREE.MeshBasicMaterial({
      color: 0x4cc38a
    }),
    mutedLed: new THREE.MeshBasicMaterial({
      color: 0x52607a
    })
  };
}

function buildAboutBadgeScene(m) {
  const root = new THREE.Group();
  root.rotation.set(0.14, -0.35, -0.06);

  // Main beveled ID keycard body
  const cardBody = new THREE.Mesh(createRoundedBoxGeo(1.04, 1.48, 0.09, 0.06), m.anodized);
  root.add(cardBody);

  // Top lanyard clip loop + ring
  const clipLug = new THREE.Mesh(createRoundedBoxGeo(0.28, 0.12, 0.06, 0.02), m.brushed);
  clipLug.position.set(0, 0.78, 0);
  root.add(clipLug);

  const clipRing = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 12, 24), m.brushed);
  clipRing.position.set(0, 0.89, 0);
  root.add(clipRing);

  // Recessed dark portrait plate
  const photoPlate = new THREE.Mesh(createRoundedBoxGeo(0.76, 0.62, 0.03, 0.03), m.slate);
  photoPlate.position.set(0, 0.22, 0.048);
  root.add(photoPlate);

  // Minimal portrait silhouette relief inside frame
  const headRelief = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.024, 24), m.brushed);
  headRelief.rotation.x = Math.PI / 2;
  headRelief.position.set(0, 0.31, 0.064);
  root.add(headRelief);

  const shoulderRelief = new THREE.Mesh(createRoundedBoxGeo(0.36, 0.16, 0.024, 0.06), m.brushed);
  shoulderRelief.position.set(0, 0.1, 0.064);
  root.add(shoulderRelief);

  // Smartchip & Signal-Teal access bar
  const smartChip = new THREE.Mesh(createRoundedBoxGeo(0.22, 0.17, 0.025, 0.02), m.brushed);
  smartChip.position.set(-0.26, -0.26, 0.052);
  root.add(smartChip);

  const accessStripe = new THREE.Mesh(createRoundedBoxGeo(0.46, 0.07, 0.022, 0.015), m.accent);
  accessStripe.position.set(0.15, -0.22, 0.052);
  root.add(accessStripe);

  const idBar = new THREE.Mesh(createRoundedBoxGeo(0.76, 0.09, 0.022, 0.02), m.offWhite);
  idBar.position.set(0, -0.5, 0.052);
  root.add(idBar);

  // Back magnetic stripe
  const backStripe = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.16, 0.015), m.slate);
  backStripe.position.set(0, 0.38, -0.048);
  root.add(backStripe);

  // Active status pin
  const activePin = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 14), m.ok);
  activePin.position.set(0.36, 0.58, 0.056);
  root.add(activePin);

  return { root };
}

function buildExperienceStackScene(m) {
  const root = new THREE.Group();
  root.rotation.set(0.24, -0.52, 0);

  // Brushed vertical spine
  const spine = new THREE.Mesh(createRoundedBoxGeo(0.14, 1.38, 0.14, 0.02), m.brushed);
  spine.position.set(-0.46, -0.02, -0.24);
  root.add(spine);

  // 4 stepped server / career tiers (EXP-01..EXP-04)
  for (let i = 0; i < 4; i++) {
    const isTop = i === 3;
    const tierW = 1.02 - i * 0.04;
    const tierY = -0.52 + i * 0.34;
    const tierZ = -0.18 + i * 0.12;
    const tierX = -0.08 + i * 0.08;

    const tierMesh = new THREE.Mesh(
      createRoundedBoxGeo(tierW, 0.2, 0.66, 0.03),
      isTop ? m.anodized : m.slate
    );
    tierMesh.position.set(tierX, tierY, tierZ);
    root.add(tierMesh);

    const frontTrim = new THREE.Mesh(
      createRoundedBoxGeo(tierW - 0.12, 0.045, 0.03, 0.01),
      isTop ? m.accent : m.brushed
    );
    frontTrim.position.set(tierX, tierY, tierZ + 0.335);
    root.add(frontTrim);

    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.055, 0.03),
      isTop ? m.ok : m.mutedLed
    );
    led.position.set(tierX - tierW * 0.36, tierY, tierZ + 0.34);
    root.add(led);
  }

  return { root };
}

function buildTrainingCapScene(m) {
  const root = new THREE.Group();
  root.rotation.set(0.22, -0.45, 0);

  // Technical manual / training pedestal
  const bookBody = new THREE.Mesh(createRoundedBoxGeo(1.18, 0.24, 0.96, 0.03), m.slate);
  bookBody.position.set(0, -0.44, 0);
  root.add(bookBody);

  const bookPages = new THREE.Mesh(createRoundedBoxGeo(1.08, 0.15, 0.86, 0.02), m.offWhite);
  bookPages.position.set(0.04, -0.44, 0);
  root.add(bookPages);

  const bookSpine = new THREE.Mesh(createRoundedBoxGeo(0.1, 0.26, 0.97, 0.02), m.accent);
  bookSpine.position.set(-0.56, -0.44, 0);
  root.add(bookSpine);

  // Mortarboard assembly resting slightly tilted on top
  const capGroup = new THREE.Group();
  capGroup.position.set(0.02, 0.14, 0);
  capGroup.rotation.set(0.12, 0.28, -0.06);
  root.add(capGroup);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.38, 28), m.anodized);
  crown.position.set(0, -0.14, 0);
  capGroup.add(crown);

  const board = new THREE.Mesh(createRoundedBoxGeo(1.22, 0.07, 1.22, 0.025), m.anodized);
  board.position.set(0, 0.09, 0);
  board.rotation.y = Math.PI / 4;
  capGroup.add(board);

  const topButton = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), m.brushed);
  topButton.position.set(0, 0.14, 0);
  capGroup.add(topButton);

  // Tassel cord & teal drop
  const tasselCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.14, 0),
    new THREE.Vector3(0.44, 0.14, 0.12),
    new THREE.Vector3(0.56, -0.06, 0.2),
    new THREE.Vector3(0.58, -0.32, 0.22)
  ]);
  const tasselCord = new THREE.Mesh(new THREE.TubeGeometry(tasselCurve, 16, 0.018, 8, false), m.brushed);
  capGroup.add(tasselCord);

  const tasselTip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.048, 0.16, 12), m.accent);
  tasselTip.position.set(0.58, -0.38, 0.22);
  capGroup.add(tasselTip);

  return { root };
}

function buildSkillsGyroScene(m) {
  const root = new THREE.Group();
  root.rotation.set(0.24, -0.35, 0.08);

  // Core chamfered octahedron
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), m.brushed);
  root.add(core);

  const coreBand = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.026, 12, 32), m.accent);
  coreBand.rotation.x = Math.PI / 2;
  root.add(coreBand);

  // Inner gimbal ring
  const innerRing = new THREE.Group();
  innerRing.rotation.set(0.55, 0.25, 0);
  const innerTorus = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.042, 16, 48), m.anodized);
  innerRing.add(innerTorus);
  [-0.62, 0.62].forEach((lx) => {
    const lug = new THREE.Mesh(createRoundedBoxGeo(0.11, 0.11, 0.11, 0.02), m.accent);
    lug.position.set(lx, 0, 0);
    innerRing.add(lug);
  });
  root.add(innerRing);

  // Outer gimbal ring
  const outerRing = new THREE.Group();
  outerRing.rotation.set(-0.48, 0.42, 0.2);
  const outerTorus = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.044, 16, 56), m.brushed);
  outerRing.add(outerTorus);
  [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach((ang) => {
    const notch = new THREE.Mesh(createRoundedBoxGeo(0.09, 0.09, 0.11, 0.02), m.offWhite);
    notch.position.set(Math.cos(ang) * 0.84, Math.sin(ang) * 0.84, 0);
    outerRing.add(notch);
  });
  root.add(outerRing);

  return {
    root,
    animate: (t) => {
      core.rotation.y = t * 0.55;
      innerRing.rotation.z = t * 0.45;
      innerRing.rotation.x = 0.55 + Math.sin(t * 0.6) * 0.18;
      outerRing.rotation.y = -t * 0.35;
    }
  };
}

function buildPortfolioDeckScene(m) {
  const root = new THREE.Group();
  root.rotation.set(0.18, -0.46, 0);

  // Back layer slab
  const backSlab = new THREE.Mesh(createRoundedBoxGeo(1.16, 0.86, 0.06, 0.04), m.slate);
  backSlab.position.set(-0.18, 0.16, -0.34);
  root.add(backSlab);

  const backHeader = new THREE.Mesh(createRoundedBoxGeo(0.96, 0.12, 0.02, 0.015), m.brushed);
  backHeader.position.set(-0.18, 0.44, -0.295);
  root.add(backHeader);

  // Middle analytics slab with 3D chart bars
  const midSlab = new THREE.Mesh(createRoundedBoxGeo(1.16, 0.86, 0.06, 0.04), m.anodized);
  midSlab.position.set(0, 0, 0);
  root.add(midSlab);

  [0.24, 0.42, 0.32, 0.54].forEach((bh, idx) => {
    const bar = new THREE.Mesh(
      createRoundedBoxGeo(0.14, bh, 0.035, 0.015),
      idx === 3 ? m.accent : m.brushed
    );
    bar.position.set(-0.28 + idx * 0.19, -0.22 + bh / 2, 0.045);
    root.add(bar);
  });

  // Front storefront / UI card slab
  const frontSlab = new THREE.Mesh(createRoundedBoxGeo(1.16, 0.86, 0.06, 0.04), m.anodized);
  frontSlab.position.set(0.18, -0.16, 0.34);
  root.add(frontSlab);

  const heroTile = new THREE.Mesh(createRoundedBoxGeo(0.56, 0.36, 0.028, 0.02), m.accent);
  heroTile.position.set(-0.02, -0.06, 0.385);
  root.add(heroTile);

  const ctaTile = new THREE.Mesh(createRoundedBoxGeo(0.3, 0.14, 0.028, 0.02), m.offWhite);
  ctaTile.position.set(0.48, -0.02, 0.385);
  root.add(ctaTile);

  const footBar = new THREE.Mesh(createRoundedBoxGeo(0.92, 0.1, 0.025, 0.02), m.slate);
  footBar.position.set(0.18, -0.4, 0.385);
  root.add(footBar);

  return { root };
}

function buildContactPlaneScene(m) {
  const root = new THREE.Group();
  root.rotation.set(0.2, -0.42, 0.1);

  // Two partial signal transmission arcs
  const arc1 = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.024, 12, 40, Math.PI * 0.85), m.brushed);
  arc1.rotation.set(0.7, 0.3, -0.4);
  root.add(arc1);

  const arc2 = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.02, 12, 44, Math.PI * 0.72), m.accent);
  arc2.rotation.set(-0.55, 0.65, 0.5);
  root.add(arc2);

  // Machined faceted dispatch paper plane / ticket dart
  const planeGroup = new THREE.Group();
  planeGroup.rotation.set(-0.18, 0.35, -0.12);
  root.add(planeGroup);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.68);
  wingShape.lineTo(0.52, -0.48);
  wingShape.lineTo(0.08, -0.26);
  wingShape.lineTo(0, -0.42);
  wingShape.lineTo(-0.08, -0.26);
  wingShape.lineTo(-0.52, -0.48);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.018,
    bevelThickness: 0.018
  });
  wingGeo.center();

  const wingMesh = new THREE.Mesh(wingGeo, m.offWhite);
  wingMesh.rotation.x = Math.PI / 2;
  planeGroup.add(wingMesh);

  // Keel fin underneath in signal-teal
  const keelShape = new THREE.Shape();
  keelShape.moveTo(0.56, 0.04);
  keelShape.lineTo(-0.36, 0.04);
  keelShape.lineTo(-0.24, -0.24);
  keelShape.closePath();

  const keelGeo = new THREE.ExtrudeGeometry(keelShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelSegments: 1,
    bevelSize: 0.01,
    bevelThickness: 0.01
  });
  keelGeo.center();

  const keelMesh = new THREE.Mesh(keelGeo, m.accent);
  keelMesh.rotation.y = -Math.PI / 2;
  keelMesh.position.set(0, -0.1, 0.02);
  planeGroup.add(keelMesh);

  return {
    root,
    animate: (t) => {
      planeGroup.position.y = Math.sin(t * 1.4) * 0.06;
      arc1.rotation.z = -0.4 + t * 0.25;
      arc2.rotation.z = 0.5 - t * 0.2;
    }
  };
}

const SCENE_BUILDERS = {
  about: buildAboutBadgeScene,
  experience: buildExperienceStackScene,
  training: buildTrainingCapScene,
  skills: buildSkillsGyroScene,
  portfolio: buildPortfolioDeckScene,
  contact: buildContactPlaneScene
};

function initSection3DBadges() {
  const canvases = Array.from(document.querySelectorAll('.section-3d-canvas[data-scene]'));
  if (!canvases.length) return;

  const SIZE = 224;
  const offscreen = document.createElement('canvas');
  offscreen.width = SIZE;
  offscreen.height = SIZE;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: offscreen,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    document.querySelectorAll('.section-3d-badge').forEach((el) => (el.hidden = true));
    return;
  }

  if (!renderer.getContext()) {
    document.querySelectorAll('.section-3d-badge').forEach((el) => (el.hidden = true));
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  renderer.setClearColor(0x000000, 0);
  renderer.setSize(SIZE, SIZE, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
  camera.position.set(0, 0.12, 3.6);
  camera.lookAt(0, 0, 0);

  const materials = createMaterials();
  const entries = [];

  canvases.forEach((domCanvas, idx) => {
    const key = domCanvas.dataset.scene;
    const builder = SCENE_BUILDERS[key];
    if (!builder) return;

    domCanvas.width = SIZE;
    domCanvas.height = SIZE;
    const ctx2d = domCanvas.getContext('2d');
    if (!ctx2d) return;

    const scene = new THREE.Scene();

    const hemi = new THREE.HemisphereLight(0xe4edf9, 0x0b0d14, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xf4f7ff, 2.3);
    keyLight.position.set(3.2, 4.4, 4.0);
    scene.add(keyLight);

    const frontFill = new THREE.DirectionalLight(0xe4ecf8, 1.35);
    frontFill.position.set(0.5, 1.2, 4.4);
    scene.add(frontFill);

    const rimLight = new THREE.DirectionalLight(0xb2c8e6, 1.15);
    rimLight.position.set(-3.8, 2.2, -3.2);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x2dd4bf, 0.45, 6);
    fillLight.position.set(1.4, -0.8, 2.4);
    scene.add(fillLight);

    const built = builder(materials);
    const pivot = new THREE.Group();
    pivot.add(built.root);
    scene.add(pivot);

    const oscillateOnly = key === 'about' || key === 'experience' || key === 'portfolio';

    const state = {
      domCanvas,
      ctx2d,
      scene,
      pivot,
      animate: built.animate || null,
      oscillateOnly,
      visible: false,
      isDragging: false,
      dragStartX: 0,
      dragStartY: 0,
      dragMoved: 0,
      userRotX: 0,
      userRotY: 0,
      velX: 0,
      velY: 0,
      hoverX: 0,
      hoverY: 0,
      phase: idx * 0.9,
      needsRender: true
    };

    domCanvas.addEventListener('pointerdown', (e) => {
      state.isDragging = true;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.dragMoved = 0;
      domCanvas.classList.add('is-dragging');
      domCanvas.setPointerCapture(e.pointerId);
    });

    domCanvas.addEventListener('pointermove', (e) => {
      const rect = domCanvas.getBoundingClientRect();
      if (state.isDragging) {
        const dx = e.clientX - state.dragStartX;
        const dy = e.clientY - state.dragStartY;
        state.dragStartX = e.clientX;
        state.dragStartY = e.clientY;
        state.dragMoved += Math.abs(dx) + Math.abs(dy);

        state.velY = dx * 0.018;
        state.velX = dy * 0.014;
        state.userRotY += state.velY;
        state.userRotX = THREE.MathUtils.clamp(state.userRotX + state.velX, -0.85, 0.85);
        state.needsRender = true;
      } else if (rect.width > 0 && rect.height > 0) {
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        state.hoverY = nx * 0.28;
        state.hoverX = ny * 0.22;
        state.needsRender = true;
      }
    });

    domCanvas.addEventListener('pointerup', (e) => {
      if (!state.isDragging) return;
      state.isDragging = false;
      domCanvas.classList.remove('is-dragging');
      if (domCanvas.hasPointerCapture(e.pointerId)) {
        domCanvas.releasePointerCapture(e.pointerId);
      }
      if (state.dragMoved < 6) {
        // Gentle click spin impulse
        state.velY += 0.16;
        state.needsRender = true;
      }
    });

    domCanvas.addEventListener('pointerleave', () => {
      state.hoverX = 0;
      state.hoverY = 0;
      state.needsRender = true;
    });

    entries.push(state);
  });

  function renderEntry(entry, timeSec) {
    if (entry.animate && !reducedMotion) {
      entry.animate(timeSec + entry.phase);
    }

    const idleYaw = reducedMotion
      ? 0
      : entry.oscillateOnly
        ? Math.sin(timeSec * 0.9 + entry.phase) * 0.34
        : Math.sin(timeSec * 0.65 + entry.phase) * 0.32 + timeSec * 0.28;
    const idlePitch = reducedMotion ? 0 : Math.sin(timeSec * 0.9 + entry.phase) * 0.06;

    entry.pivot.rotation.y = idleYaw + entry.userRotY + entry.hoverY;
    entry.pivot.rotation.x = idlePitch + entry.userRotX + entry.hoverX;

    renderer.render(entry.scene, camera);
    entry.ctx2d.clearRect(0, 0, SIZE, SIZE);
    entry.ctx2d.drawImage(offscreen, 0, 0, SIZE, SIZE);
    entry.needsRender = false;
  }

  // Initial synchronous frame for every badge so none appear blank before scroll
  entries.forEach((entry) => renderEntry(entry, 0.4));

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (list) => {
        list.forEach((item) => {
          const match = entries.find((e) => e.domCanvas === item.target);
          if (!match) return;
          match.visible = item.isIntersecting;
          if (match.visible) match.needsRender = true;
        });
      },
      { threshold: 0.01 }
    );
    entries.forEach((entry) => obs.observe(entry.domCanvas));
  } else {
    entries.forEach((entry) => {
      entry.visible = true;
    });
  }

  let lastNow = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    const timeSec = now / 1000;

    for (const entry of entries) {
      const hasVelocity = Math.abs(entry.velX) > 0.0005 || Math.abs(entry.velY) > 0.0005;
      if (!entry.isDragging && hasVelocity) {
        entry.userRotY += entry.velY;
        entry.userRotX = THREE.MathUtils.clamp(entry.userRotX + entry.velX, -0.85, 0.85);
        const decay = Math.exp(-4.5 * dt);
        entry.velX *= decay;
        entry.velY *= decay;
        entry.needsRender = true;
      }

      if (entry.visible && (!reducedMotion || entry.isDragging || entry.needsRender)) {
        renderEntry(entry, timeSec);
      } else if (entry.needsRender) {
        renderEntry(entry, timeSec);
      }
    }
  }

  requestAnimationFrame(tick);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSection3DBadges);
} else {
  initSection3DBadges();
}
