import * as THREE from 'three';
import './style.css';

const scene=new THREE.Scene();
const daySky=0x9bb4c2; scene.background=new THREE.Color(daySky); scene.fog=new THREE.Fog(daySky,55,260);
const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,700); camera.position.set(0,1.7,18);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35)); renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping;
scene.add(new THREE.HemisphereLight(0xdcecff,0x4a4b49,1.8));
const sun=new THREE.DirectionalLight(0xffe3c2,2); sun.position.set(-30,60,25); scene.add(sun);
document.querySelector('#game').appendChild(renderer.domElement);
const M=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function block(x,y,z,w,h,d,c){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));o.position.set(x,y,z);scene.add(o);return o}
const floor=new THREE.Mesh(new THREE.PlaneGeometry(700,700),M(0x60696c)); floor.rotation.x=-Math.PI/2; floor.position.y=-.12; scene.add(floor);
// Expanded city grid with roads, sidewalks, varied buildings and lit windows.
for(let gx=-5;gx<=5;gx++) for(let gz=0;gz<7;gz++){
 const x=gx*19, z=-gz*23-12;
 block(x,0.025,z,15,.05,18,0x30383c);
 const w=8+(Math.abs(gx*7+gz*3)%5), h=9+((gx*17+gz*11+90)%37), d=8+(gz%3)*2;
 block(x, h/2,z-1,w,h,d,(gx+gz)%6===0?0x9c9b91:(gx%2?0x657d8a:0x7d8587));
 for(let y=2;y<h-1;y+=3) for(let xx=-w/2+1;xx<w/2-.5;xx+=1.8){
  const win=new THREE.Mesh(new THREE.PlaneGeometry(.85,1.15),new THREE.MeshStandardMaterial({color:0x294956,emissive:0x192f3b,roughness:.3}));
  win.position.set(x+xx,y,z-1+d/2+.015); scene.add(win);
 }
 // shopfronts on the nearer blocks
 if(gz<2){block(x,h*.12,z+d/2+.12,w*.72,Math.max(1.7,h*.22),.18,0x344c50);block(x,h*.25,z+d/2+.23,w*.74,.22,.2,0xd4a35f)}
}
for(let i=0;i<34;i++){const x=-95+i*5.7,z=9+(i%3)*2;block(x,.22,z,4.7,.44,2.5,0x777d7b);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,6,7),M(0x31383b));pole.position.set(x,3,z);scene.add(pole);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.18,8,8),new THREE.MeshBasicMaterial({color:0xffe1a3}));lamp.position.set(x,6,z);scene.add(lamp)}
function tree(x,z){const t=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,2.6,7),M(0x594532));t.position.set(x,1.2,z);scene.add(t);const c=new THREE.Mesh(new THREE.IcosahedronGeometry(1.7,1),M(0x41664e));c.position.set(x,3,z);c.scale.y=1.3;scene.add(c)}
for(let i=0;i<60;i++)tree(-100+i*3.5, i%2?12:-22);

// First-person hand and selected prop, with a small procedural idle/breathing animation.
const hand=new THREE.Group(); camera.add(hand); scene.add(camera); hand.position.set(.42,-.42,-.78);
const sleeve=new THREE.Mesh(new THREE.CylinderGeometry(.105,.14,.42,10),M(0x34495a)); sleeve.rotation.z=-.42; sleeve.position.set(-.04,-.22,.13); hand.add(sleeve);
const palm=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),M(0xc79570)); palm.scale.set(1,.75,1.4); palm.position.set(.03,-.02,-.08); hand.add(palm);
const device=new THREE.Group(); hand.add(device); device.position.set(.04,.04,-.15);
const body=new THREE.Mesh(new THREE.BoxGeometry(.13,.5,.1),M(0x28343d,.25,.6)); body.rotation.z=-.12; device.add(body);
const tip=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.18,12),M(0xaaaeb1,.3,.7)); tip.position.y=.32; device.add(tip);
const ring=new THREE.Mesh(new THREE.TorusGeometry(.07,.012,8,18),M(0xd6ad64,.25,.7)); ring.position.y=.18; device.add(ring);
const devices=[['cig','Сигарета',0xbba68c,0x3c3934],['pod','Pod',0x253f58,0x56b9c9],['box','Box-mod',0x30363c,0xc18a54],['pen','Vape pen',0x596a76,0x89c7cc],['hookah','Кальян',0x55464a,0xd1a66b],['slim','Slim',0x8c6b56,0xe3c28a],['neon','Neon Pod',0x243b52,0x5be0d5],['mini','Mini Mod',0x777b83,0xc0a1e8]];
let selected=0; function setDevice(i){selected=i;body.material=M(devices[i][2],.28,.45);tip.material=M(devices[i][3],.3,.55);document.querySelectorAll('[data-device]').forEach((b,j)=>b.classList.toggle('active',j===i));document.querySelector('#notice').textContent='Выбрано устройство: '+devices[i][1]}
document.querySelectorAll('[data-device]').forEach((b,i)=>b.onclick=()=>setDevice(i));

