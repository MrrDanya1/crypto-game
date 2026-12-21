import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createAsicModel} from './asic-models.js';
const host=document.querySelector('#scene'),scene=new THREE.Scene();scene.background=new THREE.Color(0x252b2d);scene.fog=new THREE.Fog(0x252b2d,48,95);
const camera=new THREE.PerspectiveCamera(43,innerWidth/innerHeight,.1,100);camera.position.set(12.5,7.6,17.5);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdce8e2,0x343b3c,2.15));const sun=new THREE.DirectionalLight(0xffedcf,2.35);sun.position.set(-5,12,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
// Дополнительный зелёный источник света удалён — оставлено естественное освещение.
const mat=(c,m=0,r=.8,e=0)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:e,emissiveIntensity:.7});
// Детальные PBR-текстуры: отдельные карты цвета, рельефа и шероховатости.
function seeded(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function woodMaps(kind="wall",seed=1){
  const size=1024,rand=seeded(seed),color=document.createElement("canvas"),height=document.createElement("canvas"),rough=document.createElement("canvas");
  for(const c of [color,height,rough]){c.width=size;c.height=size}
  const c=color.getContext("2d"),h=height.getContext("2d"),q=rough.getContext("2d");
  const base=kind==="old"?[91,61,39]:kind==="floor"?[119,82,49]:[139,96,57];
  c.fillStyle=`rgb(${base.join(",")})`;c.fillRect(0,0,size,size);
  h.fillStyle="#888";h.fillRect(0,0,size,size);q.fillStyle="#c8c8c8";q.fillRect(0,0,size,size);
  const plankCount=kind==="floor"?8:5, plankH=size/plankCount;
  for(let p=0;p<plankCount;p++){
    const y=p*plankH,variation=(rand()-.5)*24;
    c.fillStyle=`rgba(${base[0]+variation|0},${base[1]+variation|0},${base[2]+variation|0},.8)`;c.fillRect(0,y,size,plankH-3);
    c.fillStyle="rgba(24,15,9,.48)";c.fillRect(0,y+plankH-3,size,3);
    h.fillStyle="rgba(30,30,30,.8)";h.fillRect(0,y+plankH-3,size,3);
    for(let j=0;j<460;j++){
      const x=rand()*size, yy=y+5+rand()*(plankH-12),len=12+rand()*360;
      const shade=rand();
      c.strokeStyle=shade>.58?"rgba(235,190,130,.16)":"rgba(35,20,11,.19)";
      c.lineWidth=.5+rand()*2.2;c.beginPath();c.moveTo(x,yy);
      c.bezierCurveTo(x+len*.22,yy+(rand()-.5)*5,x+len*.72,yy+(rand()-.5)*8,x+len,yy+(rand()-.5)*4);c.stroke();
      h.strokeStyle=shade>.58?"rgba(210,210,210,.24)":"rgba(30,30,30,.28)";
      h.lineWidth=c.lineWidth*.8;h.beginPath();h.moveTo(x,yy);h.bezierCurveTo(x+len*.22,yy,x+len*.72,yy+2,x+len,yy);h.stroke();
    }
    // Long split cracks and fine scratches.
    for(let k=0;k<3;k++){
      const x=rand()*size,yy=y+rand()*plankH,len=35+rand()*180;
      c.strokeStyle="rgba(25,14,8,.42)";c.lineWidth=1+rand()*1.5;c.beginPath();c.moveTo(x,yy);c.lineTo(x+len,yy+(rand()-.5)*5);c.stroke();
      h.strokeStyle="rgba(12,12,12,.65)";h.lineWidth=2;c.stroke();
    }
    // Knots with irregular concentric rings.
    if(rand()>.18){
      const x=40+rand()*(size-80),yy=y+plankH*(.2+rand()*.6),rx=7+rand()*17,ry=3+rand()*7;
      for(let n=0;n<5;n++){
        c.strokeStyle=n%2?"rgba(37,22,12,.38)":"rgba(215,166,108,.25)";
        c.lineWidth=1.2;c.beginPath();c.ellipse(x,yy,rx+n*3,ry+n*1.5,rand()*.12,0,Math.PI*2);c.stroke();
        h.strokeStyle="rgba(25,25,25,.35)";h.beginPath();h.ellipse(x,yy,rx+n*3,ry+n*1.5,0,0,Math.PI*2);h.stroke();
      }
      c.fillStyle="rgba(28,17,10,.5)";c.beginPath();c.ellipse(x,yy,3,1.8,0,0,Math.PI*2);c.fill();
    }
    // Edge wear and dusty patches.
    for(let k=0;k<90;k++){
      const x=rand()*size,yy=y+rand()*plankH;
      c.fillStyle=rand()>.5?"rgba(224,190,145,.08)":"rgba(20,14,9,.08)";
      c.beginPath();c.ellipse(x,yy,3+rand()*22,1+rand()*5,rand()*.2,0,Math.PI*2);c.fill();
    }
  }
  // Subtle fine-grain noise, not the coarse speckling of the previous texture.
  for(let i=0;i<24000;i++){
    const x=rand()*size,y=rand()*size;
    c.fillStyle=rand()>.5?"rgba(255,220,170,.035)":"rgba(12,8,5,.045)";c.fillRect(x,y,1+rand()*2,1);
    const v=110+rand()*45;h.fillStyle=`rgba(${v},${v},${v},.08)`;h.fillRect(x,y,1,1);
    q.fillStyle=rand()>.5?"rgba(255,255,255,.07)":"rgba(0,0,0,.06)";q.fillRect(x,y,1,1);
  }
  const make=(canvas,colorSpace=false)=>{const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=colorSpace?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t};
  return {map:make(color,true),bump:make(height),rough:make(rough)};
}
function applyWood(material,kind,seed,repeatX,repeatY){
  const maps=woodMaps(kind,seed);maps.map.repeat.set(repeatX,repeatY);maps.bump.repeat.set(repeatX,repeatY);maps.rough.repeat.set(repeatX,repeatY);
  material.map=maps.map;material.bumpMap=maps.bump;material.bumpScale=kind==="floor"?.075:.055;material.roughnessMap=maps.rough;material.needsUpdate=true;
}
const wood=mat(0x9a7048,0,.94),wood2=mat(0xb18457,0,.92),old=mat(0x755238,0,.98),floorMat=mat(0x8a6544,0,.96),metal=mat(0x53636a,.72,.42),rust=mat(0x46565b,.65,.58),dark=mat(0x202923,.3,.6),black=mat(0x080c0a,.2,.6),green=mat(0x83d56c,.25,.3,0x285c22);
applyWood(wood,"wall",11,1.6,1);applyWood(wood2,"wall",29,1.4,1);applyWood(old,"old",47,1.2,1);applyWood(floorMat,"floor",73,1.15,1);
function box(p,w,h,d,m,x,y,z,rz=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function beam(p,a,b,r,m){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),8),m);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());o.castShadow=true;p.add(o);return o}
const room=new THREE.Group();scene.add(room);
// Бетонный пол с мелкой зернистостью и пятнами эксплуатации.
const concreteCanvas=document.createElement("canvas");concreteCanvas.width=concreteCanvas.height=1024;
const cc=concreteCanvas.getContext("2d");cc.fillStyle="#77766f";cc.fillRect(0,0,1024,1024);
let concreteSeed=771;const cr=()=>{concreteSeed=(concreteSeed*1664525+1013904223)>>>0;return concreteSeed/4294967296};
for(let i=0;i<42000;i++){const x=cr()*1024,y=cr()*1024,v=cr();cc.fillStyle=v>.5?"rgba(230,228,214,.10)":"rgba(24,27,27,.11)";cc.fillRect(x,y,1+cr()*3,1+cr()*2)}
for(let i=0;i<65;i++){const x=cr()*1024,y=cr()*1024;cc.strokeStyle="rgba(39,42,41,.16)";cc.lineWidth=1+cr()*2;cc.beginPath();cc.moveTo(x,y);cc.lineTo(x+(cr()-.5)*140,y+(cr()-.5)*90);cc.stroke()}
const concreteTex=new THREE.CanvasTexture(concreteCanvas);concreteTex.colorSpace=THREE.SRGBColorSpace;concreteTex.wrapS=concreteTex.wrapT=THREE.RepeatWrapping;concreteTex.repeat.set(3,2);
const concrete=mat(0xffffff,0,.96);concrete.map=concreteTex;concrete.needsUpdate=true;
const wallPaint=mat(0x969b96,0,.88),wallLower=mat(0x465256,.35,.72),ceiling=mat(0x343b3c,.45,.72);
const garageBlue=mat(0x31566a,.55,.55),yellow=mat(0xd0a33d,.25,.6),worktop=mat(0x594a3a,.25,.75);
box(room,12,.28,10,concrete,0,-.22,0);
const wallH=5.1;
const roofMat=mat(0x343b3c,.45,.72);roofMat.transparent=true;roofMat.opacity=.35;roofMat.depthWrite=false;
// Back and side walls; front stays open for a clear view into the garage.
box(room,12,wallH,.24,wallPaint,0,wallH/2,-5.05);
box(room,.24,wallH,10,wallPaint,-5.95,wallH/2,0);
// Правая стена убрана для открытого обзора локации.
box(room,12,.24,10,roofMat,0,5.12,0);
// Dark lower wall protection and horizontal metal trims.
box(room,11.8,1.05,.035,wallLower,0,.55,-4.91);
box(room,.035,1.05,9.8,wallLower,-5.81,.55,0);
// Правая защитная накладка также удалена вместе со стеной.
for(const y of [1.12,3.35])box(room,11.75,.055,.07,metal,0,y,-4.82);
for(const x of [-5.82,5.82])box(room,.07,.055,9.7,metal,x,1.12,0);
// Front garage opening with raised corrugated shutter and side columns.
for(const x of [-5.35,5.35])box(room,.42,5.0,.48,wallLower,x,2.5,4.78);
box(room,7.2,.35,.48,wallLower,0,4.88,4.78);
// Raised garage shutter and its guide rails removed; front opening stays clear.
// Roof trusses and industrial lighting.
for(const x of [-5.7,5.7]){beam(room,[x,4.95,-4.8],[x,4.95,4.65],.065,metal)}
for(const z of [-3.2,0,3.2]){box(room,5.8,.10,.24,metal,0,4.82,z);
 const lampMat=new THREE.MeshStandardMaterial({color:0xe9f0df,emissive:0xc9d9b8,emissiveIntensity:1.2});
 box(room,2.1,.07,.22,lampMat,0,4.68,z);
 const light=new THREE.PointLight(0xffedc9,1.65,11);light.position.set(0,4.35,z);room.add(light);
}
// Workbench, pegboard, drawers and a small tool cabinet along the back wall.
box(room,2.7,.16,.85,worktop,-4.25,1.18,-3.95);
for(const x of [-5.35,-3.15])box(room,.12,1.12,.72,metal,x,.58,-3.95);
for(const x of [-5.1,-4.25,-3.4]){box(room,.62,.22,.025,wallLower,x,2.25,-4.82);box(room,.05,.05,.08,yellow,x,2.25,-4.76)}
box(room,2.9,1.0,.12,garageBlue,-4.25,2.05,-4.88);
for(let i=0;i<8;i++){const x=-5.45+i*.34;box(room,.035,.035,.06,metal,x,2.2,-4.78);box(room,.035,.035,.06,metal,x,1.9,-4.78)}
for(const x of [-5.0,-4.25,-3.5]){box(room,.58,.38,.55,wallLower,x,.42,-3.95);box(room,.42,.025,.02,metal,x,.48,-3.66)}
// Tire stack and storage shelves on the opposite side.
for(let i=0;i<3;i++){const tire=new THREE.Mesh(new THREE.TorusGeometry(.48,.16,12,28),black);tire.rotation.x=Math.PI/2;tire.position.set(4.85,.48+i*.34,-3.85);tire.castShadow=true;room.add(tire)}
box(room,.95,2.5,.65,garageBlue,4.65,1.25,-1.35);
for(const y of [.5,1.2,1.9])box(room,1.0,.055,.72,metal,4.65,y,-1.35);
for(let i=0;i<5;i++)box(room,.045,.045,.08,yellow,4.25+i*.18,2.1,-.99);
// Floor safety markings and a drain.
for(const x of [-5.1,5.1])for(let i=0;i<8;i++)box(room,.08,.012,.38,yellow,x,-.06,1.0+i*.43);
box(room,1.15,.018,.28,metal,0,-.055,4.0);
for(let i=0;i<9;i++)box(room,.025,.02,.22,black,-.48+i*.12,-.04,4.0);
// Три отдельных шкафа, в каждом по два ASIC.
function miner(parent,x,y,z){
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 box(g,2.25,.58,.86,dark,0,0,0);box(g,2.17,.48,.055,black,0,0,.46);
 for(const fx of [-.65,.65]){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.21,.032,8,28),metal);ring.position.set(fx,0,.50);g.add(ring);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.06,18),green);hub.rotation.x=Math.PI/2;hub.position.set(fx,0,.51);g.add(hub);
  for(let i=0;i<7;i++){const ang=i*Math.PI*2/7;const blade=box(g,.05,.18,.02,metal,fx+Math.cos(ang)*.1,Math.sin(ang)*.1,.51);blade.rotation.z=ang+.35}
 }
 box(g,1.8,.025,.02,green,0,-.2,.51);box(g,.16,.06,.025,green,.9,.15,.51);
 for(const xx of [-.88,.88])box(g,.12,.09,.13,black,xx,-.32,0);
 return g;
}
function emptyAsic(parent,x,y,z){
 const g=new THREE.Group();g.name="empty-asic-silhouette";g.position.set(x,y,z);parent.add(g);
 const blue=new THREE.MeshStandardMaterial({color:0x168cff,emissive:0x087dff,emissiveIntensity:1.15,metalness:.25,roughness:.35,transparent:true,opacity:.58});
 const glass=new THREE.MeshStandardMaterial({color:0x0756a5,emissive:0x063b78,emissiveIntensity:.65,transparent:true,opacity:.22,metalness:.2,roughness:.3,side:THREE.DoubleSide});
 const edge=new THREE.LineBasicMaterial({color:0x36a5ff,transparent:true,opacity:.38});
 const w=2.25,h=.58,d=.86,front=.47;
 // Полупрозрачная внутренняя заливка и яркий контур корпуса.
 const face=new THREE.Mesh(new THREE.PlaneGeometry(w-.06,h-.06),glass);face.position.set(0,0,front);g.add(face);
 const frame=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w,h,d)),edge);g.add(frame);
 // Передняя рамка, чтобы силуэт читался даже на тёмной полке.
 const outline=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w,h)),edge);outline.position.z=front+.012;g.add(outline);
 // Два контурных вентилятора справа.
 for(const yy of [-.16,.16]){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.105,.012,6,24),blue);ring.position.set(.72,yy,front+.02);g.add(ring);
  const hub=new THREE.Mesh(new THREE.CircleGeometry(.025,12),blue);hub.position.set(.72,yy,front+.025);g.add(hub);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const blade=new THREE.Mesh(new THREE.BoxGeometry(.012,.075,.008),blue);blade.position.set(.72+Math.cos(a)*.045,yy+Math.sin(a)*.045,front+.025);blade.rotation.z=a;g.add(blade)}
 }
 // Короткие линии вентиляции слева.
 for(let i=0;i<6;i++){const line=new THREE.Mesh(new THREE.BoxGeometry(.025,.025,.008),blue);line.position.set(-.86,-.19+i*.075,front+.025);g.add(line)}
 // Яркий плюс в центре пустого места.
 const plusH=new THREE.Mesh(new THREE.BoxGeometry(.29,.065,.025),blue);
 const plusV=new THREE.Mesh(new THREE.BoxGeometry(.065,.29,.025),blue);
 plusH.position.set(-.08,0,front+.04);plusV.position.copy(plusH.position);g.add(plusH,plusV);
 return g;
}

