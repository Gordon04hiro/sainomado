/* ---------- いえさがしクエスト（quest） ----------
   はじめての家づくりを、レトロRPG風に体験するページ。案内役はサイのまどの「サイさん」。
   ・ほかのツールで保存された結果（ライフプラン診断・住宅ローン診断・地図メモ・控除など）を読んで、サイさんがコメントする
   ・まだ使っていないツールは、サイさんが（やさしく）あおる
   ・進み具合はこの端末（localStorage）にだけ保存し、送信しない。ツールに行って戻ってきても続きから遊べる
   ・絵とセリフはすべてオリジナル（特定のゲームのキャラクター・名前・画面は使わない） */
const QKEY='sainomado-quest-v1';
const qNew=()=>({v:1,ch:0,type:'',now:'',oya:0,land:0,inp:{take:40,sav:600,rent:9,gift:0,live:25,sell:0},gate:'',rtype:'',gold:0,hp:100,cash:0,loan:0,monthly:0,rate:0,wish:{},over:0,lot:'',found:{},est:{},tsunagi:'',juusetsu:false,boss:0,shuzen:'',koujo:'',zukan:{},log:[],done:false});
let Q=null;try{Q=JSON.parse(localStorage.getItem(QKEY)||'null')}catch(e){}
if(!Q||Q.v!==1)Q=qNew();
const qSave=()=>{try{localStorage.setItem(QKEY,JSON.stringify(Q))}catch(e){}};
const qm=v=>Math.round(v).toLocaleString('ja-JP');
const qPV=(m,r,y)=>{const i=r/1200,k=y*12;return i?m*(1-Math.pow(1+i,-k))/i:m*k};
const qPMT=(p,r,y)=>{const i=r/1200,k=y*12;return i?p*i/(1-Math.pow(1+i,-k)):p/k};

/* ---- いえずかん（見ぬいた用語・落とし穴） */
const QZ={
 yuusen:['要望の優先順位','「ぜったい」「できれば」「なくていい」の3段階。全部ぜったいは、予算オーバーの近道'],
 kaesu:['返せる額','毎月の返済は手取りの20〜25%まで。借りられる額（審査の上限）とは別もの'],
 shinsa:['審査金利','銀行の審査は、実際の金利より高い3〜4%程度で計算されることが多い'],
 jizen:['事前審査','物件が決まる前でも受けられる。通しておくと、すぐ申し込める'],
 hendo:['変動金利の5年・125%ルール','返済額は5年ごとに見直し、上がっても1.25倍まで。ただし利息は消えず、あとに回るだけ（採用していない銀行もある）'],
 zouyo:['住宅資金の贈与の非課税','親からの援助は、条件を満たせば一定額まで非課税。ただし翌年の申告が必要'],
 setsudo:['接道義務・再建築不可','幅4m以上の道路に2m以上接していないと、原則として家を建てられない'],
 setback:['セットバック','前の道が4m未満だと、道路の中心から2m下がった線までは敷地として使えない'],
 youheki:['擁壁・がけ条例','高低差のある土地は、擁壁の作り直しや建築の制限で、数百万円かかることも'],
 shindou:['私道','私道に面した土地は、通行や掘削（水道工事など）に所有者の同意が要ることがある'],
 hazard:['ハザードマップ','洪水・土砂災害・津波・高潮の想定。浸水の想定がある場所は、水災の保険も検討'],
 infra:['上下水道・ガスの引き込み','前の道に管が来ていないと、引き込み工事で数十万〜百万円以上かかることも'],
 jiban:['地盤改良','地盤調査の結果しだいで、表層改良30〜80万円、柱状改良50〜150万円、鋼管杭100万円以上'],
 youto:['用途地域・建ぺい率・容積率','建てられる家の大きさや高さの上限。希望の広さが入らないこともある'],
 yoru:['夜と休日の現地','昼に良く見えても、夜の暗さ・交通量・においは行かないとわからない'],
 isshiki:['見積もりの「一式」と「別途」','「一式」は中身を、「別途」は金額の目安を、契約前に書面で出してもらう'],
 futai:['付帯工事','外構・給排水・地盤改良・照明カーテンなど。本体工事の2〜3割かかることが多い'],
 shiharai:['注文住宅の支払いの時期','契約・着工・上棟・引き渡しの数回に分けて払う。ローンは原則、完成時に出る'],
 tsunagi:['つなぎ融資・分割実行','完成前の支払いのための借入。利息や手数料が別にかかる'],
 tetsuke:['手付解除','相手が契約の実行に着手するまで（または決めた期日まで）、手付を放棄して解除できる'],
 loantoku:['住宅ローン特約','ローンが通らなかったとき、期限内なら契約を白紙にできる。期限の日付を必ず確認'],
 futekigo:['契約不適合責任','引き渡した物が契約と違ったときの売主の責任。通知期間は売主や契約で変わる。新築の構造と雨漏りは10年'],
 juusetsu:['重要事項説明','契約の前に宅地建物取引士が説明する。写しを数日前にもらって読んでおく'],
 shokei:['諸費用は現金で','登記・ローン手数料・火災保険・印紙など。新築で3〜7%、中古で6〜10%が目安'],
 seshu:['施主検査','引き渡し前の立ち会い。マスキングテープで印をつけ、いつまでに直すかを書面で'],
 koujo:['住宅ローン控除の1年目','1年目は自分で確定申告。会社員は2年目から年末調整'],
 shuzen:['修繕の積み立て','一戸建ては自分で積み立てる。10〜15年で外壁・屋根の工事が来る'],
 deguchi:['出口（売れるか・貸せるか）','こだわりの強い家ほど、次の買い手が限られる。土地の価値と立地が支えになる']
};
const QZN=Object.keys(QZ).length;

/* ---- ほかのツールの保存結果を読む（読むだけ・送信しない） */
function qTool(k){const def=GDEF[k];if(!def)return null;const v=mtLoad('sainomado-'+k+'-v1');if(!v||v.example)return null;
 try{const V=Object.assign(def.base(),v);return{V,R:def.calc(V)}}catch(e){return null}}
function qLife(){try{if(!LP||LP.example)return null;const S=LP.plans.A;const rows=sim(S),s=summarize(rows,S);
  const a=S.assets||{};const sav=n((a.cash||{}).bal)+n((a.nisa||{}).bal)+n((a.tax||{}).bal);
  return{S,rows,s,sav,take:(n(S.inc)+(S.spouse==='yes'?n(S.sinc):0))/12}}catch(e){return null}}
function qPins(){try{return (typeof CZ!=='undefined'&&CZ&&CZ.pins||[]).filter(p=>p.t||p.addr)}catch(e){return[]}}
const qCnt=k=>{const o=mtLoad(k);return o&&typeof o==='object'?Object.values(o).filter(v=>v===true).length:0};
function qSell(){const s=mtLoad('sainomado-sell-v2');if(!s||s.example)return null;try{return{V:s,c:sellCalc(Object.assign(sellBase(),s))}}catch(e){return null}}
function qSouba(){const s=mtLoad('sainomado-souba-v1');return s&&!s.example&&s.city?s:null}
/* サイのまどのツール＝どうぐ。使ったことがあれば「もっている」 */
const QITEM=[
 ['lifeplan','みらいの すいしょう','ライフプラン診断',()=>qLife()],
 ['loan','へんさいの てんびん','住宅ローン・購入予算診断',()=>qTool('loan')],
 ['rent2buy','やちんの ものさし','家賃と同じ返済で買える家',()=>qTool('rent2buy')],
 ['vs','かりる？かう？の コイン','賃貸vs持ち家 比べる診断',()=>qTool('vs')],
 ['souba','そうばの めがね','売却相場の目安',()=>qSouba()],
 ['chizu','ハザードの ちず','住まいの地図メモ',()=>qPins().length?1:0],
 ['chukai','てすうりょうの そろばん','仲介手数料の計算',()=>qTool('chukai')],
 ['chuko','ちゅうこの しらべがき','中古住宅チェックシート',()=>qCnt('sainomado-chuko-v1')],
 ['sell','すみかえの かぎ','売却・住み替えシミュレーター',()=>qSell()],
 ['kasu','かす？うる？の はかり','貸す・売る 比べる診断',()=>qTool('kasu')],
 ['zoyo','おやからの おくりもの','住宅資金の贈与税の目安',()=>qTool('zoyo')],
 ['koujo','こうじょの ふくろ','住宅ローン控除の目安',()=>qTool('koujo')],
 ['prepay','くりあげの つるはし','繰上げ返済シミュレーター',()=>qTool('prepay')],
 ['furusato','ふるさとの つぼ','ふるさと納税の上限の目安',()=>qTool('furusato')],
 ['hoshou','まもりの たて','必要保障額の目安',()=>qTool('hoshou')],
 ['iryou','いやしの くすりばこ','病気・けがの備え診断',()=>qTool('iryou')],
 ['akiya','じっかの とびら','相続した家・空き家の診断',()=>qTool('akiya')],
 ['souzoku','のこす人の まきもの','相続の準備チェックシート',()=>qCnt('sainomado-souzoku-v1')]
];
const qHave=k=>{const it=QITEM.find(i=>i[0]===k);try{return it&&it[3]()?true:false}catch(e){return false}};
const qItemName=k=>(QITEM.find(i=>i[0]===k)||[])[1]||'';
const qToolName=k=>(QITEM.find(i=>i[0]===k)||[])[2]||'';
/* 持っていないどうぐを、サイさんがすすめる。「とりに行く」ならツールへ（戻ると続きから） */
async function qOffer(k,why){if(qHave(k))return false;
 const c=await qAsk(`サイさん「${qItemName(k)}（${qToolName(k)}）、\nまだ もってないよね？ ${why}」`,[['とりに行く（もどったら つづきから）','go'],['あとで','later']],'one');
 if(c==='go'){await qSay(['いってらっしゃい！']);qGo(k);return new Promise(()=>{})}
 return false}
