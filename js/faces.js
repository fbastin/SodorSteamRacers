// Sodor Steam Racers · engine faces: per-engine expressions, painted faces, and the sculpted 3D faces of the realistic style
'use strict';
/* ---------- character faces (per-engine profiles, 4-layer eye occlusion + 3D nose) ---------- */
const FACE_SPEC = {
  Thomas: { shape:'round',  ex:21,   ey:50, erx:15.5, ery:18.5, topLid:0.10, botLid:0.04, lidTilt:0,    lashes:'none', iris:'#2a3240', brow:'cheeky',    mouth:'cheeky',    cheeks:'rosy',     nose:{y:69, rx:0.135, ry:0.125, rz:0.15, tipY:0.0} },
  Percy:  { shape:'round',  ex:22,   ey:52, erx:17,   ery:19,   topLid:0.02, botLid:0.00, lidTilt:0,    lashes:'none', iris:'#262d36', brow:'innocent',  mouth:'sweet',     cheeks:'plump',    nose:{y:70, rx:0.115, ry:0.11,  rz:0.12, tipY:0.02} },
  Nia:    { shape:'round',  ex:21.5, ey:50, erx:16,   ery:17.5, topLid:0.14, botLid:0.04, lidTilt:0,    lashes:'soft', iris:'#63381e', brow:'warm',      mouth:'beam',      cheeks:'warm',     nose:{y:69, rx:0.14,  ry:0.115, rz:0.14, tipY:0.0}, tone:'warm' },
  James:  { shape:'round',  ex:20,   ey:49, erx:14.5, ery:15,   topLid:0.24, botLid:0.08, lidTilt:1.6,  lashes:'none', iris:'#222632', brow:'vain',      mouth:'smirk',     cheeks:'lean',     nose:{y:68, rx:0.105, ry:0.145, rz:0.18, tipY:-0.02} },
  Gordon: { shape:'round',  ex:20.5, ey:49, erx:14.5, ery:15.5, topLid:0.38, botLid:0.08, lidTilt:0.8,  lashes:'none', iris:'#202634', brow:'stern',     mouth:'dignified', cheeks:'jaw',      nose:{y:68, rx:0.13,  ry:0.165, rz:0.18, tipY:-0.01} },
  Henry:  { shape:'round',  ex:20.5, ey:50, erx:15,   ery:16.5, topLid:0.18, botLid:0.05, lidTilt:-1.5, lashes:'none', iris:'#243029', brow:'worried',   mouth:'gentle',    cheeks:'earnest',  nose:{y:69, rx:0.118, ry:0.158, rz:0.16, tipY:-0.01} },
  Emily:  { shape:'round',  ex:21,   ey:50, erx:15.5, ery:16.5, topLid:0.20, botLid:0.06, lidTilt:-0.8, lashes:'long', iris:'#1e3d33', brow:'elegant',   mouth:'refined',   cheeks:'soft',     nose:{y:69, rx:0.10,  ry:0.13,  rz:0.14, tipY:0.0} },
  Toby:   { shape:'square', ex:21.5, ey:53, erx:14,   ery:14.5, topLid:0.28, botLid:0.08, lidTilt:-2.2, lashes:'none', iris:'#2d323a', brow:'bushy',     mouth:'grandpa',   cheeks:'wrinkles', nose:{y:70, rx:0.145, ry:0.135, rz:0.15, tipY:0.01}, tone:'warm' },
  Diesel: { shape:'square', ex:21,   ey:52, erx:14.5, ery:14,   topLid:0.38, botLid:0.24, lidTilt:3.2,  lashes:'none', iris:'#1a1c24', brow:'devious',   mouth:'devious',   cheeks:'angular',  nose:{y:70, rx:0.095, ry:0.145, rz:0.19, tipY:-0.03}, tone:'steel' },
  Kana:   { shape:'round',  ex:22,   ey:54, erx:17.5, ery:16.0, topLid:0.14, botLid:0.05, lidTilt:-1.0, lashes:'wing', iris:'#b86814', brow:'kana',      mouth:'kana',      cheeks:'kana',     nose:{y:66, rx:0.10,  ry:0.08,  rz:0.11, tipY:0.02}, tone:'kana' },
  Edward: { shape:'round',  ex:20.5, ey:50, erx:14,   ery:14.5, topLid:0.25, botLid:0.08, lidTilt:-1.3, lashes:'none', iris:'#243242', brow:'kind',      mouth:'wise',      cheeks:'kind',     nose:{y:69, rx:0.118, ry:0.15,  rz:0.155, tipY:0.0} },
  Rosie:  { shape:'round',  ex:21,   ey:50, erx:16,   ery:18,   topLid:0.08, botLid:0.02, lidTilt:-0.6, lashes:'long', iris:'#2a3c4a', brow:'warm',      mouth:'sweet',     cheeks:'freckles', nose:{y:69, rx:0.11,  ry:0.105, rz:0.125, tipY:0.01} },
  Rebecca:{ shape:'round',  ex:21,   ey:50, erx:16,   ery:17.5, topLid:0.10, botLid:0.03, lidTilt:-0.9, lashes:'long', iris:'#2f5a86', brow:'warm',      mouth:'beam',      cheeks:'rosy',     nose:{y:69, rx:0.12,  ry:0.115, rz:0.135, tipY:0.0} },
  Lady:   { shape:'round',  ex:21,   ey:50, erx:15.5, ery:17,   topLid:0.16, botLid:0.04, lidTilt:-1.0, lashes:'long', iris:'#6b3d8f', brow:'elegant',   mouth:'sweet',     cheeks:'soft',     nose:{y:69, rx:0.10,  ry:0.10,  rz:0.12, tipY:0.01} },
  Duck:   { shape:'round',  ex:21,   ey:50, erx:15,   ery:16.5, topLid:0.10, botLid:0.04, lidTilt:-0.8, lashes:'none', iris:'#28343f', brow:'kind',      mouth:'cheeky',    cheeks:'rosy',     nose:{y:69, rx:0.125, ry:0.13,  rz:0.15, tipY:0.0} },
  Oliver: { shape:'round',  ex:21,   ey:51, erx:15.5, ery:17.5, topLid:0.12, botLid:0.04, lidTilt:-1.0, lashes:'none', iris:'#2b3a31', brow:'warm',      mouth:'gentle',    cheeks:'plump',    nose:{y:70, rx:0.13,  ry:0.12,  rz:0.14, tipY:0.01} },
  Donald: { shape:'round',  ex:20.5, ey:50, erx:15,   ery:15.5, topLid:0.18, botLid:0.06, lidTilt:-0.5, lashes:'none', iris:'#24313f', brow:'cheeky',    mouth:'wise',      cheeks:'jaw',      nose:{y:69, rx:0.135, ry:0.145, rz:0.165, tipY:0.0}, tone:'warm' },
  Bill:   { shape:'round',  ex:21.5, ey:51, erx:15.5, ery:17,   topLid:0.16, botLid:0.05, lidTilt:1.0,  lashes:'none', iris:'#2a3240', brow:'cheeky',    mouth:'smirk',     cheeks:'rosy',     nose:{y:69, rx:0.125, ry:0.115, rz:0.135, tipY:0.01}, tone:'warm' },
  Ben:    { shape:'round',  ex:21.5, ey:51, erx:16,   ery:17.5, topLid:0.10, botLid:0.04, lidTilt:-0.6, lashes:'none', iris:'#2a3240', brow:'cheeky',    mouth:'cheeky',    cheeks:'rosy',     nose:{y:69, rx:0.125, ry:0.115, rz:0.135, tipY:0.01}, tone:'warm' },
  Mavis:  { shape:'square', ex:21,   ey:52, erx:15,   ery:15.5, topLid:0.18, botLid:0.06, lidTilt:0.5,  lashes:'long', iris:'#3d5a45', brow:'elegant',   mouth:'refined',   cheeks:'soft',     nose:{y:70, rx:0.105, ry:0.125, rz:0.145, tipY:0.0} },
  Cheston:{ shape:'round',  ex:21.5, ey:50, erx:16.5, ery:18.5, topLid:0.02, botLid:0.00, lidTilt:-1.6, lashes:'none', iris:'#244b48', brow:'worried',   mouth:'worried',   cheeks:'earnest',  nose:{y:69, rx:0.12,  ry:0.135, rz:0.15,  tipY:0.0} },
  Douglas:{ shape:'round',  ex:20.5, ey:50, erx:15,   ery:15.5, topLid:0.14, botLid:0.04, lidTilt:-1.1, lashes:'none', iris:'#24313f', brow:'kind',      mouth:'gentle',    cheeks:'jaw',      nose:{y:69, rx:0.135, ry:0.145, rz:0.165, tipY:0.0}, tone:'warm' },
  'Chuff Captain':{ shape:'round', ex:20.5, ey:50, erx:14.5, ery:14.5, topLid:0.34, botLid:0.16, lidTilt:2.8, lashes:'none', iris:'#4d6b48', brow:'devious', mouth:'devious', cheeks:'angular', nose:{y:69, rx:0.105, ry:0.15, rz:0.19, tipY:-0.02}, tone:'steel' },
  Spencer:{ shape:'square', ex:20.5, ey:50, erx:15.5, ery:16.5, topLid:0.14, botLid:0.04, lidTilt:0.6,  lashes:'none', iris:'#242933', brow:'spencer',   mouth:'spencer',   cheeks:'clean',    nose:{y:67, rx:0.13,  ry:0.14,  rz:0.18, tipY:-0.01}, tone:'steel' },
  Hiro:   { shape:'round',  ex:20.5, ey:50, erx:14.5, ery:15,   topLid:0.24, botLid:0.08, lidTilt:-1.2, lashes:'none', iris:'#2e2820', brow:'kind',      mouth:'wise',      cheeks:'jaw',      nose:{y:69, rx:0.135, ry:0.14,  rz:0.16, tipY:0.0}, tone:'warm' },
  Salty:  { shape:'square', ex:21.5, ey:52, erx:14.5, ery:15,   topLid:0.22, botLid:0.08, lidTilt:-1.8, lashes:'none', iris:'#263844', brow:'bushy',     mouth:'beam',      cheeks:'wrinkles', nose:{y:70, rx:0.14,  ry:0.13,  rz:0.15, tipY:0.01}, tone:'warm' },
  'Flying Scotsman':{ shape:'round', ex:20.5, ey:49, erx:14.5, ery:15.5, topLid:0.28, botLid:0.06, lidTilt:1.0, lashes:'none', iris:'#24313f', brow:'stern', mouth:'dignified', cheeks:'jaw', nose:{y:68, rx:0.125, ry:0.16, rz:0.18, tipY:-0.01} },
  Murdoch:{ shape:'round',  ex:20.5, ey:50, erx:14.5, ery:15.5, topLid:0.26, botLid:0.08, lidTilt:-1.2, lashes:'none', iris:'#2c2822', brow:'stern',     mouth:'gentle',    cheeks:'jaw',      nose:{y:69, rx:0.14,  ry:0.15,  rz:0.17, tipY:0.0}, tone:'warm' },
  Stepney:{ shape:'round',  ex:21.5, ey:51, erx:16,   ery:18,   topLid:0.06, botLid:0.02, lidTilt:0,    lashes:'none', iris:'#2a3240', brow:'cheeky',    mouth:'beam',      cheeks:'rosy',     nose:{y:69, rx:0.12,  ry:0.115, rz:0.135, tipY:0.01} },
  Stanley:{ shape:'round',  ex:21,   ey:50, erx:15.5, ery:17.5, topLid:0.10, botLid:0.04, lidTilt:0,    lashes:'none', iris:'#2b3848', brow:'kind',      mouth:'sweet',     cheeks:'rosy',     nose:{y:69, rx:0.12,  ry:0.12,  rz:0.14, tipY:0.0} },
  Charlie:{ shape:'round',  ex:21.5, ey:51, erx:16,   ery:18,   topLid:0.06, botLid:0.02, lidTilt:-0.5, lashes:'none', iris:'#36284a', brow:'cheeky',    mouth:'energetic', cheeks:'plump',    nose:{y:69, rx:0.125, ry:0.115, rz:0.135, tipY:0.02} },
  Whiff:  { shape:'round',  ex:21.5, ey:50, erx:15,   ery:16.5, topLid:0.12, botLid:0.04, lidTilt:-0.8, lashes:'none', iris:'#2b3a30', brow:'kind',      mouth:'gentle',    cheeks:'rosy',     nose:{y:69, rx:0.125, ry:0.12,  rz:0.14, tipY:0.0}, tone:'warm' },
  Harvey: { shape:'round',  ex:21,   ey:50, erx:15,   ery:16,   topLid:0.20, botLid:0.06, lidTilt:-1.0, lashes:'none', iris:'#2e2a24', brow:'bushy',     mouth:'wise',      cheeks:'wrinkles', nose:{y:69, rx:0.14,  ry:0.135, rz:0.16, tipY:0.0}, tone:'warm' },
  Daisy:  { shape:'square', ex:21,   ey:50, erx:15.5, ery:16.5, topLid:0.22, botLid:0.06, lidTilt:1.2,  lashes:'long', iris:'#2a4036', brow:'vain',      mouth:'refined',   cheeks:'soft',     nose:{y:68, rx:0.10,  ry:0.125, rz:0.14, tipY:0.0} },
  Skarloey:{ shape:'round', ex:21.5, ey:51, erx:15.5, ery:17,   topLid:0.14, botLid:0.04, lidTilt:-0.8, lashes:'none', iris:'#2a3240', brow:'kind',      mouth:'wise',      cheeks:'rosy',     nose:{y:69, rx:0.125, ry:0.12,  rz:0.14, tipY:0.0} },
  Rheneas:{ shape:'round',  ex:21,   ey:50, erx:15.5, ery:17,   topLid:0.16, botLid:0.05, lidTilt:-0.5, lashes:'none', iris:'#2d3038', brow:'warm',      mouth:'gentle',    cheeks:'warm',     nose:{y:69, rx:0.125, ry:0.12,  rz:0.14, tipY:0.0}, tone:'warm' },
  'Sir Handel':{ shape:'round', ex:20.5, ey:50, erx:14.5, ery:15.5, topLid:0.28, botLid:0.08, lidTilt:1.4, lashes:'none', iris:'#222a3a', brow:'vain', mouth:'smirk', cheeks:'lean', nose:{y:68, rx:0.11, ry:0.145, rz:0.17, tipY:-0.02} },
  'Peter Sam':{ shape:'round', ex:22, ey:51, erx:16.5, ery:18.5, topLid:0.04, botLid:0.01, lidTilt:0, lashes:'none', iris:'#263830', brow:'innocent', mouth:'beam', cheeks:'plump', nose:{y:70, rx:0.115, ry:0.11, rz:0.13, tipY:0.01} },
  Rusty:  { shape:'square', ex:21,   ey:51, erx:15.5, ery:16.5, topLid:0.08, botLid:0.02, lidTilt:-0.6, lashes:'none', iris:'#2b323b', brow:'warm',      mouth:'sweet',     cheeks:'rosy',     nose:{y:69, rx:0.12,  ry:0.12,  rz:0.14, tipY:0.01}, tone:'warm' },
  Duncan: { shape:'round',  ex:21,   ey:51, erx:14.5, ery:15,   topLid:0.34, botLid:0.14, lidTilt:2.2,  lashes:'none', iris:'#24262e', brow:'stern',     mouth:'worried',   cheeks:'jaw',      nose:{y:69, rx:0.13,  ry:0.135, rz:0.16, tipY:0.0}, tone:'warm' },
  'Diesel 10':{ shape:'square', ex:20.5, ey:50, erx:15, ery:14, topLid:0.42, botLid:0.22, lidTilt:3.6, lashes:'none', iris:'#2a1e14', brow:'devious', mouth:'devious', cheeks:'angular', nose:{y:69, rx:0.11, ry:0.145, rz:0.19, tipY:-0.03}, tone:'steel' },
  Molly:  { shape:'round',  ex:21,   ey:50, erx:15.5, ery:17,   topLid:0.14, botLid:0.04, lidTilt:-1.2, lashes:'long', iris:'#355c4a', brow:'warm',      mouth:'sweet',     cheeks:'soft',     nose:{y:69, rx:0.105, ry:0.115, rz:0.13, tipY:0.0} },
  Neville:{ shape:'round',  ex:21.5, ey:50, erx:16,   ery:18,   topLid:0.06, botLid:0.02, lidTilt:-0.6, lashes:'none', iris:'#283440', brow:'cheeky',    mouth:'beam',      cheeks:'rosy',     nose:{y:69, rx:0.125, ry:0.125, rz:0.145, tipY:0.01} },
  Timothy:{ shape:'round',  ex:21.5, ey:50, erx:16.5, ery:18.5, topLid:0.06, botLid:0.02, lidTilt:-1.0, lashes:'none', iris:'#8fa0b0', brow:'worried',   mouth:'beam',      cheeks:'angular',  nose:{y:69, rx:0.115, ry:0.125, rz:0.14, tipY:0.0}, tone:'ghost' },
  ONE:    { shape:'round',  ex:21,   ey:50, erx:16.5, ery:19,   topLid:0.04, botLid:0.02, lidTilt:2.4,  lashes:'none', iris:'#b81428', brow:'devious',   mouth:'devious',   cheeks:'angular',  nose:{y:69, rx:0.12,  ry:0.13,  rz:0.15, tipY:-0.02}, tone:'void' },
  Robert: { shape:'round',  ex:21,   ey:50, erx:15.5, ery:18,   topLid:0.14, botLid:0.04, lidTilt:-1.8, lashes:'none', iris:'#2d4054', brow:'worried',   mouth:'worried',   cheeks:'earnest',  nose:{y:69, rx:0.13,  ry:0.125, rz:0.15, tipY:0.0} },
  Angus:  { shape:'round',  ex:20.5, ey:50, erx:14.5, ery:15,   topLid:0.32, botLid:0.14, lidTilt:2.6,  lashes:'none', iris:'#382e24', brow:'devious',   mouth:'devious',   cheeks:'lean',     nose:{y:68, rx:0.11,  ry:0.15,  rz:0.18, tipY:-0.02}, tone:'steel' },
};
function faceGrad(g, sp, real, cgi){
  const pal = cgi   // the realistic 3D face is shaded by the light, so its paint stays nearly flat
    ? (sp.tone==='steel' ? ['#c6c7ce','#babcc4','#a2a4ad'] : sp.tone==='warm' ? ['#dad6cf','#cfcbc3','#b6b2aa'] : sp.tone==='kana' ? ['#d4d7de','#c6cad3','#b0b4be'] : sp.tone==='ghost' ? ['#eceef4','#dfe2ec','#c4cad6'] : sp.tone==='void' ? ['#cfc6d8','#beb4ca','#9c90ac'] : ['#d6d7db','#cccdd2','#b6b7be'])
    : sp.tone==='steel'
    ? (real ? ['#cecfd6','#a8aab4','#747782'] : ['#dadbe2','#b8bac4','#8d909c'])
    : sp.tone==='warm'
      ? (real ? ['#e2dfd8','#c3bfb7','#8c8982'] : ['#f1efea','#d6d3cb','#aba79f'])
      : sp.tone==='kana'
        ? (real ? ['#d2d5dd','#bcc0ca','#989ca8'] : ['#dfe2e8','#c8ccd4','#a4a8b4'])
      : sp.tone==='ghost'
        ? (real ? ['#eef0f5','#d8dde8','#b2b9c8'] : ['#f6f8fc','#e2e6f0','#c2c8d8'])
      : sp.tone==='void'
        ? (real ? ['#d4cadc','#b0a4be','#766a88'] : ['#e0d6e8','#bfb2ce','#8e80a2'])
        : (real ? ['#e0e1e4','#bebfc5','#868890'] : ['#f3f3f6','#d5d6dc','#a8aab4']);
  const gr = g.createRadialGradient(54,46,6,64,64,65);
  gr.addColorStop(0,pal[0]); gr.addColorStop(0.66,pal[1]); gr.addColorStop(1,pal[2]);
  return gr;
}
function faceShapePath(g, shape, pad=2){
  g.beginPath();
  if(shape==='square'){ const s=pad, w=128-2*pad, r=13;
    g.moveTo(s+r,s); g.lineTo(s+w-r,s); g.quadraticCurveTo(s+w,s,s+w,s+r);
    g.lineTo(s+w,s+w-r); g.quadraticCurveTo(s+w,s+w,s+w-r,s+w);
    g.lineTo(s+r,s+w); g.quadraticCurveTo(s,s+w,s,s+w-r);
    g.lineTo(s,s+r); g.quadraticCurveTo(s,s,s+r,s); g.closePath();
  } else g.arc(64,64,64-pad,0,Math.PI*2);
}
function getFacePair(name, real, cgi=false){   // cgi: the realistic 3D face, whose eyes, eyelids and lashes are geometry
  const key = name+'|'+(real?1:0)+(cgi?'|cgi':'');
  if(texCache[key]) return texCache[key];
  const sp = FACE_SPEC[name] || FACE_SPEC.Thomas;
  const rx = sp.erx * (cgi ? 0.95 : real ? 0.80 : 1.0), ry = sp.ery * (cgi ? 0.8 : real ? 0.68 : 1.0);
  const eyeL = {x:64-sp.ex, y:sp.ey}, eyeR = {x:64+sp.ex, y:sp.ey};
  const noseCol = sp.tone==='steel' ? (real ? 0xaaacb6 : 0xc0c2cb) : sp.tone==='warm' ? (real ? 0xcac6be : 0xdedbd3) : sp.tone==='kana' ? (real ? 0xc2c6cf : 0xd0d4dc) : sp.tone==='ghost' ? (real ? 0xe4e7f0 : 0xf2f4fa) : sp.tone==='void' ? (real ? 0xb4a8c2 : 0xc6bad6) : (real ? 0xc8c9cf : 0xe0e1e6);

  const drawBase = (g)=>{ g.scale(2,2);
    if(sp.shape!=='bullet'){
      g.fillStyle = faceGrad(g, sp, real, cgi);
      faceShapePath(g, sp.shape, 1.5); g.fill();
      // subtle face structure shading (jaw/forehead/cheekbone)
      if(sp.cheeks==='jaw'){
        for(const sx of [-1,1]){ const jg=g.createRadialGradient(64+sx*38,98,2,64+sx*38,98,20); jg.addColorStop(0,'rgba(55,58,68,.20)'); jg.addColorStop(1,'rgba(55,58,68,0)'); g.fillStyle=jg; g.beginPath(); g.arc(64+sx*38,98,20,0,7); g.fill(); }
        g.fillStyle='rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(64,114,20,6,0,0,7); g.fill();
      } else if(sp.cheeks==='lean'||sp.cheeks==='angular'){
        for(const sx of [-1,1]){ const jg=g.createRadialGradient(64+sx*44,82,2,64+sx*44,82,22); jg.addColorStop(0,'rgba(45,48,58,.22)'); jg.addColorStop(1,'rgba(45,48,58,0)'); g.fillStyle=jg; g.beginPath(); g.arc(64+sx*44,82,22,0,7); g.fill(); }
      } else if(sp.cheeks==='plump'){
        g.fillStyle='rgba(255,255,255,.22)'; for(const cx of [28,100]){ g.beginPath(); g.arc(cx,77,13,0,7); g.fill(); }
      }
      for(const e of [eyeL,eyeR]){
        const sg = g.createRadialGradient(e.x,e.y,rx*0.4,e.x,e.y,rx*1.5);
        sg.addColorStop(0,cgi?'rgba(45,48,58,.16)':'rgba(45,48,58,.32)'); sg.addColorStop(1,'rgba(45,48,58,0)');
        g.fillStyle=sg; g.beginPath(); g.ellipse(e.x,e.y,rx*1.45,ry*1.35,0,0,7); g.fill();
      }
    }
    // white eye sclera (slightly larger than visible opening so eyelid overlay seals cleanly)
    if(!cgi) for(const e of [eyeL,eyeR]){
      g.fillStyle = real ? '#f6f6f2' : '#ffffff';
      g.beginPath(); g.ellipse(e.x,e.y,rx*(sp.shape==='bullet'?1.12:1.04),ry*(sp.shape==='bullet'?1.06:1.04),0,0,7); g.fill();
    }
  };

  const drawOver = (g)=>{ g.scale(2,2);
    // 1. Eyelids masking top & bottom of eye openings so pupils move cleanly underneath
    for(const side of [-1,1]){
      const e = side<0 ? eyeL : eyeR;
      const tilt = sp.lidTilt; // + = inner down (scowl), - = outer droop
      const topY0 = e.y - ry + ry*2*sp.topLid - tilt;
      const topY1 = e.y - ry + ry*2*sp.topLid + tilt;
      const botY0 = e.y + ry - ry*2*sp.botLid + tilt*0.4;
      const botY1 = e.y + ry - ry*2*sp.botLid - tilt*0.4;
      const lx = e.x - rx*1.12, rx2 = e.x + rx*1.12;
      if(!cgi){
      // upper eyelid mask
      if(sp.topLid>0.01 || Math.abs(tilt)>0.1){
        g.save();
        g.beginPath(); g.ellipse(e.x,e.y,rx*1.08,ry*1.08,0,0,7); g.clip();
        g.beginPath(); g.moveTo(lx,e.y-ry*1.3); g.lineTo(rx2,e.y-ry*1.3);
        g.lineTo(rx2, side<0?topY1:topY0);
        g.quadraticCurveTo(e.x, (topY0+topY1)/2 - ry*(sp.topLid>0.3?0.05:0.18), lx, side<0?topY0:topY1);
        g.closePath();
        if(sp.shape==='bullet'){ g.fillStyle = real ? '#8f49cf' : '#9b54db'; }
        else g.fillStyle = faceGrad(g, sp, real);
        g.fill();
        g.fillStyle='rgba(40,42,54,.18)'; g.fill();
        g.restore();
      }
      // lower eyelid mask
      if(sp.botLid>0.01){
        g.save();
        g.beginPath(); g.ellipse(e.x,e.y,rx*1.08,ry*1.08,0,0,7); g.clip();
        g.beginPath(); g.moveTo(lx,e.y+ry*1.3); g.lineTo(rx2,e.y+ry*1.3);
        g.lineTo(rx2, side<0?botY1:botY0);
        g.quadraticCurveTo(e.x, (botY0+botY1)/2 + ry*0.08, lx, side<0?botY0:botY1);
        g.closePath();
        g.fillStyle = sp.shape==='bullet' ? (real ? '#8f49cf' : '#9b54db') : faceGrad(g, sp, real);
        g.fill();
        g.restore();
      }
      // outer socket rim so iris never leaks outside eye oval (skip full round circle for Kana's sleek almond eyes)
      if(sp.lashes!=='wing'){
        g.strokeStyle = sp.shape==='bullet' ? '#2c154a' : (real ? '#3b3e48' : '#252834');
        g.lineWidth = real ? 1.8 : 2.6;
        g.beginPath(); g.ellipse(e.x,e.y,rx*1.02,ry*1.02,0,0,7); g.stroke();
      }
      // crisp upper eyelid lash line (bold winged anime arch for Kana)
      const uyL = side<0?topY0:topY1, uyR = side<0?topY1:topY0, uyMid = (uyL+uyR)/2 - ry*(sp.lashes==='wing'?0.42:sp.topLid>0.3?0.05:0.18);
      if(sp.topLid>0.02 || Math.abs(tilt)>0.1 || sp.lashes!=='none'){
        g.strokeStyle = sp.shape==='bullet' ? '#1e0c36' : sp.lashes==='wing' ? '#181922' : '#242733';
        g.lineWidth = sp.shape==='bullet' ? 3.8 : sp.lashes==='wing' ? 3.2 : sp.lashes==='long' ? (real?2.4:3.2) : (real?2.0:2.6);
        g.lineCap='round'; g.beginPath();
        if(sp.topLid<=0.02 && Math.abs(tilt)<=0.1){
          g.ellipse(e.x,e.y,rx*1.02,ry*1.02,0,Math.PI*1.08,Math.PI*1.92);
        } else {
          g.moveTo(e.x-rx*0.98, uyL); g.quadraticCurveTo(e.x, uyMid, e.x+rx*0.98, uyR);
        }
        g.stroke();
      }
      if(sp.lashes==='wing'){
        g.strokeStyle='rgba(40,42,54,.45)'; g.lineWidth=1.4; g.beginPath();
        g.moveTo(e.x-rx*0.80, e.y+ry*0.72); g.quadraticCurveTo(e.x, e.y+ry*0.98, e.x+rx*0.80, e.y+ry*0.72); g.stroke();
      } else if(sp.botLid>0.02){
        const byL = side<0?botY0:botY1, byR = side<0?botY1:botY0;
        g.strokeStyle='#343744'; g.lineWidth=real?1.5:2.2; g.beginPath();
        g.moveTo(e.x-rx*0.94, byL); g.quadraticCurveTo(e.x,(byL+byR)/2+ry*0.08,e.x+rx*0.94,byR); g.stroke();
      }
      // feminine eyelashes
      if(sp.lashes==='wing'){
        const ox = e.x + side*rx*0.92, oy = (side<0?uyL:uyR);
        g.fillStyle = '#181922';
        g.beginPath(); g.moveTo(ox - side*rx*0.35, oy - 1.5); g.lineTo(ox + side*8.5, oy - 5.2); g.lineTo(ox, oy + 2.2); g.closePath(); g.fill();
      } else if(sp.lashes!=='none'){
        const len = sp.lashes==='long' ? (real?5.5:7.0) : (real?3.8:4.8);
        const ox = e.x + side*rx*0.86, oy = (side<0?uyL:uyR);
        g.strokeStyle = sp.shape==='bullet' ? '#251042' : '#232632';
        g.lineWidth = real ? 1.8 : 2.3; g.lineCap='round';
        for(let k=0;k<(sp.lashes==='long'?3:2);k++){
          const bx = ox - side*k*3.2, by = oy - k*2.5;
          g.beginPath(); g.moveTo(bx,by); g.lineTo(bx + side*(len-k*0.6), by - len*0.55 - k*0.8); g.stroke();
        }
      }
      }
      // crow's feet / under-eye creases for older engines
      if(sp.cheeks==='wrinkles' || sp.cheeks==='kind'){
        g.strokeStyle = real ? 'rgba(65,68,78,.45)' : 'rgba(55,58,68,.38)';
        g.lineWidth = 1.4; g.lineCap='round';
        const cx2 = e.x + side*(rx*1.1);
        g.beginPath(); g.moveTo(cx2,e.y+1); g.lineTo(cx2+side*5,e.y-1.5);
        g.moveTo(cx2,e.y+4.5); g.lineTo(cx2+side*4.5,e.y+5.5); g.stroke();
        if(sp.cheeks==='wrinkles'){ g.strokeStyle='rgba(85,88,98,.28)'; g.beginPath(); g.arc(e.x, e.y+ry*0.92, rx*0.7, 0.5, Math.PI-0.5); g.stroke(); }
      }
    }

    // 2. Eyebrows (distinct shape, weight, colour)
    const bStroke = (w, col) => { g.strokeStyle=col; g.lineWidth=w; g.lineCap='round'; g.lineJoin='round'; };
    if(sp.brow==='bushy'){
      for(const s of [-1,1]){
        const cx = 64 + s*22, by = 28;
        g.fillStyle = '#ffffff';
        g.strokeStyle = real ? '#464852' : '#262934'; g.lineWidth = real ? 2.0 : 2.5;
        g.beginPath(); g.moveTo(cx-s*16,by+5); g.quadraticCurveTo(cx-s*2,by-10,cx+s*16,by+3);
        g.quadraticCurveTo(cx,by+9,cx-s*16,by+5); g.fill(); g.stroke();
        // brow hair texture lines
        g.strokeStyle='rgba(120,124,136,.55)'; g.lineWidth=1.1;
        g.beginPath(); g.moveTo(cx-s*9,by+1); g.lineTo(cx-s*4,by-3); g.moveTo(cx+s*2,by); g.lineTo(cx+s*8,by-1); g.stroke();
      }
    } else if(sp.brow==='devious'){
      bStroke(real?4.5:5.8, '#1a1c24');
      g.beginPath(); g.moveTo(22,25); g.lineTo(57,38); g.moveTo(106,25); g.lineTo(71,38); g.stroke();
      g.strokeStyle='rgba(40,42,52,.45)'; g.lineWidth=1.6; g.beginPath(); g.moveTo(61,35); g.lineTo(61,43); g.moveTo(67,35); g.lineTo(67,43); g.stroke();
    } else if(sp.brow==='stern'){
      bStroke(real?4.6:5.6, '#262934');
      g.beginPath(); g.moveTo(25,31); g.quadraticCurveTo(42,26,57,33); g.moveTo(103,31); g.quadraticCurveTo(86,26,71,33); g.stroke();
    } else if(sp.brow==='spencer'){
      bStroke(real?2.6:3.4, '#22252e');
      g.beginPath(); g.moveTo(26,28); g.quadraticCurveTo(42,19,56,26); g.moveTo(102,28); g.quadraticCurveTo(86,19,72,26); g.stroke();
    } else if(sp.brow==='vain'){
      bStroke(real?3.4:4.5, '#252834');
      g.beginPath(); g.moveTo(26,30); g.quadraticCurveTo(38,16,56,28); g.moveTo(102,30); g.quadraticCurveTo(90,16,72,28); g.stroke();
    } else if(sp.brow==='worried'){
      bStroke(real?3.6:4.6, '#2b2e3a');
      g.beginPath(); g.moveTo(24,33); g.quadraticCurveTo(40,29,56,24); g.moveTo(104,33); g.quadraticCurveTo(88,29,72,24); g.stroke();
      g.strokeStyle='rgba(55,58,68,.35)'; g.lineWidth=1.4; g.beginPath(); g.moveTo(64,29); g.lineTo(64,37); g.stroke();
    } else if(sp.brow==='elegant'){
      bStroke(real?2.3:3.0, '#232632');
      g.beginPath(); g.moveTo(26,27); g.quadraticCurveTo(42,17,56,26); g.moveTo(102,27); g.quadraticCurveTo(86,17,72,26); g.stroke();
    } else if(sp.brow==='kana'){
      g.fillStyle='#191a22';
      for(const s of [-1,1]){
        const x0=64+s*11, x1=64+s*33;
        g.beginPath(); g.moveTo(x0,31); g.quadraticCurveTo(64+s*22,22,x1,29);
        g.quadraticCurveTo(64+s*22,27,x0,34); g.closePath(); g.fill();
      }
    } else if(sp.brow==='sporty'){
      bStroke(real?3.8:4.8, '#2b134a');
      g.beginPath(); g.moveTo(22,22); g.quadraticCurveTo(38,13,56,21); g.moveTo(106,22); g.quadraticCurveTo(90,13,72,21); g.stroke();
    } else if(sp.brow==='innocent'){
      bStroke(real?3.4:4.6, '#282b36');
      g.beginPath(); g.moveTo(27,25); g.quadraticCurveTo(42,15,55,23); g.moveTo(101,25); g.quadraticCurveTo(86,15,73,23); g.stroke();
    } else if(sp.brow==='kind'){
      bStroke(real?3.3:4.4, '#2d303c');
      g.beginPath(); g.moveTo(26,30); g.quadraticCurveTo(42,22,56,27); g.moveTo(102,30); g.quadraticCurveTo(86,22,72,27); g.stroke();
    } else if(sp.brow==='warm'){
      bStroke(real?3.4:4.5, '#2b2626');
      g.beginPath(); g.moveTo(26,27); g.quadraticCurveTo(42,18,56,26); g.moveTo(102,27); g.quadraticCurveTo(86,18,72,26); g.stroke();
    } else { // cheeky (Thomas)
      bStroke(real?4.0:5.2, '#242732');
      g.beginPath(); g.moveTo(25,26); g.quadraticCurveTo(42,14,57,24); g.moveTo(103,26); g.quadraticCurveTo(86,16,71,25); g.stroke();
    }

    // 3. Subtle painted nose-base shadow so the 3D sculpted nose integrates smoothly
    if(sp.shape!=='bullet'){
      const ny = sp.nose.y + 5;
      const ng = g.createRadialGradient(64,ny,2,64,ny,13);
      ng.addColorStop(0,'rgba(40,42,54,.28)'); ng.addColorStop(1,'rgba(40,42,54,0)');
      g.fillStyle=ng; g.beginPath(); g.ellipse(64,ny,11,7,0,0,7); g.fill();
    } else {
      // cute subtle AEG button nose highlight & tiny underside curve (no bulging marble)
      g.fillStyle='rgba(255,235,255,0.28)'; g.beginPath(); g.ellipse(64,sp.nose.y-1,4.5,2.6,0,0,7); g.fill();
      g.strokeStyle='rgba(36,12,64,0.48)'; g.lineWidth=1.8; g.lineCap='round'; g.beginPath(); g.arc(64,sp.nose.y+1.5,4.2,0.35,Math.PI-0.35); g.stroke();
    }

    // 4. Cheeks / blush / facial folds
    if(sp.cheeks==='rosy' || sp.cheeks==='plump' || sp.cheeks==='soft' || sp.cheeks==='freckles'){
      g.fillStyle = real ? 'rgba(220,120,135,.22)' : 'rgba(255,120,145,.36)';
      for(const cx of [23,105]){ g.beginPath(); g.arc(cx,80,sp.cheeks==='plump'?10:8,0,7); g.fill(); }
      if(sp.cheeks==='freckles'){
        g.fillStyle = real ? 'rgba(110,68,52,.42)' : 'rgba(120,68,52,.50)';
        for(const sx of [-1,1]) for(const [dx,dy] of [[0,0],[5,2],[-4,3],[2,-4],[7,-2]]){
          g.beginPath(); g.arc(64+sx*(30+dx), 77+dy, 1.35, 0, 7); g.fill();
        }
      }
    } else if(sp.cheeks==='blush'){
      g.fillStyle='rgba(255,130,195,.34)';
      for(const cx of [21,107]){ g.beginPath(); g.ellipse(cx,77,9,5.5,0,0,7); g.fill(); }
    } else if(sp.cheeks==='warm'){
      g.fillStyle = real ? 'rgba(215,135,115,.22)' : 'rgba(255,145,120,.32)';
      for(const cx of [24,104]){ g.beginPath(); g.arc(cx,79,8.5,0,7); g.fill(); }
    }
    if(sp.cheeks==='wrinkles' || sp.cheeks==='kind' || sp.cheeks==='jaw'){
      g.strokeStyle='rgba(55,58,68,.38)'; g.lineWidth=1.8; g.lineCap='round';
      g.beginPath(); g.arc(38,91,8,-0.5,1.25); g.moveTo(90,98); g.arc(90,91,8,Math.PI-1.25,Math.PI+0.5); g.stroke();
    }

    // 5. Distinct Mouths
    const drawOpenSmile = (w, h, y, teeth, tongue, strokeW) => {   // the outline's lowest point is y+h/2
      const mouth = new Path2D(); mouth.moveTo(64-w,y); mouth.quadraticCurveTo(64,y+5,64+w,y); mouth.quadraticCurveTo(64,y+h,64-w,y);
      g.fillStyle='#5c1c27'; g.fill(mouth);
      g.save(); g.clip(mouth);   // the teeth and tongue stay inside the mouth, under its outline
      if(teeth && !cgi){ g.fillStyle='#fff'; g.beginPath(); g.moveTo(64-w*0.76,y+2.5); g.quadraticCurveTo(64,y+6.2,64+w*0.76,y+2.5);
        g.lineTo(64+w*0.64,y+7.5); g.quadraticCurveTo(64,y+11,64-w*0.64,y+7.5); g.closePath(); g.fill(); }
      if(tongue && !cgi){ g.fillStyle='#ff7d8d'; g.beginPath(); g.ellipse(64,y+h*0.42,w*0.33,h*0.14,0,0,7); g.fill(); }
      g.restore();
      g.strokeStyle = sp.shape==='bullet' ? '#2c134a' : '#2a2d38'; g.lineWidth=strokeW; g.lineJoin='round'; g.stroke(mouth);
    };
    const m = sp.mouth;
    if(m==='devious'){
      g.strokeStyle='#22242e'; g.lineWidth=real?3.2:4.0; g.lineCap='round';
      g.beginPath(); g.moveTo(41,96); g.quadraticCurveTo(66,97,89,86); g.stroke();
      g.strokeStyle='rgba(35,37,48,.55)'; g.lineWidth=1.8;
      g.beginPath(); g.moveTo(86,82); g.quadraticCurveTo(92,86,90,92); g.moveTo(54,103); g.quadraticCurveTo(65,105,74,101); g.stroke();
    } else if(m==='spencer'){
      g.strokeStyle='#2b2e3a'; g.lineWidth=real?2.6:3.2; g.lineCap='round';
      g.beginPath(); g.moveTo(43,92); g.quadraticCurveTo(64,104,85,90); g.stroke();
      g.strokeStyle='rgba(70,72,84,.30)'; g.lineWidth=1.4;
      g.beginPath(); g.moveTo(54,100); g.quadraticCurveTo(64,103,74,100); g.stroke();
    } else if(m==='smirk'){
      g.strokeStyle='#2b2e3a'; g.lineWidth=real?3.0:3.6; g.lineCap='round';
      g.beginPath(); g.moveTo(43,94); g.quadraticCurveTo(69,98,89,84); g.stroke();
      g.strokeStyle='rgba(70,72,84,.35)'; g.lineWidth=1.5;
      g.beginPath(); g.arc(88,83,4,-1.0,0.9); g.moveTo(57,102); g.quadraticCurveTo(66,104,74,101); g.stroke();
    } else if(m==='dignified'){
      g.strokeStyle='#2e303c'; g.lineWidth=real?3.2:3.8; g.lineCap='round';
      g.beginPath(); g.moveTo(41,96); g.quadraticCurveTo(64,90,87,96); g.stroke();
      g.strokeStyle='rgba(50,52,62,.42)'; g.lineWidth=1.8;
      g.beginPath(); g.moveTo(52,104); g.quadraticCurveTo(64,107,76,104); g.moveTo(40,92); g.lineTo(38,99); g.moveTo(88,92); g.lineTo(90,99); g.stroke();
    } else if(m==='refined'){
      if(real){
        g.strokeStyle='#383a44'; g.lineWidth=2.6; g.lineCap='round';
        g.beginPath(); g.moveTo(44,91); g.quadraticCurveTo(64,103,84,91); g.stroke();
        g.strokeStyle='rgba(190,115,125,.42)'; g.lineWidth=2.0;
        g.beginPath(); g.moveTo(51,94); g.quadraticCurveTo(64,101,77,94); g.stroke();
      } else {
        g.strokeStyle='#2c2f3b'; g.lineWidth=3.2; g.lineCap='round';
        g.beginPath(); g.moveTo(42,90); g.quadraticCurveTo(64,105,86,90); g.stroke();
        g.fillStyle='rgba(255,145,160,.4)'; g.beginPath(); g.ellipse(64,97,9,2.5,0,0,7); g.fill();
      }
    } else if(m==='worried'){
      g.strokeStyle='#2b2e3a'; g.lineWidth=real?2.8:3.4; g.lineCap='round';
      g.beginPath(); g.moveTo(41,98); g.quadraticCurveTo(64,86,87,98); g.stroke();
      g.strokeStyle='rgba(55,58,68,.38)'; g.lineWidth=1.6;
      g.beginPath(); g.moveTo(52,103); g.quadraticCurveTo(64,99,76,103); g.stroke();
    } else if(m==='grandpa' || m==='wise' || m==='gentle'){
      g.strokeStyle='#30333e'; g.lineWidth=real?2.8:3.4; g.lineCap='round';
      g.beginPath(); g.moveTo(41,90); g.quadraticCurveTo(64,m==='gentle'?102:107,87,90); g.stroke();
      g.strokeStyle='rgba(60,62,74,.38)'; g.lineWidth=1.6;
      g.beginPath(); g.arc(40,89,4,2.1,4.1); g.moveTo(88,85); g.arc(88,89,4,-1.0,1.0); g.stroke();
    } else if(m==='kana'){
      g.strokeStyle='#2c2f3a'; g.lineWidth=real?2.3:2.8; g.lineCap='round';
      g.beginPath(); g.moveTo(46,87); g.quadraticCurveTo(64,99,82,87); g.stroke();
      g.strokeStyle='rgba(55,58,68,.42)'; g.lineWidth=1.5;
      g.beginPath(); g.arc(46,86,3.5,2.0,3.9); g.moveTo(85,84); g.arc(82,86,3.5,-0.8,1.1); g.stroke();
    } else if(m==='energetic'){
      drawOpenSmile(28, 34, 86, true, true, real?2.4:3.0);
    } else if(m==='sweet'){
      if(real){ drawOpenSmile(21, 24, 90, true, false, 2.2); }
      else { drawOpenSmile(25, 32, 87, true, true, 2.8); }
    } else if(m==='beam'){
      if(real){ drawOpenSmile(25, 25, 89, true, false, 2.2); }
      else { drawOpenSmile(28, 34, 86, true, true, 2.8); }
    } else { // cheeky (Thomas)
      if(real){ drawOpenSmile(24, 24, 89, true, false, 2.4); }
      else { drawOpenSmile(28, 36, 85, true, true, 2.8); }
      g.strokeStyle='rgba(55,58,68,.35)'; g.lineWidth=1.6;
      g.beginPath(); g.arc(35,88,5,1.8,4.0); g.moveTo(93,83); g.arc(93,88,5,-0.9,1.3); g.stroke();
    }

    // 6. Outer rim border
    if(sp.shape!=='bullet'){
      g.strokeStyle = sp.shape==='square' ? '#363842' : (real?'#4e5058':'#363844');
      g.lineWidth = real ? 2.2 : 3.0;
      faceShapePath(g, sp.shape, 2); g.stroke();
    }
  };

  if(cgi) return texCache[key] = { tex:canvasTex(512,512,g=>{ for(const d of [drawBase,drawOver]){ g.save(); g.scale(2,2); d(g); g.restore(); } }), eyeL, eyeR, sp, rx, ry, noseCol };
  const base = canvasTex(256,256,drawBase), over = canvasTex(256,256,drawOver);
  return texCache[key] = { base, over, eyeL, eyeR, sp, rx, ry, noseCol };
}

