/* ---------- 売却・住み替えシミュレーター ---------- */
const SKEY='sainomado-sell-v2';
function sellBase(){return{price:3200,loan:1800,origin:'buy',buyYear:Y0-12,buyPrice:3800,bldPrice:1800,struct:'wood',tokurei:'3000',feeMode:'std',inhYear:Y0-1,built:'old',heirs:'2',inhTax:0,
  other:30,move:20,
  plan:'buy',newPrice:4200,newCostRate:7,cash:300,rate:CFG.loanRates.hendo,term:35,income:600,example:true}}
let SV=null;
try{const s=localStorage.getItem(SKEY);if(s)SV=JSON.parse(s)}catch(e){}
if(!SV||SV.price==null) SV=sellBase();
let svT=0;const saveSV=()=>{if(window.__shared)return;clearTimeout(svT);svT=setTimeout(()=>{try{localStorage.setItem(SKEY,JSON.stringify(SV))}catch(e){}},300)};

/* 構造ごとの非業務用の償却率（耐用年数×1.5年の旧定額法相当） */
const STRUCT={wood:['木造',0.031],light:['軽量鉄骨',0.025],steel:['鉄骨造',0.020],rc:['鉄筋コンクリート',0.015]};
const TK={'3000':'3,000万円特別控除（＋所有10年超なら軽減税率）',kaikae:'特定のマイホーム買い替え特例',akiya:'相続した空き家の3,000万円特例',kasan:'相続税の取得費加算の特例',none:'特例を使わない'};
const TKMODES=V=>V.origin==='inherit'?['akiya','kasan','3000','none']:['3000','kaikae','none'];
function brokerFee(p,mode){ // 上限額・税込（10%）
  if(p<=0) return 0;
  if(mode==='low'&&p<=CFG.fee.lowMax) return CFG.fee.lowCap;
  let f=p>400?p*0.03+6:p>200?p*0.04+2:p*0.05;
  return f*(1+CFG.fee.tax);
}
function stampTax(p){ // 売買契約書の印紙税（軽減税率）単位：万円
  for(const [lim,v] of CFG.stamp){if(p<=lim)return v}
  return 0;
}
/* 税額の計算例（mode：'3000' / 'kaikae' / 'none'） */
function taxCalc(V,c,mode){
  const o={mode,ded:0,taxable:0,tax:0,rateLabel:'',deferred:0,kaikaeIncome:0,kaikaeExp:0,ok:true,why:''};
  const longRate=CFG.tax.long, shortRate=CFG.tax.short;
  if(mode==='kaikae'){
    if(V.plan!=='buy'){o.ok=false;o.why='住み替え先を買う場合だけ計算できます';}
    else if(c.years<=10){o.ok=false;o.why='所有期間が10年を超えている必要があります';}
    else if(c.p>10000){o.ok=false;o.why='売却価格が1億円以下である必要があります';}
    if(!o.ok){mode='none';o.mode='none';}
    else{
      const buy=n(V.newPrice);
      if(c.gain<=0){return o}
      if(buy>=c.p){o.deferred=c.gain;return o}
      o.kaikaeIncome=c.p-buy;
      o.kaikaeExp=(c.acq+c.costs)*o.kaikaeIncome/c.p;
      o.taxable=Math.max(0,o.kaikaeIncome-o.kaikaeExp);
      o.deferred=Math.max(0,c.gain-o.taxable);
      o.tax=o.taxable*longRate;o.rateLabel='長期譲渡';
      return o;
    }
  }
  const inh=V.origin==='inherit',sy=Y0,iy=Math.round(n(V.inhYear));
  if(mode==='akiya'||mode==='kasan'){
    if(!inh){o.ok=false;o.why='相続した家を売る場合だけ計算できます'}
    else if(mode==='akiya'){
      if(V.built!=='old'){o.ok=false;o.why='昭和56年（1981年）5月31日以前に建てられた家が対象です'}
      else if(c.p>10000){o.ok=false;o.why='売却価格が1億円以下である必要があります'}
      else if(iy&&sy>iy+3){o.ok=false;o.why='相続から3年後の12月31日までに売る必要があります'}
      else if(sy>+String(CFG.akiyaUntil).slice(0,4)){o.ok=false;o.why=jd(CFG.akiyaUntil)+'までの売却が対象です'}
    }else{
      if(!(n(V.inhTax)>0)){o.ok=false;o.why='この家の分の相続税を払った場合だけ使えます'}
      else if(iy&&sy-iy>3){o.ok=false;o.why='相続から3年10か月以内に売る必要があります'}
    }
    if(!o.ok){mode='none';o.mode='none'}
    else if(mode==='akiya'){o.ded=V.heirs==='3'?CFG.akiyaDed[1]:CFG.akiyaDed[0]}
    else{o.kasan=Math.min(n(V.inhTax),Math.max(0,c.gain))}
  }
  if(mode==='3000') o.ded=CFG.tax.ded;
  if(o.kasan){o.taxable=Math.max(0,c.gain-o.kasan);if(o.taxable>0){if(c.years>5){o.tax=o.taxable*longRate;o.rateLabel='長期譲渡'}else{o.tax=o.taxable*shortRate;o.rateLabel='短期譲渡'}}return o}
  o.taxable=Math.max(0,c.gain-o.ded);
  if(o.taxable>0){
    if(mode==='3000'&&c.years>10){const a=Math.min(o.taxable,CFG.tax.reducedCap);o.tax=a*CFG.tax.reduced+(o.taxable-a)*longRate;o.rateLabel='軽減税率'}
    else if(c.years>5){o.tax=o.taxable*longRate;o.rateLabel='長期譲渡'}
    else{o.tax=o.taxable*shortRate;o.rateLabel='短期譲渡'}
  }
  return o;
}
function sellCalc(V,priceOverride){
  const p=priceOverride!=null?priceOverride:n(V.price);
  const years=Math.max(0,Y0-Math.round(n(V.buyYear))); // 売った年の1月1日時点の所有期間の目安
  const st=STRUCT[V.struct]||STRUCT.wood;
  const bld=Math.min(n(V.bldPrice),n(V.buyPrice));
  const dep=Math.min(bld*0.9*st[1]*years,bld*0.95);
  let acq=n(V.buyPrice)-dep;
  const est=p*0.05; const usedEst=acq<est; if(usedEst) acq=est;
  const fee=brokerFee(p,V.feeMode), stamp=stampTax(p), release=n(V.loan)>0?2:0;
  const costs=fee+stamp+n(V.other);
  const gain=p-acq-costs;
  const c={p,years,dep,acq,usedEst,fee,stamp,release,other:n(V.other),move:n(V.move),costs,gain};
  c.t=taxCalc(V,c,V.tokurei||'3000');
  c.tax=c.t.tax;
  c.net=p-costs-release-c.tax-n(V.loan)-n(V.move);
  return c;
}
function pmt(P,ratePct,years){const i=n(ratePct)/100/12,N=Math.max(1,n(years)*12);if(P<=0)return 0;return i>0?P*i/(1-Math.pow(1+i,-N)):P/N}
function pv(M,ratePct,years){const i=n(ratePct)/100/12,N=Math.max(1,n(years)*12);if(M<=0)return 0;return i>0?M*(1-Math.pow(1+i,-N))/i:M*N}
function breakEven(V){ // 手取りがゼロになる売却価格
  let lo=0,hi=Math.max(n(V.loan)*2+2000,10000);
  for(let k=0;k<60;k++){const m=(lo+hi)/2;if(sellCalc(V,m).net<0)lo=m;else hi=m}
  return hi;
}
function moveCalc(V,s){
  if(V.plan!=='buy') return null;
  const need=n(V.newPrice)*(1+n(V.newCostRate)/100);
  const own=Math.max(0,s.net)+n(V.cash);
  const shortfall=s.net<0?-s.net:0;
  const borrow=Math.max(0,need-own)+shortfall;
  const m=pmt(borrow,V.rate,V.term);
  const ratio=n(V.income)>0?m*12/n(V.income)*100:0;
  return{need,own,shortfall,borrow,m,ratio,st:ratio<=25?['good','返済負担率25%以下']:ratio<=35?['warn','返済負担率25〜35%']:['bad','返済負担率35%超']};
}
const SF=[
 {g:'今の家',f:[
  {id:'price',l:'売れそうな価格',u:'万円',h:'査定額や近くの売り出し価格が目安。サイのまどの「売却相場の目安」で、近くで実際に売れた価格も調べられます'},
  {id:'loan',l:'住宅ローンの残り',u:'万円',h:'返済予定表か、毎年10〜11月ごろ金融機関から届く「住宅ローン残高証明書」で確認できます。金融機関のアプリでも見られます。なければ0'},
  {id:'feeMode',l:'仲介手数料の計算',type:'sel',o:[['std','通常の上限で計算'],['low','800万円以下の特例で計算（上限33万円）']],h:'800万円以下の家は、事前に説明・合意があれば上限が33万円（税込）になる特例があります',show:V=>n(V.price)<=CFG.fee.lowMax},
 ]},
 {g:'手に入れたときのこと',closed:1,s:'税金の計算例に使います。相続した家もここで（開いて入力）',f:[
  {id:'origin',l:'この家は',type:'sel',o:[['buy','自分で買った'],['inherit','相続した（親などから）']],h:'相続した家は、亡くなった方が買ったときの価格と時期を引き継いで計算します'},
  {id:'inhYear',l:'相続した年（亡くなった年）',u:'年',show:V=>V.origin==='inherit'},
  {id:'buyYear',l:V=>V.origin==='inherit'?'亡くなった方が買った年':'買った年',u:'年',h:V=>V.origin==='inherit'?'所有期間は、亡くなった方が買ったときから数えます（5年を超えると長期の税率）。わからなければ相続した年でも計算できます':''},
  {id:'buyPrice',l:V=>V.origin==='inherit'?'亡くなった方が買った価格（土地＋建物）':'買った価格（土地＋建物）',u:'万円',hi:'亡くなった方の売買契約書で確認します。見つからなければ0のままで、売却価格の5%（概算取得費）で計算します',h:'売買契約書で確認できます（土地を買って建てた場合は、土地の契約書と工事の請負契約書の合計）。買ったときの仲介手数料や登記の費用も、ここに足せます。わからなければ0（売った価格の5%で計算します）'},
  {id:'bldPrice',l:'うち建物の価格',u:'万円',h:'契約書に建物の金額があればその額。消費税額だけ書いてあれば「消費税額÷当時の税率」が建物の価格の目安です（不動産会社から買った場合。2014年3月までは5%、2019年9月までは8%、その後は10%）。内訳がなければ、戸建ては半分、マンションは6割ほどが目安'},
  {id:'struct',l:'建物の構造',type:'sel',o:Object.entries(STRUCT).map(([k,v])=>[k,v[0]])},
  {id:'built',l:'家を建てた時期',type:'sel',o:[['old','1981年（昭和56年）5月31日以前'],['new','それより後']],h:'空き家の3,000万円特例は、1981年5月31日以前に建てられた家が対象です',show:V=>V.origin==='inherit'},
  {id:'heirs',l:'この家を相続した人の数',type:'sel',o:[['2','2人以下'],['3','3人以上']],h:'空き家の特例は、3人以上で相続した場合（2024年以降の売却）は1人あたり2,000万円になります',show:V=>V.origin==='inherit'},
  {id:'inhTax',l:'この家の分の相続税',u:'万円',h:'相続税を払った場合の目安は「相続税額 × この家の評価額 ÷ 遺産全体の課税価格」。払っていなければ0',show:V=>V.origin==='inherit'},
  {id:'tokurei',l:'計算に使う特例',type:'sel',o:Object.entries(TK),h:'使えるかどうかは要件によります。下の「特例の主な要件」で確認してください'},
 ]},
 {g:'売るときにかかるお金',s:'仲介手数料・印紙代・抵当権の抹消費用は自動で計算します',f:[
  {id:'other',l:'その他の費用',u:'万円',h:'測量・解体・片付け・リフォームなど'},
  {id:'move',l:'引越し・仮住まい',u:'万円'},
 ]},
 {g:'住み替え先',f:[
  {id:'plan',l:'売ったあと',type:'sel',o:[['buy','家を買い替える'],['none','買い替えない（賃貸・実家など）']]},
  {id:'newPrice',l:'次の家の価格',u:'万円',show:V=>V.plan==='buy'},
  {id:'newCostRate',l:'次の家の諸費用',u:'%',st:.5,h:'新築マンションで3〜5%、中古や戸建てで6〜9%が目安',show:V=>V.plan==='buy'},
  {id:'cash',l:'預貯金から出す額',u:'万円',show:V=>V.plan==='buy'},
  {id:'rate',l:'新しいローンの金利',u:'%',st:.01,show:V=>V.plan==='buy'},
  {id:'term',l:'返済期間',u:'年',show:V=>V.plan==='buy'},
  {id:'income',l:'世帯の年収（額面）',u:'万円',show:V=>V.plan==='buy'},
 ]}
];
const SALL=SF.flatMap(g=>g.f);
function sField(f){
  const v=SV[f.id],hh=sHint(f),hint=`<span class="hint"${hh?'':' hidden'}>${esc(hh)}</span>`,sr=SV.src&&SV.src[f.id],fc=sr?' from':'';
  if(f.type==='sel') return `<label class="fld${fc}" data-sf="${f.id}"><span class="lab"><span class="lt">${esc(sLab(f))}</span>${fromTag(sr)}</span><select id="s_${f.id}" data-sk="${f.id}">${f.o.map(o=>`<option value="${o[0]}"${v===o[0]?' selected':''}>${esc(o[1])}</option>`).join('')}</select>${hint}</label>`;
  return `<label class="fld${fc}" data-sf="${f.id}"><span class="lab"><span class="lt">${esc(sLab(f))}</span>${fromTag(sr)}</span><span class="inp"><input id="s_${f.id}" data-sk="${f.id}" type="number" inputmode="decimal" step="${f.st||1}" value="${esc(v)}"><span class="u">${f.u}</span></span>${hint}</label>`;
}
function sLab(f){return typeof f.l==='function'?f.l(SV):f.l}
function sHint(f){if(f.hi&&SV.origin==='inherit')return f.hi;return typeof f.h==='function'?f.h(SV):(f.h||'')}
function sVis(){SALL.forEach(f=>{const el=document.querySelector(`[data-sf="${f.id}"]`);if(!el)return;if(f.show)el.hidden=!f.show(SV);
  const lt=el.querySelector('.lt');if(lt)lt.textContent=sLab(f);const h=el.querySelector('.hint');if(h){const t=sHint(f);h.textContent=t;h.hidden=!t}})}
