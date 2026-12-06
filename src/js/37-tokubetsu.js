/* ---------- 特別費カレンダー（tokubetsu）と 固定費の見直し（minaoshi）：単位は万円 ---------- */
const tbM=v=>(Math.round(v*10)/10).toLocaleString('ja-JP');
const TBMO=Array.from({length:12},(_,i)=>[String(i+1),(i+1)+'月']);
const tbYen=v=>(Math.round(v*10000/100)*100).toLocaleString('ja-JP');
/* 質問の答えから、特別費の一覧（名前・1回の額・月・何年ごと）を作る。細かく調整の欄（x_〜）に入れた額があれば優先 */
function tbItems(V){
  const o=k=>{const x=V['x_'+k];return x===''||x==null||isNaN(parseFloat(x))?null:Math.max(0,parseFloat(x))},M=k=>Math.round(n(V['x_'+k+'M']))||0;
  const cars=Math.round(n(V.cars)),kei=V.kei==='yes',kids=Math.round(n(V.kids)),trips=Math.round(n(V.trips)),L=[];
  const add=(id,nm,amt,mos,every,off)=>{if(amt>0)L.push({id,nm,amt,mos,every:every||1,off:off||0})};
  if(cars>0){add('jidosha','自動車税',o('jidosha')??(kei?1.08:3.6)*cars,[5]);
    add('shaken','車検',o('shaken')??(kei?7:10)*cars,[M('shaken')||10],2,Math.round(n(V.shakenN)));
    add('carcare','タイヤ・点検など車の手入れ',o('carcare')??2*cars,[M('carcare')||11])}
  if(V.home==='own'){const t=o('kotei')??Math.max(0,n(V.koteiAmt));if(t>0)L.push({id:'kotei',nm:'固定資産税',amt:t/4,mos:[4,7,12,2],every:1,off:0})}
  if(trips>0){const mos=trips===1?[8]:trips===2?[8,12]:[3,8,12],amt=o('trip')??Math.max(0,n(V.tripAmt));mos.forEach((m,i)=>add('trip'+i,'帰省・旅行',amt,[i===0&&M('trip')?M('trip'):m]))}
  if(kids>0)add('kodomo','子どもの行事・入学準備',o('kodomo')??3*kids,[M('kodomo')||3]);
  add('gyouji','誕生日・クリスマス・お年玉',o('gyouji')??(kids>0?1+1.5*kids:2),[12]);
  const tk=o('tsukiai')??n(V.tsukiai);add('tsukiai','冠婚葬祭・お付き合い',tk/2,[6]);add('tsukiai2','冠婚葬祭・お付き合い',tk/2,[11]);
  add('kaden','家電・家具の買い替え',o('kaden')??n(V.kaden),[M('kaden')||3]);
  add('nenpay','年払いの保険・会費',o('nenpay')??n(V.nenpay),[M('nenpay')||1]);
  add('other','その他',o('other')??0,[M('other')||9]);
  return L;
}
function tokubetsuCalc(V){
  const st=new Date().getMonth()+1,yr=new Date().getFullYear(),L=tbItems(V),months=[];
  for(let k=0;k<120;k++){const m=(st-1+k)%12+1,y=yr+Math.floor((st-1+k)/12);let sum=0;const items=[];
    L.forEach(it=>{const d=y-yr-it.off;if(it.mos.includes(m)&&d>=0&&d%it.every===0){sum+=it.amt;items.push(it.nm+' '+tbYen(it.amt)+'円')}});
    months.push({k,m,y,sum,items})}
  const total10=months.reduce((s,x)=>s+x.sum,0),avgM=total10/120,y1=months.slice(0,12),year1=y1.reduce((s,x)=>s+x.sum,0);
  let bal=Math.max(0,n(V.now)),minB=bal,minAt=months[0];months.forEach(x=>{bal+=avgM-x.sum;if(bal<minB){minB=bal;minAt=x}});
  const byItem={};L.forEach(it=>{byItem[it.nm]=(byItem[it.nm]||0)+it.amt*it.mos.length/it.every});
  const kt=L.find(it=>it.id==='kotei'),koteiM=kt?kt.amt*4/12:0;
  return{months,y1,year1,total10,avgM,koteiM,minB,minAt,byItem:Object.entries(byItem).map(([nm,year])=>({nm,year})).sort((a,b)=>b.year-a.year),items:L};
}
const TOKUBETSUDEF={id:'tokubetsu',title:'特別費カレンダー',example:'車1台・持ち家・帰省は年2回・子ども1人',
  lead:'いくつかの質問に答えるだけで、帰省・車検・固定資産税など「毎月ではないけれど必ず来る出費」を月ごとに並べ、毎月いくら取り分けておけば慌てないかを計算します。金額は答えから目安を自動で入れます。',
  base:()=>({cars:'1',kei:'no',home:'own',koteiAmt:12,trips:'2',tripAmt:8,kids:'1',tsukiai:'6',kaden:'5',nenpay:'3',now:0,detail:'no',shakenN:'1'}),
  groups:[
   {g:'かんたん質問',s:'選ぶだけで、金額の目安が自動で入ります',f:[
    {id:'cars',l:'車は何台ありますか',type:'sel',o:[['0','持っていない'],['1','1台'],['2','2台'],['3','3台']]},
    {id:'kei',l:'車の種類',type:'sel',o:[['no','普通車'],['yes','軽自動車']],show:V=>n(V.cars)>0},
    {id:'shakenN',l:'次の車検は',type:'sel',o:[['0','今年（これから12か月のうち）'],['1','来年']],show:V=>n(V.cars)>0},
    {id:'home',l:'住まいは',type:'sel',o:[['rent','賃貸'],['own','持ち家']]},
    {id:'koteiAmt',l:'固定資産税（1年分）',u:'万円',st:0.1,keep:true,h:'毎年5月ごろに届く納税通知書の金額。わからなければ戸建てで10〜15万円が目安',show:V=>V.home==='own'},
    {id:'trips',l:'帰省や旅行は年に何回',type:'sel',o:[['0','ほとんど行かない'],['1','年1回（夏など）'],['2','年2回（夏と年末年始）'],['3','年3回以上']]},
    {id:'tripAmt',l:'1回あたりの予算',u:'万円',st:1,keep:true,h:'交通費・宿・おみやげを含めて',show:V=>n(V.trips)>0},
    {id:'kids',l:'子どもの人数',type:'sel',o:[['0','いない'],['1','1人'],['2','2人'],['3','3人'],['4','4人以上']]},
    {id:'tsukiai',l:'冠婚葬祭・お付き合いは',type:'sel',o:[['3','少なめ（年3万円くらい）'],['6','ふつう（年6万円くらい）'],['12','多め（年12万円くらい）']]},
    {id:'kaden',l:'家電・家具の買い替えに備える',type:'sel',o:[['0','備えない'],['5','年5万円（10年で冷蔵庫・洗濯機・エアコン）'],['10','年10万円（多め）']]},
    {id:'nenpay',l:'年払いの保険・会費は',type:'sel',o:[['0','ない・わからない'],['3','年3万円くらい'],['6','年6万円くらい'],['12','年12万円くらい']]},
    {id:'detail',l:'金額や月を細かく変えたい',type:'sel',o:[['no','このままでいい'],['yes','細かく調整する']]}]},
   {g:'細かく調整する（任意）',s:'空欄なら、上の答えから自動で計算します',f:[
    {id:'now',l:'特別費のために、もう取ってあるお金',u:'万円',st:0.1,keep:true,show:V=>V.detail==='yes'},
    ...[['jidosha','自動車税（合計）'],['shaken','車検（1回・合計）'],['carcare','車の手入れ（年）'],['kotei','固定資産税（年）'],['trip','帰省・旅行（1回）'],['kodomo','子どもの行事（年）'],['gyouji','誕生日・クリスマス・お年玉（年）'],['tsukiai','冠婚葬祭（年）'],['kaden','家電・家具（年）'],['nenpay','年払いの保険・会費（年）'],['other','その他（年）']].map(([id,l])=>({id:'x_'+id,l,u:'万円',st:0.1,keep:true,show:V=>V.detail==='yes'})),
    ...[['shaken','車検の月'],['trip','1回目の帰省・旅行の月'],['kodomo','子どもの行事の月'],['kaden','家電の買い替えの月'],['nenpay','年払いの月'],['other','その他の月']].map(([id,l])=>({id:'x_'+id+'M',l,type:'sel',o:[['0','おまかせ'],...TBMO],show:V=>V.detail==='yes'}))]}
  ],
  calc:V=>tokubetsuCalc(V),
  result(V,R){
    const y1=R.y1,peak=y1.reduce((a,x)=>x.sum>a.sum?x:a,y1[0]),yen=v=>tbYen(v)+'<small>円</small>';
    const list=y1.filter(x=>x.sum>0).map(x=>`<tr><th>${x.y}年${x.m}月</th><td style="text-align:left">${x.items.join('、')}</td><td><b>${tbYen(x.sum)}円</b></td></tr>`).join('');
    return `<h2>計算結果</h2>
    <section class="panel" style="text-align:center;padding:18px 14px"><div class="unit">給料が入ったら、特別費用の口座へ</div><div style="font-size:32px;font-weight:800;color:var(--brand);margin:4px 0">毎月 ${tbYen(R.avgM)}円</div><div class="unit">これから1年の特別費は約${tbYen(R.year1)}円。10年の平均を12か月でならした額です。</div></section>
    <section class="chartcard" style="margin-top:14px"><h3 style="font-size:16px;margin:0 0 4px">これから12か月の特別費カレンダー</h3><p class="unit" style="margin:0 0 8px">オレンジの棒が大きい月に、取り分けておいたお金を使います。点線が毎月取り分ける額です。</p>
     ${vzBars({labels:y1.map(x=>x.m+'月'),bars:[{name:'その月の特別費（万円）',color:'var(--coin)',vals:y1.map(x=>x.sum)}],ref:{v:R.avgM,label:'毎月取り分ける額'},aria:'特別費のカレンダー',rd:i=>{const x=y1[i];return `<span><b>${x.y}年${x.m}月</b></span><span><b>${tbYen(x.sum)}</b>円</span><span>${x.items.join('・')||'なし'}</span>`}})}</section>
    <section class="advice"><h3>ポイント</h3><ul>
     <li>いちばん大きいのは<b>${peak.m}月（約${tbYen(peak.sum)}円）</b>です。この月にあわてないよう、毎月${tbYen(R.avgM)}円を生活費とは別の口座に移しておきましょう。</li>
     ${R.minB<0?`<li>取り分けを今月から始めると、${R.minAt.y}年${R.minAt.m}月に約${tbYen(-R.minB)}円足りなくなります。ボーナスなどから<b>最初に${tbYen(-R.minB)}円</b>入れておくと安心です。</li>`:''}
     <li>金額は質問の答えから入れた目安です。実際の金額がわかるものは「細かく調整する」で直せます。</li></ul></section>
    <h3 style="margin-top:22px">これから1年の特別費の一覧</h3>
    <div class="cfwrap"><table class="cf fit"><thead><tr><th>月</th><th style="text-align:left">内容</th><th>金額</th></tr></thead><tbody>${list||'<tr><td colspan="3">ありません</td></tr>'}</tbody></table></div>`;
  },
  dock:(V,R)=>['毎月取り分ける額',tbYen(R.avgM)+' 円',R.minB<0],
  related:['yosan','minaoshi','lifeplan']
};
/* ---------- 固定費の見直し ---------- */
const MNITEMS=[['phone','スマホ・通信','家族全員分。格安プランへの変更など'],['net','インターネット回線',''],['denki','電気・ガス','料金プランや会社の変更'],['hoken','保険料','生命保険・医療保険など（年払いは12で割る）'],['car','車の費用','ローン・自動車保険・駐車場など。台数を減らす・保険の見直し'],['sub','サブスク・会費','動画・音楽・アプリ・ジムなど'],['house','住居費','住宅ローンの借り換え・家賃の見直し'],['other','その他','新聞・習い事・お小遣いなど']];
/* 質問の答えから、費目ごとの「今」と「見直したあと」を作る。細かく調整の欄（x_〜）があれば優先 */
function mnPairs(V){
  const o=k=>{const x=V['x_'+k];return x===''||x==null||isNaN(parseFloat(x))?null:Math.max(0,parseFloat(x))};
  const ph=Math.round(n(V.phones)),big=V.carrier==='big',P={};
  P.phone=[ph*(big?0.75:0.25),ph*0.25,big&&ph?`${ph}台を格安プラン（1台月2,500円くらい）にする`:''];
  P.net=[0,0,''];
  const ene=Math.max(0,n(V.energy));P.denki=[ene,V.energyDo==='yes'?ene*0.93:ene,V.energyDo==='yes'?'電気・ガスの料金プランや会社を見直す（7%くらい安く）':''];
  const ins=Math.max(0,n(V.insAmt));P.hoken=[ins,V.insDo==='yes'?ins*0.75:ins,V.insDo==='yes'?'必要保障額に合わせて保険を見直す（2〜3割安く）':''];
  const cars=Math.round(n(V.cars)),carNow=cars*3;P.car=[carNow,V.carDo==='one'&&cars>0?carNow-3:V.carDo==='hoken'&&cars>0?carNow-0.3*cars:carNow,V.carDo==='one'&&cars>0?'車を1台減らす（駐車場・保険・税金・ガソリンなどで月3万円くらい）':V.carDo==='hoken'&&cars>0?'自動車保険を見直す（1台月3,000円くらい）':''];
  const sub=Math.max(0,n(V.subAmt));P.sub=[sub,V.subDo==='yes'?sub/2:sub,V.subDo==='yes'?'使っていないサブスクをやめる（半分に）':''];
  P.house=[0,0,''];P.other=[0,0,''];
  return MNITEMS.map(([id,nm])=>{const p=P[id]||[0,0,''],a=o(id)??p[0],b=o(id+'2')??(o(id)!=null&&!p[2]?a:p[1]);return{id,nm,a,b,todo:p[2]}});
}
function minaoshiCalc(V){
  const items=mnPairs(V);
  const save=items.reduce((s,x)=>s+(x.a-x.b),0),r=n(V.rate)/100/12,years=Math.max(1,Math.round(n(V.years))||30),xs=[],cash=[],inv=[];
  let c=0,v=0;for(let y=0;y<=years;y++){xs.push(y);cash.push(c);inv.push(v);for(let m=0;m<12;m++){c+=save;v=v*(1+r)+save}}
  return{items,save,year:save*12,years,xs,cash,inv,end:inv[years],endCash:cash[years]};
}
const MINAOSHIDEF={id:'minaoshi',title:'固定費の見直し',example:'スマホ2台（大手キャリア）・保険料 月2万円・車1台・サブスク 月6,000円',
  lead:'いくつかの質問に答えて「見直す」を選ぶだけで、毎月・毎年いくら浮くか、浮いたお金を積み立てると何年後にいくらになるかがわかります。金額は答えから目安を自動で入れます。',
  base:()=>({phones:'2',carrier:'big',energy:1.5,energyDo:'yes',insAmt:2,insDo:'yes',cars:'1',carDo:'hoken',subAmt:0.6,subDo:'yes',rate:3,years:30,detail:'no'}),
  groups:[
   {g:'かんたん質問',s:'今の状況と、見直すかどうかを選んでください',f:[
    {id:'phones',l:'スマホは家族で何台',type:'sel',o:[['0','0台'],['1','1台'],['2','2台'],['3','3台'],['4','4台'],['5','5台']]},
    {id:'carrier',l:'今のスマホのプラン',type:'sel',o:[['big','大手キャリア（ドコモ・au・ソフトバンク）'],['cheap','格安プラン・格安SIM']],show:V=>n(V.phones)>0},
    {id:'energy',l:'電気代＋ガス代（月）',u:'万円',st:0.1,keep:true,h:'1年の平均。わからなければ1.5万円くらい'},
    {id:'energyDo',l:'電気・ガスのプランを見直す',type:'sel',o:[['yes','見直す'],['no','見直さない']]},
    {id:'insAmt',l:'保険料（月）',u:'万円',st:0.1,keep:true,h:'生命保険・医療保険・がん保険などの合計'},
    {id:'insDo',l:'保険を見直す',type:'sel',o:[['yes','必要な保障に合わせて見直す'],['no','見直さない']]},
    {id:'cars',l:'車は何台',type:'sel',o:[['0','持っていない'],['1','1台'],['2','2台'],['3','3台']]},
    {id:'carDo',l:'車の見直し',type:'sel',o:[['no','見直さない'],['hoken','自動車保険を見直す'],['one','1台減らす']],show:V=>n(V.cars)>0},
    {id:'subAmt',l:'サブスク・会費（月）',u:'万円',st:0.1,keep:true,h:'動画・音楽・アプリ・ジム・オンラインサービスなど'},
    {id:'subDo',l:'使っていないサブスクをやめる',type:'sel',o:[['yes','やめる'],['no','このまま']]},
    {id:'detail',l:'金額を細かく変えたい',type:'sel',o:[['no','このままでいい'],['yes','細かく調整する']]}]},
   {g:'細かく調整する（任意）',s:'空欄なら、上の答えから自動で計算します（万円／月）',f:MNITEMS.flatMap(([id,nm,h])=>[{id:'x_'+id,l:nm+'（今）',u:'万円',st:0.1,keep:true,h,show:V=>V.detail==='yes'},{id:'x_'+id+'2',l:nm+'（見直したあと）',u:'万円',st:0.1,keep:true,show:V=>V.detail==='yes'}])},
   {g:'浮いたお金の使い方',f:[{id:'rate',l:'積み立てて運用するときの利回り',u:'%',st:0.5,h:'預金なら0%、NISAで投資信託なら3〜4%を目安に'},{id:'years',l:'何年続けるか',u:'年'}]}
  ],
  calc:V=>minaoshiCalc(V),
  result(V,R){
    const yen=v=>(Math.round(v*100)*100).toLocaleString('ja-JP'),todo=R.items.filter(x=>x.a-x.b>0);
    return `<h2>計算結果</h2>
    <section class="panel" style="text-align:center;padding:18px 14px"><div class="unit">見直しで浮くお金</div><div style="font-size:32px;font-weight:800;color:var(--brand);margin:4px 0">毎月 ${yen(R.save)}円</div><div class="unit">1年で${yen(R.year)}円。${R.save>0?`${R.years}年積み立てて運用すると約${tbM(R.end)}万円（年${n(V.rate)}%の場合）`:''}</div></section>
    ${todo.length?`<section class="advice" style="margin-top:14px"><h3>やることリスト（効果の大きい順）</h3><ul>${todo.sort((a,b)=>(b.a-b.b)-(a.a-a.b)).map(x=>`<li><b>${x.todo||x.nm+'を見直す'}</b>：毎月 約${yen(x.a-x.b)}円${x.id==='hoken'?'（<a href="#hoshou">必要保障額の目安</a>で、減らしすぎていないか確かめてから）':''}</li>`).join('')}</ul></section>`:'<section class="advice" style="margin-top:14px"><h3>見直す項目を選んでください</h3><ul><li>上の質問で「見直す」を選ぶと、浮くお金が出ます。</li></ul></section>'}
    <section class="chartcard"><h3 style="font-size:16px;margin:0 0 8px">費目ごとの、今と見直したあと（万円／月）</h3>${vzHBars(R.items.filter(x=>x.a>0).map(x=>({label:x.nm,a:x.a,b:x.b})),['今','見直したあと'])}</section>
    ${R.save>0?`<section class="chartcard"><h3 style="font-size:16px;margin:0 0 8px">浮いたお金の育ち方</h3>${vzLine({xs:R.xs,series:[{name:'運用しながら積み立て',color:'var(--brand)',vals:R.inv,fill:1},{name:'ためるだけ',color:'var(--muted)',vals:R.cash,dash:1}],xFmt:v=>v+'年',aria:'浮いたお金の育ち方',rd:i=>`<span><b>${R.xs[i]}年後</b></span><span>運用 <b>${tbM(R.inv[i])}</b>万円</span><span>ためるだけ <b>${tbM(R.cash[i])}</b>万円</span>`})}</section>`:''}
    <p class="unit">金額は一般的な目安です。実際の料金は、乗り換え先の料金表や見積もりで確かめて「細かく調整する」に入れてください。浮いたお金は、使わないうちに先取り貯金やNISAの積立に回すのがコツです。</p>`;
  },
  dock:(V,R)=>['浮くお金（月）',(Math.round(R.save*100)*100).toLocaleString('ja-JP')+' 円',false],
  related:['yosan','tokubetsu','hoshou']
};
TOKUBETSUDEF.toTools=[{to:'yosan',t:'毎月の予算に入れる',d:R=>'毎月の積立額を、毎月の予算の「特別費の積立」に入れて、やりくりに使える金額を計算し直します。',v:(V,R)=>({toku:Math.round(R.avgM*10)/10})}];
TOKUBETSUDEF.toTools[0].d=(V,R)=>`毎月の積立額${tbM(R.avgM)}万円を、毎月の予算の「特別費の積立」に入れて、やりくりに使える金額を計算し直します。`;
Object.assign(GDEF,{tokubetsu:TOKUBETSUDEF,minaoshi:MINAOSHIDEF});
