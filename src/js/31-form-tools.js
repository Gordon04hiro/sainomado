/* ---------- 共通：入力フォーム型ツール ---------- */
const GT={};
function gtState(def){
  if(GT[def.id]) return GT[def.id];
  let v=null;try{const s=localStorage.getItem('sainomado-'+def.id+'-v1');if(s)v=JSON.parse(s)}catch(e){}
  let fresh=false;try{if(sessionStorage.getItem('sainomado-lp-fresh')===def.id){sessionStorage.removeItem('sainomado-lp-fresh');fresh=true}}catch(e){}
  if(!v||fresh) v=Object.assign(def.base(),{example:true});
  /* ライフプラン診断に自分の入力があれば、まだ何も入れていないツールにはその値を最初から入れる */
  if(v.example&&!v.noLp&&def.fromLP&&typeof lpSrc==='function'){const S=lpSrc();if(S){const b0=clone(v);def.fromLP(v,clone(S));v.example=false;v.fromLp=true;v.exRest=true;v.src=srcDiff(b0,v,'ライフプラン診断');try{const k=lpSrcKey();v.lpFrom='cur:'+k;v.lpFromL='今の入力'+(Object.keys(LP.plans).filter(x=>LP.plans[x]).length>1?'・パターン'+k:'')}catch(e){}}}
  if(def.fix) def.fix(v);
  GT[def.id]=v;return v;
}
/* ほかのツールから自動で入れた欄：{項目:元のツール名}。色を付けて「○○から」と出す。書き換えたら外す */
const SRCMETA=['example','fromLp','fromTool','noLp','src','exRest','lpFrom','lpFromL'];
function srcDiff(a,b,from){const o={};Object.keys(b).forEach(k=>{if(!SRCMETA.includes(k)&&JSON.stringify(a[k])!==JSON.stringify(b[k]))o[k]=from});return o}
const fromTag=s=>s?`<em class="fromtag">${esc(s)}から</em>`:'';
/* 入力の状態（入力例／引き継ぎ／自分の入力）と、「入力例を見る」「すべてクリア」をまとめた帯。ns＝ボタンの種類（gt＝共通ツール、sv＝売却） */
function stateBar(ns,id,V,exText,empty){
  const srcs=V.src?[...new Set(Object.values(V.src))]:[],from=srcs.length?srcs:(V.fromTool?[V.fromTool]:V.fromLp?['ライフプラン診断']:[]);
  const st=V.example?'ex':from.length?'from':empty?'blank':'own';
  const B=(a,l,c)=>`<button type="button" class="btn small${c?' '+c:''}" data-act="${ns}${a}"${id?` data-id="${id}"`:''}>${l}</button>`;
  const msg=st==='ex'?`いまは<b>入力例</b>（${esc(exText)}）が入っています。自分の数字に書き換えると、結果も変わります。`
   :st==='from'?`${V.src&&Object.keys(V.src).length?'<i class="fromsw" aria-hidden="true"></i>色の付いた欄は、':''}<b>${from.map(esc).join('・')}</b>${V.lpFromL&&from.includes('ライフプラン診断')?`（${esc(V.lpFromL)}）`:''}から自動で入れた数字です。${V.exRest?'ほかの欄は入力例のままなので、':''}違うところは書き換えてください。`
   :st==='blank'?'わかるところから入れてください。入れた数字は、この端末に自動で保存されます。':'自分の入力で計算しています（この端末に自動で保存）。';
  return `<div class="instate ${st}" id="instate" role="status"><span class="ischip">${st==='ex'?'入力例':st==='from'?'引き継ぎ':st==='blank'?'未入力':'自分の入力'}</span><p>${msg}</p><div class="isacts">${st==='ex'?B('clear','空にして入力する','primary'):B('example','入力例を見る','ghost')+B('clear','すべてクリア','ghost')}</div>${ns==='gt'&&typeof lpPickHTML==='function'?lpPickHTML(id,V):''}</div>`;
}
/* 「すべてクリア」：自分の数字の欄を空にする。金利・割合・期間などの前提の欄と、選ぶ欄は目安のまま残す */
const GTKEEP=['term','years','misc','outMisc','vacancy','cDays','cOut','cOff','renew','funeral'];
const gtKeep=f=>f.type==='sel'||/%/.test(f.u||'')||GTKEEP.includes(f.id)||f.keep;
function gtBlank(def){const V=Object.assign(def.base(),{example:false,noLp:true});def.groups.flatMap(g=>g.f).forEach(f=>{if(!gtKeep(f))V[f.id]=''});if(def.blank)def.blank(V);return V}
const gtEmpty=(def,V)=>{const all=def.groups.flatMap(g=>g.f).filter(f=>!f.show||f.show(V)),req=all.filter(f=>!gtKeep(f)),fs=req.length?req:all.filter(f=>f.type!=='sel'&&!/%/.test(f.u||''));return req.length||fs.length?fs.every(f=>V[f.id]===''||V[f.id]==null||(!req.length&&!n(V[f.id]))):false};
function gtSave(def){if(window.__shared)return;try{localStorage.setItem('sainomado-'+def.id+'-v1',JSON.stringify(GT[def.id]))}catch(e){}}
function gtField(def,f,V){
  const v=V[f.id], hint=f.h?`<span class="hint">${esc(f.h)}</span>`:'',sr=V.src&&V.src[f.id],fc=sr?' from':'';
  const at=`id="g_${def.id}_${f.id}" data-gt="${def.id}" data-gk="${f.id}"`;
  if(f.type==='sel') return `<label class="fld${fc}" data-gf="${def.id}_${f.id}"><span class="lab">${esc(f.l)}${fromTag(sr)}</span><select ${at}>${f.o.map(o=>`<option value="${o[0]}"${v===o[0]?' selected':''}>${esc(o[1])}</option>`).join('')}</select>${hint}</label>`;
  return `<label class="fld${fc}" data-gf="${def.id}_${f.id}"><span class="lab">${esc(f.l)}${fromTag(sr)}</span><span class="inp"><input ${at} type="number" inputmode="decimal" step="${f.st||1}" value="${esc(v)}"><span class="u">${f.u}</span></span>${hint}</label>`;
}
function gtVis(def){const V=gtState(def);def.groups.flatMap(g=>g.f).forEach(f=>{if(f.show){const el=document.querySelector(`[data-gf="${def.id}_${f.id}"]`);if(el)el.hidden=!f.show(V)}});document.querySelectorAll('.formgrid details.grp').forEach(d=>{const fs=[...d.querySelectorAll('[data-gf]')];d.hidden=fs.length>0&&fs.every(x=>x.hidden)})}
function vGen(def,v){
  const V=gtState(def);
  v.innerHTML=`<div class="wrap"><div class="crumb"><a href="#home">サイのまど</a> › ${esc(def.title)}</div>
  <div class="thead"><h1>${esc(def.title)}</h1><p>${def.lead}</p>
   <div class="safe">✓ 入力内容はこの端末の中だけに保存され、どこにも送信されません</div>
   ${stateBar('gt',def.id,V,def.example,gtEmpty(def,V))}</div>
  ${def.guide?`<details class="grp inguide"${def.guideOpen?' open':''}><summary>入力ガイド：どこを見て、どう入れる？<small>決算書の見方と考え方</small></summary><div class="body">${def.guide}</div></details>`:''}
  <div class="formgrid">${def.groups.map(g=>`<details class="grp"${g.closed?'':' open'}><summary>${g.g}${g.s?`<small>${g.s}</small>`:''}</summary><div class="body"><div class="fields">${g.f.map(f=>gtField(def,f,V)).join('')}</div></div></details>`).join('')}</div>
  <section class="result" id="gresult"></section></div>`;
  gtVis(def); gtRender(def);
}
function gtRender(def){
  const box=document.getElementById('gresult'); if(!box) return;
  const V=gtState(def);
  if(gtEmpty(def,V)){box.innerHTML=`<div class="rempty"><b>数字を入れると、ここに結果が出ます</b><span class="unit">上の欄に、わかるところから入れてください。金利や割合などの前提の欄は、目安を入れたままにしてあります。</span></div>`;const d=document.getElementById('dockin');if(d)d.innerHTML=`<div class="v"><span>まだ入力がありません</span></div>`;return}
  const R=def.calc(V);
  box.innerHTML=`<div class="exportbar" style="justify-content:flex-end">${resSaveBtn()}${shareBtn()}</div>`+def.result(V,R)+(def.toLP?gtBridge(def,V,R):'')+(def.toTools?toToolsHTML(def,V,R):'')+pageShareHTML('tool')+`<div class="sect" style="padding-bottom:0"><h3 style="font-size:16px;margin-bottom:10px">あわせて使いたいツール</h3><div class="tools">${def.related.map(id=>toolCard(TOOLS.find(t=>t.href==='#'+id))).join('')}</div></div>`;
  const d=document.getElementById('dockin'); if(d&&def.dock){const k=def.dock(V,R);d.innerHTML=`<div class="v"><span>${k[0]}<b class="${k[2]?'neg':''}">${k[1]}</b></span></div><button class="btn primary" data-act="togresult">結果を見る</button>`}
}
let gT=0;
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset.gt)return;const def=GDEF[t.dataset.gt];const V=gtState(def);const f=def.groups.flatMap(g=>g.f).find(x=>x.id===t.dataset.gk);
  V[t.dataset.gk]=f&&f.type==='sel'?t.value:(t.value===''?'':parseFloat(t.value));const wasEx=V.example;V.example=false;
  if(V.src&&V.src[t.dataset.gk]){delete V.src[t.dataset.gk];const fl=t.closest('.fld');if(fl){fl.classList.remove('from');const g=fl.querySelector('.fromtag');if(g)g.remove()}if(!Object.keys(V.src).length){V.fromLp=false;V.fromTool='';V.exRest=false}gtBar(def)}
  else gtBar(def);if(def.onChange)def.onChange(V,t.dataset.gk);if(def.id==='loan'&&t.dataset.gk==='rate'&&V.rtype!=='custom'){V.rtype='custom';const sl=document.getElementById('g_loan_rtype');if(sl)sl.value='custom'}gtVis(def);gtSave(def);clearTimeout(gT);gT=setTimeout(()=>gtRender(def),250)});
