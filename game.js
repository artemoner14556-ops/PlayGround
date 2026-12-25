import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const host=document.getElementById('game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x88b9d8);scene.fog=new THREE.FogExp2(0x91bdd8,.008);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,500);camera.position.set(0,2.8,9);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe6f4ff,0x61727a,2.2));const sun=new THREE.DirectionalLight(0xfff1cf,4.2);sun.position.set(-28,38,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-80;sun.shadow.camera.right=80;sun.shadow.camera.top=80;sun.shadow.camera.bottom=-80;scene.add(sun);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(180,180),new THREE.MeshStandardMaterial({color:0x4a5559,roughness:.55,metalness:.12}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const grid=new THREE.GridHelper(180,90,0x284357,0x162735);grid.position.y=.012;scene.add(grid);

// realistic dense city massing
for(let i=-70;i<75;i+=12){const h=12+((i*7)%17+17)%17;const b=new THREE.Mesh(new THREE.BoxGeometry(9,h,9),new THREE.MeshStandardMaterial({color:0x1a2630,roughness:.62,metalness:.32}));b.position.set(i,h/2,-35-Math.abs((i*13)%18));b.castShadow=b.receiveShadow=true;scene.add(b);for(let y=4;y<h;y+=4){const win=new THREE.Mesh(new THREE.BoxGeometry(7.2,.09,.08),new THREE.MeshBasicMaterial({color:y%8===0?0xffc86b:0x74a9cc}));win.position.set(i,y,-30.45-Math.abs((i*13)%18));scene.add(win)}}
for(let i=0;i<18;i++){const x=(i%6)*12-30,z=-i*9+20;const pyl=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,8,6),new THREE.MeshStandardMaterial({color:0x263b49,metalness:.7,roughness:.38}));pyl.position.set(x,4,z);pyl.castShadow=true;scene.add(pyl);}
const ring=new THREE.Mesh(new THREE.TorusGeometry(6,.12,8,48),new THREE.MeshBasicMaterial({color:0xff3b4f,transparent:true,opacity:.8}));ring.position.set(0,7,-18);scene.add(ring);

// stylized hero
const hero=new THREE.Group();const suit=new THREE.MeshStandardMaterial({color:0x101a27,roughness:.38,metalness:.3});const redMat=new THREE.MeshStandardMaterial({color:0xb41424,roughness:.38,metalness:.15});
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.72,1.25,5,10),suit);torso.position.y=1.5;torso.castShadow=true;hero.add(torso);const chest=new THREE.Mesh(new THREE.BoxGeometry(.78,.25,.12),redMat);chest.position.set(0,1.8,.65);hero.add(chest);
const head=new THREE.Mesh(new THREE.SphereGeometry(.48,20,16),redMat);head.position.set(0,3.05,.12);head.scale.z=.82;head.castShadow=true;hero.add(head);const lensMat=new THREE.MeshStandardMaterial({color:0xbfeaff,emissive:0x67b9e4,emissiveIntensity:.8,roughness:.1});for(const s of [-1,1]){const lens=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),lensMat);lens.position.set(s*.22,3.1,.48);lens.scale.set(.7,1.15,.25);lens.rotation.z=s*.35;hero.add(lens)}
for(const s of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.22,1.15,4,8),redMat);arm.position.set(s*.95,1.65,0);arm.rotation.z=s*.18;arm.castShadow=true;hero.add(arm);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.28,1.35,4,8),suit);leg.position.set(s*.38,.55,-.05);leg.rotation.z=s*.08;leg.castShadow=true;hero.add(leg)}
hero.position.set(-7,0,3);scene.add(hero);

const drones=[];for(let i=0;i<9;i++){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.OctahedronGeometry(.55),new THREE.MeshStandardMaterial({color:0x26384a,emissive:0x0a1d2b,metalness:.8,roughness:.25}));g.add(body);const eye=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),new THREE.MeshBasicMaterial({color:0xff3048}));eye.position.z=.5;g.add(eye);g.position.set((i%3-1)*7,2.2+Math.sin(i)*1.3,-8-i*4);g.userData.dead=false;scene.add(g);drones.push(g)}

