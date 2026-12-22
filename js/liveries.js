// Sodor Steam Racers · engine-specific paintwork: Nia's tanks, Toby's sides, Diesel's panels and hazard stripes, Kana's livery and nose
'use strict';
/* ---------- character-specific body textures ---------- */
function getNiaTankTex(real){
  const k='niaTank|'+real; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(512,256,(g,w,h)=>{
    g.fillStyle = real ? '#d9761c' : '#ff8a1f'; g.fillRect(0,0,w,h);
    // warm yellow edge lining
    g.strokeStyle='#ffd53d'; g.lineWidth=8; g.strokeRect(10,10,w-20,h-20);
    // Kenyan geometric diamond/chevron band along tank middle
    const y0=86, bh=84;
    g.fillStyle='#191a20'; g.fillRect(14,y0,w-28,bh);
    const cols=['#ffd53d','#e53935','#2eb84a','#ffffff','#9c3be0'];
    const sw=32;
    for(let x=16,idx=0;x<w-24;x+=sw,idx++){
      g.fillStyle=cols[idx%cols.length];
      g.beginPath(); g.moveTo(x,y0+bh/2); g.lineTo(x+sw/2,y0+10); g.lineTo(x+sw,y0+bh/2); g.lineTo(x+sw/2,y0+bh-10); g.closePath(); g.fill();
      g.fillStyle=cols[(idx+2)%cols.length];
      g.beginPath(); g.arc(x+sw/2,y0+bh/2,6,0,7); g.fill();
    }
    g.fillStyle='#ffd53d'; g.fillRect(14,y0,w-28,6); g.fillRect(14,y0+bh-6,w-28,6);
    // central black nameplate panel
    g.fillStyle='#14151a'; g.fillRect(w/2-78,y0+16,156,bh-32);
    g.strokeStyle='#ffd53d'; g.lineWidth=3; g.strokeRect(w/2-78,y0+16,156,bh-32);
    g.fillStyle='#ffd53d'; g.font='bold 34px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('NIA',w/2,y0+bh/2+2);
  });
}
function getLadyTankTex(){   // gold Victorian lining with incurved corners and LADY in gold, on a clear ground laid over the tank side
  const k='ladyTank'; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(512,256,(g,w,h)=>{
    const frame=(m,r)=>{ g.beginPath(); g.moveTo(m+r,m); g.lineTo(w-m-r,m); g.arc(w-m,m,r,Math.PI,Math.PI/2,true); g.lineTo(w-m,h-m-r); g.arc(w-m,h-m,r,-Math.PI/2,Math.PI,true);
      g.lineTo(m+r,h-m); g.arc(m,h-m,r,0,-Math.PI/2,true); g.lineTo(m,m+r); g.arc(m,m,r,Math.PI/2,0,true); g.closePath(); g.stroke(); };
    g.strokeStyle='#f2c84b'; g.lineWidth=7; frame(14,26); g.lineWidth=2.5; frame(30,18);
    const gr=g.createLinearGradient(0,h/2-44,0,h/2+44); gr.addColorStop(0,'#fff0a8'); gr.addColorStop(0.5,'#f2c84b'); gr.addColorStop(1,'#b8862a');
    g.font='bold 96px Georgia, "Times New Roman", serif'; g.textAlign='center'; g.textBaseline='middle';
    g.lineWidth=7; g.lineJoin='round'; g.strokeStyle='#3a1236'; g.strokeText('LADY',w/2,h/2+6); g.fillStyle=gr; g.fillText('LADY',w/2,h/2+6);
  });
}
function getTartanTankTex(real){   // Lachlan: slate tanks, lined in heather, with a band of tartan (heather, moss green, a gorse-yellow and a white thread)
  const k='tartanTank|'+real; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(512,256,(g,w,h)=>{
    g.fillStyle = real ? '#566370' : '#64727f'; g.fillRect(0,0,w,h);
    g.strokeStyle='#c79be0'; g.lineWidth=7; g.strokeRect(12,12,w-24,h-24);
    const x0=24, y0=74, bw=w-48, bh=108, sett=54;   // the band, two setts high
    g.save(); g.beginPath(); g.rect(x0,y0,bw,bh); g.clip();
    g.fillStyle='#74458f'; g.fillRect(x0,y0,bw,bh);
    const threads=[[4,16,'rgba(38,74,58,.62)'],[24,3,'rgba(242,189,29,.9)'],[33,12,'rgba(30,32,46,.5)'],[49,2.5,'rgba(255,255,255,.75)']];   // offset in the sett, width, colour: see-through, so they mix where they cross
    for(const [o,t,col] of threads){ g.fillStyle=col;
      for(let x=x0;x<x0+bw;x+=sett) g.fillRect(x+o,y0,t,bh);
      for(let y=y0;y<y0+bh;y+=sett) g.fillRect(x0,y+o,bw,t); }
    g.restore();
    g.fillStyle='#f2bd1d'; g.fillRect(x0,y0-5,bw,5); g.fillRect(x0,y0+bh,bw,5);
  });
}
function getNameplateTex(text, real){   // red-backed brass nameplate with gold lettering (Donald)
  const k='nameplate|'+text+'|'+real; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(256,88,(g,w,h)=>{
    g.fillStyle = real ? '#a61c22' : '#c6242a'; g.fillRect(0,0,w,h);
    g.strokeStyle = real ? '#d9a82e' : '#f2c84b'; g.lineWidth=10; g.strokeRect(5,5,w-10,h-10);
    g.strokeStyle='#4a0c10'; g.lineWidth=2; g.strokeRect(12,12,w-24,h-24);
    g.font='bold 42px Georgia, "Times New Roman", serif'; g.textAlign='center'; g.textBaseline='middle';
    g.lineWidth=4; g.lineJoin='round'; g.strokeStyle='#3a0a0c'; g.strokeText(text,w/2,h/2+2);
    g.fillStyle = real ? '#f2c84b' : '#ffe066'; g.fillText(text,w/2,h/2+2);
  });
}
function getTobySideTex(num, real){
  const k='tobySide|'+real; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(512,256,(g,w,h)=>{
    g.fillStyle = real ? '#946234' : '#a8703a'; g.fillRect(0,0,w,h);
    // vertical wooden tram planks
    for(let x=0;x<w;x+=24){ g.fillStyle=x%48?'rgba(0,0,0,.09)':'rgba(255,235,200,.06)'; g.fillRect(x,0,22,h); g.fillStyle='rgba(45,24,10,.32)'; g.fillRect(x,0,2.2,h); }
    // upper window belt and lower panel moulding
    g.fillStyle = real ? '#6e4520' : '#7a4f28'; g.fillRect(0,116,w,18);
    g.fillStyle='#ffd53d'; g.fillRect(12,136,w-24,6); g.fillRect(12,h-18,w-24,6);
    g.strokeStyle='#b3261e'; g.lineWidth=2; g.strokeRect(12,136,w-24,h-148);
    // #7 centered in middle panel
    g.font='bold 78px Arial'; g.textAlign='center'; g.textBaseline='middle';
    g.lineWidth=10; g.lineJoin='round'; g.strokeStyle='#181920'; g.strokeText(num,w/2,190);
    g.fillStyle='#ffd53d'; g.fillText(num,w/2,190);
  });
}
function getDieselSideTex(real){
  const k='dieselSide|'+real; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(512,256,(g,w,h)=>{
    g.fillStyle = real ? '#202128' : '#2d2e38'; g.fillRect(0,0,w,h);
    // vertical engine door panels & hinges
    for(let x=20;x<w-20;x+=78){
      g.strokeStyle='rgba(0,0,0,.55)'; g.lineWidth=4; g.strokeRect(x,18,66,h-36);
      g.strokeStyle='rgba(255,255,255,.08)'; g.lineWidth=2; g.strokeRect(x+3,21,60,h-42);
      // louvers at top of panel
      g.fillStyle='#101116';
      for(let y=34;y<105;y+=11) g.fillRect(x+12,y,42,5);
    }
    // bottom dark grey/silver inspection strip
    g.fillStyle='rgba(170,175,185,.25)'; g.fillRect(0,h-14,w,6);
  });
}
function getHazardTex(){
  if(texCache.hazard) return texCache.hazard;
  return texCache.hazard=canvasTex(256,64,(g,w,h)=>{
    g.fillStyle='#f5c418'; g.fillRect(0,0,w,h);
    g.fillStyle='#15161b';
    for(let x=-64;x<w+64;x+=32){ g.beginPath(); g.moveTo(x,h); g.lineTo(x+16,h); g.lineTo(x+44,0); g.lineTo(x+28,0); g.closePath(); g.fill(); }
  });
}
function getKanaSideTex(real){
  const k='kanaSide|'+real; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(512,256,(g,w,h)=>{
    g.fillStyle = real ? '#8846c4' : '#9a4be0'; g.fillRect(0,0,w,h);
    // sleek white & yellow Shinkansen speed stripes
    g.fillStyle='#ffffff'; g.fillRect(0,136,w,16);
    g.fillStyle='#ffd53d'; g.fillRect(0,152,w,12);
    // lighter lilac lower fairing
    g.fillStyle = real ? '#a674d8' : '#b785f0'; g.fillRect(0,178,w,h-178);
    // sleek single tinted express visor-band along side
    g.fillStyle='#24133e';
    g.beginPath(); g.moveTo(90,72); g.lineTo(w-40,72); g.quadraticCurveTo(w-12,72,w-10,104);
    g.lineTo(75,104); g.quadraticCurveTo(65,104,90,72); g.closePath(); g.fill();
    g.strokeStyle='#b785f0'; g.lineWidth=4; g.stroke();
  });
}
let crownGeo = null;
function getCrownGeo(){   // lumpy sphere used for tree crowns, bushes and boulders
  if(crownGeo) return crownGeo; const g=new THREE.SphereGeometry(1,12,9), p=g.attributes.position;
  for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), f=1+0.22*Math.sin(x*5.1+1)*Math.sin(y*4.3+2)*Math.sin(z*4.7)+0.12*Math.sin(x*11+y*7)*Math.sin(z*9+y*5); p.setXYZ(i,x*f,y*f,z*f); }
  g.computeVertexNormals(); return crownGeo = g;
}

