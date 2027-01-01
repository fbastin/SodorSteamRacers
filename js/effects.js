// Sodor Steam Racers · visual effects: ambient occlusion, glow, colour grading and vignette
'use strict';
/* ---------- effects (Options → Effects): ambient occlusion, bloom, colour grading and vignette ----------
   The scene is drawn once into a multisampled target (so the edges stay antialiased) that also keeps its depth.
   Ambient occlusion is worked out from that depth at half resolution (scalable ambient obscurance), then smoothed
   without bleeding across edges; the bloom is a chain of five ever smaller images added back together.
   Needs WebGL 2; without it the picture is drawn as before. */
const FX = { ready:null, w:0, h:0, aoStep:2 };
const FX_VERT = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
// Pixel (i,j) of the downscaled occlusion image stands for depth texel (i*uAoStep,j*uAoStep): sampling between depth texels would pick either at random.
// The depth is read through a highp sampler. One declared without a precision is lowp, which Safari on an iPhone reads as a 16-bit
// float: so coarse that every flat surface near the camera seemed hidden and turned dark (three.js r128 sets only float and int precision).
const FX_DEPTH = `uniform highp sampler2D tDepth; uniform mat4 uInvProj; uniform float uNear, uFar, uAoStep; uniform vec2 uFull, uHalf;
  vec3 viewPos(vec2 uv){ float d=texture2D(tDepth,uv).x; vec4 p=uInvProj*vec4(vec3(uv,d)*2.0-1.0,1.0); return p.xyz/p.w; }
  float viewZ(vec2 uv){ float d=texture2D(tDepth,uv).x; return (uNear*uFar)/((uFar-uNear)*d-uFar); }
  vec2 depthUV(vec2 hp){ return (floor(hp)*uAoStep+0.5)/uFull; }
  float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715)))); }`;
