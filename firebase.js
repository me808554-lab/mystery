firebase.initializeApp({apiKey:"AIzaSyBTv2kciUZdxpXWs_oVwICvQCOaL9_NaXE",authDomain:"mystery-aad31.firebaseapp.com",projectId:"mystery-aad31",storageBucket:"mystery-aad31.firebasestorage.app",messagingSenderId:"237762684157",appId:"1:237762684157:web:3d645ff58f654f2637ca94"});
const fbAuth=firebase.auth(),fs=firebase.firestore(),FV=firebase.firestore.FieldValue;
const ready=new Promise(r=>{const off=fbAuth.onAuthStateChanged(u=>{off();r(u)})});
const need=(x,m)=>{if(!x)throw m};
const get=async p=>{const s=await fs.doc(p).get();return s.exists?{id:s.id,...s.data()}:null};
const all=async q=>(await q.get()).docs.map(d=>({id:d.id,...d.data()}));
const rand=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');
const email=async n=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(n.toLowerCase())))].slice(0,20).map(x=>x.toString(16).padStart(2,'0')).join('')+'@mystery-aad31.firebaseapp.com';
const pid=(a,b)=>a<b?a+'_'+b:b+'_'+a;
// الصور تُصغّر وتُضغط لأن حد مستند Firestore هو 1MB
async function file(f,kind,max=700000,side=1600){if(!f)return null;need(/^data:(image\/(png|jpeg|webp)|application\/pdf|audio\/(mpeg|wav|ogg));base64,/.test(f)&&f.startsWith('data:'+kind),'نوع الملف غير مسموح');
if(f.startsWith('data:image')){const i=new Image;i.src=f;await i.decode();for(let s=side;s>100;s*=.75){const k=Math.min(1,s/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);const o=c.toDataURL('image/webp',.8);if(o.length<=max)return o}}
need(f.length<=max,'الملف كبير: الحد للمستندات والصوت حوالي 500KB');return f}
const myRoom=async i=>(await all(fs.collection('rooms').where('members','array-contains',i)))[0];
async function leave(i){const r=await myRoom(i);if(!r)return;const m=r.members.filter(x=>x!=i),ref=fs.doc('rooms/'+r.id);if(!m.length)return ref.delete();await ref.update({members:m,leader:r.leader==i?m[0]:r.leader})}
const done=async i=>(await all(fs.collection(`users/${i}/done`))).map(x=>x.id);
const note=(uid,from,text,room=null)=>fs.collection('notes').add({uid,from,text,room,at:Date.now()/1000,read:false});
let seen=0;
async function db(act,d){
await ready;const s=k=>String(d[k]??'').trim();let u=fbAuth.currentUser;
if(act=='me'){if(!u)return{user:null};const i=u.uid;
if(await get('blocked/'+i)){await fbAuth.signOut();throw 'هذا الحساب محظور'}
let p=await get('users/'+i);if(!p){const code=rand(8);p={username:(u.displayName||'محقق').slice(0,24),code,avatar:u.photoURL||null,points:0,solved:0,attempts:0,seen:Date.now()};const b=fs.batch();b.set(fs.doc('users/'+i),p);b.set(fs.doc('codes/'+code),{uid:i});await b.commit()}
if(Date.now()-seen>30000){seen=Date.now();fs.doc('users/'+i).update({seen})}
return{user:{...p,id:i,admin:!!await get('admins/'+i),level:1+Math.floor(p.points/500)}}}
need(u,'سجّل الدخول أولاً');const i=u.uid,admin=async()=>need(await get('admins/'+i),'للمدير فقط');
if(act=='logout'){await disablePush();seen=0;await fbAuth.signOut()}
else if(act=='friends'){const l=await all(fs.collection('friends').where('users','array-contains',i));return{list:await Promise.all(l.map(async f=>{const id=f.users.find(x=>x!=i),p=await get('users/'+id)||{username:'؟'};return{id,username:p.username,avatar:p.avatar,ok:f.ok,incoming:f.from!=i,online:f.ok&&Date.now()-p.seen<90000}}))}}
else if(act=='friend_add'){const t=s('code')&&await get('codes/'+s('code').toUpperCase());need(t&&t.uid!=i,'كود غير صالح');const k=pid(i,t.uid);need(!await get('friends/'+k),'الطلب موجود مسبقاً');await fs.doc('friends/'+k).set({users:[i,t.uid].sort(),from:i,ok:false});await note(t.uid,i,'طلب صداقة من '+u.displayName)}
else if(act=='friend_accept')await fs.doc('friends/'+pid(i,d.id)).update({ok:true});
else if(act=='friend_remove')await fs.doc('friends/'+pid(i,d.id)).delete();
else if(act=='room'){const r=await myRoom(i);if(!r)return{room:null};return{pass:r.locked?(await get(`rooms/${r.id}/secret/pass`).catch(()=>null))?.pass:null,room:{...r,code:r.id},members:await Promise.all(r.members.map(async id=>({id,...await get('users/'+id)||{username:'؟'},...{id}})))}}
else if(act=='avatar'){need(d.file,'اختر صورة');await fs.doc('users/'+i).update({avatar:await file(d.file,'image/',60000,320)})}
else if(act=='my_room')return{room:await myRoom(i)||null};
else if(act=='room_start'){const r=await myRoom(i);need(r&&r.leader==i,'القائد فقط يبدأ');await fs.doc('rooms/'+r.id).update({started:!!d.on})}
else if(act=='room_create'){const locked=d.vis!='public',pw=s('pass');need(!locked||pw.length>=4,'اكتب كلمة سر من 4 خانات على الأقل');await leave(i);const k=rand(6),b=fs.batch();b.set(fs.doc('rooms/'+k),{name:s('name').slice(0,40)||'غرفة تحقيق',leader:i,members:[i],max:Math.min(6,Math.max(2,+d.max||4)),public:!locked,locked,case:s('case'),at:Date.now()});if(locked)b.set(fs.doc(`rooms/${k}/secret/pass`),{pass:pw.slice(0,30)});await b.commit()}
else if(act=='room_join'){const k=s('code').toUpperCase(),r=k&&await get('rooms/'+k);need(r,'لا توجد غرفة بهذا الكود');if(!r.members.includes(i)){need(r.members.length<(r.max||8),'الغرفة ممتلئة');
if(r.locked){const pw=await askPass();if(!pw)return{cancel:true};await fs.doc(`rooms/${k}/keys/${i}`).set({pass:pw})}
await leave(i);try{await fs.doc('rooms/'+k).update({members:FV.arrayUnion(i)})}catch(e){if(r.locked&&e.code=='permission-denied')throw 'كلمة السر غلط';throw e}}}
else if(act=='examine'){const k=d.c+'_'+d.a;if(!await get(`users/${i}/done/${k}`)){const p=await get('users/'+i),b=fs.batch();b.set(fs.doc(`users/${i}/done/${k}`),{c:d.c,a:d.a});b.update(fs.doc('users/'+i),{points:p.points+50,lastCase:d.c,lastAsset:d.a});await b.commit()}}
else if(act=='room_case'){const r=await myRoom(i);need(r&&r.leader==i,'القائد فقط يختار القضية');await fs.doc('rooms/'+r.id).update({case:d.id})}
else if(act=='say'){const r=await myRoom(i);need(r&&s('text'),'اكتب رسالة');await fs.collection(`rooms/${r.id}/messages`).add({from:i,name:u.displayName.slice(0,24),text:s('text').slice(0,300),at:Date.now()})}
else if(act=='book_get')return{text:(await get(`users/${i}/book/${d.id}`))?.text||''};
else if(act=='book')await fs.doc(`users/${i}/book/${d.id}`).set({text:s('text').slice(0,5000)});
else if(act=='public_rooms'){const l=(await Promise.all(['public','locked'].map(k=>all(fs.collection('rooms').where(k,'==',true))))).flat();return{list:l.filter(r=>Date.now()-r.at<216e5&&r.members.length<r.max&&!r.started)}}
else if(act=='room_leave')await leave(i);
else if(act=='room_invite'){const r=await myRoom(i);need(r,'غير مسموح');await note(d.id,i,u.displayName+' يدعوك للانضمام إلى غرفته',r.id)}
else if(act=='notes'){const l=(await all(fs.collection('notes').where('uid','==',i))).sort((a,b)=>b.at-a.at).slice(0,50);l.filter(n=>!n.read).forEach(n=>fs.doc('notes/'+n.id).update({read:true}));return{list:l}}
else if(act=='note_dismiss')await fs.doc('notes/'+d.id).delete();
else if(act=='note_clear')await Promise.all((await all(fs.collection('notes').where('uid','==',i))).map(n=>fs.doc('notes/'+n.id).delete()));
else if(act=='cases'){const q=fs.collection('cases'),a=await get('admins/'+i);const mine=await done(i);return{list:await Promise.all((await all(a?q:q.where('published','==',true))).map(async c=>{const as=await all(fs.collection(`cases/${c.id}/assets`));return{...c,percent:as.length?Math.round(100*as.filter(x=>mine.includes(c.id+'_'+x.id)).length/as.length):0}}))}}
else if(act=='case_reset'){await Promise.all([`users/${i}/accuse/${d.id}`,`users/${i}/book/${d.id}`].map(p=>fs.doc(p).delete().catch(()=>{})))}
else if(act=='answer_get'){await admin();return{answer:await get(`cases/${d.id}/secret/answer`)}}
else if(act=='answer_save'){await admin();need(d.ev?.length,'اختر دليل واحد على الأقل');await fs.doc(`cases/${d.case_id}/secret/answer`).set({killer:s('killer'),proof:d.ev})}
else if(act=='accuse'){need(d.ev?.length,'ما بتقدر تتهم حدا بدون دليل');await fs.doc(`users/${i}/accuse/${d.id}`).set({suspect:s('suspect'),ev:d.ev,at:Date.now()})}
else if(act=='case'){const c=await get('cases/'+d.id);need(c,'القضية غير موجودة');const mine=await done(i),accused=await get(`users/${i}/accuse/${d.id}`).catch(()=>null),ans=accused&&await get(`cases/${d.id}/secret/answer`).catch(()=>null);return{accused,verdict:ans?ans.killer==accused.suspect&&accused.ev.every(e=>ans.proof.includes(e)):null,case:c,assets:(await all(fs.collection(`cases/${d.id}/assets`))).map(a=>({...a,aid:a.id,done:mine.includes(d.id+'_'+a.id),id:d.id+'/assets/'+a.id}))}}
else if(act=='admin'){await admin();const[us,bl,rs]=await Promise.all(['users','blocked','rooms'].map(c=>all(fs.collection(c))));return{users:await Promise.all(us.filter(x=>!bl.some(b=>b.id==x.id)).map(async x=>({...x,admin:x.id==i}))),rooms:rs.map(r=>({...r,n:r.members.length}))}}
else if(act=='case_save'){await admin();need(s('number')&&s('title'),'رقم الملف والاسم مطلوبان');need(!(await all(fs.collection('cases').where('number','==',s('number')))).some(c=>c.id!=d.id),'رقم الملف مستخدم');
const v={number:s('number'),title:s('title'),description:s('description').slice(0,3000),warning:s('warning').slice(0,200),difficulty:+d.difficulty||1,victims:Math.max(0,+d.victims||0),video:s('video').slice(0,300),published:!!d.published};if(d.file)v.cover=await file(d.file,'image/',200000,900);if(d.id){await fs.doc('cases/'+d.id).update(v);return{id:d.id}}return{id:(await fs.collection('cases').add(v)).id}}
else if(act=='asset_add'){await admin();const type=s('type');need(type in KINDS&&s('title'),'النوع والعنوان مطلوبان');await fs.collection(`cases/${d.case_id}/assets`).add({type,title:s('title'),body:s('body').slice(0,3000),album:s('album'),secret:s('secret').slice(0,3000),file:await file(d.file,type=='audio'?'audio/':['image','suspect','victim','place'].includes(type)?'image/':'')})}
else if(act=='asset_delete')await fs.doc('cases/'+d.id).delete();
else if(act=='user_delete'){need(d.id!=i,'لا يمكنك حظر نفسك');await fs.doc('blocked/'+d.id).set({at:Date.now()})}
else if(act=='room_delete')await fs.doc('rooms/'+d.id).delete();
return{}}