function qBag(){const el=document.getElementById('qzukan');if(!el)return;el.hidden=false;const have=QITEM.filter(i=>qHave(i[0])).length;
 el.innerHTML=`<h2>どうぐぶくろ <small>${have}/${QITEM.length}</small></h2><p class="qnote">サイのまどのツールが「どうぐ」です。使って結果を保存すると、もっている扱いになり、サイさんが読んでコメントします（読むだけで、送信しません）。</p><ul class="qbag">${QITEM.map(([k,it,t])=>qHave(k)?`<li class="on"><b>${it}</b><span>${t}</span></li>`:`<li><b>？？？</b><span>${t}</span><a href="${pageURL(k)}" data-qtool="${k}">とりに行く</a></li>`).join('')}</ul>`;try{el.scrollIntoView({behavior:'smooth'})}catch(e){}}

/* ---- ドット絵 */
const QP={k:'#14121f',w:'#f7f3e8',g:'#5fd38d',G:'#2f8f5b',s:'#7ec8ff',S:'#3d6fb8',y:'#ffd25e',o:'#ff9a3c',r:'#e0484d',b:'#8a5a3b',B:'#5a3a26',p:'#f2c9a0',n:'#3a3655',d:'#26223a',t:'#c7c1d6',h:'#1f8a80',H:'#0f5953',j:'#7fd6c8',m:'#e6a8c8',c:'#9a9aa8'};
const QS={
 hero:[['...kkkk...','..kBBBBk..','..kBBBBk..','..kpppBk..','..kpkpkk..','...kppk...','..kSSSSk..','.kpSSSSpk.','..kSSSSk..','..kkSSkk..','..kn..nk..','..kk..kk..'],
       ['...kkkk...','..kBBBBk..','..kBBBBk..','..kpppBk..','..kpkpkk..','...kppk...','..kSSSSk..','.kpSSSSpk.','..kSSSSk..','..kkSSkk..','...kn.nk..','...kk.kk..']],
 sai:['.........kkk..........','........kyoyk.........','........koyok.........','.........kkk..........','......................',
  '.......kkkkkkkk.......','.....kkhhhHHHhhkk.k...','....khhhhhhhhhhhhkhk..','...khhjhhhhhhhhhhhhhk.','..khhhhhhhhhhhhhwkhhhk',
  '..khhhhhhhhhhhhhkkhhhhk','.kkhhhhhhhhhhhhhhhhhhk.','k.khhhhhhhhhhhhhhhhkk..','...khhhhhhhhhhhhhhhk...','...khhkhhkkkkkkhhkhhk..','...kHHkHHk....kHHkHHk..','...kkkkkkk....kkkkkkk..'],
 takken:['....kkkk....','...kBBBBk...','..kBBBBBBk..','..kpppppBk..','..kpkppkpk..','..kppppppk..','...kppppk...','..knnwwnnk..','.knnnwwnnnk.','.kpnnwwkwwk.','..knnnnkwwk.','..knnnnnnk..','..kcc..cck..','..kkk..kkk..'],
 partner:['...kkkkk...','..kmmmmmk..','.kmmmmmmmk.','.kmpppppmk.','.kmpkppkmk.','..kppppppk.','...kpppk...','..kggggggk.','.kpggggggpk','..kggggggk.','..kggggggk.','..kk...kk..'],
 kid:['..kkkk..','.kBBBBk.','.kpppBk.','.kpkpkk.','..kppk..','.kyyyyk.','kpyyyypk','.kyyyyk.','.kk..kk.'],
 gate:['....kkkkk....','...kcccccck..','..kcwcccwcck.','..kccccccck..','..kcrrrrrck..','.kkrrrrrrrkk.','.kcrrryrrrck.','.kcrrrrrrrck.','..krrrrrrrk..','..kccc.ccck..','..kkkk.kkkk..'],
 house:['.......kk.......','......kook......','.....koooook....','....koooooook...','...kooooooooook.','..koooooooooook.','.kkkkkkkkkkkkkkk','..kwwwwwwwwwwwk.','..kwyykwwwkyywk.','..kwyykwwwkyywk.','..kwwwwkbbkwwwk.','..kwwwwkbbkwwwk.','..kwwwwkbbkwwwk.','..kkkkkkkkkkkkk.'],
 shady:['......kk........','.....kddk.......','....kdddddk.....','...kddddddddk...','..kkkkkkkkkkkk..','..knnnnnnnnnnk..','..knkknnnnkknk..','..knkknnnnkknk..','..knnnnkkknnnk..','..knnnnkdknnnk..','..knnnnkdknnnk..','..kkkkkkkkkkkk..'],
 tree:['..kkk..','.kgggk.','kgGgggk','kgggGgk','.kgggk.','..kbk..','..kbk..'],
 boss:['..k.......k..','.kyk.....kyk.','.kyykkkkkyyk.','.kyyyyyyyyyk.','kdddddddddddk','kdwkdddddwkdk','kdkkdddddkkdk','kdddddddddddk','kddrrrrrrrddk','.kdddddddddk.','..kdwdwdwdk..','...kkkkkkk...'],
 sign:['kkkkkkkkkk','kwwwwwwwwk','kwkkkkkkwk','kwwwwwwwwk','kwkkkkwwwk','kwwwwwwwwk','kkkkkkkkkk','....kk....','....kk....']
};
function qSpr(x,rows,ox,oy,sc){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=r[i];if(c!=='.'&&QP[c]){x.fillStyle=QP[c];x.fillRect(ox+i*sc,oy+j*sc,sc,sc)}}})}
const QR={scene:'title',T:0,actors:[],walk:null,shake:0,raf:0};
function qSky(x,a,b){const g=x.createLinearGradient(0,0,0,144);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,160,144)}
function qGround(x,y,c){x.fillStyle=c||'#3c7a4a';x.fillRect(0,y,160,144-y);x.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<160;i+=9)x.fillRect((i+(QR.T>>4))%160,y+3+(i%3),2,1)}
function qClouds(x){x.fillStyle='rgba(247,243,232,.85)';for(let i=0;i<3;i++){const cx=((QR.T*.15+i*70)%220)-30,cy=12+i*9;x.fillRect(cx,cy,18,4);x.fillRect(cx+4,cy-3,10,3)}}
const QBG={
 title(x){qSky(x,'#20305e','#f08a5d');x.fillStyle=QP.y;x.fillRect(118,28,12,12);qClouds(x);qGround(x,104);qSpr(x,QS.house,56,62,3);qSpr(x,QS.tree,22,82,2);qSpr(x,QS.tree,128,84,2)},
 field(x){qSky(x,'#2c5a8c','#9ad1ff');qClouds(x);qGround(x,100)},
 room(x){x.fillStyle='#e9d8bd';x.fillRect(0,0,160,144);x.fillStyle='#d8c3a2';for(let i=0;i<160;i+=16)x.fillRect(i,0,1,96);x.fillStyle='#b8865b';x.fillRect(0,96,160,48);x.fillStyle='#a3744b';for(let j=100;j<144;j+=8)x.fillRect(0,j,160,1);
  x.fillStyle='#9ad1ff';x.fillRect(16,18,34,26);x.fillStyle=QP.w;x.fillRect(32,18,2,26);x.fillRect(16,30,34,2);x.fillStyle='#8a5a3b';x.fillRect(52,92,58,6);x.fillRect(56,98,4,16);x.fillRect(102,98,4,16)},
 gate(x){qSky(x,'#3a3260','#ff9a6a');qGround(x,108,'#4a4a5a');x.fillStyle='#6b6b7d';x.fillRect(10,30,140,78);x.fillStyle='#57576a';for(let i=10;i<150;i+=12)x.fillRect(i,24,8,8);for(let j=38;j<108;j+=10)for(let i=10+(j%20);i<150;i+=20)x.fillRect(i,j,10,1);
  x.fillStyle=QP.k;x.fillRect(62,56,36,52);x.fillStyle='#2b2236';x.fillRect(64,58,32,50)},
 map(x){x.fillStyle='#3c7a4a';x.fillRect(0,0,160,144);for(let i=0;i<50;i++){x.fillStyle=i%2?'#478a55':'#35704a';x.fillRect((i*37)%160,(i*53)%144,3,2)}
  const N=QNODE;x.fillStyle='#e8d6a8';for(let i=0;i<N.length-1;i++){const [a,b]=N[i],[c,d]=N[i+1];for(let s=0;s<=1;s+=.02)x.fillRect(Math.round(a+(c-a)*s)-2,Math.round(b+(d-b)*s)-2,5,5)}
  N.forEach(([a,b],i)=>{x.fillStyle=i<Q.ch?QP.g:i===N.length-1?QP.y:QP.w;x.fillRect(a-4,b-4,9,9);x.fillStyle=QP.k;x.fillRect(a-2,b-2,5,5)});
  qSpr(x,QS.tree,8,8,2);qSpr(x,QS.tree,70,10,1);qSpr(x,QS.tree,120,120,2);qSpr(x,QS.house,138,4,1)},
 lots(x){qSky(x,'#2c5a8c','#9ad1ff');qGround(x,70,'#5c8a4a');[[8,'a'],[58,'b'],[108,'c']].forEach(([lx,k],i)=>{x.fillStyle=k==='c'&&Q.found.c?'#6a9ac8':'#c9a978';x.fillRect(lx,86,44,30);x.strokeStyle=QP.k;x.strokeRect(lx+.5,86.5,43,29);
   x.fillStyle=QP.k;x.font='10px monospace';x.fillText('ABC'[i],lx+19,82);if(k==='b'&&Q.found.b){x.fillStyle=QP.r;x.fillRect(lx+4,120,36,3)}});x.fillStyle='#8a8a8a';x.fillRect(0,118,160,8);x.fillStyle=QP.w;for(let i=0;i<160;i+=14)x.fillRect(i,121,7,1)},
 office(x){x.fillStyle='#dfe7ee';x.fillRect(0,0,160,144);x.fillStyle='#b9c6d2';x.fillRect(0,96,160,48);x.fillStyle=QP.w;x.fillRect(84,20,62,74);x.strokeStyle=QP.k;x.strokeRect(84.5,20.5,61,73);x.fillStyle=QP.k;x.font='8px monospace';x.fillText('みつもり',96,32);
  for(let j=40;j<88;j+=8){x.fillStyle='#c7c1d6';x.fillRect(90,j,34,2);x.fillRect(128,j,12,2)}x.fillStyle=QP.r;x.fillRect(90,80,50,2)},
 castle(x){qSky(x,'#1a1830','#4a3a70');qGround(x,112,'#3a3a4a');x.fillStyle='#55557a';x.fillRect(20,40,120,72);for(let i=20;i<140;i+=12)x.fillRect(i,32,8,8);x.fillStyle='#44446a';x.fillRect(64,20,32,20);for(let i=64;i<96;i+=8)x.fillRect(i,14,5,6);
  x.fillStyle=QP.y;x.fillRect(40,60,6,8);x.fillRect(114,60,6,8);x.fillStyle=QP.k;x.fillRect(66,80,28,32)},
 battle(x){qSky(x,'#1a1830','#3a3260');x.fillStyle='#2a6a46';x.beginPath();x.ellipse(116,68,34,8,0,0,7);x.fill();x.beginPath();x.ellipse(40,124,40,9,0,0,7);x.fill()},
 port(x){qSky(x,'#ff9a6a','#ffd9a0');x.fillStyle='#3d6fb8';x.fillRect(0,96,160,48);x.fillStyle='rgba(255,255,255,.4)';for(let i=0;i<8;i++)x.fillRect((i*23+(QR.T>>2))%170-10,104+(i%3)*10,12,1);x.fillStyle='#8a5a3b';x.fillRect(0,88,70,8);x.fillRect(10,96,4,20);x.fillRect(50,96,4,20)},
 future(x){qSky(x,'#ff7a59','#ffd25e');qGround(x,100,'#4f7a3a');qSpr(x,QS.house,52,58,3);qSpr(x,QS.tree,120,52,4);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,0,160,144)}
};
const QNODE=[[14,120],[40,96],[72,112],[100,84],[124,104],[134,66],[108,40],[146,22]];
function qFrame(){QR.T++;const cv=document.getElementById('qcv');if(!cv){QR.raf=0;return}const x=cv.getContext('2d');if(!x){QR.raf=0;return}x.imageSmoothingEnabled=false;
 const sh=QR.shake>0?((QR.T>>1)%2?2:-2):0;if(QR.shake>0)QR.shake--;x.save();x.translate(sh,0);
 (QBG[QR.scene]||QBG.field)(x);
 if(QR.scene==='map'&&QR.walk){const w=QR.walk;w.t=Math.min(1,w.t+.02);const [a,b]=QNODE[w.from],[c,d]=QNODE[w.to];qSpr(x,QS.hero[(QR.T>>3)%2],Math.round(a+(c-a)*w.t)-5,Math.round(b+(d-b)*w.t)-14,1);if(w.t>=1&&w.done){const f=w.done;w.done=null;setTimeout(f,150)}}
 else if(QR.scene==='map'){const [a,b]=QNODE[Math.min(Q.ch,QNODE.length-1)];qSpr(x,QS.hero[0],a-5,b-14,1)}
 QR.actors.forEach(a=>{const s=QS[a.s];if(!s)return;const rows=Array.isArray(s[0])?s[(QR.T>>4)%2]:s;qSpr(x,rows,a.x,a.y+(a.bob?((QR.T>>4)%2)*2:0),a.sc||3)});
 x.restore();QR.raf=requestAnimationFrame(qFrame)}
