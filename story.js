// The boat you travel in, and the friend who is waiting with tea.
const Story = {};

// Loft: a skin stretched over a row of cross-sections.
Story.loft = (rows) => {
  const pos = [], idx = [], n = rows[0].length;
  rows.forEach((r) => r.forEach((p) => pos.push(...p)));
  for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < n - 1; k++) { const o = i * n + k; idx.push(o, o + 1, o + n, o + 1, o + n + 1, o + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};

// A small flat-bottomed river boat. You stand at its centre and it points towards -z.
Story.boat = (scene) => {
  const boat = new THREE.Group(), b = new K.Batch(), box = new THREE.BoxGeometry(1, 1, 1), q = K.seed(19), A = -2, B = 4.3;
  const wide = (s) => 0.8 * Math.sqrt(Math.max(0.12, 1 - Math.pow(Math.max(0, s) / 4.7, 2.4))), top = (s) => 0.5 + 0.42 * Math.pow(Math.max(0, s) / B, 2.6), low = (s) => -0.22 + 0.72 * Math.pow(Math.max(0, s) / B, 3.2);
  const at = (s) => A + (B - A) * s, planks = ['#5d4435', '#523b2e', '#664a39', '#493429'];
  for (let k = 0; k < 4; k++) [-1, 1].forEach((side) => { const rows = []; for (let i = 0; i <= 30; i++) { const s = at(i / 30), r = []; for (let j = 0; j <= 2; j++) { const v = (k + j / 2) / 4, bulge = 0.72 + 0.28 * Math.pow(v, 0.7); r.push([side * wide(s) * bulge, low(s) + (top(s) - low(s)) * v, -s]); } rows.push(r); } b.add(Story.loft(rows), planks[k]); });
  { const rows = []; for (let i = 0; i <= 30; i++) { const s = at(i / 30); rows.push([[-wide(s) * 0.72, low(s), -s], [wide(s) * 0.72, low(s), -s]]); } b.add(Story.loft(rows), '#4a3022'); }
  [-1, 1].forEach((side) => { const p = []; for (let i = 0; i <= 14; i++) { const s = at(i / 14); p.push(new THREE.Vector3(side * (wide(s) + 0.01), top(s) + 0.02, -s)); } b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 40, 0.045, 7), '#6f4c36'); });
  for (let s = A + 0.1; s < 3.3; s += 0.23) b.add(box, planks[Math.floor(q() * 4)], 0, Math.max(0.12, low(s) + 0.1), -s, 0, 0, 0, wide(s) * 1.62, 0.04, 0.215); // floor boards
  b.add(box, '#6a4a36', 0, 0.44, -2.35, 0, 0, 0, wide(2.35) * 1.95, 0.06, 0.32); // bench
  b.add(box, '#4f3527', 0, (top(B) + low(B)) / 2, -B, 0, 0, 0, wide(B) * 1.9, top(B) - low(B) + 0.04, 0.06); b.add(box, '#6f4c36', 0, top(B), -B, 0, 0, 0, wide(B) * 2.15, 0.09, 0.12); // blunt bow
  const pole = new THREE.CatmullRomCurve3([[0.34, 0.3, -3.5], [0.4, 1.0, -3.55], [0.48, 1.5, -3.75], [0.56, 1.55, -4.1]].map((v) => new THREE.Vector3(...v))); b.add(new THREE.TubeGeometry(pole, 24, 0.02, 7), '#8a6547');
  boat.add(b.mesh({ roughness: 0.7 })); scene.add(boat);
  const lamp = G.lantern(boat, 0.56, 1.54, -4.1, 0.34, 0.5), fire = new THREE.PointLight('#ff9a4a', 1.7, 7, 1.7); fire.position.set(0.56, 1.05, -4.0); boat.add(fire);
  return { group: boat, lamp, fire };
};

