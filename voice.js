// مكالمة الصوت: الصوت يمر مباشرة بين اللاعبين (WebRTC)، وFirestore لتبادل بيانات الاتصال فقط
const call={room:null,stream:null,sid:'',muted:false,busy:false,peers:new Map,offs:[]};
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};
function callUI(){const el=$('#call');if(!el)return;const n=[...call.peers.values()].filter(p=>p.pc.connectionState=='connected').length;
if(el.dataset.mini){const svg=d=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`,
mic='M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4',on=!!call.stream,label=!on?'تشغيل المكالمة':call.muted?'تشغيل المايك':'كتم المايك';
el.innerHTML=`<button type="button" class="cbtn ${!on?'':call.muted?'off':'live'}" data-call="${on?'mute':'start'}" aria-label="${label}" title="${label}" ${call.busy?'disabled':''}>${svg(mic+(on&&call.muted?'M4 4l16 16':''))}${on&&n?`<b>${n}</b>`:''}</button><button type="button" class="cbtn end" data-call="stop" aria-label="فصل المكالمة" title="فصل" ${on?'':'disabled'}>${svg('M3 15c5-6 13-6 18 0l-3 2-3-2v-3M9 12v3l-3 2-3-2')}</button>`;return}
el.innerHTML=call.stream?`<span>${n?'🟢 متصل مع '+n:'🟡 بانتظار أصحابك…'}</span><div><button type="button" class="${call.muted?'ghost':''}" data-call="mute">${call.muted?'🔇 المايك مكتوم':'🎙️ المايك شغال'}</button><button type="button" class="ghost end" data-call="stop">إنهاء</button></div>`:`<span>🎧 مكالمة صوت</span><button type="button" data-call="start" ${call.busy?'disabled':''}>انضم للمكالمة</button>`}
const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState=='complete')return r();setTimeout(r,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete')r()})});
function drop(uid){const p=call.peers.get(uid);if(!p)return;p.pc.close();p.audio.remove();call.peers.delete(uid);callUI()}
function peer(uid,sid){drop(uid);const pc=new RTCPeerConnection(ICE),audio=document.createElement('audio');audio.autoplay=true;document.body.append(audio);
call.stream.getTracks().forEach(t=>pc.addTrack(t,call.stream));pc.ontrack=e=>{audio.srcObject=e.streams[0];audio.play().catch(()=>{})};pc.onconnectionstatechange=callUI;
const p={pc,audio,sid};call.peers.set(uid,p);return p}
async function send(uid,toSid,pc){const room=call.room,sid=call.sid;await gathered(pc);if(pc.signalingState=='closed')return;
await fs.collection(`rooms/${room}/signals`).add({from:me.id,toUid:uid,toSid,sid,type:pc.localDescription.type,sdp:pc.localDescription.sdp})}
function fail(e){console.error(e);stopCall();toast('تعذر تشغيل المكالمة')}
async function startCall(room){if(call.stream||call.busy)return;call.busy=true;callUI();
try{const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
Object.assign(call,{stream,room,sid:rand(8),muted:false});const base=fs.doc('rooms/'+room);
await base.collection('voice').doc(me.id).set({sid:call.sid});
call.offs.push(base.collection('voice').onSnapshot(q=>q.docChanges().forEach(async c=>{const uid=c.doc.id;if(uid==me.id)return;if(c.type=='removed')return drop(uid);
const sid=c.doc.data().sid;if(call.peers.get(uid)?.sid==sid)return;drop(uid);
if(me.id<uid){const{pc}=peer(uid,sid);await pc.setLocalDescription(await pc.createOffer());await send(uid,sid,pc)}}),fail));
call.offs.push(base.collection('signals').where('toUid','==',me.id).onSnapshot(q=>q.docChanges().forEach(async c=>{if(c.type!='added')return;const s=c.doc.data();c.doc.ref.delete().catch(console.error);if(s.toSid!=call.sid)return;
if(s.type=='offer'){const{pc}=peer(s.from,s.sid);await pc.setRemoteDescription(s);await pc.setLocalDescription(await pc.createAnswer());await send(s.from,s.sid,pc)}
else{const p=call.peers.get(s.from);if(p&&p.sid==s.sid&&p.pc.signalingState=='have-local-offer')await p.pc.setRemoteDescription(s)}}),fail))}
catch(e){console.error(e);await stopCall();toast(e.name=='NotAllowedError'?'اسمح باستخدام المايك من إعدادات المتصفح':'تعذر تشغيل المكالمة')}
finally{call.busy=false;callUI()}}
async function stopCall(){if(!call.stream)return;const room=call.room;call.offs.forEach(f=>f());call.offs=[];call.stream.getTracks().forEach(t=>t.stop());call.stream=null;call.room=null;
[...call.peers.keys()].forEach(drop);callUI();await fs.doc(`rooms/${room}/voice/${me.id}`).delete().catch(console.error)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-call]');if(!b)return;const a=b.dataset.call;
if(a=='start')startCall($('#call').dataset.room);else if(a=='stop')stopCall();else if(call.stream){call.muted=!call.muted;call.stream.getAudioTracks().forEach(t=>t.enabled=!call.muted);callUI()}});
addEventListener('pagehide',()=>stopCall());
