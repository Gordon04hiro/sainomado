/* ---------- 入力の補助：和暦・建てた年・坪 ----------
   ・「〇〇した年」の欄（単位：年）の下に、和暦（令和・平成・昭和）でも入れられる小さな欄
   ・「築年数」の欄の下に、建てた年（西暦・和暦）から築年数を出す欄
   ・「㎡」の欄の下に、坪でも入れられる欄（1坪＝3.30579㎡）
   本体の欄に値を書き込み、input イベントを流すので、各ツールの計算はそのまま動く */
const AERA=[['R','令和',2018],['H','平成',1988],['S','昭和',1925]];
const TSUBO=3.30579;
function aidEra(y){y=Math.round(+y);if(!y)return null;if(y>=2019)return['R',y-2018];if(y>=1989)return['H',y-1988];if(y>=1926)return['S',y-1925];return null}
function aidKind(inp){
  const box=inp.closest('.inp');if(!box)return'';const u=((box.querySelector('.u')||{}).textContent||'').trim();
  const fld=inp.closest('.fld');const lab=fld?((fld.querySelector('.lab .lt')||fld.querySelector('.lab')||{}).textContent||'').trim():'';
  if(u==='㎡')return'tsubo';
  if(u!=='年')return'';
  if(/築年数/.test(lab))return'built';
  const lb=lab.replace(/（[^）]*）$/,'');
  if(/年$/.test(lb)&&!/(期間|年数|間隔|年分|続けるか|比べるか|年後|何年)/.test(lb))return'year';
  return'';
}
function aidHTML(k){
  const era=AERA.map(e=>`<option value="${e[0]}">${e[1]}</option>`).join('');
  if(k==='tsubo')return`<span class="aid">坪で入れる：<input class="aidn" type="number" inputmode="decimal" min="0" step="0.01" aria-label="坪で入力">坪</span>`;
  if(k==='year')return`<span class="aid">和暦で入れる：<select class="aide" aria-label="元号">${era}</select><input class="aidn" type="number" inputmode="numeric" min="1" step="1" aria-label="和暦の年">年</span>`;
  if(k==='built')return`<span class="aid">建てた年から：<select class="aide" aria-label="西暦または元号"><option value="W">西暦</option>${era}</select><input class="aidn" type="number" inputmode="numeric" min="1" step="1" aria-label="建てた年">年</span>`;
  return'';
}
function aidFromMain(inp,aid){
  const k=inp.dataset.aid,v=inp.value,n_=aid.querySelector('.aidn'),e_=aid.querySelector('.aide');if(document.activeElement===n_||document.activeElement===e_)return;
  if(v===''){n_.value='';return}
  if(k==='tsubo'){n_.value=String(Math.round(+v/TSUBO*100)/100);return}
  const y=k==='built'?Y0-Math.round(+v):Math.round(+v);
  if(k==='built'&&e_.value==='W'){n_.value=String(y);return}
  const er=aidEra(y);if(er){e_.value=er[0];n_.value=String(er[1])}else{n_.value=''}
}
/* 元号（西暦）を切り替えたときは、今の値をその表し方で見せ直すだけ（本体の値は変えない） */
function aidShowIn(inp,aid){const k=inp.dataset.aid,v=inp.value,n_=aid.querySelector('.aidn'),e_=aid.querySelector('.aide');if(v===''){return}
  const y=k==='built'?Y0-Math.round(+v):Math.round(+v);const base=e_.value==='W'?0:(AERA.find(e=>e[0]===e_.value)||[0,0,0])[2];const w=y-base;n_.value=w>0?String(w):''}
function aidToMain(inp,aid){
  const k=inp.dataset.aid,n_=aid.querySelector('.aidn'),e_=aid.querySelector('.aide');const a=n_.value;
  let out='';
  if(a!==''){
    if(k==='tsubo')out=String(Math.round(+a*TSUBO*100)/100);
    else{const base=e_.value==='W'?0:(AERA.find(e=>e[0]===e_.value)||[0,0,0])[2];const y=Math.round(+a)+base;
      out=k==='built'?String(Math.max(0,Y0-y)):String(y)}
  }
  if(inp.value===out)return;inp.value=out;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));
}
const AIDB=new WeakSet();
function addAids(root){(root||document).querySelectorAll('.inp input[type="number"]').forEach(inp=>{
  if(AIDB.has(inp))return;AIDB.add(inp);
  const box=inp.closest('.inp');const old=box.nextElementSibling;if(old&&old.classList.contains('aid'))old.remove(); // 事前に書き出したページの補助欄は作り直す
  const k=aidKind(inp);inp.dataset.aid=k||'-';if(!k)return;
  box.insertAdjacentHTML('afterend',aidHTML(k));const aid=box.nextElementSibling;
  aidFromMain(inp,aid);
  inp.addEventListener('input',()=>aidFromMain(inp,aid));
  aid.addEventListener('input',e=>{e.stopPropagation();if(e.target.classList.contains('aidn'))aidToMain(inp,aid)});
  aid.addEventListener('change',e=>{e.stopPropagation();if(e.target.classList.contains('aide'))aidShowIn(inp,aid)});
  aid.addEventListener('click',e=>e.stopPropagation());
})}
if(typeof MutationObserver==='function'){const v=document.getElementById('view');if(v){let q=0;new MutationObserver(()=>{if(q)return;q=1;setTimeout(()=>{q=0;addAids(v)},0)}).observe(v,{childList:true,subtree:true})}}
addAids();
