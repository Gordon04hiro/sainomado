/* ---------- 特別費カレンダー（tokubetsu）と 固定費の見直し（minaoshi）：単位は万円 ---------- */
const tbM=v=>(Math.round(v*10)/10).toLocaleString('ja-JP');
const TBMO=Array.from({length:12},(_,i)=>[String(i+1),(i+1)+'月']);
/* [id, 名前, 既定の月, 何年ごと, ヒント, 年4回に分けるか] */
const TBITEMS=[['kisei','帰省・旅行','8',1,'夏休み・年末年始など、1回あたりの額'],['shaken','車検','10',2,'2年に1回。整備・重量税・自賠責を含めた額'],['jidosha','自動車税','5',1,'毎年5月。台数分の合計'],['kotei','固定資産税','4',1,'持ち家の方。年税額（4月・7月・12月・2月の4回に分けて計算）',1],
 ['kaden','家電・家具の買い替え','3',1,'1年あたりの見込み（10年で冷蔵庫・洗濯機・エアコンなど）'],['kankon','冠婚葬祭','6',1,'1年あたりの見込み'],['gyouji','誕生日・クリスマス・お年玉','12',1,'1年分の合計'],['kodomo','子どもの行事・入学準備','3',1,'1年あたりの見込み（制服・ランドセル・合宿など）'],
 ['hoken','保険料の年払い','1',1,'年払いの保険・自動車保険・火災保険など'],['nenkai','年会費・年払いのサブスク','7',1,'クレジットカード・Amazonプライム・ソフトなど'],['other','その他','11',1,'タイヤ交換・医療費・家の修繕など']];
