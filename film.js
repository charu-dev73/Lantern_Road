// The camera work: mist with real depth, light shafts from the moon, soft focus, glow, colour and grain.
const Film = {};
// The lanterns nearest to you: position, and how bright each one is. Shared by the air and the water.
Film.lamps = Array.from({ length: 14 }, () => new THREE.Vector4(0, -50, 0, 0));
Film.make = (renderer) => {
  const HF = THREE.HalfFloatType, rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: HF, depthBuffer: false, ...o });
  const full = rt({ depthBuffer: true, samples: 4 }); full.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const air = rt(), down = Array.from({ length: 6 }, () => rt()), up = Array.from({ length: 5 }, () => rt());
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), stage = new THREE.Scene(); quad.frustumCulled = false; stage.add(quad);
  const mat = (uniforms, frag) => new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;\n' + frag });
  const T = (v = null) => ({ value: v });
  const mDown = mat({ t: T(), px: T(new THREE.Vector2()) }, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+vec2(px.x,-px.y)).rgb+texture2D(t,u-vec2(px.x,-px.y)).rgb;gl_FragColor=vec4(min(c/8.,vec3(24.)),1.);}');
  const mUp = mat({ t: T(), b: T(), px: T(new THREE.Vector2()) }, 'uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);c+=texture2D(t,u+vec2(-px.x*2.,0.)).rgb+texture2D(t,u+vec2(px.x*2.,0.)).rgb+texture2D(t,u+vec2(0.,px.y*2.)).rgb+texture2D(t,u-vec2(0.,px.y*2.)).rgb;c+=2.*(texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+vec2(px.x,-px.y)).rgb+texture2D(t,u-vec2(px.x,-px.y)).rgb);gl_FragColor=vec4(mix(texture2D(b,u).rgb,c/12.,.62),1.);}');
  const mAir = mat({ dep: T(full.depthTexture), t: T(), inv: T(new THREE.Matrix4()), eye: T(new THREE.Vector3()), moon: T(K.MOON), sun: T(new THREE.Vector3()), time: K.time, thick: T(1), lamps: T(Film.lamps), warm: T(1) }, `uniform sampler2D dep,t;uniform vec4 lamps[14];uniform float warm;uniform mat4 inv;uniform vec3 eye,moon,sun;uniform float time,thick;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){float d=texture2D(dep,u).r;vec4 q=inv*vec4(u*2.-1.,d*2.-1.,1.);vec3 w=q.xyz/q.w,r=w-eye;float L=min(length(r),95.);r=normalize(r);
float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));float T=1.;vec3 S=vec3(0.);float m=max(dot(r,moon),0.);vec3 lit=mix(vec3(.010,.044,.082),vec3(.30,.33,.33),pow(m,7.)*.8);
float a=0.;for(int i=0;i<12;i++){float b=L*pow((float(i)+1.)/12.,1.7),s=mix(a,b,j);vec3 p=eye+r*s;float f=n(p*vec3(.16,.42,.16)+vec3(time*.07,0.,time*.03))*.62+n(p*vec3(.45,1.1,.45)-vec3(time*.09,0.,0.))*.38;float den=exp(-max(p.y,0.)*.42)*smoothstep(.34,.78,f)*.075+.0022;float e=exp(-den*thick*(b-a));S+=T*(1.-e)*lit;T*=e;a=b;}
// Light hanging in the damp air around each lantern, summed exactly along the line of sight.
for(int i=0;i<14;i++){vec4 l=lamps[i];if(l.w<=0.)continue;vec3 q=eye-l.xyz;float b=dot(r,q),k=1./sqrt(max(dot(q,q)-b*b,.02));float g=k*(atan((L+b)*k)-atan(b*k));S+=vec3(1.,.40,.11)*pow(max(g-.62,0.),1.25)*l.w*.017*warm;}
vec3 ray=vec3(0.);if(sun.z>0.){vec2 st=(sun.xy-u)/20.;vec2 p=u+st*j;float k=1.;for(int i=0;i<20;i++){vec3 c=texture2D(t,p).rgb;float sk=step(.99999,texture2D(dep,p).r);ray+=max(c-.35,0.)*k*sk;k*=.95;p+=st;}ray*=.011*smoothstep(1.3,0.,length(sun.xy-u));}
gl_FragColor=vec4(S+ray,T);}`);
  const mEnd = mat({ t: T(full.texture), air: T(air.texture), glow: T(up[0].texture), soft: T(down[0].texture), soft2: T(down[1].texture), dep: T(full.depthTexture), near: T(0.1), far: T(500), focus: T(12), px: T(new THREE.Vector2()), time: K.time, dark: T(1), lens: T(1) }, `uniform sampler2D t,air,glow,soft,soft2,dep;uniform float near,far,focus,time,dark,lens;uniform vec2 px;
float z(vec2 p){float d=texture2D(dep,p).r*2.-1.;return 2.*near*far/(far+near-d*(far-near));}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){float d=z(u);float c=clamp(abs(1./focus-1./d)*focus,0.,1.)*lens;c=smoothstep(.22,1.,c);vec3 col=texture2D(t,u).rgb;
if(c>.01){vec3 b=vec3(0.);float g=h(gl_FragCoord.xy)*6.28,w=0.;for(int i=0;i<10;i++){float a=g+float(i)*2.4,r=sqrt((float(i)+.5)/10.);vec2 o=vec2(cos(a),sin(a))*r*px*9.*c;float k=step(d*.72,z(u+o))+.12;b+=mix(texture2D(soft,u+o).rgb,texture2D(soft2,u+o).rgb,c*.6)*k;w+=k;}col=mix(col,b/w,smoothstep(0.,.35,c));}
vec4 a=vec4(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)-.5,float(i>>1)-.5)*px*3.;a+=texture2D(air,u+o)*.25;}col=col*a.a+a.rgb;
col=mix(col,texture2D(glow,u).rgb,.17)+max(texture2D(glow,u).rgb-.16,0.)*.34;
vec2 v=(u-.5)*vec2(1.05,1.);col*=1.-smoothstep(.22,.92,length(v))*.72;col*=1.22*dark;
col=film(col);float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,1.06);col=mix(col*vec3(.74,.98,1.16),col*vec3(1.08,1.,.88),smoothstep(.08,.62,l));col=mix(col,col*col*(3.-2.*col),.55);col+=vec3(.004,.009,.014)*(1.-l);
col=pow(max(col,0.),vec3(1./2.2));col+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)*.026;gl_FragColor=vec4(col,1.);}`);
  const go = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(stage, cam); }, v = new THREE.Vector3(), M = new THREE.Matrix4();
  return {
    look: mEnd.uniforms, mist: mAir.uniforms.thick,
    size(w, h) { full.setSize(w, h); air.setSize(w >> 1, h >> 1); down.forEach((d, i) => d.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); up.forEach((d, i) => d.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); mEnd.uniforms.px.value.set(1 / w, 1 / h); },
    render(scene, camera) {
      const shadows = renderer.shadowMap.autoUpdate; renderer.setRenderTarget(full); renderer.render(scene, camera); renderer.shadowMap.autoUpdate = false;
      let src = full; down.forEach((d) => { mDown.uniforms.t.value = src.texture; mDown.uniforms.px.value.set(1 / src.width, 1 / src.height); go(mDown, d); src = d; });
      let low = down[5]; for (let i = 4; i >= 0; i--) { mUp.uniforms.t.value = low.texture; mUp.uniforms.b.value = down[i].texture; mUp.uniforms.px.value.set(1 / low.width, 1 / low.height); go(mUp, up[i]); low = up[i]; }
      mAir.uniforms.t.value = down[1].texture; mAir.uniforms.inv.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse); mAir.uniforms.eye.value.setFromMatrixPosition(camera.matrixWorld);
      v.copy(K.MOON).multiplyScalar(200).add(camera.position).project(camera); mAir.uniforms.sun.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, v.z < 1 ? 1 : -1); go(mAir, air);
      mEnd.uniforms.near.value = camera.near; mEnd.uniforms.far.value = camera.far; go(mEnd, null); renderer.shadowMap.autoUpdate = shadows;
    }
  };
};

