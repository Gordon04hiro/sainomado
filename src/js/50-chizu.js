/* ---------- 住まいの地図メモ（chizu） ----------
   地理院地図に、ハザードマップポータルサイトの洪水・土砂災害・津波・高潮を重ねて見る。
   気になる家・実家・候補地に、ピンとメモを残せる。
   ・メモはこの端末（localStorage）にだけ保存し、送信しない
   ・住所の検索と、地点の住所表示のときだけ、国土地理院のサービスに地名・位置を問い合わせる
   ・Leaflet は地図のページを開いたときだけ読み込む（ほかのページは重くしない） */
const CZKEY='sainomado-chizu-v1';
let CZ=null;try{CZ=JSON.parse(localStorage.getItem(CZKEY)||'null')}catch(e){}
if(!CZ||!Array.isArray(CZ.pins))CZ={v:[36.2,138.2,5],base:'std',ov:{flood:true},pins:[]};
const czSave=()=>{try{localStorage.setItem(CZKEY,JSON.stringify(CZ))}catch(e){}};
const CZTAG=[['kininaru','気になる家','#d9622b'],['jikka','実家・持っている家','#16706a'],['kouho','候補地','#3a6fb0'],['kengaku','見学済み','#75665b']];
const czTag=k=>CZTAG.find(t=>t[0]===k)||CZTAG[0];
const CZBASE={std:['標準','https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png',18],photo:['航空写真','https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg',18],pale:['淡い色','https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png',18]};
const HZ='https://disaportaldata.gsi.go.jp/raster/';
const CZOV=[['flood','洪水（想定最大規模）',['01_flood_l2_shinsuishin_data']],['dosha','土砂災害警戒区域',['05_dosekiryukeikaikuiki','05_kyukeishakeikaikuiki','05_jisuberikeikaikuiki']],['tsunami','津波',['04_tsunami_newlegend_data']],['takashio','高潮',['03_hightide_l2_shinsuishin_data']]];
const CZATTR='<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">地理院タイル</a>｜<a href="https://disaportal.gsi.go.jp/" target="_blank" rel="noopener">ハザードマップポータルサイト</a>';
let CZM=null,CZL={base:null,ov:{},pins:null},CZEDIT='',CZPLACE=null;