function tokubetsuCalc(V){
  const st=new Date().getMonth()+1,yr=new Date().getFullYear(),months=[];
  for(let k=0;k<120;k++){const m=(st-1+k)%12+1,y=yr+Math.floor((st-1+k)/12);let sum=0;const items=[];
    TBITEMS.forEach(([id,nm,dm,every,h,split])=>{const amt=Math.max(0,n(V[id]));if(!amt)return;const mo=Math.round(n(V[id+'M']))||+dm,ev=Math.max(1,Math.round(n(V[id+'E']))||every);
      if(split){if([4,7,12,2].includes(m)){sum+=amt/4;items.push(nm)}return}
      const off=id==='shaken'?Math.round(n(V.shakenN)):0,d=y-yr-off;if(m===mo&&d>=0&&d%ev===0){sum+=amt;items.push(nm)}});
    months.push({k,m,y,sum,items})}
  const total10=months.reduce((s,x)=>s+x.sum,0),avgM=total10/120,y1=months.slice(0,12),year1=y1.reduce((s,x)=>s+x.sum,0);
  let bal=Math.max(0,n(V.now)),minB=bal,minAt=months[0];const balLine=[];
  months.forEach(x=>{bal+=avgM-x.sum;balLine.push(bal);if(bal<minB){minB=bal;minAt=x}});
  const byItem=TBITEMS.map(([id,nm,dm,every])=>{const amt=Math.max(0,n(V[id]));const ev=Math.max(1,Math.round(n(V[id+'E']))||every);return{nm,year:amt/ev}}).filter(x=>x.year>0).sort((a,b)=>b.year-a.year);
  return{months,y1,year1,total10,avgM,balLine,minB,minAt,byItem,need:Math.max(0,-minB+Math.max(0,n(V.now)))};
}
const TOKUBETSUDEF={id:'tokubetsu',title:'特別費カレンダー',example:'帰省10万円・車検12万円（2年ごと）・自動車税4万円・固定資産税12万円など',
  lead:'帰省・車検・固定資産税・家電の買い替えなど、毎月ではないけれど必ず来る「特別費」を月ごとに並べて、1年でいくらかかるか、毎月いくら積み立てておけば赤字にならないかを計算します。',
  guide:`<p style="margin:0 0 6px">去年の<b>通帳・クレジットカードの明細</b>を1年分見返して、毎月の生活費とは別に出ていった大きめの支払いを拾うのがいちばん確実です。家計簿アプリなら「特別な支出」の費目を見てください。</p>
   <ul style="margin:0;padding-left:1.2em;font-size:13.5px;line-height:1.8"><li>金額は1回あたり（車検は2年に1回の額）。年に何回もあるものは1年分の合計を入れます。</li><li>固定資産税は年税額を入れると、4回（4・7・12・2月）に分けて計算します。</li><li>計算した「毎月の積立額」を、<a href="#yosan">毎月の予算</a>の「先に取り分けるお金」に入れると、特別費で家計が赤字になりにくくなります。</li></ul>`,
  base:()=>({now:10,kisei:10,kiseiM:'8',shaken:12,shakenM:'10',shakenN:1,jidosha:4,jidoshaM:'5',kotei:12,kaden:8,kadenM:'3',kankon:5,kankonM:'6',gyouji:5,gyoujiM:'12',kodomo:5,kodomoM:'3',hoken:6,hokenM:'1',nenkai:2,nenkaiM:'7',other:3,otherM:'11'}),
  groups:[
   {g:'今ある特別費用の貯金',f:[{id:'now',l:'特別費のために取ってあるお金',u:'万円',st:0.1,keep:true,h:'なければ0'}]},
   {g:'1年の特別費',s:'なければ0',f:TBITEMS.flatMap(([id,nm,dm,every,h,split])=>[{id,l:nm+(every>1?`（${every}年に1回）`:''),u:'万円',st:0.1,keep:true,h},...(split||id==='jidosha'?[]:[{id:id+'M',l:nm+'の月',type:'sel',o:TBMO}]),...(id==='shaken'?[{id:'shakenN',l:'次の車検',type:'sel',o:[['0','今年'],['1','来年']]}]:[])])}
  ],
  calc:V=>tokubetsuCalc(V),
  result(V,R){
    const y1=R.y1,peak=y1.reduce((a,x)=>x.sum>a.sum?x:a,y1[0]);
    const tips=[];
    tips.push(`これから1年の特別費は<b>${tbM(R.year1)}万円</b>、10年の平均で<b>年${tbM(R.avgM*12)}万円</b>です。<b>毎月${tbM(R.avgM)}万円</b>（約${Math.round(R.avgM*10000).toLocaleString('ja-JP')}円）ずつ積み立てておくと、10年分がまかなえます。`);
    tips.push(`いちばん出費が多いのは<b>${peak.m}月（${tbM(peak.sum)}万円）</b>で、${peak.items.join('・')}が重なります。`);
    tips.push(R.minB<0?`毎月${tbM(R.avgM)}万円の積立だけだと、${R.minAt.y}年${R.minAt.m}月に<b class="neg">${tbM(-R.minB)}万円足りなくなります</b>。最初に${tbM(-R.minB)}万円ほど取り分けておくと安心です。`:'毎月の積立と今の貯金で、10年間とも特別費をまかなえます。');
    if(R.byItem.length)tips.push(`1年あたりで大きいのは、${R.byItem.slice(0,3).map(x=>`${x.nm}（${tbM(x.year)}万円）`).join('、')}です。`);
    return `<h2>計算結果</h2><p class="unit">入力するたびに自動で更新されます（単位：万円）。</p>
    <div class="panels"><section class="panel"><div class="ph"><span class="nm">毎月の積立の目安</span></div><div class="kv">${kvRow('毎月',tbM(R.avgM)+'<small>万円</small>')}${kvRow('これから1年の特別費',tbM(R.year1)+'<small>万円</small>')}${kvRow('10年の合計',tbM(R.total10)+'<small>万円</small>')}${kvRow('最初に取り分けたい額',R.minB<0?tbM(-R.minB)+'<small>万円</small>':'なし')}</div></section></div>
    <section class="chartcard" style="margin-top:14px"><h3 style="font-size:16px;margin:0 0 4px">これから12か月の特別費カレンダー</h3><p class="unit" style="margin:0 0 8px">棒がその月の特別費、点線が毎月の積立額です。棒が点線を超える月に、積み立てたお金を使います。</p>
     ${vzBars({labels:y1.map(x=>x.m+'月'),bars:[{name:'その月の特別費',color:'var(--coin)',vals:y1.map(x=>x.sum)}],ref:{v:R.avgM,label:'毎月の積立'},aria:'特別費のカレンダー',rd:i=>{const x=y1[i];return `<span><b>${x.y}年${x.m}月</b></span><span>特別費 <b>${tbM(x.sum)}</b>万円</span><span>${x.items.join('・')||'なし'}</span>`}})}</section>
    <section class="chartcard"><h3 style="font-size:16px;margin:0 0 4px">毎月積み立てた場合の、特別費用の貯金の残高（10年）</h3>
     ${vzLine({xs:R.months.map(x=>x.k),series:[{name:'特別費用の貯金の残高',color:'var(--brand)',vals:R.balLine,fill:1}],xFmt:v=>{const x=R.months[Math.round(v)];return x?x.y+'':''},aria:'特別費の貯金の残高',rd:i=>{const x=R.months[i];return `<span><b>${x.y}年${x.m}月</b></span><span>残高 <b class="${R.balLine[i]<0?'neg':''}">${tbM(R.balLine[i])}</b>万円</span>`}})}</section>
    <section class="advice"><h3>入力した特別費から</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></section>`;
  },
  dock:(V,R)=>['毎月の積立の目安',tbM(R.avgM)+' 万円',R.minB<0],
  related:['yosan','minaoshi','lifeplan']
};
/* ---------- 固定費の見直し ---------- */
const MNITEMS=[['phone','スマホ・通信','家族全員分。格安プランへの変更など'],['net','インターネット回線',''],['denki','電気・ガス','料金プランや会社の変更'],['hoken','保険料','生命保険・医療保険など（年払いは12で割る）'],['car','車の費用','ローン・自動車保険・駐車場など。台数を減らす・保険の見直し'],,['sub','サブスク・会費','動画・音楽・アプリ・ジムなど'],['house','住居費','住宅ローンの借り換え・家賃の見直し'],['other','その他','新聞・習い事・お小遣いなど']];
function minaoshiCalc(V){
  const items=MNITEMS.map(([id,nm])=>({id,nm,a:Math.max(0,n(V[id])),b:V[id+'2']===''||V[id+'2']==null?Math.max(0,n(V[id])):Math.max(0,n(V[id+'2']))}));
  const save=items.reduce((s,x)=>s+(x.a-x.b),0),r=n(V.rate)/100/12,years=Math.max(1,Math.round(n(V.years))||30),xs=[],cash=[],inv=[];
  let c=0,v=0;for(let y=0;y<=years;y++){xs.push(y);cash.push(c);inv.push(v);for(let m=0;m<12;m++){c+=save;v=v*(1+r)+save}}
  return{items,save,year:save*12,years,xs,cash,inv,end:inv[years],endCash:cash[years]};
}
const MINAOSHIDEF={id:'minaoshi',title:'固定費の見直し',example:'スマホ2台で月1.6万円→0.6万円、保険を月2.4万円→1.6万円など',
  lead:'スマホ・保険・車・サブスクなど、毎月決まって出ていく固定費の「今」と「見直したあと」を入れると、1か月・1年でいくら浮くか、浮いた分を積み立て・運用すると何年後にいくらになるかを計算します。',
  guide:`<p style="margin:0 0 6px">固定費は<b>一度見直せば、何もしなくても毎月効く</b>のが強みです。通帳・クレジットカードの明細の「毎月同じ額の引き落とし」を拾ってください。</p><ul style="margin:0;padding-left:1.2em;font-size:13.5px;line-height:1.8"><li>「見直したあと」は、乗り換え先の料金表や見積もりの金額。まだ決めていなければ空欄（今のまま）で大丈夫です。</li><li>保険は、<a href="#hoshou">必要保障額の目安</a>で必要な額を確かめてから見直すと、減らしすぎ・残しすぎを防げます。</li></ul>`,
  base:()=>({phone:1.6,phone2:0.6,net:0.5,net2:'',denki:1.8,denki2:1.6,hoken:2.4,hoken2:1.6,car:3,car2:'',sub:0.8,sub2:0.4,house:9,house2:'',other:0,other2:'',rate:3,years:30}),
  groups:[
   {g:'毎月の固定費',s:'左に今、右に見直したあと（空欄なら今のまま）',f:MNITEMS.flatMap(([id,nm,h])=>[{id,l:nm+'（今）',u:'万円',st:0.1,keep:true,h},{id:id+'2',l:nm+'（見直したあと）',u:'万円',st:0.1,keep:true}])},
   {g:'浮いたお金の使い方',f:[{id:'rate',l:'積み立てて運用するときの利回り',u:'%',st:0.5,h:'預金なら0%、NISAで投資信託なら3〜4%を目安に'},{id:'years',l:'何年続けるか',u:'年'}]}
  ],
  calc:V=>minaoshiCalc(V),
  result(V,R){
    const tips=[];
    tips.push(R.save>0?`見直しで<b>毎月${tbM(R.save)}万円</b>、<b>1年で${tbM(R.year)}万円</b>浮きます。`:'「見直したあと」の欄に、乗り換え先の金額を入れてください。');
    if(R.save>0)tips.push(`浮いた分を${R.years}年間ためると<b>${tbM(R.endCash)}万円</b>、年${n(V.rate)}%で運用しながら積み立てると<b>${tbM(R.end)}万円</b>になる計算です。`);
    const top=R.items.filter(x=>x.a-x.b>0).sort((a,b)=>(b.a-b.b)-(a.a-a.b));if(top.length)tips.push(`効果が大きいのは${top.slice(0,3).map(x=>`${x.nm}（月${tbM(x.a-x.b)}万円）`).join('、')}です。`);
    tips.push('浮いたお金は、使わないうちに先取り貯金やNISAの積立に回すのがコツです。<a href="#lifeplan">ライフプラン診断</a>に反映すると、95歳までの貯蓄の変わり方も確かめられます。');
    return `<h2>計算結果</h2><p class="unit">入力するたびに自動で更新されます（単位：万円）。</p>
    <div class="panels"><section class="panel"><div class="ph"><span class="nm">見直しの効果</span></div><div class="kv">${kvRow('毎月',tbM(R.save)+'<small>万円</small>')}${kvRow('1年',tbM(R.year)+'<small>万円</small>')}${kvRow(R.years+'年で（ためるだけ）',tbM(R.endCash)+'<small>万円</small>')}${kvRow(R.years+'年で（運用しながら）',tbM(R.end)+'<small>万円</small>')}</div></section></div>
    <section class="chartcard" style="margin-top:14px"><h3 style="font-size:16px;margin:0 0 8px">費目ごとの、今と見直したあと（万円／月）</h3>${vzHBars(R.items.filter(x=>x.a>0).map(x=>({label:x.nm,a:x.a,b:x.b})),['今','見直したあと'])}</section>
    ${R.save>0?`<section class="chartcard"><h3 style="font-size:16px;margin:0 0 8px">浮いたお金の育ち方</h3>${vzLine({xs:R.xs,series:[{name:'運用しながら積み立て',color:'var(--brand)',vals:R.inv,fill:1},{name:'ためるだけ',color:'var(--muted)',vals:R.cash,dash:1}],xFmt:v=>v+'年',aria:'浮いたお金の育ち方',rd:i=>`<span><b>${R.xs[i]}年後</b></span><span>運用 <b>${tbM(R.inv[i])}</b>万円</span><span>ためるだけ <b>${tbM(R.cash[i])}</b>万円</span>`})}</section>`:''}
    <section class="advice"><h3>入力した条件で計算すると</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></section>`;
  },
  dock:(V,R)=>['浮くお金（月）',tbM(R.save)+' 万円',false],
  related:['yosan','tokubetsu','hoshou']
};
TOKUBETSUDEF.toTools=[{to:'yosan',t:'毎月の予算に入れる',d:R=>'毎月の積立額を、毎月の予算の「特別費の積立」に入れて、やりくりに使える金額を計算し直します。',v:(V,R)=>({toku:Math.round(R.avgM*10)/10})}];
TOKUBETSUDEF.toTools[0].d=(V,R)=>`毎月の積立額${tbM(R.avgM)}万円を、毎月の予算の「特別費の積立」に入れて、やりくりに使える金額を計算し直します。`;
Object.assign(GDEF,{tokubetsu:TOKUBETSUDEF,minaoshi:MINAOSHIDEF});