// A low table, a cushion, and one friend. M places everything on the pavilion floor.
Story.friend = (scene, M) => {
  const F = 0.37, wood = new K.Batch(), box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 32), P = [-0.32, 0.5], T = [0.62, 0.12];
  const lathe = (pts, n = 40) => new THREE.LatheGeometry(new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0))).getPoints(26).map((p) => new THREE.Vector2(Math.max(0.001, p.x), p.y)), n);
  const put = (g, c, x, y, z, w = 1, h = 1, d = 1, ry = 0) => wood.add(g, c, x, y, z, 0, ry, 0, w, h, d, M);
  put(box, '#5b2f20', T[0], F + 0.36, T[1], 1.15, 0.045, 0.62); put(box, '#43221a', T[0], F + 0.325, T[1], 1.05, 0.05, 0.52);
  [-1, 1].forEach((i) => [-1, 1].forEach((k) => put(box, '#43221a', T[0] + i * 0.49, F + 0.16, T[1] + k * 0.23, 0.05, 0.33, 0.05)));
  put(lathe([[0, 0], [0.3, 0.005], [0.36, 0.05], [0.32, 0.1], [0, 0.115]]), '#6f8f92', 1.55, F, T[1] + 0.05);
  const Y = F + 0.385, cup = lathe([[0.03, 0], [0.036, 0.02], [0.062, 0.05], [0.076, 0.095], [0.07, 0.097], [0.056, 0.06], [0, 0.045]]), cups = [[0.36, 0.26], [0.95, 0.22]];
  cups.forEach(([x, z]) => { put(cup, '#d5e6db', x, Y + 0.012, z); put(cyl, '#a8752f', x, Y + 0.088, z, 0.06, 0.003, 0.06); put(cyl, '#8fb3a6', x, Y + 0.006, z, 0.1, 0.01, 0.1); });
  put(lathe([[0.06, 0], [0.105, 0.04], [0.115, 0.09], [0.08, 0.15], [0.04, 0.168], [0.02, 0.19], [0, 0.2]]), '#bcd6c9', 0.68, Y, 0.02);
  wood.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.77, Y + 0.06, 0.04), new THREE.Vector3(0.84, Y + 0.09, 0.06), new THREE.Vector3(0.87, Y + 0.16, 0.07)]), 12, 0.013, 8), '#bcd6c9', 0, 0, 0, 0, 0, 0, 1, 1, 1, M);
  scene.add(wood.mesh({ roughness: 0.45 }));

  const mix = (a, b, t) => a + (b - a) * t, clamp = (v) => Math.min(1, Math.max(0, v)), step = (a, b, x) => { const v = clamp((x - a) / (b - a)); return v * v * (3 - 2 * v); };
  const C = (h) => new THREE.Color(h);
  const spline = (rows) => { const c = [1, 2, 3].map((j) => new THREE.CatmullRomCurve3(rows.map((r) => new THREE.Vector3(r[0], r[j], 0)), false, 'centripetal')); return (t) => [c[0].getPoint(t).x, ...c.map((k) => k.getPoint(t).y)]; };
  const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };

  // Woven silk, used as relief on every cloth.
  const weave = paint(64, 64, (g) => { for (let y = 0; y < 64; y += 4) for (let x = 0; x < 64; x += 4) { const v = ((x + y) / 4) % 4 < 2 ? 150 : 104; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 4, 4); } }); weave.repeat.set(70, 26);
  // The outer robe: ivory falling into pale silver-blue, with muted silver cloud scrolls stitched above a dark border.
  const cloth = paint(4096, 1024, (g, w, h) => {
    const q = K.seed(40), d = g.createLinearGradient(0, 0, 0, h); [[0, '#efeadd'], [0.3, '#e9e7de'], [0.55, '#dcdfdc'], [0.78, '#c0cbd0'], [0.93, '#9db0ba'], [1, '#8fa3af']].forEach(([o, c]) => d.addColorStop(o, c)); g.fillStyle = d; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) { g.fillStyle = q() > 0.5 ? 'rgba(255,255,255,.028)' : 'rgba(0,20,30,.035)'; g.fillRect(q() * w, q() * h, 1 + q() * 2, 30 + q() * 190); }
    g.lineCap = 'round';
    const curl = (x, y, r, dir, turns) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, a = dir * t * turns * 6.283 + 1.57, R = r * (1 - t * 0.88); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } g.stroke(); };
    const cloud = (x, y, s, a) => { g.strokeStyle = `rgba(104,128,146,${a})`; g.lineWidth = Math.max(2, s * 0.055); curl(x - s * 0.52, y, s * 0.36, 1, 1.5); curl(x + s * 0.52, y, s * 0.36, -1, 1.5); curl(x, y - s * 0.3, s * 0.45, 1, 1.6); g.beginPath(); g.moveTo(x - s * 0.9, y + s * 0.36); g.bezierCurveTo(x - s * 0.3, y + s * 0.6, x + s * 0.5, y + s * 0.2, x + s * 1.7, y + s * 0.5); g.stroke(); g.beginPath(); g.moveTo(x - s * 0.5, y + s * 0.55); g.bezierCurveTo(x, y + s * 0.74, x + s * 0.5, y + s * 0.42, x + s * 1.2, y + s * 0.68); g.stroke(); };
    for (let i = 0; i < 26; i++) cloud((i + 0.5 + (q() - 0.5) * 0.3) * w / 26, h * (0.83 + (i % 2) * 0.05), 40 + q() * 16, 0.75); for (let i = 0; i < 22; i++) cloud((i + q()) * w / 22, h * (0.62 + q() * 0.1), 20 + q() * 14, 0.34);
    g.fillStyle = '#51687a'; g.fillRect(0, h * 0.945, w, h); g.strokeStyle = '#dfe6e8'; g.lineWidth = 4; [0.947, 0.988].forEach((y) => { g.beginPath(); g.moveTo(0, h * y); g.lineTo(w, h * y); g.stroke(); }); g.strokeStyle = 'rgba(214,224,228,.8)'; g.lineWidth = 3; for (let x = 0; x < w; x += 44) { g.strokeRect(x + 8, h * 0.955, 26, h * 0.024); g.strokeRect(x + 15, h * 0.961, 12, h * 0.012); }
  }); cloth.colorSpace = THREE.SRGBColorSpace;

  const skin = (U, V, fn) => { const pos = [], col = [], uv = [], idx = []; for (let i = 0; i <= U; i++) for (let k = 0; k <= V; k++) { const r = fn(i / U, k / V), c = r[3]; pos.push(r[0], r[1], r[2]); if (typeof c === 'number') col.push(c, c, c); else col.push(c.r, c.g, c.b); uv.push(k / V, 1 - (r[4] ?? i / U)); if (i < U && k < V) { const o = i * (V + 1) + k; idx.push(o, o + V + 1, o + 1, o + 1, o + V + 1, o + V + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  // Soft moonlight along the edges, so the figure sits in the same light as the garden.
  const rim = (m, k) => { const old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { old.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.26,.50,.62)*pow(1.-abs(dot(normalize(vViewPosition),normal)),3.2)*${k}*(diffuseColor.rgb+.06);`); }; return m; };
  const fabric = (o = {}, wind = '') => { const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.58, sheen: 0.16, sheenColor: C('#7fb0bd'), sheenRoughness: 0.42, bumpMap: weave, bumpScale: 0.12, ...o }); return rim(wind ? G.sway(m, wind) : m, '.7'); };
  const man = new THREE.Group(), add = (g, m) => { const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.castShadow = !m.transparent; man.add(o); return o; };

  // Robe. Each row: height, half width, half depth, how far back the centre sits.
  const rows = [[0.72, 0.043, 0.043, 0.004], [0.688, 0.062, 0.055, 0.005], [0.66, 0.105, 0.07, 0.008], [0.628, 0.16, 0.085, 0.01], [0.575, 0.187, 0.098, 0.014], [0.47, 0.17, 0.103, 0.012], [0.36, 0.137, 0.094, 0.005], [0.285, 0.133, 0.096, 0], [0.225, 0.175, 0.165, -0.02], [0.145, 0.28, 0.3, -0.04], [0.068, 0.42, 0.46, 0.01], [0.026, 0.57, 0.7, 0.12], [0.006, 0.71, 0.97, 0.27]], form = spline(rows);
  const run = [0]; for (let i = 1; i <= 200; i++) { const p = form((i - 1) / 200), n = form(i / 200); run.push(run[i - 1] + Math.hypot(p[0] - n[0], (p[1] + p[2]) / 2 - (n[1] + n[2]) / 2)); } const along = (u) => run[Math.round(u * 200)] / run[200];
  const pleat = (a, y) => { const w = a + (0.3 - y) * 1.1; return Math.sin(w * 8 + Math.sin(w * 2) * 1.8) * 0.55 + Math.sin(w * 15 + 1.3) * 0.3 + Math.sin(w * 4 + 0.6) * 0.35; };
  const gown = (grow, sink, shade) => skin(120, 260, (u, v) => { const a = v * 6.2832 - Math.PI / 2, [y, rx, rz, cz] = form(u), f = step(0.33, 0.03, y), up = step(0.32, 0.46, y), s = pleat(a, y), drape = Math.sin(y * 46 + Math.abs(Math.cos(a)) * 5) * 0.013 * up * (1 - step(0.6, 0.68, y)) + Math.sin(a * 9 + y * 24 + Math.sin(a * 3) * 2) * 0.011 * up, k = 1 + (grow ? mix(-0.06, grow, step(0.09, 0.02, y)) : 0) + s * 0.09 * f + drape, lift = s * 0.03 * step(0.2, 0.03, y) + 0.024 * step(0.05, 0, y) - sink; return [Math.cos(a) * rx * k, Math.max(0.003, y + lift), cz + Math.sin(a) * rz * k, shade * (0.76 + 0.26 * s * f + drape * 9), along(u)]; });
  add(gown(0, 0, 0.98), fabric({ map: cloth, color: '#a2b5c2', emissive: '#9cc0d6', emissiveMap: cloth, emissiveIntensity: 0.09 }));
  add(gown(0.05, 0.016, 0.62), fabric({ color: '#8299a8' })); // moon-white under robe, showing past the hem

  // Collar layers, sash, and a jade pendant with a tassel.
  [[0.052, '#e6e8de', 0], [0.064, '#8299a8', 0.012]].forEach(([w, c, o]) => add(skin(8, 50, (u, v) => { const a = v * 6.2832 - Math.PI / 2; return [Math.cos(a) * (w + u * 0.02), 0.728 - o - u * 0.045, 0.006 + Math.sin(a) * (w - 0.002 + u * 0.016), 0.95]; }), fabric({ color: c })));
  add(skin(16, 90, (u, v) => { const a = v * 6.2832 - Math.PI / 2, w = 1.05 + 0.025 * Math.sin(u * 9.4 + Math.sin(a * 2)); return [Math.cos(a) * 0.135 * w, 0.365 - u * 0.085 + 0.006 * Math.sin(a * 2), 0.003 + Math.sin(a) * 0.097 * w, 0.8 + 0.22 * Math.sin(u * 19 + a)]; }), fabric({ color: '#42586a', sheenColor: C('#9fb8c8') }));
  const small = new K.Batch(); const hang = [[0.29, 0.144], [0.25, 0.172], [0.215, 0.206], [0.185, 0.238], [0.125, 0.318]].map(([y, r]) => new THREE.Vector3(r * 0.74, y, r * 0.7)); small.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hang.slice(0, 3)), 12, 0.0022, 6), '#a8463a'); small.add(new THREE.TorusGeometry(0.0155, 0.0055, 12, 28), '#8fcdb5', hang[2].x + 0.012, 0.2, hang[2].z + 0.014, -0.75, 0.75); for (let i = 0; i < 9; i++) small.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([hang[3], hang[4].clone().add(new THREE.Vector3((i - 4) * 0.0028, 0, (4 - i) * 0.0028))]), 6, 0.0015, 5), '#a8463a', 0.008, 0, 0.008);

  // Wide sleeves: they hang from the forearm and settle on the floor.
  [-1, 1].forEach((s) => {
    const c = new THREE.CatmullRomCurve3([[0.14, 0.632, 0.012], [0.188, 0.54, 0.0], [0.203, 0.43, -0.05], [0.178, 0.36, -0.17], [0.13, 0.33, -0.31]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z)));
    const sleeve = (size, drop, tone) => skin(60, 60, (u, v) => { const o = c.getPoint(u), a = v * 6.2832 + 1.57, low = Math.max(0, -Math.sin(a)), D = drop * Math.pow(step(0.1, 1, u), 1.15), p = Math.sin(u * 21 + low * 4) * 0.6 + Math.sin(u * 37 + 1) * 0.3, r = size * (1 + 0.15 * u), y = o.y + Math.sin(a) * r - Math.pow(low, 0.8) * D; return [o.x + s * Math.cos(a) * r * (0.95 - 0.5 * low * u) + s * p * low * u * 0.016, Math.max(0.018 + 0.008 * p * u, y), o.z + Math.cos(a) * r * 0.42 + low * u * 0.1 + p * low * u * 0.026, tone * (0.84 + 0.2 * p * (0.25 + low * u)), 0.05 + u * 0.32 + low * u * 0.6]; });
    const wind = 'float k=max(0.,.34-position.y);transformed.z+=(sin(time*.9+position.x*8.)*.06+.03*sin(time*1.7+position.y*9.))*k;transformed.x+=sin(time*.7+position.z*6.)*.035*k;';
    add(sleeve(0.052, 0.29, 1), fabric({ map: cloth, color: '#a2b5c2', emissive: '#9cc0d6', emissiveMap: cloth, emissiveIntensity: 0.09 }, wind)); add(sleeve(0.044, 0.2, 0.75), fabric({ color: '#9db0bb' }, wind));
    small.add(new THREE.SphereGeometry(1, 16, 12), '#d8b7a0', s * 0.118, 0.318, -0.345, 0.25, s * 0.2, 0, 0.018, 0.011, 0.034); for (let i = 0; i < 4; i++) small.add(new THREE.CapsuleGeometry(0.0046, 0.034, 3, 8), '#d8b7a0', s * (0.106 + i * 0.0085), 0.311, -0.383 + Math.abs(i - 1.4) * 0.004, 1.42, 0, 0);
  });

  // Head and hair. Half is pinned up; the rest falls in separate locks.
  small.add(new THREE.CylinderGeometry(0.031, 0.036, 0.12, 18), '#d9bba6', 0, 0.735, 0); small.add(new THREE.SphereGeometry(1, 34, 26), '#dcbfaa', 0, 0.83, -0.014, 0, 0, 0, 0.066, 0.09, 0.078); [-1, 1].forEach((s) => small.add(new THREE.SphereGeometry(1, 12, 10), '#d3b09a', s * 0.067, 0.826, -0.006, 0, 0, 0, 0.009, 0.021, 0.013));
  const ink = C('#0d0e14'), shine = C('#33404f'), strand = (v, u) => ink.clone().lerp(shine, Math.pow(0.5 + 0.5 * Math.sin(v * 120 + Math.sin(v * 37) * 3), 2) * (0.22 + 0.6 * Math.exp(-Math.pow((u - 0.12) * 9, 2)) + 0.35 * Math.exp(-Math.pow((u - 0.52) * 7, 2))));
  const hairWind = 'float k=max(0.,.72-position.y);float w=sin(time*.85-k*5.+position.x*5.)+.4*sin(time*1.9-k*9.+position.x*20.);transformed.x+=w*.05*k;transformed.z+=(.6+.5*sin(time*.6-k*4.))*.055*k;', hair = rim(G.sway(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.46 }), hairWind), '1.6');
  add(skin(34, 90, (u, v) => { const a = v * 6.2832 - Math.PI / 2, t = u * 2.45, face = step(0.4, 0.95, -Math.sin(a)) * step(0.8, 1.35, t), r = Math.sin(t), g = 0.0016 * Math.sin(v * 190); return [Math.cos(a) * (r * 0.081 + g) * (1 - 0.08 * face), 0.838 + Math.cos(t) * 0.1, 0.008 + Math.sin(a) * (r * (0.09 - 0.045 * face) + g), strand(v * 1.6, u * 0.45)]; }), hair);
  const fall = spline([[0.905, 0.05, 0.05, 0.7], [0.8, 0.079, 0.094, 0.75], [0.72, 0.076, 0.094, 0.75], [0.65, 0.092, 0.113, 0.5], [0.55, 0.108, 0.137, 0.32], [0.44, 0.103, 0.14, 0.3], [0.33, 0.09, 0.136, 0.3], [0.22, 0.07, 0.158, 0.3], [0.1, 0.05, 0.24, 0.3]]), hq = K.seed(23);
  const lock = (at, wide, end, out, seed) => add(skin(70, 8, (u, v) => { const e = u * end, [y, w, z, bend] = fall(e), k = v * 2 - 1, X = at + k * wide * 0.5 / w * 0.1, taper = Math.pow(1 - Math.pow(u, 5), 0.7) * (0.6 + 0.4 * step(0, 0.15, u)), x = at * w + k * wide * taper + Math.sin(u * 7 + seed) * 0.008 * u, n = Math.min(1.1, Math.abs(X)); return [x, y, z + out - bend * 0.085 * n * n + 0.009 * (1 - k * k), strand(v * 0.32 + seed, u)]; }), hair);
  for (let i = 0; i < 9; i++) lock(-0.86 + i / 8 * 1.72, 0.03, 0.74 + hq() * 0.2, 0, hq() * 9); for (let i = 0; i < 8; i++) lock(-0.75 + i / 7 * 1.5, 0.021, 0.66 + hq() * 0.32, 0.007, hq() * 9); for (let i = 0; i < 12; i++) lock((hq() - 0.5) * 2.15, 0.0035, 0.6 + hq() * 0.38, 0.012 + hq() * 0.012, hq() * 9);
  [-1, 1].forEach((s) => [0].forEach((j) => add(skin(40, 5, (u, v) => { const k = v - 0.5; return [s * (0.07 + 0.016 * step(0.3, 0.8, u)) + k * 0.018 * (1 - Math.pow(u, 3)) * (1 - j * 0.6), 0.875 - u * 0.31, -0.028 - 0.034 * step(0.3, 0.9, u) + k * 0.014, strand(v * 0.3 + j, u)]; }), hair)));
  add(skin(20, 40, (u, v) => { const a = v * 6.2832, t = u * 3.1416, r = Math.sin(t) * 0.033 + 0.001 * Math.sin(v * 100); return [Math.cos(a) * r, 0.958 + Math.cos(t) * 0.034, 0.02 + Math.sin(a) * r, strand(v * 1.2, 0.3)]; }), hair);
  // Silver crown, long pin with a jade bead, and a fine hanging chain.
  const silver = '#cfd8d8', metal = new K.Batch(); metal.add(lathe([[0.027, 0], [0.032, 0.008], [0.026, 0.02], [0.029, 0.036]]), silver, 0, 0.924, 0.02); metal.add(new THREE.CylinderGeometry(0.0026, 0.0016, 0.19, 8), silver, 0, 0.944, 0.02, 0, 0, Math.PI / 2 + 0.14);
  man.add(metal.mesh({ roughness: 0.28, metalness: 0.65, emissive: '#5b6f78', emissiveIntensity: 0.25 })); small.add(new THREE.SphereGeometry(0.0085, 12, 10), '#8fcdb5', 0.097, 0.958, 0.02); for (let i = 0; i < 6; i++) small.add(new THREE.SphereGeometry(0.0024, 6, 6), i > 4 ? '#8fcdb5' : silver, 0.093, 0.945 - i * 0.0085, 0.02);
  const bits = small.mesh({ roughness: 0.6 }); rim(bits.material, '.5'); man.add(bits);
  // Hair ribbons and the sash end, lifted by the wind.
  const ribbon = (x, len, color, y0, z0, w, ph) => add(skin(50, 3, (u, v) => { const k = v - 0.5; return [x * u + k * w * (1 + 0.3 * u), y0 - len * u, z0 + 0.125 * step(0, 0.3, u) + 0.05 * u + k * 0.01, 0.78 + 0.25 * Math.sin(u * 12 + k * 3 + ph)]; }), fabric({ color, sheenColor: C('#e29a80'), bumpScale: 0.2 }, `float k=${y0.toFixed(2)}-position.y;transformed.x+=(sin(time*1.05-k*7.+${ph}.)*.11+.05*sin(time*.5))*k;transformed.z+=(.6+.5*sin(time*.8-k*5.+${ph}.))*.09*k;`));
  ribbon(0.13, 0.6, '#d9d8cf', 0.935, 0.04, 0.017, 1); ribbon(-0.09, 0.52, '#d9d8cf', 0.935, 0.04, 0.017, 3);
  man.position.copy(new THREE.Vector3(P[0], F, P[1]).applyMatrix4(M)); man.scale.setScalar(1.42); man.rotation.y = -0.32 - 0.72; scene.add(man);

  // A soft contact shadow, and the things a traveller carries: bamboo hat, wrapped bundle, flute.
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.4), new THREE.MeshBasicMaterial({ map: K.glowTex, color: '#0b0605', transparent: true, opacity: 0.62, depthWrite: false, fog: false })); s.rotation.x = -Math.PI / 2; s.position.copy(man.position).add(new THREE.Vector3(0.05, 0.012, 0.12)); man.userData.shade = s; scene.add(s); }
  const kit = new K.Batch(), hat = skin(24, 96, (u, v) => { const a = v * 6.2832, r = 0.3 * u, weft = Math.sin(u * 90) * 0.5 + Math.sin(v * 380) * 0.5; return [Math.cos(a) * r, 0.17 * Math.pow(1 - u, 1.25) + 0.0016 * weft, Math.sin(a) * r, 0.8 + 0.2 * weft - 0.2 * Math.pow(u, 12)]; });
  kit.add(hat, '#a98b56', 1.02, F + 0.045, 1.42, 0.12, 0.4, -0.1, 1, 1, 1, M); kit.add(cyl, '#6c7f55', 0.55, F + 0.022, 1.5, 0, 0.5, Math.PI / 2, 0.014, 0.62, 0.014, M); for (let i = 0; i < 6; i++) kit.add(cyl, '#20281c', 0.55 + (i * 0.05 - 0.02) * Math.cos(0.5), F + 0.0365, 1.5 - (i * 0.05 - 0.02) * Math.sin(0.5), 0, 0, 0, 0.004, 0.002, 0.004, M);
  scene.add(kit.mesh({ roughness: 0.75 }));

  // Only one of the cups is warm.
  const warm = new THREE.Vector3(cups[1][0], Y + 0.1, cups[1][1]).applyMatrix4(M), steam = Array.from({ length: 12 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.glowTex, color: '#f3efe2', transparent: true, opacity: 0, depthWrite: false, fog: false })); s.userData.o = i / 12; scene.add(s); return s; });
  return { man, shade: man.userData.shade, step(t) { man.scale.y = 1.42 * (1 + Math.sin(t * 1.1) * 0.0035); man.rotation.z = Math.sin(t * 0.37) * 0.004; steam.forEach((s) => { const u = (t * 0.14 + s.userData.o) % 1; s.position.set(warm.x + Math.sin(u * 6 + t * 0.5) * 0.06 * u, warm.y + u * 0.7, warm.z); s.scale.set(0.09 + u * 0.18, 0.18 + u * 0.28, 1); s.material.opacity = Math.sin(u * Math.PI) * 0.42; }); } };
};
