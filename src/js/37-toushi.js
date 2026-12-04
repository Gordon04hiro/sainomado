/* ---------- 不動産投資シミュレーター（toushi）：単位は万円 ---------- */
const TSLIFE={wood:22,light:27,steel:34,rc:47}; // 法定耐用年数（住宅用）
const tsM=v=>(Math.round(v*10)/10).toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1});
const tsPct=v=>(Math.round(v*100)/100).toFixed(2);
/* 中古の耐用年数（簡便法）：法定耐用年数をこえていれば法定×20%、こえていなければ（法定−築年数）＋築年数×20%（最低2年） */
const tsLife=(life,age)=>Math.max(2,age>=life?Math.floor(life*0.2):Math.floor(life-age+age*0.2));
function tsIrr(cf){let lo=-0.99,hi=1;const npv=r=>cf.reduce((s,c,i)=>s+c/Math.pow(1+r,i),0);
  if(npv(lo)*npv(hi)>0)return null;for(let k=0;k<100;k++){const m=(lo+hi)/2;if(npv(lo)*npv(m)<=0)hi=m;else lo=m}return (lo+hi)/2}
function toushiYears(V,o){
  const price=Math.max(0,n(V.price)),cost=price*Math.max(0,n(V.cost))/100,own=Math.max(0,n(V.own)),acq=price+cost;
  const loan=Math.max(0,acq-own),rate=o&&o.rate!=null?o.rate:n(V.rate),term=Math.max(1,Math.round(n(V.term)));
  const vac=Math.min(100,Math.max(0,(o&&o.vac!=null?o.vac:n(V.vac))))/100,varPct=(Math.max(0,n(V.kanri))+Math.max(0,n(V.shuzen)))/100,fixed=Math.max(0,n(V.kotei))+Math.max(0,n(V.sonota));
  const N=Math.max(1,Math.min(35,Math.round(n(V.hold)))),drop=n(V.drop)/100,tr=Math.max(0,n(V.taxRate))/100;
  const life=tsLife(TSLIFE[V.struct]||22,Math.max(0,n(V.age))),dRate=Math.ceil(1000/life)/1000,bld=acq*Math.min(100,Math.max(0,n(V.bldRate)))/100;
  const mPay=pmt(loan,rate,term),i=rate/100/12;let bal=loan,depSum=0,cum=0;const rows=[];
  for(let y=1;y<=N;y++){
    const gross=n(V.rent)*12*Math.pow(1-drop,y-1),eff=gross*(1-vac),opex=eff*varPct+fixed,noi=eff-opex;
    let interest=0,ds=0;for(let m=0;m<12;m++){if(bal<=1e-9)break;const it=bal*i,pay=Math.min(mPay,bal+it);interest+=it;ds+=pay;bal=Math.max(0,bal-(pay-it))}
    const dep=Math.min(bld*dRate,Math.max(0,bld-depSum-0.0001));depSum+=dep;
    const taxable=noi-interest-dep,tax=taxable*tr,cfb=noi-ds,cfa=cfb-tax;cum+=cfa;
    rows.push({y,gross,eff,opex,noi,interest,ds,dep,taxable,tax,cfb,cfa,bal,cum});}
  const last=rows[N-1],capRate=Math.max(0.1,n(V.exitRate))/100,sale=last.gross/capRate,saleCost=sale*Math.max(0,n(V.saleCost))/100;
  const gain=Math.max(0,sale-saleCost-(acq-depSum)),saleTax=gain*(N>5?CFG.tax.long:CFG.tax.short),proceeds=sale-saleCost-last.bal-saleTax;
  const irr=tsIrr([-own,...rows.map((r,k)=>r.cfa+(k===N-1?proceeds:0))]);
  return{price,cost,own,acq,loan,rate,term,vac,varPct,fixed,N,life,dRate,bld,mPay,rows,sale,saleCost,gain,saleTax,proceeds,irr,total:last.cum+proceeds-own,depSum};
}
function toushiCalc(V){
  const R=toushiYears(V),y1=R.rows[0],gross0=n(V.rent)*12;
  R.surface=R.price>0?gross0/R.price*100:0;R.netYield=R.acq>0?y1.noi/R.acq*100:0;R.ccr=R.own>0?y1.cfb/R.own*100:null;
  R.dscr=y1.ds>0?y1.noi/y1.ds:null;R.payRatio=gross0>0?y1.ds/gross0*100:0;
  R.beOcc=gross0>0?(R.fixed+y1.ds)/(gross0*(1-R.varPct))*100:0;
  R.gap=R.netYield-R.rate;
  R.sens=[[`いまの条件`,{}],[`金利が1%上がる`,{rate:R.rate+1}],[`金利が2%上がる`,{rate:R.rate+2}],[`空室率が10%ふえる`,{vac:n(V.vac)+10}]].map(([l,o])=>{const S=toushiYears(V,o);return[l,S.rows[0].cfb,S.rows[0].cfa,S.irr,S.total]});
  return R;
}
const TOUSHIDEF={id:'toushi',title:'不動産投資シミュレーター',example:'中古の木造アパート3,000万円・築20年・満室で月25万円・自己資金300万円・金利2.5%・25年',
  lead:'アパートやマンションを買って貸すときの、利回り・毎年の手残り（キャッシュフロー）・税金・売ったときの手取りまで、保有期間の通算で計算します。金利が上がったときや空室がふえたときの影響も比べられます。',
  base:()=>({price:3000,struct:'wood',age:20,bldRate:40,rent:25,cost:7,own:300,rate:2.5,term:25,vac:8,kanri:5,shuzen:5,kotei:15,sonota:5,drop:0.5,hold:10,exitRate:11,saleCost:4,taxRate:30}),
  groups:[
   {g:'物件',f:[
    {id:'price',l:'物件の価格',u:'万円'},
    {id:'rent',l:'満室のときの家賃（月）',u:'万円',st:0.1,h:'全部屋の家賃の合計。共益費を含めます'},
    {id:'struct',l:'建物の構造',type:'sel',o:[['wood','木造'],['light','軽量鉄骨'],['steel','重量鉄骨'],['rc','鉄筋コンクリート（RC）']]},
    {id:'age',l:'築年数',u:'年'},
    {id:'bldRate',l:'価格のうち建物の割合',u:'%',h:'減価償却に使います。売買契約書や固定資産税の評価額の比率が目安。木造の中古なら30〜50%が多いです'}]},
   {g:'買うときのお金',f:[
    {id:'cost',l:'購入時の諸費用',u:'%',st:0.5,h:'仲介手数料・登記費用・不動産取得税・ローンの手数料など。物件価格の6〜8%が目安'},
    {id:'own',l:'自己資金',u:'万円',h:'物件価格＋諸費用のうち、ローンを使わず払う額'},
    {id:'rate',l:'ローンの金利',u:'%',st:0.05},
    {id:'term',l:'返済期間',u:'年',h:'中古は「耐用年数の残り」までしか貸さない銀行も多いです'}]},
   {g:'貸しているあいだのお金',s:'年間の家賃収入に対する割合と、年間の金額',f:[
    {id:'vac',l:'空室・滞納の割合',u:'%',st:0.5,h:'5〜10%が目安。地方や築古は多めに'},
    {id:'kanri',l:'管理委託料',u:'%',st:0.5,h:'家賃の3〜5%が一般的'},
    {id:'shuzen',l:'修繕・原状回復・入居募集の費用',u:'%',st:0.5,h:'家賃の5〜10%が目安。築古は多めに'},
    {id:'kotei',l:'固定資産税・都市計画税（年）',u:'万円',st:0.1},
    {id:'sonota',l:'火災保険・共用部の電気代など（年）',u:'万円',st:0.1},
    {id:'drop',l:'家賃の下がり方（毎年）',u:'%',st:0.1,h:'築年数とともに家賃は下がります。0.5〜1%が目安'}]},
   {g:'税金と売るとき',f:[
    {id:'taxRate',l:'所得税＋住民税の税率',u:'%',h:'本業の所得に上乗せされる税率。課税所得330万円以下なら20%、695万円以下なら30%、900万円以下なら33%'},
    {id:'hold',l:'持っておく年数',u:'年'},
    {id:'exitRate',l:'売るときの利回り（表面）',u:'%',st:0.1,h:'買う人が求める利回り。築年数が進むと高くなる（価格は下がる）のがふつうです'},
    {id:'saleCost',l:'売るときの費用',u:'%',st:0.5,h:'仲介手数料など。売却価格の4%前後'}]}
  ],
  calc:V=>toushiCalc(V),
  result(V,R){
    const y1=R.rows[0],neg=v=>v<0?' class="neg"':'';
    const tr=R.rows.map(r=>`<tr><th>${r.y}年目</th><td>${tsM(r.eff)}</td><td>${tsM(r.opex)}</td><td>${tsM(r.ds)}</td><td><b${neg(r.cfb)}>${tsM(r.cfb)}</b></td><td>${tsM(r.tax)}</td><td><b${neg(r.cfa)}>${tsM(r.cfa)}</b></td><td>${tsM(r.bal)}</td><td${neg(r.cum)}>${tsM(r.cum)}</td></tr>`).join('');
    const sens=R.sens.map(s=>`<tr><th style="text-align:left">${s[0]}</th><td${neg(s[1])}>${tsM(s[1])}</td><td${neg(s[2])}>${tsM(s[2])}</td><td>${s[3]==null?'—':tsPct(s[3]*100)+'%'}</td><td${neg(s[4])}><b>${tsM(s[4])}</b></td></tr>`).join('');
    const tips=[];
    tips.push(`表面利回りは<b>${tsPct(R.surface)}%</b>ですが、空室・経費を引いた実質利回り（諸費用こみ）は<b>${tsPct(R.netYield)}%</b>です。金利${R.rate}%との差（イールドギャップ）は<b>${tsPct(R.gap)}%</b>${R.gap<1.5?'で、余裕は小さめです':'です'}。`);
    tips.push(`1年目の手残り（返済後・税引前）は<b${neg(y1.cfb)}>${tsM(y1.cfb)}万円</b>、月あたり約${tsM(y1.cfb/12)}万円です。${R.ccr!=null?`自己資金に対しては年${tsPct(R.ccr)}%の戻りです。`:''}`);
    if(R.dscr!=null)tips.push(`返済に対する余裕（DSCR）は<b>${R.dscr.toFixed(2)}倍</b>${R.dscr<1?'で、家賃だけでは返済できません':R.dscr<1.2?'で、銀行が目安にする1.2〜1.3倍を下回ります':'です（1.2〜1.3倍以上が目安）'}。入居率が<b>${tsPct(R.beOcc)}%</b>を下回ると、手出しが必要になります。`);
    if(R.term>R.life)tips.push(`中古の耐用年数（簡便法）は<b>${R.life}年</b>で、返済期間${R.term}年より短くなっています。減価償却が先に終わると税金が増え、手残りが減りやすくなります（いわゆるデッドクロス）。`);
    else tips.push(`減価償却は、中古の耐用年数（簡便法）<b>${R.life}年</b>で、年${tsM(R.bld*R.dRate)}万円ずつ経費になります。`);
    tips.push(`${R.N}年後に表面利回り${n(V.exitRate)}%で売ると、売却価格は約<b>${tsM(R.sale)}万円</b>、ローン残高と税金${tsM(R.saleTax)}万円（${R.N>5?'長期':'短期'}譲渡）を引いた手取りは<b${neg(R.proceeds)}>${tsM(R.proceeds)}万円</b>です。`);
    tips.push(`持っているあいだの手残りと売却の手取りを合わせると、自己資金${tsM(R.own)}万円に対して<b${neg(R.total)}>${R.total>=0?'＋':''}${tsM(R.total)}万円</b>${R.irr!=null?`（税引後の内部収益率 IRR <b>${tsPct(R.irr*100)}%</b>）`:''}です。`);
    return `<h2>計算結果</h2><p class="unit">入力するたびに自動で更新されます（単位：万円）。</p>
    <div class="panels"><section class="panel"><div class="ph"><span class="nm">利回りと手残り（1年目）</span></div><div class="kv">${kvRow('表面利回り',tsPct(R.surface)+'<small>%</small>')}${kvRow('実質利回り（諸費用こみ）',tsPct(R.netYield)+'<small>%</small>')}${kvRow('手残り（税引前）',tsM(y1.cfb)+'<small>万円</small>')}${kvRow('手残り（税引後）',tsM(y1.cfa)+'<small>万円</small>')}${kvRow('損益分岐の入居率',tsPct(R.beOcc)+'<small>%</small>')}</div></section>
     <section class="panel"><div class="ph"><span class="nm">ローンと通算の成績</span></div><div class="kv">${kvRow('借入額',tsM(R.loan)+'<small>万円</small>')}${kvRow('毎月の返済',tsM(R.mPay)+'<small>万円</small>')}${kvRow('返済比率（返済÷満室家賃）',tsPct(R.payRatio)+'<small>%</small>')}${kvRow(R.N+'年間の通算',(R.total>=0?'＋':'')+tsM(R.total)+'<small>万円</small>')}${kvRow('IRR（税引後）',R.irr==null?'—':tsPct(R.irr*100)+'<small>%</small>')}</div></section></div>
    <section class="chartcard" style="margin-top:14px"><h3 style="font-size:16px;margin:0 0 4px">毎年の手残りと、通算の損益</h3><p class="unit" style="margin:0 0 8px">棒は毎年の手残り（税引後）、最後の年のオレンジは売却の手取り。線は「自己資金を引いた通算の損益」で、0を上回った年に元が取れています。</p>
     ${(()=>{let c=-R.own;const cum=R.rows.map((r,k)=>c+=r.cfa+(k===R.N-1?R.proceeds:0));return vzBars({labels:R.rows.map(r=>r.y+'年'),bars:[{name:'手残り（税引後）',color:'var(--brand)',colorNeg:'var(--bad)',vals:R.rows.map(r=>r.cfa)},{name:'売却の手取り',color:'var(--coin)',vals:R.rows.map((r,k)=>k===R.N-1?R.proceeds:0)}],line:{name:'通算の損益（自己資金を引いた累計）',color:'var(--planC)',vals:cum},aria:'毎年の手残りと通算の損益',
       rd:i=>{const r=R.rows[i];return `<span><b>${r.y}年目</b></span><span>手残り（税引前） <b>${tsM(r.cfb)}</b>万円</span><span>税金 <b>${tsM(r.tax)}</b>万円</span><span>手残り（税引後） <b class="${r.cfa<0?'neg':''}">${tsM(r.cfa)}</b>万円</span><span>ローン残高 <b>${tsM(r.bal)}</b>万円</span><span>通算 <b class="${cum[i]<0?'neg':''}">${tsM(cum[i])}</b>万円</span>`}})})()}</section>
    <section class="advice"><h3>入力した条件で計算すると</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></section>
    <section class="chartcard"><h3 style="font-size:16px;margin:0 0 8px">もしも金利や空室が変わったら（${R.N}年間の通算）</h3>${vzHBars(R.sens.map(s=>({label:s[0],a:Math.max(0,s[4])})),['通算の損益（万円）'])}${R.sens.some(s=>s[4]<0)?'<p class="unit" style="margin:6px 0 0">マイナスになる条件は棒が出ません（下の表を確認してください）。</p>':''}</section>
    <h3 style="margin-top:22px">もしもの比較</h3>
    <div class="cfwrap"><table class="cf fit"><thead><tr><th>条件</th><th>1年目の手残り（税引前）</th><th>同（税引後）</th><th>IRR（税引後）</th><th>${R.N}年間の通算</th></tr></thead><tbody>${sens}</tbody></table></div>
    <h3 style="margin-top:22px">1年ごとのお金の流れ</h3>
    <div class="cfwrap"><table class="cf fit"><thead><tr><th>年</th><th>家賃収入（空室後）</th><th>経費</th><th>ローン返済</th><th>手残り（税引前）</th><th>税金</th><th>手残り（税引後）</th><th>ローン残高</th><th>手残りの累計</th></tr></thead><tbody>${tr}</tbody></table></div>
    <div class="taxnote">計算は<b>目安</b>です。家賃収入から経費・ローンの利息・減価償却費を引いた不動産所得に、入力した税率をかけています（赤字は本業の所得から差し引ける前提。土地の借入利息の損益通算の制限、青色申告の特典、消費税は省略）。購入時の諸費用はすべて取得費に含め、建物の割合で減価償却しています。売るときの税金は、取得費から減価償却の累計を引いて計算し、${(CFG.tax.long*100).toFixed(3)}%（5年超）・${(CFG.tax.short*100).toFixed(3)}%（5年以下）の税率です。</div>`;
  },
  dock:(V,R)=>['1年目の手残り（税引前）',tsM(R.rows[0].cfb)+' 万円',R.rows[0].cfb<0],
  related:['kasu','loan','lifeplan']
};
Object.assign(GDEF,{toushi:TOUSHIDEF});
