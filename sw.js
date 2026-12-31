// بيستقبل الإشعار واللعبة مسكرة
self.addEventListener('push',e=>{let m={};try{m=e.data.json()}catch{}
const d={...m.notification,...m.data};
e.waitUntil(self.registration.showNotification(d.title||'MYSTERY',{body:d.body||'تعال حقق أنت وأصحابك 🕵️',icon:'icon-192.png',badge:'icon-192.png',dir:'rtl',lang:'ar',data:{url:d.url||'./index.html#notifications'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL(e.notification.data.url,self.registration.scope).href;
e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const w=l.find(c=>c.url.startsWith(self.registration.scope));return w?w.focus().then(()=>w.navigate(url).catch(()=>{})):clients.openWindow(url)}))});
