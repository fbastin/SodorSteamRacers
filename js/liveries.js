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
function getNameplateTex(text, real){   // red-backed brass nameplate with gold lettering (Donald, Bill, Ben)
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
function getCabTextTex(text, col, real){   // crisp company lettering on cab/bunker sides (S.C.C. on Bill & Ben)
  const base = col!=null ? (real ? nat(col) : col) : (real ? 0xc42422 : 0xd62f2c);
  const hex='#'+base.toString(16).padStart(6,'0');
  return textTex(text, 256, 96, 'bold 58px Georgia, "Times New Roman", serif', hex, '#181920', 8, 50, 1, texCache, 'cabText|'+text+'|'+col+'|'+real);
}
function getTenderTextTex(text, real){   // bold gold lettering along a tender side (Cheston)
  return textTex(text, 384, 96, 'bold 62px Georgia, "Times New Roman", serif', real?'#e8c448':'#ffd53d', '#142220', 9, 50, 1, texCache, 'tenderText|'+text+'|'+real);
}
function getTobySideTex(num, real){
  const k='tobySide|'+num+'|'+real; if(texCache[k]) return texCache[k];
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
function getSaltySideTex(real){
  const k='saltySide|'+real; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(512,256,(g,w,h)=>{
    g.fillStyle = real ? '#a4231e' : '#b82924'; g.fillRect(0,0,w,h);
    for(let x=20;x<w-20;x+=78){
      g.strokeStyle='rgba(45,8,8,.55)'; g.lineWidth=4; g.strokeRect(x,18,66,h-36);
      g.strokeStyle='rgba(255,215,190,.16)'; g.lineWidth=2; g.strokeRect(x+3,21,60,h-42);
      g.fillStyle='#2a0c0c';
      for(let y=34;y<102;y+=11) g.fillRect(x+12,y,42,5);
    }
    g.fillStyle='#e8b82e'; g.fillRect(0,h-18,w,6);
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
function getMavisSideTex(real){   // black Class 04 engine hood panels with louvers, yellow trim line and MAVIS nameplate
  const k='mavisSide|'+real; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(512,256,(g,w,h)=>{
    g.fillStyle = real ? '#1e1f26' : '#2a2c35'; g.fillRect(0,0,w,h);
    for(let x=20;x<w-20;x+=78){
      g.strokeStyle='rgba(0,0,0,.55)'; g.lineWidth=4; g.strokeRect(x,18,66,h-36);
      g.strokeStyle='rgba(255,255,255,.08)'; g.lineWidth=2; g.strokeRect(x+3,21,60,h-42);
      g.fillStyle='#101116';
      for(let y=34;y<96;y+=11) g.fillRect(x+12,y,42,5);
    }
    // subtle red-and-yellow waist line + central MAVIS nameplate
    g.fillStyle='#f5c418'; g.fillRect(0,h-20,w,7);
    g.fillStyle='#d62f2c'; g.fillRect(0,h-13,w,5);
    const pw=176, ph=62, px=(w-pw)/2, py=128;
    g.fillStyle = real ? '#a61c22' : '#c6242a'; g.fillRect(px,py,pw,ph);
    g.strokeStyle = real ? '#d9a82e' : '#f2c84b'; g.lineWidth=6; g.strokeRect(px,py,pw,ph);
    g.font='bold 38px Georgia, "Times New Roman", serif'; g.textAlign='center'; g.textBaseline='middle';
    g.lineWidth=4; g.lineJoin='round'; g.strokeStyle='#3a0a0c'; g.strokeText('MAVIS',w/2,py+ph/2+2);
    g.fillStyle = real ? '#f2c84b' : '#ffe066'; g.fillText('MAVIS',w/2,py+ph/2+2);
  });
}
function getMavisCabTex(real){   // Ffarquhar Quarry Company lettering on Mavis's black cab sides
  const k='mavisCab|'+real; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(256,96,(g,w,h)=>{
    g.font='bold 56px Georgia, "Times New Roman", serif'; g.textAlign='center'; g.textBaseline='middle';
    g.lineWidth=7; g.lineJoin='round'; g.strokeStyle='#101116'; g.strokeText('F.Q.C.',w/2,h/2+2);
    g.fillStyle = real ? '#e6b828' : '#f5c418'; g.fillText('F.Q.C.',w/2,h/2+2);
  });
}
function getSpencerCasingTex(real){
  // LNER Class A4 streamlined metallic steel blue-silver shell with Spencer's iconic glossy black smokebox front hood
  const k='spencerA4|'+real; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(512,256,(g,w,h)=>{
    const sil = real ? '#8c9db3' : '#9fb0c6';
    const hi  = real ? '#b8c5d6' : '#c6d3e3';
    const blk = real ? '#181b21' : '#1f222a';
    // brushed metallic steel-silver vertical sheen gradient
    const gr=g.createLinearGradient(0,0,0,h);
    gr.addColorStop(0,hi); gr.addColorStop(0.28,sil); gr.addColorStop(0.76,real?'#78899f':'#8b9cb2'); gr.addColorStop(1,real?'#5c6b7f':'#728298');
    g.fillStyle=gr; g.fillRect(0,0,w,h);
    // subtle casing panel seams
    g.fillStyle='rgba(24,28,36,0.16)';
    for(const u of [0.15,0.28,0.41]) g.fillRect(w*u, 0, 2, h);
    // iconic curved glossy black smokebox hood wrapping from behind the chimney down toward the front fender
    g.fillStyle=blk;
    g.beginPath();
    g.moveTo(w*0.52, 0);
    g.lineTo(w, 0);
    g.lineTo(w, h);
    g.lineTo(w*0.64, h);
    g.quadraticCurveTo(w*0.65, h*0.56, w*0.58, h*0.28);
    g.quadraticCurveTo(w*0.55, h*0.12, w*0.52, 0);
    g.closePath(); g.fill();
    // crisp subtle metallic highlight along black nose edge
    g.strokeStyle='rgba(195,210,230,0.22)'; g.lineWidth=3;
    g.beginPath(); g.moveTo(w*0.52, 0); g.quadraticCurveTo(w*0.55, h*0.12, w*0.58, h*0.28); g.quadraticCurveTo(w*0.65, h*0.56, w*0.64, h); g.stroke();
  });
}
function getKanaSideTex(real){
  // Streamlined All Engines Go livery mapped onto kanaBody2: u=0 (rear z=-1.96) -> u=1 (front z=1.48), v=0 (bottom y=0.62) -> v=1 (top crest)
  const k='kanaSide2|'+real; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(512,256,(g,w,h)=>{
    const purp = real ? '#7739b8' : '#8745cc';
    const yel  = real ? '#f0be22' : '#ffd22b';
    const cream= real ? '#ece8dc' : '#f7f4e8';
    const grey = real ? '#bcc1cc' : '#cdd2dc';
    g.fillStyle = purp; g.fillRect(0,0,w,h);
    // sleek subtle top sheen along the curved purple roof
    const hi=g.createLinearGradient(0,0,0,h*0.26);
    hi.addColorStop(0,'rgba(255,255,255,0.20)'); hi.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=hi; g.fillRect(0,0,w,h*0.26);
    // sweeping golden-yellow outer chevron stripe from chin upward over the cab window and back to the tail
    g.fillStyle = yel;
    g.beginPath();
    g.moveTo(512, 240);
    g.quadraticCurveTo(458, 178, 392, 92);
    g.quadraticCurveTo(356, 48, 300, 56);
    g.lineTo(0, 108);
    g.lineTo(0, 134);
    g.lineTo(298, 86);
    g.quadraticCurveTo(342, 80, 368, 114);
    g.quadraticCurveTo(426, 192, 482, 248);
    g.lineTo(512, 248);
    g.closePath(); g.fill();
    // wide cream/ivory racing flank nested neatly inside the yellow chevron
    g.fillStyle = cream;
    g.beginPath();
    g.moveTo(494, 246);
    g.quadraticCurveTo(436, 190, 374, 112);
    g.quadraticCurveTo(346, 78, 294, 84);
    g.lineTo(0, 130);
    g.lineTo(0, 182);
    g.lineTo(212, 166);
    g.quadraticCurveTo(286, 160, 344, 196);
    g.quadraticCurveTo(392, 224, 444, 248);
    g.lineTo(494, 248);
    g.closePath(); g.fill();
    // sleek cool light-grey lightning/arrow band across the lower cream flank
    g.fillStyle = grey;
    g.beginPath();
    g.moveTo(0, 152);
    g.lineTo(132, 146);
    g.lineTo(156, 166);
    g.lineTo(268, 162);
    g.quadraticCurveTo(336, 158, 386, 200);
    g.lineTo(354, 212);
    g.quadraticCurveTo(306, 182, 252, 182);
    g.lineTo(0, 192);
    g.closePath(); g.fill();
    // crisp yellow rear accent wedge under tail cream band
    g.fillStyle = yel;
    g.beginPath(); g.moveTo(0, 182); g.lineTo(118, 178); g.lineTo(82, 194); g.lineTo(0, 198); g.closePath(); g.fill();
    // thin cream lower pin-stripe sweeping right along the skirt edge
    g.fillStyle = cream;
    g.fillRect(0, 224, 512, 10);
    g.fillStyle = purp;
    g.fillRect(0, 234, 512, 16);
    // sleek dark-indigo slanted cab side window (one bold window per side)
    g.fillStyle = '#201542';
    g.beginPath();
    g.moveTo(398, 154);
    g.quadraticCurveTo(380, 96, 336, 92);
    g.lineTo(234, 106);
    g.lineTo(256, 158);
    g.closePath(); g.fill();
    // subtle diagonal glossy glass highlight inside the cab window
    g.fillStyle = 'rgba(130,110,195,0.28)';
    g.beginPath(); g.moveTo(324, 96); g.lineTo(346, 94); g.lineTo(312, 155); g.lineTo(290, 156); g.closePath(); g.fill();
    // faint lower shadow seam meeting the lilac skirt
    g.fillStyle='rgba(30,12,56,0.26)'; g.fillRect(0, 246, 512, 10);
  });
}
let crownGeo = null;
function getCrownGeo(){   // lumpy sphere used for tree crowns, bushes and boulders
  if(crownGeo) return crownGeo; const g=new THREE.SphereGeometry(1,12,9), p=g.attributes.position;
  for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), f=1+0.22*Math.sin(x*5.1+1)*Math.sin(y*4.3+2)*Math.sin(z*4.7)+0.12*Math.sin(x*11+y*7)*Math.sin(z*9+y*5); p.setXYZ(i,x*f,y*f,z*f); }
  g.computeVertexNormals(); return crownGeo = g;
}

