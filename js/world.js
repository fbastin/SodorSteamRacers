// Sodor Steam Racers · tracks and scenery: terrain, rails, trees, landmarks, weather, smoke
'use strict';
/* ---------- world / track ---------- */
let world=null, T=null, snow=null, groundGeo=null, lastSkyKey=null; // T: current track data
const groundGeos={};
const FENCE = HW+6;
function ribbon(latA,yA,latB,yB,vScale,keep){
  const {N,px,pz,nx,nz}=T, pos=[], uv=[], nr=[], idx=[];
  for(let i=0;i<=N;i++){ const j=i%N; pos.push(px[j]+nx[j]*latA,yA,pz[j]+nz[j]*latA, px[j]+nx[j]*latB,yB,pz[j]+nz[j]*latB); const v=i*T.spacing/vScale; uv.push(0,v,1,v); nr.push(0,1,0,0,1,0);
    if(i<N&&(!keep||keep(j))){ const a=i*2; idx.push(a,a+1,a+2, a+1,a+3,a+2); } }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr,3)); g.setIndex(idx);
  return g;
}
function weatherDef(def, w){
  if(!w) return def;
  const ov = {
    day:   { night:false, dusk:false, fog:null, fall:null, sky:0x8fd0ff, top:0x2a78d8, snow:false, aurora:false },
    dusk:  { night:false, dusk:true, lamps:true, aurora:false, sky:0xffb07a, top:0x4b4c96 },
    night: { night:true, dusk:false, lamps:true, sky:0x16204a, top:0x04061a },
    rain:  { fall:'rain', dusk:false, cloud:0.15, fog:def.fog||[80,520] },
    snow:  { fall:'snow', snow:true, night:false, dusk:false, aurora:false, sky:0xcfe6f5, top:0x6f9fd4, fog:def.fog||[90,560] },
  }[w];
  return ov ? Object.assign({}, def, ov) : def;
}
function buildWorld(ti){
  if(world){ scene.remove(world); freeTree(world); }   // with it go the engines, items and effects of the last race
  world = new THREE.Group(); scene.add(world);
  const baseDef = trackDef(ti), wMode = state==='race' ? raceWeather : (mode==='single' ? settings.weather : '');
  const def = wMode ? weatherDef(baseDef, wMode) : baseDef, real = gfx==='real';
  const mir = state==='race' ? raceMirror : (mode==='single' && settings.mirror);
  if(AC) amb.start(ti);
  scene.background = new THREE.Color(def.sky); scene.fog = def.fog ? new THREE.Fog(new THREE.Color(def.sky), def.fog[0], def.fog[1]) : new THREE.Fog(C(def.sky), 170, 720); makeEnv(def);   // three.js r128 adds fog after the sRGB encoding: a dense fog takes the sky colour as it is, to melt into it
  const skyKey = (real?'r|':'t|')+def.top+'|'+def.sky+'|'+(real?def.cloud+'|'+!!def.night+'|':'')+!!def.aurora;
  if(!skyMat.map || skyKey!==lastSkyKey){
    if(skyMat.map) skyMat.map.dispose();
    skyMat.map = real ? skyTexReal(def) : skyTex(def.top, def.sky, def.aurora); skyMat.needsUpdate = true; lastSkyKey = skyKey;
  }
  const night=!!def.night; stars.visible=night&&!def.fog;
  hemi.intensity=night?0.5:0.72; hemi.color.setS(night?0x9fb2ff:0xffffff); sun.intensity=night?0.55:1.0; sun.color.setS(night?0xc2d0ff:0xfff1d6);
  sunSprite.material.color.setS(night?0xe6edff:0xfff4c8); sunSprite.scale.set(night?80:170, night?80:170, 1);
  if(real&&!night){ sun.intensity=1.3; hemi.intensity=0.62; }
  const fall = def.fall!==undefined ? def.fall : (def.snow ? 'snow' : null), wet = fall==='rain';
  if(def.dusk){ sun.color.setS(0xffb27a); sun.intensity=real?1.05:0.9; hemi.color.setS(0xffd6c0); hemi.intensity=real?0.55:0.66; sunSprite.material.color.setS(0xffa060); sunSprite.scale.set(230,230,1); }
  if(wet){ sun.intensity*=0.45; hemi.intensity*=1.2; }   // overcast: soft light, no sun disc
  sunSprite.visible=!wet; sunView.copy(def.dusk?SUN_LOW:SUN_DIR);
  const rawPts = mir ? baseDef.pts.slice().reverse() : baseDef.pts;
  const curve = new THREE.CatmullRomCurve3(rawPts.map(p=>new THREE.Vector3(p[0]*1.25,0,p[1]*1.25)), true, 'catmullrom', 0.5);
  const len = curve.getLength(), N = Math.round(len/2);
  const sp = curve.getSpacedPoints(N); sp.pop();
  const px=new Float32Array(N), pz=new Float32Array(N), tx=new Float32Array(N), tz=new Float32Array(N), nx=new Float32Array(N), nz=new Float32Array(N), ang=new Float32Array(N), bend=new Float32Array(N);
  for(let i=0;i<N;i++){ px[i]=sp[i].x; pz[i]=sp[i].z; }
  for(let i=0;i<N;i++){ const a=(i+N-1)%N, b=(i+1)%N; let dx=px[b]-px[a], dz=pz[b]-pz[a]; const l=Math.hypot(dx,dz); dx/=l; dz/=l; tx[i]=dx; tz[i]=dz; nx[i]=dz; nz[i]=-dx; ang[i]=Math.atan2(dx,dz); }
  for(let i=0;i<N;i++) bend[i]=Math.abs(angDiff(ang[(i+10)%N],ang[i]));
  T = {def, baseDef, mirror:!!mir, weather:wMode, N, px, pz, tx, tz, nx, nz, ang, bend, spacing: len/N};
  // instancing helper (packs 16 matrix floats directly into a flat array to avoid thousands of Matrix4 clones)
  const batches=[], obj=new THREE.Object3D();
  const batch=(geo,mat,shadow=true)=>{ const b={geo,mat,shadow,m:[]}; batches.push(b); return b; };
  const put=(b,x,y,z,sx=1,sy=sx,sz=sx,ry=0,col,gy)=>{ const n=b.m.length>>4; if(col) (b.c||(b.c=[]))[n]=col; obj.position.set(x,y+(gy!==undefined?gy:hgt(x,z)),z); obj.scale.set(sx,sy,sz); obj.rotation.set(0,ry,0); obj.updateMatrix(); const e=obj.matrix.elements; for(let k=0;k<16;k++) b.m.push(e[k]); };
  // ground, verge, road
  const flatR=FENCE+22;   // the ground stays level this far from the centre line
  // exact spatial grid of track sample indices (i+=2): O(1) lookup, bit-exact within MAX_D (handles hairpins & loops)
  const MAX_D=flatR+72, MAX_D2=MAX_D*MAX_D, CS=32, DIAG=CS*Math.SQRT2, HD=DIAG*0.5;
  let mnX=1e9, mxX=-1e9, mnZ=1e9, mxZ=-1e9;
  for(let i=0;i<N;i+=2){ const x=px[i], z=pz[i]; if(x<mnX)mnX=x; if(x>mxX)mxX=x; if(z<mnZ)mnZ=z; if(z>mxZ)mxZ=z; }
  const gx0=mnX-MAX_D, gz0=mnZ-MAX_D, gw=Math.ceil((mxX-mnX+MAX_D*2)/CS), gh=Math.ceil((mxZ-mnZ+MAX_D*2)/CS);
  const tGrid=new Array(gw*gh).fill(null), nearIdx=[];
  for(let cz=0;cz<gh;cz++){ const mz=gz0+(cz+0.5)*CS;
    for(let cx=0;cx<gw;cx++){ const mx=gx0+(cx+0.5)*CS; let min2=1e9; nearIdx.length=0;
      for(let i=0;i<N;i+=2){ const dx=px[i]-mx, dz=pz[i]-mz, d2=dx*dx+dz*dz; if(d2<min2) min2=d2; }
      if(min2>(MAX_D+HD)*(MAX_D+HD)) continue;
      const thr=Math.sqrt(min2)+DIAG, thr2=thr*thr;
      for(let i=0;i<N;i+=2){ const dx=px[i]-mx, dz=pz[i]-mz; if(dx*dx+dz*dz<=thr2) nearIdx.push(i); }
      tGrid[cz*gw+cx]=new Uint16Array(nearIdx); } }
  const trackDist2=(x,z)=>{ const cx=Math.floor((x-gx0)/CS), cz=Math.floor((z-gz0)/CS);
    if(cx<0||cz<0||cx>=gw||cz>=gh) return MAX_D2;
    const list=tGrid[cz*gw+cx]; if(!list) return MAX_D2;
    let m=MAX_D2; for(let k=0;k<list.length;k++){ const i=list[k], dx=px[i]-x, dz=pz[i]-z, d=dx*dx+dz*dz; if(d<m) m=d; } return m; };
  const lake=(def.lake||[]).map(([x,z,r])=>[x*1.25,z*1.25,r*1.25]);
  const lakeT=(x,z)=>{ let t=0; for(const [cx,cz,r] of lake) t=Math.max(t,clamp((r-Math.hypot(x-cx,z-cz))/15+0.3,0,1)); return t; };   // 0.3 at the shore, 1 out in deep water
  const hgt=(x,z)=>{ const d2=trackDist2(x,z); let m=d2>=MAX_D2?1:clamp((Math.sqrt(d2)-flatR)/70,0,1); m=m*m*(3-2*m);
    let h=(Math.sin(x*0.021+1.3)*Math.cos(z*0.017+0.5)*9+Math.sin(x*0.047+z*0.039)*4+Math.sin(x*0.11-z*0.09)*1.2+5)*m;
    if(real){ h+=(nAt(x*0.25+31,z*0.25+77)-0.5)*9*m;   // uneven ground, then a ring of mountains around the valley
      let mt=clamp((Math.hypot(x,z)-330)/270,0,1); mt=mt*mt*(3-2*mt);
      if(mt>0){ const n=nAt(x*0.22+500,z*0.22+500), rg=1-Math.abs(2*n-1); h+=mt*m*(25+rg*rg*235)*(def.peaks||1); } }
    if(def.roundhouse){ const t=clamp((Math.hypot(x-def.roundhouse[0]*1.25,z-def.roundhouse[1]*1.25)-44)/24,0,1); h*=t*t*(3-2*t); }   // level ground under it
    if(def.shed17){ const t=clamp((Math.hypot(x-def.shed17[0]*1.25,z-def.shed17[1]*1.25)-56)/26,0,1); h*=t*t*(3-2*t); }
    if(def.coldyfell){ const t=clamp((Math.hypot(x-def.coldyfell[0]*1.25,z-def.coldyfell[1]*1.25)-54)/26,0,1); h*=t*t*(3-2*t); }
    if(def.sea){ const t=clamp((z-166)/24,0,1); h=h*(1-t)-3*t; }
    if(lake.length){ const t=lakeT(x,z); h=Math.max(h,-0.6)*(1-t)-4*t; }
    return h; };
  const gSeg=QUAL[settings.quality].ground;
  if(!groundGeos[gSeg]){ const g=new THREE.PlaneGeometry(2400,2400,gSeg,gSeg); g.rotateX(-Math.PI/2); groundGeos[gSeg]=g; }
  groundGeo=groundGeos[gSeg]; const gg=groundGeo;
  { const p=gg.attributes.position; for(let i=0;i<p.count;i++) p.setY(i,hgt(p.getX(i),p.getZ(i))); p.needsUpdate=true; gg.computeVertexNormals(); gg.computeBoundingSphere(); }
  const fieldC=(def.fields||[]).map(h=>C(nat(h))), fieldAt=(x,z)=>{ const i=Math.floor((x+13)/56), j=Math.floor((z+7)/46); return fieldC[Math.floor(Math.abs(Math.sin(i*12.9898+j*78.233)*43758.5453)%1*fieldC.length)]; };   // a patchwork of fields
  const getGroundCol = count => { let a=gg.attributes.color; if(!a||a.count!==count){ a=new THREE.BufferAttribute(new Float32Array(count*3),3); gg.setAttribute('color',a); } return a; };
  if(real){   // ground colour per vertex: grass or sand, rock on steep or high ground, snow on the summits
    const p=gg.attributes.position, nr=gg.attributes.normal, ca=getGroundCol(p.count), col=ca.array;
    const g0=C(nat(def.ground)), gD=g0.clone().multiplyScalar(0.7), rock=C(nat(def.mount)), rockD=rock.clone().multiplyScalar(0.68), snowC=C(0xf3f6f9), sandC=C(0xcdb98a), c=new THREE.Color(), c2=new THREE.Color();
    const sm=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); }, snowOK=def.rocks<0.5;
    for(let i=0;i<p.count;i++){ const x=p.getX(i), h=p.getY(i), z=p.getZ(i), sl=1-nr.getY(i), n=sm(0.3,0.7,nAt(x*0.7,z*0.7));
      if(fieldC.length) c.copy(fieldAt(x,z)).multiplyScalar(0.72+0.28*n); else c.copy(gD).lerp(g0,n); c2.copy(rockD).lerp(rock,n); c.lerp(c2,Math.max(sm(0.12,0.3,sl),sm(35,80,h)));
      if(snowOK) c.lerp(snowC,sm(120,170,h+n*40)*(def.night?0.55:1));
      if(lake.length){ const t=lakeT(x,z); if(t>0) c.lerp(sandC,Math.min(1,t*2.2)); }
      col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b; }
    ca.needsUpdate=true;
  } else if(fieldC.length){ const p=gg.attributes.position, ca=getGroundCol(p.count), col=ca.array;
    for(let i=0;i<p.count;i++){ const c=fieldAt(p.getX(i),p.getZ(i)); col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b; }
    ca.needsUpdate=true;
  }
  const gr = new THREE.Mesh(gg, real ? new THREE.MeshLambertMaterial({map:getDetailTex(), vertexColors:true}) : fieldC.length ? new THREE.MeshLambertMaterial({map:groundTex(0xffffff), vertexColors:true}) : new THREE.MeshLambertMaterial({map:groundTex(def.ground)})); gr.receiveShadow=true; world.add(gr);
  const verge = new THREE.Mesh(ribbon(HW+2.2,0.02,-HW-2.2,0.02,8), new THREE.MeshLambertMaterial({color:C(nat(def.verge)), side:THREE.DoubleSide})); verge.receiveShadow=true; world.add(verge);
  const road = new THREE.Mesh(ribbon(HW,0.045,-HW,0.045,8), new THREE.MeshLambertMaterial({map:real?getBallastTex():roadTex, side:THREE.DoubleSide})); road.receiveShadow=true; world.add(road);
  if(def.sea){ const sea=mesh(new THREE.PlaneGeometry(3200,1500), new THREE.MeshPhongMaterial({color:C(real?0x1f6f96:0x1e9bd8), shininess:120, specular:C(0xaaddff), transparent:true, opacity:0.9}), 0,-1.2,172+750, world); sea.rotation.x=-Math.PI/2;
    const foam=mesh(new THREE.PlaneGeometry(3200,3), new THREE.MeshBasicMaterial({color:C(0xffffff), transparent:true, opacity:0.75}), 0,-1.17,175.5, world); foam.rotation.x=-Math.PI/2; T.foam=foam; }
  if(lake.length){ let a=1e9,b=-1e9,c=1e9,d=-1e9; for(const [x,z,r] of lake){ a=Math.min(a,x-r); b=Math.max(b,x+r); c=Math.min(c,z-r); d=Math.max(d,z+r); }   // one sheet over the whole lake: the shore hides it elsewhere
    const w=mesh(new THREE.PlaneGeometry(b-a+20,d-c+20), new THREE.MeshPhongMaterial({color:C(real?0x2a7090:0x2aa0d8), shininess:110, specular:C(0xaaddff), transparent:true, opacity:0.88}), (a+b)/2,-1.2,(c+d)/2, world); w.rotation.x=-Math.PI/2; }
  const overSea=i=>def.sea&&pz[i]>167;
  if(def.sea&&pz.some((z,i)=>overSea(i))){
    const plank=new THREE.MeshLambertMaterial({color:C(real?0x6a5038:0x9a6a42), side:THREE.DoubleSide}), keep=i=>overSea(i)||overSea((i+1)%N);
    const deck=new THREE.Mesh(ribbon(FENCE+0.7,0,-FENCE-0.7,0,8,keep), plank); deck.receiveShadow=true; world.add(deck);
    for(const s of [-1,1]) world.add(new THREE.Mesh(ribbon(s*(FENCE+0.7),-0.6,s*(FENCE+0.7),0,8,keep), plank));
    const pileG=new THREE.CylinderGeometry(0.32,0.38,3.6,7); pileG.translate(0,-1.8,0);
    const piles=[]; for(let i=0;i<N;i+=4) if(overSea(i)) for(const l of [-FENCE-0.3,-4,4,FENCE+0.3]) piles.push([px[i]+nx[i]*l,pz[i]+nz[i]*l]);
    const pm=new THREE.InstancedMesh(pileG, lam(real?0x3d3026:0x6b4a2e), piles.length), o=new THREE.Object3D();
    piles.forEach(([x,z],k)=>{ o.position.set(x,0,z); o.updateMatrix(); pm.setMatrixAt(k,o.matrix); }); pm.frustumCulled=false; world.add(pm); }
  // fences
  for(const s of [-1,1]) for(const y of [0.5,0.95]) world.add(new THREE.Mesh(ribbon(s*FENCE,y,s*FENCE,y+0.16,8), new THREE.MeshLambertMaterial({color:C(real?0x6e5a44:0xf3ecdd), side:THREE.DoubleSide})));
  const postB=batch(new THREE.BoxGeometry(0.22,1.25,0.22), real?lam(0x5e4c3a):M.wood);
  for(let i=0;i<N;i+=3) for(const s of [-1,1]){ const x=px[i]+nx[i]*s*FENCE, z=pz[i]+nz[i]*s*FENCE; put(postB, x, 0.62-(overSea(i)?hgt(x,z):0), z, 1,1,1, Math.atan2(tx[i],tz[i])); }
  // telegraph poles
  const poleB=batch(new THREE.CylinderGeometry(0.14,0.18,7,8), M.trunk), barB=batch(new THREE.BoxGeometry(2.2,0.16,0.16), M.trunk);
  for(let i=12;i<N;i+=26){ const x=px[i]+nx[i]*(FENCE+2.5), z=pz[i]+nz[i]*(FENCE+2.5), ry=Math.atan2(tx[i],tz[i]); if(def.sea&&z>165) continue; put(poleB,x,3.5,z); put(barB,x,6.4,z,1,1,1,ry); put(barB,x,5.8,z,0.75,1,1,ry);
    if((def.night||def.lamps)&&!def.dark){ const l=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xffd88a),transparent:true,depthWrite:false,fog:false})); l.position.set(x,7.2,z); l.scale.set(6,6,1); world.add(l);
      const pool=mesh(new THREE.CircleGeometry(11,24), new THREE.MeshBasicMaterial({map:glowTex,color:C(0xffd88a),transparent:true,opacity:def.night?0.4:0.18,depthWrite:false}), px[i]+nx[i]*(FENCE-4),0.075,pz[i]+nz[i]*(FENCE-4), world); pool.rotation.x=-Math.PI/2; } }
  // start gantry
  const sg = new THREE.Group(); sg.position.set(px[0],0,pz[0]); sg.rotation.y=Math.atan2(tx[0],tz[0]); world.add(sg);
  const line = mesh(new THREE.PlaneGeometry(HW*2,2), new THREE.MeshBasicMaterial({map:checkTex}), 0,0.08,0, sg); line.rotation.x=-Math.PI/2;
  for(const x of [-HW-1,HW+1]){ mesh(new THREE.CylinderGeometry(0.3,0.3,7.5,12), M.black, x,3.75,0, sg); mesh(new THREE.SphereGeometry(0.45,12,10), M.brass, x,7.9,0, sg); }
  mesh(new THREE.BoxGeometry(HW*2+2.6,1.8,0.3), new THREE.MeshBasicMaterial({map:bannerTex}), 0,6.9,0, sg);
  // station next to the start
  const stn = new THREE.Group(); stn.position.set(-HW-14,0,6); sg.add(stn);
  mesh(new THREE.BoxGeometry(6,0.6,22), M.grey, 3,0.3,0, stn);
  mesh(new THREE.BoxGeometry(5,4,12), lam(0xd8b98a), 0,2.6,0, stn);
  for(const z of [-4,0,4]){ const w=mesh(new THREE.PlaneGeometry(1.6,1.6), lam(0x35506b), 2.51,2.9,z, stn); w.rotation.y=Math.PI/2; }
  const roofG=new THREE.CylinderGeometry(0.01,1,1,4); roofG.rotateY(Math.PI/4);
  const sroof=mesh(roofG, def.dark?lam(0x2c3236):M.red, 0,5.7,0, stn); sroof.scale.set(4.4,2.2,9.4);
  const canopy=mesh(new THREE.BoxGeometry(4,0.2,14), def.dark?lam(0x3a3d42):M.red, 3.5,3.6,0, stn);
  for(const z of [-6,0,6]) mesh(new THREE.CylinderGeometry(0.12,0.12,3,8), M.white, 5.2,2.1,z, stn);
  sg.traverse(o=>{ if(o.isMesh && !o.material.isMeshBasicMaterial) o.castShadow=true; });
  // scenery
  const dist2Track = (x,z)=>{ if(def.sea&&z>171) return 0; if(lake.length&&lakeT(x,z)>0) return 0; if(def.roundhouse&&(x-def.roundhouse[0]*1.25)**2+(z-def.roundhouse[1]*1.25)**2<42*42) return 0; if(def.shed17&&(x-def.shed17[0]*1.25)**2+(z-def.shed17[1]*1.25)**2<54*54) return 0; if(def.coldyfell&&(x-def.coldyfell[0]*1.25)**2+(z-def.coldyfell[1]*1.25)**2<54*54) return 0; return trackDist2(x,z); };
  if(!real){
  const trunkB=batch(new THREE.CylinderGeometry(0.35,0.5,2.4,7), M.trunk);
  const pineG=new THREE.ConeGeometry(1,1,9);
  const pineLo=batch(pineG, lam(def.snow?0x2e6b3a:def.tree)), pineHi=batch(pineG, lam(def.snow?0xf4f8fb:new THREE.Color(def.tree).offsetHSL(0,0,0.06).getHex()));
  const blobG=new THREE.IcosahedronGeometry(1,1);
  const blobA=batch(blobG, lam(def.blobA||0x3f9a3a)), blobB=batch(blobG, lam(def.blobB||0x57b24a));
  const rockB=batch(new THREE.DodecahedronGeometry(1), lam(def.snow?0xaab4bd:0x8b7a66)), rockB2=batch(new THREE.DodecahedronGeometry(1), lam(def.snow?0xc9d2da:0xa08c74));
  const flw=def.flowers||[0xffe14d,0xff7fb0], flowerB=batch(new THREE.SphereGeometry(0.22,6,5), lam(flw[0]), false), flowerB2=batch(new THREE.SphereGeometry(0.22,6,5), lam(flw[1]), false);
  for(let i=0;i<(def.trees||420)*QUAL[settings.quality].veg;i++){
    const x=rand(-270,270), z=rand(-270,270); if(dist2Track(x,z) < (FENCE+4)**2) continue;
    const s=rand(0.8,1.7);
    if(Math.random()<def.rocks){ put(Math.random()<.5?rockB:rockB2, x,0.7*s,z, 2.2*s,2.2*s*rand(.6,1.3),2.2*s, rand(0,6)); if(Math.random()<.6) put(rockB2, x+rand(-3,3),0.3*s,z+rand(-3,3), s,s*.8,s, rand(0,6)); continue; }
    put(trunkB,x,1.2*s,z,s);
    if(Math.random()<(def.pines!=null?def.pines:def.snow?1:0.5)){ put(pineLo,x,3.4*s,z,2.6*s,3.4*s,2.6*s); put(pineHi,x,5.1*s,z,2.0*s,3.0*s,2.0*s); put(pineHi,x,6.7*s,z,1.3*s,2.4*s,1.3*s); }
    else { put(blobA,x,4.0*s,z,2.5*s,2.2*s,2.5*s,rand(0,6)); put(blobB,x+0.9*s,5.0*s,z+0.5*s,1.7*s,1.6*s,1.7*s,rand(0,6)); put(blobA,x-1.0*s,4.9*s,z-0.6*s,1.5*s,1.4*s,1.5*s,rand(0,6)); }
  }
  if(!def.snow && def.rocks<0.3) for(let i=0;i<500*QUAL[settings.quality].veg;i++){ const x=rand(-200,200), z=rand(-200,200); if(dist2Track(x,z) < (HW+3)**2) continue; put(i%2?flowerB:flowerB2,x,0.18,z,rand(.7,1.2)); }
  } else {
    const crownG=getCrownGeo(), white=lam(0xffffff);
    const barkB=batch(new THREE.CylinderGeometry(0.2,0.42,4.2,7), lam(0x4a3b2c)), leafB=batch(crownG, white), coneB=batch(new THREE.ConeGeometry(1,1,10), white), boulderB=batch(crownG, white);
    const leaf1=C(nat(def.blobA||0x35602a)), leaf2=C(nat(def.blobB||0x4a7a30)), pineC=C(def.snow?0x3a5a44:(def.night?0x1f4a30:0x24492b)), snowC=C(0xeef2f6), rockC=C(nat(def.snow?0xaab4bd:0x7d7468));
    const jit=(c,a)=>c.clone().offsetHSL(rand(-0.025,0.025),0,0).multiplyScalar(rand(1-a,1+a));
    const pines=def.pines!=null?def.pines:def.snow?1:(def.blobA&&!def.night?0.15:0.4), count=(def.trees||420)*6*QUAL[settings.quality].veg;
    for(let i=0;i<count;i++){
      const x=rand(-420,420), z=rand(-420,420); if(dist2Track(x,z) < (FENCE+4)**2) continue;
      if(nAt(x*0.45+90,z*0.45+40) < 0.5 && Math.random()>0.18) continue;   // forests and clearings
      const y0=hgt(x,z); if(y0>70) continue;
      const s=rand(0.8,1.5);
      if(Math.random()<def.rocks){ put(boulderB,x,0.5*s,z,2.4*s,1.5*s*rand(.6,1.2),2.0*s,rand(0,6),jit(rockC,0.15),y0); continue; }
      if(Math.random()<pines){
        put(barkB,x,1.6*s,z,s*0.8,s*0.8,s*0.8,0,null,y0); const h=rand(9,13)*s;
        for(let j=0;j<6;j++){ const f=j/5, r=(2.4-1.9*f)*s; put(coneB,x,h*(0.22+0.72*f),z,r,h*0.24,r,rand(0,6),jit(def.snow&&j%2?pineC.clone().lerp(snowC,0.75):pineC,0.12),y0); }
      } else {
        put(barkB,x,2.1*s,z,s,s,s,0,null,y0); const base=Math.random()<0.5?leaf1:leaf2;
        for(let j=0;j<6;j++){ const a=rand(0,6.28), d=j?rand(0.6,1.7)*s:0, r=rand(1.5,2.4)*s; put(leafB,x+Math.cos(a)*d,(5.2+rand(-1,1.2))*s,z+Math.sin(a)*d,r,r*rand(.7,.95),r,rand(0,6),jit(base,0.16),y0); }
      }
    }
    if(!def.snow) for(let i=0;i<700*QUAL[settings.quality].veg;i++){ const x=rand(-260,260), z=rand(-260,260); if(dist2Track(x,z) < (FENCE+2)**2) continue; const r=rand(0.5,1.2); put(leafB,x,r*0.35,z,r,r*0.6,r,rand(0,6),jit(Math.random()<.5?leaf1:leaf2,0.2)); }
  }
  // cottages
  if(!def.noCottages){
    const wallB=batch(new THREE.BoxGeometry(6,4,7), real?new THREE.MeshLambertMaterial({map:getBrickTex(), color:C(0xd9cdb8)}):lam(0xf0e2c0)), croofB=batch(roofG, lam(def.snow?(real?0xe6ebf0:0xf4f8fb):(real?0x4b4f58:0xa8402e))), chimB=batch(new THREE.BoxGeometry(0.8,2,0.8), lam(0x8a4b3a));
    for(let i=0,n=0;i<60&&n<8;i++){ const x=rand(-220,220), z=rand(-220,220); if(dist2Track(x,z) < (FENCE+12)**2) continue; n++; const ry=rand(0,6);
      put(wallB,x,2,z,1,1,1,ry); put(croofB,x,5.3,z,5.2,2.6,6,ry); put(chimB,x+Math.cos(ry)*1.5,5.6,z-Math.sin(ry)*1.5,1,1,1,ry); }
  }
  // landmarks of some tracks (T.anim: little animations run every frame)
  const anim=T.anim=[], veg=QUAL[settings.quality].veg, mat=c=>lam(nat(c)), shadows=g=>g.traverse(o=>{ if(o.isMesh&&!o.material.isMeshBasicMaterial) o.castShadow=true; });
  const stX=px[0]-nx[0]*21+tx[0]*6, stZ=pz[0]-nz[0]*21+tz[0]*6;   // the station by the start line
  const freeAt=(x,z,d)=>dist2Track(x,z)>d*d&&(x-stX)**2+(z-stZ)**2>30*30;
  const findSpot=(d,r)=>{ for(let i=0;i<40;i++){ const x=rand(-r,r), z=rand(-r,r); if(freeAt(x,z,d)) return [x,z]; } return null; };
  if(def.lighthouse){ const lh=new THREE.Group(); lh.position.set(def.lighthouse[0]*1.25,0,def.lighthouse[1]*1.25); world.add(lh);
    mesh(new THREE.DodecahedronGeometry(1), mat(0x6f6a62), 0,-1.4,0, lh).scale.set(10,3.4,8);
    const wht=mat(0xf4f1ea), red=mat(0xc8382e);
    for(let k=0;k<5;k++) mesh(new THREE.CylinderGeometry(2.9-(k+1)*0.26,2.9-k*0.26,3.4,16), k%2?red:wht, 0,2.9+k*3.4,0, lh);
    mesh(new THREE.CylinderGeometry(2.3,2.3,0.35,16), M.black, 0,18.6,0, lh);
    mesh(new THREE.CylinderGeometry(1.3,1.3,2.2,12), new THREE.MeshBasicMaterial({color:C(0xfff0b0)}), 0,19.9,0, lh);
    mesh(new THREE.ConeGeometry(1.7,1.8,12), red, 0,21.9,0, lh);
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xffe2a0),transparent:true,depthWrite:false,fog:false})); glow.position.y=19.9; glow.scale.set(16,16,1); lh.add(glow);
    const beam=new THREE.Group(), bg=new THREE.ConeGeometry(4,70,16,1,true); bg.translate(0,-35,0); bg.rotateZ(Math.PI/2);   // a cone of light opening along +x
    const bm=new THREE.MeshBasicMaterial({color:C(0xfff2c0), transparent:true, opacity:0.05, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, fog:false});
    beam.position.y=19.9; lh.add(beam); for(const a of [0,Math.PI]){ const b=new THREE.Mesh(bg,bm); b.rotation.y=a; beam.add(b); }
    shadows(lh); anim.push(dt=>{ beam.rotation.y+=dt*0.9; }); }
  if(def.stones){ const [cx,cz,r]=def.stones.map(v=>v*1.25), stB=batch(new THREE.BoxGeometry(1.7,1,0.9), mat(0x8c8a82)), n=12;   // a stone circle and a trilithon
    for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, x=cx+Math.cos(a)*r, z=cz+Math.sin(a)*r; if(i===7){ put(stB,cx+(x-cx)*1.05,0.4,cz+(z-cz)*1.05,1,0.9,3.6,rand(0,3)); continue; } const h=rand(3.2,4.8); put(stB,x,h/2-0.2,z,1,h,1,Math.PI/2-a); }
    put(stB,cx-1.7,2.3,cz,1,4.8,1); put(stB,cx+1.7,2.3,cz,1,4.8,1); put(stB,cx,5,cz,2.7,0.8,1.15); }
  if(def.roundhouse){ const rh=new THREE.Group(), cx=def.roundhouse[0]*1.25, cz=def.roundhouse[1]*1.25, brick=new THREE.MeshLambertMaterial({map:getBrickTex(), color:C(0x6f6a64)}), slate=mat(0x2c3236), dark=mat(0x0c0f10), iron=mat(0x4a3a30), n=9;   // an abandoned roundhouse: stalls round a turntable, some doors gone, a cold light in one
    rh.position.set(cx,hgt(cx,cz),cz); rh.rotation.y=Math.atan2(px[0]-cx,pz[0]-cz)+Math.PI; world.add(rh);
    mesh(new THREE.CylinderGeometry(11,11,0.3,32), dark, 0,0.05,0, rh); mesh(new THREE.TorusGeometry(11,0.25,6,40), iron, 0,0.25,0, rh).rotation.x=Math.PI/2;
    const tt=mesh(new THREE.BoxGeometry(2.6,0.5,21), iron, 0,0.5,0, rh); tt.rotation.y=0.5; for(const s of [-1,1]) mesh(new THREE.BoxGeometry(0.12,1.1,21), iron, s*1.2,0.6,0, tt);
    for(let i=0;i<n;i++){ const st=new THREE.Group(), a=(i-(n-1)/2)*0.36; st.rotation.y=a; rh.add(st);
      for(const s of [-1,1]) mesh(new THREE.BoxGeometry(0.7,7,15), brick, s*4.3,3.5,28, st).rotation.y=s*0.12;
      mesh(new THREE.BoxGeometry(11.6,7,0.7), brick, 0,3.5,35.6, st); mesh(new THREE.BoxGeometry(8.4,1.4,0.8), brick, 0,6.4,20.6, st); mesh(new THREE.BoxGeometry(6.6,5.6,0.2), dark, 0,2.8,24, st);
      if(i!==2&&i!==6){ const r=mesh(new THREE.BoxGeometry(11.4,0.4,16.4), slate, 0,7.9,28.2, st); r.rotation.x=0.09; }   // two roofs have fallen in
      if(i%4!==1) for(const s of [-1,1]){ const d=mesh(new THREE.BoxGeometry(3.2,5.4,0.18), iron, s*3.4,2.75,19.3, st); d.rotation.y=s*(i%3===0?1.25:0.5); }
      if(i===5){ const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0x58e89a),transparent:true,opacity:0.6,depthWrite:false,fog:false})); gl.position.set(0.8,2.6,22.6); st.add(gl); anim.push((dt,t)=>{ const s=5+Math.sin(t*1.7)*0.7+Math.sin(t*11)*0.25; gl.scale.set(s,s,1); }); } }
    shadows(rh); }
  if(def.shed17) buildShed17Landmarks(def, hgt, freeAt, anim, mat, shadows, batch, put, veg);
  if(def.coldyfell&&typeof buildColdyFellLandmarks==='function') buildColdyFellLandmarks(def, hgt, freeAt, anim, mat, shadows, batch, put, veg);
  if(def.bare){ const bm=mat(0x2b2723), tB=batch(new THREE.CylinderGeometry(0.16,0.42,7,6),bm), brG=new THREE.CylinderGeometry(0.05,0.15,3.4,5); brG.translate(0,1.7,0); brG.rotateZ(0.95); const brB=batch(brG,bm);   // dead trees near the track
    for(let i=0;i<70*veg;i++){ const p=findSpot(FENCE+4,190); if(!p) continue; const s=rand(0.8,1.4); put(tB,p[0],3.4*s,p[1],s,s,s,rand(0,6)); for(let j=0;j<5;j++) put(brB,p[0],(2.6+j*0.95)*s,p[1],s*(1-j*0.12),s*(1-j*0.12),s*(1-j*0.12),j*2.4+i); } }
  if(def.cacti){ const cG=new THREE.CylinderGeometry(0.42,0.48,1,8), aG=new THREE.CylinderGeometry(0.28,0.28,1,7), cm=mat(0x4f7a3a);
    const trB=batch(cG,cm), avB=batch(aG,cm), ahB=batch(aG.clone().rotateZ(Math.PI/2),cm);
    for(let i=0;i<70*veg;i++){ const p=findSpot(FENCE+5,240); if(!p) continue; const [x,z]=p, h=rand(3.5,6), ry=rand(0,6.28), ax=Math.cos(ry), az=-Math.sin(ry);
      put(trB,x,h/2,z,1,h,1,ry);
      for(const sd of [-1,1]) if(Math.random()<0.75){ const y=h*rand(0.35,0.6), L=rand(1.6,2.3); put(ahB,x+ax*sd*0.85,y,z+az*sd*0.85,1.3,1,1,ry); put(avB,x+ax*sd*1.45,y+L/2-0.15,z+az*sd*1.45,1,L,1,ry); } } }
  if(def.mesas){ const mG=new THREE.CylinderGeometry(1,1.18,1,9), mB=batch(mG,mat(def.mount),false), capB=batch(mG,mat(0xc98a5a),false);   // flat-topped buttes around the canyon
    for(let i=0,n=0;i<80&&n<9;i++){ const a=rand(0,6.28), r=rand(215,300), x=Math.cos(a)*r, z=Math.sin(a)*r; if(!freeAt(x,z,70)) continue; n++;
      const w=rand(22,40), d=w*rand(0.6,1), h=rand(28,55), ry=rand(0,6); put(mB,x,h/2-4,z,w,h,d,ry); put(capB,x,h-4.6,z,w*0.975,2.2,d*0.975,ry); } }
  if(def.logs){ const logB=batch(new THREE.CylinderGeometry(0.42,0.42,6,9).rotateZ(Math.PI/2),mat(0x7a5232)), stumpB=batch(new THREE.CylinderGeometry(0.55,0.7,0.8,9),mat(0x6b4a2e));
    for(let n=0,i=0;i<200&&n<16;i++){ const k=Math.floor(rand(0,N)), sd=Math.random()<0.5?-1:1, d=FENCE+rand(5,14), x=px[k]+nx[k]*sd*d, z=pz[k]+nz[k]*sd*d; if(!freeAt(x,z,FENCE+4)) continue; n++;
      const ry=Math.atan2(-tz[k],tx[k])+rand(-0.3,0.3), sx=Math.sin(ry), sz=Math.cos(ry);   // a pile of logs lying along the track
      for(const [o,y] of [[-0.85,0.42],[0,0.42],[0.85,0.42],[-0.43,1.15],[0.43,1.15],[0,1.88]]) put(logB,x+sx*o,y,z+sz*o,1,1,1,ry); }
    for(let i=0;i<120*veg;i++){ const p=findSpot(FENCE+3,230); if(p) put(stumpB,p[0],0.35,p[1],rand(0.8,1.3),1,rand(0.8,1.3),rand(0,6)); } }
  if(def.bales){ const baleB=batch(new THREE.CylinderGeometry(0.95,0.95,1.3,14).rotateZ(Math.PI/2),mat(0xe2bd5c));   // round hay bales in groups
    for(let g=0;g<14;g++){ const p=findSpot(FENCE+8,200); if(!p) continue; const ry=rand(0,6.28), n=3+Math.floor(Math.random()*5);
      for(let j=0;j<n;j++){ const x=p[0]+rand(-14,14), z=p[1]+rand(-14,14); if(freeAt(x,z,FENCE+4)) put(baleB,x,0.95,z,1,1,1,ry+rand(-0.3,0.3)); } } }
  for(const [wx,wz] of def.windmills||[]){ const x=wx*1.25, z=wz*1.25; if(!freeAt(x,z,FENCE+8)) continue;
    const wm=new THREE.Group(); wm.position.set(x,hgt(x,z),z); wm.rotation.y=rand(0,6.28); world.add(wm);
    mesh(new THREE.CylinderGeometry(1.7,2.7,11,10), mat(0xf1e6cf), 0,5.5,0, wm); mesh(new THREE.ConeGeometry(2.4,2.8,10), mat(0x8a3a2a), 0,12.4,0, wm);
    mesh(new THREE.BoxGeometry(1.1,2,0.3), mat(0x6b4a2e), 0,1,2.6, wm);
    const hub=new THREE.Group(); hub.position.set(0,10.2,2.65); hub.rotation.z=rand(0,2); wm.add(hub); mesh(new THREE.SphereGeometry(0.45,10,8), M.black, 0,0,0, hub);
    for(let k=0;k<4;k++){ const arm=new THREE.Group(); arm.rotation.z=k*Math.PI/2; hub.add(arm); mesh(new THREE.BoxGeometry(0.22,7.6,0.16), mat(0x6b4a2e), 0,3.9,0, arm); mesh(new THREE.BoxGeometry(1.5,5.6,0.06), mat(0xf6f0e0), 0.86,4.5,0, arm); }
    shadows(wm); anim.push(dt=>{ hub.rotation.z-=dt*0.7; }); }
  if(def.chimneys){ const brick=mat(0x9a5040), shedB=batch(new THREE.BoxGeometry(1,1,1),mat(0x6e5446)), sroofB=batch(roofG,mat(0x4a4c52)), puffs=[];
    for(let n=0,i=0;i<120&&n<6;i++){ const p=findSpot(FENCE+16,210); if(!p) continue; n++; const [x,z]=p, h=rand(24,34), g=new THREE.Group(), ry=rand(0,6.28);
      g.position.set(x,hgt(x,z),z); world.add(g); mesh(new THREE.CylinderGeometry(1.2,1.9,h,12), brick, 0,h/2,0, g); mesh(new THREE.CylinderGeometry(1.45,1.45,1.2,12), M.black, 0,h-0.3,0, g); shadows(g);
      for(let k=0;k<6;k++){ const a=ry+k*Math.PI/3, ox=Math.cos(a)*12, oz=-Math.sin(a)*12; if(!freeAt(x+ox,z+oz,FENCE+19)) continue;   // a works shed at its foot, on the side away from the track
        put(shedB,x+ox,3.5,z+oz,15,7,22,a); put(sroofB,x+ox,8.6,z+oz,11,3.2,15.5,a); break; }
      for(let k=0;k<6;k++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0x55524e),transparent:true,depthWrite:false})); world.add(s); puffs.push({s,x,z,y:h+hgt(x,z)+1,k:(k+Math.random()*0.5)/6}); } }
    anim.push(dt=>{ for(const p of puffs){ p.k=(p.k+dt*0.09)%1; const k=p.k, sc=3+k*13; p.s.position.set(p.x+k*10,p.y+k*22,p.z+k*4); p.s.scale.set(sc,sc,1); p.s.material.opacity=0.55*Math.min(1,k*6)*(1-k); } }); }   // smoke rising and drifting
  if(def.boats&&lake.length){ const hulls=[mat(0xf4f1ea),mat(0xc8382e),mat(0x2f5fa8)], sh=new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(0,4.6); sh.lineTo(2.6,0); sh.lineTo(0,0);
    const sailG=new THREE.ShapeGeometry(sh), sailM=new THREE.MeshLambertMaterial({color:C(0xfdfbf4), side:THREE.DoubleSide});
    lake.slice(0,5).forEach(([cx,cz,r],k)=>{ const b=new THREE.Group(), a=rand(0,6.28), d=r*rand(0.15,0.45); b.position.set(cx+Math.cos(a)*d,-1.2,cz+Math.sin(a)*d); b.rotation.y=rand(0,6.28); world.add(b);
      mesh(new THREE.BoxGeometry(1.5,0.7,4.2), hulls[k%3], 0,0.2,0, b); mesh(new THREE.BoxGeometry(1.2,0.12,3.6), mat(0x9a6a42), 0,0.58,0, b);
      mesh(new THREE.CylinderGeometry(0.07,0.07,5,6), M.trunk, 0,2.9,0.4, b); mesh(sailG,sailM,0,0.9,0.45,b).rotation.y=Math.PI/2; shadows(b);
      anim.push((dt,t)=>{ b.position.y=-1.2+Math.sin(t*1.3+k)*0.08; b.rotation.z=Math.sin(t*1.1+k*2)*0.05; }); }); }
  if(!real){
  // hills, mountains, clouds
  const hillB=batch(new THREE.SphereGeometry(1,18,12), lam(def.hill), false);
  for(let i=0;i<24;i++){ const a=i/24*Math.PI*2+rand(-.1,.1), r=rand(320,420), s=rand(60,110); put(hillB, Math.cos(a)*r,-s*0.15,Math.sin(a)*r, s,s*rand(.35,.7),s); }
  const mtG=new THREE.ConeGeometry(1,1,7), mtB=batch(mtG, lam(def.mount), false), capB=batch(mtG, lam(0xffffff), false);
  for(let i=0;i<16;i++){ const a=i/16*Math.PI*2+rand(-.15,.15), r=rand(500,600), h=rand(110,210), w=h*rand(.7,1.0), x=Math.cos(a)*r, z=Math.sin(a)*r, ry=rand(0,6);
    put(mtB,x,h/2-5,z,w,h,w,ry); put(capB,x,h*0.86-5,z,w*0.3,h*0.3,w*0.3,ry); }
  const cloudB=batch(new THREE.SphereGeometry(1,10,8), new THREE.MeshLambertMaterial({color:C(0xffffff), fog:false}), false);
  if(!def.dark) for(let i=0;i<18;i++){ const x=rand(-600,600), y=rand(150,230), z=rand(-600,600), s=rand(14,26);
    for(let j=0;j<5;j++) put(cloudB, x+(j-2)*s*0.8+rand(-4,4), y+rand(-3,3)+(j===2?s*0.25:0), z+rand(-8,8), s*rand(.7,1.1), s*rand(.4,.6), s*rand(.7,1)); }
  }
  for(const b of batches){ const cnt=b.m.length>>4; if(!cnt) continue; const im=new THREE.InstancedMesh(b.geo,b.mat,cnt); im.instanceMatrix.array.set(b.m); im.instanceMatrix.needsUpdate=true; if(b.c){ const wh=new THREE.Color(1,1,1); for(let i=0;i<cnt;i++) im.setColorAt(i,b.c[i]||wh); } im.frustumCulled=false; im.castShadow=b.shadow; world.add(im); }
  // falling snow, rain or blossom petals around the camera
  snow=null;
  if(fall){ const rain=fall==='rain', petals=fall==='petals', n=Math.round(QUAL[settings.quality].snow*(petals?0.4:rain?2:1)), st=rain?6:3, p=new Float32Array(n*st);
    for(let i=0;i<n;i++){ const x=rand(-45,45), y=rand(0,35), z=rand(-45,45); p[i*st]=x; p[i*st+1]=y; p[i*st+2]=z; if(rain){ p[i*6+3]=x+0.12; p[i*6+4]=y+1.3; p[i*6+5]=z; } }
    const sgm=new THREE.BufferGeometry(); sgm.setAttribute('position', new THREE.BufferAttribute(p,3));
    snow = rain ? new THREE.LineSegments(sgm, new THREE.LineBasicMaterial({color:C(0xc4d0de), transparent:true, opacity:0.5, depthWrite:false}))
      : new THREE.Points(sgm, new THREE.PointsMaterial({color:C(petals?0xffb3d4:0xffffff), size:petals?0.34:0.28, map:glowTex, transparent:true, depthWrite:false}));
    snow.userData.fall=fall; snow.frustumCulled=false; world.add(snow); }
}
function updateSnow(dt){
  if(!snow) return; const a=snow.geometry.attributes.position, p=a.array, cx=camera.position.x, cz=camera.position.z, f=snow.userData.fall, rain=f==='rain', st=rain?6:3, t=performance.now()/1000;
  for(let i=0;i<p.length;i+=st){
    if(rain){ p[i+1]-=dt*(30+(i%5)*2); p[i]+=dt*3; }
    else if(f==='petals'){ const k=i%11; p[i+1]-=dt*(1.2+k*0.12); p[i]+=dt*(2.2+Math.sin(t*1.3+k)*1.6); p[i+2]+=dt*Math.cos(t*0.9+k)*1.2; }
    else { p[i+1]-=dt*(5+(i%7)); p[i]+=dt*1.5; }
    if(p[i+1]<0) p[i+1]+=35;
    if(p[i]-cx>45) p[i]-=90; else if(p[i]-cx<-45) p[i]+=90; if(p[i+2]-cz>45) p[i+2]-=90; else if(p[i+2]-cz<-45) p[i+2]+=90;
    if(rain){ p[i+3]=p[i]+0.12; p[i+4]=p[i+1]+1.3; p[i+5]=p[i+2]; } }
  a.needsUpdate=true;
}
function puff(x,y,z,color,rise,size){ const s=smoke[smokeI++%smoke.length]; if(!s) return; s.m.position.set(x,y,z); s.life=1; s.rise=rise; s.size=size; s.m.visible=true; s.m.material.color.setS(color); }
function trackPoint(i, lat, out){ i=((i%T.N)+T.N)%T.N; out.x=T.px[i]+T.nx[i]*lat; out.z=T.pz[i]+T.nz[i]*lat; return out; }
function buildShed17Landmarks(def, hgt, freeAt, anim, mat, shadows, batch, put, veg){   // Shed 17 bio-research compound: main hangar, bio-vats, cooling towers, overhead pipe gantries, hazard drums, scrapped shells
  const {N,px,pz,tx,tz,nx,nz}=T, cx=def.shed17[0]*1.25, cz=def.shed17[1]*1.25;
  const wall=new THREE.MeshLambertMaterial({map:getBrickTex(), color:C(0x4c524a)}), iron=mat(0x282d2f), rust=mat(0x4d3024), slate=mat(0x1f2426), dark=mat(0x070a09);
  const hazMat=new THREE.MeshLambertMaterial({map:getShed17HazardTex()}), signMat=new THREE.MeshBasicMaterial({map:getShed17SignTex()});
  const bioMat=new THREE.MeshBasicMaterial({color:C(0x2eff78), transparent:true, opacity:0.62});
  const comp=new THREE.Group(); comp.position.set(cx,hgt(cx,cz),cz); comp.rotation.y=Math.atan2(px[0]-cx,pz[0]-cz); world.add(comp);
  // main hangar
  mesh(new THREE.BoxGeometry(32,5,42), wall, 0,2.5,0, comp);
  mesh(new THREE.BoxGeometry(32.4,8.4,42.4), iron, 0,9.2,0, comp);
  const rg=new THREE.CylinderGeometry(0.01,1,1,4); rg.rotateY(Math.PI/4);
  const roof=mesh(rg, slate, 0,15.8,0, comp); roof.scale.set(24.5,4.8,31);
  for(const z of [-12,0,12]) mesh(new THREE.BoxGeometry(10,0.2,3.4), new THREE.MeshBasicMaterial({color:C(0x48f08a)}), 0,15.1,z, comp);
  mesh(new THREE.BoxGeometry(12.4,9.2,3.2), dark, 0,4.6,20.2, comp);   // recessed bay
  for(const s of [-1,1]){ const d=mesh(new THREE.BoxGeometry(5.6,8.8,0.45), iron, s*6.6,4.4,21.4, comp); mesh(new THREE.BoxGeometry(5.6,0.9,0.5), hazMat, 0,-3.8,0, d); }
  mesh(new THREE.PlaneGeometry(13.5,3.4), signMat, 0,11.4,21.45, comp);
  const bayGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0x44ff84),transparent:true,opacity:0.75,depthWrite:false,fog:false})); bayGlow.position.set(0,4.2,22.2); comp.add(bayGlow);
  const redGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xff2c1a),transparent:true,opacity:0.55,depthWrite:false,fog:false})); redGlow.position.set(-2.5,7.2,21.6); comp.add(redGlow);
  const beacons=[];
  for(const s of [-1,1]){ mesh(new THREE.CylinderGeometry(0.26,0.32,0.7,8), new THREE.MeshBasicMaterial({color:C(0xff3020)}), s*14.6,14.0,20.4, comp);
    const b=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xff3020),transparent:true,opacity:0.8,depthWrite:false,fog:false})); b.position.set(s*14.6,14.4,20.4); comp.add(b); beacons.push(b); }
  // sweeping searchlight on hangar roof
  const sl=new THREE.Group(); sl.position.set(-10,16.2,15); comp.add(sl);
  mesh(new THREE.CylinderGeometry(0.45,0.65,2.2,8), iron, 0,-0.6,0, sl);
  const bg=new THREE.ConeGeometry(5.5,72,14,1,true); bg.translate(0,-36,0); bg.rotateZ(Math.PI/2);
  const beam=new THREE.Mesh(bg, new THREE.MeshBasicMaterial({color:C(0x9affc2), transparent:true, opacity:0.05, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, fog:false}));
  beam.rotation.z=0.06; sl.add(beam);
  // cooling towers & steam plumes
  const puffs=[];
  for(const sx of [-16,16]){
    mesh(new THREE.CylinderGeometry(4.1,6.4,22,14), mat(0x3a403d), sx,11,-32, comp);
    mesh(new THREE.CylinderGeometry(4.4,4.4,1.1,14), M.black, sx,21.8,-32, comp);
    mesh(new THREE.CylinderGeometry(0.55,0.55,14,8), iron, sx,11,-23, comp).rotation.x=Math.PI/2;
    for(let k=0;k<6;k++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0x64806e),transparent:true,depthWrite:false})); world.add(sp); puffs.push({sp, lx:sx, lz:-32, k:(k+Math.random()*0.4)/6}); }
  }
  // bio-fusion specimen vats (compound yard + trackside)
  const vatGlows=[], addVat=(parent,x,y,z,sc=1)=>{
    const v=new THREE.Group(); v.position.set(x,y,z); v.scale.setScalar(sc); parent.add(v);
    mesh(new THREE.CylinderGeometry(1.85,2.05,1.2,12), iron, 0,0.6,0, v);
    mesh(new THREE.CylinderGeometry(1.55,1.55,5.2,14), bioMat, 0,3.8,0, v);
    mesh(new THREE.CylinderGeometry(0.48,0.6,2.8,10), dark, 0,3.9,0, v);
    mesh(new THREE.SphereGeometry(0.56,10,8), dark, 0,5.5,0, v);
    mesh(new THREE.CylinderGeometry(1.9,1.9,0.75,12), iron, 0,6.75,0, v);
    for(let k=0;k<4;k++){ const a=k*Math.PI/2+0.4; mesh(new THREE.CylinderGeometry(0.08,0.08,5.4,6), iron, Math.cos(a)*1.68,3.8,Math.sin(a)*1.68, v); }
    const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0x38ff7a),transparent:true,opacity:0.55,depthWrite:false,fog:false})); gl.position.y=3.9; v.add(gl); vatGlows.push({gl,ph:x+z});
  };
  for(const [vx,vz] of [[-22,15],[22,15],[-22,-3],[22,-3]]) addVat(comp,vx,0,vz,1.1);
  for(const f of [0.18,0.42,0.64,0.88]){
    const i=Math.floor(f*N), sd=f>0.5?-1:1, x=px[i]+nx[i]*sd*(FENCE+8.5), z=pz[i]+nz[i]*sd*(FENCE+8.5);
    if(freeAt(x,z,FENCE+6)) addVat(world,x,hgt(x,z),z,0.9);
  }
  // rusted scrapped shells in the yard
  for(const [hx,hz,ry] of [[-25,28,0.5],[24,25,-0.7]]){
    const h=new THREE.Group(); h.position.set(hx,0,hz); h.rotation.set(0.06,ry,-0.1); comp.add(h);
    mesh(new THREE.BoxGeometry(1.7,0.5,4.4), iron, 0,0.5,0, h);
    mesh(new THREE.CylinderGeometry(0.65,0.65,3.2,10), rust, 0,1.25,0.2, h).rotation.x=Math.PI/2;
    mesh(new THREE.CylinderGeometry(0.24,0.28,0.9,8), rust, 0,2.1,1.1, h);
  }
  shadows(comp);
  // two overhead pipe & hazard gantry arches across the track
  for(const f of [0.28,0.76]){
    const i=Math.floor(f*N), ag=new THREE.Group(); ag.position.set(px[i],0,pz[i]); ag.rotation.y=Math.atan2(tx[i],tz[i]); world.add(ag);
    const span=FENCE*2+3.6;
    for(const sx of [-FENCE-1.3,FENCE+1.3]) mesh(new THREE.BoxGeometry(0.9,9.6,0.9), iron, sx,4.8,0, ag);
    mesh(new THREE.BoxGeometry(span,1.15,0.8), hazMat, 0,8.9,0, ag);
    for(const py of [9.9,10.6]) mesh(new THREE.CylinderGeometry(0.32,0.32,span+2,8), iron, 0,py,0, ag).rotation.z=Math.PI/2;
    for(const sx of [-HW,HW]){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xff3020),transparent:true,opacity:0.85,depthWrite:false,fog:false})); sp.position.set(sx,8.4,0.5); ag.add(sp); beacons.push(sp); }
    shadows(ag);
  }
  // hazard drums around the compound forecourt and cooling towers
  const drumY=batch(new THREE.CylinderGeometry(0.55,0.55,1.4,10), hazMat), drumG=batch(new THREE.CylinderGeometry(0.55,0.55,1.4,10), mat(0x285434));
  const yaw=comp.rotation.y, sy=Math.sin(yaw), cy=Math.cos(yaw);
  for(const [dx,dz,k] of [[-13,24,0],[-11.5,24.8,1],[-13.5,25.6,0],[13,24,1],[14.4,24.6,0],[-19,5,0],[-19.5,6.6,1],[19,5,0],[19.4,3.4,1],[-10,-25,0],[10,-25,1],[11.5,-24.2,0]]){
    put(k?drumG:drumY, cx+dx*cy+dz*sy, 0.7, cz-dx*sy+dz*cy, 1,1,1, yaw+k);
  }
  // precompute world positions for cooling tower steam plumes
  comp.updateMatrixWorld(true);
  for(const p of puffs){ const v=new THREE.Vector3(p.lx,22.2,p.lz).applyMatrix4(comp.matrixWorld); p.wx=v.x; p.wy=v.y; p.wz=v.z; }
  if(typeof attachSkeletonThomas==='function') attachSkeletonThomas(world, anim);
  anim.push((dt,t)=>{
    sl.rotation.y+=dt*0.55;
    const g=13+Math.sin(t*2.4)*1.6+Math.sin(t*13)*0.4; bayGlow.scale.set(g,g,1);
    const rgS=6+Math.sin(t*4.5)*1.5; redGlow.scale.set(rgS,rgS,1);
    beacons.forEach((b,k)=>{ const s=2.4+3.2*(0.5+0.5*Math.sin(t*5.5+k*1.6)); b.scale.set(s,s,1); });
    for(const v of vatGlows){ const s=7.2+Math.sin(t*2.8+v.ph)*0.8; v.gl.scale.set(s,s*1.25,1); }
    for(const p of puffs){ p.k=(p.k+dt*0.1)%1; const k=p.k, sc=4+k*14; p.sp.position.set(p.wx+k*9,p.wy+k*21,p.wz+k*3); p.sp.scale.set(sc,sc,1); p.sp.material.opacity=0.45*Math.min(1,k*6)*(1-k); }
  });
}

