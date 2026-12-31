// إشعارات خارج اللعبة
// المفتاح من: Firebase ← Project settings ← Cloud Messaging ← Web Push certificates
const VAPID='PUT_VAPID_KEY_HERE';
const canPush=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&firebase.messaging.isSupported();
async function saveToken(){const u=fbAuth.currentUser;if(!u)return;const reg=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;
const t=await firebase.messaging().getToken({vapidKey:VAPID,serviceWorkerRegistration:reg});if(!t)return;
await fs.doc(`users/${u.uid}/tokens/${t}`).set({at:Date.now()});localStorage.setItem('push',t)}
async function enablePush(){
if(!canPush())return toast(/iphone|ipad/i.test(navigator.userAgent)?'على الآيفون: كبسة المشاركة ← إضافة إلى الشاشة الرئيسية، وافتح اللعبة من هناك':'متصفحك ما بيدعم الإشعارات');
if(VAPID.startsWith('PUT_'))return toast('الإشعارات لسا مش مجهزة');
try{if(await Notification.requestPermission()!='granted')return toast('الإشعارات ممنوعة، اسمح فيها من إعدادات المتصفح');await saveToken();toast('🔔 تفعلت الإشعارات')}catch(e){console.error(e);toast('ما تفعلت الإشعارات، جرّب مرة ثانية')}}
// قبل تسجيل الخروج: الجهاز ما بضل يستقبل إشعارات هالحساب
async function disablePush(){const t=localStorage.getItem('push'),u=fbAuth.currentUser;if(!t||!u)return;await fs.doc(`users/${u.uid}/tokens/${t}`).delete().catch(console.error);localStorage.removeItem('push')}
const pushBtn='<button type="button" class="wide" data-push>🔔 فعّل الإشعارات</button>';
const oldProfile=pages.profile;pages.profile=()=>oldProfile().replace('<details>',pushBtn+'<details>');
document.addEventListener('click',e=>{if(e.target.closest('[data-push]'))enablePush()});
fbAuth.onAuthStateChanged(u=>{if(u&&!VAPID.startsWith('PUT_')&&canPush()&&Notification.permission=='granted'&&localStorage.getItem('push'))saveToken().catch(console.error)});