/* 入力例を見る・すべてクリア（直前の入力は「元に戻す」で戻せる） */
let gtPrev=null;
function gtBar(def){const el=document.getElementById('instate');if(el){const V=gtState(def);el.outerHTML=stateBar('gt',def.id,V,def.example,gtEmpty(def,V))}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,v=document.getElementById('view');
  if(a==='gtexample'||a==='gtclear'){const def=GDEF[b.dataset.id];if(!def)return;gtPrev={id:def.id,V:clone(gtState(def))};GT[def.id]=a==='gtclear'?gtBlank(def):Object.assign(def.base(),{example:true,noLp:true});gtSave(def);vGen(def,v);toastAct(a==='gtclear'?'入力を空にしました（金利などの前提は目安のまま）':'入力例を入れました','元に戻す','gtundo');if(a==='gtclear'){const i=v.querySelector('.formgrid input');if(i)try{i.focus({preventScroll:true})}catch(err){}}}
  else if(a==='gtundo'&&gtPrev){const def=GDEF[gtPrev.id];GT[def.id]=gtPrev.V;gtPrev=null;gtSave(def);document.getElementById('toast').hidden=true;vGen(def,v);toast('元の入力に戻しました')}
  else if(a==='svexample'||a==='svclear'){svPrev=clone(SV);SV=a==='svclear'?sellBlank():sellBase();saveSV();vSell(v);toastAct(a==='svclear'?'入力を空にしました（割合などの前提は目安のまま）':'入力例を入れました','元に戻す','svundo')}
  else if(a==='svundo'&&svPrev){SV=svPrev;svPrev=null;saveSV();document.getElementById('toast').hidden=true;vSell(v);toast('元の入力に戻しました')}
});
let svPrev=null;
document.addEventListener('click',e=>{if(e.target.closest('[data-act="togresult"]'))document.getElementById('gresult').scrollIntoView({behavior:'smooth'})});
const man=v=>fmt(v)+'<small>万円</small>';
const kvRow=(l,v,neg)=>`<span>${l}</span><b class="${neg?'neg':''}">${v}</b>`;
function bars(items,unit){
  const mx=Math.max(1,...items.map(x=>Math.abs(x.v)));
  return `<div class="bars">${items.map(x=>{const w=Math.abs(x.v)/mx*100;return `<div class="bar"><span>${esc(x.l)}</span><span class="tr"><i style="left:0;width:${w.toFixed(1)}%;background:${x.v<0?'var(--bad)':x.c||'var(--accent)'};opacity:${x.v<0?.55:1}"></i></span><b class="${x.v<0?'neg':''}">${fmt(x.v)}<small class="unit"> ${unit}</small></b></div>`}).join('')}</div>`;
}

