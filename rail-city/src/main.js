import * as THREE from 'three';import '../style.css';
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9eb7c6);scene.fog=new THREE.Fog(0x9eb7c6,90,260);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,500);camera.position.set(0,2,8);
const renderer=new THREE.WebGLRenderer({antialias:devicePixelRatio<1.5,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=false;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd8edff,0x59604d,2));const sun=new THREE.DirectionalLight(0xffe2b2,2.4);sun.position.set(-30,60,30);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(c,r=.85)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
function box(parent,x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
const ground=box(scene,0,-.5,-90,240,1,360,mat(0x61745b));const trackMat=mat(0x454a4b),rail=mat(0x9ca5a5,.3),concrete=mat(0x777e7d),red=mat(0x9b342e),glass=mat(0x233d4b,.2);
for(let z=-250;z<80;z+=4){box(scene,0,.03,z,5,.12,2.6,mat(0x514b43));for(const x of [-1.25,1.25])box(scene,x,.18,z,.13,.22,4,rail)}
box(scene,-3,-.05,-85,.25,.25,340,rail);box(scene,3,-.05,-85,.25,.25,340,rail);
const stations=['Центральная','Сосновая','Заводская','Речная','Лесная','Пригородная'];const stationZ=[5,-48,-101,-154,-207,-260];
stations.forEach((s,i)=>{const z=stationZ[i];box(scene,8,1.1,z,13,2.2,34,concrete);box(scene,8,2.3,z,14,.25,35,mat(0x343e48));for(let k=-1;k<=1;k++){box(scene,8,1.2,z+k*9,12,.12,.3,mat(0xd2bd82))}box(scene,8,3,z,8,.12,1,mat(0xf5dfaa));for(let x of [5,11]){box(scene,x,3,z, .12,2,.12,mat(0x35424b))}for(let j=0;j<4;j++)box(scene,20+j*7,4+Math.random()*5,z-15,7,9+Math.random()*8,8,mat([0x777b79,0x8a786a,0x647783][j%3]))});
for(let i=0;i<32;i++){const z=-i*9-12,x=(i%2?1:-1)*(18+Math.random()*30);const h=6+Math.random()*16;box(scene,x,h/2,z,8,h,8,mat([0x85877d,0x7b8588,0x8d7565][i%3]));}
const trainTypes=[
 {name:'ЭП2ДМ',base:0xb8c3c6,band:0x1870a5,front:0x26343b,style:'commuter'},
 {name:'ЭД4М',base:0xf0eee4,band:0x1b8c68,front:0x263b36,style:'commuter'},
 {name:'Сапсан',base:0xe9ecee,band:0x1767a8,front:0x174e7a,style:'highspeed'},
 {name:'Волга',base:0xe5e8e8,band:0x263e50,front:0x202c38,style:'highspeed'}
];
function makeTrain(type){
 const spec=trainTypes[type],g=new THREE.Group(),body=mat(spec.base,.48),stripe=mat(spec.band,.42),dark=mat(spec.front,.32),window=mat(0x142d3b,.18),roof=mat(0xb9c0c1,.65),wheel=mat(0x171b1e,.8);
 const carCount=type===2?5:4,carLen=13.2,spacing=13.7;
 for(let n=0;n<carCount;n++){
  const z=-n*spacing;
  const car=new THREE.Group();car.position.z=z;g.add(car);
  box(car,0,1.9,0,3.55,2.9,carLen,body);
  box(car,0,3.39,0,3.48,.18,carLen-.25,roof);
  box(car,0,1.62,0,3.59,.34,carLen-.15,stripe);
  for(let side of [-1,1]){
   for(let k=-5;k<=5;k+=2){
    box(car,side*1.79,2.48,k, .055,.92,1.42,window);
    box(car,side*1.82,2.48,k,.025,.08,1.48,mat(0x6d8993,.35));
   }
   box(car,side*1.8,1.05,0,.07,.28,carLen-.9,dark);
  }
  // Passenger interior: paired seats, handrails and warm ceiling lights.\n  for(let row of [-3.4,0,3.4])for(let side of [-1,1]){box(car,side*.95,.95,row,.58,.65,1.05,mat(0x315b62));box(car,side*.95,1.35,row,.58,.12,1.05,mat(0x497a7e));}for(let pole of [-5,0,5]){box(car,0,2.85,pole,.07,.85,.07,mat(0xb4b8b5));box(car,0,3.23,pole,.9,.05,.05,mat(0xb4b8b5));}\n  for(let wz of [-4.6,4.6])for(let side of [-1,1]){
   const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.2,16),wheel);w.rotation.z=Math.PI/2;w.position.set(side*1.48,.55,wz);car.add(w);
  }
  if(n===0||n===carCount-1){
   const front=n===0?1:-1;
   // Cab and sloped nose distinguish the leading end of each train family.
   if(n===0){
    if(spec.style==='highspeed'){
     const nose=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),dark);nose.scale.set(1.72,1.18,2.35);nose.position.set(0,1.75,front*6.05);car.add(nose);
     box(car,0,2.52,5.25,2.7,.66,1.2,window);
     box(car,0,1.03,6.45,2.8,.16,.3,stripe);
     for(let side of [-1,1])box(car,side*1.3,1.55,6.45,.16,.22,.12,mat(0xf5e7c2));
    }else{
     box(car,0,2.1,6.25,3.3,2.1,1.5,dark);
     box(car,0,2.68,6.22,2.25,.78,.12,window);
     box(car,0,1.16,6.98,2.7,.18,.12,mat(0xf1dfb1));
     box(car,0,1.46,6.99,2.9,.18,.12,stripe);
    }
   }
   box(car,0,1.5,front*6.9,1.1,.12,.12,mat(0xe4e5d9));
  }
 }
 // Gangways and couplers between coaches.
 for(let n=0;n<carCount-1;n++)box(g,0,1.75,-(n+.5)*spacing,.9,1.8,.55,mat(0x303638));
 return g;
}
const trains=trainTypes.map((_,i)=>makeTrain(i));trains.forEach(t=>{scene.add(t);t.visible=false});
trains[0].visible=true;
function person(x,z,color){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const body=box(g,0,1,0,.55,1,.35,mat(color));const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),mat(0xd0a47d));head.position.y=1.72;g.add(head);return g}
const npc=[];for(let i=0;i<10;i++)npc.push(person((Math.random()-.5)*12,Math.random()*260-260,i%4===0?0x344c6a:0x687a63));const guard=person(13,5,0x253d55);
const player={x:0,z:8,yaw:0,pitch:0};let avatarColor=0x315b8a,faceIndex=0;const faces=['🙂','😎','🧢','🚉'];let stick={x:0,y:0},drag=null,ride=false,trainZ=35,speed=0,stationIndex=0,elapsed=0,activeTrain=0;
const stickEl=document.querySelector('#stick');stickEl.addEventListener('pointerdown',e=>{stickEl.setPointerCapture(e.pointerId);drag='move';moveStick(e)});stickEl.addEventListener('pointermove',e=>{if(drag==='move')moveStick(e)});stickEl.addEventListener('pointerup',()=>{drag=null;stick={x:0,y:0};stickEl.querySelector('i').style.transform='translate(0,0)'});
function moveStick(e){const r=stickEl.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),k=Math.min(1,50/Math.max(1,len));stick={x:dx*k/50,y:dy*k/50};stickEl.querySelector('i').style.transform=`translate(${stick.x*40}px,${stick.y*40}px)`}
const look=document.querySelector('#look');look.addEventListener('pointerdown',e=>{look.setPointerCapture(e.pointerId);drag='look';look.last=[e.clientX,e.clientY]});look.addEventListener('pointermove',e=>{if(drag==='look'){player.yaw-=(e.clientX-look.last[0])*.006;player.pitch=THREE.MathUtils.clamp(player.pitch-(e.clientY-look.last[1])*.004,-.55,.55);look.last=[e.clientX,e.clientY]}});look.addEventListener('pointerup',()=>drag=null);
document.querySelector('#customize').onclick=()=>document.querySelector('#customPanel').classList.toggle('open');document.querySelector('#face').onclick=()=>{faceIndex=(faceIndex+1)%faces.length;document.querySelector('#face').textContent=faces[faceIndex]};document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{avatarColor=Number(b.dataset.color);document.querySelector('#face').style.borderColor=b.style.backgroundColor});document.querySelector('#quality').onchange=e=>{const q=e.target.value;renderer.setPixelRatio(Math.min(devicePixelRatio,q==='high'?1.5:q==='medium'?1.15:.8));renderer.shadowMap.enabled=q==='high';renderer.setSize(innerWidth,innerHeight)};\ndocument.querySelector('#action').onclick=()=>{if(!ride&&Math.abs(player.z-trainZ)<32){ride=true;document.querySelector('#action').textContent='Выйти на платформу'}else if(ride){ride=false;document.querySelector('#action').textContent='Войти в вагон'}};
function update(dt){elapsed+=dt;const cycle=(elapsed%72);const nextTrain=Math.floor(elapsed/72)%4;if(nextTrain!==activeTrain){trains[activeTrain].visible=false;activeTrain=nextTrain;trains[activeTrain].visible=true;}const liveTrain=trains[activeTrain];speed=cycle<8?0:cycle<14?Math.min(11,(cycle-8)*1.8):cycle<42?11:Math.max(0,11-(cycle-42)*1.8);trainZ=35-(elapsed*7.5%318);liveTrain.position.set(0,0,trainZ);if(trainZ<-245)liveTrain.position.z=35;const target=stationZ[stationIndex];if(Math.abs(trainZ-target)<2&&speed<.5){document.querySelector('#station').textContent='Поезд на станции: '+stations[stationIndex];stationIndex=(stationIndex+1)%6}else if(speed>1)document.querySelector('#station').textContent='Поезд движется по маршруту';document.querySelector('#task').textContent=trainTypes[activeTrain].name+' · Скорость: '+Math.round(speed*7)+' км/ч · Маршрут: 6 станций';
if(busBoarded){camera.position.set(17,2.2,bus.position.z-1.2);camera.rotation.set(0,Math.PI,0)}else if(!ride){player.yaw+=stick.x*dt*1.6;player.z+=stick.y*dt*5;player.x+=stick.x*dt*2;player.z=THREE.MathUtils.clamp(player.z,-275,25);camera.position.set(player.x,2,player.z);camera.rotation.order='YXZ';camera.rotation.set(player.pitch,player.yaw,0)}else{camera.position.set(0,2.15,liveTrain.position.z-2.2);camera.lookAt(0,2,liveTrain.position.z-9)}
npc.forEach((n,i)=>{n.position.x+=Math.sin(elapsed*.3+i)*dt*.18});}
let last=0;function frame(t){requestAnimationFrame(frame);const dt=Math.min(.04,(t-last)/1000||0);last=t;update(dt);renderer.render(scene,camera)}requestAnimationFrame(frame);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight)});

