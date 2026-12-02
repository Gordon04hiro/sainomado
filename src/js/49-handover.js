/* ---------- スマホに引き継ぐ（QR＋リンク） ----------
   サイのまどにはサーバーがないので、この端末に保存した入力（sainomado- で始まるもの）を圧縮して、
   リンクの「#」より後ろに入れる。# より後ろはブラウザの外（サーバー・アクセス解析）には送られない。
   受け取り側は hikitsugi.html（アクセス解析を読み込まない専用ページ）で読み込む。 */
// 引き継がないもの：クエスト（PC専用で大きい）、自動バックアップ・前回の値、画面の開き方などの一時的な目印
const HO_SKIP=/^sainomado-(ho-|quest|backup|svcur-|lp-(rtab|open|guide|fresh|src)|lifeplan-prev|mtnudge|purpose)/;
function hoCollect(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('sainomado-')===0&&!HO_SKIP.test(k)){const v=localStorage.getItem(k);let j;try{j=JSON.parse(v)}catch(er){}o[k]=(j!==undefined&&j!==null&&typeof j==='object')?{$j:j}:v}}}catch(e){}return o}
const hoB64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
async function hoPack(obj){const raw=new TextEncoder().encode(JSON.stringify(obj));
  if(typeof CompressionStream==='function'){try{const cs=new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'));const u8=new Uint8Array(await new Response(cs).arrayBuffer());return 'z'+hoB64(u8)}catch(e){}}
  return 'j'+hoB64(raw)}
function hoLoadQR(){return new Promise((res,rej)=>{if(window.qrcode)return res();const s=document.createElement('script');s.src=(window.BASE||'')+'assets/vendor/qrcode.js';s.onload=()=>res();s.onerror=rej;document.head.appendChild(s)})}
const HO_QRMAX=950,HO_PART=800; // 1枚のQRに入れる長さ。長いときは何枚かに分ける（1枚が細かくなりすぎないように）
let HO_Q=null; // 分けたQRの一覧と、いま見せている番号
function hoQRsvg(t){const q=qrcode(0,'L');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:4,scalable:true})}
function hoShowQR(){const el=document.getElementById('mthqr');if(!el||!HO_Q)return;const n=HO_Q.urls.length,i=HO_Q.i;
  if(n===1){el.innerHTML=hoQRsvg(HO_Q.urls[0])+'<p class="unit">スマホのカメラで読み取ってください。</p>';return}
  el.innerHTML=`<p class="hoqn"><b>QR ${i+1} / ${n}</b>（入力が多いので、${n}枚に分けました。順番に読み取ってください）</p>${hoQRsvg(HO_Q.urls[i])}
   <p class="unit">スマホのカメラで読み取り、開いたページに「${i+1}/${n}を受け取りました」と出たら、次へ進んでください。${n}枚そろうと、スマホで「この端末に読み込む」が押せます。</p>
   <div class="acts"><button type="button" class="btn" data-act="hoprev" ${i?'':'disabled'}>← 前のQR</button><button type="button" class="btn primary" data-act="honext" ${i<n-1?'':'disabled'}>次のQR →</button></div>`}
document.addEventListener('click',async e=>{
  const nb=e.target.closest('[data-act="honext"],[data-act="hoprev"]');
  if(nb&&HO_Q){HO_Q.i=Math.max(0,Math.min(HO_Q.urls.length-1,HO_Q.i+(nb.dataset.act==='honext'?1:-1)));hoShowQR();return}
  if(!e.target.closest('[data-act="mthand"]'))return;
  const box=document.getElementById('mthand');if(!box)return;
  const obj=hoCollect(),n=Object.keys(obj).length;
  if(!n){box.hidden=false;box.innerHTML='<p>この端末には、まだ引き継ぐ入力がありません。</p>';return}
  const base=location.protocol==='file:'?location.href.replace(/[^/]*$/,''):location.origin+'/',page=base+'hikitsugi.html#';
  const data=await hoPack(obj),url=page+data;
  // QR：短ければ1枚。長ければ何枚かに分ける（m＋受け渡しの番号.何枚目.全部で何枚.中身）
  let urls=[url];
  if(url.length>HO_QRMAX){const k=Math.ceil(data.length/HO_PART),sz=Math.ceil(data.length/k),id=Math.random().toString(36).slice(2,7);urls=[];for(let i=0;i<k;i++)urls.push(page+'m'+id+'.'+(i+1)+'.'+k+'.'+data.slice(i*sz,(i+1)*sz))}
  HO_Q={urls,i:0};
  box.hidden=false;
  box.innerHTML=`<h2>スマホに引き継ぐ</h2>
   <p>この端末に保存した入力（ツール${n}件分）を、スマホなどほかの端末に移せます。スマホのカメラでQRを読むか、リンクを自分あてに送って開いてください。</p>
   <div class="mthqr" id="mthqr"><p class="unit">QRを作っています…</p></div>
   <div class="acts"><button type="button" class="btn" data-act="hoshare">リンクを共有（LINE・メールで自分に送る）</button><button type="button" class="btn" data-act="hocopy">リンクをコピー</button></div>
   <p class="unit hostatus" role="status" aria-live="polite"></p>
   <p class="unit">⚠ このQR・リンクには、入力した家計の数字がそのまま入っています。自分の端末にだけ送り、ほかの人に見せないでください。サイのまどのサーバーやアクセス解析には送られません（リンクの「#」より後ろは、開いた端末の中だけで読み込みます）。読み込むと、受け取った端末のサイのまどの入力は置き換わります。</p>`;
  box.dataset.url=url;track('handover',{n,len:url.length,qr:urls.length});
  try{box.scrollIntoView({behavior:'smooth',block:'start'})}catch(er){}
  try{await hoLoadQR();hoShowQR()}catch(er){const el=document.getElementById('mthqr');if(el)el.innerHTML='<p class="unit">QRを作れませんでした。「リンクを共有」から送ってください。</p>'}
});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act="hoshare"],[data-act="hocopy"]');if(!b)return;const box=document.getElementById('mthand'),url=box&&box.dataset.url,st=box&&box.querySelector('.hostatus');if(!url)return;
  if(b.dataset.act==='hoshare'&&navigator.share){try{await navigator.share({title:'サイのまど 引き継ぎ',url});return}catch(er){if(er&&er.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);if(st)st.textContent='リンクをコピーしました。自分あてのメールやLINEに貼りつけて、スマホで開いてください。'}catch(er){if(st)st.textContent='コピーできませんでした。お使いのブラウザでは、QRを使ってください。'}});
