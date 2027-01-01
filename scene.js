// مسرح الجريمة 3D: مكتب فواز
const K=[1.4,1.15,1.4];
// أماكن الأدلة بإحداثيات الغرفة الحقيقية: [x, y, z, لفّة]. كل دليل بعيد عن اللي جنبه
// الارتفاع هو سطح الأثاث بالضبط: المكتب .898، طقم المكتب .904، الموقد 1.361، الطاولات .756
const H=Math.PI/2,TOP=.756,SPOT={
// على المكتب
tea:[1.1,.898,-.72],notebook:[1.66,.913,-.55],copy1:[1.09,.898,.05],copy2:[1.09,.898,.85],sms:[1.88,.898,.95],audio:[1.62,.898,1.55],
// طاولة الحيط اليسار
lamp:[-4.12,TOP,-1.5,H],torn:[-4.12,TOP,-.75,H],envelope:[-4.12,TOP,0,H],key:[-4.12,TOP,.75,H],note:[-4.12,TOP,1.5,H],
// طاولة الحيط اليمين
receipt:[4.3,TOP,-2.4,-H],file:[4.3,TOP,-1.6,-H],lampreport:[4.3,TOP,-.8,-H],docreport:[4.3,TOP,0,-H],
// طاولة الإفادات قدّام
st_samer:[-3.3,TOP,3.28,Math.PI],st_marwan:[-2.4,TOP,3.28,Math.PI],st_hiba:[-1.5,TOP,3.28,Math.PI],st_rami:[-.6,TOP,3.28,Math.PI],st_laith:[.3,TOP,3.28,Math.PI],marwan_x:[1.2,TOP,3.28,Math.PI],hiba_x:[2.1,TOP,3.28,Math.PI],garage:[3,TOP,3.28,Math.PI],
// على الموقد
bank:[-.72,1.361,-3.4],calls:[.72,1.361,-3.35],
// على الحيط
clock:[-4.13,1.84,2.73],cam:[4.48,2.65,-2.52],entry:[4.74,1.5,.72]};
const FILES={},PCT={};
let ROOM;const roomFile=()=>ROOM||=fetch('office.glb?v=2').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).catch(e=>{ROOM=null;throw e});
function charFile(n){return FILES[n]||=new Promise((ok,no)=>{const x=new XMLHttpRequest,f=`char${n}.glb`;x.open('GET',f+'?v=5');x.responseType='arraybuffer';
x.onprogress=e=>{if(e.lengthComputable)PCT[n]=Math.round(e.loaded/e.total*100)};
x.onload=()=>x.status==200&&new TextDecoder().decode(x.response.slice(0,4))=='glTF'?ok(x.response):no(Error(`ملف ${f} مش موجود على الموقع (${x.status})`));
x.onerror=()=>no(Error(`النت قطع وأنا بحمّل ${f}`));x.send()}).catch(e=>{delete FILES[n];throw e})}
[1,2].forEach(n=>charFile(n).catch(console.error));
function openScene(){
if(!window.THREE)return toast('ما تحمّل محرك 3D، تأكد من النت');
const T=THREE,el=document.createElement('div');el.id='scene';
el.innerHTML='<b class="s-info">جاري تحميل الغرفة…</b><button class="s-x">خروج ✕</button><div class="s-tools"><button data-s="mic">🎙️</button><button data-s="view">👁️</button></div><i class="s-dot"></i><div class="s-joy"><i></i></div><button class="s-act" hidden></button>';
document.body.append(el);document.documentElement.requestFullscreen?.().catch(()=>{});
const q=s=>el.querySelector(s),phone=matchMedia('(pointer:coarse)').matches,R=new T.WebGLRenderer({antialias:!phone,powerPreference:'high-performance'});let ratio=Math.min(devicePixelRatio,phone?1.25:1.5);const maxRatio=ratio;R.setPixelRatio(ratio);el.prepend(R.domElement);
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.physicallyCorrectLights=true;R.shadowMap.enabled=!phone;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;
const S=new T.Scene;S.background=new T.Color('#141022');
const cam=new T.PerspectiveCamera(70,1,.05,60);cam.rotation.order='YXZ';
S.add(new T.HemisphereLight('#fff1dd','#3a2c24',1.1));
const sun=new T.SpotLight('#ffe2b8',30,14,1.2,.6);sun.position.set(0,3.4,0);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0005;S.add(sun);
const mat=(c,o)=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.7,...o});
const add=(geo,c,x,y,z,p=S,o)=>{const m=new T.Mesh(geo,mat(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
const box=(w,h,d,c,x,y,z,p)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,p),cyl=(a,b,h,c,x,y,z,p)=>add(new T.CylinderGeometry(a,b,h,32),c,x,y,z,p);
const ball=(r,c,x,y,z,p)=>add(new T.SphereGeometry(r,32,20),c,x,y,z,p);
function label(text,w,bg,x,y,z){const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle=bg;g.beginPath();g.arc(128,48,46,0,7);if(text.length>2)g.rect(0,0,256,96);g.fill();g.fillStyle='#111';g.font='bold 50px Tajawal,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,50,240);
const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));s.scale.set(w,w*.375,1);s.position.set(x,y,z);S.add(s);return s}
const at=(x,y,z)=>[x*K[0],y*K[1],z*K[2]];
// فنجان بصحن وقهوة أو شاي
function drink(x,y,z,liquid){const g=new T.Group;g.position.set(x,y,z);S.add(g);const v=a=>a.map(p=>new T.Vector2(...p)),china={roughness:.25,side:T.DoubleSide};
add(new T.LatheGeometry(v([[0,0],[.06,.004],[.095,.018]]),32),'#f4efe6',0,0,0,g,china);add(new T.LatheGeometry(v([[0,.012],[.035,.014],[.05,.05],[.056,.1]]),32),'#f4efe6',0,0,0,g,china);
add(new T.CircleGeometry(.052,32),liquid,0,.088,0,g,{roughness:.15}).rotation.x=-Math.PI/2;add(new T.TorusGeometry(.028,.007,10,24),'#f4efe6',.066,.056,0,g,china);return g}
// الغرفة
const BLOCK=[];let ready=false;
roomFile().then(buf=>new Promise((ok,no)=>new T.GLTFLoader().parse(buf,'',ok,no))).then(g=>{if(dead)return;g.scene.scale.set(...K);g.scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});S.add(g.scene);S.updateMatrixWorld(true);
g.scene.traverse(o=>{if(/^(Executive_Desk|Guest_Chair|Fireplace|Bookcase_[LR]|Globe_Stand|Tall_Clock|Fig_Tree|Leather_Chair)(_[12]|_Base)?$/.test(o.name))BLOCK.push(new T.Box3().setFromObject(o))});
g.scene.traverse(o=>{if(/^Gold_Curtain_[LR]$/.test(o.name))o.scale.z=1});g.scene.updateMatrixWorld(true);g.scene.traverse(o=>o.matrixAutoUpdate=false);R.compile(S,cam);R.shadowMap.needsUpdate=true;ready=true;info()}).catch(e=>{console.error(e);q('.s-info').textContent='ما تحمّل ملف الغرفة office.glb'});
// طاولات الأدلة (بتمنع المشي من خلالها)
[[-4.12,0,.55,3.6],[4.3,-1.2,.55,3],[-.15,3.3,7.1,.5]].forEach(([x,z,w,d])=>{box(w,.06,d,'#4a2c1a',x,TOP-.035,z);
[-1,1].forEach(a=>[-1,1].forEach(b=>box(.07,TOP-.06,.07,'#2e1b10',x+a*(w/2-.07),(TOP-.06)/2,z+b*(d/2-.07))));BLOCK.push(new T.Box3(new T.Vector3(x-w/2,0,z-d/2),new T.Vector3(x+w/2,TOP,z+d/2)))});
// ذراع تثبيت الكاميرا بالحيط
box(.3,.05,.05,'#2b2d33',4.61,2.65,-2.52);
// الباب على الحيط اليمين
const DX=4.73,DZ=1.6;box(.06,2.42,1.3,'#2e1b10',DX,1.21,DZ);box(.05,2.3,1.1,'#6b4024',DX-.04,1.15,DZ);
[.6,1.7].forEach(y=>box(.02,.85,.78,'#57331c',DX-.07,y,DZ));ball(.05,'#c9a227',DX-.11,1.08,DZ+.4);
// أشكال الأدلة
const tex=t=>{t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
function draw(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.direction='rtl';g.textAlign='right';fn(g,w,h);return tex(new T.CanvasTexture(c))}
function write(g,text,x,y,max,lh,end){let line='';for(const word of String(text||'').split(' ')){if(line&&g.measureText(line+word).width>max){g.fillText(line,x,y);y+=lh;line='';if(y>end)return}line+=word+' '}g.fillText(line,x,y)}
const sheet=(title,body,paper,ink,stamp)=>draw(384,520,(g,w,h)=>{g.fillStyle=paper;g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle='rgba(90,60,20,.05)';g.fillRect(Math.random()*w,Math.random()*h,2,2)}
g.fillStyle=ink;g.font='bold 34px Tajawal,sans-serif';write(g,title,w-28,56,w-56,40,100);g.fillRect(28,118,w-56,3);g.font='25px Tajawal,sans-serif';write(g,body,w-28,162,w-56,40,390);
g.fillStyle='rgba(0,0,0,.18)';for(let y=420;y<480;y+=22)g.fillRect(28,y,w-56-(y%44)*3,4);
if(stamp){g.strokeStyle=g.fillStyle='rgba(170,30,40,.75)';g.lineWidth=5;g.translate(100,440);g.rotate(-.25);g.beginPath();g.arc(0,0,52,0,7);g.stroke();g.textAlign='center';g.font='bold 24px Tajawal,sans-serif';g.fillText(stamp,0,8)}});
function prop(k,x){const g=new T.Group;S.add(g);
const flat=(map,w,h,y=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.9,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=y+.003;m.receiveShadow=true;g.add(m);return m};
const paper=(c,st,w=.26,h=.35)=>flat(sheet(x.title,x.body,c,'#1d1a22',st),w,h);
if(['copy1','copy2','bank'].includes(k)){const m=flat(null,.3,.3);m.material.map=tex(new T.TextureLoader().load(`images/017/ev_${k}.webp`,t=>{m.scale.y=t.image.height/t.image.width}))}
else if(k=='calls'||k=='sms'){box(.15,.022,.29,'#15151a',0,.011,0,g);flat(draw(240,480,c=>{c.fillStyle='#10202e';c.fillRect(0,0,240,480);c.fillStyle='#fff';c.font='bold 28px Tajawal,sans-serif';write(c,x.title,222,60,204,34,100);c.font='22px Tajawal,sans-serif';write(c,x.body,222,140,204,36,440)}),.135,.265,.023)}
else if(k=='file'){box(.32,.015,.4,'#a9803f',0,.008,0,g);box(.1,.016,.04,'#a9803f',.08,.008,-.22,g);flat(draw(256,128,c=>{c.fillStyle='#f4ecd6';c.fillRect(0,0,256,128);c.fillStyle='#7a1010';c.textAlign='center';c.font='bold 54px Tajawal,sans-serif';c.fillText('ملف 418',128,82)}),.2,.1,.016)}
else if(k=='notebook'){box(.22,.035,.3,'#4a1f16',0,.018,0,g);box(.205,.025,.295,'#efe6cf',.012,.018,0,g);box(.22,.006,.3,'#5b2a1d',0,.038,0,g);box(.02,.008,.3,'#c9a227',.06,.042,0,g);cyl(.008,.008,.26,'#111',.15,.01,0,g).rotation.x=Math.PI/2}
else if(k=='lamp'){[[0,0,.09],[.12,.06,.05],[-.1,.08,.04],[.05,-.11,.035],[-.07,-.07,.025]].forEach(([a,b,r],i)=>{const m=add(new T.TetrahedronGeometry(r),'#c4121c',a,r*.4,b,g,{roughness:.15,metalness:.2});m.rotation.set(i,i*2,i*.5);m.scale.y=.4})}
else if(k=='key'){const o={metalness:.85,roughness:.3},c='#c9a227';add(new T.TorusGeometry(.04,.012,12,28),c,-.07,.012,0,g,o).rotation.x=Math.PI/2;add(new T.BoxGeometry(.13,.014,.018),c,.025,.012,0,g,o);[.05,.08].forEach(a=>add(new T.BoxGeometry(.014,.014,.035),c,a,.012,.025,g,o))}
else if(k=='audio'){box(.09,.035,.2,'#2b2d33',0,.018,0,g);box(.065,.004,.06,'#7fd6a0',0,.037,-.03,g);cyl(.016,.016,.008,'#d11',0,.039,.05,g);cyl(.028,.028,.03,'#888',0,.018,-.115,g)}
else if(k=='envelope')flat(draw(512,320,(c,w,h)=>{c.fillStyle='#c9a873';c.fillRect(0,0,w,h);c.strokeStyle='#8a6b3c';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(w/2,150);c.lineTo(w,0);c.stroke();c.fillStyle='#1b2a6b';c.font='italic bold 34px Tajawal,sans-serif';write(c,'418 الأصلية – نسخة برّا المكتب',w-40,230,w-80,44,300)}),.34,.21);
else if(k=='torn')[[-.09,0,.3],[.08,.04,-.5],[0,-.1,1.4]].forEach(([a,b,r],i)=>{const sh=new T.Shape([[-.07,-.05],[.05,-.06],[.03,-.01],[.075,.04],[-.02,.055],[-.05,.02]].map(q=>new T.Vector2(...q)));const m=add(new T.ShapeGeometry(sh),'#eadfc4',a,.004+i*.002,b,g,{side:T.DoubleSide});m.rotation.set(-Math.PI/2,0,r)});
else if(k=='receipt')paper('#fbfbf6','مدفوع',.16,.32);
else if(k=='note')flat(sheet(x.title,x.body,'#ffe869','#1b2a6b'),.2,.24);
else if(k=='cam'){box(.14,.14,.3,'#e8e8ec',0,0,0,g);cyl(.055,.055,.08,'#111',0,0,.18,g).rotation.x=Math.PI/2;ball(.012,'#f22',.045,.045,.155,g);g.lookAt(0,1,0)}
else if(k=='entry'){box(.04,.36,.26,'#3a3f4a',0,0,0,g);box(.012,.1,.18,'#59c98a',-.026,.09,0,g);for(let i=0;i<9;i++)box(.012,.04,.045,'#ddd',-.026,-.02-Math.floor(i/3)*.055,(i%3-1)*.065,g)}
else if(k.startsWith('st_'))paper('#f7f3e8','إفادة');else if(k.endsWith('report'))paper('#eef4fb','المختبر');else paper('#f4efe2');
return g}
// الأدلة مع أرقامها
const items=evList().map((x,i)=>{const k=x.aid.replace('f17_',''),[px,py,pz,turnY=0]=SPOT[k]||[-2+i%5,.03,2.2],w=[px,py,pz];let m;
if(k=='tea'){m=drink(...w,'#8a3b12')}
else if(k=='clock')m=add(new T.SphereGeometry(.2,8,8),'#fff',...w,S,{transparent:true,opacity:0});
else{m=prop(k,x);m.position.set(...w);m.rotation.y=turnY}
m.traverse(o=>o.userData={});
const tag=label(String(i+1),.3,'#ffd21e',w[0],w[1]+.24,w[2]);const d={aid:x.aid,title:x.title,n:i+1,p:[w[0],w[2]]};m.traverse(o=>o.userData=d);tag.userData=d;return{m,tag,d}});
// المحقق
// بيحرك نص المجسم التحتاني: كل رجل بتتأرجح من الورك عكس التانية
function legs(o,c){o.traverse(x=>{if(!x.isMesh)return;x.material=x.material.clone();x.material.onBeforeCompile=sh=>{sh.uniforms.amp=c.amp;sh.uniforms.phase=c.phase;
sh.vertexShader='uniform float amp;uniform float phase;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
float w=smoothstep(-0.08,-0.42,position.y);float side=smoothstep(-0.035,0.035,position.x)*2.0-1.0;float a=sin(phase)*amp*side*w;
vec2 r=vec2(position.y+0.08,position.z);transformed.y=cos(a)*r.x-sin(a)*r.y-0.08;transformed.z=sin(a)*r.x+cos(a)*r.y;
transformed.y+=max(0.0,cos(phase)*side)*amp*0.18*smoothstep(-0.45,-0.9,position.y);`)}})}
function person(name){const g=new T.Group,c={g,k:null,mix:null,acts:{},cur:null,body:null,amp:{value:0},phase:{value:0}};
const blob=new T.Mesh(new T.CircleGeometry(.3,24),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false}));blob.rotation.x=-Math.PI/2;blob.position.y=.012;g.add(blob);
if(name){const t=label(name,.8,'#fff',0,0,0);g.add(t);t.position.set(0,2.15,0)}S.add(g);
const tmp=new T.Group;g.add(tmp);cyl(.2,.3,1.05,'#c9a46b',0,.85,0,tmp);ball(.17,'#d9a178',0,1.55,0,tmp);cyl(.27,.27,.03,'#2e2119',0,1.68,0,tmp);cyl(.14,.17,.15,'#2e2119',0,1.76,0,tmp);[-.11,.11].forEach(x=>cyl(.08,.07,.34,'#24242e',x,.17,0,tmp));tmp.traverse(o=>o.castShadow=false);
c.load=k=>{if(c.k!=null)return c;c.k=k;const wait=setInterval(()=>{if(dead||c.body||problem)return clearInterval(wait);if(!name)q('.s-info').textContent=`جاري تحميل شخصيتك ${PCT[k+1]||0}%`},300);
const fail=e=>{console.error(e);problem='الشخصية: '+e.message;q('.s-info').textContent=problem;clearInterval(wait);if(k==0&&!c.body){c.k=null;c.load(1)}};
charFile(k+1).then(buf=>{const dog=setTimeout(()=>fail(Error(`char${k+1}.glb وصل بس ما انفتح`)),20000);new T.GLTFLoader().parse(buf,'',m=>{clearTimeout(dog);if(dead||c.body)return;try{const o=m.scene,b=new T.Box3().setFromObject(o),sc=1.78/(b.max.y-b.min.y);o.scale.setScalar(sc);o.position.y=-b.min.y*sc;
o.traverse(x=>{if(x.isMesh){x.receiveShadow=true;x.frustumCulled=false}});g.remove(tmp);c.body=new T.Group;c.body.add(o);g.add(c.body);
if(m.animations.length){c.mix=new T.AnimationMixer(o);m.animations.forEach(a=>c.acts[a.name]=c.mix.clipAction(a))}if(!name)info();if(!m.animations.length)legs(o,c)}catch(e){fail(e)}},e=>{clearTimeout(dog);fail(e)})}).catch(fail);return c};
c.tick=(move,run,dt,t)=>{c.amp.value+=((move?run?.6:.42:0)-c.amp.value)*.15;c.phase.value+=move?dt*(run?11:7.5):0;if(c.mix){const a=c.acts[move?run?'Run':'Walk':'Idle'];if(a&&a!=c.cur){a.reset().fadeIn(.2).play();a.timeScale=move&&!run?1.4:1;c.cur?.fadeOut(.2);c.cur=a}c.mix.update(dt)}
else if(c.body){c.body.position.y=move?Math.abs(Math.cos(c.phase.value))*.035:0;c.body.rotation.x=move?.03:0}};return c}
const hero=person(),pos=hero.g.position;pos.set(3,0,2.1);let yaw=.8,pitch=-.2,third=true,keys={},joy=[0,0],near=null,dead=false,sent='',sentAt=0;
let problem='';const seen=new Set,info=()=>{if(problem)q('.s-info').textContent=problem;else if(ready)q('.s-info').textContent=`مكتب فواز · فحصت ${seen.size} من ${items.length}`};
const open=d=>{if(Math.hypot(d.p[0]-pos.x,d.p[1]-pos.z)>2.4)return toast('قرّب أكثر');seen.add(d.aid);info();keys={};document.exitPointerLock?.();evPage(d.aid)};
// أصحابك
let ref=null,off=null,roomId=null;const friends=new Map;
const push=on=>ref?.set({uid:me.id,pos:[+pos.x.toFixed(2),+pos.z.toFixed(2),+hero.g.rotation.y.toFixed(2)],name:me.username,on,k:hero.k,t:Date.now()}).catch(console.error);
api('my_room').then(({room})=>{if(dead)return;hero.load(Math.max(0,room?.members.indexOf(me.id)??0)%2);if(!room)return;roomId=room.id;const base=fs.collection(`rooms/${room.id}/vote`);ref=base.doc('pos_'+me.id);push(true);
off=base.onSnapshot(s=>s.docs.forEach(d=>{const v=d.data();if(!v.pos||v.uid==me.id)return;let f=friends.get(v.uid);if(!f){f=person(v.name).load(v.k?1:0);f.g.position.set(v.pos[0],0,v.pos[1]);friends.set(v.uid,f)}f.v=v;f.at=Date.now()}),console.error)}).catch(e=>{console.error(e);hero.load(0)});
// تحكم
const dirs={KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
const kd=e=>{if(document.querySelector('dialog[open]'))return;if(e.code=='KeyV')third=!third;if(e.code=='KeyE'){if(near&&!e.repeat)open(near);return}keys[e.code]=true;if(dirs[e.code])e.preventDefault()},ku=e=>delete keys[e.code];
let look=null,stick=null;const cv=R.domElement,joyEl=q('.s-joy'),knob=joyEl.firstChild;
const turn=(x,y,k)=>{yaw-=x*k;pitch=Math.max(-1.3,Math.min(1.2,pitch-y*k))};
const mm=e=>{if(document.pointerLockElement==cv)turn(e.movementX,e.movementY,.0024)};addEventListener('mousemove',mm);
cv.onpointerdown=e=>{if(e.pointerType=='mouse'){if(document.pointerLockElement==cv)return;cv.requestPointerLock?.()}look={id:e.pointerId,x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(look?.id!=e.pointerId||document.pointerLockElement==cv)return;const x=e.clientX-look.x,y=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;turn(x,y,.005)};
cv.onpointerup=cv.onpointercancel=e=>{if(look?.id==e.pointerId)look=null};
const move=e=>{const r=joyEl.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1,l=Math.max(1,Math.hypot(x,y));joy=[x/l,-y/l];knob.style.transform=`translate(${x/l*34}px,${y/l*34}px)`};
joyEl.onpointerdown=e=>{stick=e.pointerId;joyEl.setPointerCapture(stick);move(e)};joyEl.onpointermove=e=>{if(e.pointerId==stick)move(e)};
joyEl.onpointerup=joyEl.onpointercancel=()=>{stick=null;joy=[0,0];knob.style.transform=''};
q('.s-act').onclick=()=>phone&&near&&open(near);q('.s-x').onclick=()=>close();
el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(b.dataset.s=='view')return third=!third;if(!call.stream){if(!roomId)return toast('المكالمة بس لما تلعب بغرفة');return startCall(roomId)}call.muted=!call.muted;call.stream.getAudioTracks().forEach(t=>t.enabled=!call.muted);b.textContent=call.muted?'🔇':'🎙️';callUI()});
const size=()=>{const w=el.clientWidth,h=el.clientHeight;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};size();
addEventListener('resize',size);addEventListener('keydown',kd);addEventListener('keyup',ku);
const blocked=(x,z)=>Math.abs(x)>4.5||Math.abs(z)>3.5||BLOCK.some(b=>x>b.min.x-.22&&x<b.max.x+.22&&z>b.min.z-.22&&z<b.max.z+.22);
let shown,last=performance.now(),slow=0,frames=0,since=last;
// إذا الجهاز ضعيف بننزّل دقة الرسم شوي شوي، وإذا مرتاح بنرجّعها
function tune(t){frames++;if(t-since<1500)return;const fps=frames*1000/(t-since);frames=0;since=t;const next=fps<40?Math.max(Math.min(.85,maxRatio),ratio-.15):fps>56?Math.min(maxRatio,ratio+.1):ratio;if(next!=ratio){ratio=next;R.setPixelRatio(ratio);size()}}
function frame(t){if(dead)return;requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000);last=t;
if(document.querySelector('dialog[open]')){frames=0;since=t;return}tune(t);
let ix=joy[0],iy=joy[1];for(const k in keys)if(dirs[k]){ix+=dirs[k][0];iy+=dirs[k][1]}
const l=Math.hypot(ix,iy),walk=ready&&l>.1&&!document.querySelector('dialog[open]');
if(walk){const v=(keys.ShiftLeft?3.8:2.3)*dt/Math.max(1,l),dx=(ix*Math.cos(yaw)-iy*Math.sin(yaw))*v,dz=(-ix*Math.sin(yaw)-iy*Math.cos(yaw))*v;
if(!blocked(pos.x+dx,pos.z))pos.x+=dx;if(!blocked(pos.x,pos.z+dz))pos.z+=dz;hero.g.rotation.y=Math.atan2(dx,dz)}
hero.tick(walk,keys.ShiftLeft,dt,t);
friends.forEach(f=>{const p=f.g.position,dx=f.v.pos[0]-p.x,dz=f.v.pos[1]-p.z;f.g.visible=f.v.on&&Date.now()-f.at<15000;p.x+=dx*.1;p.z+=dz*.1;f.g.rotation.y=f.v.pos[2];f.tick(Math.hypot(dx,dz)>.08,false,dt,t)});
const state=`${pos.x.toFixed(1)},${pos.z.toFixed(1)}`;if(t-sentAt>(state==sent?5000:400)){sent=state;sentAt=t;push(true)}
hero.g.visible=third;const clamp=(v,m)=>Math.max(-m,Math.min(m,v));
if(third)cam.position.set(clamp(pos.x+Math.sin(yaw)*2.2,4.5),2.5,clamp(pos.z+Math.cos(yaw)*2.2,3.5));else{cam.position.set(pos.x,1.68+(walk?Math.sin(t*.011)*.025:0),pos.z);hero.g.rotation.y=yaw+Math.PI}
cam.rotation.set(third?pitch*.5-.25:pitch,yaw,0);near=null;let best=1e9;for(const{d:u}of items){const dx=u.p[0]-pos.x,dz=u.p[1]-pos.z,d=Math.hypot(dx,dz);if(d>2.4)continue;const score=d+(1+(dx*Math.sin(yaw)+dz*Math.cos(yaw))/(d||1))*1.2;if(score<best){best=score;near=u}}
const act=q('.s-act'),txt=near?`${phone?'🔍 افتح':'اضغط E'} · دليل ${near.n}: ${near.title}`:phone?'🔍 قرّب من دليل':'';if(txt!==shown){shown=txt;act.hidden=!txt;act.style.opacity=near?1:.45;act.textContent=txt}
R.render(S,cam)}
requestAnimationFrame(frame);
function close(){if(dead)return;dead=true;push(false);off?.();removeEventListener('resize',size);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('mousemove',mm);document.exitPointerLock?.();R.dispose();R.forceContextLoss();el.remove();if(document.fullscreenElement)document.exitFullscreen()}}
document.addEventListener('click',e=>{if(e.target.closest('[data-scene]'))openScene()});
