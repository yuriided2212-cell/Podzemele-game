import * as THREE from 'three';
function mat(color,roughness=1){return new THREE.MeshStandardMaterial({color,roughness})}
function box(parent,x,y,z,sx,sy,sz,material){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function texture(color,noise=0){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,256,256);for(let i=0;i<1800;i++){g.fillStyle=`rgba(20,25,18,${Math.random()*noise})`;g.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random()*3)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(8,8);return t}
export function createWorld(scene){
 const grass=mat(0x687b55);grass.map=texture('#71835d',.14);const road=mat(0x454947);road.map=texture('#4c504d',.12);const concrete=mat(0x777a72);concrete.map=texture('#85877f',.18);const brick=mat(0x805b49);brick.map=texture('#896452',.18);const roof=mat(0x45413c),wood=mat(0x66513b),glass=mat(0x283e43,.25),dark=mat(0x171b19),metal=mat(0x68716d,.55);
 const ground=box(scene,0,-.3,0,110,.5,110,grass);ground.receiveShadow=true;
 box(scene,0,-.02,0,8,.08,110,road);box(scene,0,.03,0,1.2,.02,110,mat(0xb2a98c));
 for(let i=0;i<9;i++){const z=-38+i*10;house(scene,-12,z,brick,roof,wood,glass);house(scene,13,z+4,concrete,roof,wood,glass)}
 for(let i=0;i<34;i++){const x=(i%2?1:-1)*(7+Math.random()*22),z=-48+Math.random()*96;tree(scene,x,z,wood,grass)}
 // Fence and utility poles give the village a lived-in scale.
 for(let z=-35;z<42;z+=2.2){box(scene,-5,.55,z,.12,1.1,.12,wood);box(scene,-5,.35,z,.12,.1,.12,wood);box(scene,-5,.8,z,.12,.1,.12,wood)}
 for(let z=-35;z<40;z+=18){box(scene,5,3,z,.18,6,.18,wood);box(scene,5,5.9,z,.8,.12,.12,metal)}
 // Concrete bunker entrance and a visible stairwell descending below ground.
 box(scene,0,.18,17,7,.35,6,concrete);box(scene,0,1.2,14.4,4.6,2.4,.35,concrete);box(scene,0,2.45,14.4,5,.25,.5,concrete);
 box(scene,0,-1.1,19.5,3.8,.22,7,concrete);box(scene,-2,-.25,19.5,.22,2.8,7,concrete);box(scene,2,-.25,19.5,.22,2.8,7,concrete);
 for(let i=0;i<9;i++){const z=17.2+i*.68,y=-.15-i*.31;box(scene,0,y,z,2.6,.18,.62,concrete)}
 // Underground room, floor and walls.
 box(scene,0,-4.1,27,12,.3,12,concrete);box(scene,0,-2.1,33,12,4,.3,concrete);box(scene,-6,-2.1,27,.3,4,12,concrete);box(scene,6,-2.1,27,.3,4,12,concrete);box(scene,0,-2.1,21,.3,4,.3,concrete);
 // Ceiling beams, lamps and a supply crate.
 for(let x=-4;x<=4;x+=2)box(scene,x,-.15,27,.12,.18,11,metal);
 const lamp= new THREE.PointLight(0xffd49a,32,12);lamp.position.set(0,-.8,27);scene.add(lamp);
 box(scene,-3,-3.35,29,1.4,1.2,1.2,wood);
 // GP-5 mask: filter canister and rubber facepiece assembled from primitives.
 const mask=new THREE.Group();mask.position.set(2,-3.55,25.2);scene.add(mask);
 const rubber=new THREE.Mesh(new THREE.SphereGeometry(.48,20,16),mat(0x303b32));rubber.scale.set(.85,1,.62);rubber.castShadow=true;mask.add(rubber);
 const lensMat=mat(0x9cae9c,.2);for(const x of [-.22,.22]){const lens=new THREE.Mesh(new THREE.SphereGeometry(.16,16,12),lensMat);lens.position.set(x,.12,.35);mask.add(lens)}
 const filter=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.42,16),metal);filter.rotation.x=Math.PI/2;filter.position.set(0,-.25,.48);mask.add(filter);
 return {mask,opened:false,isNearEntrance:p=>Math.abs(p.x)<3&&p.z>13&&p.z<17.5&&p.y<3,isNearMask:p=>Math.abs(p.x-2)<1.6&&Math.abs(p.z-25.2)<2&&p.y<-.8,openBunker(){this.opened=true},removeMask(){scene.remove(mask)},floorAt(p){if(p.z>17&&p.z<23&&p.x>-1.6&&p.x<1.6)return -Math.max(0,(p.z-17)*.45);if(p.z>=23&&p.z<33&&p.x>-5.8&&p.x<5.8)return -3.95;return 0},isSolid(p){return Math.abs(p.x)>48||Math.abs(p.z)>48}};
}
function house(scene,x,z,wall,roof,wood,glass){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);box(g,0,1.5,0,7,3.0,6,wall);box(g,0,3.35,0,7.5,.25,6.5,wood);const r=box(g,0,4.15,0,7.7,1.5,6.7,roof);r.rotation.z=.0;box(g,0,.75,3.04,1.2,1.5,.08,wood);for(const xx of [-2.2,2.2]){box(g,xx,1.9,3.06,1.15,1.0,.08,glass);box(g,xx,1.9,3.12,.08,1.1,.05,wood);box(g,xx,1.9,3.12,1.2,.08,.05,wood)}}
function tree(scene,x,z,wood,leaf){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.25,2.2,7),wood);trunk.position.y=1.1;trunk.castShadow=true;g.add(trunk);for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05-i*.13,1),mat(0x4e6947+i*0x030302));crown.position.set((Math.random()-.5)*.4,2.4+i*.48,(Math.random()-.5)*.4);crown.castShadow=true;g.add(crown)}}