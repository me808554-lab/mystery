// القضايا الجاهزة داخل الكود. الصور: بدّل file بمسار صورتك. الفيديو: حط ملفك بالمسار المكتوب بـ video
const svg=b=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${b}</svg>`);
const back=c=>`<defs><radialGradient id="g" cy=".35" r=".8"><stop stop-color="${c}"/><stop offset="1" stop-color="#0b0618"/></radialGradient></defs><rect width="100" height="100" fill="url(#g)"/>`;
const face=(bg,hair,long,glasses)=>svg(`${back(bg)}${long?`<path d="M25 78C20 10 80 10 75 78z" fill="${hair}"/>`:''}<path d="M15 100c3-23 18-28 35-28s32 5 35 28z" fill="#241640"/><path d="M42 72l8 12 8-12z" fill="#eee"/><path d="M43 60h14v14q-7 6-14 0z" fill="#c48f6a"/><ellipse cx="50" cy="45" rx="19" ry="23" fill="#dca983"/><path d="M30 45C24 12 76 12 70 45Q66 28 55 27Q42 36 33 32z" fill="${hair}"/><path d="M38 41q5-3 9 0M53 41q4-3 9 0" stroke="#3a241a" stroke-width="2" fill="none"/><circle cx="42.500" cy="47" r="2.200" fill="#22150f"/><circle cx="57.500" cy="47" r="2.200" fill="#22150f"/><path d="M50 48v8h-3M43 61q7 3 14 0" stroke="#8a5340" stroke-width="1.800" fill="none"/>${glasses?'<g fill="none" stroke="#1a1a1a" stroke-width="1.300"><rect x="35" y="42" width="14" height="10" rx="4"/><rect x="51" y="42" width="14" height="10" rx="4"/><path d="M49 46h2"/></g>':''}`);
const art=(c,e)=>svg(`${back(c)}<text x="50" y="66" font-size="46" text-anchor="middle">${e}</text>`);
const A=(aid,type,title,body,file,more={})=>({aid,type,title,body,file,id:'c001/assets/'+aid,builtin:true,...more});
const CASES=[];
// الأدلة المخفية: بتنفتح لما تواجه الشخص المناسب بالإشي المناسب
const LOCK={};
const norm=q=>q.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
const foundKey=c=>`found_${fbAuth.currentUser?.uid}_${c}`,found=c=>JSON.parse(localStorage.getItem(foundKey(c))||'[]');
const ALL=()=>CASES.flatMap(x=>x.assets);
function unlock(aid,q,item){const c=CASE.c.id,f=found(c),id=Object.keys(LOCK).find(k=>{const l=LOCK[k];return l.who==aid&&!f.includes(k)&&(!l.need||f.includes(l.need))&&(item?(l.show?l.show.includes(item.aid):l.re.test(norm(item.title))):l.re.test(norm(q)))});
if(!id)return;localStorage.setItem(foundKey(c),JSON.stringify([...f,id]));return{say:LOCK[id].say,title:ALL().find(x=>x.aid==id).title}}
// أجوبة بدون ذكاء اصطناعي: العمر، الشغل، وين كنت، العلاقة، القهوة، الكاميرا، المصاري، مين القاتل، غير هيك
const ANS={};
function chit(n){const m=n.match(/(?:انا اسمي|اسمي) (\S+)/);
if(m&&!/شو|ايش/.test(m[1]))return `أهلاً ${m[1]}. تفضل، شو بدك تعرف؟`;
if(/كيفك|كيف حالك|شلونك|اخبارك/.test(n))return 'مش منيح بصراحة، اللي صار صعب. تفضل اسأل.';
if(/مرحبا|السلام|هلا|اهلا|مساء|صباح/.test(n))return 'أهلاً يا محقق.';
if(/شكرا|يعطيك/.test(n))return 'العفو.';}
const RE=[/عمرك|قديش عمر|كم سنه/,/شغلك|بتشتغل|مهنتك|وظيفتك/,/وين كنت|مكانك|اي ساعه|متي|امتي|طلعت|اخر مره|وقت الجريمه/,/علاقتك|بتعرفه|شو بصير|قرابتك|مين انت/,/قهوه|فنجان|شاي|كوب| سم |مسموم|شربت|بصمات/,/كاميرا|مصباح|سياره|بوابه|10:40/,/مصاري|فلوس|دين|ديون|حساب|تقرير|محاسب|شركه|سرق|رهن|ساعه|طلاق|محامي|خلاف|مشكله/,/مين قتل|مين القاتل|بتشك|مشتبه|قتلت/];
function localReply(aid,q){const n=norm(q),a=ANS[aid];
if(/شو اسمك|ايش اسمك/.test(n))return 'اسمي '+ALL().find(x=>x.aid==aid).title+'.';
const c=chit(n);if(c)return c;
if(/طقس|الجو |الجو$|مباراه|اكله|طبخ|فيلم|اغنيه|برمج|واجب/.test(n+' '))return 'ما إلي علاقة بهالحكي، اسألني عن القضية.';
let i=RE.findIndex(r=>r.test(n));if(i==7&&/قتلت/.test(n))return 'لا، ما قتلته!';
if(i>=0)return a[i];
return /سامر|جريمه|قتل|مات|ليله|خميس|بيت|مكتب|باب|طارق|ليلي|كريم|فارس|مايا|عمر|دانا|معرض|لوحه|مخزن|مفتاح|شفت|سمعت|صار|ليش|دليل|فواز|مروان|هبه|رامي|ليث|ارض|418|ملف|عقد/.test(n)?a[8]:'هالسؤال ما إله علاقة بالقضية يا محقق.'}
const db0=db;db=async(act,d)=>{const u=fbAuth.currentUser,k=`acc_${u?.uid}_${d?.id}`,c=CASES.find(x=>x.case.id==d?.id);
if(act=='cases')return{list:CASES.map(x=>({...x.case,percent:0}))};
if(act=='case'&&c){const s=JSON.parse(localStorage.getItem(k)||'null');return{case:c.case,assets:c.assets.filter(a=>!LOCK[a.aid]||found(d.id).includes(a.aid)),accused:s,verdict:s?s.suspect==c.killer&&s.ev.length>=2&&s.ev.every(e=>c.proof.includes(e))&&(c.need||[]).every(g=>g.some(e=>s.ev.includes(e))):null}}
if(act=='accuse'&&c){if(!d.ev?.length)throw 'ما بتقدر تتهم حدا بدون دليل';localStorage.setItem(k,JSON.stringify({suspect:d.suspect,ev:d.ev}));return{}}
if(act=='case_reset'&&c){localStorage.removeItem(k);localStorage.removeItem(foundKey(d.id));return{}}
return db0(act,d)};
