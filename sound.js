// All sound is made here, live: water, night insects, and a plucked silk-string zither. No recordings.
const Sound = {};
Sound.make = () => {
  let ctx = null, out, room, water, night, pad, timer = 0, playing = false, on = true, step = 2;
  const notes = [73.42, 82.41, 98, 110, 130.81, 146.83, 164.81, 196, 220, 261.63], strings = [];
  const noise = (s, f) => { const b = ctx.createBuffer(2, ctx.sampleRate * s, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = f(i / d.length, c); } return b; };
  // Karplus-Strong: a burst of noise circling in a short loop, losing its brightness, as a string does.
  const pluck = (hz) => { const sr = ctx.sampleRate, n = sr * 6, b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), L = Math.round(sr / hz), ring = new Float32Array(L); let y = 0; for (let i = 0; i < L; i++) { y += ((Math.random() * 2 - 1) - y) * 0.32; ring[i] = y; } for (let i = 0, k = 0; i < n; i++) { const j = (k + 1) % L, v = ring[k]; ring[k] = (v * 0.52 + ring[j] * 0.48) * (0.9988 - hz * 0.0000035); d[i] = v * Math.min(1, i / 90) * Math.min(1, (n - i) / 9000); k = j; } return b; };
  const ramp = (g, v, s) => { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + s); };
  const hit = (i, vol, when = 0) => { const t = ctx.currentTime + when, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = strings[i]; g.gain.value = vol; if (Math.random() < 0.38) { s.playbackRate.setValueAtTime(0.945, t + 0.12); s.playbackRate.linearRampToValueAtTime(1, t + 0.42); } const v = ctx.createOscillator(), vg = ctx.createGain(); v.frequency.value = 4.6; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(0.0045, t + 1.4); v.connect(vg).connect(s.playbackRate); v.start(t); v.stop(t + 6); s.connect(g); g.connect(room); g.connect(out); s.start(t); };
  const next = () => { clearTimeout(timer); if (!playing) return; step = Math.max(0, Math.min(notes.length - 1, step + [-2, -1, -1, 1, 1, 2, 3][Math.floor(Math.random() * 7)])); hit(step, 0.5 + Math.random() * 0.25); if (Math.random() < 0.3) hit(Math.max(0, step - 4), 0.32, 0.03); if (Math.random() < 0.22) hit(Math.min(9, step + 1), 0.38, 0.42); timer = setTimeout(next, (Math.random() < 0.28 ? 3600 : 1500) + Math.random() * 1500); };
  return {
    start() {
      const A = window.AudioContext || window.webkitAudioContext; if (!A || ctx) return; ctx = new A(); ctx.resume();
      const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination); out = ctx.createGain(); out.gain.value = 0.55; out.connect(master); this.master = master;
      const hall = ctx.createConvolver(); hall.buffer = noise(4.5, (t) => (Math.random() * 2 - 1) * Math.pow(1 - t, 3.2)); room = ctx.createGain(); room.gain.value = 0.55; const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 2400; room.connect(hall).connect(soft).connect(master);
      const loop = (b, type, f, q, v) => { const s = ctx.createBufferSource(), k = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; s.loop = true; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = v; s.connect(k).connect(g).connect(master); s.start(); return [g, k]; };
      let r = [0, 0]; const w = loop(noise(7, (t, c) => { r[c] += ((Math.random() * 2 - 1) - r[c]) * 0.09; return r[c] * 1.6 * Math.min(1, t * 40, (1 - t) * 40); }), 'bandpass', 520, 0.5, 0.2); water = w[0]; const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 190; lfo.connect(lg).connect(w[1].frequency); lfo.start();
      night = loop(noise(5.3, (t, c) => { const s = t * 5.3, p = (s * (c ? 0.94 : 1.13)) % 1.32, chirp = p < 0.5 ? Math.pow(Math.max(0, Math.sin(p * 6.283 * 17)), 2) * Math.sin(p * 6.283) : 0; return Math.sin(s * 6.283 * (c ? 4180 : 4510)) * chirp * 0.5 * Math.min(1, t * 30, (1 - t) * 30); }), 'highpass', 2500, 0.3, 0.022)[0];
      pad = ctx.createGain(); pad.gain.value = 0; pad.connect(room); pad.connect(out); [73.42, 110, 146.83, 220, 329.63, 440].forEach((f, i) => [-1, 1].forEach((d) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i < 3 ? 'triangle' : 'sine'; o.frequency.value = f * (1 + d * 0.0016); g.gain.value = 0.075 / (1 + i * 0.35); o.connect(g).connect(pad); o.start(); }));
      notes.forEach((n) => strings.push(pluck(n))); if (on) ramp(master, 1.5, 4); playing = true; timer = setTimeout(next, 3800);
      document.addEventListener('visibilitychange', () => { if (document.hidden) ctx.suspend(); else ctx.resume(); });
    },
    toggle(v) { on = v; if (ctx) ramp(this.master, v ? 1.5 : 0, 0.6); },
    // Letting go: one low string, then nothing but water.
    release() { if (!ctx) return; playing = false; clearTimeout(timer); hit(0, 0.8); ramp(night, 0, 1.5); ramp(water, 0.055, 3); },
    // Then everyone else's lanterns.
    answer() { if (!ctx) return; ramp(pad, 0.62, 9); ramp(water, 0.14, 8); playing = true; step = 5; timer = setTimeout(next, 2600); setTimeout(() => ramp(pad, 0.2, 14), 17000); },
    again() { if (ctx) { ramp(pad, 0, 3); ramp(night, 0.022, 3); ramp(water, 0.2, 3); playing = true; next(); } }
  };
};