// NPCs with simple idle motion and short delivery-style exploration tasks.
const npcData=[{name:'Марк',x:7,z:4,task:'Найди синее здание за перекрёстком',tx:19,tz:-12},{name:'Лена',x:-13,z:-27,task:'Дойди до парка на южной улице',tx:-28,tz:12},{name:'Илья',x:31,z:-53,task:'Посети высокий офисный квартал',tx:38,tz:-82}];
const npcs=[];
for(const n of npcData){const g=new THREE.Group();const torso=new THREE.Mesh(new THREE.CylinderGeometry(.25,.32,.9,8),M(0x477b9a));torso.position.y=1.05;g.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.23,12,10),M(0xc79570));head.position.y=1.7;g.add(head);const marker=new THREE.Mesh(new THREE.ConeGeometry(.16,.35,8),M(0xf0c66c));marker.position.y=2.2;g.add(marker);g.position.set(n.x,0,n.z);scene.add(g);npcs.push({data:n,group:g})}
let activeTask=null,completed=0;
const taskBtn=document.querySelector('#taskAction');
taskBtn.onclick=()=>{if(!activeTask){let nearest=null,dist=1e9;for(const n of npcs){const d=Math.hypot(camera.position.x-n.data.x,camera.position.z-n.data.z);if(d<dist){dist=d;nearest=n}}if(nearest&&dist<5){activeTask=nearest.data;document.querySelector('#taskText').textContent=activeTask.task;document.querySelector('#notice').textContent=nearest.data.name+': '+activeTask.task;taskBtn.textContent='ЗАДАНИЕ ВЗЯТО'}else document.querySelector('#notice').textContent='Подойди к жителю поближе'}else{const d=Math.hypot(camera.position.x-activeTask.tx,camera.position.z-activeTask.tz);if(d<7){completed++;document.querySelector('#cash').textContent=(2500+completed*150).toLocaleString('ru-RU');document.querySelector('#taskText').textContent='Выполнено! Награда: 150 ₽';taskBtn.textContent='НОВОЕ ЗАДАНИЕ';activeTask=null}else document.querySelector('#notice').textContent='Цель ещё не достигнута'}};

// Puff particles: turbulent, layered clouds; intensity controls count, scale and lifetime.
const puffGroup=new THREE.Group();camera.add(puffGroup);const particles=[];
let power=0,held=false,view=false,walk={x:0,z:0},windX=.18,smokeColor=0xe6edf0,smokeShape='cloud',skinIndex=0,sleeveIndex=0;
function emit(){const n=Math.max(1,Math.round(power/9));for(let i=0;i<n;i++){const geo=smokeShape==='ring'?new THREE.TorusGeometry(.45,.16,6,12):smokeShape==='puff'?new THREE.IcosahedronGeometry(.65,1):new THREE.SphereGeometry(1,9,8);const p=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:smokeColor,transparent:true,opacity:.2,roughness:1,depthWrite:false}));const s=.035+Math.random()*.06;p.scale.setScalar(s);p.position.set(.48+(Math.random()-.5)*.07,-.12,-1.02);p.userData={v:new THREE.Vector3((Math.random()-.5)*.3,.35+Math.random()*.55,-.5-Math.random()*.45),life:0,max:1.8+Math.random()*1.8,base:s,phase:Math.random()*6};puffGroup.add(p);particles.push(p)}}
const puffBtn=document.querySelector('#puff');puffBtn.addEventListener('pointerdown',e=>{e.preventDefault();puffBtn.setPointerCapture(e.pointerId);held=true});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>puffBtn.addEventListener(ev,()=>held=false));
document.querySelector('#inventoryToggle').onclick=()=>document.querySelector('#inventoryPanel').classList.toggle('open');
document.querySelectorAll('[data-item]').forEach((b,i)=>b.onclick=()=>{setDevice(i);document.querySelector('#inventoryPanel').classList.remove('open')});
const skinColors=[0xc79570,0xe0b28c,0x8b5e45,0xd9c1a0],sleeveColors=[0x34495a,0x273b2f,0x5a3540,0x30343a];
document.querySelector('#skinButton').onclick=()=>{skinIndex=(skinIndex+1)%4;palm.material=M(skinColors[skinIndex]);};
document.querySelector('#clothesButton').onclick=()=>{sleeveIndex=(sleeveIndex+1)%4;sleeve.material=M(sleeveColors[sleeveIndex]);};
document.querySelectorAll('[data-smoke]').forEach(b=>b.onclick=()=>{smokeColor=Number(b.dataset.smoke);document.querySelectorAll('[data-smoke]').forEach(x=>x.classList.toggle('active',x===b))});
document.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>{smokeShape=b.dataset.shape;document.querySelectorAll('[data-shape]').forEach(x=>x.classList.toggle('active',x===b))});
document.querySelector('#wind').addEventListener('input',e=>{windX=Number(e.target.value)/100;document.querySelector('#windValue').textContent=Math.round(windX*100)+'%'});