/* ---------- 住宅ローン・購入予算診断 ---------- */
const LOANDEF={id:'loan',title:'住宅ローン・購入予算診断',example:'世帯年収600万円・頭金300万円・35歳',
  lead:'年収と毎月の返済から、無理なく返せる借入額と、金融機関の審査で借りられる上限の目安、そこから考えた物件価格の目安を出します。金利が上がった場合の返済額も確かめられます。',
  base:()=>({income:600,other:0,age:35,down:300,costRate:7,rtype:'hendo',rate:CFG.loanRates.hendo,term:35,target:25,screen:CFG.screenRate,uStart:3,uStep:0.25,uMax:4}),
  fix:V=>{if(!V.rtype)V.rtype='custom'},
  onChange(V,k){if(k==='rtype'&&V.rtype!=='custom'){V.rate=CFG.loanRates[V.rtype];const el=document.getElementById('g_loan_rate');if(el)el.value=V.rate}},
  groups:[
   {g:'収入と今の借入',f:[
    {id:'income',l:'世帯の年収（額面）',u:'万円',h:'ペアローン・収入合算をする場合は合計'},
    {id:'other',l:'ほかのローンの返済',u:'万円/月',h:'車・カード・奨学金など'},
    {id:'age',l:'借りる人の年齢',u:'歳',h:'完済時80歳までで返済期間を調整します'}]},
   {g:'買い方',f:[
    {id:'down',l:'頭金（預貯金から出す額）',u:'万円'},
    {id:'costRate',l:'諸費用',u:'%',st:.5,h:'物件価格に対する割合。新築マンション3〜5%、中古・戸建て6〜9%が目安'},
    {id:'rtype',l:'金利のタイプ',type:'sel',o:[['hendo','変動金利'],['kotei10','10年固定'],['flat','全期間固定（フラット35など）'],['custom','自分で入れる']],h:`選ぶと、${CFG.loanRates.asOf}ごろの水準の目安（変動${CFG.loanRates.hendo}%・10年固定${CFG.loanRates.kotei10}%・全期間固定${CFG.loanRates.flat}%）が入ります。実際の金利は金融機関や審査で変わります`},
    {id:'rate',l:'借入金利',u:'%',st:.01,h:'ここを直すと「自分で入れる」になります'},
    {id:'term',l:'返済期間',u:'年'}]},
   {g:'判断の基準',s:'一般的な目安を初期値にしています',f:[
    {id:'target',l:'無理のない返済負担率',u:'%',h:'手取りで暮らしを考えるなら20〜25%がよく使われる目安'},
    {id:'screen',l:'審査で使われる金利',u:'%',st:.1,h:'銀行の審査では、実際の金利より高い3〜4%程度で計算されることが多い'}]},
   {g:'変動金利が上がったら',closed:1,s:'5年ルール・125%ルールで、返済と残高がどうなるか（開いて入力）',f:[
    {id:'uStart',l:'金利が上がり始める',u:'年後',h:'借りてから何年後に上がり始めるか'},
    {id:'uStep',l:'1年に上がる幅',u:'%',st:.05,h:'毎年この幅ずつ上がると考えます。一度に上がる場合は、上限と同じ幅を入れます'},
    {id:'uMax',l:'金利の上限（ここで止まる）',u:'%',st:.1}]}
  ],
  calc(V){
    const term=Math.max(1,Math.min(n(V.term),80-n(V.age)));
    const lim=n(V.income)>=400?35:30;
    const mOk=Math.max(0,n(V.income)*n(V.target)/100/12-n(V.other));
    const mMax=Math.max(0,n(V.income)*lim/100/12-n(V.other));
    const ok=pv(mOk,V.rate,term), max=pv(mMax,V.screen,term);
    const price=b=>(b+n(V.down))/(1+n(V.costRate)/100);
    const scen=[0,1,2].map(d=>({d,m:pmt(ok,n(V.rate)+d,term)}));
    return{term,lim,mOk,ok,max,priceOk:price(ok),priceMax:price(max),scen};
  },
  result(V,R){
    return `<h2>診断結果</h2><p class="unit">入力するたびに自動で更新されます（単位：万円）。</p>
    <div class="panels p3">
     <section class="panel"><div class="ph"><span class="nm">無理なく返せる目安</span><span class="chip good">返済負担率${n(V.target)}%</span></div>
      <div class="kv">${kvRow('借入額',man(R.ok))}${kvRow('物件価格の目安',man(R.priceOk))}${kvRow('毎月の返済',(Math.round(R.mOk*10)/10).toLocaleString('ja-JP')+'<small>万円</small>')}</div></section>
     <section class="panel"><div class="ph"><span class="nm">審査で借りられる上限の目安</span><span class="chip warn">返済負担率${R.lim}%</span></div>
      <div class="kv">${kvRow('借入額',man(R.max))}${kvRow('物件価格の目安',man(R.priceMax))}${kvRow('審査金利',n(V.screen)+'<small>%</small>')}</div></section>
     ${loanLpPanel(V,R)}
    </div>
    ${loanRecHTML(V,R)}
    <section class="advice"><h3>入力した条件で計算すると</h3><ul>
     ${V.rtype==='hendo'?'<li><b>変動金利</b>は、借りたあとに金利が上がると返済額が増えます。下の「金利が上がった場合」の返済額も確かめておきましょう。</li>':V.rtype==='kotei10'?'<li><b>10年固定</b>は、11年目以降の金利がそのときの水準で決め直されます。ここでは完済まで同じ金利で計算しています。</li>':V.rtype==='flat'?'<li><b>全期間固定</b>は、完済まで金利が変わらないので、返済額が増える心配はありません。そのぶん、変動金利より金利が高めです。</li>':''}
     <li>無理なく返せる借入額は約${fmt(R.ok)}万円、頭金と諸費用を考えた物件価格の目安は約${fmt(R.priceOk)}万円です。</li>
     <li>審査では約${fmt(R.max)}万円まで借りられる可能性がありますが、「借りられる額」と「返せる額」は違います。差は${fmt(R.max-R.ok)}万円です。</li>
     ${R.term<n(V.term)?`<li>完済時80歳までとすると、返済期間は${R.term}年になります。</li>`:''}
     <li>変動金利の場合、金利が1%上がると毎月の返済は約${(Math.round((R.scen[1].m-R.scen[0].m)*10)/10).toLocaleString('ja-JP')}万円増えます（下の表）。</li></ul></section>${LP.example?bridgeHTML('この予算で買ったあとの家計を確かめる',`物件価格の目安（約${fmt(R.priceOk)}万円）で家を買うパターンを、ライフプラン診断に入れて、教育費や老後まで続けて確かめられます。`,'loan2lp'):bridgeHTML('おすすめの予算で買ったあとの家計を確かめる',`おすすめの予算（約${fmt(loanRec(V,R).price)}万円）で家を買うパターンを、ライフプラン診断に追加して、毎年の収支まで確かめられます。`,'loan2lp')}${ctaHTML()}
    <div class="cfhead"><h3>金利が上がった場合の毎月の返済（無理のない借入額の場合）</h3></div>
    <div class="cfwrap"><table class="cf"><tbody><tr class="hd"><th>金利</th><td>毎月の返済</td><td>年間の返済</td><td>返済負担率</td></tr>
     ${R.scen.map(s=>`<tr${s.d===0?' class="tot"':''}><th>${(n(V.rate)+s.d).toFixed(2)}%${s.d?'（＋'+s.d+'%）':'（今の金利）'}</th><td>${(Math.round(s.m*10)/10).toLocaleString('ja-JP')}万円</td><td>${fmt(s.m*12)}万円</td><td>${n(V.income)?((s.m*12+n(V.other)*12)/n(V.income)*100).toFixed(1):'–'}%</td></tr>`).join('')}
    </tbody></table></div>
    ${loanScheduleHTML(R.ok,n(V.rate),R.term)}
    ${loanRiseHTML(R.ok,n(V.rate),R.term,V)}
    <p class="unit">元利均等返済、ボーナス返済なしで計算しています。金利上昇は借りた時点から上がった場合の比較で、実際の変動金利には5年ルール・125%ルールなどがある商品もあります。返済負担率は年収（額面）に対する年間返済額の割合で、審査基準は金融機関によって異なります。</p>`;
  },
  dock:(V,R)=>{const C=loanRec(V,R);return C.L.has?['おすすめの予算',fmt(C.price)+' 万円']:['無理のない物件価格',fmt(R.priceOk)+' 万円']},
  related:['lifeplan','vs']
};