let playing=false,keys={},yaw=0,pitch=0,health=100,ammo=100,kills=0,lastShot=0,mouseLocked=false,webSwing=false,webLine=null;
const menu=document.getElementById('menu'),hud=document.getElementById('hud');
function start(){playing=true;menu.classList.add('hidden');hud.style.display='block';renderer.domElement.requestPointerLock?.();}
document.getElementById('play').onclick=start;
document.addEventListener('pointerlockchange',()=>mouseLocked=(document.pointerLockElement===renderer.domElement));
window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'&&playing){playing=false;menu.classList.remove('hidden');hud.style.display='none';document.exitPointerLock?.()}});window.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('mousemove',e=>{if(playing&&mouseLocked){yaw-=e.movementX*.0025;pitch-=e.movementY*.0021;pitch=Math.max(-.55,Math.min(.55,pitch))}});

function shoot(){const now=performance.now();if(now-lastShot<110||ammo<=0)return;lastShot=now;ammo-=2;document.getElementById('ammo').style.width=ammo+'%';
 const dir=new THREE.Vector3();camera.getWorldDirection(dir);const origin=camera.position.clone();const ray=new THREE.Raycaster(origin,dir,.1,100);const hit=ray.intersectObjects(drones,false)[0];
 if(hit){let d=hit.object.parent;if(!d.userData.dead){d.userData.dead=true;d.visible=false;kills++;document.getElementById('kills').textContent=String(kills).padStart(3,'0')+' / 12';toast(kills>=9?'Сектор очищен':'Паутина захватила цель')}}
 const anchor=origin.clone().add(dir.clone().multiplyScalar(12));if(webLine)scene.remove(webLine);const lineGeo=new THREE.BufferGeometry().setFromPoints([hero.position.clone().add(new THREE.Vector3(0,2.8,.7)),anchor]);webLine=new THREE.Line(lineGeo,new THREE.LineBasicMaterial({color:0xddefff,transparent:true,opacity:.9}));scene.add(webLine);webSwing=true;setTimeout(()=>{if(webLine){scene.remove(webLine);webLine=null}webSwing=false},620);
 const flash=new THREE.PointLight(0x70cfff,12,8);flash.position.copy(origin);scene.add(flash);setTimeout(()=>scene.remove(flash),40)
}
window.addEventListener('mousedown',e=>{if(playing&&e.pointerType!=='touch'){if(!mouseLocked)renderer.domElement.requestPointerLock?.();else shoot()}});
const isCoarse=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;if(isCoarse)document.getElementById('hud').classList.add('touch');
let touchMove={x:0,y:0};const joystick=document.getElementById('joystick'),stick=document.getElementById('stick');
if(joystick){const joy=e=>{const r=joystick.getBoundingClientRect();const t=e.touches[0];const dx=t.clientX-(r.left+r.width/2),dy=t.clientY-(r.top+r.height/2);const m=Math.hypot(dx,dy),max=42,x=dx/(m>max?m/max:1),y=dy/(m>max?m/max:1);stick.style.transform=`translate(${x}px,${y}px)`;touchMove.x=x/max;touchMove.y=y/max};joystick.addEventListener('touchstart',joy,{passive:false});joystick.addEventListener('touchmove',e=>{e.preventDefault();joy(e)},{passive:false});joystick.addEventListener('touchend',()=>{touchMove={x:0,y:0};stick.style.transform='translate(0,0)'},{passive:true})}
document.getElementById('touchShoot')?.addEventListener('touchstart',e=>{e.preventDefault();shoot()},{passive:false});document.getElementById('touchJump')?.addEventListener('touchstart',e=>{e.preventDefault();keys.Space=true;setTimeout(()=>keys.Space=false,260)},{passive:false});document.getElementById('touchSwing')?.addEventListener('touchstart',e=>{e.preventDefault();shoot()},{passive:false});
function toast(t){const el=document.getElementById('toast');el.textContent=t;el.style.display='block';clearTimeout(el.hide);el.hide=setTimeout(()=>el.style.display='none',1300)}

