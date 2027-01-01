// مايك ومكالمة صوتية مع المتهمين (من المتصفح نفسه، بدون أي تكلفة إضافية)
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
// ثلاث محركات صوت، كل واحد إله حصة لحاله. اللي بيخلص بيرتاح دقيقة وبنجرب اللي بعده
const LIVE_MODELS=['gemini-4-live','gemini-3.8-live'],TTS_MODELS=['gemini-3.8-flash-lite-tts','gemini-3.8-flash-tts'],resting={};
// صوت لكل متهم
const VOICES={f17_samer:'Algenib',f17_marwan:'Achird',f17_hiba:'Sulafat',f17_rami:'Puck',f17_laith:'Charon'};
let audio,source;const clips=new Map;
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
const speech=name=>({responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:name}}}});
// Live API: حصتها المجانية أكبر بكثير، فبنبدأ فيها
async function fromLive(G,ai,id,name,text){
const session=await G.getLiveGenerativeModel(ai,{model:id,generationConfig:speech(name),systemInstruction:'أنت قارئ صوتي فقط. اقرأ النص اللي بيوصلك حرفياً بلهجة أردنية طبيعية. لا ترد عليه ولا تجاوب ولا تزيد ولا تنقص أي كلمة.'}).connect();
const limit=setTimeout(()=>session.close(),12000),parts=[];let complete=false;
try{await(session.sendTextRealtime?session.sendTextRealtime(text):session.send(text));
for await(const m of session.receive()){if(m.type!='serverContent')continue;m.modelTurn?.parts?.forEach(p=>p.inlineData&&parts.push(bytes(p.inlineData.data)));if(m.turnComplete){complete=true;break}}}
finally{clearTimeout(limit);Promise.resolve(session.close()).catch(()=>{})}
if(!complete||!parts.length)throw Error('live: no audio');
const raw=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){raw.set(p,at);at+=p.length}
const pcm=new DataView(raw.buffer),buf=audio.createBuffer(1,raw.length>>1,24000),out=buf.getChannelData(0);
for(let i=0;i<out.length;i++)out[i]=pcm.getInt16(i*2,true)/32768;return buf}
async function fromTTS(G,ai,id,name,text){const model=G.getGenerativeModel(ai,{model:id,generationConfig:speech(name)});
const data=(await model.generateContent(text)).response.inlineDataParts()[0].inlineData.data;return audio.decodeAudioData(bytes(data).buffer)}
async function voiceOf(aid,text){const name=VOICES[aid]||'Iapetus',key=name+text;if(clips.has(key))return clips.get(key);
const{G,ai}=await loadAI();let error=Error('no voice quota');
for(const id of [...LIVE_MODELS,...TTS_MODELS]){if(resting[id]>Date.now())continue;
try{const buf=await(LIVE_MODELS.includes(id)?fromLive(G,ai,id,name,text):fromTTS(G,ai,id,name,text));clips.set(key,buf);return buf}
catch(e){console.error(id,e);error=e;resting[id]=Date.now()+60000}}
throw error}
// أصوات Edge الطبيعية (أردنية): مجانية وبدون حد، فإذا موجودة بنستعملها أول
const naturalVoice=aid=>{const l=(window.speechSynthesis?.getVoices()||[]).filter(v=>v.lang.startsWith('ar')&&/natural/i.test(v.name));
return l.find(v=>v.name.includes(/hiba/.test(aid)?'Sana':'Taim'))||l[0]};
// كل متهم إله طبقة وسرعة شوي مختلفة: [pitch, rate]
const TONE={f17_samer:[.85,.95],f17_marwan:[1.05,1.05],f17_rami:[1.15,1.08],f17_laith:[.75,.9]};
window.speechSynthesis?.getVoices();
const baseChat=openChat;
openChat=()=>{baseChat();const d=document.querySelector('dialog.chatpage');if(!d)return;
const head=d.querySelector('.chathead'),form=d.querySelector('form.composer'),input=form.querySelector('input'),suspect=who;
const button=(text,label)=>{const b=document.createElement('button');b.type='button';b.className='ghost ic';b.textContent=text;b.setAttribute('aria-label',label);return b};
const mic=button('🎤','احكي سؤالك'),phone=button('📞','مكالمة صوتية');
input.before(mic);head.querySelector('[data-id]').before(phone);
let rec=null,inCall=false,timer,turn=0;
const hush=()=>{turn++;clearTimeout(timer);const r=rec;rec=null;r?.abort();window.speechSynthesis?.cancel();try{source?.stop()}catch{}source=null;mic.textContent='🎤'};
const hangup=()=>{inCall=false;phone.textContent='📞';hush()};
function listen(done){if(!SR)return toast('متصفحك ما بيدعم المايك، جرّب Chrome');
hush();const r=rec=new SR;r.lang='ar-JO';r.interimResults=false;let text='';
r.onresult=e=>{text=e.results[0][0].transcript};
r.onerror=e=>{if(e.error=='no-speech'||e.error=='aborted')return;hangup();toast(e.error=='not-allowed'?'اسمح للموقع يستعمل المايك':'ما قدرت أسمعك، جرّب مرة ثانية')};
r.onend=()=>{if(rec!=r)return;rec=null;mic.textContent='🎤';done(text.trim())};
mic.textContent='🔴';r.start()}
// صوت Gemini الواقعي، ولو ما زبط (مثلاً خلصت الحصة) بنرجع لصوت الجهاز
async function say(text,next){const mine=turn;let over=false;
const end=()=>{if(over||mine!=turn)return;over=true;clearTimeout(timer);next()};
if(naturalVoice(suspect))return deviceSay(text,end);
try{const buf=await Promise.race([voiceOf(suspect,text),new Promise((_,no)=>setTimeout(()=>no(Error('tts timeout')),30000))]);if(mine!=turn)return;
source=audio.createBufferSource();source.buffer=buf;source.connect(audio.destination);source.onended=end;source.start()}
catch(e){console.error(e);if(mine==turn)deviceSay(text,end)}}
function deviceSay(text,end){const S=window.speechSynthesis;if(!S)return end();const u=new SpeechSynthesisUtterance(text);
const natural=naturalVoice(suspect),voice=natural||S.getVoices().find(v=>v.lang.toLowerCase().startsWith('ar'));if(voice)u.voice=voice;u.lang=voice?.lang||'ar-SA';
if(natural)[u.pitch,u.rate]=TONE[suspect]||[1,1];else u.pitch=/hiba/.test(suspect)?1.35:.9;
u.onend=u.onerror=end;S.speak(u);timer=setTimeout(end,4000+text.length*150)}
// دور المتهم: ابعت السؤال، استنى الرد، اقرأه بصوت، وارجع اسمع
function round(){if(!inCall)return;listen(async text=>{if(!inCall)return;if(!text||asking){timer=setTimeout(round,400);return}
const mine=turn;await ask(text);if(!inCall||mine!=turn)return;
const reply=logGet(suspect).filter(m=>!m.me&&!m.sys).pop();reply?say(reply.text,round):round()})}
mic.onclick=()=>{if(inCall)return;if(rec)return rec.stop();listen(text=>{if(text){input.value=text;form.requestSubmit()}})};
phone.onclick=()=>{if(inCall)return hangup();if(!SR||!window.speechSynthesis)return toast('متصفحك ما بيدعم المكالمة، جرّب Chrome');
inCall=true;phone.textContent='📵';audio||=new(window.AudioContext||window.webkitAudioContext);audio.resume();window.speechSynthesis.getVoices();say('ألو',round)};
d.addEventListener('close',hangup)};
