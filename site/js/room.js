import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createAsicModel} from './asic-models.js';
const host=document.querySelector('#scene'),scene=new THREE.Scene();scene.background=new THREE.Color(0x91c9f2);scene.fog=new THREE.Fog(0xa6d4f4,75,155);
// Чистое голубое небо с мягкими облаками и светлым горизонтом.
const skyCanvas=document.createElement("canvas");skyCanvas.width=2048;skyCanvas.height=1024;
const skyCtx=skyCanvas.getContext("2d"),skyGrad=skyCtx.createLinearGradient(0,0,0,1024);
skyGrad.addColorStop(0,"#287fca");skyGrad.addColorStop(.42,"#69b4eb");skyGrad.addColorStop(.78,"#b8def5");skyGrad.addColorStop(1,"#e1eff8");skyCtx.fillStyle=skyGrad;skyCtx.fillRect(0,0,2048,1024);
for(let i=0;i<34;i++){const x=Math.random()*2048,y=180+Math.random()*490,rx=55+Math.random()*125,ry=12+Math.random()*28;const cloud=skyCtx.createRadialGradient(x,y,4,x,y,rx);cloud.addColorStop(0,"rgba(255,255,255,.36)");cloud.addColorStop(1,"rgba(255,255,255,0)");skyCtx.fillStyle=cloud;skyCtx.save();skyCtx.translate(x,y);skyCtx.scale(1,ry/rx);skyCtx.fillRect(-rx,-rx,rx*2,rx*2);skyCtx.restore()}
const skyTex=new THREE.CanvasTexture(skyCanvas);skyTex.colorSpace=THREE.SRGBColorSpace;
const sky=new THREE.Mesh(new THREE.SphereGeometry(95,48,32),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,depthWrite:false}));scene.add(sky);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,100);camera.position.set(15,10,19);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc8d4c0,0x29251d,1.8));const sun=new THREE.DirectionalLight(0xffe6bd,2.1);sun.position.set(-5,12,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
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
const wood=mat(0x9a7048,0,.94),wood2=mat(0xb18457,0,.92),old=mat(0x755238,0,.98),floorMat=mat(0x8a6544,0,.96),metal=mat(0x55584f,.72,.48),rust=mat(0x70442c,.65,.7),dark=mat(0x202923,.3,.6),black=mat(0x080c0a,.2,.6),green=mat(0x83d56c,.25,.3,0x285c22);
applyWood(wood,"wall",11,1.6,1);applyWood(wood2,"wall",29,1.4,1);applyWood(old,"old",47,1.2,1);applyWood(floorMat,"floor",73,1.15,1);
function box(p,w,h,d,m,x,y,z,rz=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function beam(p,a,b,r,m){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),8),m);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());o.castShadow=true;p.add(o);return o}
const room=new THREE.Group();scene.add(room);
box(room,10.8,.3,8.6,mat(0x292a22,0,.98),0,-.3,0);
for(let z=-4;z<=4;z+=.52)box(room,10.4,.12,.48,floorMat,0,-.08,z);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat(0x252820,0,.98));ground.rotation.x=-Math.PI/2;ground.position.y=-.48;ground.receiveShadow=true;scene.add(ground);

