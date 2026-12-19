import * as THREE from 'three';
import './style.css';
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bb4c0);scene.fog=new THREE.Fog(0x9bb4c0,45,150);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,220);camera.position.set(0,2.1,8);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9edff,0x596347,2));const sun=new THREE.DirectionalLight(0xffe1b4,2.4);sun.position.set(-25,40,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const mat=(c,r=.85)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
function box(p,x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
const grass=mat(0x65774b),earth=mat(0x554b3c),green=mat(0x455b43),metal=mat(0x303b3b,.38),dark=mat(0x1d2829,.5),glass=mat(0x263e48,.18),orange=mat(0xffbd5a,.3);
box(scene,0,-.55,-45,220,1,210,grass);
for(let i=0;i<170;i++){const x=(Math.random()-.5)*180,z=-Math.random()*160;const tuft=box(scene,x,-.05,z,.08,.35+Math.random()*.45,.08,mat(i%3?0x718052:0x89905b));tuft.rotation.z=(Math.random()-.5)*.4}
for(let i=0;i<24;i++){const x=(Math.random()-.5)*150,z=-35-Math.random()*100;const b=box(scene,x,2+Math.random()*2,z,2+Math.random()*4,4+Math.random()*5,2,green);b.rotation.y=Math.random()*2}
const turret=new THREE.Group();turret.position.set(0,.15,4);scene.add(turret);
box(turret,0,.4,0,1.3,.8,1.1,metal);box(turret,0,.9,-.15,.85,.4,.75,dark);
const barrel=box(turret,0,1.12,-1.2,.22,.22,2.6,metal);box(turret,0,1.12,-2.53,.3,.3,.25,dark);
for(let x of [-.48,.48]){const leg=box(turret,x,-.1,.15,.13,1.3,.13,metal);leg.rotation.z=x*.25}
const ammoBox=box(turret,.65,.6,.25,.42,.55,.65,green);
const drones=[];const droneMat=mat(0x303b39,.48),rotorMat=mat(0x161e20,.35);
function makeDrone(){
 const g=new THREE.Group();
 const shell=mat(0x59614d,.72),edge=mat(0x252c29,.42),carbon=mat(0x171d1b,.38),lens= new THREE.MeshPhysicalMaterial({color:0x101e27,metalness:.55,roughness:.12,clearcoat:1}),rubber=mat(0x171a18);
 // Compact industrial quadcopter body with softly rounded shell panels
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.72,5,12),shell);body.rotation.x=Math.PI/2;body.castShadow=true;g.add(body);
 const top= new THREE.Mesh(new THREE.BoxGeometry(.52,.16,.7),edge);top.position.y=.23;top.castShadow=true;g.add(top);
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),shell);nose.position.set(0,-.02,.52);nose.scale.set(1,.72,.82);g.add(nose);
 // Four reinforced arms and motor pods
 g.userData.masts=[];
 for(const x of [-1,1])for(const z of [-1,1]){
  const arm=new THREE.Mesh(new THREE.CylinderGeometry(.075,.095,.95,10),carbon);arm.position.set(x*.57,.02,z*.57);arm.rotation.z=x*.72;arm.rotation.x=z*.72;arm.castShadow=true;g.add(arm);
  const pod=new THREE.Mesh(new THREE.CylinderGeometry(.19,.17,.16,16),edge);pod.position.set(x*.98,.12,z*.98);pod.castShadow=true;g.add(pod);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.08,16),shell);cap.position.set(x*.98,.24,z*.98);g.add(cap);
  const mast=new THREE.Group();mast.position.set(x*.98,.3,z*.98);g.add(mast);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.07,12),carbon);mast.add(hub);
  const blades=new THREE.Group();mast.add(blades);
  for(let k=0;k<2;k++){const blade=new THREE.Mesh(new THREE.BoxGeometry(.62,.018,.075),carbon);blade.position.x=k===0?.31:-.31;blade.rotation.y=k===0?-.08:.08;blades.add(blade)}
  mast.userData.rotor=blades;g.userData.masts.push(mast);
  // Landing legs
  const leg=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,.43,8),edge);leg.position.set(x*.66,-.32,z*.55);leg.rotation.z=x*.18;g.add(leg);
  const foot=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.055,10),rubber);foot.position.set(x*.66,-.54,z*.55);g.add(foot);
 }
 // Front camera pod and dark glass lens
 const cameraPod=new THREE.Mesh(new THREE.SphereGeometry(.16,16,12),edge);cameraPod.position.set(0,-.2,.56);g.add(cameraPod);
 const cameraLens=new THREE.Mesh(new THREE.SphereGeometry(.09,16,12),lens);cameraLens.position.set(0,-.2,.69);g.add(cameraLens);
 // Small navigation lights and panel seams
 for(const x of [-1,1]){const led=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),mat(x<0?0xe34c38:0x48a8d7,.25));led.position.set(x*1.03,.12,.98);g.add(led)}
 const seam=new THREE.Mesh(new THREE.BoxGeometry(.035,.012,.48),edge);seam.position.set(0,.315,0);g.add(seam);
 g.userData.hp=1;g.userData.speed=3+Math.random()*1.8;g.userData.phase=Math.random()*6;
 const scale=.8+Math.random()*.32;g.scale.setScalar(scale);scene.add(g);drones.push(g);return g;
}
let score=0,health=100,ammo=30,reserve=180,wave=1,spawnTimer=1,fireCooldown=0,reloading=false,gameOver=false,paused=false,elapsed=0;
const status=document.querySelector('#status'),scoreEl=document.querySelector('#score'),hint=document.querySelector('#hint');
function hud(){status.textContent='Волна '+wave+' · БПЛА в небе: '+drones.length;scoreEl.textContent='Счёт: '+score+' · Прочность: '+health+'% · '+ammo+'/30';}
function spawn(){const d=makeDrone();d.position.set((Math.random()-.5)*32,7+Math.random()*13,-75-Math.random()*25);d.userData.speed=3+wave*.35+Math.random()*2;}
function shoot(){if(gameOver||paused||reloading||fireCooldown>0)return;if(ammo<=0){hint.textContent='Нет патронов — нажми «Перезарядка»';return}ammo--;fireCooldown=.16;
 const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(0,0),camera);const hits=ray.intersectObjects(drones,true);
 if(hits.length){let obj=hits[0].object;while(obj.parent&&!obj.userData.hp)obj=obj.parent;if(obj.userData.hp){scene.remove(obj);drones.splice(drones.indexOf(obj),1);score+=100;hint.textContent='Попадание! +100 очков';}}
 else hint.textContent='Мимо! Наведи прицел на цель';
 const flash=new THREE.PointLight(0xffb45c,5,7);flash.position.copy(camera.position).add(new THREE.Vector3(0,-.35,-1).applyQuaternion(camera.quaternion));scene.add(flash);setTimeout(()=>scene.remove(flash),55);hud();
}
function reload(){if(reloading||ammo===30||reserve<=0||gameOver)return;reloading=true;hint.textContent='Перезарядка…';setTimeout(()=>{const n=Math.min(30-ammo,reserve);ammo+=n;reserve-=n;reloading=false;hint.textContent='Готово!';hud()},1450)}
document.querySelector('#fire').addEventListener('pointerdown',e=>{e.preventDefault();shoot()});document.querySelector('#reload').onclick=reload;
const stickEl=document.querySelector('#stick');let stick={x:0,y:0},drag=null,lastLook=null;
stickEl.addEventListener('pointerdown',e=>{stickEl.setPointerCapture(e.pointerId);drag='move';moveStick(e)});stickEl.addEventListener('pointermove',e=>{if(drag==='move')moveStick(e)});stickEl.addEventListener('pointerup',()=>{drag=null;stick={x:0,y:0};stickEl.querySelector('i').style.transform='translate(0,0)'});
function moveStick(e){const r=stickEl.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,k=Math.min(1,55/Math.max(1,Math.hypot(dx,dy)));stick={x:dx*k/55,y:dy*k/55};stickEl.querySelector('i').style.transform='translate('+stick.x*38+'px,'+stick.y*38+'px)'}
const look=document.querySelector('#look');look.addEventListener('pointerdown',e=>{look.setPointerCapture(e.pointerId);drag='look';lastLook=[e.clientX,e.clientY]});look.addEventListener('pointermove',e=>{if(drag==='look'&&lastLook){camera.rotation.order='YXZ';camera.rotation.y-=(e.clientX-lastLook[0])*.005;camera.rotation.x=THREE.MathUtils.clamp(camera.rotation.x-(e.clientY-lastLook[1])*.004,-.55,.55);lastLook=[e.clientX,e.clientY]}});look.addEventListener('pointerup',()=>{drag=null;lastLook=null});
document.querySelector('#pause').onclick=()=>{paused=!paused;document.querySelector('#pause').textContent=paused?'▶':'Ⅱ';hint.textContent=paused?'Пауза':'Игра продолжается'};
function endGame(){gameOver=true;const ov=document.createElement('div');ov.id='overlay';ov.innerHTML='<section><h2>Позиция потеряна</h2><p>Счёт: '+score+'</p><button id="restart">Играть снова</button></section>';document.body.appendChild(ov);document.querySelector('#restart').onclick=()=>location.reload()}
let last=0;function frame(t){requestAnimationFrame(frame);const dt=Math.min(.04,(t-last)/1000||0);last=t;if(!paused&&!gameOver){elapsed+=dt;fireCooldown=Math.max(0,fireCooldown-dt);camera.position.x=THREE.MathUtils.clamp(camera.position.x+stick.x*dt*2,-5,5);camera.position.z=8+stick.y*dt*2;turret.rotation.y=THREE.MathUtils.clamp(camera.rotation.y,-.75,.75);spawnTimer-=dt;if(spawnTimer<=0){spawn();spawnTimer=Math.max(1.5,5-wave*.28);if(score>0&&score%700===0)wave++}
 for(let i=drones.length-1;i>=0;i--){const d=drones[i];d.userData.phase+=dt*8;d.userData.masts?.forEach((m,j)=>m.userData.rotor.rotation.y+=dt*22*(j%2?1:-1));d.position.z+=d.userData.speed*dt;d.position.x+=Math.sin(elapsed*1.1+d.userData.phase)*dt*1.7;d.position.y+=Math.sin(elapsed*2+d.userData.phase)*dt*.6;if(d.position.z>camera.position.z-4){scene.remove(d);drones.splice(i,1);health=Math.max(0,health-12);if(health<=0)endGame()}}
 hud();}
 renderer.render(scene,camera)}requestAnimationFrame(frame);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight)});
