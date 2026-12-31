// صفحة الدليل: [نوعه, وين انلقى أو كيف وصلك, على شو تنتبه]
const EVI={clock:['غرض من المكان','حيط المكتب','وقت وقوفها'],tea:['غرض من المكان','طاولة المكتب','مين عمل شاي'],lamp:['أثر مادي','برا المكتب','من أي سيارة انكسرت'],file:['أثر مادي','تحت المكتب','وين راحت الأوراق'],notebook:['ورقة مكتوبة','بين أغراض فواز','شو كان ناوي يعمل'],copy1:['وثيقة','أوراق الأرض 418','المبلغ والتواقيع'],copy2:['وثيقة','أوراق الأرض 418','قارنها بالنسخة الأولى'],bank:['وثيقة مالية','البنك','وين راحت المصاري'],calls:['سجل','شركة الاتصالات','ترتيب المكالمات وأوقاتها'],sms:['رسالة','تلفون فواز','تاريخها ومضمونها'],cam:['تسجيل كاميرا','كاميرا خارجية','أوقات السيارة وحركتها'],entry:['سجل','باب المكتب','مين طلع ومتى'],key:['ملاحظة تحقيق','مكان المفتاح المعتاد','مين بقدر يدخل'],torn:['ورقة ممزقة','مكتب فواز','الأحرف والأرقام'],envelope:['ورقة','بين أوراق المكتب','وين النسخة الأصلية'],note:['ورقة مكتوبة','مكتب فواز','مين إله مصاري'],receipt:['وثيقة مالية','أوراق التحويلات','المبلغ والتاريخ'],audio:['تسجيل صوتي','تلفون فواز','شو كان ناوي يقدّم'],lampreport:['تقرير مختبر','فحص القطعة المكسورة','شو بيثبت وشو لأ'],docreport:['تقرير خبير','فحص نسختي العقد','شو تغيّر بالنسخة']};
function evPage(aid){const x=evList().find(x=>x.aid==aid);if(!x)return;const k=aid.replace('f17_',''),i=aid.startsWith('f17_')&&EVI[k],kind=i?i[0]:/_x$|garage/.test(aid)||['samer','marwan','hiba','rami','laith'].includes(k)?'أقوال':'دليل';
const pic=aid.startsWith('f17_')?`<img class="evbig" alt="${esc(x.title)}" src="images/017/ev_${k}.webp" onerror="this.onerror=null;this.src=this.dataset.f" data-f="${esc(x.file)}">`:`<div class="evbig">${thumb(x)}</div>`;
modal('sheet',`<div class="sheethead"><h1>${esc(x.title)}</h1><button value="x" class="ghost ic" aria-label="إغلاق">✕</button></div>${pic}<dl class="evinfo"><dt>نوعه</dt><dd>${kind}</dd>${i?`<dt>المصدر</dt><dd>${i[1]}</dd><dt>انتبه على</dt><dd>${i[2]}</dd>`:''}</dl><h2>شو فيه؟</h2><p class="paper">${esc(x.body)}</p><button class="wide" value="x">رجوع للأدلة</button>`)}