// Пиксельная травяная текстура из изображения пользователя (32×32).
const grassPalette=[[71,122,44],[87,152,56],[80,134,50],[63,111,39],[100,176,66],[61,112,40],[78,135,50],[103,175,66]];
const grassPixels="1141203202200201002210012412031220142200010302310210210410403120221014202030100310210220732100031204413012042200022241221232012021102311001200112104223200021001103413021104122042122141021303400202002002033122100211224101213430402120242103121010021422101131132100141210002140011001110000232101010241120402243131122131042202112311422012402023040140102122012202210420102100210200301240101340210242020106021010213121122200010312002000211020421223122412321320302402140321120403311102222230110310202212412121021202102120111412322010211241031032310141111341022102401124120112102021201201104100102420012112042014210220104432012413020032102102321401101122210141222214232120200310110110124120421214423143020210220210110210102120022322023010210110002131020420322312512023040210011411002021121032034201001010321211201301114033133012304203020320201202422331022440320302140214120241142231110011032002100212001111214234104122004132202410301101212220110412020230213200030130302100401034222310102413310202220312140303112210131041311210120101";
const grassCanvas=document.createElement("canvas");grassCanvas.width=grassCanvas.height=32;
const grassCtx=grassCanvas.getContext("2d"),grassImage=grassCtx.createImageData(32,32);
for(let i=0;i<grassPixels.length;i++){const c=grassPalette[parseInt(grassPixels[i],16)],p=i*4;grassImage.data[p]=c[0];grassImage.data[p+1]=c[1];grassImage.data[p+2]=c[2];grassImage.data[p+3]=255;}
grassCtx.putImageData(grassImage,0,0);
const meadowTex=new THREE.CanvasTexture(grassCanvas);meadowTex.colorSpace=THREE.SRGBColorSpace;meadowTex.wrapS=meadowTex.wrapT=THREE.RepeatWrapping;meadowTex.repeat.set(8,8);meadowTex.magFilter=THREE.NearestFilter;meadowTex.minFilter=THREE.NearestMipmapNearestFilter;meadowTex.anisotropy=renderer.capabilities.getMaxAnisotropy();
ground.material=mat(0xffffff,0,.98);ground.material.map=meadowTex;ground.material.needsUpdate=true;
const natureRand=seeded(9017);
const natureBark=mat(0x65452d),barkCanvas=document.createElement("canvas");barkCanvas.width=256;barkCanvas.height=512;
const barkCtx=barkCanvas.getContext("2d");barkCtx.fillStyle="#65452d";barkCtx.fillRect(0,0,256,512);
for(let i=0;i<950;i++){const x=natureRand()*256,y=natureRand()*512;barkCtx.strokeStyle=natureRand()>.5?"rgba(24,14,8,.35)":"rgba(190,139,82,.22)";barkCtx.lineWidth=.5+natureRand()*2;barkCtx.beginPath();barkCtx.moveTo(x,y);barkCtx.lineTo(x+(natureRand()-.5)*7,y+8+natureRand()*48);barkCtx.stroke()}
const barkTex=new THREE.CanvasTexture(barkCanvas);barkTex.colorSpace=THREE.SRGBColorSpace;natureBark.map=barkTex;
const grassMats=[mat(0x536d3d),mat(0x607a43),mat(0x71834b),mat(0x3e5b35)];
for(let i=0;i<900;i++){const x=(natureRand()-.5)*54,z=-7-natureRand()*27;if(Math.abs(x)<7&&z>-12)continue;const h=.14+natureRand()*.36,tuft=new THREE.Group();tuft.position.set(x,-.45,z);for(let j=0;j<4;j++){const blade=new THREE.Mesh(new THREE.ConeGeometry(.035+natureRand()*.025,h*(.65+natureRand()*.5),4),grassMats[Math.floor(natureRand()*grassMats.length)]);blade.position.set((natureRand()-.5)*.2,h*.35,(natureRand()-.5)*.2);blade.rotation.z=(natureRand()-.5)*.65;tuft.add(blade)}scene.add(tuft)}
function tree(x,z,scale=1){const g=new THREE.Group();g.position.set(x,-.45,z);g.scale.setScalar(scale);scene.add(g);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.34,3.5,10),natureBark);trunk.position.y=1.75;trunk.castShadow=true;g.add(trunk);const leaves=[mat(0x294a30),mat(0x3d6038),mat(0x527443),mat(0x617c49)];for(const [yy,rr,dx,dz] of [[2.65,1.35,0,0],[3.55,1.08,.45,.12],[3.7,1.12,-.55,-.12],[4.45,.78,.05,0]]){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(rr,2),leaves[Math.floor(natureRand()*leaves.length)]);crown.position.set(dx,yy,dz);crown.scale.set(1,.9,1);crown.castShadow=true;g.add(crown)}return g}
for(const p of [[-24,-13,1.25],[-17,-19,1.05],[-9,-24,1.2],[0,-20,1.25],[9,-25,1.15],[18,-19,1.25],[25,-13,1.15],[-30,-25,1.05],[30,-26,1.1],[-35,-16,.95],[35,-17,1.0],[-13,-31,1.15],[13,-33,1.2]])tree(...p);
const bushMat=[mat(0x345535),mat(0x496b3c),mat(0x66804a)];
for(const [x,z] of [[-23,-9],[-18,-14],[-11,-17],[-6,-11],[7,-13],[13,-18],[21,-12],[27,-19],[-29,-22],[2,-27],[18,-29],[-16,-30]]){const b=new THREE.Group();b.position.set(x,-.42,z);scene.add(b);for(let i=0;i<7;i++){const leaf=new THREE.Mesh(new THREE.IcosahedronGeometry(.42+natureRand()*.32,1),bushMat[i%3]);leaf.position.set((natureRand()-.5)*1.0,.3+natureRand()*.55,(natureRand()-.5)*.9);leaf.castShadow=true;b.add(leaf)}}
const stoneMat=mat(0x77796d,0,.95);
for(let i=0;i<42;i++){const x=(natureRand()-.5)*48,z=-8-natureRand()*25;if(Math.abs(x)<7&&z>-12)continue;const stone=new THREE.Mesh(new THREE.DodecahedronGeometry(.18+natureRand()*.3,1),stoneMat);stone.position.set(x,-.36,z);stone.scale.set(1,.55,.85);stone.rotation.set(natureRand(),natureRand(),natureRand());stone.castShadow=true;scene.add(stone)}
// Стая птиц: объёмное тело, хвост и широкие изогнутые крылья.
const birds=[],birdMat=mat(0x263b4b,.02,.9),wingShape=new THREE.Shape();
wingShape.moveTo(0,0);wingShape.quadraticCurveTo(.24,.18,.62,.12);wingShape.quadraticCurveTo(.43,-.02,.16,-.055);wingShape.quadraticCurveTo(.06,-.04,0,0);
const wingGeo=new THREE.ShapeGeometry(wingShape);
for(let i=0;i<6;i++){
 const bird=new THREE.Group(),body=new THREE.Mesh(new THREE.SphereGeometry(.105,12,8),birdMat);body.scale.set(1.65,.55,.65);bird.add(body);
 const left=new THREE.Group(),right=new THREE.Group(),wl=new THREE.Mesh(wingGeo,birdMat),wr=new THREE.Mesh(wingGeo,birdMat);
 wl.rotation.y=Math.PI/2;wr.rotation.y=-Math.PI/2;wl.scale.set(1.2,1.1,1);wr.scale.set(1.2,1.1,1);left.add(wl);right.add(wr);left.position.set(-.06,.025,0);right.position.set(.06,.025,0);bird.add(left,right);
 const tail=new THREE.Mesh(new THREE.ConeGeometry(.075,.24,5),birdMat);tail.rotation.z=-Math.PI/2;tail.position.x=-.22;bird.add(tail);
 scene.add(bird);birds.push({bird,left,right,offset:i*.78});
}
// Открытая планировка: пол, задняя и левая стены из настоящих брёвен.
const bark=mat(0x795536,0,.96);
function makeBark(){
  const c=document.createElement("canvas");c.width=1024;c.height=512;const g=c.getContext("2d");
  g.fillStyle="#765033";g.fillRect(0,0,1024,512);
  let seed=812;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<5200;i++){
    const x=rnd()*1024,y=rnd()*512,len=8+rnd()*150;
    g.strokeStyle=rnd()>.5?"rgba(29,17,9,.24)":"rgba(205,157,99,.17)";
    g.lineWidth=.5+rnd()*3;g.beginPath();g.moveTo(x,y);
    g.bezierCurveTo(x+len*.25,y+(rnd()-.5)*12,x+len*.7,y+(rnd()-.5)*10,x+len,y+(rnd()-.5)*5);g.stroke();
  }
  for(let i=0;i<170;i++){
    const x=rnd()*1024,y=rnd()*512;
    g.fillStyle="rgba(31,20,12,.18)";g.beginPath();g.ellipse(x,y,2+rnd()*15,1+rnd()*4,rnd(),0,Math.PI*2);g.fill();
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,1);t.anisotropy=8;return t;
}
bark.map=makeBark();
function logAlongX(x,y,z,length,r,material){
  const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,length,20,1),material);
  o.rotation.z=Math.PI/2;o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;room.add(o);return o;
}
function logAlongZ(x,y,z,length,r,material){
  const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,length,20,1),material);
  o.rotation.x=Math.PI/2;o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;room.add(o);return o;
}
for(let y=.2;y<=4.45;y+=.43){
  const logMat=bark.clone();logMat.color.setHex(Math.round(y*10)%2?0xffffff:0xd9b991);
  logAlongX(0,y,-3.85,10.2,.245,logMat);
  logAlongZ(-5.0,y,0,7.7,.245,logMat);
}
// Компактные стены, сарай полностью открыт сверху.
box(room,.38,4.85,.38,old,-5.0,2.2,-3.85);
logAlongX(0,4.55,-3.85,10.2,.25,old);
logAlongZ(-5.0,4.55,0,7.7,.25,old);