const TAXNOTE='<div class="taxnote">税金はすべて一般的な計算方法による<b>計算例</b>です。特例が使えるかどうかの判断や実際の税額は、税理士または税務署にご確認ください。当サイトでは個別の税務相談にはお答えしていません。</div>';
function vSell(v){
  v.innerHTML=`<div class="wrap"><div class="crumb"><a href="#home">サイのまど</a> › 売却・住み替えシミュレーター</div>
  <div class="thead"><h1>売却・住み替えシミュレーター</h1><p>今の家を売ったら、手元にいくら残るか。ローンを返し切れるか。次の家を買うなら、いくら借りることになるか。売る前に確かめておきたい数字の目安をまとめて出します。</p>
   <div class="safe">✓ 入力内容はこの端末の中だけに保存され、どこにも送信されません</div>
   ${stateBar('sv','',SV,'築12年の木造戸建て・ローン残り1,800万円',sEmpty())}</div>
  <div class="formgrid">${SF.map(g=>`<details class="grp"${g.closed?'':' open'}><summary>${g.g}${g.s?`<small>${g.s}</small>`:''}</summary><div class="body"><div class="fields">${g.f.map(sField).join('')}</div></div></details>`).join('')}</div>
  <section class="result" id="sresult"></section></div>`;
  sVis(); sRender(); sDock();
}
function sChart(V,s){
  const W=680,H=230,L=58,R=14,T=16,B=30;
  const p0=Math.max(100,s.p*0.6),p1=s.p*1.3,N=40,pts=[];
  for(let i=0;i<=N;i++){const p=p0+(p1-p0)*i/N;pts.push([p,sellCalc(V,p).net])}
  let lo=Math.min(0,...pts.map(x=>x[1])),hi=Math.max(0,...pts.map(x=>x[1]));
  const tk=niceTicks(lo,hi,4),y0=tk[0],y1=tk[tk.length-1];
  const X=p=>L+(p-p0)/(p1-p0)*(W-L-R),Y=v=>T+(y1-v)*(H-T-B)/((y1-y0)||1);
  let g='';
  tk.forEach(v=>{g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-width="${v===0?1.6:1}"${v===0?'':' stroke-dasharray="2 3"'}/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${v<0?'▲':''}${Math.abs(v).toLocaleString('ja-JP')}</text>`});
  const xt=niceTicks(p0,p1,5).filter(v=>v>=p0&&v<=p1);
  xt.forEach(v=>{g+=`<text x="${X(v)}" y="${H-10}" text-anchor="middle">${v.toLocaleString('ja-JP')}</text>`});
  if(y0<0) g+=`<rect x="${L}" y="${Y(0)}" width="${W-L-R}" height="${Y(y0)-Y(0)}" fill="var(--bad)" fill-opacity=".06"/>`;
  g+=`<polyline points="${pts.map(x=>X(x[0]).toFixed(1)+','+Y(x[1]).toFixed(1)).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.4"/>`;
  const be=breakEven(V);
  if(be>p0&&be<p1) g+=`<line x1="${X(be)}" x2="${X(be)}" y1="${T}" y2="${H-B}" stroke="var(--coin)" stroke-dasharray="4 3"/><text x="${X(be)+4}" y="${T+10}" style="fill:var(--coin)">完済ライン ${Math.round(be).toLocaleString('ja-JP')}</text>`;
  g+=`<circle cx="${X(s.p)}" cy="${Y(s.net)}" r="5" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.6"/>`;
  g+=`<text x="${L+4}" y="${T-4}" text-anchor="start" style="font-size:10px">（万円）</text><text x="${W-R}" y="${H-B-6}" text-anchor="end" style="font-size:10px">売却価格（万円）→</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="売却価格と手取り額の関係">${g}</svg>`;
}
const sEmpty=()=>SALL.filter(f=>f.type!=='sel'&&!/%/.test(f.u||'')&&f.id!=='term'&&(!f.show||f.show(SV))).every(f=>SV[f.id]===''||SV[f.id]==null);
function sRender(){
  const box=document.getElementById('sresult'); if(!box) return;
  if(sEmpty()){box.innerHTML=`<div class="rempty"><b>数字を入れると、ここに結果が出ます</b><span class="unit">まずは「売れそうな価格」と「ローンの残り」から入れてください。</span></div>`;return}
  const s=sellCalc(SV), mv=moveCalc(SV,s), be=breakEven(SV), t=s.t;
  const st=s.net>=0?['good','ローンを返し切れる']:['bad','ローンが残る'];
  const row=(l,v,cls='')=>`<tr class="${cls}"><th>${l}</th><td class="${v<-0.5?'neg':''}">${fmt(v)}</td></tr>`;
  const alt=TKMODES(SV).map(m=>{const x=taxCalc(SV,s,m);return{m,x}});
  let taxRows='';
  if(t.mode==='kaikae'&&t.ok){
    taxRows=SV.plan==='buy'&&n(SV.newPrice)>=s.p
      ?row('税金の計算例（買い替え特例・課税の繰延べ）',-t.tax)+row('繰り延べられる利益',t.deferred)
      :row('課税される収入（売却価格−次の家の価格）',t.kaikaeIncome)+row('対応する取得費・費用',-t.kaikaeExp)+row('課税される利益',t.taxable)+row('税金の計算例（'+t.rateLabel+'）',-t.tax)+row('繰り延べられる利益',t.deferred);
  }else{
    taxRows=(t.kasan?row('相続税の取得費加算',-t.kasan):row((t.mode==='akiya'?'相続した空き家の特例（'+fmt(t.ded)+'万円）':'3,000万円特別控除'),-Math.min(t.ded,Math.max(0,s.gain))))+row('課税される利益',t.taxable)+row('税金の計算例'+(t.rateLabel?'（'+t.rateLabel+'）':''),-t.tax);
  }
  box.innerHTML=`<div class="rhead"><h2>シミュレーション結果</h2><div class="exportbar">${resSaveBtn()}${shareBtn()}</div></div><p class="unit">入力するたびに自動で更新されます（単位：万円）。</p>
  <div class="panels">
   <section class="panel"><div class="ph"><span class="nm">売ったあとの手取り</span><span class="chip ${st[0]}">${st[1]}</span></div>
    <div class="kv"><span>手元に残るお金</span><b class="${s.net<0?'neg':''}">${fmt(s.net)}<small>万円</small></b>
    <span>ローンを返し切れる価格</span><b>${fmt(be)}<small>万円以上</small></b>
    <span>税金の計算例</span><b>${fmt(s.tax)}<small>万円</small></b></div></section>
   ${mv?`<section class="panel"><div class="ph"><span class="nm">住み替え後のローン</span><span class="chip ${mv.st[0]}">${mv.st[1]}</span></div>
    <div class="kv"><span>新しく借りる額</span><b>${fmt(mv.borrow)}<small>万円</small></b>
    <span>毎月の返済</span><b>${(Math.round(mv.m*10)/10).toLocaleString('ja-JP')}<small>万円</small></b>
    <span>返済負担率（年収に対する割合）</span><b class="${mv.ratio>35?'neg':''}">${mv.ratio.toFixed(1)}<small>%</small></b></div></section>`:''}
  </div>
  ${TAXNOTE}${expNote('stampUntil','印紙税の軽減措置')}${t.mode==='kaikae'?expNote('kaikaeUntil','買い替え特例'):''}
  <section class="chartcard"><div class="legend"><b style="color:var(--ink);font-size:14px">売却価格ごとの手取り</b><span><span class="dot a"></span>手取り額</span><span><span class="dot" style="background:var(--coin)"></span>ローンを返し切れる価格</span></div>
   ${sChart(SV,s)}<div class="unit">○が今の入力（${fmt(s.p)}万円）です。値下げしたときに、手取りがどれだけ減るかの目安になります。</div></section>
  <section class="advice"><h3>入力した条件で計算すると</h3><ul>${sAdvice(s,mv,be).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>
  ${bridgeHTML('この売却のあとの家計を確かめる',`売ったあとの手取り（約${fmt(s.net)}万円）${SV.plan==='buy'?'と、次の家の購入':''}を、ライフプラン診断に入れて、今のままの場合と95歳まで比べられます。`,'sell2lp')}${ctaHTML()}
  <div class="cfhead"><h3>計算の内訳</h3></div>
  <div class="cfwrap"><table class="cf"><tbody>
   ${row('売却価格',s.p,'tot')}
   <tr class="sec"><th>売るときの費用</th><td></td></tr>
   ${row('仲介手数料（上限・税込）'+(SV.feeMode==='low'&&s.p<=CFG.fee.lowMax?'※800万円以下の特例':''),-s.fee)}${row('売買契約書の印紙代',-s.stamp)}${row('抵当権の抹消費用',-s.release)}${row('その他の費用',-s.other)}
   <tr class="sec"><th>税金（計算例）</th><td></td></tr>
   ${row('取得費'+(s.usedEst?'（売却価格の5%）':'（建物は減価償却後）'),s.acq)}${row('譲渡所得（利益）',s.gain)}
   ${taxRows}
   <tr class="sec"><th>そのほか</th><td></td></tr>
   ${row('住宅ローンの返済',-n(SV.loan))}${row('引越し・仮住まい',-s.move)}
   ${row('手元に残るお金',s.net,'bal')}
   ${mv?`<tr class="sec"><th>住み替え</th><td></td></tr>${row('次の家の価格＋諸費用',mv.need)}${row('売却の手取り＋預貯金',mv.own)}${mv.shortfall?row('返し切れないローン',mv.shortfall):''}${row('新しく借りる額',mv.borrow,'bal')}`:''}
  </tbody></table></div>
  <div class="cfhead"><h3>特例ごとの税金の計算例</h3></div>
  <div class="cfwrap"><table class="cf"><tbody><tr class="hd"><th>計算に使う特例</th><td>税金の計算例</td><td>繰り延べ</td></tr>
   ${alt.map(a=>`<tr${a.m===t.mode?' class="tot"':''}><th>${esc(TK[a.m])}</th><td>${a.x.ok?fmt(a.x.tax):'—'}</td><td>${a.x.ok&&a.x.deferred?fmt(a.x.deferred):(a.x.ok?'—':esc(a.x.why))}</td></tr>`).join('')}
  </tbody></table></div>
  <details class="grp" style="margin-top:14px"><summary>特例の主な要件<small>国税庁の資料をもとにした一般的な説明です</small></summary><div class="body reqs">
   <p><b>3,000万円特別控除</b>：住んでいる家、または住まなくなってから3年後の12月31日までに売る家が対象。親子・夫婦など特別な関係の人への売却は対象外。売った年の前年・前々年にこの控除や買い替え特例などを使っていないこと。</p>
   <p><b>相続した空き家の3,000万円特例</b>：亡くなった方が一人で住んでいた家（1981年5月31日以前の建築・マンションは対象外）と土地を相続し、${jd(CFG.akiyaUntil)}までに、相続から3年後の12月31日までに売る場合が対象。売却価格1億円以下。家を耐震リフォームするか、取り壊して売る必要があります（売った翌年2月15日までに行えば買主が行っても可）。相続した人が3人以上なら1人2,000万円。市区町村の「被相続人居住用家屋等確認書」が必要です。</p>
   <p><b>相続税の取得費加算</b>：相続税を払った人が、相続から3年10か月以内（相続税の申告期限から3年以内）に売る場合、その家にかかった相続税を取得費に足せます。空き家の3,000万円特例とはどちらか一方だけです。</p>
   <p><b>相続した家を自分が住んでから売る場合</b>：自分が住んでいた家なら、ふつうの3,000万円特別控除が使えます（所有期間は亡くなった方が買ったときから数えます）。</p>
   <p><b>軽減税率の特例</b>：3,000万円控除のあと、売った年の1月1日時点で家と土地の所有期間がともに10年を超えている場合、課税される利益のうち6,000万円までの部分の税率が下がります。</p>
   <p><b>特定のマイホーム買い替え特例</b>：${jd(CFG.kaikaeUntil)}までの売却が対象。居住期間10年以上、所有期間10年超、売却価格1億円以下。買い替え先は売った年の前年から翌年までに取得し、床面積50㎡以上・土地500㎡以下などの要件があります。新築は省エネ基準、中古は築25年以内または耐震基準の要件があります。税金がなくなるのではなく、次の家を売るときまで繰り延べる仕組みです。3,000万円控除・軽減税率とは一緒に使えません。</p>
   <p><b>仲介手数料の800万円以下の特例</b>：売買価格が800万円以下の家・土地は、通常の上限を超えて30万円（税込33万円）まで受け取れる特例です。仲介を頼む前に、不動産会社から説明を受けて合意することが前提です。</p>
  </div></details>
  <p class="unit">目安の計算です。仲介手数料は法定の上限額、印紙税は${jd(CFG.stampUntil)}までの軽減税率で計算しています。所有期間は売った年の1月1日時点で判定するため、「売る年−買った年」を目安にしています。住民税・復興特別所得税を含む税率で計算しています。</p>
  ${pageShareHTML('tool')}<div class="sect" style="padding-bottom:0"><h3 style="font-size:16px;margin-bottom:10px">あわせて使いたいツール</h3><div class="tools">
   ${['lifeplan','loan'].map(id=>toolCard(TOOLS.find(t=>t.href==='#'+id))).join('')}</div></div>`;
}
function sAdvice(s,mv,be){
  const out=[], t=s.t;
  if(s.net<0) out.push(`この価格で売ると、約${fmt(-s.net)}万円のローンが残る計算です（オーバーローン）。差額を預貯金で埋めるか、残りを新しいローンにまとめる「住み替えローン」という方法があります。`);
  else out.push(`ローンを返して、手元に約${fmt(s.net)}万円残る計算です。価格を${fmt(s.p-be)}万円下げても、ローンは返し切れる計算になります。`);
  if(SV.origin==='inherit') out.push(`相続した家は、亡くなった方が買ったときの価格と時期を引き継いで計算しています（所有期間は約${s.years}年${s.years>5?'で長期の税率':'で短期の税率'}）。${s.usedEst?'買った価格がわからない・小さい場合は、売却価格の5%（概算取得費）で計算しています。':''}`);
  if(!t.ok) out.push(`「${TK[SV.tokurei]||''}」は、入力した条件では計算の対象外です（${t.why}）。表の計算例は特例を使わない場合の数字です。`);
  if(SV.origin==='inherit'){const ak=taxCalc(SV,s,'akiya'),ks=taxCalc(SV,s,'kasan');if(ak.ok&&ks.ok&&s.gain>0)out.push(`空き家の特例（税金の計算例 約${fmt(ak.tax)}万円）と、相続税の取得費加算（約${fmt(ks.tax)}万円）は、どちらか一方しか使えません。下の表で比べてください。`)}
  if(s.gain<=0) out.push('入力した条件では売却益が出ないため、税金はかからない計算です。');
  else if(s.tax>0) out.push(`「${TK[t.mode]}」で計算すると、税金は約${fmt(s.tax)}万円です。売却益の税金は、売った翌年の確定申告で納めます。`);
  else if(t.mode==='kaikae') out.push(`買い替え特例で計算すると、今回の税金は0円で、約${fmt(t.deferred)}万円の利益が次の家を売るときまで繰り延べられる計算です。`);
  else out.push('3,000万円特別控除で計算すると、税金は0円です。特例を使うには、売った翌年の確定申告が必要です。');
  if(mv){
    if(mv.ratio>35) out.push(`返済負担率は${mv.ratio.toFixed(0)}%です。一般に、金融機関の審査では35%前後が上限の目安とされています。次の家の予算や、預貯金から出す額を変えて試してみてください。`);
    else if(mv.ratio>25) out.push(`返済負担率は${mv.ratio.toFixed(0)}%です。一般に25%以下だと無理のない返済といわれます。教育費や老後の資金とあわせて、ライフプラン診断でも確かめられます。`);
    out.push('住み替えは「売り先行」だと資金計画が確定しやすく、「買い先行」だと次の家をじっくり選べます。どちらにするかで、仮住まいやつなぎ融資の費用が変わります。');
  }
  return out;
}
function sDock(){
  const d=document.getElementById('dockin');if(!d)return;if(sEmpty()){d.innerHTML=`<div class="v"><span>まだ入力がありません</span></div>`;return}const s=sellCalc(SV);
  d.innerHTML=`<div class="v"><span>手元に残るお金<b class="${s.net<0?'neg':''}">${fmt(s.net)} 万円</b></span><span>判定<b style="font-size:13px;margin-top:3px"><span class="chip ${s.net>=0?'good':'bad'}">${s.net>=0?'ローン完済OK':'ローンが残る'}</span></b></span></div><button class="btn primary" data-act="tosresult">結果を見る</button>`;
}
let sT=0;
function svBar(){const el=document.getElementById('instate');if(el)el.outerHTML=stateBar('sv','',SV,'築12年の木造戸建て・ローン残り1,800万円',sEmpty())}
/* 「すべてクリア」：金額・年の欄を空にする（割合・選ぶ欄は目安のまま） */
function sellBlank(){const V=Object.assign(sellBase(),{example:false});SALL.forEach(f=>{if(f.type!=='sel'&&!/%/.test(f.u||'')&&f.id!=='term')V[f.id]=''});return V}
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset.sk)return;const k=t.dataset.sk,wasEx=SV.example;if(SV.src&&SV.src[k]){delete SV.src[k];const fl=t.closest('.fld');if(fl){fl.classList.remove('from');const g=fl.querySelector('.fromtag');if(g)g.remove()}if(!Object.keys(SV.src).length){SV.fromTool='';SV.exRest=false}}else if(SV.fromTool&&!SV.src){SV.fromTool=''}const f=SALL.find(x=>x.id===k);SV[k]=f&&f.type==='sel'?t.value:(t.value===''?'':parseFloat(t.value));SV.example=false;svBar();sVis();saveSV();sDock();clearTimeout(sT);sT=setTimeout(sRender,250)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="tosresult"]');if(b)document.getElementById('sresult').scrollIntoView({behavior:'smooth'})});

