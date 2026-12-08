/* ---------- 毎月の予算の目安と、月末の答え合わせ（数値は content/rules.yml の yosan） ----------
   手取りから「毎月決まって出ていくお金（住居・学費・保険・先取り貯金）」を引いた残りを、
   国の家計調査の費目の割合で分けて、費目ごとの予算の目安を出す。全国の平均は、世帯の人数の差を平方根で調整して並べる。
   今月使った金額を入れると、予算との差（答え合わせ）も出す。 */
const YS=CFG.yosan;
const YSBASE=YS.cats.reduce((s,c)=>s+c[2],0);
const ysYen=v=>(Math.round(v/100)*100).toLocaleString('ja-JP');
function yosanCalc(V){
  const man=x=>Math.max(0,n(x))*10000;
  const take=man(V.tedori),house=man(V.house),edu=man(V.edu),ins=man(V.ins),save=man(V.save),toku=man(V.toku);
  const people=Math.max(1,(Math.round(n(V.adults))||0)+(Math.round(n(V.kids))||0));
  const fixed=house+edu+ins+save+toku, free=take-fixed;
  const scale=Math.sqrt(people/YS.persons);
  const rows=YS.cats.map(([id,label,amt,src])=>{
    const share=amt/YSBASE,budget=Math.max(0,free)*share,avg=amt*scale;
    const raw=V['a_'+id],has=raw!==''&&raw!=null&&!isNaN(parseFloat(raw)),actual=has?Math.max(0,n(raw))*10000:null;
    return {id,label,src,share,budget,avg,actual,diff:has?budget-actual:null};
  });
  const avgTotal=rows.reduce((s,r)=>s+r.avg,0);
  const done=rows.filter(r=>r.actual!=null),spent=done.reduce((s,r)=>s+r.actual,0),planned=done.reduce((s,r)=>s+r.budget,0);
  return {take,house,edu,ins,save,toku,fixed,free,people,scale,rows,avgTotal,done,spent,planned,
    houseRate:take?house/take*100:0,saveRate:take?save/take*100:0,
    remain:done.length===rows.length?free-spent:null};
}
const YOSANDEF={id:'yosan',title:'毎月の予算の目安と答え合わせ',example:'手取り35万円・大人2人と子ども1人・家賃9万円',
  lead:'月の手取りと家族の人数から、食費・光熱費・日用品など費目ごとの予算の目安を出します。国の家計調査の平均とも比べられます。月末に使った金額を入れると、予算との差と、来月どこを調整すればいいかがわかります。月ごとに記録すれば貯金の推移も見られ、マネーフォワード MEのCSVも読み込めます。',
  base:()=>({tedori:35,adults:2,kids:1,house:9,edu:1,ins:2,save:5,a_food:'',a_util:'',a_daily:'',a_cloth:'',a_med:'',a_trans:'',a_fun:'',a_other:''}),
  groups:[
   {g:'家族と手取り',f:[
    {id:'tedori',l:'月の手取り（世帯の合計）',u:'万円',st:0.1,h:'給料から税金・社会保険料を引いた、口座に入る金額です。ボーナスは入れずに考えます'},
    {id:'adults',l:'大人の人数',u:'人'},
    {id:'kids',l:'子どもの人数',u:'人'}]},
   {g:'毎月決まって出ていくお金',s:'先に取り分けるお金',f:[
    {id:'house',l:'住居費（家賃・住宅ローン・管理費）',u:'万円',st:0.1},
    {id:'edu',l:'学費・習い事・保育料',u:'万円',st:0.1},
    {id:'ins',l:'保険料（生命保険・医療保険など）',u:'万円',st:0.1,h:'給料から天引きの分は入れません'},
    {id:'save',l:'先取り貯金・積立（NISA・iDeCoなど）',u:'万円',st:0.1,h:'給料が入ったらすぐ別の口座に移す金額です'},
    {id:'toku',l:'特別費の積立（帰省・車検・固定資産税など）',u:'万円',st:0.1,keep:true,h:'「特別費カレンダー」で計算した毎月の積立額。なければ0'}]},
   {g:'今月使った金額（答え合わせ）',s:'月末に、わかる費目だけ入れてください',f:[
    ...YS.cats.map(([id,label])=>({id:'a_'+id,l:label,u:'万円',st:0.1,keep:true}))]}
  ],
  calc:V=>yosanCalc(V),
  result(V,R){
    if(R.free<=0) return `<h2>計算結果</h2><section class="advice"><h3>先に取り分けるお金だけで、手取りをこえています</h3><ul>
     <li>住居費・学費・保険料・先取り貯金の合計は<b>${ysYen(R.fixed)}円</b>、手取りは<b>${ysYen(R.take)}円</b>です。</li>
     <li>まずは先取り貯金の額を下げるか、保険料・住居費を見直せないか確かめましょう。</li></ul></section>`;
    const over=R.done.filter(r=>r.diff<0).sort((a,b)=>a.diff-b.diff);
    const tr=R.rows.map(r=>`<tr><th>${esc(r.label)}</th><td><b>${ysYen(r.budget)}</b></td><td>${ysYen(r.budget/4.3)}</td><td>${ysYen(r.avg)}</td>
      <td>${r.actual==null?'<span class="unit">—</span>':ysYen(r.actual)}</td><td>${r.diff==null?'<span class="unit">—</span>':`<b class="${r.diff<0?'neg':''}">${r.diff<0?'−':'＋'}${ysYen(Math.abs(r.diff))}</b>`}</td></tr>`).join('');
    const tot=`<tr class="hd"><th>合計</th><td><b>${ysYen(R.free)}</b></td><td>${ysYen(R.free/4.3)}</td><td>${ysYen(R.avgTotal)}</td><td>${R.done.length?ysYen(R.spent):'—'}</td><td>${R.done.length?`<b class="${R.planned-R.spent<0?'neg':''}">${R.planned-R.spent<0?'−':'＋'}${ysYen(Math.abs(R.planned-R.spent))}</b>`:'—'}</td></tr>`;
    const ratio=R.free/R.avgTotal;
    const tips=[];
    tips.push(`手取り<b>${ysYen(R.take)}円</b>から、先に取り分けるお金<b>${ysYen(R.fixed)}円</b>を引いた<b>${ysYen(R.free)}円</b>が、毎月やりくりに使える金額です。`);
    if(ratio<0.85) tips.push(`やりくりに使える金額は、同じ人数の家庭の全国平均（${ysYen(R.avgTotal)}円）より<b>${Math.round((1-ratio)*100)}%少なめ</b>です。食費だけで調整しようとせず、スマホ・保険・サブスクなど一度見直せば毎月効く費目から考えるのがおすすめです。`);
    else if(ratio>1.15) tips.push(`やりくりに使える金額は、同じ人数の家庭の全国平均（${ysYen(R.avgTotal)}円）より<b>${Math.round((ratio-1)*100)}%多め</b>です。余りそうな月は、先取り貯金や特別費の積立に回すと、お金が増えやすくなります。`);
    else tips.push(`やりくりに使える金額は、同じ人数の家庭の全国平均（${ysYen(R.avgTotal)}円）とほぼ同じです。`);
    if(R.houseRate>YS.houseWarn) tips.push(`住居費が手取りの<b>${Math.round(R.houseRate)}%</b>です。${YS.houseWarn}%をこえると、ほかの費目が苦しくなりやすい目安です。`);
    if(R.saveRate<YS.saveGood) tips.push(`先取り貯金は手取りの<b>${Math.round(R.saveRate)}%</b>です。${YS.saveGood}%くらいを目標に、少しずつ増やせると安心です。`);
    else tips.push(`先取り貯金は手取りの<b>${Math.round(R.saveRate)}%</b>。しっかり取り分けられています。`);
    if(!R.toku)tips.push('予算の中には、年に数回の出費（車検・帰省・誕生日・入学など）は入っていません。<a href="#tokubetsu">特別費カレンダー</a>で毎月の積立額を出して「特別費の積立」に入れると、急な出費で赤字になりにくくなります。');
    const check=R.done.length?`<section class="advice"><h3>今月の答え合わせ</h3><ul>
      <li>入れた${R.done.length}つの費目で、予算${ysYen(R.planned)}円に対して<b>${ysYen(R.spent)}円</b>使いました（${R.planned-R.spent<0?'<b class="neg">'+ysYen(R.spent-R.planned)+'円オーバー</b>':'<b>'+ysYen(R.planned-R.spent)+'円残り</b>'}）。</li>
      ${R.remain!=null?`<li>全部の費目を合わせると、今月は<b class="${R.remain<0?'neg':''}">${R.remain<0?ysYen(-R.remain)+'円の赤字':ysYen(R.remain)+'円が残る'}</b>計算です。${R.remain>0?'残った分は、特別費の積立や先取り貯金に回しましょう。':'来月は、オーバーした費目の予算を見直すか、先取り貯金の額を調整しましょう。'}</li>`:''}
      ${over.length?`<li>予算をこえたのは<b>${over.map(r=>esc(r.label)).join('・')}</b>です。1か月だけなら気にしすぎず、2〜3か月続くようなら、予算の配分を変えるか、使い方を見直しましょう。</li>`:'<li>入れた費目は、すべて予算の中に収まっています。</li>'}
      <li>毎月の結果を<a href="#lifeplan">ライフプラン診断</a>の「予算と実績」に入れると、95歳までの見通しと一緒に答え合わせできます。</li></ul></section>`:'';
    return `<h2>計算結果</h2><p class="unit">入力するたびに自動で更新されます（単位：円／月）。</p>
    <div class="panels"><section class="panel"><div class="ph"><span class="nm">毎月やりくりに使える金額</span></div><div class="kv">${kvRow('手取り − 先に取り分けるお金',ysYen(R.free)+'<small>円</small>')}${kvRow('1週間あたり',ysYen(R.free/4.3)+'<small>円</small>')}</div></section>
     <section class="panel"><div class="ph"><span class="nm">先に取り分けるお金</span></div><div class="kv">${kvRow('住居費',ysYen(R.house)+'<small>円</small>')}${kvRow('学費・習い事',ysYen(R.edu)+'<small>円</small>')}${kvRow('保険料',ysYen(R.ins)+'<small>円</small>')}${kvRow('先取り貯金',ysYen(R.save)+'<small>円</small>')}${R.toku?kvRow('特別費の積立',ysYen(R.toku)+'<small>円</small>'):''}</div></section></div>
    <section class="chartcard" style="margin-top:14px"><h3 style="font-size:16px;margin:0 0 8px">費目ごとの予算${R.done.length?'と使った額':''}（万円／月）</h3>
     ${vzHBars(R.rows.map(r=>({label:r.label,a:r.budget/10000,b:r.actual==null?null:r.actual/10000,c:r.avg/10000})),['今月の予算',R.done.length?'使った額':'','全国平均（同じ人数）'])}</section>
    <h3 style="margin-top:22px">費目ごとの予算の目安</h3>
    <div class="cfwrap"><table class="cf fit"><thead><tr><th>費目</th><th>今月の予算</th><th>1週間あたり</th><th>全国平均（${R.people}人の目安）</th><th>使った額</th><th>予算との差</th></tr></thead><tbody>${tr}${tot}</tbody></table></div>
    <section class="advice"><h3>入力した条件で計算すると</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></section>${check}
    ${ysHistHTML(V,R)}
    <div class="taxnote">費目の割合と全国平均は、${esc(YS.source)}をもとにしています（住居・教育を除く8費目）。全国平均は、平均の世帯人数（${YS.persons}人）との差を、人数の平方根で調整した目安です。家庭ごとの事情で大きく変わるので、最初の1〜2か月は目安として使い、実際の使い方に合わせて配分を変えてください。</div>`;
  },
  dock:(V,R)=>['やりくりに使える金額（月）',(R.free>0?ysYen(R.free):'0')+' 円',R.free<=0],
  related:['tokubetsu','minaoshi','lifeplan']
};
Object.assign(GDEF,{yosan:YOSANDEF});

