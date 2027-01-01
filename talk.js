// مايك ومكالمة صوتية مع المتهمين (من المتصفح نفسه، بدون أي تكلفة إضافية)
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
// كل موديل إله حصة لحاله: لما يخلص الأول بنجرب التاني، وبعد دقيقة بنرجع نجربه
const TTS_MODELS=['gemini-3.8-flash-lite-tts','gemini-3.8-flash-tts'],resting={};
// صوت لكل متهم
const VOICES={f17_samer:'Algenib',f17_marwan:'Achird',f17_hiba:'Sulafat',f17_rami:'Puck',f17_laith:'Charon'};
let audio,source;const clips=new Map;
async function voiceOf(aid,text){const name=VOICES[aid]||'Iapetus',key=name+text;if(clips.has(key))return clips.get(key);
const{G,ai}=await loadAI();let error=Error('no tts quota');
for(const id of TTS_MODELS){if(resting[id]>Date.now())continue;
try{const model=G.getGenerativeModel(ai,{model:id,generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:name}}}}});
const data=(await model.generateContent(text)).response.inlineDataParts()[0].inlineData.data;clips.set(key,data);return data}
catch(e){error=e;if(/429|quota|exhausted/i.test(e?.message))resting[id]=Date.now()+60000}}
throw error}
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
try{const data=await Promise.race([voiceOf(suspect,text),new Promise((_,no)=>setTimeout(()=>no(Error('tts timeout')),15000))]);if(mine!=turn)return;
const buf=await audio.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer);if(mine!=turn)return;
source=audio.createBufferSource();source.buffer=buf;source.connect(audio.destination);source.onended=end;source.start()}
catch(e){console.error(e);if(mine==turn)deviceSay(text,end)}}
function deviceSay(text,end){const S=window.speechSynthesis;if(!S)return end();const u=new SpeechSynthesisUtterance(text);
const voice=S.getVoices().find(v=>v.lang.toLowerCase().startsWith('ar'));if(voice)u.voice=voice;u.lang=voice?.lang||'ar-SA';
u.pitch=/hiba/.test(suspect)?1.35:.9;u.onend=u.onerror=end;S.speak(u);timer=setTimeout(end,4000+text.length*150)}
// دور المتهم: ابعت السؤال، استنى الرد، اقرأه بصوت، وارجع اسمع
function round(){if(!inCall)return;listen(async text=>{if(!inCall)return;if(!text||asking){timer=setTimeout(round,400);return}
const mine=turn;await ask(text);if(!inCall||mine!=turn)return;
const reply=logGet(suspect).filter(m=>!m.me&&!m.sys).pop();reply?say(reply.text,round):round()})}
mic.onclick=()=>{if(inCall)return;if(rec)return rec.stop();listen(text=>{if(text){input.value=text;form.requestSubmit()}})};
phone.onclick=()=>{if(inCall)return hangup();if(!SR||!window.speechSynthesis)return toast('متصفحك ما بيدعم المكالمة، جرّب Chrome');
inCall=true;phone.textContent='📵';audio||=new(window.AudioContext||window.webkitAudioContext);audio.resume();window.speechSynthesis.getVoices();say('ألو',round)};
d.addEventListener('close',hangup)};
