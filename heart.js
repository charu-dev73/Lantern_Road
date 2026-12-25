// Who you are walking to. The name lives only in this page, and is gone when you leave.
const Heart = {};
Heart.make = (scene, boat) => {
  const $ = (id) => document.getElementById(id), root = document.documentElement, ask = $('ask'), hold = $('hold'), hint = $('hint'), last = $('last'), mute = $('mute'), sound = Sound.make();
  const me = { name: '', lit: -1, h: 0, held: false, let: -1, answered: false, auto: false, now: 0 };
  const c = document.createElement('canvas'); c.width = 1024; c.height = 400; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const write = () => { const g = c.getContext('2d'); g.clearRect(0, 0, 1024, 400); const words = me.name.split(/\s+/), lines = ['']; words.forEach((w) => { const l = lines.length - 1; if (lines[l] && (lines[l] + ' ' + w).length > 12 && l < 2) lines.push(w); else lines[l] = (lines[l] + ' ' + w).trim(); }); let s = lines.length > 1 ? 330 / lines.length : 250; const font = () => { g.font = `${s}px 'Ma Shan Zheng','Kaiti TC',Georgia,serif`; }; font(); while (lines.some((l) => g.measureText(l).width > 930) && s > 40) { s -= 5; font(); } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = g.strokeStyle = '#120201'; g.lineJoin = 'round'; g.lineWidth = s * 0.035; lines.forEach((l, i) => { const y = 208 + (i - (lines.length - 1) / 2) * s * 1.05; g.strokeText(l, 512, y); g.fillText(l, 512, y); }); tex.needsUpdate = true; };
  const patch = new THREE.SphereGeometry(0.514, 48, 18, Math.PI / 2 - 0.98, 1.96, Math.PI / 2 - 0.46, 0.92); patch.scale(1, 0.82, 1);
  const ink = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false });
  // The lantern on the boat gets its own flame, so it can start unlit.
  const body = boat.lamp.children[0], silk = G.silkM.clone(), glow = body.children[2]; body.children[0].material = silk; glow.material = glow.material.clone(); const label = new THREE.Mesh(patch, ink); label.renderOrder = 2; body.add(label);
  // Its twin, which will fly.
  const wish = new THREE.Group(), wsilk = G.silkM.clone(), caps = new K.Batch(), ring = new THREE.CylinderGeometry(0.2, 0.24, 0.09, 24); caps.add(ring, '#6b4322', 0, 0.43, 0); caps.add(ring, '#6b4322', 0, -0.43, 0, Math.PI);
  const wl = new THREE.Mesh(patch, ink); wl.renderOrder = 2; const wg = K.glow('#ff7a2a', 2.8, 0.2); wish.add(new THREE.Mesh(G.silk, wsilk), caps.mesh(), wl, wg); wish.visible = false; scene.add(wish);
  const V = () => new THREE.Vector3(), from = V(), to = V(), dir = V(), gone = V(), scr = V(), smooth = (a, b, x) => { const v = Math.min(1, Math.max(0, (x - a) / (b - a))); return v * v * (3 - 2 * v); };

  me.begin = (name) => { me.name = name.trim().slice(0, 28); write(); if (document.fonts) document.fonts.load("200px 'Ma Shan Zheng'", me.name || 'a').then(write).catch(() => {}); if (me.name) $('late').textContent = `“You’re late,” says ${me.name}.`; me.lit = me.now; ask.classList.add('away'); ask.inert = true; document.body.classList.add('lit'); setTimeout(() => root.classList.remove('still'), 3200); };
  ask.addEventListener('submit', (e) => { e.preventDefault(); if (me.lit >= 0) return; $('who').blur(); if (mute.getAttribute('aria-pressed') === 'true') sound.toggle(true); sound.start(); me.begin($('who').value); });
  mute.addEventListener('click', () => { const v = mute.getAttribute('aria-pressed') !== 'true'; mute.setAttribute('aria-pressed', v); mute.textContent = v ? 'Sound on' : 'Sound off'; sound.toggle(v); });
  const grab = (e) => { if (me.let < 0) { me.held = true; if (e.pointerId !== undefined) hold.setPointerCapture(e.pointerId); } }, drop = () => { if (me.let < 0 && me.held && me.h > 0.93) me.go(); me.held = false; };
  me.go = () => { me.let = me.now; gone.copy(wish.position); sound.release(); root.classList.add('still'); hold.hidden = true; hint.textContent = ''; };
  hold.addEventListener('pointerdown', grab); hold.addEventListener('pointerup', drop); hold.addEventListener('pointercancel', () => { me.held = false; }); hold.addEventListener('contextmenu', (e) => e.preventDefault());
  hold.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) grab({}); } }); hold.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); drop(); } }); hold.addEventListener('blur', () => { me.held = false; });
  hold.addEventListener('click', (e) => { if (e.detail === 0 && me.h < 0.5) me.auto = true; }); // screen readers click instead of holding
  $('again').addEventListener('click', () => { me.let = -1; me.h = 0; me.answered = false; last.classList.remove('show'); last.inert = true; root.classList.remove('still'); sound.again(); scrollTo({ top: 0, behavior: 'instant' }); });
  history.scrollRestoration = 'manual'; scrollTo(0, 0); root.classList.add('still'); ask.hidden = false; mute.hidden = false; last.inert = true;

  me.step = (t, dt, camera, target, way) => {
    me.now = t; sound.hush(me.let >= 0 ? 0 : smooth(0.6, 0.8, way) * (1 - smooth(0.88, 0.97, way)));
    // Beside them, in the quiet, their melody plays once on its own.
    if (way > 0.815 && way < 0.9 && me.lit >= 0 && !me.met) { me.met = true; sound.memory(); } if (way < 0.4) me.met = false; const on = me.lit < 0 ? 0 : t - me.lit, flick = on < 1.6 ? 0.75 + 0.25 * Math.sin(on * 31) * Math.sin(on * 17) : 1, flame = me.lit < 0 ? 0 : smooth(0, 1.5, on) * flick;
    me.world = me.lit < 0 ? 0.3 : 0.3 + 0.7 * smooth(1.3, 5.5, on);
    const end = way > 0.985 && me.let < 0; hold.hidden = !end;
    me.h = me.let >= 0 ? 1 : Math.max(0, Math.min(1, me.h + (me.held || me.auto ? dt / 1.7 : -dt / 0.9))); if (me.auto && me.h >= 1) { me.auto = false; me.go(); }
    const free = me.h > 0.001 && way > 0.9; body.visible = !free; wish.visible = free; silk.color.setScalar(0.035 + flame); glow.material.opacity = 0.22 * flame; me.flame = free ? 0.12 : flame;
    hint.textContent = !end ? '' : me.h > 0.93 ? 'Let go when you’re ready.' : me.h > 0.05 ? 'Hold on.' : 'Press and hold the lantern.'; hint.classList.toggle('show', end);
    me.follow = 0; me.rise = 0;
    if (free) {
      if (me.let >= 0) { const r = t - me.let, s = r * smooth(-1.5, 5, r), y = 9.2 * (1 - Math.exp(-s / 7.5)), z = 25 * (1 - Math.exp(-s / 14)); wish.position.set(gone.x + Math.sin(r * 0.42) * 0.14 * Math.min(3, r) + 1.2 * (1 - Math.exp(-s / 12)), gone.y + y + Math.sin(r * 0.5) * 0.06, gone.z - z); wish.scale.setScalar(0.54 + 0.9 * (1 - Math.exp(-s / 14))); wsilk.color.setScalar(1.15 + 0.25 * smooth(0, 2, r)); me.follow = smooth(0.3, 2.6, r) * (1 - smooth(8.5, 13.5, r)); me.rise = Math.min(1, Math.max(0, (r - 8) / 15)); me.world *= 1 - 0.4 * smooth(0, 3, r) * (1 - smooth(8, 13, r)); if (r > 8 && !me.answered) { me.answered = true; sound.answer(); } if (r > 48 && last.inert) { last.inert = false; last.classList.add('show'); } if (r > 19) root.classList.remove('still'); }
      wish.rotation.z = Math.sin(t * 0.8) * 0.045; target.lerp(wish.position, me.follow * 0.86);
    }
    last.style.visibility = way > 0.95 ? '' : 'hidden';
  };
  // Runs once the view is settled for this frame, so the held lantern sits exactly in front of you.
  me.place = (t, camera) => {
    body.getWorldPosition(from); camera.getWorldDirection(dir);
    if (!hold.hidden) { scr.copy(from).project(camera); hold.style.left = `${Math.min(88, Math.max(12, (scr.x * 0.5 + 0.5) * 100))}%`; hold.style.top = `${Math.min(88, Math.max(12, (0.5 - scr.y * 0.5) * 100))}%`; hold.classList.toggle('taken', me.h > 0.04); }
    if (wish.visible && me.let < 0) { to.copy(camera.position).addScaledVector(dir, 2.15); to.y -= 0.1; const e = smooth(0, 1, me.h); wish.position.lerpVectors(from, to, e); wish.position.y += Math.sin(e * 3.14) * 0.12 + Math.sin(t * 1.3) * 0.012 * e; wish.scale.setScalar(0.34 + 0.2 * e); wsilk.color.setScalar(1 + 0.12 * e); }
    wish.rotation.y = Math.atan2(camera.position.x - wish.position.x, camera.position.z - wish.position.z); me.dist = wish.position.distanceTo(camera.position);
  };
  me.chime = () => sound.memory(); me.note = (i) => sound.note(i);
  me.lights = (list, camera) => { if (wish.visible) { const p = wish.position; list.push([p.x, p.y, p.z, 0.9, p.distanceToSquared(camera.position)]); } };
  return me;
};