function fxMat(frag, uniforms, extra){
  return new THREE.ShaderMaterial(Object.assign({ vertexShader:FX_VERT, fragmentShader:'varying vec2 vUv;\n'+frag, uniforms, depthTest:false, depthWrite:false, toneMapped:false }, extra));
}
function fxInit(){
  if(FX.ready!==null) return FX.ready;
  if(!renderer.capabilities.isWebGL2) return FX.ready=false;
  sun.shadow.camera.layers.enableAll();   // see-through things move to layer 1 (below); those that cast a shadow keep it
  const fl = renderer.extensions.has('EXT_color_buffer_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const rt = (o={}) => new THREE.WebGLRenderTarget(1,1,Object.assign({minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter, format:THREE.RGBAFormat, depthBuffer:false, stencilBuffer:false}, o));
  FX.scene = new THREE.WebGLMultisampleRenderTarget(1,1,{format:THREE.RGBAFormat, stencilBuffer:false});
  FX.scene.samples = 4; FX.scene.texture.encoding = THREE.sRGBEncoding;   // the materials write sRGB, so 8 bits per channel keep the dark tones smooth
  FX.scene.depthTexture = new THREE.DepthTexture(1,1); FX.scene.depthTexture.type = THREE.UnsignedIntType;   // 24-bit depth
  FX.aoA = rt({minFilter:THREE.NearestFilter, magFilter:THREE.NearestFilter}); FX.aoB = rt({minFilter:THREE.NearestFilter, magFilter:THREE.NearestFilter});
  FX.bloom = [0,1,2,3,4].map(()=>rt({type:fl}));
  const depthU = () => ({ tDepth:{value:FX.scene.depthTexture}, uInvProj:{value:new THREE.Matrix4()}, uNear:{value:0.3}, uFar:{value:1100}, uAoStep:{value:2}, uFull:{value:new THREE.Vector2()}, uHalf:{value:new THREE.Vector2()} });
  FX.ao = fxMat(FX_DEPTH+`
    uniform mat4 uProj; uniform float uRadius, uIntensity, uBias, uFade;
    const int NS = 12;
    void main(){
      vec2 uv=depthUV(gl_FragCoord.xy), t=1.0/uFull;
      if(texture2D(tDepth,uv).x>=1.0){ gl_FragColor=vec4(1.0); return; }
      vec3 P=viewPos(uv);
      vec3 pr=viewPos(uv+vec2(t.x,0.0)), pl=viewPos(uv-vec2(t.x,0.0)), pu=viewPos(uv+vec2(0.0,t.y)), pd=viewPos(uv-vec2(0.0,t.y));
      vec3 dx = abs(pr.z-P.z)<abs(P.z-pl.z) ? pr-P : P-pl, dy = abs(pu.z-P.z)<abs(P.z-pd.z) ? pu-P : P-pd;   // the flatter side, so edges do not bend the normal
      vec3 N=cross(dx,dy); N = dot(N,N)>1e-12 ? normalize(N) : vec3(0.0,0.0,1.0);
      float ssR=min(uRadius*uProj[1][1]*0.5*uFull.y/-P.z, uFull.y*0.1), a0=ign(gl_FragCoord.xy)*6.2832, r2=uRadius*uRadius, sum=0.0;
      for(int i=0;i<NS;i++){
        float al=(float(i)+0.5)/float(NS), ang=al*7.0*6.2832+a0;
        vec3 v=viewPos(uv+vec2(cos(ang),sin(ang))*(ssR*al)/uFull)-P;
        float vv=dot(v,v), f=max(r2-vv,0.0);
        sum+=f*f*f*max((dot(v,N)-uBias)/(vv+0.01),0.0);
      }
      float ao=max(0.0,1.0-sum*uIntensity/(r2*r2*r2)*(5.0/float(NS)));
      ao=mix(1.0,ao,1.0-smoothstep(uFade*0.45,uFade,-P.z));   // fades out in the distance, where it would only add noise
      gl_FragColor=vec4(vec3(ao),1.0);
    }`, Object.assign(depthU(), { uProj:{value:new THREE.Matrix4()}, uRadius:{value:1.6}, uIntensity:{value:1}, uBias:{value:0.03}, uFade:{value:150} }));
  FX.blur = fxMat(FX_DEPTH+`
    uniform sampler2D tAO; uniform vec2 uDir;
    void main(){
      float z0=viewZ(depthUV(gl_FragCoord.xy)), s=0.0, ws=0.0;
      for(int i=-4;i<=4;i++){ vec2 hp=gl_FragCoord.xy+uDir*float(i); float w=exp(-float(i*i)/9.0)*max(0.0,1.0-abs(viewZ(depthUV(hp))-z0)/(abs(z0)*0.04+0.08));
        s+=texture2D(tAO,hp/uHalf).r*w; ws+=w; }
      gl_FragColor=vec4(vec3(s/max(ws,1e-4)),1.0);
    }`, Object.assign(depthU(), { tAO:{value:null}, uDir:{value:new THREE.Vector2()} }));
  // laid over the scene with multiply blending, before the smoke and glows are drawn; picks the half-size pixels at the same depth
  FX.mul = fxMat(FX_DEPTH+`
    uniform sampler2D tAO; uniform float uAO;
    void main(){
      float z0=viewZ(gl_FragCoord.xy/uFull); vec2 hp=(gl_FragCoord.xy-0.5)/uAoStep, i0=floor(hp), f=hp-i0; float s=0.0, ws=0.0;
      for(int k=0;k<4;k++){ vec2 o=vec2(float(k-(k/2)*2),float(k/2)), q=i0+o;
        float w=(o.x>0.5?f.x:1.0-f.x)*(o.y>0.5?f.y:1.0-f.y)/(abs(viewZ((q*uAoStep+0.5)/uFull)-z0)/(abs(z0)*0.02+0.02)+0.05)+1e-5;
        s+=texture2D(tAO,(q+0.5)/uHalf).r*w; ws+=w; }
      float ao=mix(1.0,s/ws,uAO);
      gl_FragColor=vec4(vec3(pow(ao,1.0/2.2)),1.0);   // the scene image holds sRGB values
    }`, Object.assign(depthU(), { tAO:{value:null}, uAO:{value:1} }), { blending:THREE.MultiplyBlending });
  FX.pre = fxMat(`uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThreshold, uKnee;
    void main(){
      vec3 c=0.25*(sRGBToLinear(texture2D(tSrc,vUv+uTexel*vec2(-0.5,-0.5))).rgb+sRGBToLinear(texture2D(tSrc,vUv+uTexel*vec2(0.5,-0.5))).rgb
                  +sRGBToLinear(texture2D(tSrc,vUv+uTexel*vec2(-0.5,0.5))).rgb+sRGBToLinear(texture2D(tSrc,vUv+uTexel*vec2(0.5,0.5))).rgb);
      float br=max(c.r,max(c.g,c.b)), soft=clamp(br-uThreshold+uKnee,0.0,2.0*uKnee); soft=soft*soft/(4.0*uKnee+1e-4);
      gl_FragColor=vec4(c*max(soft,br-uThreshold)/max(br,1e-4),1.0);
    }`, { tSrc:{value:null}, uTexel:{value:new THREE.Vector2()}, uThreshold:{value:0.8}, uKnee:{value:0.2} });
  FX.down = fxMat(`uniform sampler2D tSrc; uniform vec2 uTexel;
    void main(){ vec2 o=uTexel; gl_FragColor=(texture2D(tSrc,vUv)*4.0+texture2D(tSrc,vUv-o)+texture2D(tSrc,vUv+o)+texture2D(tSrc,vUv+vec2(o.x,-o.y))+texture2D(tSrc,vUv+vec2(-o.x,o.y)))/8.0; }`,
    { tSrc:{value:null}, uTexel:{value:new THREE.Vector2()} });
  FX.up = fxMat(`uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uWeight;
    void main(){ vec2 o=uTexel;
      vec4 s=texture2D(tSrc,vUv+vec2(-2.0*o.x,0.0))+texture2D(tSrc,vUv+vec2(2.0*o.x,0.0))+texture2D(tSrc,vUv+vec2(0.0,2.0*o.y))+texture2D(tSrc,vUv+vec2(0.0,-2.0*o.y))
            +2.0*(texture2D(tSrc,vUv+o)+texture2D(tSrc,vUv-o)+texture2D(tSrc,vUv+vec2(o.x,-o.y))+texture2D(tSrc,vUv+vec2(-o.x,o.y)));
      gl_FragColor=vec4(s.rgb/12.0*uWeight,1.0); }`,
    { tSrc:{value:null}, uTexel:{value:new THREE.Vector2()}, uWeight:{value:1} }, { blending:THREE.AdditiveBlending });
  FX.comp = fxMat(`uniform sampler2D tScene, tBloom; uniform float uBloom, uSat, uContrast, uVignette, uAspect; uniform vec3 uTint;
    float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715)))); }
    void main(){
      vec3 c=sRGBToLinear(texture2D(tScene,vUv)).rgb+texture2D(tBloom,vUv).rgb*uBloom;
      float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=max(mix(vec3(l),c,uSat),0.0)*uTint;
      vec3 s=clamp(LinearTosRGB(vec4(c,1.0)).rgb,0.0,1.0);
      s=mix(s,s*s*(3.0-2.0*s),uContrast);   // a gentle S-curve
      vec2 q=(vUv-0.5)*vec2(uAspect,1.0); s*=1.0-uVignette*smoothstep(0.25,1.05,length(q)*1.25);
      gl_FragColor=vec4(s+(ign(gl_FragCoord.xy)-0.5)/255.0,1.0);   // a touch of dither against banding in the sky
    }`, { tScene:{value:FX.scene.texture}, tBloom:{value:FX.bloom[0].texture}, uBloom:{value:0.3},
      uSat:{value:1.05}, uContrast:{value:0.2}, uVignette:{value:0.2}, uAspect:{value:1}, uTint:{value:new THREE.Vector3(1,1,1)} });
  FX.qCam = new THREE.OrthographicCamera(-1,1,1,-1,0,1); FX.qScene = new THREE.Scene();
  FX.quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2), FX.comp); FX.quad.frustumCulled = false; FX.qScene.add(FX.quad);
  return FX.ready=true;
}
function fxSize(w,h,aoStep=2){
  FX.w=w; FX.h=h; FX.aoStep=aoStep; FX.scene.setSize(w,h);
  const aw=Math.max(1,Math.ceil(w/aoStep)), ah=Math.max(1,Math.ceil(h/aoStep)); FX.aoA.setSize(aw,ah); FX.aoB.setSize(aw,ah);
  FX.bloom.forEach((t,i)=>t.setSize(Math.max(1,w>>(i+1)),Math.max(1,h>>(i+1))));
}
function fxPass(mat, target, clear=true){ FX.quad.material=mat; renderer.setRenderTarget(target); const ac=renderer.autoClear; renderer.autoClear=clear; renderer.render(FX.qScene,FX.qCam); renderer.autoClear=ac; }
const _fxV = new THREE.Vector2();
/* soft smoke: with the effects on, a puff fades out where it meets the ground, an engine or the camera instead of being cut off.
   The puffs are drawn after the solid scene, whose depth is then in FX.scene.depthTexture (drawing goes to the multisampled buffer,
   so that texture can be read meanwhile). Its sampler is highp, as in FX_DEPTH. */