/* 変動金利が上がったら。5年ルール（返済額は5年ごとに見直し）・125%ルール（見直し後の返済は前の1.25倍まで）の銀行と、
   毎年返済額を見直す銀行を比べる。利息が返済額を超えた分は「未払利息」として残り、期間の最後に残高とまとめて残る */
function loanRise(P,r0,yrs,st,step,mx,rule){
  const N=Math.max(1,Math.round(yrs*12)),ann=(B,r,n)=>{const i=r/100/12;return i>0?B*i/(1-Math.pow(1+i,-n)):B/n};
  const rateAt=m=>{const y=Math.floor(m/12);return y<st?r0:Math.min(Math.max(r0,mx),r0+step*(y-st+1))};
  let bal=P,un=0,M=ann(P,r0,N),last=-1;const Y=[];let unMax=0,unFrom=null,totPay=0;
  for(let m=0;m<N;m++){const r=rateAt(m),i=r/100/12;
    if(rule){if(m>0&&m%60===0){const nm=ann(bal+un,r,N-m);M=Math.min(nm,M*1.25)}}
    else if(m%12===0&&r!==last){M=ann(bal+un,r,N-m)}
    last=r;const int=bal*i,due=int+un;let pr=0;
    if(M>=due){pr=Math.min(bal,M-due);un=0}else{un=due-M}
    bal-=pr;totPay+=Math.min(M,due+pr);
    const y=Math.floor(m/12);if(!Y[y])Y[y]={y:y+1,rate:r,pay:0,int:0,pr:0,un:0,bal:0,M:M};
    const Yy=Y[y];Yy.pay+=M;Yy.int+=Math.min(int,M);Yy.pr+=pr;Yy.un=un;Yy.bal=bal;Yy.rate=r;Yy.M=M;
    if(un>0&&unFrom==null)unFrom=y+1;unMax=Math.max(unMax,un)}
  return{Y,left:bal+un,unMax,unFrom,M0:ann(P,r0,N),Mmax:Math.max(...Y.map(x=>x.M)),tot:totPay}}
let GACHI_OPEN=false;document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('gachi'))GACHI_OPEN=e.target.open},true);
function loanRiseHTML(P,r0,yrs,V){if(!(P>0))return '';
  const st=Math.max(0,Math.round(n(V.uStart))),step=Math.max(0,n(V.uStep)),mx=Math.max(r0,n(V.uMax));
  const A=loanRise(P,r0,yrs,st,step,mx,true),B=loanRise(P,r0,yrs,st,step,mx,false),mm=v=>(Math.round(v*100)/100).toLocaleString('ja-JP');
  const line=vzLine({xs:A.Y.map(x=>x.y),series:[{name:'5年ルール・125%ルールの銀行',color:'var(--brand)',vals:A.Y.map(x=>x.M)},{name:'毎年見直す銀行',color:'var(--coin)',vals:B.Y.map(x=>x.M),dash:1}],xFmt:v=>v+'年',yUnit:'万円/月',h:220,aria:'毎月の返済額の変わり方',
    rd:i=>`<b>${A.Y[i].y}年目</b>（金利${A.Y[i].rate.toFixed(2)}%）　5年ルールの銀行 月${mm(A.Y[i].M)}万円／毎年見直す銀行 月${mm(B.Y[i].M)}万円${A.Y[i].un>0?`　<span style="color:var(--bad)">未払利息 ${fmt(A.Y[i].un)}万円</span>`:''}`});
  const bars=vzBars({labels:A.Y.map(x=>x.y+'年'),stack:1,bars:[{name:'元本の返済',color:'var(--brand)',vals:A.Y.map(x=>x.pr)},{name:'利息',color:'var(--coin)',vals:A.Y.map(x=>x.int)}],line:{name:'未払利息（その年の終わりにたまっている合計）',color:'var(--bad)',vals:A.Y.map(x=>x.un)},h:220,aria:'5年ルールの銀行の元本と利息',
    rd:i=>{const x=A.Y[i];return `<b>${x.y}年目</b>（金利${x.rate.toFixed(2)}%）　元本 ${fmt(x.pr)}万円・利息 ${fmt(x.int)}万円${x.un>0?`・未払利息 ${fmt(x.un)}万円`:''}・年末の残高 ${fmt(x.bal)}万円`}});
  const ratio=A.Mmax/A.M0,bad=A.left>0.5||A.unMax>0.5||ratio>=1.5;
  const msgs=[];if(A.unFrom)msgs.push(`<b>${A.unFrom}年目から未払利息</b>が出始め、いちばん多いときで約${fmt(A.unMax)}万円たまります`);
  if(ratio>=1.2)msgs.push(`毎月の返済は、見直しのたびに上がり、いちばん高いときで<b>月${mm(A.Mmax)}万円（はじめの約${ratio.toFixed(1)}倍）</b>になります`);
  if(A.left>0.5)msgs.push(`返済期間の最後に<b>約${fmt(A.left)}万円</b>が残り、まとめて返す必要があります`);
  const v=msgs.length?`<p class="verdict${bad?' bad':''}" style="margin:10px 0">5年ルール・125%ルールの銀行では、${msgs.join('。')}。</p>`:`<p class="verdict" style="margin:10px 0">この上がり方なら、5年ルール・125%ルールの銀行でも、未払利息や最後に残る残高は出ません。</p>`;
  return `<details class="grp gachi" style="margin-top:16px"${GACHI_OPEN?' open':''}><summary>変動金利が上がったら（5年ルール・125%ルール）<small>今の条件：${st}年後から毎年${step}%ずつ、${mx}%まで</small></summary><div class="body">
   <p class="unit">上がり方は、入力の「変動金利が上がったら」で変えられます。借入額 約${fmt(P)}万円・今の金利${r0}%・${yrs}年で計算しています。</p>
   ${v}
   <div class="panels">
    <section class="panel"><div class="ph"><span class="nm">5年ルール・125%ルールの銀行</span></div><div class="kv">${kvRow('はじめの毎月の返済',mm(A.M0)+'<small>万円</small>')}${kvRow('いちばん高い毎月の返済',mm(A.Mmax)+'<small>万円</small>')}${kvRow('未払利息のいちばん多いとき',A.unMax>0.5?man(A.unMax):'なし')}${kvRow('最後に残る額',A.left>0.5?man(A.left):'なし')}</div></section>
    <section class="panel"><div class="ph"><span class="nm">毎年返済額を見直す銀行</span></div><div class="kv">${kvRow('はじめの毎月の返済',mm(B.M0)+'<small>万円</small>')}${kvRow('いちばん高い毎月の返済',mm(B.Mmax)+'<small>万円</small>')}${kvRow('未払利息','なし')}${kvRow('最後に残る額','なし')}</div></section>
   </div>
   <h4 class="subh">毎月の返済額の変わり方</h4>${line}
   <h4 class="subh">5年ルールの銀行：年ごとの元本・利息と未払利息</h4>${bars}
   <p class="unit">5年ルール：金利が上がっても、返済額は5年ごとにしか見直されません。125%ルール：見直し後の返済額は、前の返済額の1.25倍までです。その間に利息が返済額を超えると、払いきれない利息（未払利息）がたまり、元本が減らなくなります。ルールの有無や見直しの時期は、金融機関や商品によって違います。ここでは金利は年に1回、毎年同じ幅で上がるとし、ボーナス返済なしで計算した目安です。</p>
  </div></details>`}
