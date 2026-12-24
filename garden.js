// Everything in the garden, modelled on Song dynasty (960-1279) gardens.
const G = {};
G.sky = () => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { time: K.time, moon: { value: K.MOON }, fogC: { value: K.FOG } },
    vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float time;uniform vec3 moon,fogC;varying vec3 vD;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);float m=max(dot(d,moon),0.);
vec3 c=mix(vec3(.060,.115,.135),vec3(.026,.075,.108),smoothstep(0.,.13,y));c=mix(c,vec3(.0075,.030,.060),smoothstep(.06,.36,y));c=mix(c,vec3(.002,.008,.022),smoothstep(.3,.9,y));
c=mix(fogC,c,smoothstep(-.02,.07,d.y));
vec2 u=vec2(atan(d.x,-d.z)*2.4,y*9.);float cl=smoothstep(.46,.82,f(u+vec2(time*.006,0.)+f(u*1.7)*.6))*smoothstep(.02,.12,y)*smoothstep(.62,.2,y);
c=mix(c,mix(vec3(.030,.066,.09),vec3(.55,.50,.42),pow(m,22.)),cl*.8);
c+=vec3(.75,.82,.80)*(pow(m,16.)*.030+pow(m,160.)*.16);
float disc=smoothstep(.99815,.99835,m);float cr=smoothstep(.2,.8,f(d.xy*30.+3.));cr=mix(.42,1.,cr);c=mix(c,vec3(3.6,3.35,2.8)*cr,disc*(1.-cl*.5));
vec2 sg=d.xy*190.;float st=step(.9955,h(floor(sg)))*smoothstep(.22,.0,length(fract(sg)-.5))*(.3+2.2*pow(h(floor(sg)+9.),4.))*smoothstep(.25,.6,y)*(1.-cl);c+=st*(.35+.35*sin(time*1.3+h(floor(d.xy*230.))*900.));
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
  m.renderOrder = -10; return m;
};

// Tall, steep limestone peaks like the ones in Song landscape scrolls.
G.mountains = () => {
  const g = new THREE.Group();
  [[-62, 9, 15, '#0a1d26', 3, 22], [-90, 15, 21, '#12303b', 9, 25], [-128, 24, 27, '#1b414f', 17, 30], [-175, 34, 30, '#254b59', 31, 34]].forEach(([z, base, amp, col, sd, n], li) => {
    const q = K.seed(sd), W = 200 + li * 90, S = 1100, pk = [];
    for (let i = 0; i < n; i++) { const x = (q() - 0.5) * W; const clear = Math.min(1, Math.abs(x + 24 + li * 8) / (26 + li * 8)); pk.push([x, (0.25 + q() * 0.75) * amp * (0.25 + 0.75 * clear), 2.6 + q() * 5 + li * 1.5]); }
    const pos = [], c = [], idx = [], top = new THREE.Color(col), low = K.FOG.clone();
    for (let i = 0; i <= S; i++) {
      const x = (i / S - 0.5) * W; let h = base * 0.35;
      for (const [px, ph, pw] of pk) { const d = Math.abs(x - px) / pw; h = Math.max(h, base * 0.35 + ph * Math.exp(-Math.pow(d, 2.6) * 0.8)); }
      { let am = 1.5 + li * 0.55, fr = 0.16 / (1 + li * 0.25); for (let o = 0; o < 7; o++) { h += (1 - 2 * Math.abs(Math.sin(x * fr + sd * (o + 1) * 1.7 + 0.8 * Math.sin(x * fr * 0.37 + o)))) * am * 0.5; am *= 0.55; fr *= 2.07; } }
      for (let k = 0; k < 5; k++) { const v = k / 4; pos.push(x, -1 + (h + 1) * v, 0); const a = low.clone().lerp(top, Math.pow(v, 1.15) * 0.95); c.push(a.r, a.g, a.b); if (i < S && k < 4) { const o = i * 5 + k; idx.push(o, o + 5, o + 1, o + 1, o + 5, o + 6); } }
    }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.setIndex(idx);
    const m = new THREE.Mesh(b, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); m.position.z = z; g.add(m); World.rock(m, li); if (li === 0) G.ridge = (x) => pos[(Math.max(0, Math.min(S, Math.round((x / W + 0.5) * S))) * 5 + 4) * 3 + 1];
  });
  return g;
};

