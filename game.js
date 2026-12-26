import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

function createRenderer(canvas,options={}){
 try{
  const context=canvas.getContext('webgl2',{antialias:options.antialias!==false,alpha:options.alpha===true,powerPreference:options.powerPreference||'high-performance'});
  if(!context)throw new Error('WebGL2 is unavailable');
  return{renderer:new THREE.WebGLRenderer({...options,canvas,context}),fallback:false};
 }catch(error){
  canvas.style.background='radial-gradient(ellipse at 68% 34%,rgba(62,112,139,.75),transparent 40%),linear-gradient(145deg,#172b3b,#080d16 68%)';
  const fallback={domElement:canvas,isFallback:true,shadowMap:{enabled:false,type:null},setPixelRatio(){},setSize(w,h){canvas.width=Math.max(1,Math.floor(w));canvas.height=Math.max(1,Math.floor(h));canvas.style.width=`${w}px`;canvas.style.height=`${h}px`},render(){}};
  return{renderer:fallback,fallback:true};
 }
}
const host=document.getElementById('game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x88b9d8);scene.fog=new THREE.FogExp2(0x91bdd8,.008);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,500);camera.position.set(0,2.8,9);
const mainRenderer=createRenderer(document.createElement('canvas'),{antialias:true,powerPreference:'high-performance'});const renderer=mainRenderer.renderer;renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;host.appendChild(renderer.domElement);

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

function shoot(){const now=performance.now();if(now-lastShot<110||ammo<=0)return;lastShot=now;ammo-=2;tone('shot');document.getElementById('ammo').style.width=ammo+'%';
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

// Wrist-mounted web launcher: 16 modules x 625 variants = 10000 parts
const categories=['КУЛЕР','МАТЕРИНСКАЯ ПЛАТА','ПРОЦЕССОР','БАК ПАУТИНЫ','ДУЛО','ИСТОЧНИК ПИТАНИЯ','КОРПУС-КРЕПЛЕНИЕ','НАСОС','СПУСКОВОЙ МЕХАНИЗМ','КРЕПЛЕНИЕ ЗАПЯСТЬЯ','РЕГУЛЯТОР ДАВЛЕНИЯ','ФИЛЬТР','ПАУТИННЫЙ РЕЗЕРВУАР','КАБЕЛЬНАЯ СИСТЕМА','МАНОМЕТР','РАДИАТОР'];
const icons=['❋','▦','⬢','▤','▱','ϟ','⬡','◉','⌘','⊙','≋','◍','▣','⌇','◴','♨'];
const types=document.getElementById('types'),parts=document.getElementById('parts');
let activeType=0,selectedPart=null;
const assembly={strength:76,speed:58,stability:82,range:55};
const equipped={};
const textureFamilies=['Titanium','Carbon','Brass','Aluminum','Polymer','Steel','Ceramic','Graphene','Tactical'];
const compatibilityKeys=['A','B','C','D','E','F','G','H','I'];
function partStats(n,type){const seed=(type+1)*100000+n*0.618033;return{strength:Math.round(8+((seed*11)%13)),speed:Math.round(5+((seed*17)%15)),stability:Math.round(6+((seed*19)%14)),range:Math.round(5+((seed*23)%18)),weight:Math.round(1+(n%7)),fireRate:Math.round(40+(n*7+type*11)%61),spread:Math.round(2+(n*5+type)%18),heat:Math.round(8+(n*3+type*7)%36),texture:textureFamilies[(n+type*3)%textureFamilies.length],compatibility:[compatibilityKeys[type%9],compatibilityKeys[(type+n)%9],compatibilityKeys[(type+n*3)%9]]}}
function updateAssembly(){assembly.strength=76;assembly.speed=58;assembly.stability=82;assembly.range=55;Object.entries(equipped).forEach(([type,n])=>{const s=partStats(n,Number(type));assembly.strength+=s.strength*(Number(type)%3===0?1.4:1);assembly.speed+=s.speed*(Number(type)%2?1.1:.8);assembly.stability+=s.stability*(Number(type)===9?1.5:1);assembly.range+=s.range*(Number(type)>=7?1.25:.75)});['st1','st2','st3','st6'].forEach((id,i)=>{const values=[assembly.strength,assembly.speed,assembly.stability,assembly.range];document.getElementById(id).style.width=Math.min(100,values[i])+'%'})}
let partPage=0;
const pageCount=Math.ceil(625/9);
function renderTypes(){types.innerHTML='';categories.forEach((c,i)=>{const el=document.createElement('div');el.className='type'+(i===activeType?' active':'');el.textContent=c+' 625';el.onclick=()=>{activeType=i;partPage=0;owned=false;renderTypes();renderParts();showForgePreview(selectedPart||1,activeType);tone('click')};types.appendChild(el)})}
function renderParts(){parts.innerHTML='';const base=partPage*9;for(let i=0;i<9;i++){const n=base+i+1;if(n>625)break;const s=partStats(n,activeType);const compatible=equippedCompatibility(n,activeType);const el=document.createElement('div');el.className='part texture-card'+(i===0?' selected':'');el.draggable=true;el.dataset.part=n;el.innerHTML=`<span class="shop-tag">${(n*137%850)+150} КР</span><i style="border-radius:${n%2?50:8}%" title="${s.texture}">${icons[activeType]}</i><b class="shop-name">${cName(activeType)} ${n}</b><small>${s.texture} · ${compatible?'СОВМЕСТИМО':'ПРОВЕРИТЬ'} · +${s.speed}В</small>`;el.onclick=()=>selectPart(el,n);el.ondragstart=e=>{e.dataTransfer.setData('text/plain',String(n));selectPart(el,n)};parts.appendChild(el)};selectedPart=base+1;selectPart(parts.firstElementChild,selectedPart)}
function selectPart(el,n){if(!el)return;document.querySelectorAll('.part').forEach(p=>p.classList.remove('selected'));el.classList.add('selected');selectedPart=n;const s=partStats(n,activeType);document.getElementById('partName').textContent=cName(activeType)+' '+n+' // '+s.texture+' // '+s.compatibility.join('-');updatePreviewStats(n);showForgePreview(n,activeType)}
function equippedCompatibility(n,type){const s=partStats(n,type);return Object.entries(equipped).every(([otherType,otherN])=>{const a=s.compatibility;const b=partStats(otherN,Number(otherType)).compatibility;return a.some(k=>b.includes(k))||Number(otherType)===type})}
function nextPartPage(){partPage=(partPage+1)%pageCount;renderParts()};function prevPartPage(){partPage=(partPage+pageCount-1)%pageCount;renderParts()}
function updatePreviewStats(n){const s=partStats(n,activeType);document.getElementById('st1').style.width=Math.min(100,assembly.strength+s.strength)+'%';document.getElementById('st2').style.width=Math.min(100,assembly.speed+s.speed)+'%';document.getElementById('st3').style.width=Math.min(100,assembly.stability+s.stability)+'%';document.getElementById('st4').style.width=Math.max(5,100-s.spread*4)+'%';document.getElementById('st5').style.width=Math.max(5,100-s.heat)+'%';document.getElementById('st6').style.width=Math.min(100,assembly.range+s.range)+'%'}
function cName(i){return ['КУЛЕР','ПЛАТА','ЦПУ','БАК','ДУЛО','БЛОК ПИТАНИЯ','КОРПУС','НАСОС','СПУСК','КРЕПЛЕНИЕ','РЕГУЛЯТОР','ФИЛЬТР','РЕЗЕРВУАР','КАБЕЛЬ','МАНОМЕТР','РАДИАТОР'][i]}
// Web Audio: generated feedback with no external assets
let audioCtx=null;
function tone(kind='click'){try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.connect(g);g.connect(audioCtx.destination);const now=audioCtx.currentTime;const settings={click:[420,.04,.018],buy:[660,.11,.045],equip:[180,.28,.06],shot:[90,.08,.12],tone:[520,.16,.035]};const [freq,duration,volume]=settings[kind]||settings.click;o.type=kind==='shot'? 'sawtooth':'sine';o.frequency.setValueAtTime(freq,now);if(kind==='equip')o.frequency.exponentialRampToValueAtTime(520,now+duration);g.gain.setValueAtTime(volume,now);g.gain.exponentialRampToValueAtTime(.001,now+duration);o.start(now);o.stop(now+duration)}catch(e){}}

// Dedicated Three.js forge preview
const forge=document.getElementById('forge'),benchStage=document.getElementById('benchStage');
const forgeScene=new THREE.Scene();forgeScene.background=new THREE.Color(0x0b1118);forgeScene.fog=new THREE.Fog(0x0b1118,7,15);
const forgeCamera=new THREE.PerspectiveCamera(38,1,.1,30);forgeCamera.position.set(4.2,3.2,6.2);forgeCamera.lookAt(0,.7,0);
const forgeCanvas=document.getElementById('forgeCanvas');
const forgeRendererState=createRenderer(forgeCanvas,{antialias:true,alpha:false,powerPreference:'high-performance'});const forgeRenderer=forgeRendererState.renderer;forgeRenderer.setPixelRatio(Math.min(devicePixelRatio,1.7));forgeRenderer.shadowMap.enabled=!forgeRendererState.fallback;forgeRenderer.shadowMap.type=THREE.PCFSoftShadowMap;forgeRenderer.toneMapping=THREE.ACESFilmicToneMapping;
forgeScene.add(new THREE.HemisphereLight(0xd8efff,0x49351e,2));const forgeKey=new THREE.DirectionalLight(0xffdfb0,4);forgeKey.position.set(-4,7,5);forgeKey.castShadow=true;forgeScene.add(forgeKey);const forgeFill=new THREE.PointLight(0x66bfff,7,8);forgeFill.position.set(3,2,3);forgeScene.add(forgeFill);
const bench=new THREE.Mesh(new THREE.BoxGeometry(5.8,.24,3.4),new THREE.MeshStandardMaterial({color:0x5e3820,roughness:.72,metalness:.05}));bench.position.y=-.12;bench.receiveShadow=true;bench.castShadow=true;forgeScene.add(bench);
for(let x=-2.5;x<=2.5;x+=.8){const line=new THREE.Mesh(new THREE.BoxGeometry(.018,.012,3.38),new THREE.MeshBasicMaterial({color:0x2d1a10,transparent:true,opacity:.7}));line.position.set(x,.005,0);forgeScene.add(line)}
let forgeModel=new THREE.Group(),forgeStart=0,forgeInstall=false;
function makeForgePart(type,n){const g=new THREE.Group();const hue=new THREE.Color().setHSL((type*.075+n*.002)%1,.65,.48);const mat=new THREE.MeshStandardMaterial({color:hue,roughness:.28,metalness:.72});const dark=new THREE.MeshStandardMaterial({color:0x182532,roughness:.32,metalness:.78});const cyan=new THREE.MeshStandardMaterial({color:0x79cdf7,emissive:0x1a6688,emissiveIntensity:.7,roughness:.18,metalness:.4});
 const add=(geo,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
 if(type===0){const r=add(new THREE.CylinderGeometry(.58,.58,.22,24));r.rotation.x=Math.PI/2;for(let i=0;i<5;i++){const blade=add(new THREE.BoxGeometry(.12,.82,.08,));blade.position.set(Math.cos(i*Math.PI*2/5)*.28,.8+Math.sin(i*Math.PI*2/5)*.28,.05);blade.rotation.z=i*Math.PI*2/5}}
 else if(type===1||type===6){const plate=add(new THREE.BoxGeometry(1.45,.12,1.05),0,.75,0);for(let x=-.5;x<=.5;x+=.5)for(let z=-.3;z<=.3;z+=.3)add(new THREE.BoxGeometry(.22,.12,.18),x,.82,z);}
 else if(type===2||type===14){add(new THREE.BoxGeometry(1.05,.32,.82),0,.75,0);for(let i=-1;i<=1;i+=2)add(new THREE.BoxGeometry(.12,.12,.12),i*.62,.78,0);}
 else if(type===3||type===12){add(new THREE.CylinderGeometry(.72,.72,.95,20),0,.72,0);add(new THREE.TorusGeometry(.72,.06,8,20),0,.95,.4).rotation.x=Math.PI/2}
 else if(type===4||type===7||type===10){add(new THREE.CylinderGeometry(.18,.32,1.35,16),0,.72,0);add(new THREE.CylinderGeometry(.42,.42,.18,16),0,.28,0)}
 else if(type===5||type===8||type===13){add(new THREE.BoxGeometry(.55,1.05,.55),0,.72,0);add(new THREE.BoxGeometry(.9,.12,.18),0,.95,.38)}
 else if(type===9||type===11){add(new THREE.TorusGeometry(.62,.1,10,24),0,.7,0);add(new THREE.BoxGeometry(.18,.9,.18),0,.7,0)}
 else {add(new THREE.BoxGeometry(1.25,.18,.75),0,.55,0);for(let i=-2;i<=2;i++)add(new THREE.BoxGeometry(.09,.75,.09),i*.22,.95,0)}
 g.rotation.y=n*.012;g.scale.setScalar(.75+((n%7)*.025));return g}
function resizeForge(){const r=benchStage.getBoundingClientRect();if(r.width&&r.height){forgeRenderer.setSize(r.width,r.height,false);forgeCamera.aspect=r.width/r.height;forgeCamera.updateProjectionMatrix()}}
function showForgePreview(n,type){if(!n)n=1;forgeScene.remove(forgeModel);forgeModel=makeForgePart(type,n);forgeModel.position.set(0,3.2,-.1);forgeModel.scale.multiplyScalar(.65);forgeModel.visible=true;forgeStart=performance.now();forgeInstall=false;forgeScene.add(forgeModel)}

let activeMode='sandbox',normalCredits=3500;
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-mode]').forEach(x=>x.classList.remove('active'));b.classList.add('active');activeMode=b.dataset.mode;if(activeMode==='sandbox')toast('ПЕСОЧНИЦА: детали бесплатны');if(activeMode==='normal')toast('ОБЫЧНЫЙ РЕЖИМ: '+normalCredits+' КР');if(activeMode==='polygon')toast('ПОЛИГОН: запущены испытательные дроны');tone('click')});

let owned=false,installed=false;
document.getElementById('forgeBtn').onclick=()=>{forge.style.display='block';setTimeout(()=>{resizeForge();showForgePreview(selectedPart||1,activeType)},30)};
document.getElementById('closeForge').onclick=()=>forge.style.display='none';
document.getElementById('buyPart').onclick=()=>{if(activeMode==='sandbox'){owned=true;toast('Песочница: деталь выдана бесплатно')}else{const price=(selectedPart*137%850)+150;if(normalCredits>=price){normalCredits-=price;owned=true;tone('buy');toast('Куплено за '+price+' КР')}else toast('Недостаточно кредита')}};
document.getElementById('prevPart').onclick=()=>prevPartPage();document.getElementById('nextPart').onclick=()=>nextPartPage();
benchStage.addEventListener('dragover',e=>{e.preventDefault();benchStage.classList.add('drag-over')});benchStage.addEventListener('dragleave',()=>benchStage.classList.remove('drag-over'));benchStage.addEventListener('drop',e=>{e.preventDefault();benchStage.classList.remove('drag-over');const n=Number(e.dataTransfer.getData('text/plain'));if(n){selectedPart=n;owned=activeMode==='sandbox';updatePreviewStats(n);showForgePreview(n,activeType);toast(activeMode==='sandbox'?'Деталь готова к установке':'Перетащите, затем купите деталь');}});
document.getElementById('equip').onclick=()=>{if(!owned&&activeMode!=='sandbox'){toast('Сначала купите выбранную деталь');return}if(!equippedCompatibility(selectedPart,activeType)){tone('tone');toast('Несовместимый интерфейс детали');return}equipped[activeType]=selectedPart;owned=false;installed=true;forgeInstall=true;forgeStart=performance.now();forgeModel.position.set(0,3.8,-.1);tone('equip');updateAssembly();toast('Деталь установлена // стыковка завершена')};
const costumes=[['Классика',0xb41424,0x101a27],['Комикс 616',0xd62a28,0x17243a],['Кино — железный',0xa51b29,0x1d2634],['Scarlet',0xbd2b30,0x8d1d25],['Symbiote',0x111119,0x25252d],['Noir',0x2d2d31,0x111216],['Advanced',0xd13a43,0x191d24],['Miles',0x15171c,0xd71e32],['Future',0x9f1b2d,0x262f3b],['Spider-UK',0x1a5587,0xd32d39],['2099',0x16475f,0x9a1724],['Pavitr',0xff7b43,0x1748a1]];
const costumeGrid=document.getElementById('costumeGrid');costumes.forEach((c,i)=>{const el=document.createElement('button');el.className='costume'+(i===0?' active':'');el.innerHTML=`<span style="color:${'#'+c[1].toString(16).padStart(6,'0')}">◆</span>&nbsp; ${c[0]}`;el.onclick=()=>{document.querySelectorAll('.costume').forEach(p=>p.classList.remove('active'));el.classList.add('active');suit.color.setHex(c[2]);redMat.color.setHex(c[1]);toast(c[0]+': костюм активен')};costumeGrid.appendChild(el)});
const costumesPanel=document.getElementById('costumes');document.getElementById('costumeBtn').onclick=()=>costumesPanel.style.display='block';document.getElementById('closeCostumes').onclick=()=>costumesPanel.style.display='none';

// Initialize the catalog only after the forge scene and preview model are ready.
renderTypes();renderParts();

function animate(t){requestAnimationFrame(animate);const dt=Math.min(.02,(t-(animate.last||t))*.001);animate.last=t;
 hero.position.y=Math.sin(t*.0018)*.04;hero.rotation.y=-.25+Math.sin(t*.0005)*.08;
 drones.forEach((d,i)=>{if(!d.userData.dead){d.rotation.y+=dt*.9;d.position.y+=Math.sin(t*.001+i)*.003;d.lookAt(camera.position)}});
 ring.rotation.z=t*.0002;
 if(playing){const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let move=new THREE.Vector3();if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);move.addScaledVector(forward,-touchMove.y);move.addScaledVector(right,touchMove.x);if(move.lengthSq()){const speed=dt*(keys.ShiftLeft||touchMove.y<-.8?15:7);hero.position.add(move.normalize().multiplyScalar(speed))}hero.rotation.y=THREE.MathUtils.lerp(hero.rotation.y,yaw+Math.PI,.18);const back=new THREE.Vector3(Math.sin(yaw)*7,3.4,Math.cos(yaw)*7);const targetCamera=hero.position.clone().add(back);targetCamera.y+=pitch*5;camera.position.lerp(targetCamera,1-Math.pow(.001,dt));const look=hero.position.clone().add(new THREE.Vector3(0,2.1,0));camera.lookAt(look);if(keys.Space){hero.position.y+=dt*4}else if(webSwing){hero.position.y+=dt*6}else{hero.position.y=THREE.MathUtils.lerp(hero.position.y,0,.08)}hero.position.y=Math.max(0,Math.min(34,hero.position.y))}
 if(forge.style.display==='block'){resizeForge();const elapsed=performance.now()-forgeStart;const target=1.45;if(forgeInstall&&elapsed<900){const p=Math.min(1,elapsed/900);forgeModel.position.y=THREE.MathUtils.lerp(3.8,target,p);forgeModel.rotation.y+=dt*8}else{if(forgeInstall){forgeInstall=false;forgeModel.position.y=target}forgeModel.rotation.y+=dt*.18}window.__forgeDebug={y:forgeModel.position.y,install:forgeInstall,elapsed};forgeRenderer.render(forgeScene,forgeCamera)}
  renderer.render(scene,camera)}animate(0);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
