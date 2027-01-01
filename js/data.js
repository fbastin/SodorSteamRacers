// Sodor Steam Racers · the engines, tracks, items, modes, cups and difficulties (and the check that three.js loaded)
'use strict';
if (!window.THREE){
  document.body.innerHTML = '<p style="padding:40px;font-size:20px">Could not load the 3D library (three.js). Keep the <b>vendor</b> folder next to index.html, or check your internet connection and reload.</p>';
  throw new Error('three.js is not loaded');   // nothing below can run without it
}

/* ---------- data ---------- */
const CHARS = [
  {name:'Thomas', num:'1',  color:0x1f8fff, type:'steam', tanks:true,  scale:1.00, speed:28.0, acc:14,   turn:1.90, boilerR:0.59, dipFront:true, dipBack:true, lampPos:'footR', numOut:'#181920', kind:'Tank engine 0-6-0'},
  {name:'Percy',  num:'6',  color:0x5fd13a, type:'steam', saddle:true, scale:0.94, speed:26.8, acc:18,   turn:2.20, L:-0.3, drv:[-0.75,0.6], dome:true, cyl:true, lampPos:'footC', numOut:'#181920', kind:'Saddle tank 0-4-0'},
  {name:'Nia',    num:'18', color:0xff8a1f, type:'steam', tanks:true,  scale:0.97, speed:27.4, acc:16,   turn:2.10, line:0xffd53d, dome:true, L:0.3, drv:[-0.9,-0.05,0.8], lead:[1.5], cyl:true, cowcatcher:true, lampPos:'top', wheelCol:0x25262e, wheelRim:0xff8a1f, pattern:'nia', numOut:'#181920', kind:'Tank engine 2-6-0'},
  {name:'James',  num:'5',  color:0xf03a34, type:'steam', scale:1.00, speed:28.6, acc:13,   turn:1.85, line:0x1b1b20, trim:0xf0c420, dome:true, tender:1.7, L:0.35, drv:[-0.9,0,0.9], lead:[1.6], cyl:true, splashers:true, lampPos:'footC', wheelCol:0x22232a, wheelRim:0xd62f2c, numOut:'#181920', kind:'Tender engine 2-6-0'},
  {name:'Gordon', num:'4',  color:0x1763d6, type:'steam', scale:1.04, speed:30.0, acc:10,   turn:1.60, tender:2.2, L:1.0, drv:[-0.7,0.25,1.2], drvR:0.44, lead:[1.92,2.32], trail:[-1.3], boilerR:0.66, firebox:true, safetyV:true, dipFront:true, cyl:true, splashers:true, lampPos:'twin', numOut:'#b3261e', kind:'Express engine 4-6-2'},
  {name:'Henry',  num:'3',  color:0x3fb04a, type:'steam', scale:1.03, speed:29.2, acc:11.5, turn:1.72, tender:2.0, L:0.8, drv:[-0.9,0.05,1.0], lead:[1.72,2.15], boilerR:0.64, firebox:true, safetyV:true, dipFront:true, cyl:true, splashers:true, lampPos:'twin', numOut:'#b3261e', kind:'Tender engine 4-6-0'},
  {name:'Emily',  num:'',   color:0x0a9c7c, type:'steam', scale:1.00, speed:27.6, acc:15,   turn:2.05, line:0xf0c420, dome:true, tender:1.7, L:0.35, drv:[0.1], drvR:0.62, lead:[1.15,1.6], trail:[-0.95], bigSplash:true, boilerR:0.55, openCab:true, safetyV:true, dipFront:true, cyl:true, lampPos:'footC', kind:'Single-driver 4-2-2'},
  {name:'Toby',   num:'7',  color:0xa8703a, type:'box',   scale:0.95, speed:26.2, acc:17, turn:2.30, roof:0xb9bcc6, tram:true, stripe:0x7a4f28, lampPos:'roof', numOut:'#181920', kind:'Steam tram'},
  {name:'Diesel', num:'',   color:0x2b2c34, type:'box',   scale:1.03, speed:29.6, acc:12, turn:1.68, roof:0x1b1c22, grumpy:true, smoke:0x777777, rods:true, shunter:true, wheelCol:0x22232a, L:0.3, lampPos:'low', kind:'Diesel shunter'},
  {name:'Kana',   num:'',   color:0x8644c9, type:'box',   scale:1.00, speed:30.2, acc:11, turn:1.62, roof:0xb994ea, stripe:0xf2c428, smoke:0xbfe8ff, nose:true, wheelCol:0xdab428, wheelRim:0xd5d8e0, L:0.45, drv:[-1.25,-0.70,0.45,1.00], drvR:0.27, lampPos:'skirt', kind:'Electric express'},
  {name:'Edward', num:'2',  color:0x2f7fe6, type:'steam', scale:1.00, speed:27.8, acc:15.5, turn:2.00, tender:1.7, L:0.35, drv:[-0.6,0.5], drvR:0.5, lead:[1.25,1.7], boilerR:0.57, safetyV:true, dipFront:true, cyl:true, splashers:true, lampPos:'footC', numOut:'#181920', kind:'Tender engine 4-4-0'},
  {name:'Rosie',  num:'37', color:0xe372ab, type:'steam', tanks:true,  scale:0.96, speed:27.2, acc:17,   turn:2.15, line:0xc8253d, trim:0xf0c420, dome:true, safetyV:true, boilerR:0.57, L:-0.05, drv:[-0.85,0,0.85], cyl:true, lampPos:'top', wheelCol:0x25262e, wheelRim:0xe372ab, numOut:'#181920', kind:'Tank engine 0-6-0'},
  {name:'Rebecca',num:'22', color:0xf0ae12, type:'steam', scale:1.03, speed:29.0, acc:12.5, turn:1.78, line:0xd62f2c, lineEdge:0xffffff, casing:true, tender:2.1, L:1.0, drv:[-0.7,0.25,1.2], drvR:0.44, lead:[1.92,2.32], trail:[-1.3], cyl:true, lampPos:'footC', wheelCol:0x25262e, wheelRim:0xffffff, numFill:'#d62f2c', numOut:'#ffffff', kind:'Streamlined engine 4-6-2'},
  {name:'Lady',   num:'',   color:0x9b2d72, type:'steam', tanks:true,  scale:0.93, speed:27.3, acc:16.5, turn:2.20, line:0xf2c84b, dark:0x34143a, gilt:true, dome:true, safetyV:true, boilerR:0.55, L:-0.15, drv:[-0.7,0.55], cyl:true, lampPos:'twin', pattern:'lady', smoke:0xffefb8, kind:'Tank engine 0-4-0'},
  // gwr: Great Western fittings (copper-capped chimney, brass safety-valve bonnet, lined panels) · pannier: tanks hung on the boiler sides · tankLen: short side tanks running forward from the cab
  {name:'Duck',   num:'8',  color:0x23843c, type:'steam', pannier:true, gwr:true, scale:0.98, speed:28.3, acc:13.5, turn:1.86, line:0xf29a1f, lineEdge:0x1b1b20, boilerR:0.58, L:0.15, drv:[-0.95,0.1,1.15], lampPos:'footC', numOut:'#b3261e', kind:'Pannier tank 0-6-0'},
  {name:'Oliver', num:'11', color:0x2e7d32, type:'steam', tanks:true, tankLen:1.15, gwr:true, scale:0.96, speed:27.6, acc:16,   turn:2.08, line:0xf29a1f, lineEdge:0x1b1b20, boilerR:0.56, drv:[0.05,1.05], drvR:0.44, trail:[-1.25], lampPos:'top', numOut:'#b3261e', kind:'Tank engine 0-4-2'},
  // New engines go at the end: the saves name an engine by its place in this list
  // nameplate: curved red-and-gold nameplate carried on both sides of the smokebox (or the saddle tank) · cabText: lettering on the cab/bunker sides · badge: short label on the selector swatch when num is empty
  {name:'Donald', num:'9',  color:0x24262e, type:'steam', scale:1.00, speed:28.4, acc:14,   turn:1.88, line:0xd62f2c, lineEdge:0xf2f2ec, tender:1.92, L:0.28, drv:[-0.9,0.05,1.0], drvR:0.44, boilerR:0.59, safetyV:true, splashers:true, nameplate:'DONALD', lampPos:'footC', numOut:'#b3261e', kind:'Tender engine 0-6-0'},
  {name:'Bill',   num:'',   badge:'BL', color:0xf4be18, type:'steam', saddle:true, scale:0.93, speed:27.1, acc:17.5, turn:2.18, line:0xd62f2c, trim:0xd62f2c, L:-0.25, drv:[-0.72,0.62], drvR:0.39, boilerR:0.58, dome:true, safetyV:true, cyl:true, nameplate:'BILL', cabText:'S.C.C.', lampPos:'footC', wheelCol:0xf4be18, wheelRim:0xd62f2c, numFill:'#c6242a', kind:'Saddle tank 0-4-0'},
  {name:'Ben',    num:'',   badge:'BN', color:0xf4be18, type:'steam', saddle:true, scale:0.93, speed:26.9, acc:18.0, turn:2.22, line:0xd62f2c, trim:0xd62f2c, L:-0.25, drv:[-0.72,0.62], drvR:0.39, boilerR:0.58, dome:true, safetyV:true, cyl:true, nameplate:'BEN',  cabText:'S.C.C.', lampPos:'footC', wheelCol:0xf4be18, wheelRim:0xd62f2c, numFill:'#c6242a', kind:'Saddle tank 0-4-0'},
  // qtram: BR Class 04 quarry diesel with sideplates, cowcatchers, hazard ends and F.Q.C. cab lettering (Mavis)
  {name:'Mavis',  num:'',   badge:'M',  color:0x25262e, type:'box',   scale:0.99, speed:28.5, acc:15.0, turn:1.96, roof:0x1b1c22, smoke:0x777777, qtram:true, wheelCol:0x22232a, numFill:'#f5c418', kind:'Quarry diesel 0-6-0'},
  // ovalBuffers: wide oval buffer heads · tripleWhistle: three graduated brass whistles · tallChimney: taller flared funnel · tenderText: bold lettering on the tender sides (used by Shed 17 engines)
  {name:'Douglas',num:'10', color:0x24262e, type:'steam', scale:1.00, speed:28.2, acc:14.4, turn:1.91, line:0xd62f2c, lineEdge:0xf2f2ec, tender:1.92, L:0.28, drv:[-0.9,0.05,1.0], drvR:0.44, boilerR:0.59, safetyV:true, splashers:true, nameplate:'DOUGLAS', lampPos:'footC', numOut:'#b3261e', kind:'Tender engine 0-6-0'},
  {name:'Spencer',num:'',   badge:'SP', color:0x8f9fb5, type:'steam', scale:1.05, speed:30.4, acc:10.6, turn:1.58, line:0x1b1e26, lineEdge:0x4b5566, a4:true, tender:2.2, tenderText:'SPENCER', L:1.05, drv:[-0.7,0.25,1.2], drvR:0.44, lead:[1.92,2.32], trail:[-1.3], cyl:true, lampPos:'footC', wheelCol:0x8f9fb5, wheelRim:0x4b5360, numFill:'#1b1d22', kind:'Streamlined A4 4-6-2'},
  {name:'Hiro',   num:'51', color:0x1b1d22, type:'steam', scale:1.06, speed:29.5, acc:11.2, turn:1.66, line:0xd4a42c, trim:0xd4a42c, tender:2.25, tenderText:'HIRO', L:1.1, drv:[-0.95,-0.15,0.65,1.45], drvR:0.41, lead:[2.05], trail:[-1.45], boilerR:0.65, dome:true, firebox:true, safetyV:true, dipFront:true, cyl:true, nameplate:'HIRO', smokeDefl:true, lampPos:'top', wheelCol:0x1b1d22, wheelRim:0xd4a42c, numFill:'#f2c84b', numOut:'#181920', kind:'Heavy Mikado 2-8-2'},
  {name:'Salty',  num:'2991', badge:'SA', color:0xb82924, type:'box', scale:0.98, speed:27.9, acc:15.8, turn:1.98, roof:0x24262b, smoke:0x666666, rods:true, shunter:true, sideCol:0xb82924, wheelCol:0x1f2026, wheelRim:0xe0b438, numFill:'#ffd53d', cabText:'2991', lampPos:'low', kind:'Dockyard diesel 0-6-0'},
  // DeviantArt / expanded Sodor & Skarloey Railway roster
  {name:'Flying Scotsman', num:'4472', badge:'FS', color:0x2fa840, type:'steam', scale:1.05, speed:30.3, acc:10.4, turn:1.58, line:0x1b1d22, lineEdge:0xffffff, trim:0xf2c84b, tender:2.0, doubleTender:true, L:1.05, drv:[-0.7,0.25,1.2], drvR:0.44, lead:[1.92,2.32], trail:[-1.3], boilerR:0.65, dome:true, firebox:true, safetyV:true, dipFront:true, cyl:true, splashers:true, smokeDefl:true, nameplate:'SCOTSMAN', lampPos:'twin', wheelCol:0x2fa840, wheelRim:0x1b1d22, numFill:'#ffd53d', kind:'Express A3 4-6-2'},
  {name:'Murdoch', num:'', badge:'MU', color:0xe06818, type:'steam', scale:1.07, speed:29.8, acc:10.0, turn:1.56, line:0x1e2228, lineEdge:0xf2c84b, tender:2.25, tenderText:'MURDOCH', L:1.25, drv:[-1.05,-0.32,0.41,1.14,1.87], drvR:0.36, lead:[2.40], boilerR:0.67, firebox:true, safetyV:true, dipFront:true, cyl:true, smokeDefl:true, nameplate:'MURDOCH', lampPos:'twin', wheelCol:0x25262e, wheelRim:0xe06818, numFill:'#ffd53d', kind:'Heavy freight 2-10-0'},
  {name:'Stepney', num:'55', color:0xe8b824, type:'steam', tanks:true, scale:0.93, speed:27.4, acc:17.2, turn:2.18, line:0xd62f2c, trim:0xf2c84b, dome:true, safetyV:true, boilerR:0.54, L:-0.15, drv:[-0.82,0,0.82], drvR:0.39, gwr:true, lampPos:'footC', wheelCol:0xe8b824, wheelRim:0x1b1d22, numOut:'#181920', kind:'Bluebell tank 0-6-0'},
  {name:'Stanley', num:'', badge:'ST', color:0xc2cad6, type:'steam', saddle:true, scale:0.96, speed:27.8, acc:15.6, turn:2.02, line:0xd62f2c, trim:0xd62f2c, dome:true, safetyV:true, boilerR:0.59, L:-0.05, drv:[-0.85,0,0.85], drvR:0.40, cyl:true, lampPos:'footC', wheelCol:0x25262e, wheelRim:0xd62f2c, numFill:'#181920', kind:'Silver saddle 0-6-0'},
  {name:'Charlie', num:'14', color:0x7c3cb8, type:'steam', tanks:true, scale:0.94, speed:27.1, acc:17.4, turn:2.16, line:0xf2c84b, dome:true, boilerR:0.56, L:-0.15, drv:[-0.82,0,0.82], drvR:0.39, dipFront:true, lampPos:'footC', wheelCol:0x7c3cb8, wheelRim:0x1b1d22, numOut:'#181920', kind:'Tank engine 0-6-0'},
  {name:'Whiff',   num:'66', color:0x245e32, type:'steam', tanks:true, glasses:true, scale:0.95, speed:27.2, acc:16.8, turn:2.12, line:0xf2c84b, dome:true, safetyV:true, boilerR:0.56, L:0.05, drv:[0.05], drvR:0.44, lead:[1.05], trail:[-0.95,-1.40], lampPos:'footC', wheelCol:0x245e32, wheelRim:0x1b1d22, numOut:'#181920', kind:'Waste tank 2-2-4'},
  {name:'Harvey',  num:'27', color:0x7a2b28, type:'steam', tanks:true, crane:true, scale:0.98, speed:26.8, acc:15.2, turn:1.95, line:0xf2c84b, dome:true, boilerR:0.57, L:0.15, drv:[-0.65,0.65], drvR:0.42, cyl:true, lampPos:'footC', wheelCol:0x7a2b28, wheelRim:0x1b1d22, numOut:'#181920', kind:'Crane engine 0-4-0'},
  {name:'Daisy',   num:'', badge:'DA', color:0x2c8c42, type:'box', railcar:true, scale:1.02, speed:28.9, acc:13.8, turn:1.80, roof:0xcad0da, smoke:0xaaaaaa, drv:[-1.45,-0.92,0.92,1.45], drvR:0.29, wheelCol:0x25262e, kind:'Diesel railcar'},
  {name:'Skarloey',num:'1', badge:'S1', color:0xc8242a, type:'steam', tanks:true, ng:true, scale:0.86, speed:26.6, acc:17.8, turn:2.28, line:0x1b1d22, trim:0xf2c84b, dome:true, safetyV:true, boilerR:0.56, L:-0.12, drv:[-0.62,0.52], drvR:0.39, trail:[-1.15], lampPos:'footC', wheelCol:0xc8242a, wheelRim:0x1b1d22, numOut:'#181920', kind:'Narrow-gauge 0-4-2'},
  {name:'Rheneas', num:'2', badge:'S2', color:0xd84624, type:'steam', tanks:true, ng:true, scale:0.86, speed:26.8, acc:17.5, turn:2.24, line:0x1b1d22, trim:0xf2c84b, dome:true, safetyV:true, boilerR:0.56, L:-0.12, drv:[-0.62,0.55], drvR:0.39, lampPos:'footC', wheelCol:0xd84624, wheelRim:0x1b1d22, numOut:'#181920', kind:'Narrow-gauge 0-4-0'},
  {name:'Sir Handel', num:'3', badge:'S3', color:0x1e5cb8, type:'steam', tanks:true, ng:true, scale:0.88, speed:27.4, acc:16.8, turn:2.18, line:0xd62f2c, trim:0xf2c84b, dome:true, safetyV:true, boilerR:0.57, L:-0.10, drv:[-0.62,0.55], drvR:0.40, trail:[-1.18], lampPos:'footC', wheelCol:0x1e5cb8, wheelRim:0x1b1d22, numOut:'#181920', kind:'Narrow-gauge 0-4-2'},
  {name:'Peter Sam', num:'4', badge:'S4', color:0x1c9646, type:'steam', tanks:true, ng:true, giesl:true, scale:0.88, speed:27.2, acc:17.2, turn:2.22, line:0xf2c84b, dome:true, safetyV:true, boilerR:0.57, L:-0.10, drv:[-0.62,0.55], drvR:0.40, trail:[-1.18], lampPos:'footC', wheelCol:0x1c9646, wheelRim:0x1b1d22, numOut:'#181920', kind:'Narrow-gauge 0-4-2'},
  {name:'Rusty',   num:'5', badge:'S5', color:0xe87018, type:'box', ngDiesel:true, scale:0.86, speed:26.5, acc:18.0, turn:2.32, roof:0x2a2c34, smoke:0x888888, drv:[-0.86,0,0.86], drvR:0.29, wheelCol:0x22232a, numFill:'#ffd53d', numOut:'#181920', kind:'Narrow-gauge diesel'},
  {name:'Duncan',  num:'6', badge:'S6', color:0xf0c018, type:'steam', tanks:true, ng:true, scale:0.88, speed:27.5, acc:16.6, turn:2.16, line:0x1b1d22, dome:true, boilerR:0.57, L:-0.12, drv:[-0.62,0.55], drvR:0.40, lampPos:'footC', wheelCol:0xf0c018, wheelRim:0x1b1d22, numFill:'#181920', kind:'Narrow-gauge 0-4-0'},
  {name:'Diesel 10', num:'10', badge:'D10', color:0x8c7b38, type:'box', d10:true, scale:1.05, speed:30.1, acc:11.6, turn:1.64, roof:0x665828, smoke:0x555555, drv:[-1.28,-0.72,0.72,1.28], drvR:0.30, wheelCol:0x25262e, wheelRim:0xd4a42c, numFill:'#181920', kind:'Hydraulic diesel'},
  {name:'Molly',   num:'', badge:'MO', color:0xf2d030, type:'steam', scale:1.02, speed:28.6, acc:13.4, turn:1.84, line:0xd62f2c, lineEdge:0xb57a28, trim:0xd62f2c, roof:0xf4f4ee, tender:1.95, L:0.45, drv:[-0.45,0.58], drvR:0.47, lead:[1.38,1.82], boilerR:0.60, dome:true, safetyV:true, splashers:true, dipFront:true, lampPos:'footC', wheelCol:0xf2d030, wheelRim:0xf4f4ee, numFill:'#181920', kind:'Tender engine 4-4-0'},
  {name:'Neville', num:'33010', badge:'NV', color:0x1c1e24, type:'steam', q1:true, scale:1.01, speed:28.5, acc:14.2, turn:1.88, line:0x4b505c, trim:0xd4a42c, tender:1.95, L:0.35, drv:[-0.88,0.04,0.96], drvR:0.44, boilerR:0.60, safetyV:true, lampPos:'footC', wheelCol:0x1c1e24, wheelRim:0xd0d4dc, numFill:'#f2c84b', numOut:'#181920', kind:'Austerity Q1 0-6-0'},
];
const TRACKS = [
  {name:'Sodor Meadows', sky:0x8fd0ff, top:0x2a78d8, ground:0x5fae45, hill:0x4b9438, tree:0x2f7d32, rocks:0.05, mount:0x7d8fa8, dust:0x9c8a5a, verge:0x8a7a52,
   pts:[[0,-80],[60,-80],[110,-60],[120,-10],[90,30],[40,40],[20,80],[-30,95],[-80,70],[-100,20],[-70,-20],[-90,-60],[-50,-85]]},
  {name:'Seaside Line', sky:0xa8e4ff, top:0x1f86e0, ground:0xe9d59b, hill:0x6fb85a, tree:0x3d9440, rocks:0.12, mount:0x8aa0b4, dust:0xf0deaa, verge:0xcdb77c, sea:true, trees:300,
   pts:[[-60,-95],[30,-95],[100,-85],[135,-40],[95,5],[115,60],[65,100],[5,70],[-50,105],[-110,85],[-130,25],[-85,-5],[-120,-55]]},
  {name:'Quarry Run', sky:0xf6c98a, top:0x5d8fd0, ground:0xc49a5a, hill:0xa77b43, tree:0x6f8a3a, rocks:0.6, mount:0xa9713f, dust:0xd9b47a, verge:0xa37c48,
   pts:[[0,-100],[70,-95],[120,-60],[100,-10],[50,0],[40,40],[90,70],[80,110],[20,120],[-20,80],[-60,90],[-110,60],[-100,0],[-50,-20],[-70,-70]]},
  {name:'Autumn Woods', sky:0xffdcb0, top:0x6f9bd8, ground:0x9a8f42, hill:0xb07a30, tree:0x8a5a1c, rocks:0.06, mount:0x8f7f86, dust:0xb89a55, verge:0x7d6a3a, blobA:0xd9682a, blobB:0xf0a52e, trees:560,
   pts:[[0,-115],[90,-110],[140,-60],[110,0],[140,60],[90,115],[20,90],[-40,120],[-110,100],[-140,40],[-90,0],[-140,-50],[-90,-110]]},
  {name:'Snowy Pass', sky:0xcfe6f5, top:0x6f9fd4, ground:0xf2f6fa, hill:0xdfe8ef, tree:0xffffff, rocks:0.15, mount:0x9fb0c2, dust:0xffffff, verge:0xcfd8df, snow:true,
   pts:[[0,-110],[80,-110],[130,-70],[120,-20],[60,-30],[20,-50],[-10,-20],[20,20],[90,30],[130,70],[100,115],[30,110],[-30,70],[-80,100],[-130,70],[-120,0],[-70,-30],[-100,-80],[-50,-110]]},
  {name:'Moonlight Yard', sky:0x16204a, top:0x04061a, ground:0x2f5a3c, hill:0x1f3d2c, tree:0x1f5a34, rocks:0.1, mount:0x2a3558, dust:0x6f7a66, verge:0x4a4f48, night:true, blobA:0x256b3a, blobB:0x2f8046,
   pts:[[-30,-100],[50,-100],[115,-75],[125,-15],[75,10],[70,60],[110,100],[50,125],[-10,95],[-20,40],[-70,30],[-120,70],[-140,10],[-100,-40],[-110,-85]]},
  // dusk: low orange sun · peaks: height of the distant mountains (realistic style) · fog:[near,far] · fall: 'snow' (the default on snowy tracks), 'rain', 'petals' or null · pines: share of pine trees
  // lake: water circles [x,z,r] and the props (lighthouse, stones, windmills) are placed in the same units as pts
  {name:'Harbour Lights', sky:0xffb07a, top:0x4b4c96, ground:0x6aa24a, hill:0x5a8a3e, tree:0x2f6e36, rocks:0.1, mount:0x7c6f8e, dust:0xb09a70, verge:0x9a8a62, sea:true, dusk:true, lamps:true, cloud:0.55, trees:260, lighthouse:[0,232],
   pts:[[-40,-105],[40,-108],[100,-95],[135,-55],[125,-5],[140,45],[110,90],[55,100],[28,125],[25,170],[18,195],[0,205],[-18,195],[-25,170],[-25,125],[-50,100],[-100,105],[-140,70],[-130,20],[-145,-30],[-120,-85],[-90,-105]]},
  {name:'Blossom Valley', sky:0xc4e8ff, top:0x4f9be8, ground:0x7cc456, hill:0x6db24c, tree:0x3f8a3a, rocks:0.04, mount:0x8a9ac0, dust:0xa89a66, verge:0x9a8a5c, blobA:0xf4a3c6, blobB:0xfbd6e6, pines:0.12, fall:'petals', flowers:[0xffffff,0xff8fc4], trees:480,
   pts:[[0,-110],[70,-105],[125,-75],[130,-25],[90,-5],[50,-30],[15,-5],[40,40],[100,50],[130,90],[90,120],[30,105],[-20,120],[-75,110],[-100,70],[-60,40],[-95,0],[-135,-30],[-120,-80],[-65,-105]]},
  {name:'Red Rock Canyon', sky:0xffd8a6, top:0x4d8fd6, ground:0xc8743e, hill:0xb35f30, tree:0x6b7a3a, rocks:0.5, mount:0xb0532a, dust:0xd99a62, verge:0xb06a3c, blobA:0x7f8c45, blobB:0x9aa356, pines:0.1, cloud:0.72, trees:200, cacti:true, mesas:true,
   pts:[[-55,-110],[37,-110],[101,-108],[129,-80],[101,-52],[37,-50],[-28,-50],[-69,-45],[-81,-20],[-64,5],[0,10],[74,10],[110,25],[129,60],[106,105],[55,115],[-18,115],[-83,110],[-124,80],[-133,20],[-129,-60],[-106,-100]]},
  {name:'Misty Moor', sky:0xc6d0d9, top:0x7d90aa, ground:0x7d8a52, hill:0x6e7a52, tree:0x3d5a3a, rocks:0.2, mount:0x6f7a8a, dust:0x8a7f5a, verge:0x7a6f4f, blobA:0x8a5a9c, blobB:0x7a8a44, pines:0.3, fog:[40,340], cloud:0.3, flowers:[0x9a5ab4,0xb98ad0], trees:260, stones:[0,0,20],
   pts:[[-40,-105],[40,-105],[110,-100],[140,-75],[125,-30],[85,25],[45,85],[10,120],[-25,110],[-60,70],[-80,30],[-100,0],[-125,-35],[-140,-80],[-100,-105]]},
  {name:'Lakeside Loop', sky:0x9fd8ff, top:0x2d7fd8, ground:0x68b24a, hill:0x55a040, tree:0x2f7d32, rocks:0.08, mount:0x7f95b0, dust:0x9c8a5a, verge:0x8a7a52, trees:400, boats:true,
   lake:[[-40,8,50],[16,-12,54],[64,20,36],[-4,38,30],[32,-50,24],[-68,-12,24]],
   pts:[[-10,-110],[60,-110],[115,-80],[135,-30],[120,20],[140,65],[105,105],[50,95],[0,120],[-55,110],[-95,80],[-140,55],[-135,0],[-105,-30],[-120,-75],[-70,-105]]},
  {name:'Timber Line', sky:0xb8dcef, top:0x3f7fc4, ground:0x4f7a36, hill:0x3f6a2e, tree:0x1f5a2e, rocks:0.08, mount:0x6a7a8a, dust:0x7a6a4a, verge:0x6a5a3a, pines:0.85, trees:600, logs:true,
   pts:[[-40,-110],[40,-112],[105,-105],[140,-65],[130,-10],[145,50],[120,105],[75,110],[50,70],[40,15],[15,-15],[-15,15],[-25,70],[-50,110],[-100,110],[-140,75],[-120,30],[-145,-20],[-130,-80],[-95,-108]]},
  {name:'Rainy Glen', sky:0x9aa7b4, top:0x5a6878, ground:0x4f8a4a, hill:0x467a40, tree:0x2a5a32, rocks:0.12, mount:0x5f6b78, dust:0x6a6a5a, verge:0x5f5a48, blobA:0x2f6a34, blobB:0x3d7a3a, fall:'rain', fog:[80,520], cloud:0.12, trees:460,
   pts:[[0,-100],[60,-100],[90,-80],[80,-50],[110,-30],[130,10],[100,35],[110,75],[80,105],[40,85],[0,110],[-40,90],[-70,110],[-115,95],[-120,50],[-90,25],[-120,-10],[-125,-60],[-80,-75],[-50,-100]]},
  {name:'Harvest Fields', sky:0xffe2a8, top:0x5a9be0, ground:0xd6b25a, hill:0xc4a04a, tree:0x4f7a2e, rocks:0.03, mount:0x9a8f7a, dust:0xe0c27a, verge:0xa08850, blobA:0x5f8a2f, blobB:0x7a9a3a, pines:0.1, flowers:[0xffd21a,0xe8402a], fields:[0xd6b25a,0xe2c870,0x86b04c,0x8a6a44,0xc9a24a], trees:200, bales:true, windmills:[[-80,-40],[78,76],[-5,-62]],
   pts:[[-23,-110],[13,-110],[50,-110],[86,-110],[104,-104],[110,-86],[110,-49],[104,-31],[86,-25],[64,-25],[46,-19],[40,-1],[40,16],[46,34],[64,40],[96,40],[114,46],[120,64],[120,86],[114,104],[96,110],[59,110],[21,110],[-16,110],[-34,104],[-40,86],[-40,74],[-46,56],[-64,50],[-96,50],[-114,44],[-120,26],[-120,-11],[-120,-49],[-120,-86],[-114,-104],[-96,-110],[-60,-110]]},
  {name:'Ironworks', sky:0xe39a6c, top:0x464c6c, ground:0x5e5c4c, hill:0x504f42, tree:0x3a4a30, rocks:0.25, mount:0x5a5560, dust:0x4a4640, verge:0x3f3c38, blobA:0x4a5a32, blobB:0x5a6a3a, dusk:true, lamps:true, fog:[110,600], cloud:0.35, trees:160, chimneys:true,
   pts:[[-34,-100],[3,-100],[39,-100],[76,-100],[113,-100],[130,-94],[136,-77],[130,-60],[113,-55],[70,-55],[27,-55],[11,-49],[5,-33],[5,-2],[11,15],[27,20],[63,20],[98,20],[115,26],[120,42],[120,88],[115,105],[98,110],[56,110],[14,110],[-28,110],[-49,107],[-68,97],[-112,63],[-126,48],[-130,28],[-130,-7],[-130,-43],[-130,-78],[-124,-94],[-108,-100],[-71,-100]]},
  {name:'Starlight Summit', sky:0x1c2c56, top:0x050818, ground:0xf2f6fa, hill:0xdfe8ef, tree:0xffffff, rocks:0.15, mount:0x8fa0b8, dust:0xffffff, verge:0xcfd8df, snow:true, night:true, fall:null, aurora:true, peaks:0.45, trees:380,
   pts:[[-5,-37],[30,-37],[55,-40],[75,-72],[105,-85],[135,-65],[147,-15],[138,40],[110,75],[75,72],[55,40],[30,37],[-5,37],[-30,37],[-55,40],[-75,72],[-110,75],[-138,40],[-147,-15],[-135,-65],[-105,-85],[-75,-72],[-55,-40],[-30,-37]]},
];
// the hidden mode's track (hollow.js), which no list shows. dark: no lamps along the track · roundhouse: where it stands, in the units of pts · bare: dead trees
const HOLLOW = {id:'hollow', name:'Lantern Hollow', get ti(){ return TRACKS.length; }, track:
  {name:'Lantern Hollow', sky:0x1b2a2c, top:0x04080a, ground:0x3b463a, hill:0x2a332c, tree:0x1d2b24, rocks:0.12, mount:0x28343a, dust:0x5a5f54, verge:0x35352f, night:true, dark:true, fog:[14,170], cloud:0.2, blobA:0x26332a, blobB:0x2f3a2c, pines:0.45, trees:300, bare:true, roundhouse:[45,-40], amb:{howl:1, wind:0.05, owl:1, clank:1, gust:1},
   pts:[[-20,-95],[35,-100],[85,-85],[110,-45],[85,-10],[95,30],[125,65],[105,105],[55,110],[20,85],[-15,100],[-60,112],[-105,90],[-115,45],[-85,10],[-110,-25],[-115,-70],[-70,-95]]}};