function vChizu(v){
  v.innerHTML=`<div class="wrap"><div class="crumb"><a href="#home">サイのまど</a> › 住まいの地図メモ</div>
  <div class="thead"><h1>住まいの地図メモ</h1><p>気になる家・実家・候補地を地図で探して、洪水・土砂災害・津波・高潮の想定を重ねて確かめられます。ピンとメモを残しておけば、見に行くときや家族と相談するときに見返せます。</p>
   <div class="safe">✓ メモはこの端末の中だけに保存され、送信されません（住所の検索と住所の表示のときだけ、国土地理院のサービスに地名・位置を問い合わせます）</div></div>
  <div class="czbar"><input class="txt" id="cz_q" type="search" placeholder="住所・地名で探す（例：○○市○○町）" aria-label="住所・地名で探す"><button type="button" class="btn small primary" data-act="czsearch">探す</button><button type="button" class="btn small" data-act="czhere">現在地</button></div>
  <div class="czlayers"><span class="czseg" role="group" aria-label="地図の種類">${Object.entries(CZBASE).map(([k,b])=>`<button type="button" data-act="czbase" data-k="${k}" aria-pressed="${CZ.base===k}">${b[0]}</button>`).join('')}</span>
   <span class="czovs">${CZOV.map(([k,l])=>`<label class="chk"><input type="checkbox" data-czov="${k}"${CZ.ov[k]?' checked':''}> ${l}</label>`).join('')}</span>
   <a class="unit" href="https://disaportal.gsi.go.jp/hazardmap/copyright/opendata.html" target="_blank" rel="noopener">色の意味（凡例）</a></div>
  <div class="czwrap"><div id="czmap" class="czmap" role="application" aria-label="地図"><p class="czload">地図を読み込んでいます…</p></div><div class="czcross" aria-hidden="true"></div></div>
  <div class="czact"><button type="button" class="btn primary" data-act="czadd">＋ 地図の真ん中にピンを立てる</button><span class="unit">地図を動かして、十字の位置にピンを立てます</span></div>
  <section id="czplace" class="czplace" hidden></section>
  <section class="czpins" id="czpins"></section>
  <p class="unit">地図：国土地理院（地理院タイル）、災害の想定：ハザードマップポータルサイト（国土交通省）。想定は、国や自治体が公表している区域・浸水の深さです。最新の情報や避難の情報は、お住まいの自治体のハザードマップで確かめてください。</p></div>`;
  czList();
  if(/jsdom/i.test(navigator.userAgent||''))return; // 書き出し・自動チェックのときは地図を読み込まない
  czLoad().then(czInit).catch(()=>{const m=document.getElementById('czmap');if(m)m.innerHTML='<p class="czload">地図を読み込めませんでした。通信の状態を確かめて、もう一度開いてください。</p>'});
}
function czLoad(){
  if(window.L&&window.L.map)return Promise.resolve();
  const B=window.BASE||'';
  if(!document.querySelector('link[data-leaflet]')){const l=document.createElement('link');l.rel='stylesheet';l.href=B+'assets/leaflet/leaflet.css';l.dataset.leaflet='1';document.head.appendChild(l)}
  return new Promise((ok,ng)=>{const s=document.createElement('script');s.src=B+'assets/leaflet/leaflet.js';s.onload=ok;s.onerror=ng;document.head.appendChild(s)});
}
function czInit(){
  const el=document.getElementById('czmap');if(!el||!window.L)return;el.innerHTML='';
  CZM=L.map(el,{zoomControl:true,attributionControl:true}).setView([CZ.v[0],CZ.v[1]],CZ.v[2]);
  CZM.attributionControl.setPrefix(false);
  czBase();CZOV.forEach(([k])=>czOv(k,!!CZ.ov[k]));
  CZL.pins=L.layerGroup().addTo(CZM);czPins();
  CZM.on('moveend',()=>{const c=CZM.getCenter();CZ.v=[+c.lat.toFixed(5),+c.lng.toFixed(5),CZM.getZoom()];czSave()});
  CZM.on('click',e=>czPlace(e.latlng.lat,e.latlng.lng));
}
function czBase(){if(!CZM)return;if(CZL.base)CZM.removeLayer(CZL.base);const b=CZBASE[CZ.base]||CZBASE.std;CZL.base=L.tileLayer(b[1],{maxNativeZoom:b[2],maxZoom:19,attribution:CZATTR}).addTo(CZM);CZL.base.bringToBack()}
function czOv(k,on){if(!CZM)return;const o=CZOV.find(x=>x[0]===k);if(!o)return;
  (CZL.ov[k]||[]).forEach(l=>CZM.removeLayer(l));CZL.ov[k]=[];
  if(on)CZL.ov[k]=o[2].map(p=>L.tileLayer(HZ+p+'/{z}/{x}/{y}.png',{maxNativeZoom:17,maxZoom:19,opacity:.7}).addTo(CZM))}
function czPins(){if(!CZL.pins)return;CZL.pins.clearLayers();
  CZ.pins.forEach(p=>{const t=czTag(p.tag);L.circleMarker([p.lat,p.lng],{radius:9,color:'#fff',weight:2,fillColor:t[2],fillOpacity:1}).addTo(CZL.pins).bindTooltip(esc(p.t||'メモ')).on('click',()=>{CZEDIT=p.id;czList();const li=document.querySelector(`[data-czpin="${p.id}"]`);if(li)li.scrollIntoView({behavior:'smooth',block:'center'})})})}