// تسريع التنقل: حسابك وغرفتك بينحفظوا بالذاكرة بدل ما ننطلبوا من السيرفر مع كل صفحة
const dbNet=db;let meC=null,roomC=null;
const dropRoom=()=>{roomC?.off();roomC=null};
// مستمع لحظي على غرفتك: أي تغيير بيوصل لحاله
function liveRoom(uid){if(roomC?.uid==uid)return roomC;dropRoom();const o=roomC={uid};
o.first=new Promise((ok,no)=>{o.off=fs.collection('rooms').where('members','array-contains',uid).onSnapshot({includeMetadataChanges:true},q=>{const x=q.docs[0];o.room=x?{id:x.id,...x.data()}:null;if(x||!q.metadata.fromCache)ok()},e=>{if(roomC==o)roomC=null;no(e)})});return o}
db=async(act,d)=>{await ready;const u=fbAuth.currentUser;
if(act=='me'&&u){if(meC?.uid!=u.uid){const r=await dbNet(act,d);if(r.user)meC={uid:u.uid,at:Date.now(),r};return r}
// بنرجّع المحفوظ فوراً وبنحدّثه بالخلفية كل 30 ثانية
if(Date.now()-meC.at>30000){meC.at=Date.now();dbNet(act,d).then(r=>{if(meC&&r.user)meC.r=r}).catch(e=>{console.error(e);meC=null;if(typeof e=='string')toast(e)})}return meC.r}
if(act=='my_room'&&u){const o=liveRoom(u.uid);await o.first;return{room:o.room}}
if(act=='logout'){meC=null;dropRoom()}
const r=await dbNet(act,d);if(act=='avatar'||act=='examine')meC=null;return r};
