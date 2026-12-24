import * as THREE from 'three';
import './style.css';
const app=document.querySelector('#app');
app.innerHTML=`
<div id="world"></div>
<section id="menu" class="screen"><div class="logo">САПСАН <span>SIMULATOR</span></div><div class="sub">МОСКВА — САНКТ-ПЕТЕРБУРГ</div><div class="panel"><h2>ВЫБЕРИ НАПРАВЛЕНИЕ</h2><div class="route">🚄 Санкт-Петербург → Москва</div><button id="north" style="width:100%">ОТПРАВИТЬСЯ В МОСКВУ</button><div class="route">🚄 Москва → Санкт-Петербург</div><button id="south" style="width:100%">ОТПРАВИТЬСЯ В ПЕТЕРБУРГ</button><div class="hint">Первая версия симулятора • Один поезд — Сапсан<br>Камера снаружи и из кабины • Сенсорное управление</div></div></section>
<div id="hud" class="hud hidden"><div class="top"><div class="pill" id="routeLabel">МАРШРУТ</div><div class="pill" id="speed">0 км/ч</div><div class="pill" id="station">ПУТЬ</div><button id="cam" class="dark" style="pointer-events:auto">КАМЕРА</button><button id="pause" class="dark" style="pointer-events:auto">Ⅱ</button></div><div class="controls"><div class="cluster"><button class="ctrl" data-a="brake">ТОРМОЗ</button><button class="ctrl" data-a="reverse">НАЗАД</button></div><div class="cluster"><button class="ctrl hot" data-a="horn">ГУДОК</button><button class="ctrl hot" data-a="gas">ТЯГА</button></div></div></div><div id="toast" class="toast"></div>`;
const $=id=>document.getElementById(id);
let scene,camera,renderer,train,routeDir=1,throttle=0,braking=false,reverse=false,paused=false,cab=false,kmh=0,travel=0,clock=0,toastTimer=0;
function mat(color,metal=0,rough=.55){return new THREE.MeshStandardMaterial({color,metalness:metal,roughness:rough})}
function box(parent,w,h,d,x,y,z,m){let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o}
function cyl(parent,r1,r2,len,x,y,z,m,rot=Math.PI/2){let o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,20),m);o.rotation.z=rot;o.position.set(x,y,z);parent.add(o);return o}
function makeTrain(){
 const g=new THREE.Group(),white=mat('#e9edf0',.18),blue=mat('#0877ad',.45),dark=mat('#17232b',.4),glass=mat('#173e53',.65,.18),silver=mat('#aeb9c0',.7,.3),red=mat('#c52831');
 // Main Sapsan body with sloped nose approximation
 box(g,3.8,1.55,18,0,1.65,0,white);
 let nose=new THREE.Mesh(new THREE.ConeGeometry(1.9,7,4,1,false),white);nose.rotation.x=Math.PI/2;nose.rotation.z=Math.PI/4;nose.scale.set(1,1,.62);nose.position.set(0,1.6,12.1);g.add(nose);
 box(g,3.84,.32,17.4,0,1.02,0,blue);
 box(g,3.85,.12,17.6,0,2.13,0,red);
 // dark continuous windscreen and side windows
 box(g,3.2,.62,1.4,0,2.12,8.2,glass);
 for(let z=-7.6;z<7.7;z+=1.75){box(g,.035,.56,1.18,1.925,1.84,z,glass);box(g,.035,.56,1.18,-1.925,1.84,z,glass)}
 for(let z=-8;z<=8;z+=4){cyl(g,.57,.57,.32,1.65,.57,z,dark);cyl(g,.57,.57,.32,-1.65,.57,z,dark);cyl(g,.36,.36,.34,1.83,.57,z,silver);cyl(g,.36,.36,.34,-1.83,.57,z,silver)}
 box(g,2.5,.18,2.8,0,.4,-5.7,dark);
 // head lights
 box(g,.18,.18,.1,-.72,1.7,15.1,mat('#fff5cc',.1,.2));box(g,.18,.18,.1,.72,1.7,15.1,mat('#fff5cc',.1,.2));
 g.position.y=.12;return g;
}
function init(){
 scene=new THREE.Scene();scene.background=new THREE.Color('#9bc9df');scene.fog=new THREE.Fog('#b9d1dc',55,240);
 camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,900);
 renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=true;$('world').appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight('#e5f4ff','#5b674d',2));let sun=new THREE.DirectionalLight('#fff0d4',2.5);sun.position.set(-35,70,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;sun.shadow.bias=-0.00025;scene.add(sun);
 const ground=mat('#526d45');let terrain=box(scene,500,.5,500,0,-.55,0,ground);terrain.receiveShadow=true;
 const ballast=mat('#6a6862'),rail=mat('#555b60',.65),sleeper=mat('#443d36'),steel=mat('#9ca6aa',.7);
 box(scene,8,.28,500,0,-.15,0,ballast);
 for(let x of [-1.25,1.25]){box(scene,.18,.25,500,x,.08,0,rail)}
 for(let z=-245;z<250;z+=2.4)box(scene,3.4,.15,.45,0,-.02,z,sleeper);
 // overhead catenary poles, wires
 for(let z=-240;z<245;z+=35){for(let x of [-5,5]){box(scene,.22,8,.22,x,3.5,z,steel);box(scene,10,.18,.18,0,7,z,steel)}}
 // forest, fields, distant settlement
 const treeMat=mat('#315c3c'),trunk=mat('#604b37'),house=mat('#b9b2a1'),roof=mat('#6c4540');
 for(let i=0;i<130;i++){let z=(i*37%470)-235;for(let side of [-1,1]){let x=side*(12+(i*19%65));let h=5+(i*13%9);let t=new THREE.Group();let tr=cyl(t,.25,.35,2,0,1,0,trunk,0);tr.castShadow=true;let crown=new THREE.Mesh(new THREE.ConeGeometry(2.2,h,7),treeMat);crown.position.y=2+h/2;crown.castShadow=true;crown.receiveShadow=true;t.add(crown);t.position.set(x,0,z);scene.add(t)}}
 for(let i=0;i<12;i++){let z=(i*41%440)-220;let h=2+(i%3);box(scene,4,h,5,20+(i%2)*4,h/2,z,house);let r=new THREE.Mesh(new THREE.ConeGeometry(4,2,4),roof);r.position.set(22+(i%2)*4,h+1,z);r.rotation.y=Math.PI/4;scene.add(r)}
 train=makeTrain();train.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(train);
 // small station platforms along the line
 for(let z of [-190,-70,70,190]){let p=box(scene,7,.35,42,7,.1,z,mat('#888e90'));p.receiveShadow=true;for(let i=0;i<4;i++){let shelter=box(scene,2.8,2.5,.2,11,1.25,z-14+i*9,mat('#a5b8c2',.2));shelter.castShadow=true}}
}
function notify(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100)}
function start(dir){routeDir=dir;travel=0;kmh=0;throttle=0;paused=false;cab=false;$('routeLabel').textContent=dir===1?'САНКТ-ПЕТЕРБУРГ → МОСКВА':'МОСКВА → САНКТ-ПЕТЕРБУРГ';$('station').textContent='СТАРТ';$('menu').classList.add('hidden');$('hud').classList.remove('hidden');notify('Отправление! Набирайте скорость.')}
$('north').onclick=()=>start(1);$('south').onclick=()=>start(-1);
$('cam').onclick=()=>{cab=!cab;notify(cab?'Камера: кабина машиниста':'Камера: внешний вид')};
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'Ⅱ';notify(paused?'Пауза':'Продолжаем движение')};
document.querySelectorAll('[data-a]').forEach(el=>{let a=el.dataset.a;const set=v=>{if(a==='gas')throttle=v;if(a==='brake')braking=v;if(a==='reverse')reverse=v;if(a==='horn'&&v)notify('ТУУУ!');};el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);set(true)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>set(false)))});
function animate(t){requestAnimationFrame(animate);if(!scene)return;let dt=Math.min((t-clock)/1000,.05)||0;clock=t;if(!paused&&$('hud').classList.contains('hidden')===false){let target=throttle?Math.min(kmh+12*dt,250):kmh-3*dt;if(braking)target=kmh-28*dt;if(reverse)target=kmh-12*dt;kmh=Math.max(0,Math.min(250,target));travel+=kmh/3.6*dt;train.position.z=-routeDir*travel;train.rotation.y=routeDir===1?Math.PI:0;$('speed').textContent=Math.round(kmh)+' км/ч';let stops=['Чудово','Окуловка','Бологое','Тверь','Москва'];let n=Math.min(4,Math.floor(travel/1000));$('station').textContent=travel>4700?'ФИНИШ':stops[n]||'В ПУТИ';}
 if(cab){camera.position.set(train.position.x,train.position.y+2.55,train.position.z+routeDir*5);camera.lookAt(train.position.x,train.position.y+1.9,train.position.z-routeDir*16)}else{camera.position.set(train.position.x+13,train.position.y+9,train.position.z+routeDir*25);camera.lookAt(train.position.x,train.position.y+1.2,train.position.z-routeDir*5)}
 renderer.render(scene,camera)}
init();requestAnimationFrame(animate);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