// Простая открытая обрешётка вместо сплошной крыши:
// две продольные балки и три поперечные.
const roofWood=mat(0x68472d,0,.96);roofWood.transparent=true;roofWood.opacity=.4;roofWood.depthWrite=false;
logAlongX(0,5.05,-3.85,10.25,.13,roofWood);
logAlongX(0,5.05,3.85,10.25,.13,roofWood);
for(const x of [-4.75,0,4.75])logAlongZ(x,5.05,0,7.85,.13,roofWood);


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
const SAVE_KEY="cryptochain_old_shed_v1";
const WALLET_KEY="cryptochain_shared_wallet_v1";
let gameSave;
try{gameSave=JSON.parse(localStorage.getItem(SAVE_KEY)||"null")}catch{gameSave=null}
if(!gameSave||typeof gameSave.balance!=="number"){gameSave={balance:100000,slots:Array(6).fill(null)}}
const walletRaw=localStorage.getItem(WALLET_KEY);
const savedWallet=walletRaw===null?NaN:Number(walletRaw);
if(Number.isFinite(savedWallet)&&savedWallet>=0)gameSave.balance=savedWallet;
else localStorage.setItem(WALLET_KEY,String(gameSave.balance));
if(!Array.isArray(gameSave.slots))gameSave.slots=Array(6).fill(null);
gameSave.slots=Array.from({length:6},(_,i)=>gameSave.slots[i]??null);
if(!Number.isFinite(gameSave.lastCollectAt))gameSave.lastCollectAt=Date.now();
if(!Number.isFinite(gameSave.cryptoRemainder))gameSave.cryptoRemainder=0;
const LEGACY_CRYPTO_BALANCE=Math.max(0,Number(localStorage.getItem(CRYPTO_WALLET_KEY))||Number(gameSave.cryptoBalance)||0);
if(!Number.isFinite(gameSave.totalMinedCrypto))gameSave.totalMinedCrypto=LEGACY_CRYPTO_BALANCE;
delete gameSave.cryptoBalance;
const saveGame=()=>{delete gameSave.cryptoBalance;localStorage.setItem(SAVE_KEY,JSON.stringify(gameSave));localStorage.setItem(WALLET_KEY,String(gameSave.balance));};
const LEADERBOARD_API="https://rctjqusofjulzvfarnpg.supabase.co/functions/v1/telegram-auth";
const LEADERBOARD_SESSION_KEY="cryptochain_telegram_session_v1";
async function cryptoApi(action,extra={}){
 const token=localStorage.getItem(LEADERBOARD_SESSION_KEY);
 if(!token)throw new Error("Войди через Telegram, чтобы использовать серверный BTCX-кошелёк.");
 const response=await fetch(LEADERBOARD_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,token,...extra})});
 const data=await response.json();
 if(!response.ok||!data.ok)throw new Error(data.error||"Не удалось связаться с серверным кошельком.");
 return data;
}
async function loadCryptoWallet(){
 if(cryptoWalletLoading||cryptoWalletReady)return;
 if(!localStorage.getItem(LEADERBOARD_SESSION_KEY))return;
 cryptoWalletLoading=true;
 try{
  const legacy=LEGACY_CRYPTO_BALANCE;
  const data=await cryptoApi("crypto_wallet_init",{initial_balance:legacy});
  cryptoBalance=Number(data.crypto_balance)||0;cryptoWalletReady=true;
  localStorage.removeItem(CRYPTO_WALLET_KEY);
  updateWallet();await flushCryptoCredits();
 }catch(e){console.warn("BTCX wallet:",e);const el=document.querySelector("#cryptoWalletStatus");if(el)el.textContent=e.message}
 finally{cryptoWalletLoading=false}
}
async function flushCryptoCredits(){
 if(cryptoCreditBusy||!cryptoWalletReady||!pendingCryptoCredits.length)return;
 cryptoCreditBusy=true;
 try{
  while(pendingCryptoCredits.length){
   const event=pendingCryptoCredits[0];
   const data=await cryptoApi("crypto_wallet_credit",{event_id:event.id,amount:Number(event.amount)});
   cryptoBalance=Number(data.crypto_balance)||0;
   pendingCryptoCredits.shift();persistPendingCrypto();updateWallet();
  }
 }catch(e){console.warn("BTCX credit sync:",e);const el=document.querySelector("#cryptoWalletStatus");if(el)el.textContent="Ожидает синхронизации с сервером"}
 finally{cryptoCreditBusy=false}
}
function queueCryptoCredit(amount){
 if(!(amount>0))return;
 pendingCryptoCredits.push({id:makeCryptoEventId(),amount:Number(amount.toFixed(6))});
 persistPendingCrypto();flushCryptoCredits();updateWallet();
}
let leaderboardSyncBusy=false;
async function syncLeaderboard(){
 const token=localStorage.getItem(LEADERBOARD_SESSION_KEY);
 if(!token||leaderboardSyncBusy)return;
 leaderboardSyncBusy=true;
 try{
  const response=await fetch(LEADERBOARD_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"leaderboard_sync",token,total_mined:gameSave.totalMinedCrypto})});
  const result=await response.json();
  if(response.ok&&Number.isFinite(Number(result.total_mined))){gameSave.totalMinedCrypto=Math.max(gameSave.totalMinedCrypto,Number(result.total_mined));saveGame();}
 }catch(e){console.warn("Leaderboard sync:",e)}finally{leaderboardSyncBusy=false;}
}
const miningRatePerMinute=()=>gameSave.slots.reduce((sum,id)=>sum+(Number.isInteger(id)&&ASIC_CATALOG[id]?ASIC_INCOME_PER_MIN[id]:0),0);
function collectMiningIncome(now=Date.now()){
 const elapsed=Math.max(0,Math.min(8*60*60*1000,now-gameSave.lastCollectAt));
 const exact=gameSave.cryptoRemainder+miningRatePerMinute()*elapsed/60000;
 const earned=Math.floor(exact*1000000)/1000000;
 gameSave.cryptoRemainder=exact-earned;
 if(earned>0)queueCryptoCredit(earned);
 gameSave.totalMinedCrypto+=earned;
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
 const coin=document.querySelector("#cryptoBalance");if(coin)coin.textContent=(cryptoBalance+(pendingCryptoCredits.reduce((s,x)=>s+Number(x.amount||0),0))).toFixed(6)+" "+CRYPTO_TICKER;
 const walletStatus=document.querySelector("#cryptoWalletStatus");if(walletStatus)walletStatus.textContent=!cryptoWalletReady?(localStorage.getItem(LEADERBOARD_SESSION_KEY)?"ПОДКЛЮЧЕНИЕ К SUPABASE…":"ВОЙДИ ЧЕРЕЗ TELEGRAM"):pendingCryptoCredits.length?"СИНХРОНИЗАЦИЯ…":"SUPABASE · ОНЛАЙН";
 const exchangeCoin=document.querySelector("#exchangeCoinAmount");if(exchangeCoin)exchangeCoin.textContent=cryptoBalance.toFixed(6)+" "+CRYPTO_TICKER;
 const installed=gameSave.slots.filter(Boolean).length;
 const count=document.querySelector("#installedCount");if(count)count.textContent=installed+" / 6";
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
 document.querySelector("#shopSlotLabel").textContent="МЕСТО "+(slotIndex+1)+" / 6";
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
 collectMiningIncome();await flushCryptoCredits();
 const msg=document.querySelector("#exchangeMessage");
 try{
  if(!cryptoWalletReady)await loadCryptoWallet();
  if(!cryptoWalletReady)throw new Error("Сначала войди через Telegram.");
  const qty=amount==="all"?cryptoBalance:Math.min(cryptoBalance,Math.max(0,Number(amount)||0));
  if(qty<=0){if(msg)msg.textContent="На серверном кошельке пока нет BTCX.";return}
  const data=await cryptoApi("crypto_wallet_sell",{amount:Number(qty.toFixed(6))});
  const earned=Number(data.credited_cr)||0;cryptoBalance=Number(data.crypto_balance)||0;
  gameSave.balance+=earned;saveGame();updateWallet();
  if(msg)msg.textContent="Продано "+qty.toFixed(6)+" "+CRYPTO_TICKER+" · получено "+earned.toLocaleString("ru-RU")+" CR";
 }catch(e){if(msg)msg.textContent=e.message;console.warn("BTCX sale:",e)}
}
let shopTab="asics";
function renderShop(){
 const grid=document.querySelector("#shopGrid");grid.innerHTML="";
 document.querySelectorAll("[data-shop-tab]").forEach(button=>button.classList.toggle("active",button.dataset.shopTab===shopTab));
 if(shopTab==="locations"){renderLocationShop(grid);return;}
 ASIC_CATALOG.map((item,id)=>({item,id})).sort((a,b)=>ASIC_POWER_W[a.id]-ASIC_POWER_W[b.id]).forEach(({item,id})=>{
  const card=document.createElement("article");card.className="shopCard";
  const visual=document.createElement("div");visual.className="shopProductVisual";
  const image=document.createElement("img");image.alt=item[0]+" — вид спереди и сбоку";image.loading="lazy";image.dataset.model=String(id);visual.append(image);
  const tag=document.createElement("span");tag.className="shopTag";tag.textContent=id<4?"ПОПУЛЯРНОЕ":id>10?"ФЛАГМАН":"ASIC МАЙНЕР";visual.append(tag);
  const info=document.createElement("div");info.className="shopProductInfo";
  const title=document.createElement("b");title.textContent=item[0];
  const desc=document.createElement("p");desc.textContent=item[5];
  const metrics=document.createElement("div");metrics.className="shopMetrics";
  const income=document.createElement("span");income.innerHTML='<small>ДОБЫЧА</small>'+ASIC_INCOME_PER_MIN[id].toFixed(4)+' '+CRYPTO_TICKER+'/мин';
  const power=document.createElement("span");power.innerHTML='<small>МОЩНОСТЬ</small>'+ASIC_POWER_W[id].toLocaleString("ru-RU")+' Вт';
  metrics.append(income,power);
  const footer=document.createElement("div");footer.className="shopProductFooter";
  const price=document.createElement("strong");price.textContent=item[1].toLocaleString("ru-RU")+" CR";
  const buy=document.createElement("button");buy.className="buyButton";buy.textContent=gameSave.balance>=item[1]?"КУПИТЬ":"НЕ ХВАТАЕТ CR";buy.disabled=gameSave.balance<item[1];buy.onclick=()=>buyAndInstall(id);
  footer.append(price,buy);info.append(title,desc,metrics,footer);card.append(visual,info);grid.append(card);
 });
 renderShopPreviews();
}
function renderLocationShop(grid){
 const locations=[
  {name:"Старый сарай",description:"Твоя первая майнинг-локация. Вместимость — 6 ASIC.",status:"ТЕКУЩАЯ ЛОКАЦИЯ",url:"room.html",available:true,style:"shed"},
  {name:"Гараж деда",description:"Отдельная локация для размещения майнеров.",status:"ДОСТУПНА",url:"garage.html",available:true,style:"garage"},
  {name:"Хата",description:"Новая площадка для будущей фермы.",status:"СКОРО",available:false,style:"home"},
  {name:"Промышленный офис",description:"Большая площадка для масштабной фермы.",status:"СКОРО",available:false,style:"office"}
 ];
 locations.forEach(location=>{
  const card=document.createElement("article");card.className="locationShopCard";
  const art=document.createElement("div");art.className="locationShopArt "+location.style;
  const icon=document.createElement("span");icon.textContent=location.style==="shed"?"⌂":location.style==="garage"?"▤":location.style==="home"?"⌂":"▥";art.append(icon);
  const info=document.createElement("div");info.className="locationShopInfo";
  const title=document.createElement("b");title.textContent=location.name;
  const desc=document.createElement("p");desc.textContent=location.description;
  const status=document.createElement("span");status.className="locationShopStatus";status.textContent=location.status;
  const action=document.createElement("button");action.className="buyButton";action.textContent=location.available?(location.style==="shed"?"ТЕКУЩАЯ ЛОКАЦИЯ":"ОТКРЫТЬ"):"СКОРО";action.disabled=!location.available||location.style==="shed";
  if(location.available&&location.style!=="shed")action.onclick=()=>{window.location.href=location.url};
  info.append(title,desc,status,action);card.append(art,info);grid.append(card);
 });
}
document.querySelectorAll("[data-shop-tab]").forEach(button=>button.addEventListener("click",()=>{
 shopTab=button.dataset.shopTab;renderShop();
}));
function renderShopPreviews(){
 const images=[...document.querySelectorAll(".shopProductVisual img")];if(!images.length)return;
 let renderer;
 try{
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
  renderer.setPixelRatio(1);renderer.setSize(360,190,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x142331);
  scene.add(new THREE.HemisphereLight(0xdceeff,0x263442,2.1));
  const key=new THREE.DirectionalLight(0xffffff,2.7);key.position.set(4,7,6);scene.add(key);
  const rim=new THREE.DirectionalLight(0x4caeff,1.8);rim.position.set(-5,3,-4);scene.add(rim);
  const camera=new THREE.PerspectiveCamera(34,360/190,.1,100);camera.position.set(5.8,2.65,8.2);camera.lookAt(0,0,0);
  for(const img of images){
   const id=Number(img.dataset.model),model=createAsicModel(id);model.scale.setScalar(.9);
   const bounds=new THREE.Box3().setFromObject(model),center=bounds.getCenter(new THREE.Vector3());model.position.sub(center);scene.add(model);
   renderer.render(scene,camera);img.src=renderer.domElement.toDataURL("image/webp",.86);
   scene.remove(model);model.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose())}});
  }
  renderer.dispose();
 }catch(e){console.warn("Shop 3D previews:",e);if(renderer)renderer.dispose()}
}
function buyAndInstall(modelId){
 if(activeSlot<0||gameSave.slots[activeSlot]!==null)return;
 const item=ASIC_CATALOG[modelId];if(gameSave.balance<item[1])return;
 gameSave.balance-=item[1];gameSave.slots[activeSlot]=modelId;
 const slot=slotObjects[activeSlot];removeEmptySilhouette(slot);
 slot.userData.installed=createInstalledAsic(modelId);slot.add(slot.userData.installed);
 saveGame();updateWallet();closeShop();
}