function qScene(s,actors){QR.scene=s;QR.actors=actors||[]}
const SAI_A={s:'sai',x:36,y:30,sc:4,bob:1};

/* ---- メッセージと選択（Promise で待つ） */
let QM={queue:[],typing:0,full:'',res:null,busy:false};
const qRM=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function qSay(lines){return new Promise(res=>{QM.queue=[].concat(lines).filter(Boolean);QM.res=res;qUI('');qNext()})}
function qNext(){const t=document.getElementById('qtxt'),nx=document.getElementById('qnx');if(!t)return;
 if(!QM.queue.length){if(nx)nx.hidden=true;const r=QM.res;QM.res=null;r&&r();return}
 QM.full=QM.queue.shift();t.textContent='';if(nx)nx.hidden=true;clearInterval(QM.typing);QM.typing=0;
 if(qRM()||/jsdom/i.test(navigator.userAgent||'')){t.textContent=QM.full;if(nx)nx.hidden=false;return}
 let i=0;QM.typing=setInterval(()=>{t.textContent=QM.full.slice(0,++i);if(i>=QM.full.length){clearInterval(QM.typing);QM.typing=0;if(nx)nx.hidden=false}},26)}
function qAdv(){const ui=document.getElementById('qui');if(ui&&ui.children.length)return;if(QM.typing){clearInterval(QM.typing);QM.typing=0;document.getElementById('qtxt').textContent=QM.full;document.getElementById('qnx').hidden=false;return}if(QM.res)qNext()}
function qUI(h){const ui=document.getElementById('qui');if(ui)ui.innerHTML=h}
function qAsk(prompt,opts,cls){return new Promise(res=>{const t=document.getElementById('qtxt');if(t)t.textContent=prompt;document.getElementById('qnx').hidden=true;
 qUI(`<div class="qmenu ${cls||''}">${opts.map((o,i)=>`<button type="button" data-qi="${i}">${o[0]}</button>`).join('')}</div>`);
 document.querySelectorAll('#qui [data-qi]').forEach(b=>b.onclick=e=>{e.stopPropagation();qUI('');res(opts[+b.dataset.qi][1])});
 setTimeout(()=>{const f=document.querySelector('#qui button');if(f)try{f.focus({preventScroll:true})}catch(e){}},40)})}
function qHud(){const g=document.getElementById('qg'),h=document.getElementById('qhpb'),c=document.getElementById('qzc'),hud=document.getElementById('qhud');if(!hud)return;
 hud.hidden=!Q.gold;if(g)g.textContent=qm(Q.gold);if(h){h.style.width=Math.max(0,Q.hp)+'%';h.className=Q.hp<35?'bad':Q.hp<65?'warn':''}if(c)c.textContent=Object.keys(Q.zukan).length+'/'+QZN}
