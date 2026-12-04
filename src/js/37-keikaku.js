/* ---------- 事業計画（5年）（keikaku）：単位は万円。銀行に見せられる形の数字計画 ---------- */
const kkM=v=>(Math.round(v*10)/10).toLocaleString('ja-JP');
function keikakuCalc(V){
  const m=k=>Math.max(0,n(V[k])),Y=5,yr=Math.round(n(V.year))||new Date().getFullYear();
  let uri=m('uri'),hr=m('hendoRate')/100,kotei=m('kotei'),gensho=m('gensho'),bal=m('kariire'),cash=m('cash'),eq=n(V.junshisan);
  const g=n(V.growth)/100,dh=n(V.hendoChange)/100,kg=n(V.koteiGrowth)/100,hire=m('hire'),cost=m('hireCost'),rate=m('rate')/100,tax=m('taxRate')/100,hensai0=m('hensai');
  const sY=Math.round(n(V.setsubiY)),setsubi=m('setsubi'),life=Math.max(1,Math.round(n(V.setsubiLife))||1),nY=Math.round(n(V.newLoanY)),newLoan=m('newLoan'),newTerm=Math.max(1,Math.round(n(V.newLoanTerm))||1);
  const rows=[];let newBal=0,addDep=0,staff=0;
  for(let i=1;i<=Y;i++){
    uri*=1+g;hr=Math.min(0.99,Math.max(0,hr+dh));kotei*=1+kg;staff+=hire;
    if(i===sY&&setsubi>0)addDep=setsubi/life;
    if(i===nY&&newLoan>0)newBal=newLoan;
    const gen=uri*(1-hr),fix=kotei+staff*cost,dep=gensho+(sY&&i>=sY&&i<sY+life?addDep:0),eigyo=gen-fix-dep,interest=(bal+newBal)*rate,keijo=eigyo-interest;
    const zei=Math.max(0,keijo)*tax,net=keijo-zei,cf=net+dep;
    const rep0=Math.min(bal,hensai0),rep1=newBal>0&&i>nY?Math.min(newBal,newLoan/newTerm):0,inv=i===sY?setsubi:0,inLoan=i===nY?newLoan:0;
    bal-=rep0;newBal-=rep1;cash+=cf-rep0-rep1-inv+inLoan;eq+=net;
    const debt=bal+newBal,shokan=cf>0?Math.max(0,debt-0)/cf:null;
    rows.push({y:yr+i-1,i,uri,gen,hr,fix,dep,eigyo,interest,keijo,zei,net,cf,rep:rep0+rep1,inv,inLoan,cash,debt,eq,shokan,staff,slack:cf-rep0-rep1});
  }
  return{rows,yr};
}
const KEIKAKUDEF={id:'keikaku',title:'事業計画（5年）',example:'売上6,000万円・年5%成長・3年目に1,000万円の設備投資を借入で',
  lead:'今の決算書の数字に、売上の伸び・採用・設備投資・新しい借入を重ねて、5年間の損益・お金の残り方・借入残高・純資産の推移を計算します。銀行に事業計画を説明するときの数字の土台になります。',
  guide:`<p style="margin:0 0 8px">出発点は<b>直近の決算書</b>です。<a href="#kessan">決算書かんたん診断</a>に入れた数字と同じものを使えます。計画の数字は「根拠を説明できるか」が大切なので、伸び率などには理由をメモしておきましょう。</p>
   <div class="cfwrap"><table class="cf fit"><thead><tr><th>この欄</th><th style="text-align:left">どこを見る・どう考える</th></tr></thead><tbody>
   ${[['売上・変動費率','損益計算書の売上高、（売上原価＋外注費など）÷売上高'],['固定費（減価償却費を除く）','販売費及び一般管理費（個人は経費の計）から減価償却費と支払利息を引いた額'],['減価償却費','今ある設備の減価償却費。固定資産台帳（減価償却の明細）を見ると、何年後に終わるかもわかります'],['借入残高・年間の元金返済','貸借対照表の借入金の合計と、返済予定表の1年分の元金'],['現預金・純資産','貸借対照表の「現金及び預金」と「純資産合計」（個人は資産合計−負債合計）'],['売上の伸び','客数×単価×営業日、新しい取引先・店舗など、積み上げで説明できる数字に。強気すぎる計画は銀行の信頼を下げます'],['採用','1人あたりの人件費は、給料＋賞与＋社会保険料の会社負担（給料の約15%）'],['税金の割合','法人の実効税率の目安は、中小企業で利益の約25〜35%。個人事業主は所得税・住民税・事業税の合計の目安']].map(r=>`<tr><th style="text-align:left">${r[0]}</th><td style="text-align:left">${r[1]}</td></tr>`).join('')}
   </tbody></table></div>`,
  base:()=>({year:String(new Date().getFullYear()+1),uri:6000,hendoRate:60,kotei:1910,gensho:150,rate:1.8,kariire:2200,hensai:350,cash:1200,junshisan:1000,taxRate:30,growth:5,hendoChange:-0.3,koteiGrowth:2,hire:0,hireCost:400,setsubi:1000,setsubiY:'3',setsubiLife:'7',newLoan:1000,newLoanY:'3',newLoanTerm:'7'}),
  groups:[
   {g:'今の会社（直近の決算書）',f:[
    {id:'year',l:'計画の1年目',type:'sel',o:Array.from({length:4},(_,i)=>{const y=new Date().getFullYear()+i-1;return[String(y),y+'年（期）']})},
    {id:'uri',l:'売上高',u:'万円',st:0.1},
    {id:'hendoRate',l:'変動費率',u:'%',st:0.5,h:'（売上原価＋外注費など）÷売上高'},
    {id:'kotei',l:'固定費（減価償却費・支払利息を除く）',u:'万円',st:0.1},
    {id:'gensho',l:'減価償却費',u:'万円',st:0.1},
    {id:'kariire',l:'借入残高',u:'万円',st:0.1},
    {id:'hensai',l:'年間の元金返済',u:'万円',st:0.1},
    {id:'rate',l:'借入の平均金利',u:'%',st:0.05},
    {id:'cash',l:'現金・預金',u:'万円',st:0.1},
    {id:'junshisan',l:'純資産',u:'万円',st:0.1,h:'債務超過ならマイナス'},
    {id:'taxRate',l:'税金の割合（利益に対して）',u:'%',st:1}]},
   {g:'これからの計画',f:[
    {id:'growth',l:'売上の伸び（毎年）',u:'%',st:0.5},
    {id:'hendoChange',l:'変動費率の変化（毎年）',u:'%',st:0.1,h:'仕入れの見直しや値上げで下げるならマイナス（ポイント）'},
    {id:'koteiGrowth',l:'固定費の伸び（毎年）',u:'%',st:0.5,h:'昇給・物価上昇など。採用は下の欄で'},
    {id:'hire',l:'毎年の採用（純増）',u:'人',st:1,keep:true},
    {id:'hireCost',l:'1人あたりの人件費（年）',u:'万円',st:1,keep:true}]},
   {g:'設備投資と新しい借入',s:'なければ0',f:[
    {id:'setsubi',l:'設備投資の額',u:'万円',st:1,keep:true},
    {id:'setsubiY',l:'投資する年',type:'sel',o:[['0','しない'],['1','1年目'],['2','2年目'],['3','3年目'],['4','4年目'],['5','5年目']]},
    {id:'setsubiLife',l:'設備の耐用年数',type:'sel',o:['3','4','5','6','7','8','10','15'].map(x=>[x,x+'年'])},
    {id:'newLoan',l:'新しい借入の額',u:'万円',st:1,keep:true},
    {id:'newLoanY',l:'借りる年',type:'sel',o:[['0','借りない'],['1','1年目'],['2','2年目'],['3','3年目'],['4','4年目'],['5','5年目']]},
    {id:'newLoanTerm',l:'返済期間',type:'sel',o:['3','5','7','10','15'].map(x=>[x,x+'年'])}]}
  ],
  calc:V=>keikakuCalc(V),
  result(V,R){
    const rs=R.rows,neg=v=>v<0?' class="neg"':'',last=rs[rs.length-1],lb=rs.map(r=>r.y+'');
    const row=(l,f,b)=>`<tr${b?' class="hd"':''}><th>${l}</th>${rs.map(r=>{const v=f(r);return typeof v==='string'?`<td>${v}</td>`:`<td${v<0?' class="neg"':''}>${kkM(v)}</td>`}).join('')}</tr>`;
    const tips=[];
    tips.push(`5年後（${last.y}年）の売上は<b>${kkM(last.uri)}万円</b>、経常利益は<b${neg(last.keijo)}>${kkM(last.keijo)}万円</b>、現預金は<b${neg(last.cash)}>${kkM(last.cash)}万円</b>、借入残高は${kkM(last.debt)}万円、純資産は<b${neg(last.eq)}>${kkM(last.eq)}万円</b>の計画です。`);
    const shortY=rs.filter(r=>r.slack<0);if(shortY.length)tips.push(`<b class="neg">${shortY.map(r=>r.y+'年').join('・')}</b>は、返済に回せるお金（税引後の利益＋減価償却費）より元金返済が多く、預金を取り崩す計画です。`);
    const over=rs.filter(r=>r.shokan==null||r.shokan>10);tips.push(over.length?`債務償還年数が10年を超える（または計算できない）年があります（${over.map(r=>r.y+'年').join('・')}）。銀行に説明するなら、その年の利益の改善策や、返済期間の組み方をセットで示しましょう。`:'5年間とも、債務償還年数は銀行の目安の10年以内です。');
    const negCash=rs.filter(r=>r.cash<0);if(negCash.length)tips.push(`<b class="neg">${negCash.map(r=>r.y+'年').join('・')}に現預金がマイナス</b>になります。設備投資の時期・借入額・返済期間を見直してください。`);
    tips.push('銀行に見せるときは、この数字に「なぜその売上になるのか（客数・単価・取引先）」「設備投資で何が良くなるのか」「うまくいかなかった場合の手当て」を1枚ずつ添えると伝わりやすくなります。');
    return `<h2>計算結果</h2><p class="unit">入力するたびに自動で更新されます（単位：万円）。<button type="button" class="btn small ghost" data-act="kkprint" style="margin-left:8px">この計画を印刷・PDFにする</button></p>
    <section class="chartcard" style="margin-top:6px"><h3 style="font-size:16px;margin:0 0 8px">売上と経常利益</h3>
     ${vzBars({labels:lb,bars:[{name:'売上高',color:'var(--line)',vals:rs.map(r=>r.uri)},{name:'経常利益',color:'var(--brand)',colorNeg:'var(--bad)',vals:rs.map(r=>r.keijo)}],aria:'売上と経常利益',rd:i=>{const r=rs[i];return `<span><b>${r.y}年</b></span><span>売上 <b>${kkM(r.uri)}</b></span><span>経常利益 <b class="${r.keijo<0?'neg':''}">${kkM(r.keijo)}</b></span><span>利益率 <b>${(r.keijo/Math.max(1,r.uri)*100).toFixed(1)}%</b></span>`}})}</section>
    <section class="chartcard"><h3 style="font-size:16px;margin:0 0 8px">現預金・借入残高・純資産</h3>
     ${vzLine({xs:rs.map(r=>r.i),series:[{name:'現預金',color:'var(--brand)',vals:rs.map(r=>r.cash),fill:1},{name:'借入残高',color:'var(--coin)',vals:rs.map(r=>r.debt),dash:1},{name:'純資産',color:'var(--planC)',vals:rs.map(r=>r.eq)}],xFmt:v=>lb[Math.round(v)-1]||'',aria:'現預金と借入と純資産',
       rd:i=>{const r=rs[i];return `<span><b>${r.y}年末</b></span><span>現預金 <b>${kkM(r.cash)}</b></span><span>借入 <b>${kkM(r.debt)}</b></span><span>純資産 <b>${kkM(r.eq)}</b></span>`}})}</section>
    <section class="advice"><h3>この計画から読み取れること</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></section>
    <h3 style="margin-top:22px">5年間の数値計画</h3>
    <div class="cfwrap"><table class="cf"><thead><tr><th></th>${rs.map(r=>`<th>${r.y}年</th>`).join('')}</tr></thead><tbody>
     ${row('売上高',r=>r.uri,1)}${row('限界利益（粗利）',r=>r.gen)}${row('固定費（人件費・経費）',r=>-r.fix)}${row('減価償却費',r=>-r.dep)}${row('営業利益',r=>r.eigyo,1)}${row('支払利息',r=>-r.interest)}${row('経常利益',r=>r.keijo,1)}${row('税金',r=>-r.zei)}${row('税引後の利益',r=>r.net)}
     ${row('返済に回せるお金',r=>r.cf,1)}${row('元金の返済',r=>-r.rep)}${row('設備投資',r=>-r.inv)}${row('新しい借入',r=>r.inLoan)}${row('年末の現預金',r=>r.cash,1)}${row('借入残高',r=>r.debt)}${row('純資産',r=>r.eq,1)}${row('債務償還年数',r=>r.shokan==null?'—':r.shokan.toFixed(1)+'年')}${row('人員の増加（累計）',r=>r.staff+'人')}
    </tbody></table></div>
    <div class="taxnote">売上・費用は入力した伸び率で毎年同じように変わる前提の目安です。運転資金（売掛金・在庫）の増減は入れていません。売上が伸びるときは売掛金や在庫も増えてお金が先に出ていくので、<a href="#shikin">資金繰り表</a>で月ごとにも確かめてください。税金は利益に入力した割合をかけた概算で、実際の税額は税理士に確かめてください。</div>`;
  },
  dock:(V,R)=>['5年後の経常利益',kkM(R.rows[4].keijo)+' 万円',R.rows[4].keijo<0],
  related:['kessan','shikin','yojitsu']
};
Object.assign(GDEF,{keikaku:KEIKAKUDEF});
document.addEventListener('click',e=>{if(e.target.closest('[data-act="kkprint"]'))window.print()});