/* 返済の中身：元利均等と元金均等を並べ、年ごとの元本・利息・残高をグラフと表で */
function loanSched(P,rate,yrs,type){const i=rate/100/12,N=Math.max(1,Math.round(yrs*12)),m=i>0?P*i/(1-Math.pow(1+i,-N)):P/N,pp=P/N;let bal=P;const Y=[];
  for(let y=0;y<Math.ceil(N/12);y++){let pr=0,it=0,first=0;for(let k=0;k<12&&y*12+k<N;k++){const int=bal*i,pay=type==='gankin'?pp+int:m,pri=Math.min(bal,pay-int);if(!k)first=pay;pr+=pri;it+=int;bal-=pri}Y.push({y:y+1,pr,it,pay:pr+it,bal:Math.max(0,bal),first})}
  const tot=Y.reduce((t,x)=>t+x.pay,0);return{Y,tot,int:tot-P,m0:type==='gankin'?pp+P*i:m,mN:type==='gankin'?pp+pp*i:m}}
function loanScheduleHTML(P,rate,yrs){if(!(P>0))return '';
  const A=loanSched(P,rate,yrs,'ganri'),B=loanSched(P,rate,yrs,'gankin'),mm=v=>(Math.round(v*100)/100).toLocaleString('ja-JP');
  const half=A.Y.findIndex(x=>x.pr>=x.it);
  const bars=vzBars({labels:A.Y.map(x=>x.y+'年'),stack:1,bars:[{name:'元本の返済',color:'var(--brand)',vals:A.Y.map(x=>x.pr)},{name:'利息',color:'var(--coin)',vals:A.Y.map(x=>x.it)}],h:230,aria:'元利均等返済の、年ごとの元本と利息',
    rd:i=>{const x=A.Y[i];return `<b>${x.y}年目</b>　元本 ${fmt(x.pr)}万円 ＋ 利息 ${fmt(x.it)}万円 ＝ ${fmt(x.pay)}万円（年末の残高 ${fmt(x.bal)}万円）`}});
  const line=vzLine({xs:A.Y.map(x=>x.y),series:[{name:'元利均等の残高',color:'var(--brand)',vals:A.Y.map(x=>x.bal),fill:1},{name:'元金均等の残高',color:'var(--planC)',vals:B.Y.map(x=>x.bal),dash:1}],xFmt:v=>v+'年',h:200,aria:'ローン残高の比較',
    rd:i=>`<b>${A.Y[i].y}年目の年末</b>　元利均等 ${fmt(A.Y[i].bal)}万円／元金均等 ${fmt(B.Y[i].bal)}万円`});
  return `<section class="loansch"><div class="cfhead"><h3>返済の中身（借入額 約${fmt(P)}万円・金利${rate}%・${yrs}年の場合）</h3></div>
   <div class="panels">
    <section class="panel"><div class="ph"><span class="nm">元利均等返済</span><span class="chip">多くの人が選ぶ方式</span></div>
     <div class="kv">${kvRow('毎月の返済',mm(A.m0)+'<small>万円（ずっと同じ）</small>')}${kvRow('総返済額',man(A.tot))}${kvRow('うち利息',man(A.int))}</div>
     <p class="unit">毎月の返済額が同じで、家計の計画を立てやすい方式。はじめは利息の割合が大きく、元本はゆっくり減ります${half>0?`（元本の返済が利息を上回るのは${A.Y[half].y}年目から）`:''}。</p></section>
    <section class="panel"><div class="ph"><span class="nm">元金均等返済</span><span class="chip">利息が少ない方式</span></div>
     <div class="kv">${kvRow('毎月の返済（はじめ）',mm(B.m0)+'<small>万円</small>')}${kvRow('毎月の返済（最後）',mm(B.mN)+'<small>万円</small>')}${kvRow('総返済額',man(B.tot))}${kvRow('うち利息',man(B.int))}</div>
     <p class="unit">元本を毎月同じ額ずつ返す方式。はじめの返済が多い分、元本が早く減り、利息は約${fmt(A.int-B.int)}万円少なくなります。取り扱っていない金融機関もあります。</p></section>
   </div>
   <p class="verdict" style="margin:10px 0">元金均等にすると、利息は<b>約${fmt(A.int-B.int)}万円</b>少なくなりますが、はじめの毎月の返済が<b>約${mm(B.m0-A.m0)}万円</b>多くなります。</p>
   <h4 class="subh">元利均等返済の、年ごとの元本と利息</h4>${bars}
   <h4 class="subh">ローン残高の減り方</h4>${line}
   <details class="lsdet"><summary>年ごとの返済表（元利均等・元金均等）</summary><div class="cfwrap"><table class="cf"><tbody>
    <tr class="hd"><th>年目</th><td>元利均等<br>元本</td><td>利息</td><td>年末の残高</td><td>元金均等<br>元本</td><td>利息</td><td>年末の残高</td></tr>
    ${A.Y.map((x,i)=>{const b=B.Y[i]||{pr:0,it:0,bal:0};return `<tr><th>${x.y}年目</th><td>${fmt(x.pr)}</td><td>${fmt(x.it)}</td><td>${fmt(x.bal)}</td><td>${fmt(b.pr)}</td><td>${fmt(b.it)}</td><td>${fmt(b.bal)}</td></tr>`}).join('')}
    <tr class="tot"><th>合計</th><td>${fmt(P)}</td><td>${fmt(A.int)}</td><td></td><td>${fmt(P)}</td><td>${fmt(B.int)}</td><td></td></tr>
   </tbody></table></div><p class="unit">単位：万円。月ごとに計算して1年分を合計しています。</p></details></section>`}