// Wrist-mounted web launcher: 9 modules x 1000 variants = 9000 parts
const categories=['МАТЕРИНСКАЯ ПЛАТА','БАК','ПРОЦЕССОР','НАСОС','СПУСКОВОЙ МЕХАНИЗМ','ДУЛО','КУЛЕР','ИСТОЧНИК ПИТАНИЯ','КРЕПЛЁЖ НА ЗАПЯСТЬЕ'];
const icons=['▦','▤','⬢','◉','⌘','▱','❋','ϟ','⬡'];
const types=document.getElementById('types'),parts=document.getElementById('parts');
let activeType=0,selectedPart=null;
const assembly={strength:76,speed:58,stability:82,range:55};
const equipped={};
const textureFamilies=['Titanium','Carbon','Brass','Aluminum','Polymer','Steel','Ceramic','Graphene','Tactical'];
const compatibilityKeys=['A','B','C','D','E','F','G','H','I'];
function partStats(n,type){const seed=(type+1)*100000+n*0.618033;return{strength:Math.round(8+((seed*11)%13)),speed:Math.round(5+((seed*17)%15)),stability:Math.round(6+((seed*19)%14)),range:Math.round(5+((seed*23)%18)),weight:Math.round(1+(n%7)),texture:textureFamilies[(n+type*3)%textureFamilies.length],compatibility:[compatibilityKeys[type],compatibilityKeys[(type+n)%9],compatibilityKeys[(type+n*3)%9]]}}
function updateAssembly(){assembly.strength=76;assembly.speed=58;assembly.stability=82;assembly.range=55;Object.entries(equipped).forEach(([type,n])=>{const s=partStats(n,Number(type));assembly.strength+=s.strength*(Number(type)%3===0?1.4:1);assembly.speed+=s.speed*(Number(type)%2?1.1:.8);assembly.stability+=s.stability*(Number(type)===9?1.5:1);assembly.range+=s.range*(Number(type)>=7?1.25:.75)});['st1','st2','st3'].forEach((id,i)=>document.getElementById(id).style.width=Math.min(100,[assembly.strength,assembly.speed,assembly.stability][i])+'%')}
let partPage=0;
function renderTypes(){types.innerHTML='';categories.forEach((c,i)=>{const el=document.createElement('div');el.className='type'+(i===activeType?' active':'');el.textContent=c+' 1000';el.onclick=()=>{activeType=i;partPage=0;owned=false;renderTypes();renderParts()};types.appendChild(el)})}
function renderParts(){parts.innerHTML='';const base=partPage*9;for(let i=0;i<9;i++){const n=base+i+1;const s=partStats(n,activeType);const compatible=equippedCompatibility(n,activeType);const el=document.createElement('div');el.className='part texture-card'+(i===0?' selected':'');el.innerHTML=`<span class="shop-tag">${(n*137%850)+150} КР</span><i style="border-radius:${n%2?50:8}%" title="${s.texture}">${icons[activeType]}</i><b class="shop-name">${cName(activeType)} ${n}</b><small>${s.texture} · ${compatible?'СОВМЕСТИМО':'ПРОВЕРИТЬ'} · +${s.speed}В</small>`;el.onclick=()=>{document.querySelectorAll('.part').forEach(p=>p.classList.remove('selected'));el.classList.add('selected');selectedPart=n;document.getElementById('partName').textContent=cName(activeType)+' '+n+' // '+s.texture+' // '+s.compatibility.join('-');updatePreviewStats(n)};parts.appendChild(el)};selectedPart=base+1}
function equippedCompatibility(n,type){const s=partStats(n,type);return Object.entries(equipped).every(([otherType,otherN])=>{const a=s.compatibility;const b=partStats(otherN,Number(otherType)).compatibility;return a.some(k=>b.includes(k))||Number(otherType)===type})}
function nextPartPage(){partPage=(partPage+1)%112;renderParts()};function prevPartPage(){partPage=(partPage+111)%112;renderParts()}
function updatePreviewStats(n){const s=partStats(n,activeType);document.getElementById('st1').style.width=Math.min(100,assembly.strength+s.strength)+'%';document.getElementById('st2').style.width=Math.min(100,assembly.speed+s.speed)+'%';document.getElementById('st3').style.width=Math.min(100,assembly.stability+s.stability)+'%'}
function cName(i){return ['MB','TANK','CPU','PUMP','TRIGGER','BARREL','COOLER','POWER','WRIST'][i]}
renderTypes();renderParts();
const forge=document.getElementById('forge');let owned=false,installed=false;document.getElementById('forgeBtn').onclick=()=>forge.style.display='block';document.getElementById('closeForge').onclick=()=>forge.style.display='none';document.getElementById('buyPart').onclick=()=>{owned=true;toast('Деталь '+(selectedPart||1)+' куплена')};document.getElementById('prevPart').onclick=()=>prevPartPage();document.getElementById('nextPart').onclick=()=>nextPartPage();
document.getElementById('equip').onclick=()=>{if(!owned){toast('Сначала купите выбранную деталь');return}if(!equippedCompatibility(selectedPart,activeType)){toast('Несовместимая текстура или интерфейс');return}equipped[activeType]=selectedPart;owned=false;installed=true;const mount=document.getElementById('mountPart');mount.classList.add('attached');mount.style.background='linear-gradient(135deg,#9fb6bf,#26343d)';document.querySelectorAll('.bolt').forEach(b=>b.classList.add('turning'));updateAssembly();setTimeout(()=>document.querySelectorAll('.bolt').forEach(b=>b.classList.remove('turning')),1000);toast('Крепление установлено и параметры сборки обновлены')};
const costumes=[['Классика',0xb41424,0x101a27],['Комикс 616',0xd62a28,0x17243a],['Кино — железный',0xa51b29,0x1d2634],['Scarlet',0xbd2b30,0x8d1d25],['Symbiote',0x111119,0x25252d],['Noir',0x2d2d31,0x111216],['Advanced',0xd13a43,0x191d24],['Miles',0x15171c,0xd71e32],['Future',0x9f1b2d,0x262f3b],['Spider-UK',0x1a5587,0xd32d39],['2099',0x16475f,0x9a1724],['Pavitr',0xff7b43,0x1748a1]];
const costumeGrid=document.getElementById('costumeGrid');costumes.forEach((c,i)=>{const el=document.createElement('button');el.className='costume'+(i===0?' active':'');el.innerHTML=`<span style="color:${'#'+c[1].toString(16).padStart(6,'0')}">◆</span>&nbsp; ${c[0]}`;el.onclick=()=>{document.querySelectorAll('.costume').forEach(p=>p.classList.remove('active'));el.classList.add('active');suit.color.setHex(c[2]);redMat.color.setHex(c[1]);toast(c[0]+': костюм активен')};costumeGrid.appendChild(el)});
const costumesPanel=document.getElementById('costumes');document.getElementById('costumeBtn').onclick=()=>costumesPanel.style.display='block';document.getElementById('closeCostumes').onclick=()=>costumesPanel.style.display='none';

