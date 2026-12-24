// Everything that makes the garden feel lived in: blossom, reeds, floating petals, the village and the lantern road.
const World = {};

// One sprig of peach blossom, painted once and used thousands of times.
World.sprig = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), q = K.seed(14); g.strokeStyle = '#3a2620'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(128, 128); g.quadraticCurveTo(128 + (q() - 0.5) * 120, 128 + (q() - 0.5) * 120, 40 + q() * 176, 40 + q() * 176); g.stroke(); }
  for (let i = 0; i < 26; i++) { const a = q() * 6.283, d = Math.pow(q(), 0.6) * 96, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, r = 11 + q() * 10, t = q() * 6.28, sq = 0.62 + q() * 0.38, deep = q(); g.save(); g.translate(x, y); g.rotate(t); g.scale(1, sq); for (let k = 0; k < 5; k++) { g.save(); g.rotate(k * 1.2566); const f = g.createLinearGradient(0, 0, 0, -r * 1.5); f.addColorStop(0, deep > 0.6 ? '#dd8aa2' : '#ecb0bf'); f.addColorStop(0.45, deep > 0.6 ? '#f4c6d1' : '#fbe4e9'); f.addColorStop(1, deep > 0.6 ? '#f9dbe2' : '#fff8f8'); g.fillStyle = f; g.beginPath(); g.ellipse(0, -r * 0.78, r * 0.6, r * 0.8, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#b63a63'; g.beginPath(); g.arc(0, 0, r * 0.2, 0, 7); g.fill(); g.fillStyle = '#f6d27a'; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(Math.cos(k * 0.9) * r * 0.42, Math.sin(k * 0.9) * r * 0.42, r * 0.07, 0, 7); g.fill(); } g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// Old, crooked peach trees that reach out over the water.
World.blossom = (scene, spots) => {
  const wood = new K.Batch(), at = [], up = new THREE.Vector3(0, 1, 0);
  spots.forEach(([side, z, H, seed, reach]) => {
    const q = K.seed(seed); let x = 0; while (K.bank(x, z) < 0.9 && Math.abs(x) < 40) x += side * 0.2; const y = K.ground(x, z) - 0.25, bend = (v, a) => v.add(new THREE.Vector3((q() - 0.5) * a, (q() - 0.5) * a, (q() - 0.5) * a)).normalize();
    const grow = (p, dir, len, r, depth) => { const pts = [p.clone()], d = dir.clone(), n = 5; for (let i = 0; i < n; i++) { bend(d, depth ? 0.75 : 0.5); d.y += depth > 2 ? 0.02 : 0.07; if (depth === 0) d.x -= side * 0.1 * reach; d.normalize(); pts.push(pts[i].clone().addScaledVector(d, len / n)); }
      const c = new THREE.CatmullRomCurve3(pts), seg = depth > 2 ? 5 : 10, rad = depth > 2 ? 4 : 7, g = new THREE.TubeGeometry(c, seg, r, rad), P = g.attributes.position; for (let i = 0; i <= seg; i++) { const o = c.getPoint(i / seg), f = 1 - i / seg * 0.42; for (let k = 0; k <= rad; k++) { const m = i * (rad + 1) + k, knot = 1 + 0.16 * Math.sin(i * 2.3 + k * 1.9 + seed); P.setXYZ(m, o.x + (P.getX(m) - o.x) * f * knot, o.y + (P.getY(m) - o.y) * f * knot, o.z + (P.getZ(m) - o.z) * f * knot); } } wood.add(g, depth > 1 ? '#4a342c' : '#3f3029');
      if (depth >= 2) { const m = depth === 2 ? 7 : 15; for (let i = 0; i < m; i++) { const o = c.getPoint(0.15 + q() * 0.85); at.push([o.x + (q() - 0.5) * 0.7, o.y + (q() - 0.5) * 0.6, o.z + (q() - 0.5) * 0.7, 0.55 + q() * 0.55, q()]); } }
      if (depth < 4) { const kids = depth === 0 ? 5 : depth === 3 ? 2 : 3; for (let i = 0; i < kids; i++) { const o = c.getPoint(depth === 0 ? 0.5 + 0.5 * i / (kids - 1) : 0.4 + 0.6 * (i + 0.5) / kids), nd = d.clone().applyAxisAngle(up, (i / kids) * 6.283 + q() * 1.4).multiplyScalar(0.55).add(d.clone().multiplyScalar(0.5)); nd.x -= side * 0.22 * reach; nd.y += 0.16; bend(nd, 0.5); grow(o, nd, len * (0.6 + q() * 0.2), r * 0.52, depth + 1); } } };
    grow(new THREE.Vector3(x, y, z), new THREE.Vector3(-side * 0.42 * reach, 1, 0.1).normalize(), H * 0.44, H * 0.04, 0);
  });
  scene.add(wood.mesh({ roughness: 0.95 }));
  const tex = World.sprig(), mat = G.sway(new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.75, color: '#f6e9ec', emissive: '#e9b4c6', emissiveMap: tex, emissiveIntensity: 0.075 }), 'transformed.x+=sin(time*.9+o.x*.8+o.y*1.3)*.05;transformed.y+=sin(time*1.3+o.z*1.7)*.03;'), m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, at.length), d = new THREE.Object3D(), q = K.seed(3), col = new THREE.Color();
  at.forEach(([x, y, z, s, t], i) => { d.position.set(x, y, z); d.rotation.set(q() * 6.28, q() * 6.28, q() * 6.28); d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, col.set(t < 0.3 ? '#ffe3ea' : t < 0.8 ? '#ffffff' : '#f7c3d1')); }); m.castShadow = true; m.frustumCulled = false; scene.add(m); return at.length;
};