/* ピンの一覧（編集・削除・地図で見る・CSVで保存） */
function czList(){
  const box=document.getElementById('czpins');if(!box)return;
  const L0=CZ.pins;
  box.innerHTML=`<div class="czph"><h2>ピンとメモ<span class="chip muted">${L0.length}件</span></h2>${L0.length?'<button type="button" class="btn small" data-act="czcsv">CSVで保存</button>':''}</div>
   ${L0.length?`<ul class="czlist">${L0.map(p=>{const t=czTag(p.tag);return p.id===CZEDIT?`<li data-czpin="${p.id}" class="edit"><div class="fields">
     <label class="fld"><span class="lab">名前</span><input class="txt" id="czt_${p.id}" maxlength="40" value="${esc(p.t||'')}" placeholder="例：駅の北の中古戸建て"></label>
     <label class="fld"><span class="lab">種類</span><select id="czg_${p.id}">${CZTAG.map(x=>`<option value="${x[0]}"${x[0]===p.tag?' selected':''}>${x[1]}</option>`).join('')}</select></label>
     <label class="fld czmemo"><span class="lab">メモ</span><textarea class="txt" id="czm_${p.id}" rows="3" maxlength="1000" placeholder="例：前の道が狭い／南側が空き地／夜は静か">${esc(p.m||'')}</textarea></label></div>
     <div class="macts"><button type="button" class="btn small primary" data-act="czsavepin" data-id="${p.id}">保存</button><button type="button" class="btn small ghost" data-act="czcancel">閉じる</button><button type="button" class="btn small ghost danger" data-act="czdel" data-id="${p.id}">削除</button></div></li>`
    :`<li data-czpin="${p.id}"><span class="czdot" style="background:${t[2]}"></span><div class="czbody"><b>${esc(p.t||'メモ')}</b><span class="unit">${esc(t[1])}${p.addr?'・'+esc(p.addr):''}</span>${p.m?`<p>${esc(p.m)}</p>`:''}</div>
     <div class="czbtns"><button type="button" class="btn small" data-act="czgo" data-id="${p.id}">地図で見る</button><button type="button" class="btn small ghost" data-act="czedit" data-id="${p.id}">編集</button></div></li>`}).join('')}</ul>`
    :'<p class="unit">まだピンはありません。地図を動かして「＋ 地図の真ん中にピンを立てる」を押すか、地図をタップした場所から追加できます。</p>'}`;
}
/* 地点の情報（住所・その市区町村の相場へのリンク・相続や空き家のツール） */
async function czAddr(lat,lng){
  try{const r=await fetch(`https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=${lat}&lon=${lng}`);const j=await r.json();const x=j&&j.results;if(!x||!x.muniCd)return null;
    const code=String(x.muniCd).padStart(5,'0'),pref=code.slice(0,2);let city='';
    try{const P=await (await fetch((window.BASE||'')+'assets/souba/'+pref+'.json')).json();city=P.C&&P.C[code]?P.C[code].name:''}catch(e){}
    return{code,pref,city,town:x.lv01Nm&&x.lv01Nm!=='−'?x.lv01Nm:'',hasSouba:!!city}}catch(e){return null}
}
async function czPlace(lat,lng){
  const box=document.getElementById('czplace');if(!box)return;CZPLACE={lat,lng,a:null};box.hidden=false;
  box.innerHTML='<p class="unit">この場所の住所を調べています…</p>';
  const a=await czAddr(lat,lng);if(!CZPLACE||CZPLACE.lat!==lat)return;CZPLACE.a=a;
  const nm=a?(a.city||'')+(a.town||''):'';
  box.innerHTML=`<div class="czph"><h2>${nm?esc(nm):'この場所'}</h2><button type="button" class="btn small primary" data-act="czaddhere">＋ ここにピンを立てる</button></div>
   <div class="czlinks">${a&&a.hasSouba?`<button type="button" class="btn small" data-act="czsouba">${esc(a.city)}の売却相場の目安を見る</button>`:''}
    <a class="btn small ghost" href="#akiya">相続した家・空き家の診断</a><a class="btn small ghost" href="#a-iranai-tochi">要らない土地を相続したら（記事）</a><a class="btn small ghost" href="#kasu">貸す・売る 比べる診断</a></div>
   <p class="unit" style="margin:8px 0 0">${a?'':'住所を調べられませんでした（海の上や、通信できないときなど）。'}災害の想定は、上のチェックで地図に重ねて確かめられます。</p>`;
}
/* 地図の町名（例：○○三丁目、大字○○）を、売却相場の町名（取引が5件以上ある町名）に合わせる。いちばん長く一致するもの */
async function czTownMatch(x){if(!x||!x.town)return '';
  const nm=String(x.town).replace(/^大字/,'').replace(/^字/,'');
  try{const r=await fetch((window.BASE||'')+'assets/souba/'+x.pref+'/'+x.code+'.json');if(!r.ok)return '';const T=await r.json();
    return Object.keys(T).filter(k=>nm.startsWith(k.replace(/^大字/,''))).sort((a,b)=>b.length-a.length)[0]||''}catch(e){return ''}}
function czNewPin(lat,lng,addr){const id='p'+Date.now().toString(36);CZ.pins.unshift({id,lat:+lat.toFixed(6),lng:+lng.toFixed(6),t:'',m:'',tag:'kininaru',addr:addr||'',at:Date.now()});CZEDIT=id;czSave();czPins();czList();track('chizu_pin',{n:CZ.pins.length});
  const i=document.getElementById('czt_'+id);if(i){try{i.focus({preventScroll:true})}catch(e){}i.scrollIntoView({behavior:'smooth',block:'center'})}}