function qZ(k){if(Q.zukan[k]||!QZ[k])return '';Q.zukan[k]=1;qSave();qHud();return `いえずかんに「${QZ[k][0]}」が のった！`}
function qHP(d){Q.hp=Math.max(0,Math.min(100,Q.hp+d));qSave();qHud();if(d<0)QR.shake=18}
function qFlash(){const f=document.getElementById('qflash');if(!f)return;f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
function qWalk(to){return new Promise(res=>{qScene('map');QR.walk={from:Math.max(0,to-1),to,t:0,done:()=>{QR.walk=null;res()}};document.getElementById('qst').textContent=`しょう ${to}/7`})}
const qWait=ms=>new Promise(r=>setTimeout(r,ms));
function qGo(tool){Q.back=tool;qSave();track('quest_tool',{tool});location.href=pageURL(tool)}

/* ===== シナリオ ===== */
const QTYPE={chumon:'ちゅうもん住宅（土地から）',tateuri:'たてうり住宅',chuko:'ちゅうこ一戸建て',mansion:'マンション'};
const qHold=()=>Q.type==='mansion'?4.5:Q.type==='chuko'?3:2.5;
const qCostRate=()=>({chumon:8,tateuri:6,chuko:8,mansion:7})[Q.type]||7;

async function qPrologue(){
 qScene('field',[SAI_A]);
 await qSay(['？？？「やあ！ ようこそ、\nいえさがしの せかいへ。」','ぼくは サイさん。\nサイのまどの あんないやくだよ。','せなかの すきまには、\nみんなの よさんが つまってるんだ。','この たびを クリアすると、\n家づくりの「ぜんたいず」が\nくっきり 見えるように なるよ。','さいしょに、きみの「ぼうけんのしょ」を\nよませて もらうね。\n（この たんまつに のこってる 結果を 読むだけ。\nどこにも おくらないよ）']);
 await qScan();
 const t=await qAsk('どの 家を めざす？',[['ちゅうもん住宅（土地から）','chumon'],['たてうり住宅','tateuri'],['ちゅうこ一戸建て','chuko'],['マンション','mansion']]);
 Q.type=t;qSave();track('quest_type',{type:t});
 const L={chumon:['「ちゅうもん住宅」だね。いちばん 長い たびだ。','土地さがし、会社えらび、見積もり、工事。\nきめることが いちばん 多い。\nそのぶん、学べることも いちばん 多いよ。'],
  tateuri:['「たてうり住宅」だね。','できあがった家を 見て きめられるのが つよみ。\nそのぶん「見る目」が だいじに なるよ。'],
  chuko:['「ちゅうこ一戸建て」だね。','おなじ よさんで、広さや 場所を とりやすい。\nでも「安い理由」を 見ぬく 目が いるよ。'],
  mansion:['「マンション」だね。','駅の ちかさと、管理を まかせられる 気楽さ。\nそのかわり、管理費と 修繕積立金が ずっと つづくよ。']}[t];
 await qSay(L);
}
async function qScan(){
 const life=qLife(),loan=qTool('loan'),r2b=qTool('rent2buy'),koujo=qTool('koujo'),zoyo=qTool('zoyo'),hs=qTool('hoshou'),pins=qPins();
 const have=QITEM.filter(i=>qHave(i[0]));
 if(!have.length)await qSay(['……','………。','ぼうけんのしょが、まっしろだ！','どうぐぶくろも からっぽ……。\nサイのまどの ツールは、ぜんぶ この たびの「どうぐ」なんだ。','まあ いいさ。\nはじめての 人は みんな そうだよ。\nこの たびで いっしょに うめていこう。']);
 else await qSay([`ふむふむ。どうぐぶくろの 中は ${have.length}/${QITEM.length}。`,`${have.slice(0,4).map(i=>i[1]).join('、')}${have.length>4?'……':''}\nもう もってるね。`,have.length>=8?'なかなかの つわものだ……！':have.length>=3?'いい スタートだ。':'これから ふやしていこう。']);
 if(life){Q.inp.take=Math.round(life.take*10)/10||Q.inp.take;Q.inp.sav=Math.round(life.sav)||Q.inp.sav;Q.inp.rent=n(life.S.rent)||Q.inp.rent;Q.inp.live=n(life.S.live)||Q.inp.live;qSave();
  const st=life.s.st;const lines=[`ライフプラン診断を 見たよ。\nきみの 家計は 95歳までで「${st.t}」。`];
  if(st.c==='bad')lines.push('……正直に いうね。いまの 計画のままだと、\nとちゅうで お金が たりなくなる。','家の よさんは、この たびで\nいっしょに 見なおしていこう。');
  else if(st.c==='warn')lines.push('たりなくは ならないけど、\nよゆうは 少なめだ。家の よさんは 慎重にね。');
  else lines.push('いい ちょうしだ。この よゆうを\n家で ぜんぶ つかい切らないように しよう。');
  if(life.S.house==='buy')lines.push(`診断では ${n(life.S.buyAge)}歳で ${qm(n(life.S.price))}万円の 家を\n買う 計画に なってるね。おぼえておくよ。`);
  await qSay(lines);
 }else{
  await qSay(['……えっ。','まだ ライフプラン診断、してないの？','それは、地図を もたずに\nダンジョンに 入るような ものだよ……！','家の よさんは、95歳までの 家計で\n決めるのが いちばん たしかなんだ。']);
  const c=await qAsk('どうする？',[['いま 診断してくる（もどったら つづきから）','go'],['あとで いい（この たびでは ざっくり入れる）','later']],'one');
  if(c==='go'){await qSay(['いってらっしゃい！\nもどってきたら、つづきから はじめるよ。']);qGo('lifeplan');return new Promise(()=>{})}
  await qSay(['わかった。じゃあ この たびでは\nざっくりの 数字で 進めよう。','でも クリアしたら、ぜったい やってね。\nサイさんとの 約束だよ。']);
 }
}

async function qCh1(){
 qScene('room',[{s:'partner',x:66,y:46,sc:3},{s:'kid',x:104,y:66,sc:3},{s:'sai',x:6,y:76,sc:2,bob:1}]);
 await qSay(['しょう1：かぞくかいぎの むら','家族が テーブルに あつまった。','サイさん「家族の『ほしい』を、\nぜんぶ 出しきるところから はじめよう」']);
 const W=[['駅まで 歩ける','eki'],['広い リビング','ldk'],['子ども部屋が 2つ','kids'],['車が 2台 とまる','car'],['在宅ワークの 部屋','work'],['広い 庭','niwa'],['小学校が ちかい','school'],['新しい 設備（食洗機・床暖房）','setsubi']];
 await qSay(['ひとつずつ、「ぜったい」「できれば」「なくていい」を\nえらんでね。']);
 for(const [l,k] of W){const v=await qAsk(`「${l}」は？`,[['ぜったい','must'],['できれば','want'],['なくていい','no']],'three');Q.wish[k]=v}
 const must=Object.values(Q.wish).filter(v=>v==='must').length;Q.over=must>4?1:0;qSave();
 if(must>4){await qSay([`「ぜったい」が ${must}こ も ある……！`,'サイさん「ぜんぶ かなう家は、\nよさんの 中には まず ないんだ」','このままだと、あとで よさんが はみ出すかも。\n（この せんたくは、のちの 章に ひびくよ）']);qHP(-10)}
 else await qSay([`「ぜったい」は ${must}こ。いい しぼりかただ！`,'サイさん「ぜったいは 3〜4こまでが めやす。\nあとは よさんと そうだん だね」']);
 await qSay([qZ('yuusen')]);
 const h=await qAsk('サイさん「いまの 住まいは？」',[['賃貸','rent'],['持ち家（住みかえ）','own'],['親の 土地や 実家が ある','oya']],'one');Q.now=h;qSave();
 if(h==='own'){const sl=qSell();
  if(sl){Q.inp.sell=Math.max(0,Math.round(sl.c.net));qSave();await qSay([`すみかえの かぎ（売却・住み替えシミュレーター）を 見たよ。\nいまの 家を ${qm(n(sl.V.price))}万円で 売ると、手取り ${qm(sl.c.net)}万円。`,sl.c.net>0?'この お金を、次の 家の 自己資金に たせるね！':'……ローンが 残って、手取りが マイナスだ。\n売る 価格か、売る 時期を 考えなおそう。'])}
  else{await qSay(['住みかえなら、いまの 家が いくらで 売れるかで\n予算が ガラッと かわるよ。']);await qOffer('sell','売ったときの 手取りと、ローンを 返し切れる 価格が わかるよ')}
  if(!qSouba())await qSay(['（売却相場の目安で、町名ごとの 相場も 見られるよ）']);
  await qSay(['それと……売らずに「貸す」手も ある。',qHave('kasu')?'かす？うる？の はかりも もってるね。手残りで くらべた 結果を 思い出して。':'貸す・売る 比べる診断で、家賃の 手残りと 売却の 手取りを くらべられるよ。'])}
 if(h==='oya'){Q.oya=1;qSave();await qSay(['親の 土地に 建てるなら、土地代は かからない。\nこれは 大きい！','でも 宅建士いわく「親の土地は 段取りが 9割」。','名義は 誰？ 兄弟は 納得してる？\n親が 元気な うちに 話して おかないと、\n住宅ローンの 担保にも できなくなるんだ。',qHave('souzoku')?'のこす人の まきもの（相続の準備チェックシート）、\nもう 親と やってみたんだね。えらい！':'相続の準備チェックシート（遺す方へ）を、\n親と いっしょに やってみるのが おすすめだよ。'])}
 const vs=qTool('vs');
 await qSay(['そもそも……買う？ 借りつづける？']);
 if(vs)await qSay([`かりる？かう？の コインを 見たよ。`,vs.R.cross?`きみの 条件だと、${vs.R.cross}歳の ころから\n持ち家の ほうが トクに なる 計算だった。`:'きみの 条件だと、計算の 期間では\n賃貸の ほうが 安い 結果だったね。\n買うなら「お金」いがいの 理由を 大事にしよう。']);
 else{await qSay(['正解は 家庭ごとに ちがう。\nその 土地で 長く 暮らす かどうかが 分かれ目だ。']);await qOffer('vs','賃貸と 持ち家の 総額を 年ごとに くらべられるよ')}
 const d=await qAsk('パートナー「いつまでに 住みたい？」',[['子どもの 入学までに（期限あり）','dl'],['いい家が あれば いつでも','free']],'one');Q.deadline=d==='dl';qSave();
 if(Q.deadline)await qSay(['期限が あるのは いいこと。\nでも 期限に おわれて あせって決めるのが、\nいちばん 多い 失敗でも あるんだ。','逆算すると、注文住宅なら 1年半前には\n動きだしたいね。']);
 else await qSay(['あせらないのは つよい。\nただ、家賃は はらい続けるから、\n「いつまで さがすか」は 決めておこう。']);
}

async function qCh2(){
 qScene('gate',[{s:'gate',x:54,y:40,sc:4},{s:'sai',x:4,y:96,sc:2,bob:1}]);
 await qSay(['しょう2：よさんの とりで','門番「ここを とおるには、\nよさんを しめしてもらおう」','サイさん「数字を 入れよう。\n（この たんまつの 中だけで 計算するよ）」']);
 await qBudgetForm();
 const life=qLife();
 const A=Math.max(0,n(Q.inp.sav)-n(Q.inp.live)*6-100+n(Q.inp.gift)+n(Q.inp.sell));
 const Bok=Math.round(n(Q.inp.take)*.22*10)/10, Bmax=Math.round(n(Q.inp.take)*.35*10)/10; // 手取りの22%（目安の20〜25%の間）と35%
 const rate=CFG.loanRates.hendo,okL=Math.floor(qPV(Bok,rate,35)/10)*10,maxL=Math.floor(qPV(Bmax,CFG.screenRate,35)/10)*10;
 await qSay(['門番「とりでには、ふたつの 門が ある」',`ひとつは「借りられる額の 門」。\n審査で 借りられる 上限は、およそ ${qm(maxL)}万円。`,`もうひとつは「返せる額の 門」。\n手取りの 2割ちょっとで 返すなら、${qm(okL)}万円。`]);
 const g=await qAsk('どちらの 門を くぐる？',[['借りられる額の 門（大きい家が 買える！）','max'],['返せる額の 門（ちょっと せまい）','ok']],'one');Q.gate=g;
 if(g==='max'){qFlash();QR.shake=24;await qSay(['門を くぐった とたん……\nずしっと 体が おもくなった！',`毎月の 返済は ${Bmax}万円。手取りの 35%だ。`,'教育費、車の 買いかえ、老後の つみたて。\nぜんぶ この のこりで まわすことに なる。','HPが 30 へった！']);qHP(-30);
  const c=await qAsk('サイさん「……もどる？」',[['やっぱり 返せる額の 門に する','ok'],['このまま いく','max']],'one');Q.gate=c;if(c==='ok'){qHP(20);await qSay(['かしこい！ HPが 20 もどった。'])}}
 const loan=Q.gate==='max'?maxL:okL,B=Q.gate==='max'?Bmax:Bok;Q.loan=loan;Q.monthly=B;Q.cash=A;Q.gold=A+loan;Q.rate=rate;qSave();qHud();
 await qSay([`きみの そうよさん（ゴールド）は……`,`${qm(Q.gold)}万円！\n（自己資金 ${qm(A)}万 ＋ 借入 ${qm(loan)}万）`,'自己資金は、貯金から 生活費の半年分と\n引っ越し・家具の 100万円を 先に よけた 数字だよ。',qZ('kaesu'),qZ('shinsa')]);
 if(n(Q.inp.sell))await qSay([`（いまの 家を 売った 手取り ${qm(Q.inp.sell)}万円も\n自己資金に 入れて あるよ）`]);
 const rb=qTool('rent2buy');
 if(rb)await qSay([`やちんの ものさしでは、いまの 家賃と おなじ 負担で\n買える 家は ${qm(rb.R.price)}万円 だったね。`,rb.R.price<Q.gold?'ゲームの そうよさんは それより 大きい。\n毎月の 負担は 家賃より 上がると おぼえておこう。':'家賃なみの 負担に おさまる 計算だ。']);
 const lt=qTool('loan');
 if(lt){const d=Math.round(loan-lt.R.ok);await qSay([`住宅ローン診断で 出した「無理なく返せる借入」は\n${qm(lt.R.ok)}万円 だったね。`,Math.abs(d)<100?'ほぼ おなじだ。ブレない 計画だね！':d>0?`いまの 借入は それより ${qm(d)}万円 多い。\n……ちょっと 背のび ぎみだよ。`:`いまの 借入は それより ${qm(-d)}万円 少ない。\nよゆうを 残せているね。`])}
 else{await qSay(['住宅ローン診断は まだ みたいだね。']);await qOffer('loan','年収から「審査の上限」と「無理のない額」を ならべて 見られるよ')}
 if(life&&life.S.house==='buy'){const p=n(life.S.price),d=Math.round(Q.gold-p*1.07);await qSay([`ライフプランで 計画した 家は ${qm(p)}万円。\n諸費用こみで ${qm(p*1.07)}万円 くらい。`,d>=0?`そうよさんの 中に おさまるね。\nのこり ${qm(d)}万円は よびひ として とっておこう。`:`そうよさんを ${qm(-d)}万円 オーバーしてる！\nライフプランの 家の 価格、見なおしが ひつようかも。`])}
 if(n(Q.inp.gift)>0){const z=qTool('zoyo');await qSay(['親からの 援助が あるんだね。',z?`おやからの おくりもの（贈与税の目安）を 見たよ。\n${qm(n(z.V.amount))}万円の 援助なら、${z.R.canHouse?'住宅資金の 非課税が つかえそう。':'条件を もう一度 確かめよう。'}\n翌年の 申告を わすれずに！`:'住宅資金の 贈与は、条件しだいで 非課税。\nでも 申告しないと つかえないんだ。',qZ('zouyo')]);if(!z)await qOffer('zoyo','非課税・暦年・相続時精算課税を くらべられるよ')}
 const r=await qAsk('門番「金利の タイプは？」',[['変動金利（いまは 低い）','hendo'],['全期間固定（ずっと 同じ）','flat']],'one');Q.rtype=r;
 if(r==='flat'){Q.rate=CFG.loanRates.flat;const m=qPMT(Q.loan,Q.rate,35);await qSay([`固定金利 ${Q.rate}%。毎月 ${m.toFixed(1)}万円。`,`変動より 高いけど、\n35年間 返済額が かわらない あんしん つきだ。`,m>Q.monthly+.5?'ただ、予定の 返済額より 高くなる。\nそのぶん 借入を へらすか、よさんを 見なおそう。':''])}
 else{const m0=qPMT(Q.loan,Q.rate,35),m1=qPMT(Q.loan,Q.rate+1,35),m2=qPMT(Q.loan,Q.rate+2,35);await qSay([`変動金利 ${Q.rate}%。毎月 ${m0.toFixed(1)}万円。`,`もし 金利が 1%上がると ${m1.toFixed(1)}万円、\n2%上がると ${m2.toFixed(1)}万円。`,'サイさん「この 数字、おぼえておいてね。\n……あとの 章で、ためされるから」',qZ('hendo')])}
 qSave();
 const q=await qAsk('門番「さいごの しつもんだ。\n事前審査の まえに、やらない ほうが いいのは？」',[['車の ローンを くむ','car'],['貯金を ふやす','sav'],['ゆっくり 寝る','sleep']],'one');
 if(q==='car')await qSay(['門番「せいかい！ とおって よし」','新しい ローンや 分割払いは、\n審査の 結果を かえてしまうことが あるんだ。',qZ('jizen')]);
 else{qHP(-5);await qSay(['門番「……ちがう。こたえは『車の ローンを くむ』だ」','審査が おわるまでは、\n新しい ローンや カードの 分割払いは がまん。',qZ('jizen')])}
}
async function qBudgetForm(){
 const F=[['take','世帯の 手取り月収','万円/月',1],['sav','いまの ちょきん（すぐ使える分）','万円',50],['rent','いまの やちん','万円/月',.5],['live','毎月の 生活費（家賃いがい）','万円/月',1],['gift','親などからの 援助','万円',50]];
 return new Promise(res=>{const t=document.getElementById('qtxt');t.textContent='もちものを おしえて（＋・−で かえる）';document.getElementById('qnx').hidden=true;
  qUI(`<div class="qform">${F.map(([k,l,u])=>`<div class="qrow"><span>${l}</span><span class="qstep"><button type="button" data-qk="${k}" data-qd="-1" aria-label="${l}をへらす">−</button><output id="qv_${k}">${n(Q.inp[k])}</output><small>${u}</small><button type="button" data-qk="${k}" data-qd="1" aria-label="${l}をふやす">＋</button></span></div>`).join('')}</div><div class="qmenu one"><button type="button" id="qok">これで けってい</button></div>`);
  document.querySelectorAll('#qui [data-qk]').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.qk,st=F.find(f=>f[0]===k)[3];Q.inp[k]=Math.max(0,Math.round((n(Q.inp[k])+st*(+b.dataset.qd))*10)/10);document.getElementById('qv_'+k).textContent=Q.inp[k]});
  document.getElementById('qok').onclick=e=>{e.stopPropagation();qUI('');qSave();res()}})}

