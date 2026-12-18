import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

    const host = document.querySelector('#scene');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x080b12);
    scene.fog = new THREE.Fog(0x080b12, 12, 28);

    const camera = new THREE.PerspectiveCamera(42, innerWidth/innerHeight, .1, 100);
    camera.position.set(5.5, 3.5, 7.5);

    const renderer = new THREE.WebGLRenderer({antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(innerWidth,innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0x9bbcff,0x151b27,2.1));
    const key = new THREE.DirectionalLight(0xffffff,3);
    key.position.set(4,8,6); key.castShadow=true; scene.add(key);
    const rim = new THREE.PointLight(0x13e6b5,18,12);
    rim.position.set(-4,2,1); scene.add(rim);
    const blue = new THREE.PointLight(0x287bff,13,10);
    blue.position.set(3,1,-4); scene.add(blue);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0x0b111b,roughness:.82}));
    floor.rotation.x=-Math.PI/2; floor.position.y=-1.42; floor.receiveShadow=true; scene.add(floor);
    const grid = new THREE.GridHelper(40,40,0x17463f,0x172432);
    grid.position.y=-1.405; scene.add(grid);

    const miner = new THREE.Group(); scene.add(miner);
    const dark = new THREE.MeshStandardMaterial({color:0x202a36,metalness:.78,roughness:.3});
    const edge = new THREE.MeshStandardMaterial({color:0x465564,metalness:.85,roughness:.24});
    const black = new THREE.MeshStandardMaterial({color:0x080d14,metalness:.35,roughness:.5});
    const green = new THREE.MeshStandardMaterial({color:0x16e6b5,emissive:0x08765d,emissiveIntensity:1.1,metalness:.35,roughness:.28});
    const screenMat = new THREE.MeshStandardMaterial({color:0x092b2b,emissive:0x00b98b,emissiveIntensity:1.4});
    function box(parent,w,h,d,mat,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
    // Main aluminum chassis
    box(miner,4.4,1.35,1.75,dark,0,0,0);
    // Front bezel and border
    box(miner,4.22,1.2,.08,edge,0,0,.91);
    box(miner,4.08,1.06,.045,black,0,0,.965);
    // Two large cooling fans, facing forward (+Z)
    function fan(x){
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.48,.055,12,48),edge);
      ring.position.set(x,0,.995); miner.add(ring);
      const hub=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.09,32),green);
      hub.rotation.x=Math.PI/2; hub.position.set(x,0,1.005); miner.add(hub);
      for(let i=0;i<9;i++){
        const a=i*Math.PI*2/9;
        const blade=new THREE.Mesh(new THREE.BoxGeometry(.12,.48,.035),dark);
        blade.position.set(x+Math.cos(a)*.23,Math.sin(a)*.23,1.005);
        blade.rotation.z=a+.35; miner.add(blade);
      }
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        const screw=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.02,12),green);
        screw.rotation.x=Math.PI/2;screw.position.set(x+Math.cos(a)*.53,Math.sin(a)*.53,1.02);miner.add(screw);
      }
    }
    fan(-1.05); fan(1.05);
    // Front status strip and label
    box(miner,3.8,.055,.025,green,0,-.58,1.005);
    box(miner,.48,.2,.035,screenMat,0,.56,1.005);
    // Side ventilation slots on both sides
    for(const side of [-1,1]){
      for(let i=0;i<8;i++){
        const slot=box(miner,.055,.72,.035,black,side*2.215,-.02,-.35+i*.18);
        slot.rotation.z=.05;
      }
      // side handles
      box(miner,.12,.28,.12,edge,side*2.28,.45,-.35);
      box(miner,.12,.28,.12,edge,side*2.28,-.45,-.35);
    }
    // Top rails and feet
    box(miner,3.9,.055,.08,edge,0,.7,-.45);
    for(const x of [-1.75,1.75]) for(const z of [-.62,.62]) box(miner,.28,.16,.3,black,x,-.76,z);
    // Rear power block and exhaust details
    box(miner,1.15,.42,.18,black,0,.05,-.96);
    for(let i=0;i<12;i++) box(miner,.045,.27,.025,edge,-.48+i*.087,.05,-1.06);
    box(miner,.55,.22,.05,green,1.45,.42,-.9);

    const controls = new OrbitControls(camera,renderer.domElement);
    controls.enableDamping=true; controls.dampingFactor=.06;
    controls.target.set(0,0,0); controls.minDistance=3.5; controls.maxDistance=14;
    controls.maxPolarAngle=Math.PI*.48;

    const front=document.querySelector('#front'), side=document.querySelector('#side');
    function setActive(btn){document.querySelectorAll('button').forEach(b=>b.classList.remove('active'));btn.classList.add('active')}
    front.onclick=()=>{camera.position.set(0,1.3,8.5);controls.target.set(0,0,0);setActive(front)};
    side.onclick=()=>{camera.position.set(8.5,1.3,0);controls.target.set(0,0,0);setActive(side)};
    document.querySelector('#reset').onclick=()=>{camera.position.set(5.5,3.5,7.5);controls.target.set(0,0,0);setActive(document.querySelector('#reset'))};

    function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)}
    animate();
    addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});
