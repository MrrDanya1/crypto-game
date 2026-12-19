import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const host=document.querySelector('#scene'),scene=new THREE.Scene();scene.background=new THREE.Color(0x171b18);scene.fog=new THREE.Fog(0x171b18,20,48);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,100);camera.position.set(13,9,16);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc8d4c0,0x29251d,1.8));const sun=new THREE.DirectionalLight(0xffe6bd,2.1);sun.position.set(-5,12,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const bulbLight=new THREE.PointLight(0xffc879,38,13);bulbLight.position.set(-1,4.2,.4);scene.add(bulbLight);const glow=new THREE.PointLight(0x75b96a,12,9);glow.position.set(1,2,-3);scene.add(glow);
const mat=(c,m=0,r=.8,e=0)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:e,emissiveIntensity:.7});
const wood=mat(0x65462e,0,.92),wood2=mat(0x795638,0,.9),old=mat(0x493728,0,.95),floorMat=mat(0x59432f,0,.95),metal=mat(0x55584f,.72,.48),rust=mat(0x70442c,.65,.7),dark=mat(0x202923,.3,.6),black=mat(0x080c0a,.2,.6),green=mat(0x83d56c,.25,.3,0x285c22);
function box(p,w,h,d,m,x,y,z,rz=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function beam(p,a,b,r,m){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),8),m);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());o.castShadow=true;p.add(o);return o}
const room=new THREE.Group();scene.add(room);
box(room,22,.3,19,mat(0x292a22,0,.98),0,-.3,0);
for(let z=-5.2;z<=5.2;z+=.52)box(room,14,.12,.48,floorMat,0,-.08,z);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat(0x252820,0,.98));ground.rotation.x=-Math.PI/2;ground.position.y=-.48;ground.receiveShadow=true;scene.add(ground);
// Rough timber walls
for(let y=.35;y<3.35;y+=.38){box(room,14,.34,.18,Math.round(y*10)%2?wood:wood2,0,y,-5.45);box(room,.18,.34,10.8,wood,-7,y,0);box(room,.18,.34,10.8,wood2,7,y,0)}
for(const x of [-6.85,6.85])for(const z of [-5.35,5.25])box(room,.32,3.8,.32,old,x,1.65,z);
for(const z of [-5.35,5.25])box(room,14,.28,.3,old,0,3.25,z);
for(const x of [-6.85,6.85])box(room,.3,3.5,.3,old,x,1.7,0);
// Sloped roof and visible rafters
box(room,8.2,.22,12,old,-2.05,4.35,0,Math.atan2(1.7,4.1));box(room,8.2,.22,12,wood2,2.05,4.35,0,-Math.atan2(1.7,4.1));
for(const z of [-5,0,5]){beam(room,[-6.2,3.55,z],[0,5.15,z],.11,old);beam(room,[0,5.15,z],[6.2,3.55,z],.11,old)}
// Front wall and old plank door
for(let y=.35;y<3.35;y+=.38){box(room,8,.34,.18,wood,3,y,5.45);box(room,2.3,.34,.18,wood2,-5.85,y,5.45)}
for(let i=0;i<9;i++){box(room,.27,2.7,.13,i%2?wood:wood2,-4.9+i*.27,1.35,5.22);box(room,.27,2.7,.13,i%2?wood2:wood,-4.62+i*.27,1.35,5.22)}
box(room,2.8,.16,.18,old,-4.75,.65,5.05,.08);box(room,2.8,.16,.18,old,-4.75,2.15,5.05,-.08);
for(const x of [-6.3,-3.2])box(room,.14,3.2,.2,old,x,1.6,5.15);
for(let i=0;i<9;i++){const z=-5.1+i*1.25;box(room,2.6,.035,.9,i%3===0?rust:wood,-3.1,4.95,z,.39);box(room,2.6,.035,.9,wood2,3.1,4.95,z,-.39)}
// Small dusty side window
box(room,.08,1.35,1.8,old,6.88,2.15,-2.4);box(room,.1,1.12,1.55,mat(0x6e806d,.1,.3),6.82,2.15,-2.4);
for(const z of [-3.1,-2.4,-1.7])box(room,.1,1.2,.07,wood2,6.72,2.15,z);box(room,.12,.12,1.7,old,6.7,2.15,-2.4);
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
document.querySelector('#inside').onclick=()=>{camera.position.set(0,7,-12);controls.target.set(0,1.8,-2.5);active('inside')};
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});