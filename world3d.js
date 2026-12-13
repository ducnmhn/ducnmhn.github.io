/* =========================================================
   MDmedical — Giao thời Xuân Sắc 3D Floating World (Three.js)
   Two pastel floating islands connected by a golden arched bridge
   over a shimmering waterfall, with clickable 3D milestones.
   ========================================================= */

(function () {
  const canvas = document.getElementById('world-canvas');
  if (!canvas) return;

  // Fallback if Three.js CDN is offline
  if (typeof THREE === 'undefined') {
    canvas.style.background = "url('assets/images/kv-map.jpg') center/cover no-repeat";
    const m1 = document.getElementById('marker-giao-thoi');
    const m2 = document.getElementById('marker-passport');
    const m3 = document.getElementById('marker-xuan-sac');
    if (m1) { m1.style.left = '34%'; m1.style.top = '42%'; }
    if (m2) { m2.style.left = '48%'; m2.style.top = '58%'; }
    if (m3) { m3.style.left = '65%'; m3.style.top = '68%'; }
    window.MDWorld3D = { flyTo: () => {} };
    return;
  }

  const stage = document.getElementById('world-3d');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(stage.clientWidth, stage.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xf9dcec, 0.022);

  const camera = new THREE.PerspectiveCamera(42, stage.clientWidth / stage.clientHeight, 0.1, 120);

  // Soft pastel lighting matching KV sunrise
  const hemiLight = new THREE.HemisphereLight(0xfff6fa, 0xe8b5d4, 1.05);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff3dc, 1.15);
  sunLight.position.set(10, 14, -10);
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xffc7e2, 0.65);
  rimLight.position.set(-10, 8, 12);
  scene.add(rimLight);

  const warmPoint = new THREE.PointLight(0xffe1b5, 0.85, 22);
  warmPoint.position.set(0, 4, 2);
  scene.add(warmPoint);

  // Reusable Materials
  const matGold = new THREE.MeshStandardMaterial({ color: 0xe6bc76, roughness: 0.28, metalness: 0.65 });
  const matGoldGlow = new THREE.MeshStandardMaterial({ color: 0xf9e3b2, emissive: 0xd9a04c, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.5 });
  const matCrimson = new THREE.MeshStandardMaterial({ color: 0xb81251, roughness: 0.38, metalness: 0.12 });
  const matIsland1Top = new THREE.MeshStandardMaterial({ color: 0xf4d5ee, roughness: 0.55, metalness: 0.05 });
  const matIsland1Cliff = new THREE.MeshStandardMaterial({ color: 0xe7c1df, roughness: 0.65, metalness: 0.08 });
  const matIsland2Top = new THREE.MeshStandardMaterial({ color: 0xfcd8e8, roughness: 0.52, metalness: 0.05 });
  const matIsland2Cliff = new THREE.MeshStandardMaterial({ color: 0xf1b9d2, roughness: 0.62, metalness: 0.08 });
  const matPad = new THREE.MeshStandardMaterial({ color: 0xfff7ee, emissive: 0xf6c9df, emissiveIntensity: 0.28, roughness: 0.35, metalness: 0.1 });
  const matLeaf = new THREE.MeshStandardMaterial({ color: 0x7cb88b, roughness: 0.55 });
  const matBark = new THREE.MeshStandardMaterial({ color: 0x8b4c5e, roughness: 0.78 });
  const matBlossom1 = new THREE.MeshStandardMaterial({ color: 0xffb7d5, emissive: 0xff8fb9, emissiveIntensity: 0.15, roughness: 0.55 });
  const matBlossom2 = new THREE.MeshStandardMaterial({ color: 0xffe0ef, emissive: 0xffb3d1, emissiveIntensity: 0.18, roughness: 0.5 });
  const matCloud = new THREE.MeshStandardMaterial({ color: 0xfff8fc, emissive: 0xfce1f0, emissiveIntensity: 0.25, roughness: 0.9, transparent: true, opacity: 0.9 });
  const matWater = new THREE.MeshStandardMaterial({ color: 0xaad9f7, emissive: 0x6db9eb, emissiveIntensity: 0.4, roughness: 0.18, metalness: 0.15, transparent: true, opacity: 0.85 });

  const clickables = [];
  const animatedPads = [];
  const animatedFlags = [];

  // Helper: Scalloped floating island builder
  function createScallopedIsland(radiusX, radiusZ, height, topMat, cliffMat, zoneId) {
    const group = new THREE.Group();
    const shape = new THREE.Shape();
    const lobes = 10;
    const pts = 96;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const wave = 1 + 0.095 * Math.sin(a * lobes) + 0.04 * Math.cos(a * 5);
      const x = Math.cos(a) * radiusX * wave;
      const y = Math.sin(a) * radiusZ * wave;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }

    // Top plateau
    const topGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 3
    });
    topGeo.rotateX(Math.PI / 2);
    const topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.userData.zone = zoneId;
    group.add(topMesh);
    clickables.push(topMesh);

    // Golden edge rim
    const rimGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.11,
      bevelSegments: 2
    });
    rimGeo.rotateX(Math.PI / 2);
    const rimMesh = new THREE.Mesh(rimGeo, matGold);
    rimMesh.position.y = -0.05;
    group.add(rimMesh);

    // Tapered cliff base
    const cliffGeo = new THREE.CylinderGeometry((radiusX + radiusZ) * 0.46, (radiusX + radiusZ) * 0.18, height, 18, 1);
    const cliffMesh = new THREE.Mesh(cliffGeo, cliffMat);
    cliffMesh.position.y = -height * 0.5 - 0.25;
    cliffMesh.scale.set(radiusX / ((radiusX + radiusZ) * 0.5), 1, radiusZ / ((radiusX + radiusZ) * 0.5));
    cliffMesh.userData.zone = zoneId;
    group.add(cliffMesh);
    clickables.push(cliffMesh);

    return group;
  }

  // Helper: 7 glowing milestone pads + dotted trail
  function addMilestonesToIsland(parent, coords, zoneId) {
    const curvePts = [];
    coords.forEach(([x, z], idx) => {
      const padGroup = new THREE.Group();
      padGroup.position.set(x, 0.14, z);

      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.12, 24), matPad);
      disc.userData.zone = zoneId;
      disc.userData.milestoneIndex = idx;
      padGroup.add(disc);
      clickables.push(disc);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.035, 10, 28), matGoldGlow);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.04;
      padGroup.add(ring);

      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), matCrimson);
      gem.position.y = 0.24;
      padGroup.add(gem);

      parent.add(padGroup);
      animatedPads.push({ gem, ring, phase: idx * 0.7 });
      curvePts.push(new THREE.Vector3(x, 0.15, z));
    });

    // Luminous dotted path connecting pads
    const curve = new THREE.CatmullRomCurve3(curvePts);
    const dotGeo = new THREE.SphereGeometry(0.045, 8, 8);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let t = 0; t <= 1; t += 0.035) {
      const p = curve.getPoint(t);
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.copy(p);
      parent.add(dot);
    }
  }

  // Helper: Pennant flag
  function createFlag(zoneId) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.35, 12), matGold);
    pole.position.y = 1.15;
    g.add(pole);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), matGoldGlow);
    finial.position.y = 2.38;
    g.add(finial);

    const bannerGeo = new THREE.PlaneGeometry(1.45, 0.58, 12, 2);
    bannerGeo.translate(0.74, 0, 0);
    const bannerMat = new THREE.MeshStandardMaterial({
      color: 0xc9165c,
      emissive: 0x740d2a,
      emissiveIntensity: 0.22,
      roughness: 0.35,
      side: THREE.DoubleSide
    });
    const banner = new THREE.Mesh(bannerGeo, bannerMat);
    banner.position.y = 1.98;
    banner.userData.zone = zoneId;
    g.add(banner);
    clickables.push(banner);
    animatedFlags.push(banner);

    return g;
  }

  // Helper: Golden Hourglass (Giao Thời centerpiece)
  function createHourglass() {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, 0.16, 20), matGold);
    base.position.y = 0.08;
    g.add(base);

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 0.16, 20), matGold);
    topCap.position.y = 1.72;
    g.add(topCap);

    // 4 pillars
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.56, 8), matGold);
      rod.position.set(Math.cos(a) * 0.42, 0.9, Math.sin(a) * 0.42);
      g.add(rod);
    }

    // Glass bulbs
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.42
    });
    const bulbTop = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.78, 20), glassMat);
    bulbTop.rotation.x = Math.PI;
    bulbTop.position.y = 1.29;
    g.add(bulbTop);

    const bulbBot = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.78, 20), glassMat);
    bulbBot.position.y = 0.51;
    g.add(bulbBot);

    // Glowing rose sand
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xf278a8, emissive: 0xd9387b, emissiveIntensity: 0.45, roughness: 0.4 });
    const sandTop = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.4, 16), sandMat);
    sandTop.rotation.x = Math.PI;
    sandTop.position.y = 1.12;
    g.add(sandTop);

    const sandBot = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.42, 16), sandMat);
    sandBot.position.y = 0.34;
    g.add(sandBot);

    return g;
  }

  // Helper: Cherry Blossom Tree (Xuân Sắc)
  function createBlossomTree(scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, 1.15, 10), matBark);
    trunk.position.y = 0.55;
    trunk.rotation.z = 0.12;
    g.add(trunk);

    const puffs = [
      [0.0, 1.25, 0.0, 0.56, matBlossom1],
      [-0.42, 1.08, 0.18, 0.42, matBlossom2],
      [0.44, 1.12, -0.14, 0.44, matBlossom1],
      [0.12, 1.48, 0.25, 0.36, matBlossom2],
      [-0.22, 1.38, -0.26, 0.38, matBlossom1]
    ];
    puffs.forEach(([x, y, z, r, mat]) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat);
      m.position.set(x, y, z);
      g.add(m);
    });
    g.scale.setScalar(scale);
    return g;
  }

  // Helper: Sprouting leaves (Giao Thời)
  function createSprout(scale = 1) {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.35, 6), matLeaf);
    stem.position.y = 0.18;
    g.add(stem);
    const leafGeo = new THREE.SphereGeometry(0.14, 8, 8);
    leafGeo.scale(1.6, 0.45, 0.7);
    const l1 = new THREE.Mesh(leafGeo, matLeaf);
    l1.position.set(0.14, 0.35, 0);
    l1.rotation.z = 0.4;
    g.add(l1);
    const l2 = new THREE.Mesh(leafGeo, matLeaf);
    l2.position.set(-0.14, 0.32, 0.04);
    l2.rotation.z = -0.5;
    g.add(l2);
    g.scale.setScalar(scale);
    return g;
  }

  // =========================================================
  // BUILD WORLD OBJECTS
  // =========================================================
  const worldRoot = new THREE.Group();
  scene.add(worldRoot);

  // 1. UPPER ISLAND: GIAO THỜI
  const island1 = createScallopedIsland(3.75, 2.75, 1.75, matIsland1Top, matIsland1Cliff, 'giao-thoi');
  island1.position.set(-2.3, 1.35, -1.75);
  worldRoot.add(island1);

  const hourglass = createHourglass();
  hourglass.position.set(-2.55, 0.12, 0.35);
  hourglass.userData.zone = 'giao-thoi';
  island1.add(hourglass);

  const flag1 = createFlag('giao-thoi');
  flag1.position.set(-2.35, 0.15, -1.25);
  flag1.rotation.y = 0.25;
  island1.add(flag1);

  addMilestonesToIsland(island1, [
    [-1.4, -1.2],
    [0.1, -1.3],
    [1.65, -1.1],
    [-0.75, -0.05],
    [0.95, 0.0],
    [-1.2, 1.15],
    [0.45, 1.15]
  ], 'giao-thoi');

  [[-1.9, 1.4], [2.25, -0.2], [0.85, -1.85], [1.9, 1.0]].forEach(([x, z], i) => {
    const sp = createSprout(0.85 + (i % 2) * 0.25);
    sp.position.set(x, 0.12, z);
    island1.add(sp);
  });

  // 2. LOWER ISLAND: XUÂN SẮC
  const island2 = createScallopedIsland(3.95, 2.95, 1.9, matIsland2Top, matIsland2Cliff, 'xuan-sac');
  island2.position.set(2.3, -0.85, 2.15);
  worldRoot.add(island2);

  const flag2 = createFlag('xuan-sac');
  flag2.position.set(2.15, 0.15, -1.55);
  flag2.rotation.y = -0.2;
  island2.add(flag2);

  addMilestonesToIsland(island2, [
    [-1.1, -1.25],
    [0.55, -1.2],
    [2.1, -1.0],
    [-0.35, 0.05],
    [1.35, 0.05],
    [-1.35, 1.3],
    [0.55, 1.35]
  ], 'xuan-sac');

  [[-2.45, -0.35, 1.15], [-2.75, 1.05, 0.85], [2.4, 0.95, 1.0], [1.5, -1.75, 0.72]].forEach(([x, z, s]) => {
    const tree = createBlossomTree(s);
    tree.position.set(x, 0.12, z);
    island2.add(tree);
  });

  // 3. GOLDEN ARCHED BRIDGE + SHIMMERING WATERFALL (PASSPORT CHECKPOINT)
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(0.05, 0.28, 0.2);
  bridgeGroup.rotation.y = -0.68;
  worldRoot.add(bridgeGroup);

  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.85, 0.88, 0),
    new THREE.Vector3(-0.7, 0.72, 0),
    new THREE.Vector3(0.45, 0.28, 0),
    new THREE.Vector3(1.85, -0.78, 0)
  ]);
  const deckGeo = new THREE.TubeGeometry(archCurve, 28, 0.42, 8, false);
  deckGeo.scale(1, 0.24, 1.5);
  const deckMesh = new THREE.Mesh(deckGeo, matGoldGlow);
  deckMesh.userData.zone = 'passport';
  bridgeGroup.add(deckMesh);
  clickables.push(deckMesh);

  // Bridge handrails
  [-0.54, 0.54].forEach((zOff) => {
    const railPts = archCurve.getPoints(20).map((p) => new THREE.Vector3(p.x, p.y + 0.36, zOff));
    const railCurve = new THREE.CatmullRomCurve3(railPts);
    const rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 24, 0.045, 8, false), matGold);
    bridgeGroup.add(rail);

    for (let i = 0; i < railPts.length; i += 4) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.36, 8), matGold);
      post.position.set(railPts[i].x, railPts[i].y - 0.18, zOff);
      bridgeGroup.add(post);
    }
  });

  // Shimmering Waterfall Ribbon beneath the bridge
  const waterfallGroup = new THREE.Group();
  waterfallGroup.position.set(-0.9, -0.65, 0.45);
  worldRoot.add(waterfallGroup);

  for (let i = 0; i < 3; i++) {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(0.65 - i * 0.12, 3.4, 0.18), matWater);
    wf.position.set((i - 1) * 0.58, -0.15 * i, i * 0.12);
    wf.rotation.z = -0.06;
    waterfallGroup.add(wf);
  }

  // 4. BACKGROUND PASTEL MOUNTAINS & GLOWING SUNRISE
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(2.4, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff8e4 })
  );
  sunOrb.position.set(4.5, 4.8, -16);
  scene.add(sunOrb);

  const mtnMat = new THREE.MeshStandardMaterial({ color: 0xf2c7e4, roughness: 0.85, transparent: true, opacity: 0.72 });
  [
    [-12, -2, -16, 6, 8],
    [-4, -2.5, -18, 7, 9],
    [6, -2.2, -17, 6.5, 8.5],
    [14, -2.4, -15, 7, 9]
  ].forEach(([x, y, z, r, h]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), mtnMat);
    cone.position.set(x, y, z);
    scene.add(cone);
  });

  // 5. FLUFFY FLOATING PASTEL CLOUDS
  const cloudGroup = new THREE.Group();
  scene.add(cloudGroup);
  const cloudCoords = [
    [-6.5, -1.6, -2.2, 1.5], [-4.8, -2.2, 1.8, 1.3], [-1.8, -2.8, 3.6, 1.6],
    [5.8, -2.5, 3.4, 1.5], [6.6, -1.2, -1.5, 1.7], [0.2, -3.2, -4.5, 1.9],
    [-7.5, 0.8, -5.5, 1.8], [7.8, 1.2, -6.0, 1.6]
  ];
  cloudCoords.forEach(([x, y, z, s]) => {
    const c = new THREE.Group();
    [[0, 0, 0, 1], [0.85, -0.1, 0.2, 0.78], [-0.85, -0.12, -0.1, 0.75], [0.2, 0.38, -0.1, 0.65]].forEach(([px, py, pz, pr]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 12), matCloud);
      puff.position.set(px, py, pz);
      c.add(puff);
    });
    c.position.set(x, y, z);
    c.scale.setScalar(s);
    cloudGroup.add(c);
  });

  // 6. FLOATING SAKURA PETALS & GOLDEN SPARKLES
  const particleCount = 140;
  const pPositions = new Float32Array(particleCount * 3);
  const pColors = new Float32Array(particleCount * 3);
  const colPink = new THREE.Color(0xff9cc7);
  const colGold = new THREE.Color(0xf9df9d);
  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 20;
    pPositions[i * 3 + 1] = (Math.random() - 0.2) * 11;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 16;
    const c = i % 3 === 0 ? colGold : colPink;
    pColors[i * 3] = c.r;
    pColors[i * 3 + 1] = c.g;
    pColors[i * 3 + 2] = c.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
  const pMat = new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, opacity: 0.85 });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // =========================================================
  // CAMERA WAYPOINTS & SMOOTH FLIGHT
  // =========================================================
  function getWaypoints() {
    const isMobile = window.innerWidth <= 768;
    return {
      overview: {
        pos: new THREE.Vector3(isMobile ? 0.3 : -0.6, isMobile ? 7.2 : 5.7, isMobile ? 16.5 : 13.6),
        look: new THREE.Vector3(isMobile ? 0.0 : -1.1, isMobile ? 0.45 : 0.25, 0.2)
      },
      'giao-thoi': {
        pos: new THREE.Vector3(-2.6, 4.8, isMobile ? 6.2 : 4.5),
        look: new THREE.Vector3(-2.1, 1.4, -1.6)
      },
      passport: {
        pos: new THREE.Vector3(-1.2, 3.6, isMobile ? 7.0 : 5.5),
        look: new THREE.Vector3(0.05, 0.2, 0.2)
      },
      'xuan-sac': {
        pos: new THREE.Vector3(3.1, 3.0, isMobile ? 10.2 : 8.4),
        look: new THREE.Vector3(2.2, -0.6, 2.0)
      }
    };
  }

  let currentKey = 'overview';
  let waypoints = getWaypoints();
  const targetCamPos = waypoints.overview.pos.clone();
  const targetLookAt = waypoints.overview.look.clone();
  const currentLookAt = waypoints.overview.look.clone();
  camera.position.copy(targetCamPos);

  // Gentle drag-orbit offset
  let isDragging = false;
  let pointerDownX = 0;
  let pointerDownY = 0;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let targetDragX = 0;
  let targetDragY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = (e.clientX - pointerDownX) * 0.008;
    const dy = (e.clientY - pointerDownY) * 0.005;
    targetDragX = Math.max(-2.6, Math.min(2.6, targetDragX + dx));
    targetDragY = Math.max(-1.1, Math.min(1.4, targetDragY - dy));
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  });

  window.addEventListener('pointerup', () => { isDragging = false; });

  // Raycast click on 3D islands/bridge
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let clickStart = { x: 0, y: 0 };
  canvas.addEventListener('pointerdown', (e) => { clickStart = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - clickStart.x, e.clientY - clickStart.y) > 8) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickables, false);
    if (hits.length > 0 && hits[0].object.userData.zone) {
      const z = hits[0].object.userData.zone;
      if (window.MDApp && window.MDApp.selectZone) {
        window.MDApp.selectZone(z, true);
      }
    }
  });

  // 3D-to-2D Anchors for HTML Markers
  const markerAnchors = [
    { el: document.getElementById('marker-giao-thoi'), pos: new THREE.Vector3(-2.3, 3.6, -2.5) },
    { el: document.getElementById('marker-passport'), pos: new THREE.Vector3(0.05, 1.55, 0.25) },
    { el: document.getElementById('marker-xuan-sac'), pos: new THREE.Vector3(2.8, 1.55, 1.1) }
  ];

  const heroCardEl = document.querySelector('.hero-title-card');

  function updateMarkers() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const isMobile = w <= 768;
    const stageTop = stage.getBoundingClientRect().top;
    const cardBottom = heroCardEl ? (heroCardEl.getBoundingClientRect().bottom - stageTop) : 260;
    const minY = isMobile ? Math.max(255, cardBottom + 26) : 110;
    const maxY = isMobile ? h - 120 : h - 98;
    markerAnchors.forEach(({ el, pos }) => {
      if (!el) return;
      const v = pos.clone().project(camera);
      if (v.z > 1) {
        el.style.opacity = '0';
        return;
      }
      const x = (v.x * 0.5 + 0.5) * w;
      const y = (-v.y * 0.5 + 0.5) * h;
      const halfW = (el.offsetWidth || 140) * 0.5 + 12;
      let clampedX = Math.max(halfW, Math.min(w - halfW, x));
      let clampedY = Math.max(minY, Math.min(maxY, y));
      // Keep desktop markers clear of the top-left HUD title card
      if (!isMobile && clampedY < 310 && clampedX - halfW < 395) {
        clampedX = Math.min(w - halfW, 395 + halfW);
      }
      el.style.left = `${clampedX}px`;
      el.style.top = `${clampedY}px`;
      el.style.opacity = '1';
    });
  }

  function flyTo(key) {
    waypoints = getWaypoints();
    if (!waypoints[key]) return;
    currentKey = key;
    targetCamPos.copy(waypoints[key].pos);
    targetLookAt.copy(waypoints[key].look);
    targetDragX = 0;
    targetDragY = 0;
  }

  window.MDWorld3D = { flyTo };

  // Resize handler
  window.addEventListener('resize', () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    waypoints = getWaypoints();
    targetCamPos.copy(waypoints[currentKey].pos);
    targetLookAt.copy(waypoints[currentKey].look);
  });

  // Main Animation Loop
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Gentle levitation of islands
    island1.position.y = 1.35 + Math.sin(t * 0.9) * 0.09;
    island2.position.y = -0.85 + Math.sin(t * 0.9 + 1.4) * 0.09;
    hourglass.rotation.y = t * 0.35;

    // Animated gems & rings on stepping pads
    animatedPads.forEach((p) => {
      p.gem.rotation.y = t * 1.4 + p.phase;
      p.gem.position.y = 0.24 + Math.sin(t * 2.2 + p.phase) * 0.05;
    });

    // Flag wave
    animatedFlags.forEach((f, idx) => {
      f.rotation.y = Math.sin(t * 2.1 + idx) * 0.14;
    });

    // Drift clouds & sakura petals
    cloudGroup.position.x = Math.sin(t * 0.25) * 0.45;
    const posArr = particles.geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      posArr[i * 3 + 1] -= 0.008;
      posArr[i * 3] += Math.sin(t + i) * 0.0025;
      if (posArr[i * 3 + 1] < -3.5) posArr[i * 3 + 1] = 7.5;
    }
    particles.geometry.attributes.position.needsUpdate = true;

    // Smooth camera interpolation + gentle idle sway
    dragOffsetX += (targetDragX - dragOffsetX) * 0.08;
    dragOffsetY += (targetDragY - dragOffsetY) * 0.08;

    const desiredPos = targetCamPos.clone();
    desiredPos.x += dragOffsetX + Math.sin(t * 0.35) * 0.14;
    desiredPos.y += dragOffsetY + Math.cos(t * 0.45) * 0.08;

    camera.position.lerp(desiredPos, 0.065);
    currentLookAt.lerp(targetLookAt, 0.07);
    camera.lookAt(currentLookAt);

    renderer.render(scene, camera);
    updateMarkers();
  }

  animate();
})();
