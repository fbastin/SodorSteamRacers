// Sodor Steam Racers · textures drawn on canvases: numbers, road, ground, ballast, bricks, crates, realistic sky
'use strict';
/* ---------- textures ---------- */
function canvasTex(w,h,draw,aniso=1){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.anisotropy=aniso; t.encoding=THREE.sRGBEncoding; return t; }
function faceTex(grumpy){
  return canvasTex(256,256,(g)=>{
    g.scale(2,2);
    const gr=g.createRadialGradient(54,46,6,64,64,64); gr.addColorStop(0,'#f3f3f6'); gr.addColorStop(0.75,'#d6d7dd'); gr.addColorStop(1,'#abadb8');
    g.fillStyle=gr; g.beginPath(); g.arc(64,64,63,0,7); g.fill();
    g.strokeStyle='#3a3d4a'; g.lineWidth=3; g.beginPath(); g.arc(64,64,62,0,7); g.stroke();
    for(const x of [42,86]){ g.fillStyle='#fff'; g.beginPath(); g.ellipse(x,50,17,21,0,0,7); g.fill(); g.strokeStyle='#2b2e3a'; g.lineWidth=3; g.stroke(); }
    g.strokeStyle='#2b2e3a'; g.lineWidth=6; g.lineCap='round'; g.beginPath();
    if(grumpy){ g.moveTo(22,18); g.lineTo(58,31); g.moveTo(106,18); g.lineTo(70,31); } else { g.moveTo(26,22); g.quadraticCurveTo(42,12,58,22); g.moveTo(70,22); g.quadraticCurveTo(86,12,102,22); } g.stroke();
    g.fillStyle='rgba(255,130,150,.38)'; for(const x of [21,107]){ g.beginPath(); g.arc(x,82,9,0,7); g.fill(); }
    if(grumpy){ g.strokeStyle='#2b2e3a'; g.lineWidth=6; g.beginPath(); g.moveTo(38,102); g.quadraticCurveTo(68,90,94,96); g.stroke(); }
    else {
      g.fillStyle='#5a1f2a'; g.beginPath(); g.moveTo(34,84); g.quadraticCurveTo(64,92,94,84); g.quadraticCurveTo(64,126,34,84); g.fill();
      g.strokeStyle='#2b2e3a'; g.lineWidth=3; g.lineJoin='round'; g.stroke();
      g.fillStyle='#fff'; g.beginPath(); g.moveTo(41,87); g.quadraticCurveTo(64,92.5,87,87); g.lineTo(83,93.5); g.quadraticCurveTo(64,98,45,93.5); g.closePath(); g.fill();
      g.fillStyle='#ff7d8a'; g.beginPath(); g.ellipse(64,108,10,5,0,0,7); g.fill();
    }
  });
}
const numCache = {};
function textTex(text, w, h, font, fill, stroke, lw, y=h/2+2, scale=1, cache=texCache, key=null){
  const k = key || `txt|${text}|${w}x${h}|${font}|${fill}|${stroke}|${lw}|${y}|${scale}`;
  if(cache[k]) return cache[k];
  return cache[k]=canvasTex(w,h,(g)=>{
    if(scale!==1) g.scale(scale,scale);
    g.font=font; g.textAlign='center'; g.textBaseline='middle';
    g.lineWidth=lw; g.lineJoin='round'; g.strokeStyle=stroke; g.strokeText(text,w/(2*scale),y);
    g.fillStyle=fill; g.fillText(text,w/(2*scale),y);
  });
}
function numTex(n, out='#b3261e', fill='#ffd53d'){
  const sz = n.length >= 5 ? 20 : n.length === 4 ? 26 : n.length === 3 ? 36 : 52;
  const lw = n.length >= 5 ? 3.5 : n.length === 4 ? 4 : n.length === 3 ? 6 : 8;
  return textTex(n, 128, 128, `bold ${sz}px Arial`, fill, out, lw, 35, 2, numCache, n+'|'+out+'|'+fill);
}
const roadTex = canvasTex(512,256,(g)=>{
  g.scale(2,2); const w=256,h=128;
  g.fillStyle='#74757a'; g.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){ g.fillStyle=['#66676c','#83848a','#6e6f75','#8c8d93'][i%4]; g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5); }
  for(let y=8;y<h;y+=32){ g.fillStyle='#5d3f25'; g.fillRect(84,y,88,12); g.fillStyle='#7a5433'; g.fillRect(84,y,88,3); }
  for(const x of [98,152]){ g.fillStyle='#8f939b'; g.fillRect(x,0,6,h); g.fillStyle='#e9ecf2'; g.fillRect(x+2,0,2,h); }
  g.fillStyle='#f4f4f4'; g.fillRect(19,0,2.5,h); g.fillRect(w-21.5,0,2.5,h);
  for(let y=0;y<h;y+=64){ g.fillStyle='#d42a2a'; g.fillRect(0,y,14,32); g.fillRect(w-14,y,14,32); g.fillStyle='#fff'; g.fillRect(0,y+32,14,32); g.fillRect(w-14,y+32,14,32); }
},8);
roadTex.wrapT = THREE.RepeatWrapping;
function groundTex(hex){
  const k='gnd|'+hex; if(texCache[k]) return texCache[k];
  const base=new THREE.Color(hex);
  const t=canvasTex(256,256,(g,w,h)=>{ g.fillStyle=base.getStyle(); g.fillRect(0,0,w,h);
    for(let i=0;i<2600;i++){ g.fillStyle=base.clone().offsetHSL(rand(-.015,.015),0,rand(-.06,.06)).getStyle(); g.fillRect(Math.random()*w,Math.random()*h,rand(2,8),rand(2,8)); }
    for(let i=0;i<26;i++){ const x=Math.random()*w, y=Math.random()*h, r=rand(18,46), dark=i%2; for(const ox of [-w,0,w]) for(const oy of [-h,0,h]){ const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r); gr.addColorStop(0,dark?'rgba(0,0,0,.10)':'rgba(255,255,255,.10)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(x+ox-r,y+oy-r,r*2,r*2); } } },8);
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(120,120); return texCache[k]=t;
}
function skyTex(top,horizon,aurora){ return canvasTex(aurora?512:4,256,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); const c=x=>new THREE.Color(x).getStyle(); gr.addColorStop(0,c(top)); gr.addColorStop(0.42,c(horizon)); gr.addColorStop(1,c(horizon)); g.fillStyle=gr; g.fillRect(0,0,w,h); if(aurora) drawAurora(g,w,h); }); }
function drawAurora(g,W,H){   // northern lights: glowing curtains above the horizon of an equirectangular sky (the horizon is at H/2)
  g.save(); g.globalCompositeOperation='lighter';
  for(let x=0;x<W;x+=2){ const u=x/W*Math.PI*2, a=Math.pow(Math.max(0,Math.sin(u*2+0.6+Math.sin(u*5)*0.9)),1.4)*(0.75+0.25*Math.sin(u*41))+0.1*Math.max(0,Math.sin(u*7+1));
    if(a<0.03) continue;
    const yb=H*(0.4+0.025*Math.sin(u*9+1)+0.012*Math.sin(u*23)), h=H*(0.1+0.09*(0.5+0.5*Math.sin(u*4+2))), gr=g.createLinearGradient(0,yb,0,yb-h);
    gr.addColorStop(0,'rgba(80,255,150,0)'); gr.addColorStop(0.1,'rgba(80,255,150,'+(a*0.6).toFixed(3)+')'); gr.addColorStop(0.55,'rgba(50,200,180,'+(a*0.25).toFixed(3)+')'); gr.addColorStop(1,'rgba(160,80,230,0)');
    g.fillStyle=gr; g.fillRect(x,yb-h,2,h); }
  g.restore();
}
const glowTex = canvasTex(64,64,(g)=>{ const gr=g.createRadialGradient(32,32,2,32,32,32); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.5,'rgba(255,255,255,.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); });
const blobShadowTex = canvasTex(64,64,(g)=>{ const gr=g.createRadialGradient(32,32,4,32,32,32); gr.addColorStop(0,'rgba(0,0,0,0.58)'); gr.addColorStop(0.6,'rgba(0,0,0,0.32)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); });
const checkTex = canvasTex(256,32,(g,w,h)=>{ for(let x=0;x<16;x++)for(let y=0;y<2;y++){ g.fillStyle=(x+y)%2?'#111':'#fff'; g.fillRect(x*16,y*16,16,16);} });
const bannerTex = canvasTex(512,64,(g,w,h)=>{ g.fillStyle='#b3261e'; g.fillRect(0,0,w,h); g.fillStyle='#ffd53d'; g.fillRect(0,0,w,5); g.fillRect(0,h-5,w,5); g.font='bold 44px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('START  •  FINISH',w/2,h/2+3); });
const boxTex = canvasTex(64,64,(g)=>{ const gr=g.createLinearGradient(0,0,64,64); gr.addColorStop(0,'#ff5ea8'); gr.addColorStop(.5,'#ffd53d'); gr.addColorStop(1,'#4cc9ff'); g.fillStyle=gr; g.fillRect(0,0,64,64); g.strokeStyle='#fff'; g.lineWidth=5; g.strokeRect(3,3,58,58); g.fillStyle='#fff'; g.font='bold 48px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('?',32,35); });
const FACE_G = faceTex(true);
M.brass = new THREE.MeshPhongMaterial({color:C(0xd9a520), shininess:90, specular:C(0x886622)});
M.rod = new THREE.MeshPhongMaterial({color:C(0xc4c8d0), shininess:90, specular:C(0x888888)});
M.coal = lam(0x101014); M.wood = lam(0xf3ecdd); M.lamp = new THREE.MeshBasicMaterial({color:C(0xfff3bf)});

/* ---------- realistic style: procedural noise and textures ---------- */
const NS = 256; let noiseA = null;
function fbmTile(){   // tileable fractal value noise, NS x NS, values 0..1
  if(noiseA) return noiseA;
  const out = new Float32Array(NS*NS); let amp = 0.5, tot = 0;
  for(let o=0;o<6;o++){ const P = 4<<o, lat = new Float32Array(P*P); for(let i=0;i<lat.length;i++) lat[i] = Math.random();
    for(let y=0;y<NS;y++){ const fy=y/NS*P, y0=Math.floor(fy), ty=fy-y0, sy=ty*ty*(3-2*ty), r0=(y0%P)*P, r1=((y0+1)%P)*P;
      for(let x=0;x<NS;x++){ const fx=x/NS*P, x0=Math.floor(fx), tx=fx-x0, sx=tx*tx*(3-2*tx), c0=x0%P, c1=(x0+1)%P;
        const a=lat[r0+c0], b=lat[r0+c1], c=lat[r1+c0], d=lat[r1+c1]; out[y*NS+x] += amp*(a+(b-a)*sx+((c+(d-c)*sx)-(a+(b-a)*sx))*sy); } }
    tot += amp; amp *= 0.5; }
  for(let i=0;i<out.length;i++) out[i] /= tot;
  return noiseA = out;
}
function nAt(x, y){   // bilinear, wrapping sample of the noise
  const a = fbmTile(); x = ((x%NS)+NS)%NS; y = ((y%NS)+NS)%NS;
  const x0 = Math.floor(x), y0 = Math.floor(y), tx = x-x0, ty = y-y0, x1 = (x0+1)%NS, y1 = (y0+1)%NS;
  const p = a[y0*NS+x0], q = a[y0*NS+x1], r = a[y1*NS+x0], s = a[y1*NS+x1];
  return p+(q-p)*tx+((r+(s-r)*tx)-(p+(q-p)*tx))*ty;
}
const nat = hex => {   // muted, natural version of a colour (realistic style only)
  if(gfx!=='real') return hex; const c = new THREE.Color(hex), h = {}; c.getHSL(h); c.setHSL(h.h, h.s*0.7, h.l*(h.l>0.8?0.97:0.88)); return c.getHex(); };
const texCache = {};
function getDetailTex(){   // grey detail map; the ground colour comes from vertex colours
  if(texCache.detail) return texCache.detail;
  const t = canvasTex(256,256,(g)=>{ const img=g.createImageData(256,256), d=img.data;
    for(let y=0;y<256;y++) for(let x=0;x<256;x++){ const v=(0.64+0.36*nAt(x,y))*255+rand(-11,11), i=(y*256+x)*4; d[i]=d[i+1]=d[i+2]=v; d[i+3]=255; }
    g.putImageData(img,0,0); },8);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(100,100); return texCache.detail = t;
}
function getBallastTex(){   // double-track railway on a ballast bed
  if(texCache.ballast) return texCache.ballast;
  const t = canvasTex(512,512,(g,w,h)=>{
    g.fillStyle='#6d685f'; g.fillRect(0,0,w,h);
    const st=['#8a857c','#58544d','#7b746a','#9b968c','#4c4842','#857b6c'];
    for(let i=0;i<16000;i++){ g.fillStyle=st[i%6]; g.fillRect(Math.random()*w,Math.random()*h,rand(1.5,4),rand(1.5,4)); }
    for(const side of [0,w]){ const gr=g.createLinearGradient(side,0,side?w-46:46,0); gr.addColorStop(0,'rgba(74,64,48,.85)'); gr.addColorStop(1,'rgba(74,64,48,0)'); g.fillStyle=gr; g.fillRect(side?w-46:0,0,46,h); }
    for(const cx of [128,384]){
      for(let y=0;y<h;y+=51.2){ g.fillStyle='#43352a'; g.fillRect(cx-48,y+8,96,19); g.fillStyle='rgba(0,0,0,.28)'; g.fillRect(cx-48,y+25,96,3);
        g.fillStyle='rgba(255,235,200,.10)'; for(let k=0;k<4;k++) g.fillRect(cx-48,y+10+k*4,96,1); }
      for(const rx of [cx-29,cx+29]){ g.fillStyle='rgba(0,0,0,.35)'; g.fillRect(rx-5,0,10,h); g.fillStyle='#4a423c'; g.fillRect(rx-3.5,0,7,h); g.fillStyle='#c3c6cc'; g.fillRect(rx-1.5,0,3,h);
        g.fillStyle='#2e2a27'; for(let y=0;y<h;y+=51.2) g.fillRect(rx-7,y+12,14,11); g.fillStyle='#c3c6cc'; g.fillRect(rx-1.5,0,3,h); }
    }
  },8);
  t.wrapT = THREE.RepeatWrapping; return texCache.ballast = t;
}
function getBrickTex(){
  if(texCache.brick) return texCache.brick;
  const t = canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#a79f92'; g.fillRect(0,0,w,h); const cs=['#d0c9bb','#c2baab','#d9d3c7','#b5ad9e','#c9bfae'];
    for(let r=0;r<16;r++) for(let c=-1;c<8;c++){ g.fillStyle=cs[Math.floor(Math.random()*5)]; g.fillRect(c*32+(r%2?16:0)+1,r*16+1,30,14); }
    for(let i=0;i<1500;i++){ g.fillStyle=i%2?'rgba(0,0,0,.06)':'rgba(255,255,255,.06)'; g.fillRect(Math.random()*w,Math.random()*h,3,3); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2,1.5); return texCache.brick = t;
}
function getCrateTex(){
  if(texCache.crate) return texCache.crate;
  return texCache.crate = canvasTex(128,128,(g,w,h)=>{ g.fillStyle='#8a6a42'; g.fillRect(0,0,w,h);
    for(let i=0;i<5;i++){ g.fillStyle=i%2?'#94734a':'#7f603b'; g.fillRect(0,i*25.6,w,24); g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(0,i*25.6+24,w,1.6); }
    for(let i=0;i<260;i++){ g.fillStyle='rgba(50,30,10,.12)'; g.fillRect(Math.random()*w,Math.random()*h,rand(6,22),1); }
    g.strokeStyle='#5a4226'; g.lineWidth=12; g.strokeRect(6,6,w-12,h-12); g.strokeStyle='rgba(0,0,0,.3)'; g.lineWidth=2; g.strokeRect(12,12,w-24,h-24);
    g.fillStyle='rgba(245,240,225,.92)'; g.font='bold 76px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('?',w/2,h/2+5); });
}
function getShed17HazardTex(){   // black-and-yellow warning stripes for Shed 17 gantries and drums
  if(texCache.shed17Hazard) return texCache.shed17Hazard;
  return texCache.shed17Hazard = canvasTex(128,128,(g,w,h)=>{
    g.fillStyle='#d9a81e'; g.fillRect(0,0,w,h);
    g.fillStyle='#191a1e';
    for(let x=-h;x<w+h;x+=32){ g.beginPath(); g.moveTo(x,0); g.lineTo(x+16,0); g.lineTo(x+16-h,h); g.lineTo(x-h,h); g.closePath(); g.fill(); }
  });
}
function getShed17SignTex(){   // weathered Shed 17 signboard with bio-research warning stripes
  if(texCache.shed17) return texCache.shed17;
  return texCache.shed17 = canvasTex(512,128,(g,w,h)=>{
    g.fillStyle='#17191c'; g.fillRect(0,0,w,h);
    for(let x=-20;x<w+20;x+=28){ g.fillStyle='#d9a81e'; g.beginPath(); g.moveTo(x,0); g.lineTo(x+14,0); g.lineTo(x+4,14); g.lineTo(x-10,14); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x,h-14); g.lineTo(x+14,h-14); g.lineTo(x+4,h); g.lineTo(x-10,h); g.closePath(); g.fill(); }
    g.strokeStyle='#6e1d1a'; g.lineWidth=4; g.strokeRect(4,16,w-8,h-32);
    g.font='bold 56px Arial'; g.textAlign='center'; g.textBaseline='middle';
    g.fillStyle='#e82e24'; g.fillText('SHED 17',w/2,54);
    g.font='bold 18px Arial'; g.fillStyle='#8cf5a6'; g.fillText('SODOR BIO-RESEARCH  ·  KEEP OUT',w/2,96);
  });
}
function skyTexReal(def){   // sky dome with a perspective layer of noise clouds
  const W=1024, H=512, hh=H/2, top=new THREE.Color(def.top), hor=new THREE.Color(def.sky), cov=def.cloud!=null?def.cloud:0.5, night=!!def.night;
  return canvasTex(W,H,(g)=>{ const img=g.createImageData(W,hh), d=img.data;
    for(let y=0;y<hh;y++){ const e=1-y/hh, k=Math.pow(e,0.55), br=hor.r+(top.r-hor.r)*k, bg=hor.g+(top.g-hor.g)*k, bb=hor.b+(top.b-hor.b)*k;
      const yy=256*0.33/(e+0.11), fade=clamp(e/0.1,0,1);
      for(let x=0;x<W;x++){ let r=br, gc=bg, b=bb;
        const n=nAt(x*0.5+yy*0.2,yy); let a=clamp((n-cov)/0.2,0,1); a=a*a*(3-2*a)*fade;
        if(a>0){ const core=clamp((n-cov-0.1)/0.3,0,1), l=night?0.2-0.08*core:1-0.34*core;
          r+=((night?l*0.75:(hor.r*0.25+0.75)*l)-r)*a; gc+=((night?l*0.85:(hor.g*0.25+0.75)*l)-gc)*a; b+=((night?l*1.3:(hor.b*0.25+0.75)*l)-b)*a; }
        const i=(y*W+x)*4; d[i]=r*255; d[i+1]=gc*255; d[i+2]=b*255; d[i+3]=255; } }
    g.putImageData(img,0,0); g.fillStyle=hor.getStyle(); g.fillRect(0,hh,W,hh); if(def.aurora) drawAurora(g,W,H); });
}