// Магазин ASIC и сохранение фермы в браузере.
const ASIC_CATALOG=[["CC-ASIC X1",12000,2504518,1500853,2,"Базовый майнер с двумя вентиляторами."],["CC-ASIC Vortex",24000,2502974,4103679,4,"Четыре вентилятора для усиленного охлаждения."],["CC-ASIC Titan",42000,3357251,16753722,2,"Усиленный бронированный корпус."],["CC-ASIC Nano",17000,2440514,2221761,2,"Компактный ASIC с аккуратной передней панелью."],["CC-ASIC Hydro",68000,2505552,4761855,2,"Система с жидкостным охлаждением."],["CC-ASIC Blade",48000,3159875,10189823,3,"Тонкий серверный модуль."],["CC-ASIC Hexa",92000,2636604,4710561,6,"Шесть вентиляторов в шахматной компоновке."],["CC-ASIC Tower",75000,3160907,4377087,1,"Башенная система охлаждения."],["CC-ASIC TwinCore",125000,3421506,16739741,2,"Два независимых охлаждающих блока."],["CC-ASIC Phantom",150000,2437956,9431807,3,"Открытая конструкция с вентиляцией."],["CC-ASIC Glacier",195000,10202812,4177151,2,"Светлый корпус с жидкостным контуром."],["CC-ASIC Inferno",245000,4797229,16740667,1,"Турбинная система охлаждения."],["CC-ASIC Matrix",300000,2702645,9365084,2,"Два крупных отдельных вентилятора."],["CC-ASIC Stealth",360000,1515307,10203135,2,"Закрытый корпус с лаконичной панелью."],["CC-ASIC Quantum",450000,2700871,2224061,4,"Флагман с симметричной системой охлаждения."]];
const ASIC_INCOME_PER_MIN=[0.018,0.036,0.062,0.026,0.1,0.072,0.136,0.112,0.184,0.22,0.288,0.36,0.44,0.528,0.66];
const CRYPTO_TICKER="BTCX";
const CRYPTO_RATE=2500;
const CRYPTO_WALLET_KEY="cryptochain_shared_crypto_wallet_v1";
const CRYPTO_PENDING_KEY="cryptochain_pending_crypto_credits_v1";
let cryptoBalance=0,cryptoWalletReady=false,cryptoWalletLoading=false,cryptoCreditBusy=false;
let pendingCryptoCredits=[];
try{const saved=JSON.parse(localStorage.getItem(CRYPTO_PENDING_KEY)||"[]");if(Array.isArray(saved))pendingCryptoCredits=saved.filter(x=>x&&typeof x.id==="string"&&Number.isFinite(Number(x.amount))&&Number(x.amount)>0)}catch{}
const persistPendingCrypto=()=>localStorage.setItem(CRYPTO_PENDING_KEY,JSON.stringify(pendingCryptoCredits));
const makeCryptoEventId=()=>globalThis.crypto?.randomUUID?.()||("cc-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2));
const ASIC_POWER_W=[850,1200,1450,650,2100,1600,2400,1900,2600,2800,3200,3600,3900,4100,4800];
const SAVE_KEY="cryptochain_grandpa_garage_v1";
const OLD_SHED_KEY="cryptochain_old_shed_v1";
const WALLET_KEY="cryptochain_shared_wallet_v1";
const CRYPTO_API="https://rctjqusofjulzvfarnpg.supabase.co/functions/v1/telegram-auth";
const CRYPTO_SESSION_KEY="cryptochain_telegram_session_v1";
async function cryptoApi(action,extra={}){
 const token=localStorage.getItem(CRYPTO_SESSION_KEY);
 if(!token)throw new Error("Войди через Telegram, чтобы использовать серверный BTCX-кошелёк.");
 const response=await fetch(CRYPTO_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,token,...extra})});
 const data=await response.json();if(!response.ok||!data.ok)throw new Error(data.error||"Не удалось связаться с серверным кошельком.");return data;
}
async function loadCryptoWallet(){
 if(cryptoWalletLoading||cryptoWalletReady||!localStorage.getItem(CRYPTO_SESSION_KEY))return;
 cryptoWalletLoading=true;
 try{
  const legacy=LEGACY_CRYPTO_BALANCE;
  const data=await cryptoApi("crypto_wallet_init",{initial_balance:legacy});
  cryptoBalance=Number(data.crypto_balance)||0;cryptoWalletReady=true;localStorage.removeItem(CRYPTO_WALLET_KEY);updateWallet();await flushCryptoCredits();
 }catch(e){console.warn("BTCX wallet:",e);const el=document.querySelector("#cryptoWalletStatus");if(el)el.textContent=e.message}
 finally{cryptoWalletLoading=false}
}
async function flushCryptoCredits(){
 if(cryptoCreditBusy||!cryptoWalletReady||!pendingCryptoCredits.length)return;
 cryptoCreditBusy=true;
 try{while(pendingCryptoCredits.length){const event=pendingCryptoCredits[0];const data=await cryptoApi("crypto_wallet_credit",{event_id:event.id,amount:Number(event.amount)});cryptoBalance=Number(data.crypto_balance)||0;pendingCryptoCredits.shift();persistPendingCrypto();updateWallet()}}
 catch(e){console.warn("BTCX credit sync:",e);const el=document.querySelector("#cryptoWalletStatus");if(el)el.textContent="Ожидает синхронизации с сервером"}
 finally{cryptoCreditBusy=false}
}
function queueCryptoCredit(amount){if(!(amount>0))return;pendingCryptoCredits.push({id:makeCryptoEventId(),amount:Number(amount.toFixed(6))});persistPendingCrypto();flushCryptoCredits();updateWallet();}
let gameSave;
try{gameSave=JSON.parse(localStorage.getItem(SAVE_KEY)||"null")}catch{gameSave=null}
if(!gameSave||typeof gameSave.balance!=="number"){
 let previous=null;try{previous=JSON.parse(localStorage.getItem(OLD_SHED_KEY)||"null")}catch{}
 const carried=Array.isArray(previous?.slots)?previous.slots.slice(0,6):[];
 gameSave={balance:100000,slots:[...carried,...Array(12-carried.length).fill(null)]};
}
const walletRaw=localStorage.getItem(WALLET_KEY);
const savedWallet=walletRaw===null?NaN:Number(walletRaw);
if(Number.isFinite(savedWallet)&&savedWallet>=0)gameSave.balance=savedWallet;
else localStorage.setItem(WALLET_KEY,String(gameSave.balance));
if(!Array.isArray(gameSave.slots))gameSave.slots=Array(12).fill(null);
if(gameSave.slots.length<12){
 let previous=null;try{previous=JSON.parse(localStorage.getItem(OLD_SHED_KEY)||"null")}catch{}
 const oldSlots=Array.isArray(previous?.slots)?previous.slots:[];
 const existing=gameSave.slots.slice();
 for(let i=0;i<Math.min(6,oldSlots.length);i++)if(existing[i]==null)existing[i]=oldSlots[i];
 gameSave.slots=existing;
}
gameSave.slots=Array.from({length:12},(_,i)=>gameSave.slots[i]??null);
if(!Number.isFinite(gameSave.lastCollectAt))gameSave.lastCollectAt=Date.now();
if(!Number.isFinite(gameSave.cryptoRemainder))gameSave.cryptoRemainder=0;
const LEGACY_CRYPTO_BALANCE=Math.max(0,Number(localStorage.getItem(CRYPTO_WALLET_KEY))||Number(gameSave.cryptoBalance)||0);
delete gameSave.cryptoBalance;
const saveGame=()=>{delete gameSave.cryptoBalance;localStorage.setItem(SAVE_KEY,JSON.stringify(gameSave));localStorage.setItem(WALLET_KEY,String(gameSave.balance));};
const miningRatePerMinute=()=>gameSave.slots.reduce((sum,id)=>sum+(Number.isInteger(id)&&ASIC_CATALOG[id]?ASIC_INCOME_PER_MIN[id]:0),0);
function collectMiningIncome(now=Date.now()){
 const elapsed=Math.max(0,Math.min(8*60*60*1000,now-gameSave.lastCollectAt));
 const exact=gameSave.cryptoRemainder+miningRatePerMinute()*elapsed/60000;
 const earned=Math.floor(exact*1000000)/1000000;
 gameSave.cryptoRemainder=exact-earned;
 if(earned>0)queueCryptoCredit(earned);
 gameSave.lastCollectAt=now;
 if(earned>0)saveGame();
 updateWallet();
 return earned;
}
const slotObjects=[];
let activeSlot=-1,selectedAsicSlot=-1,saleConfirmTimer=null,saleConfirmUntil=0;
let previewRenderer=null,previewScene=null,previewCamera=null,previewModel=null;
function updateWallet(){
 const el=document.querySelector("#walletBalance");if(el)el.textContent=gameSave.balance.toLocaleString("ru-RU")+" CR";
 const coin=document.querySelector("#cryptoBalance");if(coin)coin.textContent=(cryptoBalance+pendingCryptoCredits.reduce((s,x)=>s+Number(x.amount||0),0)).toFixed(6)+" "+CRYPTO_TICKER;
 const walletStatus=document.querySelector("#cryptoWalletStatus");if(walletStatus)walletStatus.textContent=!cryptoWalletReady?(localStorage.getItem(CRYPTO_SESSION_KEY)?"ПОДКЛЮЧЕНИЕ К SUPABASE…":"ВОЙДИ ЧЕРЕЗ TELEGRAM"):pendingCryptoCredits.length?"СИНХРОНИЗАЦИЯ…":"SUPABASE · ОНЛАЙН";
 const exchangeCoin=document.querySelector("#exchangeCoinAmount");if(exchangeCoin)exchangeCoin.textContent=cryptoBalance.toFixed(6)+" "+CRYPTO_TICKER;
 const installed=gameSave.slots.filter(Boolean).length;
 const count=document.querySelector("#installedCount");if(count)count.textContent=installed+" / 12";
 const rate=document.querySelector("#miningRate");if(rate)rate.textContent=miningRatePerMinute().toFixed(4)+" "+CRYPTO_TICKER+"/мин";
 const exchangeRate=document.querySelector("#exchangeRate");if(exchangeRate)exchangeRate.textContent=CRYPTO_RATE.toLocaleString("ru-RU")+" CR за 1 "+CRYPTO_TICKER;
}
function createInstalledAsic(modelId){
 const g=createAsicModel(modelId);
 g.scale.setScalar(.52);
 g.position.y=-.02;
 g.userData.modelId=modelId;
 return g;
}
function removeEmptySilhouette(slot){
 const empty=slot.userData.emptyGraphic;
 if(empty){slot.remove(empty);empty.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>m.dispose())}});slot.userData.emptyGraphic=null;}
 // Safety cleanup for any older silhouette groups left in this slot.
 for(const child of [...slot.children]){
  if(child.name==="empty-asic-silhouette"||child.userData.emptySlotGraphic){
   slot.remove(child);child.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>m.dispose())}});
  }
 }
}
function installSavedSlots(){
 slotObjects.forEach((slot,i)=>{
  const id=gameSave.slots[i];
  if(id!==null&&Number.isInteger(id)&&ASIC_CATALOG[id]){
   removeEmptySilhouette(slot);
   slot.userData.installed=createInstalledAsic(id);slot.add(slot.userData.installed);
  }
 });
 updateWallet();
}
function openShop(slotIndex){
 closeAsicCard();
 closeExchange();
 document.querySelector("#shopOverlay").classList.remove("open");
 activeSlot=slotIndex;
 const overlay=document.querySelector("#shopOverlay");overlay.classList.add("open");
 document.querySelector("#shopSlotLabel").textContent="МЕСТО "+(slotIndex+1)+" / 12";
 renderShop();
}
function closeShop(){document.querySelector("#shopOverlay").classList.remove("open");activeSlot=-1}
function clearSaleConfirmation(){
 if(saleConfirmTimer){clearInterval(saleConfirmTimer);saleConfirmTimer=null}
 saleConfirmUntil=0;
 const button=document.querySelector("#sellAsicButton");
 if(button&&selectedAsicSlot>=0){
  const id=gameSave.slots[selectedAsicSlot],price=Number.isInteger(id)&&ASIC_CATALOG[id]?Math.floor(ASIC_CATALOG[id][1]*.7):0;
  button.textContent="ПРОДАТЬ ЗА "+price.toLocaleString("ru-RU")+" CR";
 }
}
function closeAsicCard(){
 clearSaleConfirmation();
 document.querySelector("#asicCardOverlay").classList.remove("open");
 selectedAsicSlot=-1;
 if(previewRenderer){previewRenderer.dispose();previewRenderer.domElement.remove();previewRenderer=null}
 previewScene=null;previewCamera=null;previewModel=null;
}
function setupAsicPreview(modelId){
 const host=document.querySelector("#asicPreview");host.innerHTML="";
 previewScene=new THREE.Scene();previewScene.background=new THREE.Color(0x101c28);
 previewCamera=new THREE.PerspectiveCamera(36,1,.1,100);
 previewCamera.position.set(5.5,3.1,6.5);previewCamera.lookAt(0,0,0);
 previewRenderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
 previewRenderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 previewRenderer.setSize(Math.max(220,host.clientWidth),220);
 previewRenderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(previewRenderer.domElement);
 previewScene.add(new THREE.HemisphereLight(0xd8eaff,0x26303b,2));
 const key=new THREE.DirectionalLight(0xffffff,2.4);key.position.set(4,6,5);previewScene.add(key);
 const rim=new THREE.DirectionalLight(0x3c9fff,1.5);rim.position.set(-5,2,-4);previewScene.add(rim);
 previewModel=createAsicModel(modelId);previewModel.scale.setScalar(.78);previewScene.add(previewModel);
 const bounds=new THREE.Box3().setFromObject(previewModel),center=bounds.getCenter(new THREE.Vector3());
 previewModel.position.sub(center);
 previewCamera.lookAt(0,0,0);
}
function openAsicCard(slotIndex){
 const id=gameSave.slots[slotIndex];if(!Number.isInteger(id)||!ASIC_CATALOG[id])return;
 closeShop();clearSaleConfirmation();selectedAsicSlot=slotIndex;
 const item=ASIC_CATALOG[id],salePrice=Math.floor(item[1]*.7);
 document.querySelector("#asicCardName").textContent=item[0];
 document.querySelector("#asicCardDescription").textContent=item[5];
 document.querySelector("#asicCardIncome").textContent=ASIC_INCOME_PER_MIN[id].toFixed(4)+" "+CRYPTO_TICKER+"/мин";
 document.querySelector("#asicCardPower").textContent=ASIC_POWER_W[id].toLocaleString("ru-RU")+" Вт";
 document.querySelector("#asicCardPrice").textContent=item[1].toLocaleString("ru-RU")+" CR";
 document.querySelector("#sellAsicButton").textContent="ПРОДАТЬ ЗА "+salePrice.toLocaleString("ru-RU")+" CR";
 document.querySelector("#asicCardOverlay").classList.add("open");
 setupAsicPreview(id);
}
function sellSelectedAsic(){
 const index=selectedAsicSlot,id=gameSave.slots[index];
 if(index<0||!Number.isInteger(id)||!ASIC_CATALOG[id])return;
 collectMiningIncome();
 const refund=Math.floor(ASIC_CATALOG[id][1]*.7),slot=slotObjects[index];
 if(slot.userData.installed){
  const model=slot.userData.installed;slot.remove(model);
  model.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose())}});
  slot.userData.installed=null;
 }
 gameSave.balance+=refund;gameSave.slots[index]=null;
 slot.userData.emptyGraphic=emptyAsic(slot,0,0,0);
 saveGame();updateWallet();closeAsicCard();
}
function requestSellAsic(){
 if(selectedAsicSlot<0)return;
 if(Date.now()<=saleConfirmUntil&&saleConfirmUntil>0){sellSelectedAsic();return}
 clearSaleConfirmation();saleConfirmUntil=Date.now()+3000;
 const button=document.querySelector("#sellAsicButton");
 let remaining=3;button.textContent="ВЫ УВЕРЕНЫ? "+remaining;
 saleConfirmTimer=setInterval(()=>{
  remaining--;
  if(remaining<=0){clearSaleConfirmation();return}
  button.textContent="ВЫ УВЕРЕНЫ? "+remaining;
 },1000);
}
function openExchange(){closeShop();closeAsicCard();collectMiningIncome();updateWallet();document.querySelector("#exchangeOverlay").classList.add("open");}
function closeExchange(){document.querySelector("#exchangeOverlay").classList.remove("open");}
async function sellCrypto(amount){
 collectMiningIncome();await flushCryptoCredits();const msg=document.querySelector("#exchangeMessage");
 try{if(!cryptoWalletReady)await loadCryptoWallet();if(!cryptoWalletReady)throw new Error("Сначала войди через Telegram.");
 const qty=amount==="all"?cryptoBalance:Math.min(cryptoBalance,Math.max(0,Number(amount)||0));if(qty<=0){if(msg)msg.textContent="На серверном кошельке пока нет BTCX.";return}
 const data=await cryptoApi("crypto_wallet_sell",{amount:Number(qty.toFixed(6))});const earned=Number(data.credited_cr)||0;cryptoBalance=Number(data.crypto_balance)||0;gameSave.balance+=earned;saveGame();updateWallet();if(msg)msg.textContent="Продано "+qty.toFixed(6)+" "+CRYPTO_TICKER+" · получено "+earned.toLocaleString("ru-RU")+" CR";
 }catch(e){if(msg)msg.textContent=e.message;console.warn("BTCX sale:",e)}
}
function renderShop(){
 const grid=document.querySelector("#shopGrid");grid.innerHTML="";
 ASIC_CATALOG.forEach((item,id)=>{
  const card=document.createElement("article");card.className="shopCard";
  const icon=document.createElement("div");icon.className="shopIcon";icon.style.setProperty("--accent","#"+item[3].toString(16).padStart(6,"0"));icon.innerHTML='<span></span><i></i>';
  const title=document.createElement("b");title.textContent=item[0];
  const desc=document.createElement("p");desc.textContent=item[5];
  const price=document.createElement("strong");price.textContent=item[1].toLocaleString("ru-RU")+" CR";
  const income=document.createElement("p");income.className="shopIncome";income.textContent="Добыча: "+ASIC_INCOME_PER_MIN[id].toFixed(4)+" "+CRYPTO_TICKER+"/мин";
  const buy=document.createElement("button");buy.className="buyButton";buy.textContent=gameSave.balance>=item[1]?"КУПИТЬ И УСТАНОВИТЬ":"НЕ ХВАТАЕТ CR";buy.disabled=gameSave.balance<item[1];
  buy.onclick=()=>buyAndInstall(id);
  card.append(icon,title,desc,price,income,buy);grid.append(card);
 });
}
function buyAndInstall(modelId){
 if(activeSlot<0||gameSave.slots[activeSlot]!==null)return;
 const item=ASIC_CATALOG[modelId];if(gameSave.balance<item[1])return;
 gameSave.balance-=item[1];gameSave.slots[activeSlot]=modelId;
 const slot=slotObjects[activeSlot];removeEmptySilhouette(slot);
 slot.userData.installed=createInstalledAsic(modelId);slot.add(slot.userData.installed);
 saveGame();updateWallet();closeShop();
}