G.terrain = () => {
  const g = new THREE.PlaneGeometry(130, 120, 260, 240); g.rotateX(-Math.PI / 2); g.translate(0, 0, -18);
  const p = g.attributes.position, c = [], q = K.seed(8), a = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = K.ground(x, z); p.setY(i, y); const n = q() * 0.5 + 0.5 * Math.sin(x * 0.7) * Math.cos(z * 0.6); if (y < 0.12) a.set('#8d9a78').lerp(new THREE.Color('#2f5c55'), Math.min(1, -y / 2.6)); else a.set('#2c4a34').lerp(new THREE.Color('#4d6b3c'), Math.max(0, n)); a.multiplyScalar(0.85 + q() * 0.3); c.push(a.r, a.g, a.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  m.onBeforeCompile = (s) => {
    s.uniforms.time = K.time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vP;uniform float time;
float caus(vec2 p,float t){vec2 i=p;float c=1.;for(int n=0;n<4;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float un=smoothstep(.0,-.25,vP.y)*smoothstep(-3.2,-.4,vP.y);totalEmissiveRadiance+=vec3(.36,.75,.62)*min(caus(mod(vP.xz*1.5,6.28318)-250.,time*.45+20.),1.6)*un*.16;`);
  };
  const t = new THREE.Mesh(g, m); t.receiveShadow = true; return t;
};

// A concave roof with n sides, lifted corners, tile ridges and hip ridges.
G.roof = (b, M, n, R, H, tile, trim, open = 0) => {
  const U = n > 6 ? 40 : 110, V = 18, half = Math.PI / n;
  const at = (s, u, v, under) => {
    const ap = R * (1 - v * (1 - open)) , k = 1 - v, lift = Math.pow(Math.abs(u), 3.4) * Math.pow(k, 2.4);
    const x = u * ap * Math.tan(half) * (1 + 0.1 * lift), z = ap * (1 + 0.1 * lift);
    let y = H * Math.pow(v, 1.55) + lift * R * 0.17;
    if (!under) y += 0.045 * Math.pow(Math.abs(Math.sin(x * 11.5)), 0.7); else y -= 0.1;
    const a = s * half * 2, c = Math.cos(a), d = Math.sin(a);
    return [x * c + z * d, y, -x * d + z * c];
  };
  const pos = [];
  for (let s = 0; s < n; s++) for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
    const u0 = i / U * 2 - 1, u1 = (i + 1) / U * 2 - 1, v0 = j / V, v1 = (j + 1) / V, A = at(s, u0, v0), B = at(s, u1, v0), C = at(s, u1, v1), D = at(s, u0, v1);
    pos.push(...A, ...B, ...C, ...A, ...C, ...D);
  }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); b.add(g, tile, 0, 0, 0, 0, 0, 0, 1, 1, 1, M);
  const lo = [];
  for (let s = 0; s < n; s++) for (let i = 0; i < 24; i++) { const u0 = i / 12 - 1, u1 = (i + 1) / 12 - 1, A = at(s, u0, 0, 1), B = at(s, u1, 0, 1), C = at(s, u1, 0.5, 1), D = at(s, u0, 0.5, 1), a = at(s, u0, 0), c = at(s, u1, 0); lo.push(...A, ...C, ...B, ...A, ...D, ...C, ...A, ...B, ...c, ...A, ...c, ...a); }
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lo, 3)); g.computeVertexNormals(); b.add(g, trim, 0, 0, 0, 0, 0, 0, 1, 1, 1, M);
  for (let s = 0; s < n; s++) { const pts = []; for (let j = 0; j <= 12; j++) { const q = at(s, 1, j / 12); pts.push(new THREE.Vector3(q[0], q[1] + 0.07, q[2])); } b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, R * 0.022 + 0.03, 6), '#2b3a3f', 0, 0, 0, 0, 0, 0, 1, 1, 1, M); }
};

const TILE = '#3a464a', WOOD = '#6a2219', DARK = '#2c1712', STONE = '#7f8782', GOLD = '#8f6a34';
G.pavilion = (b, x, y, z, S, ry) => {
  const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(S, S, S));
  const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 16);
  const B = (c, X, Y, Z, w, h, d, r = 0) => b.add(box, c, X, Y, Z, 0, r, 0, w, h, d, M), C = (c, X, Y, Z, r, h) => b.add(cyl, c, X, Y, Z, 0, 0, 0, r, h, r, M);
  B(STONE, 0, -0.55, 0, 6.6, 1.5, 6.6); for (let s = 0; s < 4; s++) { const a = s * Math.PI / 2; for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const X = Math.min(3.05, Math.max(-3.05, -3.3 + i * 1.1 + (r % 2 ? 0.55 : 0))), Z = 3.31; B(['#8a9791', '#9ba79f', '#818e89', '#a2ada5'][(i * 3 + r + s) % 4], X * Math.cos(a) + Z * Math.sin(a), 0.02 - r * 0.3, -X * Math.sin(a) + Z * Math.cos(a), 1.04, 0.26, 0.07, a); } } B('#a9b5ad', 0, 0.24, 0, 6.9, 0.16, 6.9); B('#6d5844', 0, 0.34, 0, 6.2, 0.06, 6.2);
  [-1, 1].forEach((i) => [-1, 1].forEach((k) => {
    C(STONE, i * 2.45, 0.42, k * 2.45, 0.27, 0.2); C(WOOD, i * 2.45, 2.0, k * 2.45, 0.16, 3.1); C(WOOD, i * 0.95, 2.0, k * 2.45, 0.12, 3.1); C(WOOD, i * 2.45, 2.0, k * 0.95, 0.12, 3.1);
  }));
  for (let s = 0; s < 4; s++) {
    const a = s * Math.PI / 2, P = (X, Y, Z) => [X * Math.cos(a) + Z * Math.sin(a), Y, -X * Math.sin(a) + Z * Math.cos(a)];
    const L = (c, X, Y, Z, w, h, d) => { const q = P(X, Y, Z); B(c, q[0], q[1], q[2], w, h, d, a); };
    L(WOOD, 0, 3.5, 2.45, 5.3, 0.2, 0.18); L(DARK, 0, 3.12, 2.45, 4.9, 0.08, 0.1);
    for (let i = 0; i < 25; i++) L(DARK, -2.4 + i * 0.2, 3.3, 2.45, 0.035, 0.3, 0.05); // lattice under the beam
    [-1.65, 1.65].forEach((X) => { L(WOOD, X, 0.85, 2.5, 1.45, 0.09, 0.42); L(WOOD, X, 1.34, 2.68, 1.45, 0.07, 0.07); for (let i = 0; i < 8; i++) L(DARK, X - 0.66 + i * 0.19, 1.08, 2.63, 0.035, 0.46, 0.035); });
    // Dougong: stacked bracket arms that carry the eaves outward.
    [-2.45, -1.2, 0, 1.2, 2.45].forEach((X) => { L(GOLD, X, 3.66, 2.45, 0.22, 0.14, 0.26); L(WOOD, X, 3.79, 2.5, 0.62, 0.1, 0.12); L(WOOD, X, 3.79, 2.62, 0.12, 0.1, 0.66); L(GOLD, X, 3.9, 2.78, 0.16, 0.1, 0.16); L(WOOD, X, 4.0, 2.72, 0.92, 0.1, 0.12); L(WOOD, X, 4.0, 2.86, 0.12, 0.1, 0.8); });
    for (let i = 0; i < 27; i++) L(DARK, -3.25 + i * 0.25, 4.12, 3.05, 0.075, 0.08, 1.2); // rafters
  }
  const at = (h) => M.clone().multiply(new THREE.Matrix4().makeTranslation(0, h, 0));
  G.roof(b, at(4.12), 4, 3.95, 1.55, TILE, DARK, 0.5);
  for (let s = 0; s < 4; s++) { const a = s * Math.PI / 2; B(DARK, 1.85 * Math.sin(a), 5.7, 1.85 * Math.cos(a), 3.7, 0.55, 0.12, a); for (let i = 0; i < 9; i++) { const X = -1.6 + i * 0.4; B(GOLD, X * Math.cos(a) + 1.93 * Math.sin(a), 5.82, -X * Math.sin(a) + 1.93 * Math.cos(a), 0.14, 0.2, 0.16, a); } }
  G.roof(b, at(5.9), 4, 2.9, 2.5, TILE, DARK);
  b.add(new THREE.SphereGeometry(0.2, 14, 10), GOLD, 0, 8.62, 0, 0, 0, 0, 1, 1.15, 1, M); C(GOLD, 0, 8.35, 0, 0.11, 0.3); b.add(new THREE.ConeGeometry(0.08, 0.4, 10), GOLD, 0, 8.98, 0, 0, 0, 0, 1, 1, 1, M);
  return M;
};

G.pagoda = (b, x, y, z, S) => {
  let h = 0;
  for (let i = 0; i < 7; i++) {
    const r = 2.5 * (1 - i * 0.085), H = 2.0 - i * 0.1, M = new THREE.Matrix4().compose(new THREE.Vector3(x, y + h * S, z), new THREE.Quaternion(), new THREE.Vector3(S, S, S));
    b.add(new THREE.CylinderGeometry(r * 0.72, r * 0.74, H, 8), '#70524a', 0, H / 2, 0, 0, Math.PI / 8, 0, 1, 1, 1, M);
    for (let s = 0; s < 8; s++) { const a = s * Math.PI / 4; b.add(new THREE.BoxGeometry(0.5, 0.8, 0.06), '#ffb964', Math.sin(a) * r * 0.69, H * 0.48, Math.cos(a) * r * 0.69, 0, a, 0, 1, 1, 1, M); }
    G.roof(b, M.clone().multiply(new THREE.Matrix4().makeTranslation(0, H, 0)), 8, r * 1.18, 0.62, TILE, DARK, 0.5); h += H + 0.5;
  }
  b.add(new THREE.ConeGeometry(0.16, 2.6, 8), GOLD, x, y + (h + 1) * S, z, 0, 0, 0, S, S, S);
};

// Stone moon bridge: with its reflection the arch closes into a full circle.
G.bridge = (b, z) => {
  const R = 4.3, W = 13.5, s = new THREE.Shape(), top = (x) => 1.25 + 4.35 * Math.pow(Math.cos(Math.min(1, Math.abs(x) / W) * Math.PI / 2), 1.5);
  s.moveTo(-W - 3, -2.5); s.lineTo(-W - 3, 1.25); for (let i = 0; i <= 60; i++) { const x = -W + i / 60 * 2 * W; s.lineTo(x, top(x)); } s.lineTo(W + 3, 1.25); s.lineTo(W + 3, -2.5); s.lineTo(R, -2.5); s.lineTo(R, 0); s.absarc(0, 0, R, 0, Math.PI, false); s.lineTo(-R, -2.5);
  const D = 3.6, g = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 48 }), p = g.attributes.position, c = [], q = K.seed(12);
  for (let i = 0; i < p.count; i++) { const v = 0.86 + 0.1 * Math.sin(p.getX(i) * 3.1) * Math.sin(p.getY(i) * 4.3) + q() * 0.08, w = Math.max(0, 1 - Math.max(0, p.getY(i)) * 1.4) * 0.3; c.push(v * (1 - w), v, v * (1 - w * 0.6)); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.add(g, '#8e9b95', 0, 0, z - D / 2);
  const box = new THREE.BoxGeometry(1, 1, 1);
  [-1, 1].forEach((f) => {
    for (let i = 0; i < 27; i++) { const a = Math.PI * (i + 0.5) / 27; b.add(box, i % 2 ? '#a7b2aa' : '#98a49d', Math.cos(a) * (R + 0.27), Math.sin(a) * (R + 0.27), z + f * (D / 2 + 0.02), 0, 0, a - Math.PI / 2, 0.5, 0.52, 0.16); }
    for (let i = 0; i <= 18; i++) { const x = -W + i / 18 * 2 * W, y = top(x); b.add(box, '#a9b4ac', x, y + 0.5, z + f * (D / 2 - 0.16), 0, 0, 0, 0.2, 1.05, 0.2); b.add(new THREE.SphereGeometry(0.15, 10, 8), '#b7c1b9', x, y + 1.12, z + f * (D / 2 - 0.16), 0, 0, 0, 1, 1.25, 1);
      if (i < 18) { const x2 = -W + (i + 1) / 18 * 2 * W, y2 = top(x2), a = Math.atan2(y2 - y, x2 - x), l = Math.hypot(x2 - x, y2 - y); b.add(box, '#a1ada5', (x + x2) / 2, (y + y2) / 2 + 0.88, z + f * (D / 2 - 0.16), 0, 0, a, l, 0.12, 0.15); b.add(box, '#909d96', (x + x2) / 2, (y + y2) / 2 + 0.38, z + f * (D / 2 - 0.16), 0, 0, a, l, 0.5, 0.08); } }
  });
  return top;
};

// Weathered scholar's rocks at the water's edge.
G.rocks = (b) => {
  const q = K.seed(33);
  const rock = (x, z, s, tall) => { const g = new THREE.IcosahedronGeometry(1, 7), p = g.attributes.position, a = q() * 9; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), n = 1 + 0.24 * Math.sin(X * 3.1 + a) * Math.sin(Y * 2.7 + a * 2) + 0.16 * Math.sin(Z * 5.3 + X * 4 + a) + 0.07 * Math.sin(Y * 11 + X * 9); p.setXYZ(i, X * n, Y * n, Z * n); } g.computeVertexNormals(); G.smooth(g); const t = 0.82 + q() * 0.3; b.add(g, new THREE.Color('#7d8a86').multiplyScalar(t), x, K.ground(x, z) + s * tall * 0.35, z, q() * 0.3, q() * 6, q() * 0.3, s, s * tall, s * 0.85); };
  for (let i = 0; i < 90; i++) { const z = 27 - q() * 60, side = q() > 0.5 ? 1 : -1; let x = 0; while (K.bank(x, z) < -0.2 + q() * 0.7 && Math.abs(x) < 40) x += side * 0.25; rock(x, z, 0.28 + Math.pow(q(), 2.4) * 1.1, 0.7 + q() * 0.7); }
  [[10.8, 5.5, 1.15, 2.3], [11.7, 6.6, 0.8, 1.7], [-12.6, 11, 1.1, 1.9], [11.2, -14.4, 1, 2.2]].forEach((r) => rock(...r));
};

// Share normals between touching faces, so stone looks worn instead of cut.
G.smooth = (g) => { const p = g.attributes.position, n = g.attributes.normal, m = new Map(), key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e3)).join(); for (let i = 0; i < p.count; i++) { const k = key(i), a = m.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); m.set(k, a); } for (let i = 0; i < p.count; i++) { const a = m.get(key(i)), l = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } };

G.sway = (mat, amt) => { mat.onBeforeCompile = (s) => { s.uniforms.time = K.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
vec3 o=vec3(instanceMatrix[3]);
#else
vec3 o=vec3(0.);
#endif
${amt}`); }; return mat; };

G.willow = (scene, x, z, H, seed) => {
  const q = K.seed(seed), b = new K.Batch(), y0 = K.ground(x, z) - 0.2, tips = [], lean = x > 0 ? -1 : 1;
  const limb = (pts, r) => { const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, 16, r, 8), p = g.attributes.position; for (let i = 0; i <= 16; i++) { const o = c.getPoint(i / 16); for (let k = 0; k <= 8; k++) { const n = i * 9 + k, f = 1 - i / 16 * 0.72; p.setXYZ(n, o.x + (p.getX(n) - o.x) * f, o.y + (p.getY(n) - o.y) * f, o.z + (p.getZ(n) - o.z) * f); } } b.add(g, '#54483a'); return c; };
  const T = new THREE.Vector3(x + lean * H * 0.16, y0 + H * 0.62, z); limb([new THREE.Vector3(x, y0, z), new THREE.Vector3(x - lean * 0.25, y0 + H * 0.25, z + 0.15), T], H * 0.045);
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28 + q(), r = H * (0.26 + q() * 0.26), e = new THREE.Vector3(T.x + Math.cos(a) * r + lean * H * 0.08, T.y + H * (0.16 + q() * 0.16), T.z + Math.sin(a) * r); const c = limb([T.clone().add(new THREE.Vector3(0, -0.2, 0)), T.clone().lerp(e, 0.5).add(new THREE.Vector3(0, H * 0.1, 0)), e, new THREE.Vector3(e.x + Math.cos(a) * H * 0.09, e.y - H * 0.13, e.z + Math.sin(a) * H * 0.09)], H * 0.014); for (let k = 0; k < 36; k++) { const o = c.getPoint(0.2 + q() * 0.8); tips.push(o.add(new THREE.Vector3((q() - 0.5) * 0.9, (q() - 0.3) * 0.4, (q() - 0.5) * 0.9))); } }
  scene.add(b.mesh());
  if (!G.leafTex) G.leafTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d'), r = K.seed(2); g.strokeStyle = '#7d8a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 0); g.lineTo(32, 505); g.stroke(); for (let y = 6; y < 500; y += 11) [-1, 1].forEach((s) => { const L = 20 + r() * 9; g.save(); g.translate(32, y + r() * 5); g.rotate(s * (0.42 + r() * 0.3)); g.fillStyle = ['#8fae58', '#a6bf68', '#7c9c50'][Math.floor(r() * 3)]; g.beginPath(); g.ellipse(s * 1, L * 0.55, 3.1, L * 0.6, 0, 0, 7); g.fill(); g.restore(); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
  const g = new THREE.PlaneGeometry(0.42, 1, 1, 10); g.translate(0, -0.5, 0);
  const mat = G.sway(new THREE.MeshStandardMaterial({ map: G.leafTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.8, color: '#8a9a80', emissive: '#16261f', emissiveMap: G.leafTex, emissiveIntensity: 0.35 }), 'float k=-position.y;float w=sin(time*.75+o.x*.55+o.z*.4)+.5*sin(time*1.6+o.x*1.7);transformed.x+=w*.16*k*k;transformed.z+=sin(time*.6+o.z*.9)*.55*k*k;');
  const m = new THREE.InstancedMesh(g, mat, tips.length), d = new THREE.Object3D();
  tips.forEach((t, i) => { const floor = Math.max(0.25, K.ground(t.x, t.z) + 0.3), L = Math.min(H * (0.34 + q() * 0.34), Math.max(0.6, t.y - floor)); d.position.copy(t); d.rotation.set(0, q() * 3.14, 0); d.scale.set(0.8 + q() * 0.5, L, 0.8); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.frustumCulled = false; scene.add(m);
};

G.bamboo = (scene) => {
  const q = K.seed(77), stems = [], leaves = [];
  for (let i = 0; i < 230; i++) { const s = i % 3 ? 1 : -1, z = 20 - q() * 46, x = s * (19 + q() * 10); if (K.bank(x, z) < 1.8) continue; stems.push([x, z, 7 + q() * 6, 0.055 + q() * 0.045]); }
  const g = new THREE.CylinderGeometry(0.75, 1, 1, 7, 12); g.translate(0, 0.5, 0); const p = g.attributes.position, c = [];
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getY(i) * 12) % 1 === 0 && Math.round(p.getY(i) * 12) % 2 ? 1 : 0.62; c.push(k, k, k * 0.9); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const m = new THREE.InstancedMesh(g, G.sway(new THREE.MeshStandardMaterial({ color: '#4c6647', vertexColors: true, roughness: 0.5 }), 'transformed.x+=sin(time*.5+o.x)*position.y*position.y*3.2;'), stems.length), d = new THREE.Object3D();
  stems.forEach(([x, z, h, r], i) => { const y = K.ground(x, z) - 0.1; d.position.set(x, y, z); d.rotation.set((q() - 0.5) * 0.1, q() * 6, (q() - 0.5) * 0.1); d.scale.set(r, h, r); d.updateMatrix(); m.setMatrixAt(i, d.matrix); for (let k = 0; k < 30; k++) leaves.push([x + (q() - 0.5) * 1.9, y + h * (0.42 + q() * 0.62), z + (q() - 0.5) * 1.9]); }); scene.add(m);
  const lg = new THREE.PlaneGeometry(0.13, 0.75, 1, 2); lg.translate(0, -0.35, 0); const lp = lg.attributes.position; [0, 1, 4, 5].forEach((i) => lp.setX(i, lp.getX(i) * 0.12));
  const l = new THREE.InstancedMesh(lg, G.sway(new THREE.MeshStandardMaterial({ color: '#3f5f42', side: THREE.DoubleSide, roughness: 0.7, emissive: '#081510' }), 'transformed.x+=sin(time*1.1+o.x*2.+o.y)*.1*-position.y;'), leaves.length);
  leaves.forEach((o, i) => { d.position.set(...o); d.rotation.set((q() - 0.5) * 1.5, q() * 6.28, (q() - 0.5) * 1.7); d.scale.setScalar(0.7 + q() * 0.7); d.updateMatrix(); l.setMatrixAt(i, d.matrix); }); scene.add(l);
};

G.lotus = (scene) => {
  const q = K.seed(55), group = new THREE.Group(), d = new THREE.Object3D();
  // Leaf: a shallow dish with a notch, veins and a wavy rim.
  const pos = [], col = [], idx = [], A = 48, B = 6, cut = 0.12, c1 = new THREE.Color('#2f6b52'), c2 = new THREE.Color('#7fae6c');
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = cut + i / A * (6.283 - cut * 2), r = j / B, w = 1 + 0.035 * Math.sin(a * 9) * r; pos.push(Math.cos(a) * r * w, 0.09 * r * r + 0.035 * Math.sin(a * 7) * r * r, Math.sin(a) * r * w); const v = Math.pow(Math.abs(Math.cos(a * 10)), 14) * 0.6, k = c1.clone().lerp(c2, Math.min(1, v + (1 - r) * 0.3 + (r > 0.95 ? 0.35 : 0))); col.push(k.r, k.g, k.b); if (i < A && j < B) { const o = j * (A + 1) + i; idx.push(o, o + 1, o + A + 1, o + 1, o + A + 2, o + A + 1); } }
  const pad = new THREE.BufferGeometry(); pad.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pad.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); pad.setIndex(idx); pad.computeVertexNormals();
  const beds = [[-6.5, 15.5, 4.4, 54], [6.8, 13, 4, 46], [-7.2, 3.5, 3.4, 30], [7.6, 3, 2.8, 24], [-6.6, -10.5, 3.8, 46], [-9, -20, 4.5, 40]], pads = [], flowers = [];
  beds.forEach(([bx, bz, R, n]) => { let tries = 0; const mine = []; while (mine.length < n && tries++ < 1600) { const a = q() * 6.28, r = Math.sqrt(q()) * R, x = bx + Math.cos(a) * r * 1.15, z = bz + Math.sin(a) * r, s = 0.28 + q() * 0.5, up = q() < 0.3 && !(z > -12 && z < -5.5 && x > -6.2) ? 0.22 + q() * 0.6 : 0; if (K.bank(x, z) > -0.7) continue; if (mine.some((m) => Math.abs((m[4] || 0) - up) < 0.12 && Math.hypot(m[0] - x, m[1] - z) < (m[2] + s) * 0.86)) continue; mine.push([x, z, s, q() * 6.28, up]); if (q() < 0.3 && !(z > -12 && z < -5.5 && x > -6.2)) flowers.push([x + (q() - 0.5) * s * 1.6, z + (q() - 0.5) * s * 1.6, 0.34 + q() * 0.3, 0.3 + q() * 0.75, q()]); } pads.push(...mine); });
  const bob = 'transformed.y+=(sin(time*.9+o.x*1.3+o.z)*.018)/max(.001,length(vec3(instanceMatrix[1])));';
  const pm = new THREE.InstancedMesh(pad, G.sway(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.55, color: '#8fa394', emissive: '#0d261f', emissiveIntensity: 0.6 }), bob), pads.length);
  pads.forEach(([x, z, s, r, up], i) => { d.position.set(x, 0.035 + up, z); d.rotation.set(up ? (q() - 0.5) * 0.5 : 0, r, up ? (q() - 0.5) * 0.5 : 0); d.scale.set(s, s * (up ? 2.4 : 0.8), s); d.updateMatrix(); pm.setMatrixAt(i, d.matrix); }); pm.receiveShadow = true; group.add(pm);
  const stalk = new THREE.CylinderGeometry(0.018, 0.022, 1, 6); stalk.translate(0, 0.5, 0); const all = [...pads.filter((p) => p[4]).map((p) => [p[0], p[1], p[4] + 0.04]), ...flowers.map((f) => [f[0], f[1], f[3] + 0.03])];
  const sm = new THREE.InstancedMesh(stalk, new THREE.MeshStandardMaterial({ color: '#4f7f55' }), all.length); all.forEach(([x, z, h], i) => { d.position.set(x, -0.4, z); d.rotation.set(0, 0, 0); d.scale.set(1, h + 0.4, 1); d.updateMatrix(); sm.setMatrixAt(i, d.matrix); }); group.add(sm);
  // Flower: rings of cupped petals, white at the heart and pink at the tips.
  const petal = (len, wid, cup) => { const g = new THREE.PlaneGeometry(1, 1, 6, 8), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + 0.5, w = Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.1 + v * 0.89)), 0.75) * (1 - 0.22 * v); p.setXYZ(i, u * wid * w, v * len, -cup * Math.sin(v * 2.5) + u * u * wid * w * 0.75); const k = new THREE.Color('#fff0e2').lerp(new THREE.Color('#e2577f'), Math.pow(v, 1.7) * 0.85 + Math.abs(u) * 0.08); c.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
  const bloom = (open) => { const b = new K.Batch(); [[5, 0.62, 0.17, 0.12, 0.15], [7, 0.78, 0.2, 0.42, 0.2], [8, 0.9, 0.22, 0.8, 0.2], [9, 0.94, 0.22, 1.18, 0.14]].forEach(([n, L, W, tilt, cup], r) => { const g = petal(L, W, cup); for (let i = 0; i < n; i++) { const m = new THREE.Matrix4().makeRotationY(i / n * 6.283 + r * 0.4).multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.05 + r * 0.02)); b.add(g, '#ffffff', 0, 0, 0, tilt * open, 0, 0, 1, 1, 1, m); } }); b.add(new THREE.CylinderGeometry(0.13, 0.07, 0.17, 14), '#d7c65a', 0, 0.13, 0); return b.mesh({ roughness: 0.6, color: '#f3d9df', emissive: '#d8788f', emissiveIntensity: 0.12 }); };
  [1.05, 0.72, 0.2].forEach((o, t) => { const src = bloom(o), list = flowers.filter((f) => (f[4] < 0.45 ? 0 : f[4] < 0.75 ? 1 : 2) === t), im = new THREE.InstancedMesh(src.geometry, G.sway(src.material, 'transformed.x+=sin(time*.8+o.x*2.)*.035;'), list.length); list.forEach(([x, z, s, h], i) => { d.position.set(x, h, z); d.rotation.set((q() - 0.5) * 0.35, q() * 6.28, (q() - 0.5) * 0.35); d.scale.setScalar(s * (t === 2 ? 0.8 : 1)); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); group.add(im); });
  scene.add(group); return group;
};

