// مقدمة القضية: أول ما يبدأ التحقيق بيشتغل الفيديو الأول، وبعده فيديو القضية (عند كل لاعب على جهازه)
async function caseIntro(c){if(!c.intro||document.getElementById('intro'))return;
let room=null;try{room=(await api('my_room')).room}catch{}
const key='intro_'+c.id+'_'+(room?room.id:'solo');
if(document.getElementById('intro'))return;
try{if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,1)}catch{}
const list=[c.intro,c.video].filter(Boolean);let i=0;
const d=document.createElement('div');d.id='intro';
d.innerHTML='<video playsinline preload="auto"></video><button type="button" class="go" hidden>▶ شغّل الفيديو</button><button type="button" class="skip">تخطي ⏭</button>';
d.style.cssText='position:fixed;inset:0;z-index:9999;background:#000;display:flex;align-items:center;justify-content:center';
const v=d.querySelector('video'),go=d.querySelector('.go'),skip=d.querySelector('.skip');
v.style.cssText='width:100%;height:100%;object-fit:contain';
go.style.cssText='position:absolute;font-size:20px;padding:14px 28px';
skip.style.cssText='position:absolute;bottom:max(16px,env(safe-area-inset-bottom));left:16px;opacity:.85';
const end=()=>{v.pause();d.remove();removeEventListener('hashchange',end)};
const play=()=>{go.hidden=true;v.play().catch(()=>go.hidden=false)};
const next=()=>{if(++i>=list.length)return end();v.src=list[i];play()};
v.onended=v.onerror=skip.onclick=next;go.onclick=play;addEventListener('hashchange',end);
document.body.append(d);v.src=list[0];play()}
