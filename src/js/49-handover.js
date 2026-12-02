/* ---------- スマホに引き継ぐ（QR＋リンク） ----------
   サイのまどにはサーバーがないので、この端末に保存した入力（sainomado- で始まるもの）を圧縮して、
   リンクの「#」より後ろに入れる。# より後ろはブラウザの外（サーバー・アクセス解析）には送られない。
   受け取り側は hikitsugi.html（アクセス解析を読み込まない専用ページ）で読み込む。 */
const HO_SKIP=/^sainomado-(quest-v1-(hist|replay)|svcur-)/;
function hoCollect(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('sainomado-')===0&&!HO_SKIP.test(k))o[k]=localStorage.getItem(k)}}catch(e){}return o}
const hoB64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
async function hoPack(obj){const raw=new TextEncoder().encode(JSON.stringify(obj));
  if(typeof CompressionStream==='function'){try{const cs=new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'));const u8=new Uint8Array(await new Response(cs).arrayBuffer());return 'z'+hoB64(u8)}catch(e){}}
  return 'j'+hoB64(raw)}
function hoLoadQR(){return new Promise((res,rej)=>{if(window.qrcode)return res();const s=document.createElement('script');s.src=(window.BASE||'')+'assets/vendor/qrcode.js';s.onload=()=>res();s.onerror=rej;document.head.appendChild(s)})}
const HO_QRMAX=2300; // これより長いリンクはQRが細かくなりすぎて読みにくいので、リンクで送ってもらう
document.addEventListener('click',async e=>{
  if(!e.target.closest('[data-act="mthand"]'))return;
  const box=document.getElementById('mthand');if(!box)return;
  const obj=hoCollect(),n=Object.keys(obj).length;
  if(!n){box.hidden=false;box.innerHTML='<p>この端末には、まだ引き継ぐ入力がありません。</p>';return}
  const base=location.protocol==='file:'?location.href.replace(/[^/]*$/,''):location.origin+'/';
  const url=base+'hikitsugi.html#'+await hoPack(obj);
  box.hidden=false;
  box.innerHTML=`<h2>スマホに引き継ぐ</h2>
   <p>この端末に保存した入力（ツール${n}件分）を、スマホなどほかの端末に移せます。スマホのカメラでQRを読むか、リンクを自分あてに送って開いてください。</p>
   <div class="mthqr" id="mthqr">${url.length>HO_QRMAX?'<p class="unit">入力が多いため、QRにすると読み取りにくくなります。下の「リンクを共有」から、LINEやメールで自分あてに送ってください。</p>':'<p class="unit">QRを作っています…</p>'}</div>
   <div class="acts"><button type="button" class="btn primary" data-act="hoshare">リンクを共有（LINE・メールで自分に送る）</button><button type="button" class="btn" data-act="hocopy">リンクをコピー</button></div>
   <p class="unit hostatus" role="status" aria-live="polite"></p>
   <p class="unit">⚠ このリンクには、入力した家計の数字がそのまま入っています。自分の端末にだけ送り、ほかの人に見せないでください。サイのまどのサーバーやアクセス解析には送られません（リンクの「#」より後ろは、開いた端末の中だけで読み込みます）。読み込むと、受け取った端末のサイのまどの入力は置き換わります。</p>`;
  box.dataset.url=url;track('handover',{n,len:url.length});
  try{box.scrollIntoView({behavior:'smooth',block:'start'})}catch(er){}
  if(url.length<=HO_QRMAX){try{await hoLoadQR();const q=qrcode(0,'L');q.addData(url);q.make();const el=document.getElementById('mthqr');if(el)el.innerHTML=q.createSvgTag({cellSize:4,margin:4,scalable:true})+'<p class="unit">スマホのカメラで読み取ってください。</p>'}catch(er){const el=document.getElementById('mthqr');if(el)el.innerHTML='<p class="unit">QRを作れませんでした。「リンクを共有」から送ってください。</p>'}}
});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act="hoshare"],[data-act="hocopy"]');if(!b)return;const box=document.getElementById('mthand'),url=box&&box.dataset.url,st=box&&box.querySelector('.hostatus');if(!url)return;
  if(b.dataset.act==='hoshare'&&navigator.share){try{await navigator.share({title:'サイのまど 引き継ぎ',url});return}catch(er){if(er&&er.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);if(st)st.textContent='リンクをコピーしました。自分あてのメールやLINEに貼りつけて、スマホで開いてください。'}catch(er){if(st)st.textContent='コピーできませんでした。お使いのブラウザでは、QRを使ってください。'}});