// Age: grain, stains, damp and moss worked into every built surface.
Film.weather = (m, scale = 1) => { const old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { old.call(m, s, r);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;vK=normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vQ,vK;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float worn(vec3 p){return n3(p*2.3)*.45+n3(p*6.1)*.3+n3(p*17.)*.17+n3(p*43.)*.08;}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
vec3 wp=vQ*${scale.toFixed(2)};float wA=worn(wp),wB=n3(vec3(wp.x*3.,wp.y*.35,wp.z*3.)+4.);float gray=1.-smoothstep(.04,.22,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)));
diffuseColor.rgb*=mix(.42,1.28,smoothstep(.22,.74,wA));diffuseColor.rgb*=mix(1.,.55,smoothstep(.5,.8,wB)*.8);
float moss=gray*smoothstep(.46,.66,n3(wp*1.4)+.16*vK.y+.22*smoothstep(1.6,0.,vQ.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.085,.04)*(.6+wA),moss*.72);`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(wA-.5)*.7,.22,1.);')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float hh=worn(wp)*.075/${scale.toFixed(2)};vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gr*.8*smoothstep(26.,4.,length(vViewPosition)));}`); }; return m; };

// The ending: hundreds of paper sky lanterns let go into the night.
Film.lanterns = (scene, N) => {
  const pts = [[0.02, 0], [0.33, 0], [0.36, 0.05], [0.47, 0.5], [0.46, 0.78], [0.3, 0.96], [0.001, 1.0]].map(([r, y]) => new THREE.Vector2(r, y)), g = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(16), 12), q = K.seed(88), a = [], b = [];
  for (let i = 0; i < N; i++) { const far = Math.pow(q(), 1.5), near = i < N * 0.03, ang = -1.3 + q() * 2.6, r = near ? 11 + q() * 9 : 22 + far * 120; a.push(Math.sin(ang) * r, -Math.cos(ang) * r, q(), 0.75 + q() * 0.6); b.push(q() * 6.28, q(), 0.8 + q() * 0.5); }
  const ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; ig.setAttribute('position', g.attributes.position); ig.setAttribute('normal', g.attributes.normal); ig.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); ig.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(b), 3)); ig.instanceCount = N;
  const m = new THREE.Mesh(ig, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { time: K.time, rise: { value: 0 }, from: { value: new THREE.Vector3() } }, vertexShader: `attribute vec4 a;attribute vec3 b;uniform float time,rise;uniform vec3 from;varying float vY,vF,vD;varying vec3 vN;
void main(){float dist=length(a.xy);float go=clamp(rise*2.1-b.y*1.05-dist*.0016,0.,1.);go=go*go*(3.-2.*go);float top=1.2+pow(a.z,1.25)*(dist*.46+5.);float y=-1.6+go*top+sin(time*.35+b.x)*.35*go+mod(time*.05*b.z,1.)*go;
vec3 p=position*a.w*b.z;float t=sin(time*.6+b.x)*.09;p.xy=mat2(cos(t),-sin(t),sin(t),cos(t))*p.xy;vec3 w=vec3(from.x+a.x+sin(time*.12+b.x)*1.1+go*2.2,y,from.z+a.y);
vY=position.y;vF=(.84+.16*sin(time*5.+b.x*9.)*sin(time*3.1+b.x))*smoothstep(0.,.14,go);vN=normal;vec4 v=viewMatrix*vec4(w+p,1.);vD=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying float vY,vF,vD;varying vec3 vN;void main(){if(vF<.01)discard;float g=exp(-vY*2.1);vec3 c=mix(vec3(.42,.055,.008),vec3(2.5,.80,.15),g);c*=.82+.18*smoothstep(-.2,.6,sin(atan(vN.z,vN.x)*4.));c*=vF;c=mix(vec3(.10,.10,.10),c,exp(-vD*.0055));gl_FragColor=vec4(c,1.);}` })); m.frustumCulled = false; m.visible = false; scene.add(m); return m;
};
