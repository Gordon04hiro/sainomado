/* ---------- 決算書かんたん診断（kessan）：単位は万円。法人と個人事業主（青色申告） ---------- */
const ksP=v=>v==null||!isFinite(v)?'—':(Math.round(v*10)/10).toFixed(1);
const ksM=v=>(Math.round(v*10)/10).toLocaleString('ja-JP');
const ksOpt=v=>v===''||v==null||isNaN(parseFloat(v))?null:parseFloat(v);
const ksScore=(v,th,up)=>{if(v==null||!isFinite(v))return null;let s=1;th.forEach(t=>{if(up?v>=t:v<=t)s++});return Math.min(5,s)};
function kessanCalc(V0){
  const easy=V0.mode==='easy',V=easy?ksEasyV(V0):V0;
  const corp=V.kind!=='indiv',m=k=>Math.max(0,n(V[k])),uri=m('uri'),genka=m('genka'),hankan=m('hankan'),risoku=m('risoku');
  const eigaiShu=corp?m('eigaiShu'):0,eigaiHi=corp?m('eigaiHi'):0,senju=corp?0:m('senju'),seikatsu=corp?0:m('seikatsu');
  const arari=uri-genka;let eigyo,keijo;
  if(corp){eigyo=arari-hankan;keijo=eigyo+eigaiShu-risoku-eigaiHi}else{keijo=arari-hankan-senju;eigyo=keijo+risoku}
  const zei=m('zei'),gensho=m('gensho'),cf=keijo-zei+gensho-seikatsu,hensai=m('hensai'),slack=cf-hensai;
  const cash=m('cash'),shisan=m('shisan'),fusai=m('fusai'),equity=shisan-fusai,yakuin=corp?m('yakuin'):0,kariire=m('kariire');
  const getsu=uri/12,netDebt=Math.max(0,kariire-yakuin-Math.max(0,cash-getsu));
  const shokan=netDebt<=0?0:(cf>0?netDebt/cf:null);
  const jiko=shisan>0?equity/shisan*100:null,jikoR=shisan>0?(equity+yakuin)/shisan*100:null;
  const ryudo=m('ryudoFusai')>0?m('ryudoShisan')/m('ryudoFusai')*100:null;
  const tegen=getsu>0?cash/getsu:null,karigetsu=getsu>0?kariire/getsu:null;
  const fixed=corp?hankan+risoku+eigaiHi-eigaiShu:hankan+senju,mr=uri>0?arari/uri:0,bep=mr>0?fixed/mr:null;
  const prev=ksOpt(V.prevUri),growth=prev&&prev>0?(uri/prev-1)*100:null;
  const rate=v=>uri>0?v/uri*100:null;
  const axes=[
    {label:'稼ぐ力',score:ksScore(rate(keijo),[0,1,3,5],true),note:'経常利益率'},
    {label:'安定性',score:jikoR==null?null:ksScore(jikoR,[0,10,20,30],true),note:'自己資本比率（代表者の貸付を含む）'},
    {label:'返す力',score:kariire-yakuin<=0?5:shokan==null?1:ksScore(shokan,[20,15,10,5],false),note:'債務償還年数'},
    {label:'手元のお金',score:ksScore(tegen,[0.5,1,1.5,3],true),note:'現預金が月商の何か月分か'},
    {label:'伸びる力',score:ksScore(growth,[-10,0,3,10],true),note:'売上の伸び'}];
  return{easy,corp,uri,genka,arari,hankan,eigyo,keijo,risoku,eigaiShu,eigaiHi,senju,seikatsu,zei,gensho,cf,hensai,slack,cash,shisan,fusai,equity,yakuin,kariire,getsu,netDebt,shokan,jiko,jikoR,ryudo,tegen,karigetsu,fixed,mr,bep,prev,growth,
    arariR:easy?null:rate(arari),eigyoR:rate(eigyo),keijoR:rate(keijo),rodo:easy?null:arari>0?m('jinken')/arari*100:null,axes,...(easy?{bep:null,ryudo:null}:{})};
}
/* かんたん（4つの数字）：くわしい欄の形に直して同じ計算にかける。費用はすべて経費、税金は利益の目安の割合 */
function ksEasyV(V){const m=k=>Math.max(0,n(V[k])),uri=m('e_uri'),r=n(V.e_rieki),corp=V.kind!=='indiv',eq=ksOpt(V.e_junshi),sh=ksOpt(V.e_shisan);
  return{kind:V.kind,uri,genka:0,hankan:uri-r,jinken:0,gensho:m('e_gensho'),senju:0,eigaiShu:0,risoku:0,eigaiHi:0,zei:Math.max(0,r)*(corp?0.3:0.2),seikatsu:corp?0:m('e_seikatsu'),prevUri:V.e_prev,
    cash:m('e_cash'),ryudoShisan:0,shisan:sh!=null?sh:(eq!=null?Math.max(eq,0)+m('e_kariire'):0),ryudoFusai:0,fusai:sh!=null&&eq!=null?sh-eq:(eq!=null?m('e_kariire'):0),kariire:m('e_kariire'),yakuin:0,hensai:m('e_hensai')}}
