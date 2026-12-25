// The human part: things you remember about them, and everyone else out on the water tonight.
const People = {};

// Said to the person whose name is on your lantern. One for each river lantern you wake.
People.yours = ['You always walked on the side nearest the road.', 'You said you weren’t hungry, then ate half of mine.', 'You kept every terrible drawing I made.', 'You never once finished your tea while it was hot.', 'You waved until I was out of sight.', 'You said, “Call me when you get there.”', 'I still know your number by heart.', 'I would trade a whole year for one ordinary evening.'];
// What the other lanterns carry. All written for this story.
People.theirs = ['I learned to make your soup.', 'Dad, I passed.', 'I kept your coat.', 'He has your laugh.', 'I’m not angry anymore.', 'We still set your place.', 'The garden came back this year.', 'I should have stayed longer.', 'I named her after you.', 'It’s snowing. You would love it.', 'Thank you for the bicycle.', 'I made it home.'];

People.make = (scene, hills, river, heart, water) => {
  const smooth = (a, b, x) => { const v = Math.min(1, Math.max(0, (x - a) / (b - a))); return v * v * (3 - 2 * v); }, box = document.getElementById('words'), v = new THREE.Vector3(), q = K.seed(207);

  // ---- River lanterns: asleep until you touch them. ----
  river.forEach((o) => { const u = o.userData, m = o.children[0], g = o.children[1]; u.mat = m.material = m.material.clone(); u.glow = g.material = g.material.clone(); u.lit = 0; u.want = 0; });
  let said = 0, line = null, spoke = -9; const near = new THREE.Vector3();
  const say = (o) => { if (line) line.classList.remove('show'); const p = document.createElement('p'); p.textContent = People.yours[said % People.yours.length]; p.className = 'mine'; box.append(p); line = p; spoke = K.time.value; p.lamp = o; p.until = K.time.value + 6.5; place(p); requestAnimationFrame(() => p.classList.add('show')); setTimeout(() => p.remove(), 9000); said++; };
  let cam = null; const place = (p) => { if (!cam) return; p.lamp.getWorldPosition(near).project(cam); const w = Math.min(330, innerWidth * 0.8) / 2 + 14; p.style.left = `${Math.max(w, Math.min(innerWidth - w, (near.x * 0.5 + 0.5) * innerWidth))}px`; p.style.top = `${Math.max(90, Math.min(innerHeight - 60, (0.5 - near.y * 0.5) * innerHeight - 58))}px`; };
  const feel = (e) => { if (!cam || heart.lit < 0 || heart.now - heart.lit < 4 || K.time.value - spoke < 2.6) return; let best = null, bd = e.type === 'pointerdown' ? 74 : 44; river.forEach((o) => { if (o.userData.want) return; o.getWorldPosition(v); if (v.distanceTo(cam.position) > 17) return; v.y += 0.12; v.project(cam); if (v.z > 1) return; const d = Math.hypot((v.x * 0.5 + 0.5) * innerWidth - e.clientX, (0.5 - v.y * 0.5) * innerHeight - e.clientY); if (d < bd) { bd = d; best = o; } }); if (!best) return; best.userData.want = 1; water.drop(best.position.x, best.position.z, 1.2); heart.note(said % 4); say(best); };
  addEventListener('pointermove', feel, { passive: true }); addEventListener('pointerdown', feel, { passive: true });

  // ---- Everyone else: people on the quay, and in small boats on the lake. ----
  const sheet = document.createElement('canvas'); sheet.width = 2048; sheet.height = 512; const g = sheet.getContext('2d'), P = Memories.pen(g); P.cut = () => {}; g.fillStyle = g.strokeStyle = '#fff';
  const cell = (i, f) => { g.setTransform(480, 0, 0, -480, i * 512 + 256, 500); g.save(); f(); g.restore(); };
  cell(0, () => P.grown(0, 0.98, 0.4, true, 0.4)); cell(1, () => P.grown(0, 1.0, 1.4, false, -0.3)); cell(2, () => { P.grown(-0.17, 0.95, 0.2, true, -1); P.grown(0.17, 1.0, 1.1, false, 1); }); cell(3, () => { P.grown(-0.13, 0.98, 0.9, true, -1); P.grown(0.19, 0.6, 0.3, false, 0.6); });
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; const tex = new THREE.CanvasTexture(sheet); tex.anisotropy = 4;
  const crowd = (parent, list, dark) => { const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0); const kind = new Float32Array(list.map((p) => p[4])), m = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: tex }, time: K.time, warm: { value: dark } }, vertexShader: 'attribute float kind;varying vec2 u;varying vec2 k;uniform float time;void main(){k=uv;u=vec2((uv.x+kind)*.25,uv.y);vec3 p=position;p.x+=sin(time*.5+kind*3.+instanceMatrix[3].x)*.012*p.y;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}',
    fragmentShader: 'uniform sampler2D map;uniform float warm;varying vec2 u,k;void main(){float a=texture2D(map,u).a;if(a<.4)discard;float e=texture2D(map,u+vec2(.006,0.)).a*texture2D(map,u-vec2(.006,0.)).a;vec3 c=mix(vec3(.030,.030,.040),vec3(.012,.020,.032),k.y);c+=vec3(1.,.46,.14)*(1.-smoothstep(.2,.85,e))*.36*warm;c+=vec3(1.,.40,.10)*warm*.10*smoothstep(.75,.1,k.y);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }), list.length); geo.setAttribute('kind', new THREE.InstancedBufferAttribute(kind, 1)); const d = new THREE.Object3D(); list.forEach(([x, y, z, h], i) => { d.position.set(x, y, z); d.scale.set(h, h, h); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.frustumCulled = false; parent.add(m); return m; };
  const quay = []; for (let i = 0; i < 64; i++) quay.push([-46 + q() * 84, 0.14, -61.4 + 3.75 + q() * 0.25, 0.82 + q() * 0.22, Math.floor(q() * 4)]); crowd(hills, quay, 0.55);
  const boats = [[-11.5, -39.5, 0.5, 2], [5.6, -42, -0.5, 3], [-19, -47, 0.9, 1], [-3.2, -50, -0.2, 2], [13.5, -50, 0.3, 0], [-9, -55, -0.7, 3], [22, -46, -0.8, 2]].map(([x, z, r, kind], i) => {
    const o = new THREE.Group(), b = new K.Batch(), rows = [[], []], A = 24; for (let k = 0; k <= A; k++) { const s = k / A * 2 - 1, w = 0.42 * Math.pow(1 - Math.pow(Math.abs(s), 2.6), 0.6) + 0.02, y = 0.3 + 0.42 * Math.pow(Math.abs(s), 3); [-1, 1].forEach((f, j) => rows[j].push([[s * 1.9, -0.12 + 0.3 * Math.pow(Math.abs(s), 3), f * w * 0.55], [s * 1.9, y, f * w]])); } rows.forEach((r) => b.add(Story.loft(r), '#3a2a22')); b.add(new THREE.BoxGeometry(2.9, 0.04, 0.6), '#2c1f1a', 0, 0.12, 0); b.add(new THREE.CylinderGeometry(0.018, 0.018, 1.5, 5), '#4a3528', 1.35, 0.95, 0, 0, 0, -0.18); o.add(b.mesh()); crowd(o, [[-0.1, 0.14, 0.02, 1.45, kind]], 1);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 1.9, 0.45), fog: false })); lamp.position.set(1.5, 1.35, 0); o.add(lamp, (() => { const s = K.glow('#ff8a35', 1.9, 0.3); s.position.copy(lamp.position); return s; })()); o.position.set(x, 0, z); o.userData = { x, z, r, o: i * 1.7, lamp }; scene.add(o); return o; });

  // ---- The ending: what the other lanterns say. ----
  const slots = [[24, 30], [70, 40], [40, 17], [78, 20], [20, 48], [58, 30], [33, 40], [74, 52], [22, 18], [62, 14], [40, 52], [50, 34]], tall = [[50, 26], [44, 44], [54, 16], [46, 36], [54, 50], [46, 20]]; let told = 0;
  return {
    boats,
    step(t, camera, way) {
      cam = camera; river.forEach((o, i) => { const u = o.userData; u.lit += (u.want - u.lit) * 0.05; const f = 0.24 + 0.09 * Math.sin(t * 1.5 + i * 2) + u.lit * (1.15 + 0.12 * Math.sin(t * 6 + i)); u.mat.emissiveIntensity = 1.3 * f; u.glow.opacity = 0.42 * f; });
      if (line && line.isConnected) { place(line); if (t > line.until) line.classList.remove('show'); }
      boats.forEach((o) => { const u = o.userData; o.position.set(u.x + Math.sin(t * 0.05 + u.o) * 1.1, Math.sin(t * 0.8 + u.o) * 0.025, u.z + Math.cos(t * 0.04 + u.o) * 0.6); o.rotation.set(Math.sin(t * 0.6 + u.o) * 0.02, u.r * 0.5 + Math.sin(t * 0.07 + u.o) * 0.12, Math.sin(t * 0.5 + u.o) * 0.012); });
      if (heart.let < 0) { if (told) { told = 0; box.querySelectorAll('.theirs').forEach((p) => p.remove()); } if (way < 0.005 && said) { said = 0; river.forEach((o) => { o.userData.want = 0; }); } return; }
      const r = t - heart.let; while (told < People.theirs.length && r > 13 + told * 2.75) { const p = document.createElement('p'), s = innerWidth < innerHeight ? tall[told % tall.length] : slots[told]; p.textContent = People.theirs[told]; p.className = 'theirs'; p.style.left = `${s[0]}%`; p.style.top = `${s[1]}%`; box.append(p); setTimeout(() => p.remove(), 6200); told++; }
    }
  };
};
