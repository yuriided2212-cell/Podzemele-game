import * as THREE from 'three';
import './style.css';
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc3d0);scene.fog=new THREE.FogExp2(0x9fc3d0,.0048);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,700);camera.position.set(0,3.2,12);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;document.querySelector('#game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdaf0ff,0x43554a,2));const sun=new THREE.DirectionalLight(0xffe3b2,2.4);sun.position.set(-35,55,20);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const ground= new THREE.Mesh(new THREE.PlaneGeometry(500,500),mat(0x657b55));ground.rotation.x=-Math.PI/2;ground.position.y=-.3;ground.receiveShadow=true;scene.add(ground);
const waterMat=new THREE.MeshPhysicalMaterial({color:0x287f91,roughness:.22,metalness:.12,clearcoat:1,clearcoatRoughness:.12,transparent:true,opacity:.94});
const water=new THREE.Mesh(new THREE.PlaneGeometry(420,180,120,60),waterMat);water.rotation.x=-Math.PI/2;water.position.set(0,-.12,-80);scene.add(water);
const riverbed=new THREE.Mesh(new THREE.PlaneGeometry(420,180),mat(0x536e62));riverbed.rotation.x=-Math.PI/2;riverbed.position.set(0,-1.7,-80);scene.add(riverbed);
function box(x,y,z,sx,sy,sz,color){const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function tree(x,z,s=1){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16*s,.25*s,2.4*s,7),mat(0x594532));trunk.position.set(x,1.0*s,z);scene.add(trunk);for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry(1.25*s-i*.18,2.4*s,7),mat(i===1?0x426d48:0x527c50));crown.position.set(x,2.4*s+i*.55*s,z);crown.castShadow=true;scene.add(crown)}}
for(let i=0;i<38;i++){const x=(i%19-9)*5.5,z=-25-Math.floor(i/19)*14;tree(x,z,.8+(i%4)*.12)}
// Perm embankment, recognizable Kama panorama and city skyline
for(let i=0;i<14;i++){const x=-38+i*5.8,h=5+(i*7%13);box(x,h/2,-24,4.7,h,4, i%3===0?0xc1b8a3:0x8c9a9a);for(let y=1;y<h-1;y+=2)for(let xx=-1.4;xx<2;xx+=1.2){const w=box(x+xx,y,-21.96,.48,.7,.08,0x385c69)}}
box(0,.35,3,80,.7,7,0x9a8f7a);box(0,1.1,6,80,.12,.18,0xd4c4a0);
for(let x=-38;x<=38;x+=2.5){const p=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1.2,6),mat(0x4b514c));p.position.set(x,1.55,6);scene.add(p)}
// bridge in distant panorama
for(let x=-32;x<=32;x+=4)box(x,9,-66,.5,18,.5,0x737f80);box(0,17,-66,70,.7,2,0xa0aaa8);
for(let i=0;i<20;i++){const x=-40+i*4.2;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1+Math.random()*1.5,0),mat(i%2?0x777c70:0x9b927e));rock.position.set(x,.2,-4-Math.random()*8);rock.scale.y=.5;scene.add(rock)}
// First-person fishing rod and line
const rod=new THREE.Group();camera.add(rod);scene.add(camera);rod.position.set(.55,-.55,-1.15);rod.rotation.set(-.25,0,-.18);
const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.018,.035,2.5,8),mat(0x332a20));shaft.rotation.z=-.42;shaft.position.set(0,.35,0);rod.add(shaft);
const handle=new THREE.Mesh(new THREE.CylinderGeometry(.065,.07,.45,8),mat(0x9a7650));handle.rotation.z=-.42;handle.position.set(-.1,-.48,0);rod.add(handle);
const reel=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.12,16),mat(0x9ca5a5,.3,.7));reel.rotation.x=Math.PI/2;reel.position.set(.05,-.2,0);rod.add(reel);
const lineGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(0,-1,-3)]);const line=new THREE.Line(lineGeo,new THREE.LineBasicMaterial({color:0xe9e9d8}));camera.add(line);
const fishColors=[0xb5a36d,0xc1b8a1,0x829c76,0xd08b4f,0x8c9a9d];let fishMeshes=[];
function makeFish(color){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.48,16,10),mat(color,.45,.08));body.scale.set(1.6,.65,.55);g.add(body);const tail=new THREE.Mesh(new THREE.ConeGeometry(.34,.55,4),mat(color));tail.rotation.z=-Math.PI/2;tail.position.x=-.83;g.add(tail);const fin=new THREE.Mesh(new THREE.ConeGeometry(.18,.36,4),mat(color));fin.position.set(0,.32,0);fin.rotation.z=Math.PI;g.add(fin);g.castShadow=true;return g}
let yaw=0,pitch=0,mode='rod',state='idle',biteAt=0,fish=null,fishName='',count=0,weight=0,xp=0,castPoint=new THREE.Vector3(0,0,-35),last=performance.now();
const $=id=>document.getElementById(id);function toast(t){$('toast').textContent=t;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2100)}function status(t){$('status').textContent=t}
function cast(){if(state==='waiting'||state==='bite'||state==='fight'){toast('Сначала закончи текущую рыбалку');return}state='waiting';castPoint.set(Math.sin(yaw)*14,-.05,-32-Math.cos(yaw)*12);status('Снасть на воде • ждём поклёвку');toast('Заброс! Следи за поплавком');biteAt=performance.now()+5000+Math.random()*10000}
function reelIn(){if(state==='bite'){state='fight';toast('Есть! Подсекай и вываживай!');status('РЫБА НА КРЮЧКЕ • КРУТИ КАТУШКУ');return}if(state==='fight'){const names=['Язь','Лещ','Окунь','Щука','Судак','Плотва'];fishName=names[Math.floor(Math.random()*names.length)];const kg=.25+Math.random()*(mode==='spin'?5.4:2.4);weight+=kg;count++;xp+=Math.round(kg*12);$('catch').textContent=count;$('weight').textContent=weight.toFixed(1)+' кг';$('xp').textContent=xp;toast('Поймано: '+fishName+' • '+kg.toFixed(2)+' кг');status('Улов в садке! Можно забрасывать снова');state='idle';if(fish){scene.remove(fish);fish=null}return}if(state==='waiting'){state='idle';status('Снасть вытащена');toast('Заброс отменён')}}
$('cast').onclick=cast;$('reel').onclick=reelIn;
function setMode(m){mode=m;$('rod').classList.toggle('selected',m==='rod');$('spin').classList.toggle('selected',m==='spin');rod.scale.setScalar(m==='spin'?.9:1);toast(m==='spin'?'Спиннинг: активная проводка':'Поплавочная удочка: ждём поклёвку')}
$('rod').onclick=()=>setMode('rod');$('spin').onclick=()=>setMode('spin');
$('play').onclick=()=>{$('start').classList.add('hidden');toast('Добро пожаловать на Каму!')};
let drag=null;renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;yaw-=dx*.004;pitch=Math.max(-.55,Math.min(.5,pitch+dy*.003));drag.x=e.clientX;drag.y=e.clientY});renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('pointercancel',()=>drag=null);
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.04,(now-last)/1000);last=now;waterMat.opacity=.91+Math.sin(now*.001)*.025;water.position.y=-.12+Math.sin(now*.0008)*.035;camera.rotation.set(pitch,yaw,0,'YXZ');if(state==='waiting'&&now>biteAt){state='bite';status('ПОКЛЁВКА! ЖМИ «ПОДСЕЧЬ / КРУТИТЬ»');toast('ПОКЛЁВКА!');if(!fish){fish=makeFish(fishColors[Math.floor(Math.random()*fishColors.length)]);fish.position.set(castPoint.x,-.4,castPoint.z);scene.add(fish)}}if(fish&&state==='bite')fish.position.y=-.45+Math.sin(now*.008)*.16;if(state==='fight'&&fish){fish.position.y=-.1+Math.sin(now*.012)*.3}renderer.render(scene,camera)}
requestAnimationFrame(animate);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
