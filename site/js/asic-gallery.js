import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const catalog=[
{name:'CC-ASIC X1',type:'Dual Fan',cool:'Воздушное',desc:'Базовый промышленный корпус с парой крупных фронтальных вентиляторов и ребристым алюминиевым шасси.',shape:0,color:0x263746,accent:0x16e6b5},
{name:'CC-ASIC Vortex',type:'Quad Rotor',cool:'Четыре вентилятора',desc:'Удлинённая платформа с четырьмя роторами, усиленными угловыми рамами и центральной световой полосой.',shape:1,color:0x26313e,accent:0x3e9dff},
{name:'CC-ASIC Titan',type:'Armored Block',cool:'Двойной поток',desc:'Тяжёлый бронированный корпус с защитными панелями, массивными рёбрами и утопленными воздухозаборниками.',shape:2,color:0x333a43,accent:0xffa43a},
{name:'CC-ASIC Nano',type:'Compact Dual Fan',cool:'Два тихих вентилятора',desc:'Компактная версия с двумя аккуратными вентиляторами, центральной панелью статуса и тонкими световыми акцентами.',shape:3,color:0x253d42,accent:0x21e6c1},
{name:'CC-ASIC Hydro',type:'Liquid Loop',cool:'Жидкостный контур',desc:'Водоблок с трубками охлаждения, боковым радиатором и распределительным коллектором.',shape:4,color:0x263b50,accent:0x48a8ff},
{name:'CC-ASIC Blade',type:'Slim Rack',cool:'Сквозной поток',desc:'Тонкий серверный модуль для плотной стойки: перфорированная лицевая панель и длинные боковые направляющие.',shape:5,color:0x303743,accent:0x9b7bff},
{name:'CC-ASIC Hexa',type:'Hex Array',cool:'Шесть роторов',desc:'Шестиугольный фронтальный массив с шестью вентиляционными ячейками и геометрической защитной сеткой.',shape:6,color:0x283b3c,accent:0x47e0a1},
{name:'CC-ASIC Tower',type:'Vertical Tower',cool:'Вертикальный канал',desc:'Вертикальная башенная компоновка с высоким воздуховодом, верхним выхлопом и боковыми рёбрами.',shape:7,color:0x303b4b,accent:0x42c9ff},
{name:'CC-ASIC TwinCore',type:'Dual Chamber',cool:'Два независимых канала',desc:'Двухсекционный корпус с раздельными камерами, центральным мостом и парными индикаторами.',shape:8,color:0x343542,accent:0xff6d9d},
{name:'CC-ASIC Phantom',type:'Open Frame',cool:'Открытая вентиляция',desc:'Открытая рама с видимыми платами, стойками, радиаторами и защищёнными вентиляторами.',shape:9,color:0x253344,accent:0x8feaff},
{name:'CC-ASIC Glacier',type:'Cold Plate',cool:'Жидкостное',desc:'Светлый холодный корпус с массивной верхней охлаждающей плитой и синими магистралями.',shape:10,color:0x9baebc,accent:0x3fbcff},
{name:'CC-ASIC Inferno',type:'Thermal Duct',cool:'Турбинный канал',desc:'Угловатый корпус с крупным турбинным воздуховодом, жаростойкими панелями и янтарными сигналами.',shape:11,color:0x49332d,accent:0xff713b},
{name:'CC-ASIC Matrix',type:'Single Rotor',cool:'Однолопастной ротор',desc:'Минималистичная турбинная панель с одной широкой вращающейся лопастью и ярким центральным узлом.',shape:12,color:0x293d35,accent:0x8ee65c},
{name:'CC-ASIC Stealth',type:'Silent Enclosure',cool:'Закрытый канал',desc:'Гладкий бесшумный кожух с узкими воздухозаборниками, скрытыми креплениями и минимальной индикацией.',shape:13,color:0x171f2b,accent:0x9bafff},
{name:'CC-ASIC Quantum',type:'Dual Stack',cool:'Два уровня охлаждения',desc:'Флагманская двухъярусная конструкция с верхним и нижним вентиляционными блоками и центральной панелью.',shape:14,color:0x293647,accent:0x21efbd}
];
const host=document.querySelector('#scene'),scene=new THREE.Scene();scene.background=new THREE.Color(0x070b12);scene.fog=new THREE.Fog(0x070b12,13,31);
const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,100);camera.position.set(5.8,3.8,8.2);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xa6c8ff,0x151b27,2.1));const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(5,8,7);key.castShadow=true;scene.add(key);
const rim=new THREE.PointLight(0x13e6b5,20,13);rim.position.set(-4,2,1);scene.add(rim);const blue=new THREE.PointLight(0x287bff,13,11);blue.position.set(4,1,-4);scene.add(blue);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0x0b111b,roughness:.85}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.42;floor.receiveShadow=true;scene.add(floor);const grid=new THREE.GridHelper(40,40,0x17463f,0x172432);grid.position.y=-1.405;scene.add(grid);
const mat=(color,metalness=.7,roughness=.3,emissive=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:1});
const dark=mat(0x0a1018,.4,.45),steel=mat(0x718493,.85,.25),rubber=mat(0x101820,.1,.75);
let current=0,model=new THREE.Group(),rotors=[];
function addBox(g,w,h,d,m,x,y,z,bevel=false){let geo=new THREE.BoxGeometry(w,h,d);if(bevel){geo=new THREE.BoxGeometry(w,h,d,1,1,1)}const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function cylinder(g,r1,r2,depth,m,x,y,z,axis='z',segments=32){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,depth,segments),m);if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;o.position.set(x,y,z);o.castShadow=true;g.add(o);return o}
function fan(g,x,y,z,r,accent,bladeCount=7){const group=new THREE.Group();group.position.set(x,y,z);g.add(group);const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.055,12,48),steel);group.add(ring);cylinder(group,r*.23,r*.23,.11,mat(accent,.45,.25,accent),0,0,.015);for(let i=0;i<bladeCount;i++){const a=i*Math.PI*2/bladeCount;const blade=addBox(group,r*.22,r*.76,.045,mat(0x4c6070,.8,.25),Math.cos(a)*r*.39,Math.sin(a)*r*.39,0);blade.rotation.z=a+.34}for(let i=0;i<8;i++){const a=i*Math.PI/4;cylinder(group,.025,.025,.035,mat(accent,.4,.3,accent),Math.cos(a)*(r+.09),Math.sin(a)*(r+.09),.025)}rotors.push(group);return group}
function vents(g,count,x,y,z,spacing,vertical=true,m=dark){for(let i=0;i<count;i++){const o=addBox(g,vertical?.045:.48,vertical?.48:.045,.035,m,x+(vertical?i*spacing:0),y+(vertical?0:i*spacing),z);}}
function tube(g,a,b,r,m){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=new THREE.Vector3().subVectors(end,start);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,dir.length(),12),m);mesh.position.copy(start).add(end).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());mesh.castShadow=true;g.add(mesh)}
function build(i){
  rotors=[];
  const d=catalog[i],shape=d.shape;
  const accent=mat(d.accent,.45,.25,d.accent),body=mat(d.color,.78,.28),trim=mat(0x566879,.88,.22);
  const g=new THREE.Group();
  // У всех моделей одинаковый горизонтальный корпус, как у первой модели.
  const W=4.2,H=1.45,D=1.75,front=D/2+.075;
  addBox(g,W,H,D,body,0,0,0);
  addBox(g,W-.12,H-.12,.055,dark,0,0,D/2+.035);
  addBox(g,W-.18,H-.18,.045,trim,0,0,front-.025);
  const faceZ=front+.035;
  // Отличаются только фронтальные модули и цветовые акценты — габариты неизменны.
  if(shape===1){
    for(let x=-1.5;x<=1.51;x+=1)fan(g,x,0,faceZ,.34,d.accent,8);
  }else if(shape===3){
    for(const x of [-.78,.78]){
      const bezel=new THREE.Mesh(new THREE.TorusGeometry(.39,.075,12,48),trim);
      bezel.position.set(x,0,faceZ);g.add(bezel);
      fan(g,x,0,faceZ+.055,.30,d.accent,7);
    }
    addBox(g,.48,.56,.055,dark,0,0,faceZ+.015);
    addBox(g,.22,.07,.035,accent,0,.18,faceZ+.055);
    addBox(g,.12,.035,.025,trim,0,-.02,faceZ+.055);
  }else if(shape===5){
    for(let x=-1.72;x<=1.73;x+=.48)addBox(g,.25,.58,.045,trim,x,0,faceZ);
    addBox(g,3.6,.045,.035,accent,0,-.48,faceZ+.025);
  }else if(shape===6){
    for(let row=0;row<2;row++)for(let col=0;col<3;col++){
      const x=(col-1)*1.12,y=(row-.5)*.62;
      const hex=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.055,6),trim);
      hex.rotation.x=Math.PI/2;hex.position.set(x,y,faceZ);g.add(hex);
      fan(g,x,y,faceZ+.045,.24,d.accent,6);
    }
  }else if(shape===7){
    fan(g,0,0,faceZ,.5,d.accent,9);
    addBox(g,1.35,.1,.035,accent,0,.56,faceZ);
    addBox(g,1.35,.1,.035,trim,0,-.56,faceZ);
  }else if(shape===8){
    for(const x of [-1.05,1.05]){
      addBox(g,1.5,1.02,.04,trim,x,0,faceZ-.01);
      fan(g,x,0,faceZ+.04,.39,d.accent,8);
    }
    addBox(g,.22,1.05,.045,accent,0,0,faceZ+.025);
  }else if(shape===9){
    for(const x of [-1.38,0,1.38])fan(g,x,0,faceZ,.34,d.accent,7);
    for(let x=-1.75;x<=1.76;x+=.35)addBox(g,.045,1.18,.035,trim,x,0,faceZ+.035);
    addBox(g,3.7,.055,.035,accent,0,-.62,faceZ+.04);
  }else if(shape===11){
    const tor=new THREE.Mesh(new THREE.TorusGeometry(.53,.11,12,40),trim);
    tor.position.set(0,0,faceZ);g.add(tor);
    cylinder(g,.37,.37,.055,accent,0,0,faceZ+.025);
    for(let j=0;j<2;j++){
      const a=j*Math.PI;
      const blade=addBox(g,.16,.48,.055,body,Math.cos(a)*.22,Math.sin(a)*.22,faceZ+.065);
      blade.rotation.z=a+.18;
    }
  }else if(shape===12){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.58,.095,14,56),trim);
    ring.position.set(0,0,faceZ);g.add(ring);
    cylinder(g,.22,.22,.12,accent,0,0,faceZ+.045);
    const blade=addBox(g,.22,.78,.075,body,.30,.02,faceZ+.095);
    blade.rotation.z=-.42;
    const tip=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),accent);
    tip.position.set(.62,-.16,faceZ+.11);g.add(tip);
    for(const x of [-1.45,1.45]){
      addBox(g,.48,.055,.035,trim,x,0,faceZ);
      addBox(g,.055,.48,.035,trim,x,0,faceZ+.015);
    }
  }else if(shape===14){
    for(const y of [-.38,.38])for(const x of [-1.05,1.05])fan(g,x,y,faceZ,.31,d.accent,7);
    addBox(g,.42,.13,.04,accent,0,0,faceZ+.02);
  }else if(shape===4||shape===10){
    fan(g,-1.15,0,faceZ,.34,d.accent,8);
    fan(g,1.15,0,faceZ,.34,d.accent,8);
    addBox(g,.85,.32,.045,accent,0,0,faceZ+.015);
    for(let x=-.32;x<=.33;x+=.32)addBox(g,.055,.24,.035,trim,x,0,faceZ+.05);
    for(let x=-1.65;x<=1.66;x+=.32)addBox(g,.07,.18,.035,trim,x,.57,faceZ);
  }else if(shape===13){
    addBox(g,3.55,.88,.04,trim,0,0,faceZ);
    for(let x=-1.5;x<=1.51;x+=.3)addBox(g,.045,.62,.035,dark,x,0,faceZ+.035);
    addBox(g,.42,.09,.035,accent,1.45,.48,faceZ+.04);
  }else{
    fan(g,-1.05,0,faceZ,.43,d.accent,8);
    fan(g,1.05,0,faceZ,.43,d.accent,8);
  }
  // Общие элементы передней панели и боковых стенок.
  addBox(g,W-.55,.035,.035,accent,0,-(H/2-.16),faceZ+.045);
  addBox(g,.34,.13,.045,dark,0,.59,faceZ+.025);
  addBox(g,.22,.025,.02,accent,0,.59,faceZ+.055);
  for(const x of [-W/2+.2,W/2-.2])for(const y of [-H/2+.18,H/2-.18])
    cylinder(g,.027,.027,.025,trim,x,y,faceZ+.045);
  for(const side of [-1,1]){
    for(let n=0;n<8;n++)addBox(g,.035,.62,.025,dark,side*(W/2+.015),-.02,-.58+n*.16);
  }
  // Низкие ножки не меняют общий плоский силуэт.
  for(const x of [-W*.39,W*.39])for(const z of [-D*.33,D*.33])
    addBox(g,.24,.09,.22,rubber,x,-.76,z);
  g.userData.rotors=rotors;
  return g;
}
function select(i){current=(i+catalog.length)%catalog.length;scene.remove(model);model=build(current);scene.add(model);const d=catalog[current];document.querySelector('#modelNo').textContent='MODEL '+String(current+1).padStart(2,'0')+' / 15';document.querySelector('#modelName').textContent=d.name;document.querySelector('#modelDesc').textContent=d.desc;document.querySelector('#modelType').textContent=d.type;document.querySelector('#modelCooling').textContent=d.cool;document.querySelector('#models').value=String(current);controls.target.set(0,0,0);camera.position.set(5.8,3.8,8.2)}
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.target.set(0,0,0);controls.minDistance=3.5;controls.maxDistance=14;controls.maxPolarAngle=Math.PI*.48;
const selectEl=document.querySelector('#models');catalog.forEach((d,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=String(i+1).padStart(2,'0')+' · '+d.name;selectEl.appendChild(o)});
selectEl.addEventListener('change',()=>select(Number(selectEl.value)));document.querySelector('#prev').onclick=()=>select(current-1);document.querySelector('#next').onclick=()=>select(current+1);document.querySelector('#reset').onclick=()=>{camera.position.set(5.8,3.8,8.2);controls.target.set(0,0,0)};
select(0);
function animate(){requestAnimationFrame(animate);if(model.userData.rotors)for(const r of model.userData.rotors)r.rotation.z+=.025;controls.update();renderer.render(scene,camera)}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});
