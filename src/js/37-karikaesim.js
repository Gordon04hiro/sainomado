/* ---------- 住宅ローン借り換えシミュレーター（karikaesim）：単位は万円 ---------- */
const kkY=m=>{const t=Math.round(m);return (t>=12?Math.floor(t/12)+'年':'')+(t%12||t<12?(t%12)+'か月':'')};
/* 借り換えの損得を1か月ずつ追う。net(m)＝それまでに減った返済の合計＋（今のローンの残高−新しいローンの残高）−手持ちで払った諸費用 */
function karikaeRun(V,newRate){
  const B=Math.max(0,n(V.bal)),r0=n(V.rate),N0=Math.max(1,Math.round(n(V.years)*12)),r1=newRate!=null?newRate:n(V.newRate),N1=Math.max(1,Math.round((n(V.newYears)||n(V.years))*12));
  const fee=B*Math.max(0,n(V.feeRate))/100,misc=Math.max(0,n(V.misc)),cost=fee+misc,fin=V.finance==='yes';
  const B1=B+(fin?cost:0),up=fin?0:cost,M0=pmt(B,r0,N0/12),M1=pmt(B1,r1,N1/12),i0=r0/100/12,i1=r1/100/12;
  let b0=B,b1=B1,cum=0,be=null;const pts=[];
  for(let m=1;m<=Math.max(N0,N1);m++){
    const p0=b0>0?Math.min(M0,b0*(1+i0)):0,p1=b1>0?Math.min(M1,b1*(1+i1)):0;
    b0=Math.max(0,b0*(1+i0)-p0);b1=Math.max(0,b1*(1+i1)-p1);cum+=p0-p1;
    const net=cum+(b0-b1)-up;if(be==null&&net>=0)be=m;if(m%12===0||m===1)pts.push({m,net});
  }
  const tot0=M0*N0,tot1=M1*N1+up;
  return{B,B1,fee,misc,cost,up,fin,M0,M1,N0,N1,tot0,tot1,gain:tot0-tot1,be,pts,r0,r1};
}
function karikaeCalc(V){
  const R=karikaeRun(V);
  /* 得になる金利の境目：新しい金利を下げていき、総額で得になり始める金利 */
  let lo=0,hi=R.r0;for(let k=0;k<40;k++){const mid=(lo+hi)/2;if(karikaeRun(V,mid).gain>=0)lo=mid;else hi=mid}
  R.breakRate=lo;R.gapNeed=R.r0-lo;
  R.grid=[0.2,0.3,0.5,0.7,1.0].map(d=>{const nr=Math.max(0,R.r0-d),G=karikaeRun(V,nr);return{d,nr,gain:G.gain,down:G.M0-G.M1,be:G.be}});
  return R;
}
const KARIKAESIMDEF={id:'karikaesim',title:'住宅ローン借り換えシミュレーター',example:'残り2,500万円・金利1.5%・残り28年を、金利0.8%に借り換え',
  lead:'今の住宅ローンを、金利の低いローンに借り換えたときに、毎月の返済がいくら減るか、手数料などの諸費用を引いても総額で得になるか、何か月で元が取れるかを計算します。',
  guide:`<p style="margin:0 0 6px">今のローンの数字は、<b>返済予定表</b>（毎年の残高証明書や、銀行のアプリでも見られます）に書いてあります。</p>
   <ul style="margin:0;padding-left:1.2em;font-size:13.5px;line-height:1.8">
    <li><b>事務手数料：</b>借りる額の2.2%の「定率型」が多いです。「定額型」は手数料3〜5万円の代わりに保証料（借りる額の1〜2%前後）がかかることが多いので、その合計を％に直して入れてください。</li>
    <li><b>その他の諸費用：</b>抵当権の登記（登録免許税は借りる額の0.4%）、司法書士の報酬、印紙代、今のローンの一括返済の手数料など。2,500万円の借り換えで20〜30万円前後が目安です。</li>
    <li>借り換え先の金利は、銀行の公式サイトの金利か、比較サービスの見積もりで確かめた数字を入れると確かです。</li></ul>`,
  base:()=>({bal:2500,rate:1.5,years:28,newRate:0.8,newYears:28,feeRate:2.2,misc:25,finance:'no'}),
  groups:[
   {g:'今のローン',f:[
    {id:'bal',l:'ローンの残り',u:'万円',st:1,h:'返済予定表の、借り換えする月の残高'},
    {id:'rate',l:'今の金利',u:'%',st:0.01},
    {id:'years',l:'残りの返済期間',u:'年',st:0.5}]},
   {g:'借り換え先',f:[
    {id:'newRate',l:'借り換え先の金利',u:'%',st:0.01,h:'変動金利か固定金利かで大きく違います。比べるときは、同じタイプどうしで'},
    {id:'newYears',l:'借り換え後の返済期間',u:'年',st:0.5,h:'ふつうは残りの期間と同じ。長くすると毎月は減りますが、利息は増えます'},
    {id:'feeRate',l:'事務手数料・保証料（借りる額に対して）',u:'%',st:0.1},
    {id:'misc',l:'その他の諸費用（登記・司法書士・印紙など）',u:'万円',st:1},
    {id:'finance',l:'諸費用の払い方',type:'sel',o:[['no','手持ちのお金で払う'],['yes','借り換えの借入に含める']]}]}
  ],
  calc:V=>karikaeCalc(V),
  result(V,R){
    const neg=v=>v<0?' class="neg"':'',ok=R.gain>0,m1=v=>(Math.round(v*10)/10).toLocaleString('ja-JP');
    const tips=[];
    tips.push(`毎月の返済は<b>${m1(R.M0)}万円 → ${m1(R.M1)}万円</b>で、<b${neg(R.M0-R.M1)}>月${m1(R.M0-R.M1)}万円</b>${R.M0>=R.M1?'減ります':'増えます'}。`);
    tips.push(`諸費用${m1(R.cost)}万円（手数料・保証料${m1(R.fee)}万円＋その他${m1(R.misc)}万円）を${R.fin?'借入に含めても':'払っても'}、返し終わるまでの総額で<b${neg(R.gain)}>${R.gain>=0?m1(R.gain)+'万円の得':m1(-R.gain)+'万円の損'}</b>です。`);
    tips.push(R.be?`諸費用の元が取れるのは、借り換えから<b>${kkY(R.be)}後</b>です。それより前に売ったり、また借り換えたりすると損になります。`:'返し終わるまでに、諸費用の元が取れません。');
    tips.push(`この条件では、金利が<b>${R.breakRate.toFixed(2)}%より低く</b>なれば得になります（今との差 ${R.gapNeed.toFixed(2)}%以上）。よく言われる「金利差1%以上・残高1,000万円以上・残り10年以上」は目安で、諸費用と残り期間で変わります。`);
    tips.push('住宅ローン控除の期間中なら、借り換え後も条件を満たせば控除は続きます（対象は、借り換え直前の残高までなど）。団体信用生命保険は入り直しになるので、今の健康状態で入れるかも確かめましょう。');
    const xs=R.pts.map(p=>p.m/12);
    return `<h2>計算結果</h2><p class="unit">入力するたびに自動で更新されます（単位：万円）。</p>
    <section class="panel" style="text-align:center;padding:18px 14px"><div class="unit">借り換えると、返し終わるまでの総額で</div><div style="font-size:30px;font-weight:800;color:${ok?'var(--brand)':'var(--bad)'};margin:4px 0">${ok?m1(R.gain)+'万円 得':m1(-R.gain)+'万円 損'}</div><div class="unit">毎月の返済 ${m1(R.M0-R.M1)}万円${R.M0>=R.M1?'減':'増'}・${R.be?kkY(R.be)+'で元が取れる':'元が取れない'}</div></section>
    ${affInline('住宅ローン借り換え',ok?'この条件なら、実際の金利で比べてみる価値があります':'金利の低いローンが見つかれば、得になるかもしれません',ok?`ここでの計算は目安の金利です。今のローンの条件を入れると、借り換えでいくら得になるかを、複数の金融機関の<b>実際の金利</b>で比べられます（無料）。`:`得になる金利の境目は<b>${R.breakRate.toFixed(2)}%</b>です。今の条件で借り換え先の金利を比べて、境目より低いローンがあるか確かめられます（無料）。`,'モゲチェックで借り換え先を比べる')}
    <section class="chartcard" style="margin-top:14px"><h3 style="font-size:16px;margin:0 0 4px">借り換えた場合の、得の累計</h3><p class="unit" style="margin:0 0 8px">減った返済の合計と残高の差から、手持ちで払った諸費用を引いた額です。0を上回ったところで元が取れます。</p>
     ${vzLine({xs,series:[{name:'借り換えた場合の得の累計',color:'var(--brand)',vals:R.pts.map(p=>p.net),fill:1}],marks:R.be?[{x:R.be/12,label:'元が取れる'}]:[],xFmt:v=>Math.round(v)+'年',xUnit:'借り換えてから',aria:'借り換えの得の累計',
       rd:i=>{const p=R.pts[i];return `<span><b>${kkY(p.m)}後</b></span><span>得の累計 <b class="${p.net<0?'neg':''}">${m1(p.net)}</b>万円</span>`}})}</section>
    <section class="advice"><h3>入力した条件で計算すると</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></section>
    <h3 style="margin-top:22px">金利がどれだけ下がれば、いくら得か</h3>
    <div class="cfwrap"><table class="cf fit"><thead><tr><th>金利の差</th><th>借り換え先の金利</th><th>毎月の返済の減り</th><th>総額の損得</th><th>元が取れるまで</th></tr></thead><tbody>
     ${R.grid.map(g=>`<tr><th>−${g.d.toFixed(1)}%</th><td>${g.nr.toFixed(2)}%</td><td>${m1(g.down)}万円</td><td><b${neg(g.gain)}>${g.gain>=0?'＋':''}${m1(g.gain)}万円</b></td><td>${g.be?kkY(g.be):'取れない'}</td></tr>`).join('')}</tbody></table></div>
    <div class="taxnote">元利均等返済・金利は返し終わるまで変わらない前提の目安です。変動金利は将来の金利で返済額が変わります。住宅ローン控除・団体信用生命保険の保険料の違いは計算に入れていません。実際の金利や諸費用は、金融機関の見積もりで確かめてください。</div>`;
  },
  dock:(V,R)=>['借り換えの損得（総額）',(R.gain>=0?'＋':'')+(Math.round(R.gain*10)/10).toLocaleString('ja-JP')+' 万円',R.gain<0],
  related:['prepay','lifeplan','loan']
};
KARIKAESIMDEF.toTools=[{to:'prepay',t:'繰上げ返済とくらべる',d:(V,R)=>`同じローン（残り${Math.round(R.B)}万円・金利${R.r0}%）で、繰上げ返済した場合に利息がいくら減るかを計算します。`,v:(V,R)=>({bal:R.B,rate:R.r0,years:n(V.years)})}];
Object.assign(GDEF,{karikaesim:KARIKAESIMDEF});