/* ---------- realistic faces, as in the CGI series: a sculpted relief, glossy eyeballs that turn, eyelids and lashes ---------- */
function faceDome(x, y, square){   // unit coordinates (1 = the face's edge): a spherical cap 0.24 high
  const r = square ? Math.pow(x**4 + y**4, 0.25) : Math.hypot(x, y);
  return r >= 1 ? 0 : Math.sqrt(4.8545 - r*r) - 1.9633;
}
const MOUTH_3D = {   // the mouths as the realistic painted face draws them, on its 128-px face
  energetic:{open:[28,34,86]}, sweet:{open:[21,24,90]}, beam:{open:[25,25,89]}, cheeky:{open:[24,24,89]},   // open smiles: half-width, height, top
  kana:{line:[46,87,64,99,82,87]},
  devious:{line:[41,96,66,97,89,86]}, spencer:{line:[43,92,64,104,85,90]}, smirk:{line:[43,94,69,98,89,84]}, dignified:{line:[41,96,64,90,87,96]}, refined:{line:[44,91,64,103,84,91]},   // closed: a quadratic curve
  grandpa:{line:[41,90,64,107,87,90]}, wise:{line:[41,90,64,107,87,90]}, gentle:{line:[41,90,64,102,87,90]}, worried:{line:[41,98,64,86,87,98]} };
