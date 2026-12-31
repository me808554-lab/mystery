// حفظ تقدم القضية: ناخذ نسخة عند الدخول، ونرجعها إذا طلع اللاعب بدون حفظ
const SNAP='mystery_snap';
const caseKeys=c=>{const u=fbAuth.currentUser?.uid;return Object.keys(localStorage).filter(k=>k==`acc_${u}_${c}`||k==`found_${u}_${c}`||k.startsWith(`ask_${u}_${c}_`))};
const snapGet=()=>{try{return JSON.parse(sessionStorage.getItem(SNAP))}catch{return null}};
const snapDrop=()=>sessionStorage.removeItem(SNAP);
function snapTake(c){if(snapGet()?.c!=c)sessionStorage.setItem(SNAP,JSON.stringify({c,data:caseKeys(c).map(k=>[k,localStorage.getItem(k)])}))}
function snapRestore(){const s=snapGet();if(!s)return;caseKeys(s.c).forEach(k=>localStorage.removeItem(k));s.data.forEach(([k,v])=>localStorage.setItem(k,v))}

function modal(cls,html){const d=document.createElement('dialog');d.className=cls;d.innerHTML=`<form method="dialog">${html}</form>`;d.onclose=()=>d.remove();document.body.append(d);d.showModal();return d}

function exitCase(inRoom,lead){const note=!inRoom?'':lead?'<p>رح يرجع كل الفريق لصفحة الغرفة.</p>':'<p>رح ترجع أنت لصفحة الغرفة، والباقي بكملوا.</p>';
const d=modal('card ask',`<h2>هل أنت متأكد من الخروج من القضية؟</h2>${note}<p>بدك تحفظ تقدمك؟</p><div class="stack"><button value="save">احفظ القضية واخرج</button><button value="drop" class="ghost danger">اخرج بدون حفظ</button><button value="no" class="ghost">إلغاء</button></div>`);
d.addEventListener('close',async()=>{const v=d.returnValue;if(v!='save'&&v!='drop')return;
if(inRoom&&lead){try{await api('room_start',{on:false})}catch{return}}
if(v=='drop')snapRestore();snapDrop();tab='file';
if(!inRoom){location.hash='cases';return}
if(!lead)away=$('#call').dataset.room;render()})}

function brief(){const c=CASE.c,sus=CASE.a.filter(x=>x.type=='suspect'),vic=CASE.a.find(x=>x.type=='victim');
modal('sheet',`<div class="sheethead"><h1>ملخص القضية</h1><button value="x" class="ghost ic" aria-label="إغلاق">✕</button></div>
<h2>${esc(c.title)} ${diff(c.difficulty)}</h2><p>${esc(c.description)}</p>
<p><b>الضحية:</b> ${esc(vic?.title)}<br><b>المشتبه بهم:</b> ${sus.map(x=>esc(x.title)).join('، ')}</p>
<h2>شو المطلوب منك؟</h2><ol><li>اقرأ ملف القضية وافحص الأدلة.</li><li>تواصل مع المشتبه بهم وقارن كلامهم بالأدلة.</li><li>حدد مين القاتل.</li><li>اختر دليلين على الأقل بيثبتوا اتهامك، وبدون أي دليل ما إله علاقة.</li>${c.id=='c004'?'<li>لازم أدلتك تثبت الدافع، وكمان تثبت وجود القاتل بمكان الجريمة.</li>':''}</ol>
<button class="wide" value="x">ابدأ التحقيق</button>`)}

function howTo(){const sec=(t,l)=>`<h2>${t}</h2><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul>`;
modal('sheet',`<div class="sheethead"><h1>تعليمات اللعبة</h1><button value="x" class="ghost ic" aria-label="إغلاق">✕</button></div>
${sec('البداية',['اضغط «ابدأ اللعبة» وسجّل دخولك بحساب جوجل.','اختر لعب فردي أو جماعي.','كل قضية إلها صعوبة: سهلة، متوسطة، أو صعبة.'])}
${sec('أقسام القضية',['ملف القضية: الملخص والمطلوب وفيديو القضية.','المشتبه بهم: اضغط «تواصل معه» واسأله.','الأدلة: اقرأها وقارن التوقيتات والأقوال.','الاتهام: اختر القاتل والأدلة اللي بتثبت.'])}
${sec('الأدلة المخفية',['في أدلة ما بتظهر إلا إذا سألت الشخص المناسب أو بعتله صورة الدليل المناسب.','لما ينفتح دليل جديد بتطلعلك رسالة.'])}
${sec('اللعب الجماعي',['أنشئ غرفة أو ادخل بالكود، ولحد 6 لاعبين.','القائد بيختار القضية وبيبدأها.','استخدموا الدردشة أو المكالمة الصوتية.','الاتهام الجماعي: كل واحد بيعرض نظريته، بعدها نقاش، بعدها تصويت سري. لازم كلكم تتفقوا على القاتل الصح مع أدلة بتثبت، وإلا بتعيدوا القضية.','محادثاتك مع المشتبه بهم واتهامك خاصين فيك، فشاركوا اللي بتكتشفوه.'])}
${sec('أزرار القضية',['«إعادة القضية» (باللعب الفردي): بتمسح اتهامك ومحادثاتك وأدلتك المخفية وبتبدأ من جديد.','«خروج من القضية»: بتقدر تحفظ تقدمك أو تطلع بدون ما تحفظ اللي عملته بهالدخلة.','التقدم بينحفظ على نفس الجهاز والمتصفح.'])}
<button class="wide" value="x">فهمت</button>`)}
