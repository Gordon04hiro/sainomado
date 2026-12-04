/* ---------- 毎月の予算の目安と、月末の答え合わせ（数値は content/rules.yml の yosan） ----------
   手取りから「毎月決まって出ていくお金（住居・学費・保険・先取り貯金）」を引いた残りを、
   国の家計調査の費目の割合で分けて、費目ごとの予算の目安を出す。全国の平均は、世帯の人数の差を平方根で調整して並べる。
   今月使った金額を入れると、予算との差（答え合わせ）も出す。 */
const YS=CFG.yosan;
const YSBASE=YS.cats.reduce((s,c)=>s+c[2],0);
const ysYen=v=>(Math.round(v/100)*100).toLocaleString('ja-JP');
function yosanCalc(V){
  const man=x=>Math.max(0,n(x))*10000;
  const take=man(V.tedori),house=man(V.house),edu=man(V.edu),ins=man(V.ins),save=man(V.save);
  const people=Math.max(1,(Math.round(n(V.adults))||0)+(Math.round(n(V.kids))||0));
  const fixed=house+edu+ins+save, free=take-fixed;
  const scale=Math.sqrt(people/YS.persons);
  const rows=YS.cats.map(([id,label,amt,src])=>{
    const share=amt/YSBASE,budget=Math.max(0,free)*share,avg=amt*scale;
    const raw=V['a_'+id],has=raw!==''&&raw!=null&&!isNaN(parseFloat(raw)),actual=has?Math.max(0,n(raw))*10000:null;
    return {id,label,src,share,budget,avg,actual,diff:has?budget-actual:null};
  });
  const avgTotal=rows.reduce((s,r)=>s+r.avg,0);
  const done=rows.filter(r=>r.actual!=null),spent=done.reduce((s,r)=>s+r.actual,0),planned=done.reduce((s,r)=>s+r.budget,0);
  return {take,house,edu,ins,save,fixed,free,people,scale,rows,avgTotal,done,spent,planned,
    houseRate:take?house/take*100:0,saveRate:take?save/take*100:0,
    remain:done.length===rows.length?free-spent:null};
}
const YOSANDEF={id:'yosan',title:'毎月の予算の目安と答え合わせ',example:'手取り35万円・大人2人と子ども1人・家賃9万円',
  lead:'月の手取りと家族の人数から、食費・光熱費・日用品など費目ごとの予算の目安を出します。国の家計調査の平均とも比べられます。月末に使った金額を入れると、予算との差と、来月どこを調整すればいいかがわかります。',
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
    {id:'save',l:'先取り貯金・積立（NISA・iDeCoなど）',u:'万円',st:0.1,h:'給料が入ったらすぐ別の口座に移す金額です'}]},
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
    tips.push('予算の中には、年に数回の出費（車検・帰省・誕生日・入学など）は入っていません。1年分を書き出して12で割った額を、別に取り分けておくと、急な出費で赤字になりにくくなります。');
    const check=R.done.length?`<section class="advice"><h3>今月の答え合わせ</h3><ul>
      <li>入れた${R.done.length}つの費目で、予算${ysYen(R.planned)}円に対して<b>${ysYen(R.spent)}円</b>使いました（${R.planned-R.spent<0?'<b class="neg">'+ysYen(R.spent-R.planned)+'円オーバー</b>':'<b>'+ysYen(R.planned-R.spent)+'円残り</b>'}）。</li>
      ${R.remain!=null?`<li>全部の費目を合わせると、今月は<b class="${R.remain<0?'neg':''}">${R.remain<0?ysYen(-R.remain)+'円の赤字':ysYen(R.remain)+'円が残る'}</b>計算です。${R.remain>0?'残った分は、特別費の積立や先取り貯金に回しましょう。':'来月は、オーバーした費目の予算を見直すか、先取り貯金の額を調整しましょう。'}</li>`:''}
      ${over.length?`<li>予算をこえたのは<b>${over.map(r=>esc(r.label)).join('・')}</b>です。1か月だけなら気にしすぎず、2〜3か月続くようなら、予算の配分を変えるか、使い方を見直しましょう。</li>`:'<li>入れた費目は、すべて予算の中に収まっています。</li>'}
      <li>毎月の結果を<a href="#lifeplan">ライフプラン診断</a>の「予算と実績」に入れると、95歳までの見通しと一緒に答え合わせできます。</li></ul></section>`:'';
    return `<h2>計算結果</h2><p class="unit">入力するたびに自動で更新されます（単位：円／月）。</p>
    <div class="panels"><section class="panel"><div class="ph"><span class="nm">毎月やりくりに使える金額</span></div><div class="kv">${kvRow('手取り − 先に取り分けるお金',ysYen(R.free)+'<small>円</small>')}${kvRow('1週間あたり',ysYen(R.free/4.3)+'<small>円</small>')}</div></section>
     <section class="panel"><div class="ph"><span class="nm">先に取り分けるお金</span></div><div class="kv">${kvRow('住居費',ysYen(R.house)+'<small>円</small>')}${kvRow('学費・習い事',ysYen(R.edu)+'<small>円</small>')}${kvRow('保険料',ysYen(R.ins)+'<small>円</small>')}${kvRow('先取り貯金',ysYen(R.save)+'<small>円</small>')}</div></section></div>
    <h3 style="margin-top:22px">費目ごとの予算の目安</h3>
    <div class="cfwrap"><table class="cf fit"><thead><tr><th>費目</th><th>今月の予算</th><th>1週間あたり</th><th>全国平均（${R.people}人の目安）</th><th>使った額</th><th>予算との差</th></tr></thead><tbody>${tr}${tot}</tbody></table></div>
    <section class="advice"><h3>入力した条件で計算すると</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></section>${check}
    <div class="taxnote">費目の割合と全国平均は、${esc(YS.source)}をもとにしています（住居・教育を除く8費目）。全国平均は、平均の世帯人数（${YS.persons}人）との差を、人数の平方根で調整した目安です。家庭ごとの事情で大きく変わるので、最初の1〜2か月は目安として使い、実際の使い方に合わせて配分を変えてください。</div>`;
  },
  dock:(V,R)=>['やりくりに使える金額（月）',(R.free>0?ysYen(R.free):'0')+' 円',R.free<=0],
  related:['lifeplan','hoshou','furusato']
};
Object.assign(GDEF,{yosan:YOSANDEF});
