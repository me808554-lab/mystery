// تحريك صورة الوجه: فم، رمش، عيون، حواجب
function drawFace(g,img,open,shut,gx,brow){g.clearRect(0,0,500,500);g.drawImage(img,0,0);
for(const[a,b,y]of[[200,272,175],[298,370,190]])for(let x=a;x<b;x+=2){const d=brow*Math.sin(Math.PI*(x-a)/(b-a));if(Math.abs(d)<.3)continue;g.drawImage(img,x,y-20,2,20,x,y-20,2,20-d);g.drawImage(img,x,y,2,11,x,y-d,2,11+d)}
for(const[x,y]of[[236,194],[330,213]]){g.save();g.beginPath();
if(shut){g.ellipse(x,y,21,10,.2,0,7);g.clip();g.drawImage(img,x-22,y-17,44,7,x-22,y-12,44,24);g.strokeStyle='#3a2419';g.lineWidth=2;g.beginPath();g.ellipse(x,y-2,18,6,.2,.15,3);g.stroke()}
else if(gx){g.ellipse(x,y,14,5,.2,0,7);g.clip();g.drawImage(img,gx,0)}g.restore()}
if(open>.04){const line=x=>x<270?296+(x-270)*-.02:298+(x-270)*.31;
for(let x=232;x<306;x+=2){const d=13*open*Math.sin(Math.PI*(x-232)/74)**.7,y=line(x);g.drawImage(img,x,y,2,80,x,y+d,2.3,80-d);g.fillStyle='#2a0f10';g.fillRect(x,y-.5,2.3,d+1)}}}