/* City transit expansion: road, bus terminal and a scheduled city bus. */
const asphalt=mat(0x30383b,.96),lane=mat(0xe4d7a8,.8),busPaint=mat(0xe6c64e,.5),busGlass=mat(0x18323b,.18),rubber=mat(0x15191b,.9);
box(scene,17,-.35,-108,13,.35,300,asphalt);
for(let z=-250;z<35;z+=12)box(scene,17.1,-.16,z, .16,.035,5,lane);
for(let z of [8,-48,-101,-154,-207,-260]){
 box(scene,8,-.02,z,16,.12,3,concrete);
 box(scene,24,1.4,z,5,2.8,14,mat(0x626e70));
 box(scene,24,2.9,z,5.2,.18,14,mat(0x34444b));
 box(scene,24,1.9,z-5.8,4.2,.65,.08,mat(0xf0d88e));
}
box(scene,24,1,-10,28,2,24,mat(0x64706f));
box(scene,24,2.1,-10,29,.25,25,mat(0x303b40));
const bus=new THREE.Group();
box(bus,0,1.65,0,3.05,2.8,10.8,busPaint);
box(bus,0,2.9,-.2,2.9,.18,10.2,mat(0xe8d778));
box(bus,0,1.7,0,3.1,.38,10.7,mat(0x273b42));
for(let side of [-1,1]){
 for(let z=-3.9;z<=4;z+=1.55)box(bus,side*1.54,2.15,z,.05,.95,1.25,busGlass);
 box(bus,side*1.55,1.0,0,.05,.24,9.7,rubber);
}
box(bus,0,2.1,5.43,2.5,1.8,.08,busGlass);
for(let x of [-1.12,1.12])for(let z of [-3.35,3.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.22,18),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.55,z);bus.add(w)}
for(let i=-2;i<=2;i++)box(bus,i*.42,1.05,-.3,.32,.6,mat(0x263e48));
scene.add(bus);bus.position.set(17,0,8);
const busStops=[8,-48,-101,-154,-207,-260];let busProgress=0,busBoarded=false,busStopIndex=0;
function updateCityBus(dt){
 busProgress+=dt*3.1;if(busProgress>268)busProgress=0;
 const z=8-busProgress;let paused=false;
 for(let i=0;i<busStops.length;i++){const p=8-busStops[i];if(Math.abs(busProgress-p)<1.2){paused=true;}}
 bus.position.z=z;
 if(paused)busProgress-=dt*3.1;
 if(busBoarded){camera.position.set(17,2.2,z-1.2);camera.rotation.set(0,Math.PI,0);document.querySelector('#station').textContent='В автобусе · остановка '+(busStopIndex+1);}
}
const busBtn=document.createElement('button');busBtn.id='busBoard';busBtn.textContent='Сесть в автобус';document.body.appendChild(busBtn);
Object.assign(busBtn.style,{position:'absolute',right:'22px',bottom:'100px',zIndex:'8',padding:'13px 16px',border:'0',borderRadius:'12px',background:'#e6c64e',color:'#182126',fontWeight:'800'});
busBtn.onclick=()=>{if(!busBoarded){busBoarded=true;busBtn.textContent='Выйти на остановке';document.querySelector('#task').textContent='Автобус следует по городскому маршруту';}else{busBoarded=false;busBtn.textContent='Сесть в автобус';camera.position.set(17,2,bus.position.z-7);}};
const oldFrame=frame;

const cityTransitTick=()=>{const now=performance.now();if(!window.__cityTransitLast)window.__cityTransitLast=now;const dt=Math.min(.05,(now-window.__cityTransitLast)/1000);window.__cityTransitLast=now;updateCityBus(dt);requestAnimationFrame(cityTransitTick)};requestAnimationFrame(cityTransitTick);
