// مسرح الجريمة 3D: مكتب فواز
const SPOT={clock:[0,2.3,-4.85],tea:[.8,1.08,-2.4],lamp:[4.6,.1,3.9],file:[-.3,.08,-1.7],notebook:[-.8,1.03,-2.4],copy1:[0,1.03,-2.2],copy2:[.35,1.03,-2.7],bank:[-5.3,1.45,-2],calls:[-5.3,1.45,-.6],sms:[-.4,1.03,-2.75],cam:[5.7,2.6,4.6],entry:[1.8,1.3,4.85],key:[5.4,1.2,1],torn:[2.2,.05,-3],envelope:[-5.3,1.45,.8],note:[5.4,1.2,-.4],receipt:[5.4,1.2,-1.8],audio:[-1.2,1.03,-2.3],lampreport:[3.4,.95,-4.4],docreport:[4.4,.95,-4.4]};
function openScene(){
if(!window.THREE)return toast('ما تحمّل محرك 3D، تأكد من النت');
const T=THREE,el=document.createElement('div');el.id='scene';
el.innerHTML='<b class="s-info"></b><button class="s-x">خروج ✕</button><div class="s-tools"><button data-s="light">🔦</button><button data-s="mic">🎙️</button></div><div class="s-joy"><i></i></div><button class="s-act" hidden></button>';
document.body.append(el);document.documentElement.requestFullscreen?.().catch(()=>{});
const q=s=>el.querySelector(s),R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));el.prepend(R.domElement);
const S=new T.Scene;S.background=new T.Color('#141022');
const cam=new T.PerspectiveCamera(65,1,.1,60);
S.add(new T.HemisphereLight('#c8c4ff','#3a2c24',.75));
const bulb=(c,i,x,y,z)=>{const l=new T.PointLight(c,i,11);l.position.set(x,y,z);S.add(l);return l};
bulb('#ffd9a0',.9,0,3,-2);bulb('#8fa8ff',.5,-4,3,3);const torch=bulb('#fff',0,0,2,0);
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.8});
const add=(geo,c,x,y,z,p=S)=>{const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);p.add(m);return m};
const box=(w,h,d,c,x,y,z,p)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,p),cyl=(a,b,h,c,x,y,z,p)=>add(new T.CylinderGeometry(a,b,h,16),c,x,y,z,p);
function label(text,w,bg,x,y,z){const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,256,96);g.fillStyle='#111';g.font='bold 50px Tajawal,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,50,240);
const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));s.scale.set(w,w*.375,1);s.position.set(x,y,z);S.add(s);return s}
// المكتب
box(12,.2,10,'#5a3d2b',0,-.1,0);for(let x=-5;x<6;x++)box(.03,.01,10,'#3b281c',x,.005,0);
box(12,3.6,.2,'#6d6784',0,1.8,-5.1);box(12,3.6,.2,'#6d6784',0,1.8,5.1);box(.2,3.6,10,'#5f5a76',-6.1,1.8,0);box(.2,3.6,10,'#5f5a76',6.1,1.8,0);
box(1.4,2.5,.08,'#3a2416',3.6,1.25,4.96);box(2.2,1.3,.05,'#24365c',-3,2,-4.98);box(.06,1.3,.07,'#ddd',-3,2,-4.95);
box(3,.12,1.3,'#7a4a28',0,.94,-2.5);[-1.35,1.35].forEach(x=>box(.15,.9,1.2,'#5c3720',x,.45,-2.5));
box(.8,.12,.8,'#1d1d24',0,.55,-3.7);box(.8,1,.12,'#1d1d24',0,1.1,-4.05);cyl(.07,.07,.5,'#777',0,.25,-3.7);
for(const z of[-2,-.6,.8])box(.9,1.4,1.2,'#4a5560',-5.5,.7,z);
box(.8,1.1,4,'#54341f',5.6,.55,-.4);box(2.2,.85,.8,'#54341f',3.9,.42,-4.55);box(3.6,.03,2.6,'#6e1f2b',0,.02,.6);
cyl(.09,.07,.14,'#eee',.8,1.07,-2.4);cyl(.075,.075,.01,'#8a3b12',.8,1.145,-2.4);cyl(.16,.16,.02,'#ddd',.8,1.01,-2.4);
label('أوراق الأرض 418',1.8,'#e8d9a8',2.8,2.4,-4.8);
const BLOCK=[[-1.6,1.6,-4.4,-1.7],[-6,-4.9,-2.8,1.6],[5,6,-2.6,1.8],[2.6,5.2,-5,-4]];
// الأدلة مع أرقامها
const items=evList().map((x,i)=>{const k=x.aid.replace('f17_',''),p=SPOT[k]||[-3+i%7,.1,2.5];
const m=k=='clock'?cyl(.35,.35,.08,'#eee',...p):box(.3,.04,.22,k.startsWith('copy')?'#f3e7c3':'#d9d4ea',...p);if(k=='clock')m.rotation.x=Math.PI/2;
const tag=label(String(i+1),.36,'#ffd21e',p[0],p[1]+.38+(i%2)*.12,p[2]);m.userData=tag.userData={aid:x.aid,title:x.title,n:i+1,p};return{m,tag}});
// المحقق
function person(coat,name){const g=new T.Group,legs=[-.14,.14].map(x=>{const l=new T.Group;l.position.set(x,.75,0);box(.19,.75,.22,'#20202a',0,-.37,0,l);g.add(l);return l});
cyl(.27,.38,.8,coat,0,1.12,0,g);[-.4,.4].forEach(x=>box(.13,.65,.16,coat,x,1.14,0,g));add(new T.SphereGeometry(.21,16,12),'#d9a178',0,1.72,0,g);
cyl(.34,.34,.04,'#33261d',0,1.88,0,g);cyl(.19,.22,.2,'#33261d',0,1.99,0,g);box(.07,.45,.03,'#8b1cf7',0,1.22,.31,g);
if(name){const s=label(name,1,'#fff',0,0,0);g.add(s);s.position.set(0,2.4,0)}S.add(g);return{g,legs}}
const hero=person('#8a6d45'),pos=hero.g.position;pos.set(3.6,0,3.8);let yaw=.6,keys={},joy=[0,0],near=null,dead=false,sent='',sentAt=0;
const seen=new Set,info=()=>q('.s-info').textContent=`مكتب فواز · فحصت ${seen.size} من ${items.length}`;info();
const open=d=>{if(Math.hypot(d.p[0]-pos.x,d.p[2]-pos.z)>2.6)return toast('قرّب أكثر');seen.add(d.aid);info();keys={};evPage(d.aid)};
// أصحابك
let ref=null,off=null;const friends=new Map;
const push=on=>ref?.set({uid:me.id,pos:[+pos.x.toFixed(2),+pos.z.toFixed(2),+hero.g.rotation.y.toFixed(2)],name:me.username,on,t:Date.now()}).catch(console.error);
api('my_room').then(({room})=>{if(!room||dead)return;const base=fs.collection(`rooms/${room.id}/vote`);ref=base.doc('pos_'+me.id);push(true);
off=base.onSnapshot(s=>s.docs.forEach(d=>{const v=d.data();if(!v.pos||v.uid==me.id)return;let f=friends.get(v.uid);if(!f){f=person(['#2f6f8f','#8f3550','#3f7a4a'][friends.size%3],v.name);f.g.position.set(v.pos[0],0,v.pos[1]);friends.set(v.uid,f)}f.v=v;f.at=Date.now()}),console.error)});
// تحكم
const dirs={KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
const kd=e=>{if(document.querySelector('dialog[open]'))return;if(e.code=='Escape')return close();if(e.code=='KeyE'&&near)return open(near);if(e.code=='KeyF')light();keys[e.code]=true;if(dirs[e.code])e.preventDefault()},ku=e=>delete keys[e.code];
const light=()=>torch.intensity=torch.intensity?0:1.1;
let look=null,stick=null;const cv=R.domElement,joyEl=q('.s-joy'),knob=joyEl.firstChild,ray=new T.Raycaster;
cv.onpointerdown=e=>{look={id:e.pointerId,x:e.clientX,moved:0};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(look?.id!=e.pointerId)return;const d=e.clientX-look.x;look.x=e.clientX;look.moved+=Math.abs(d);yaw-=d*.006};
cv.onpointerup=e=>{if(look?.id!=e.pointerId)return;if(look.moved<8){const r=cv.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);const h=ray.intersectObjects(items.flatMap(i=>[i.m,i.tag]))[0];if(h)open(h.object.userData)}look=null};
const move=e=>{const r=joyEl.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1,l=Math.max(1,Math.hypot(x,y));joy=[x/l,-y/l];knob.style.transform=`translate(${x/l*34}px,${y/l*34}px)`};
joyEl.onpointerdown=e=>{stick=e.pointerId;joyEl.setPointerCapture(stick);move(e)};joyEl.onpointermove=e=>{if(e.pointerId==stick)move(e)};
joyEl.onpointerup=joyEl.onpointercancel=()=>{stick=null;joy=[0,0];knob.style.transform=''};
q('.s-act').onclick=()=>near&&open(near);q('.s-x').onclick=()=>close();
el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(b.dataset.s=='light')return light();if(!call.stream)return toast('شغّل المكالمة من زر المايك برا أول');call.muted=!call.muted;call.stream.getAudioTracks().forEach(t=>t.enabled=!call.muted);b.textContent=call.muted?'🔇':'🎙️';callUI()});
const size=()=>{const w=el.clientWidth,h=el.clientHeight;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};size();
addEventListener('resize',size);addEventListener('keydown',kd);addEventListener('keyup',ku);
const blocked=(x,z)=>Math.abs(x)>5.6||Math.abs(z)>4.6||BLOCK.some(b=>x>b[0]-.3&&x<b[1]+.3&&z>b[2]-.3&&z<b[3]+.3);
const swing=(p,on,t)=>p.legs.forEach((l,i)=>l.rotation.x=on?Math.sin(t*.011+i*Math.PI)*.6:0);
let last=performance.now();
function frame(t){if(dead)return;requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000);last=t;
let ix=joy[0],iy=joy[1];for(const k in keys)if(dirs[k]){ix+=dirs[k][0];iy+=dirs[k][1]}
const l=Math.hypot(ix,iy),walk=l>.1&&!document.querySelector('dialog[open]');
if(walk){const v=(keys.ShiftLeft?5:3)*dt/Math.max(1,l),dx=(ix*Math.cos(yaw)-iy*Math.sin(yaw))*v,dz=(-ix*Math.sin(yaw)-iy*Math.cos(yaw))*v;
if(!blocked(pos.x+dx,pos.z))pos.x+=dx;if(!blocked(pos.x,pos.z+dz))pos.z+=dz;hero.g.rotation.y=Math.atan2(dx,dz)}
swing(hero,walk,t);
friends.forEach(f=>{const p=f.g.position,dx=f.v.pos[0]-p.x,dz=f.v.pos[1]-p.z;f.g.visible=f.v.on&&Date.now()-f.at<15000;p.x+=dx*.1;p.z+=dz*.1;f.g.rotation.y=f.v.pos[2];swing(f,Math.hypot(dx,dz)>.08,t)});
const state=`${pos.x.toFixed(1)},${pos.z.toFixed(1)}`;if(t-sentAt>(state==sent?5000:400)){sent=state;sentAt=t;push(true)}
const clamp=(v,m)=>Math.max(-m,Math.min(m,v));cam.position.set(clamp(pos.x+Math.sin(yaw)*3,5.8),3,clamp(pos.z+Math.cos(yaw)*3,4.8));cam.lookAt(pos.x,1.2,pos.z);torch.position.set(pos.x,2.2,pos.z);
near=null;let best=1.9;for(const{m}of items){const d=Math.hypot(m.userData.p[0]-pos.x,m.userData.p[2]-pos.z);if(d<best){best=d;near=m.userData}}
const act=q('.s-act');act.hidden=!near;if(near){const s=`🔍 دليل ${near.n}: ${near.title}`;if(act.textContent!=s)act.textContent=s}
R.render(S,cam)}
requestAnimationFrame(frame);
function close(){if(dead)return;dead=true;push(false);off?.();removeEventListener('resize',size);removeEventListener('keydown',kd);removeEventListener('keyup',ku);R.dispose();R.forceContextLoss();el.remove();if(document.fullscreenElement)document.exitFullscreen()}}
document.addEventListener('click',e=>{if(e.target.closest('[data-scene]'))openScene()});
