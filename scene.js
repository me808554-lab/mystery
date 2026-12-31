// مسرح الجريمة 3D: مكتب فواز
const K=[1.4,1.15,1.4];
const SPOT={tea:[.7,.8,-.5],notebook:[.72,.8,-.15],copy1:[.72,.8,.25],copy2:[.72,.8,.6],sms:[1.3,.8,.9],audio:[.7,.8,.98],bank:[-.55,1.2,-1.95],calls:[.55,1.2,-1.95],clock:[-2.95,1.6,1.95],lamp:[2.6,.05,-1.3],file:[.3,.03,1.55],torn:[2.7,.03,.4],envelope:[-.55,.52,-.35],lampreport:[-.55,.52,.95],docreport:[0,.03,.3],note:[-2.1,1.1,-2.22],receipt:[2.1,1.1,-2.22],key:[-2.6,1.05,-1.55],cam:[3.2,2.3,-1.8],entry:[3.2,1.3,1.2]};
const FILES={},PCT={};
function charFile(n){return FILES[n]||=new Promise((ok,no)=>{const x=new XMLHttpRequest,f=`char${n}.glb`;x.open('GET',f+'?v=4');x.responseType='arraybuffer';
x.onprogress=e=>{if(e.lengthComputable)PCT[n]=Math.round(e.loaded/e.total*100)};
x.onload=()=>x.status==200&&new TextDecoder().decode(x.response.slice(0,4))=='glTF'?ok(x.response):no(Error(`ملف ${f} مش موجود على الموقع (${x.status})`));
x.onerror=()=>no(Error(`النت قطع وأنا بحمّل ${f}`));x.send()}).catch(e=>{delete FILES[n];throw e})}
[1,2].forEach(n=>charFile(n).catch(console.error));
function openScene(){
if(!window.THREE)return toast('ما تحمّل محرك 3D، تأكد من النت');
const T=THREE,el=document.createElement('div');el.id='scene';
el.innerHTML='<b class="s-info">جاري تحميل الغرفة…</b><button class="s-x">خروج ✕</button><div class="s-tools"><button data-s="light">🔦</button><button data-s="mic">🎙️</button><button data-s="view">👁️</button><button data-s="run">🏃</button></div><i class="s-dot"></i><div class="s-joy"><i></i></div><button class="s-act" hidden></button>';
document.body.append(el);document.documentElement.requestFullscreen?.().catch(()=>{});
const q=s=>el.querySelector(s),phone=matchMedia('(pointer:coarse)').matches,R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,phone?1.5:2));el.prepend(R.domElement);
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.physicallyCorrectLights=true;R.shadowMap.enabled=!phone;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene;S.background=new T.Color('#141022');
const cam=new T.PerspectiveCamera(70,1,.05,60);cam.rotation.order='YXZ';
S.add(new T.HemisphereLight('#fff1dd','#3a2c24',1.1));
const sun=new T.SpotLight('#ffe2b8',30,14,1.2,.6);sun.position.set(0,3.4,0);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0005;S.add(sun);
const torch=new T.PointLight('#fff',0,7);S.add(torch);
const mat=(c,o)=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.7,...o});
const add=(geo,c,x,y,z,p=S,o)=>{const m=new T.Mesh(geo,mat(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
const box=(w,h,d,c,x,y,z,p)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,p),cyl=(a,b,h,c,x,y,z,p)=>add(new T.CylinderGeometry(a,b,h,32),c,x,y,z,p);
const ball=(r,c,x,y,z,p)=>add(new T.SphereGeometry(r,32,20),c,x,y,z,p);
function label(text,w,bg,x,y,z){const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle=bg;g.beginPath();g.arc(128,48,46,0,7);if(text.length>2)g.rect(0,0,256,96);g.fill();g.fillStyle='#111';g.font='bold 50px Tajawal,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,50,240);
const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));s.scale.set(w,w*.375,1);s.position.set(x,y,z);S.add(s);return s}
const at=(x,y,z)=>[x*K[0],y*K[1],z*K[2]];
// فنجان بصحن وقهوة أو شاي
function drink(x,y,z,liquid){const g=new T.Group;g.position.set(...at(x,y,z));S.add(g);const v=a=>a.map(p=>new T.Vector2(...p)),china={roughness:.25,side:T.DoubleSide};
add(new T.LatheGeometry(v([[0,0],[.06,.004],[.095,.018]]),32),'#f4efe6',0,0,0,g,china);add(new T.LatheGeometry(v([[0,.012],[.035,.014],[.05,.05],[.056,.1]]),32),'#f4efe6',0,0,0,g,china);
add(new T.CircleGeometry(.052,32),liquid,0,.088,0,g,{roughness:.15}).rotation.x=-Math.PI/2;add(new T.TorusGeometry(.028,.007,10,24),'#f4efe6',.066,.056,0,g,china);return g}
// الغرفة
const BLOCK=[];let mix=null,ready=false;
new T.GLTFLoader().load('office.glb?v=1',g=>{if(dead)return;g.scene.scale.set(...K);g.scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});S.add(g.scene);S.updateMatrixWorld(true);
g.scene.traverse(o=>{if(/^(Executive_Desk|Guest_Chair|Fireplace|Bookcase_[LR]|Globe_Stand|Tall_Clock|Fig_Tree|Leather_Chair)(_[12]|_Base)?$/.test(o.name))BLOCK.push(new T.Box3().setFromObject(o))});
mix=new T.AnimationMixer(g.scene);g.animations.forEach(a=>mix.clipAction(a).play());ready=true;info()},undefined,e=>{console.error(e);q('.s-info').textContent='ما تحمّل ملف الغرفة office.glb'});
// القهوة والشاي وملف 418
drink(1.2,.8,-.55,'#2b1508');drink(1.3,.8,-.4,'#2b1508');
const pot=new T.Group;pot.position.set(...at(1.35,.8,-.62));S.add(pot);cyl(.06,.085,.2,'#b98b4a',0,.11,0,pot);ball(.06,'#b98b4a',0,.21,0,pot);cyl(.008,.018,.14,'#b98b4a',.1,.16,0,pot).rotation.z=-.8;
['#7a1f2b','#1f4a63','#c9a227'].forEach((c,i)=>box(.3,.025,.4,c,...at(1.15,.805+i*.022,1.05)).rotation.y=i*.18);
label('ملف 418',.45,'#e8d9a8',...at(1.15,1.08,1.05));
// الأدلة مع أرقامها
const items=evList().map((x,i)=>{const k=x.aid.replace('f17_',''),p=SPOT[k]||[-2+i%5,.03,1.9],w=at(...p);let m;
if(k=='tea')m=drink(...p,'#8a3b12').children[1];
else if(k=='clock')m=add(new T.SphereGeometry(.2,8,8),'#fff',...w,S,{transparent:true,opacity:0});
else m=box(.22,.012,.3,k.startsWith('copy')?'#f3e7c3':'#ece9f4',w[0],w[1]+.01,w[2]);
const tag=label(String(i+1),.3,'#ffd21e',w[0],w[1]+.24,w[2]);const d={aid:x.aid,title:x.title,n:i+1,p:[w[0],w[2]]};m.userData=tag.userData=d;return{m,tag,d}});
// المحقق
// بيحرك نص المجسم التحتاني: كل رجل بتتأرجح من الورك عكس التانية
function legs(o,c){o.traverse(x=>{if(!x.isMesh)return;x.material=x.material.clone();x.material.onBeforeCompile=sh=>{sh.uniforms.amp=c.amp;sh.uniforms.phase=c.phase;
sh.vertexShader='uniform float amp;uniform float phase;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
float w=smoothstep(-0.08,-0.42,position.y);float side=smoothstep(-0.035,0.035,position.x)*2.0-1.0;float a=sin(phase)*amp*side*w;
vec2 r=vec2(position.y+0.08,position.z);transformed.y=cos(a)*r.x-sin(a)*r.y-0.08;transformed.z=sin(a)*r.x+cos(a)*r.y;
transformed.y+=max(0.0,cos(phase)*side)*amp*0.18*smoothstep(-0.45,-0.9,position.y);`)}})}
function person(name){const g=new T.Group,c={g,k:null,mix:null,acts:{},cur:null,body:null,amp:{value:0},phase:{value:0}};
if(name){const t=label(name,.8,'#fff',0,0,0);g.add(t);t.position.set(0,2.15,0)}S.add(g);
const tmp=new T.Group;g.add(tmp);cyl(.2,.3,1.05,'#c9a46b',0,.85,0,tmp);ball(.17,'#d9a178',0,1.55,0,tmp);cyl(.27,.27,.03,'#2e2119',0,1.68,0,tmp);cyl(.14,.17,.15,'#2e2119',0,1.76,0,tmp);[-.11,.11].forEach(x=>cyl(.08,.07,.34,'#24242e',x,.17,0,tmp));
c.load=k=>{if(c.k!=null)return c;c.k=k;const wait=setInterval(()=>{if(dead||c.body||problem)return clearInterval(wait);if(!name)q('.s-info').textContent=`جاري تحميل شخصيتك ${PCT[k+1]||0}%`},300);
const fail=e=>{console.error(e);problem='الشخصية: '+e.message;q('.s-info').textContent=problem;clearInterval(wait);if(k==0&&!c.body){c.k=null;c.load(1)}};
charFile(k+1).then(buf=>{const dog=setTimeout(()=>fail(Error(`char${k+1}.glb وصل بس ما انفتح`)),20000);new T.GLTFLoader().parse(buf,'',m=>{clearTimeout(dog);if(dead||c.body)return;try{const o=m.scene,b=new T.Box3().setFromObject(o),sc=1.78/(b.max.y-b.min.y);o.scale.setScalar(sc);o.position.y=-b.min.y*sc;
o.traverse(x=>{if(x.isMesh){x.castShadow=x.receiveShadow=true;x.frustumCulled=false}});g.remove(tmp);c.body=new T.Group;c.body.add(o);g.add(c.body);
if(m.animations.length){c.mix=new T.AnimationMixer(o);m.animations.forEach(a=>c.acts[a.name]=c.mix.clipAction(a))}if(!name)info();if(!m.animations.length)legs(o,c)}catch(e){fail(e)}},e=>{clearTimeout(dog);fail(e)})}).catch(fail);return c};
c.tick=(move,run,dt,t)=>{c.amp.value+=((move?run?.6:.42:0)-c.amp.value)*.15;c.phase.value+=move?dt*(run?11:7.5):0;if(c.mix){const a=c.acts[move?run?'Run':'Walk':'Idle'];if(a&&a!=c.cur){a.reset().fadeIn(.2).play();a.timeScale=move&&!run?1.4:1;c.cur?.fadeOut(.2);c.cur=a}c.mix.update(dt)}
else if(c.body){c.body.position.y=move?Math.abs(Math.cos(c.phase.value))*.035:0;c.body.rotation.x=move?.03:0}};return c}
const hero=person(),pos=hero.g.position;pos.set(3.3,0,2.9);let yaw=.8,pitch=-.2,third=true,keys={},joy=[0,0],near=null,dead=false,sent='',sentAt=0;
let problem='';const seen=new Set,info=()=>{if(problem)q('.s-info').textContent=problem;else if(ready)q('.s-info').textContent=`مكتب فواز · فحصت ${seen.size} من ${items.length}`};
const open=d=>{if(Math.hypot(d.p[0]-pos.x,d.p[1]-pos.z)>2.4)return toast('قرّب أكثر');seen.add(d.aid);info();keys={};document.exitPointerLock?.();evPage(d.aid)};
// أصحابك
let ref=null,off=null,roomId=null;const friends=new Map;
const push=on=>ref?.set({uid:me.id,pos:[+pos.x.toFixed(2),+pos.z.toFixed(2),+hero.g.rotation.y.toFixed(2)],name:me.username,on,k:hero.k,t:Date.now()}).catch(console.error);
api('my_room').then(({room})=>{if(dead)return;hero.load(Math.max(0,room?.members.indexOf(me.id)??0)%2);if(!room)return;roomId=room.id;const base=fs.collection(`rooms/${room.id}/vote`);ref=base.doc('pos_'+me.id);push(true);
off=base.onSnapshot(s=>s.docs.forEach(d=>{const v=d.data();if(!v.pos||v.uid==me.id)return;let f=friends.get(v.uid);if(!f){f=person(v.name).load(v.k?1:0);f.g.position.set(v.pos[0],0,v.pos[1]);friends.set(v.uid,f)}f.v=v;f.at=Date.now()}),console.error)}).catch(e=>{console.error(e);hero.load(0)});
// تحكم
const dirs={KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
const kd=e=>{if(document.querySelector('dialog[open]'))return;if(e.code=='KeyV')third=!third;if(e.code=='KeyE'&&near)return open(near);if(e.code=='KeyF')light();keys[e.code]=true;if(dirs[e.code])e.preventDefault()},ku=e=>delete keys[e.code];
const light=()=>torch.intensity=torch.intensity?0:12;
let look=null,stick=null;const cv=R.domElement,joyEl=q('.s-joy'),knob=joyEl.firstChild,ray=new T.Raycaster;
const turn=(x,y,k)=>{yaw-=x*k;pitch=Math.max(-1.3,Math.min(1.2,pitch-y*k))};
const tap=(px,py)=>{const r=cv.getBoundingClientRect(),v=new T.Vector3;let hit=null,best=60;for(const i of items){v.copy(i.tag.position).project(cam);if(v.z>1)continue;const d=Math.hypot((v.x+1)/2*r.width+r.left-px,(1-v.y)/2*r.height+r.top-py);if(d<best){best=d;hit=i.d}}if(hit)open(hit)};
const pick=(x,y)=>{ray.setFromCamera({x,y},cam);const h=ray.intersectObjects(items.flatMap(i=>[i.m,i.tag]))[0];if(h)open(h.object.userData);else if(near&&document.pointerLockElement==cv)open(near)};
const mm=e=>{if(document.pointerLockElement==cv)turn(e.movementX,e.movementY,.0024)};addEventListener('mousemove',mm);
cv.onpointerdown=e=>{if(e.pointerType=='mouse'){if(document.pointerLockElement==cv)return pick(0,0);cv.requestPointerLock?.()}look={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(look?.id!=e.pointerId||document.pointerLockElement==cv)return;const x=e.clientX-look.x,y=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;look.moved+=Math.abs(x)+Math.abs(y);turn(x,y,.005)};
cv.onpointerup=cv.onpointercancel=e=>{if(look?.id!=e.pointerId)return;if(look.moved<20&&e.pointerType!='mouse')tap(e.clientX,e.clientY);look=null};
const move=e=>{const r=joyEl.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1,l=Math.max(1,Math.hypot(x,y));joy=[x/l,-y/l];knob.style.transform=`translate(${x/l*34}px,${y/l*34}px)`};
joyEl.onpointerdown=e=>{stick=e.pointerId;joyEl.setPointerCapture(stick);move(e)};joyEl.onpointermove=e=>{if(e.pointerId==stick)move(e)};
joyEl.onpointerup=joyEl.onpointercancel=()=>{stick=null;joy=[0,0];knob.style.transform=''};
q('.s-act').onclick=()=>near&&open(near);q('.s-x').onclick=()=>close();
el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(b.dataset.s=='light')return light();if(b.dataset.s=='view')return third=!third;if(b.dataset.s=='run'){keys.ShiftLeft=!keys.ShiftLeft;b.classList.toggle('on',keys.ShiftLeft);return}if(!call.stream){if(!roomId)return toast('المكالمة بس لما تلعب بغرفة');return startCall(roomId)}call.muted=!call.muted;call.stream.getAudioTracks().forEach(t=>t.enabled=!call.muted);b.textContent=call.muted?'🔇':'🎙️';callUI()});
const size=()=>{const w=el.clientWidth,h=el.clientHeight;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};size();
addEventListener('resize',size);addEventListener('keydown',kd);addEventListener('keyup',ku);
const blocked=(x,z)=>Math.abs(x)>4.5||Math.abs(z)>3.5||BLOCK.some(b=>x>b.min.x-.22&&x<b.max.x+.22&&z>b.min.z-.22&&z<b.max.z+.22);
let last=performance.now();
function frame(t){if(dead)return;requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000);last=t;
let ix=joy[0],iy=joy[1];for(const k in keys)if(dirs[k]){ix+=dirs[k][0];iy+=dirs[k][1]}
mix?.update(dt);const l=Math.hypot(ix,iy),walk=ready&&l>.1&&!document.querySelector('dialog[open]');
if(walk){const v=(keys.ShiftLeft?3.8:2.3)*dt/Math.max(1,l),dx=(ix*Math.cos(yaw)-iy*Math.sin(yaw))*v,dz=(-ix*Math.sin(yaw)-iy*Math.cos(yaw))*v;
if(!blocked(pos.x+dx,pos.z))pos.x+=dx;if(!blocked(pos.x,pos.z+dz))pos.z+=dz;hero.g.rotation.y=Math.atan2(dx,dz)}
hero.tick(walk,keys.ShiftLeft,dt,t);
friends.forEach(f=>{const p=f.g.position,dx=f.v.pos[0]-p.x,dz=f.v.pos[1]-p.z;f.g.visible=f.v.on&&Date.now()-f.at<15000;p.x+=dx*.1;p.z+=dz*.1;f.g.rotation.y=f.v.pos[2];f.tick(Math.hypot(dx,dz)>.08,false,dt,t)});
const state=`${pos.x.toFixed(1)},${pos.z.toFixed(1)}`;if(t-sentAt>(state==sent?5000:400)){sent=state;sentAt=t;push(true)}
hero.g.visible=third;const clamp=(v,m)=>Math.max(-m,Math.min(m,v));
if(third)cam.position.set(clamp(pos.x+Math.sin(yaw)*2.2,4.5),2.5,clamp(pos.z+Math.cos(yaw)*2.2,3.5));else{cam.position.set(pos.x,1.68+(walk?Math.sin(t*.011)*.025:0),pos.z);hero.g.rotation.y=yaw+Math.PI}
cam.rotation.set(third?pitch*.5-.25:pitch,yaw,0);torch.position.copy(cam.position);
near=null;let best=1e9;for(const{d:u}of items){const dx=u.p[0]-pos.x,dz=u.p[1]-pos.z,d=Math.hypot(dx,dz);if(d>2.4)continue;const score=d+(1+(dx*Math.sin(yaw)+dz*Math.cos(yaw))/(d||1))*1.2;if(score<best){best=score;near=u}}
const act=q('.s-act'),txt=near?`${phone?'🔍 افحص':'اضغط E'} · دليل ${near.n}: ${near.title}`:phone?'🔍 قرّب من دليل':'';act.hidden=!txt;act.style.opacity=near?1:.45;if(act.textContent!=txt)act.textContent=txt;
R.render(S,cam)}
requestAnimationFrame(frame);
function close(){if(dead)return;dead=true;push(false);off?.();removeEventListener('resize',size);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('mousemove',mm);document.exitPointerLock?.();R.dispose();R.forceContextLoss();el.remove();if(document.fullscreenElement)document.exitFullscreen()}}
document.addEventListener('click',e=>{if(e.target.closest('[data-scene]'))openScene()});