const sstep = (a, b, v) => { const t = clamp((v-a)/(b-a), 0, 1); return t*t*(3-2*t); };
function mouthRelief(M, px, py){   // in 128-px face coordinates: the cavity and lips of an open smile, or the crease and lips of a closed mouth
  if(M.open){ const [w, hh, y0] = M.open, t = (px-(64-w))/(2*w);
    const top = y0 + 10*t*(1-t), bot = y0 + 2*hh*t*(1-t), inT = t>0 && t<1;   // the painted outline: two quadratic curves between the corners
    const inside = inT ? sstep(-0.5, 2.5, Math.min(py-top, bot-py)) * sstep(0, 0.05, t) * sstep(1, 0.95, t) : 0;
    const edge = inT ? Math.min(Math.abs(py-top), Math.abs(py-bot)) : Math.min(Math.hypot(px-(64-w), py-y0), Math.hypot(px-(64+w), py-y0));
    return -0.13*inside + 0.03*Math.exp(-edge*edge/5.1)*(1-inside);
  }
  const [x0, y0, cx, cy, x1, y1] = M.line, b = 2*(cx-x0), a = x0-2*cx+x1;
  const t = 2*(px-x0) / (b + Math.sqrt(Math.max(0, b*b + 4*a*(px-x0))));   // where the curve passes px: x0 + b*t + a*t² = px, solved for t
  const win = sstep(-0.02, 0.06, t) * sstep(1.02, 0.94, t);
  const d = py - ((1-t)*(1-t)*y0 + 2*(1-t)*t*cy + t*t*y1);   // below the line when positive
  return win * (-0.022*Math.exp(-d*d/2.4) + 0.025*Math.exp(-((d-3.2)**2)/6.5) + 0.012*Math.exp(-((d+2.8)**2)/5.1));
}
function getFaceRelief(name){   // the face as a displaced grid of radius 1, with its height function and eyes; cached per engine
  const k = 'faceRelief|'+name; if(texCache[k]) return texCache[k];
  const sp = FACE_SPEC[name] || FACE_SPEC.Thomas, square = sp.shape==='square';
  const g2 = (x,y,cx,cy,sx,sy) => Math.exp(-((x-cx)**2/(2*sx*sx) + (y-cy)**2/(2*sy*sy)));
  const U = v => v/64-1, V = v => 1-v/64;   // 128-px face drawing to unit coordinates
  const eyes = [-1,1].map(s => ({ side:s, x:U(64+s*sp.ex), y:V(sp.ey), rx:sp.erx*0.95/64, ry:sp.ery*0.8/64 }));   // the same eye size as getFacePair's cgi faces
  const mouth = MOUTH_3D[sp.mouth] || MOUTH_3D.cheeky, L = mouth.line;
  const my = mouth.open ? V(mouth.open[2] + mouth.open[1]*0.3) : V((L[1] + 2*L[3] + L[5])/4);   // the middle of the mouth: of a closed one, its curve halfway along
  const cheek = {plump:0.07, rosy:0.05, soft:0.045, freckles:0.05, warm:0.05, blush:0.05, kana:0.035, kind:0.04, wrinkles:0.035, jaw:0.03, lean:0.015, angular:0.01}[sp.cheeks] ?? 0.04;
  const h = (x, y, withMouth=true) => {   // without the mouth: the surface the lips close over, for placing the teeth
    const base = faceDome(x, y, square); if(base<=0) return 0;
    const r = square ? Math.pow(x**4+y**4,0.25) : Math.hypot(x,y);
    let f = 1.3*cheek*(g2(x,y,-0.55,-0.28,0.2,0.18)+g2(x,y,0.55,-0.28,0.2,0.18))   // cheeks
      + 0.055*g2(x,y,0,my-0.02,0.42,0.2)                                       // the muzzle round the mouth
      + 0.03*g2(x,y,0,-0.8,0.25,0.12) + 0.02*g2(x,y,0,0.05,0.07,0.18);         // chin, bridge of the nose
    for(const e of eyes) f += 0.06*g2(x,y,e.x,e.y+e.ry+0.1,e.rx*1.1,0.06) - 0.09*g2(x,y,e.x,e.y,e.rx*0.95,e.ry*0.95);   // brow ridge, eye socket
    if(withMouth) f += mouthRelief(mouth, (x+1)*64, (1-y)*64);
    return base + f*Math.min(1,(1-r)/0.16);   // the features fade out before the edge
  };
  // the grid: denser round the mouth where the lips need relief, coarser elsewhere (48 x 44 squares)
  const runs = (...rs) => { const a = [rs[0][0]]; for(const [from, to, n] of rs) for(let i=1;i<=n;i++) a.push(from + (to-from)*i/n); return a; };
  const xs = runs([-1,-0.5,6], [-0.5,0.5,36], [0.5,1,6]), ys = runs([1,-0.18,18], [-0.18,-0.78,22], [-0.78,-1,4]);   // ys from the top, as PlaneGeometry orders its rows
  const geo = new THREE.PlaneGeometry(2,2,xs.length-1,ys.length-1), p = geo.attributes.position, uv = geo.attributes.uv;
  for(let i=0;i<p.count;i++){ const x = xs[i%xs.length], y = ys[Math.floor(i/xs.length)]; p.setXYZ(i, x, y, h(x,y)); uv.setXY(i, (x+1)/2, (y+1)/2); }
  geo.computeVertexNormals();
  return texCache[k] = { geo, h, eyes, square, mouth };
}
const EYE_GEO = new THREE.SphereGeometry(1,20,14).rotateX(Math.PI/2);   // its pole, where the pupil is drawn, looks forward
function getEyeTex(iris){   // the eyeball unrolled: rows are angles from the front, so the pupil, iris and rim are bands
  const k='eyeTex|'+iris; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(64,256,(g,w,h)=>{
    const row = deg => deg/180*h, ip = row(20), ii = row(37), ic = new THREE.Color(iris);
    g.fillStyle='#f4f4f0'; g.fillRect(0,0,w,h);
    const sc=g.createLinearGradient(0,ii,0,h); sc.addColorStop(0,'rgba(0,0,0,0)'); sc.addColorStop(1,'rgba(120,110,110,.35)'); g.fillStyle=sc; g.fillRect(0,ii,w,h-ii);
    const gr=g.createLinearGradient(0,ip,0,ii); gr.addColorStop(0,'#'+ic.clone().lerp(new THREE.Color(0xffffff),0.12).getHexString()); gr.addColorStop(0.7,iris); gr.addColorStop(1,'#'+ic.clone().multiplyScalar(0.55).getHexString());
    g.fillStyle=gr; g.fillRect(0,ip,w,ii-ip);
    for(let x=0;x<w;x+=2){ g.fillStyle = x%4 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.14)'; g.fillRect(x,ip,1,ii-ip); }   // fibres of the iris
    g.fillStyle='rgba(16,18,24,.85)'; g.fillRect(0,ii-row(2.5),w,row(3.5));   // dark rim of the iris
    g.fillStyle='#08090c'; g.fillRect(0,0,w,ip);
  });
}
function getLidTex(tone, upper){   // eyelid skin with the lash line along its edge
  const k='lidTex|'+tone+'|'+upper; if(texCache[k]) return texCache[k];
  return texCache[k]=canvasTex(8,64,(g,w,h)=>{
    g.fillStyle = tone==='steel' ? '#bcbec5' : tone==='warm' ? '#d0ccc4' : tone==='kana' ? '#c6cad3' : tone==='ghost' ? '#dfe2ec' : tone==='void' ? '#b8aec6' : '#cecfd4'; g.fillRect(0,0,w,h);
    if(upper){ g.fillStyle='rgba(38,41,50,.35)'; g.fillRect(0,h-12,w,5); g.fillStyle='#262932'; g.fillRect(0,h-7,w,7); }
    else { g.fillStyle='rgba(52,55,66,.7)'; g.fillRect(0,0,w,4); }
  });
}

