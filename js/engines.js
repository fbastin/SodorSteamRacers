// Sodor Steam Racers · engine models (buildEngine), their animation, and freeing GPU memory
'use strict';
function outline(m, t=0.035){ if(gfx!=='toon') return m; const g=m.geometry; if(!g.boundingBox) g.computeBoundingBox();
  const s=g.boundingBox.getSize(new THREE.Vector3()), c=g.boundingBox.getCenter(new THREE.Vector3());
  if(s.x<1e-4||s.y<1e-4||s.z<1e-4) return m;
  const o=new THREE.Mesh(g,E.ol), sx=(s.x+2*t)/s.x, sy=(s.y+2*t)/s.y, sz=(s.z+2*t)/s.z;
  o.scale.set(sx,sy,sz); o.position.set(c.x*(1-sx),c.y*(1-sy),c.z*(1-sz)); m.add(o); return m; }
function outlineNorm(m, t=0.03){ if(gfx!=='toon') return m; const g=m.geometry.clone(), p=g.attributes.position, nr=g.attributes.normal;
  for(let i=0;i<p.count;i++) p.setXYZ(i,p.getX(i)+nr.getX(i)*t, p.getY(i)+nr.getY(i)*t, p.getZ(i)+nr.getZ(i)*t);
  m.add(new THREE.Mesh(g,E.ol)); return m; }
const WG = {
  tire:new THREE.CylinderGeometry(0.41,0.41,0.18,28),
  flange:new THREE.CylinderGeometry(0.428,0.428,0.03,28),
  spoke:new THREE.BoxGeometry(0.16,0.63,0.05),
  hub:new THREE.CylinderGeometry(0.11,0.11,0.22,14),
  axle:new THREE.CylinderGeometry(0.048,0.048,0.25,10),
  crank:new THREE.CylinderGeometry(0.045,0.045,0.07,10),
};
function makeArchGeo(r, w){
  const k='arch|'+r.toFixed(3)+'|'+w.toFixed(3); if(texCache[k]) return texCache[k];
  const sh=new THREE.Shape(); sh.absarc(0,0,r,0,Math.PI,false); sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false,curveSegments:22});
  g.rotateY(Math.PI/2); g.translate(-w/2,0,0); return texCache[k]=g;
}
function casingPath(P, W, y0, y1, rc){   // front view of a Bulleid air-smoothed casing: flat sides, rounded top corners
  P.moveTo(-W,y0); P.lineTo(W,y0); P.lineTo(W,y1-rc); P.absarc(W-rc,y1-rc,rc,0,Math.PI/2,false);
  P.lineTo(-W+rc,y1); P.absarc(-W+rc,y1-rc,rc,Math.PI/2,Math.PI,false); P.closePath(); return P;
}
function makeCasingGeo(W, y0, y1, rc, depth, wall){   // extruded along +z from 0 to depth; a wall makes it a hollow cowl
  const k='casing|'+[W,y0,y1,rc,depth,wall].map(v=>v.toFixed(3)).join('|'); if(texCache[k]) return texCache[k];
  const sh=casingPath(new THREE.Shape(),W,y0,y1,rc);
  if(wall) sh.holes.push(casingPath(new THREE.Path(),W-wall,y0+wall,y1-wall,rc-wall));
  return texCache[k]=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:10});
}
function makeCasingFrontGeo(W, y0, y1, rc){
  const k='casingF|'+[W,y0,y1,rc].map(v=>v.toFixed(3)).join('|'); if(texCache[k]) return texCache[k];
  return texCache[k]=new THREE.ShapeGeometry(casingPath(new THREE.Shape(),W,y0,y1,rc),10);
}
function makeA4Geo(W, y0, y1, zb, zc, zt){   // LNER Class A4 streamlined wedge casing (Spencer): sleek metallic shell tapering gracefully down to a sloped chisel nose
  const k='a4v2|'+[W,y0,y1,zb,zc,zt].map(v=>v.toFixed(3)).join('|'); if(texCache[k]) return texCache[k];
  const NU=22, NZ=28, pos=[], uv=[], idx=[];
  const ring=[];
  for(let j=0;j<=NZ;j++){
    const f=j/NZ, z=zb+(zt-zb)*f;
    let yTop=y1, hw=W;
    if(z>zc){
      const t=Math.min(1,(z-zc)/(zt-zc));
      yTop = y0 + (y1-y0)*Math.pow(Math.max(0,1-t*t),0.72);
      hw = W*(1 - 0.12*t*t);   // gentle inward aerodynamic taper
    }
    const ry=Math.max(0.04, Math.min(hw, (yTop-y0)*0.72));
    const yMid=Math.max(y0, yTop-ry);
    const pts=[];
    // right skirt bottom -> right shoulder -> arch over top -> left shoulder -> left skirt bottom
    pts.push([hw,y0]);
    for(let i=0;i<=NU;i++){
      const a=Math.PI*(i/NU);   // 0 (right) -> PI (left)
      pts.push([Math.cos(a)*hw, yMid+Math.sin(a)*ry]);
    }
    pts.push([-hw,y0]);
    ring.push({z, pts});
  }
  const per=ring[0].pts.length;
  for(let j=0;j<=NZ;j++){
    const z=ring[j].z, u=(z-zb)/(zt-zb);
    for(let i=0;i<per;i++){
      const px=ring[j].pts[i][0], py=ring[j].pts[i][1];
      pos.push(px, py, z);
      uv.push(u, Math.max(0, Math.min(1, (py-y0)/(y1-y0))));
    }
  }
  for(let j=0;j<NZ;j++) for(let i=0;i<per-1;i++){
    const a=j*per+i, b=a+1, c=a+per, d=c+1;
    idx.push(a,b,d, a,d,c);
  }
  // back cap at zb
  const bCenter=pos.length/3; pos.push(0,(y0+y1)*0.5,zb); uv.push(0,0.5);
  for(let i=0;i<per-1;i++) idx.push(bCenter, i+1, i);
  // front tip cap at zt
  const fBase=NZ*per, fCenter=pos.length/3; pos.push(0,y0+0.03,zt); uv.push(1,0);
  for(let i=0;i<per-1;i++) idx.push(fCenter, fBase+i, fBase+i+1);
  // bottom cap closing the shell cleanly
  for(let j=0;j<NZ;j++){
    const r0=j*per, r1=r0+per-1, r2=(j+1)*per, r3=r2+per-1;
    idx.push(r0,r2,r3, r0,r3,r1);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx); g.computeVertexNormals();
  return texCache[k]=g;
}
function makeCabRoofGeo(w, len, rise=0.22, thick=0.065){   // thin curved overhanging cab roof shell (matches official model series)
  const k='cabRoof|'+[w,len,rise,thick].map(v=>v.toFixed(3)).join('|'); if(texCache[k]) return texCache[k];
  const hw=w/2, N=16, sh=new THREE.Shape();
  for(let i=0;i<=N;i++){ const u=i/N, x=-hw+w*u, y=rise*(1-(x/hw)*(x/hw)); i?sh.lineTo(x,y):sh.moveTo(x,y); }
  for(let i=N;i>=0;i--){ const u=i/N, x=-hw+w*u, y=rise*(1-(x/hw)*(x/hw))-thick; sh.lineTo(x,y); }
  sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:len,bevelEnabled:false,curveSegments:12});
  g.translate(0,0,-len/2); return texCache[k]=g;
}
function makeRampGeo(h, d, w){
  const k='ramp|'+h.toFixed(3)+'|'+d.toFixed(3)+'|'+w.toFixed(3); if(texCache[k]) return texCache[k];
  const sh=new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(d,0); sh.lineTo(d,h); sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false});
  g.rotateY(-Math.PI/2); g.translate(w/2,0,0); return texCache[k]=g;
}
function makeNameplateGeo(r, len, h, sx){   // a curved plate hugging one side (sx = ±1) of a cylinder of radius r, centred at y = z = 0
  const k='np|'+[r,len,h,sx].map(v=>v.toFixed(3)).join('|'); if(texCache[k]) return texCache[k];
  const NU=4, NV=8, arc=h/r, pos=[], uv=[], idx=[];
  for(let j=0;j<=NV;j++){ const v=j/NV, a=(v-0.5)*arc, x=sx*r*Math.cos(a), y=r*Math.sin(a);
    for(let i=0;i<=NU;i++){ const u=i/NU; pos.push(x, y, -sx*(u-0.5)*len); uv.push(u, v); } }
  for(let j=0;j<NV;j++) for(let i=0;i<NU;i++){ const a=j*(NU+1)+i, b=a+NU+1; idx.push(a,a+1,b+1, a,b+1,b); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  g.computeVertexNormals(); return texCache[k]=g;
}
function kanaNosePt(t, a){
  // Seamless Shinkansen bullet profile: t=0 joins the main body (z=0.35), t=1 meets the smooth rounded snout (z=2.25)
  const y0 = 0.42, y1 = 2.08;
  const z = 0.35 + t*1.90;
  const rx = 0.78 * Math.pow(Math.max(0.002, 1 - t*0.82), 0.56);
  const ry = (y1 - y0) * Math.pow(Math.max(0.002, 1 - t*0.92), 0.66);
  const sa = Math.sin(a), ca = Math.cos(a);
  const x = rx * Math.sign(sa) * Math.pow(Math.abs(sa), 0.70);
  const y = y0 + ry * Math.pow(Math.max(0, ca), 0.58);
  return new THREE.Vector3(x, y, z);
}
function kanaNoseNorm(t, a){
  const p0=kanaNosePt(t,a), pt=kanaNosePt(Math.min(1,t+0.01),a).sub(p0), pa=kanaNosePt(t,a+0.01).sub(p0);
  return pt.cross(pa).normalize();
}
function getKanaNoseGeo(){
  if(texCache.kanaNoseGeo) return texCache.kanaNoseGeo;
  const NT=20, NA=28, pos=[], uv=[], idx=[];
  for(let i=0;i<=NT;i++){ const t=i/NT;
    for(let j=0;j<=NA;j++){ const a=-Math.PI/2 + (j/NA)*Math.PI, p=kanaNosePt(t,a);
      pos.push(p.x,p.y,p.z); uv.push(j/NA, 1-t); } }
  const row=NA+1;
  for(let i=0;i<NT;i++) for(let j=0;j<NA;j++){ const a=i*row+j, b=(i+1)*row+j; idx.push(a,b,b+1, a,b+1,a+1); }
  // watertight bottom floor and smooth nose tip cap
  const botStart=pos.length/3;
  for(let i=0;i<=NT;i++){ const t=i/NT, pL=kanaNosePt(t,-Math.PI/2), pR=kanaNosePt(t,Math.PI/2);
    pos.push(pL.x,0.42,pL.z, pR.x,0.42,pR.z); uv.push(0,1-t, 1,1-t);
    if(i<NT){ const q=botStart+i*2; idx.push(q,q+1,q+3, q,q+3,q+2); } }
  const tipC=pos.length/3, pTip=kanaNosePt(1,0); pos.push(0,0.48,pTip.z+0.04); uv.push(0.5,0);
  const lastRow=NT*row;
  for(let j=0;j<NA;j++) idx.push(lastRow+j, tipC, lastRow+j+1);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  g.computeVertexNormals(); return texCache.kanaNoseGeo=g;
}
function getKanaBodyGeo(){
  if(texCache.kanaBodyGeo) return texCache.kanaBodyGeo;
  const NT=2, NA=28, pos=[], uv=[], idx=[], z0=-1.88, z1=0.35;
  for(let i=0;i<=NT;i++){ const t=i/NT, z=z0+(z1-z0)*t;
    for(let j=0;j<=NA;j++){ const a=-Math.PI/2+(j/NA)*Math.PI, p=kanaNosePt(0,a);
      // vertical-height UV so stripes run straight along the sides (never across the roof!)
      const vy = clamp((p.y - 0.42) / (2.08 - 0.42), 0, 1);
      pos.push(p.x,p.y,z); uv.push(t, vy); } }
  const row=NA+1;
  for(let i=0;i<NT;i++) for(let j=0;j<NA;j++){ const a=i*row+j, b=(i+1)*row+j; idx.push(a,b,b+1, a,b+1,a+1); }
  // watertight flat belly
  const b0=pos.length/3, pL=kanaNosePt(0,-Math.PI/2), pR=kanaNosePt(0,Math.PI/2);
  pos.push(pL.x,0.42,z0, pR.x,0.42,z0, pL.x,0.42,z1, pR.x,0.42,z1); uv.push(0,0, 1,0, 0,0, 1,0);
  idx.push(b0,b0+1,b0+3, b0,b0+3,b0+2);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  g.computeVertexNormals(); return texCache.kanaBodyGeo=g;
}
function getKanaBackGeo(){
  if(texCache.kanaBackGeo) return texCache.kanaBackGeo;
  const sh=new THREE.Shape();
  for(let j=0;j<=28;j++){ const a=-Math.PI/2+(j/28)*Math.PI, p=kanaNosePt(0,a); j?sh.lineTo(p.x,p.y):sh.moveTo(p.x,p.y); }
  sh.closePath();
  return texCache.kanaBackGeo=new THREE.ExtrudeGeometry(sh,{depth:0.08,bevelEnabled:true,bevelThickness:0.03,bevelSize:0.015,bevelSegments:2});
}
function getKanaNoseTex(real){
  const k='kanaNoseTex|'+real; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(512,512,(g,w,h)=>{
    const img=g.createImageData(w,h), d=img.data;
    const base = real ? [143,73,207] : [155,84,219];
    const lilac = real ? [193,158,236] : [204,173,245];
    const y0 = 0.42, span = 2.08 - y0;
    for(let py=0;py<h;py++){
      const t = py / (h - 1);   // matches v = 1 - t (top of canvas is t=0 seam)
      for(let px=0;px<w;px++){
        const a = (px / (w - 1) - 0.5) * Math.PI;
        const vy = (kanaNosePt(t, a).y - y0) / span;   // exact vertical height matching getKanaSideTex!
        const skirtH = 0.32 * (1 - 0.12*t);   // gentle downward sweep near snout
        const strLo = 0.365 * (1 - 0.18*t), strMid = 0.415 * (1 - 0.18*t), strHi = 0.48 * (1 - 0.18*t);
        let r=base[0], gr=base[1], b=base[2];
        if(vy < skirtH){ r=lilac[0]; gr=lilac[1]; b=lilac[2]; }
        else if(vy < skirtH + 0.012){ r=110; gr=72; b=150; }
        else if(vy >= strLo && vy < strMid){ r=255; gr=213; b=61; }
        else if(vy >= strMid && vy < strHi){ r=255; gr=255; b=255; }
        else if(t < 0.35){ const s = (1 - t/0.35) * 0.16; r += (255-r)*s; gr += (255-gr)*s; b += (255-b)*s; }
        const i = (py*w + px)*4; d[i]=r; d[i+1]=gr; d[i+2]=b; d[i+3]=255;
      }
    }
    g.putImageData(img,0,0);
    // sleek wraparound purple-tinted Shinkansen windshield above the face
    g.fillStyle='#21113b';
    g.beginPath(); g.moveTo(w*0.20,h*0.03); g.quadraticCurveTo(w*0.5,h*0.005,w*0.80,h*0.03);
    g.lineTo(w*0.84,h*0.20); g.quadraticCurveTo(w*0.5,h*0.26,w*0.16,h*0.20); g.closePath(); g.fill();
    g.fillStyle='rgba(190,160,255,0.22)';
    g.beginPath(); g.moveTo(w*0.26,h*0.055); g.quadraticCurveTo(w*0.5,h*0.035,w*0.68,h*0.06);
    g.lineTo(w*0.58,h*0.13); g.quadraticCurveTo(w*0.42,h*0.11,w*0.24,h*0.13); g.closePath(); g.fill();
    g.strokeStyle='#ccadf5'; g.lineWidth=4; g.stroke();
  });
}
function makeKanaFacePatch(offset){
  const k='kanaPatch|'+offset.toFixed(4); if(texCache[k]) return texCache[k];
  const g=new THREE.PlaneGeometry(1,1,12,12), p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)*2, v=p.getY(i)*2;
    const t=0.50 - v*0.21, a=u*0.68;   // taller patch lower on the steeper front nose so face reads round from straight-on & 3/4
    const pt=kanaNosePt(t,a), nr=kanaNoseNorm(t,a);
    p.setXYZ(i, pt.x+nr.x*offset, pt.y+nr.y*offset, pt.z+nr.z*offset);
  }
  g.computeVertexNormals(); return texCache[k]=g;
}
function getKanaIrisTex(){   // glossy anime-style violet gradient iris for Kana
  if(texCache.kanaIris) return texCache.kanaIris;
  return texCache.kanaIris=canvasTex(128,128,(g,w,h)=>{
    const cx=w/2, cy=h/2, r=w*0.48;
    const gr=g.createRadialGradient(cx,cy*0.85,r*0.15,cx,cy,r);
    gr.addColorStop(0,'#2c1060'); gr.addColorStop(0.45,'#5e26c4'); gr.addColorStop(0.82,'#9b5cf2'); gr.addColorStop(1,'#3a1475');
    g.fillStyle=gr; g.beginPath(); g.arc(cx,cy,r,0,7); g.fill();
    // glowing lower lavender crescent
    g.fillStyle='rgba(220,185,255,0.58)'; g.beginPath(); g.ellipse(cx,cy+r*0.42,r*0.52,r*0.24,0,0,7); g.fill();
    // crisp dark pupil
    g.fillStyle='#130824'; g.beginPath(); g.arc(cx,cy-r*0.04,r*0.48,0,7); g.fill();
    // double anime catchlights
    g.fillStyle='#ffffff'; g.beginPath(); g.ellipse(cx-r*0.28,cy-r*0.30,r*0.22,r*0.24,-0.3,0,7); g.fill();
    g.beginPath(); g.arc(cx+r*0.26,cy+r*0.18,r*0.10,0,7); g.fill();
    // clean outer dark rim
    g.strokeStyle='#1d0b36'; g.lineWidth=6; g.beginPath(); g.arc(cx,cy,r-3,0,7); g.stroke();
  });
}
/* Engine spec fields: L = extra length of boiler/frame, tender = tender length (0 = tank engine), drv = driving wheel positions,
   drvR = their radius, lead / trail = small carrying wheels, tanks = side tanks (tankLen: short ones, from the cab forward), saddle = saddle tank,
   pannier = pannier tanks, bigSplash = single-driver splasher, gwr = Great Western fittings and lining,
   nameplate = curved red-and-gold plate on both sides of the smokebox (or the saddle tank), cabText = lettering on the cab/bunker sides. */
