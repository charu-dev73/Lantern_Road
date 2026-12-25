// Puts the garden together, moves the view as you scroll, and listens to your hand on the water.
{
  const canvas = document.getElementById('world'), fail = () => { document.getElementById('fail').hidden = false; document.getElementById('veil').classList.add('gone'); };
  let renderer = null;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { fail(); }
  if (renderer) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = innerWidth < 760;
    renderer.toneMapping = THREE.NoToneMapping; renderer.toneMappingExposure = 1.2; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = false;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, 1, 0.1, 500); scene.fog = new THREE.FogExp2(K.FOG, K.DENS);
    const sky = G.sky(), hills = G.mountains(), land = G.terrain(); scene.add(sky, hills, land);
    const stone = new K.Batch(), px = 5.4, pz = -21, deck = G.bridge(stone, -3); G.pavilion(stone, px, 0.75, pz, 1.12, -0.32); G.rocks(stone); G.pagoda(stone, -25, 1.2, -47, 1.25);
    const built = stone.mesh(); scene.add(built);
    // A low zigzag walkway to the pavilion: the turns were meant to slow you down.
    { const b = new K.Batch(), pts = [[17, -18], [14.4, -18], [14.4, -20.4], [11.6, -20.4], [11.6, -21.6], [9, -21.6]], box = new THREE.BoxGeometry(1, 1, 1); for (let i = 0; i < pts.length - 1; i++) { const [x, z] = pts[i], [u, w] = pts[i + 1], l = Math.hypot(u - x, w - z), a = Math.atan2(-(w - z), u - x); b.add(box, '#7c6550', (x + u) / 2, 0.72, (z + w) / 2, 0, a, 0, l + 1.1, 0.12, 1.3); [-1, 1].forEach((s) => { b.add(box, '#7a2f22', (x + u) / 2 + Math.sin(a) * 0.6 * s, 1.35, (z + w) / 2 + Math.cos(a) * 0.6 * s, 0, a, 0, l + 0.6, 0.07, 0.07); for (let k = 0; k <= l; k += 0.7) b.add(box, '#7a2f22', x + (u - x) * k / l + Math.sin(a) * 0.6 * s, 0.2, z + (w - z) * k / l + Math.cos(a) * 0.6 * s, 0, a, 0, 0.08, 2.3, 0.08); }); } scene.add(b.mesh()); }
    G.willow(scene, -14.2, 13.5, 9.5, 5); G.willow(scene, 14.6, 8.5, 8.6, 15); G.willow(scene, -13.8, -13.5, 9, 25); G.willow(scene, 17.5, -13, 8, 35); G.bamboo(scene);
    World.blossom(scene, [[-1, 18.5, 9.5, 41, 1.15], [1, 13.5, 10, 52, 1.2], [-1, 8.5, 12.5, 63, 1.55], [1, 0.8, 8.5, 74, 1.05], [-1, -7.5, 8.5, 85, 1.1], [1, -14.5, 9, 96, 0.9]]); World.reeds(scene); World.afloat(scene); World.village(hills, G.ridge);
    const lotus = G.lotus(scene), fish = G.fish(scene), river = G.riverLanterns(scene);

    // Lanterns: pavilion corners, bridge, and one on each near willow.
    const lamps = [], rot = (x, z) => [px + (x * Math.cos(-0.32) + z * Math.sin(-0.32)) * 1.12, pz + (-x * Math.sin(-0.32) + z * Math.cos(-0.32)) * 1.12];
    [[-3.5, 3.5], [3.5, 3.5], [-3.5, -3.5], [3.5, -3.5]].forEach(([x, z]) => { const p = rot(x, z); lamps.push(G.lantern(scene, p[0], 6.0, p[1], 0.72, 0.85)); });
    { const p = rot(0, 0); lamps.push(G.lantern(scene, p[0], 5.5, p[1], 0.95, 1.1)); }
    [-7.4, 7.4].forEach((x) => { lamps.push(G.lantern(scene, x, deck(x) + 0.75, -0.95, 0.62, 0.55)); });
    lamps.push(G.lantern(scene, -10.4, 5.2, 12.6, 0.8, 1), G.lantern(scene, 11.2, 4.6, 8.2, 0.7, 0.9));

    scene.add(new THREE.HemisphereLight('#5f8ea6', '#0e2622', 0.72));
    const front = new THREE.DirectionalLight('#7fb0c8', 0.42); front.position.set(12, 16, 30); scene.add(front);
    const moon = new THREE.DirectionalLight('#c4dcf0', 3.1); moon.position.copy(K.MOON).multiplyScalar(60).add(new THREE.Vector3(0, 12, -8)); moon.target.position.set(0, 0, -8); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -32, right: 32, top: 34, bottom: -34, near: 5, far: 130 }); moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.05; scene.add(moon, moon.target);
    const warm = (x, y, z, i, r) => { const l = new THREE.PointLight('#ff9445', i, r, 1.7); l.position.set(x, y, z); scene.add(l); return l; };
    const fires = [warm(px, 4.1, pz, 27, 20), warm(rot(-3, 3.4)[0], 5, rot(-3, 3.4)[1] + 0.6, 24, 16), warm(-7.4, 3.6, -0.4, 13, 10), warm(7.4, 3.6, -0.4, 13, 10), warm(-10.2, 4.2, 12.9, 16, 11)];

    // Drifting mist, low over the water and between the hills.
    const mist = [], mq = K.seed(70);
    for (let i = 0; i < 20; i++) { const far = true, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.mistTex, color: far ? '#2f525c' : '#6f9ca8', transparent: true, opacity: far ? 0.32 : 0, depthWrite: false, fog: false })); s.userData = { x: (mq() - 0.5) * (far ? 130 : 34), v: 0.12 + mq() * 0.25, w: far ? 75 : 24 }; s.position.set(s.userData.x, far ? 2 + mq() * 9 : 0.7 + mq() * 0.6, far ? -36 - mq() * 50 : 6 - mq() * 34); const k = far ? 30 + mq() * 26 : 11 + mq() * 8; s.scale.set(k, k * 0.42, 1); scene.add(s); mist.push(s); }

    // Lotus petals on the air, and fireflies.
    const fall = 170, pg = new THREE.PlaneGeometry(0.13, 0.2, 2, 3), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { const v = pp.getY(i) / 0.1; pp.setX(i, pp.getX(i) * (1 - 0.72 * v * v)); pp.setZ(i, 0.04 * v * v); }
    const petals = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: '#f7a9ba', emissive: '#c9607c', emissiveIntensity: 0.35, side: THREE.DoubleSide }), fall), pd = Array.from({ length: fall }, () => [(mq() - 0.5) * 26, mq() * 9, 24 - mq() * 50, mq() * 6.28, 0.16 + mq() * 0.2]), pO = new THREE.Object3D(); petals.frustumCulled = false; scene.add(petals);
    const flies = Array.from({ length: 34 }, () => { const s = K.glow('#d8e87a', 0.2, 0.9); s.userData = { x: (mq() > 0.5 ? 1 : -1) * (7 + mq() * 8), y: 0.6 + mq() * 2.6, z: 20 - mq() * 44, o: mq() * 6.28 }; scene.add(s); return s; });

    const M = new THREE.Matrix4().compose(new THREE.Vector3(px, 0.75, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.32, 0)), new THREE.Vector3(1.12, 1.12, 1.12));
    const boat = Story.boat(scene), friend = Story.friend(scene, M); lamps.push(boat.lamp); fires.push(boat.fire); const heart = Heart.make(scene, boat);

    const sky2 = Film.lanterns(scene, small ? 420 : 900), ember = new THREE.HemisphereLight('#ff9a50', '#3a1a0a', 0); scene.add(ember); const film = Film.make(renderer), lines = [...document.querySelectorAll('section:not(.open) p')];
    const water = Water.make(renderer, scene, camera);
    const folk = People.make(scene, hills, river, heart, water);
    const past = Memories.make(scene, water, deck, heart.chime);
    water.under = [fish, friend.man, ...past.flat]; // hidden from the mirror: look for the friend's reflection
    water.above = scene.children.filter((o) => o !== land && o !== fish && o !== lotus && o !== water.mesh && !o.isLight);

    // The path of the view. Each stop: where you are, and what you look at.
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const eye = new THREE.CatmullRomCurve3([V(0.6, 2.05, 24.5), V(0.1, 1.75, 11.5), V(0.1, 1.7, -1), V(-0.7, 1.95, -9.6), V(0.4, 1.95, -13), V(3.3, 2.45, -14.9), V(-1.6, 1.75, -26.5)], false, 'centripetal');
    const look = new THREE.CatmullRomCurve3([V(0.4, 3.2, -8), V(0.4, 2.4, -10), V(3.4, 3, -21), V(-2.7, -0.7, -13.4), V(3.6, 3, -21), V(4.95, 1.72, -20.6), V(-6.5, 5.4, -62)], false, 'centripetal');
    const turn = [0, 0, 0, 0.45, 1.1, 1.89, 0.12], smooth = (a, b, x) => { const v = Math.min(1, Math.max(0, (x - a) / (b - a))); return v * v * (3 - 2 * v); };
    const sharp = [4.4, 14, 19, 5.2, 9, 6.4, 5];
    // The last stretch swings wide of the pavilion's corner before turning onto the lake.
    const away = new THREE.CubicBezierCurve3(V(3.3, 2.45, -14.9), V(-3, 2.2, -13.2), V(-4.5, 1.8, -18), V(-1.6, 1.75, -26.5));
    const heading = (v) => v > 5 / 6 ? 1.89 - 1.77 * smooth(0.3, 0.72, v * 6 - 5) : (() => { const i = Math.min(5, Math.floor(v * 6)), f = v * 6 - i; return turn[i] + (turn[i + 1] - turn[i]) * f * f * (3 - 2 * f); })();
    let quality = 1, p = 0, mx = 0, my = 0, lens = 46, sx = 0, sy = 0, W = 0, H = 0;
    const target = new THREE.Vector3();
    function size() { W = innerWidth; H = innerHeight; const d = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.4) * quality; renderer.setPixelRatio(d); renderer.setSize(W, H, false); camera.aspect = W / H; lens = W < H ? 62 : 46; film.size(Math.round(W * d), Math.round(H * d)); water.size(W * d, H * d, small ? 0.5 : 0.62); }
    addEventListener('resize', size); size();

    // Touch the water: moving leaves small ripples, pressing leaves a big one.
    const ray = new THREE.Raycaster(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), last = new THREE.Vector3(99, 0, 99);
    function touch(e, power, gap) { ray.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, camera); if (!ray.ray.intersectPlane(flat, hit) || hit.distanceTo(camera.position) > 42 || K.bank(hit.x, hit.z) > 0 || hit.distanceTo(last) < gap) return; last.copy(hit); water.drop(hit.x, hit.z, power); fish.userData.scare(hit.x, hit.z); }
    addEventListener('pointermove', (e) => { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; touch(e, 0.5, 0.75); }, { passive: true });
    addEventListener('pointerdown', (e) => { [0, 160, 340].forEach((t, i) => setTimeout(() => touch(e, 1.5 - i * 0.4, 0), t)); });

    const prow = { x: 0, z: 0, run: 0, side: 1 }, near14 = [], lampAt = new THREE.Vector3();
    const goal = () => { const m = document.documentElement.scrollHeight - innerHeight; return m > 0 ? Math.min(1, scrollY / m) : 0; };
    function frame(t, dt) {
      K.time.value = t; const ease = 1 - Math.exp(-dt * 2.1); p += (goal() - p) * ease; sx += (mx - sx) * ease; sy += (my - sy) * ease;
      const way = p < 0.72 ? p / 0.72 * 5 / 6 : p < 0.85 ? 5 / 6 : Math.min(1, 5 / 6 + (p - 0.85) / 0.135 / 6), rock = calm ? 0 : 1; if (way > 5 / 6) away.getPoint(smooth(-0.15, 1, way * 6 - 5) * 1.0 - smooth(-0.15, 1, 0) * (6 - way * 6), camera.position); else eye.getPoint(way, camera.position); look.getPoint(way, target); friend.step(t);
      const near = smooth(0.68, 0.835, way) * (1 - smooth(0.86, 0.96, way)), gone = smooth(0.85, 0.99, way), tall = W < H ? near : 0; camera.fov = lens - 14 * near + 4 * tall; target.x += 0.62 * tall; target.z += 0.2 * tall; camera.updateProjectionMatrix();
      const h = heading(way) - (W < H ? 0.27 * smooth(0.9, 1, way) : 0), B = boat.group; B.position.set(camera.position.x, Math.sin(t * 0.9) * 0.025 * rock, camera.position.z); B.rotation.set(Math.sin(t * 0.7) * 0.012 * rock, -h, Math.sin(t * 0.55) * 0.02 * rock, 'YXZ');
      target.y += 2.6 * smooth(0.06, 0.1, way) * (1 - smooth(0.145, 0.2, way)); // a glance up at the bridge
      const k = calm ? 0 : 1; camera.updateMatrixWorld(); heart.step(t, dt, camera, target, way); camera.position.x += sx * 0.55 * k + Math.sin(t * 0.21) * 0.1 * k; camera.position.y += -sy * 0.22 * k + Math.sin(t * 0.33) * 0.05 * k; camera.lookAt(target.x + sx * 0.5 * k, target.y - sy * 0.25 * k, target.z); camera.updateMatrixWorld(); boat.group.updateMatrixWorld(); heart.place(t, camera); folk.step(t, camera, way); past.step(t, dt, camera, way, heart.lit >= 0 && t - heart.lit > 3);
      sky.position.copy(camera.position); hills.position.x = camera.position.x * 0.35; fish.userData.step(t);
      lamps.forEach((l, i) => { l.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.075; l.rotation.x = Math.sin(t * 0.7 + i) * 0.05; }); fires.forEach((f, i) => { f.userData.b ??= f.intensity; f.intensity = f.userData.b * (f === boat.fire ? heart.flame : 1) * (0.93 + 0.05 * Math.sin(t * 7 + i * 3) + 0.04 * Math.sin(t * 13 + i)); });
      river.forEach((o) => { const u = o.userData; o.position.set(u.x + Math.sin(t * 0.12 + u.o) * 0.9, 0.02 + Math.sin(t * 1.1 + u.o) * 0.018, u.z + Math.cos(t * 0.09 + u.o) * 0.7); [0, 1.6, 3.2, 4.4].forEach((k) => { const bx = B.position.x + Math.sin(h) * k, bz = B.position.z - Math.cos(h) * k, dx = o.position.x - bx, dz = o.position.z - bz, d = Math.hypot(dx, dz) || 1; if (d < 1.5) { o.position.x += dx / d * (1.5 - d); o.position.z += dz / d * (1.5 - d); } }); o.rotation.y = t * 0.08 + u.o; });
      mist.forEach((s) => { const u = s.userData; s.position.x = ((u.x + t * u.v + u.w) % (u.w * 2) + u.w * 2) % (u.w * 2) - u.w; });
      pd.forEach((a, i) => { const y = ((a[1] - t * a[4]) % 9 + 9) % 9; pO.position.set(a[0] + Math.sin(t * 0.5 + a[3]) * 1.1 + t * 0.05 % 4, y + 0.03, a[2] + Math.cos(t * 0.4 + a[3]) * 0.7); pO.rotation.set(t * 0.7 + a[3], t * 0.5, a[3]); pO.scale.setScalar(Math.min(1, Math.max(0, (pO.position.distanceTo(camera.position) - 3) / 2.5))); pO.updateMatrix(); petals.setMatrixAt(i, pO.matrix); }); petals.instanceMatrix.needsUpdate = true;
      flies.forEach((s) => { const u = s.userData; s.position.set(u.x + Math.sin(t * 0.35 + u.o) * 1.2, u.y + Math.sin(t * 0.6 + u.o * 2) * 0.4, u.z + Math.cos(t * 0.28 + u.o) * 1.1); s.material.opacity = Math.max(0, Math.sin(t * 1.1 + u.o * 3)) * 0.9; });
      const rise = heart.rise; sky2.visible = rise > 0; sky2.material.uniforms.rise.value = Math.max(rise, 0) ; sky2.material.uniforms.from.value.set(-1.6, 0, -26.5); friend.man.visible = gone < 0.55; friend.shade.visible = gone < 0.55; ember.color.setRGB(1, 0.5, 0.2); ember.intensity = rise * 0.7;
      const f = film.look; const fi = Math.min(5, Math.floor(way * 6)), ff = way * 6 - fi; f.focus.value = sharp[fi] + (sharp[fi + 1] - sharp[fi]) * smooth(0, 1, ff); f.lens.value = 0.72 - 0.4 * gone; f.dark.value = 1.32 * heart.world; if (way > 0.9 && heart.let >= 0) { const u = smooth(8, 12, t - heart.let); f.focus.value = heart.dist + (45 - heart.dist) * u; } else f.focus.value += (2.2 - f.focus.value) * smooth(0.1, 0.9, heart.h); film.mist.value = 1 - 0.55 * near - 0.45 * gone;
      lines.forEach((l) => { const b = l.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - H * 0.5) / H; l.style.opacity = Math.min(1, Math.max(0, 1.9 - d * 4.4)); });
      // Hand the air and the water the lanterns that matter from here.
      { const n = Film.lamps; let i = 0; const put = (o, w, up) => { o.getWorldPosition(lampAt); lampAt.y += up; near14.push([lampAt.x, lampAt.y, lampAt.z, w, lampAt.distanceToSquared(camera.position)]); }; near14.length = 0; lamps.forEach((l) => { const own = l === boat.lamp; put(l.children[0], own ? 0.5 * heart.flame : 0.95 + 1.5 * smooth(0.5, 0.78, way) * (1 - smooth(0.9, 1, way)), 0); }); river.forEach((o) => put(o, 0.03 + 0.5 * o.userData.lit, 0.22)); folk.boats.forEach((o) => put(o.userData.lamp, 0.4, 0)); heart.lights(near14, camera); near14.sort((a, b) => a[4] / a[3] - b[4] / b[3]); for (; i < 14; i++) { const a = near14[i]; if (a && a[3] > 0.01) n[i].set(a[0], a[1], a[2], a[3]); else n[i].set(0, -50, 0, 0); } }
      water.boat(B.position.x, B.position.z, h, dt);
      // Every stretch of water the prow crosses sends a ring out ahead of the boat.
      { const d = Math.hypot(B.position.x - prow.x, B.position.z - prow.z); prow.x = B.position.x; prow.z = B.position.z; if (d < 3) prow.run += d; if (prow.run > 0.62) { prow.run = 0; prow.side = -prow.side; const c = Math.cos(h) * prow.side * 0.34, s = Math.sin(h) * prow.side * 0.34; water.drop(B.position.x + Math.sin(h) * 4.75 + c, B.position.z - Math.cos(h) * 4.75 + s, 1.15); } }
      water.render(); film.render(scene, camera); renderer.shadowMap.autoUpdate = false;
    }
    window.LanternRoad = { heart, frame, jump(v) { p = v; }, stop: false };
    let then = performance.now(), T = 20, rain = 0, slow = 0, seen = 0;
    renderer.setAnimationLoop((now) => { if (window.LanternRoad.stop) return; const dt = Math.min(0.1, (now - then) / 1000); then = now; T += calm ? dt * 0.35 : dt; rain -= dt; if (rain < 0) { rain = 1.6 + Math.random() * 2.5; water.drop(camera.position.x + (Math.random() - 0.5) * 9, camera.position.z - 3 - Math.random() * 12, 0.55); } frame(T, dt); if (++seen > 40) { slow = slow * 0.96 + dt * 0.04; if (seen > 120 && slow > 0.03 && quality > 0.5) { quality -= 0.2; seen = 0; slow = 0; size(); } } if (then) document.getElementById('veil').classList.add('gone'); });
  }
}
