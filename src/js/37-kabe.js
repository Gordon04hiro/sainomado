/* ---------- 年収の壁シミュレーター（kabe）：数値は content/rules.yml の kabe と salary ---------- */
const KB=CFG.kabe;
const kbYen=v=>(Math.round(v*100)*100).toLocaleString('ja-JP');           // 万円 → 円（100円単位）
const kbKyuyo=g=>{const C=CFG.salary,r=C.ded.find(x=>g<=x[0])||C.ded[C.ded.length-1];return Math.max(0,g-Math.max(C.min,g*r[1]/100+r[2]))};
const kbItax=t=>{const B=CFG.retire.brackets,b=B.find(x=>t<=x[0])||B[B.length-1];return Math.max(0,(t*b[1]/100-b[2])*1.021)};
const kbScale=(v,k)=>k>=1?v:Math.ceil(v*k-1e-9);
/* 社会保険の入り方：emp＝勤務先の社会保険、fuyou＝扶養のまま、kokuho＝国民年金・国民健康保険 */
const kbIns=(V,x)=>V.work==='full'||(V.work==='mid'&&V.big==='yes')?'emp':(V.role==='spouse'&&x<KB.fuyou?'fuyou':'kokuho');
function kbSelf(V,x){
  const o40=V.age==='o40',ins=kbIns(V,x),kyuyo=kbKyuyo(x);let soc=0,pen=0;
  if(ins==='emp'){const m=x/12;soc=(Math.max(m,KB.kounenMin)*KB.kounen+Math.max(m,KB.kenpoMin)*(KB.kenpo+KB.shien+(o40?KB.kaigo:0)))/100*12;
    pen=Math.max(m,KB.kounenMin)*12*CFG.pension.rate/1000}
  else if(ins==='kokuho'){let kinto=KB.kokuhoKinto+(o40?KB.kokuhoKaigo[1]:0);
    if(V.role!=='spouse'){const s=kyuyo;kinto*=s<=43?0.3:s<=73.5?0.5:s<=99?0.8:1}   // 単身世帯の均等割の軽減（7割・5割・2割）
    soc=KB.nenkin+Math.max(0,kyuyo-KB.resBasic)*(KB.kokuhoRate+(o40?KB.kokuhoKaigo[0]:0))/100+kinto}
  if(V.work!=='short')soc+=x*KB.koyo/100;
  const itax=kbItax(Math.max(0,Math.floor((kyuyo-soc-basicDed(kyuyo))*10)/10));
  const rtax=kyuyo<=KB.resLimit?0:Math.max(0,Math.floor(Math.max(0,kyuyo-soc-KB.resBasic)*10)/10*0.1-KB.adj)+KB.kinto;
  return{x,ins,kyuyo,soc,itax,rtax,pen,net:x-soc-itax-rtax};
}
/* 配偶者（扶養している人）の所得税＋住民税。s は働く人の合計所得 */
function kbPartnerTax(P,s){
  const kP=kbKyuyo(P),socP=P*CFG.salary.social/100,e=KB.earner.find(x=>kP<=x[0]),k=e?e[1]:0;
  let dI=0,dR=0;
  if(k>0){if(s<=KB.spLimit){dI=KB.spDed[0];dR=KB.spDed[1]}else{const t=KB.spSp.find(x=>s<=x[0]);if(t){dI=t[1];dR=t[2]}}}
  dI=kbScale(dI,k);dR=kbScale(dR,k);
  const it=kbItax(Math.max(0,Math.floor(kP-socP-basicDed(kP)-dI))),rs=Math.max(0,Math.floor(kP-socP-KB.resBasic-dR))*0.1;
  return it+rs;
}
function kbHouse(V,x){
  const me=kbSelf(V,x);let ptax=0,teate=0;
  if(V.role==='spouse'){const P=Math.max(0,n(V.partner));ptax=kbPartnerTax(P,me.kyuyo)-kbPartnerTax(P,0);
    const lim=Math.round(n(V.teateLimit));if(lim>0&&x>lim)teate=Math.max(0,n(V.teate))*12}
  return{...me,ptax,teate,house:me.net-ptax-teate};
}
function kabeCalc(V){
  const x=Math.max(0,n(V.inc)),R=kbHouse(V,x);
  /* 働き損ゾーン：年収を1万円ずつ上げたとき、それより低い年収のときより世帯に残るお金が減る範囲 */
  const zones=[];let best=-1e9,bestX=0,cur=null;
  for(let y=50;y<=300;y++){const h=kbHouse(V,y).house;
    if(h<best-0.05){if(!cur)cur={from:y,base:bestX,end:y,gap:0};cur.end=y;cur.gap=Math.max(cur.gap,best-h)}
    else{if(cur){cur.back=y;if(cur.gap>=0.3)zones.push(cur);cur=null}}
    if(h>best){best=h;bestX=y}}
  if(cur&&cur.gap>=0.3){cur.back=null;zones.push(cur)}
  const curve=[];for(let y=50;y<=250;y++)curve.push(kbHouse(V,y));
  const pts=[...new Set([100,110,120,129,130,136,150,160,169,178,200,220,Math.round(x*10)/10])].sort((a,b)=>a-b).map(y=>kbHouse(V,y));
  return{...R,zones,pts,curve};
}
const KABEDEF={id:'kabe',title:'年収の壁シミュレーター',example:'パート年収140万円・配偶者の年収500万円・従業員50人以下の職場で週20〜30時間',
  lead:`パートやアルバイトの年収から、税金・社会保険料・配偶者の税金の増え方まで計算して、「家族の手元にいくら残るか」を出します。${KB.year}年分（178万円・136万円・130万円など）の制度で計算します。`,
  base:()=>({inc:140,role:'spouse',work:'mid',big:'no',age:'u40',partner:500,teate:0,teateLimit:'130'}),
  groups:[
   {g:'あなたの働き方',f:[
    {id:'inc',l:'今年の年収の見込み（額面）',u:'万円',h:'ボーナスを含めた給料の合計。社会保険の扶養（130万円）は交通費も含めて判定されるので、交通費が多い方は少し多めに入れて確かめてください'},
    {id:'role',l:'いまの立場',type:'sel',o:[['spouse','配偶者の扶養に入っている（入りたい）'],['self','扶養に入っていない（独身・共働きなど）']]},
    {id:'work',l:'1週間の勤務時間',type:'sel',o:[['short','20時間未満'],['mid','20時間以上30時間未満'],['full','30時間以上（正社員の4分の3以上）']],h:'契約書（雇用契約書）に書かれた所定労働時間で判定します'},
    {id:'big',l:'勤務先の従業員数（厚生年金に入っている人）',type:'sel',o:[['no','50人以下'],['yes','51人以上']],h:'わからなければ勤務先に「社会保険の適用拡大の対象ですか」と聞くと確実です',show:V=>V.work==='mid'},
    {id:'age',l:'年齢',type:'sel',o:[['u40','40歳未満'],['o40','40〜64歳']],h:'40歳から介護保険料が加わります'}]},
   {g:'配偶者（扶養している人）',s:'配偶者の扶養に入っている場合',f:[
    {id:'partner',l:'配偶者の年収（額面）',u:'万円',h:'源泉徴収票の「支払金額」',show:V=>V.role==='spouse'},
    {id:'teate',l:'配偶者の会社の家族手当（月）',u:'万円',st:0.1,h:'配偶者手当・扶養手当など。なければ0',show:V=>V.role==='spouse'},
    {id:'teateLimit',l:'家族手当がもらえる年収の上限',type:'sel',o:[['130','130万円まで'],['103','103万円まで'],['150','150万円まで'],['0','上限なし・わからない']],h:'就業規則や給与規程に書かれています',show:V=>V.role==='spouse'}]}
  ],
  calc:V=>kabeCalc(V),
  result(V,R){
    const sp=V.role==='spouse',insName={emp:'勤務先の社会保険（厚生年金・健康保険）',fuyou:'配偶者の扶養のまま（保険料なし）',kokuho:'国民年金・国民健康保険'};
    const walls=[
      [CFG.salary.min+KB.resLimit,'住民税がかかり始める','本人','地域によっては、もう少し低い年収から均等割（年5,000円前後）がかかります'],
      ...(sp&&R.ins!=='emp'?[[KB.fuyou,'社会保険の扶養からはずれる','本人','国民年金と国民健康保険（または勤務先の社会保険）の保険料がかかります']]:[]),
      ...(sp?[[KB.spLimit+CFG.salary.min,'配偶者控除が配偶者特別控除に変わる','配偶者','控除額は同じなので、すぐには変わりません'],
              [KB.spSp[0][0]+CFG.salary.min,'配偶者特別控除が減り始める','配偶者','このあと少しずつ減ります'],
              [KB.spSp[KB.spSp.length-1][0]+CFG.salary.min,'配偶者特別控除がなくなる','配偶者','']]:[]),
      [basicDed(0)+CFG.salary.min,'所得税がかかり始める','本人',`${KB.year}・${KB.year+1}年分の特例の金額です`]
    ].sort((a,b)=>a[0]-b[0]);
    const wrows=walls.map(w=>`<tr><th>${w[0]}万円</th><td style="text-align:left">${w[1]}${w[3]?`<br><small class="unit">${w[3]}</small>`:''}</td><td>${w[2]}</td><td>${R.x>w[0]?'<b>こえている</b>':'まだ'}</td></tr>`).join('');
    const prow=R.pts.map(p=>`<tr${Math.abs(p.x-R.x)<1e-6?' style="background:rgba(232,111,46,.12)"':''}><th>${p.x}万円${Math.abs(p.x-R.x)<1e-6?'<br><small>（入力）</small>':''}</th><td>${kbYen(p.itax+p.rtax)}</td><td>${kbYen(p.soc)}</td><td>${kbYen(p.net)}</td>${sp?`<td>${p.ptax+p.teate>0?'−'+kbYen(p.ptax+p.teate):'0'}</td>`:''}<td><b>${kbYen(p.house)}</b></td><td>${kbYen(p.house/12)}</td></tr>`).join('');
    const tips=[];
    tips.push(`年収${R.x}万円だと、税金<b>${kbYen(R.itax+R.rtax)}円</b>と社会保険料<b>${kbYen(R.soc)}円</b>を引いて、あなたの手取りは<b>${kbYen(R.net)}円</b>（月あたり約${kbYen(R.net/12)}円）です。`);
    if(sp&&R.ptax>0)tips.push(`配偶者の税金が、あなたが働いていない場合より<b>${kbYen(R.ptax)}円</b>増えます（配偶者控除・配偶者特別控除が減るため）。`);
    if(R.teate>0)tips.push(`配偶者の会社の家族手当が、年<b>${kbYen(R.teate)}円</b>なくなる計算です。`);
    if(sp)tips.push(`これらを差し引くと、働いた分で家族に残るお金は<b>${kbYen(R.house)}円</b>（月あたり約${kbYen(R.house/12)}円）です。`);
    R.zones.forEach(z=>tips.push(`<b class="neg">年収${z.from===z.end?z.from+'万円前後':z.from+'万円〜'+z.end+'万円'}</b>は、${z.base}万円で働いたときより家族に残るお金が少なくなる「働き損」の範囲です。${z.back?`こえるなら<b>${z.back}万円以上</b>を目指すと、手取りが取り戻せます。`:''}`));
    if(!R.zones.length)tips.push('入力した条件では、年収を増やして家族に残るお金が減る「働き損」の範囲はありません。');
    if(R.ins==='emp')tips.push(`勤務先の厚生年金に入るので、1年働くごとに、将来の年金が<b>年${kbYen(R.pen)}円ほど一生増えます</b>。病気で休んだときの傷病手当金、出産のときの出産手当金も受けられるようになります。`);
    if(R.ins==='kokuho')tips.push('国民年金・国民健康保険の保険料は、市町村や前年の所得で変わります。国民健康保険料は目安の計算なので、正確な金額は市役所で確認できます。');
    if(sp&&R.ins!=='emp')tips.push(`社会保険の扶養（${KB.fuyou}万円）は、2026年4月から雇用契約書の内容で判定されるようになりました。契約上の年収が${KB.fuyou}万円未満なら、残業などで一時的にこえても、すぐに扶養からはずれるとは限りません。`);
    tips.push('106万円の壁（月8.8万円の賃金の条件）は2026年10月になくなりました。週20時間以上・従業員51人以上の職場なら、年収に関係なく勤務先の社会保険に入ります。従業員数の条件も、2027年10月から段階的に小さくなる予定です。');
    return `<h2>計算結果</h2><p class="unit">入力するたびに自動で更新されます（単位：円／年）。</p>
    <div class="panels"><section class="panel"><div class="ph"><span class="nm">${sp?'働いた分で家族に残るお金':'あなたの手取り'}</span></div><div class="kv">${kvRow('1年',kbYen(sp?R.house:R.net)+'<small>円</small>')}${kvRow('1か月あたり',kbYen((sp?R.house:R.net)/12)+'<small>円</small>')}${kvRow('社会保険',insName[R.ins])}</div></section>
     <section class="panel"><div class="ph"><span class="nm">年収${R.x}万円から引かれるお金</span></div><div class="kv">${kvRow('所得税',kbYen(R.itax)+'<small>円</small>')}${kvRow('住民税',kbYen(R.rtax)+'<small>円</small>')}${kvRow('社会保険料',kbYen(R.soc)+'<small>円</small>')}${sp?kvRow('配偶者の税金の増加',kbYen(R.ptax)+'<small>円</small>')+kvRow('家族手当の減少',kbYen(R.teate)+'<small>円</small>'):''}</div></section></div>
    <section class="chartcard" style="margin-top:14px"><h3 style="font-size:16px;margin:0 0 4px">年収を変えると、${sp?'家族に残るお金':'手取り'}はこう変わる</h3><p class="unit" style="margin:0 0 8px">赤い帯が「働き損」の範囲です。オレンジの点線は年収の壁。</p>
     ${vzLine({xs:R.curve.map(c=>c.x),series:[...(sp?[{name:'家族に残るお金',color:'var(--brand)',vals:R.curve.map(c=>c.house),fill:1}]:[]),{name:'あなたの手取り',color:sp?'var(--planB)':'var(--brand)',vals:R.curve.map(c=>c.net),dash:sp?1:0,fill:sp?0:1}],
       zones:R.zones.map(z=>({from:z.from,to:z.end,label:'働き損'})),marks:walls.filter(w=>w[0]>=50&&w[0]<=250).map(w=>({x:w[0],label:w[0]+'万'})),dot:Math.round(R.x)>=50&&Math.round(R.x)<=250&&Number.isInteger(R.x)?R.x:null,xFmt:v=>v+'万',xUnit:'年収',aria:'年収と手取りの関係',
       rd:i=>{const c=R.curve[i];return `<span>年収 <b>${c.x}万円</b></span><span>あなたの手取り <b>${kbYen(c.net)}円</b></span>${sp?`<span>家族に残るお金 <b>${kbYen(c.house)}円</b></span>`:''}<span>社会保険料 <b>${kbYen(c.soc)}円</b></span>`}})}</section>
    <section class="advice"><h3>入力した条件で計算すると</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></section>
    <h3 style="margin-top:22px">年収ごとの手取りの比べ方</h3>
    <div class="cfwrap"><table class="cf fit"><thead><tr><th>年収</th><th>税金（所得税＋住民税）</th><th>社会保険料</th><th>あなたの手取り</th>${sp?'<th>配偶者の税金・手当の減少</th>':''}<th>${sp?'家族に残るお金':'手取り'}</th><th>1か月あたり</th></tr></thead><tbody>${prow}</tbody></table></div>
    <h3 style="margin-top:22px">あなたに関係する年収の壁（${KB.year}年分・給与だけの場合）</h3>
    <div class="cfwrap"><table class="cf fit"><thead><tr><th>年収</th><th>何が起きるか</th><th>だれの負担</th><th>あなた</th></tr></thead><tbody>${wrows}</tbody></table></div>
    <div class="taxnote">${KB.year}年分の所得税（給与所得控除74万円・基礎控除104万円の特例）、配偶者控除・配偶者特別控除、令和8年度の社会保険料率（協会けんぽ静岡支部・厚生年金・雇用保険）、国民年金保険料（月17,920円）で計算した目安です。配偶者の税金は社会保険料を年収の${CFG.salary.social}%として計算しています。国民健康保険料・住民税は市町村で変わります。大学生など19〜22歳の扶養（150万円・特定親族特別控除）は計算に入っていません。</div>`;
  },
  dock:(V,R)=>[V.role==='spouse'?'家族に残るお金（年）':'あなたの手取り（年）',kbYen(V.role==='spouse'?R.house:R.net)+' 円',R.zones.some(z=>R.x>=z.from&&R.x<=z.end)],
  related:['yosan','furusato','lifeplan']
};
Object.assign(GDEF,{kabe:KABEDEF});
