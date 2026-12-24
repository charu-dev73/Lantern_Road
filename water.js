// The water: mirrors the real scene, shows what is under it, and carries ripples from the cursor.
const Water = {};
Water.DROPS = 20;
Water.make = (renderer, scene, camera) => {
  const N = 256, data = new Uint8Array(N * N * 4), q = K.seed(21), waves = [];
  for (let i = 0; i < 46; i++) { const a = q() * 6.283, f = 1 + Math.pow(q(), 1.6) * 17, kx = Math.round(Math.cos(a) * f), ky = Math.round(Math.sin(a) * f), l = Math.hypot(kx, ky) || 1; waves.push([kx, ky, q() * 6.283, 1 / Math.pow(l, 0.75)]); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let sx = 0, sy = 0;
    for (const [kx, ky, ph, am] of waves) { const v = Math.cos((kx * x + ky * y) / N * 6.28318 + ph) * am, l = Math.hypot(kx, ky) || 1; sx += v * kx / l; sy += v * ky / l; }
    const i = (y * N + x) * 4; data[i] = 128 + Math.max(-127, Math.min(127, sx * 26)); data[i + 1] = 128 + Math.max(-127, Math.min(127, sy * 26)); data[i + 3] = 255;
  }
  const nor = new THREE.DataTexture(data, N, N); nor.wrapS = nor.wrapT = THREE.RepeatWrapping; nor.minFilter = THREE.LinearMipmapLinearFilter; nor.magFilter = THREE.LinearFilter; nor.generateMipmaps = true; nor.anisotropy = 8; nor.needsUpdate = true;
  const rt = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  const mirror = rt(), below = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), eye = new THREE.PerspectiveCamera(), texM = new THREE.Matrix4();
  const drops = Array.from({ length: Water.DROPS }, () => new THREE.Vector4(0, 0, -99, 0));
  const mat = new THREE.ShaderMaterial({
    uniforms: { tRef: { value: mirror.texture }, tSub: { value: below.texture }, tNor: { value: nor }, texM: { value: texM }, time: K.time, drops: { value: drops }, moon: { value: K.MOON }, lamps: { value: Film.lamps }, bow: { value: new THREE.Vector4(0, 99, 0, -1) }, push: { value: 0 }, fogC: { value: K.FOG }, dens: { value: K.DENS }, res: { value: new THREE.Vector2(1, 1) } },
    vertexShader: `uniform mat4 texM;varying vec4 vR;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=texM*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D tRef,tSub,tNor;uniform float time,dens;uniform vec4 drops[${Water.DROPS}];uniform vec3 moon,fogC;uniform vec4 lamps[14];uniform vec4 bow;uniform float push;uniform vec2 res;varying vec4 vR;varying vec3 vW;
${K.BANK_GLSL}
vec2 sl(vec2 u){return texture2D(tNor,u).xy*2.-1.;}
void main(){
  vec2 p=vW.xz;vec3 toEye=cameraPosition-vW;float dist=length(toEye);vec3 V=toEye/dist;float t=time;
  vec2 s=sl(p*.021+vec2(.004,.011)*t)*.42+sl(p*.063+vec2(-.013,.017)*t)*.34+sl(p.yx*.17+vec2(.021,-.026)*t)*.24+sl(p*.46+vec2(-.05,.04)*t)*.12;
  s*=mix(.34,.13,smoothstep(8.,60.,dist));
  float crest=0.;
  for(int i=0;i<${Water.DROPS};i++){vec4 d=drops[i];float age=t-d.z;if(age<0.||age>6.)continue;vec2 v=p-d.xy;float r=length(v)+.001,x=r-age*1.15;float e=exp(-x*x*2.6)*exp(-age*.75)*smoothstep(0.,.25,age)*d.w/(1.+r*.25);s+=v/r*cos(x*8.)*e*.5;crest+=sin(x*8.)*e;}
  // The boat's bow wave: two arms spreading from the prow, with a fainter set inside them.
  if(push>.004){vec2 q=p-bow.xy,f=bow.zw,sd=vec2(-f.y,f.x);float back=-dot(q,f),lat=dot(q,sd),al=abs(lat);if(back>-.6&&back<24.){float b=max(back,0.),arm=al-(.1+b*.42),amp=push*smoothstep(-.6,1.6,back)*exp(-b*.09);float w1=exp(-arm*arm*1.7)*cos(arm*5.2-t*1.6),w2=exp(-pow(al-b*.17-.5,2.)*2.4)*cos(back*4.6-al*2.-t*2.4)*.45;s+=(sd*sign(lat)*(w1+w2)+f*w2*.6)*amp*.62;crest+=max(w1+w2,0.)*amp*1.1;}}
  vec3 n=normalize(vec3(-s.x,1.,-s.y));float c=max(dot(n,V),0.);
  float fres=.035+.965*pow(1.-c,4.2);fres=min(fres,.93);
  float depth=depthAt(p);
  vec2 ru=vR.xy/vR.w+vec2(s.x*.13,s.y*.24)*min(1.,14./dist+.25);
  vec3 refl=min(texture2D(tRef,clamp(ru,.002,.998)).rgb,vec3(2.1));
  vec2 su=gl_FragCoord.xy/res;
  vec4 seen=texture2D(tSub,clamp(su+s*.085*smoothstep(0.,.8,depth),.002,.998));vec3 sub=seen.rgb;
  // Fish mark themselves with a low alpha: they swim near the surface, so less water covers them.
  float path=mix(min(depth,.3),depth,smoothstep(.3,.95,seen.a))/max(.28,V.y);
  vec3 keep=exp(-path*vec3(.62,.2,.19));
  vec3 jade=vec3(.012,.085,.082),deep=vec3(.002,.020,.034);
  vec3 body=mix(jade,deep,smoothstep(.25,2.9,depth))*(.62+.5*c)+jade*max(crest,0.)*.5;
  vec3 col=mix(sub*keep*1.35+body*(1.-keep),refl,fres);
  // Lantern light sinking into the water, and catching the ripples.
  vec3 R=reflect(-V,n);for(int i=0;i<14;i++){vec4 l=lamps[i];if(l.w<=0.)continue;vec3 d=l.xyz-vW;float q=dot(d,d);if(q>150.)continue;float f=l.w/(1.+q*.55);vec3 e=normalize(d);col+=vec3(1.,.38,.10)*f*(.06*(.4+.6*max(dot(n,e),0.))+pow(max(dot(R,e),0.),26.)*.5);}
  float m=max(dot(R,moon),0.);
  col+=vec3(1.,.93,.76)*(pow(m,1400.)*4.+pow(m,160.)*.22+pow(m,18.)*.008);
  float sparkle=pow(max(sl(p*.9+t*.05).x*sl(p*.7-t*.04).y,0.),2.)*smoothstep(40.,6.,dist);col+=refl*sparkle*.8;
  col=mix(col,sub,smoothstep(.13,.02,depth)*.75);
  col=mix(fogC,col,exp(-dens*dens*dist*dist));
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), mat); mesh.rotation.x = -Math.PI / 2; mesh.position.z = -60; mesh.frustumCulled = false; scene.add(mesh);
  const cut = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.0), pos = new THREE.Vector3(), dir = new THREE.Vector3();
  let next = 0; const was = new THREE.Vector2(0, 0); let speed = 0;
  return {
    mesh, under: [], above: [],
    size(w, h, k) { mat.uniforms.res.value.set(w, h); mirror.setSize(Math.round(w * k), Math.round(h * k)); below.setSize(Math.round(w * k), Math.round(h * k)); },
    drop(x, z, power) { drops[next].set(x, z, K.time.value, power); next = (next + 1) % Water.DROPS; },
    // Where the boat is, which way it points, and how fast it is really moving.
    boat(x, z, h, dt) { const u = mat.uniforms, v = Math.min(3, Math.hypot(x - was.x, z - was.y) / Math.max(dt, 0.004)); was.set(x, z); speed += (v - speed) * (1 - Math.exp(-dt * (v > speed ? 3 : 0.9))); u.bow.value.set(x + Math.sin(h) * 7.2, z - Math.cos(h) * 7.2, Math.sin(h), -Math.cos(h)); u.push.value = 0.08 + 1.0 * Math.min(1, speed / 1.3); },
    render() {
      mesh.visible = false;
      camera.getWorldPosition(pos); camera.getWorldDirection(dir);
      eye.position.set(pos.x, -pos.y, pos.z); eye.up.set(0, -1, 0); eye.lookAt(pos.x + dir.x, -pos.y - dir.y, pos.z + dir.z);
      eye.projectionMatrix.copy(camera.projectionMatrix); eye.projectionMatrixInverse.copy(camera.projectionMatrixInverse); eye.updateMatrixWorld();
      texM.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
      this.under.forEach((o) => { o.visible = false; });
      renderer.clippingPlanes = [cut]; renderer.setRenderTarget(mirror); renderer.clear(); renderer.render(scene, eye);
      renderer.clippingPlanes = [];
      this.under.forEach((o) => { o.visible = true; });
      const was = this.above.map((o) => o.visible); this.above.forEach((o) => { o.visible = false; });
      renderer.setRenderTarget(below); renderer.clear(); renderer.render(scene, camera);
      this.above.forEach((o, i) => { o.visible = was[i]; });
      renderer.setRenderTarget(null); mesh.visible = true;
    }
  };
};