const trackDef = ti => TRACKS[ti]||HOLLOW.track;
const flames = n => '<i class="tri">'+(n%2?'<i class="top">🔥</i>':'')+'<i>🔥</i>'.repeat(n-n%2)+'</i>';   // 3: triangle, 2: side by side, 1: one small flame
const ITEMS = {
  boost:  {icon:'🔥', name:'Coal Boost'},
  oil:    {icon:'🛢️', name:'Oil Slick'},
  truck:  {icon:'🚃', name:'Runaway Truck'},
  whistle:{icon:'📯', name:'Whistle Blast'},
  triple: {icon:flames(3), name:'Triple Coal'},
  shield: {icon:'🛡️', name:'Buffer Shield'},
  signal: {icon:'🚦', name:'Red Signal'},
};
const MODES = [
  {id:'single', name:'Single Race', tag:'One race on the track of your choice', desc:'One race on the track of your choice against seven other engines.'},
  {id:'cup',    name:'Cup',         tag:'Four tracks in a row: win a trophy', desc:'Four races on the four tracks of a cup against the same seven engines, saved after every race. Points each race: 10 · 8 · 6 · 5 · 4 · 3 · 2 · 1. Finish in the top three to win a trophy, with trophies of their own for each difficulty.'},
  {id:'season', name:'Season',      tag:'The championship over all '+TRACKS.length+' tracks', desc:'A championship over all '+TRACKS.length+' tracks, saved automatically after every race so you can continue another day. Points each race: 10 · 8 · 6 · 5 · 4 · 3 · 2 · 1.'},
  {id:'arcade', name:'Arcade',      tag:'6 escalating elimination races — survive to the final', desc:'Six increasingly tough knockout races (8 → 6 → 5 → 4 → 3 → 2 finalists). Finish above the cutoff each round to advance — fall below and you are eliminated!'},
  {id:'trial',  name:'Time Trial',  tag:'Alone against the clock and your ghost', desc:'Alone against the clock, racing the ghost of your best run. Your best times are saved.'},
];
const ARCADE_CUTS = [6,5,4,3,2,1];
const ARCADE_BOOST = [-0.03,0.0,0.025,0.05,0.075,0.10];
const ARCADE_LAPS = 2;
const CUPS = [   // four tracks each, in race order (plus the narrow-gauge Skarloey Cup)
  {name:'Meadow Cup',       icon:'🌼', tracks:['Sodor Meadows','Lakeside Loop','Harvest Fields','Blossom Valley']},
  {name:'Sea Breeze Cup',   icon:'⚓', tracks:['Seaside Line','Misty Moor','Rainy Glen','Harbour Lights']},
  {name:'Wild Country Cup', icon:'🌲', tracks:['Quarry Run','Autumn Woods','Timber Line','Red Rock Canyon']},
  {name:'Lamplight Cup',    icon:'🏮', tracks:['Snowy Pass','Moonlight Yard','Ironworks','Starlight Summit']},
  {name:'Skarloey Cup',     icon:'⛰️', tracks:['Quarry Run','Timber Line','Misty Moor','Lakeside Loop'], roster:'ng'},
].map(c=>Object.assign(c,{tracks:c.tracks.map(n=>TRACKS.findIndex(t=>t.name===n))}));
const DIFFS = [{name:'Easy', f:0.93},{name:'Normal', f:1},{name:'Hard', f:1.06}];
const POINTS = [10,8,6,5,4,3,2,1];
const racePoints = (i, total) => total<=POINTS.length ? (POINTS[i]||0) : Math.max(1, total-i+(i===0?2:i===1?1:0));
const LAPS = 3, MAX_LAPS = 9, HW = 7; // default laps, max configurable laps, half road width

