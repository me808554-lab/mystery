// التحقيق: قائمة المشتبه بهم، وغرفة استجواب بمنظور المحقق بملء الشاشة
// الأرقام: [عين يسار، عين يمين، الفم] بالبكسل على صورة 864×1152
const SUS={f17_samer:['samer',[424,172],[473,163],[454,220]],f17_rami:['rami',[413,170],[461,180],[429,224]],
f17_marwan:['marwan',[412,169],[459,177],[427,225]],f17_hiba:['hiba',[411,175],[461,181],[432,231]],f17_laith:['laith',[430,167],[481,167],[457,222]]};
const CDN='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/OBJLoader.js';
const loadCase=async()=>{const{case:c,assets:a}=await api('case',{id:'c004'});CASE={c,a}};
NAV.interro='التحقيق';MAIN.push('interro');
ICON.interro='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M8 3h8l2 6H6zM12 1v2M12 13v1M5 21l3-6M19 21l-3-6M3 17h18"/></svg>';
pages.interro=async()=>{await loadCase();return `<h1>مين بدك تستجوب؟</h1><div class="iro-list">${Object.entries(SUS).map(([id,[f]])=>{const s=CASE.a.find(x=>x.aid==id);return s?`<button type="button" data-room="${id}"><img src="interro/${f}.webp" alt=""><b>${esc(s.title)}</b></button>`:''}).join('')}</div>`};
document.head.insertAdjacentHTML('beforeend',`<style>
.iro-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;max-width:900px;margin:auto}
.iro-list button{display:block;padding:0;overflow:hidden;background:#d9d6cf;color:#111;border:1px solid var(--line);border-radius:12px}
.iro-list img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;object-position:top}.iro-list b{display:block;padding:10px;background:#17121f;color:#fff}
dialog.iro{position:fixed;inset:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#07090a;color:#fff;overflow:hidden}
.iro canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.iro .x{position:absolute;z-index:2;top:calc(10px + env(safe-area-inset-top));left:10px;width:44px;height:44px;padding:0;border-radius:50%;background:#000a}
.iro .top{position:absolute;z-index:1;top:calc(12px + env(safe-area-inset-top));left:64px;right:12px;max-width:620px;margin:0 auto;text-align:center;pointer-events:none}
.iro .sub{margin:8px 0 0;padding:10px 14px;background:#000c;border-radius:12px;font-size:17px;max-height:30vh;overflow:auto;pointer-events:auto}
.iro .st{font-size:13px;text-shadow:0 1px 4px #000}
.iro form{position:absolute;z-index:1;left:0;right:0;bottom:0;max-width:640px;margin:auto;display:flex;gap:8px;padding:10px 10px calc(10px + env(safe-area-inset-bottom))}
.iro input{flex:1;min-width:0;font-size:16px}</style>`);
document.addEventListener('click',e=>{const b=e.target.closest('[data-room]');if(b)openRoom(b.dataset.room)});
const VERT=`uniform float t,talk,look;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;
float chest=exp(-pow((uv.y-.62)/.13,2.));p.x*=1.+.008*chest*sin(t*1.7);p.y+=.004*sin(t*1.7)*smoothstep(.45,.7,uv.y);
float h=smoothstep(.73,.84,uv.y),a=h*(.012*sin(t*.6)+look+.01*talk*sin(t*5.));vec2 o=vec2(p.x,p.y-.5);
p.x=o.x*cos(a)-o.y*sin(a);p.y=.5+o.x*sin(a)+o.y*cos(a)-h*.006*talk*abs(sin(t*4.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const FRAG=`uniform sampler2D map;uniform vec2 e1,e2,m;uniform float blink,open;varying vec2 vUv;const vec2 S=vec2(864.,1152.);
void main(){vec2 px=vec2(vUv.x,1.-vUv.y)*S,q=px;
for(int i=0;i<2;i++){vec2 d=(px-(i==0?e1:e2))/vec2(13.,8.);float w=1.-smoothstep(.5,1.,length(d));q.y-=blink*w*9.;}
vec2 d=(px-m-vec2(0.,8.))/vec2(26.,20.);float w=(1.-smoothstep(.4,1.,length(d)))*smoothstep(-2.,3.,px.y-m.y);q.y-=open*7.*w;
vec4 c=texture2D(map,vec2(q.x/S.x,1.-q.y/S.y));if(c.a<.5)discard;
float gap=(1.-smoothstep(.5,1.,length((px-m-vec2(0.,2.))/vec2(17.,1.+5.*open))))*step(.08,open);c.rgb=mix(c.rgb,vec3(.16,.06,.05),gap*.85);
float shade=mix(.5,.93,smoothstep(.35,.85,vUv.y));gl_FragColor=vec4(c.rgb*shade*vec3(1.,.96,.9),1.);}`;
async function openRoom(id){
if(!CASE||CASE.c.id!='c004')await loadCase();who=id;
const[f,e1,e2,mouth]=SUS[id],s=CASE.a.find(x=>x.aid==id),d=document.createElement('dialog');d.className='iro';
d.innerHTML=`<button type="button" class="x" aria-label="اطلع من الغرفة">✕</button><div class="top"><div class="st" role="status">عم تفتح الغرفة…</div><p class="sub" hidden></p></div>
<form><button type="button" class="ghost ic" data-mic aria-label="احكي بصوتك">🎤</button><input maxlength="200" placeholder="اكتب سؤالك" autocomplete="off"><button>اسأل</button></form>`;
document.body.append(d);d.showModal();document.documentElement.requestFullscreen?.().catch(()=>{});
const q=x=>d.querySelector(x),st=q('.st'),sub=q('.sub'),mic=q('[data-mic]');
let dead=false,rec,node,analyser,wave,timer,talking=false,voice=false,turn=0,R,drop=()=>{};
const hush=()=>{turn++;clearTimeout(timer);talking=false;analyser=null;try{node?.stop()}catch{}window.speechSynthesis?.cancel();const r=rec;rec=null;r?.abort();mic.textContent='🎤'};
const ctx=()=>{audio||=new(window.AudioContext||window.webkitAudioContext);audio.resume()};
const show=x=>{sub.textContent=x;sub.hidden=false};
async function speak(text){const mine=turn,end=()=>{if(mine!=turn)return;clearTimeout(timer);talking=false;analyser=null;st.textContent='دورك.';if(voice)listen()};
const device=()=>{const y=window.speechSynthesis,v=naturalVoice(id)||y?.getVoices().find(v=>v.lang.startsWith('ar'));if(!v){show(text);st.textContent='ما في صوت عربي على جهازك.';return}
const u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;[u.pitch,u.rate]=TONE[id]||[1,1];u.onstart=()=>talking=mine==turn;u.onend=u.onerror=end;y.speak(u);timer=setTimeout(end,4000+text.length*150)};
if(naturalVoice(id))return device();st.textContent='لحظة…';
try{const buf=await Promise.race([voiceOf(id,text),new Promise((_,no)=>setTimeout(()=>no(Error('tts')),20000))]);if(mine!=turn)return;
node=audio.createBufferSource();node.buffer=buf;analyser=audio.createAnalyser();analyser.fftSize=512;wave=new Uint8Array(512);node.connect(analyser);analyser.connect(audio.destination);node.onended=end;talking=true;st.textContent='';node.start()}catch(e){console.error(e);if(mine==turn)device()}}
async function send(text,spoken){text=text.trim();if(!text||asking)return;hush();voice=spoken;const mine=turn;sub.hidden=true;st.textContent=s.title+' بيفكر…';
await ask(text);if(dead||mine!=turn)return;const log=logGet(id),last=log.filter(m=>!m.me&&!m.sys).pop(),note=log[log.length-1];if(!last)return;
st.textContent=note.sys?note.text:'';if(spoken)speak(last.text);else show(last.text)}
function listen(){if(!SR)return st.textContent='متصفحك ما بيدعم المايك، جرّب Chrome.';hush();ctx();const r=rec=new SR;r.lang='ar-JO';let said='';
r.onresult=e=>said=e.results[0][0].transcript;r.onerror=e=>{voice=false;st.textContent=e.error=='not-allowed'?'اسمح للموقع يستعمل المايك.':'ما سمعتك، اكبس المايك وجرّب مرة ثانية.'};
r.onend=()=>{if(rec!=r)return;rec=null;mic.textContent='🎤';if(said)send(said,true)};voice=true;sub.hidden=true;mic.textContent='🔴';st.textContent='سامعك…';r.start()}
mic.onclick=()=>{ctx();if(rec){voice=false;hush();st.textContent=''}else listen()};
q('form').onsubmit=e=>{e.preventDefault();const i=q('input');if(asking)return;send(i.value,false);i.value=''};
const leave=()=>d.close();q('.x').onclick=leave;addEventListener('hashchange',leave);
d.onclose=()=>{dead=true;voice=false;hush();drop();d.remove();removeEventListener('hashchange',leave);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
try{
const T=THREE;if(!T.OBJLoader)await new Promise((ok,no)=>{const x=document.createElement('script');x.src=CDN;x.onload=ok;x.onerror=no;document.head.append(x)});
const tl=new T.TextureLoader,tex=u=>new Promise((ok,no)=>tl.load(u,ok,0,no));
const[room,t1,t2,t3,face]=await Promise.all([new Promise((ok,no)=>new T.OBJLoader().load('interro/room.obj',ok,0,no)),tex('interro/t1.webp'),tex('interro/t2.webp'),tex('interro/t3.webp'),tex(`interro/${f}.webp`)]);
if(dead)return;
R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=T.sRGBEncoding;d.prepend(R.domElement);
const S=new T.Scene,cam=new T.PerspectiveCamera(50,1,.05,20),M={};
[t1,t2,t3].forEach((x,i)=>{x.encoding=T.sRGBEncoding;M['texture_'+(i+1)]=new T.MeshStandardMaterial({map:x,roughness:.85,side:T.DoubleSide})});
M.mirror=new T.MeshStandardMaterial({color:'#11181c',metalness:.2,roughness:.7,side:T.DoubleSide});M.light=new T.MeshBasicMaterial({color:'#fff1d6',side:T.DoubleSide});M.alpha_0=new T.MeshBasicMaterial({visible:false});
const swap=m=>M[m.name]||M.mirror;room.traverse(o=>{if(!o.isMesh)return;o.material=Array.isArray(o.material)?o.material.map(swap):swap(o.material);if(o.name.startsWith('chair_2'))o.visible=false});
S.add(room,new T.HemisphereLight('#b9c9cf','#2b241d',.55));const lamp=new T.PointLight('#ffdfb0',.85,6);lamp.position.set(0,2.15,0);S.add(lamp);
face.minFilter=T.LinearFilter;face.generateMipmaps=false;
const U={map:{value:face},t:{value:0},talk:{value:0},look:{value:0},blink:{value:0},open:{value:0},e1:{value:new T.Vector2(...e1)},e2:{value:new T.Vector2(...e2)},m:{value:new T.Vector2(...mouth)}};
const who3=new T.Mesh(new T.PlaneGeometry(1.39,1.853,40,60),new T.ShaderMaterial({uniforms:U,vertexShader:VERT,fragmentShader:FRAG}));who3.position.set(.95,.9,0);who3.rotation.y=-Math.PI/2;S.add(who3);
let yaw=0,pitch=0,from,blinkAt=2,lookAt=0,look=0;const c=R.domElement;
c.onpointerdown=e=>from=[e.clientX,e.clientY,yaw,pitch];c.onpointerup=c.onpointercancel=()=>from=null;
c.onpointermove=e=>{if(!from)return;yaw=T.MathUtils.clamp(from[2]+(e.clientX-from[0])*.003,-.9,.9);pitch=T.MathUtils.clamp(from[3]+(e.clientY-from[1])*.002,-.35,.3)};
const size=()=>{const w=d.clientWidth,h=d.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?52:46;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
drop=()=>{removeEventListener('resize',size);R.setAnimationLoop(null);R.dispose();R.forceContextLoss()};
R.setAnimationLoop(ms=>{const t=ms/1000;let lv=0;if(talking){if(analyser){analyser.getByteTimeDomainData(wave);let n=0;for(const v of wave)n+=(v-128)**2;lv=Math.min(1,Math.sqrt(n/wave.length)/28)}else lv=Math.abs(Math.sin(t*11)*Math.sin(t*4.3))}
if(t>blinkAt+.14)blinkAt=t+2+Math.random()*3;if(t>lookAt){lookAt=t+2+Math.random()*3;look=(Math.random()-.5)*.03}
U.t.value=t;U.blink.value=t>blinkAt?1:0;U.open.value+=(lv-U.open.value)*.45;U.talk.value+=((talking?1:0)-U.talk.value)*.08;U.look.value+=(look-U.look.value)*.03;
const y=1.46+Math.sin(t*1.3)*.004;cam.position.set(-1.25,y,0);cam.lookAt(-1.25+Math.cos(yaw)*2.2,y-.24+pitch*2,Math.sin(yaw)*2.2);R.render(S,cam)});
st.textContent=s.title+' قاعد قبالك. اكتب، أو اكبس المايك واحكي.';
}catch(e){console.error(e);st.textContent='ما تحمّلت الغرفة. تأكد من النت واطلع وادخل مرة ثانية.'}}
if(location.hash=='#interro')render();
