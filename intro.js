// مقدمة القضية: أول ما تدخل بيشتغل الفيديو الأول بس. تخطي أو نهاية الفيديو بترجعك لصفحة القضية
async function caseIntro(c){if(!c.intro||document.getElementById('intro'))return;
let room=null;try{room=(await api('my_room')).room}catch{}
const key='intro_'+c.id+'_'+(room?room.id:'solo');
if(document.getElementById('intro'))return;
try{if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,1)}catch{}
const d=document.createElement('div');d.id='intro';
d.innerHTML='<video playsinline preload="auto"></video><button type="button" class="skip">تخطي ⏭</button>';
d.style.cssText='position:fixed;inset:0;z-index:9999;background:#000;display:flex;align-items:center;justify-content:center';
const v=d.querySelector('video'),skip=d.querySelector('.skip');
v.style.cssText='width:100%;height:100%;object-fit:contain';
skip.style.cssText='position:absolute;bottom:max(16px,env(safe-area-inset-bottom));left:16px;opacity:.85';
const end=()=>{v.pause();d.remove();removeEventListener('hashchange',end)};
// إذا المتصفح منع التشغيل بالصوت بيشتغل صامت، ولمسة على الفيديو بترجّع الصوت
const play=()=>v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})});
v.onclick=()=>{v.muted=false;v.play().catch(()=>{})};
v.onended=v.onerror=skip.onclick=end;addEventListener('hashchange',end);
document.body.append(d);v.src=c.intro;play()}
