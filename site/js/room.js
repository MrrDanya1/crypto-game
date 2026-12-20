import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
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
for(let y=.2;y<=3.25;y+=.43){
  const logMat=bark.clone();logMat.color.setHex(Math.round(y*10)%2?0xffffff:0xd9b991);
  logAlongX(0,y,-3.85,10.2,.245,logMat);
  logAlongZ(-5.0,y,0,7.7,.245,logMat);
}
// Компактные стены, сарай полностью открыт сверху.
box(room,.38,3.55,.38,old,-5.0,1.55,-3.85);
logAlongX(0,3.42,-3.85,10.2,.25,old);
logAlongZ(-5.0,3.42,0,7.7,.25,old);

// Простая открытая обрешётка вместо сплошной крыши:
// две продольные балки и три поперечные.
const roofWood=mat(0x68472d,0,.96);roofWood.transparent=true;roofWood.opacity=.4;roofWood.depthWrite=false;
logAlongX(0,3.72,-3.85,10.25,.13,roofWood);
logAlongX(0,3.72,3.85,10.25,.13,roofWood);
for(const x of [-4.75,0,4.75])logAlongZ(x,3.72,0,7.85,.13,roofWood);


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
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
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
const ASIC_CATALOG=[["CC-ASIC X1",4500,2504518,1500853,2,"Базовый майнер с двумя вентиляторами."],["CC-ASIC Vortex",6200,2502974,4103679,4,"Четыре вентилятора для усиленного охлаждения."],["CC-ASIC Titan",8500,3357251,16753722,2,"Усиленный бронированный корпус."],["CC-ASIC Nano",5200,2440514,2221761,2,"Компактный ASIC с аккуратной передней панелью."],["CC-ASIC Hydro",12500,2505552,4761855,2,"Система с жидкостным охлаждением."],["CC-ASIC Blade",9800,3159875,10189823,3,"Тонкий серверный модуль."],["CC-ASIC Hexa",14500,2636604,4710561,6,"Шесть вентиляторов в шахматной компоновке."],["CC-ASIC Tower",11000,3160907,4377087,1,"Башенная система охлаждения."],["CC-ASIC TwinCore",16500,3421506,16739741,2,"Два независимых охлаждающих блока."],["CC-ASIC Phantom",18500,2437956,9431807,3,"Открытая конструкция с вентиляцией."],["CC-ASIC Glacier",22000,10202812,4177151,2,"Светлый корпус с жидкостным контуром."],["CC-ASIC Inferno",26000,4797229,16740667,1,"Турбинная система охлаждения."],["CC-ASIC Matrix",30000,2702645,9365084,2,"Два крупных отдельных вентилятора."],["CC-ASIC Stealth",34000,1515307,10203135,2,"Закрытый корпус с лаконичной панелью."],["CC-ASIC Quantum",42000,2700871,2224061,4,"Флагман с симметричной системой охлаждения."]];
const SAVE_KEY="cryptochain_old_shed_v1";
let gameSave;
try{gameSave=JSON.parse(localStorage.getItem(SAVE_KEY)||"null")}catch{gameSave=null}
if(!gameSave||typeof gameSave.balance!=="number"){gameSave={balance:100000,slots:Array(6).fill(null)}}
if(!Array.isArray(gameSave.slots))gameSave.slots=Array(6).fill(null);
gameSave.slots=Array.from({length:6},(_,i)=>gameSave.slots[i]??null);
const saveGame=()=>localStorage.setItem(SAVE_KEY,JSON.stringify(gameSave));
const slotObjects=[];
let activeSlot=-1;
function updateWallet(){
 const el=document.querySelector("#walletBalance");if(el)el.textContent=gameSave.balance.toLocaleString("ru-RU")+" CR";
 const installed=gameSave.slots.filter(Boolean).length;
 const count=document.querySelector("#installedCount");if(count)count.textContent=installed+" / 6";
}
function createInstalledAsic(modelId){
 const data=ASIC_CATALOG[modelId],g=new THREE.Group();
 const bodyMat=new THREE.MeshStandardMaterial({color:data[2],metalness:.72,roughness:.3});
 const accentMat=new THREE.MeshStandardMaterial({color:data[3],emissive:data[3],emissiveIntensity:.65,metalness:.45,roughness:.28});
 const darkMat=mat(0x080d13,.3,.55);
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.25,.58,.86),bodyMat);body.castShadow=true;body.receiveShadow=true;g.add(body);
 const face=new THREE.Mesh(new THREE.BoxGeometry(2.18,.49,.045),darkMat);face.position.z=.455;g.add(face);
 const fanSpecs=[];
 if(modelId===6)fanSpecs.push([-.72,.16,.17],[-.0,.16,.17],[.72,.16,.17],[-1.08,-.16,.17],[-.36,-.16,.17],[.36,-.16,.17]);
 else if(modelId===14)fanSpecs.push([-.48,.16,.16],[.48,.16,.16],[-.48,-.16,.16],[.48,-.16,.16]);
 else if(modelId===12)fanSpecs.push([-.62,0,.205],[.62,0,.205]);
 else if(data[4]===4)fanSpecs.push([-.72,.15,.14],[.0,.15,.14],[.72,.15,.14],[-.36,-.15,.14]);
 else if(data[4]===3)fanSpecs.push([-.68,0,.17],[0,0,.17],[.68,0,.17]);
 else if(data[4]===1)fanSpecs.push([0,0,.24]);
 else fanSpecs.push([-.62,0,.19],[.62,0,.19]);
 for(const [x,y,rad] of fanSpecs){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(rad,.022,8,24),accentMat);ring.position.set(x,y,.49);g.add(ring);
  const hub=new THREE.Mesh(new THREE.CircleGeometry(rad*.2,16),accentMat);hub.position.set(x,y,.495);g.add(hub);
  for(let k=0;k<5;k++){const a=k*Math.PI*2/5;const blade=new THREE.Mesh(new THREE.BoxGeometry(.018,rad*.72,.012),bodyMat);blade.position.set(x+Math.cos(a)*rad*.43,y+Math.sin(a)*rad*.43,.493);blade.rotation.z=a;g.add(blade)}
 }
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(1.75,.025,.018),accentMat);stripe.position.set(0,-.235,.49);g.add(stripe);
 const side=new THREE.Mesh(new THREE.BoxGeometry(.05,.4,.7),accentMat);side.position.set(-1.14,0,0);g.add(side);
 g.userData.modelId=modelId;return g;
}
function installSavedSlots(){
 slotObjects.forEach((slot,i)=>{const id=gameSave.slots[i];if(id!==null&&Number.isInteger(id)&&ASIC_CATALOG[id]){slot.userData.installed=createInstalledAsic(id);slot.add(slot.userData.installed)}});
 updateWallet();
}
function openShop(slotIndex){
 activeSlot=slotIndex;
 const overlay=document.querySelector("#shopOverlay");overlay.classList.add("open");
 document.querySelector("#shopSlotLabel").textContent="МЕСТО "+(slotIndex+1)+" / 6";
 renderShop();
}
function closeShop(){document.querySelector("#shopOverlay").classList.remove("open");activeSlot=-1}
function renderShop(){
 const grid=document.querySelector("#shopGrid");grid.innerHTML="";
 ASIC_CATALOG.forEach((item,id)=>{
  const card=document.createElement("article");card.className="shopCard";
  const icon=document.createElement("div");icon.className="shopIcon";icon.style.setProperty("--accent","#"+item[3].toString(16).padStart(6,"0"));icon.innerHTML='<span></span><i></i>';
  const title=document.createElement("b");title.textContent=item[0];
  const desc=document.createElement("p");desc.textContent=item[5];
  const price=document.createElement("strong");price.textContent=item[1].toLocaleString("ru-RU")+" CR";
  const buy=document.createElement("button");buy.className="buyButton";buy.textContent=gameSave.balance>=item[1]?"КУПИТЬ И УСТАНОВИТЬ":"НЕ ХВАТАЕТ CR";buy.disabled=gameSave.balance<item[1];
  buy.onclick=()=>buyAndInstall(id);
  card.append(icon,title,desc,price,buy);grid.append(card);
 });
}
function buyAndInstall(modelId){
 if(activeSlot<0||gameSave.slots[activeSlot]!==null)return;
 const item=ASIC_CATALOG[modelId];if(gameSave.balance<item[1])return;
 gameSave.balance-=item[1];gameSave.slots[activeSlot]=modelId;
 const slot=slotObjects[activeSlot];slot.children.slice().forEach(child=>{if(child.userData.emptySlotGraphic){slot.remove(child)}});
 const old=slot.userData.emptyGraphic;if(old){slot.remove(old);old.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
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
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let downPoint=null;
slotObjects.forEach((slot,index)=>{const hit=new THREE.Mesh(new THREE.BoxGeometry(2.75,.82,1.15),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.userData.slotIndex=index;slot.add(hit);slot.userData.hitArea=hit;});
renderer.domElement.addEventListener('pointerdown',e=>{downPoint={x:e.clientX,y:e.clientY};});
renderer.domElement.addEventListener('pointerup',e=>{if(!downPoint||Math.hypot(e.clientX-downPoint.x,e.clientY-downPoint.y)>8){downPoint=null;return;}pointer.x=e.clientX/innerWidth*2-1;pointer.y=-(e.clientY/innerHeight)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(slotObjects.map(s=>s.userData.hitArea),false);if(hits.length){const i=hits[0].object.userData.slotIndex;if(gameSave.slots[i]===null)openShop(i);}downPoint=null;});
document.querySelector('#shopClose').onclick=closeShop;
document.querySelector('#shopOverlay').addEventListener('click',e=>{if(e.target.id==='shopOverlay')closeShop()});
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
}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});