// نموذج أولي: استجواب 3D لمروان فقط. بيستعمل نفس ask() ونفس محركات الصوت والمايك
const IRO='f17_marwan';
function openInterro(dlg){
if(!window.THREE||!THREE.GLTFLoader)return toast('ما تحمّل محرك 3D، تأكد من النت');
const T=THREE,el=document.createElement('div');el.className='iro';
el.innerHTML=`<style>.iro{position:absolute;inset:0;z-index:5;background:#0d1012;display:flex;flex-direction:column}.iro canvas{display:block;width:100%;height:100%}.iro .v{flex:1;min-height:0;position:relative}.iro .st{position:absolute;top:calc(8px + env(safe-area-inset-top));inset-inline:12px;margin:0;color:#cfd6d2;font-size:13px}.iro .sub{position:absolute;bottom:8px;inset-inline:12px;margin:0;padding:8px 12px;background:#000b;color:#fff;border-radius:10px;max-height:38%;overflow:auto}.iro form{display:flex;gap:6px;padding:8px}.iro input{flex:1;min-width:0;font-size:16px}.iro .call{margin:0 8px 8px}.iro .back{margin:0 8px calc(8px + env(safe-area-inset-bottom))}</style>
<div class="v"><p class="st" role="status">جاري تجهيز غرفة الاستجواب…</p><p class="sub" hidden></p></div><form><button type="button" class="ghost ic" aria-label="احكي سؤالك">🎤</button><input maxlength="200" placeholder="اسأل مروان" autocomplete="off"><button>اسأل</button></form><button type="button" class="ghost call">📞 ابدأ محادثة صوتية</button><button type="button" class="ghost back">⌨️ ارجع للمحادثة الكتابية</button>`;
dlg.append(el);
const q=s=>el.querySelector(s),view=q('.v'),st=q('.st'),sub=q('.sub'),form=q('form'),input=q('input'),mic=form.querySelector('[aria-label]');
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.outputEncoding=T.sRGBEncoding;view.prepend(R.domElement);
const S=new T.Scene,cam=new T.PerspectiveCamera(42,1,.05,20);S.background=new T.Color('#1b2124');
S.add(new T.HemisphereLight('#c8d6dc','#2a231d',.65));const lamp=new T.SpotLight('#ffe3bd',1.1,6,1,.7);lamp.position.set(.2,2.6,.9);lamp.target.position.set(0,1,0);S.add(lamp,lamp.target);
const box=(w,h,d,c,x,y,z,o)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.8,...o}));m.position.set(x,y,z);S.add(m);return m};
box(5,3,.1,'#59666a',0,1.5,-1.2);box(.1,3,4,'#4a5559',-1.9,1.5,0);box(.1,3,4,'#4a5559',1.9,1.5,0);box(5,.1,4,'#272b2c',0,-.05,0);
box(1.5,.75,.04,'#22272a',0,1.55,-1.14);box(1.4,.65,.02,'#0a1418',0,1.55,-1.11,{roughness:.12,metalness:.8});// مراية المراقبة
box(1.3,.05,.65,'#6d7173',0,.73,.55,{metalness:.6,roughness:.4});[-.57,.57].forEach(x=>box(.06,.72,.5,'#33373a',x,.36,.55));
box(.48,.05,.45,'#2b2f31',0,.46,-.03);box(.48,.6,.05,'#2b2f31',0,.8,-.27);box(.22,.012,.3,'#b89a62',.35,.762,.6);
let dead=false,ready=false,head,neck,spine,inCall=false,analyser,wave,node,rec,talking=false,busy=false,turn=0,mood='calm',timer;
const resize=()=>{const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.position.set(0,1.32,w<h?1.75:1.5);cam.lookAt(0,1.1,0);cam.updateProjectionMatrix()};
addEventListener('resize',resize);resize();
const cv=document.createElement('canvas');cv.width=cv.height=500;const g2=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
const img=new Image;const photo=new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src='images/017/marwan_head.webp'});
photo.then(()=>charFile(1)).then(b=>new Promise((ok,no)=>new T.GLTFLoader().parse(b,'',ok,no))).then(g=>{if(dead)return;const o=g.scene;o.position.y=-.43;S.add(o);const B={};
o.traverse(m=>{if(m.isBone)B[m.name.replace(/_\d+$/,'')]??=m;if(!m.isMesh)return;m.frustumCulled=false;const n=m.name.replace(/_\d+$/,'');
if(/^(Head|Hair|Mouth|Eye_[LR]|Hat|Coat|CoatCollar|Lapel_[LR]|Tie|Pockets|Belt)$/.test(n))m.visible=false;
if(/^(Shirt|Collar|Arm_[LR])$/.test(n)){m.material=m.material.clone();m.material.map=null;m.material.color.set('#3d4a3c').convertSRGBToLinear()}
});
o.updateMatrixWorld(true);
const aim=(a,b,x,y,z)=>{const A=B[a],p=A.getWorldPosition(new T.Vector3),d=B[b].getWorldPosition(new T.Vector3).sub(p).normalize(),turnQ=new T.Quaternion().setFromUnitVectors(d,new T.Vector3(x,y,z).normalize()),W=A.getWorldQuaternion(new T.Quaternion),P=A.parent.getWorldQuaternion(new T.Quaternion);A.quaternion.copy(P.invert().multiply(turnQ.multiply(W)));o.updateMatrixWorld(true)};
for(const[s,k]of[['Left',1],['Right',-1]]){aim(s+'UpLeg',s+'Leg',.08*k,0,1);aim(s+'Leg',s+'Foot',0,-1,0);aim(s+'Arm',s+'ForeArm',.12*k,-1,.2);aim(s+'ForeArm',s+'Hand',-.4*k,.35,1)}
head=B.Head;neck=B.Neck;spine=B.Spine1;
const k=.00072,geo=new T.PlaneGeometry(500*k,500*k,24,24),p=geo.attributes.position;
for(let i=0;i<p.count;i++){const x=p.getX(i)+(250-272)*k,y=p.getY(i)+(203-250)*k;p.setXYZ(i,x,y+1.667-.43,.035+.075*Math.sqrt(Math.max(0,1-(x/.12)**2-(y/.17)**2)))}
const face=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.05,color:'#d8d2cc'}));face.frustumCulled=false;S.add(face);
const flesh=new T.MeshStandardMaterial({color:new T.Color('#a87659').convertSRGBToLinear(),roughness:.8}),throat=new T.Mesh(new T.CylinderGeometry(.044,.052,.13,20),flesh);throat.position.set(0,1.51-.43,0);S.add(throat);
const back=new T.Mesh(new T.SphereGeometry(.085,24,16),new T.MeshStandardMaterial({color:'#0d0806',roughness:1}));back.scale.set(1,1.15,.8);back.position.set(0,1.67-.43,-.035);S.add(back);
[face,back].forEach(m=>head.attach(m));
drawFace(g2,img,0,0,0,0);ready=true;st.textContent='مروان قاعد قدّامك. اسأله.'}).catch(e=>{console.error(e);st.textContent='ما تحمّلت الشخصية. ارجع للكتابة وجرّب مرة ثانية.'});
let open=0,blinkAt=2,gx=0,lookAt=0,brow=0;
R.setAnimationLoop(ms=>{const t=ms/1000;if(ready){let level=0;
if(talking){if(analyser){analyser.getByteTimeDomainData(wave);let s=0;for(const v of wave)s+=(v-128)**2;level=Math.min(1,Math.sqrt(s/wave.length)/28)}else level=Math.max(0,Math.sin(t*13)*.5+Math.sin(t*7.3)*.4)}
open+=(level-open)*.4;
brow+=((mood=='tense'?5:mood=='warm'?3:0)+(talking?open*3:0)-brow)*.1;
if(t>lookAt){lookAt=t+.6+Math.random()*2;const away=busy||mood=='tense';gx=Math.round((Math.random()-.5)*(away?7:2))}
if(t>blinkAt+.15)blinkAt=t+(mood=='tense'?1:2.5)+Math.random()*2;const shut=t>blinkAt?1:0;drawFace(g2,img,open,shut,gx,brow);tex.needsUpdate=true;
const shake=talking&&mood=='deny'?Math.sin(t*6)*.09:0;
head.rotation.set((busy?.14:0)+Math.sin(t*.7)*.02+open*.04,Math.sin(t*.43)*.05+shake,mood=='tense'?.05:0);
neck.rotation.x=mood=='tense'?.06:0;spine.rotation.x=Math.sin(t*1.7)*.012+(mood=='tense'?-.04:talking?.025:0)}
R.render(S,cam)});
const hush=()=>{turn++;clearTimeout(timer);talking=false;analyser=null;try{node?.stop()}catch{}node=null;window.speechSynthesis?.cancel();const r=rec;rec=null;r?.abort();mic.textContent='🎤'};
const AC=()=>{audio||=new(window.AudioContext||window.webkitAudioContext);audio.resume()};
async function speak(text){const mine=turn,end=()=>{if(mine!=turn)return;clearTimeout(timer);talking=false;analyser=null;st.textContent='دورك.';if(inCall)listen()};
const device=()=>{const S2=window.speechSynthesis;if(!S2){st.textContent='الصوت غير متاح، اقرأ الرد تحت.';return}const u=new SpeechSynthesisUtterance(text),v=naturalVoice(IRO)||S2.getVoices().find(v=>v.lang.startsWith('ar'));if(v)u.voice=v;u.lang=v?.lang||'ar-SA';[u.pitch,u.rate]=TONE[IRO];u.onstart=()=>{if(mine==turn)talking=true};u.onend=u.onerror=end;S2.speak(u);timer=setTimeout(end,4000+text.length*150)};
if(naturalVoice(IRO))return device();
st.textContent='عم يجهّز صوته…';
try{const buf=await Promise.race([voiceOf(IRO,text),new Promise((_,no)=>setTimeout(()=>no(Error('tts timeout')),30000))]);if(mine!=turn)return;
node=audio.createBufferSource();node.buffer=buf;analyser=audio.createAnalyser();analyser.fftSize=512;wave=new Uint8Array(512);node.connect(analyser);analyser.connect(audio.destination);node.onended=end;talking=true;st.textContent='مروان بيحكي';node.start()}
catch(e){console.error(e);if(mine==turn)device()}}
async function send(text){text=text.trim();if(!text||busy||asking)return;hush();AC();const mine=turn;busy=true;sub.hidden=true;st.textContent='مروان بيفكر…';
mood=/قتل|كذب|دليل|مصاري|تحويل|سامر|مبلغ|وين كنت/.test(text)?'tense':/مرحبا|السلام|كيفك|اسمك/.test(text)?'warm':'calm';
await ask(text);busy=false;if(dead||mine!=turn)return;
const reply=logGet(IRO).filter(m=>!m.me&&!m.sys).pop();if(!reply)return;
if(/^(لا[ ،,.]|أبداً|ابدا|مستحيل)|ما (قتلت|عملت|إلي)/.test(reply.text))mood='deny';
sub.textContent=reply.text;sub.hidden=false;speak(reply.text)}
form.onsubmit=e=>{e.preventDefault();send(input.value);input.value=''};
const call=q('.call'),hang=()=>{inCall=false;call.textContent='📞 ابدأ محادثة صوتية';hush()};
function listen(){if(!SR)return st.textContent='متصفحك ما بيدعم المايك، اكتب سؤالك.';hush();AC();const r=rec=new SR;r.lang='ar-JO';let said='';
r.onresult=e=>{said=e.results[0][0].transcript};r.onerror=e=>{if(e.error=='not-allowed')hang();st.textContent=e.error=='not-allowed'?'اسمح للموقع يستعمل المايك':'ما سمعتك، جرّب مرة ثانية'};
r.onend=()=>{if(rec!=r)return;rec=null;mic.textContent='🎤';if(said)send(said);else if(inCall)timer=setTimeout(listen,600)};mic.textContent='🔴';st.textContent='سامعك…';r.start()}
mic.onclick=()=>{if(rec)return rec.stop();listen()};
call.onclick=()=>{if(inCall){hang();st.textContent='انتهت المحادثة الصوتية.';return}if(!SR)return st.textContent='متصفحك ما بيدعم المايك، جرّب Chrome';inCall=true;call.textContent='📵 أنهِ المحادثة';listen()};
const close=()=>{if(dead)return;dead=true;inCall=false;tex.dispose();hush();R.setAnimationLoop(null);removeEventListener('resize',resize);S.traverse(m=>{m.geometry?.dispose();m.material?.dispose?.()});R.dispose();R.forceContextLoss();el.remove()};
q('.back').onclick=()=>{close();askUI()};dlg.addEventListener('close',close)}
const chatBeforeIro=openChat;
openChat=()=>{chatBeforeIro();const d=document.querySelector('dialog.chatpage');if(!d||who!=IRO)return;
const b=document.createElement('button');b.type='button';b.className='ghost';b.textContent='🪑 3D';b.setAttribute('aria-label','استجواب ثلاثي الأبعاد');d.querySelector('.chathead [data-id]').before(b);
b.onclick=()=>{d.querySelector('.tray').hidden=true;openInterro(d)}};