function cabinet(cx){
 const g=new THREE.Group();g.position.set(cx,0,-.25);room.add(g);
 const w=3.0,d=1.5,h=3.0;
 // Metal frame and two separate shelves for two miners.
 for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])box(g,.09,h,.09,metal,x,h/2,z);
 for(const y of [.12,1.48,2.78])box(g,w,.1,d,wood2,0,y,0);
 for(const y of [.78,2.02]){
  box(g,w-.16,.055,.12,metal,0,y-.31,d/2-.08);
  const slot=new THREE.Group();slot.position.set(0,y,0);g.add(slot);slotObjects.push(slot);slot.userData.emptyGraphic=emptyAsic(slot,0,0,0);
 }
 // Rear crossbars and side braces make each unit read as an independent cabinet.
 for(const y of [.18,1.48,2.72])box(g,w-.12,.07,.07,rust,0,y,-d/2+.06);
 for(const x of [-w/2,w/2])for(const y of [.8,2.02])box(g,.07,.07,d-.12,rust,x,y,0);
}
for(const x of [-3.3,0,3.3])cabinet(x);
installSavedSlots();
collectMiningIncome();
setInterval(()=>collectMiningIncome(),1000);
setInterval(()=>syncLeaderboard(),15000);
syncLeaderboard();loadCryptoWallet();
setInterval(()=>{if(!cryptoWalletReady)loadCryptoWallet();else flushCryptoCredits();},7000);
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let downPoint=null;
slotObjects.forEach((slot,index)=>{const hit=new THREE.Mesh(new THREE.BoxGeometry(2.75,.82,1.15),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.userData.slotIndex=index;slot.add(hit);slot.userData.hitArea=hit;});
renderer.domElement.addEventListener('pointerdown',e=>{downPoint={x:e.clientX,y:e.clientY};});
renderer.domElement.addEventListener('pointerup',e=>{if(!downPoint||Math.hypot(e.clientX-downPoint.x,e.clientY-downPoint.y)>8){downPoint=null;return;}pointer.x=e.clientX/innerWidth*2-1;pointer.y=-(e.clientY/innerHeight)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(slotObjects.map(s=>s.userData.hitArea),false);if(hits.length){const i=hits[0].object.userData.slotIndex;if(gameSave.slots[i]===null)openShop(i);else openAsicCard(i);}downPoint=null;});
window.CryptoChainUI={openShop(){collectMiningIncome();updateWallet();const free=gameSave.slots.findIndex(x=>x===null);if(free<0){alert('Все места для ASIC заняты');return;}openShop(free);}};
document.querySelector('#shopClose').onclick=closeShop;
document.querySelector('#shopOverlay').addEventListener('click',e=>{if(e.target.id==='shopOverlay')closeShop()});
document.querySelector('#asicCardClose').onclick=closeAsicCard;
document.querySelector('#sellAsicButton').onclick=requestSellAsic;
document.querySelector('#exchangeButton').onclick=openExchange;
document.querySelector('#exchangeClose').onclick=closeExchange;
document.querySelector('#sellAllCrypto').onclick=()=>sellCrypto('all');
document.querySelector('#sellOneCrypto').onclick=()=>sellCrypto(1);
document.querySelector('#asicCardOverlay').addEventListener('click',e=>{if(e.target.id==='asicCardOverlay')closeAsicCard()});
const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.enableDamping=true;controls.dampingFactor=.06;controls.target.set(0,2,0);controls.minDistance=4.5;controls.maxDistance=30;controls.minPolarAngle=.7;controls.maxPolarAngle=1.35;controls.minAzimuthAngle=-.12;controls.maxAzimuthAngle=1.35;
const buttons=[...document.querySelectorAll('button')];function active(id){buttons.forEach(b=>b.classList.toggle('active',b.id===id))}
document.querySelector('#overview').onclick=()=>{camera.position.set(15,10,19);controls.target.set(0,1.7,0);active('overview')};
document.querySelector('#front').onclick=()=>{camera.position.set(0,6.5,20);controls.target.set(0,1.7,0);active('front')};
document.querySelector('#inside').onclick=()=>{camera.position.set(10,6,17);controls.target.set(0,1.6,-1.8);active('inside')};
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const t=clock.getElapsedTime();
 birds.forEach(({bird,left,right,offset})=>{bird.position.set(-15+((t*1.35+offset*2.4)%30),7.8+Math.sin(t*1.7+offset)*.55,-10-offset*.75);bird.rotation.y=.08;left.rotation.z=Math.sin(t*7.5+offset)*.72;right.rotation.z=-Math.sin(t*7.5+offset)*.72});
 controls.update();renderer.render(scene,camera);
 if(previewRenderer&&previewScene&&previewCamera){if(previewModel)previewModel.rotation.y=t*.22;previewRenderer.render(previewScene,previewCamera)}
}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));if(previewRenderer){const host=document.querySelector("#asicPreview");previewRenderer.setSize(Math.max(220,host.clientWidth),220);previewCamera.aspect=Math.max(220,host.clientWidth)/220;previewCamera.updateProjectionMatrix()}});