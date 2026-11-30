const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto('file://'+__dirname+'/anim.html');fs.mkdirSync(__dirname+'/f',{recursive:true});
for(let i=0;i<300;i++){await p.evaluate(t=>draw(t),i/30);const d=await p.evaluate(()=>document.getElementById('c').toDataURL('image/jpeg',0.92));fs.writeFileSync(__dirname+`/f/${String(i).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
await b.close()})();
