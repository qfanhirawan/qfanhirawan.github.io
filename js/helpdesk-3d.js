import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const TICKETS = [
  {
    id: 'INC-4082',
    title: 'VPN auth timeout on branch laptops',
    requester: 'Finance Ops · Floor 3',
    category: 'Network & access',
    checks: ['Verify RADIUS & gateway log', 'Flush DNS & rebind profile', 'Confirm remote login']
  },
  {
    id: 'INC-4091',
    title: 'Workstation boot loop after update',
    requester: 'Fleet Admin · Desk 14',
    category: 'OS & hardware',
    checks: ['Inspect SMART & boot sector', 'Roll back faulty driver', 'Verify clean startup']
  },
  {
    id: 'INC-4104',
    title: 'Network print spooler queue stalled',
    requester: 'HR Operations · Wing B',
    category: 'Peripheral support',
    checks: ['Ping static printer IP', 'Restart spooler & clear jobs', 'Test batch print output']
  },
  {
    id: 'REQ-4110',
    title: 'New hire laptop & M365 provisioning',
    requester: 'Service Desk · Onboarding',
    category: 'Asset deployment',
    checks: ['Image OS & security policy', 'Join domain & map drives', 'Handover asset checklist']
  }
];

const STAGES = [
  { key: 'triage', label: 'In triage', color: '#d99b38', ledHex: 0xd99b38, progress: 1 },
  { key: 'diagnose', label: 'Diagnosing', color: '#2dd4bf', ledHex: 0x2dd4bf, progress: 2 },
  { key: 'resolved', label: 'Resolved', color: '#4cc38a', ledHex: 0x4cc38a, progress: 3 }
];

const MODULE_META = {
  console: { preset: 'console', label: 'Workstation · Ticket console (click to cycle)' },
  network: { preset: 'network', label: '1U Switch · 8-port network & patch bay' },
  hardware: { preset: 'hardware', label: 'Hardware · 65% keyboard, USB & headset' }
};

const PRESETS = {
  overview: {
    pos: new THREE.Vector3(0.32, 2.02, 3.88),
    target: new THREE.Vector3(0.16, 0.42, -0.02)
  },
  console: {
    pos: new THREE.Vector3(-0.34, 1.12, 1.98),
    target: new THREE.Vector3(-0.34, 0.90, -0.44)
  },
  network: {
    pos: new THREE.Vector3(1.88, 0.92, 1.66),
    target: new THREE.Vector3(1.16, 0.30, -0.14)
  },
  hardware: {
    pos: new THREE.Vector3(-0.04, 1.24, 2.04),
    target: new THREE.Vector3(0.08, 0.16, 0.42)
  }
};

function createRoundedBoxGeo(width, height, depth, radius = 0.03) {
  const w = width - radius * 2;
  const h = height - radius * 2;
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;

  shape.moveTo(x, y - radius);
  shape.lineTo(x + w, y - radius);
  shape.quadraticCurveTo(x + w + radius, y - radius, x + w + radius, y);
  shape.lineTo(x + w + radius, y + h);
  shape.quadraticCurveTo(x + w + radius, y + h + radius, x + w, y + h + radius);
  shape.lineTo(x, y + h + radius);
  shape.quadraticCurveTo(x - radius, y + h + radius, x - radius, y + h);
  shape.lineTo(x - radius, y);
  shape.quadraticCurveTo(x - radius, y - radius, x, y - radius);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.004, depth - radius * 2),
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: radius,
    bevelThickness: radius
  });
  geo.center();
  return geo;
}

function createDeskMatTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 576;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#121620';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle calibration grid hairlines
  ctx.strokeStyle = 'rgba(238, 240, 245, 0.045)';
  ctx.lineWidth = 1;
  const step = 64;
  for (let x = step; x < c.width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 24);
    ctx.lineTo(x, c.height - 24);
    ctx.stroke();
  }
  for (let y = step; y < c.height; y += step) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(c.width - 24, y);
    ctx.stroke();
  }

  // Border inset line
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, c.width - 36, c.height - 36);

  ctx.fillStyle = 'rgba(163, 169, 184, 0.35)';
  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.fillText('WORKBENCH BAY 01 // IT SERVICE DESK', 36, c.height - 36);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawConsoleScreen(ctx, width, height, ticketIndex, stageIndex) {
  const ticket = TICKETS[ticketIndex];
  const stage = STAGES[stageIndex];

  // Background
  ctx.fillStyle = '#0b0d14';
  ctx.fillRect(0, 0, width, height);

  // Top console chrome bar
  ctx.fillStyle = '#11141c';
  ctx.fillRect(0, 0, width, 68);
  ctx.fillStyle = 'rgba(238, 240, 245, 0.08)';
  ctx.fillRect(0, 67, width, 1);

  // Topbar title & interactive demo tag
  ctx.fillStyle = '#2dd4bf';
  ctx.beginPath();
  ctx.arc(36, 34, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#eef0f5';
  ctx.font = '500 22px "IBM Plex Sans", sans-serif';
  ctx.fillText('Qfan Helpdesk Console', 56, 41);

  ctx.fillStyle = '#7a8296';
  ctx.font = '400 17px "IBM Plex Mono", monospace';
  ctx.fillText('Interactive demo', 318, 40);

  // Stage badge on top right
  ctx.fillStyle = '#1a1e28';
  ctx.strokeStyle = stage.color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(width - 210, 17, 182, 34, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = stage.color;
  ctx.beginPath();
  ctx.arc(width - 188, 34, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#eef0f5';
  ctx.font = '500 17px "IBM Plex Sans", sans-serif';
  ctx.fillText(stage.label, width - 172, 40);

  // Left queue list
  const listX = 28;
  const listY = 92;
  const listW = 396;

  ctx.fillStyle = '#7a8296';
  ctx.font = '400 15px "IBM Plex Mono", monospace';
  ctx.fillText('Active queue (4)', listX, listY + 14);

  TICKETS.forEach((item, idx) => {
    const rowY = listY + 32 + idx * 116;
    const isActive = idx === ticketIndex;

    ctx.fillStyle = isActive ? '#1a1e28' : '#11141c';
    ctx.strokeStyle = isActive ? 'rgba(45, 212, 191, 0.5)' : 'rgba(238, 240, 245, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(listX, rowY, listW, 100, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isActive ? '#2dd4bf' : '#7a8296';
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText(item.id, listX + 18, rowY + 32);

    ctx.fillStyle = '#7a8296';
    ctx.font = '400 14px "IBM Plex Sans", sans-serif';
    ctx.fillText(item.category, listX + 124, rowY + 32);

    ctx.fillStyle = isActive ? '#eef0f5' : '#a3a9b8';
    ctx.font = '500 17px "IBM Plex Sans", sans-serif';
    const shortTitle = item.title.length > 34 ? item.title.slice(0, 33) + '…' : item.title;
    ctx.fillText(shortTitle, listX + 18, rowY + 62);

    ctx.fillStyle = '#7a8296';
    ctx.font = '400 14px "IBM Plex Sans", sans-serif';
    ctx.fillText(item.requester, listX + 18, rowY + 86);
  });

  // Right detail pane
  const detX = 452;
  const detY = 92;
  const detW = width - detX - 28;
  const detH = height - detY - 28;

  ctx.fillStyle = '#11141c';
  ctx.strokeStyle = 'rgba(238, 240, 245, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(detX, detY, detW, detH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2dd4bf';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.fillText(ticket.id + ' · ' + ticket.category, detX + 26, detY + 40);

  ctx.fillStyle = '#eef0f5';
  ctx.font = '500 24px "IBM Plex Sans", sans-serif';
  ctx.fillText(ticket.title, detX + 26, detY + 82);

  ctx.fillStyle = '#a3a9b8';
  ctx.font = '400 16px "IBM Plex Sans", sans-serif';
  ctx.fillText('Requester: ' + ticket.requester, detX + 26, detY + 114);

  // Divider
  ctx.fillStyle = 'rgba(238, 240, 245, 0.08)';
  ctx.fillRect(detX + 26, detY + 138, detW - 52, 1);

  // Triage steps
  ctx.fillStyle = '#7a8296';
  ctx.font = '400 15px "IBM Plex Mono", monospace';
  ctx.fillText('Diagnostic runbook', detX + 26, detY + 170);

  ticket.checks.forEach((stepText, sIdx) => {
    const stepY = detY + 194 + sIdx * 64;
    const done = sIdx < stage.progress;
    const current = sIdx === stage.progress - 1 && stageIndex !== 2;

    ctx.fillStyle = done ? '#1a1e28' : '#0b0d14';
    ctx.strokeStyle = current
      ? 'rgba(45, 212, 191, 0.45)'
      : done
        ? 'rgba(76, 195, 138, 0.35)'
        : 'rgba(238, 240, 245, 0.07)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(detX + 26, stepY, detW - 52, 50, 8);
    ctx.fill();
    ctx.stroke();

    // Check dot
    ctx.fillStyle = done ? (current ? '#2dd4bf' : '#4cc38a') : '#384052';
    ctx.beginPath();
    ctx.arc(detX + 50, stepY + 25, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = done ? '#eef0f5' : '#7a8296';
    ctx.font = '500 17px "IBM Plex Sans", sans-serif';
    ctx.fillText(`0${sIdx + 1}  ${stepText}`, detX + 70, stepY + 31);
  });

  // Progress bar at bottom of detail pane
  const barY = detY + detH - 64;
  ctx.fillStyle = '#7a8296';
  ctx.font = '400 14px "IBM Plex Mono", monospace';
  ctx.fillText('Resolution progress', detX + 26, barY);
  ctx.fillStyle = stage.color;
  ctx.fillText(`${Math.round((stage.progress / 3) * 100)}%`, detX + detW - 72, barY);

  ctx.fillStyle = '#0b0d14';
  ctx.beginPath();
  ctx.roundRect(detX + 26, barY + 14, detW - 52, 12, 6);
  ctx.fill();

  ctx.fillStyle = stage.color;
  ctx.beginPath();
  ctx.roundRect(detX + 26, barY + 14, ((detW - 52) * stage.progress) / 3, 12, 6);
  ctx.fill();
}

function initHelpdeskWorkbench() {
  const canvas = document.getElementById('helpdesk-canvas');
  const wrap = document.getElementById('workbench-canvas-wrap');
  const fallback = document.getElementById('workbench-fallback');
  const tooltipEl = document.getElementById('workbench-tooltip');
  const ticketReadoutEl = document.getElementById('workbench-ticket-readout');
  const statusDotEl = document.getElementById('workbench-status-dot');
  const presetButtons = Array.from(document.querySelectorAll('.preset-btn[data-preset]'));
  const diagBtn = document.getElementById('diag-trigger-btn');

  if (!canvas || !wrap) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    if (fallback) fallback.classList.add('is-visible');
    return;
  }

  if (!renderer.getContext()) {
    if (fallback) fallback.classList.add('is-visible');
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  renderer.setClearColor(0x07080d, 1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080d);
  scene.fog = new THREE.Fog(0x07080d, 6.5, 13.5);

  const camera = new THREE.PerspectiveCamera(36, 16 / 10, 0.1, 30);
  camera.position.copy(PRESETS.overview.pos);

  // Studio Lighting
  const hemiLight = new THREE.HemisphereLight(0xe2ebf8, 0x0d1018, 1.1);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xf4f7ff, 2.35);
  keyLight.position.set(4.2, 6.2, 4.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -3.2;
  keyLight.shadow.camera.right = 3.2;
  keyLight.shadow.camera.top = 2.8;
  keyLight.shadow.camera.bottom = -2.2;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd2def0, 1.15);
  fillLight.position.set(2.6, 2.2, 4.4);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xb0c4df, 1.05);
  rimLight.position.set(-4.6, 3.2, -3.4);
  scene.add(rimLight);

  const screenBounceLight = new THREE.PointLight(0x2dd4bf, 0.35, 3.8);
  screenBounceLight.position.set(-0.28, 0.42, 0.72);
  scene.add(screenBounceLight);

  // Materials
  const matAnodizedDark = new THREE.MeshStandardMaterial({
    color: 0x1e2433,
    roughness: 0.44,
    metalness: 0.52
  });
  const matSlate = new THREE.MeshStandardMaterial({
    color: 0x161b26,
    roughness: 0.72,
    metalness: 0.18
  });
  const matBrushedMetal = new THREE.MeshStandardMaterial({
    color: 0x3b4459,
    roughness: 0.34,
    metalness: 0.74
  });
  const matKeycapDark = new THREE.MeshStandardMaterial({
    color: 0x2e3648,
    roughness: 0.62,
    metalness: 0.12
  });
  const matAccent = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    roughness: 0.4,
    metalness: 0.2
  });
  const matOffWhite = new THREE.MeshStandardMaterial({
    color: 0xeef0f5,
    roughness: 0.5,
    metalness: 0.08
  });
  const matPortDark = new THREE.MeshStandardMaterial({
    color: 0x07080d,
    roughness: 0.85,
    metalness: 0.1
  });

  // Root Workbench Group
  const workbench = new THREE.Group();
  scene.add(workbench);

  // 1. Desk Plinth & Calibration Mat
  const deskGroup = new THREE.Group();
  workbench.add(deskGroup);

  const deskBase = new THREE.Mesh(
    createRoundedBoxGeo(3.9, 0.14, 2.35, 0.03),
    matSlate
  );
  deskBase.position.set(0.14, 0, 0.06);
  deskBase.receiveShadow = true;
  deskGroup.add(deskBase);

  const deskMatTex = createDeskMatTexture();
  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(3.26, 0.018, 1.84),
    new THREE.MeshStandardMaterial({
      map: deskMatTex,
      roughness: 0.86,
      metalness: 0.05
    })
  );
  deskMat.position.set(0.14, 0.078, 0.08);
  deskMat.receiveShadow = true;
  deskGroup.add(deskMat);

  // Interactive hit tag helper
  const interactiveMeshes = [];
  function tagInteractive(obj, moduleKey) {
    obj.traverse((child) => {
      if (child.isMesh) {
        child.userData.moduleKey = moduleKey;
        interactiveMeshes.push(child);
      }
    });
  }

  // 2. Monitor & Helpdesk Console
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(-0.34, 0.085, -0.44);
  workbench.add(monitorGroup);

  const standBase = new THREE.Mesh(
    createRoundedBoxGeo(0.76, 0.032, 0.48, 0.012),
    matBrushedMetal
  );
  standBase.position.set(0, 0.016, 0.08);
  standBase.castShadow = true;
  standBase.receiveShadow = true;
  monitorGroup.add(standBase);

  const standNeck = new THREE.Mesh(
    createRoundedBoxGeo(0.13, 0.92, 0.08, 0.015),
    matBrushedMetal
  );
  standNeck.position.set(0, 0.46, -0.05);
  standNeck.rotation.x = -0.06;
  standNeck.castShadow = true;
  monitorGroup.add(standNeck);

  const displayAssembly = new THREE.Group();
  displayAssembly.position.set(0, 0.92, 0.02);
  displayAssembly.rotation.x = -0.04;
  monitorGroup.add(displayAssembly);

  const chassis = new THREE.Mesh(
    createRoundedBoxGeo(2.14, 1.32, 0.075, 0.024),
    matAnodizedDark
  );
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  displayAssembly.add(chassis);

  // Rear VESA mount block
  const vesaBlock = new THREE.Mesh(
    createRoundedBoxGeo(0.38, 0.34, 0.05, 0.01),
    matBrushedMetal
  );
  vesaBlock.position.set(0, -0.04, -0.05);
  displayAssembly.add(vesaBlock);

  // Dynamic 1024x640 Console Texture
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1024;
  screenCanvas.height = 640;
  const screenCtx = screenCanvas.getContext('2d');
  drawConsoleScreen(screenCtx, 1024, 640, 0, 0);

  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.anisotropy = 4;

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.98, 1.19),
    new THREE.MeshBasicMaterial({
      map: screenTexture,
      toneMapped: false
    })
  );
  screenMesh.position.set(0, 0.01, 0.041);
  displayAssembly.add(screenMesh);

  // Monitor power status LED
  const monitorPowerLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.036, 0.01, 0.008),
    new THREE.MeshBasicMaterial({ color: 0x4cc38a })
  );
  monitorPowerLed.position.set(0.88, -0.625, 0.039);
  displayAssembly.add(monitorPowerLed);

  tagInteractive(monitorGroup, 'console');

  // 3. 1U Desktop Network Switch & Patch Cables
  const networkGroup = new THREE.Group();
  networkGroup.position.set(1.18, 0.085, -0.14);
  networkGroup.rotation.y = -0.26;
  workbench.add(networkGroup);

  // Lower utility / router base box
  const lowerUnit = new THREE.Mesh(
    createRoundedBoxGeo(0.96, 0.14, 0.56, 0.016),
    matAnodizedDark
  );
  lowerUnit.position.set(0, 0.075, 0);
  lowerUnit.castShadow = true;
  lowerUnit.receiveShadow = true;
  networkGroup.add(lowerUnit);

  // Upper 1U Switch Chassis
  const switchBody = new THREE.Mesh(
    createRoundedBoxGeo(0.98, 0.19, 0.54, 0.016),
    matBrushedMetal
  );
  switchBody.position.set(0, 0.25, 0);
  switchBody.castShadow = true;
  switchBody.receiveShadow = true;
  networkGroup.add(switchBody);

  // Front recessed faceplate
  const faceplate = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.135, 0.018),
    matAnodizedDark
  );
  faceplate.position.set(0, 0.25, 0.266);
  networkGroup.add(faceplate);

  // Rack ear mounting bolts
  [-0.46, 0.46].forEach((earX) => {
    const ear = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.17, 0.018),
      matBrushedMetal
    );
    ear.position.set(earX, 0.25, 0.264);
    networkGroup.add(ear);
  });

  // 8 RJ45 Ports + Live Status LEDs
  const portLinkLeds = [];
  for (let i = 0; i < 8; i++) {
    const px = -0.26 + i * 0.082;
    const portPocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.056, 0.052, 0.02),
      matPortDark
    );
    portPocket.position.set(px, 0.235, 0.27);
    networkGroup.add(portPocket);

    const isUplink = i === 0 || i === 2 || i === 5;
    const ledMat = new THREE.MeshBasicMaterial({
      color: isUplink ? 0x4cc38a : i % 2 === 0 ? 0x2dd4bf : 0x243040
    });
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.008), ledMat);
    led.position.set(px, 0.285, 0.275);
    networkGroup.add(led);
    portLinkLeds.push({ mesh: led, active: isUplink || i % 2 === 0, phase: i * 1.1 });
  }

  // Primary Switch Diagnostic LED (syncs with diagnostic stage)
  const diagLedMat = new THREE.MeshBasicMaterial({ color: STAGES[0].ledHex });
  const diagLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 0.028, 0.01),
    diagLedMat
  );
  diagLed.position.set(-0.38, 0.25, 0.276);
  networkGroup.add(diagLed);

  // Curved Ethernet Patch Cables
  const patchPortIndices = [0, 2, 5];
  patchPortIndices.forEach((portIdx, cIdx) => {
    const startX = -0.26 + portIdx * 0.082;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(startX, 0.235, 0.28),
      new THREE.Vector3(startX + (cIdx - 1) * 0.04, 0.21, 0.42 + cIdx * 0.03),
      new THREE.Vector3(startX + 0.06, 0.04, 0.46 + cIdx * 0.02),
      new THREE.Vector3(0.32, 0.01, 0.34 - cIdx * 0.06)
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.012, 8, false);
    const cableMat = cIdx === 1 ? matAccent : new THREE.MeshStandardMaterial({
      color: 0x242a38,
      roughness: 0.7,
      metalness: 0.1
    });
    const cable = new THREE.Mesh(tubeGeo, cableMat);
    cable.castShadow = true;
    networkGroup.add(cable);
  });

  tagInteractive(networkGroup, 'network');

  // 4. Hardware Zone: 65% Mechanical Keyboard, Diagnostic USB & Headset
  const hardwareGroup = new THREE.Group();
  workbench.add(hardwareGroup);

  const keyboard = new THREE.Group();
  keyboard.position.set(-0.28, 0.115, 0.44);
  keyboard.rotation.x = 0.08;
  hardwareGroup.add(keyboard);

  const kbFrame = new THREE.Mesh(
    createRoundedBoxGeo(1.42, 0.062, 0.5, 0.016),
    matAnodizedDark
  );
  kbFrame.castShadow = true;
  kbFrame.receiveShadow = true;
  keyboard.add(kbFrame);

  const kbPlate = new THREE.Mesh(
    new THREE.BoxGeometry(1.34, 0.01, 0.42),
    matPortDark
  );
  kbPlate.position.set(0, 0.028, 0);
  keyboard.add(kbPlate);

  // Keycap rows
  const rowZOffsets = [-0.15, -0.05, 0.05, 0.15];
  let enterKeyMesh = null;
  let enterKeyBaseY = 0.046;

  rowZOffsets.forEach((rz, rIdx) => {
    if (rIdx < 3) {
      const cols = 12;
      for (let c = 0; c < cols; c++) {
        const isEsc = rIdx === 0 && c === 0;
        const isEnter = rIdx === 2 && c === cols - 1;
        const kw = isEnter ? 0.12 : 0.084;
        const kx = isEnter ? -0.58 + c * 0.105 + 0.015 : -0.58 + c * 0.105;
        const keyMat = isEsc ? matAccent : isEnter ? matOffWhite : matKeycapDark;
        const cap = new THREE.Mesh(
          createRoundedBoxGeo(kw, 0.032, 0.076, 0.008),
          keyMat
        );
        cap.position.set(kx, enterKeyBaseY, rz);
        cap.castShadow = true;
        keyboard.add(cap);
        if (isEnter) enterKeyMesh = cap;
      }
    } else {
      // Bottom row with spacebar
      const bottomLayout = [
        { x: -0.56, w: 0.1 },
        { x: -0.43, w: 0.1 },
        { x: -0.05, w: 0.52 },
        { x: 0.34, w: 0.1 },
        { x: 0.47, w: 0.1 },
        { x: 0.59, w: 0.09 }
      ];
      bottomLayout.forEach((k) => {
        const cap = new THREE.Mesh(
          createRoundedBoxGeo(k.w, 0.032, 0.076, 0.008),
          matKeycapDark
        );
        cap.position.set(k.x, enterKeyBaseY, rz);
        cap.castShadow = true;
        keyboard.add(cap);
      });
    }
  });

  // USB Diagnostic Drive resting near keyboard
  const usbDrive = new THREE.Group();
  usbDrive.position.set(0.68, 0.105, 0.52);
  usbDrive.rotation.y = 0.42;
  hardwareGroup.add(usbDrive);

  const usbBody = new THREE.Mesh(
    createRoundedBoxGeo(0.22, 0.032, 0.076, 0.008),
    matBrushedMetal
  );
  usbBody.castShadow = true;
  usbDrive.add(usbBody);

  const usbTip = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.02, 0.054),
    matOffWhite
  );
  usbTip.position.set(0.13, 0, 0);
  usbDrive.add(usbTip);

  const usbRing = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.034, 0.078),
    matAccent
  );
  usbRing.position.set(0.08, 0, 0);
  usbDrive.add(usbRing);

  // Helpdesk Headset on Minimal Aluminum Stand
  const headsetGroup = new THREE.Group();
  headsetGroup.position.set(1.24, 0.085, 0.54);
  headsetGroup.rotation.y = -0.38;
  hardwareGroup.add(headsetGroup);

  const hsStandBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.2, 0.026, 24),
    matBrushedMetal
  );
  hsStandBase.position.y = 0.013;
  hsStandBase.castShadow = true;
  hsStandBase.receiveShadow = true;
  headsetGroup.add(hsStandBase);

  const hsStandStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.58, 16),
    matBrushedMetal
  );
  hsStandStem.position.y = 0.3;
  hsStandStem.castShadow = true;
  headsetGroup.add(hsStandStem);

  const hsHeadband = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.022, 12, 28, Math.PI),
    matAnodizedDark
  );
  hsHeadband.position.y = 0.45;
  hsHeadband.castShadow = true;
  headsetGroup.add(hsHeadband);

  [-0.15, 0.15].forEach((cupX) => {
    const earCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.082, 0.058, 24),
      matAnodizedDark
    );
    earCup.rotation.z = Math.PI / 2;
    earCup.position.set(cupX, 0.37, 0);
    earCup.castShadow = true;
    headsetGroup.add(earCup);

    const earTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.008, 8, 24),
      matBrushedMetal
    );
    earTrim.rotation.y = Math.PI / 2;
    earTrim.position.set(cupX + (cupX > 0 ? 0.03 : -0.03), 0.37, 0);
    headsetGroup.add(earTrim);
  });

  // Mic boom
  const micCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.17, 0.34, 0.02),
    new THREE.Vector3(-0.16, 0.28, 0.14),
    new THREE.Vector3(-0.08, 0.26, 0.21)
  ]);
  const micBoom = new THREE.Mesh(
    new THREE.TubeGeometry(micCurve, 12, 0.008, 8, false),
    matBrushedMetal
  );
  headsetGroup.add(micBoom);

  tagInteractive(hardwareGroup, 'hardware');

  // Interaction & State
  let currentPreset = 'overview';
  let currentTicket = 0;
  let currentStage = 0;
  let keyPressDepth = 0;

  let userYaw = 0;
  let userPitch = 0;
  let targetUserYaw = 0;
  let targetUserPitch = 0;
  let hoverParallaxX = 0;
  let hoverParallaxY = 0;

  const camPosCurrent = PRESETS.overview.pos.clone();
  const camTargetCurrent = PRESETS.overview.target.clone();

  function syncToolbarReadout() {
    const ticket = TICKETS[currentTicket];
    const stage = STAGES[currentStage];
    if (ticketReadoutEl) {
      ticketReadoutEl.innerHTML = `<span class="mono-id">${ticket.id}</span> · <strong>${ticket.title}</strong> · <span>${stage.label}</span>`;
    }
    if (statusDotEl) {
      statusDotEl.style.backgroundColor = stage.color;
    }
    diagLedMat.color.setHex(stage.ledHex);
    screenBounceLight.color.setHex(stage.ledHex);
  }

  function updateConsoleTexture() {
    drawConsoleScreen(screenCtx, 1024, 640, currentTicket, currentStage);
    screenTexture.needsUpdate = true;
    syncToolbarReadout();
  }

  function setPreset(presetKey) {
    if (!PRESETS[presetKey]) return;
    currentPreset = presetKey;
    targetUserYaw = 0;
    targetUserPitch = 0;
    presetButtons.forEach((btn) => {
      const active = btn.dataset.preset === presetKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function triggerDiagnosticCycle() {
    if (currentStage < STAGES.length - 1) {
      currentStage += 1;
    } else {
      currentStage = 0;
      currentTicket = (currentTicket + 1) % TICKETS.length;
    }
    keyPressDepth = 1;
    updateConsoleTexture();
  }

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setPreset(btn.dataset.preset);
    });
  });

  if (diagBtn) {
    diagBtn.addEventListener('click', triggerDiagnosticCycle);
  }

  // Pointer Orbit & Raycasting
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragMoved = 0;
  let hoveredModule = null;

  function updateRayHover(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    hoverParallaxX = pointerNDC.x * 0.06;
    hoverParallaxY = pointerNDC.y * 0.04;

    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    const hitModule = hits.length > 0 ? hits[0].object.userData.moduleKey : null;

    if (hitModule !== hoveredModule) {
      hoveredModule = hitModule;
      if (tooltipEl) {
        if (hoveredModule && MODULE_META[hoveredModule]) {
          tooltipEl.textContent = MODULE_META[hoveredModule].label;
        } else {
          tooltipEl.textContent = 'Drag to orbit · Click component';
        }
      }
      canvas.style.cursor = isDragging ? 'grabbing' : hoveredModule ? 'pointer' : 'grab';
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragMoved = 0;
    canvas.classList.add('is-dragging');
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (isDragging) {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragMoved += Math.abs(dx) + Math.abs(dy);

      targetUserYaw = THREE.MathUtils.clamp(targetUserYaw - dx * 0.0055, -0.78, 0.78);
      targetUserPitch = THREE.MathUtils.clamp(targetUserPitch + dy * 0.0042, -0.22, 0.36);
    } else {
      updateRayHover(e.clientX, e.clientY);
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    canvas.classList.remove('is-dragging');
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    if (dragMoved < 6) {
      updateRayHover(e.clientX, e.clientY);
      if (hoveredModule && MODULE_META[hoveredModule]) {
        const targetPreset = MODULE_META[hoveredModule].preset;
        if (targetPreset === 'console' && currentPreset === 'console') {
          triggerDiagnosticCycle();
        } else {
          setPreset(targetPreset);
        }
      }
    }
  });

  canvas.addEventListener('pointerleave', () => {
    hoverParallaxX = 0;
    hoverParallaxY = 0;
  });

  // Keyboard shortcuts (1-4, R)
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === '1' || e.key.toLowerCase() === 'r') setPreset('overview');
    else if (e.key === '2') setPreset('console');
    else if (e.key === '3') setPreset('network');
    else if (e.key === '4') setPreset('hardware');
  });

  // Sizing & ResizeObserver
  function resizeCanvas() {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (w <= 0 || h <= 0) return;
    const aspect = w / h;
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.fov = aspect < 1.25 ? 45 : 36;
    camera.updateProjectionMatrix();
    camera.lookAt(camTargetCurrent);
    renderer.render(scene, camera);
  }

  resizeCanvas();
  const resizeObs = new ResizeObserver(resizeCanvas);
  resizeObs.observe(wrap);

  // Offscreen Pause via IntersectionObserver
  let isVisible = true;
  const visObs = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) {
        renderer.render(scene, camera);
      }
    },
    { threshold: 0.01 }
  );
  visObs.observe(wrap);

  syncToolbarReadout();

  // Render Loop
  let lastTime = performance.now();
  let ledClock = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    ledClock += dt;

    const damp = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);

    userYaw += (targetUserYaw - userYaw) * damp;
    userPitch += (targetUserPitch - userPitch) * damp;

    const preset = PRESETS[currentPreset];
    camTargetCurrent.lerp(preset.target, damp);

    // Compute orbited camera position around preset target
    const offset = preset.pos.clone().sub(preset.target);
    const radius = offset.length();
    const baseTheta = Math.atan2(offset.x, offset.z);
    const basePhi = Math.acos(THREE.MathUtils.clamp(offset.y / radius, -0.95, 0.95));

    const theta = baseTheta + userYaw + (reducedMotion ? 0 : hoverParallaxX);
    const phi = THREE.MathUtils.clamp(
      basePhi - userPitch - (reducedMotion ? 0 : hoverParallaxY),
      0.32,
      1.36
    );

    const desiredPos = new THREE.Vector3(
      camTargetCurrent.x + radius * Math.sin(phi) * Math.sin(theta),
      camTargetCurrent.y + radius * Math.cos(phi),
      camTargetCurrent.z + radius * Math.sin(phi) * Math.cos(theta)
    );

    camPosCurrent.lerp(desiredPos, damp);
    camera.position.copy(camPosCurrent);
    camera.lookAt(camTargetCurrent);

    // Subtle mechanical Enter key depression feedback
    if (enterKeyMesh) {
      if (keyPressDepth > 0.001) {
        keyPressDepth *= Math.exp(-10 * dt);
        enterKeyMesh.position.y = enterKeyBaseY - keyPressDepth * 0.022;
      } else {
        enterKeyMesh.position.y = enterKeyBaseY;
      }
    }

    // Subtle Ethernet link activity LED blink (realistic switch cadence)
    if (!reducedMotion) {
      portLinkLeds.forEach((item) => {
        if (!item.active) return;
        const pulse = Math.sin(ledClock * 4.2 + item.phase);
        item.mesh.material.color.setHex(pulse > -0.35 ? 0x4cc38a : 0x1a382c);
      });
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHelpdeskWorkbench);
} else {
  initHelpdeskWorkbench();
}
