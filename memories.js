// Three glimpses of two people, drawn like shadow puppets made of light.
const Memories = {};

// ---- The puppets. Everything is measured in body heights; y goes up. ----
Memories.pen = (g) => {
  const tau = Math.PI * 2, P = {
    line: (pts, w, a) => { g.globalAlpha = a; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); },
    dot: (x, y, rx, ry, a, r = 0) => { g.globalAlpha = a; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, tau); g.fill(); },
    shape: (a, f) => { g.globalAlpha = a; g.beginPath(); f(g); g.closePath(); g.fill(); },
    cut: (w, f) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.6; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); f(g); g.stroke(); g.restore(); },
    // A child running to the right. ph is where they are in their stride.
    child(x, h, ph, girl, reach) {
      g.save(); g.translate(x, 0.035 * h * Math.abs(Math.sin(ph))); g.scale(h, h); const hip = [0, 0.43], leg = (o, a) => { const s = Math.sin(ph + o), up = s * 0.85 + 0.12, k = Math.max(0, Math.sin(ph + o - 1.75)) * 1.5 + 0.12, kn = [hip[0] + Math.sin(up) * 0.21, hip[1] - Math.cos(up) * 0.21], ft = [kn[0] + Math.sin(up - k) * 0.2, kn[1] - Math.cos(up - k) * 0.2]; P.line([hip, kn], 0.088, a); P.line([kn, ft], 0.064, a); P.line([ft, [ft[0] + 0.055, ft[1] + 0.012]], 0.046, a); };
      const neck = [0.1, 0.735], fl = Math.sin(ph * 2) * 0.02; leg(Math.PI, 0.5);
      const sw = Math.sin(ph) * 0.8; P.line([[0.075, 0.69], [0.075 - Math.sin(sw) * 0.13 - 0.02, 0.57], [0.03 - Math.sin(sw) * 0.2 + 0.06, 0.5]], 0.06, 0.5); leg(0, 0.86);
      P.shape(0.9, (c) => { c.moveTo(0.045, 0.745); c.bezierCurveTo(-0.03, 0.66, -0.06, 0.54, -0.17 - fl, 0.36 + fl); c.bezierCurveTo(-0.08, 0.33, -0.05, 0.37, 0.0, 0.335); c.bezierCurveTo(0.05, 0.33, 0.08, 0.36, 0.125, 0.355 - fl); c.bezierCurveTo(0.12, 0.5, 0.155, 0.63, 0.15, 0.725); });
      P.cut(0.011, (c) => { c.moveTo(-0.02, 0.55); c.lineTo(0.128, 0.53); c.moveTo(0.05, 0.5); c.quadraticCurveTo(0.03, 0.44, -0.02, 0.38); });
      P.shape(0.6, (c) => { c.moveTo(-0.01, 0.56); c.bezierCurveTo(-0.1, 0.58 + fl, -0.16, 0.5 - fl * 2, -0.27, 0.53 + fl * 2); c.bezierCurveTo(-0.17, 0.47, -0.08, 0.52, 0, 0.525); });
      if (reach) { P.line([[0.115, 0.69], [0.24, 0.685], [0.36, 0.72 + fl]], 0.06, 0.95); P.dot(0.375, 0.725 + fl, 0.026, 0.02, 1); }
      else { P.line([[0.115, 0.69], [0.22, 0.73], [0.29, 0.83 + fl]], 0.06, 0.95); P.line([[0.27, 0.78 + fl], [0.4, 1.03 + fl]], 0.012, 1); const s = Math.sin(ph - 0.7) * 0.05; P.line([[0.4, 1.03 + fl], [0.4 + s, 0.95]], 0.006, 1); P.dot(0.4 + s * 1.3, 0.895, 0.066, 0.056, 1); P.dot(0.4 + s * 1.3, 0.895, 0.15, 0.14, 0.2); P.line([[0.4 + s * 1.5, 0.84], [0.4 + s * 2.4, 0.78]], 0.01, 0.8); }
      P.line([[0.1, 0.72], [0.115, 0.79]], 0.05, 0.9); P.dot(0.135, 0.865, 0.088, 0.096, 0.96, 0.12); P.dot(0.222, 0.858, 0.012, 0.012, 0.9);
      if (girl) [[0.075, 0.955], [0.155, 0.972]].forEach(([a, b], i) => { P.dot(a, b, 0.04, 0.038, 0.95); P.shape(0.7, (c) => { c.moveTo(a, b); c.bezierCurveTo(a - 0.09, b + 0.02 + fl, a - 0.13, b - 0.05, a - 0.21 - i * 0.03, b - 0.02 + fl * 2); c.bezierCurveTo(a - 0.12, b - 0.07, a - 0.06, b - 0.02, a, b - 0.02); }); });
      else { P.dot(0.105, 0.972, 0.036, 0.034, 0.95); P.shape(0.7, (c) => { c.moveTo(0.05, 0.92); c.bezierCurveTo(-0.03, 0.93 + fl, -0.07, 0.86, -0.14, 0.88 + fl * 2); c.bezierCurveTo(-0.07, 0.82, -0.02, 0.84, 0.05, 0.82); }); }
      g.restore();
    },
    // A grown figure seen from behind, walking slowly. lean tips the head towards the other.
    grown(x, h, ph, woman, lean) {
      g.save(); g.translate(x, 0.006 * Math.abs(Math.sin(ph))); g.scale(h, h); const s = Math.sin(ph) * 0.012, w = woman ? 0.92 : 1;
      P.shape(0.86, (c) => { c.moveTo(-0.028, 0.86); c.bezierCurveTo(-0.07 * w, 0.835, -0.115 * w, 0.825, -0.122 * w, 0.77); c.bezierCurveTo(-0.12 * w, 0.68, -0.078 * w, 0.6, -0.082 * w, 0.54); c.bezierCurveTo(-0.11, 0.34, -0.15 + s, 0.14, -0.185 + s, 0.012); c.bezierCurveTo(-0.1, -0.012 - s, -0.04, 0.018, 0.02, 0.0); c.bezierCurveTo(0.08, -0.012, 0.13, 0.02 + s, 0.18 + s, 0.01); c.bezierCurveTo(0.145 + s, 0.16, 0.11, 0.34, 0.082 * w, 0.54); c.bezierCurveTo(0.078 * w, 0.6, 0.12 * w, 0.68, 0.122 * w, 0.77); c.bezierCurveTo(0.115 * w, 0.825, 0.07 * w, 0.835, 0.028, 0.86); });
      [-1, 1].forEach((k) => P.shape(0.55, (c) => { c.moveTo(k * 0.095 * w, 0.81); c.bezierCurveTo(k * 0.16, 0.72, k * 0.17, 0.6, k * (0.19 + s), 0.38); c.bezierCurveTo(k * 0.14, 0.35, k * 0.1, 0.4, k * 0.09, 0.45); c.bezierCurveTo(k * 0.1, 0.6, k * 0.08, 0.7, k * 0.07, 0.78); }));
      P.cut(0.007, (c) => { c.moveTo(-0.078, 0.565); c.quadraticCurveTo(0, 0.55, 0.078, 0.565); c.moveTo(-0.076, 0.53); c.quadraticCurveTo(0, 0.515, 0.076, 0.53); [-0.05, 0.005, 0.055].forEach((k) => { c.moveTo(k * 0.8, 0.48); c.quadraticCurveTo(k * 1.4, 0.28, k * 2 + s, 0.07); }); });
      g.translate(0, 0.86); g.rotate(-lean * 0.16); P.line([[0, -0.03], [0, 0.03]], 0.036, 0.9); P.dot(0, 0.072, 0.05, 0.06, 1);
      P.shape(0.95, (c) => { const L = woman ? -0.33 : -0.2; c.moveTo(-0.05, 0.08); c.bezierCurveTo(-0.062, 0, -0.05 + s, -0.12, -0.022 + s * 2, L); c.bezierCurveTo(0, L - 0.02, 0.01, L, 0.022 + s * 2, L + 0.015); c.bezierCurveTo(0.05 + s, -0.12, 0.062, 0, 0.05, 0.08); });
      P.dot(0, 0.142, woman ? 0.034 : 0.026, 0.026, 1); P.line([[-0.06, 0.137], [0.062, 0.149]], 0.007, 1); if (woman) P.dot(0.064, 0.15, 0.011, 0.011, 1); g.restore();
    },
    umbrella(x, y, r, tilt) {
      g.save(); g.translate(x, y); g.rotate(tilt); P.line([[0, 0.02], [0.01, -0.52]], 0.013, 0.95);
      P.shape(0.8, (c) => { c.moveTo(-r, 0); c.bezierCurveTo(-r * 0.62, r * 0.27, -r * 0.2, r * 0.4, 0, r * 0.46); c.bezierCurveTo(r * 0.2, r * 0.4, r * 0.62, r * 0.27, r, 0); for (let i = 7; i >= 0; i--) { const a = -r + (i + 0.5) / 8 * 2 * r, b = -r + i / 8 * 2 * r; c.quadraticCurveTo(a, -0.028, b, 0); } });
      P.cut(0.007, (c) => { for (let i = 1; i < 8; i++) { const k = -r + i / 8 * 2 * r; c.moveTo(0, r * 0.45); c.quadraticCurveTo(k * 0.6, r * 0.34, k, 0); } }); P.line([[0, r * 0.45], [0, r * 0.53]], 0.022, 1); g.restore();
    }
  }; return P;
};