// Goldfish: bred in Song dynasty garden ponds. Patterned koi came later, from Japan.
G.fish = (scene) => {
  const pos = [], side = [], idx = [], S = 18, C = 12;
  for (let i = 0; i <= S; i++) { const v = i / S, w = 0.13 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.09)), 0.8), h = w * 1.35; for (let k = 0; k <= C; k++) { const a = k / C * 6.283; pos.push(Math.cos(a) * w, Math.sin(a) * h, 0.5 - v); side.push(0); } }
  for (let i = 0; i < S; i++) for (let k = 0; k < C; k++) { const o = i * (C + 1) + k; idx.push(o, o + 1, o + C + 1, o + 1, o + C + 2, o + C + 1); }
  const fin = (pts) => { const s = pos.length / 3; pts.forEach((p) => { pos.push(...p); side.push(1); }); for (let i = 1; i < pts.length - 1; i++) idx.push(s, s + i, s + i + 1); };
  // Fins: soft rounded veils, each traced as a smooth curve.
  const veil = (pts) => fin(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), true, 'centripetal').getPoints(26).map((v) => [v.x, v.y, v.z]));
  [-1, 1].forEach((s) => { veil([[0, 0, -0.4], [s * 0.07, 0.03, -0.55], [s * 0.17, 0.05, -0.76], [s * 0.2, 0.04, -0.98], [s * 0.12, 0.01, -1.02], [s * 0.04, 0, -0.78]]); veil([[s * 0.09, -0.03, 0.2], [s * 0.19, -0.035, 0.16], [s * 0.27, -0.05, 0.03], [s * 0.24, -0.06, -0.08], [s * 0.15, -0.05, -0.02], [s * 0.1, -0.03, 0.08]]); });
  veil([[0, 0.13, 0.22], [0, 0.22, 0.12], [0, 0.23, -0.02], [0, 0.17, -0.18], [0, 0.11, -0.16]]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('fin', new THREE.Float32BufferAttribute(side, 1)); g.setIndex(idx); g.computeVertexNormals();
  const q = K.seed(91), N = 26, ph = [], c = [], fish = [];
  const homes = [[-2, 9], [2.5, 6], [-2.5, -13.5], [-1, -14], [0.5, -12.5], [-3.6, -15.5], [3, 14]];
  for (let i = 0; i < N; i++) { const h = homes[i % homes.length]; fish.push({ x: h[0], z: h[1], a: 1.2 + q() * 2.8, b: 0.9 + q() * 2.2, s: (0.13 + q() * 0.13) * (q() > 0.5 ? 1 : -1), o: q() * 6.28, y: -0.24 - q() * 0.5, k: 0.45 + q() * 0.4, ox: 0, oz: 0, vx: 0, vz: 0, wx: 99, wz: 99 }); ph.push(q() * 6.28); const k = new THREE.Color(['#ff6a1f', '#ff8a2c', '#f04a18', '#ffb04a', '#ff7a24'][Math.floor(q() * 5)]); c.push(k.r, k.g, k.b); }
  g.setAttribute('ph', new THREE.InstancedBufferAttribute(new Float32Array(ph), 1)); g.setAttribute('tint', new THREE.InstancedBufferAttribute(new Float32Array(c), 3));
  const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { time: K.time }, vertexShader: 'attribute float ph,fin;attribute vec3 tint;uniform float time;varying vec3 vN,vC,vP;varying float vF;void main(){vec3 p=position;float k=.5-p.z;p.x+=sin(time*5.+ph-k*4.5)*.085*k*k*1.5;vP=position;vF=fin;vC=tint;vN=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);}', fragmentShader: 'varying vec3 vN,vC,vP;varying float vF;void main(){float l=.5+.55*max(normalize(vN).y,0.);vec3 c=mix(vC,vec3(1.,.9,.76),smoothstep(-.02,-.13,vP.y)*.7*(1.-vF));float sc=.86+.14*sin(vP.z*90.)*sin(vP.y*80.);c*=mix(1.,.72+.28*sin(vP.x*70.+vP.z*20.),vF);c=mix(c,c*vec3(.55,.3,.3),smoothstep(.06,.17,vP.y)*(1.-vF)*.6);gl_FragColor=vec4(c*l*sc*mix(1.,.85,vF)*.5,.25);}' }), N);
  m.frustumCulled = false; const d = new THREE.Object3D();
  const shy = { t: 0 };
  // Fish bolt from a hand on the water, then drift back to where they were going.
  m.userData.scare = (x, z) => { fish.forEach((f) => { const dx = f.wx - x, dz = f.wz - z, d = Math.hypot(dx, dz) || 1; if (d < 2.4) { const k = 3.4 * (1 - d / 2.4); f.vx += dx / d * k; f.vz += dz / d * k; } }); };
  m.userData.step = (t) => { const dt = Math.min(0.1, Math.max(0, t - shy.t)); shy.t = t; fish.forEach((f, i) => { const at = (T) => [f.x + Math.cos(T) * f.a + Math.sin(T * 0.37 + f.o) * 0.7, f.z + Math.sin(T) * f.b + Math.cos(T * 0.53) * 0.4], T = t * f.s + f.o, A = at(T), B = at(T + 0.02 * Math.sign(f.s)), v = 50 * Math.abs(f.s); const sp = Math.hypot(f.vx, f.vz); if (sp > 2.6) { f.vx *= 2.6 / sp; f.vz *= 2.6 / sp; } f.vx += (-f.ox * 0.5 - f.vx * 1.5) * dt; f.vz += (-f.oz * 0.5 - f.vz * 1.5) * dt; f.ox += f.vx * dt; f.oz += f.vz * dt; f.wx = A[0] + f.ox; f.wz = A[1] + f.oz; d.position.set(f.wx, f.y + Math.sin(t * 0.4 + f.o) * 0.06 - Math.min(0.18, sp * 0.07), f.wz); d.rotation.set(0, Math.atan2((B[0] - A[0]) * v + f.vx, (B[1] - A[1]) * v + f.vz), 0); d.scale.setScalar(f.k); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; };
  scene.add(m); return m;
};

G.lantern = (scene, x, y, z, s, hang) => {
  const g = new THREE.Group(); g.position.set(x, y, z);
  if (!G.silk) { const c = []; const S = new THREE.SphereGeometry(0.5, 48, 20), p = S.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), Y = p.getY(i), rib = 1 - 0.035 * Math.pow(Math.abs(Math.cos(a * 8)), 6); p.setXYZ(i, p.getX(i) * rib, Y * 0.82, p.getZ(i) * rib); const k = new THREE.Color('#ff3b12').lerp(new THREE.Color('#ffb24a'), Math.exp(-Math.pow((Y + 0.08) * 3.4, 2)) * 0.8).multiplyScalar(0.62 + 0.38 * (1 - Math.pow(Math.abs(Math.cos(a * 8)), 8))); c.push(k.r * 2.6, k.g * 2.1, k.b * 1.7); } S.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); G.silk = S; G.silkM = new THREE.MeshBasicMaterial({ vertexColors: true }); const b = new K.Batch(), cap = new THREE.CylinderGeometry(0.2, 0.24, 0.09, 16); b.add(cap, '#8a5a2a', 0, 0.43, 0); b.add(cap, '#8a5a2a', 0, -0.43, 0, Math.PI); b.add(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 4), '#3a2218', 0, 1.05, 0); b.add(new THREE.CylinderGeometry(0.05, 0.03, 0.09, 8), '#e0a13c', 0, -0.52, 0); for (let i = 0; i < 9; i++) b.add(new THREE.CylinderGeometry(0.006, 0.006, 0.42, 3), '#c5301c', Math.cos(i) * 0.03, -0.76, Math.sin(i) * 0.03); G.trimL = b.mesh(); }
  const body = new THREE.Group(); body.position.y = -hang; body.add(new THREE.Mesh(G.silk, G.silkM)); const t = new THREE.Mesh(G.trimL.geometry, G.trimL.material); body.add(t); const gl = K.glow('#ff7a2a', 2.6, 0.22); body.add(gl); body.scale.setScalar(s); g.add(body); scene.add(g); return g;
};

