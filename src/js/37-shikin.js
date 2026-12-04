/* ---------- 資金繰り表（12か月）（shikin）：単位は万円 ---------- */
const skM=v=>(Math.round(v*10)/10).toLocaleString('ja-JP');
const SKMO=[['0','なし'],...Array.from({length:12},(_,i)=>[String(i+1),(i+1)+'月'])];
function shikinCalc(V){
  const st=Math.min(12,Math.max(1,Math.round(n(V.startM))||1)),uri=Math.max(0,n(V.uri)),g=n(V.growth)/100,cr=Math.min(100,Math.max(0,n(V.cashRate)))/100,site=Math.round(n(V.site)),hr=Math.max(0,n(V.hendoRate))/100,ps=Math.round(n(V.paySite));
  const sales=i=>i<0?uri:uri*Math.pow(1+g,i/12),fix=Math.max(0,n(V.jinken))+Math.max(0,n(V.kotei)),hensai=Math.max(0,n(V.hensai));
  const once=(amt,mo)=>({amt:Math.max(0,n(amt)),mo:String(mo)});
  const ev={shoyo:[once(V.shoyo,V.shoyoM1),once(V.shoyo,V.shoyoM2)],zei:[once(V.zei1,V.zei1M),once(V.zei2,V.zei2M)],setsubi:[once(V.setsubi,V.setsubiM)],shinki:[once(V.shinki,V.shinkiM)]};
  const hit=(arr,m)=>arr.filter(e=>e.mo===String(m)).reduce((s,e)=>s+e.amt,0);
  let bal=Math.max(0,n(V.cash))*1;const rows=[];
  for(let i=0;i<12;i++){const m=(st-1+i)%12+1,begin=bal;
    const inSales=sales(i)*cr+sales(i-site)*(1-cr),outBuy=sales(i-ps)*hr,shoyo=hit(ev.shoyo,m),zei=hit(ev.zei,m),setsubi=hit(ev.setsubi,m),shinki=hit(ev.shinki,m);
    const opIn=inSales,opOut=outBuy+fix+shoyo+zei,net=opIn-opOut-setsubi-hensai+shinki;bal=begin+net;
    rows.push({m,begin,sales:sales(i),inSales,outBuy,fix,shoyo,zei,setsubi,hensai,shinki,net,end:bal})}
  const safe=Math.max(0,n(V.safe)),minR=rows.reduce((a,r)=>r.end<a.end?r:a,rows[0]),under=rows.filter(r=>r.end<safe),neg=rows.filter(r=>r.end<0);
  return{rows,safe,minR,under,neg,fix,hensai,uri,cash:Math.max(0,n(V.cash)),endBal:bal,totalNet:bal-Math.max(0,n(V.cash))};
}
const SHIKINDEF={id:'shikin',title:'資金繰り表（12か月）',example:'月商500万円・売上の7割が翌月入金・仕入れは売上の40%を翌月払い・今の預金800万円',
  lead:'これから12か月、毎月いくら入ってきて、いくら出ていき、月末に預金がいくら残るかを予測します。利益が出ていても、入金のタイミングや賞与・納税・返済が重なる月にお金が足りなくなる「黒字倒産」を前もって見つけるためのツールです。',
  guide:`<p style="margin:0 0 8px">資金繰り表は、<b>利益ではなく「お金の出入り」</b>で考えるのがポイントです。売上を立てた月と、お金が入る月はずれます。減価償却費のように、お金が出ていかない経費は入れません。</p>
   <div class="cfwrap"><table class="cf fit"><thead><tr><th>この欄</th><th style="text-align:left">どこを見る・どう考える</th></tr></thead><tbody>
   ${[['今の現金・預金','通帳の残高の合計（事業用の口座）。月の初めの残高'],['月の売上','直近の試算表の売上高を月数で割った平均。消費税を払う事業者は、入金額に合わせて税込みで考えます'],['入金のタイミング','請求書の支払条件。「月末締め翌月末払い」なら翌月。現金・カード・電子マネーで当月に入る割合も入れます'],['仕入・外注の割合','損益計算書の売上原価（＋外注費）÷売上高。支払条件（翌月払いなど）も請求書で確認'],['人件費（月）','給料・役員報酬・社会保険料（会社負担）の毎月の支払い。賞与は別の欄'],['その他の固定費（月）','家賃・リース料・水道光熱費・通信費・保険料など。<b>減価償却費は入れません</b>（お金が出ていかないため）'],['借入の返済（月）','銀行の返済予定表の毎月の元金＋利息の合計'],['税金','法人は決算月の2か月後に法人税・消費税など、期の途中に中間納付。個人事業主は3月に所得税（予定納税は7月・11月）、住民税は6・8・10・1月、事業税は8・11月が目安']].map(r=>`<tr><th style="text-align:left">${r[0]}</th><td style="text-align:left">${r[1]}</td></tr>`).join('')}
   </tbody></table></div>
   <p style="margin:10px 0 0;font-size:13.5px"><b>安全ライン</b>は、売上が1か月まったく入らなくても払える額（人件費＋固定費＋返済の1か月分）が目安です。銀行は、お金に困ってからより、<b>余裕があるうちの相談</b>のほうが貸しやすいので、足りなくなる月の3〜6か月前に動くのがおすすめです。</p>`,
  base:()=>({startM:String(new Date().getMonth()+1),cash:800,uri:500,growth:0,cashRate:30,site:'1',hendoRate:40,paySite:'1',jinken:150,kotei:60,hensai:30,shoyo:120,shoyoM1:'7',shoyoM2:'12',zei1:150,zei1M:'5',zei2:80,zei2M:'11',setsubi:0,setsubiM:'0',shinki:0,shinkiM:'0',safe:240}),
  groups:[
   {g:'今の状況',f:[
    {id:'startM',l:'いつから12か月',type:'sel',o:SKMO.slice(1),h:'ふつうは今月から。決算期に合わせてもかまいません'},
    {id:'cash',l:'今の現金・預金',u:'万円',st:0.1,h:'事業用の口座の残高の合計'}]},
   {g:'売上と入金',f:[
    {id:'uri',l:'月の売上（平均）',u:'万円',st:0.1,h:'試算表の売上高÷月数。季節の差が大きい場合は、平均で入れてから結果の表で確かめてください'},
    {id:'growth',l:'売上の伸び（1年で）',u:'%',st:0.5,h:'これから1年で売上が何%増えそうか。減りそうならマイナス'},
    {id:'cashRate',l:'当月に入金される割合',u:'%',st:1,h:'現金・カード・電子マネーなど、売った月に入る割合。BtoBの請求が中心なら0%'},
    {id:'site',l:'残りの入金',type:'sel',o:[['1','翌月に入金'],['2','翌々月に入金'],['3','3か月後に入金（手形など）']],h:'請求書の支払条件。「月末締め翌月末払い」なら翌月'}]},
   {g:'仕入・外注の支払い',f:[
    {id:'hendoRate',l:'売上に対する仕入・外注の割合',u:'%',st:1,h:'損益計算書の売上原価（＋外注費）÷売上高'},
    {id:'paySite',l:'支払いのタイミング',type:'sel',o:[['0','当月に払う'],['1','翌月に払う'],['2','翌々月に払う']]}]},
   {g:'毎月出ていくお金',f:[
    {id:'jinken',l:'人件費（月）',u:'万円',st:0.1,h:'給料・役員報酬・社会保険料の会社負担'},
    {id:'kotei',l:'その他の固定費（月）',u:'万円',st:0.1,h:'家賃・リース・水道光熱・通信・保険など。減価償却費は入れない'},
    {id:'hensai',l:'借入の返済（月・元金＋利息）',u:'万円',st:0.1,h:'銀行の返済予定表の毎月の合計'}]},
   {g:'年に数回のお金',s:'なければ0・なし',f:[
    {id:'shoyo',l:'賞与（1回あたり・社会保険料込み）',u:'万円',st:0.1,keep:true},
    {id:'shoyoM1',l:'賞与の月（1回目）',type:'sel',o:SKMO},{id:'shoyoM2',l:'賞与の月（2回目）',type:'sel',o:SKMO},
    {id:'zei1',l:'税金の納付①（法人税・所得税など）',u:'万円',st:0.1,keep:true,h:'去年の納税額が目安'},{id:'zei1M',l:'納付の月①',type:'sel',o:SKMO,h:'法人は決算月の2か月後'},
    {id:'zei2',l:'税金の納付②（消費税・中間納付など）',u:'万円',st:0.1,keep:true},{id:'zei2M',l:'納付の月②',type:'sel',o:SKMO},
    {id:'setsubi',l:'設備投資・大きな買い物',u:'万円',st:0.1,keep:true,h:'車・機械・内装など、その月に払う額'},{id:'setsubiM',l:'支払いの月',type:'sel',o:SKMO},
    {id:'shinki',l:'新しい借入（入ってくる額）',u:'万円',st:0.1,keep:true,h:'予定している融資。足りない月があれば、ここで試せます'},{id:'shinkiM',l:'借入が入る月',type:'sel',o:SKMO}]},
   {g:'安全ライン',f:[{id:'safe',l:'最低限残したい残高',u:'万円',st:1,h:'人件費＋固定費＋返済の1か月分が目安（売上が1か月入らなくても払える額）'}]}
  ],
  calc:V=>shikinCalc(V),
  result(V,R){
    const neg=v=>v<0?' class="neg"':'',rs=R.rows,c=(l,f,b)=>`<tr${b?' class="hd"':''}><th>${l}</th>${rs.map(r=>{const v=f(r);return `<td${v<0?' class="neg"':''}>${v?skM(v):'—'}</td>`}).join('')}</tr>`;
    const tips=[];
    tips.push(`12か月でお金は<b${neg(R.totalNet)}>${R.totalNet>=0?'＋':''}${skM(R.totalNet)}万円</b>${R.totalNet>=0?'増え':'減り'}、${rs[11].m}月末の預金は<b>${skM(R.endBal)}万円</b>の見込みです。`);
    tips.push(`いちばん残高が少なくなるのは<b>${R.minR.m}月末の${skM(R.minR.end)}万円</b>です。${R.minR.shoyo||R.minR.zei||R.minR.setsubi?`この月は${[R.minR.shoyo?'賞与':'',R.minR.zei?'納税':'',R.minR.setsubi?'設備投資':''].filter(Boolean).join('・')}が重なります。`:''}`);
    if(R.neg.length)tips.push(`<b class="neg">${R.neg.map(r=>r.m+'月').join('・')}に預金がマイナス</b>になります。最大で<b>${skM(-R.minR.end)}万円</b>足りません。その2〜3か月前までに、借入の相談・入金の前倒し・支払いの調整を始めましょう。`);
    else if(R.under.length)tips.push(`<b>${R.under.map(r=>r.m+'月').join('・')}</b>は安全ライン（${skM(R.safe)}万円）を下回ります。あと<b>${skM(R.safe-R.minR.end)}万円</b>の余裕があると安心です。`);
    else tips.push(`12か月とも、安全ライン（${skM(R.safe)}万円）を上回っています。`);
    tips.push('お金を残す手は、①入金を早める（請求の締め日・支払条件の見直し、前受金）、②支払いを延ばす・分ける、③在庫を減らす、④借入は余裕のあるうちに、の順に考えると効果が出やすいです。');
    return `<h2>計算結果</h2><p class="unit">入力するたびに自動で更新されます（単位：万円）。</p>
    <div class="panels"><section class="panel"><div class="ph"><span class="nm">12か月の見通し</span></div><div class="kv">${kvRow('いちばん少ない月末残高',`${R.minR.m}月 ${skM(R.minR.end)}<small>万円</small>`)}${kvRow('12か月後の残高',skM(R.endBal)+'<small>万円</small>')}${kvRow('12か月の増減',(R.totalNet>=0?'＋':'')+skM(R.totalNet)+'<small>万円</small>')}${kvRow('安全ラインを下回る月',R.under.length?R.under.length+'<small>か月</small>':'なし')}</div></section></div>
    <section class="chartcard" style="margin-top:14px"><h3 style="font-size:16px;margin:0 0 4px">月末の残高と、毎月の増減</h3><p class="unit" style="margin:0 0 8px">線が月末の残高、棒がその月の増減（赤は減った月）。赤い点線が安全ラインです。</p>
     ${vzBars({labels:rs.map(r=>r.m+'月'),bars:[{name:'その月の増減',color:'var(--brand)',colorNeg:'var(--bad)',vals:rs.map(r=>r.net)}],line:{name:'月末の残高',color:'var(--planC)',vals:rs.map(r=>r.end)},ref:{v:R.safe,label:'安全ライン'},aria:'資金繰りの推移',
       rd:i=>{const r=rs[i];return `<span><b>${r.m}月</b></span><span>入金 <b>${skM(r.inSales+r.shinki)}</b></span><span>出金 <b>${skM(r.outBuy+r.fix+r.shoyo+r.zei+r.setsubi+r.hensai)}</b></span><span>月末残高 <b class="${r.end<0?'neg':''}">${skM(r.end)}</b>万円</span>`}})}</section>
    <section class="advice"><h3>入力した条件で計算すると</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></section>
    <h3 style="margin-top:22px">資金繰り表</h3>
    <div class="cfwrap"><table class="cf"><thead><tr><th></th>${rs.map(r=>`<th>${r.m}月</th>`).join('')}</tr></thead><tbody>
     ${c('月初の残高',r=>r.begin,1)}${c('売上（発生）',r=>r.sales)}${c('売上の入金',r=>r.inSales)}${c('仕入・外注の支払い',r=>-r.outBuy)}${c('人件費・固定費',r=>-r.fix)}${c('賞与',r=>-r.shoyo)}${c('税金',r=>-r.zei)}${c('設備投資',r=>-r.setsubi)}${c('借入の返済',r=>-r.hensai)}${c('新しい借入',r=>r.shinki)}${c('その月の増減',r=>r.net,1)}${c('月末の残高',r=>r.end,1)}
    </tbody></table></div>
    <div class="taxnote">売上は平均と伸び率から計算した目安です。12か月より前の売上・仕入は、入力した月の売上と同じとして入金・支払いを計算しています。消費税の扱い、季節による売上の波、売掛金の回収の遅れは、入力を変えて確かめてください。</div>`;
  },
  dock:(V,R)=>['いちばん少ない月末残高',R.minR.m+'月 '+skM(R.minR.end)+' 万円',R.minR.end<R.safe],
  related:['kessan','rieki','toushi']
};
Object.assign(GDEF,{shikin:SHIKINDEF});
