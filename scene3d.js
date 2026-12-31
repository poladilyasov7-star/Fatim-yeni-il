(() => {
  if (!window.THREE) return;
  const T = THREE, rnd = (a = 1) => (Math.random() - 0.5) * 2 * a;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, alpha: true }); }
  catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 16;
  scene.add(new T.HemisphereLight(0xffffff, 0x883344, 0.85));
  const sun = new T.DirectionalLight(0xffffff, 0.6); sun.position.set(4, 6, 8); scene.add(sun);
  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.position.z = Math.max(16, 11 / camera.aspect);
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();

  // 3D ürək
  const shape = new T.Shape();
  for (let i = 0; i <= 60; i++) {
    const t = i / 60 * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3 / 16, y = (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) / 16;
    i ? shape.lineTo(x, y) : shape.moveTo(x, y);
  }
  const geo = new T.ExtrudeGeometry(shape, { depth: 0.3, bevelThickness: 0.25, bevelSize: 0.12, bevelSegments: 5 });
  geo.center();
  const mats = [0xe3064f, 0xff5b8a, 0xff94b0, 0xffa64d].map(c => new T.MeshPhongMaterial({ color: c, shininess: 90 }));
  const heart = (i, s) => { const m = new T.Mesh(geo, mats[i % 4]); m.scale.setScalar(s); return m; };

  const big = new T.Group(), arrow = new T.Group(), tree = new T.Group(), rain = new T.Group();
  scene.add(big, arrow, tree, rain);
  big.add(heart(0, 2.6));

  const wood = new T.MeshPhongMaterial({ color: 0x5a2a2e });
  const part = (g, x, m = wood) => { const p = new T.Mesh(g, m); p.rotation.z = -Math.PI / 2; p.position.x = x; arrow.add(p); };
  part(new T.CylinderGeometry(0.07, 0.07, 4, 10), 0);
  part(new T.ConeGeometry(0.3, 0.7, 16), 2.3, mats[3]);
  part(new T.ConeGeometry(0.35, 0.8, 4), -1.9, mats[1]);

  // Uçuşan kiçik ürəklər
  for (let i = 0; i < 60; i++) {
    const m = heart(i, 0.15 + Math.random() * 0.25);
    m.position.set(rnd(8), rnd(11), rnd(5) - 3);
    rain.add(m);
  }

  // 3D ağac
  const branches = [], leaves = [], up = new T.Vector3(0, 1, 0);
  (function branch(start, dir, len, r, depth, delay) {
    const g = new T.CylinderGeometry(r * 0.65, r, len, 8); g.translate(0, len / 2, 0);
    const m = new T.Mesh(g, wood);
    m.position.copy(start); m.quaternion.setFromUnitVectors(up, dir);
    tree.add(m); branches.push({ m, delay });
    if (!depth) return;
    const end = start.clone().addScaledVector(dir, len);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + depth + rnd(0.4);
      const d = dir.clone().add(new T.Vector3(Math.cos(a) * 0.7, 0.15, Math.sin(a) * 0.7)).normalize();
      branch(end, d, len * 0.75, r * 0.65, depth - 1, delay + 0.45);
    }
  })(new T.Vector3(0, -6, 0), up.clone(), 3, 0.4, 4, 0);

  // Yarpaqlar ürək formasında
  for (let i = 0; i < 550; i++) {
    const t = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.3;
    const m = heart(i, 0);
    m.position.set(r * 16 * Math.sin(t) ** 3,
      1.4 + r * (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)),
      rnd(1.8 * (1 - r * 2.5)));
    m.rotation.set(rnd(0.5), rnd(1), rnd(0.5));
    tree.add(m);
    leaves.push({ m, delay: 2 + Math.random() * 3.5, s: 0.18 + Math.random() * 0.16 });
  }

  let mode = 's0', begin = 0;
  window.scene3d = id => { mode = id; begin = performance.now(); };
  const clamp = v => Math.min(1, Math.max(0, v));

  renderer.setAnimationLoop(now => {
    if (mode === 's5') return;
    const all = now / 1000, t = (now - begin) / 1000;
    big.visible = mode === 's0' || mode === 's1';
    arrow.visible = mode === 's1' && t > 1.8;
    tree.visible = mode === 's3';
    rain.visible = mode !== 's3';

    const hit = mode === 's1' && t > 2.9;
    big.position.y = mode === 's0' ? 4 : 0;
    big.scale.setScalar((mode === 's0' ? 0.65 : 1) * (1 + Math.abs(Math.sin(all * 3.5)) * 0.08 + (hit ? Math.max(0, 0.5 - (t - 2.9)) : 0)));
    big.rotation.y = Math.sin(all * 1.3) * 0.8;

    // Ox dərinlikdən gəlib ürəyə sancılır
    const k = clamp((t - 1.8) / 1.1);
    arrow.position.set(-9 * (1 - k), -4 * (1 - k), 1 + 6 * (1 - k));
    arrow.rotation.set(k < 1 ? all * 8 : 0, 0.45 * (1 - k), 0.35);

    rain.children.forEach((m, i) => {
      m.position.y += 0.015 + (i % 5) * 0.004;
      if (m.position.y > 11) m.position.y = -11;
      m.rotation.y += 0.02;
    });

    tree.rotation.y = Math.sin(t * 0.55) * 0.7;
    branches.forEach(b => b.m.scale.setScalar(clamp((t - b.delay) / 0.6) || 0.001));
    leaves.forEach(l => l.m.scale.setScalar(l.s * clamp((t - l.delay) / 0.5) || 0.001));
    renderer.render(scene, camera);
  });
})();