/* 住宅ローン診断 × ライフプラン診断：ライフプランに入力があれば、その家計で95歳までお金が足りなくならない物件価格の上限を出し、
   「無理なく返せる」「審査の上限」と並べて、いちばん小さい額をおすすめの予算として出す */
function loanLp(V,R){if(LP.example||!LP.plans||!LP.plans.A)return{has:false};
  const k=LP.plans.A?'A':Object.keys(LP.plans)[0];return{has:true,key:k,name:(LP.names&&LP.names[k])||'',max:lpMaxPrice(LP.plans[k],{buyAge:n(V.age),down:n(V.down),rate:n(V.rate),term:R.term||n(V.term)})}}
function loanRec(V,R){const L=loanLp(V,R);const c=[[R.priceOk,'無理なく返せる目安'],[R.priceMax,'審査の上限']];if(L.has&&L.max!=null)c.push([L.max,'家計全体で見た上限']);
  const m=c.reduce((a,b)=>b[0]<a[0]?b:a);return{price:Math.max(0,Math.round(m[0])),why:m[1],L}}
function loanLpPanel(V,R){const L=loanLp(V,R);
  if(!L.has)return `<section class="panel"><div class="ph"><span class="nm">家計全体で見た上限</span><span class="chip muted">ライフプラン</span></div>
   <p style="margin:6px 0 10px;font-size:13.5px;line-height:1.7">ライフプラン診断に家族・収入・生活費を入れると、教育費や老後まで含めて、95歳までお金が足りなくならない物件価格の上限がここに出ます。</p><a class="btn small primary" href="#lifeplan" data-lpguide="1">ライフプラン診断に入力する</a></section>`;
  return `<section class="panel"><div class="ph"><span class="nm">家計全体で見た上限</span><span class="chip ${L.max==null?'bad':'good'}">ライフプラン</span></div>
   <div class="kv">${L.max==null?kvRow('物件価格の上限','—'):kvRow('物件価格の上限',L.max>=30000?'3億<small>円以上</small>':man(L.max))}</div>
   <p class="unit" style="margin:6px 0 0">${L.max==null?'家を買わなくても、95歳までのどこかでお金が足りなくなる計算です。まずライフプラン診断で家計を見直してみてください。':`ライフプラン診断のパターン${L.key}${L.name?'（'+esc(L.name)+'）':''}の入力で、住まいを「${Math.max(Math.round(n(LP.plans[L.key].age)),Math.round(n(V.age)))}歳でこの条件で買う」に置き換えて、95歳までお金が足りなくならない価格です。`}</p></section>`}
function loanRecHTML(V,R){const C=loanRec(V,R);if(!C.L.has)return '';
  return `<section class="recbox"><p class="rt">おすすめの予算</p><p class="rv"><b>約${fmt(C.price)}</b><small>万円まで</small></p><p class="rd">「無理なく返せる目安」「審査の上限」「家計全体で見た上限」のうち、いちばん小さい<b>${C.why}</b>です。${C.why==='家計全体で見た上限'?'返済はできても、教育費や老後のお金まで考えると、この額までにしておくのが安心です。':C.why==='無理なく返せる目安'?'家計全体ではもう少し余裕がありますが、毎月の返済の負担を考えるとこの額が目安です。':''}</p></section>`}

