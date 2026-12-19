import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const host=document.querySelector('#scene'),scene=new THREE.Scene();scene.background=new THREE.Color(0x171b18);scene.fog=new THREE.Fog(0x171b18,20,48);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,100);camera.position.set(13,9,16);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc8d4c0,0x29251d,1.8));const sun=new THREE.DirectionalLight(0xffe6bd,2.1);sun.position.set(-5,12,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const bulbLight=new THREE.PointLight(0xffc879,38,13);bulbLight.position.set(-1,4.2,.4);scene.add(bulbLight);const glow=new THREE.PointLight(0x75b96a,12,9);glow.position.set(1,2,-3);scene.add(glow);
const mat=(c,m=0,r=.8,e=0)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:e,emissiveIntensity:.7});
// Процедурные текстуры старого дерева: волокна, годичные линии, сучки и потёртости.
function makeWoodTexture(){
  const c=document.createElement('canvas');c.width=512;c.height=512;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#98704a';ctx.fillRect(0,0,512,512);
  let seed=9137;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<1900;i++){
    const y=rand()*512,x=rand()*512,len=18+rand()*260;
    ctx.strokeStyle=rand()>.5?'rgba(48,27,13,.12)':'rgba(238,190,126,.13)';
    ctx.lineWidth=.4+rand()*2;ctx.beginPath();ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+len*.25,y-3+rand()*6,x+len*.7,y-3+rand()*6,x+len,y+(rand()-.5)*5);ctx.stroke();
  }
  for(let i=0;i<13;i++){
    const x=rand()*512,y=rand()*512;
    ctx.strokeStyle='rgba(47,27,15,.28)';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(x,y,5+rand()*13,2+rand()*5,rand(),0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='rgba(43,26,15,.18)';ctx.beginPath();ctx.ellipse(x,y,2,1.3,0,0,Math.PI*2);ctx.fill();
  }
  for(let i=0;i<7500;i++){const v=rand()>.5?255:20;ctx.fillStyle=v===255?'rgba(255,220,170,.035)':'rgba(20,12,7,.035)';ctx.fillRect(rand()*512,rand()*512,1+rand()*2,1);}
  const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;return tex;
}
const woodTexture=makeWoodTexture();
function applyWood(m,repeatX=2,repeatY=1){
  const t=woodTexture.clone();t.needsUpdate=true;t.repeat.set(repeatX,repeatY);
  m.map=t;m.bumpMap=t;m.bumpScale=.045;m.needsUpdate=true;
}

const wood=mat(0x9a7048,0,.94),wood2=mat(0xb18457,0,.92),old=mat(0x755238,0,.98),floorMat=mat(0x8a6544,0,.96),metal=mat(0x55584f,.72,.48),rust=mat(0x70442c,.65,.7),dark=mat(0x202923,.3,.6),black=mat(0x080c0a,.2,.6),green=mat(0x83d56c,.25,.3,0x285c22);
applyWood(wood,2.8,1);applyWood(wood2,2.4,1);applyWood(old,2,1);applyWood(floorMat,3,1);
function box(p,w,h,d,m,x,y,z,rz=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function beam(p,a,b,r,m){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),8),m);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());o.castShadow=true;p.add(o);return o}
const room=new THREE.Group();scene.add(room);
box(room,22,.3,19,mat(0x292a22,0,.98),0,-.3,0);
for(let z=-5.2;z<=5.2;z+=.52)box(room,14,.12,.48,floorMat,0,-.08,z);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat(0x252820,0,.98));ground.rotation.x=-Math.PI/2;ground.position.y=-.48;ground.receiveShadow=true;scene.add(ground);
// Rough timber walls
// Открытая планировка: оставлены пол, задняя и левая стены.
for(let y=.35;y<3.35;y+=.38){
  box(room,14,.34,.18,Math.round(y*10)%2?wood:wood2,0,y,-5.45);
  box(room,.18,.34,10.8,wood,-7,y,0);
}
for(const z of [-5.35])box(room,.32,3.8,.32,old,-6.85,1.65,z);
box(room,14,.28,.3,old,0,3.25,-5.35);
box(room,.3,3.5,.3,old,-6.85,1.7,0);
// Оставлена только часть скатной крыши со стороны левой стены.
box(room,8.2,.22,12,old,-2.05,4.35,0,Math.atan2(1.7,4.1));
for(const z of [-5,0,5])beam(room,[-6.2,3.55,z],[0,5.15,z],.11,old);
for(let i=0;i<9;i++){const z=-5.1+i*1.25;box(room,2.6,.035,.9,i%3===0?rust:wood,-3.1,4.95,z,.39);box(room,2.6,.035,.9,wood2,3.1,4.95,z,-.39)}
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
for(const x of [-.8,.8]){beam(room,[x,2.8,-5.25],[x,2.1,-4.3],.035,black);beam(room,[x,2.1,-4.3],[x,1.8,-3.8],.035,black)}
const shade=new THREE.Mesh(new THREE.ConeGeometry(.42,.28,24,1,true),mat(0x48483d,.6,.5));shade.position.set(-1,3.65,.4);shade.rotation.x=Math.PI;room.add(shade);
const bulbMesh=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),mat(0xffd18a,0,.2,0xffa52f));bulbMesh.position.set(-1,3.48,.4);room.add(bulbMesh);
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