const QLOT={a:['A：駅ちかの きれいな 四角い土地','まわりの 相場どおり。土地に よさんを たくさん つかう'],b:['B：相場より 3割 安い 土地','広さも ほどほど。なのに 安い……'],c:['C：郊外の 広い 土地','ゆったり 建てられる。川が ちかい']};
async function qCh3(){
 const ch=Q.type==='chumon';
 qScene('lots',[{s:'sai',x:4,y:30,sc:2,bob:1}]);
 await qSay([ch?'しょう3：とちの もり':'しょう3：ぶっけんの もり',ch?'3つの 土地が 見つかった。':'3つの 物件が 見つかった。',`${QLOT.a[0]}\n${QLOT.a[1]}`,`${QLOT.b[0]}\n${QLOT.b[1]}`,`${QLOT.c[0]}\n${QLOT.c[1]}`]);
 const pins=qPins();
 if(pins.length)await qSay([`あれ、きみの 地図メモに\n「${pins[0].t||pins[0].addr}」が あるね。`,'その場所も、いまから やる 3つの しらべかたで\n見てみると いいよ。（地図メモなら\nハザードマップも かさねて 見られる）']);
 else await qSay(['サイさん「住まいの地図メモは まだ 使ってない？\n気になる 場所に ピンを たてて、\nハザードマップも かさねて 見られるんだ」']);
 await qSay(['しらべる 道具は 3つ。\nでも、つかえるのは 2回まで。\n（実際の 家さがしも、時間は かぎられてるからね）']);
 const tools=[['役所で しらべる（道路・用途地域）','yaku'],['ハザードマップを 見る','haz'],['夜と 休日に 歩いてみる','yoru'],['販売図面の 備考欄を 読む','bikou']];
 let left=2;const used={};
 while(left>0){const opts=tools.filter(t=>!used[t[1]]);const c=await qAsk(`どれで しらべる？（のこり ${left}回）`,opts,'one');used[c]=1;left--;
  if(c==='yaku'){Q.found.b=1;await qSay(['役所の 窓口で、道路と 法律の しらべものを した。','B の土地……前の道は 建築基準法の 道路じゃない！\n「再建築不可」だった。','安い 理由が わかった！',qZ('setsudo'),'ついでに、A の 前の道は 幅3.5m。\n家を 建てるとき 少し 下がる「セットバック」が いるね。',qZ('setback'),qZ('youto')])}
  if(c==='haz'){Q.found.c=1;await qSay(['ハザードマップを かさねて みた。','C の土地は、洪水で 0.5〜3mの\n浸水が 想定される 区域だった。','住めない わけじゃない。\nでも 水災の 保険や、1階の つくりを 考えたいね。',qZ('hazard')])}
  if(c==='yoru'){await qSay(['夜と 休日に、3つの 土地を 歩いてみた。','A は 夜も 明るくて、人どおりも ある。\nC は 街灯が すくなく、まっくら だった。','休日の 昼、B の まわりは 車が とおれない ほど\n道が せまかった。',qZ('yoru')])}
  if(c==='bikou'){Q.found.b=1;await qSay(['販売図面の いちばん下、小さな 字を 読んだ。','B：「再建築不可」「私道負担あり」','……ちゃんと 書いてあった！',qZ('setsudo'),qZ('shindou')])}
 }
 const pick=await qAsk('どれに する？',[[QLOT.a[0],'a'],[QLOT.b[0],'b'],[QLOT.c[0],'c']],'one');Q.lot=pick;qSave();
 if(pick==='b'){qFlash();if(Q.found.b){await qSay(['サイさん「えっ、B に するの？\n再建築不可だって わかってるのに……」','建て替えも できないし、ローンも くみにくい。\n売るときも 買い手が 見つかりにくいよ。']);const c=await qAsk('ほんとうに B に する？',[['やっぱり やめる','a'],['C に する','c'],['それでも B','b']],'one');Q.lot=c}
  else{await qSay(['安い！ と 思って B に きめかけた そのとき……','宅建士の なかまが かけつけた！',`宅建士「まって。この土地、\n前の道が 建築基準法の 道路じゃない」`,'「再建築不可」。\n安いのには、やっぱり 理由が あったんだ。',qZ('setsudo')]);qHP(-10);Q.lot='a';await qSay(['……A の 土地に きりかえた。'])}}
 if(Q.lot==='c')await qSay([Q.found.c?'C に きめた。浸水の 想定を 知ったうえでの えらびかた。いいね。':'C に きめた。……でも、ハザードマップは 見てないよね？','水災の 保険と、1階の 高さは、\n建築会社と 相談しよう。']);
 if(Q.lot==='a')await qSay(['A に きめた。高いけど、売りやすい 土地だ。','そのぶん、建物に かけられる よさんは へる。\n土地と 建物の 配分は、建築会社と 相談しよう。']);
 if(ch){await qSay(['あと 2つ、土地の しらべもの。','前の道に 水道管と ガス管は 来てる？\n来てないと、引き込みに 数十万〜百万円 以上。',qZ('infra'),'地盤は、買ってから 調査することが 多い。\n弱ければ 地盤改良で 30万〜150万円 以上。',qZ('jiban')])}
 const sb=qSouba();
 await qSay([sb?`そうばの めがね（売却相場の目安）も もってるね。\n相場を 知っていれば「3割安い」は すぐ あやしいと 気づける。`:'相場を 知っていれば、「3割 安い」は すぐ あやしいと 気づける。']);if(!sb)await qOffer('souba','国の 取引データから、町名ごとの 相場の はばが わかるよ');
 if(ch){const land=Math.round((Q.gold-Q.cash)*(Q.lot==='a'?.45:.32)),fee=chukaiCalc({price:land}).total,reg=20;Q.land=land;Q.cash-=Math.round(fee+reg);qSave();
  await qSay([`土地の 価格は ${qm(land)}万円。`,`仲介手数料は 法律の 上限で ${qm(fee)}万円（税込）。\n${land>400?`（${qm(land)}万円×3%＋6万円）×1.1 の 計算だよ。`:''}`,qHave('chukai')?'てすうりょうの そろばん（仲介手数料の計算）の とおりだね。':'仲介手数料の計算ツールで、ほかの 価格でも ためせるよ。',`登記などと あわせて、現金が ${qm(fee+reg)}万円 へった。`,`建物と 諸費用に つかえるのは、のこりの ${qm(Q.gold-land)}万円。\n（建物の 本体だけでなく、付帯工事や 諸費用も ここから）`])}
 if(Q.lot==='b'){qHP(-25);await qSay(['……再建築不可の 土地を 買った。','この せんたくは、さいごの 章で\nきみを くるしめる かもしれない。'])}
}