/* ---------- 相続した家・空き家の診断 ---------- */
const AKIYADEF={id:'akiya',title:'相続した家・空き家の診断',example:'築45年の木造住宅・今売ると900万円',
  lead:'相続した家を「そのまま持つ」「貸す」「そのまま売る」「解体して土地で売る」の4つで、決めた期間のお金の出入りを比べます。',
  base:()=>({sell:900,land:1000,demolish:180,tax:8,keep:15,rent:6,reform:150,vacancy:15,mgmt:10,years:10,repair:10}),
  groups:[
   {g:'売る場合',f:[
    {id:'sell',l:'建物つきで売った場合の価格',u:'万円',h:'査定額や近くの売り出し価格が目安。「売却相場の目安」で、近くで実際に売れた価格も調べられます'},
    {id:'land',l:'更地にした場合の土地の価格',u:'万円',h:'近くの土地の売り出し価格や、「売却相場の目安」の土地の取引価格が目安。古い家が建っていると、解体費の分だけ安く見られることが多いです'},
    {id:'demolish',l:'解体費',u:'万円',h:'木造なら坪4〜6万円程度が目安。延床30坪で120〜180万円'}]},
   {g:'持ち続ける場合',f:[
    {id:'tax',l:'固定資産税・都市計画税',u:'万円/年',h:'毎年4〜6月ごろ届く、固定資産税の納税通知書の「年税額」（都市計画税も含む）。家を壊して更地にすると、住宅用地の特例がなくなり、土地の税金が上がることがあります'},
    {id:'keep',l:'管理費・保険・草刈り・光熱費など',u:'万円/年'}]},

   {g:'貸す場合',f:[
    {id:'rent',l:'家賃',u:'万円/月'},
    {id:'reform',l:'貸す前のリフォーム費',u:'万円'},
    {id:'vacancy',l:'空室の割合',u:'%'},
    {id:'mgmt',l:'管理委託料',u:'%',h:'家賃に対する割合'},
    {id:'repair',l:'貸している間の修繕費',u:'万円/年'}]},
   {g:'比べる期間',f:[{id:'years',l:'何年分で比べるか',u:'年'}]}
  ],
  calc(V){
    const N=Math.max(1,n(V.years));
    const hold=-(n(V.tax)+n(V.keep))*N;
    const rentIn=n(V.rent)*12*(1-n(V.vacancy)/100)*(1-n(V.mgmt)/100);
    const lend=(rentIn-n(V.tax)-n(V.keep)*0.3-n(V.repair))*N-n(V.reform);
    const sellNet=n(V.sell)-brokerFee(n(V.sell))-stampTax(n(V.sell))-5;
    const landNet=n(V.land)-n(V.demolish)-brokerFee(n(V.land))-stampTax(n(V.land))-5;
    const items=[
      {k:'hold',l:'空き家のまま持つ',v:hold,c:'var(--muted)'},
      {k:'lend',l:'貸す',v:lend,c:'var(--planC)'},
      {k:'sell',l:'建物つきで売る',v:sellNet,c:'var(--accent)'},
      {k:'land',l:'解体して土地で売る',v:landNet,c:'var(--coin)'}];
    return{N,hold,rentIn,lend,sellNet,landNet,items};
  },
  result(V,R){
    const best=R.items.slice().sort((a,b)=>b.v-a.v)[0];
    return `<h2>診断結果</h2><p class="unit">${R.N}年間のお金の出入りの合計です（単位：万円）。売る場合は、売ったときの手取りです。</p>
    <section class="chartcard">${bars(R.items,'万円')}</section>
    <section class="advice"><h3>入力した条件で計算すると</h3><ul>
     <li>${R.N}年間の数字だけで比べると、いちばん多く残るのは「${best.l}」（${fmt(best.v)}万円）です。</li>
     <li>空き家のまま持つと、${R.N}年間で約${fmt(-R.hold)}万円の持ち出しになる計算です。その間に建物は傷み、売れる価格も下がっていくことが多いです。</li>
     <li>貸す場合、家賃の手取りは年約${fmt(R.rentIn)}万円です。リフォーム費を回収できるまでの年数や、借り手が見つかるかも確かめておきましょう。</li>
     <li>解体すると土地は売りやすくなりますが、更地のまま持ち続けると固定資産税が上がることがあります。売るまでの期間を考えて決めるのが安心です。</li></ul></section>${bridgeHTML('売った手取りを入れた老後の家計を確かめる',`建物つきで売った場合の手取り（約${fmt(R.sellNet)}万円）を、ライフプラン診断の老後資金に足して、95歳まで比べられます。`,'akiya2lp')}${ctaHTML()}
    <details class="grp" style="margin-top:14px" open><summary>知っておきたい制度<small>一般的な説明です</small></summary><div class="body reqs">
     <p><b>相続登記の義務化</b>：2024年4月から、相続で家や土地を取得したことを知った日から3年以内に相続登記をすることが義務になりました。正当な理由なく怠ると、10万円以下の過料の対象になります。それ以前の相続も対象です。</p>
     <p><b>管理が不十分な空き家</b>：2023年の法改正で、放置すると「特定空家」になるおそれがある空き家も「管理不全空家」として指導・勧告の対象になりました。勧告を受けると、土地の固定資産税を下げる住宅用地の特例が外れます。</p>
     <p><b>相続した空き家を売ったときの特例</b>：昭和56年5月31日以前に建てられた家を相続し、一定の要件を満たして売ると、売却益から最高3,000万円（相続人が3人以上の場合は2,000万円）を差し引ける特例があります。${jd(CFG.akiyaUntil)}までの売却が対象で、相続から3年後の年末までに売るなどの要件があります。使えるかどうかは税務署や税理士にご確認ください。</p>
    </div></details>
    ${expNote('akiyaUntil','相続空き家の特例')}<div class="taxnote">この診断は、入力した金額をもとにした単純な比較です。売ったときの税金、家の価値の変化、貸したときの所得税は含めていません。当サイトでは個別の税務相談にはお答えしていません。</div>`;
  },
  dock:(V,R)=>{const b=R.items.slice().sort((a,c)=>c.v-a.v)[0];return['いちばん多く残るのは',b.l]},
  related:['sell','souzoku']
};