async function czSearch(){
  const q=(document.getElementById('cz_q')||{}).value;if(!q||!q.trim())return;
  try{const r=await fetch('https://msearch.gsi.go.jp/address-search/AddressSearch?q='+encodeURIComponent(q.trim()));const j=await r.json();
    if(!j||!j.length){toast('見つかりませんでした。市区町村名から入れてみてください');return}
    const [lng,lat]=j[0].geometry.coordinates;if(CZM)CZM.setView([lat,lng],16);else{CZ.v=[lat,lng,16];czSave()}czPlace(lat,lng);track('chizu_search',{})}
  catch(e){toast('検索できませんでした。通信の状態を確かめてください')}
}
function czCSV(){
  const q=s=>'"'+String(s==null?'':s).replace(/"/g,'""')+'"';
  const rows=[['名前','種類','住所','メモ','緯度','経度','作った日']].concat(CZ.pins.map(p=>[p.t,czTag(p.tag)[1],p.addr,p.m,p.lat,p.lng,new Date(p.at).toLocaleDateString('ja-JP')]));
  const blob=new Blob(['﻿'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sainomado-chizu.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act^="cz"]');if(!b)return;const a=b.dataset.act,id=b.dataset.id,p=CZ.pins.find(x=>x.id===id);
  if(a==='czsearch')czSearch();
  else if(a==='czhere'){if(!navigator.geolocation){toast('この端末では現在地を使えません');return}navigator.geolocation.getCurrentPosition(pos=>{const {latitude:la,longitude:lo}=pos.coords;if(CZM)CZM.setView([la,lo],17);czPlace(la,lo)},()=>toast('現在地を取得できませんでした（位置情報の許可を確かめてください）'),{enableHighAccuracy:true,timeout:10000})}
  else if(a==='czbase'){CZ.base=b.dataset.k;czSave();czBase();document.querySelectorAll('[data-act="czbase"]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.k===CZ.base)))}
  else if(a==='czadd'){const c=CZM?CZM.getCenter():{lat:CZ.v[0],lng:CZ.v[1]};const ad=await czAddr(c.lat,c.lng);czNewPin(c.lat,c.lng,ad?(ad.city||'')+(ad.town||''):'')}
  else if(a==='czaddhere'&&CZPLACE){const ad=CZPLACE.a;czNewPin(CZPLACE.lat,CZPLACE.lng,ad?(ad.city||'')+(ad.town||''):'')}
  else if(a==='czedit'){CZEDIT=id;czList()}
  else if(a==='czcancel'){CZEDIT='';czList()}
  else if(a==='czsavepin'&&p){p.t=(document.getElementById('czt_'+id).value||'').trim().slice(0,40);p.tag=document.getElementById('czg_'+id).value;p.m=(document.getElementById('czm_'+id).value||'').slice(0,1000);CZEDIT='';czSave();czPins();czList();toast('保存しました')}
  else if(a==='czdel'&&p){if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='削除する';return}CZ.pins=CZ.pins.filter(x=>x!==p);CZEDIT='';czSave();czPins();czList();toast('ピンを削除しました')}
  else if(a==='czgo'&&p){if(CZM){CZM.setView([p.lat,p.lng],17);document.getElementById('czmap').scrollIntoView({behavior:'smooth',block:'center'})}}
  else if(a==='czcsv'){czCSV();track('chizu_csv',{n:CZ.pins.length})}
  else if(a==='czsouba'&&CZPLACE&&CZPLACE.a){const x=CZPLACE.a;const cur=(typeof SB==='object'&&SB)||{};const tw=await czTownMatch(x);
    try{if(x.town&&!tw)sessionStorage.setItem('sainomado-sb-townnote',x.town);else sessionStorage.removeItem('sainomado-sb-townnote')}catch(err){}
    const nx=Object.assign({k:'m',area:65,age:15},cur,{pref:x.pref,city:x.code,town:tw||'',example:false});try{localStorage.setItem(SBKEY,JSON.stringify(nx))}catch(err){}track('handoff',{tool:'chizu',name:'souba'});location.href=pageURL('souba')||'#souba'}
});
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.czov)return;CZ.ov[t.dataset.czov]=t.checked;czSave();czOv(t.dataset.czov,t.checked)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='cz_q'){e.preventDefault();czSearch()}});