async function qCh4(){
 const t=Q.type;
 if(t==='chumon'){qScene('office',[{s:'takken',x:20,y:52,sc:3},{s:'sai',x:4,y:110,sc:1}]);
  await qSay(['しょう4：けんちくがいしゃの むら','2社から 見積もりが とどいた。','X社「本体工事 一式 2,400万円」\nY社「本体工事 2,150万円＋別途工事 いろいろ」','サイさん「Y社の ほうが 安い……？\nほんとうかな」']);
  const items=[['地盤改良','jiban',100],['外構（駐車場・フェンス）','gaikou',180],['給排水の 引き込み','kyuhai',80],['照明・カーテン','shoumei',50],['キッチン','kit',0],['屋根','yane',0]];
  await qSay(['X社の「一式」に ふくまれて いないかも しれない ものを、\nぜんぶ えらぼう。（えらんだら「おわり」）']);
  const pickd={};while(true){const c=await qAsk('えらんだもの：'+(Object.keys(pickd).map(k=>items.find(i=>i[1]===k)[0]).join('・')||'なし'),[...items.filter(i=>!pickd[i[1]]).map(i=>[i[0],i[1]]),['おわり','end']]);if(c==='end')break;pickd[c]=1}
  let hit=0,miss=0,wrong=0,add=0;items.forEach(([l,k,v])=>{if(v>0){if(pickd[k]){hit++;add+=v}else{miss++;Q.est[k]=v}}else if(pickd[k])wrong++});qSave();
  await qSay([`見ぬいた 別途工事：${hit}/4`,hit===4?'かんぺき！ 宅建士「付帯工事は、本体の 2〜3割 かかることも 多いんです」':`見のがした ものが ${miss}つ ある……。\nこれは あとで ひびくよ。`,wrong?'キッチンや 屋根は、ふつう 本体工事に 入っているよ。':'',qZ('isshiki'),qZ('futai'),`見ぬいた 別途工事 ${add}万円を、\nはじめから よさんに 入れておけた。`]);
  await qSay(['サイさん「つぎは、お金を はらう タイミング」','注文住宅は、契約・着工・上棟・引き渡しの\n数回に わけて はらうことが 多い。','でも 住宅ローンは、ふつう 家が\n完成してから 出るんだ。',qZ('shiharai')]);
  const ts=await qAsk('完成前の 支払いは、どう する？',[['つなぎ融資を つかう','tsunagi'],['自己資金で はらう','self'],['なにも しない','none']],'one');Q.tsunagi=ts;
  if(ts==='none'){qHP(-15);await qSay(['……着工金の 請求書が とどいた！ はらえない！','宅建士「先に 金融機関と 相談しておかないと。\nつなぎ融資か、分割で 出してくれる ローンを」','あわてて つなぎ融資を くんだ。']);Q.tsunagi='tsunagi'}
  if(Q.tsunagi==='tsunagi'){Q.cash-=30;await qSay(['つなぎ融資の 利息と 手数料で、\n現金が 30万円 へった。',qZ('tsunagi')])}
  else{await qSay(['自己資金で はらう。利息は かからないけど、\n手元の お金が 一時的に へる。','生活費の よびまで つかわないように 気をつけて。',qZ('tsunagi')])}
  qSave();
 }else if(t==='chuko'){qScene('battle',[{s:'shady',x:94,y:24,sc:3},{s:'hero',x:26,y:82,sc:4}]);
  await qSay(['しょう4：いんすぺくしょんの やかた','築25年の 一戸建て。見た目は きれいだ。','でも、ほんとうの すがたは……？']);
  const c=await qAsk('どうする？',[['建物の 調査（インスペクション）を たのむ','ins'],['見た目で 決める','eye']],'one');
  if(c==='ins')await qSay(['床下に シロアリの あと、屋根に 雨もりの あと。','でも 直せる 程度。修理費を 見こんで\n価格の 相談が できた！',qZ('futekigo')]);
  else{qHP(-15);await qSay(['……住んで 3か月、雨もりが した。','売主は 個人。契約で「通知期間は 引き渡しから\n3か月」と 決まっていた。ぎりぎり……！',qZ('futekigo')])}
  await qSay(['宅建士「1981年5月以前の 建物は 旧耐震。\n住宅ローン控除の 条件も 確かめましょう」']);
  const ck=qCnt('sainomado-chuko-v1');if(ck)await qSay([`ちゅうこの しらべがき（中古住宅チェックシート）、\n${ck}こ チェック ずみだね。のこりも 内見で 確かめよう。`]);else await qOffer('chuko','道路・耐震・雨もり・設備まで、内見で 見る ところを まとめてあるよ');
 }else if(t==='mansion'){qScene('castle',[{s:'takken',x:20,y:70,sc:3}]);
  await qSay(['しょう4：かんりの とう','気になる 中古マンションが 2つ。','サイさん「マンションは『管理を買う』って 言われるよ」']);
  const c=await qAsk('なにを 見る？',[['修繕積立金の 残高と 長期修繕計画','plan'],['モデルルームの 家具','model']],'one');
  if(c==='plan')await qSay(['片方は 積立金が 計画より 大きく 不足。\n数年後に 値上げか、一時金の 可能性。','もう片方を えらんだ。いい 目だ！',qZ('shuzen')]);
  else{qHP(-15);await qSay(['……入居 2年後、修繕積立金が 2倍に なった。','計画を 見ておけば 気づけたかも。',qZ('shuzen')])}
 }else{qScene('field',[{s:'house',x:50,y:44,sc:3},{s:'sai',x:4,y:100,sc:2,bob:1}]);
  await qSay(['しょう4：ぶんじょうちの まち','同じ形の 家が ならぶ 分譲地。','完成した 家なら、見てから 決められる。']);
  const c=await qAsk('内覧で どこを 見る？',[['となりとの 距離・窓の 向き・収納','look'],['キッチンの デザインだけ','kit']],'one');
  if(c==='look')await qSay(['となりの 窓と まど が むかいあわせ……\n気づけて よかった。別の 区画に した。','売主から 直接 買うなら、仲介手数料も かからない。']);
  else{qHP(-10);await qSay(['住んでから、となりの 窓が まる見えと 気づいた……','カーテンを あけられない 毎日。'])}
 }
}

async function qCh5(){
 qScene('castle',[{s:'sai',x:4,y:96,sc:2,bob:1}]);
 await qSay(['しょう5：けいやくの しろ','この しろには、ボスが いるらしい。']);
 const j=await qAsk('サイさん「重要事項説明書、\n契約の 数日前に 写しを もらった？」',[['もらって、読んで、質問した','yes'],['当日 はじめて 見る','no']],'one');Q.juusetsu=j==='yes';
 await qSay([Q.juusetsu?'えらい！ ボスの 弱点が 見えた。（ヒントつきで たたかえる）':'……当日に 読み切るのは むずかしいよ。\nヒントなしで たたかうことに なる。',qZ('juusetsu')]);
 qFlash();qScene('battle',[{s:'boss',x:94,y:18,sc:4},{s:'hero',x:26,y:82,sc:4}]);
 await qSay(['「みっつの きげん」が あらわれた！']);
 const H=Q.juusetsu;let win=0;
 const Qs=[
  ['ボス「手付を 放棄すれば、いつでも 契約を やめられる。……そうだろう？」',[['いつでも やめられる','x'],['相手が 契約の 実行に 着手するまで（または 決めた 期日まで）','o']],'tetsuke','（ヒント：重説の「手付解除」の 欄に 期日が 書いてあった）'],
  ['ボス「ローンが 通らなくても、手付は 返ってこないぞ！」',[['期限内なら、ローン特約で 白紙にできる','o'],['あきらめるしか ない','x']],'loantoku','（ヒント：「住宅ローン特約」の 期限の 日付に 丸を つけておいた）'],
  ['ボス「住んでから 不具合が 見つかっても、もう おそい！」',[['通知期間の 中なら、売主に 責任を 問える','o'],['なにも できない','x']],'futekigo','（ヒント：契約不適合責任の 通知期間。新築なら 構造と 雨もりは 10年）']];
 for(const [q,o,z,hint] of Qs){await qSay([q,H?hint:'']);const a=await qAsk('どうする？',o,'one');
  if(a==='o'){win++;QR.shake=10;await qSay(['こうかは ばつぐんだ！',qZ(z)])}else{qHP(-12);await qSay(['……ちがった！ HPが 12 へった。',`正しくは「${o.find(x=>x[1]==='o')[0]}」。`,qZ(z)])}}
 Q.boss=win;qSave();
 await qSay([win===3?'「みっつの きげん」を たおした！':'「みっつの きげん」は 去っていった……','サイさん「この 3つの 期限は、手帳に 書いておこう。\n契約で いちばん だいじな 日付だよ」']);
}