/* ---------- 賃貸vs持ち家 ---------- */
/* 賃貸vs持ち家の中の「今の家賃と同じ負担で買える家」（旧「家賃と同じ返済で買える家」を統合） */
const vsRbV=V=>({rent:n(V.rent),upkeep:Math.round((n(V.upkeep)+n(V.ptax)/12)*10)/10,down:n(V.down),costRate:n(V.costRate),rate:n(V.rate),term:n(V.term),age:n(V.age),income:0});
function vsRbHTML(V){const RV=vsRbV(V),R=RENT2BUYDEF.calc(RV),m1=v=>(Math.round(v*10)/10).toLocaleString('ja-JP');
  return `<section class="panel" id="vsrb" style="margin:14px 0"><div class="ph"><span class="nm">今の家賃${m1(RV.rent)}万円と同じ負担で買える家</span></div>
   <div class="kv">${kvRow('物件価格の目安',man(R.price))}${kvRow('借りる額',man(R.borrow))}${kvRow('毎月のローン返済',m1(R.m)+'<small>万円</small>')}${kvRow('入力した物件との差',(R.price>=n(V.price)?'＋':'−')+fmt(Math.abs(Math.round(R.price-n(V.price))))+'<small>万円</small>',R.price<n(V.price))}</div>
   <p class="unit" style="margin:8px 0 0">家賃のうち月${m1(RV.upkeep)}万円（管理費・修繕・固定資産税の月割り）は家を持ったあとの維持費にあて、残りの${m1(R.m)}万円をローン返済にした場合です。頭金${fmt(RV.down)}万円・諸費用${RV.costRate}%・金利${RV.rate}%・${R.term}年で計算。
   <button type="button" class="btn small ghost" data-act="vsrb" data-price="${Math.round(R.price)}" style="margin-left:6px">この価格で比べる</button></p>
   <div class="cfwrap" style="margin-top:8px"><table class="cf"><tbody><tr class="hd"><th>家賃</th>${[0,0.5,1].map(di=>`<td>金利${(RV.rate+di).toFixed(2)}%</td>`).join('')}</tr>
    ${R.grid.map(g=>`<tr${g.rent===RV.rent?' class="tot"':''}><th>${m1(g.rent)}万円/月</th>${g.vals.map(v=>`<td>${fmt(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="vsrb"]');if(!b)return;const V=gtState(VSDEF);V.price=+b.dataset.price;V.example=false;gtSave(VSDEF);const el=document.getElementById('g_vs_price');if(el)el.value=V.price;gtBar(VSDEF);gtRender(VSDEF)});
const VSDEF={id:'vs',title:'賃貸vs持ち家 比べる診断',example:'35歳・家賃9万円と、3,500万円の戸建て',
  lead:'今の家賃と同じ負担でいくらの家が買えるかと、今の年齢から決めた年齢までに払う住居費の合計を、賃貸と購入で比べます。購入の場合は、最後に残る家の価値も差し引いて比べます。',
  base:()=>({age:35,end:85,rent:9,renew:1,rentUp:0.3,price:3500,down:300,costRate:7,rate:CFG.loanRates.hendo,term:35,type:'house',upkeep:2,ptax:12,remain:25}),
  groups:[
   {g:'比べる期間',f:[{id:'age',l:'今の年齢',u:'歳'},{id:'end',l:'比べる年齢',u:'歳'}]},
   {g:'賃貸',f:[
    {id:'rent',l:'家賃（管理費込み）',u:'万円/月'},
    {id:'renew',l:'更新料（2年ごと）',u:'か月分',st:.5},
    {id:'rentUp',l:'家賃の上がり方',u:'%/年',st:.1}]},
   {g:'購入',f:[
    {id:'type',l:'家の種類',type:'sel',o:[['house','戸建て'],['mansion','マンション']]},
    {id:'price',l:'物件価格',u:'万円'},
    {id:'down',l:'頭金',u:'万円'},
    {id:'costRate',l:'諸費用',u:'%',st:.5},
    {id:'rate',l:'金利',u:'%',st:.01},
    {id:'term',l:'返済期間',u:'年'},
    {id:'upkeep',l:'管理費・修繕積立金・修繕費',u:'万円/月',h:'マンションは管理費＋修繕積立金。戸建ては将来の修繕のための積立の目安（月1.5〜2.5万円）'},
    {id:'ptax',l:'固定資産税など',u:'万円/年',h:'買う前なら、不動産会社に「前年の固定資産税の額」を聞くとわかります（新築は、しばらく建物の税額が軽くなります）'},
    {id:'remain',l:'比べる年齢での家の価値',u:'%',h:'物件価格に対する割合。戸建ては土地の分、マンションは立地しだい'}]}
  ],
  calc(V){
    const a0=Math.round(n(V.age)),a1=Math.max(a0+1,Math.round(n(V.end)));
    const loan=Math.max(0,n(V.price)-n(V.down)), m=pmt(loan,V.rate,V.term);
    let cr=0,cb=n(V.down)+n(V.price)*n(V.costRate)/100;const pts=[];let cross=null;
    for(let a=a0;a<a1;a++){
      const t=a-a0;
      const r=n(V.rent)*12*Math.pow(1+n(V.rentUp)/100,t)+((t%2===1)?n(V.rent)*n(V.renew)*Math.pow(1+n(V.rentUp)/100,t):0);
      cr+=r;
      cb+=(t<n(V.term)?m*12:0)+n(V.upkeep)*12+n(V.ptax);
      pts.push({a:a+1,cr,cb});
      if(cross==null&&cb<cr) cross=a+1;
    }
    const value=n(V.price)*n(V.remain)/100;
    return{a0,a1,m,cr,cb,value,net:cb-value,pts,cross};
  },
  result(V,R){
    const W=680,H=240,L=58,Rr=14,T=14,B=30,N=R.pts.length;
    const mx=Math.max(R.cr,R.cb);const tk=niceTicks(0,mx,5),y1=tk[tk.length-1];
    const X=i=>L+i*(W-L-Rr)/Math.max(1,N-1),Y=v=>T+(y1-v)*(H-T-B)/(y1||1);
    let g='';tk.forEach(v=>{g+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-dasharray="2 3"/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${v.toLocaleString('ja-JP')}</text>`});
    R.pts.forEach((p,i)=>{if(p.a%10===0)g+=`<text x="${X(i)}" y="${H-10}" text-anchor="middle">${p.a}歳</text>`});
    g+=`<polyline points="${R.pts.map((p,i)=>X(i).toFixed(1)+','+Y(p.cr).toFixed(1)).join(' ')}" fill="none" stroke="var(--planB)" stroke-width="2.4" stroke-dasharray="6 4"/>`;
    g+=`<polyline points="${R.pts.map((p,i)=>X(i).toFixed(1)+','+Y(p.cb).toFixed(1)).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.4"/>`;
    g+=`<text x="${L+4}" y="${T-4}" text-anchor="start" style="font-size:10px">（万円）</text>`;
    const diff=R.cr-R.net;
    return `<h2>診断結果</h2><p class="unit">${R.a0}歳から${R.a1}歳までの住居費の合計です（単位：万円）。</p>
    <div class="panels">
     <section class="panel"><div class="ph"><span class="dot b"></span><span class="nm">賃貸</span></div><div class="kv">${kvRow('住居費の合計',man(R.cr))}${kvRow('最初の家賃',n(V.rent)+'<small>万円/月</small>')}</div></section>
     <section class="panel"><div class="ph"><span class="dot a"></span><span class="nm">購入（${V.type==='mansion'?'マンション':'戸建て'}）</span></div><div class="kv">${kvRow('住居費の合計',man(R.cb))}${kvRow(R.a1+'歳での家の価値',man(R.value))}${kvRow('価値を引いた実質の負担',man(R.net))}${kvRow('毎月のローン返済',(Math.round(R.m*10)/10).toLocaleString('ja-JP')+'<small>万円</small>')}</div></section>
    </div>
    ${vsRbHTML(V)}
    <section class="chartcard"><div class="legend"><b style="color:var(--ink);font-size:14px">住居費の合計の推移</b><span><span class="dot a"></span>購入</span><span><span class="dot b"></span>賃貸（点線）</span></div>${`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="住居費の合計の推移">${g}</svg>`}</section>
    <section class="advice"><h3>入力した条件で計算すると</h3><ul>
     <li>${R.a1}歳までの実質の負担は、${diff>=0?`購入のほうが約${fmt(diff)}万円少ない`:`賃貸のほうが約${fmt(-diff)}万円少ない`}計算です。</li>
     ${R.cross?`<li>払った住居費の合計は、${R.cross}歳ごろに購入が賃貸を下回ります。</li>`:'<li>比べた期間の中では、払った住居費の合計は購入のほうが多いままです。</li>'}
     <li>賃貸は住み替えやすく、修繕の負担がありません。購入はローン完済後の住居費が下がり、家が資産として残ります。老後に借りにくくなることも、賃貸を選ぶときに考えておきたい点です。</li></ul></section>${ctaHTML()}
    <p class="unit">頭金を運用した場合の利益、住宅ローン控除、家財・火災保険、賃貸の引越し費用は含めていません。家賃は毎年同じ割合で上がる前提です。</p>`;
  },
  dock:(V,R)=>{const d=R.cr-R.net;return[`住居費の合計は、${d>=0?'購入':'賃貸'}のほうが`,fmt(Math.abs(d))+' 万円少ない']},
  related:['loan','lifeplan']
};
const GDEF={loan:LOANDEF,akiya:AKIYADEF,vs:VSDEF};

