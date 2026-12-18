import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const host=document.querySelector('#scene'),scene=new THREE.Scene();
scene.background=new THREE.Color(0x070b12);scene.fog=new THREE.Fog(0x070b12,18,42);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,100);camera.position.set(12,9,15);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9bbdff,0x151b26,2));
const key=new THREE.DirectionalLight(0xffffff,2.4);key.position.set(4,12,8);key.castShadow=true;scene.add(key);
for(const [c,x,z] of [[0x13e6b5,-7,-2],[0x287bff,7,-4],[0x13e6b5,0,8]]){const l=new THREE.PointLight(c,24,16);l.position.set(x,4,z);scene.add(l)}
const mat=(color,metalness=.3,roughness=.5,emissive=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:1});
const concrete=mat(0x111b27,.15,.9),dark=mat(0x202c38,.75,.32),edge=mat(0x536575,.8,.25),black=mat(0x070c13,.3,.5),neon=mat(0x12e6b2,.35,.25,0x08765d),blue=mat(0x1b70e8,.3,.3,0x123c99);
function box(p,w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
const room=new THREE.Group();scene.add(room);
// Floor, walls and ceiling beams
box(room,20,.25,18,concrete,0,-.15,0);
for(const z of [-9,9])box(room,20,7,.22,concrete,0,3.35,z);
for(const x of [-10,10])box(room,.22,7,18,concrete,x,3.35,0);
for(let x=-8;x<=8;x+=4)box(room,.16,.18,17,edge,x,6.65,0);
const grid=new THREE.GridHelper(20,40,0x176b5b,0x1b3440);grid.position.y=-.015;room.add(grid);
// Ceiling light strips
for(const x of [-6,0,6]){box(room,.08,.04,12,neon,x,6.35,0)}
// Rear wall ventilation ducts
for(let x=-7;x<=7;x+=2){box(room,1.45,.8,.5,black,x,5.25,-8.78);for(let i=0;i<5;i++)box(room,1.2,.035,.04,edge,x,5.02+i*.11,-8.49)}
// Two equipment racks, three miners each
function makeMiner(parent,x,y,z,index){
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 box(g,3.1,.88,1.05,dark,0,0,0);box(g,3.02,.78,.06,black,0,0,.56);
 for(const fx of [-.78,.78]){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.31,.045,10,32),edge);ring.position.set(fx,0,.61);g.add(ring);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.07,24),neon);hub.rotation.x=Math.PI/2;hub.position.set(fx,0,.62);g.add(hub);
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const blade=box(g,.075,.29,.025,edge,fx+Math.cos(a)*.14,Math.sin(a)*.14,.62);blade.rotation.z=a+.3}
 }
 box(g,2.65,.035,.025,neon,0,-.34,.62);
 box(g,.24,.1,.025,index%2?blue:neon,1.25,.25,.62);
 for(const xx of [-1.25,1.25])for(const zz of [-.38,.38])box(g,.18,.12,.18,black,xx,-.5,zz);
 // subtle side ventilation
 for(let i=0;i<7;i++)box(g,.025,.5,.025,edge,1.56,-.02,-.35+i*.11);
 return g;
}
function rack(x,z){
 const r=new THREE.Group();r.position.set(x,0,z);room.add(r);
 // open metal rack frame
 for(const xx of [-1.85,1.85])for(const zz of [-.72,.72])box(r,.12,4.2,.12,edge,xx,2.1,zz);
 for(const yy of [.18,1.55,2.92,4.18]){box(r,3.8,.12,1.55,dark,0,yy,0);for(const xx of [-1.85,1.85])box(r,.12,.12,1.55,edge,xx,yy,0)}
 for(let i=0;i<3;i++)makeMiner(r,0,.72+i*1.37,.05,i);
 // rack side cyan status bars
 box(r,.045,3.6,.045,neon,-1.92,2.2,.8);
}
rack(-4,-2);rack(4,-2);
// Cable trays along floor and ceiling
for(const x of [-6,0,6])box(room,.12,.18,13,black,x,.12,0);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.target.set(0,2,0);controls.minDistance=7;controls.maxDistance=28;controls.maxPolarAngle=Math.PI*.48;
const buttons=[...document.querySelectorAll('button')];function active(id){buttons.forEach(b=>b.classList.toggle('active',b.id===id))}
document.querySelector('#overview').onclick=()=>{camera.position.set(12,9,15);controls.target.set(0,2,0);active('overview')};
document.querySelector('#front').onclick=()=>{camera.position.set(0,4,19);controls.target.set(0,2,0);active('front')};
document.querySelector('#top').onclick=()=>{camera.position.set(0,23,.1);controls.target.set(0,0,0);active('top')};
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