// Small river lanterns, set on the water with a wish.
G.riverLanterns = (scene) => {
  const list = [], q = K.seed(61), b = new K.Batch(), g = petalCup(b);
  function petalCup(B) { for (let i = 0; i < 8; i++) { const m = new THREE.Matrix4().makeRotationY(i / 8 * 6.283); const p = new THREE.ConeGeometry(0.13, 0.3, 4, 1, true); B.add(p, '#ff9a86', 0, 0.1, 0.17, 0.62, 0, 0, 1, 1, 0.35, m); } B.add(new THREE.CylinderGeometry(0.2, 0.16, 0.05, 16), '#7c4a2c', 0, 0, 0); B.add(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 8), '#fff0c8', 0, 0.1, 0); return B; }
  const src = g.mesh({ emissive: '#ff6a26', emissiveIntensity: 1.3 });
  for (let i = 0; i < 15; i++) { const o = new THREE.Group(); o.add(new THREE.Mesh(src.geometry, src.material)); const f = K.glow('#ff9440', 0.9, 0.35); f.position.y = 0.3; o.add(f); const x = (q() - 0.5) * 10, z = 18 - i * 2.9 + q(); o.userData = { x, z, o: q() * 6.28 }; o.scale.setScalar(0.85 + q() * 0.4); scene.add(o); list.push(o); }
  return list;
};
