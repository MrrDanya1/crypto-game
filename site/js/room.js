import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const host=document.querySelector('#scene'),scene=new THREE.Scene();scene.background=new THREE.Color(0x171b18);scene.fog=new THREE.Fog(0x171b18,20,48);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,100);camera.position.set(13,9,16);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc8d4c0,0x29251d,1.8));const sun=new THREE.DirectionalLight(0xffe6bd,2.1);sun.position.set(-5,12,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const bulbLight=new THREE.PointLight(0xffc879,38,13);bulbLight.position.set(-1,4.2,.4);scene.add(bulbLight);const glow=new THREE.PointLight(0x75b96a,12,9);glow.position.set(1,2,-3);scene.add(glow);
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
box(room,22,.3,19,mat(0x292a22,0,.98),0,-.3,0);
for(let z=-5.2;z<=5.2;z+=.52)box(room,14,.12,.48,floorMat,0,-.08,z);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat(0x252820,0,.98));ground.rotation.x=-Math.PI/2;ground.position.y=-.48;ground.receiveShadow=true;scene.add(ground);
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
for(let y=.2;y<=3.05;y+=.43){
  const logMat=bark.clone();logMat.color.setHex(Math.round(y*10)%2?0xffffff:0xd9b991);
  logAlongX(0,y,-5.45,14,.245,logMat);
  logAlongZ(-6.9,y,0,10.8,.245,logMat);
}
// Corner posts and heavy top beams join the log walls.
for(const z of [-5.45])box(room,.38,3.5,.38,old,-6.9,1.65,z);
logAlongX(0,3.38,-5.45,14,.25,old);
logAlongZ(-6.9,3.38,0,10.8,.25,old);
// Оставлена одна цельная половина скатной крыши. Без отдельных летающих досок.
const roof=box(room,8.2,.24,12,old,-2.05,4.35,0,Math.atan2(1.7,4.1));
roof.material=old;
for(const z of [-5,0,5])beam(room,[-6.2,3.55,z],[0,5.15,z],.13,old);
// Small dusty side window

// Workbench, crates and tools
box(room,3.2,.16,1.25,wood2,-4.7,1.35,-1.8);for(const x of [-6,-3.4])box(room,.16,1.3,.16,old,x,.68,-1.8);
box(room,1.1,.9,.75,old,-5.7,.55,-3.25);box(room,.9,.65,.7,wood2,-4.55,.42,-3.35);
for(let i=0;i<5;i++)box(room,.08,.8,.08,metal,-5.7+i*.16,1.85,-1.8);
box(room,.7,.08,.5,metal,-4.2,1.48,-1.65);beam(room,[-4.2,1.5,-1.65],[-4.2,2.05,-1.65],.035,rust);
// Four compact ASICs on two wooden/metal racks
function miner(parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);box(g,2.35,.64,.92,dark,0,0,0);box(g,2.25,.53,.055,black,0,0,.49);
for(const fx of [-.65,.65]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.22,.035,8,28),metal);ring.position.set(fx,0,.53);g.add(ring);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.06,18),green);hub.rotation.x=Math.PI/2;hub.position.set(fx,0,.54);g.add(hub);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const blade=box(g,.055,.2,.022,metal,fx+Math.cos(a)*.1,Math.sin(a)*.1,.54);blade.rotation.z=a+.35}}
box(g,1.9,.025,.02,green,0,-.22,.54);box(g,.18,.07,.025,green,.92,.17,.54);for(const xx of [-.9,.9])box(g,.13,.1,.15,black,xx,-.36,0);return g}
function rack(x,z){const g=new THREE.Group();g.position.set(x,0,z);room.add(g);for(const xx of [-1.4,1.4])for(const zz of [-.48,.48])box(g,.09,2.8,.09,metal,xx,1.4,zz);for(const y of [.35,1.55,2.75])box(g,2.95,.1,1.05,wood2,0,y,0);miner(g,0,.82,0);miner(g,0,2.02,0)}
rack(-2.2,-3.9);rack(2.2,-3.9);
// Fuse box, cables, hanging bulb and scattered shed clutter
box(room,.75,1.1,.25,mat(0x66665a,.45,.6),5.9,1.4,-4.9);box(room,.55,.72,.04,black,5.9,1.4,-4.72);for(let i=0;i<5;i++)box(room,.38,.025,.03,metal,5.9,1.12+i*.13,-4.68);
// Кабель аккуратно выходит из нижней стороны крыши и держит лампу.
beam(room,[-1,4.78,.4],[-1,3.83,.4],.025,black);
const socket=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.16,16),metal);socket.position.set(-1,3.79,.4);room.add(socket);
const shade=new THREE.Mesh(new THREE.CylinderGeometry(.17,.43,.28,32,1,true),mat(0x48483d,.62,.48));
shade.position.set(-1,3.62,.4);room.add(shade);
const rim=new THREE.Mesh(new THREE.TorusGeometry(.42,.025,8,32),metal);rim.position.set(-1,3.48,.4);room.add(rim);
const bulbMesh=new THREE.Mesh(new THREE.SphereGeometry(.12,20,16),mat(0xffd18a,0,.2,0xffa52f));bulbMesh.position.set(-1,3.43,.4);room.add(bulbMesh);
bulbLight.position.set(-1,3.48,.4);
box(room,2.4,.12,.18,wood2,4.8,.18,2.8,.13);box(room,1.6,.12,.18,old,4.2,.32,3.1,-.1);
const bucket=new THREE.Mesh(new THREE.CylinderGeometry(.32,.25,.55,20),mat(0x666b61,.5,.75));bucket.position.set(5,.25,2.5);room.add(bucket);
box(room,.8,.35,.55,rust,-5.8,.3,1.3);box(room,.8,.08,.55,metal,-5.8,.52,1.3);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.target.set(0,2,0);controls.minDistance=7;controls.maxDistance=30;controls.maxPolarAngle=Math.PI*.49;
const buttons=[...document.querySelectorAll('button')];function active(id){buttons.forEach(b=>b.classList.toggle('active',b.id===id))}
document.querySelector('#overview').onclick=()=>{camera.position.set(13,9,16);controls.target.set(0,2,0);active('overview')};
document.querySelector('#front').onclick=()=>{camera.position.set(0,4,19);controls.target.set(0,2,0);active('front')};
document.querySelector('#inside').onclick=()=>{camera.position.set(10,6,-11);controls.target.set(0,1.8,-2.5);active('inside')};
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});