// الاتهام الجماعي: نظرية لكل لاعب ← نقاش ← تصويت سري ← نتيجة
let gOff=[],gDraft={s:'',ev:[],why:''},gSince={};
async function groupVote(){gOff.forEach(f=>f());gOff=[];if(!$('#gvote'))return;const room=(await api('my_room')).room;if(!room||!$('#gvote'))return;
const c=CASE.c.id,base=fs.collection(`rooms/${room.id}/vote`),K=CASES.find(x=>x.case.id==c);let docs=[];
const proves=v=>v.ev.length>=2&&v.ev.every(e=>K.proof.includes(e))&&(K.need||[]).every(g=>g.some(e=>v.ev.includes(e)));
const save=(round,data)=>base.doc(`${c}_${round}_${me.id}`).set({uid:me.id,c,round,name:me.username,...data},{merge:true}).catch(e=>{console.error(e);toast('ما انحفظ، تأكد من قواعد Firestore')});
const names=a=>a.map(id=>ALL().find(x=>x.aid==id)?.title).join('، ');
function draw(){const box=$('#gvote');if(!box)return;
const of=r=>docs.filter(d=>d.round==r),done=r=>{const a=of(r),has=id=>a.some(d=>d.uid==id&&d.final);return a.some(d=>d.final&&d.team.filter(id=>room.members.includes(id)).every(has))};
let round=1;while(done(round)){const v=of(round).filter(d=>d.final),win=v.every(d=>d.final.s==K.killer&&proves(d.final));
if(win){box.innerHTML='<p class="card verdict good">🎉 اتفقتوا على القاتل الصح وأثبتوه. ربحتوا القضية!</p>';return}
const seenKey=`vr_${me.id}_${room.id}_${c}`;if(+localStorage.getItem(seenKey)<round){localStorage.setItem(seenKey,round);return lose(v)}round++}
const mine=of(round).find(d=>d.uid==me.id)||{},n=room.members.length,count=f=>room.members.filter(id=>of(round).some(d=>d.uid==id&&d[f])).length;
const shared=of(round).flatMap(d=>d.theory?.ev||[]).filter(e=>LOCK[e]&&!found(c).includes(e));
if(shared.length){localStorage.setItem(foundKey(c),JSON.stringify([...new Set([...found(c),...shared])]));toast('زميلك كشف دليل وانضاف عندك');return render()}
const form=(final)=>`<form class="card accuse" data-g="${final?'final':'theory'}"><h3>مين القاتل؟</h3><div class="picks">${CASE.a.filter(x=>x.type=='suspect').map(x=>`<label><input type="radio" name="s" value="${x.aid}" required ${gDraft.s==x.aid?'checked':''}><span>${thumb(x)}<b>${esc(x.title)}</b></span></label>`).join('')}</div><h3>الأدلة اللي بتثبت</h3><div class="picks">${evList().map(x=>`<label><input type="checkbox" name="ev" value="${x.aid}" ${gDraft.ev.includes(x.aid)?'checked':''}><span>${thumb(x)}<b>${esc(x.title)}</b></span></label>`).join('')}</div>${final?'':`<textarea name="why" rows="3" minlength="20" maxlength="300" required placeholder="اشرح لفريقك: ليش هو؟">${esc(gDraft.why)}</textarea>`}<button class="wide">${final?'صوّت نهائياً (ما في رجعة)':'اعرض نظريتي على الفريق'}</button></form>`;
let head,body;const theories=of(round).filter(d=>d.theory).map(d=>`<div class="card"><b>${esc(d.name)}</b> بتهم <b>${esc(names([d.theory.s]))}</b><p>${esc(d.theory.why)}</p><small>أدلته: ${esc(names(d.theory.ev))}</small></div>`).join('');
if(count('theory')<n){head=`١. النظريات (${count('theory')} من ${n})`;body=mine.theory?'<p class="card">وصلت نظريتك. استنى باقي الفريق.</p>':form(false)}
else if(count('ready')<n&&!mine.final){head=`٢. النقاش (${count('ready')} من ${n} جاهزين)`;const t=gSince[round]||=Date.now(),left=Math.max(0,60000-(Date.now()-t));if(left)setTimeout(draw,left+100);
body=theories+(mine.ready?'<p class="card">استنى الباقي يجهزوا.</p>':`<button type="button" class="wide" data-ready ${left?'disabled':''}>${left?'ناقشوا دقيقة على الأقل':'خلصنا نقاش، جاهز أصوّت'}</button>`)}
else{head=`٣. التصويت السري (${count('final')} من ${n})`;body=mine.final?'<p class="card">صوتك انحسب. النتيجة بتطلع لما الكل يصوّت.</p>':theories+form(true)}
box.innerHTML=`<p class="card warn">لازم كلكم تتفقوا على القاتل الصح، وكل واحد يختار أدلة بتثبت. غير هيك بتخسروا وبتعيدوا القضية.</p><h2>${head}</h2>${body}`;
box.querySelectorAll('form').forEach(f=>{f.oninput=()=>{const d=new FormData(f);gDraft={s:d.get('s')||'',ev:d.getAll('ev'),why:d.get('why')??gDraft.why}};
f.onsubmit=e=>{e.preventDefault();e.stopPropagation();f.oninput();const{s,ev,why}=gDraft;if(ev.length<2)return toast('اختر دليلين على الأقل');
if(f.dataset.g=='theory')return save(round,{theory:{s,ev,why:why.trim()}});if(confirm('متأكد من تصويتك النهائي؟'))save(round,{final:{s,ev},team:room.members})}});
const r=box.querySelector('[data-ready]');if(r)r.onclick=()=>save(round,{ready:true})}
function lose(v){const split=new Set(v.map(d=>d.final.s)).size>1;[foundKey(c),`acc_${me.id}_${c}`,...CASE.a.map(x=>logKey(x.aid))].forEach(k=>localStorage.removeItem(k));
gDraft={s:'',ev:[],why:''};gSince={};snapDrop();tab='file';document.querySelectorAll('dialog').forEach(d=>d.remove());
modal('card ask',`<h2>❌ خسرتوا القضية</h2><p>${split?'ما اتفقتوا على متهم واحد.':'اتهامكم أو أدلتكم ما بتثبت الحقيقة.'} رجعتوا من البداية: المحادثات والأدلة المخفية انمسحت.</p><button class="wide" value="x">نبدأ من جديد</button>`);render()}
gOff.push(base.onSnapshot(q=>{docs=q.docs.map(d=>d.data()).filter(d=>d.c==c);draw()},e=>{console.error(e);const b=$('#gvote');if(b)b.innerHTML='<p class="card">التصويت مش شغال. لازم تنشر ملف firestore.rules الجديد.</p>'}));
gOff.push(fs.collection(`rooms/${room.id}/messages`).orderBy('at').limitToLast(30).onSnapshot(q=>{const b=$('#gchat');if(!b)return;b.innerHTML=q.docs.map(m=>m.data()).map(m=>`<p class="msg ${m.from==me.id?'mine':''}"><b>${esc(m.name)}</b>${esc(m.text)}</p>`).join('')||'<small>ابدأوا النقاش.</small>';b.scrollTop=b.scrollHeight}))}
const groupBox='<div id="gvote"></div><div class="card"><h3>💬 نقاش الفريق</h3><div id="gchat"></div><form class="composer" data-act="say"><input name="text" maxlength="300" placeholder="اكتب رأيك" autocomplete="off"><button>إرسال</button></form></div>';
