/* ---------- 損益分岐点と利益計画（rieki）：単位は万円 ---------- */
const rkM=v=>(Math.round(v*10)/10).toLocaleString('ja-JP');
const rkP=v=>v==null||!isFinite(v)?'—':(Math.round(v*10)/10).toFixed(1);
function riekiCalc(V){
  const uri=Math.max(0,n(V.uri)),hendo=Math.max(0,n(V.hendo)),kotei=Math.max(0,n(V.kotei)),target=n(V.target),days=Math.max(1,n(V.days));
  const gen=uri-hendo,mr=uri>0?gen/uri:0,profit=gen-kotei,bep=mr>0?kotei/mr:null,need=mr>0?(kotei+target)/mr:null,gap=target-profit;
  const lev={price:uri>0?gap/uri*100:null,qty:gen>0?gap/gen*100:null,vcost:hendo>0?gap/hendo*100:null,fcost:gap,fcostP:kotei>0?gap/kotei*100:null};
  const p=n(V.price)/100,q=n(V.qty)/100,v=n(V.vcost)/100,f=n(V.fcost);
  const uri2=uri*(1+p)*(1+q),hendo2=hendo*(1+q)*(1+v),kotei2=kotei+f,profit2=uri2-hendo2-kotei2,mr2=uri2>0?(uri2-hendo2)/uri2:0,bep2=mr2>0?kotei2/mr2:null;
  const cut=[3,5,10,20].map(d=>({d,q:mr*100>d?d/(mr*100-d)*100:null}));
  return{uri,hendo,kotei,target,days,gen,mr,profit,bep,need,gap,lev,uri2,hendo2,kotei2,profit2,bep2,cut,safety:bep!=null&&uri>0?(1-bep/uri)*100:null};
}
const RIEKIDEF={id:'rieki',title:'損益分岐点と利益計画',example:'売上3,000万円・変動費1,200万円・固定費1,600万円・目標利益300万円',
  lead:'売上と費用を「売上に比例する費用（変動費）」と「売上がなくてもかかる費用（固定費）」に分けて、赤字にならない売上、1日あたりの目標、目標の利益に届くための値上げ・数量・コスト削減の必要額を計算します。',
  guide:`<p style="margin:0 0 8px">決算書の費用を、<b>変動費</b>と<b>固定費</b>の2つに分けるのがこのツールのいちばん大事なところです。法人は損益計算書と「販売費及び一般管理費の内訳書」、個人事業主は青色申告決算書の1ページ目の経費の内訳を見ながら分けてください。</p>
   <div class="cfwrap"><table class="cf fit"><thead><tr><th>分け方</th><th style="text-align:left">主な勘定科目</th></tr></thead><tbody>
    <tr><th>変動費</th><td style="text-align:left">売上原価（仕入・材料費）、外注費、荷造運賃、販売手数料・決済手数料、商品の配送料など。<b>売上が倍になったら、ほぼ倍になる費用</b></td></tr>
    <tr><th>固定費</th><td style="text-align:left">役員報酬・給料・賞与・法定福利費、地代家賃、減価償却費、リース料、保険料、通信費、広告宣伝費、支払利息など。<b>売上が0でもかかる費用</b></td></tr>
    <tr><th>迷う科目</th><td style="text-align:left">水道光熱費・消耗品費・パートの時給など。<b>迷ったら固定費</b>に入れると、損益分岐点が高めに出る「安全側」の計算になります</td></tr></tbody></table></div>
   <ul style="margin:10px 0 0;padding-left:1.2em;font-size:13.5px;line-height:1.8">
    <li><b>簡単にするなら：</b>変動費＝売上原価、固定費＝販売費及び一般管理費（個人は経費の計）＋支払利息、でもおおよその目安になります。<a href="#kessan">決算書かんたん診断</a>から、この分け方で数字を引き継げます。</li>
    <li><b>年の途中なら：</b>試算表（月次の決算書）の累計を12か月分に直して入れると、今年の見通しがわかります。</li>
    <li>目標の利益は、借入の元金返済や、将来の投資・賞与に必要な額から逆算するのがおすすめです。</li></ul>`,
  base:()=>({uri:3000,hendo:1200,kotei:1600,target:300,days:22,price:3,qty:0,vcost:0,fcost:0}),
  groups:[
   {g:'今の売上と費用（1年）',f:[
    {id:'uri',l:'売上高',u:'万円',st:0.1,h:'損益計算書の「売上高」（個人：「売上（収入）金額」）'},
    {id:'hendo',l:'変動費',u:'万円',st:0.1,h:'売上原価・外注費・運賃・販売手数料など、売上に比例する費用'},
    {id:'kotei',l:'固定費',u:'万円',st:0.1,h:'人件費・家賃・減価償却費・リース料・支払利息など、売上がなくてもかかる費用'}]},
   {g:'目標',f:[
    {id:'target',l:'目標の利益（年）',u:'万円',st:0.1,h:'借入の元金返済が年300万円なら、税金を考えて400〜450万円くらいの利益が必要、のように逆算します'},
    {id:'days',l:'1か月の営業日数',u:'日',h:'1日あたりの目標売上の計算に使います'}]},
   {g:'もしもの作戦',s:'組み合わせて試せます',f:[
    {id:'price',l:'値上げ',u:'%',st:0.5,h:'マイナスにすると値下げ'},
    {id:'qty',l:'販売数・客数の増減',u:'%',st:0.5},
    {id:'vcost',l:'仕入れ・外注の単価の増減',u:'%',st:0.5,h:'仕入れ値が上がるならプラス'},
    {id:'fcost',l:'固定費の増減（年）',u:'万円',st:1,h:'人を1人雇うなら＋、家賃を下げるなら−'}]}
  ],
  calc:V=>riekiCalc(V),
  result(V,R){
    const neg=v=>v<0?' class="neg"':'';
    if(R.mr<=0)return `<h2>計算結果</h2><section class="advice"><h3>変動費が売上以上になっています</h3><ul><li>売るほど赤字が増える状態です。値決め（売値）か、変動費の分け方を確かめてください。</li></ul></section>`;
    const tips=[];
    tips.push(`売上から変動費を引いた<b>限界利益</b>は${rkM(R.gen)}万円（売上の${rkP(R.mr*100)}%）。ここから固定費${rkM(R.kotei)}万円をまかなって、残りが利益${rkM(R.profit)}万円です。`);
    tips.push(`<b>赤字にならない売上（損益分岐点）は年${rkM(R.bep)}万円</b>、1か月${rkM(R.bep/12)}万円、1日あたり約${rkM(R.bep/12/R.days)}万円です。${R.safety>=0?`今の売上は損益分岐点を${rkP(R.safety)}%上回っています（安全余裕率）。`:'今の売上は損益分岐点に届いていません。'}`);
    if(R.gap>0)tips.push(`目標の利益${rkM(R.target)}万円まで<b>あと${rkM(R.gap)}万円</b>。必要な売上は年${rkM(R.need)}万円（1日あたり約${rkM(R.need/12/R.days)}万円）です。1つの作戦だけで届かせるなら、<b>値上げ${rkP(R.lev.price)}%</b>、<b>販売数${rkP(R.lev.qty)}%増</b>、<b>仕入れ・外注の単価${rkP(R.lev.vcost)}%減</b>、<b>固定費${rkM(R.lev.fcost)}万円減</b>のどれかです。`);
    else tips.push(`今の売上で、目標の利益${rkM(R.target)}万円を<b>${rkM(-R.gap)}万円上回っています</b>。`);
    tips.push(`同じ1%でも、値上げの効果がいちばん大きく出ます（値上げ分はそのまま利益になるため）。逆に、<b>値下げは怖い</b>：${rkP(R.mr*100)}%の限界利益率で5%値下げすると、利益を保つには販売数を${rkP(R.cut[1].q)}%増やす必要があります。`);
    const xmax=Math.max(R.uri,R.need||0,R.bep||0,R.uri2)*1.3,xs=[];for(let i=0;i<=60;i++)xs.push(Math.round(xmax*i/60));
    const vr=R.hendo/Math.max(1,R.uri);
    const levRows=[['値上げ',R.lev.price,'%'],['販売数を増やす',R.lev.qty,'%'],['仕入れ単価を下げる',R.lev.vcost,'%'],['固定費を減らす',R.lev.fcostP,'%']];
    return `<h2>計算結果</h2><p class="unit">入力するたびに自動で更新されます（単位：万円）。</p>
    <div class="panels"><section class="panel"><div class="ph"><span class="nm">赤字にならない売上</span></div><div class="kv">${kvRow('1年',rkM(R.bep)+'<small>万円</small>')}${kvRow('1か月',rkM(R.bep/12)+'<small>万円</small>')}${kvRow('1日あたり',rkM(R.bep/12/R.days)+'<small>万円</small>')}${kvRow('安全余裕率',rkP(R.safety)+'<small>%</small>')}</div></section>
     <section class="panel"><div class="ph"><span class="nm">目標の利益 ${rkM(R.target)}万円には</span></div><div class="kv">${kvRow('今の利益',rkM(R.profit)+'<small>万円</small>')}${kvRow('必要な売上（年）',rkM(R.need)+'<small>万円</small>')}${kvRow('1日あたり',rkM(R.need/12/R.days)+'<small>万円</small>')}${kvRow('あと',R.gap>0?rkM(R.gap)+'<small>万円</small>':'達成')}</div></section></div>
    <section class="chartcard" style="margin-top:14px"><h3 style="font-size:16px;margin:0 0 4px">売上と費用の関係（損益分岐点図）</h3><p class="unit" style="margin:0 0 8px">売上の線が費用の線を上回ったところから黒字。線が交わる点が損益分岐点です。</p>
     ${vzLine({xs,series:[{name:'売上高',color:'var(--brand)',vals:xs},{name:'費用（固定費＋変動費）',color:'var(--coin)',vals:xs.map(x=>R.kotei+x*vr),dash:1},{name:'利益',color:'var(--planC)',vals:xs.map(x=>x-R.kotei-x*vr)}],
       marks:[{x:R.bep,label:'損益分岐点'},{x:R.uri,label:'今の売上'},...(R.gap>0?[{x:R.need,label:'目標'}]:[])],xFmt:v=>rkM(v),xUnit:'売上（万円）',aria:'損益分岐点図',
       rd:i=>{const x=xs[i],p=x-R.kotei-x*vr;return `<span>売上 <b>${rkM(x)}</b>万円</span><span>費用 <b>${rkM(R.kotei+x*vr)}</b>万円</span><span>利益 <b class="${p<0?'neg':''}">${rkM(p)}</b>万円</span>`}})}</section>
    ${R.gap>0?`<section class="chartcard"><h3 style="font-size:16px;margin:0 0 8px">目標に届くための、1つの作戦あたりの必要な変化（%）</h3>${vzHBars(levRows.filter(r=>r[1]!=null).map(r=>({label:r[0],a:Math.max(0,r[1])})),['必要な変化（%）'])}<p class="unit" style="margin:6px 0 0">棒が短いほど、少しの変化で届く作戦です。</p></section>`:''}
    <section class="advice"><h3>入力した条件で計算すると</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></section>
    <section class="chartcard"><h3 style="font-size:16px;margin:0 0 8px">もしもの作戦を組み合わせると</h3>
     <div class="cfwrap"><table class="cf fit"><thead><tr><th></th><th>売上</th><th>変動費</th><th>固定費</th><th>利益</th><th>損益分岐点</th></tr></thead><tbody>
      <tr><th>今</th><td>${rkM(R.uri)}</td><td>${rkM(R.hendo)}</td><td>${rkM(R.kotei)}</td><td><b${neg(R.profit)}>${rkM(R.profit)}</b></td><td>${rkM(R.bep)}</td></tr>
      <tr style="background:rgba(232,111,46,.12)"><th>作戦のあと</th><td>${rkM(R.uri2)}</td><td>${rkM(R.hendo2)}</td><td>${rkM(R.kotei2)}</td><td><b${neg(R.profit2)}>${rkM(R.profit2)}</b></td><td>${R.bep2==null?'—':rkM(R.bep2)}</td></tr></tbody></table></div>
     <p style="margin:8px 0 0">作戦のあとの利益は<b${neg(R.profit2-R.profit)}>${R.profit2-R.profit>=0?'＋':''}${rkM(R.profit2-R.profit)}万円</b>${R.target?`、目標まで${R.profit2>=R.target?'<b>届きます</b>':'あと'+rkM(R.target-R.profit2)+'万円'}`:''}。</p></section>
    <h3 style="margin-top:22px">値下げをしたとき、利益を保つのに必要な販売数の増加</h3>
    <div class="cfwrap"><table class="cf fit"><thead><tr><th>値下げ</th>${R.cut.map(c=>`<th>${c.d}%</th>`).join('')}</tr></thead><tbody><tr><th>必要な販売数の増加</th>${R.cut.map(c=>`<td><b>${c.q==null?'利益が出ない':'+'+rkP(c.q)+'%'}</b></td>`).join('')}</tr></tbody></table></div>
    <div class="taxnote">変動費と固定費の分け方で結果は変わります。ここでの利益は、税金を引く前の利益（経常利益に近いもの）です。販売数を増やすと、実際には人手や設備（固定費）が増えることもあるので、作戦の組み合わせで確かめてください。</div>`;
  },
  dock:(V,R)=>['損益分岐点の売上（年）',R.bep==null?'—':rkM(R.bep)+' 万円',R.profit<0],
  related:['kessan','yojitsu','shikin']
};
Object.assign(GDEF,{rieki:RIEKIDEF});