const SOFT = { tSoftDepth:{value:null}, uSoftRes:{value:new THREE.Vector2(1,1)}, uSoftNear:{value:0.3}, uSoftFar:{value:1100}, uSoftOn:{value:0} };
function softBeforeCompile(sh){
  Object.assign(sh.uniforms, SOFT);
  sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform ${renderer.capabilities.precision==='highp'?'highp ':''}sampler2D tSoftDepth; uniform vec2 uSoftRes; uniform float uSoftNear, uSoftFar, uSoftOn;
float softFade(){
  if(uSoftOn<0.5) return 1.0;
  float zs=(uSoftNear*uSoftFar)/((uSoftFar-uSoftNear)*texture2D(tSoftDepth,gl_FragCoord.xy/uSoftRes).x-uSoftFar);
  float zf=(uSoftNear*uSoftFar)/((uSoftFar-uSoftNear)*gl_FragCoord.z-uSoftFar);
  return clamp((zf-zs)/1.4,0.0,1.0)*clamp((-zf-0.6)/2.5,0.0,1.0);   // near what is behind it, and near the camera
}
void main() {`).replace('#include <alphatest_fragment>', 'diffuseColor.a *= softFade();\n#include <alphatest_fragment>');
}
function softSpriteMat(opts){ const m=new THREE.SpriteMaterial(opts); m.onBeforeCompile=softBeforeCompile; m.customProgramCacheKey=()=>'soft'; return m; }
function fxLayers(o){   // see-through things (smoke, glows, snow, decals) go on layer 1, drawn after the occlusion so it does not darken them
  if(o.isLight){ o.layers.enableAll(); return; }
  const m=o.material; if(!m) return;
  o.layers.set((Array.isArray(m)?m.some(x=>x.transparent):m.transparent) ? 1 : 0);
}
function syncFxLayers(o){   // incremental traversal: skip static subtrees already tagged (keeps scene/world/dyn open for new items)
  if(o.userData._fxDone) return;
  fxLayers(o);
  const ch=o.children;
  for(let i=0;i<ch.length;i++) syncFxLayers(ch[i]);
  if(o!==scene && o!==world && o!==dyn) o.userData._fxDone=true;
}
function renderView(){
  if(!settings.fx || !fxInit()){ camera.layers.enableAll(); renderer.setRenderTarget(null); renderer.render(scene,camera); return; }
  renderer.getDrawingBufferSize(_fxV);
  if(_fxV.x<1||_fxV.y<1) return;
  const aoStep=Math.max(2,Math.ceil(_fxV.x/(settings.quality==='high'?800:settings.quality==='medium'?640:480)));
  if(_fxV.x!==FX.w||_fxV.y!==FX.h||aoStep!==FX.aoStep) fxSize(_fxV.x,_fxV.y,aoStep);
  const real=gfx==='real', def=T&&T.def||{}, night=!!def.night, dusk=!!def.dusk, w=FX.w, h=FX.h, aw=FX.aoA.width, ah=FX.aoA.height;
  syncFxLayers(scene);
  camera.layers.set(0); renderer.setRenderTarget(FX.scene); renderer.render(scene,camera);   // solid things, with their depth
  for(const m of [FX.ao,FX.blur,FX.mul]){ const u=m.uniforms; u.uInvProj.value.copy(camera.projectionMatrixInverse); u.uNear.value=camera.near; u.uFar.value=camera.far; u.uAoStep.value=aoStep; u.uFull.value.set(w,h); u.uHalf.value.set(aw,ah); }
  const u=FX.ao.uniforms; u.uProj.value.copy(camera.projectionMatrix); u.uIntensity.value=real?1.0:0.6; u.uFade.value=def.fog?Math.min(150,def.fog[1]*0.5):150;
  fxPass(FX.ao, FX.aoA);
  FX.blur.uniforms.tAO.value=FX.aoA.texture; FX.blur.uniforms.uDir.value.set(1,0); fxPass(FX.blur, FX.aoB);
  FX.blur.uniforms.tAO.value=FX.aoB.texture; FX.blur.uniforms.uDir.value.set(0,1); fxPass(FX.blur, FX.aoA);
  FX.mul.uniforms.tAO.value=FX.aoA.texture; FX.mul.uniforms.uAO.value=real?1:0.7; fxPass(FX.mul, FX.scene, false);
  const au=renderer.autoClear, su=renderer.shadowMap.autoUpdate; renderer.autoClear=false; renderer.shadowMap.autoUpdate=false;   // the shadows were drawn with the solid pass
  const bg=scene.background; scene.background=null;   // a colour background would clear the picture whatever autoClear says
  SOFT.uSoftOn.value=1; SOFT.tSoftDepth.value=FX.scene.depthTexture; SOFT.uSoftRes.value.set(w,h); SOFT.uSoftNear.value=camera.near; SOFT.uSoftFar.value=camera.far;
  camera.layers.set(1); renderer.setRenderTarget(FX.scene); renderer.render(scene,camera);
  SOFT.uSoftOn.value=0; scene.background=bg; renderer.autoClear=au; renderer.shadowMap.autoUpdate=su; camera.layers.enableAll();
  const p=FX.pre.uniforms; p.tSrc.value=FX.scene.texture; p.uTexel.value.set(1/w,1/h); p.uThreshold.value=night?0.6:dusk?0.8:0.94;   // by day only the sun and lamps glow, not white smoke or snow
  fxPass(FX.pre, FX.bloom[0]);   // the bright parts, at half size: the start of the glow
  for(let i=1;i<FX.bloom.length;i++){ const s=FX.bloom[i-1]; FX.down.uniforms.tSrc.value=s.texture; FX.down.uniforms.uTexel.value.set(1/s.width,1/s.height); fxPass(FX.down, FX.bloom[i]); }
  for(let i=FX.bloom.length-2;i>=0;i--){ const s=FX.bloom[i+1]; FX.up.uniforms.tSrc.value=s.texture; FX.up.uniforms.uTexel.value.set(1/s.width,1/s.height); fxPass(FX.up, FX.bloom[i], false); }
  const c=FX.comp.uniforms;
  c.uBloom.value=(real?0.12:0.08)*(night?2.4:dusk?1.5:1);
  c.uSat.value=real?1.06:1.02; c.uContrast.value=real?0.22:0.1; c.uVignette.value=real?0.22:0.12; c.uAspect.value=w/h;
  c.uTint.value.set(...(dusk?[1.03,1,0.96]:night?[0.97,0.99,1.04]:[1,1,1]));
  fxPass(FX.comp, null);
}