function buildEngine(c){
  const g = new THREE.Group(), b = new THREE.Group(), n = new THREE.Group(); g.add(b); b.add(n);
  const steam = c.type==='steam', L = c.L||0, tl = c.tender||0, rl = gfx==='real';
  const body = toon(nat(c.color)), line = toon(nat(c.line||0xe53935)), trimMat = toon(nat(c.trim||c.line||0xe53935));
  const wCol = c.wheelCol!=null ? toon(nat(c.wheelCol)) : (steam ? body : E.grey);
  const rimCol = c.wheelRim!=null ? toon(nat(c.wheelRim)) : wCol;
  const numMat = c.num ? new THREE.MeshBasicMaterial({map:numTex(c.num, c.numOut||'#b3261e', c.numFill), transparent:true}) : null;
  const cachedGeo = (k, mk) => engGeoCache[k] || (engGeoCache[k] = mk());
  const num = (x,y,z,ry,s) => { if(!numMat) return; const m=mesh(cachedGeo('pl|'+s+'|'+s,()=>new THREE.PlaneGeometry(s,s)),numMat,x,y,z,n); m.rotation.y=ry; m.userData.noShadow=true; };
  const box = (w,h,d,mat,x,y,z,ol=true) => { const m=mesh(cachedGeo('bx|'+w+'|'+h+'|'+d,()=>new THREE.BoxGeometry(w,h,d)),mat,x,y,z,n); return ol?outline(m):m; };
  const edgeMat = c.lineEdge!=null ? toon(nat(c.lineEdge)) : null;
  const darkMat = c.dark!=null ? toon(nat(c.dark)) : E.black;   // footplate, cab roof and chimney
  const giltOr = m => c.gilt ? E.brass : m;   // Lady's gold smokebox, buffers, coupling rods and lamps
  const stripe = (x,y,len,z,mat=line) => {   // a lining band along a side (x = its outer face), edged in c.lineEdge when there is one
    box(0.02,0.05,len,mat,x,y,z,false);
    if(edgeMat) box(0.016,0.085,len,edgeMat,x-Math.sign(x)*0.003,y,z,false);
  };
  const panel = (x,y0,y1,z0,z1) => {   // a lined panel, Great Western style, on a side whose outer face is at x: a band round its edges
    for(const y of [y0,y1]) stripe(x,y,z1-z0+0.05,(z0+z1)/2);
    for(const z of [z0,z1]){ box(0.02,y1-y0+0.05,0.05,line,x,(y0+y1)/2,z,false); if(edgeMat) box(0.016,y1-y0+0.085,0.085,edgeMat,x-Math.sign(x)*0.003,(y0+y1)/2,z,false); }
  };
  const cyl = (r1,r2,l,mat,x,y,z,alongZ,ol=true) => { const m=mesh(cachedGeo('cy|'+r1+'|'+r2+'|'+l,()=>new THREE.CylinderGeometry(r1,r2,l,28)),mat,x,y,z,n); if(alongZ) m.rotation.x=Math.PI/2; return ol?outline(m):m; };
  const ball = (r,mat,x,y,z,ol=true) => { const m=mesh(cachedGeo('sp|'+r,()=>new THREE.SphereGeometry(r,18,14)),mat,x,y,z,n); return ol?outline(m):m; };
  const win = (w,h,x,y,z,ry,mat=E.glass) => { const m=mesh(cachedGeo('pl|'+w+'|'+h,()=>new THREE.PlaneGeometry(w,h)),mat,x,y,z,n); m.rotation.y=ry; m.userData.noShadow=true; };
  const disc = (r,x,y,z,ry,trim) => {
    if(trim){ const fr=mesh(new THREE.RingGeometry(r,r+0.045,22),trim,x,y,z+Math.cos(ry)*0.002,n); fr.rotation.y=ry; fr.userData.noShadow=true; }
    const m=mesh(new THREE.CircleGeometry(r,20),E.glass,x,y,z,n); m.rotation.y=ry; m.userData.noShadow=true;
  };
  const pupils = [], wheels = [], rods = [], extras = [];
  let faceAt = null;   // where the face is, so the front lamps can stand clear of it

  const faceMatFor = (tex, isOver) => {
    const opts = { color:0xffffff, map:tex, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:rl?0.46:0.58 };
    if(isOver){ opts.transparent=true; opts.depthWrite=false; } else { opts.alphaTest=0.45; }
    return rl ? new THREE.MeshLambertMaterial(opts) : new THREE.MeshToonMaterial(Object.assign(opts,{gradientMap:gradMap}));
  };

  const faceCGI = (R,y,z,bezel) => {
    const fp = getFacePair(c.name, true, true), sp = fp.sp, rel = getFaceRelief(c.name);
    const fg = new THREE.Group(); fg.position.set(0,y,z); n.add(fg); faceAt = {y, z, R, rel};
    const skin = new THREE.MeshStandardMaterial({map:fp.tex, alphaTest:0.45, roughness:0.6, metalness:0, emissive:0xffffff, emissiveMap:fp.tex, emissiveIntensity:0.07});
    mesh(rel.geo, skin, 0,0,0, fg).scale.setScalar(R);
    const eyeTex = getEyeTex(sp.iris);
    const eyeMat = engMatCache['eye|'+sp.iris] || (engMatCache['eye|'+sp.iris] = new THREE.MeshPhysicalMaterial({map:eyeTex, roughness:0.3, metalness:0, clearcoat:1, clearcoatRoughness:0.06, emissive:0xffffff, emissiveMap:eyeTex, emissiveIntensity:0.14}));
    const lidMat = up => { const lk = 'lid|'+(sp.tone||'')+'|'+(up?1:0); return engMatCache[lk] || (engMatCache[lk] = new THREE.MeshStandardMaterial({map:getLidTex(sp.tone||'', up), roughness:0.6, side:THREE.DoubleSide})); };
    const lidU = lidMat(true), lidL = lidMat(false), lashMat = engMatCache.lash || (engMatCache.lash = new THREE.MeshBasicMaterial({color:C(0x1e2028)}));
    for(const e of rel.eyes){
      const side = e.side, re = Math.max(e.rx, e.ry), e2 = side<0 ? fp.eyeL : fp.eyeR;
      const eg = new THREE.Group(); eg.position.set(e.x*R, e.y*R, (rel.h(e.x,e.y)-0.3*re)*R); eg.scale.set(e.rx*R, e.ry*R, re*R); fg.add(eg);   // one unit = the eye's radius
      pupils.push({m:mesh(EYE_GEO, eyeMat, 0,0,0, eg), rot:true, d:0.38});
      mesh(new THREE.SphereGeometry(0.1,10,8), E.shine, -0.32, 0.34, 0.92, eg).userData.noShadow=true;   // the catchlight stays put while the eye turns
      // eyelids: shells cut where the flat face draws its lid lines, at the same tilt
      const t = side*sp.lidTilt, lid = (ys, ye) => { const hr=(e2.y-(side<0?ys[1]:ys[0]))/fp.ry, hl=(e2.y-(side<0?ys[0]:ys[1]))/fp.ry; return [(hr+hl)/2, Math.atan((hr-hl)/2)]; };
      const top = e2.y - fp.ry + fp.ry*2*sp.topLid, bot = e2.y + fp.ry - fp.ry*2*sp.botLid;
      const [cu, au] = lid([top-t, top+t]), [cb, ab] = lid([bot+t*0.4, bot-t*0.4]);
      const thU = Math.acos(clamp(Math.min(cu,0.88)/1.06,-0.95,0.99)), thB = Math.acos(clamp(Math.max(cb,-0.92)/1.06,-0.99,0.95));
      const upper = mesh(new THREE.SphereGeometry(1.06,28,10,0,Math.PI,0,thU), lidU, 0,0,0, eg); upper.rotation.z = au;
      const lower = mesh(new THREE.SphereGeometry(1.06,28,6,0,Math.PI,thB,Math.PI-thB), lidL, 0,0,0, eg); lower.rotation.z = ab;
      if(sp.lashes==='wing'){   // sleek cat-eye outer eyeliner flick (Kana AEG)
        const ph = Math.PI/2 + side*1.22, st = Math.sin(thU), pt = new THREE.Vector3(-1.06*Math.cos(ph)*st, 1.06*Math.cos(thU), 1.06*Math.sin(ph)*st);
        const d = new THREE.Vector3(side*0.92, 0.42, 0.14).normalize(), len = 0.56;
        const l = mesh(new THREE.CylinderGeometry(0.018, 0.085, len, 6), lashMat, 0,0,0, upper); l.position.copy(pt).addScaledVector(d,len*0.44); l.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d);
      } else if(sp.lashes!=='none') for(let k=0;k<(sp.lashes==='long'?3:2);k++){   // lashes at the outer end of the upper lid
        const ph = Math.PI/2 + side*(1.2-k*0.26), st = Math.sin(thU), pt = new THREE.Vector3(-1.06*Math.cos(ph)*st, 1.06*Math.cos(thU), 1.06*Math.sin(ph)*st);
        const len = sp.lashes==='long' ? 0.5 : 0.34, d = pt.clone().normalize().add(new THREE.Vector3(side*0.8,0.9,0.1)).normalize();
        const l = mesh(new THREE.CylinderGeometry(0.03,0.07,len,5), lashMat, 0,0,0, upper); l.position.copy(pt).addScaledVector(d,len/2); l.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d);
      }
    }
    const ny = 1 - sp.nose.y/64, nMat = new THREE.MeshStandardMaterial({color:C(fp.noseCol), roughness:0.55, emissive:C(fp.noseCol), emissiveIntensity:0.1});
    const nose = mesh(new THREE.SphereGeometry(R,16,12), nMat, 0, ny*R, rel.h(0,ny)*R, fg);
    nose.scale.set(sp.nose.rx, sp.nose.ry, sp.nose.rz); if(sp.nose.tipY) nose.rotation.x = -sp.nose.tipY*6;
    if(rel.mouth.open){   // teeth along the band the painted face draws, just inside the lips, and a tongue on the floor of the mouth below them; deep in the face, neither needs a shadow
      const [w, hh, y0] = rel.mouth.open, U = v => v/64-1, V = v => 1-v/64, q = (a,c,b,t) => (1-t)*(1-t)*a + 2*(1-t)*t*c + t*t*b, pos = [], idx = [], N = 16;
      for(let i=0;i<=N;i++){ const t = i/N;
        for(const [px,py] of [[q(64-w*0.76,64,64+w*0.76,t), q(y0+2.5,y0+6.2,y0+2.5,t)], [q(64-w*0.64,64,64+w*0.64,t), q(y0+7.5,y0+11,y0+7.5,t)]]){
          const ux = U(px), uy = V(py); pos.push(ux*R, uy*R, (rel.h(ux,uy,false)-0.035)*R); } }
      for(let i=0;i<N;i++){ const a = i*2; idx.push(a,a+1,a+2, a+1,a+3,a+2); }
      const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); tg.setIndex(idx); tg.computeVertexNormals();
      const teethMat = engMatCache.teeth || (engMatCache.teeth = new THREE.MeshStandardMaterial({color:C(0xf1efe8), roughness:0.35, emissive:C(0xf1efe8), emissiveIntensity:0.08}));
      mesh(tg, teethMat, 0,0,0, fg).userData.noShadow = true;
      const tongueMat = engMatCache.tongue || (engMatCache.tongue = new THREE.MeshStandardMaterial({color:C(0xcf6a76), roughness:0.5}));
      const ty = V(y0+hh*0.4), tongue = mesh(cachedGeo('sp|1|18|12',()=>new THREE.SphereGeometry(1,18,12)), tongueMat, 0, ty*R, (rel.h(0,ty,false)-0.095)*R, fg);   // the mouth's lowest point is y0+hh/2
      tongue.scale.set(w*0.4/64*R, hh*0.16/64*R, 0.05*R); tongue.userData.noShadow = true;
    }
    if(bezel && sp.shape==='round') mesh(new THREE.TorusGeometry(R*1.01, 0.035, 8, 36), E.black, 0,0,-0.01, fg).userData.noShadow=true;
    else if(bezel && sp.shape==='square'){
      const fw = R*2.02, bt = 0.075, fMat = c.tram ? toon(nat(0x7a4f28)) : E.black;
      for(const sy of [-1,1]) mesh(new THREE.BoxGeometry(fw+bt, bt, 0.07), fMat, 0, sy*fw/2, 0, fg);
      for(const sx of [-1,1]) mesh(new THREE.BoxGeometry(bt, fw, 0.07), fMat, sx*fw/2, 0, 0, fg);
    }
  };
  const face = (R,y,z,bezel=true) => {
    if(rl && (FACE_SPEC[c.name]||FACE_SPEC.Thomas).shape!=='bullet') return faceCGI(R,y,z,bezel);
    faceAt = {y, z, R, rel:null};
    const fp = getFacePair(c.name, rl), sp = fp.sp;
    const fg = new THREE.Group(); fg.position.set(0,y,z); n.add(fg);
    // base face + white eye sclera
    const mBase = mesh(new THREE.PlaneGeometry(R*2, R*2), faceMatFor(fp.base, false), 0,0,0, fg);
    mBase.renderOrder=0; mBase.userData.noShadow=true;
    // Layer 2: animated iris + pupil + catchlight (moves horizontally behind Layer 3 eyelid overlay)
    const irisMat = new THREE.MeshBasicMaterial({color:new THREE.Color(sp.iris).convertSRGBToLinear(), depthWrite:false});
    const to3 = (cx,cy) => [((cx/128)-0.5)*2*R, (0.5-(cy/128))*2*R];
    const ir = (fp.ry/128)*2*R*0.64, pr = ir*0.58;
    const maxTravel = Math.max(0.015, ((fp.rx/128)*2*R - ir)*0.68);
    for(const e of [fp.eyeL, fp.eyeR]){
      const [ex,ey] = to3(e.x, e.y);
      const p = mesh(new THREE.CircleGeometry(ir, 20), irisMat, ex, ey, 0.004, fg); p.renderOrder=1; p.userData.noShadow=true;
      const pu = mesh(new THREE.CircleGeometry(pr, 16), E.pupil, 0,0,0.003, p); pu.renderOrder=2; pu.userData.noShadow=true;
      const sh1 = mesh(new THREE.CircleGeometry(ir*0.28, 10), E.shine, -ir*0.26, ir*0.28, 0.005, p); sh1.renderOrder=3; sh1.userData.noShadow=true;
      const sh2 = mesh(new THREE.CircleGeometry(ir*0.13, 8), E.shine, ir*0.24, -ir*0.22, 0.005, p); sh2.renderOrder=3; sh2.userData.noShadow=true;
      pupils.push({m:p, x0:ex, d:maxTravel});
    }
    // Layer 3: eyelid mask, lashes, eyebrows, mouth & outer rim
    const mOver = mesh(new THREE.PlaneGeometry(R*2, R*2), faceMatFor(fp.over, true), 0,0,0.011, fg);
    mOver.renderOrder=4; mOver.userData.noShadow=true;
    // Layer 4: 3D sculpted nose
    const [nx,ny] = to3(64, sp.nose.y);
    const nMat = rl
      ? new THREE.MeshLambertMaterial({color:C(fp.noseCol), emissive:C(fp.noseCol), emissiveIntensity:0.46})
      : new THREE.MeshToonMaterial({color:C(fp.noseCol), emissive:C(fp.noseCol), emissiveIntensity:0.58, gradientMap:gradMap});
    const nose = mesh(new THREE.SphereGeometry(R, 14, 12), nMat, nx, ny, 0.01, fg);
    nose.scale.set(sp.nose.rx, sp.nose.ry, sp.nose.rz);
    if(sp.nose.tipY) nose.rotation.x = -sp.nose.tipY*6;
    if(!rl) outline(nose, 0.012);
    // Optional sculpted bezel frame around square/round face
    if(bezel && sp.shape==='round'){
      const rRing = mesh(new THREE.TorusGeometry(R*1.01, 0.035, 8, 36), E.black, 0,0,-0.01, fg);
      rRing.userData.noShadow=true;
    } else if(bezel && sp.shape==='square'){
      const fw = R*2.02, fh = R*2.02, bt = 0.075, fMat = c.tram ? toon(nat(0x7a4f28)) : E.black;
      for(const sy of [-1,1]) mesh(new THREE.BoxGeometry(fw+bt, bt, 0.07), fMat, 0, sy*fw/2, 0, fg);
      for(const sx of [-1,1]) mesh(new THREE.BoxGeometry(bt, fh, 0.07), fMat, sx*fw/2, 0, 0, fg);
    }
  };

  const beam = (z,s,col=E.red) => {
    box(1.66,0.40,0.14,col,0,0.66,z);
    for(const x of [-0.52,0.52]){
      cyl(0.11,0.13,0.06,E.black,x,0.66,z+s*0.09,true,false);
      cyl(0.065,0.065,0.20,E.black,x,0.66,z+s*0.16,true,false);
      const bh=cyl(0.17,0.17,0.06,giltOr(E.iron),x,0.66,z+s*0.28,true);
      const bf=cyl(0.15,0.15,0.015,giltOr(E.steel),x,0.66,z+s*0.308,true,false);
      if(c.ovalBuffers){ bh.scale.set(1.32,1,0.78); bf.scale.set(1.32,1,0.78); }
    }
    // central coupling hook & hanging steel link
    box(0.06,0.14,0.14,E.iron,0,0.64,z+s*0.13,false);
    const lk=mesh(cachedGeo('tk|0.055|0.016',()=>new THREE.TorusGeometry(0.055,0.016,6,14)),E.steel,0,0.56,z+s*0.18,n); lk.scale.set(0.75,1.25,1); lk.userData.noShadow=true;
  };

  const frontLamp = (x,y,z) => {   // a front lamp on the buffer beam, moved forward onto a lamp iron when it would stand in the face
    if(faceAt){ const {R:fr, y:fy, z:fz, rel} = faceAt; let top = -Infinity;
      for(const px of [x-0.09,x,x+0.09]) for(const py of [y,y+0.15,y+0.3]){ const ux=px/fr, uy=(py-fy)/fr;
        if((rel&&rel.square ? Math.max(Math.abs(ux),Math.abs(uy)) : Math.hypot(ux,uy)) < 1.06) top = Math.max(top, fz + (rel ? Math.max(0, rel.h(ux,uy))*fr : 0)); }
      const zz = Math.max(z, top+0.11);
      if(zz > z+1e-3){ box(0.07,0.04,zz-z+0.1,E.black,x,y+0.03,(zz+z)/2-0.05,false); z = zz; }
    }
    lamp(x,y,z);
  };
  const lamp = (x,y,z) => {   // classic BR/Sodor railway oil headlamp: slim enamel housing, bezel ring, stepped cap & wire handle
    const l=new THREE.Group(); l.position.set(x,y,z); n.add(l);
    mesh(cachedGeo('bx|0.15|0.19|0.14',()=>new THREE.BoxGeometry(0.15,0.19,0.14)), giltOr(M.wood), 0,0.095,0, l);
    mesh(cachedGeo('cy|0.052|0.072|0.05|10',()=>new THREE.CylinderGeometry(0.052,0.072,0.05,10)), giltOr(E.brass), 0,0.21,0, l);
    mesh(cachedGeo('cy|0.062|0.062|0.02|10',()=>new THREE.CylinderGeometry(0.062,0.062,0.02,10)), giltOr(E.iron), 0,0.238,0, l);
    const hd=mesh(cachedGeo('hd|0.036|0.008',()=>new THREE.TorusGeometry(0.036,0.008,5,10,Math.PI)), E.iron, 0,0.245,0, l); hd.rotation.y=Math.PI/2; hd.userData.noShadow=true;
    const bz=mesh(cachedGeo('tk|0.056|0.011',()=>new THREE.TorusGeometry(0.056,0.011,6,14)), giltOr(E.iron), 0,0.098,0.072, l); bz.userData.noShadow=true;
    const lens=mesh(cachedGeo('ci|0.052|12',()=>new THREE.CircleGeometry(0.052,12)), E.lamp, 0,0.098,0.074, l); lens.userData.noShadow=true;
  };

  const wheel = (x,z,r,mat) => {
    const w=new THREE.Group(); w.position.set(x,r,z); w.scale.set(1,r/0.42,r/0.42); n.add(w);
    const sx = Math.sign(x);
    const t=mesh(WG.tire,E.iron,0,0,0,w); t.rotation.z=Math.PI/2; outline(t);
    const fl=mesh(WG.flange,E.iron,-sx*0.08,0,0,w); fl.rotation.z=Math.PI/2;
    for(let i=0;i<4;i++){ const sp=mesh(WG.spoke,mat,sx*0.015,0,0,w); sp.rotation.x=i*Math.PI/4; }
    mesh(WG.hub,mat,sx*0.02,0,0,w).rotation.z=Math.PI/2;
    mesh(WG.axle,E.brass,0,0,0,w).rotation.z=Math.PI/2;
    w.userData.k=0.42/r; wheels.push(w);
  };

  const coal = (z0,z1,y) => {
    box(1.18,0.16,Math.abs(z1-z0)+0.22,E.coal,0,y-0.06,(z0+z1)/2,false);
    for(let i=0;i<11;i++){ const cl=mesh(new THREE.DodecahedronGeometry(0.19+0.04*(i%3)), E.coal, -0.44+(i%4)*0.29, y+0.04*(i%2), z0+(z1-z0)*(i/10), n); cl.rotation.set(i,i*2,i*3); }
  };

  const bR = c.boilerR || 0.61;
  let funnelZ = 0, smokeY = 2.6, frontEdge = 1.9+L;

  if(steam){
    // frame & dipped running plate (Thomas's famous dipped footplate & stepped express footplates)
    const dipF = c.dipFront ? 1.05+L : 99, dipB = c.dipBack ? -1.42 : -99;
    const zStart = c.dipBack ? -1.42 : -1.62, zEnd = c.dipFront ? 1.08+L : 1.60+L;
    box(1.56,0.24,3.1+L,E.black,0,0.62,L/2); // main chassis spine
    box(1.64,0.12,zEnd-zStart,darkMat,0,0.78,(zStart+zEnd)/2); // raised running plate
    box(1.68,0.065,zEnd-zStart+0.04,c.gwr?E.black:line,0,0.82,(zStart+zEnd)/2,false);
    if(c.gwr) for(const sx of [-1,1]) stripe(sx*0.825,0.78,zEnd-zStart-0.1,(zStart+zEnd)/2);   // Great Western: a black running plate, lined along its edge
    if(c.dipFront){
      const ramp=mesh(makeRampGeo(0.14,0.22,1.64),darkMat,0,0.66,1.30+L,n); ramp.rotation.y=Math.PI; outline(ramp);
      const rLine=mesh(makeRampGeo(0.06,0.22,1.68),line,0,0.74,1.30+L,n); rLine.rotation.y=Math.PI; rLine.userData.noShadow=true;
      box(1.64,0.14,0.34,darkMat,0,0.66,1.45+L);
      box(1.68,0.06,0.36,line,0,0.74,1.45+L,false);
    }
    if(c.dipBack){
      box(1.64,0.14,0.22,darkMat,0,0.66,-1.52);
      box(1.68,0.06,0.24,line,0,0.74,-1.52,false);
    }
    if(!c.a4) beam(1.6+L,1); if(!tl) beam(-1.62,-1);
    if(c.cowcatcher){
      for(let i=-3;i<=3;i++){ const bar=mesh(new THREE.BoxGeometry(0.05,0.32,0.05),E.iron,i*0.21,0.38,1.76+L,n); bar.rotation.x=-0.52; }
      box(1.52,0.07,0.1,E.iron,0,0.24,1.84+L,false);
    }
    if(c.cyl) for(const sx of [-1,1]){
      const cx=sx*0.68, cz=1.18+L;
      box(0.32,0.36,0.52,E.black,cx,0.52,cz);
      cyl(0.16,0.16,0.54,body,cx+sx*0.04,0.50,cz,true);
      box(0.05,0.05,0.55,E.steel,cx+sx*0.10,0.44,cz-0.52,false);
    }

    // boiler, firebox, smokebox & saddle
    funnelZ = 1.38+L; smokeY = 2.8;
    const by = c.bigSplash ? 1.48 : 1.42;
    if(c.a4){
      // LNER Class A4 streamlined wedge (Spencer): metallic steel blue-silver shell, glossy black smokebox hood, curved silver buffer fenders, upper handrails & flush raked face
      const W=0.73, y0=0.82, y1=2.22, zb=-0.46, zc=0.25+L, zt=1.81+L;
      const a4Tex=getSpencerCasingTex(rl);
      const a4Mat=rl ? new THREE.MeshPhysicalMaterial({map:a4Tex, roughness:0.26, metalness:0.32, clearcoat:0.82, clearcoatRoughness:0.16, envMapIntensity:0.62})
                     : new THREE.MeshToonMaterial({map:a4Tex, gradientMap:gradMap});
      const shell=mesh(makeA4Geo(W,y0,y1,zb,zc,zt),a4Mat,0,0,0,n); outline(shell,0.028);
      // sleek silver side running-plate ledge + subtle curved silver front buffer fenders (no boxy red front beam!)
      for(const sx of [-1,1]){
        box(0.11,0.075,zt-zb-0.46,body,sx*(W+0.045),0.83,(zb+zt-0.46)/2);
        // curved metallic silver buffer fender arching cleanly over the corner
        const fnd=cyl(0.24,0.24,0.44,body,sx*0.52,0.68,zt-0.14,false); fnd.rotation.z=Math.PI/2; fnd.scale.set(1.0,0.95,1.25);
        box(0.44,0.28,0.24,body,sx*0.52,0.62,zt-0.10);
        // slim vertical silver lamp iron with disc base seated solidly on top of each fender
        cyl(0.055,0.06,0.02,E.steel,sx*0.54,0.89,zt+0.02,false,false);
        cyl(0.016,0.016,0.22,E.steel,sx*0.54,0.99,zt+0.02,false,false);
        // heavy metallic silver front buffer + square housing
        box(0.18,0.18,0.08,body,sx*0.52,0.66,zt+0.07);
        cyl(0.062,0.062,0.18,E.steel,sx*0.52,0.66,zt+0.15,true,false);
        cyl(0.165,0.165,0.05,E.steel,sx*0.52,0.66,zt+0.24,true);
      }
      // sleek glossy black center apron valence curving between both silver buffer fenders + coupling hook & hose
      box(0.74,0.38,0.28,E.black,0,0.63,zt-0.08);
      box(0.05,0.16,0.12,E.iron,0,0.58,zt+0.12,false);
      const hk=mesh(cachedGeo('tk|0.055|0.016',()=>new THREE.TorusGeometry(0.055,0.016,6,14)),E.black,0,0.48,zt+0.14,n); hk.scale.set(0.75,1.25,1); hk.userData.noShadow=true;
      // continuous smooth silver handrail running along each flank and curving neatly down onto the glossy black nose beside the face
      for(const sx of [-1,1]){
        const hrGeo=cachedGeo('spHR|'+sx, ()=>{
          const curve=new THREE.CatmullRomCurve3([
            new THREE.Vector3(sx*(W+0.028), 1.78, -0.34),
            new THREE.Vector3(sx*(W+0.028), 1.78, 0.56+L*0.5),
            new THREE.Vector3(sx*(W+0.02),  1.78, 1.06+L),
            new THREE.Vector3(sx*0.68,      1.72, 1.24+L),
            new THREE.Vector3(sx*0.59,      1.52, 1.38+L),
          ]);
          return new THREE.TubeGeometry(curve, 18, 0.018, 6, false);
        });
        mesh(hrGeo, E.steel, 0,0,0, n).userData.noShadow=true;
        for(const [kx,ky,kz] of [[W+0.01,1.78,-0.30],[W+0.01,1.78,0.40+L*0.4],[W+0.01,1.78,1.04+L],[0.59,1.52,1.38+L]]) ball(0.028,E.steel,sx*kx,ky,kz,false);
      }
      // high-mounted red-and-gold SPENCER nameplates right beneath the upper silver handrails
      const nt=getNameplateTex('SPENCER',rl);
      const nm=rl ? new THREE.MeshPhysicalMaterial({map:nt, roughness:0.36, metalness:0.25, clearcoat:0.8, clearcoatRoughness:0.2, envMapIntensity:0.6})
                  : new THREE.MeshToonMaterial({map:nt, gradientMap:gradMap});
      for(const sx of [-1,1]){ const pm=mesh(new THREE.PlaneGeometry(0.72,0.20),nm,sx*(W+0.015),1.58,0.22+L*0.48,n); pm.rotation.y=sx*Math.PI/2; pm.userData.noShadow=true; }
      // flush raked rounded-square Spencer face sitting 100% cleanly on the glossy black nose wedge
      const fz=1.62+L, fy=1.46, tilt=-0.46;
      const fg=new THREE.Group(); fg.position.set(0,fy,fz); fg.rotation.x=tilt; n.add(fg);
      mesh(makeCasingGeo(0.45, -0.50, 0.50, 0.17, 0.58, 0), E.black, 0, 0, -0.59, fg);
      const before=n.children.length;
      face(0.45, 0, rl?0.004:0.016, false);
      const added=n.children.slice(before);
      for(const ch of added){ ch.scale.set(0.95, 1.07, 1.0); fg.add(ch); }
      if(faceAt){ faceAt.y=fy; faceAt.z=fz; }
      // tall sleek oval black A4 double chimney + brass chime whistle tucked right in front of the chimney base
      funnelZ = 0.46+L; smokeY = y1+0.26;
      const ch=cyl(0.16,0.21,0.26,E.black,0,y1+0.08,funnelZ); ch.scale.set(0.80,1,1.58);
      cyl(0.036,0.044,0.14,E.brass,0,y1+0.08,funnelZ+0.30,false,false);
      ball(0.040,E.brass,0,y1+0.16,funnelZ+0.30,false);
      frontEdge = zt+0.25;
    } else if(c.casing){
      // Bulleid air-smoothed casing (Rebecca): one flat-sided shell from the cab forward, ending in a hollow cowl round the smokebox door
      const W=0.75, y0=0.85, y1=2.2, rc=0.42, zb=-0.43, zf=1.40+L, cowl=0.22, wall=0.07;
      outline(mesh(makeCasingGeo(W,y0,y1,rc,zf-zb,0),body,0,0,zb,n));
      outline(mesh(makeCasingGeo(W,y0,y1,rc,cowl,wall),body,0,0,zf,n));
      mesh(makeCasingFrontGeo(W-wall,y0+wall,y1-wall,rc-wall),E.black,0,0,zf+0.008,n).userData.noShadow=true;
      face(0.57, 1.52, zf+0.02);
      for(const sx of [-1,1]){
        for(const y of [0.95,1.65]) stripe(sx*(W+0.008),y,zf+cowl-zb-0.12,(zb+zf+cowl)/2);
        // subtle Bulleid stainless-steel upper handrail running cleanly along each casing side
        cyl(0.015,0.015,zf-zb-0.18,E.steel,sx*(W+0.022),1.82,(zb+zf)/2,true,false);
        for(const kz of [zb+0.25, (zb+zf)/2, zf-0.25]) ball(0.024,E.steel,sx*(W+0.008),1.82,kz,false);
      }
      // a short flared chimney just showing above the casing, and the whistle in front of the cab
      funnelZ = 1.05+L; smokeY = y1+0.16;
      cyl(0.24,0.22,0.05,E.black,0,y1+0.01,funnelZ,false,false);
      cyl(0.21,0.19,0.14,E.black,0,y1+0.08,funnelZ);
      cyl(0.04,0.04,0.2,E.brass,0.24,y1+0.06,-0.2,false,false);
    } else {
      cyl(bR,bR,1.72+L,body,0,by,0.38+L/2,true);
      if(c.firebox){
        box(bR*1.92,bR*1.2,0.65,body,0,by+bR*0.32,-0.22);
        cyl(bR*1.01,bR*1.01,0.65,body,0,by,-0.22,true,false);
      }
      if(!c.saddle){
        const bandCol = c.trim ? trimMat : line;
        for(const z of [0.05, 0.55+L*0.5, 0.98+L]){
          if(edgeMat && !c.gwr) cyl(bR+0.012,bR+0.012,0.085,edgeMat,0,by,z,true,false);
          cyl(bR+0.015,bR+0.015,0.05,bandCol,0,by,z,true,false);
        }
      }
      // smokebox + saddle beneath
      box(0.94,0.42,0.42,E.black,0,0.96,1.42+L);
      cyl(bR+0.04,bR+0.04,0.46,giltOr(E.black),0,by,1.44+L,true);
      if(c.nameplate && !c.saddle && !c.smokeDefl){
        const nt = getNameplateTex(c.nameplate, rl);
        const nm = rl ? new THREE.MeshPhysicalMaterial({map:nt, roughness:0.36, metalness:0.25, clearcoat:0.8, clearcoatRoughness:0.2, envMapIntensity:0.6})
                      : new THREE.MeshToonMaterial({map:nt, gradientMap:gradMap});
        for(const sx of [-1,1]) mesh(makeNameplateGeo(bR+0.052, 0.42, 0.145, sx), nm, 0, by, 1.44+L, n).userData.noShadow=true;
      }
      face(bR-0.02, by, 1.675+L);
      if(c.glasses){   // Whiff: crisp black-rimmed round spectacles perched over his eyes
        const gz = 1.675 + L + (rl ? (bR-0.02)*0.29 : 0.045), gy = by + (bR-0.02)*0.20, gx = (bR-0.02)*0.34, gr = (bR-0.02)*0.27;
        for(const sx of [-1,1]){
          const rm = mesh(new THREE.TorusGeometry(gr, 0.024, 8, 22), E.black, sx*gx, gy, gz, n); rm.userData.noShadow=true;
          const arm = box(0.022, 0.022, 0.20, E.black, sx*(gx+gr+0.02), gy, gz-0.10, false); arm.userData.noShadow=true;
        }
        box(gx*0.58, 0.026, 0.026, E.black, 0, gy+0.02, gz, false);
      }
      if(rl && !c.saddle) for(const x of [-bR*0.82, bR*0.82]){
        cyl(0.02,0.02,1.5+L,E.steel,x,by+bR*0.55,0.38+L/2,true,false);
        for(const kz of [-0.22+L*0.1, 0.38+L*0.5, 0.98+L*0.9]) ball(0.032,E.brass,x*0.96,by+bR*0.55,kz,false);
      }

      // chimney, flared base skirt & cap
      const chH = c.saddle ? 0.78 : (c.bigSplash ? 0.74 : c.tallChimney ? 0.76 : c.gwr ? 0.68 : 0.62);
      const chY = by + bR + chH*0.42;
      cyl(c.saddle?0.19:0.22, c.saddle?0.23:0.27, 0.08, darkMat, 0, by+bR+0.02, funnelZ, false, false);
      cyl(c.saddle?0.16:c.tallChimney?0.185:0.20, 0.145, chH, darkMat, 0, chY, funnelZ);
      if(c.giesl){   // Peter Sam: distinctive narrow flat-oval Giesl ejector chimney
        const gi=cyl(0.14,0.16,0.44,E.black,0,chY+0.08,funnelZ); gi.scale.set(0.68,1,1.62);
        cyl(0.16,0.14,0.06,E.iron,0,chY+0.30,funnelZ,false,false).scale.set(0.68,1,1.62);
      }
      if(c.gwr) cyl(0.235, 0.20, 0.2, E.copper, 0, chY+chH*0.5-0.02, funnelZ, false, false);   // the Great Western copper cap
      else if(!c.giesl) cyl(c.tallChimney?0.26:0.24, 0.18, c.tallChimney?0.13:0.11, (c.dome||c.tallChimney)?E.brass:E.black, 0, chY+chH*0.5, funnelZ, false, false);
      if(c.saddle) smokeY = 3.0; else smokeY = chY + chH*0.55;

      // dome, safety valve & whistle(s)
      ball(0.26, c.dome?E.brass:body, 0, c.saddle?by+0.78:by+bR-0.02, 0.45+L/2);
      if(c.crane){   // Harvey: iconic boiler-mounted breakdown crane jib, turntable & gravity-hung steel hook (swung clear of chimney)
        const cg=new THREE.Group(); cg.position.set(0, by+bR+0.02, 0.05); cg.rotation.y=0.40; n.add(cg);
        const cz=new THREE.CylinderGeometry(0.26,0.30,0.22,16); mesh(cz,body,0,0.11,0,cg);
        const boom=new THREE.Group(); boom.position.set(0,0.24,0); boom.rotation.x=-0.46; cg.add(boom);
        const jib=mesh(new THREE.BoxGeometry(0.16,0.12,1.24),body,0,0.06,0.50,boom); outline(jib,0.02);
        const str=mesh(new THREE.BoxGeometry(0.18,0.04,1.10),toon(nat(0xf2c84b)),0,0.13,0.50,boom); str.userData.noShadow=true;
        const pul=mesh(new THREE.CylinderGeometry(0.11,0.11,0.09,14),E.iron,0,0.06,1.14,boom); pul.rotation.z=Math.PI/2;
        const hang=new THREE.Group(); hang.position.set(0,0.06,1.14); hang.rotation.x=0.46; boom.add(hang);
        const cab=mesh(new THREE.BoxGeometry(0.025,0.38,0.025),E.steel,0,-0.20,0,hang); cab.userData.noShadow=true;
        const hk=mesh(new THREE.TorusGeometry(0.06,0.018,6,12),E.iron,0,-0.42,0,hang); hk.userData.noShadow=true;
        const cw=mesh(new THREE.BoxGeometry(0.32,0.22,0.26),E.iron,0,0.28,-0.22,cg); outline(cw,0.02);
        extras.push(t=>{
          cg.rotation.y = 0.40 + Math.sin(t*0.9)*0.14;
          const bx = -0.46 + Math.sin(t*1.4)*0.045;
          boom.rotation.x = bx;
          hang.rotation.x = -bx + Math.sin(t*2.2)*0.09;
          hang.rotation.z = Math.cos(t*1.7)*0.08;
        });
      }
      if(c.gwr){ cyl(0.085,0.15,0.42,E.brass,0,by+bR+0.12,-0.18,false); cyl(0.105,0.105,0.04,E.brass,0,by+bR+0.34,-0.18,false,false); }   // the tall brass safety-valve bonnet
      else if(c.safetyV) cyl(0.11,0.13,0.32,E.brass,0,c.saddle?2.21:by+bR+0.08,c.saddle?-0.10:-0.18,false,false);
      if(c.tripleWhistle){
        for(const [wx,wh] of [[-0.18,0.36],[0,0.46],[0.18,0.36]]) cyl(0.042,0.042,wh,E.brass,wx,by+bR+wh*0.36,-0.32,false,false);
      } else {
        cyl(0.04,0.04,0.34,E.brass,0.24,c.saddle?2.24:by+bR+0.12,-0.28,false,false);
      }
      if(L>0.6) for(const x of [-0.5,0.5]) box(0.12,0.42,0.75,E.black,x*1.45,0.98,1.25+L);
      if(c.smokeDefl){   // Hiro: gold-rimmed smoke deflectors flanking the smokebox
        const dTrim = toon(nat(c.trim||0xd4a42c));
        const nt = c.nameplate ? getNameplateTex(c.nameplate, rl) : null;
        const nm = nt ? (rl ? new THREE.MeshPhysicalMaterial({map:nt, roughness:0.36, metalness:0.25, clearcoat:0.8, clearcoatRoughness:0.2, envMapIntensity:0.6}) : new THREE.MeshToonMaterial({map:nt, gradientMap:gradMap})) : null;
        for(const sx of [-1,1]){
          box(0.05,0.88,1.02,E.black,sx*(bR+0.24),by+0.12,1.12+L);
          box(0.06,0.045,1.04,dTrim,sx*(bR+0.24),by+0.57,1.12+L,false);
          box(0.06,0.90,0.045,dTrim,sx*(bR+0.24),by+0.12,1.64+L,false);
          if(nm){ const pm=mesh(new THREE.PlaneGeometry(0.68,0.22),nm,sx*(bR+0.27),by+0.14,1.12+L,n); pm.rotation.y=sx*Math.PI/2; pm.userData.noShadow=true; }
        }
      }
    }

    // authentic headlamp placement per engine (A4 places its own streamlined headlamp)
    if(c.a4){}
    else if(c.lampPos==='top'){
      box(0.24,0.22,0.24,E.black,0,by+bR+0.14,1.58+L);
      const l=mesh(new THREE.CircleGeometry(0.10,14),E.lamp,0,by+bR+0.14,1.705+L,n); l.userData.noShadow=true;
    } else if(c.lampPos==='twin'){
      frontLamp(-0.42, 0.86, 1.61+L); frontLamp(0.42, 0.86, 1.61+L);
    } else if(c.lampPos==='footR'){
      frontLamp(-0.42, 0.86, 1.61+L);
    } else {
      frontLamp(0, 0.76, 1.72+L);
    }

    // cab (open Stirling Single cab for Emily, enclosed cab with cutaway arch for others)
    const winTrim = toon(nat(c.trim || 0xf0c420));
    if(c.openCab){
      box(1.48,1.40,0.12,body,0,1.56,-0.46); // front cab spectacle sheet
      for(const sx of [-1,1]){
        box(0.12,0.62,0.98,body,sx*0.69,1.16,-0.98); // low curved side wall
        box(0.04,0.06,0.98,E.brass,sx*0.72,1.48,-0.98,false); // brass cab beading
        box(0.10,0.82,0.12,body,sx*0.69,1.82,-1.40); // rear cab corner pillar
      }
      box(1.48,0.52,0.12,body,0,1.10,-1.40);
      const roof=mesh(makeCabRoofGeo(1.72,1.28,0.22,0.065),darkMat,0,2.27,-0.95,n); outline(roof);
      disc(0.16,0.40,1.94,-0.39,0,E.brass); disc(0.16,-0.40,1.94,-0.39,0,E.brass);
    } else {
      box(1.5,1.45,1.05,body,0,1.6,-0.95);
      const roof=mesh(makeCabRoofGeo(1.74,tl?1.52:1.28,0.23,0.065),darkMat,0,2.30,tl?-1.05:-0.95,n); outline(roof);
      for(const sx of [-1,1]){
        const wx = sx*0.755;
        win(0.56,0.52,wx,1.96,-0.95,sx*Math.PI/2, winTrim);
        win(0.48,0.44,wx+sx*0.004,1.96,-0.95,sx*Math.PI/2, E.glass);
      }
      disc(0.16,0.42,1.98,-0.42,0,E.brass); disc(0.16,-0.42,1.98,-0.42,0,E.brass);
      disc(0.17,0.38,1.98,-1.48,Math.PI,E.brass); disc(0.17,-0.38,1.98,-1.48,Math.PI,E.brass);
      if(!tl){ box(1.4,0.9,0.44,body,0,1.25,-1.65); coal(-1.74,-1.56,1.76); num(0,1.25,-1.876,Math.PI,0.62); }
    }

    // side tanks / saddle tank / cab numbers
    if(c.tanks){
      const tLen=c.tankLen||1.62+L*0.62, tz=c.tankLen?-0.43+tLen/2:0.4+L/2;
      for(const x of [-0.66,0.66]){
        const sx=Math.sign(x);
        box(0.36,0.86,tLen,body,x,1.27,tz);
        if(c.pattern==='nia'){
          const pm = new THREE.MeshBasicMaterial({map:getNiaTankTex(rl)});
          const pan = mesh(new THREE.PlaneGeometry(tLen-0.06, 0.80), pm, x+sx*0.184, 1.27, tz, n);
          pan.rotation.y = sx*Math.PI/2; pan.userData.noShadow=true;
        } else if(c.pattern==='lady'){   // a lit decal, so the tank keeps its own paint under the gold lining and name
          const t = getLadyTankTex();
          const lm = rl ? new THREE.MeshPhysicalMaterial({map:t, transparent:true, roughness:0.32, metalness:0.45, clearcoat:0.9, clearcoatRoughness:0.18, envMapIntensity:0.7})
                        : new THREE.MeshToonMaterial({map:t, transparent:true, gradientMap:gradMap});
          const pan = mesh(new THREE.PlaneGeometry(tLen-0.06, 0.80), lm, x+sx*0.184, 1.27, tz, n);
          pan.rotation.y = sx*Math.PI/2; pan.userData.noShadow=true;
        } else if(c.gwr){
          panel(x+sx*0.185,0.95,1.59,tz-tLen/2+0.1,tz+tLen/2-0.1);
        } else {
          for(const y of [0.92,1.62]) box(0.02,0.05,tLen-0.1,line,x+sx*0.185,y,tz,false);
        }
      }
      if(c.pattern==='nia'){ num(0.758,1.38,-0.95,Math.PI/2,0.54); num(-0.758,1.38,-0.95,-Math.PI/2,0.54); }
      else { num(0.848,1.27,tz,Math.PI/2,0.6); num(-0.848,1.27,tz,-Math.PI/2,0.6); }
    } else if(c.pannier){
      // Great Western pannier tanks: hung on the boiler sides with rounded tops, clear of the running plate, so the boiler shows beneath them
      const z0=-0.43, z1=1.16+L, pz=(z0+z1)/2, pLen=z1-z0;
      for(const sx of [-1,1]){
        box(0.40,0.58,pLen,body,sx*0.54,1.47,pz);
        const top=cyl(0.2,0.2,pLen,body,sx*0.54,1.76,pz,true); top.scale.set(1,1,0.45);
        panel(sx*0.748,1.25,1.69,z0+0.1,z1-0.1);
      }
      num(0.75,1.47,pz,Math.PI/2,0.5); num(-0.75,1.47,pz,-Math.PI/2,0.5);
    } else if(c.saddle){
      cyl(0.73,0.73,1.02,body,0,1.44,0.22,true);
      for(const z of [-0.25,0.69]) cyl(0.745,0.745,0.06,line,0,1.44,z,true,false);
      if(c.nameplate){
        const nt = getNameplateTex(c.nameplate, rl);
        const nm = rl ? new THREE.MeshPhysicalMaterial({map:nt, roughness:0.36, metalness:0.25, clearcoat:0.8, clearcoatRoughness:0.2, envMapIntensity:0.6})
                      : new THREE.MeshToonMaterial({map:nt, gradientMap:gradMap});
        for(const sx of [-1,1]) mesh(makeNameplateGeo(0.742, 0.62, 0.24, sx), nm, 0, 1.44, 0.22, n).userData.noShadow=true;
      }
      if(c.cabText){
        const ct = getCabTextTex(c.cabText, c.line, rl);
        const cm = new THREE.MeshBasicMaterial({map:ct, transparent:true});
        for(const sx of [-1,1]){ const m=mesh(new THREE.PlaneGeometry(0.72,0.27),cm,sx*0.758,1.34,-0.95,n); m.rotation.y=sx*Math.PI/2; m.userData.noShadow=true; }
        const rb=mesh(new THREE.PlaneGeometry(0.84,0.32),cm,0,1.25,-1.876,n); rb.rotation.y=Math.PI; rb.userData.noShadow=true;
      } else {
        // #6 goes on Percy's cab/bunker sides, not the saddle tank!
        num(0.758,1.34,-1.08,Math.PI/2,0.54); num(-0.758,1.34,-1.08,-Math.PI/2,0.54);
      }
    } else if(!tl){
      num(0.758,1.38,-0.95,Math.PI/2,0.5); num(-0.758,1.38,-0.95,-Math.PI/2,0.5);
    } else {
      for(const x of [-0.758,0.758]) for(const y of (c.casing||c.a4)?[0.96,1.65]:[1.2]) stripe(x,y,0.9,-0.95);
    }
  } else if(c.shunter){
    // Diesel: BR Class 08 stepped shunter silhouette (narrower lower bonnet + taller rear cab + square recessed face)
    box(1.58,0.26,3.35,E.black,0,0.64,0.05);
    box(1.62,0.06,3.39,E.black,0,0.78,0.05,false);
    beam(1.74,1,E.red); beam(-1.64,-1,E.red);
    // warning hazard aprons at front & rear
    const hzMat = rl ? new THREE.MeshLambertMaterial({map:getHazardTex()}) : new THREE.MeshBasicMaterial({map:getHazardTex()});
    const hzF = mesh(new THREE.PlaneGeometry(1.48,0.24),hzMat,0,0.66,1.815,n); hzF.userData.noShadow=true;
    const hzB = mesh(new THREE.PlaneGeometry(1.48,0.24),hzMat,0,0.66,-1.715,n); hzB.rotation.y=Math.PI; hzB.userData.noShadow=true;
    // taller rear cab
    box(1.50,1.58,1.10,body,0,1.57,-1.02);
    const roof=mesh(makeCabRoofGeo(1.70,1.22,0.20,0.06),toon(c.roof),0,2.35,-1.02,n); outline(roof);
    for(const sx of [-1,1]) win(0.62,0.48,sx*0.756,1.95,-1.02,sx*Math.PI/2);
    for(const x of [-0.36,0.36]){ win(0.42,0.34,x,2.08,-0.465,0); win(0.42,0.38,x,1.95,-1.575,Math.PI); }
    // lower narrower front engine bonnet (hood)
    box(1.26,1.04,2.14,body,0,1.30,0.58);
    const hoodTop=cyl(0.63,0.63,2.08,body,0,1.82,0.56,true,false); hoodTop.scale.set(1,1,0.22);
    const sTex = c.sideCol ? getSaltySideTex(rl) : getDieselSideTex(rl);
    const dSideMat = rl ? new THREE.MeshLambertMaterial({map:sTex}) : new THREE.MeshBasicMaterial({map:sTex});
    for(const sx of [-1,1]){ const p=mesh(new THREE.PlaneGeometry(2.04,0.96),dSideMat,sx*0.635,1.30,0.58,n); p.rotation.y=sx*Math.PI/2; p.userData.noShadow=true; }
    if(c.cabText){ const ct=textTex(c.cabText, 256, 96, 'bold 58px Georgia, "Times New Roman", serif', '#f2c84b', '#181920', 8, 50, 1, texCache, 'cabText|'+c.cabText+'|gold|'+rl), cm=new THREE.MeshBasicMaterial({map:ct, transparent:true});
      for(const sx of [-1,1]){ const m=mesh(new THREE.PlaneGeometry(0.84,0.31),cm,sx*0.758,1.34,-1.02,n); m.rotation.y=sx*Math.PI/2; m.userData.noShadow=true; } }
    // exhaust stack & top radiator vent
    cyl(0.08,0.09,0.32,E.iron,0,2.08,-0.25,false,false);
    box(0.7,0.08,0.65,E.grey,0,1.94,1.12,false);
    // front square face set into bonnet + radiator slats below chin
    face(0.45, 1.46, 1.665, true);
    box(0.96,0.20,0.03,E.black,0,0.88,1.655,false);
    for(let i=-4;i<=4;i++) box(0.035,0.18,0.04,E.grey,i*0.10,0.88,1.67,false);
    // shunter front handrails & lower marker lamps
    for(const sx of [-1,1]){
      box(0.045,0.56,0.045,E.steel,sx*0.68,1.05,1.65,false);
      box(0.045,0.045,1.85,E.steel,sx*0.68,1.32,0.72,false);
      cyl(0.095,0.095,0.04,E.iron,sx*0.55,0.94,1.665,true,false);
      const ml=mesh(new THREE.CircleGeometry(0.068,12),E.lamp,sx*0.55,0.94,1.688,n); ml.userData.noShadow=true;
    }
    funnelZ = -0.25; smokeY = 2.3; frontEdge = 1.95;
  } else if(c.qtram){
    // Mavis: BR Class 04 quarry diesel tram with hazard aprons, sideplates, cowcatchers, taller cab & F.Q.C. lettering
    const skirtMat = toon(nat(0x32343d));
    box(1.58,0.24,3.18,E.black,0,0.64,0.02);
    box(1.62,0.06,3.22,E.black,0,0.78,0.02,false);
    beam(1.66,1,E.red); beam(-1.60,-1,E.red);
    // bold black-and-yellow wasp hazard stripes on front & rear bufferbeams
    const hzMat = rl ? new THREE.MeshLambertMaterial({map:getHazardTex()}) : new THREE.MeshBasicMaterial({map:getHazardTex()});
    const hzF = mesh(new THREE.PlaneGeometry(1.52,0.28),hzMat,0,0.66,1.735,n); hzF.userData.noShadow=true;
    const hzB = mesh(new THREE.PlaneGeometry(1.52,0.28),hzMat,0,0.66,-1.675,n); hzB.rotation.y=Math.PI; hzB.userData.noShadow=true;
    // dark tram wheel sideplates + thin yellow edge stripe + slatted front/rear cowcatchers
    for(const sx of [-1,1]){
      box(0.08,0.44,2.94,skirtMat,sx*0.80,0.44,0.02);
      box(0.02,0.045,2.92,toon(nat(0xf5c418)),sx*0.842,0.62,0.02,false);
    }
    for(const s of [-1,1]){
      const cz = s>0 ? 1.56 : -1.50;
      const cw = mesh(makeRampGeo(0.36,0.26,1.52),E.iron,0,0.14,cz,n);
      if(s>0){ cw.rotation.y=Math.PI; cw.position.z=cz+0.26; } else { cw.position.z=cz-0.26; }
      for(let i=-4;i<=4;i++){ const bar=mesh(new THREE.BoxGeometry(0.045,0.38,0.04),E.black,i*0.16,0.31,s>0?1.70:-1.64,n); bar.rotation.x=-s*0.58; }
    }
    // taller rear cab with curved roof, windows & F.Q.C. lettering
    box(1.52,1.54,1.12,body,0,1.55,-0.96);
    const roof=mesh(makeCabRoofGeo(1.72,1.28,0.21,0.06),toon(c.roof),0,2.32,-0.96,n); outline(roof);
    const yTrim = toon(nat(0xf5c418));
    for(const sx of [-1,1]){
      win(0.66,0.52,sx*0.764,1.94,-0.96,sx*Math.PI/2,yTrim);
      win(0.58,0.44,sx*0.768,1.94,-0.96,sx*Math.PI/2,E.glass);
    }
    for(const x of [-0.38,0.38]){ win(0.42,0.36,x,2.06,-0.395,0); win(0.42,0.40,x,1.94,-1.525,Math.PI); }
    const fqcMat = new THREE.MeshBasicMaterial({map:getMavisCabTex(rl), transparent:true});
    for(const sx of [-1,1]){ const m=mesh(new THREE.PlaneGeometry(0.76,0.28),fqcMat,sx*0.768,1.34,-0.96,n); m.rotation.y=sx*Math.PI/2; m.userData.noShadow=true; }
    const fqcB=mesh(new THREE.PlaneGeometry(0.78,0.29),fqcMat,0,1.30,-1.526,n); fqcB.rotation.y=Math.PI; fqcB.userData.noShadow=true;
    // lower rear hazard strip across the cab apron
    const hzR = mesh(new THREE.PlaneGeometry(1.42,0.18),hzMat,0,0.96,-1.528,n); hzR.rotation.y=Math.PI; hzR.userData.noShadow=true;
    // lower engine hood (bonnet) with MAVIS nameplates, exhaust stack & radiator grille
    box(1.30,1.06,2.02,body,0,1.31,0.56);
    const hoodTop=cyl(0.65,0.65,1.94,body,0,1.84,0.54,true,false); hoodTop.scale.set(1,1,0.22);
    const mSideMat = rl ? new THREE.MeshLambertMaterial({map:getMavisSideTex(true)}) : new THREE.MeshBasicMaterial({map:getMavisSideTex(false)});
    for(const sx of [-1,1]){ const p=mesh(new THREE.PlaneGeometry(1.94,0.96),mSideMat,sx*0.655,1.31,0.56,n); p.rotation.y=sx*Math.PI/2; p.userData.noShadow=true; }
    cyl(0.08,0.09,0.34,E.iron,0,2.08,-0.18,false,false);
    box(0.68,0.08,0.60,E.grey,0,1.98,1.08,false);
    // square recessed face + front wasp stripe below chin
    face(0.45, 1.46, 1.585, true);
    const hzChin = mesh(new THREE.PlaneGeometry(1.22,0.16),hzMat,0,0.90,1.578,n); hzChin.userData.noShadow=true;
    for(const sx of [-1,1]){
      box(0.04,0.92,0.04,E.brass,sx*0.70,1.26,1.56,false);
      box(0.04,0.04,1.88,E.brass,sx*0.70,1.72,0.64,false);
      cyl(0.095,0.095,0.04,E.iron,sx*0.56,0.98,1.585,true,false);
      const ml=mesh(new THREE.CircleGeometry(0.068,12),E.lamp,sx*0.56,0.98,1.608,n); ml.userData.noShadow=true;
    }
    funnelZ = -0.18; smokeY = 2.32; frontEdge = 1.92;
  } else if(c.tram){
    // Toby: wooden steam tram with square face, front & rear cowcatchers, grey sideplates, brass bell
    funnelZ = 0.85; smokeY = 2.8; frontEdge = 1.95;
    box(1.54,1.36,2.92,body,0,1.48,0);
    const roof=mesh(makeCabRoofGeo(1.78,3.28,0.22,0.065),toon(c.roof),0,2.16,0,n); outline(roof);
    const tSideMat = rl ? new THREE.MeshLambertMaterial({map:getTobySideTex(c.num,true)}) : new THREE.MeshBasicMaterial({map:getTobySideTex(c.num,false)});
    for(const sx of [-1,1]){
      const pan=mesh(new THREE.PlaneGeometry(2.84,1.32),tSideMat,sx*0.774,1.48,0,n); pan.rotation.y=sx*Math.PI/2; pan.userData.noShadow=true;
      for(const z of [-0.82,0,0.82]) win(0.56,0.44,sx*0.778,1.82,z,sx*Math.PI/2);
    }
    // front & rear end windows + square recessed face
    for(const x of [-0.52,0.52]){ win(0.32,0.44,x,1.86,1.466,0); win(0.32,0.44,x,1.86,-1.466,Math.PI); }
    win(0.42,0.44,0,1.86,-1.466,Math.PI); num(0,1.12,-1.466,Math.PI,0.52);
    face(0.46, 1.32, 1.48, true);
    // grey wheel sideplates + brown chassis skirt + front/back red beams & slatted cowcatchers
    box(1.58,0.22,3.04,E.red,0,0.68,0);
    for(const sx of [-1,1]) box(0.08,0.48,2.94,E.grey,sx*0.80,0.42,0);
    for(const s of [-1,1]){
      box(1.56,0.16,0.16,E.red,0,0.68,s*1.54);
      const cw=mesh(makeRampGeo(0.44,0.34,1.52),E.grey,0,0.14,s*1.46,n);
      if(s>0){ cw.rotation.y=Math.PI; cw.position.z=1.80; } else { cw.position.z=-1.80; }
      for(let i=-4;i<=4;i++){ const bar=mesh(new THREE.BoxGeometry(0.045,0.48,0.04),E.black,i*0.16,0.36,s*1.64,n); bar.rotation.x=-s*0.58; }
    }
    // short tram chimney, prominent brass bell in bracket on roof, front roof headlamp
    cyl(0.11,0.13,0.42,E.black,0,2.54,0.85);
    // open U-frame bracket flanking Toby's brass bell so it hangs cleanly without clipping
    for(const sz of [-0.17,0.17]) box(0.05,0.26,0.04,E.black,0,2.48,0.22+sz,false);
    box(0.05,0.04,0.38,E.black,0,2.62,0.22,false);
    cyl(0.09,0.15,0.20,E.brass,0,2.49,0.22,false,false);
    box(0.22,0.24,0.18,E.black,0,2.16,1.54);
    const tl=mesh(new THREE.CircleGeometry(0.075,12),E.lamp,0,2.16,1.635,n); tl.userData.noShadow=true;
  } else if(c.nose){
    // Kana (All Engines Go): low-slung tapering purple Shinkansen bullet train with diagonal yellow/cream/grey speed livery, swept-forward lilac apron, flush dark windshield & streamlined raked round face
    funnelZ = -0.35; smokeY = 2.24; frontEdge = 2.16;
    const purpleMat = body, lilacMat = toon(nat(0xb994ea)), yelMat = toon(nat(0xf2c428));
    const zb = -1.96, zf = 1.48, yBot = 0.62;
    const kProf = t => {
      const z = zb + (zf - zb) * t;
      // crisp sleek Shinkansen side silhouette: single straight gentle slope from tail (-1.96) up to crest (+0.38), then rounded dome nose down to face (+1.48)
      let yTop;
      if(t <= 0.68){
        yTop = 1.48 + (2.06 - 1.48) * (t / 0.68);
      } else {
        const u = (t - 0.68) / 0.32;
        yTop = 2.06 - 0.36 * (u * u);
      }
      const hw = t<0.68 ? 0.74 : 0.74 - 0.18*Math.pow((t-0.68)/0.32, 1.35);
      return {z, yTop, hw};
    };
    const kRingPt = (p, s) => {   // s in [-1..1]: -1 left bottom, 0 top crest, +1 right bottom
      const a = Math.abs(s);
      if(a >= 0.56){
        const v = (1 - a) / 0.44;   // 0 bottom -> 1 shoulder
        return [Math.sign(s)*p.hw, yBot + (p.yTop - yBot)*0.56*v, p.z];
      }
      const ang = (a / 0.56) * (Math.PI/2);   // 0 crest -> PI/2 shoulder
      const x = Math.sign(s)*Math.sin(ang)*p.hw;
      const y = yBot + (p.yTop - yBot)*(0.56 + 0.44*Math.cos(ang));
      return [x, y, p.z];
    };
    const bodyGeo = cachedGeo('kanaBody3', ()=>{
      const NZ=26, NS=24, pos=[], uv=[], idx=[];
      for(let j=0;j<=NZ;j++){
        const t=j/NZ, p=kProf(t);
        for(let i=0;i<=NS;i++){
          const s=-1+2*(i/NS), pt=kRingPt(p,s);
          pos.push(pt[0],pt[1],pt[2]);
          const v = Math.max(0, Math.min(1, (pt[1]-yBot)/(p.yTop-yBot)));
          uv.push(t, v);
        }
      }
      const row=NS+1;
      for(let j=0;j<NZ;j++) for(let i=0;i<NS;i++){
        const a=j*row+i, b=a+1, c2=a+row, d=c2+1;
        idx.push(a,c2,d, a,d,b);
      }
      // flat rear cap closing the tail cleanly
      const bC=pos.length/3, p0=kProf(0); pos.push(0,(yBot+p0.yTop)*0.5,zb); uv.push(0,0.5);
      for(let i=0;i<NS;i++) idx.push(bC,i,i+1);
      // front cap tucked neatly behind the round face
      const fBase=NZ*row, fC=pos.length/3, p1=kProf(1); pos.push(0,(yBot+p1.yTop)*0.5,zf); uv.push(1,0.95);
      for(let i=0;i<NS;i++) idx.push(fC,fBase+i+1,fBase+i);
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(idx); g.computeVertexNormals(); return g;
    });
    const kTex = getKanaSideTex(rl);
    const kBodyMat = rl ? new THREE.MeshPhysicalMaterial({map:kTex, roughness:0.24, metalness:0.06, clearcoat:1.0, clearcoatRoughness:0.10, envMapIntensity:0.85})
                        : new THREE.MeshToonMaterial({map:kTex, gradientMap:gradMap});
    const kSh = mesh(bodyGeo, kBodyMat, 0,0,0, n); outline(kSh, 0.028);
    // flush glossy dark-indigo forehead windshield curving down the nose slope from crest to face bezel
    const visorGeo = cachedGeo('kanaVisor5', ()=>{
      const NZ=12, NS=14, t0=0.66, t1=0.99, sMax=0.40, pos=[], idx=[];
      for(let j=0;j<=NZ;j++){
        const t=t0+(t1-t0)*(j/NZ), p=kProf(t);
        for(let i=0;i<=NS;i++){
          const s=-sMax+2*sMax*(i/NS), pt=kRingPt(p,s);
          pos.push(pt[0]*1.015, pt[1]+0.012, pt[2]+0.014);
        }
      }
      const row=NS+1;
      for(let j=0;j<NZ;j++) for(let i=0;i<NS;i++){
        const a=j*row+i, b=a+1, c2=a+row, d=c2+1;
        idx.push(a,c2,d, a,d,b);
      }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g;
    });
    mesh(visorGeo, E.kanaGlass, 0,0,0, n).userData.noShadow=true;
    // sleek swept-forward lilac lower apron / cowcatcher fairing + continuous lilac side skirt (higher above bogies so yellow wheels show clearly!)
    const skirtGeo = cachedGeo('kanaSkirt3', ()=>{
      const b=new THREE.BoxGeometry(1.52, 0.23, 3.26); b.translate(0, 0.525, -0.15);
      return b;
    });
    const sk = mesh(skirtGeo, lilacMat, 0,0,0, n); outline(sk, 0.022);
    // dropped center louver skirt panel tucked cleanly between the front and rear bogies (matches Kana_AEG.png)
    const midSk = mesh(cachedGeo('kanaMidSk',()=>new THREE.BoxGeometry(1.52, 0.20, 0.88)), lilacMat, 0, 0.34, -0.12, n); outline(midSk, 0.02);
    for(const sx of [-1,1]) for(let li=0;li<3;li++){
      box(0.02, 0.028, 0.66, purpleMat, sx*0.766, 0.30+li*0.052, -0.12, false);
    }
    // rounded swept-forward front apron wedge beneath her chin
    const apronGeo = cachedGeo('kanaApron2', ()=>{
      const NA=16, pos=[], idx=[];
      for(let i=0;i<=NA;i++){
        const a=-Math.PI/2 + (i/NA)*Math.PI, sa=Math.sin(a), ca=Math.cos(a);
        const xT = sa*0.755, zT = 1.44 + ca*0.36;
        const xB = sa*0.775, zB = 1.50 + ca*0.50;
        pos.push(xT, 0.64, zT, xB, 0.25, zB);
      }
      for(let i=0;i<NA;i++){
        const q=i*2; idx.push(q,q+1,q+3, q,q+3,q+2);
      }
      // top flat deck under bezel & bottom cap
      const tC=pos.length/3; pos.push(0,0.64,1.44);
      for(let i=0;i<NA;i++) idx.push(tC,i*2,(i+1)*2);
      const bC=pos.length/3; pos.push(0,0.25,1.44);
      for(let i=0;i<NA;i++) idx.push(bC,(i+1)*2+1,i*2+1);
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g;
    });
    const ap = mesh(apronGeo, lilacMat, 0,0,0, n); outline(ap, 0.024);
    // twin sleek recessed oval yellow headlights clearly visible on the sloped front corners of the lilac apron
    for(const sx of [-1,1]){
      const hlRec = mesh(new THREE.SphereGeometry(0.115, 12, 10), purpleMat, sx*0.46, 0.44, 1.81, n); hlRec.scale.set(1.15, 0.68, 0.34); hlRec.rotation.set(-0.34, sx*0.58, 0);
      const hl = mesh(new THREE.SphereGeometry(0.082, 12, 10), E.lamp, sx*0.475, 0.44, 1.845, n); hl.scale.set(1.0, 0.58, 0.24); hl.rotation.set(-0.34, sx*0.58, 0); hl.userData.noShadow=true;
    }
    // single sleek integrated rear roof spoiler fin & rear coupler
    const tailFin = mesh(new THREE.BoxGeometry(0.92, 0.075, 0.62), purpleMat, 0, 1.54, -1.72, n); tailFin.rotation.x = 0.24; outline(tailFin, 0.018);
    for(const sx of [-1,1]){ const rl2=mesh(new THREE.CircleGeometry(0.072,12),E.red,sx*0.44,0.82,-1.97,n); rl2.rotation.y=Math.PI; rl2.userData.noShadow=true; }
    cyl(0.035, 0.035, 0.26, E.brass, 0, 0.50, -1.96, true, false);
    const rBuf = cyl(0.11, 0.11, 0.05, E.black, 0, 0.50, -2.10, true, false);
    // STREAMLINED ROUND 3D FACE (raked ~19.5° back into the bullet nose, cool silver-grey tone, golden-amber winged eyes, gentle confident smile)
    const fy = 1.16, fz = 1.66, tilt = -0.34;
    const fg = new THREE.Group(); fg.position.set(0, fy, fz); fg.rotation.x = tilt; n.add(fg);
    const kBackGeo = new THREE.CylinderGeometry(0.555, 0.57, 0.42, 32); kBackGeo.rotateX(Math.PI/2);
    mesh(kBackGeo, purpleMat, 0, 0, -0.22, fg);
    mesh(new THREE.TorusGeometry(0.545, 0.042, 10, 36), lilacMat, 0, 0, -0.01, fg);
    // golden-yellow chin arc wrapping cleanly under the lower half of the round face bezel
    const chinArc = mesh(new THREE.TorusGeometry(0.580, 0.024, 8, 28, Math.PI), yelMat, 0, 0, -0.015, fg);
    chinArc.rotation.z = Math.PI;
    const before = n.children.length;
    face(0.51, 0, rl?0.006:0.016, false);
    const added = n.children.slice(before);
    for(const ch of added) fg.add(ch);
    if(faceAt){ faceAt.y=fy; faceAt.z=fz; }
  } else if(c.railcar){
    // Daisy: long sleek BR green diesel railcar with cream waist stripe, rounded ends, passenger windows & yellow warning face frame
    const cream=toon(nat(0xf0ead6)), yel=toon(nat(0xf2c428));
    box(1.56,0.24,4.10,E.black,0,0.54,0);
    beam(2.10,1,E.black); beam(-2.10,-1,E.black);
    box(1.58,1.22,3.96,body,0,1.28,0);
    const roof=mesh(makeCabRoofGeo(1.70,4.08,0.20,0.06),toon(c.roof),0,1.89,0,n); outline(roof);
    const roofEndGeo = cachedGeo('daisyArch', ()=>{ const hw=0.80, sh=new THREE.Shape(); for(let i=0;i<=16;i++){ const u=i/16, x=-hw+1.60*u, y=0.165*(1-(x/hw)*(x/hw)); i?sh.lineTo(x,y):sh.moveTo(x,y); } sh.closePath(); return new THREE.ShapeGeometry(sh); });
    for(const sz of [-1,1]){ const cap=mesh(roofEndGeo,toon(c.roof),0,1.89,sz*1.98,n); if(sz<0) cap.rotation.y=Math.PI; cap.userData.noShadow=true; }
    for(const sx of [-1,1]){
      box(0.025,0.10,3.98,cream,sx*0.798,1.18,0,false);
      box(0.025,0.045,3.98,cream,sx*0.798,0.78,0,false);
      for(const wz of [-1.42,-0.74,-0.06,0.62,1.30]) win(0.54,0.44,sx*0.802,1.52,wz,sx*Math.PI/2);
    }
    // rounded yellow warning front surround framing Daisy's face + twin marker lights outside bezel
    box(1.56,1.16,0.06,yel,0,1.28,1.98);
    for(const x of [-0.52,0.52]){ win(0.32,0.42,x,1.58,2.018,0); win(0.32,0.42,x,1.58,-1.988,Math.PI); }
    for(const sx of [-1,1]){ const ml=mesh(new THREE.CircleGeometry(0.072,12),E.lamp,sx*0.64,0.88,2.018,n); ml.userData.noShadow=true; }
    win(0.46,0.42,0,1.58,-1.988,Math.PI);
    box(0.54,0.14,0.08,E.black,0,1.96,1.98,false);   // classic destination blind box
    face(0.44, 1.24, 2.025, true);
    funnelZ = 0.85; smokeY = 2.15; frontEdge = 2.38;
  } else if(c.ngDiesel){
    // Rusty: compact orange narrow-gauge diesel with slanted front hood, yellow handrails & open cab
    const yel=toon(nat(0xf2c428));
    box(1.44,0.22,2.60,E.black,0,0.58,0);
    beam(1.36,1,E.red); beam(-1.36,-1,E.red);
    box(1.36,1.38,0.92,body,0,1.38,-0.74);
    const roof=mesh(makeCabRoofGeo(1.52,1.06,0.18,0.055),toon(c.roof),0,2.07,-0.74,n); outline(roof);
    for(const sx of [-1,1]) win(0.52,0.44,sx*0.686,1.72,-0.74,sx*Math.PI/2);
    for(const x of [-0.34,0.34]){ win(0.36,0.34,x,1.82,-0.275,0); win(0.36,0.36,x,1.72,-1.205,Math.PI); }
    num(0.692, 1.16, -0.74, Math.PI/2, 0.50); num(-0.692, 1.16, -0.74, -Math.PI/2, 0.50);
    // compact slanted orange diesel hood
    box(1.16,0.88,1.56,body,0,1.14,0.46);
    const ht=cyl(0.58,0.58,1.52,body,0,1.58,0.44,true,false); ht.scale.set(1,1,0.22);
    for(const sx of [-1,1]){
      box(0.035,0.44,0.035,yel,sx*0.62,0.98,1.22,false);
      box(0.035,0.035,1.42,yel,sx*0.62,1.20,0.52,false);
    }
    cyl(0.07,0.08,0.28,E.iron,0,1.80,-0.08,false,false);
    face(0.42, 1.24, 1.26, true);
    box(0.86,0.16,0.03,E.black,0,0.78,1.25,false);
    for(let i=-3;i<=3;i++) box(0.03,0.14,0.04,E.grey,i*0.11,0.78,1.265,false);
    funnelZ = -0.08; smokeY = 2.02; frontEdge = 1.62;
  } else if(c.d10){
    // Diesel 10: fierce BR Class 42 Warship hydraulic diesel with hazard stripe nose & roof-mounted articulated claw "Pinchy"
    const yel=toon(nat(0xf2c428)), olive=body;
    box(1.62,0.26,3.70,E.black,0,0.56,0);
    beam(1.92,1,E.black); beam(-1.92,-1,E.black);
    const hzMat = rl ? new THREE.MeshLambertMaterial({map:getHazardTex()}) : new THREE.MeshBasicMaterial({map:getHazardTex()});
    const hzF = mesh(new THREE.PlaneGeometry(1.52,0.26),hzMat,0,0.56,1.995,n); hzF.userData.noShadow=true;
    // heavy main olive-tan body shell with sloped Warship nose & bold yellow waist stripe
    box(1.56,1.34,3.44,olive,0,1.36,-0.04);
    const rTop=mesh(makeCabRoofGeo(1.62,3.52,0.22,0.07),toon(c.roof),0,2.03,-0.04,n); outline(rTop);
    for(const sx of [-1,1]){
      box(0.028,0.14,3.46,yel,sx*0.79,0.92,-0.04,false);
      box(0.028,0.08,3.46,E.black,sx*0.79,0.80,-0.04,false);
      // side engine louver panels (clear of cab windows) & cab windows
      for(const lz of [-0.58,-0.02,0.54]) box(0.03,0.44,0.38,E.iron,sx*0.786,1.46,lz,false);
      win(0.56,0.42,sx*0.788,1.72,1.16,sx*Math.PI/2);
      win(0.56,0.42,sx*0.788,1.72,-1.28,sx*Math.PI/2);
      box(0.04,0.52,0.04,E.steel,sx*0.80,1.22,1.62,false);
      cyl(0.085,0.085,0.05,E.iron,sx*0.64,0.88,1.70,true,false);
      mesh(new THREE.CircleGeometry(0.062,12),E.lamp,sx*0.64,0.88,1.73,n).userData.noShadow=true;
    }
    // menacing front face + filled curved brow visor
    box(1.56,0.22,0.18,yel,0,1.94,1.68);
    box(1.18,0.12,0.12,toon(c.roof),0,2.07,1.66,false);
    for(const x of [-0.50,0.50]) win(0.32,0.28,x,1.82,-1.765,Math.PI);
    face(0.48, 1.32, 1.70, true);
    // "Pinchy" — iconic roof-mounted articulated hydraulic claw folded forward over Diesel 10's brow!
    const pg=new THREE.Group(); pg.position.set(0,2.19,-0.40); n.add(pg);
    mesh(new THREE.CylinderGeometry(0.32,0.36,0.16,18),E.iron,0,0.04,0,pg);
    const arm1=new THREE.Group(); arm1.position.set(0,0.10,0); arm1.rotation.x=-0.30; pg.add(arm1);
    const a1=mesh(new THREE.BoxGeometry(0.20,0.56,0.20),yel,0,0.26,0,arm1); outline(a1,0.02);
    mesh(new THREE.CylinderGeometry(0.04,0.04,0.44,10),E.steel,0.11,0.24,0.08,arm1);
    mesh(new THREE.CylinderGeometry(0.04,0.04,0.44,10),E.steel,-0.11,0.24,0.08,arm1);
    const arm2=new THREE.Group(); arm2.position.set(0,0.52,0); arm2.rotation.x=1.68; arm1.add(arm2);
    const a2=mesh(new THREE.BoxGeometry(0.16,0.72,0.16),yel,0,0.34,0,arm2); outline(a2,0.02);
    mesh(new THREE.CylinderGeometry(0.036,0.036,0.52,10),E.steel,0.095,0.32,0.06,arm2);
    mesh(new THREE.CylinderGeometry(0.036,0.036,0.52,10),E.steel,-0.095,0.32,0.06,arm2);
    // fierce open pincer jaws prominently displayed over the front roof
    const clawG=new THREE.Group(); clawG.position.set(0,0.70,0.04); clawG.rotation.x=0.35; arm2.add(clawG);
    mesh(new THREE.BoxGeometry(0.46,0.18,0.24),E.iron,0,0,0,clawG);
    const jaws=[];
    for(const sx of [-1,1]){
      const jp=new THREE.Group(); jp.position.set(sx*0.18,0.06,0.05); jp.rotation.z=-sx*0.28; clawG.add(jp);
      const j=mesh(new THREE.BoxGeometry(0.10,0.42,0.20),E.iron,sx*0.05,0.15,0,jp); outline(j,0.015);
      const t=mesh(new THREE.ConeGeometry(0.085,0.24,4),E.steel,sx*0.09,0.39,0,jp); t.rotation.z=-sx*0.24;
      jaws.push([jp,sx]);
    }
    extras.push(t=>{
      pg.rotation.y = Math.sin(t*0.85)*0.24;
      arm1.rotation.x = -0.30 + Math.sin(t*1.3)*0.06;
      arm2.rotation.x = 1.68 + Math.sin(t*1.3+0.6)*0.10;
      clawG.rotation.x = 0.35 + Math.cos(t*1.8)*0.08;
      const bite = 0.14 + 0.22*(0.5+0.5*Math.sin(t*2.6));
      for(const [jp,sx] of jaws) jp.rotation.z = -sx*bite;
    });
    funnelZ = -0.78; smokeY = 2.40; frontEdge = 2.15;
  }

  // wheels, splashers and coupling rods
  const drv = c.drv||[-1,0,1], R = c.drvR||0.42, d0 = Math.min(...drv), d1 = Math.max(...drv), dm = (d0+d1)/2;
  for(const x of [-0.78,0.78]){ const sx=Math.sign(x);
    if(c.tram||c.qtram){
      // Toby's and Mavis's wheels sit recessed under their sideplates
      const rim = c.qtram ? E.iron : E.red;
      for(const z of [-0.85,0,0.85]) wheel(sx*0.64, z, 0.34, E.black, rim);
    } else if(c.nose){
      // Kana: sleek solid golden-yellow Shinkansen disc wheels with silver rims tucked under the lilac skirt
      for(const z of drv){
        const w=new THREE.Group(); w.position.set(sx*0.66, R, z); n.add(w);
        const rim=mesh(cachedGeo('kanaWRim',()=>new THREE.CylinderGeometry(R,R,0.16,24)), E.steel, 0,0,0, w); rim.rotation.z=Math.PI/2; outline(rim,0.02);
        const disc=mesh(cachedGeo('kanaWDisc',()=>new THREE.CylinderGeometry(R*0.80,R*0.80,0.18,22)), wCol, 0,0,0, w); disc.rotation.z=Math.PI/2;
        const hub=mesh(cachedGeo('kanaWHub',()=>new THREE.CylinderGeometry(R*0.26,R*0.26,0.20,14)), E.steel, 0,0,0, w); hub.rotation.z=Math.PI/2;
        w.userData.k=0.42/R; wheels.push(w);
      }
    } else {
      for(const z of drv) wheel(x, z, R, wCol, rimCol);
      for(const z of (c.lead||[]).concat(c.trail||[])) wheel(x, z, 0.26, wCol, rimCol);
    }
    if(drv.length>1 && (steam||c.rods)){
      rods.push({m:mesh(new THREE.BoxGeometry(0.055,0.085,d1-d0+0.26), giltOr(E.steel), x+sx*0.135,R,dm, n), y:R, z:dm, r:R*0.44});
      if(c.shunter){
        const jw=mesh(WG.hub, E.black, x+sx*0.03, R, -1.35, n); jw.rotation.z=Math.PI/2; jw.scale.set(1,1.6,1.6);
      }
    }
    if(steam && !c.tanks && !c.saddle && !c.pannier && !c.casing && !c.a4){   // the casing comes down over the wheels itself; a pannier engine's wheels stay under its running plate
      if(c.bigSplash){
        const sg=makeArchGeo(R+0.13, 0.28);
        const s=mesh(sg, body, sx*0.68, R, drv[0], n); outline(s);
        const sTrim=mesh(makeArchGeo(R+0.145, 0.04), line, sx*0.82, R, drv[0], n); sTrim.userData.noShadow=true;
      } else if(c.splashers){
        const sr = Math.max(0.24, 2*R - 0.80 + 0.12);
        for(const z of drv){
          const s=mesh(makeArchGeo(sr, 0.24), body, sx*0.71, 0.80, z, n); outline(s);
        }
      } else {
        box(0.32,0.28,d1-d0+0.9,body,sx*0.65,0.96,dm);
      }
    }
  }
  // tender
  let back = -1.9;
  if(tl){
    const z0=-1.75, zc=z0-tl/2;
    box(0.3,0.12,0.5,E.black,0,0.66,-1.65,false);
    box(1.56,0.26,tl,E.black,0,0.66,zc); box(1.6,0.07,tl+0.04,line,0,0.81,zc,false);
    box(1.46,0.94,tl-0.1,body,0,1.29,zc);
    // flared tender top lip (or streamlined rounded roof for Spencer's A4 corridor tender)
    if(c.a4){
      const tr=cyl(0.73,0.73,tl-0.1,body,0,1.76,zc,true); tr.scale.set(1,1,0.34);
      box(0.92,0.06,tl-0.55,E.coal,0,1.98,zc+0.12,false);   // neat recessed coal bunker slot along the streamlined top
    } else {
      box(1.54,0.07,tl-0.04,body,0,1.78,zc);
      coal(zc-tl/2+0.38,zc+tl/2-0.38,1.86);
    }
    const tTrim = c.trim ? trimMat : line;
    for(const x of [-0.735,0.735]){ for(const y of [0.95,1.65]) stripe(x,y,tl-0.25,zc,tTrim); }
    if(c.tenderText){
      const tt = getTenderTextTex(c.tenderText, rl);
      const tm = new THREE.MeshBasicMaterial({map:tt, transparent:true});
      for(const sx of [-1,1]){ const m=mesh(new THREE.PlaneGeometry(tl-0.28,0.38),tm,sx*0.742,1.3,zc,n); m.rotation.y=sx*Math.PI/2; m.userData.noShadow=true; }
      const tb=mesh(new THREE.PlaneGeometry(1.16,0.30),tm,0,1.3,zc-(tl-0.1)/2-0.006,n); tb.rotation.y=Math.PI; tb.userData.noShadow=true;
    } else {
      num(0.742,1.3,zc,Math.PI/2,0.62); num(-0.742,1.3,zc,-Math.PI/2,0.62); num(0,1.3,zc-(tl-0.1)/2-0.006,Math.PI,0.6);
    }
    beam(z0-tl+0.05,-1);
    const tw = tl>1.9 ? [-tl*0.32,0,tl*0.32] : [-tl*0.27,tl*0.27];
    for(const x of [-0.78,0.78]) for(const z of tw) wheel(x,zc+z,0.33,wCol,rimCol);
    back = z0-tl-0.3;
    if(c.doubleTender){   // Flying Scotsman: iconic second water tender coupled cleanly behind the main tender
      const z2=z0-tl-0.36, tl2=1.65, zc2=z2-tl2/2;
      box(0.3,0.12,0.42,E.black,0,0.66,z2+0.12,false);
      box(1.56,0.26,tl2,E.black,0,0.66,zc2); box(1.6,0.07,tl2+0.04,line,0,0.81,zc2,false);
      box(1.46,0.94,tl2-0.1,body,0,1.29,zc2); box(1.54,0.07,tl2-0.04,body,0,1.78,zc2);
      for(const x of [-0.735,0.735]) for(const y of [0.95,1.65]) stripe(x,y,tl2-0.25,zc2,tTrim);
      num(0,1.3,zc2-(tl2-0.1)/2-0.006,Math.PI,0.6);
      beam(z2-tl2+0.05,-1);
      for(const x of [-0.78,0.78]) for(const z of [-tl2*0.28,tl2*0.28]) wheel(x,zc2+z,0.33,wCol,rimCol);
      back = z2-tl2-0.3;
    }
  }
  const front = frontEdge, off = -(front+back)/2;
  n.position.z = off;
  g.traverse(o=>{ if(o.isMesh && !o.material.isMeshBasicMaterial && o.renderOrder===0 && !o.userData.noShadow) o.castShadow=true; });   // the parts marked noShadow above cast none: decals, linings, glass, lamps, the layers of the faces
  g.scale.setScalar(c.scale);
  g.userData={body:b, wheels, rods, pupils, extras, fz:(funnelZ+off)*c.scale, fy:smokeY*c.scale, len:(front-back)*c.scale};
  return g;
}
/* headlights at night and at dusk: a pool of light on the track ahead of the engine. The lamps cast no real light, which would be far dearer. */
function getBeamTex(){   // narrow and bright at the lamp (top of the picture), wider and fading further on
  const k='beamTex'; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(64,256,(g,w,h)=>{ const img=g.createImageData(w,h), d=img.data;
    for(let y=0;y<h;y++){ const f=y/h, hw=(0.16+0.84*f)*w/2, I=Math.pow(1-f,1.6)*Math.min(1,f/0.06);
      for(let x=0;x<w;x++){ const u=(x+0.5-w/2)/hw, i=(y*w+x)*4; d[i]=d[i+1]=d[i+2]=255; d[i+3]=Math.round(255*I*Math.max(0,1-u*u)**1.5); } }
    g.putImageData(img,0,0); });
}
function addHeadlight(m, strength){   // m: an engine from buildEngine, already scaled
  const L=16, s=m.scale.z, mat=new THREE.MeshBasicMaterial({map:getBeamTex(), color:C(0xffe7b0), transparent:true, opacity:strength, blending:THREE.AdditiveBlending, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2});
  const p=new THREE.Mesh(new THREE.PlaneGeometry(7/s,L/s), mat); p.rotation.x=-Math.PI/2;   // flat on the track, its top edge at the engine's front
  p.position.set(0, 0.075/s, m.userData.len/(2*s)+(L/2-0.4)/s); m.add(p); return p;
}
const headlightStrength = def => def.night ? 0.8 : def.dusk ? 0.35 : 0;
function animEngine(m, a, steer, t){ const u=m.userData;
  for(const w of u.wheels) w.rotation.x=a*w.userData.k;
  for(const r of u.rods){ r.m.position.y=r.y+r.r*Math.cos(a); r.m.position.z=r.z+r.r*Math.sin(a); }
  for(const p of u.pupils){ if(p.rot) p.m.rotation.y=steer*p.d; else p.m.position.x=p.x0+steer*p.d; }
  if(t!=null&&u.extras) for(const fn of u.extras) fn(t); }

