// كل إشعار بينكتب بـ notes (دعوة غرفة أو طلب صداقة) بينبعت لأجهزة اللاعب
const {onDocumentCreated}=require('firebase-functions/v2/firestore');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore}=require('firebase-admin/firestore');
const {getMessaging}=require('firebase-admin/messaging');
initializeApp();
exports.sendNote=onDocumentCreated({document:'notes/{n}',maxInstances:5},async e=>{
const n=e.data?.data();if(!n?.uid)return;
const tokens=await getFirestore().collection(`users/${n.uid}/tokens`).get();if(tokens.empty)return;
const res=await getMessaging().sendEachForMulticast({tokens:tokens.docs.map(d=>d.id),
data:{title:n.room?'🕵️ تعال حقق معنا':'👋 MYSTERY',body:String(n.text||'').slice(0,120)},
webpush:{headers:{Urgency:'high',TTL:'21600'}}});
// امسح الأجهزة اللي ما عادت موجودة
await Promise.all(res.responses.map((r,i)=>r.error?.code==='messaging/registration-token-not-registered'?tokens.docs[i].ref.delete():null));
});