const KSG=(c,i)=>`<tr><th style="text-align:left">${c[0]}</th><td style="text-align:left">${c[1]}</td><td style="text-align:left">${c[2]}</td></tr>`;
const KESSANDEF={id:'kessan',title:'決算書かんたん診断',example:'売上6,000万円・経常利益270万円・借入金2,200万円の小さな会社',
  lead:'決算書（個人事業主は青色申告決算書）の数字を写すだけで、「稼ぐ力・安定性・返す力・手元のお金・伸びる力」を5段階で見える化し、銀行がどこを見ているかがわかります。入力欄ごとに、決算書のどこの数字かを書いています。',
  guide:`<p style="margin:0 0 8px">決算書は、<b>損益計算書（1年間のもうけ）</b>と<b>貸借対照表（決算日の財産と借金）</b>の2つを主に使います。法人は税理士から受け取る「決算報告書」、個人事業主は確定申告で出した「青色申告決算書」（1ページ目が損益計算書、4ページ目が貸借対照表）を手元に置いてください。</p>
   <div class="cfwrap"><table class="cf fit"><thead><tr><th>この欄</th><th>法人（決算報告書）</th><th>個人事業主（青色申告決算書）</th></tr></thead><tbody>
   ${[['売上高','損益計算書の「売上高」','1ページ目の「売上（収入）金額」（雑収入も含む）'],['売上原価','損益計算書の「売上原価」（製造業は製造原価報告書の合計が入っています）','1ページ目の「差引原価」'],['経費','損益計算書の「販売費及び一般管理費」の合計','1ページ目の経費の「計」'],['人件費','販売費及び一般管理費の内訳書の「役員報酬」「給料手当」「賞与」「法定福利費」などの合計','経費の「給料賃金」と、下の「専従者給与」の合計'],['減価償却費','内訳書の「減価償却費」（製造原価報告書にもあれば足す）','経費の「減価償却費」'],['支払利息','損益計算書の営業外費用にある「支払利息」','経費の「利子割引料」（経費の中に含まれています）'],['現金・預金','貸借対照表の「現金及び預金」','4ページ目の「現金」「預金」の期末の合計'],['借入金','貸借対照表の「短期借入金」「1年以内返済予定の長期借入金」「長期借入金」の合計','4ページ目の「借入金」の期末'],['年間の元金返済','借入金の返済予定表（銀行からの書類）の1年分の元金。わからなければ「勘定科目内訳明細書」の借入金の期首残高−期末残高＋その年に新しく借りた額','銀行の返済予定表の1年分の元金']].map(KSG).join('')}
   </tbody></table></div>
   <ul style="margin:10px 0 0;padding-left:1.2em;font-size:13.5px;line-height:1.8">
    <li><b>考え方のコツ：</b>1年だけの特別な出来事（土地の売却益、保険の解約金、災害の損失など）は「特別利益・特別損失」にあり、この診断では使いません。本業の実力で見るためです。</li>
    <li><b>社長から会社への貸付（役員借入金）</b>は、銀行が「実質的には資本」とみなすことが多いので、別の欄に入れます。</li>
    <li><b>個人事業主の生活費：</b>個人事業は、利益から生活費を出してから借入を返します。年間の生活費（事業から出している分）を入れると、本当に返済に回せるお金がわかります。</li>
    <li>わからない欄は、0のままでも計算できます。数字は万円で、小数点1桁まで入れられます。</li></ul>`,
  base:()=>({mode:'easy',e_uri:6000,e_rieki:270,e_cash:1200,e_kariire:2200,e_junshi:1000,e_shisan:4000,e_gensho:150,e_hensai:350,e_prev:5600,e_seikatsu:'',kind:'corp',uri:6000,genka:3600,hankan:2100,jinken:1100,gensho:150,senju:0,eigaiShu:20,risoku:40,eigaiHi:10,zei:70,seikatsu:400,prevUri:5600,cash:1200,ryudoShisan:2200,shisan:4000,ryudoFusai:1300,fusai:3000,kariire:2200,yakuin:300,hensai:350}),
  groups:[
   {g:'事業の形',f:[{id:'kind',l:'法人か個人事業主か',type:'sel',o:[['corp','法人（会社）'],['indiv','個人事業主（青色申告）']]},
    {id:'mode',l:'入れ方',type:'sel',o:[['easy','かんたん（決算書から4つの数字）'],['full','くわしく（決算書の各項目）']],h:'まずは「かんたん」で全体をつかみ、慣れたら「くわしく」で銀行と同じ見方ができます'}]},
   {g:'まずはこの4つ',s:'決算書の表紙の次のページ（損益計算書・貸借対照表）にあります',f:[
    {id:'e_uri',l:'売上高',u:'万円',st:0.1,h:'法人：損益計算書の「売上高」／個人：青色申告決算書の「売上（収入）金額」',show:V=>V.mode==='easy'},
    {id:'e_rieki',l:'利益',u:'万円',st:0.1,h:'法人：損益計算書の「経常利益」／個人：青色申告決算書の「青色申告特別控除前の所得金額」。赤字ならマイナス',show:V=>V.mode==='easy'},
    {id:'e_cash',l:'現金・預金',u:'万円',st:0.1,h:'貸借対照表の「現金及び預金」（個人は4ページ目の「現金」「預金」の期末）',show:V=>V.mode==='easy'},
    {id:'e_kariire',l:'借入金の合計',u:'万円',st:0.1,h:'貸借対照表の「短期借入金」「長期借入金」などの合計',show:V=>V.mode==='easy'}]},
   {g:'わかれば（任意）',s:'入れると、診断がくわしくなります',f:[
    {id:'e_junshi',l:'純資産の合計',u:'万円',st:0.1,keep:true,h:'貸借対照表の「純資産合計」。マイナスなら債務超過。「安定性」の診断に使います',show:V=>V.mode==='easy'},
    {id:'e_shisan',l:'資産の合計',u:'万円',st:0.1,keep:true,h:'貸借対照表の「資産の部合計」',show:V=>V.mode==='easy'},
    {id:'e_gensho',l:'減価償却費',u:'万円',st:0.1,keep:true,h:'経費の内訳の「減価償却費」。返せる力の計算に足し戻します',show:V=>V.mode==='easy'},
    {id:'e_hensai',l:'1年間の元金の返済額',u:'万円',st:0.1,keep:true,h:'銀行の返済予定表の1年分の元金',show:V=>V.mode==='easy'},
    {id:'e_prev',l:'前の期の売上高',u:'万円',st:0.1,keep:true,h:'「伸びる力」の診断に使います',show:V=>V.mode==='easy'},
    {id:'e_seikatsu',l:'事業から出している生活費（年）',u:'万円',st:1,keep:true,show:V=>V.mode==='easy'&&V.kind==='indiv'}]},
   {g:'1年間のもうけ（損益計算書）',s:'直近の決算の数字',f:[
    {id:'uri',l:'売上高',u:'万円',st:0.1,h:'法人：損益計算書の「売上高」／個人：「売上（収入）金額」'},
    {id:'genka',l:'売上原価',u:'万円',st:0.1,h:'法人：「売上原価」／個人：「差引原価」。サービス業などで原価がなければ0'},
    {id:'hankan',l:'経費（販売費及び一般管理費）',u:'万円',st:0.1,h:'法人：「販売費及び一般管理費」の合計／個人：経費の「計」（利子割引料・減価償却費も含んだ合計）'},
    {id:'jinken',l:'うち人件費',u:'万円',st:0.1,h:'役員報酬・給料・賞与・法定福利費（社会保険料の会社負担）などの合計。個人は給料賃金＋専従者給与'},
    {id:'gensho',l:'うち減価償却費',u:'万円',st:0.1,h:'お金が出ていかない経費なので、返済に回せるお金を計算するときに足し戻します'},
    {id:'senju',l:'専従者給与',u:'万円',st:0.1,h:'青色申告決算書で、経費の「計」の下にある「専従者給与」。なければ0',show:V=>V.kind==='indiv',keep:true},
    {id:'eigaiShu',l:'営業外収益',u:'万円',st:0.1,h:'受取利息・雑収入など、本業以外の収入。損益計算書の「営業外収益」の合計',show:V=>V.kind!=='indiv',keep:true},
    {id:'risoku',l:'支払利息',u:'万円',st:0.1,h:'法人：営業外費用の「支払利息」／個人：経費の「利子割引料」（経費の中に入っている分。引き直しはしません）'},
    {id:'eigaiHi',l:'その他の営業外費用',u:'万円',st:0.1,h:'営業外費用のうち、支払利息以外（雑損失など）',show:V=>V.kind!=='indiv',keep:true},
    {id:'zei',l:'税金',u:'万円',st:0.1,h:'法人：「法人税、住民税及び事業税」／個人：事業の所得にかかった所得税・住民税・事業税のおおよその合計'},
    {id:'seikatsu',l:'事業から出している生活費（年）',u:'万円',st:1,h:'個人事業主は、利益から生活費を出したあとのお金で借入を返します。家に入れているお金の1年分',show:V=>V.kind==='indiv',keep:true},
    {id:'prevUri',l:'前の期の売上高（わかれば）',u:'万円',st:0.1,h:'前の期の決算書の売上高。「伸びる力」に使います。空欄でも計算できます',keep:true}]},
   {g:'決算日の財産と借金（貸借対照表）',s:'個人事業主は青色申告決算書の4ページ目',f:[
    {id:'cash',l:'現金・預金',u:'万円',st:0.1,h:'法人：「現金及び預金」／個人：「現金」「預金」の期末の合計'},
    {id:'ryudoShisan',l:'流動資産の合計',u:'万円',st:0.1,h:'現金・預金・売掛金・在庫など、1年以内にお金になる資産の合計。法人は「流動資産合計」'},
    {id:'shisan',l:'資産の合計',u:'万円',st:0.1,h:'法人：「資産の部合計」／個人：資産の部の期末の合計'},
    {id:'ryudoFusai',l:'流動負債の合計',u:'万円',st:0.1,h:'買掛金・未払金・短期借入金・1年以内返済予定の長期借入金など、1年以内に払う借金の合計'},
    {id:'fusai',l:'負債の合計',u:'万円',st:0.1,h:'法人：「負債の部合計」／個人：負債の部の期末の合計から「元入金」「事業主借」を除いた額'},
    {id:'kariire',l:'借入金の合計',u:'万円',st:0.1,h:'短期借入金＋1年以内返済予定の長期借入金＋長期借入金。社長からの借入（役員借入金）も含めて入れます'},
    {id:'yakuin',l:'うち社長からの借入（役員借入金）',u:'万円',st:0.1,h:'貸借対照表の「役員借入金」「代表者借入金」。銀行は資本に近いものとして見ることが多いです',show:V=>V.kind!=='indiv',keep:true},
    {id:'hensai',l:'1年間の元金の返済額',u:'万円',st:0.1,h:'銀行の返済予定表の1年分の元金（利息は除く）。複数の借入があれば合計'}]}
  ],
  calc:V=>kessanCalc(V),
  result(V,R){
    const neg=v=>v<0?' class="neg"':'',ax=R.axes,tot=ax.filter(a=>a.score!=null),avg=tot.reduce((s,a)=>s+a.score,0)/(tot.length||1);
    const grade=avg>=4.2?'とても良い':avg>=3.4?'良い':avg>=2.6?'ふつう':avg>=1.8?'注意':'要改善';
    const tips=[];
    if(R.easy)tips.push(`売上${ksM(R.uri)}万円に対して、利益は<b${neg(R.keijo)}>${ksM(R.keijo)}万円</b>（${ksP(R.keijoR)}%）です。税金は利益の${R.corp?30:20}%として目安で計算しています。`);else tips.push(`売上${ksM(R.uri)}万円に対して、${R.corp?'経常利益':'所得（専従者給与を引いたあと）'}は<b${neg(R.keijo)}>${ksM(R.keijo)}万円</b>（${ksP(R.keijoR)}%）です。粗利率は${ksP(R.arariR)}%${R.rodo!=null?`、粗利のうち人件費の割合（労働分配率）は${ksP(R.rodo)}%`:''}です。`);
    tips.push(`借入の返済に回せるお金（${R.corp?'税引後の利益＋減価償却費':'所得−税金−生活費＋減価償却費'}）は<b${neg(R.cf)}>年${ksM(R.cf)}万円</b>、元金の返済は年${ksM(R.hensai)}万円で、${R.slack>=0?`<b>${ksM(R.slack)}万円の余裕</b>があります。`:`<b class="neg">${ksM(-R.slack)}万円足りません</b>。足りない分は手元の預金を減らすか、新しい借入でまかなっている状態です。`}`);
    if(R.kariire-R.yakuin>0)tips.push(R.shokan==null?'返済に回せるお金がマイナスのため、債務償還年数は計算できません。銀行が最も気にする状態なので、まず利益を出す計画が必要です。':`借金を今のペースで返し終えるまでの年数（債務償還年数）は<b>約${ksP(R.shokan)}年</b>です。銀行は<b>10年以内</b>をひとつの目安にすることが多く、${R.shokan<=10?'目安の範囲です。':'これを超えると新しい借入が難しくなりやすいです。'}（手元の預金のうち月商1か月分を超える分と、社長からの借入は差し引いて計算）`);
    if(R.jikoR!=null)tips.push(R.equity<0?`<b class="neg">債務超過（純資産がマイナス${ksM(-R.equity)}万円）</b>です。${R.yakuin>0?`社長からの借入${ksM(R.yakuin)}万円を資本とみなすと、実質の純資産は${ksM(R.equity+R.yakuin)}万円です。`:''}銀行は、何年で解消できるかを見ます。`:`自己資本比率は${ksP(R.jiko)}%${R.yakuin>0?`（社長からの借入を資本とみなすと${ksP(R.jikoR)}%）`:''}です。30%以上なら安定、10%未満だと借入に頼りすぎの目安です。`);
    if(R.tegen!=null)tips.push(`手元の現金・預金は月商の<b>${ksP(R.tegen)}か月分</b>です。${R.tegen<1?'1か月分を切ると、入金の遅れや急な出費で資金が足りなくなりやすいです。資金繰り表で、月ごとの残高を確かめましょう。':R.tegen<1.5?'1.5〜3か月分あると安心です。':'十分な手元資金があります。'}`);
    if(R.bep!=null)tips.push(`赤字にならない売上（損益分岐点）は<b>約${ksM(R.bep)}万円</b>で、今の売上の${ksP(R.bep/Math.max(1,R.uri)*100)}%です。${R.bep<R.uri?`売上が${ksP((1-R.bep/R.uri)*100)}%減っても黒字を保てます。`:'今の売上では固定費をまかなえていません。'}`);
    if(R.growth!=null)tips.push(`売上は前の期より<b${neg(R.growth)}>${R.growth>=0?'＋':''}${ksP(R.growth)}%</b>です。`);
    const steps=R.easy?[{label:'売上',v:R.uri,total:1},{label:'費用',v:-R.hankan},{label:'利益',v:R.keijo,total:1},{label:'税金（目安）',v:-R.zei},...(R.corp?[]:[{label:'生活費',v:-R.seikatsu}]),{label:'残り',v:R.keijo-R.zei-R.seikatsu,total:1}]:R.corp?[{label:'売上高',v:R.uri,total:1},{label:'売上原価',v:-R.genka},{label:'粗利',v:R.arari,total:1},{label:'経費',v:-R.hankan},{label:'営業利益',v:R.eigyo,total:1},{label:'営業外',v:R.eigaiShu-R.risoku-R.eigaiHi},{label:'経常利益',v:R.keijo,total:1},{label:'税金',v:-R.zei},{label:'税引後',v:R.keijo-R.zei,total:1}]
      :[{label:'売上',v:R.uri,total:1},{label:'原価',v:-R.genka},{label:'粗利',v:R.arari,total:1},{label:'経費',v:-R.hankan},{label:'専従者給与',v:-R.senju},{label:'所得',v:R.keijo,total:1},{label:'税金',v:-R.zei},{label:'生活費',v:-R.seikatsu},{label:'残り',v:R.keijo-R.zei-R.seikatsu,total:1}];
    const mtr=[['粗利率',ksP(R.arariR)+'%','売上から原価を引いた割合。値決めと仕入れの力'],[R.corp?'営業利益率':'所得率（利子を足し戻す前）',ksP(R.corp?R.eigyoR:R.keijoR)+'%','本業のもうけの割合'],['経常利益率',ksP(R.keijoR)+'%','0%以上が最低ライン。3〜5%以上あると良い'],['労働分配率',ksP(R.rodo)+'%','粗利のうち人件費の割合。業種で違うが、高すぎると利益が残りにくい'],
      ['自己資本比率',ksP(R.jiko)+'%'+(R.yakuin>0?`（実質 ${ksP(R.jikoR)}%）`:''),'30%以上で安定、マイナスは債務超過'],['流動比率',ksP(R.ryudo)+'%','1年以内の支払いに、1年以内にお金になる資産で足りるか。100%以上、できれば150%以上'],
      ['債務償還年数',R.kariire-R.yakuin<=0?'借入なし':R.shokan==null?'計算できない（返済原資がマイナス）':ksP(R.shokan)+'年','10年以内が銀行の目安'],['借入金の月商倍率',ksP(R.karigetsu)+'か月','借入金が月商の何か月分か。3か月以内なら軽め（設備の多い業種は高くなる）'],['手元資金の月商倍率',ksP(R.tegen)+'か月','1.5〜3か月分あると安心'],['損益分岐点比率',R.bep==null?'—':ksP(R.bep/Math.max(1,R.uri)*100)+'%','80%以下なら余裕がある、100%超は赤字']];
    const mtrV=R.easy?mtr.filter(r=>!/^—/.test(r[1])):mtr;
    if(R.easy)tips.push('「入れ方」を<b>くわしく</b>にして決算書の各項目を入れると、粗利率・労働分配率・損益分岐点・貸借対照表の図が加わり、損益分岐点・資金繰り表・事業計画へ数字を引き継げます。');
    return `<h2>計算結果</h2><p class="unit">入力するたびに自動で更新されます（単位：万円）。</p>
    <div class="panels"><section class="panel"><div class="ph"><span class="nm">総合の目安</span></div><div class="kv">${kvRow('5つの力の平均',avg.toFixed(1)+'<small> / 5</small>')}${kvRow('評価',grade)}${kvRow(R.corp?'経常利益':'所得',ksM(R.keijo)+'<small>万円</small>')}${kvRow('返済の余裕（年）',ksM(R.slack)+'<small>万円</small>')}</div></section>
     <section class="panel"><div class="ph"><span class="nm">銀行がよく見る数字</span></div><div class="kv">${kvRow('債務償還年数',R.kariire-R.yakuin<=0?'借入なし':R.shokan==null?'—':ksP(R.shokan)+'<small>年</small>')}${kvRow('自己資本比率（実質）',ksP(R.jikoR)+'<small>%</small>')}${kvRow('手元資金',ksP(R.tegen)+'<small>か月分</small>')}${kvRow('損益分岐点の売上',R.bep==null?'—':ksM(R.bep)+'<small>万円</small>')}</div></section></div>
    <div class="panels" style="margin-top:14px"><section class="chartcard"><h3 style="font-size:16px;margin:0 0 4px">5つの力（5段階）</h3><p class="unit" style="margin:0 0 6px">外側ほど良い状態です。へこんでいるところが、まず手を打つところ。</p>${vzRadar(ax,'5つの力')}
      <ul class="unit" style="margin:6px 0 0;padding-left:1.2em">${ax.map(a=>`<li>${a.label}：${a.note}${a.score==null?'（入力が足りないため未評価）':''}</li>`).join('')}</ul></section>
     ${R.easy?'':`<section class="chartcard"><h3 style="font-size:16px;margin:0 0 4px">決算日の財産と借金</h3><p class="unit" style="margin:0 0 6px">左右の高さは同じ。右下の純資産（青）が厚いほど、借金に頼らない会社です。</p>${vzBS({assets:R.shisan,cur:Math.max(0,n(V.ryudoShisan)),liab:R.fusai,curL:Math.max(0,n(V.ryudoFusai)),equity:R.equity})}</section>`}</div>
    <section class="chartcard"><h3 style="font-size:16px;margin:0 0 4px">売上から利益が残るまで</h3><p class="unit" style="margin:0 0 6px">緑は足される額、オレンジは引かれる額、濃い柱はその時点の合計です。</p>${vzWaterfall(steps)}</section>
    <section class="advice"><h3>入力した決算書から読み取れること</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></section>
    <h3 style="margin-top:22px">経営の数字の一覧</h3>
    <div class="cfwrap"><table class="cf fit"><thead><tr><th>指標</th><th>あなたの数字</th><th style="text-align:left">見方の目安</th></tr></thead><tbody>${mtrV.map(r=>`<tr><th style="text-align:left">${r[0]}</th><td><b>${r[1]}</b></td><td style="text-align:left">${r[2]}</td></tr>`).join('')}</tbody></table></div>
    <div class="taxnote">5段階の評価と目安は、銀行の融資の現場や中小企業の経営分析で一般的に使われる考え方をもとにした<b>サイのまど独自の目安</b>で、銀行の公式の格付けではありません。業種（不動産賃貸業・設備の多い製造業など）によって、借入の多さの見方は変わります。税金の計算や申告の判断は、税理士に確かめてください。</div>`;
  },
  dock:(V,R)=>[R.corp?'経常利益':'所得',ksM(R.keijo)+' 万円',R.keijo<0],
  related:['rieki','shikin','toushi']
};
KESSANDEF.toTools=[{to:'keikaku',t:'5年の事業計画を作る',d:(V,R)=>`この決算書の数字を出発点に、売上の伸び・採用・設備投資・借入を重ねた5年間の計画を作ります。`,v:(V,R)=>({uri:R.uri,hendoRate:R.uri>0?Math.round(R.genka/R.uri*1000)/10:0,kotei:Math.max(0,Math.round((R.hankan-R.gensho-(R.corp?0:R.risoku))*10)/10),gensho:R.gensho,kariire:R.kariire,hensai:R.hensai,cash:R.cash,junshisan:Math.round(R.equity*10)/10,rate:R.kariire>0?Math.round(R.risoku/R.kariire*1000)/10:1.5})},{to:'shikin',t:'12か月の資金繰りを確かめる',d:(V,R)=>`月商${ksM(R.getsu)}万円・今の預金${ksM(R.cash)}万円・年間の元金返済${ksM(R.hensai)}万円から、これから12か月の月末残高を予測します。`,v:(V,R)=>({uri:Math.round(R.getsu*10)/10,cash:R.cash,hendoRate:R.uri>0?Math.round(R.genka/R.uri*100):0,hensai:Math.round((R.hensai+R.risoku)/12*10)/10,jinken:Math.round(n(V.jinken)/12*10)/10,kotei:Math.max(0,Math.round((R.hankan-n(V.jinken)-R.gensho)/12*10)/10)})},{to:'rieki',t:'利益を増やす方法を計算する',d:(V,R)=>`この決算書の売上${ksM(R.uri)}万円・変動費（売上原価）${ksM(R.genka)}万円・固定費${ksM(R.fixed)}万円で、損益分岐点と、目標の利益に届くための値上げ・数量・コスト削減の必要額を計算します。`,v:(V,R)=>({uri:R.uri,hendo:R.genka,kotei:Math.max(0,Math.round(R.fixed*10)/10)})}];
KESSANDEF.toTools.forEach(o=>{o.when=(V,R)=>!R.easy});
KESSANDEF.groups.slice(3).forEach(g=>g.f.forEach(f=>{const sh=f.show;f.show=sh?V=>V.mode!=='easy'&&sh(V):V=>V.mode!=='easy'}));
Object.assign(GDEF,{kessan:KESSANDEF});
