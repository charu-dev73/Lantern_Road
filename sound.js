// Music: an original melody on recorded zither, harp and strings. The water is made live.
const Sound = {};
Sound.make = () => {
  let ctx = null, master, music, water, calm, veil, still, hushed = -1, on = true, now = null, timer = 0;
  const level = 0.85, get = (f) => fetch(f).then((r) => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); }).catch(() => null), files = { road: get('music.mp3'), rising: get('rising.mp3'), motif: get('motif.mp3') }, ready = {};
  const ramp = (g, v, s) => { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + s); };
  const stop = (fade) => { clearTimeout(timer); if (!now) return; const n = now; now = null; n.s.onended = null; ramp(n.g, 0, fade); n.s.stop(ctx.currentTime + fade + 0.1); };
  // When a piece ends there is a breath of water, then the road's melody again.
  const play = async (name, vol, fade) => { const mine = play.turn = {}, b = await ready[name]; if (!b || play.turn !== mine) return; stop(1); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = 0; s.connect(g).connect(music); s.start(); now = { s, g }; ramp(g, vol, fade); s.onended = () => { now = null; timer = setTimeout(() => play('road', name === 'road' ? vol : 0.6, 2), 5000); }; };
  return {
    start() {
      const A = window.AudioContext || window.webkitAudioContext; if (!A || ctx) return; ctx = new A(); ctx.resume();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination); music = ctx.createGain(); calm = ctx.createGain(); veil = ctx.createBiquadFilter(); veil.type = 'lowpass'; veil.frequency.value = 16000; veil.Q.value = 0.3; still = ctx.createGain(); music.connect(veil).connect(calm).connect(master); still.connect(master);
      for (const k in files) ready[k] = files[k].then((d) => (d ? ctx.decodeAudioData(d) : null)).catch(() => null);
      const len = ctx.sampleRate * 11, b = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < len; i++) { const t = i / len; y += ((Math.random() * 2 - 1) - y) * 0.045; d[i] = y * (0.55 + 0.3 * Math.sin(t * 6.283 * 3 + c * 1.4) + 0.15 * Math.sin(t * 6.283 * 7 + c)) * Math.min(1, t * 50, (1 - t) * 50); } }
      const s = ctx.createBufferSource(), low = ctx.createBiquadFilter(); water = ctx.createGain(); s.buffer = b; s.loop = true; low.type = 'lowpass'; low.frequency.value = 620; water.gain.value = 0.95; s.connect(low).connect(water).connect(still); s.start();
      if (on) ramp(master, level, 3); timer = setTimeout(() => play('road', 0.8, 1.5), 1800);
      document.addEventListener('visibilitychange', () => { if (document.hidden) ctx.suspend(); else ctx.resume(); });
    },
    toggle(v) { on = v; if (ctx) ramp(master, v ? level : 0, 0.6); },
    // The closer you come to them, the more the world holds its breath. 0 is the open road, 1 is beside them.
    hush(v) { if (!ctx || Math.abs(v - hushed) < 0.01) return; hushed = v; const t = ctx.currentTime; calm.gain.setTargetAtTime(1 - 0.74 * v, t, 0.9); veil.frequency.setTargetAtTime(16000 * Math.pow(0.075, v), t, 0.9); still.gain.setTargetAtTime(1 - 0.72 * v, t, 0.9); },
    // A four-note phrase that belongs to the person you are walking to. It answers every memory.
    async memory() { if (!ctx) return; const b = await ready.motif; if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = 0.75; s.connect(g).connect(master); s.start(ctx.currentTime + 0.4); ramp(music, 0.4, 0.8); clearTimeout(this.duck); this.duck = setTimeout(() => ramp(music, 1, 3), 5200); },
    // Each lantern you wake plays the next note of their melody.
    async note(i) { if (!ctx) return; const b = await ready.motif; if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + 0.02; s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.7, t + 0.015); g.gain.setTargetAtTime(0, t + 0.55, 0.35); s.connect(g).connect(master); s.start(t, [0.04, 0.84, 1.59, 2.54][i]); s.stop(t + 3); },
    // Letting go: the music leaves with the lantern. Only water stays.
    release() { if (!ctx) return; play.turn = null; stop(2.2); ramp(water, 0.6, 3); },
    // Then everyone else's lanterns.
    answer() { if (!ctx) return; ramp(water, 0.7, 8); play('rising', 1, 0.5); },
    again() { if (ctx) { ramp(water, 0.95, 3); play('road', 0.8, 2); } }
  };
};