let yaw=0,pitch=0,drag=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientY>innerHeight-205)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;yaw-=dx*.0035;pitch=Math.max(-.55,Math.min(.5,pitch+dy*.0028));drag.x=e.clientX;drag.y=e.clientY});
renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('pointercancel',()=>drag=null);
document.querySelector('#change').onclick=()=>{view=!view;camera.position.y=view?2.3:1.7;document.querySelector('#notice').textContent=view?'Камера: обзор':'Камера: от первого лица'};
document.querySelector('#play').onclick=()=>document.querySelector('#start').classList.add('hidden');
let weather='day';function setWeather(mode){weather=mode;const night=mode==='night',rain=mode==='rain';scene.background=new THREE.Color(night?0x101a2b:rain?0x53616b:daySky);scene.fog.color.set(night?0x101a2b:rain?0x53616b:daySky);scene.fog.near=rain?20:55;scene.fog.far=rain?150:260;sun.intensity=night?.18:rain?.55:2;document.querySelector('#notice').textContent=night?'Ночной режим':rain?'Дождливая погода':'Дневной режим'}
document.querySelectorAll('[data-weather]').forEach(b=>b.onclick=()=>setWeather(b.dataset.weather));
// Lightweight rain streaks.
const rainGroup=new THREE.Group();scene.add(rainGroup);const rainMat=new THREE.LineBasicMaterial({color:0xb8d4e6,transparent:true,opacity:.38});for(let i=0;i<180;i++){const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(-.06,-.55,0)]);const l=new THREE.Line(g,rainMat);l.position.set((Math.random()-.5)*55,Math.random()*22,(Math.random()-.5)*55);rainGroup.add(l)}
let keys={};addEventListener('keydown',e=>keys[e.code]=true);addEventListener('keyup',e=>keys[e.code]=false);
const joy=document.querySelector('#joystick'),knob=document.querySelector('#knob');let joyPointer=null;
joy.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);moveJoy(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)moveJoy(e)});
function moveJoy(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,len=Math.hypot(dx,dy),k=Math.min(1, len/43),a=Math.atan2(dy,dx);walk.x=Math.cos(a)*k;walk.z=Math.sin(a)*k;knob.style.transform='translate('+Math.cos(a)*Math.min(34,len)+'px,'+Math.sin(a)*Math.min(34,len)+'px)'}
function releaseJoy(){joyPointer=null;walk.x=0;walk.z=0;knob.style.transform='translate(0,0)'}
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>joy.addEventListener(ev,releaseJoy));
let last=performance.now(),clock=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.04,(now-last)/1000);last=now;clock+=dt;
 if(held){power=Math.min(100,power+dt*68);if(Math.random()<.8)emit()}else power=Math.max(0,power-dt*95);
 document.querySelector('#power').textContent=Math.round(power)+'%';document.querySelector('#fill').style.width=power+'%';
 let mx=walk.x,mz=walk.z;if(keys.KeyW||keys.ArrowUp)mz=-1;if(keys.KeyS||keys.ArrowDown)mz=1;if(keys.KeyA||keys.ArrowLeft)mx=-1;if(keys.KeyD||keys.ArrowRight)mx=1;
 const moving=Math.abs(mx)+Math.abs(mz)>.05;camera.rotation.set(pitch,yaw,0,'YXZ');camera.position.x+=Math.sin(yaw)*mz*dt*5+Math.cos(yaw)*mx*dt*5;camera.position.z+=Math.cos(yaw)*mz*dt*5-Math.sin(yaw)*mx*dt*5;
 hand.position.y=-.42+Math.sin(clock*2.2)*(moving?.025:.009)+(held?-.045:0);hand.rotation.x=Math.sin(clock*2.2)*.025+(held?-.12:0);device.rotation.z=Math.sin(clock*2.2)*.018;
 rainGroup.visible=weather==='rain';if(weather==='rain')rainGroup.children.forEach(l=>{l.position.y-=dt*12;if(l.position.y<0)l.position.y=22});
 for(const n of npcs)n.group.position.y=Math.sin(clock*2+n.data.x)*.025;
 if(activeTask&&Math.hypot(camera.position.x-activeTask.tx,camera.position.z-activeTask.tz)<7){document.querySelector('#notice').textContent='Цель достигнута — нажми «Сдать задание»';taskBtn.textContent='СДАТЬ ЗАДАНИЕ'}
 for(let i=particles.length-1;i>=0;i--){const p=particles[i],u=p.userData;u.life+=dt;u.v.x+=Math.sin(clock*2+u.phase)*dt*.12+windX*dt*1.8;p.position.addScaledVector(u.v,dt);u.v.multiplyScalar(.986);const k=u.life/u.max;p.scale.setScalar(u.base*(1+k*(8+power/18)));p.material.opacity=.23*(1-k);if(k>=1){puffGroup.remove(p);p.material.dispose();p.geometry.dispose();particles.splice(i,1)}}
 document.querySelector('#particles').textContent=particles.length;renderer.render(scene,camera)}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