/* ---------- 月ごとの記録・貯金の推移・マネーフォワード MEのCSV読み込み ---------- */
const YSHK='sainomado-yosan-hist-v1';
const ysHist=()=>{try{const a=JSON.parse(localStorage.getItem(YSHK)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
const ysHistSave=a=>{try{localStorage.setItem(YSHK,JSON.stringify(a.sort((x,y)=>x.ym<y.ym?-1:1).slice(-120)))}catch(e){}};
const ysYm=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const ysYmLabel=ym=>{const [y,m]=ym.split('-');return `${y}年${+m}月`};
function ysChart(h){
  const key=h.filter(r=>r.asset!=null).length>=2?'asset':'remain',pts=h.filter(r=>r[key]!=null);if(pts.length<2)return'';
  const W=640,H=180,P=36,vs=pts.map(r=>r[key]);let lo=Math.min(...vs),hi=Math.max(...vs);if(key==='remain'){lo=Math.min(0,lo);hi=Math.max(0,hi)}const pad=(hi-lo)*0.15||Math.max(1,Math.abs(hi)*0.05);lo-=pad;hi+=pad;const rg=hi-lo;
  const X=i=>P+i*(W-P*2)/(pts.length-1),Y=v=>H-24-(v-lo)/rg*(H-48);
  const line=pts.map((r,i)=>`${X(i).toFixed(1)},${Y(r[key]).toFixed(1)}`).join(' ');
  return `<figure style="margin:14px 0 4px"><figcaption class="unit" style="margin-bottom:4px">${key==='asset'?'貯金・資産の残高の推移（万円）':'毎月残ったお金の推移（万円）'}</figcaption>
   <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:680px;height:auto;display:block" role="img" aria-label="推移のグラフ">
   ${key==='remain'?`<line x1="${P}" x2="${W-P}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="currentColor" stroke-opacity=".2"/>`:''}
   <polyline points="${line}" fill="none" stroke="#2f7d5b" stroke-width="2.5" stroke-linejoin="round"/>
   ${pts.map((r,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(r[key]).toFixed(1)}" r="3.5" fill="#2f7d5b"/>`).join('')}
   ${pts.map((r,i)=>(i===0||i===pts.length-1||pts.length<=8)?`<text x="${X(i).toFixed(1)}" y="${H-6}" font-size="11" text-anchor="middle" fill="currentColor" opacity=".7">${+r.ym.split('-')[1]}月</text><text x="${X(i).toFixed(1)}" y="${(Y(r[key])-8).toFixed(1)}" font-size="11" text-anchor="middle" fill="currentColor">${Math.round(r[key]*10)/10}</text>`:'').join('')}
   </svg></figure>`;
}
function ysHistHTML(V,R){
  const h=ysHist(),m1=v=>v==null?'—':(Math.round(v*10)/10).toLocaleString('ja-JP');
  const rows=h.slice().reverse().map((r,i,a)=>{const prev=a[i+1],d=r.asset!=null&&prev&&prev.asset!=null?r.asset-prev.asset:null;
    return `<tr><th>${ysYmLabel(r.ym)}${r.csv?'<br><small class="unit">CSV</small>':''}</th><td>${m1(r.take)}</td><td>${m1(r.spent)}</td><td><b class="${r.remain<0?'neg':''}">${m1(r.remain)}</b></td><td>${m1(r.asset)}</td><td>${d==null?'—':`<span class="${d<0?'neg':''}">${d<0?'−':'＋'}${m1(Math.abs(d))}</span>`}</td><td><button class="btn ghost" style="padding:2px 10px;font-size:12px" data-ysact="del" data-ym="${r.ym}">消す</button></td></tr>`}).join('');
  const avg=h.length?h.reduce((s,r)=>s+(r.remain||0),0)/h.length:null;
  return `<section class="advice" id="yshist"><h3>月ごとの記録と貯金の推移</h3>
   <p class="unit" style="margin:0 0 10px">月末に、今月使った金額を入れてから記録すると、毎月残ったお金と貯金の増え方が一覧になります。記録はこの端末の中だけに保存されます。</p>
   <div class="fields" style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end">
    <label class="fld" style="min-width:150px"><span class="lab">記録する月</span><span class="inp"><select id="ys-ym">${ysYmOpts(V.ysYm||ysYm())}</select></span></label>
    <label class="fld" style="min-width:180px"><span class="lab">月末の貯金・資産の残高（任意）</span><span class="inp"><input type="number" inputmode="decimal" step="0.1" id="ys-asset" placeholder="例：350"><span class="u">万円</span></span></label>
    <button class="btn primary" data-ysact="rec">この月の結果を記録する</button></div>
   <p style="margin:12px 0 4px"><label class="btn ghost" style="cursor:pointer">マネーフォワード MEのCSVを読み込む<input type="file" id="ys-csv" accept=".csv,text/csv" hidden></label></p>
   <p class="unit" style="margin:0">家計簿アプリ「マネーフォワード ME」の入出金の一覧（CSV）を読み込むと、月ごとの費目の合計を自動で集計して記録し、いちばん新しい月の使った額を上の欄に入れます。ファイルはこの端末の中で読むだけで、どこにも送信されません。</p>
   <div id="ys-msg" class="unit" role="status" style="margin-top:6px"></div>
   ${h.length?ysChart(h)+`<div class="cfwrap"><table class="cf fit"><thead><tr><th>月</th><th>手取り</th><th>使った額</th><th>残ったお金</th><th>貯金・資産の残高</th><th>前の月との差</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
   <p style="margin:8px 0 0">記録した${h.length}か月の平均で、毎月<b class="${avg<0?'neg':''}">${m1(avg)}万円</b>残っています${avg>0?`（1年で約${m1(avg*12)}万円）`:''}。</p>`:''}
  </section>`;
}
/* 記録する：手取り−住居費−学費−保険料−使った額＝残ったお金（先取り貯金は残ったお金に含めない） */
function ysRecord(){
  const V=gtState(YOSANDEF),R=yosanCalc(V),ym=(document.getElementById('ys-ym')||{}).value||ysYm(),av=(document.getElementById('ys-asset')||{}).value;
  const old0=ysHist().find(r=>r.ym===ym);
  if(old0&&old0.csv&&V.ysYm&&ym!==V.ysYm){if(av===''||av==null||isNaN(parseFloat(av))){ysMsg(ysYmLabel(ym)+'はCSVで記録ずみです。貯金・資産の残高を入れると、残高だけ更新します。');return}
    ysHistSave(ysHist().map(r=>r.ym===ym?Object.assign(r,{asset:parseFloat(av)}):r));gtRender(YOSANDEF);ysMsg(ysYmLabel(ym)+'の貯金・資産の残高を更新しました。');return}
  if(!R.done.length){ysMsg('今月使った金額を、わかる費目だけでも入れてから記録してください。');return}
  const spent=R.spent/10000,fixed=(R.house+R.edu+R.ins)/10000,take=R.take/10000;
  const h=ysHist().filter(r=>r.ym!==ym),old=ysHist().find(r=>r.ym===ym);
  h.push({ym,take,fixed,spent,remain:take-fixed-spent,asset:av!==''&&av!=null&&!isNaN(parseFloat(av))?parseFloat(av):(old?old.asset:null),cats:Object.fromEntries(R.done.map(r=>[r.id,r.actual/10000]))});
  ysHistSave(h);gtRender(YOSANDEF);ysMsg(ysYmLabel(ym)+'の結果を記録しました。');
  try{track('yosan_record',{tool:'yosan'})}catch(e){}
}
function ysMsg(t){setTimeout(()=>{const el=document.getElementById('ys-msg');if(el)el.textContent=t},30)}
/* マネーフォワード MEの「入出金」CSV：計算対象,日付,内容,金額（円）,保有金融機関,大項目,中項目,メモ,振替,ID */
const YSMF={'食費':'food','水道・光熱費':'util','日用品':'daily','衣服・美容':'cloth','健康・医療':'med','交通費':'trans','自動車':'trans','通信費':'trans','趣味・娯楽':'fun','交際費':'other','特別な支出':'other','現金・カード':'other','その他':'other','未分類':'other','住宅':'house','教養・教育':'edu','保険':'ins','税・社会保障':'skip','収入':'income'};
function ysCsvRows(text){const rows=[];let row=[],cur='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}
    else if(c==='"')q=true;else if(c===','){row.push(cur);cur=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cur);rows.push(row);row=[];cur=''}else cur+=c}
  if(cur!==''||row.length){row.push(cur);rows.push(row)}return rows}
function ysParseMF(text){
  const rows=ysCsvRows(text.replace(/^\uFEFF/,'')),hd=rows[0]||[],ix=k=>hd.findIndex(h=>h.trim().replace(/"/g,'').startsWith(k));
  const iC=ix('計算対象'),iD=ix('日付'),iA=ix('金額'),iL=ix('大項目'),iT=ix('振替');
  if(iD<0||iA<0||iL<0)return null;
  const months={};
  rows.slice(1).forEach(r=>{if(r.length<=Math.max(iD,iA,iL))return;if(iC>=0&&String(r[iC]).trim()==='0')return;if(iT>=0&&String(r[iT]).trim()==='1')return;
    const d=String(r[iD]).trim().match(/^(\d{4})[\/\-](\d{1,2})/);if(!d)return;const ym=d[1]+'-'+d[2].padStart(2,'0');
    const amt=parseFloat(String(r[iA]).replace(/[,円\s]/g,''));if(isNaN(amt))return;
    const cat=YSMF[String(r[iL]).trim()]||(amt>0?'income':'other');const M=months[ym]||(months[ym]={income:0,cats:{},house:0,edu:0,ins:0,n:0});M.n++;
    if(cat==='income'||amt>0){if(amt>0)M.income+=amt;return}
    if(cat==='skip')return;const v=-amt;if(cat==='house'||cat==='edu'||cat==='ins')M[cat]+=v;else M.cats[cat]=(M.cats[cat]||0)+v});
  return months;
}
function ysImport(text){
  const M=ysParseMF(text);if(!M||!Object.keys(M).length){ysMsg('マネーフォワード MEの入出金のCSVとして読めませんでした。「入出金」の画面からダウンロードしたファイルか確かめてください。');return}
  const V=gtState(YOSANDEF),take0=Math.max(0,n(V.tedori)),h=ysHist(),yms=Object.keys(M).sort();
  yms.forEach(ym=>{const m=M[ym],man=v=>Math.round(v/1000)/10,spent=man(Object.values(m.cats).reduce((s,v)=>s+v,0));
    const take=m.income>0?man(m.income):take0,fixed=(m.house>0?man(m.house):n(V.house))+(m.edu>0?man(m.edu):n(V.edu))+(m.ins>0?man(m.ins):n(V.ins));
    const old=h.find(r=>r.ym===ym),i=h.indexOf(old);const rec={ym,take,fixed,spent,remain:take-fixed-spent,asset:old?old.asset:null,csv:true,cats:Object.fromEntries(Object.entries(m.cats).map(([k,v])=>[k,man(v)]))};
    if(i>=0)h[i]=rec;else h.push(rec)});
  ysHistSave(h);
  const last=M[yms[yms.length-1]];YS.cats.forEach(([id])=>{V['a_'+id]=last.cats[id]?Math.round(last.cats[id]/1000)/10:0;const el=document.getElementById('g_yosan_a_'+id);if(el)el.value=V['a_'+id]});
  V.example=false;V.ysYm=yms[yms.length-1];gtSave(YOSANDEF);gtBar(YOSANDEF);gtRender(YOSANDEF);
  ysMsg(`${yms.length}か月分（${ysYmLabel(yms[0])}〜${ysYmLabel(yms[yms.length-1])}）を記録し、${ysYmLabel(yms[yms.length-1])}の使った額を上の欄に入れました。振替と「計算対象外」の明細、税・社会保険料は除いています。`);
  try{track('yosan_csv',{tool:'yosan'})}catch(e){}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ysact]');if(!b)return;
  if(b.dataset.ysact==='rec')ysRecord();
  else if(b.dataset.ysact==='del'){ysHistSave(ysHist().filter(r=>r.ym!==b.dataset.ym));gtRender(YOSANDEF)}});
document.addEventListener('change',e=>{if(e.target.id!=='ys-csv'||!e.target.files||!e.target.files[0])return;const f=e.target.files[0];
  f.arrayBuffer().then(buf=>{let t=new TextDecoder('utf-8').decode(buf);if(!/日付/.test(t.slice(0,300))){try{t=new TextDecoder('shift_jis').decode(buf)}catch(err){}}ysImport(t)}).catch(()=>ysMsg('ファイルを読み込めませんでした。'));e.target.value=''});

/* 記録する月の選択肢（今月から2年前まで。Safariのパソコン版は月の入力欄に対応していないため選ぶ形に） */
function ysYmOpts(cur){const d=new Date();let y=d.getFullYear(),m=d.getMonth()+1;const out=[];
  for(let i=0;i<25;i++){const v=y+'-'+String(m).padStart(2,'0');out.push(v);m--;if(!m){m=12;y--}}
  if(cur&&!out.includes(cur))out.push(cur);
  return out.map(v=>`<option value="${v}"${v===cur?' selected':''}>${ysYmLabel(v)}</option>`).join('')}