// Reeds and grasses where the land meets the water.
World.reeds = (scene) => {
  const g = new THREE.PlaneGeometry(1, 1, 1, 5); g.translate(0, 0.5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y * y * 0.96)); p.setZ(i, y * y * 0.35); } g.computeVertexNormals();
  const q = K.seed(66), list = []; let tries = 0; while (list.length < 6200 && tries++ < 60000) { const side = q() > 0.5 ? 1 : -1, z = 29 - q() * 66, x = side * (9 + q() * 13), b = K.bank(x, z); if (b < -0.45 || b > 3.4 || q() < b * 0.2) continue; if (Math.sin(x * 1.1 + z * 0.7) * Math.sin(z * 0.53) + q() * 0.7 < 0) continue; list.push([x, z, b]); }
  const m = new THREE.InstancedMesh(g, G.sway(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7, emissive: '#0a1712' }), 'float k=position.y*position.y;transformed.x+=(sin(time*1.1+o.x*.7+o.z*.5)+.4*sin(time*2.3+o.x*3.))*k*2.2;'), list.length), d = new THREE.Object3D(), c = new THREE.Color();
  list.forEach(([x, z, b], i) => { const tall = b < 0.5 && q() < 0.42, h = tall ? 1.0 + q() * 1.1 : 0.28 + q() * 0.5; d.position.set(x, Math.max(-0.3, K.ground(x, z)) - 0.05, z); d.rotation.set((q() - 0.5) * 0.4, q() * 6.28, (q() - 0.5) * 0.4); d.scale.set(tall ? 0.05 : 0.035, h, h); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c.set(tall ? '#7d8a5c' : '#4a6b48').multiplyScalar(0.6 + q() * 0.6)); }); m.frustumCulled = false; scene.add(m);
};

// Fallen petals riding the surface.
World.afloat = (scene) => {
  const g = new THREE.CircleGeometry(0.075, 9); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) * 0.68); p.setY(i, 0.03 * Math.pow(p.getZ(i) / 0.075, 2)); } g.computeVertexNormals();
  const q = K.seed(9), list = []; while (list.length < 620) { const near = q() < 0.7, side = q() > 0.5 ? 1 : -1, z = 25 - q() * 50, x = near ? side * (3 + q() * 12) : (q() - 0.5) * 14; if (K.bank(x, z) > -0.4) continue; list.push([x, z]); }
  const m = new THREE.InstancedMesh(g, G.sway(new THREE.MeshStandardMaterial({ color: '#ffd9e3', emissive: '#d9708f', emissiveIntensity: 0.12, side: THREE.DoubleSide, roughness: 0.6 }), 'transformed.x+=sin(time*.13+o.z)*.35;transformed.z+=cos(time*.11+o.x)*.3;transformed.y+=sin(time*.9+o.x*1.3+o.z)*.012;'), list.length), d = new THREE.Object3D(); list.forEach(([x, z], i) => { d.position.set(x, 0.035, z); d.rotation.set(0, q() * 6.28, 0); d.scale.setScalar(0.7 + q() * 0.9); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.frustumCulled = false; scene.add(m);
};

// Rock, gullies, pines and moonlight for the mountains.
World.rock = (m, li) => { m.material = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexColors: true, uniforms: { fogC: { value: K.FOG }, far: { value: li }, time: K.time }, vertexShader: 'varying vec3 vC;varying vec2 vP;void main(){vC=color;vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 fogC;uniform float far,time;varying vec3 vC;varying vec2 vP;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float rg(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*(1.-abs(n(p)*2.-1.));p=mat2(1.7,1.1,-1.1,1.7)*p+3.;a*=.5;}return s;}
void main(){float k=1./(1.+far*.45);vec2 w=vec2(n(vP*.16),n(vP*.16+9.))*2.2;vec2 p=(vec2(vP.x*.15+vP.y*.05,vP.y*.125)+w*.32)*k*1.5+far*7.;float a=rg(p),b=rg(p+vec2(.045,.03));float lit=clamp((a-b)*5.+.16,0.,1.1);float gully=smoothstep(.45,.85,a);
float pine=smoothstep(.52,.62,n(vP*vec2(2.1,1.5)*k))*smoothstep(.75,.35,a);vec3 c=vC*(.40+gully*.5);c+=vec3(.040,.072,.105)*lit*(1.-far*.16)*smoothstep(.0,6.,vP.y);c=mix(c,c*.45,pine*(1.-far*.22));
float base=smoothstep(mix(5.5,12.,far*.33),-.5,vP.y+2.6*n(vec2(vP.x*.09+time*.012,far*3.+vP.y*.2)));c=mix(c,fogC*1.15,base*.86);
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }); };