async function qCh6(){
 qScene('port',[{s:'sai',x:20,y:58,sc:2,bob:1},{s:'hero',x:44,y:52,sc:3}]);
 await qSay(['しょう6：ひきわたしの みなと','いよいよ 引き渡し。でも その前に……']);
 if(Q.type==='chumon'){const s=await qAsk('サイさん「施主検査、どう する？」',[['マスキングテープと 図面を 持って、2〜3時間 見る','good'],['ざっと 10分で','fast']],'one');
  if(s==='good')await qSay(['壁の キズ、扉の たてつけ、コンセントの 位置。\n7か所に テープを はった。','いつまでに 直すか、書面で もらった！',qZ('seshu')]);
  else{qHP(-8);await qSay(['住んでから、床の キズと 扉の ずれに 気づいた……','引き渡しの あとだと、もとから あったか\nわかりにくいんだ。',qZ('seshu')])}}
 const cr=qCostRate(),cost=Math.round(Q.gold*cr/100/(1+cr/100));
 await qSay([`諸費用の 請求が きた。\n登記・ローンの 手数料・火災保険・印紙など、${qm(cost)}万円。`,'これは 現金で はらう ものが 多いんだ。',qZ('shokei')]);
 Q.cash-=cost;const miss=Object.values(Q.est).reduce((a,b)=>a+b,0);
 if(miss){Q.cash-=miss;qFlash();await qSay([`さらに……見積もりで 見のがした 別途工事の 請求、${qm(miss)}万円！`,'外構が まだ できていない。\nこのままだと 駐車場が 砂利の ままだ……'])}
 qSave();
 if(Q.cash<0){qHP(-20);await qSay([`現金が ${qm(-Q.cash)}万円 たりない！`,'生活費の よびを 取りくずして、なんとか はらった。\nHPが 20 へった。','サイさん「諸費用と 付帯工事は、\nはじめから よさんに 入れておくのが 鉄則だよ」'])}
 else await qSay([`手元に のこった 現金は ${qm(Q.cash)}万円。`,Q.cash<n(Q.inp.live)*3?'ちょっと 心ぼそいね。':'よゆうを 残せた。えらい！']);
 const k=await qAsk('サイさん「住宅ローン控除、1年目は どうする？」',[['会社の 年末調整で やってもらう','nen'],['自分で 確定申告する','kaku']],'one');Q.koujo=k;
 const kt=qTool('koujo');const yr=kt&&kt.R.rows[0]?Math.round(kt.R.rows[0].got*10)/10:0;
 if(k==='kaku')await qSay(['せいかい！ 1年目は 自分で 確定申告。\n2年目からは、会社員なら 年末調整で できる。',kt?`こうじょの ふくろ（住宅ローン控除の目安）では、\n1年目に 約${yr}万円、${kt.R.years}年で 合計 約${qm(kt.R.tot)}万円 もどる 計算だね。`:'「住宅ローン控除の目安」で、毎年いくら もどるか 見られるよ。',qZ('koujo')]);
 else{qHP(-8);await qSay(['……1年目は 会社では やってくれないんだ。','申告しないと、1年目の 控除が\n受けられない（5年以内なら さかのぼれるけど）。',qZ('koujo')])}
 if(!kt)await qOffer('koujo','家の 種類と 借入額から、13年で いくら もどるか わかるよ');
 if(qHave('furusato'))await qSay(['ふるさとの つぼ（ふるさと納税）も もってるね。','ローン控除が 住民税からも 引かれると、\nふるさと納税の 上限が 下がることが あるよ。\n控除が 始まった年は、上限を 計算しなおそう。']);
 const hs=qTool('hoshou');
 await qSay(['それと、団体信用生命保険（団信）。','ローンを 借りた 人に もしものことが あったら、\nのこりの ローンは 保険で 返される。','つまり 家族に 必要な 保障額が 下がる。\n生命保険の 見なおしどき なんだ。']);
 if(hs)await qSay([`まもりの たて（必要保障額）を 見たよ。\n家を 買う 前の 計算なら、団信で 住居費が なくなる 分、\n必要な 額は もっと 下がるはず。もう一度 計算してみて。`]);else await qOffer('hoshou','遺族年金と 貯蓄で たりない 分だけを 計算できるよ');
 if(qHave('iryou'))await qSay(['いやしの くすりばこ（病気・けがの備え）も もってるね。\n団信の がん・疾病の 特約と、医療保険の 重なりも 見ておこう。']);
 const s=await qAsk('さいごに。修繕の つみたては？',[['毎月 1〜2万円 つみたてる','yes'],['こわれたら 考える','no']],'one');Q.shuzen=s;qSave();
 if(s==='yes')await qSay(['いい こころがけ。10〜15年で 外壁や 屋根の\n工事が くるからね。',qZ('shuzen')]);
 else await qSay(['……その ことばを、10年後の きみに\nとどけておくよ。',qZ('shuzen')]);
}

async function qCh7(){
 qScene('future',[{s:'sai',x:6,y:108,sc:2,bob:1}]);
 await qSay(['しょう7：20年後の みらい','時は ながれ……']);
 if(Q.rtype==='hendo'){const m0=qPMT(Q.loan,Q.rate,35),m1=qPMT(Q.loan,Q.rate+1.5,35);qFlash();
  await qSay(['5年目。ニュース「政策金利、ひきあげ」',`変動金利が 1.5%あがった。\n毎月の 返済は ${m0.toFixed(1)}万 → 約${m1.toFixed(1)}万円。`,'（5年ルールで すぐには かわらない 銀行も あるけど、\n利息は 消えない。あとに まわるだけ）']);
  const pp=qTool('prepay');
  const c=await qAsk('どうする？',[['繰上げ返済で 元金を へらす','pre'],['このまま がんばる','stay']],'one');
  if(c==='pre'){await qSay([pp?`くりあげの つるはしを つかった！\n繰上げ返済シミュレーターの 計算では、${qm(n(pp.V.amount))}万円で\n利息が 約${qm(pp.R.short.saved)}万円 へる はずだったね。`:'繰上げ返済で 元金を へらした！\n利息が かかる もとが へるから、上がった 金利の 影響も 小さくなる。','ただし、手元の お金を 使いすぎないこと。\n生活費の よびは のこしておこう。']);qHP(Q.gate==='max'?-10:0);if(!pp)await qOffer('prepay','期間短縮と 返済額軽減、どっちが トクか わかるよ')}
  else if(Q.gate==='max'){qHP(-25);await qSay(['借りられる額の 門を くぐった きみには、\nかなり きつい……！ HPが 25 へった。'])}else{qHP(-5);await qSay(['返せる額で 借りていたから、\nなんとか もちこたえた！'])}}
 else await qSay(['5年目。金利が あがった ニュース。','でも 固定金利の きみの 返済は かわらない。\nあんしんを 買っていたんだね。']);
 await qSay(['12年目。外壁と 屋根の 塗りかえ。\n見積もりは 150万円。']);
 if(Q.shuzen==='yes')await qSay(['つみたてて おいた お金で はらえた！']);else{qHP(-15);await qSay(['……つみたてて いなかった。\n教育費と かさなって、きびしい 年に なった。'])}
 await qSay(['20年後。子どもは 巣立っていった。','ふたりには、少し 広すぎる 家。','サイさん「さあ、この 家は……\n売れるかな？ 貸せるかな？」']);
 const lot=Q.lot;let r;
 if(lot==='b'){qHP(-20);r=['再建築不可の 土地は、買い手が ほとんど いない。','売ろうとしても、思った 値段の 半分以下だった……'];}
 else if(lot==='c')r=['郊外の 広い 土地。買い手は ゆっくり 見つかった。','浸水の 想定は、買う 人も 気にする ポイントだ。'];
 else r=['駅ちかの 土地は、建物が 古くなっても 人気。','すぐに 買い手が 見つかった！'];
 if(Q.over&&Q.type==='chumon')r.push('ただ、こだわりを つめこんだ 間取りは、\n次の 買い手の 好みとは ちがったみたい。');
 await qSay([...r,qZ('deguchi'),'家は 一生ものとは かぎらない。\n次の 住まいを 選べる 買いかたが、いちばん つよいんだ。',qHave('kasu')?'売る？ 貸す？ は、かす？うる？の はかりで\n手残りで くらべられるね。':'売るか 貸すかは「貸す・売る 比べる診断」で、\n手残りで くらべられるよ。','そして いつか……きみが 家を「のこす」側に なる。',qHave('souzoku')?'のこす人の まきものも もう もってるね。さすが。':'その ときは「相続の準備チェックシート」を ひらいてね。']);
}

