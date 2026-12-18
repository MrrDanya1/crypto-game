import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const catalog=[
{name:'CC-ASIC X1',type:'Dual Fan',cool:'Воздушное',desc:'Базовый промышленный корпус с парой крупных фронтальных вентиляторов и ребристым алюминиевым шасси.',shape:0,color:0x263746,accent:0x16e6b5},
{name:'CC-ASIC Vortex',type:'Quad Rotor',cool:'Четыре вентилятора',desc:'Удлинённая платформа с четырьмя роторами, усиленными угловыми рамами и центральной световой полосой.',shape:1,color:0x26313e,accent:0x3e9dff},
{name:'CC-ASIC Titan',type:'Armored Block',cool:'Двойной поток',desc:'Тяжёлый бронированный корпус с защитными панелями, массивными рёбрами и утопленными воздухозаборниками.',shape:2,color:0x333a43,accent:0xffa43a},
{name:'CC-ASIC Nano',type:'Compact Cube',cool:'Тихий вентилятор',desc:'Компактный кубический майнер с коротким корпусом, крупной круглой решёткой и верхним индикатором.',shape:3,color:0x253d42,accent:0x21e6c1},
{name:'CC-ASIC Hydro',type:'Liquid Loop',cool:'Жидкостный контур',desc:'Водоблок с трубками охлаждения, боковым радиатором и распределительным коллектором.',shape:4,color:0x263b50,accent:0x48a8ff},
{name:'CC-ASIC Blade',type:'Slim Rack',cool:'Сквозной поток',desc:'Тонкий серверный модуль для плотной стойки: перфорированная лицевая панель и длинные боковые направляющие.',shape:5,color:0x303743,accent:0x9b7bff},
{name:'CC-ASIC Hexa',type:'Hex Array',cool:'Шесть роторов',desc:'Шестиугольный фронтальный массив с шестью вентиляционными ячейками и геометрической защитной сеткой.',shape:6,color:0x283b3c,accent:0x47e0a1},
{name:'CC-ASIC Tower',type:'Vertical Tower',cool:'Вертикальный канал',desc:'Вертикальная башенная компоновка с высоким воздуховодом, верхним выхлопом и боковыми рёбрами.',shape:7,color:0x303b4b,accent:0x42c9ff},
{name:'CC-ASIC TwinCore',type:'Dual Chamber',cool:'Два независимых канала',desc:'Двухсекционный корпус с раздельными камерами, центральным мостом и парными индикаторами.',shape:8,color:0x343542,accent:0xff6d9d},
{name:'CC-ASIC Phantom',type:'Open Frame',cool:'Открытая вентиляция',desc:'Открытая рама с видимыми платами, стойками, радиаторами и защищёнными вентиляторами.',shape:9,color:0x253344,accent:0x8feaff},
{name:'CC-ASIC Glacier',type:'Cold Plate',cool:'Жидкостное',desc:'Светлый холодный корпус с массивной верхней охлаждающей плитой и синими магистралями.',shape:10,color:0x9baebc,accent:0x3fbcff},
{name:'CC-ASIC Inferno',type:'Thermal Duct',cool:'Турбинный канал',desc:'Угловатый корпус с крупным турбинным воздуховодом, жаростойкими панелями и янтарными сигналами.',shape:11,color:0x49332d,accent:0xff713b},
{name:'CC-ASIC Matrix',type:'Modular Grid',cool:'Модульные вентиляторы',desc:'Модульная лицевая панель из девяти отдельных ячеек, собранных в единую сервисную кассету.',shape:12,color:0x293d35,accent:0x8ee65c},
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
function build(i){rotors=[];const d=catalog[i],accent=mat(d.accent,.45,.25,d.accent),body=mat(d.color,.78,.28),trim=mat(0x566879,.88,.22),g=new THREE.Group();const shape=d.shape;
let W=4.2,H=1.45,D=1.75;
if(shape===3){W=2.6;H=2.25;D=2.5}if(shape===7){W=2.6;H=3.5;D=2.1}if(shape===5){W=4.8;H=.85;D=1.5}if(shape===9){W=4.4;H=1.7;D=1.9}if(shape===14){W=4.2;H=2.4;D=1.8}
addBox(g,W,H,D,body,0,0,0);addBox(g,W-.12,H-.12,.07,dark,0,0,D/2+.025);
// front frame and model-specific faces
if(shape===0||shape===2||shape===4||shape===8||shape===10||shape===13||shape===14){addBox(g,W-.18,H-.18,.055,trim,0,0,D/2+.07)}
if(shape===1){for(let x=-1.5;x<=1.51;x+=1)fan(g,x,0,D/2+.12,.34,d.accent,8)}
else if(shape===6){for(let row=0;row<2;row++)for(let col=0;col<3;col++){const x=(col-1)*1.12,y=(row-.5)*.62;const hex=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.09,6),trim);hex.rotation.x=Math.PI/2;hex.position.set(x,y,D/2+.09);g.add(hex);fan(g,x,y,D/2+.16,.28,d.accent,6)}}
else if(shape===12){for(let row=0;row<3;row++)for(let col=0;col<3;col++){const x=(col-1)*.92,y=(row-1)*.42;addBox(g,.78,.34,.06,trim,x,y,D/2+.1);fan(g,x,y,D/2+.17,.13,d.accent,6)}}
else if(shape===14){for(const y of [-.57,.57]){for(const x of [-1.1,1.1])fan(g,x,y,D/2+.12,.39,d.accent,7)}}
else if(shape===8){for(const x of [-1.05,1.05]){addBox(g,1.55,1.05,.08,trim,x,0,D/2+.1);fan(g,x,0,D/2+.17,.42,d.accent,8)}addBox(g,.3,1.2,.12,accent,0,0,D/2+.15)}
else if(shape===3){fan(g,0,0,D/2+.13,.72,d.accent,9);addBox(g,.9,.16,.08,accent,0,H/2-.23,D/2+.1)}
else if(shape===7){fan(g,0,-.8,D/2+.13,.65,d.accent,9);addBox(g,1.15,.22,.1,accent,0,1.15,D/2+.12);addBox(g,.75,.22,.1,trim,0,1.5,D/2+.12)}
else if(shape===5){for(let x=-1.9;x<=1.91;x+=.48)addBox(g,.24,.52,.06,trim,x,0,D/2+.1);addBox(g,3.9,.05,.06,accent,0,-.28,D/2+.13)}
else if(shape===9){for(let x=-1.45;x<=1.46;x+=1.45)fan(g,x,0,D/2+.12,.36,d.accent,7);for(let x=-1.7;x<=1.71;x+=.55)addBox(g,.06,1.45,.07,trim,x,0,0);for(let x=-1.4;x<=1.41;x+=.7)addBox(g,.55,.09,1.1,mat(0x255b59,.7,.35),x,0,0)}
else if(shape===11){const tor=new THREE.Mesh(new THREE.TorusGeometry(.68,.16,16,48),trim);tor.position.set(0,0,D/2+.1);g.add(tor);cylinder(g,.47,.47,.12,.08?accent:accent,0,0,D/2+.14);for(let j=0;j<8;j++){const a=j*Math.PI/4;addBox(g,.12,.5,.06,body,Math.cos(a)*.35,Math.sin(a)*.35,D/2+.2).rotation.z=a} }
else if(shape===4||shape===10){fan(g,-1.25,0,D/2+.13,.38,d.accent,8);fan(g,1.25,0,D/2+.13,.38,d.accent,8);addBox(g,1.1,.42,.12,accent,0,0,D/2+.13);for(let x=-.35;x<=.36;x+=.7)tube(g,[x,0,D/2+.22],[x*1.6,.65,.1],.055,accent);addBox(g,3.8,.12,.15,trim,0,H/2+.12,-.2);for(let x=-1.6;x<=1.61;x+=.32)addBox(g,.08,.28,.08,steel,x,H/2+.2,-.2)}
else if(shape===13){addBox(g,3.65,.85,.09,trim,0,0,D/2+.1);for(let x=-1.55;x<=1.56;x+=.3)addBox(g,.055,.55,.05,dark,x,0,D/2+.16);addBox(g,.6,.12,.05,accent,1.45,.43,D/2+.15)}
else {fan(g,-1.05,0,D/2+.12,.47,d.accent,8);fan(g,1.05,0,D/2+.12,.47,d.accent,8)}
// front lower accent strip, status screen, bolts
addBox(g,W*.78,.045,.045,accent,0,-H*.39,D/2+.13);addBox(g,.42,.18,.07,dark,0,H*.36,D/2+.12);addBox(g,.28,.045,.025,accent,0,H*.36,D/2+.17);
for(const x of [-W*.43,W*.43])for(const y of [-H*.38,H*.38])cylinder(g,.035,.035,.035,steel,x,y,D/2+.14);
for(const side of [-1,1]){for(let n=0;n<8;n++)addBox(g,.045,.72,.035,dark,side*(W/2+.01),-.02,-.58+n*.16);addBox(g,.12,.25,.13,trim,side*(W/2+.06),.48,-.4)}
// cooling fins and top rails
for(let n=0;n<13;n++)addBox(g,.09,.08,D*.72,trim,-W*.4+n*(W*.8/12),H/2+.06,0);
for(const x of [-W*.38,W*.38])for(const z of [-D*.36,D*.36])addBox(g,.28,.16,.28,rubber,x,-H/2-.06,z);
// special hydraulic side pipes
if(shape===4||shape===10){for(const side of [-1,1]){tube(g,[side*(W/2+.13),-.45,-.5],[side*(W/2+.13),.45,.45],.07,accent);tube(g,[side*(W/2+.13),.45,.45],[side*(W/2+.13),.45,-.5],.07,accent)}}
g.userData.rotors=rotors;return g}
function select(i){current=(i+catalog.length)%catalog.length;scene.remove(model);model=build(current);scene.add(model);const d=catalog[current];document.querySelector('#modelNo').textContent='MODEL '+String(current+1).padStart(2,'0')+' / 15';document.querySelector('#modelName').textContent=d.name;document.querySelector('#modelDesc').textContent=d.desc;document.querySelector('#modelType').textContent=d.type;document.querySelector('#modelCooling').textContent=d.cool;document.querySelector('#models').value=String(current);controls.target.set(0,0,0);camera.position.set(5.8,3.8,8.2)}
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.target.set(0,0,0);controls.minDistance=3.5;controls.maxDistance=14;controls.maxPolarAngle=Math.PI*.48;
const selectEl=document.querySelector('#models');catalog.forEach((d,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=String(i+1).padStart(2,'0')+' · '+d.name;selectEl.appendChild(o)});
selectEl.addEventListener('change',()=>select(Number(selectEl.value)));document.querySelector('#prev').onclick=()=>select(current-1);document.querySelector('#next').onclick=()=>select(current+1);document.querySelector('#reset').onclick=()=>{camera.position.set(5.8,3.8,8.2);controls.target.set(0,0,0)};
select(0);
function animate(){requestAnimationFrame(animate);if(model.userData.rotors)for(const r of model.userData.rotors)r.rotation.z+=.025;controls.update();renderer.render(scene,camera)}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});