function buildRack(){
 const g=new THREE.Group();g.position.set(0,0,-1.25);room.add(g);
 const w=9.6,d=1.8,h=4.2;
 // Four continuous steel shelves, each with three individually clickable ASIC positions.
 for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])box(g,.11,h,.11,metal,x,h/2,z);
 for(const x of [-w/2,-1.7,1.7,w/2])box(g,.075,h,.075,metal,x,h/2,0);
 const levels=[.66,1.66,2.66,3.66];
 for(const y of levels){
  box(g,w,.12,d,metal,0,y,0);
  box(g,w-.18,.045,.08,garageBlue,0,y-.1,d/2-.08);
  for(const x of [-3.0,0,3.0]){
   const slot=new THREE.Group();slot.position.set(x,y+.34,d*.12);g.add(slot);
   slotObjects.push(slot);slot.userData.emptyGraphic=emptyAsic(slot,0,0,0);
  }
  for(const x of [-w/2,w/2])box(g,.09,.16,d-.08,rust,x,y+.08,0);
 }
 // Rear cross braces and feet.
 for(const y of [.18,2.2,4.25])box(g,w-.12,.065,.065,rust,0,y,-d/2+.06);
 for(const x of [-4.7,4.7])box(g,.16,.18,.16,black,x,.09,0);
}
buildRack();
installSavedSlots();
collectMiningIncome();
setInterval(()=>collectMiningIncome(),1000);
loadCryptoWallet();setInterval(()=>{if(!cryptoWalletReady)loadCryptoWallet();else flushCryptoCredits();},7000);
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let downPoint=null;
slotObjects.forEach((slot,index)=>{const hit=new THREE.Mesh(new THREE.BoxGeometry(2.75,.82,1.15),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.userData.slotIndex=index;slot.add(hit);slot.userData.hitArea=hit;});
renderer.domElement.addEventListener('pointerdown',e=>{downPoint={x:e.clientX,y:e.clientY};});
renderer.domElement.addEventListener('pointerup',e=>{if(!downPoint||Math.hypot(e.clientX-downPoint.x,e.clientY-downPoint.y)>8){downPoint=null;return;}pointer.x=e.clientX/innerWidth*2-1;pointer.y=-(e.clientY/innerHeight)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(slotObjects.map(s=>s.userData.hitArea),false);if(hits.length){const i=hits[0].object.userData.slotIndex;if(gameSave.slots[i]===null)openShop(i);else openAsicCard(i);}downPoint=null;});
document.querySelector('#shopClose').onclick=closeShop;
document.querySelector('#shopOverlay').addEventListener('click',e=>{if(e.target.id==='shopOverlay')closeShop()});
document.querySelector('#asicCardClose').onclick=closeAsicCard;
document.querySelector('#sellAsicButton').onclick=requestSellAsic;
document.querySelector('#exchangeButton').onclick=openExchange;
document.querySelector('#exchangeClose').onclick=closeExchange;
document.querySelector('#sellAllCrypto').onclick=()=>sellCrypto('all');
document.querySelector('#sellOneCrypto').onclick=()=>sellCrypto(1);
document.querySelector('#asicCardOverlay').addEventListener('click',e=>{if(e.target.id==='asicCardOverlay')closeAsicCard()});
const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.enableDamping=true;controls.dampingFactor=.06;controls.target.set(0,2.0,-.55);controls.minDistance=5;controls.maxDistance=24;controls.minPolarAngle=.45;controls.maxPolarAngle=1.42;controls.minAzimuthAngle=-1.15;controls.maxAzimuthAngle=1.15;
const buttons=[...document.querySelectorAll('button')];function active(id){buttons.forEach(b=>b.classList.toggle('active',b.id===id))}
document.querySelector('#overview').onclick=()=>{camera.position.set(12.5,7.6,17.5);controls.target.set(0,2.0,-.55);active('overview')};
document.querySelector('#front').onclick=()=>{camera.position.set(0,5.8,19);controls.target.set(0,2.0,-.55);active('front')};
document.querySelector('#inside').onclick=()=>{camera.position.set(8.5,6.2,14);controls.target.set(0,2.0,-1.0);active('inside')};
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const t=clock.getElapsedTime();
 
 controls.update();renderer.render(scene,camera);
 if(previewRenderer&&previewScene&&previewCamera){if(previewModel)previewModel.rotation.y=t*.22;previewRenderer.render(previewScene,previewCamera)}
}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));if(previewRenderer){const host=document.querySelector("#asicPreview");previewRenderer.setSize(Math.max(220,host.clientWidth),220);previewCamera.aspect=Math.max(220,host.clientWidth)/220;previewCamera.updateProjectionMatrix()}});