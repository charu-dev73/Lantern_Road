// Shared helpers: seeded random, the shape of the ground, and a merger that turns many small parts into one mesh.
const K = {};
K.seed = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
K.FOG = new THREE.Color('#1f4350');
K.DENS = 0.0125;
K.MOON = new THREE.Vector3(-0.2, 0.3, -1).normalize();
K.time = { value: 0 };

// Pond outline. Negative means water, positive means land. The same formula is used in the water shader.
K.bank = (x, z) => {
  const w = 13 + 2.6 * Math.sin(z * 0.13 + 0.6) + 1.5 * Math.sin(z * 0.31) + Math.max(0, -z - 26) * 0.9;
  return Math.abs(x + 1.6 * Math.sin(z * 0.09)) - w;
};
K.BANK_GLSL = `float bank(vec2 p){float w=13.+2.6*sin(p.y*.13+.6)+1.5*sin(p.y*.31)+max(0.,-p.y-26.)*.9;return abs(p.x+1.6*sin(p.y*.09))-w;}
float depthAt(vec2 p){return clamp(-bank(p)*.42+.05,0.,3.4);}`;
K.ground = (x, z) => {
  const b = K.bank(x, z);
  if (b < 0) return -Math.min(3.4, -b * 0.42 + 0.05) + 0.08 * Math.sin(x * 1.7) * Math.sin(z * 1.3);
  return Math.min(1.5, b * 0.42) + (b > 2 ? Math.min(3, (b - 2) * 0.09) : 0) + 0.12 * Math.sin(x * 0.9 + z * 0.6) * Math.min(1, b);
};

K.Batch = class {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, parent) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    if (parent) m.premultiply(parent);
    g.applyMatrix4(m);
    const c = new THREE.Color(color), a = g.attributes.position, own = g.attributes.color;
    for (let i = 0; i < a.count; i++) {
      this.p.push(a.getX(i), a.getY(i), a.getZ(i));
      this.n.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i));
      if (own) this.c.push(own.getX(i) * c.r, own.getY(i) * c.g, own.getZ(i) * c.b); else this.c.push(c.r, c.g, c.b);
    }
  }
  mesh(opt = {}) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide, ...opt })); if (typeof Film !== 'undefined') Film.weather(m.material);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
};

// Soft round texture for glows and mist.
K.soft = (size, draw) => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
K.glowTex = K.soft(128, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,.5)'); r.addColorStop(0.5, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
K.mistTex = K.soft(256, (g, s) => { const q = K.seed(4); for (let i = 0; i < 90; i++) { const a = q() * 6.28, d = Math.pow(q(), 0.7) * s * 0.3, x = s / 2 + Math.cos(a) * d * 1.1, y = s / 2 + Math.sin(a) * d * 0.55, R = s * (0.06 + q() * 0.12); const r = g.createRadialGradient(x, y, 0, x, y, R); r.addColorStop(0, 'rgba(255,255,255,.10)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); } });
K.glow = (color, size, opacity) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.glowTex, color, blending: THREE.AdditiveBlending, transparent: true, opacity, depthWrite: false, fog: false })); s.scale.setScalar(size); return s; };