/* ---------- freeing GPU memory ----------
   A removed world, engine or item frees the geometries, materials and textures that it alone used.
   Everything made while the page loads is shared (common materials, wheel shapes, textures), and so is everything in the caches: both stay. */
let sharedUpTo=null;   // the last geometry, material and texture ids made while the page loaded (three.js numbers them in order)
function markShared(){ sharedUpTo={geo:new THREE.BufferGeometry().id, mat:new THREE.Material().id, tex:new THREE.Texture().id}; }
function freeTree(root){
  if(!root||!sharedUpTo) return;
  const keep=new Set([crownGeo, groundGeo, ...Object.values(groundGeos)]);
  for(const c of [texCache, numCache, engGeoCache, engMatCache]) for(const v of Object.values(c)){ if(!v) continue; if(v.isTexture||v.isBufferGeometry||v.isMaterial) keep.add(v); else for(const k in v) keep.add(v[k]); }   // face textures are cached as records
  const done=new Set(), free=(r,kind)=>{ if(r&&r.id>sharedUpTo[kind]&&!keep.has(r)&&!done.has(r)){ done.add(r); r.dispose(); } };
  root.traverse(o=>{
    if(o.isInstancedMesh) o.dispose();   // the per-instance matrices
    free(o.geometry,'geo');
    for(const m of [].concat(o.material||[])){ for(const k in m){ const v=m[k]; if(v&&v.isTexture) free(v,'tex'); } free(m,'mat'); }
  });
}
function drop(o){ if(o.parent) o.parent.remove(o); freeTree(o); }   // take an item or effect out of the race for good