Memories.make = (scene, water, deck, chime) => {
  const smooth = (a, b, x) => { const v = Math.min(1, Math.max(0, (x - a) / (b - a))); return v * v * (3 - 2 * v); }, bell = (a, b, c, d, x) => smooth(a, b, x) * (1 - smooth(c, d, x));
  const card = (w, h, px, wave, draw) => {
    const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c), pen = Memories.pen(g); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { map: { value: tex }, time: K.time, on: { value: 0 }, wave: { value: wave } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D map;uniform float time,on,wave;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=u+wave*vec2(sin(u.y*34.+time*1.7)*.010+sin(u.y*13.-time*1.1)*.012,sin(u.x*21.+time*1.3)*.007);float a=texture2D(map,p).a,b=0.;for(int i=0;i<8;i++){float k=float(i)*.785;b+=texture2D(map,p+vec2(cos(k),sin(k))*.018).a+texture2D(map,p+vec2(cos(k),sin(k))*.042).a*.6;}b/=12.8;
float d=n(u*vec2(26.,30.)+vec2(0.,-time*.7))*.65+n(u*90.+time*.3)*.35,s=smoothstep(d-.12,d+.12,on*1.3-.14);float edge=smoothstep(.0,.5,a)*(1.-smoothstep(.45,1.,b));float mott=.55+.75*n(u*vec2(9.,7.)+vec2(0.,-time*.25));vec3 c=vec3(1.,.40,.10)*a*mott*mix(.34,.3,wave)+vec3(1.,.62,.26)*edge*mix(.72,.5,wave)+vec3(1.,.34,.07)*b*.13;c*=.86+.14*n(vec2(time*2.,u.y*3.));gl_FragColor=vec4(c*s*mix(.8,.5,wave),1.);}` }));
    m.visible = false; m.renderOrder = 3; scene.add(m); return { m, show(v, ...args) { m.visible = v > 0.004; m.material.uniforms.on.value = v; if (!m.visible) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const k = c.height / h; g.setTransform(k, 0, 0, -k, c.width / 2, c.height - 0.05 * k); g.fillStyle = g.strokeStyle = '#fff'; draw(pen, g, ...args); tex.needsUpdate = true; } };
  };
  const kids = card(4.6, 2.3, 1024, 0, (P, g, ph) => { P.child(-0.95, 1.62, ph + 1.1, false, true); P.child(0.75, 1.5, ph, true, false); });
  const pair = card(3.6, 3.0, 768, 0, (P, g, ph) => { P.grown(-0.27, 1.95, ph, true, -1); P.grown(0.27, 2.12, ph + 0.5, false, 0.8); P.umbrella(0.02, 2.2, 0.92, 0.07); });
  // In the water: the same umbrella. One card holds the one who stays, the other the one who goes.
  const both = card(3.6, 3.0, 768, 1, (P, g, ph) => { P.grown(0.27, 2.12, ph, false, 0.8); P.umbrella(0.02, 2.2, 0.92, 0.07); }), them = card(3.6, 3.0, 768, 1, (P, g, ph) => { P.grown(-0.27, 1.95, ph, true, -1); });
  const heard = {}, once = (k, on) => { if (on && !heard[k]) { heard[k] = true; chime(); } }; let run = -1, foot = 0, sighed = false; const v = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3(), down = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4();
  // The reflections lie flat on the water, always just beside you.
  const settle = (camera) => { camera.getWorldDirection(up); up.y = 0; up.normalize(); side.crossVectors(up, Y).normalize(); down.set(camera.aspect < 1 ? -0.1 : -0.12, -0.36, 0.5).unproject(camera).sub(camera.position).normalize(); if (down.y > -0.05) return; v.copy(camera.position).addScaledVector(down, -camera.position.y / down.y); M.makeBasis(side, up, Y); [both.m, them.m].forEach((o, i) => { o.quaternion.setFromRotationMatrix(M); o.scale.set(...(camera.aspect < 1 ? [0.5, 0.74, 1] : [0.6, 0.88, 1])); o.position.set(v.x, 0.03 + i * 0.004, v.z); }); };
  return {
    flat: [both.m, them.m], kids: kids.m,
    step(t, dt, camera, way, lit) {
      // 1. Two children race over the water, one with a lantern, one trying to catch her.
      const near = lit && way > 0.012 && way < 0.1; if (!near) run = -1; else run = run < 0 ? 0 : run + dt; const loop = run < 0 ? -1 : (run % 11.5) / 8.2;
      if (loop >= 0 && loop <= 1) { const x = -7.6 + 14.4 * loop, z = camera.position.z - 10.5 - 2.6 * loop; kids.m.position.set(x, 1.13, z); kids.m.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z) * 0.8; kids.show(bell(0, 0.1, 0.84, 1, loop) * (1 - smooth(0.072, 0.1, way)), t * 8.6); foot -= dt; if (foot < 0) { foot = 0.36; water.drop(x + (Math.random() < 0.5 ? 0.8 : -0.9), z + 0.1, 0.75); } } else kids.show(0);
      once('kids', loop > 0.04); if (way < 0.005 && !lit) for (const k in heard) delete heard[k];
      // 2. Grown, crossing the bridge under one umbrella.
      const b = lit ? bell(0.07, 0.1, 0.15, 0.185, way) : 0, bx = -2.3 + 3.6 * smooth(0.06, 0.19, way) + Math.sin(t * 0.09) * 0.25; pair.m.position.set(bx, deck(bx) + 1.62, -1.05); pair.m.rotation.y = Math.atan2(camera.position.x - bx, camera.position.z + 1.05) * 0.7; pair.show(b, t * 1.5); once('bridge', b > 0.3);
      // 3. Two reflections beside the boat. Then one.
      if (way > 0.42 && way < 0.6) settle(camera);
      const f = lit ? bell(0.435, 0.475, 0.545, 0.585, way) : 0, g = lit ? bell(0.435, 0.475, 0.5, 0.522, way) : 0; both.show(f, t * 0.5); them.show(g, t * 0.5 + 1);
      if (way > 0.505 && way < 0.55 && !sighed && lit) { sighed = true; once('water', true); v.copy(them.m.position).addScaledVector(side, 0.3); [0, 260, 620].forEach((d, i) => setTimeout(() => water.drop(v.x, v.z, 1.1 - i * 0.3), d)); } if (way < 0.47) sighed = false;
    }
  };
};