async function qEnding(){
 qScene('field',[SAI_A]);Q.done=true;qSave();track('quest_clear',{type:Q.type,z:Object.keys(Q.zukan).length,hp:Q.hp});
 const zc=Object.keys(Q.zukan).length,score=Math.round(zc/QZN*70+Q.hp*.3);
 const rank=score>=85?'S':score>=70?'A':score>=55?'B':'C';
 await qSay(['おつかれさま！\nいえさがしの たびを クリアした！',`いえずかん：${zc}/${QZN}\nのこりHP：${Q.hp}`,`家づくりの 解像度は……\nランク ${rank}（${score}点）！`]);
 const life=qLife(),lt=qTool('loan'),kt=qTool('koujo'),pins=qPins();
 const hv=QITEM.filter(i=>qHave(i[0])).length,todo=QITEM.filter(i=>!qHave(i[0])&&['lifeplan','loan','koujo','chizu','souba','rent2buy','vs'].includes(i[0]));
 await qSay([`どうぐぶくろは ${hv}/${QITEM.length}。`]);
 if(todo.length)await qSay(['でも……サイさんは 見のがさないよ。',`まだ ${todo.slice(0,3).map(x=>x[2]).join('・')}${todo.length>3?' ほか':''}を\nやってないね？`,!life?'とくに ライフプラン診断。\n約束したよね……？':'','ゲームの 数字は ざっくり。\nほんものの きみの 数字で、もう一度 たしかめよう。']);
 else await qSay(['だいじな どうぐは ぜんぶ そろってる。\nもう 立派な 家づくりの 先輩だ！','ツールの 結果は「わが家のまとめ」で\n1枚に できるよ。']);
 await qSay(['きみの「ぼうけんのしょ」を\n家づくりカルテに まとめたよ。\n（画面の 下に 出てるよ）']);
 qKarte();
 await qSay(['こまったら、サイさんの なかまの 宅建士に\nそうだん できるよ。','さいごに……\n家さがしの たびは、ここからが 本番だ。\nいってらっしゃい！']);
 const c=await qAsk('どうする？',[['いえずかんを 見る','z'],['もういちど あそぶ','re']],'one');
 if(c==='z'){qZukan();await qAsk('いえずかんは 画面の 下に ひらいたよ。',[['もういちど あそぶ','re']],'one')}
 Q=qNew();qSave();qRun();
}
function qKarte(){const el=document.getElementById('qkarte');if(!el)return;const life=qLife(),lt=qTool('loan');
 const rows=[['めざす家',QTYPE[Q.type]||'—'],['総予算（ゲームの中）',qm(Q.gold)+'万円'],['自己資金／借入',qm(Q.cash>0?Q.gold-Q.loan:0)+'万円／'+qm(Q.loan)+'万円'],['毎月の返済の目安',(Math.round(Q.monthly*10)/10)+'万円（手取りの'+(n(Q.inp.take)?Math.round(Q.monthly/n(Q.inp.take)*100):'—')+'%）'],['金利のタイプ',Q.rtype==='flat'?'全期間固定':'変動'],['えらんだ門',Q.gate==='max'?'借りられる額':'返せる額'],['ライフプラン診断',life?life.s.st.t:'まだ'],['住宅ローン診断の無理のない借入',lt?qm(lt.R.ok)+'万円':'まだ']];
 const must=Object.entries(Q.wish).filter(([k,v])=>v==='must').map(([k])=>({eki:'駅まで歩ける',ldk:'広いリビング',kids:'子ども部屋2つ',car:'車2台',work:'在宅ワークの部屋',niwa:'広い庭',school:'小学校が近い',setsubi:'新しい設備'})[k]);
 el.hidden=false;el.innerHTML=`<h2>家づくりカルテ</h2><p class="qnote">ゲームでえらんだことと、この端末に保存されたツールの結果からまとめています（送信していません）。</p>
 <dl class="qkv">${rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}<div><dt>ぜったいの条件</dt><dd>${esc(must.join('、')||'—')}</dd></div></dl>
 <p class="qnote">どうぐ（使ったツール）：${QITEM.filter(i=>qHave(i[0])).map(i=>i[2]).join('、')||'まだありません'}</p>
 <div class="qact"><a class="qbtn" href="${pageURL('matome')}">わが家のまとめ（ツールの結果を1枚に）</a><a class="qbtn" href="${pageURL('lifeplan')}">ライフプラン診断で確かめる</a><a class="qbtn" href="${pageURL('loan')}">住宅ローン診断で確かめる</a>${SITE.contactUrl?`<a class="qbtn p" href="${esc(SITE.contactUrl)}" target="_blank" rel="noopener">宅建士に相談する（お問い合わせ）</a>`:''}</div>
 <p class="qnote">相談フォームには、このカルテは自動では送られません。相談したいときは、必要なところだけ書き写してください。</p>`;}
function qZukan(){const el=document.getElementById('qzukan');if(!el)return;el.hidden=false;
 el.innerHTML=`<h2>いえずかん <small>${Object.keys(Q.zukan).length}/${QZN}</small></h2><ol class="qzl">${Object.entries(QZ).map(([k,[t,d]])=>Q.zukan[k]?`<li class="on"><b>${t}</b><span>${d}</span></li>`:`<li><b>？？？</b><span>まだ 見ぬいていない</span></li>`).join('')}</ol>`;try{el.scrollIntoView({behavior:'smooth'})}catch(e){}}

const QCH=[qCh1,qCh2,qCh3,qCh4,qCh5,qCh6,qCh7];
const QCHN=['かぞくかいぎの むら','よさんの とりで','とちの もり','けんちくがいしゃの むら','けいやくの しろ','ひきわたしの みなと','20年後の みらい'];
async function qRun(){
 qHud();
 if(!Q.type&&Q.back){Q.back='';qSave();qScene('field',[SAI_A]);await qSay(['おかえり！ どうぐは 手に入ったかな？']);await qPrologue()}
 else if(!Q.type){qScene('title');await qSay(['いえさがし クエスト','はじめての 家さがしを、\nサイさんと いっしょに 体験しよう。（15〜20分）']);await qAsk('',[['はじめる','s']],'one');await qPrologue()}
 else if(Q.ch>0||Q.back){qScene('field',[SAI_A]);const back=Q.back;Q.back='';qSave();
  await qSay([back?'おかえり！ ツールは どうだった？':'おかえり！ つづきから はじめよう。']);if(back==='lifeplan'&&qLife()){await qScan()}}
 while(Q.ch<QCH.length){await qWalk(Q.ch+1);document.getElementById('qst').textContent=`しょう ${Q.ch+1}/7`;await QCH[Q.ch]();Q.ch++;qSave()}
 await qEnding();
}

function vQuest(v){
 v.innerHTML=`<div class="quest"><h1 class="qh1">いえさがしクエスト</h1>
 <div class="qcon"><div class="qbez"><div class="qtop"><span><i class="qled"></i>POWER</span><span>IESAGASHI QUEST</span></div>
  <div class="qscr"><canvas id="qcv" width="160" height="144" aria-label="ゲームの画面"></canvas><div class="qflash" id="qflash"></div>
   <div class="qhud" id="qhud" hidden><span>よさん <b id="qg">0</b>万</span><span class="qhp">HP<i><em id="qhpb"></em></i></span><span id="qst">しょう 1/7</span></div></div></div>
  <div class="qmsg" id="qmsg" aria-live="polite"><p id="qtxt">よみこみちゅう……</p><div id="qui"></div><span class="qnx" id="qnx" hidden>▼</span></div>
  <div class="qbar"><span>ずかん <b id="qzc">0/${QZN}</b></span><button type="button" data-qa="zukan">いえずかん</button><button type="button" data-qa="bag">どうぐ</button><button type="button" data-qa="reset">はじめから</button><a href="${pageURL('home')}">サイのまどへ</a></div>
 </div>
 <section class="qpanel" id="qkarte" hidden></section><section class="qpanel" id="qzukan" hidden></section>
 <section class="qabout"><h2>このゲームで わかること</h2>
  <p>はじめて家を買う人が、家づくりの順番とお金と落とし穴を、遊びながらひと通り体験できるゲームです。サイのまどの案内役「サイさん」と、7つの章を進みます。ほかのツールで保存した結果（ライフプラン診断・住宅ローン診断・地図メモなど）があれば、サイさんが読んでコメントします。</p>
  <ol>${QCHN.map((c,i)=>`<li><b>${c}</b>：${['要望に優先順位をつける','「借りられる額」と「返せる額」、金利のタイプ、事前審査','再建築不可・セットバック・ハザード・引き込み・地盤を見ぬく','見積もりの「一式」と付帯工事、支払いの時期とつなぎ融資（買い方で内容が変わります）','手付解除・住宅ローン特約・契約不適合責任の3つの期限','施主検査、諸費用、住宅ローン控除の確定申告、修繕の積み立て','金利の上昇、修繕、子の巣立ちと「売れるか・貸せるか」'][i]}</li>`).join('')}</ol>
  <p class="qnote">数字は一般的な目安で、実際の金額や条件は物件・金融機関・契約によって変わります。進み具合や入力は、この端末の中だけに保存されます（送信しません）。絵とセリフはすべてオリジナルです。</p>
  <p class="qnote">参考にした情報：住宅金融支援機構「フラット35利用者調査」、国土交通省「ハザードマップポータルサイト」、各社の家づくりの解説（費用の相場・施主検査・支払いの時期・変動金利のルールなど）、不動産の実務。</p>
 </section></div>`;
 if(!document.getElementById('qfont')){const l=document.createElement('link');l.id='qfont';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=DotGothic16&display=swap';document.head.appendChild(l)}
 if(/jsdom/i.test(navigator.userAgent||'')&&!window.__qtest)return; // 書き出しのときはゲームを動かさない
 const m=document.getElementById('qmsg'),cv=document.getElementById('qcv');m.addEventListener('click',qAdv);cv.addEventListener('click',qAdv);
 if(!QR.raf)QR.raf=requestAnimationFrame(qFrame);
 qRun().catch(e=>{console.error(e)});
}
if(!window.__qEv){window.__qEv=1;
 document.addEventListener('keydown',e=>{if(!document.querySelector('.quest'))return;if((e.key==='Enter'||e.key===' ')&&!document.querySelector('#qui button')){e.preventDefault();qAdv()}});
 document.addEventListener('click',e=>{const a=e.target.closest('[data-qtool]');if(a){Q.back=a.dataset.qtool;qSave();track('quest_tool',{tool:a.dataset.qtool})}});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-qa]');if(!b||!b.closest('.quest'))return;
  if(b.dataset.qa==='zukan')qZukan();
  else if(b.dataset.qa==='bag')qBag();
  else if(b.dataset.qa==='reset'){if(b.dataset.sure){Q=qNew();qSave();location.reload()}else{b.dataset.sure='1';b.textContent='もう一度おすと はじめから';setTimeout(()=>{b.textContent='はじめから';delete b.dataset.sure},3000)}}});
}
