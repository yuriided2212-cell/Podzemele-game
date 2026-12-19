import * as THREE from 'three';
function mat(color,roughness=1,extra={}){return new THREE.MeshStandardMaterial({color,roughness,...extra})}
function box(parent,x,y,z,sx,sy,sz,material){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cylinder(parent,x,y,z,r1,r2,h,material,segments=16,rotation=null){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(x,y,z);if(rotation)m.rotation.set(...rotation);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function texture(color,noise=0){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,256,256);for(let i=0;i<1800;i++){g.fillStyle=`rgba(20,25,18,${Math.random()*noise})`;g.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random()*3)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(8,8);return t}
export function createWorld(scene){
 const grass=mat(0x687b55);grass.map=texture('#71835d',.14);const road=mat(0x454947);road.map=texture('#4c504d',.12);const concrete=mat(0x777a72);concrete.map=texture('#85877f',.18);const brick=mat(0x805b49);brick.map=texture('#896452',.18);const roof=mat(0x45413c),wood=mat(0x66513b),glass=mat(0x283e43,.25),dark=mat(0x171b19),metal=mat(0x68716d,.55);
 const ground=box(scene,0,-.3,0,110,.5,110,grass);ground.receiveShadow=true;
 box(scene,0,-.02,0,8,.08,110,road);box(scene,0,.03,0,1.2,.02,110,mat(0xb2a98c));
 for(let i=0;i<9;i++){const z=-38+i*10;house(scene,-12,z,brick,roof,wood,glass);house(scene,13,z+4,concrete,roof,wood,glass)}
 for(let i=0;i<34;i++){const x=(i%2?1:-1)*(7+Math.random()*22),z=-48+Math.random()*96;tree(scene,x,z,wood,grass)}
 for(let z=-35;z<42;z+=2.2){box(scene,-5,.55,z,.12,1.1,.12,wood);box(scene,-5,.35,z,.12,.1,.12,wood);box(scene,-5,.8,z,.12,.1,.12,wood)}
 for(let z=-35;z<40;z+=18){box(scene,5,3,z,.18,6,.18,wood);box(scene,5,5.9,z,.8,.12,.12,metal)}
 // Reinforced concrete entrance and a real stepped descent.
 box(scene,0,.18,17,7,.35,6,concrete);box(scene,0,1.2,14.4,4.6,2.4,.35,concrete);box(scene,0,2.45,14.4,5,.25,.5,concrete);
 box(scene,0,-1.1,19.5,3.8,.22,7,concrete);box(scene,-2,-.25,19.5,.22,2.8,7,concrete);box(scene,2,-.25,19.5,.22,2.8,7,concrete);
 for(let i=0;i<9;i++){const z=17.2+i*.68,y=-.15-i*.31;box(scene,0,y,z,2.6,.18,.62,concrete)}
 // Bunker: thick poured-concrete shell, sealed ceiling and tiled floor.
 const wall=mat(0x777b76,.96),floor=mat(0x555b58,.9),stripe=mat(0xc0b78e,.8),paint=mat(0x9a9d91,.95);
 box(scene,0,-4.1,27,12,.3,12,floor);box(scene,0,-.12,27,12,.28,12,wall);
 box(scene,0,-2.1,33,12,4,.3,wall);box(scene,-6,-2.1,27,.3,4,12,wall);box(scene,6,-2.1,27,.3,4,12,wall);
 // Entrance opening, reinforced jambs and heavy blast door at the far wall.
 box(scene,-4.4,-2.1,21,.3,4,.3,wall);box(scene,4.4,-2.1,21,.3,4,.3,wall);
 box(scene,0,-.25,21,9,.3,.3,wall);box(scene,0,-3.95,21,9,.3,.3,wall);
 box(scene,0,-2.15,32.78,3.2,3.5,.08,metal);box(scene,0,-2.15,32.7,2.8,3.1,.1,dark);
 for(let x=-1.25;x<=1.25;x+=.5){box(scene,x,-2.15,32.61,.045,2.95,.05,metal)}
 box(scene,1.15,-2.15,32.48,.08,.5,.18,stripe);cylinder(scene,1.1,-2.15,32.35,.07,.07,.16,metal,12,[Math.PI/2,0,0]);
 // Yellow-black safety border and floor plates.
 for(let x=-5;x<=5;x+=1){box(scene,x,-3.925,22,.86,.025,.035,x%2?stripe:dark)}
 for(let z=23;z<=31;z+=2){for(let x=-4;x<=4;x+=2)box(scene,x,-3.94,z,1.85,.018,1.85,mat(0x626762,.95))}
 // Structural ceiling beams and wall-mounted ventilation ducts.
 for(let x=-4.5;x<=4.5;x+=1.5)box(scene,x,-.32,27,.13,.22,11,metal);
 cylinder(scene,-5.25,-.65,26.8,.16,.16,10,metal,16,[Math.PI/2,0,0]);
 cylinder(scene,5.15,-.7,27,.12,.12,9,metal,16,[Math.PI/2,0,0]);
 for(let z=23;z<32;z+=1.5){box(scene,-5.72,-1.25,z,.22,.06,.06,stripe)}
 // Electrical conduit and junction boxes.
 cylinder(scene,-5.55,-1.1,27,.045,.045,9,metal,10,[Math.PI/2,0,0]);
 box(scene,-5.55,-1.35,24,.35,.42,.18,metal);box(scene,-5.55,-1.35,24,.2,.24,.2,dark);
 // Four proper industrial ceiling fixtures with emissive diffusers and warm pools of light.
 const glow=mat(0xffe6b5,.25,{emissive:0xffbd69,emissiveIntensity:2.2});
 for(const [x,z] of [[-3.8,23.5],[3.8,23.5],[-3.8,30.5],[3.8,30.5]]){
   box(scene,x,-.48,z,1.25,.12,.48,dark);box(scene,x,-.56,z,1.05,.055,.34,glow);
   for(const dx of [-.48,.48])box(scene,x+dx,-.49,z,.045,.09,.38,metal);
   const light=new THREE.PointLight(0xffd49a,9,9,2);light.position.set(x,-.85,z);scene.add(light);
 }
 const emergencyGlow=mat(0xff5b38,.3,{emissive:0xc52c16,emissiveIntensity:1.5});
 box(scene,0,-.65,21.4,.75,.22,.12,dark);box(scene,0,-.65,21.31,.48,.12,.04,emergencyGlow);
 const emergency=new THREE.PointLight(0xff5938,1.8,3);emergency.position.set(0,-1.1,22);scene.add(emergency);
 // Wall-mounted shelves, labelled supply crates, bench and water drums.
 box(scene,-4.9,-2.55,29,1.5,.12,2.8,metal);box(scene,-4.9,-1.65,29,1.5,.12,2.8,metal);
 for(const z of [27.8,30.2])box(scene,-4.9,-2.1,z,.1,.9,.1,metal);
 for(let i=0;i<3;i++){const crate=box(scene,-4.85,-3.25,27.9+i*.85,.72,.72,.68,wood);box(scene,-4.85,-2.88,27.9+i*.85,.74,.05,.7,stripe)}
 box(scene,3.9,-3.35,29,2.4,.16,2.2,wood);for(const x of [3,4.8])for(const z of [28.2,29.8])box(scene,x,-3.7,z,.12,.7,.12,metal);
 for(const z of [26.2,27.2]){cylinder(scene,4.8,-3.25,z,.38,.38,.72,metal,20);cylinder(scene,4.8,-2.87,z,.32,.32,.06,dark,20)}
 // GP-5 gas mask: olive rubber facepiece, raised circular eyepiece rims,
 // clear lenses, filter connector, metal canister and adjustable head straps.
 const mask=new THREE.Group();mask.position.set(1.7,-3.45,25.2);scene.add(mask);
 const rubber=mat(0x303b2b,.88),rubberDark=mat(0x1d261d,.9),lens=mat(0x8fa99b,.18,{metalness:.18}),filterPaint=mat(0x59645b,.62);
 const face=new THREE.Mesh(new THREE.SphereGeometry(.52,28,20),rubber);face.scale.set(.88,1,.62);face.castShadow=true;mask.add(face);
 // Nose and chin shaping.
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.2,16,12),rubber);nose.scale.set(.75,1.25,.75);nose.position.set(0,-.16,.36);mask.add(nose);
 for(const x of [-.235,.235]){
   const rim=new THREE.Mesh(new THREE.TorusGeometry(.19,.045,10,28),rubberDark);rim.position.set(x,.16,.39);mask.add(rim);
   const eye=new THREE.Mesh(new THREE.CircleGeometry(.155,24),lens);eye.position.set(x,.16,.405);mask.add(eye);
   const glint=new THREE.Mesh(new THREE.SphereGeometry(.035,8,8),mat(0xdce9dc,.15,{emissive:0x34483e,emissiveIntensity:.3}));glint.position.set(x-.045,.205,.425);mask.add(glint);
 }
 // Front filter threaded mount and large cylindrical charcoal canister.
 const mount=cylinder(mask,0,-.3,.48,.18,.18,.13,metal,24,[Math.PI/2,0,0]);
 const can=cylinder(mask,0,-.48,.62,.19,.16,.48,filterPaint,24,[Math.PI/2,0,0]);
 for(let i=0;i<5;i++){const rib=cylinder(mask,0,-.48,.39+i*.095,.195,.195,.025,metal,24,[Math.PI/2,0,0]);}
 const cap=cylinder(mask,0,-.48,.88,.17,.17,.06,dark,24,[Math.PI/2,0,0]);
 // Head harness straps visible along the sides and over the crown.
 for(const side of [-1,1]){
   const strap=box(mask,side*.43,-.02,-.02,.075,.62,.12,rubberDark);strap.rotation.z=side*-.22;
   const buckle=box(mask,side*.49,-.25,.05,.13,.12,.08,metal);
   const rear=box(mask,side*.42,.27,-.23,.09,.42,.1,rubberDark);rear.rotation.z=side*.45;
 }
 const crown=new THREE.Mesh(new THREE.TorusGeometry(.39,.045,8,24,Math.PI),rubberDark);crown.rotation.set(Math.PI/2,0,0);crown.position.set(0,.35,-.12);mask.add(crown);
 return {mask,opened:false,isNearEntrance:p=>Math.abs(p.x)<3&&p.z>13&&p.z<17.5&&p.y<3,isNearMask:p=>Math.abs(p.x-1.7)<1.7&&Math.abs(p.z-25.2)<2&&p.y<-.8,openBunker(){this.opened=true},removeMask(){scene.remove(mask)},floorAt(p){if(p.z>17&&p.z<23&&p.x>-1.6&&p.x<1.6)return -Math.max(0,(p.z-17)*.45);if(p.z>=23&&p.z<33&&p.x>-5.8&&p.x<5.8)return -3.95;return 0},isSolid(p){return Math.abs(p.x)>48||Math.abs(p.z)>48}};
}
function house(scene,x,z,wall,roof,wood,glass){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);box(g,0,1.5,0,7,3.0,6,wall);box(g,0,3.35,0,7.5,.25,6.5,wood);const r=box(g,0,4.15,0,7.7,1.5,6.7,roof);r.rotation.z=.0;box(g,0,.75,3.04,1.2,1.5,.08,wood);for(const xx of [-2.2,2.2]){box(g,xx,1.9,3.06,1.15,1.0,.08,glass);box(g,xx,1.9,3.12,.08,1.1,.05,wood);box(g,xx,1.9,3.12,1.2,.08,.05,wood)}}
function tree(scene,x,z,wood,leaf){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.25,2.2,7),wood);trunk.position.y=1.1;trunk.castShadow=true;g.add(trunk);for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05-i*.13,1),mat(0x4e6947+i*0x030302));crown.position.set((Math.random()-.5)*.4,2.4+i*.48,(Math.random()-.5)*.4);crown.castShadow=true;g.add(crown)}}