function animate(t){requestAnimationFrame(animate);const dt=Math.min(.02,(t-(animate.last||t))*.001);animate.last=t;
 hero.position.y=Math.sin(t*.0018)*.04;hero.rotation.y=-.25+Math.sin(t*.0005)*.08;
 drones.forEach((d,i)=>{if(!d.userData.dead){d.rotation.y+=dt*.9;d.position.y+=Math.sin(t*.001+i)*.003;d.lookAt(camera.position)}});
 ring.rotation.z=t*.0002;
 if(playing){const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let move=new THREE.Vector3();if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);move.addScaledVector(forward,-touchMove.y);move.addScaledVector(right,touchMove.x);if(move.lengthSq()){const speed=dt*(keys.ShiftLeft||touchMove.y<-.8?15:7);hero.position.add(move.normalize().multiplyScalar(speed))}hero.rotation.y=THREE.MathUtils.lerp(hero.rotation.y,yaw+Math.PI,.18);const back=new THREE.Vector3(Math.sin(yaw)*7,3.4,Math.cos(yaw)*7);const targetCamera=hero.position.clone().add(back);targetCamera.y+=pitch*5;camera.position.lerp(targetCamera,1-Math.pow(.001,dt));const look=hero.position.clone().add(new THREE.Vector3(0,2.1,0));camera.lookAt(look);if(keys.Space){hero.position.y+=dt*4}else if(webSwing){hero.position.y+=dt*6}else{hero.position.y=THREE.MathUtils.lerp(hero.position.y,0,.08)}hero.position.y=Math.max(0,Math.min(34,hero.position.y))}
 renderer.render(scene,camera)}animate(0);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