// A village asleep at the mountain's foot, and the road of lanterns that climbs behind it.
World.village = (hills, ridge) => {
  const g = new THREE.Group(), b = new K.Batch(), lit = [], q = K.seed(120), box = new THREE.BoxGeometry(1, 1, 1);
  const roof = (() => { const pos = [], U = 8, V = 4, at = (s, u, v) => { const k = 1 - v, L = Math.pow(Math.abs(u), 3) * k * k, x = u * k * (1 + 0.12 * L), z = k * (1 + 0.12 * L), y = Math.pow(v, 1.5) * 0.85 + L * 0.2, a = s * Math.PI / 2; return [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)]; }; for (let s = 0; s < 4; s++) for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const A = at(s, i / U * 2 - 1, j / V), B = at(s, (i + 1) / U * 2 - 1, j / V), C = at(s, (i + 1) / U * 2 - 1, (j + 1) / V), D = at(s, i / U * 2 - 1, (j + 1) / V); pos.push(...A, ...B, ...C, ...A, ...C, ...D); } const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); r.computeVertexNormals(); return r; })();
  const house = (x, y, z, w, floors) => { let h = y; for (let f = 0; f < floors; f++) { const s = w * (1 - f * 0.17); b.add(box, '#2b1a18', x, h + 0.55, z, 0, 0, 0, s * 1.5, 1.1, s); for (let i = 0; i < 4; i++) if (q() < 0.8) lit.push([x + (i - 1.5) * s * 0.34, h + 0.55, z + s * 0.5 + 0.03, s * 0.2, 0.5, 0.7 + q() * 0.7]); b.add(roof, '#1b262c', x, h + 1.05, z, 0, 0, 0, s * 1.08, 0.95, s * 0.86); h += 1.45; } };
  for (let i = 0; i < 40; i++) { const x = -52 + i * 2.55 + (q() - 0.5) * 1.6; if (Math.abs(x + 11) < 4) continue; const back = q(); house(x, 0.15 + back * 0.9, 2.4 - back * 1.6, 0.85 + q() * 0.6, q() < 0.22 ? 3 : q() < 0.5 ? 2 : 1); }
  house(-11, 0.2, 2.6, 1.9, 5);
  b.add(box, '#26313a', 0, -0.25, 1.6, 0, 0, 0, 112, 0.8, 4.4); // the quay
  const dots = []; for (let i = 0; i < 74; i++) { const x = -53 + i * 1.44; dots.push([x + (q() - 0.5) * 0.5, 0.62 + q() * 0.2, 3.9, 0.085, 1.2]); }
  // The road: long switchbacks, narrowing towards a temple near the summit.
  let top = null; { let bx = 0, bh = 0; for (let x = 1; x < 13; x += 0.5) if (ridge(x) > bh) { bh = ridge(x); bx = x; } const H = bh * 0.86, N = 118; for (let i = 0; i <= N; i++) { const t = i / N, y = 1.6 + (H - 1.6) * t, wide = (1 - t * 0.86) * 7.5, sw = Math.asin(Math.sin(t * 6.283 * 2.6 + 0.9 * Math.sin(t * 9) + 0.6)) / 1.571, x = bx + sw * wide * (0.42 + 0.16 * Math.sin(t * 17 + 1)) + (1 - t) * -3.8 + Math.sin(t * 41) * 0.16; if (y > ridge(x) - 0.35) continue; if (Math.sin(t * 23 + 2) + 0.55 * Math.sin(t * 57) > 1.08) continue; dots.push([x, y + Math.sin(t * 63) * 0.07, 0.6, (0.04 + q() * 0.03) * (1 - t * 0.3), 0.9 + q() * 0.7]); top = [x, y]; } if (top) house(top[0], top[1] - 0.2, 0.9, 0.72, 3); }
  g.add(b.mesh({ roughness: 0.9 }));
  const win = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ fog: false }), lit.length), orb = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ fog: false }), dots.length), d = new THREE.Object3D(), c = new THREE.Color();
  lit.forEach(([x, y, z, w, h, v], i) => { d.position.set(x, y, z); d.scale.set(w, h, 1); d.updateMatrix(); win.setMatrixAt(i, d.matrix); win.setColorAt(i, c.setRGB(3.4 * v, 1.45 * v, 0.36 * v)); }); dots.forEach(([x, y, z, r, v], i) => { d.position.set(x, y, z); d.scale.setScalar(r); d.updateMatrix(); orb.setMatrixAt(i, d.matrix); orb.setColorAt(i, c.setRGB(9 * v, 3.4 * v, 0.75 * v)); });
  win.frustumCulled = orb.frustumCulled = false; g.add(win, orb); g.position.z = -61.4; hills.add(g); return g;
};
