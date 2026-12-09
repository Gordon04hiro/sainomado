/* ---------- いえさがしクエスト（quest） ----------
   はじめての家づくりを、レトロRPG風に体験するページ。案内役はサイのまどの「サイちゃん」。
   ・ほかのツールで保存された結果（ライフプラン診断・住宅ローン診断・地図メモ・控除など）を読んで、サイちゃんがコメントする
   ・まだ使っていないツールは、サイちゃんが（やさしく）あおる
   ・進み具合はこの端末（localStorage）にだけ保存し、送信しない。ツールに行って戻ってきても続きから遊べる
   ・絵とセリフはすべてオリジナル（特定のゲームのキャラクター・名前・画面は使わない） */
const QKEY='sainomado-quest-v1';
const qNew=()=>({v:1,ch:0,type:'',now:'',oya:0,land:0,paid:0,opt:0,reno:0,ko:0,inp:{take:40,sav:600,rent:9,gift:0,live:25,sell:0},gate:'',rtype:'',gold:0,hp:100,cash:0,loan:0,monthly:0,rate:0,wish:{},over:0,lot:'',found:{},est:{},tsunagi:'',juusetsu:false,boss:0,shuzen:'',koujo:'',zukan:{},log:[],done:false});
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
 sokketsu:['「今日だけ」の 申し込み','くらべる材料がそろうまで決めない。申し込みは契約前なら取り消せるが、あせりは失敗のもと'],
 option:['オプションの つけかた','1つ数十万円でも積み重なると大きい。毎日使うものだけ、後からつけられるものは後で'],
 naiken:['内覧で 見るところ','窓の位置・日当たり・境界・外構の範囲。色や家具は後から変えられる'],
 houkoku:['重要事項調査報告書','マンションの管理会社が出す報告書。修繕積立金の残高・滞納・修繕の予定がわかる'],
 kyutaishin:['旧耐震','1981年5月以前の建築確認の建物。住宅ローン控除の条件や補強費用を確かめる'],
 hatazao:['旗竿地','細い通路で道路につながる土地。安いが、車の出し入れや日当たり・建て替えに注意'],
 fuzoku:['付帯設備表・物件状況報告書','中古の引き渡しで残る設備や不具合を書いた書類。現地と照らし合わせる'],
 tenkin:['転勤したら 貸す？売る？','住宅ローンの家を貸すときは金融機関に相談。手残りと、売って返し切れるかで判断'],
 hmtype:['住宅会社の種類','大手ハウスメーカー・地元工務店・ローコスト・設計事務所。価格・自由度・保証のバランスがちがう'],
 tsubo:['坪単価のわな','坪単価に含む範囲や、延床面積か施工面積かは会社ごとにちがう。同じ条件の総額で比べる'],
 model:['モデルハウスの正体','オプション山盛りの見本。標準仕様の家を見せてもらう'],
 kessan:['「今月中なら値引き」','決算前の値引きは本当にあることも。でも急がされた契約は、変更費用で取り返されがち'],
 moushikomi:['申込金・仮契約','プラン作成の申込金は、返金されるかどうかを書面で確かめる'],
 kiroku:['打ち合わせの記録','言った・言わないを防ぐため、決めたことは毎回書面で残す。担当者がかわっても困らない'],
 hoshou30:['「長期保証」の条件','品確法の10年をこえる保証は、有償の点検・修繕を受けることが延長の条件になっていることが多い'],
 uriken:['売建（建築条件付き土地）','土地の契約から一定期間（3か月ほどが多い）内に指定の会社と工事の契約をする条件。まとまらなければ白紙が原則'],
 aota:['未完成の物件','完成前は図面と仕様書で判断する。完成後の立ち会いで、図面どおりか確かめる'],
 kokuchi:['告知事項（人の死）','売買では、自然死などは原則として告知不要。事件・自殺などは、時期にかかわらず告知が原則（国のガイドライン）'],
 katamuki:['床の傾き','3/1000未満なら構造の問題の可能性は低く、6/1000以上なら可能性が高いという目安がある'],
 ekkyou:['越境と境界','となりの屋根・塀・木の枝が出ていないか。境界標があるか。売買の前に確かめて書面に'],
 kensazumi:['検査済証','建てたときの完了検査に合格した証明。ないと増築や、ローン・売却で苦労することがある'],
 taishin:['新耐震と住宅ローン控除','中古は1982年以降に建てた家なら控除の対象。それより前は耐震基準適合証明などが必要'],
 kashiho:['既存住宅売買瑕疵保険','中古の引き渡し後に見つかった構造や雨もりの不具合を、保険で補修できるしくみ'],
 kaitori:['買取再販','不動産会社が買ってリフォームして売る中古。売主が業者なので、契約不適合責任は2年以上が原則'],
 kiyaku:['管理規約','ペット・リフォーム（床材の遮音）・民泊など、マンションの決まり。買う前に読む'],
 jikkou:['実行時金利','住宅ローンの金利は、借りる時点（引き渡し時）の金利。新築マンションは完成まで1〜2年あくことも'],
 heiyou:['賃貸併用住宅と住宅ローン','自宅部分が50%以上なら住宅ローンが使える銀行が多い。控除は自宅部分だけ'],
 sublease:['サブリース（一括借り上げ）','「家賃保証」でも、家賃は見直されることがあり、こちらから解約しにくい契約もある'],
 juyou:['賃貸の需要','駅からの距離・単身か家族か・近くの大学や工場。将来もその需要が続くかを見る'],
 shotoku:['不動産所得の確定申告','家賃収入から経費を引いた所得は、毎年の確定申告が必要'],
 shataku:['役員社宅と賃貸料相当額','会社の家を役員に貸すとき、国税庁の計算式の額（賃貸料相当額）以上を払わないと、差額が給与になる'],
 gouka:['豪華社宅','床面積240㎡をこえる、プールがあるなどの社宅は、計算式ではなく時価の家賃が基準になる'],
 shachoshinsa:['社長の住宅ローン審査','会社の決算書（3期分が多い）や役員報酬、会社の借入まで見られる'],
 anbun:['自宅兼事務所の按分','事務所に使う部分の面積などで、経費にできる分と、ローン控除の対象を分ける'],
 shiyou:['使用貸借','親の土地をただで借りる。贈与税はかからないが、相続のときは親の財産として評価される'],
 tanpo:['土地の担保提供','親の土地に建てても、銀行は土地にも抵当権をつけることが多い。親の承諾（実印・印鑑証明）が必要'],
 meigi:['登記の名義','祖父母の名義のままだと、まず相続登記と遺産分割が必要。相続登記は3年以内の義務'],
 oyakobaibai:['親子間の売買','相場より安すぎると差額が贈与とみなされる。価格の根拠を残す'],
 kaitai:['古家の解体','アスベストの事前調査が原則必要。解体後1か月以内に建物の滅失登記'],
 nisetai:['二世帯住宅と相続','親と同居していた子が土地を相続すると、小規模宅地等の特例で評価が最大80%下がることがある'],
 ninchi:['親の判断能力','親が認知症になると、土地の貸し借りや担保提供の契約ができなくなる。元気なうちに'],
 shoukai:['紹介制度の つかいかた','はじめて 住宅会社に 連絡する 前に 登録しないと、対象外に なることが 多い。特典の 中身は 書面で'],
 stema:['SNSの 家づくり情報の 読みかた','広告なら「PR」などの 表示が 必要（2023年10月から）。坪単価や 後悔ポイントは、時期・地域・家族構成で ちがう'],
 mado:['窓と となりの 家','境界から1m未満で となりを 見通せる 窓には、目隠しが 必要（民法）。となりの 窓の 位置は 現地で 確かめる'],
 fukinuke:['吹き抜け・リビング階段','開放感の かわりに、冷暖房・音・においが 家じゅうに 広がる。断熱性能と 空調の 計画しだい'],
 konsento:['コンセントの 位置と 数','家具の 配置を 決めてから 決める。掃除機・スマホの 充電・玄関・屋外も わすれずに'],
 shuunou:['収納は 量より 場所','使う 場所の 近くに。1か所に まとめると、遠くて 結局 使わなく なる'],
 dousen:['家事動線','洗う→干す→しまうを 近くに。毎日 何回も 歩く 道は、短いほど ラク'],
 kodomo:['子ども部屋の つくりかた','小さいうちは 広い 1部屋、大きく なったら 仕切れる つくりも。巣立った あとの 使い道も 考える'],
 shitsugaiki:['室外機・給湯器の 位置','となりの 寝室や 窓の 前は、音や 排気の トラブルの もと。配置図で 確かめる'],
 shoene:['新築の 省エネ基準と ローン控除','2024年以降に 建築確認を 受けた 新築は、省エネ基準に 適合しないと 住宅ローン控除の 対象外（例外あり）'],
 nise_type:['二世帯住宅の 3つの 形','完全同居・一部共用・完全分離。分けるほど 建築費は 上がるが、プライバシーと 将来の 使いみち（貸す・売る）が 広がる'],
 mochibun:['出した お金と 登記の 持分','親が 建築費を 出したのに 名義が 子だけだと、贈与と みなされる ことがある。出した 割合で 持分を そろえるのが 基本'],
 kubun:['二世帯の 区分登記','建物を 2つに 分けて 登記すると、小規模宅地等の特例が 親の 住む 部分だけに なることがある'],
 relay:['親子リレーローン・親子ペアローン','親の 年齢でも 長い 期間で 組みやすいが、最後に 返すのは 子。親の 定年後の 返済も 計画に'],
 nise_hiyou:['二世帯の お金の ルール','光熱費・食費・修繕費の 分担は、建てる 前に 決める。メーターを 分ける 手も'],
 daishou:['家を 継ぐ 子と ほかの 兄弟','遺産が 家と 土地ばかりだと、ほかの 兄弟の 取り分が ない。代償金や 遺言を、親が 元気な うちに 話しておく'],
 urenokori:['完成から1年たった 未入居の家','広告で「新築」と うたえるのは 完成から1年未満で 未入居の家。1年を こえると 売主は 値下げしやすい。10年の 責任（品確法）の 対象かも 確かめる'],
 tesuryo0:['「仲介手数料 無料」のしくみ','売主から 報酬を もらう 仲介なら、買主は 無料に できる。そのぶん 売主の 側に 立ちやすい ことは 知っておく'],
 zanchi:['残置物（売主の 荷物）','「撤去して 引き渡す」か「そのまま」かを 契約書に 書く。エアコン・照明は 付帯設備表で'],
 hikiwatashi:['売主の 引っ越しと 引き渡し日','売主が 住みながら 売る 家は、売主の 次の 家しだいで 引き渡しが のびる ことも。日付と のびた ときの 扱いを 契約書に'],
 hozen:['未完成マンションの 手付金の 保全','完成前の 物件で、手付金などが 代金の5%か1,000万円を こえると、売主は 保全措置を とる 決まり（宅建業法）。保証書を もらう'],
 kanrikumiai:['管理組合と 管理会社','マンションの 持ち主は 管理組合。管理会社は 委託先で、総会で 見直せる。最初は 売主の 系列が 多い'],
 gijiroku:['マンションの 総会の 議事録','漏水・騒音・積立金の 値上げ・役員の なり手不足……住んでいる 人の 本音が 見える。仲介会社に 取りよせて もらう'],
 deguchi:['出口（売れるか・貸せるか）','こだわりの強い家ほど、次の買い手が限られる。土地の価値と立地が支えになる']
};
const QZN=Object.keys(QZ).length;

/* ---- ほかのツールの保存結果を読む（読むだけ・送信しない） */
/* クエストで読まないツール（お客さまの物件など、自分の家と関係ない結果を入れたツール）。ツールの結果そのものは消さない */
const QSKIPK='sainomado-quest-skip';
const qSkipList=()=>{try{return JSON.parse(localStorage.getItem(QSKIPK)||'[]')}catch(e){return[]}};
let QNOSKIP=false;
const qSkip=k=>!QNOSKIP&&qSkipList().includes(k);
/* ライフプラン診断は、どのプラン（今の入力・保存したもの）を使うかも選べる */
const QLPK='sainomado-quest-lp';
function qLpSrc(){const L=typeof lpSources==='function'?lpSources():[];if(!L.length)return null;let v='';try{v=localStorage.getItem(QLPK)||''}catch(e){}return L.find(o=>o.v===v)||L[0]}
const qRawHave=k=>{QNOSKIP=true;try{return qHave(k)}finally{QNOSKIP=false}};
function qSetSkip(k,on){const a=qSkipList().filter(x=>x!==k);if(on)a.push(k);try{localStorage.setItem(QSKIPK,JSON.stringify(a))}catch(e){}}
function qRb(){const r=qTool('rent2buy');if(r)return r;const v=qTool('vs');if(!v)return null;try{const V=vsRbV(v.V);return{V,R:RENT2BUYDEF.calc(V)}}catch(e){return null}}
function qTool(k){const def=GDEF[k];if(!def||qSkip(k))return null;const v=mtLoad('sainomado-'+k+'-v1');if(!v||v.example)return null;
 try{const V=Object.assign(def.base(),v);return{V,R:def.calc(V)}}catch(e){return null}}
function qLife(){try{if(qSkip('lifeplan'))return null;const o=qLpSrc();if(!o)return null;const S=o.S;const rows=sim(S),s=summarize(rows,S);
  const a=S.assets||{};const sav=n((a.cash||{}).bal)+n((a.nisa||{}).bal)+n((a.tax||{}).bal);
  return{S,rows,s,sav,take:(n(S.inc)+(S.spouse==='yes'?n(S.sinc):0))/12}}catch(e){return null}}
function qPins(){try{if(qSkip('chizu'))return[];return (typeof CZ!=='undefined'&&CZ&&CZ.pins||[]).filter(p=>p.t||p.addr)}catch(e){return[]}}
const qCnt=k=>{if(qSkip(k.replace(/^sainomado-|-v\d+$/g,'')))return 0;const o=mtLoad(k);return o&&typeof o==='object'?Object.values(o).filter(v=>v===true).length:0};
function qSell(){if(qSkip('sell'))return null;const s=mtLoad('sainomado-sell-v2');if(!s||s.example)return null;try{return{V:s,c:sellCalc(Object.assign(sellBase(),s))}}catch(e){return null}}
function qSouba(){if(qSkip('souba'))return null;const s=mtLoad('sainomado-souba-v1');return s&&!s.example&&s.city?s:null}
/* サイのまどのツール＝どうぐ。使ったことがあれば「もっている」 */
const QITEM=[
 ['lifeplan','みらいの すいしょう','ライフプラン診断',()=>qLife()],
 ['loan','へんさいの てんびん','住宅ローン・購入予算診断',()=>qTool('loan')],
 ['rent2buy','やちんの ものさし','賃貸vs持ち家（家賃で買える家）',()=>qRb()],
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
/* 持っていないどうぐを、サイちゃんがすすめる。「とりに行く」ならツールへ（戻ると続きから） */
async function qOffer(k,why){if(qHave(k))return false;
 const c=await qAsk(`サイちゃん「${qItemName(k)}（${qToolName(k)}）、\nまだ もってないよね？ ${why}」`,[['とりに行く（もどったら つづきから）','go'],['あとで','later']],'one');
 if(c==='go'){await qSay(['いってらっしゃい！']);qGo(k);return new Promise(()=>{})}
 return false}
function qLpSel(){const L=typeof lpSources==='function'?lpSources():[];if(L.length<2)return '';const c=qLpSrc();
 return `<label class="qlpsel">使うプラン <select data-qlp="1">${L.map(o=>`<option value="${esc(o.v)}"${c&&o.v===c.v?' selected':''}>${esc(o.l)}</option>`).join('')}</select></label>`}
function qLpBind(el,after){el.querySelectorAll('[data-qlp]').forEach(sl=>sl.onchange=()=>{try{localStorage.setItem(QLPK,sl.value)}catch(e){}after&&after()})}
/* はじめる前に：この たびで 使う ツールの結果を えらぶ（自分の家と関係ない、お客さまや知り合いの物件の結果を外せる） */
function qChooseUse(){const el=document.getElementById('qzukan'),raw=QITEM.filter(i=>qRawHave(i[0]));if(!el||!raw.length)return Promise.resolve();
 return new Promise(res=>{const draw=()=>{el.hidden=false;
  el.innerHTML=`<h2>この たびで 使う けっか</h2><p class="qnote">サイのまどで保存した結果のうち、<b>自分の家のこと</b>で入れたものだけにチェックしてください。お客さまや知り合いの物件など、ほかの人のことで入れた結果は外すと、クエストでは読みません（ツールの結果は消えません。あとから「どうぐ」でも変えられます）。</p>
  <ul class="qbag qpick">${raw.map(([k,it,t])=>{const sk=qSkip(k);return `<li class="${sk?'off':'on'}"><label class="qskip"><input type="checkbox" data-qskip="${k}"${sk?'':' checked'}> <span>${t}</span></label>${k==='souba'&&!sk&&qSouba()?`<small>${esc(qSouba().city||'')}</small>`:''}${k==='lifeplan'&&!sk?qLpSel():''}</li>`}).join('')}</ul>
  <p><button type="button" class="qgo" data-qpickok="1">これで すすむ</button></p>`;
  el.querySelectorAll('[data-qskip]').forEach(c=>c.onchange=()=>{qSetSkip(c.dataset.qskip,!c.checked);draw()});qLpBind(el,draw);
  el.querySelector('[data-qpickok]').onclick=()=>{el.hidden=true;el.innerHTML='';qHud&&qHud();const g=document.getElementById('qcv');if(g){try{g.scrollIntoView({behavior:qRM()?'auto':'smooth',block:'start'})}catch(e){g.scrollIntoView()}}res()}};
  draw();try{el.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){}})}
function qBag(){const el=document.getElementById('qzukan');if(!el)return;el.hidden=false;const have=QITEM.filter(i=>qHave(i[0])).length;
 el.innerHTML=`<h2>どうぐぶくろ <small>${have}/${QITEM.length}</small></h2><p class="qnote">サイのまどのツールが「どうぐ」です。使って結果を保存すると、もっている扱いになり、サイちゃんが読んでコメントします（読むだけで、送信しません）。</p><p class="qnote">お客さまの物件など、自分の家と関係ない結果が入っているツールは「クエストで使う」を外すと、クエストでは読みません（ツールの結果は消えません）。</p><ul class="qbag">${QITEM.map(([k,it,t])=>{const sk=qSkip(k),use=`<label class="qskip"><input type="checkbox" data-qskip="${k}"${sk?'':' checked'}> クエストで使う</label>`;return sk?`<li class="off"><b>（使わない）</b><span>${t}</span>${use}</li>`:qHave(k)?`<li class="on"><b>${it}</b><span>${t}</span>${use}${k==='lifeplan'?qLpSel():''}</li>`:`<li><b>？？？</b><span>${t}</span><a href="${pageURL(k)}" data-qtool="${k}">とりに行く</a>${use}</li>`}).join('')}</ul>`;
 el.querySelectorAll('[data-qskip]').forEach(c=>c.onchange=()=>{qSetSkip(c.dataset.qskip,!c.checked);qHud&&qHud();qBag()});qLpBind(el,qBag);try{el.scrollIntoView({behavior:'smooth'})}catch(e){}}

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
 sales:['...kkkkk...','..kkkkkkk..','..kpppppk..','..kpkpkpk..','..kpppppk..','...kpppk...','..knnwnnk..','.knnnrnnnk.','.kpnnrnnpk.','..knnrnnk..','..knnnnnk..','..kk...kk..'],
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
   if(qIsMan()){x.fillStyle=k==='b'?'#8a8296':'#e8e2d6';x.fillRect(lx+8,k==='c'?54:44,28,k==='c'?32:42);x.fillStyle=k==='b'&&Q.found.b?QP.r:'#7ec8ff';for(let r=0;r<(k==='c'?3:4);r++)for(let cc=0;cc<3;cc++)x.fillRect(lx+11+cc*9,(k==='c'?58:48)+r*9,5,4)}
   else if(!qLand()){qSpr(x,QS.house,lx+6,56,2);if(k==='b'&&Q.type==='tateuri'){x.fillStyle='#8a8a8a';x.fillRect(lx,80,44,6)}}
   x.fillStyle=QP.k;x.font='10px monospace';x.fillText('ABC'[i],lx+19,82);if(k==='b'&&Q.found.b){x.fillStyle=QP.r;x.fillRect(lx+4,120,36,3)}});x.fillStyle='#8a8a8a';x.fillRect(0,118,160,8);x.fillStyle=QP.w;for(let i=0;i<160;i+=14)x.fillRect(i,121,7,1)},
 madori(x){x.fillStyle='#efe8d6';x.fillRect(0,0,160,144);x.strokeStyle='rgba(120,140,170,.25)';x.lineWidth=1;for(let i=0;i<160;i+=8){x.beginPath();x.moveTo(i+.5,0);x.lineTo(i+.5,144);x.stroke()}for(let j=0;j<144;j+=8){x.beginPath();x.moveTo(0,j+.5);x.lineTo(160,j+.5);x.stroke()}
  const W=(a,b,c,d)=>{x.fillStyle=QP.k;x.fillRect(a,b,c,d)};x.font='8px "DotGothic16",monospace';
  /* 1階 */W(8,14,72,2);W(8,94,72,2);W(8,14,2,82);W(78,14,2,82);W(8,58,44,2);W(50,14,2,46);W(50,40,30,2);
  x.fillStyle=QP.k;x.fillText('1F',10,11);x.fillText('LDK',22,82);x.fillText('洗',58,30);x.fillText('浴',58,52);x.fillText('WC',14,40);
  x.fillStyle='#7ec8ff';x.fillRect(16,94,26,2);x.fillRect(56,94,16,2);
  x.strokeStyle=QP.k;for(let i=0;i<5;i++){x.strokeRect(56.5,62.5+i*5,18,5)}
  /* 2階 */W(88,14,64,2);W(88,94,64,2);W(88,14,2,82);W(150,14,2,82);W(120,14,2,46);W(88,58,64,2);
  x.fillText('2F',90,11);x.fillText('子1',96,40);x.fillText('子2',128,40);x.fillText('寝室',100,82);x.fillText('WIC',128,82);
  x.fillStyle='#7ec8ff';x.fillRect(96,94,20,2);x.fillRect(130,94,14,2);
  x.fillStyle='#d9622b';x.fillRect(64,100,10,6);x.fillStyle=QP.k;x.font='7px "DotGothic16",monospace';x.fillText('室外機',58,114);x.fillText('となりの 家 →',86,112);x.fillStyle='#b9c6d2';x.fillRect(86,116,70,24);x.fillStyle='#7ec8ff';x.fillRect(96,116,14,2)},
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
 QR.actors.forEach(a=>{const s=QS[a.s];if(!s)return;if(a.s==='boss'){if(QR.bhit>0&&(QR.bhit--,(QR.T>>1)%2))return;if(QR.bdead){if(QR.bdead>=40)return;x.globalAlpha=Math.max(0,1-QR.bdead++/40)}}
  let ox=0;if(a.enter){ox=Math.round(a.enter);a.enter*=.86;if(a.enter<.5)a.enter=0}
  const rows=Array.isArray(s[0])?s[(QR.T>>4)%2]:s;qSpr(x,rows,a.x+ox,a.y+(a.bob?((QR.T>>4)%2)*2:0),a.sc||3);x.globalAlpha=1});
 if(QR.scene==='battle'&&QR.boss)qBossHud(x);
 QR.pops=(QR.pops||[]).filter(p=>p.t<46);QR.pops.forEach(p=>{p.t++;x.font='bold 11px monospace';x.fillStyle=QP.k;x.fillText(p.txt,p.x+1,p.y-p.t/3+1);x.fillStyle=p.c;x.fillText(p.txt,p.x,p.y-p.t/3)});
 x.restore();
 if(QR.banner){const b=QR.banner;b.t++;const w=120,y=Math.min(56,-20+b.t*4);x.fillStyle='rgba(16,14,30,.88)';x.fillRect(20,y,w,22);x.strokeStyle=QP.y;x.strokeRect(20.5,y+.5,w-1,21);x.fillStyle=QP.y;x.font='10px "DotGothic16",monospace';x.textAlign='center';x.fillText(b.txt,80,y+15);x.textAlign='left'}
 if(QR.wipe>0){const k=QR.wipe/14;x.fillStyle='#000';x.fillRect(0,0,160,72*k);x.fillRect(0,144-72*k,160,72*k);QR.wipe--}
 QR.raf=requestAnimationFrame(qFrame)}
function qBossHud(x){const B=QR.boss,y=118;x.fillStyle='rgba(16,14,30,.85)';x.fillRect(84,y,72,20);x.strokeStyle='#fff';x.strokeRect(84.5,y+.5,71,19);x.fillStyle='#fff';x.font='8px "DotGothic16",monospace';x.fillText(B.name,88,y+9);
 x.fillStyle='#3a3a4a';x.fillRect(88,y+12,64,4);const r=Math.max(0,B.hp/B.max);x.fillStyle=r<.3?'#e0483e':r<.6?'#f2c14e':'#5ed17a';x.fillRect(88,y+12,Math.round(64*r),4)}
function qPop(txt,c,xx,yy){if(qRM())return;(QR.pops=QR.pops||[]).push({txt,c:c||'#fff',x:xx||110,y:yy||40,t:0})}
function qScene(s,actors){if(s!==QR.scene&&!qRM())QR.wipe=14;QR.scene=s;QR.actors=actors||[];qMusic(QSCN_MUS[s])}
const SAI_A={s:'sai',x:36,y:30,sc:4,bob:1};

/* ---- メッセージと選択（Promise で待つ） */
let QM={queue:[],typing:0,full:'',res:null,busy:false,rp:null,ff:false};
/* 「ひとつもどる」の直後は、もどった先の えらびまで せりふを とばす（ff）。記録の早送り（rp）中も とばす */
const qFF=()=>!!(QM.rp||QM.ff);
/* ---- 「ひとつもどる」：区切り（プロローグ・各章のはじめ）の状態と、そこからの選択の記録を残す。
   もどるときは、区切りの状態から、最後の1つを除いた選択を画面に出さずに早送りで再生する */
const QHK=QKEY+'-hist',QRK=QKEY+'-replay';
const qHist=()=>{try{return JSON.parse(localStorage.getItem(QHK)||'null')||{}}catch(e){return {}}};
const qHistSave=H=>{try{localStorage.setItem(QHK,JSON.stringify(H))}catch(e){}};
function qSeg(seg){const H=qHist();if(H.cur&&H.cur.seg!==seg)H.prev=H.cur;H.cur={seg,snap:JSON.parse(JSON.stringify(Q)),log:[]};qHistSave(H)}
function qLog(e){const H=qHist();if(!H.cur)return;H.cur.log.push(e);qHistSave(H)}
function qRpTake(sig){const r=QM.rp;if(!r)return null;const e=r.shift();if(!r.length)QM.rp=null;if(!e||e.s!==sig){QM.rp=null;return null}return e}
const qCanUndo=()=>{const H=qHist();return !!((H.cur&&H.cur.log.length)||(H.prev&&H.prev.log.length))};
function qUndo(){const H=qHist();let t=H.cur;if(!t||!t.log.length){if(!H.prev||!H.prev.log.length){toast('これより前には もどれません');return}t=H.prev;H.cur=H.prev;H.prev=null}
 const log=t.log.slice(0,-1),z=Object.assign({},Q.zukan);Q=JSON.parse(JSON.stringify(t.snap));Q.zukan=Object.assign({},Q.zukan,z);Q.back='';qSave();
 t.log=[];qHistSave(H);try{localStorage.setItem(QRK,JSON.stringify({seg:t.seg,log}))}catch(e){}track('quest_undo',{seg:String(t.seg)});location.reload()}
const qClearHist=()=>{try{localStorage.removeItem(QHK);localStorage.removeItem(QRK)}catch(e){}};
const qRM=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function qSay(lines){if(qFF())return Promise.resolve();return new Promise(res=>{QM.queue=[].concat(lines).filter(Boolean);QM.res=res;qUI('');qNext()})}
/* おと：on＝BGMと効果音／se＝効果音だけ／off＝なし */
const QSND={mode:(()=>{try{const m=localStorage.getItem('sainomado-quest-sound');return m==='off'||m==='se'?m:'on'}catch(e){return 'on'}})(),ctx:null,unlocked:false};
Object.defineProperty(QSND,'on',{get(){return this.mode!=='off'}});Object.defineProperty(QSND,'bgm',{get(){return this.mode==='on'}});
const QSNDL={on:'おんがく＋こうかおん',se:'こうかおんだけ',off:'オフ'};
function qBeep(kind){if(!QSND.on||qRM()||qFF())return;try{const C=QSND.ctx||(QSND.ctx=new (window.AudioContext||window.webkitAudioContext)());if(C.state==='suspended')C.resume();
 const seq={tick:[[880,.03,'square',.05]],sel:[[660,.05,'square',.06],[990,.07,'square',.06]],hit:[[140,.18,'sawtooth',.12],[90,.18,'sawtooth',.1]],flash:[[1200,.06,'square',.06],[600,.06,'square',.06],[1200,.06,'square',.06]],zukan:[[784,.08,'triangle',.1],[1046,.14,'triangle',.1]],win:[[523,.12,'square',.08],[659,.12,'square',.08],[784,.12,'square',.08],[1046,.3,'square',.08]]}[kind]||[];
 let t=C.currentTime;seq.forEach(([f,d,w,v])=>{const o=C.createOscillator(),g=C.createGain();o.type=w;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(C.destination);o.start(t);o.stop(t+d+.02);t+=d})}catch(e){}}

/* ---- BGM（すべてオリジナルの短いループ。ブラウザの中で音を合成して鳴らす。音声ファイルは使わない）
   記法：1文字ずつではなく、空白区切り。音名＋オクターブ（C5, F#4, A#5）／ - はのばす／ . は休み。1こ＝8分音符
   ドラム：k=キック s=スネア h=ハイハット */
const QMUS={
 town:{bpm:116,
  lead:'E5 - G5 - C6 - B5 A5 A5 - E5 - C5 - E5 G5 F5 - A5 - C6 - A5 F5 G5 - - D5 G5 - B4 D5 E5 - G5 - C6 - D6 E6 C6 - A5 - E5 - A5 B5 A5 - F5 D5 B4 - D5 F5 E5 - C5 - C5 - . .',
  bass:'C3 . G3 . C3 . G3 . A2 . E3 . A2 . E3 . F2 . C3 . F2 . C3 . G2 . D3 . G2 . D3 . C3 . G3 . C3 . G3 . A2 . E3 . A2 . E3 . D3 . A2 . G2 . D3 . C3 . G2 . C3 . . .',
  drum:'k . h . s . h h'},
 forest:{bpm:128,
  lead:'A4 - C5 E5 A5 - G5 E5 F5 - E5 C5 A4 - C5 - D5 - B4 G4 D5 - E5 F5 E5 - - - B4 - E5 - A5 - G5 E5 C5 - E5 A5 C6 - A5 F5 C5 - F5 A5 B5 - G5 D5 B4 - D5 G5 E5 - - - - - . .',
  bass:'A2 A2 . A2 E3 . A2 . F2 F2 . F2 C3 . F2 . G2 G2 . G2 D3 . G2 . E2 E2 . E2 B2 . E2 .',
  drum:'k . h k s . h .'},
 office:{bpm:100,
  lead:'D5 . F5 . A5 . F5 . G5 . A#5 . D6 . A#5 . A5 . C#5 . E5 . A5 . D5 - - . . . A4 . F5 . E5 . D5 . C#5 . D5 . E5 . F5 . G5 . A5 . . G5 F5 . E5 . D5 - - - . . . .',
  bass:'D3 . . . A2 . . . G2 . . . D3 . . . A2 . . . E3 . . . D3 . . . A2 . . .',
  drum:'k . . h s . . h'},
 castle:{bpm:84,
  lead:'E5 - - - G5 - F#5 - E5 - - - C5 - - - A4 - C5 - E5 - D#5 - B4 - - - - - - - G5 - - - B5 - A5 - G5 - - - E5 - - - C5 - E5 - A5 - G5 - F#5 - - - D#5 - B4 -',
  bass:'E2 - - - E2 - - - C2 - - - C2 - - - A1 - - - A1 - - - B1 - - - B1 - - -',
  drum:'k . . . . . h .'},
 battle:{bpm:168,
  lead:'A5 . A5 G5 A5 . C6 . B5 . A5 . G5 . E5 . F5 . F5 E5 F5 . A5 . G5 . F5 . E5 . D5 . A5 . A5 G5 A5 . E6 . D6 . C6 . B5 . A5 . C6 . B5 . A5 . G#5 . E5 - - - G#5 - B5 -',
  bass:'A2 A3 A2 A3 A2 A3 A2 A3 A2 A3 A2 A3 A2 A3 A2 A3 F2 F3 F2 F3 F2 F3 F2 F3 G2 G3 G2 G3 G2 G3 G2 G3 A2 A3 A2 A3 A2 A3 A2 A3 A2 A3 A2 A3 A2 A3 A2 A3 F2 F3 F2 F3 G2 G3 G2 G3 E2 E3 E2 E3 E2 E3 E2 E3',
  drum:'k h s h k k s h'},
 calm:{bpm:92,
  lead:'A5 - - C6 A5 - G5 F5 G5 - - - E5 - C5 - F5 - - A5 D5 - F5 A5 D6 - - - A#5 - - - C6 - A5 - F5 - A5 C6 E6 - - D6 C6 - G5 - A#5 - A5 - G5 - A5 A#5 A5 - - - - - . .',
  bass:'F2 - - - C3 - - - E2 - - - C3 - - - D2 - - - A2 - - - A#1 - - - F2 - - - F2 - - - C3 - - - C2 - - - G2 - - - A#1 - - - C2 - - - F2 - - - - - - -',
  drum:'k . . h . . h .'}
};
const QSCN_MUS={title:'town',field:'town',room:'town',map:'town',gate:'office',office:'office',madori:'office',lots:'forest',castle:'castle',battle:'battle',port:'calm',future:'calm'};
const QBGM={cur:'',want:'',timer:0,step:0,next:0,out:null,parsed:{}};
const qHz=n=>{const m=/^([A-G])(#?)(\d)$/.exec(n);if(!m)return 0;const s={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]?1:0);return 440*Math.pow(2,(s+(+m[3]+1)*12-69)/12)};
function qParse(name){if(QBGM.parsed[name])return QBGM.parsed[name];const t=QMUS[name];const v=s=>{const a=s.trim().split(/\s+/);return a.map((x,i)=>{if(x==='-'||x==='.')return null;let l=1;while(a[i+l]==='-')l++;return [qHz(x),l]})};
 return QBGM.parsed[name]={bpm:t.bpm,lead:v(t.lead),bass:v(t.bass),drum:t.drum.split(/\s+/)}}
function qAC(){try{return QSND.ctx||(QSND.ctx=new (window.AudioContext||window.webkitAudioContext)())}catch(e){return null}}
function qNoise(C){if(QSND.nb)return QSND.nb;const b=C.createBuffer(1,C.sampleRate*.3,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return QSND.nb=b}
function qTone(C,out,f,t,d,type,v){const o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+Math.max(.01,d-.06));g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02)}
function qDrum(C,out,k,t){if(k==='k'){const o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g);g.connect(out);o.start(t);o.stop(t+.16);return}
 if(k!=='s'&&k!=='h')return;const s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=qNoise(C);f.type='highpass';f.frequency.value=k==='h'?7000:1500;const d=k==='h'?.04:.12;g.gain.setValueAtTime(k==='h'?.05:.09,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+d+.01)}
function qMusicStop(){clearInterval(QBGM.timer);QBGM.timer=0;const o=QBGM.out,C=QSND.ctx;QBGM.out=null;QBGM.cur='';if(o&&C){try{o.gain.setTargetAtTime(0,C.currentTime,.08);setTimeout(()=>{try{o.disconnect()}catch(e){}},600)}catch(e){}}}
function qMusic(name){if(name)QBGM.want=name;name=QBGM.want;
 if(!QSND.on||!QSND.bgm||!QMUS[name]||/jsdom/i.test(navigator.userAgent||'')){qMusicStop();return}
 if(QBGM.cur===name&&QBGM.timer)return;const C=qAC();if(!C)return;if(C.state==='suspended'&&!QSND.unlocked)return; // 最初のタップまでは鳴らさない（ブラウザの決まり）
 qMusicStop();QBGM.cur=name;QBGM.step=0;const out=C.createGain();out.gain.value=0;out.gain.setTargetAtTime(.55,C.currentTime,.15);out.connect(C.destination);QBGM.out=out;QBGM.next=C.currentTime+.08;const P=qParse(name),sd=60/P.bpm/2;
 QBGM.timer=setInterval(()=>{if(!document.getElementById('qcv')){qMusicStop();return}if(C.state!=='running')return;
  while(QBGM.next<C.currentTime+.2){const i=QBGM.step,t=QBGM.next;const L=P.lead[i%P.lead.length],B=P.bass[i%P.bass.length],D=P.drum[i%P.drum.length];
   if(L&&L[0])qTone(C,out,L[0],t,L[1]*sd*.92,'square',.035);if(B&&B[0])qTone(C,out,B[0],t,B[1]*sd*.85,'triangle',.11);qDrum(C,out,D,t);
   QBGM.step++;QBGM.next+=sd}},40)}
function qUnlock(){if(QSND.unlocked)return;QSND.unlocked=true;const C=qAC();if(C&&C.state==='suspended')C.resume().then(()=>qMusic()).catch(()=>{});else qMusic()}
function qNext(){const t=document.getElementById('qtxt'),nx=document.getElementById('qnx');if(!t)return;
 if(!QM.queue.length){if(nx)nx.hidden=true;const r=QM.res;QM.res=null;r&&r();return}
 QM.full=QM.queue.shift();if(/^いえずかんに/.test(QM.full))qBeep('zukan');else qBeep('tick');t.textContent='';if(nx)nx.hidden=true;clearInterval(QM.typing);QM.typing=0;
 if(qRM()||/jsdom/i.test(navigator.userAgent||'')){t.textContent=QM.full;if(nx)nx.hidden=false;return}
 let i=0;QM.typing=setInterval(()=>{t.textContent=QM.full.slice(0,++i);if(i>=QM.full.length){clearInterval(QM.typing);QM.typing=0;if(nx)nx.hidden=false}},26)}
function qAdv(){const ui=document.getElementById('qui');if(ui&&ui.children.length)return;if(QM.typing){clearInterval(QM.typing);QM.typing=0;document.getElementById('qtxt').textContent=QM.full;document.getElementById('qnx').hidden=false;return}if(QM.res)qNext()}
function qUI(h){const ui=document.getElementById('qui');if(ui)ui.innerHTML=h}
function qAsk(prompt,opts,cls){const sig=opts.length+':'+String(prompt).slice(0,24)+':'+String(opts[0]&&opts[0][0]).slice(0,12);
 const r=qRpTake(sig);if(r&&opts[r.i]){qLog(r);return Promise.resolve(opts[r.i][1])}
 QM.ff=false;
 return new Promise(res=>{const t=document.getElementById('qtxt');if(t)t.textContent=prompt;document.getElementById('qnx').hidden=true;const t0=Date.now();
 qUI(`<div class="qmenu ${cls||''}">${opts.map((o,i)=>`<button type="button" data-qi="${i}">${o[0]}</button>`).join('')}</div>${qCanUndo()?'<button type="button" class="qundo" data-qa="undo">← ひとつ前の えらびに もどる</button>':''}`);
 document.querySelectorAll('#qui [data-qi]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!window.__qtest&&Date.now()-t0<350)return; /* 文字送りの連打で、出たばかりの選択肢を押さないように */
  qBeep('sel');qUI('');const i=+b.dataset.qi;qLog({s:sig,i});res(opts[i][1])});
 setTimeout(()=>{const f=document.querySelector('#qui button');if(f)try{f.focus({preventScroll:true})}catch(e){}},40)})}
function qHud(){const g=document.getElementById('qg'),h=document.getElementById('qhpb'),c=document.getElementById('qzc'),hud=document.getElementById('qhud');if(!hud)return;
 hud.hidden=!Q.gold;if(g)g.textContent=qm(Q.gold);if(h){h.style.width=Math.max(0,Q.hp)+'%';h.className=Q.hp<35?'bad':Q.hp<65?'warn':''}if(c)c.textContent=Object.keys(Q.zukan).length+'/'+QZN}
function qZ(k){if(Q.zukan[k]||!QZ[k])return '';Q.zukan[k]=1;qSave();qHud();return `いえずかんに「${QZ[k][0]}」が のった！`}
function qHP(d){Q.hp=Math.max(0,Math.min(100,Q.hp+d));qSave();qHud();if(d<0){QR.shake=18;qBeep('hit')}}
function qFlash(){qBeep('flash');const f=document.getElementById('qflash');if(!f)return;f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
function qWalk(to){if(qFF()){qScene('map');return Promise.resolve()}return new Promise(res=>{qScene('map');QR.walk={from:Math.max(0,to-1),to,t:0,done:()=>{QR.walk=null;res()}};document.getElementById('qst').textContent=`しょう ${to}/7`})}
const qWait=ms=>qFF()?Promise.resolve():new Promise(r=>setTimeout(r,ms));
function qGo(tool){Q.back=tool;qSave();{const H=qHist();if(H.cur&&H.cur.log.length){H.cur.log.pop();qHistSave(H)}}track('quest_tool',{tool});location.href=pageURL(tool)}

/* ===== シナリオ ===== */
/* ルート（買い方）ごとの設定。章の名前・候補・諸費用・毎月かかるお金・見つかる図鑑を、ここで切り替える */
const QT={
 chumon:{n:'ちゅうもん住宅（土地を 買って）',s:'注文住宅',c3:'とちの もり',c4:'ハウスメーカーえらびの むら',unit:'土地',cost:8,hold:2.5,new:1,land:1,
  lots:{a:['A：駅ちかの きれいな 四角い 土地','相場どおりの 値段。そのぶん 建物に 回せる お金は へる'],b:['B：相場より 3割 安い 土地','広さも ほどほど。なのに 安い……'],c:['C：郊外の 広くて 安い 土地','庭も 駐車場も ゆったり。近くに 川が ある']}},
 oya:{n:'ちゅうもん住宅（家族・親族の 土地に）',s:'家族・親族の土地の注文住宅',c3:'みうちの とちの やしき',c4:'ハウスメーカーえらびの むら',unit:'土地',cost:6,hold:2.5,new:1,land:1},
 tateuri:{n:'たてうり住宅',s:'建売住宅',c3:'ぶんじょうちの もり',c4:'かんせいぶっけんの まち',unit:'物件',cost:6,hold:2.5,new:1,
  lots:{a:['A：駅ちかの 3区画だけの 分譲','完成ずみ。値段は 相場どおりで 高め'],b:['B：相場より 3割 安い 建売','道から 奥まった 土地。うしろは 古い 石垣……'],c:['C：郊外の 大きな 分譲地の 建売','同じ形の 家が 40棟。公園つき。近くに 川']}},
 uriken:{n:'うりたて（建築条件つき 土地）',s:'売建',c3:'じょうけんつき とちの もり',c4:'3か月の しれん',unit:'土地',cost:7,hold:2.5,new:1,land:1,
  lots:{a:['A：駅ちか・建築条件つきの 土地','指定の 工務店で 建てる 条件。土地の 値段は 相場なみ'],b:['B：相場より 3割 安い 条件つき 土地','「条件は はずせません」と 書いてある……'],c:['C：郊外の 大きな 分譲地の 条件つき 土地','区画は 広め。近くに 川']}},
 chuko:{n:'ちゅうこ一戸建て（＋リフォーム）',s:'中古一戸建て',c3:'ちゅうこの もり',c4:'ちゅうこの ラビリンス',unit:'物件',cost:8,hold:3,new:0,
  lots:{a:['A：築15年・駅ちかの 一戸建て','手入れが いい。値段は 相場どおり'],b:['B：築45年・相場の 半分の 一戸建て','広い！ 安い！ でも 古い……'],c:['C：築20年・郊外の 広い 一戸建て','庭つきで ゆったり。近くに 川']}},
 newman:{n:'しんちく マンション',s:'新築マンション',c3:'モデルルームの もり',c4:'かんせいまちの とう',unit:'部屋',cost:5,hold:4,new:1,man:1,
  lots:{a:['A：駅ちか・タワーの 中層階','人気の 物件。抽選に なりそう'],b:['B：相場より 安い 郊外の 新築','駅から バスで 20分。修繕積立金が やけに 安い……'],c:['C：川ぞいの 新築。1階の 専用庭つき','広くて 明るい。電気の 設備は 地下']}},
 usedman:{n:'ちゅうこ マンション（＋リノベ）',s:'中古マンション',c3:'マンションの もり',c4:'かんりの とう',unit:'部屋',cost:7,hold:4.5,new:0,man:1,
  lots:{a:['A：駅ちか・築12年の 中古マンション','管理が ていねいと 評判'],b:['B：築45年・相場の 半分の 中古マンション','リフォームずみで ピカピカ。なのに 安い……'],c:['C：郊外・築20年の 広い 中古マンション','1階の 部屋。近くに 川']}},
 heiyou:{n:'ちんたい へいよう住宅',s:'賃貸併用住宅',c3:'ちんたい じゅようの もり',c4:'おおやさんの みち',unit:'土地',cost:8,hold:3,new:1,land:1,
  lots:{a:['A：駅 徒歩7分の 土地','単身の 借り手が 多い。土地は 高め'],b:['B：相場より 3割 安い 郊外の 土地','バス便。まわりは 空室の アパートだらけ……'],c:['C：大学の 近くの 土地','学生の 需要。でも 大学が 移転する うわさも']}},
 shacho:{n:'しゃちょう・やくいんの 家',s:'社長の家',c3:'しゃちょうの もり',c4:'しゃたくの とう',unit:'物件',cost:8,hold:3,new:1,
  lots:{a:['A：駅ちか・延床 120㎡の 新築一戸建て','ふつうの 家族の 家。ちょうどいい 広さ'],b:['B：郊外の 延床 300㎡・プールつき 邸宅','社長に ぴったり！ ……と、えいぎょうまんは 言う'],c:['C：川ぞいの 延床 160㎡の 一戸建て','広めで 庭つき。近くに 川']}}
};
const qT=()=>QT[Q.type]||QT.chumon;
const qIsMan=()=>!!qT().man;
const qLand=()=>!!qT().land;
const qNB=()=>!!qT().new; // 新築か
const qBuild=()=>['chumon','oya','uriken','heiyou'].includes(Q.type)||(Q.type==='shacho'&&Q.co==='self'&&false);
const qPick=(m,d)=>m[Q.type]!==undefined?m[Q.type]:d;
/* 図鑑：だれでも見つかるものと、ルートごとのもの（ランクの分母に使う） */
const QZBASE=['yuusen','kaesu','shinsa','jizen','hendo','zouyo','sokketsu','hazard','yoru','juusetsu','tetsuke','loantoku','futekigo','shokei','koujo','shuzen','tenkin','deguchi'];
const QZHM=['shoukai','stema','shoene','mado','fukinuke','konsento']; /* 間取りの まちがいさがしは 3つ えらぶので、数を あわせるため 3つぶん */
const QZNISE=['nise_type','mochibun','kubun','relay','nise_hiyou','daishou'];
const QZTYPE={chumon:[...QZHM,'setsudo','setback','youto','shindou','infra','jiban','hmtype','tsubo','model','kessan','moushikomi','kiroku','isshiki','futai','option','shiharai','tsunagi','hoshou30','seshu'],
 oya:[...QZHM,'meigi','shiyou','tanpo','oyakobaibai','kaitai','nisetai','ninchi','infra','jiban','hmtype','tsubo','model','kessan','kiroku','isshiki','futai','option','shiharai','tsunagi','hoshou30','seshu'],
 tateuri:['urenokori','tesuryo0','youheki','hatazao','naiken','aota','seshu'],uriken:['setsudo','uriken','infra','jiban','isshiki','futai','option','seshu'],
 chuko:['zanchi','hikiwatashi','setsudo','kokuchi','katamuki','ekkyou','kensazumi','taishin','kashiho','kaitori','fuzoku'],
 newman:['hozen','kanrikumiai','jikkou','model','option','houkoku','seshu'],usedman:['gijiroku','houkoku','kiyaku','taishin','kokuchi','fuzoku'],
 heiyou:['juyou','heiyou','sublease','shotoku','infra','jiban','isshiki','futai','shiharai','tsunagi','seshu'],
 shacho:['shataku','gouka','shachoshinsa','anbun','hmtype','seshu']};

/* よく使う：クイズ。opts=[[ことば, 正解ならtrue]]。正解でずかん、ちがえばHPがへる */
async function qQuiz(q,opts,ok,ng,zk,dmg){const a=await qAsk(q,opts.map(([t,v],i)=>[t,v?'o':'x'+i]),'one');
 if(a==='o'){QR.shake=6;await qSay([...[].concat(ok),qZ(zk)]);return true}
 qHP(-(dmg||8));await qSay([...[].concat(ng),`（HPが ${dmg||8} へった）`,qZ(zk)]);return false}

async function qPrologue(){
 qScene('field',[SAI_A]);
 await qSay(['？？？「やあ！ ようこそ、\nいえさがしの せかいへ。」','ぼくは サイちゃん。\nサイのまどの あんないやくだよ。','せなかの すきまには、\nみんなの よさんが つまってるんだ。\n（100円 入れても よさんは ふえないよ）','この たびを クリアすると、\n家づくりの「ぜんたいず」が\nくっきり 見えるように なるよ。','さいしょに、きみの「ぼうけんのしょ」を\nよませて もらうね。\n（この たんまつに のこってる 結果を 読むだけ。\nどこにも おくらないよ）']);
 await qScan(1);
 let t=await qAsk('どの 家を めざす？',[['一戸建てを たてる・買う','house'],['マンション','man'],['ちょっと とくべつな 家','special'],['まだ わからない','?']],'one');
 if(t==='house')t=await qAsk('一戸建ての どれ？',[['注文住宅（土地を 買って）','chumon'],['注文住宅（家族・親族の 土地に）','oya'],['二世帯住宅（親と いっしょに 建てる）','nise'],['建売住宅','tateuri'],['売建（建築条件つき 土地）','uriken'],['中古一戸建て（＋リフォーム）','chuko']],'one');
 else if(t==='man')t=await qAsk('マンションの どれ？',[['新築マンション','newman'],['中古マンション（＋リノベ）','usedman']],'one');
 else if(t==='special')t=await qAsk('とくべつな 家？',[['賃貸併用住宅（家の 一部を 貸す）','heiyou'],['社長・役員の 家（役員社宅も）','shacho']],'one');
 else t=await qDiag();
 track('quest_type',{type:t});if(t==='nise'){t='oya';Q.nisetai='yes';Q.nise=1}Q.type=t;qSave();
 if(Q.nise)await qSay(['「二世帯住宅」だね。親の 土地に、親と いっしょに 住む 家を 建てる。','土地代が かからず、子育ても 介護も 助けあえる。\nでも、お金・登記・相続・家族の きもち……\n決める ことは 注文住宅より さらに 多い。','不動産屋が いちばん「家族会議を 先に」と 言う 家だ。']);else
 await qSay(qPick({chumon:['「注文住宅」だね。いちばん 長い たびだ。','土地さがし、会社えらび、見積もり、工事。\n決めることが いちばん 多い。\nそのぶん、学べることも いちばん 多いよ。'],
  oya:['「家族・親族の 土地に 注文住宅」だね。','親・祖父母・おじ おばの 土地など、形は いろいろ。\nこの ぼうけんでは、実家の となりにある\nおじいさん名義の 畑を 例に すすむよ。','土地代が かからない。最強の カード……\nに 見えて、じつは 段取りの むずかしさも 最強。','宅建士いわく「身内の 土地は 段取りが 9割」。\nいっしょに 見ていこう。'],
  tateuri:['「建売住宅」だね。','土地と 建物が セットで、できあがった家を\n見て 決められるのが つよみ。','そのぶん「見る目」が すべて。\nキッチンの 色に 見とれてる ばあいじゃ ないよ。'],
  uriken:['「売建」だね。建築条件つきの 土地に、\n指定の 会社で 建てる 買い方だ。','注文住宅と 建売の あいだ。\n時間との たたかいに なるよ。'],
  chuko:['「中古一戸建て」だね。','おなじ よさんで、広さや 場所を とりやすい。\nでも 中古は、宝さがしで あり 地雷さがしでも ある。','この ルートの ダンジョンは、ちょっと 深いよ。'],
  newman:['「新築マンション」だね。','モデルルームの きらきらに 負けない 心が いるよ。\nそれと……引き渡しまで 時間が かかるんだ。'],
  usedman:['「中古マンション」だね。','マンションは「管理を 買う」。\n部屋の 中より、建物の 通知表を 見る たびだ。'],
  heiyou:['「賃貸併用住宅」だね！','家の 一部を 貸して、家賃で ローンを 助けて もらう。\nきみは 住む人で あり、大家さんでも ある。','おいしい 話には ワナも ある。気を ひきしめて。'],
  shacho:['「社長・役員の 家」だね。','個人で 買うか、会社で 持つか。\n税金の ルールが からんで、ぐっと 大人の たびに なる。','顧問税理士さんの 顔を 思いうかべながら 進もう。']},[]));
}
async function qDiag(){
 await qSay(['まだ わからない？ だいじょうぶ。\nみんな さいしょは そうだよ。','5つの しつもんで、きみに 合いそうな 買い方を\nサイちゃんが うらなって あげる。']);
 const p={chumon:0,tateuri:0,chuko:0,usedman:0,newman:0},yn=[['うん','y'],['べつに','n']];
 if(await qAsk('Q1. 間取りや 素材に、とことん こだわりたい？',yn,'one')==='y')p.chumon+=3;
 if(await qAsk('Q2. 完成した 家を、自分の 目で 見てから 決めたい？',yn,'one')==='y'){p.tateuri+=2;p.chuko+=1;p.usedman+=1}
 if(await qAsk('Q3. 駅の ちかさ、防犯、管理の 気楽さが だいじ？',yn,'one')==='y'){p.usedman+=2;p.newman+=2}
 if(await qAsk('Q4. 値段を おさえて、広さや 場所を とりたい？',yn,'one')==='y'){p.chuko+=3;p.usedman+=1}
 if(await qAsk('Q5. 庭や 駐車場、上下の 音を 気にしない 暮らしが いい？',yn,'one')==='y'){p.chumon+=1;p.tateuri+=2;p.chuko+=1}
 const best=Object.entries(p).sort((a,b)=>b[1]-a[1])[0][0];
 await qSay(['うらない けっか……',`「${QT[best].n}」！`,'もちろん、うらないは うらない。\nほかの 買い方で 旅しても いいよ。','（親の 土地が ある人、家の 一部を 貸したい人、\n社長さんは、とくべつな ルートも あるよ）']);
 return await qAsk('どれで 旅する？',[[QT[best].n+'（おすすめ）',best],...Object.keys(QT).filter(k=>k!==best).map(k=>[QT[k].n,k])],'one');
}
async function qScan(start){
 if(start&&!qFF()&&QITEM.some(i=>qRawHave(i[0]))){qUI('');const t=document.getElementById('qtxt');if(t)t.textContent='サイちゃん「はじめる まえに、\nこの たびで 使う けっかを えらんでね。\n（画面の 下）」';document.getElementById('qnx').hidden=true;track('quest_pick_open');await qChooseUse()}
 const life=qLife(),have=QITEM.filter(i=>qHave(i[0]));
 if(!have.length)await qSay(['……','………。','ぼうけんのしょが、まっしろだ！','どうぐぶくろも からっぽ……。\nサイのまどの ツールは、ぜんぶ この たびの「どうぐ」なんだ。','まあ いいさ。はじめての 人は みんな そうだよ。\nこの たびで いっしょに うめていこう。']);
 else await qSay([`ふむふむ。どうぐぶくろの 中は ${have.length}/${QITEM.length}。`,`${have.slice(0,4).map(i=>i[1]).join('、')}${have.length>4?'……':''}\nもう もってるね。`,have.length>=8?'なかなかの つわものだ……！\nサイちゃん、ちょっと 緊張してきた。':have.length>=3?'いい スタートだ。':'これから ふやしていこう。']);
 if(life){Q.inp.take=Math.round(life.take*10)/10||Q.inp.take;Q.inp.sav=Math.round(life.sav)||Q.inp.sav;Q.inp.rent=n(life.S.rent)||Q.inp.rent;Q.inp.live=n(life.S.live)||Q.inp.live;qSave();
  const st=life.s.st;const L=[`みらいの すいしょう（ライフプラン診断）を のぞいたよ。\nきみの 家計は 95歳までで「${st.t}」。`];
  if(st.c==='bad')L.push('……正直に いうね。いまの 計画のままだと、\nとちゅうで お金が たりなくなる。','家の よさんは、この たびで\nいっしょに 見なおしていこう。');
  else if(st.c==='warn')L.push('たりなくは ならないけど、よゆうは 少なめ。\n家の よさんは 慎重にね。');
  else L.push('いい ちょうしだ。この よゆうを\n家で ぜんぶ つかい切らないように しよう。');
  if(life.S.house==='buy')L.push(`診断では ${n(life.S.buyAge)}歳で ${qm(n(life.S.price))}万円の 家を\n買う 計画に なってるね。おぼえておくよ。`);
  L.push('（手取り・貯金・家賃・生活費は、\n診断の 数字を つかわせて もらうね）');
  await qSay(L);
 }else{
  await qSay(['……えっ。','まだ ライフプラン診断、してないの？','それは、地図を もたずに\nダンジョンに 入るような ものだよ……！','家の よさんは、95歳までの 家計で\n決めるのが いちばん たしかなんだ。']);
  const c=await qAsk('どうする？',[['いま 診断してくる（もどったら つづきから）','go'],['あとで いい（この たびでは ざっくり入れる）','later']],'one');
  if(c==='go'){await qSay(['いってらっしゃい！\nもどってきたら、つづきから はじめるよ。']);qGo('lifeplan');return new Promise(()=>{})}
  await qSay(['わかった。じゃあ この たびでは\nざっくりの 数字で 進めよう。','でも クリアしたら、ぜったい やってね。\nサイちゃんとの 約束だよ。（ゆびきり）']);
 }
}

/* ---- 1章 家族会議 */
async function qCh1(){
 qScene('room',[{s:'partner',x:66,y:46,sc:3},{s:'kid',x:104,y:66,sc:3},{s:'sai',x:6,y:76,sc:2,bob:1}]);
 await qSay(['しょう1：かぞくかいぎの むら','家族が テーブルに あつまった。','サイちゃん「まずは 家族の『ほしい』を\nぜんぶ 出しきろう。えんりょは なしだ」']);
 const W=[['駅まで 歩ける','eki'],['広い リビング','ldk'],['子ども部屋が 2つ','kids'],['車が 2台 とまる','car'],['在宅ワークの 部屋','work'],['庭','niwa'],['小学校が ちかい','school'],['新しい 設備（食洗機・床暖房）','setsubi']];
 await qSay(['ひとつずつ、「ぜったい」「できれば」「なくていい」を\nえらんでね。']);
 for(const [l,k] of W){const v=await qAsk(`「${l}」は？`,[['ぜったい','must'],['できれば','want'],['なくていい','no']],'three');Q.wish[k]=v}
 const must=Object.values(Q.wish).filter(v=>v==='must').length;Q.over=must>4?1:0;qSave();
 if(must>4){await qSay([`「ぜったい」が ${must}こ……！`,'サイちゃん「ぜんぶ かなう家は、よさんの 中には\nまず ない。いや、ほんとに ない」','このままだと、あとで よさんが はみ出すかも。\n（この せんたくは、あとの 章に ひびくよ）']);qHP(-10)}
 else await qSay([`「ぜったい」は ${must}こ。いい しぼりかただ！`,'ぜったいは 3〜4こまでが めやす。\nあとは よさんと そうだん だね。']);
 const clash=[];
 if(qIsMan()&&Q.wish.niwa==='must')clash.push('マンションで「庭が ぜったい」……？\n1階の 専用庭つきの 部屋なら あるけど、数は 少ないよ。');
 if(qIsMan()&&Q.wish.car==='must')clash.push('マンションで「車2台」は、駐車場の 空き しだい。\n2台目は 外で 借りる ことも 多いんだ。');
 if(['tateuri','uriken'].includes(Q.type)&&Q.wish.work==='must')clash.push('建売や 売建は、間取りの 自由が 少ない。\n在宅ワークの 部屋は「1部屋を つかう」くらいの\n気もちで さがそう。');
 if(['chuko','usedman'].includes(Q.type)&&Q.wish.setsubi==='must')clash.push('中古で「新しい 設備が ぜったい」なら、\nリフォーム費を はじめから 予算に 入れよう。');
 if(Q.type==='heiyou'&&Q.wish.niwa==='must')clash.push('賃貸併用住宅は、賃貸の 部屋と 駐車場で\n土地を つかう。庭は 小さく なりがちだよ。');
 if(Q.wish.eki==='must'&&Q.wish.niwa==='must'&&Q.wish.car==='must')clash.push('「駅ちか」「庭」「車2台」が ぜんぶ ぜったい……\nそれは 都会では「お金もちの 家」の 条件だよ。');
 if(clash.length)await qSay(['サイちゃん「……ちょっと まって」',...clash]);
 await qSay([qZ('yuusen')]);
 if(Q.type!=='oya'){const h=await qAsk('サイちゃん「いまの 住まいは？」',[['賃貸','rent'],['持ち家（住みかえ）','own'],['社宅・寮','shataku']],'one');Q.now=h;qSave();
  if(h==='own'){const sl=qSell();
   if(sl){Q.inp.sell=Math.max(0,Math.round(sl.c.net));qSave();await qSay([`すみかえの かぎ（売却・住み替えシミュレーター）を 見たよ。\nいまの 家を ${qm(n(sl.V.price))}万円で 売ると、手取り ${qm(sl.c.net)}万円。`,sl.c.net>0?'この お金を、次の 家の 自己資金に たせるね！':'……ローンが 残って、手取りが マイナスだ。\n売る 価格か、売る 時期を 考えなおそう。'])}
   else{await qSay(['住みかえなら、いまの 家が いくらで 売れるかで\n予算が ガラッと かわるよ。']);await qOffer('sell','売ったときの 手取りと、ローンを 返し切れる 価格が わかるよ')}
   await qSay(['それと……売らずに「貸す」手も ある。',qHave('kasu')?'かす？うる？の はかりも もってるね。手残りで くらべた 結果を 思い出して。':'「貸す・売る 比べる診断」で、家賃の 手残りと\n売ったときの 手取りを くらべられるよ。'])}
  if(h==='shataku')await qSay(['社宅や 家賃補助が 手あついと、\n「いつ 買うか」の 決断が おくれがち。','気づいたら 子どもが 大きくなって、\nいっしょに 住める 年数が へっていた……\nという 話も 多いんだ。','社宅の 期限ぎりぎりで あわてて 決めるのも 失敗のもと。\n早めに 動きだそう。'])}
 await qSay(['そもそも……買う？ 借りつづける？']);
 const vs=qTool('vs');
 if(vs)await qSay(['かりる？かう？の コインを 見たよ。',vs.R.cross?`きみの 条件だと、${vs.R.cross}歳の ころから\n持ち家の ほうが トクに なる 計算だった。`:'きみの 条件だと、計算の 期間では\n賃貸の ほうが 安い 結果だったね。\n買うなら「お金」いがいの 理由を 大事にしよう。']);
 else{await qSay(['正解は 家庭ごとに ちがう。\nその 土地で 長く 暮らす かどうかが 分かれ目だ。']);await qOffer('vs','賃貸と 持ち家の 総額を 年ごとに くらべられるよ')}
 const d=await qAsk('パートナー「いつまでに 住みたい？」',[['子どもの 入学までに（期限あり）','dl'],['いい家が あれば いつでも','free']],'one');Q.deadline=d==='dl';qSave();
 if(Q.deadline)await qSay(['期限が あるのは いいこと。\nでも、期限に おわれて あせって 決めるのが\nいちばん 多い 失敗でも あるんだ。',qPick({chumon:'注文住宅なら、入居の 1年半前には 動きだしたい。',oya:'親の 土地でも、話し合いと 名義の 整理で\n半年〜1年 かかることが ある。早めに。',uriken:'売建は 土地の 契約から 3か月で 間取りを 決める。\n家族の 要望は、土地さがしの 前に 固めておこう。',newman:'新築マンションは、完成が 1〜2年先の ことも。\n入学時期と 引き渡しの 日を 必ず 確かめて。',heiyou:'賃貸併用は、建てる前に 賃貸の 募集も 考える。\n1年半〜2年前から 動きたいね。'},'建売や 中古なら、半年前から さがせば\nまにあうことが 多いよ。')]);
 else await qSay(['あせらないのは つよい。\nただ、家賃は はらい続けるから、\n「いつまで さがすか」は 決めておこう。']);
}

/* ---- 2章 予算 */
async function qCh2(){
 qScene('gate',[{s:'gate',x:54,y:40,sc:4},{s:'sai',x:4,y:96,sc:2,bob:1}]);
 await qSay(['しょう2：よさんの とりで','門番「ここを とおるには、\nよさんを しめしてもらおう」']);
 if(Q.type==='shacho'){
  const co=await qAsk('サイちゃん「社長、さいしょに 大きな 分かれ道だ。\nその 家は だれが 持つ？」',[['個人で 買う（住宅ローン）','self'],['会社で 持って、社宅として 借りる','co']],'one');Q.co=co;qSave();
  if(co==='co'){await qSay(['会社で 買って（または 借り上げて）、\n社長は 会社に 家賃を はらって 住む。','いわゆる「役員社宅」だ。','会社の 経費に できる 部分が ある いっぽうで、\n住宅ローン控除は つかえない。\n家は 会社の 財産に なる。','家賃の 決めかたには、国税庁の 計算式が あるよ。\n（4章で くわしく やろう）',qZ('shataku')])}
  else await qSay(['個人で 買うなら、住宅ローン控除が つかえる。','ただし、社長の 住宅ローン審査は ひと味 ちがう。','会社の 決算書（3期分が 多い）、役員報酬、\n会社の 借入まで 見られるんだ。','役員報酬を 急に 上げたり 下げたり すると、\n審査で 説明を もとめられることも。',qZ('shachoshinsa')])}
 await qSay(['サイちゃん「数字を 入れよう。\n（この たんまつの 中だけで 計算するよ）」']);
 await qBudgetForm();
 const life=qLife(),rate=CFG.loanRates.hendo,take=n(Q.inp.take);
 const A=Math.max(0,n(Q.inp.sav)-n(Q.inp.live)*6-100+n(Q.inp.gift)+n(Q.inp.sell));
 let Bok=Math.round(take*.22*10)/10;
 if(Q.type==='heiyou'){Q.rentIn=12;const net=Math.round(Q.rentIn*.75*10)/10;Q.rentNet=net;await qSay(['賃貸併用住宅は、ワンルームを 2戸 貸す 計画。\n家賃は 1戸 6万円、2戸で 月12万円。',`空室・管理の 手数料・修繕を ざっくり 引くと、\n手残りは 月${net}万円くらい。`,'その 一部を 返済に 回せる。\nただし 銀行は、家賃を 満額では 見てくれないことも 多い。']);Bok=Math.round((Bok+net*.7)*10)/10}
 const okL=Math.floor(qPV(Bok,rate,35)/10)*10;
 const gross=take/0.78,maxL=Math.floor(qPV(gross*.35+(Q.rentNet||0)*.5,CFG.screenRate,35)/10)*10;
 const Bmax=Math.round(qPMT(maxL,rate,35)*10)/10,hold=qT().hold;
 if(Q.type==='shacho'&&Q.co==='co'){Q.gate='ok';Q.loan=okL;Q.monthly=Bok;Q.cash=A;Q.gold=A+okL;Q.rate=rate;Q.rtype='hendo';qSave();qHud();
  await qSay(['社宅に するなら、借りるのは 会社。\n社長個人の 審査の 門は とおらない。',`この たびでは、きみの 数字を 目安に、\n会社が ${qm(Q.gold)}万円で 家を 用意する ことに しよう。`,'（会社の 資金繰りと、銀行との 関係しだい。\n顧問税理士・金融機関と 相談だよ）']);return}
 await qSay(['門番「とりでには、ふたつの 門が ある」',`ひとつは「借りられる額の 門」。\n審査で 借りられる 上限は、およそ ${qm(maxL)}万円。`,`もうひとつは「返せる額の 門」。\n${Q.type==='heiyou'?'家賃の 手残りも 足して':'手取りの 2割ちょっとで'} 返すなら、${qm(okL)}万円。`,'そこへ、ぎんこういんが あらわれた！','ぎんこういん「お客さまなら、満額 いけますよ！\n（にっこり）」']);
 const g=await qAsk('どちらの 門を くぐる？',[['借りられる額の 門（満額！ 大きい家！）','max'],['返せる額の 門（ちょっと せまい）','ok']],'one');Q.gate=g;
 if(g==='max'){qFlash();QR.shake=24;await qSay(['門を くぐった とたん……\nずしっと 体が おもくなった！',`毎月の 返済は ${Bmax}万円。手取りの ${Math.round(Bmax/take*100)}%だ。`,`それに ${qT().s}は、ローンの ほかに\n毎月 ${hold}万円くらい かかる。`,'教育費、車の 買いかえ、老後の つみたて。\nぜんぶ この のこりで まわすことに なる。','HPが 30 へった！']);qHP(-30);
  const c=await qAsk('サイちゃん「……もどる？」',[['やっぱり 返せる額の 門に する','ok'],['このまま いく','max']],'one');Q.gate=c;if(c==='ok'){qHP(20);await qSay(['かしこい！ HPが 20 もどった。','ぎんこういん「……（ちっ）」','サイちゃん「銀行は「貸せる額」を 教えてくれる。\n「返せる額」を 決めるのは、きみだけ なんだ」'])}}
 const loan=Q.gate==='max'?maxL:okL,B=Q.gate==='max'?Bmax:Bok;Q.loan=loan;Q.monthly=B;Q.cash=A;Q.gold=A+loan;Q.rate=rate;qSave();qHud();
 await qSay(['きみの そうよさん（ゴールド）は……',`${qm(Q.gold)}万円！\n（自己資金 ${qm(A)}万 ＋ 借入 ${qm(loan)}万）`,'自己資金は、貯金から 生活費の 半年分と\n引っ越し・家具の 100万円を 先に よけた 数字だよ。',n(Q.inp.sell)?`（いまの 家を 売った 手取り ${qm(Q.inp.sell)}万円も 入れてある）`:'',Q.type==='oya'?'土地代が かからない ぶん、ぜんぶ 建物に つかえる……\nと 思うでしょ？ それは 3章の おたのしみ。':'',qZ('kaesu'),qZ('shinsa')]);
 if(Q.type==='heiyou')await qSay(['住宅ローンで 建てるには、ふつう\n自宅の 部分が 建物の 50%以上 ひつよう。','それより 賃貸が 大きいと、アパートローン（金利 高め）に\nなる 銀行が 多いんだ。','住宅ローン控除も、自宅の 部分の 面積ぶんだけ。',qZ('heiyou')]);
 const rb=qRb();
 if(rb)await qSay([`やちんの ものさしでは、いまの 家賃と おなじ 負担で\n買える 家は ${qm(rb.R.price)}万円 だったね。`,rb.R.price<Q.gold?'ゲームの そうよさんは それより 大きい。\n毎月の 負担は 家賃より 上がると おぼえておこう。':'家賃なみの 負担に おさまる 計算だ。']);
 const lt=qTool('loan');
 if(lt){const d=Math.round(loan-lt.R.ok);await qSay([`へんさいの てんびん（住宅ローン診断）の\n「無理なく返せる借入」は ${qm(lt.R.ok)}万円 だったね。`,Math.abs(d)<100?'ほぼ おなじだ。ブレない 計画だね！':d>0?`いまの 借入は それより ${qm(d)}万円 多い。\n……ちょっと 背のび ぎみだよ。`:`いまの 借入は それより ${qm(-d)}万円 少ない。\nよゆうを 残せているね。`])}
 else{await qSay(['へんさいの てんびん（住宅ローン診断）は\nまだ みたいだね。']);await qOffer('loan','年収から「審査の上限」と「無理のない額」を ならべて 見られるよ')}
 if(life&&life.S.house==='buy'){const p=n(life.S.price),d=Math.round(Q.gold-p*1.07);await qSay([`ライフプランで 計画した 家は ${qm(p)}万円。\n諸費用こみで ${qm(p*1.07)}万円 くらい。`,d>=0?`そうよさんの 中に おさまるね。\nのこり ${qm(d)}万円は よびひ として とっておこう。`:`そうよさんを ${qm(-d)}万円 オーバーしてる！\nライフプランの 家の 価格、見なおしが ひつようかも。`])}
 if(n(Q.inp.gift)>0){const z=qTool('zoyo');await qSay(['親からの 援助が あるんだね。',z?`おやからの おくりもの（贈与税の目安）を 見たよ。\n${qm(n(z.V.amount))}万円の 援助なら、${z.R.canHouse?'住宅資金の 非課税が つかえそう。':'条件を もう一度 確かめよう。'}\n翌年の 申告を わすれずに！`:'住宅資金の 贈与は、条件しだいで 非課税。\nでも 申告しないと つかえないんだ。',qZ('zouyo')]);if(!z)await qOffer('zoyo','非課税・暦年・相続時精算課税を くらべられるよ')}
 const r=await qAsk('門番「金利の タイプは？」',[['変動金利（いまは 低い）','hendo'],['全期間固定（ずっと 同じ）','flat']],'one');Q.rtype=r;
 if(r==='flat'){Q.rate=CFG.loanRates.flat;const m=qPMT(Q.loan,Q.rate,35);await qSay([`固定金利 ${Q.rate}%。毎月 ${m.toFixed(1)}万円。`,'変動より 高いけど、35年間 返済額が\nかわらない あんしん つきだ。',Q.type==='heiyou'?'（フラット35は 自宅の 部分にしか つかえないよ）':'',m>Q.monthly+.5?'ただ、予定の 返済額より 高くなる。\nそのぶん 借入を へらそう。':'']);if(m>Q.monthly+.5){Q.loan=Math.floor(qPV(Q.monthly,Q.rate,35)/10)*10;Q.gold=A+Q.loan;qHud();await qSay([`借入を ${qm(Q.loan)}万円に へらした。\nそうよさんは ${qm(Q.gold)}万円に なった。`])}}
 else{const m0=qPMT(Q.loan,Q.rate,35),m1=qPMT(Q.loan,Q.rate+1,35),m2=qPMT(Q.loan,Q.rate+2,35);await qSay([`変動金利 ${Q.rate}%。毎月 ${m0.toFixed(1)}万円。`,`もし 金利が 1%上がると ${m1.toFixed(1)}万円、\n2%上がると ${m2.toFixed(1)}万円。`,'サイちゃん「この 数字、おぼえておいてね。\n……あとの 章で、ためされるから」',qZ('hendo')])}
 qSave();
 await qQuiz('門番「さいごの しつもんだ。\n事前審査の まえに、やらない ほうが いいのは？」',[['ゆっくり 寝る',false],['新車を ローンで 買う',true],['貯金を ふやす',false]],['門番「せいかい！ とおって よし」','新しい ローンや 分割払いは、\n審査の 結果を かえてしまうことが あるんだ。'],['門番「……ちがう。こたえは『新車を ローンで 買う』だ」','審査が おわるまでは、新しい ローンや\nカードの 分割払いは がまん。'],'jizen',5);
}
async function qBudgetForm(){const rf=qRpTake('form');if(rf){Q.inp=Object.assign(Q.inp,rf.f);qSave();qLog(rf);return}
 const F=[['take','世帯の 手取り月収','万円/月',1],['sav','いまの ちょきん（すぐ使える分）','万円',50],['rent','いまの やちん','万円/月',.5],['live','毎月の 生活費（家賃いがい）','万円/月',1],['gift','親などからの 援助','万円',50]];
 return new Promise(res=>{const t=document.getElementById('qtxt');t.textContent='もちものを おしえて（＋・−で かえる）';document.getElementById('qnx').hidden=true;
  qUI(`<div class="qform">${F.map(([k,l,u])=>`<div class="qrow"><span>${l}</span><span class="qstep"><button type="button" data-qk="${k}" data-qd="-1" aria-label="${l}をへらす">−</button><output id="qv_${k}">${n(Q.inp[k])}</output><small>${u}</small><button type="button" data-qk="${k}" data-qd="1" aria-label="${l}をふやす">＋</button></span></div>`).join('')}</div><div class="qmenu one"><button type="button" id="qok">これで けってい</button></div>`);
  document.querySelectorAll('#qui [data-qk]').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.qk,st=F.find(f=>f[0]===k)[3];Q.inp[k]=Math.max(0,Math.round((n(Q.inp[k])+st*(+b.dataset.qd))*10)/10);document.getElementById('qv_'+k).textContent=Q.inp[k]});
  document.getElementById('qok').onclick=e=>{e.stopPropagation();qUI('');qSave();qLog({s:'form',f:Object.assign({},Q.inp)});res()}})}

/* ---- 3章 さがす（親の土地ルートは べつの 章） */
const QFIND={
 chumon:{yaku:['役所の 窓口で、道路と 法律の しらべものを した。','B の 土地……前の道は 建築基準法の 道路じゃない！\n「再建築不可」だった。','setsudo','ついでに、A の 前の道は 幅3.5m。\n建てるとき 少し 下がる「セットバック」が いるね。','setback','youto'],bikou:['販売図面の いちばん下、小さな 字を 読んだ。','B：「再建築不可」「私道負担あり」\n……ちゃんと 書いてあった！','setsudo','shindou']},
 tateuri:{yaku:['役所で、土地の 条件を しらべた。','B の うしろの 石垣は、昔の 古い 擁壁。\n今の 基準に 合っていない かもしれない。','youheki','しかも B は、細い 通路で 道に つながる「旗竿地」。\n車の 出し入れも ひと苦労だ。','hatazao'],bikou:['販売図面の 備考欄を 読んだ。','B：「がけ条例の 制限あり」「既存擁壁の 安全性は 未確認」\n……ちゃんと 書いてあった！','youheki']},
 uriken:{yaku:['役所で しらべた。','B の 土地は 前の道が 狭く、建てられる 大きさが\nかなり 小さい。','setsudo','youto'],bikou:['販売図面の 備考欄を 読んだ。','B：「建築条件付。条件解除不可。\n指定業者の 標準プランに 限る」','間取りも ほとんど 選べない ということだ！','uriken']},
 chuko:{yaku:['役所で、建物と 道路の 記録を しらべた。','B は 1978年の 建築。旧耐震の 建物だ。\nしかも 前の道が 建築基準法の 道路じゃない。','taishin','建て替えも できない「再建築不可」だった！','setsudo'],bikou:['販売図面の 備考欄を 読んだ。','B：「再建築不可」「現状有姿」「契約不適合責任 免責」\n……売主は なにも 責任を おわない 条件だ！','setsudo','futekigo']},
 newman:{yaku:['管理の 計画書（長期修繕計画）を 見せてもらった。','B は 修繕積立金が 最初だけ 安い「段階増額」。\n10年後には 3倍の 計画だ。','houkoku'],bikou:['パンフレットの 小さな 字を 読んだ。','B：「修繕積立金は 段階的に 改定予定」\n「駐車場は 抽選」……ちゃんと 書いてあった！','houkoku']},
 usedman:{yaku:['管理会社の「重要事項調査報告書」を 取りよせた。','B の マンションは、修繕積立金が 計画より 大幅に 不足。\n管理費の 滞納も 多い。','houkoku','大規模修繕が 先のばしに なっている。\n近いうちに 値上げか、一時金の 可能性が 高い。','taishin'],bikou:['販売図面の 備考欄を 読んだ。','B：「修繕積立金 改定予定あり」「旧耐震」\n……ピカピカなのは、部屋の 中だけ だった！','taishin','houkoku']},
 heiyou:{yaku:['まちの 賃貸の ようすを しらべた。','B の まわりは 空室の アパートが 3割。\n家賃も 下がりつづけている。','juyou','C の 大学は、5年後に 都心へ 移転する 計画が 発表ずみ……！'],bikou:['不動産会社に 賃貸の 需要を 聞いた。','「A の あたりは 単身の 社会人が 多くて、\n空いても すぐ 決まりますよ」','B は「募集しても 半年 決まらない ことも」……','juyou']},
 shacho:{yaku:['税理士さんに 電話して 聞いた。','B は 延床 300㎡、しかも プールつき。\nこれは「豪華社宅」に あたる かもしれない。','gouka','社宅に するなら、家賃の 基準が\n計算式では なく「時価」に なる。'],bikou:['物件の 資料を 読んだ。','B：「延床 300㎡、屋外プール、サウナ」\n……維持費も 社長級だ。','gouka']}
};
async function qCh3(){
 if(Q.type==='oya')return qCh3Oya();
 const T=qT();
 qScene('lots',[{s:'sai',x:4,y:30,sc:2,bob:1}]);
 await qSay([`しょう3：${T.c3}`,`3つの ${T.unit}が 見つかった。`,...['a','b','c'].map(k=>`${T.lots[k][0]}\n${T.lots[k][1]}`)]);
 qScene('lots',[{s:'sales',x:120,y:24,sc:3},{s:'sai',x:4,y:30,sc:2,bob:1}]);
 await qSay(['えいぎょうまんが あらわれた！',qPick({newman:'えいぎょうまん「A は 抽選に なります！\nいま 申し込み金を 入れて いただければ、優先で……」',shacho:'えいぎょうまん「社長ほどの 方なら、B しか ありませんよ！\n今日 申し込めば 200万円 おまけします！」',heiyou:'えいぎょうまん「B なら 30年 家賃保証の\nサブリースつき！ 今日 決めれば 50万円 おまけ！」'},'えいぎょうまん「B は 大人気で、ほかに 2組 検討中です！\n今日 申し込めば 50万円 おまけします！」')]);
 const pr=await qAsk('どうする？',[['いますぐ 申し込む！','now'],['いったん 持ちかえって しらべる','home'],['「その 話、本当ですか？」と 聞く','ask']],'one');
 if(pr==='now'){qHP(-10);await qSay(['……申し込んだ あとで、サイちゃんが 青い 顔を している。','サイちゃん「申し込みは、契約の 前なら 取り消せる。\nでも『今日だけ』に 押されて 決めるのが\nいちばん 多い 失敗なんだ」','申し込みを 取り消して、しらべなおす ことにした。'])}
 else if(pr==='ask')await qSay(['えいぎょうまん「……え、ええ、まあ……」','サイちゃん「（いい 度胸だ）」','本当の ことも あるけど、くらべる 材料が\nそろうまで 決めない。これが 鉄則。']);
 else await qSay(['えいぎょうまん「……わかりました」','サイちゃん「えらい。くらべる 材料が そろうまで\n決めない。これが 鉄則だよ」']);
 await qSay([qZ('sokketsu')]);
 qScene('lots',[{s:'sai',x:4,y:30,sc:2,bob:1}]);
 const pins=qPins();
 if(pins.length)await qSay([`あれ、きみの 地図メモに「${pins[0].t||pins[0].addr}」が あるね。`,'その場所も、いまから やる しらべかたで\n見てみると いいよ。（ハザードの ちずなら\n洪水や 土砂災害の 想定を かさねて 見られる）']);
 else await qSay(['サイちゃん「ハザードの ちず（住まいの地図メモ）は\nまだ もってない？ 気になる 場所に ピンを たてて、\nハザードマップも かさねて 見られるんだ」']);
 await qSay(['しらべる 方法は 4つ。\nでも、つかえるのは 2回まで。\n（実際の 家さがしも、時間は かぎられてるからね）']);
 const tools=[[qPick({newman:'長期修繕計画を 見せてもらう',usedman:'管理会社の 報告書を とりよせる',heiyou:'まちの 賃貸の ようすを しらべる',shacho:'税理士さんに 聞く'},'役所で しらべる（道路・法律）'),'yaku'],['ハザードマップを 見る','haz'],['夜と 休日に 行ってみる','yoru'],[qPick({heiyou:'不動産会社に 賃貸の 需要を 聞く',newman:'パンフレットの 小さな 字を 読む'},'販売図面の 備考欄を 読む'),'bikou']];
 let left=2;const used={};const F=QFIND[Q.type];
 while(left>0){const c=await qAsk(`どれで しらべる？（のこり ${left}回）`,tools.filter(t=>!used[t[1]]),'one');used[c]=1;left--;
  if(c==='yaku'||c==='bikou'){Q.found.b=1;await qSay(F[c].map(x=>QZ[x]?qZ(x):x))}
  if(c==='haz'){Q.found.c=1;await qSay(['ハザードマップを かさねて みた。',`C の ${T.unit}は、洪水で 0.5〜3mの\n浸水が 想定される 区域だった。`,qIsMan()?'しかも 1階。電気の 設備が 地下に ある マンションは、\n浸水で 停電する ことも あるんだ。':'住めない わけじゃない。\nでも 水災の 保険や、1階の つくりを 考えたいね。',qZ('hazard')])}
  if(c==='yoru')await qSay(['夜と 休日に、3つの 場所へ 行ってみた。','A は 夜も 明るくて、人どおりも ある。\nC は 街灯が すくなく、まっくら だった。','B の まわりは しんと していて、\n空き家も 目立った。',qZ('yoru')]);
 }
 const pick=await qAsk('どれに する？',['a','b','c'].map(k=>[T.lots[k][0],k]),'one');Q.lot=pick;qSave();
 const trap=qPick({chumon:'再建築不可',tateuri:'古い 擁壁',uriken:'条件が きびしすぎ',chuko:'再建築不可で 旧耐震',newman:'積立金が 段階増額',usedman:'積立金 不足',heiyou:'賃貸の 需要が ない',shacho:'豪華社宅'},'ワナ');
 if(pick==='b'){qFlash();
  if(Q.found.b){await qSay([`サイちゃん「えっ、B に するの？\n${trap}だって わかってるのに……」`]);Q.lot=await qAsk('ほんとうに B に する？',[['やっぱり やめる（A に する）','a'],['C に する','c'],['それでも B！','b']],'one')}
  else{await qSay(['安い！（または すごい！）と 思って B に きめかけた そのとき……','宅建士の なかまが かけつけた！',`宅建士「まって。B は ${trap}。\n安いのには、理由が あるんです」`]);qHP(-10);Q.lot='a';await qSay(['……A に きりかえた。'])}}
 qSave();
 if(Q.lot==='b'){qHP(-25);await qSay(['……B に した。','この せんたくは、さいごの 章で\nきみを くるしめる かもしれない。'])}
 if(Q.lot==='c')await qSay([Q.found.c?'C に きめた。浸水の 想定を 知ったうえでの えらびかた。いいね。':'C に きめた。……でも、ハザードマップは 見てないよね？',qIsMan()?'水災の 保険と、管理組合の 浸水対策を 確かめよう。':'水災の 保険と、1階の 高さを 考えよう。']);
 if(Q.lot==='a')await qSay(['A に きめた。高いけど、人気が つづく 場所だ。']);
 const sb=qSouba();
 await qSay([sb?'そうばの めがね（売却相場の目安）も もってるね。\n相場を 知っていれば B の「安すぎる」には すぐ 気づける。':'相場を 知っていれば、B の「安すぎる」には すぐ 気づける。']);if(!sb)await qOffer('souba','国の 取引データから、町名ごとの 相場の はばが わかるよ');
 await qCh3Money();
}
async function qCh3Money(){
 const T=qT(),cr=T.cost/100;
 if(qLand()){
  await qSay(['土地は もう ひとつ、しらべものが ある。','前の道に 水道管と ガス管は 来てる？\n来てないと、引き込みに 数十万〜百万円 以上。',qZ('infra'),'地盤は、買ってから 調査する ことが 多い。\n弱ければ 地盤改良で 30万〜150万円 以上。',qZ('jiban')]);
  const land=Math.round(Q.gold*(Q.lot==='a'?.42:.3)/10)*10,fee=Q.type==='uriken'?0:chukaiCalc({price:land}).total,reg=20;Q.land=land;Q.paid=Math.round(fee+reg);Q.cash-=Q.paid;qSave();
  await qSay([`土地の 価格は ${qm(land)}万円。`,fee?`仲介手数料は 法律の 上限で ${qm(fee)}万円（税込）。\n（${qm(land)}万円×3%＋6万円）×1.1 の 計算だよ。`:'売主から 直接 買う 条件つき 土地だから、\n仲介手数料は かからない。',fee?(qHave('chukai')?'てすうりょうの そろばん（仲介手数料の計算）の とおりだね。':'仲介手数料の計算ツールで、ほかの 価格でも ためせるよ。'):'',`登記などと あわせて、現金が ${qm(Q.paid)}万円 へった。`,`建物に つかえるのは、のこりの 約${qm(Q.gold-land-Q.gold*cr/(1+cr))}万円。`]);
 }else{
  const reno=Q.type==='chuko'?300:Q.type==='usedman'&&Q.lot!=='c'?150:0,price=Math.round((Q.gold-reno)/(1+cr)/10)*10;Q.land=price;Q.reno=reno;qSave();
  const viaAgent=!(Q.type==='tateuri'&&Q.lot!=='b')&&Q.type!=='newman';
  const fee=viaAgent?chukaiCalc({price}).total:0;
  await qSay([`${T.s}は、土地と 建物が セット。\nくらべるのは「総額」だよ。`,`この よさんで 買える ${T.unit}の 価格は、約${qm(price)}万円。`,reno?`（${Q.type==='chuko'?'水まわりなどの リフォーム費':'内装の リノベ費'} ${reno}万円を 先に よけた）`:'',viaAgent?`不動産会社の 仲介で 買うから、仲介手数料は\n上限で ${qm(fee)}万円（税込）。諸費用に ふくめて おくね。`:'売主から 直接 買うから、仲介手数料は かからない。\nその ぶん 諸費用が 少し 軽い。',qIsMan()?`それと 毎月、管理費と 修繕積立金で\n約${T.hold}万円。ローンと べつに ずっと つづく。`:`それと 毎月、固定資産税と 修繕の つみたてで\n約${T.hold}万円。ローンと べつに かかるよ。`]);
 }
}
/* 家族・親族の 土地（例：祖父名義の畑） */
async function qCh3Oya(){
 qScene('room',[{s:'takken',x:90,y:46,sc:3},{s:'sai',x:6,y:76,sc:2,bob:1}]);
 await qSay(['しょう3：みうちの とちの やしき','実家の となりの 畑。ここに 家を 建てる 計画だ。','宅建士「まず 登記を 見ましょう。\n土地の 持ち主は、だれに なっていますか？」','……登記簿を とりよせた。','名義は……おじいちゃん。\n10年前に 亡くなった 祖父の ままだった！']);
 await qSay(['宅建士「このままでは 建てられません。\nまず 相続登記。祖父の 相続人 全員で\nだれが この土地を つぐか、話し合いが いります」','相続人は、おばあちゃん、お父さん、それに\nお父さんの 兄弟 2人……。','しかも 相続登記は、2024年から 3年以内の 義務に なった。',qZ('meigi')]);
 const m=await qAsk('どう する？',[['親と 親せきに、正直に 相談する','talk'],['だまって 建てちゃう','silent']],'one');
 if(m==='silent'){qHP(-15);await qSay(['……だまって 進めようと したら、\n銀行に「土地の 名義が 違うので 融資 できません」と\n言われた。','結局、親せきに 頭を さげることに なった。'])}
 await qSay(['お盆に 親せきが あつまった。','おじ「あの 土地は 兄貴（お父さん）が つげば いい。\nその かわり……」','遺産分割協議が まとまり、土地は お父さんの 名義に なった！','（司法書士への 報酬と 登録免許税で 20万円。\n親が 出してくれた）']);
 const u=await qAsk('お父さんの 土地を、どう つかう？',[['ただで 借りる（使用貸借）','shiyou'],['地代を はらって 借りる','chidai'],['土地を もらう（贈与）','zoyo'],['土地を 買いとる','kau']],'one');Q.oyaUse=u;
 if(u==='shiyou')await qSay(['ただで 借りる「使用貸借」に した。','親子の あいだで 地代を はらわなければ、\n贈与税は かからない。いちばん よく ある 形だ。','ただし、お父さんが 亡くなったとき、土地は\nお父さんの 財産として 相続税の 計算に 入るよ。',qZ('shiyou')]);
 if(u==='chidai'){qHP(-5);await qSay(['地代を はらって 借りる ことに した。','……宅建士の 顔が くもった。','宅建士「親子で ふつうの 地代を はらうと、\n『借地権』の 話に なって、権利金の 贈与を\nうたがわれる ことが あるんです」','「この形に するなら、税理士さんに 必ず 相談を」',qZ('shiyou')])}
 if(u==='zoyo'){await qSay(['土地を もらう ことに した。','ふつうの 贈与だと 税金が 大きい。','「相続時精算課税」なら、2,500万円まで\n贈与の ときは 税金が かからない（あとで 相続税で 精算）。','ただ、いちど えらぶと 元には もどせない。\n兄弟との バランスも 考えよう。',qZ('zouyo')]);if(!qHave('zoyo'))await qOffer('zoyo','暦年課税と 相続時精算課税を くらべられるよ')}
 if(u==='kau'){await qSay(['お父さんから 土地を 買いとる ことに した。','宅建士「親子の 売買は、相場より 安すぎると\n差額が 贈与と みなされます。\n価格の 根拠を 残しましょう」','土地の 代金 600万円を 自己資金から はらった。',qZ('oyakobaibai')]);Q.cash-=600;Q.land=600}
 qSave();
 await qSay(['つぎに、銀行へ。','ぎんこういん「建物だけでなく、土地にも\n抵当権を つけさせて いただきます」','土地は お父さんの もの（または 共有）。\nお父さんの 承諾と、実印・印鑑証明が いる。',qZ('tanpo')]);
 await qQuiz('お父さんは 82歳。気をつけたい ことは？',[['お父さんが 元気な うちに、手続きを すませる',true],['ゆっくりで いい。いつでも できる',false]],['そのとおり。','親が 認知症に なると、土地を 貸す・担保に する\n契約が できなくなる。成年後見を つけても、\n家庭裁判所の 許可が いる 場面も ある。'],['……実は、いつでも は できないんだ。','親が 認知症に なると、契約が できなくなる。\n元気な うちが 勝負だよ。'],'ninchi',10);
 await qSay(['畑には 古い 物置小屋が あった。','解体する 前に、アスベストの 事前調査が 原則 必要。\n解体したら、1か月以内に 建物の 滅失登記。','解体費 50万円を はらった。',qZ('kaitai')]);Q.cash-=50;
 const nis=Q.nise?'yes':await qAsk('サイちゃん「親と いっしょに 住む 二世帯住宅に する？」',[['二世帯に する','yes'],['となりに 別の 家を 建てる','no']],'one');Q.nisetai=nis;
 await qSay([nis==='yes'?'二世帯住宅に した。':'となりに 自分たちの 家を 建てる ことに した。','親と 同居していた 子が 自宅の 土地を 相続すると、\n「小規模宅地等の特例」で 評価が 最大80%\n下がる ことが ある。',nis==='yes'?'二世帯なら この 特例を つかえる 可能性が 高い。\n（登記の しかたで かわるので、税理士に 確認を）':'別の 家だと 条件は きびしく なる。\nどちらが いいかは、相続全体で 考えよう。',qZ('nisetai')]);
 await qSay(['それと……兄弟には 話した？','お兄さん「親の 土地に 家を 建てるなら、\n相続のとき、その ぶん ちゃんと 考えて くれよ」','親の 土地を つかう ことは、将来の 相続の\n「前もらい」の ように 見られる ことも ある。','相続の準備チェックシート（遺す方へ）を、\n親と いっしょに ひらいておこう。',qHave('souzoku')?'（のこす人の まきもの、もう もってるね。さすが）':'']);
 if(!qHave('souzoku'))await qOffer('souzoku','親が 元気な うちに 話しておく ことが 12問で わかるよ');
 if(qHave('souzokuzei')||qTool('souzokuzei'))await qSay(['相続税の チェックも してあるね。土地を つかう 形で、\n将来の 相続税が かわるから、もう一度 見てみて。']);
 await qSay(['前の道に 水道管は 来てる？\n畑だった 土地は、引き込みが いる ことが 多い。',qZ('infra'),'地盤も 畑だと やわらかい ことが ある。',qZ('jiban')]);
 Q.lot='a';Q.paid=0;qSave();
 await qSay([`土地代が かからない ぶん、建物に つかえるのは\n約${qm(Q.gold-(Q.land||0)-Q.gold*.06)}万円。`,'……と 思ったら、登記・解体・引き込みで\nけっこう お金が 出ていったね。','「土地代 ゼロ」でも「費用 ゼロ」では ないんだ。']);
}

/* ---- 4章 買い方ごとの 本番 */
async function qCh4(){
 const t=Q.type;
 if(t==='chumon'||t==='oya')return qCh4HM();
 if(t==='uriken')return qCh4Uriken();
 if(t==='tateuri')return qCh4Tateuri();
 if(t==='chuko')return qCh4Chuko();
 if(t==='newman')return qCh4NewMan();
 if(t==='usedman')return qCh4UsedMan();
 if(t==='heiyou')return qCh4Heiyou();
 if(t==='shacho')return qCh4Shacho();
}
/* ---- 家づくりSNSと 紹介制度（注文住宅） */
async function qSNS(){
 qScene('room',[{s:'hero',x:30,y:84,sc:3},{s:'partner',x:58,y:84,sc:3}]);
 await qSay(['その夜。パートナーが スマホを 見せてきた。','パートナー「この 家インフルエンサーさん、\nフォロワー 10万人！ この会社で 建てたんだって」','「#〇〇の家」の 投稿には、ルームツアーと\n「坪単価 55万円で 建てました！」の 文字。','しかも「わたしの 紹介コードで 50万円 おトク！」']);
 const s1=await qAsk('紹介コード、いつ つかう？',[['まず 展示場で 見て、気に入ったら つかう','after'],['展示場に 行く 前に、紹介の 登録を すませる','before'],['つかわない','none']],'one');
 if(s1==='after'){qHP(-5);await qSay(['展示場で 名前を 書いて、アンケートに 答えた。','あとで 紹介コードを 出すと……\n「すでに ご来場 いただいて いるので、対象外です」','紹介制度は、はじめて 会社に 連絡する\n「前」に 登録が 必要な ことが 多いんだ。',qZ('shoukai')])}
 else if(s1==='before'){await qSay(['先に 紹介の 登録を すませた。','サイちゃん「えらい。紹介は、はじめて 会社に\n連絡する 前に 登録しないと、対象外に なりやすい」','「特典の 中身と 条件も、書面で もらっておこう」',qZ('shoukai')])}
 else await qSay(['サイちゃん「つかわなくても いい。でも 知っておいて。\n紹介制度は、はじめて 連絡する 前に 登録しないと\n対象外に なることが 多いんだ」',qZ('shoukai')]);
 await qSay(['サイちゃん「ここで、不動産屋の 小ネタを ひとつ」','「紹介の 特典や 謝礼は、住宅会社が 出す\n集客の 費用の ひとつ。悪い ことじゃない けど、\nその 人には 紹介する 理由が ある、と 知っておこう」']);
 await qQuiz('インフルエンサーの「坪単価 55万円で 建てました！」\nこれを どう 読む？',[['うちも 55万円で 建てられる',false],['建てた 時期・地域・面積・ふくむ 範囲で かわる。参考ていど',true]],['そのとおり！','建築費は ここ数年で 大きく 上がった。\n数年前の 投稿の 金額は、いまは まず むり。','小さい 家ほど 坪単価は 高く なるし、\n外構や 付帯工事が 入って いない ことも 多い。'],['あぶない！','建築費は ここ数年で 大きく 上がった。\n数年前の 投稿の 金額は、いまは まず むり。','小さい 家ほど 坪単価は 高く なるし、\n外構や 付帯工事が 入って いない ことも 多い。'],'',5);
 await qSay(['サイちゃん「もうひとつ。会社から お金や 家の 値引きを\nもらって 紹介している 投稿は「広告」だ」','「2023年10月からは、広告なのに 広告と わからない\n投稿（ステマ）は 法律違反。処分されるのは 依頼した 会社」','「#PR や『広告』の 表示を 見て、\n話を 半分くらいに 聞く くせを つけよう」','「後悔ポイント まとめも 参考には なる。\nでも その 家族の 正解が、きみの 正解とは かぎらない」',qZ('stema')]);
 qScene('office',[{s:'takken',x:20,y:52,sc:3},{s:'sai',x:4,y:110,sc:1}]);
}
/* ---- 間取りの まちがいさがし（注文住宅）。7つの うち 3つを しらべる */
const QMADORI=[
 ['南の 大きな 窓（となりの 家の 窓と 向かいあう）','mado',['となりの 窓と 向かいあうと、カーテンを 一日中 開けられない。','しかも 境界から 1m未満で となりを 見通せる 窓には、\n目隠しを つける 決まりが ある（民法）。','建物も、境界から 50cm 以上 はなすのが 原則。\nとなりの 窓の 位置は、図面じゃなく 現地で 見よう。']],
 ['リビング階段と 大きな 吹き抜け','fukinuke',['開放感は ばつぐん。でも 冷暖房・テレビの 音・\n料理の においが 家じゅうに 広がる。','家の 断熱性能と エアコンの 計画しだいで、\n快適にも 寒い 家にも なる。','「冬の 足もとの 温度は どうなりますか」と 聞いてみよう。']],
 ['コンセントは 各部屋 2こずつ','konsento',['家具を 置いたら、コンセントが ベッドの うら……\nあるある だ。','家具の 配置を 図面に 描いてから、高さと 位置を 決める。','掃除機・スマホの 充電・玄関・屋外・\nロボット掃除機の 基地も わすれずに。']],
 ['収納は 2階の 大きな ウォークインクローゼット 1か所','shuunou',['量は 十分。でも 掃除機や 日用品は 1階で 使う。','1か所に まとめると、遠くて 結局 出しっぱなしに なる。','収納は 量より「使う 場所の 近く」。\n玄関・キッチン・洗面所に 少しずつ。']],
 ['洗濯機は 1階、物干しは 2階の ベランダ','dousen',['ぬれた 洗濯物を もって、毎日 階段を 往復……。','洗う→干す→しまう を 近くに まとめると、\n家事が ぐっと ラクに なる。','共働きなら、室内干しの 場所や\n衣類乾燥機の 置き場も 考えておこう。']],
 ['子ども部屋 6畳×2（最初から 壁で 区切る）','kodomo',['いまは 子どもが 小さくて、どうせ 一緒に 寝る。','小さいうちは 広い 1部屋、大きく なったら\n仕切れる つくり（ドアと 照明を 2つずつ）にする 手も ある。','巣立った あとの 使い道も、少しだけ 考えておこう。']],
 ['エアコンの 室外機と 給湯器は、となりの 家の 寝室の 前','shitsugaiki',['夜中の 給湯器や 室外機の 音は、意外と ひびく。','となりの 寝室の 前だと、音や 排気で\nご近所トラブルの もとに なる。','配置図で、となりの 窓の 位置と\n見くらべて おこう。']]
];
async function qMadori(){
 qScene('madori',[{s:'sai',x:4,y:112,sc:1,bob:1}]);
 await qSay(['1回目の 間取りプランが できた！','えいぎょう「人気の ポイントを ぜんぶ 入れました！」','サイちゃん「ふっふっふ。不動産屋は、間取り図を\nたくさん 見てきたんだ。あやしい ところが あるぞ」','この 間取りで 気になる ところを、3つ しらべよう。']);
 const done={};
 for(let k=0;k<3;k++){const c=await qAsk(`どこを しらべる？（のこり ${3-k}つ）`,QMADORI.filter(m=>!done[m[1]]).map(m=>[m[0],m[1]]),'one');done[c]=1;const m=QMADORI.find(x=>x[1]===c);await qSay([...m[2],qZ(c)])}
 const rest=QMADORI.filter(m=>!done[m[1]]).map(m=>'・'+m[0].replace(/（.*）/,''));
 await qSay(['サイちゃん「ほかにも、こんな ところが 気に なったね」',rest.slice(0,2).join('\n'),rest.slice(2).join('\n'),'「もう1周 遊ぶと、ほかの ところも 見ぬけるよ」','「それから、図面に 家具を 描きこむと、\n広さの 感覚が つかめる。6畳でも、ベッドと 机で ほぼ うまる」','「間取りは、建築確認の 申請の 前に 固める。\nあとから 変えると、費用も 工期も ふえるんだ」']);
}

/* ---- 二世帯住宅（親の土地ルートで 二世帯に したとき） */
async function qNisetai(){
 qScene('room',[{s:'hero',x:24,y:84,sc:3},{s:'partner',x:52,y:84,sc:3},{s:'kid',x:84,y:98,sc:2}]);
 await qSay(['二世帯の 打ち合わせ。お父さんと お母さんも いっしょだ。','えいぎょう「二世帯住宅には、大きく 3つの 形が あります」']);
 const ty=await qAsk('どの 形に する？',[['完全同居（玄関・キッチン・おふろ ぜんぶ いっしょ）','dou'],['一部共用（玄関は いっしょ、キッチンは べつ など）','bu'],['完全分離（玄関から べつ。となりあう 2つの 家）','bun']],'one');Q.niseType=ty;
 await qSay([...{dou:['いちばん 建築費が おさえられて、広く 使える。','でも 生活の リズム、来客、家事の やりかたの ちがいで\nぶつかりやすい。おふろの 時間、冷蔵庫の 中身、\n孫への おやつ……小さな ことが つもる。'],
  bu:['バランス型。でも「どこを 分けて、どこを 共用に するか」で\n満足度が 大きく かわる。','とくに キッチンと おふろ。\n共用に するなら、使いかたの ルールを 先に 決めよう。'],
  bun:['プライバシーは ばっちり。でも キッチン・おふろ・\nトイレが 2つずつ。建築費は 数百万円 上がる。','そのかわり、将来 親の 側を 貸したり、\n売りやすく したり できる 強みが ある。']}[ty],qZ('nise_type')]);
 const mb=await qAsk('お父さん「建築費、うちからも 800万円 出すよ」\n建物の 名義（登記）は どうする？',[['ローンを 組む きみの 単独名義','tan'],['出した お金の 割合で、親子の 共有に','kyou']],'one');
 if(mb==='tan'){qHP(-12);await qSay(['……あとで 税理士さんに 言われた。','「お父さんが 800万円 出したのに、名義が\nお子さんだけ だと、贈与と みなされる ことが あります」','（住宅資金の 贈与の 非課税を つかう 手も あるけど、\n条件と 翌年の 申告が 必要。先に 相談しよう）','（HPが 12 へった）',qZ('mochibun')])}
 else await qSay(['せいかい！ お金を 出した 割合と、\n登記の 持分を そろえるのが 基本だ。','ずれると、その 差が 贈与に なる ことが ある。',qZ('mochibun')]);
 if(ty==='bun')await qQuiz('えいぎょう「完全分離なので、登記も 2つに 分ける\n『区分登記』に しますか？」 これって……',[['分けた ほうが 相続で 有利',false],['分けると、相続税の 特例が 親の 部分だけに なる ことが ある',true]],['するどい！','建物を 区分登記に すると、親と「同居」していない\n扱いに なり、小規模宅地等の特例が\n親の 住む 部分だけに なる ことが ある。','登記の しかたは、税理士と 相談してから 決めよう。'],['じつは 逆の ことも……','建物を 区分登記に すると、親と「同居」していない\n扱いに なり、小規模宅地等の特例が\n親の 住む 部分だけに なる ことが ある。','登記の しかたは、税理士と 相談してから 決めよう。'],'kubun',10);
 else await qSay(['サイちゃん「不動産屋の 小ネタ。玄関から 分けた 二世帯で\n建物の 登記まで 2つに 分ける（区分登記）と、\n小規模宅地等の特例が 親の 部分だけに なる ことが ある」','「二世帯の 登記は、建てる 前に 税理士に 相談だ」',qZ('kubun')]);
 const ln=await qAsk('ローンは どう 組む？',[['きみ ひとりで 組む','solo'],['親子リレーローン（親が 返しはじめ、子が 引きつぐ）','relay'],['親子ペアローン（親子で それぞれ 組む）','pair']],'one');Q.niseLoan=ln;
 await qSay([...{solo:['きみの 収入だけで 審査する。シンプルだけど、\n借りられる 額は 小さめ。','親が 出す お金と 合わせて 計画しよう。'],
  relay:['親の 年齢だけだと 返済期間が 短く なるけど、\n子が 引きつぐ 前提で 長く 組める。','そのぶん、最後に 返すのは きみ。\n自分の 老後の 計画にも 入れておこう。'],
  pair:['親子 それぞれが ローンを 組む。','親の 定年後の 返済と、親が 亡くなった あとの\n持分の 相続まで、考えておく ことに なる。']}[ln],qZ('relay')]);
 const hy=await qAsk('光熱費や 食費は どう 分ける？',[['そのとき そのとき 話す','later'],['メーターを 分けるか、分担の ルールを 先に 決める','rule']],'one');
 if(hy==='later'){qHP(-8);await qSay(['……3年後。電気代と 食費の 分担で、ぎくしゃく。','お金の 話は、住んでから だと 言いにくい。\n建てる 前に 決めて、メーターを 分ける 手も ある。','（HPが 8 へった）',qZ('nise_hiyou')])}
 else await qSay(['先に 決めた。メーターも 分けたので、\n毎月の 精算で もめない。','修繕の 費用の 分担も、ついでに 決めておこう。',qZ('nise_hiyou')]);
 await qSay(['サイちゃん「さいごに、いちばん 大事な 話」','「二世帯を 建てると、親の 土地と 家は\nたぶん きみが 継ぐ ことに なる」','「でも きみに 兄弟が いたら？ 遺産の ほとんどが\nこの 土地と 家なら、ほかの 兄弟の 取り分が ない」','「家を 継ぐ 人が ほかの 兄弟に お金を はらう\n（代償金）ことも ある。親が 元気な うちに、\n家族みんなで 話して おこう。遺言も 選択肢だ」',qZ('daishou')]);
 qScene('office',[{s:'takken',x:20,y:52,sc:3},{s:'sai',x:4,y:110,sc:1}]);
}

async function qCh4HM(){
 const T=qT();qScene('office',[{s:'takken',x:20,y:52,sc:3},{s:'sai',x:4,y:110,sc:1}]);
 await qSay([`しょう4：${T.c4}`,'住宅展示場に やってきた。\nのぼりが はためいている。','サイちゃん「まずは、どんな 会社に たのむか だ」']);
 const hm=await qAsk('どこに 相談する？',[['大手ハウスメーカー','big'],['地元の 工務店','local'],['ローコスト住宅の 会社','low'],['設計事務所（建築家）','arch']],'one');Q.hm=hm;
 await qSay([{big:'大手は、性能・保証・会社の あんしん感が つよい。\nそのぶん 価格は 高め。広告や 展示場の 費用も 入っている。',local:'地元の 工務店は、自由が きいて、価格も 手ごろな ことが 多い。\nでも 会社に よって 実力の 差が 大きい。\n建てた 家を 見せてもらおう。',low:'ローコストは、間取りや 仕様を しぼって 安くしている。\n「標準」で どこまで 入るかが 勝負だ。',arch:'設計事務所は、設計と 工事が 別。\n建築家が きみの 側に 立って 工事を チェックしてくれる。\nそのぶん 設計料が かかる。'}[hm],qZ('hmtype')]);
 await qSNS();
 const bld=Math.max(800,Math.round((Q.gold-(Q.land||0)-Q.gold*T.cost/(100+T.cost))/10)*10);Q.bld=bld;qSave();
 await qQuiz('A社「坪単価 60万円！」 B社「坪単価 75万円」\nどっちが 安い？',[['A社',false],['B社',false],['同じ 条件の 総額で くらべないと わからない',true]],['せいかい！','坪単価に ふくまれる 範囲は 会社ごとに ばらばら。\n延床面積で 割るか、ベランダや 玄関ポーチも 入れた\n「施工面積」で 割るかでも ちがうんだ。'],['ざんねん。こたえは「わからない」。','坪単価に ふくまれる 範囲や、割る 面積は\n会社ごとに ちがう。総額で くらべよう。'],'tsubo',8);
 await qQuiz('モデルハウスの キッチン、すてき！ これって……',[['この 会社の 家は ぜんぶ この 仕様',false],['ほとんどが オプション。標準仕様を 見せてもらう',true]],['そう。モデルハウスは オプション山盛りの 見本。','天井の 高さも、広さも、ふつうの 家とは ちがう。\n「標準仕様の 家」を 見せてもらおう。'],['……じつは モデルハウスは オプション山盛り。','標準仕様の 家を 見せてもらおう。'],'model',6);
 const mk=await qAsk('えいぎょう「プランを つくるので、申込金 10万円 お願いします」',[['はらう','pay'],['返金の 条件を 書面で もらってから','check']],'one');
 if(mk==='pay'){qHP(-5);Q.cash-=10;await qSay(['……ほかの 会社に 決めたら、\n「申込金は 返金できません」と 言われた。','10万円、パー。',qZ('moushikomi')])}else await qSay(['「契約に 進まなければ 全額 返金」と 書面で もらった。\nこれで あんしんして 比べられる。',qZ('moushikomi')]);
 const X=Math.round(bld*.92/10)*10,Y=Math.round(bld*.8/10)*10;
 await qSay([`建物に つかえるのは 約${qm(bld)}万円。\n2社から 見積もりが とどいた。`,`X社「本体工事 一式 ${qm(X)}万円」\nY社「本体工事 ${qm(Y)}万円＋別途工事 いろいろ」`,'サイちゃん「X社の ほうが 高いけど、ぜんぶ 入り……？\n『一式』って、なにが 入ってるんだろう」']);
 const items=[['地盤改良','jiban',100],['外構（駐車場・フェンス）','gaikou',180],['給排水の 引き込み','kyuhai',80],['照明・カーテン','shoumei',50],['キッチン','kit',0],['屋根','yane',0]];
 await qSay(['X社の「一式」に ふくまれて いないかも しれない ものを、\nぜんぶ えらぼう。（えらんだら「おわり」）']);
 const pickd={};while(true){const c=await qAsk('えらんだもの：'+(Object.keys(pickd).map(k=>items.find(i=>i[1]===k)[0]).join('・')||'なし'),[...items.filter(i=>!pickd[i[1]]).map(i=>[i[0],i[1]]),['おわり','end']]);if(c==='end')break;pickd[c]=1}
 let hit=0,miss=0,wrong=0,add=0;Q.est={};items.forEach(([l,k,v])=>{if(v>0){if(pickd[k]){hit++;add+=v}else{miss++;Q.est[k]=v}}else if(pickd[k])wrong++});qSave();
 await qSay([`見ぬいた 別途工事：${hit}/4`,hit===4?'かんぺき！ 宅建士「付帯工事は、本体の 2〜3割 かかることも 多いんです」':`見のがした ものが ${miss}つ ある……。\nこれは あとで ひびくよ。`,wrong?'キッチンや 屋根は、ふつう 本体工事に 入っているよ。':'','X社に「一式」の 中身と「別途」の 金額を\n書面で 出してもらった。これが 正解。',qZ('isshiki'),qZ('futai')]);
 const ks=await qAsk('えいぎょう「今月が 決算なんです！ 今月中の 契約なら\n200万円 値引き します！」',[['今月中に 契約する！','now'],['値引き前の 見積もりの 中身を 確かめてから','check']],'one');
 if(ks==='now'){qHP(-10);Q.cash-=80;await qSay(['急いで 契約した。','……でも、間取りが 決まりきって いなかったので、\n契約後の 変更が つぎつぎ 発生。','変更の 追加費用で 80万円……。\n値引きぶん、けっこう 取り返された。',qZ('kessan')])}
 else await qSay(['見積もりを 確かめたら、値引き前の 金額が\nもともと 高めに なっていた ところが あった。','間取りを 固めてから、値引きも 交渉して 契約した。','決算の 値引きは 本当に ある ことも。\nでも、急がされた 契約は あとで 高くつきがち。',qZ('kessan')]);
 qScene('office',[{s:'sales',x:20,y:52,sc:3},{s:'sai',x:4,y:110,sc:1}]);
 await qSay(['ショールームの おねえさん「床暖房！ 食洗機！\nタッチレス水栓！ どれも 人気ですよ〜」','オプションの ゆうわくが はじまった！']);
 const OP=[['床暖房','60'],['大きい 食洗機','25'],['タッチレス水栓','8'],['全室 ダウンライト','30'],['屋上 テラス','150']];let op=0;
 for(const [l,v] of OP){const c=await qAsk(`「${l}」（＋${v}万円）つける？`,[['つける！','y'],['いらない','n']],'one');if(c==='y')op+=+v}
 Q.opt=op;const opm=qPMT(op,Q.rate,35);if(op){Q.loan+=op;Q.monthly=Math.round((Q.monthly+opm)*10)/10}qSave();qHud();
 if(op)await qSay([`オプションの ${op}万円は、借入に のせた。\n毎月の 返済が 約${opm.toFixed(1)}万円 ふえた。`]);
 if(op>=150){qHP(-12);await qSay([`オプションで ＋${op}万円……！`,'サイちゃん「1こ 数十万円でも、つみかさなると\n車が 1台 買える。しかも ローンで 35年 払う」'])}
 else await qSay([`オプションは ＋${op}万円。おさえたね！`]);
 await qSay(['（オプションは、毎日 つかう ものだけに。\n後から つけられる ものは 後で いい）',qZ('option')]);
 await qMadori();
 if(Q.type==='oya'&&Q.nisetai==='yes')await qNisetai();
 const kr=await qAsk('打ち合わせは 全部で 15回。決めた ことは どう 残す？',[['毎回、議事録を もらって サインする','doc'],['担当さんを 信じて 口約束','oral']],'one');Q.kiroku=kr;
 qFlash();await qSay(['……着工の 直前。','担当さん「じつは 退職する ことに なりまして……。\n後任に 引きつぎます！」',kr==='doc'?'議事録が あったので、後任の 人とも\n話が ぴったり 通じた。こまらなかった！':'「その 約束は 聞いていません」\n口約束の コンセントや 棚が、図面に 入っていなかった……']);if(kr!=='doc')qHP(-12);await qSay([qZ('kiroku')]);
 await qSay(['サイちゃん「つぎは、お金を はらう タイミング」','注文住宅は、契約・着工・上棟・引き渡しの\n数回に わけて はらうことが 多い。','でも 住宅ローンは、ふつう 家が\n完成してから 出るんだ。',qZ('shiharai')]);
 const ts=await qAsk('完成前の 支払いは、どう する？',[['つなぎ融資・分割実行の ローンを つかう','tsunagi'],['自己資金で はらう','self'],['なにも しない','none']],'one');Q.tsunagi=ts;
 if(ts==='none'){qHP(-15);await qSay(['……着工金の 請求書が とどいた！ はらえない！','宅建士「先に 金融機関と 相談しておかないと」','あわてて つなぎ融資を くんだ。']);Q.tsunagi='tsunagi'}
 if(Q.tsunagi==='tsunagi'){Q.cash-=30;await qSay(['つなぎ融資の 利息と 手数料で、現金が 30万円 へった。',qZ('tsunagi')])}
 else await qSay(['自己資金で はらう。利息は かからないけど、\n手元の お金が 一時的に へる。',qZ('tsunagi')]);
 qFlash();await qSay(['地盤調査の 結果が でた。','「柱状改良が 必要です。約100万円」',Q.est.jiban!==undefined?'見積もりに 入れて なかった……！ 現金で はらう ことに。':'はじめから 予算に 入れて あった。セーフ！']);
 await qQuiz('この 家、住宅ローン控除は 使える？',[['新築なら かならず 使える',false],['省エネ基準に 適合している ことの 証明が 要る',true]],['そのとおり！','2024年以降に 建築確認を 受けた 新築は、\n省エネ基準に 適合しないと 控除の 対象外。','証明書（BELSなど）を だれが いつ 出すか、\n契約前に 住宅会社に 確かめよう。'],['じつは……','2024年以降に 建築確認を 受けた 新築は、\n省エネ基準に 適合しないと 控除の 対象外に なった。','いまの 注文住宅は 適合が ふつうだけど、\n証明書を 出してもらえるか 確かめよう。'],'shoene',6);
 await qQuiz('えいぎょう「うちは 30年保証です！」 これって……',[['なにも しなくても 30年 守られる',false],['10年ごとの 点検や 有償の 補修が 条件の ことが 多い',true]],['そのとおり。','法律で 決まっているのは 構造と 雨もりの 10年。\nそれより 長い 保証は、会社の 有償メンテナンスを\n受けることが 延長の 条件に なっていることが 多いんだ。'],['ざんねん。','長期保証は、有償の 点検・補修が 条件の ことが 多い。\n30年・60年の メンテ費用も 出してもらって 比べよう。'],'hoshou30',8);
 qSave();
}
async function qCh4Uriken(){
 qScene('office',[{s:'sales',x:20,y:52,sc:3},{s:'sai',x:4,y:110,sc:1}]);
 await qSay(['しょう4：3か月の しれん','土地の 契約を した。ここから 時計が 動きだす。','えいぎょう「建築条件つき なので、3か月以内に\nうちと 工事の 契約を お願いします」','サイちゃん「売建の キモは、この 3か月。\n間取りを 決めきれるか、勝負だよ」',qZ('uriken')]);
 await qQuiz('もし 3か月で 間取りが まとまらなかったら？',[['土地の 契約は そのまま。違約金を はらう',false],['工事の 契約が 成立しなければ、土地の 契約は 白紙。手付も 返る（が 原則）',true]],['せいかい。','建築条件つき 土地は、工事の 契約が 成り立たなければ\n土地の 契約も 白紙に もどすのが 原則。\n契約書の「停止条件」「解除条件」の 書きかたを 確かめよう。'],['ちがうよ。','原則は 白紙で、手付も 返る。\nただし 契約書の 書きかたしだい。必ず 確かめて。'],'uriken',8);
 const c=await qAsk('えいぎょう「標準プランなら すぐ 決まりますよ」',[['標準プランで 決める','std'],['家族の 要望を 3か月で つめきる','custom']],'one');
 if(c==='custom')await qSay(['毎週 打ち合わせ。家族会議も 毎晩。','1章で 決めた「ぜったい」が、ここで 役に立った！',Q.over?'……でも「ぜったい」が 多すぎて、なかなか まとまらない。\nなんとか ぎりぎりで 間に合った。':'']);else await qSay(['標準プランで 決めた。早い！ でも 自由は 少ない。','売建は、建売と 注文住宅の あいだ。\n「どこまで 変えられるか」を 先に 聞こう。']);
 if(Q.over&&c==='custom')qHP(-10);
 const items=[['地盤改良','jiban',100],['外構','gaikou',150],['給排水の 引き込み','kyuhai',60]];Q.est={};
 const f=await qAsk('見積もりの「標準価格」に、外構や 地盤改良は 入ってる？',[['確かめる','chk'],['入ってるでしょ','skip']],'one');
 if(f==='chk')await qSay(['「外構・地盤改良・給排水は 別途」と わかった。\n予算に 入れておいた。',qZ('isshiki'),qZ('futai')]);else{items.forEach(i=>Q.est[i[1]]=i[2]);await qSay(['……確かめなかった。',qZ('isshiki')])}
 Q.opt=0;await qSay([qZ('option')]);qSave();
}
async function qCh4Tateuri(){
 qScene('field',[{s:'house',x:50,y:44,sc:3},{s:'sai',x:4,y:100,sc:2,bob:1}]);
 await qSay(['しょう4：かんせいぶっけんの まち','完成した 建売の 内覧の 日。','キッチンは ピカピカ、照明は おしゃれ。','サイちゃん「キッチンの 色は、あとで 変えられる。\n変えられない ものを 見よう」']);
 const C=[['となりの 窓との 位置','mado',1],['日当たり（何時に 日が 入るか）','hi',1],['境界の しるし（境界標）','kyokai',1],['キッチンの 扉の 色','iro',0],['外構は どこまで ついているか','gaikou',1],['モデルの 家具の センス','kagu',0]];
 await qSay(['チェックする ところを えらぼう。（えらんだら「おわり」）']);
 const pk={};while(true){const c=await qAsk('えらんだもの：'+(Object.keys(pk).map(k=>C.find(x=>x[1]===k)[0]).join('・')||'なし'),[...C.filter(x=>!pk[x[1]]).map(x=>[x[0],x[1]]),['おわり','end']]);if(c==='end')break;pk[c]=1}
 const good=C.filter(x=>x[2]&&pk[x[1]]).length,bad=C.filter(x=>!x[2]&&pk[x[1]]).length;
 await qSay([`変えられない ところの チェック：${good}/4`,pk.mado?'となりの 窓と まどが むかいあわせ……気づけた！':'住んでから、となりの 窓が まる見えと 気づいた……',pk.gaikou?'外構は 駐車場の コンクリートまで。\nフェンスと 植栽は 別だと わかった。':'あとで「フェンスは 別料金です」と 言われた……',bad?'扉の 色や 家具は、あとから どうにでも なるよ。':'',qZ('naiken')]);
 if(good<3)qHP(-10);
 await qSay(['となりの 区画は、まだ 工事中。','えいぎょう「こちらは 完成前ですが、\n図面で 先に 決めて いただけます！」','未完成の 建売は、図面と 仕様書が すべて。\n完成後の 立ち会いで、図面どおりか 確かめよう。',qZ('aota'),'（完成して 半年 以上 売れていない 建売は、\n値引きの 相談に のって くれる ことも あるよ）']);
 await qSay(['宅建士「売主が 不動産会社なので、\n契約不適合責任の 通知期間は 2年以上が ふつう。\n新築なので 柱や 基礎、雨もりは 10年です」',qZ('futekigo')]);
 await qSay(['帰りぎわ、となりの 区画の 看板が 目に入った。','「完成済み・すぐ 入居 OK！ 大幅 価格改定！」','サイちゃん「お、不動産屋の 小ネタ タイムだ」']);
 await qQuiz('完成して しばらく たった 建売。\n売主が 値下げを いそぐ 理由として、よく ある のは？',[['完成から 1年を こえると、広告で「新築」と うたえなく なるから',true],['人気が ないと 法律で 値下げが 決まって いるから',false]],['そのとおり！','広告で「新築」と うたえるのは、完成から 1年未満で\nまだ だれも 住んで いない 家。','1年を こえると、品確法の「新築住宅」の\n10年の 責任の 対象かも 変わる。値下げの 理由と\nあわせて 確かめよう。'],['じつは……','広告で「新築」と うたえるのは、完成から 1年未満で\nまだ だれも 住んで いない 家。','1年を こえそうな 物件は、売主が 値下げしやすい。\nでも 品確法の 10年の 責任の 対象かも 確かめよう。'],'urenokori',5);
 const tf=await qAsk('チラシに「仲介手数料 無料！」の 文字。どう 読む？',[['おトク！ 何も 気に しない','a'],['売主から 報酬を もらう 仲介だな、と 知っておく','b']],'one');
 await qSay([tf==='b'?'さすが。':'ちょっと 待って。','仲介会社は、売主か 買主の どちらかから\n報酬を もらえば 商売に なる。','売主から もらうなら、買主は 無料に できる。\nそのぶん 売主の 側に 立ちやすい ことも ある。','「値引きの 交渉は してくれる？」と\n聞いてみると、立ち位置が わかるよ。',qZ('tesuryo0')]);

}
async function qCh4Chuko(){
 qScene('battle',[{s:'shady',x:94,y:24,sc:3},{s:'hero',x:26,y:82,sc:4}]);
 await qSay(['しょう4：ちゅうこの ラビリンス','中古の ダンジョンは 5かい だて。\nひとつずつ 進もう。']);
 await qSay(['B1：ものがたりの へや','売主から「物件状況報告書」と「告知書」を もらった。']);
 await qQuiz('告知書に「5年前、前の 住人が 室内で 自然死」……\nこれは 告知が 必要な こと？',[['自然死は、原則として 告知しなくても よい',true],['人が 亡くなった ことは、すべて 告知が 必要',false]],['せいかい。','国の ガイドラインでは、売買でも 自然死や\n日常の 事故は 原則 告知不要。\nただし 発見が おくれて 特殊清掃が 必要だった ときなどは別。','気になるなら、きみから 聞いて いいんだよ。'],['じつは、自然死は 原則 告知不要なんだ。','事件・自殺など、買う人の 判断に 大きく ひびく\nことは、時期に かかわらず 告知が 原則。'],'kokuchi',6);
 await qSay(['B2：かたむきの へや','ビー玉を 床に おいたら……ころころ ころがった！']);
 const ins=await qAsk('どうする？',[['建物の 調査（インスペクション）を たのむ（5〜10万円）','ins'],['見た目で 決める','eye']],'one');
 if(ins==='ins'){Q.cash-=7;await qSay(['調査の 結果、床の 傾きは 4/1000。','3/1000 未満なら 構造の 問題の 可能性は 低く、\n6/1000 以上なら 高い という 目安が ある。','この 家は 中くらい。床下に シロアリの あと、\n屋根に 雨もりの あとも 見つかった。','修理費を 見こんで 価格を 相談できた！\n調査費の 何倍も トクした。',qZ('katamuki')])}
 else{qHP(-15);await qSay(['……住んで 3か月、雨もりが した。','売主は 個人。「通知期間は 引き渡しから 3か月」。\nぎりぎり……！','宅建士「個人が 売主の 中古は、責任の 期間が 短いか、\n責任を おわない 条件も 多いんです」',qZ('katamuki')])}
 await qSay(['B3：さかいめの へや','となりの 家の 屋根の はしが、\nこちらの 敷地に 10cm 出ている……！']);
 await qQuiz('どうする？',[['気に しない。むかしから だし',false],['売主と となりで 確認して、書面（覚書）に のこして もらう',true]],['そのとおり。','越境は、売る ときや 建て替えの ときに もめる 原因。\n境界標が あるかも 確かめよう。'],['……あとで もめる もとだよ。','越境は 書面で 確認しておくのが 鉄則。'],'ekkyou',8);
 await qSay(['B4：しょるいの へや']);
 await qQuiz('建てた ときの「検査済証」が ない……。どう なる？',[['とくに こまらない',false],['増築が むずかしく、ローンや 売却で 苦労する ことが ある',true]],['せいかい。','検査済証は、建てたとき 完了検査に 合格した 証明。\nない 家は、違反が ないか 調べる 手間が かかる。'],['ちがうよ。','検査済証が ないと、増築や ローンで 苦労することがある。'],'kensazumi',8);
 await qSay([Q.lot==='b'?'しかも この 家は 1978年 建築。旧耐震だ。':'この 家は 新耐震（1982年以降）の 建物だ。','中古の 住宅ローン控除は、1982年以降に 建てた 家なら 対象。\nそれより 前なら、耐震基準適合証明などが いる。',qZ('taishin')]);
 const kh=await qAsk('既存住宅売買瑕疵保険に 入る？（検査と 保険料で 10万円前後）',[['入る','yes'],['入らない','no']],'one');
 if(kh==='yes'){Q.cash-=10;await qSay(['保険に 入った。引き渡し後に 構造や 雨もりの\n不具合が 見つかっても、保険で 補修できる。',qZ('kashiho')])}else await qSay(['入らなかった。','（個人が 売主の 中古は、売主の 責任が 短い ぶん、\nこの 保険が たよりに なるんだ）',qZ('kashiho')]);
 await qSay(['B5：うりぬしの へや','もう 1軒、気になる 家が あった。','不動産会社が 買いとって リフォームした「買取再販」。','売主が 業者なので、契約不適合責任は\n引き渡しから 2年以上が 原則。\n個人の 売主より 守られる。値段は 少し 高め。',qZ('kaitori')]);
 await qSay([`リフォームの 見積もりは ${Q.reno||300}万円。\n給排水の 配管の 交換も 入れておいた。`,'購入と リフォームを まとめて 借りられる\n一体型の ローンも あるよ。']);
 const ck=qCnt('sainomado-chuko-v1');if(ck)await qSay([`ちゅうこの しらべがき（中古住宅チェックシート）、\n${ck}こ チェック ずみだね。のこりも 内見で 確かめよう。`]);else await qOffer('chuko','道路・耐震・雨もり・設備まで、内見で 見る ところを まとめてあるよ');
 await qSay(['内見の さいご。売主さんが 住みながら 売っている 家だ。','売主「物置の 荷物と 庭の 植木鉢、\nよかったら 使って ください！」']);
 const zc=await qAsk('どう する？',[['ありがたく そのまま もらう（口約束）','a'],['「撤去して 引き渡す」か「残す もの」を 契約書に 書く','b']],'one');
 if(zc==='a'){qHP(-6);await qSay(['……引き渡しの 日。物置には、こわれた 自転車と\n古い タイヤ、使いかけの 塗料が ぎっしり。','処分に 6万円 かかった。','残す もの・撤去する ものは、口約束に しない。\nエアコンや 照明は 付帯設備表で 確かめる。','（HPが 6 へった）',qZ('zanchi')])}
 else await qSay(['契約書に「残置物は 撤去して 引き渡す。\nただし 物置は 残す」と 書いてもらった。','エアコンと 照明は、付帯設備表で「残す・こわれていない」を 確認。',qZ('zanchi')]);
 await qSay(['サイちゃん「もうひとつ。住みながら 売る 家は、\n売主の 次の 家しだいで 引き渡しが のびる ことが ある」','「引き渡しの 日付と、のびた ときの 扱いを 契約書に。\nきみの 今の 家の 退去日とも あわせて おこう」',qZ('hikiwatashi')]);

}
async function qCh4NewMan(){
 qScene('castle',[{s:'sales',x:20,y:70,sc:3},{s:'sai',x:4,y:110,sc:1}]);
 await qSay(['しょう4：かんせいまちの とう','モデルルームは、ホテルの ロビーみたいだ。','えいぎょう「この 部屋、人気 なんですよ〜」']);
 await qQuiz('モデルルームの 部屋は……',[['買う 部屋と 同じ 仕様',false],['オプションと 家具で 飾った 見本',true]],['そう。','床材も 照明も 家具も、オプション山盛り。\n標準仕様の 一覧を もらおう。'],['……じつは オプション山盛りの 見本なんだ。'],'model',6);
 const OP=[['食洗機','20'],['フロアコーティング','25'],['カップボード','40']];let op=0;
 for(const [l,v] of OP){const c=await qAsk(`オプション「${l}」（＋${v}万円）つける？`,[['つける','y'],['いらない','n']],'one');if(c==='y')op+=+v}
 Q.opt=op;if(op){Q.loan+=op;Q.monthly=Math.round((Q.monthly+qPMT(op,Q.rate,35))*10)/10;qHud()}await qSay([op?`オプションは ＋${op}万円。借入に のせた。`:'オプションは なし。かしこい。','（外の 業者に たのむと 安い ことも あるよ）',qZ('option')]);
 await qSay(['えいぎょう「完成は 1年半後です」']);
 await qQuiz('住宅ローンの 金利は、いつの 金利に なる？',[['申し込んだ ときの 金利',false],['借りる とき（引き渡しの とき）の 金利',true]],['せいかい。','新築マンションは 契約から 引き渡しまで 1〜2年 あくことも。\nその 間に 金利が 上がれば、返済も 上がる。'],['ちがうよ。','金利は、実際に 借りる とき（実行時）の 金利。\n1〜2年 先の 金利は、だれにも わからない。'],'jikkou',8);
 await qSay(['長期修繕計画を 見た。','修繕積立金は、最初は 月7,000円。\n10年後には 2.5倍の 計画だ。','新築マンションの 積立金は、最初は 安く、\nあとで 上がる「段階増額」が 多いんだ。',qZ('houkoku')]);
 await qQuiz('完成は 1年半後。手付金 500万円を はらう。\nもし 売主が 完成前に 倒産したら……？',[['あきらめる しか ない',false],['保全措置の 保証書が あれば、手付金は もどる',true]],['そのとおり！','完成前の 物件で、手付金などが 代金の 5%か\n1,000万円を こえると、売主は 保全措置を とる 決まり。','銀行や 保証会社の「保証書」を、\n契約の ときに かならず もらおう。'],['じつは……','完成前の 物件で、手付金などが 代金の 5%か\n1,000万円を こえると、売主は 保全措置を とる 決まり。','保証書が あれば、売主が 倒れても\n手付金は もどって くる。'],'hozen',8);
 await qSay(['サイちゃん「不動産屋の 小ネタ。マンションの 持ち主は\nきみたち 住人で つくる『管理組合』だ」','「管理会社は、管理組合が 仕事を たのむ 相手。\n最初は 売主の 系列の 会社が 多いけど、\n総会で 見直す ことも できる」','「管理費が 高すぎないか、入居 後の 総会で\nちゃんと 見て いこう」',qZ('kanrikumiai')]);

}
async function qCh4UsedMan(){
 qScene('castle',[{s:'takken',x:20,y:70,sc:3},{s:'sai',x:4,y:110,sc:1}]);
 await qSay(['しょう4：かんりの とう','えらんだ 部屋の、管理の ようすを しらべよう。','宅建士「管理会社の『重要事項調査報告書』を 読みます。\nあやしい ところを 見つけて ください」']);
 const C={a:[['修繕積立金の 残高は 計画どおり','zan',0],['管理費の 滞納は ほぼ なし','tai',0],['機械式駐車場の 空きが 多い','kikai',1],['大規模修繕は 3年前に 実施ずみ','okure',0],['修繕積立金は 5年後に 1.3倍の 計画','up',1],['ペット 可','pet',0]],
  b:[['修繕積立金の 残高が 計画より 少ない','zan',1],['管理費の 滞納が 多い','tai',1],['機械式駐車場が ガラガラ','kikai',1],['ペット 可','pet',0],['大規模修繕が 予定より 遅れている','okure',1],['宅配ボックス あり','box',0]],
  c:[['修繕積立金の 残高は ほぼ 計画どおり','zan',0],['電気の 設備が 地下に ある','denki',1],['機械式駐車場の 台数が 多い','kikai',1],['管理人さんは 日中 常駐','kanri',0],['宅配ボックス あり','box',0],['共用部の 雨もりの 修理あと','ame',1]]}[Q.lot]||[];
 const need=C.filter(x=>x[2]).length;
 const pk={};while(true){const c=await qAsk('あやしい ものを えらぼう：'+(Object.keys(pk).length?Object.keys(pk).length+'こ':'なし'),[...C.filter(x=>!pk[x[1]]).map(x=>[x[0],x[1]]),['おわり','end']]);if(c==='end')break;pk[c]=1}
 const good=C.filter(x=>x[2]&&pk[x[1]]).length,wrong=C.filter(x=>!x[2]&&pk[x[1]]).length;
 await qSay([`見ぬいた あやしい ところ：${good}/${need}`,wrong?'ペット可や 宅配ボックスは、あやしい ところでは ないよ。':'',Q.lot==='b'?'積立金の 不足や 滞納は、将来の 値上げや 一時金の サイン。':'管理が ていねいでも、積立金の 値上げ計画は ふつうに ある。\n毎月の 負担が いつ・いくら 上がるかを 見ておこう。','機械式駐車場は、空きが 多いと 維持費が\n管理組合の 重荷に なることも あるんだ。',qZ('houkoku')]);
 if(good<need-1){qHP(-12);await qSay([Q.lot==='b'?'……入居 2年後、修繕積立金が 2倍に なった。':'……入居 5年後、修繕積立金の 値上げの 知らせが きた。','報告書を もっと 読んでいれば、予算に 入れておけたのに……'])}
 await qQuiz('リノベで 床を フローリングに したい！ まず 確かめるのは？',[['好きな 床材の 色',false],['管理規約の 床材の 遮音の 決まり',true]],['せいかい。','マンションは、下の 階への 音の ため、\n床材の 遮音等級が 決まっている ことが 多い。\nペット・民泊・リフォームの 決まりも 管理規約に。'],['まずは 管理規約だよ。','床材の 遮音の 決まりで、つかえる 床材が かわる。'],'kiyaku',8);
 await qSay([Q.lot==='b'?'それと この マンションは 旧耐震。\n住宅ローン控除や ローンの 条件を 確かめよう。':'1982年以降の 建物なので、住宅ローン控除の 対象に なる。',qZ('taishin'),'告知書も 読んだ。とくに 気になる ことは なかった。',qZ('kokuchi')]);
 const gj=await qAsk('サイちゃん「最後に もう ひとつ。とりよせて もらう\nものが ある。なんだと 思う？」',[['総会の 議事録（ここ 2〜3年分）','g'],['前の 住人の 連絡先','n'],['とくに ない','x']],'one');
 await qSay([gj==='g'?'せいかい！':'答えは「総会の 議事録」。','漏水・騒音・ペット・積立金の 値上げ・\n役員の なり手不足……','議事録には、住んでいる 人の 本音が 出る。\n仲介会社に たのめば、取りよせて もらえる ことが 多い。',qZ('gijiroku')]);

}
async function qCh4Heiyou(){
 qScene('office',[{s:'sales',x:20,y:52,sc:3},{s:'sai',x:4,y:110,sc:1}]);
 await qSay(['しょう4：おおやさんの みち','1階に ワンルームを 2戸、2〜3階が 自宅。','サイちゃん「きみは 今日から、大家さんでも あるんだ」']);
 await qQuiz('えいぎょう「30年 家賃保証の サブリースなら、\n空室の 心配 ゼロです！」 本当？',[['本当。30年 同じ 家賃が 入る',false],['家賃は 見直される ことが あり、こちらから 解約しにくい 契約も ある',true]],['せいかい。','「保証」でも、家賃は 数年ごとに 見直される ことが 多い。\n契約書の 家賃改定と 解約の 条項を 必ず 読もう。'],['……そう 言いたく なる 気もちは わかる。','でも 家賃は 見直される ことが 多く、\nこちらから やめにくい 契約も ある。'],'sublease',10);
 const m=await qAsk('賃貸の 部屋の 間取りは？',[['ワンルーム（単身むけ）','one'],['2LDK（ファミリーむけ）','fam']],'one');
 const near=Q.lot==='a';
 await qSay([m==='one'?(near?'駅ちかの 単身むけ。需要と ぴったり！':'郊外の ワンルーム……借り手が 見つかりにくい。'):(near?'駅ちかの ファミリー。家賃は 高いが 借り手は 少なめ。':'郊外の ファミリーむけ。車 2台 とめられれば 人気。'),'賃貸の 間取りは「まちの 需要」に 合わせるのが 鉄則。',qZ('juyou')]);
 if((m==='one')!==near)qHP(-8);
 const inc=Q.rentIn||12,vac=Q.lot==='b'?.3:Q.lot==='c'?.2:.08;
 const net=Math.round(inc*(1-vac)*.85*10)/10;
 await qSay(['1年目の 大家さん 決算。',`家賃 満室で 月${inc}万円。空室を 見こむと ${Math.round(inc*(1-vac)*10)/10}万円。`,`管理の 手数料・修繕を 引いて、手残り 月${net}万円。`,net>=(Q.rentNet||9)?'計画どおり。ローンの 返済を しっかり 助けてくれた！':'計画より 少ない……。ローンの 返済が 重く なった。']);
 if(net<(Q.rentNet||9))qHP(-10);
 await qSay(['家賃の 収入が あると、毎年 確定申告が いる。','家賃から 経費（管理費・修繕・建物の 減価償却・\nローンの 利息のうち 賃貸ぶん など）を 引いた\n不動産所得を 申告するんだ。','住宅ローン控除は 自宅の 部分の 面積ぶんだけ。',qZ('shotoku')]);
 if(qHave('kasu'))await qSay(['かす？うる？の はかりで 見た「手残り」の 考えかたが、\nそのまま 大家さんの 決算だね。']);
 const items=[['地盤改良','jiban',100],['外構','gaikou',150],['給排水の 引き込み（2系統）','kyuhai',120]];Q.est={};
 const f=await qAsk('建築の 見積もり、別途工事は 確かめた？',[['確かめた','chk'],['あとで いいや','skip']],'one');
 if(f==='chk')await qSay(['賃貸の 部屋の ぶん、給排水も 2系統。\n別途工事を 予算に 入れておいた。',qZ('isshiki'),qZ('futai')]);else{items.forEach(i=>Q.est[i[1]]=i[2]);await qSay(['……確かめなかった。',qZ('isshiki')])}
 await qSay(['支払いは 注文住宅と 同じく、着工・上棟・引き渡しの 数回。','つなぎ融資を つかった。',qZ('shiharai'),qZ('tsunagi')]);Q.cash-=30;Q.tsunagi='tsunagi';qSave();
}
async function qCh4Shacho(){
 qScene('castle',[{s:'takken',x:20,y:70,sc:3},{s:'sai',x:4,y:110,sc:1}]);
 await qSay(['しょう4：しゃたくの とう','税理士さんと 宅建士が まっていた。']);
 if(Q.co!=='co'){await qSay(['個人で 買う ルートだね。','自宅の 一部を 会社の 事務所に するなら、\n面積などで 按分して、事務所の 部分だけ 会社の 経費に。','住宅ローン控除は、自宅の 部分だけ。\n事務所が 半分を こえると、控除が つかえなくなる。',qZ('anbun')]);
  await qQuiz('会社の 応接室も かねて、リビングを 60㎡に。\nこれは 事務所？ 自宅？',[['ぜんぶ 事務所に して 経費に',false],['実際に つかう 割合で 合理的に 按分する',true]],['せいかい。','家族も つかう リビングを ぜんぶ 経費は むずかしい。\n実態に 合った 按分を、税理士と 決めよう。'],['……税務調査で つっこまれる パターンだ。','実態に 合った 按分を。'],'anbun',8);
  await qSay(['それと、豪華すぎる 家は、のちのち 会社に\n売ったり 貸したり する ときにも 注目される。',qZ('gouka')]);return}
 await qSay(['会社が 持つ 社宅に 社長が 住む。','社長が 会社に はらう 家賃が「賃貸料相当額」より\n安いと、差額が 社長の 給与と みなされる。','国税庁の 計算式で、実際に 計算してみよう。',qZ('shataku')]);
 const area=Q.lot==='b'?300:Q.lot==='c'?160:120,bt=1200,lt=1500;
 const small=area<=132;let fee;
 if(small)fee=bt*0.002+12*(area/3.3)/10000+lt*0.0022;else fee=(bt*0.12+lt*0.06)/12;
 const gou=area>240;
 await qSay([`この 家は 木造、延床 ${area}㎡。\n建物の 固定資産税の 課税標準 ${qm(bt)}万円、土地 ${qm(lt)}万円 とする。`,small?`木造で 132㎡以下なので「小規模な 住宅」。\n① 建物 ${qm(bt)}万×0.2%\n② 12円×（${area}㎡÷3.3㎡）\n③ 土地 ${qm(lt)}万×0.22%`:`132㎡を こえるので「小規模で ない 住宅」。\n（建物 ${qm(bt)}万×12% ＋ 土地 ${qm(lt)}万×6%）÷12`,gou?'……でも まって。240㎡を こえて プールつき。\nこれは「豪華社宅」。計算式は つかえず、\n時価の 家賃が 基準に なる！':`賃貸料相当額は、月 約${(Math.round(fee*10)/10).toLocaleString('ja-JP')}万円。`,gou?'':small?'小規模な 住宅は、この 額が かなり おさえられる。\n家の 広さで、社長の 負担が 大きく かわるんだ。':'小規模な 住宅と くらべると、ぐっと 高く なる。\n広さの 線引きが 大事。']);
 if(gou){qHP(-10);await qSay(['社長「……プールは あきらめるか」',qZ('gouka')])}else await qSay([qZ('gouka')]);
 await qQuiz('社長が 家賃を 1円も はらわないと？',[['会社の 経費に なって おトク',false],['賃貸料相当額が まるごと 社長の 給与と みなされる',true]],['せいかい。','給与と みなされれば、所得税や 社会保険料に ひびく。\n会社も 源泉徴収の 問題に なる。','社宅規程を つくって、家賃を 給与から 天引きする のが 基本。'],['ざんねん。','はらわなければ、その ぶんが 給与と みなされる。'],'shataku',10);
 await qSay(['出口も 考えておこう。','社長を 退任したら？ 会社を つがせたら？\nその 家は 会社の もの。','個人で 買い取るなら、時価で。\n安く 買えば、差額が 給与や 贈与に なる。','税理士さんと、10年先・20年先の 形まで\n話しておこう。']);
}

/* ---- ターン制のボス戦。問題に正しく答えると攻撃。しらべる（重説を読んだ人は多め）・どうぐ（保存したツール）・宅建士（1回）・持ちかえる（2回）も使える */
const QTOOLFX={lifeplan:'みらいの 家計が 見えている。この 契約で 家計が どうなるか、もう わかってる！',loan:'返せる 額が わかっている。ローン特約の 金額と 期限を つきあわせた！',rent2buy:'今の 家賃と くらべた 返済額が 手元に ある。あせらない！',vs:'買う 理由が はっきりしている。「今週だけ」に ゆれない！',souba:'相場を 知っている。「お買い得」の 言葉に まどわされない！',chizu:'ハザードの 地図を 重説の 水害の 欄と 見くらべた！',chukai:'仲介手数料の 上限を 知っている。上のせの 請求を 見ぬいた！',chuko:'チェックシートで 見た 箇所を、付帯設備表と 照らしあわせた！',sell:'いまの 家の 売り先が 見えている。売り先行か 買い先行か、迷わない！',kasu:'貸す・売るの 数字が 手元に ある。いまの 家の 出口が 見えている！',zoyo:'贈与の 非課税と 申告の 期限を 知っている！',koujo:'ローン控除が 何年で いくら もどるか わかっている！',prepay:'くりあげ返済の 効きめを 知っている。無理な 借り方を しない！',furusato:'税金の 流れが わかっている。控除との 重なりも 見ぬいた！',hoshou:'団信で 保障が どう かわるか わかっている！',iryou:'もしもの 備えが ある。返せなく なる 心配が へった！',akiya:'実家の ゆくえも 考えてある。将来の 住みかえに 強い！',souzoku:'家族の 財産の 話が できている。名義の ことで あわてない！'};
async function qBattle(Qs){
 const B=QR.boss,dmg=Math.ceil(100/Qs.length),queue=Qs.slice();
 let look=Q.juusetsu?Qs.length+1:1,tak=1,hold=2,boost=0,win=0,pi=0;const used={};
 const PRES=['ボスの こうげき！\n「今日 ハンコを おせば、10万円 値引きしますよ」','ボスの こうげき！\n「ほかにも 検討中の 方が いましてね……」','ボスの こうげき！\n「この 条件は、今週 だけです」'];
 const press=async()=>{qHP(-4);qPop('-4','#e0484d',34,88);await qSay([PRES[pi++%PRES.length],'（HPが 4 へった）'])};
 const hitBoss=d=>{B.hp=queue.length>1?Math.max(1,B.hp-d):0;QR.bhit=24;qPop('-'+d,'#ffd25e',108,56);qBeep('hit')};
 while(queue.length&&Q.hp>0){
  const [q,o,z,hint]=queue[0],right=o.find(x=>x[1])[0];
  await qSay([q]);let res='';
  while(!res&&Q.hp>0){
   const c=await qAsk('どうする？',[['こたえる','ans'],[`しらべる（のこり ${look}）`,'look'],['どうぐ','tool'],[tak?'重説で 質問する（1回）':'質問の 時間は おわった','call'],[`持ちかえる（のこり ${hold}）`,'hold']],'');
   if(c==='ans'){const a=await qAsk(q,o.map(([t,v],i)=>[t,v?'o':'x'+i]),'one');res=a==='o'?'ok':'ng'}
   else if(c==='look'){if(look<=0){await qSay(['もう 書類を 見かえす 時間が ない……'])}else{look--;await qSay(['重要事項説明書を しらべた。',hint.replace(/^（|）$/g,'')]);if(!Q.juusetsu)await press()}}
   else if(c==='tool'){const have=QITEM.filter(t=>qHave(t[0])&&!used[t[0]]);
    if(!QITEM.some(t=>qHave(t[0]))){await qSay(used._e?['どうぐぶくろは やっぱり からっぽだ……']:['どうぐぶくろは からっぽだ！','ボス「まるごしで 契約に 来たのか？ ふっふっふ」','（サイのまどの ツールで 結果を 保存すると、\nここで「どうぐ」として 使えるよ）']);used._e=1}
    else if(!have.length){await qSay(['もう 使える どうぐが ない……'])}
    else{const k=await qAsk('どの どうぐを 使う？',[...have.slice(0,7).map(t=>[t[1],t[0]]),['やめる','']],'');
     if(k){used[k]=1;boost=1;Q.hp=Math.min(100,Q.hp+10);qSave();qHud();qPop('+10','#5ed17a',34,88);qBeep('zukan');
      await qSay([`${qItemName(k)}を つかった！`,QTOOLFX[k]||`${qToolName(k)}の 結果を 見なおして、おちついた。`,'HPが 10 かいふく。つぎの こたえが 強くなる！'])}}}
   else if(c==='call'){if(!tak){await qSay(['重要事項説明は もう おわってしまった……'])}else{tak=0;const act=QR.actors.slice();QR.actors=[...act,{s:'takken',x:2,y:60,sc:3,enter:-40}];
     await qSay(['きみ「すみません。この 条項の 意味を\nもう一度 教えて ください」',`説明する 宅建士「はい。この 条項は、\n『${right}』という ことです」`,'（重要事項説明では、わからない ことを\nその場で 質問して いい。説明する 宅建士には、\nわかるように 説明する 役目が ある）']);QR.actors=act;res='tak'}}
   else if(c==='hold'){if(hold<=0){await qSay(['もう 持ちかえれない。ここで 決めよう。'])}else{hold--;queue.push(queue.shift());B.hp=Math.min(B.max,B.hp+6);
     await qSay(['いったん 持ちかえって、家で 読みなおす ことにした。','ボスは すこし 回復した。','（その場で 決めずに 持ちかえるのは、\nほんものの 契約でも だいじな わざだよ）']);res='hold'}}
  }
  if(res==='ok'){const d=Math.round(dmg*(boost?1.5:1));boost=0;win++;hitBoss(d);queue.shift();await qSay([d>dmg?'かいしんの いちげき！':'こうかは ばつぐんだ！',qZ(z)])}
  else if(res==='tak'){hitBoss(Math.round(dmg*.6));queue.shift();await qSay(['質問して、意味が わかった！ ボスに ダメージ！',qZ(z)])}
  else if(res==='ng'){qHP(-12);qPop('-12','#e0484d',34,88);queue.shift();await qSay(['……ちがった！ ボスの はんげき！\nHPが 12 へった。',`正しくは「${right}」。`,qZ(z)])}
  if(res&&B.hp<=50&&B.hp>0&&!B.ph){B.ph=1;QR.shake=14;await qSay(['ボスの ようすが かわった！','ボス「ぐぬぬ……では、もっと 小さな 字で\n書いてやる！」'])}
 }
 if(Q.hp<=0){await qSay(['めのまえが まっくらに なった……'])}
 else if(B.hp<=0){qFlash();QR.bdead=1;await qWait(700);qBeep('win');await qSay(['「みっつの きげん」を たおした！'])}
 else await qSay(['ボス「きょうは この へんに しておいて やる……」','ボスは にげていった。（たおしきれなかった）'])
 QR.boss=null;return win}

/* ---- 5章 契約の城 */
async function qCh5(){
 qScene('castle',[{s:'sai',x:4,y:96,sc:2,bob:1}]);
 await qSay(['しょう5：けいやくの しろ','この しろには、ボスが いるらしい。']);
 const j=await qAsk('サイちゃん「重要事項説明書、\n契約の 数日前に 写しを もらった？」',[['もらって、読んで、質問した','yes'],['当日 はじめて 見る','no']],'one');Q.juusetsu=j==='yes';
 await qSay([Q.juusetsu?'えらい！ ボスの 弱点が 見えた。\n（たたかいで「しらべる」が 何回も 使える）':'……当日に 読み切るのは むずかしいよ。\n（たたかいで「しらべる」は 1回だけ。\nしらべている あいだに、ボスに せかされる）',qZ('juusetsu')]);
 qFlash();qScene('battle',[{s:'boss',x:94,y:18,sc:4,enter:70},{s:'hero',x:26,y:82,sc:4}]);QR.boss={name:'みっつの きげん',hp:100,max:100};QR.bdead=0;
 await qSay(['「みっつの きげん」が あらわれた！','ボス「ふっふっふ……契約書の 小さな 字を\n読まない やつは、みんな 食べて やる」','（たたかいかた：「こたえる」で 攻撃。わからなければ\n「しらべる」「どうぐ」「重説で 質問する」「持ちかえる」も 使えるよ）']);
 const q3=qNB()?['ボス「住んでから 雨もり？ もう おそい！」',[['新築の 雨もりは、引き渡しから 10年 責任を 問える',true],['なにも できない',false]],'futekigo','（ヒント：新築は、構造と 雨もりは 10年と 法律で 決まっている）']
  :['ボス「住んでから 不具合？ もう おそい！」',[['中古だから なにも できない',false],['通知期間の 中なら 売主に 責任を 問える。だから 期間を 確かめる',true]],'futekigo','（ヒント：契約不適合責任の 通知期間。個人の 売主だと 短い ことが 多い）'];
 const Qs=[
  ['ボス「手付を 放棄すれば、いつでも 契約を やめられる。……そうだろう？」',[['いつでも やめられる',false],['相手が 契約の 実行に 着手するまで（または 決めた 期日まで）',true]],'tetsuke','（ヒント：重説の「手付解除」の 欄に 期日が 書いてあった）'],
  ['ボス「ローンが 通らなくても、手付は 返ってこないぞ！」',[['期限内なら、ローン特約で 白紙にできる',true],['あきらめるしか ない',false]],'loantoku','（ヒント：「住宅ローン特約」の 期限の 日付に 丸を つけておいた）'],q3];
 const extra={oya:['ボス「土地を 担保に するのに、親の ハンコは いらないぞ！」',[['親の 承諾（実印・印鑑証明）が いる',true],['いらない',false]],'tanpo','（ヒント：担保提供者は 土地の 持ち主）'],
  uriken:['ボス「3か月で まとまらなくても、土地は 買ってもらう！」',[['工事の 契約が 成り立たなければ 白紙が 原則',true],['しかたない',false]],'uriken','（ヒント：建築条件の 条項を 読んだ）'],
  heiyou:['ボス「サブリース契約は、家賃が ずっと 同じだ！」',[['家賃改定の 条項を 確かめる',true],['信じる',false]],'sublease','（ヒント：契約書の「賃料の改定」の 条）'],
  shacho:['ボス「社宅の 家賃は、てきとうに 決めて いいぞ！」',[['賃貸料相当額の 計算で 決め、社宅規程に 書く',true],['てきとうで いい',false]],'shataku','（ヒント：国税庁の 計算式）'],
  newman:['ボス「完成前でも、もう 解約は できないぞ！」',[['手付を 放棄すれば、相手が 着手するまで 解約できる（が 原則）',true],['ぜったい できない',false]],'tetsuke','（ヒント：手付解除の 期限）']}[Q.type];
 if(extra)Qs.push(extra);
 const win=await qBattle(Qs);
 Q.boss=win;qSave();
 qScene('castle',[{s:'sai',x:20,y:96,sc:2,bob:1},{s:'hero',x:44,y:90,sc:3}]);await qSay(['サイちゃん「この 期限は、手帳と スマホの\n両方に 書いておこう。契約で いちばん だいじな 日付だよ」',['chumon','oya','heiyou'].includes(Q.type)?'（注文住宅は、土地の 売買契約と 建物の 工事請負契約の\nふたつ。工事の 契約は、図面と 見積もりが\nかたまってから 結ぼう）':'']);
}

/* ---- 6章 引き渡し */
async function qCh6(){
 const T=qT();
 qScene('port',[{s:'sai',x:20,y:58,sc:2,bob:1},{s:'hero',x:44,y:52,sc:3}]);
 await qSay(['しょう6：ひきわたしの みなと','いよいよ 引き渡し。でも その前に……']);
 if(qNB()){const s=await qAsk(`サイちゃん「${['chumon','oya','heiyou','uriken'].includes(Q.type)?'施主検査':Q.type==='newman'?'内覧会':'引き渡し前の 立ち会い'}、どう する？」`,[['マスキングテープと 図面を 持って、2〜3時間 見る','good'],['ざっと 10分で','fast']],'one');
  if(s==='good')await qSay(['壁の キズ、扉の たてつけ、コンセントの 位置。\n7か所に テープを はった。','いつまでに 直すか、書面で もらった！',qZ('seshu')]);
  else{qHP(-8);await qSay(['住んでから、床の キズと 扉の ずれに 気づいた……','引き渡しの あとだと、もとから あったか\nわかりにくいんだ。',qZ('seshu')])}}
 else{const s=await qAsk('サイちゃん「引き渡しの 前に、なにを 確かめる？」',[['付帯設備表と 物件状況報告書を 見ながら、現地で 確認','good'],['カギを もらえば OK','fast']],'one');
  if(s==='good')await qSay(['エアコンは 2台 のこる、照明は 撤去、\n給湯器は 去年 交換ずみ。書類と 現地が 一致した！','物置に 前の 持ち主の 荷物（残置物）が あったので、\n引き渡しまでに 片づけて もらった。',qZ('fuzoku')]);
  else{qHP(-8);await qSay(['入ってみたら、エアコンが ぜんぶ ない！\n物置には 前の 持ち主の 荷物が どっさり……','付帯設備表を 見ていれば、気づけたのに。',qZ('fuzoku')])}}
 if(Q.type==='heiyou')await qSay(['賃貸の 部屋の 入居者 募集も はじまった。','管理会社に 募集と 管理を まかせた。\n（管理の 手数料は 家賃の 5%前後が 多い）']);
 if(Q.type==='oya')await qSay(['建物は きみの 名義で 登記。土地は お父さんの まま。','土地と 建物の 持ち主が ちがう 形だ。\n将来の 相続で、この 土地を だれが つぐか、\n家族で 話しておこう。']);
 const cr=T.cost,base=Math.round(Q.gold*cr/100/(1+cr/100)),cost=Math.max(0,base-(Q.paid||0));
 await qSay([`諸費用の 請求が きた。\n登記・ローンの 手数料・火災保険・印紙など、${qm(cost)}万円。`,(Q.paid?`（土地の 分 ${qm(Q.paid)}万円は もう 払ったから、その のこり）\n`:'')+'これは 現金で はらう ものが 多いんだ。',qZ('shokei')]);
 const coPay=Q.type==='shacho'&&Q.co==='co';if(coPay)await qSay(['（社宅なので、この 諸費用は 会社が はらう。\n会社の 経費や 資産に なる ぶんは、税理士さんと 整理しよう）']);else Q.cash-=cost;const miss=coPay?0:Object.values(Q.est||{}).reduce((a,b)=>a+b,0);
 if(miss){Q.cash-=miss;qFlash();await qSay([`さらに……見のがした 別途工事の 請求、${qm(miss)}万円！`,Q.est&&Q.est.gaikou?'外構が まだ できていない。\nこのままだと 駐車場が 砂利の ままだ……':'追加の 工事費が とどいた……'])}
 qSave();
 if(Q.cash<0){qHP(-20);await qSay([`現金が ${qm(-Q.cash)}万円 たりない！`,'生活費の よびを 取りくずして、なんとか はらった。\nHPが 20 へった。','サイちゃん「諸費用と 付帯工事は、\nはじめから よさんに 入れておくのが 鉄則だよ」'])}
 else await qSay([`手元に のこった 現金は ${qm(Q.cash)}万円。`,Q.cash<n(Q.inp.live)*3?'ちょっと 心ぼそいね。':'よゆうを 残せた。えらい！']);
 if(Q.type==='shacho'&&Q.co==='co')await qSay(['会社の 社宅なので、住宅ローン控除は なし。','そのかわり、毎月の 家賃を 給与から 天引き する\n社宅規程を 会社で つくった。']);
 else{const k=await qAsk('サイちゃん「住宅ローン控除、1年目は どうする？」',[['会社の 年末調整で やってもらう','nen'],['自分で 確定申告する','kaku']],'one');Q.koujo=k;
  const kt=qTool('koujo');const yr=kt&&kt.R.rows[0]?Math.round(kt.R.rows[0].got*10)/10:0;
  if(k==='kaku')await qSay(['せいかい！ 1年目は 自分で 確定申告。\n2年目からは、会社員なら 年末調整で できる。',kt?`こうじょの ふくろ（住宅ローン控除の目安）では、\n1年目に 約${yr}万円、${kt.R.years}年で 合計 約${qm(kt.R.tot)}万円 もどる 計算だね。`:'',Q.type==='heiyou'?'（賃貸併用は、自宅の 部分の 面積ぶんだけ。\n不動産所得の 申告と いっしょに やろう）':'',['chuko','usedman'].includes(Q.type)?'（中古は、建てた 年や 耐震の 証明で\n使えるか どうかが かわるよ）':'',Q.type==='shacho'?'（社長は 会社員と ちがい、毎年 自分で 確定申告する ことも 多いね）':'',qZ('koujo')]);
  else{qHP(-8);await qSay(['……1年目は 会社では やってくれないんだ。','申告しないと、1年目の 控除が 受けられない。\n（5年以内なら さかのぼって 申告できるけど）',qZ('koujo')])}
  if(!kt)await qOffer('koujo','家の 種類と 借入額から、何年で いくら もどるか わかるよ');
  if(qHave('furusato'))await qSay(['ふるさとの つぼ（ふるさと納税）も もってるね。','ローン控除が 住民税からも 引かれると、\nふるさと納税の 上限が 下がることが あるよ。'])}
 if(!(Q.type==='shacho'&&Q.co==='co')){await qSay(['それと、団体信用生命保険（団信）。','ローンを 借りた 人に もしものことが あったら、\nのこりの ローンは 保険で 返される。','つまり 家族に 必要な 保障額が 下がる。\n生命保険の 見なおしどき なんだ。']);
  const hs=qTool('hoshou');
  if(hs)await qSay(['まもりの たて（必要保障額）を 見たよ。\n家を 買う 前の 計算なら、団信で 住居費が\nなくなる 分、必要な 額は もっと 下がるはず。']);else await qOffer('hoshou','遺族年金と 貯蓄で たりない 分だけを 計算できるよ');
  if(qHave('iryou'))await qSay(['いやしの くすりばこ（病気・けがの備え）も もってるね。\n団信の がん・疾病の 特約と、医療保険の 重なりも 見ておこう。'])}
 const s=await qAsk(qIsMan()?'さいごに。修繕積立金とは べつに、\n部屋の 中の 修理の つみたては？':'さいごに。修繕の つみたては？',[['毎月 1〜2万円 つみたてる','yes'],['こわれたら 考える','no']],'one');Q.shuzen=s;qSave();
 if(s==='yes')await qSay([qIsMan()?'いい こころがけ。給湯器や 水まわり、内装は\n自分もちだからね。':'いい こころがけ。10〜15年で 外壁や 屋根の\n工事が くるからね。',qZ('shuzen')]);
 else await qSay(['……その ことばを、10年後の きみに\nとどけておくよ。',qZ('shuzen')]);
}

/* ---- 7章 20年後 */
async function qCh7(){
 qScene('future',[{s:'sai',x:6,y:108,sc:2,bob:1}]);
 await qSay(['しょう7：20年後の みらい','時は ながれ……']);
 if(Q.rtype==='hendo'&&!(Q.type==='shacho'&&Q.co==='co')){const m0=qPMT(Q.loan,Q.rate,35),m1=qPMT(Q.loan,Q.rate+1.5,35);qFlash();
  await qSay(['5年目。ニュース「政策金利、ひきあげ」',`変動金利が 1.5%あがった。\n毎月の 返済は ${m0.toFixed(1)}万 → 約${m1.toFixed(1)}万円。`,'（5年ルールで すぐには かわらない 銀行も あるけど、\n利息は 消えない。あとに まわるだけ）']);
  const pp=qTool('prepay');
  const c=await qAsk('どうする？',[['繰上げ返済で 元金を へらす','pre'],['このまま がんばる','stay']],'one');
  if(c==='pre'){await qSay([pp?`くりあげの つるはしを つかった！\n繰上げ返済シミュレーターの 計算では、${qm(n(pp.V.amount))}万円で\n利息が 約${qm(pp.R.short.saved)}万円 へる はずだったね。`:'繰上げ返済で 元金を へらした！\n利息が かかる もとが へるから、上がった 金利の 影響も 小さくなる。','ただし、手元の お金を 使いすぎないこと。\n生活費の よびは のこしておこう。']);qHP(Q.gate==='max'?-10:0);if(!pp)await qOffer('prepay','期間短縮と 返済額軽減、どっちが トクか わかるよ')}
  else if(Q.gate==='max'){qHP(-25);await qSay(['借りられる額の 門を くぐった きみには、\nかなり きつい……！ HPが 25 へった。'])}else{qHP(-5);await qSay(['返せる額で 借りていたから、\nなんとか もちこたえた！'])}}
 else if(Q.type==='shacho'&&Q.co==='co')await qSay(['5年目。金利が あがった。','会社の 借入の 金利も あがって、\n社宅の 費用が 会社の 利益を 少し けずった。']);
 else await qSay(['5年目。金利が あがった ニュース。','でも 固定金利の きみの 返済は かわらない。\nあんしんを 買っていたんだね。']);
 if(Q.type==='heiyou'){await qSay(['10年目。賃貸の 部屋の 1戸が 半年 空室……','エアコンと 壁紙の 交換で 40万円。','賃貸は「空室」と「入れかわりの 修繕」が つきもの。']);if(Q.lot!=='a')qHP(-12);await qSay(['でも……15年目。子どもが 結婚して、\n賃貸の 部屋に 住みたいと 言いだした。','賃貸併用は、将来 二世帯に できるのも つよみだ。'])}
 if(qIsMan()){await qSay(['12年目。管理組合から おしらせ。\n「修繕積立金を 1.5倍に 改定します」','マンションの 積立金は、段階的に 上がる\n計画も 多いんだ。']);if(Q.lot==='b'){qHP(-15);await qSay(['B の マンションは、さらに 一時金 80万円……！'])}}
 else if(Q.type!=='heiyou')await qSay([`12年目。${Q.type==='chuko'?'屋根と 外壁、それに 給湯器も 寿命':'外壁と 屋根の 塗りかえ'}。\n見積もりは ${Q.type==='chuko'?200:150}万円。`]);
 if(Q.shuzen==='yes')await qSay(['つみたてて おいた お金で はらえた！']);else{qHP(-15);await qSay(['……つみたてて いなかった。\n教育費と かさなって、きびしい 年に なった。'])}
 if(Q.type==='oya'){await qSay(['18年目。お父さんが 亡くなった。','土地は 遺産分割で きみが つぐ ことに。',Q.nisetai==='yes'?'同居していたので「小規模宅地等の特例」が つかえて、\n相続税の 評価が 大きく 下がった。':'別の 家だったので、特例の 条件が きびしく、\n相続税の 計算が 重く なった……',Q.oyaUse==='chidai'?'地代を はらっていた 件で、税務署から\n「借地権は？」と 聞かれた……税理士さんに 助けられた。':'','兄弟とは、生前に 話していたので、\nもめずに すんだ。']);if(Q.nisetai!=='yes')qHP(-8);if(Q.oyaUse==='chidai')qHP(-8)}
 if(Q.type==='shacho'){await qSay(['20年後。社長を 退任して、息子に 会社を つがせる 日。',Q.co==='co'?'社宅は 会社の もの。住みつづけるなら、\n時価で 買いとるか、家賃を はらいつづけるか。\n税理士さんと 決めておいて よかった。':'家は 個人の もの。会社の 事務所に していた 部分は、\n按分を 整理して、事業承継の 話から 切りはなした。']);if(Q.lot==='b')qHP(-12)}
 else{const ev=await qAsk('15年目。会社から「転勤」の 話が……！',[['単身赴任する','tan'],['家を 貸して 家族で 引っ越す','kasu'],['家を 売って 引っ越す','uru']],'one');
  if(ev==='kasu')await qSay(['家を 貸すことに した。','ただし 住宅ローンは「自分が 住む 家」の ための ローン。\n貸すなら、まず 金融機関に 相談が いる。','家賃から 管理の 手数料・固定資産税・ローンを\n引いた「手残り」が プラスか どうかが 勝負。',qHave('kasu')?'かす？うる？の はかりで くらべた とおりだね。':'「貸す・売る 比べる診断」で くらべられるよ。',qZ('tenkin')]);
  else if(ev==='uru')await qSay(['家を 売ることに した。','売った お金で ローンを 返し切れるか が 勝負。',qHave('sell')?'すみかえの かぎ（売却・住み替え）で 計算した とおり。':'「売却・住み替えシミュレーター」で、\n返し切れる 価格が わかるよ。',qZ('tenkin')]);
  else await qSay(['単身赴任を えらんだ。家族の 時間は へったけど、\n家は そのまま 守れた。','（「貸す」「売る」の 道を 知っておく だけで、\n選べる はばが 広がるんだ）',qZ('tenkin')])}
 await qSay(['20年後。子どもは 巣立っていった。','サイちゃん「さあ、この 家は……\n売れるかな？ 貸せるかな？」']);
 let r;
 if(Q.type==='oya')r=['親の 土地の 家は、親せきとの 関係も あって\nかんたんには 売れない。','でも、家族の 土地を つぎの 世代に つなげた。\nそれも ひとつの 答えだ。'];
 else if(Q.lot==='b'){qHP(-20);r=qPick({chumon:['再建築不可の 土地は、買い手が ほとんど いない。','思った 値段の 半分以下でも 売れなかった……'],tateuri:['古い 擁壁の ある 旗竿地は、買い手が 少ない。','擁壁の 作りなおしを 見こまれて、大きく 値引き された……'],uriken:['小さな 家しか 建たない 土地は、買い手が 少ない。'],chuko:['旧耐震で 再建築不可。建物の 価値は ほぼ ゼロ。','土地としても 売りにくく、買い手が 見つからない……'],newman:['郊外の バス便。積立金も 高くなって、\n買い手が つかない……'],usedman:['積立金 不足の 古い マンションは、買い手が 慎重。','相場より かなり 安くしか 売れなかった……'],heiyou:['空室だらけの 地域の 賃貸併用。\n「収益物件」としても 自宅としても 売りにくい……'],shacho:['300㎡の 邸宅は、買い手が かぎられる。','プールの 維持費も 重く、値段を 大きく 下げた……']},['売りにくかった……'])}
 else if(Q.lot==='c')r=['郊外の 物件。買い手は ゆっくり 見つかった。','浸水の 想定は、買う 人も 気にする ポイントだ。'];
 else r=['駅ちかは、建物が 古くなっても 人気。','すぐに 買い手が 見つかった！'];
 if(Q.over&&['chumon','oya'].includes(Q.type))r.push('ただ、こだわりを つめこんだ 間取りは、\n次の 買い手の 好みとは ちがったみたい。');
 await qSay([...r,qZ('deguchi'),'家は 一生ものとは かぎらない。\n次の 住まいを 選べる 買いかたが、いちばん つよいんだ。','そして いつか……きみが 家を「のこす」側に なる。',qHave('souzoku')?'のこす人の まきものも もう もってるね。さすが。':'その ときは「相続の準備チェックシート」を ひらいてね。']);
}

/* 章を えらんで 始める：前の章までは、ふつうの 選び方を した ことに して はじめる */
function qJumpState(type,ch){const q=qNew();q.type=type;q.ch=ch;q.jumped=1;q.inp={take:40,sav:600,rent:9,gift:0,live:25,sell:0};
 const A=Math.max(0,600-25*6-100),rate=CFG.loanRates.hendo,B=8.8,L=Math.floor(qPV(B,rate,35)/10)*10;
 Object.assign(q,{gate:'ok',rtype:'hendo',rate,loan:L,monthly:B,cash:A,gold:A+L,lot:'a',wish:{eki:'want',ldk:'must',kids:'must',car:'want',work:'no',niwa:'want',school:'must',setsubi:'want'}});
 if(type==='oya')Object.assign(q,{oyaUse:'shiyou',nisetai:'yes',land:0});
 if(type==='shacho')q.co='self';
 if(type==='heiyou'){q.rentIn=12;q.rentNet=9}
 if(ch>=3){const T=QT[type],cr=T.cost/100;if(T.land&&type!=='oya'){q.land=Math.round(q.gold*.42/10)*10;q.paid=Math.round(chukaiCalc({price:q.land}).total+20);q.cash-=q.paid}else if(!T.land)q.land=Math.round(q.gold/(1+cr)/10)*10}
 if(ch>=4&&['chumon','oya','heiyou','uriken'].includes(type)){q.est={};q.tsunagi='tsunagi';q.cash-=30}
 if(ch>=6){q.shuzen='yes';q.koujo='kaku'}
 return q}
function qJumpPanel(){const el=document.getElementById('qzukan');if(!el)return;el.hidden=false;
 el.innerHTML=`<h2>章を えらんで はじめる</h2><p class="qnote">ルートと章を えらぶと、そこから はじめます。前の章までは、ふつうの 選び方を した ことに します（予算などは 入力例の 数字）。いま 遊んでいる 進み具合は 上書きされます。ずかんは そのままです。</p>
 <div class="qjump">${Object.entries(QT).map(([k,t])=>`<div><b>${t.n}</b><span>${[1,2,3,4,5,6,7].map(c=>`<button type="button" data-qj="${k}:${c}">${c}章</button>`).join('')}</span></div>`).join('')}</div>`;try{el.scrollIntoView({behavior:'smooth'})}catch(e){}}

/* 結果の画像（1200×630）。シェア・保存・Xへ */
async function qShareImg(rank,score,zc){try{if(document.fonts&&document.fonts.load)await document.fonts.load('40px "DotGothic16"')}catch(e){}
 const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d');if(!x)return null;x.imageSmoothingEnabled=false;
 const g=x.createLinearGradient(0,0,1200,630);g.addColorStop(0,'#1d1b2b');g.addColorStop(1,'#2b2840');x.fillStyle=g;x.fillRect(0,0,1200,630);
 x.strokeStyle='#f7f3e8';x.lineWidth=8;x.strokeRect(36,36,1128,558);
 const F='"DotGothic16","Hiragino Kaku Gothic ProN","Noto Sans JP",monospace';
 x.fillStyle='#a7a1b8';x.font='28px '+F;x.fillText('いえさがしクエスト｜サイのまど',80,100);
 x.fillStyle='#f7f3e8';x.font='44px '+F;x.fillText(qT().n,80,180);
 x.font='40px '+F;x.fillText('家づくりの 解像度',80,270);
 x.fillStyle='#ffd25e';x.font='200px '+F;x.fillText(rank,80,470);x.font='56px '+F;x.fillText(score+'点',260,470);
 x.fillStyle='#f7f3e8';x.font='34px '+F;x.fillText('いえずかん '+zc+'/'+QZN+'　HP '+Q.hp,80,540);
 qSpr(x,QS.sai,720,170,16);x.fillStyle='#a7a1b8';x.font='26px '+F;x.fillText('sainomado.jp/quest.html',760,560);
 return await new Promise(r=>c.toBlob(b=>r(b),'image/png'))}
async function qShare(rank,score,zc){const el=document.getElementById('qshare');if(!el)return;const blob=await qShareImg(rank,score,zc);if(!blob)return;
 const url=URL.createObjectURL(blob),txt=`いえさがしクエストを クリア！ ${qT().n}ルートで 家づくりの解像度 ランク${rank}（${score}点）。サイちゃんと 家づくりを 体験しよう`,link=location.origin+(window.BASE!==undefined?location.pathname:'/quest.html');
 el.hidden=false;el.innerHTML=`<h2>結果を シェアする</h2><img src="${url}" alt="いえさがしクエストの結果：${esc(qT().n)} ランク${rank}" class="qshot"><div class="qact"><button type="button" class="qbtn p" id="qshn">シェアする</button><a class="qbtn" href="${url}" download="iesagashi-quest.png">画像を 保存</a><a class="qbtn" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(txt)}&url=${encodeURIComponent(link)}" target="_blank" rel="noopener">Xに 投稿</a></div><p class="qnote">画像には、ゲームの ランクと ルートだけが 入ります（入力した 金額などは 入りません）。</p>`;
 document.getElementById('qshn').onclick=async()=>{track('quest_share',{rank});try{const f=new File([blob],'iesagashi-quest.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],text:txt+' '+link});else if(navigator.share)await navigator.share({text:txt,url:link});else{await navigator.clipboard.writeText(txt+' '+link);toast('文章を コピーしました')}}catch(e){}};
 try{el.scrollIntoView({behavior:'smooth'})}catch(e){}}

async function qRescue(){if(Q.hp>0)return;qScene('field',[SAI_A]);qFlash();
 await qSay(['きみは たおれてしまった……！','…………','サイちゃん「おきて！ まだ 終わりじゃないよ」','サイちゃんは、せなかの 貯金箱から\n回復の コインを 1まい くれた。','HPが 30 もどった！','サイちゃん「家計が 苦しく なったら、ひとりで かかえないで。\n家計の 見なおし、借りかえ、住みかえ。\n道は かならず あるんだ」']);
 Q.hp=30;Q.ko=(Q.ko||0)+1;qSave();qHud()}

async function qEnding(){
 qScene('field',[SAI_A]);qMusic('calm');Q.done=true;qSave();track('quest_clear',{type:Q.type,z:Object.keys(Q.zukan).length,hp:Q.hp});
 const zc=Object.keys(Q.zukan).length,reach=QZBASE.length+(QZTYPE[Q.type]||[]).length+(Q.nisetai==='yes'&&Q.type==='oya'?QZNISE.length:0),score=Math.max(0,Math.round(Math.min(1,zc/(reach-3))*70+Q.hp*.3)-(Q.ko||0)*5);
 const rank=score>=85?'S':score>=70?'A':score>=55?'B':'C';
 qBeep('win');await qSay(['おつかれさま！\nいえさがしの たびを クリアした！',`いえずかん：${zc}（この ルートで 見つかるのは 約${reach}こ・ぜんぶで ${QZN}こ）\nのこりHP：${Q.hp}${Q.ko?`\n（たおれた 回数：${Q.ko}）`:''}`,`家づくりの 解像度は……\nランク ${rank}（${score}点）！`,Q.jumped?'（章を えらんで はじめたので、ずかんは 少なめ。\nランクは さいしょから 遊ぶと 上がるよ）':'',{S:'すごい……！ 家づくりの プロの 目線だ。\nサイちゃん、ちょっと 泣いた。',A:'りっぱ！ 落とし穴の ほとんどを 見ぬいた。',B:'いい たびだった。見のがした ずかんは、\nもう一度 あそぶと 見つかるよ。',C:'たいへんな たびだったね……。\nでも、ゲームで 失敗して よかった。\n本番は ここからだ。'}[rank],'（ほかの ルートには、ちがう ワナと ずかんが あるよ。\n全10ルート、ぜんぶ まわれるかな？）']);
 const life=qLife(),hv=QITEM.filter(i=>qHave(i[0])).length,todo=QITEM.filter(i=>!qHave(i[0])&&['lifeplan','loan','koujo','chizu','souba','rent2buy','vs'].includes(i[0]));
 await qSay([`どうぐぶくろは ${hv}/${QITEM.length}。`]);
 if(todo.length)await qSay(['でも……サイちゃんは 見のがさないよ。',`まだ ${todo.slice(0,3).map(x=>x[2]).join('・')}${todo.length>3?' ほか':''}を\nやってないね？`,!life?'とくに ライフプラン診断。\n……ゆびきり、したよね？':'','ゲームの 数字は ざっくり。\nほんものの きみの 数字で、もう一度 たしかめよう。']);
 else await qSay(['だいじな どうぐは ぜんぶ そろってる。\nもう 立派な 家づくりの 先輩だ！','ツールの 結果は「わが家のまとめ」で\n1枚に できるよ。']);
 await qSay(['きみの「ぼうけんのしょ」を\n家づくりカルテに まとめたよ。\n（画面の 下に 出てるよ）']);
 qKarte();
 await qSay(['わからない ことは、重要事項説明や\n契約の 前に、えんりょなく 質問しよう。','さいごに……\n家さがしの たびは、ここからが 本番だ。\nいってらっしゃい！']);
 let c;while((c=await qAsk('どうする？',[['結果を シェアする','share'],['いえずかんを 見る','z'],['べつの ルートで もういちど','re']],'one'))!=='re'){if(c==='share')await qShare(rank,score,zc);else qZukan()}
 const keepZ=Q.zukan;Q=qNew();Q.zukan=keepZ;qSave();qRun();
}
function qKarte(){const el=document.getElementById('qkarte');if(!el)return;const life=qLife(),lt=qTool('loan'),T=qT();
 const lot=Q.type==='oya'?'家族・親族の土地（'+({shiyou:'使用貸借',chidai:'地代を払って借りる',zoyo:'贈与',kau:'買い取り'}[Q.oyaUse]||'—')+'）':T.lots&&T.lots[Q.lot]?T.lots[Q.lot][0].replace(/^[ABC]：/,''):'—';
 const rows=[['めざす家',T.n],['えらんだ'+T.unit,lot],['総予算（ゲームの中）',qm(Q.gold)+'万円'],['自己資金／借入',qm(Q.gold-Q.loan)+'万円／'+qm(Q.loan)+'万円'+(Q.type==='shacho'&&Q.co==='co'?'（会社）':'')],['毎月の返済の目安',(Math.round(Q.monthly*10)/10)+'万円（手取りの'+(n(Q.inp.take)?Math.round(Q.monthly/n(Q.inp.take)*100):'—')+'%）＋'+T.s+'の維持費 約'+T.hold+'万円'],['金利のタイプ',Q.rtype==='flat'?'全期間固定':'変動'],['えらんだ門',Q.gate==='max'?'借りられる額':'返せる額'],['ライフプラン診断',life?life.s.st.t:'まだ'],['住宅ローン診断の無理のない借入',lt?qm(lt.R.ok)+'万円':'まだ']];
 const must=Object.entries(Q.wish).filter(([k,v])=>v==='must').map(([k])=>({eki:'駅まで歩ける',ldk:'広いリビング',kids:'子ども部屋2つ',car:'車2台',work:'在宅ワークの部屋',niwa:'庭',school:'小学校が近い',setsubi:'新しい設備'})[k]);
 el.hidden=false;el.innerHTML=`<h2>家づくりカルテ</h2><p class="qnote">ゲームでえらんだことと、この端末に保存されたツールの結果からまとめています（送信していません）。</p>
 <dl class="qkv">${rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}<div><dt>ぜったいの条件</dt><dd>${esc(must.join('、')||'—')}</dd></div></dl>
 <p class="qnote">どうぐ（使ったツール）：${QITEM.filter(i=>qHave(i[0])).map(i=>i[2]).join('、')||'まだありません'}</p>
 <div class="qact"><a class="qbtn" href="${pageURL('matome')}">わが家のまとめ（ツールの結果を1枚に）</a><a class="qbtn" href="${pageURL('lifeplan')}">ライフプラン診断で確かめる</a><a class="qbtn" href="${pageURL('loan')}">住宅ローン診断で確かめる</a>${SITE.contactUrl?`<a class="qbtn p" href="${esc(SITE.contactUrl)}" target="_blank" rel="noopener">宅建士に相談する（お問い合わせ）</a>`:''}</div>
 <p class="qnote">相談フォームには、このカルテは自動では送られません。相談したいときは、必要なところだけ書き写してください。</p>${typeof houseAd==='function'?houseAd(Q.type==='oya'?'souzoku':'lp','quest_'+(Q.nise?'nise':Q.type||'')):''}`;} /* 自社の広告は「広告」と表示した枠で、カルテの下だけに出す（ゲームの中身には混ぜない） */
function qZukan(){const el=document.getElementById('qzukan');if(!el)return;el.hidden=false;
 el.innerHTML=`<h2>いえずかん <small>${Object.keys(Q.zukan).length}/${QZN}</small></h2><p class="qnote">ルートによって、出てくる ものが ちがいます。ずかんは ルートを かえても 引きつがれます。ぜんぶ うめるには、9つの ルートを まわってみてください。</p><ol class="qzl">${Object.entries(QZ).map(([k,[t,d]])=>Q.zukan[k]?`<li class="on"><b>${t}</b><span>${d}</span></li>`:`<li><b>？？？</b><span>まだ 見ぬいていない</span></li>`).join('')}</ol>`;try{el.scrollIntoView({behavior:'smooth'})}catch(e){}}

const QCH=[qCh1,qCh2,qCh3,qCh4,qCh5,qCh6,qCh7];
const QCHN=['かぞくかいぎの むら','よさんの とりで','物件・土地の もり（家族・親族の土地なら やしき）','ルートごとの 章（ハウスメーカーえらび・中古の ラビリンス・社宅の 塔 など）','けいやくの しろ','ひきわたしの みなと','20年後の みらい'];
/* 章クリアの演出。広告を入れる場合は、AdSense のゲーム広告が承認されたあと qBreak の中で呼ぶ（いまは何もしない） */
const qLv=()=>1+Math.floor(Object.keys(Q.zukan).length/3);
async function qClear(i,got){const T=qT(),nm=['かぞくかいぎの むら','よさんの とりで',T.c3,T.c4,'けいやくの しろ','ひきわたしの みなと'][i]||'';
 const lv=qLv(),lv0=1+Math.floor((Object.keys(Q.zukan).length-got)/3);
 QR.banner={txt:'しょう '+(i+1)+' クリア！',t:0};qBeep('win');
 await qSay([`しょう${i+1}「${nm}」を クリアした！`,got>0?`この 章で 見ぬいた こと：${got}こ`:'この 章では、新しく 見ぬいた ことは なかった。',lv>lv0?`家づくりの かいぞうどが あがった！\nLv ${lv0} → Lv ${lv}`:`家づくりの かいぞうど：Lv ${lv}`]);
 QR.banner=null;await qBreak(i)}
/* 章と章のあいだの「区切り」。AdSense のゲーム広告（Ad Placement API の adBreak）を使うときは、ここで2章に1回まで呼ぶ。
   承認前・審査中は何もしない（広告をゲームの一部に見せない・わざと待たせない） */
function qBreak(i){return Promise.resolve()}
async function qRun(){
 qHud();
 let RP=null;try{RP=JSON.parse(localStorage.getItem(QRK)||'null');localStorage.removeItem(QRK)}catch(e){}
 if(RP&&Array.isArray(RP.log)){QM.rp=RP.log.length?RP.log.slice():null;QM.ff=true;if(RP.seg==='pro'){qSeg('pro');await qPrologue()}}
 else if(!Q.type&&Q.back){Q.back='';qSave();qScene('field',[SAI_A]);await qSay(['おかえり！ どうぐは 手に入ったかな？']);qSeg('pro');await qPrologue()}
 else if(!Q.type){qClearHist();qScene('title');await qSay(['いえさがし クエスト','はじめての 家さがしを、\nサイちゃんと いっしょに 体験しよう。（1ルート 15〜20分・全10ルート）']);const st=await qAsk('',[['はじめる','s'],['章を えらんで はじめる','j']],'one');if(st==='j'){qJumpPanel();await qSay(['画面の 下で、ルートと 章を えらんでね。']);return}qSeg('pro');await qPrologue()}
 else if(Q.type&&Q.ch===0&&!Q.done&&(H0=>H0.cur&&H0.cur.seg==='pro'&&H0.cur.log.length)(qHist())){const H=qHist(),back=Q.back,z=Q.zukan;qScene('field',[SAI_A]);await qSay([back?'おかえり！ どうぐは 手に入ったかな？':'おかえり！ つづきから はじめよう。']);
  Q=JSON.parse(JSON.stringify(H.cur.snap));Q.zukan=Object.assign({},Q.zukan,z);Q.back='';qSave();QM.rp=H.cur.log.slice();qSeg('pro');await qPrologue()}
 else if(Q.ch>0||Q.back){qScene('field',[SAI_A]);const back=Q.back;Q.back='';qSave();
  await qSay([back?'おかえり！ どうぐは 手に入ったかな？':'おかえり！ つづきから はじめよう。',back&&qHave(back)?`${qItemName(back)}、たしかに 受けとった！`:'']);if(back==='lifeplan'&&qLife()){await qScan()}
  /* 章のとちゅうで閉じた場合は、章のはじめの状態から、それまでの選択を早送りで再生して、同じ場面にもどす */
  const H=qHist();if(H.cur&&H.cur.seg===Q.ch&&H.cur.log.length&&!Q.done){const z=Q.zukan;Q=JSON.parse(JSON.stringify(H.cur.snap));Q.zukan=Object.assign({},Q.zukan,z);Q.back='';qSave();QM.rp=H.cur.log.slice()}}
 while(Q.ch<QCH.length){try{localStorage.setItem(QKEY+'-snap',JSON.stringify(Q))}catch(e){}qSeg(Q.ch);await qWalk(Q.ch+1);document.getElementById('qst').textContent=`しょう ${Q.ch+1}/7`;const z0=Object.keys(Q.zukan).length;await QCH[Q.ch]();Q.ch++;qSave();await qRescue();if(Q.ch<QCH.length)await qClear(Q.ch-1,Object.keys(Q.zukan).length-z0)}
 await qEnding();
}

function vQuest(v){
 v.innerHTML=`<div class="quest"><h1 class="qh1">いえさがしクエスト</h1>
 <div class="qcon"><div class="qbez"><div class="qtop"><span><i class="qled"></i>POWER</span><span>IESAGASHI QUEST</span></div>
  <div class="qscr"><canvas id="qcv" width="160" height="144" aria-label="ゲームの画面"></canvas><div class="qflash" id="qflash"></div>
   <div class="qhud" id="qhud" hidden><span>よさん <b id="qg">0</b>万</span><span class="qhp">HP<i><em id="qhpb"></em></i></span><span id="qst">しょう 1/7</span></div></div></div>
  <div class="qmsg" id="qmsg" aria-live="polite"><p id="qtxt">よみこみちゅう……</p><div id="qui"></div><span class="qnx" id="qnx" hidden>▼</span></div>
  <div class="qbar"><span>ずかん <b id="qzc">0/${QZN}</b></span><button type="button" data-qa="zukan">いえずかん</button><button type="button" data-qa="bag">どうぐ</button><button type="button" data-qa="undo">ひとつもどる</button><button type="button" data-qa="redo">この章を やりなおす</button><button type="button" data-qa="jump">章を えらぶ</button><button type="button" data-qa="snd" id="qsnd">おと：${QSNDL[QSND.mode]}</button><button type="button" data-qa="reset">はじめから</button><a href="${pageURL('home')}">サイのまどへ</a></div>
 </div>
 <section class="qpanel" id="qshare" hidden></section><section class="qpanel" id="qkarte" hidden></section><section class="qpanel" id="qzukan" hidden></section>
 <section class="qabout"><h2>このゲームで わかること</h2>
  <p>はじめて家を買う人が、家づくりの順番とお金と落とし穴を、遊びながらひと通り体験できるゲームです。サイのまどの案内役「サイちゃん」と、7つの章を進みます。ほかのツールで保存した結果（ライフプラン診断・住宅ローン診断・地図メモなど）があれば、サイちゃんが読んでコメントします。</p>
  <ol>${QCHN.map((c,i)=>`<li><b>${c}</b>：${['要望に優先順位をつける','「借りられる額」と「返せる額」、金利のタイプ、事前審査','再建築不可・セットバック・ハザード・引き込み・地盤を見ぬく','見積もりの「一式」と付帯工事、支払いの時期とつなぎ融資（買い方で内容が変わります）','手付解除・住宅ローン特約・契約不適合責任の3つの期限','施主検査、諸費用、住宅ローン控除の確定申告、修繕の積み立て','金利の上昇、修繕、子の巣立ちと「売れるか・貸せるか」'][i]}</li>`).join('')}</ol>
  <p>5章の「けいやくの しろ」は、ターン制のボス戦です。契約書の落とし穴に「こたえる」で攻撃し、わからないときは重要事項説明書を「しらべる」、保存したツールの結果を「どうぐ」として使う、重要事項説明で宅建士に「質問する」、いったん「持ちかえる」こともできます。ほんものの契約でも、その場で決めずに持ちかえるのは大切なわざです。選びまちがえたときは、選択肢の下の「ひとつ前の えらびに もどる」か、下の「ひとつもどる」で、何回でも前の選択にもどれます。途中でページを閉じても、次に開いたときは同じ場面から続きます。音楽と効果音は、下の「おと」で切りかえられます（音楽はすべてオリジナルです）。</p>
  <h3>えらべる 10の買い方と、おもに わかること</h3>
  <dl class="qroutes">
   <dt>注文住宅（土地を買って）</dt><dd>接道義務・セットバック・用途地域などの土地の見方、住宅会社の種類と坪単価のわな、見積もりの「一式」と付帯工事、つなぎ融資、間取りのまちがいさがし、家づくりSNSと紹介制度、省エネ基準と住宅ローン控除</dd>
   <dt>注文住宅（家族・親族の土地に）</dt><dd>登記の名義と相続登記、使用貸借、土地の担保提供、親子間の売買、古家の解体、親の判断能力が落ちる前の準備</dd>
   <dt>二世帯住宅</dt><dd>完全同居・一部共用・完全分離の選び方、出したお金と登記の持分、区分登記と相続税の特例、親子リレーローン・ペアローン、光熱費の分担、家を継ぐ子とほかの兄弟</dd>
   <dt>建売住宅</dt><dd>擁壁・がけ条例、旗竿地、内覧で見るところ、未完成の物件を買うときの注意、完成から1年たった未入居の家、「仲介手数料無料」のしくみ</dd>
   <dt>売建（建築条件付き土地）</dt><dd>建築条件の期間と白紙解除、指定の会社との工事の契約、見積もりの「一式」と付帯工事</dd>
   <dt>中古一戸建て（＋リフォーム）</dt><dd>告知事項、床の傾きとインスペクション、越境と境界、検査済証、新耐震と住宅ローン控除、既存住宅売買瑕疵保険、買取再販、残置物と引き渡しの日</dd>
   <dt>新築マンション</dt><dd>モデルルームの見かた、オプション、ローンの実行時金利、修繕積立金の段階増額、完成前に払う手付金の保全、管理組合と管理会社</dd>
   <dt>中古マンション（＋リノベ）</dt><dd>重要事項調査報告書、管理規約（リフォームの制限など）、新耐震と住宅ローン控除、総会の議事録の読みかた</dd>
   <dt>賃貸併用住宅</dt><dd>賃貸の需要の調べかた、住宅ローンを使える条件、サブリース、家賃収入の確定申告</dd>
   <dt>社長・役員の家</dt><dd>役員社宅と賃貸料相当額、豪華社宅、社長の住宅ローン審査、自宅兼事務所の按分</dd>
  </dl>
  <h3>よくある質問</h3>
  <dl class="qfaq">
   <dt>どのくらいで クリアできますか</dt><dd>1つの買い方で15〜20分ほどです。章ごとに区切れるので、途中でやめても、次に開いたときに同じ場面から続きます。</dd>
   <dt>入力した数字は送信されますか</dt><dd>送信しません。進み具合や予算の入力は、この端末のブラウザの中だけに保存されます。</dd>
   <dt>どの買い方から遊べばいいですか</dt><dd>迷ったら「注文住宅（土地を買って）」がいちばん長く、家づくり全体の流れがわかります。決まっている人は、その買い方からどうぞ。いえずかんは、ほかの買い方で遊ぶと増えていきます。</dd>
   <dt>ゲームの数字で 家を買って大丈夫ですか</dt><dd>ゲームの数字は一般的な目安です。実際の予算は「住宅ローン・購入予算診断」や「ライフプラン診断」で、ご自分の数字で確かめてください。</dd>
  </dl>
  <p class="qnote">数字は一般的な目安で、実際の金額や条件は物件・金融機関・契約によって変わります。進み具合や入力は、この端末の中だけに保存されます（送信しません）。絵とセリフはすべてオリジナルです。</p>
  <p class="qnote">参考にした情報：住宅金融支援機構「フラット35利用者調査」、国土交通省「ハザードマップポータルサイト」、各社の家づくりの解説（費用の相場・施主検査・支払いの時期・変動金利のルールなど）、不動産の実務。</p>
 </section></div>`;
 if(!document.getElementById('qfont')){const l=document.createElement('link');l.id='qfont';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=DotGothic16&display=swap';document.head.appendChild(l)}
 if(/jsdom/i.test(navigator.userAgent||'')&&!window.__qtest)return; // 書き出しのときはゲームを動かさない
 const m=document.getElementById('qmsg'),cv=document.getElementById('qcv');m.addEventListener('click',qAdv);cv.addEventListener('click',qAdv);
 const qv=document.querySelector('.quest');['pointerdown','keydown'].forEach(ev=>qv.addEventListener(ev,qUnlock,{once:true}));document.addEventListener('keydown',qUnlock,{once:true});
 document.addEventListener('visibilitychange',()=>{const C=QSND.ctx;if(!C)return;if(document.hidden)C.suspend().catch(()=>{});else if(QSND.unlocked)C.resume().catch(()=>{})});
 if(!QR.raf)QR.raf=requestAnimationFrame(qFrame);
 qRun().catch(e=>{console.error(e)});
}
if(!window.__qEv){window.__qEv=1;
 document.addEventListener('keydown',e=>{if(!document.querySelector('.quest'))return;const bs=[...document.querySelectorAll('#qui button')];if(bs.length&&/^Arrow/.test(e.key)){e.preventDefault();const i=bs.indexOf(document.activeElement),d=e.key==='ArrowDown'||e.key==='ArrowRight'?1:-1;const f=bs[(i<0?0:i+d+bs.length)%bs.length];try{f.focus({preventScroll:true})}catch(er){}qBeep('tick');return}if((e.key==='Enter'||e.key===' ')&&!document.querySelector('#qui button')){e.preventDefault();qAdv()}});
 document.addEventListener('click',e=>{const j=e.target.closest('[data-qj]');if(!j)return;const [t,c]=j.dataset.qj.split(':');const z=Q.zukan;Q=qJumpState(t,+c-1);Q.zukan=z;qSave();qClearHist();track('quest_jump',{type:t,ch:+c});location.reload()});
 document.addEventListener('click',e=>{const a=e.target.closest('[data-qtool]');if(a){Q.back=a.dataset.qtool;qSave();track('quest_tool',{tool:a.dataset.qtool})}});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-qa]');if(!b||!b.closest('.quest'))return;
  if(b.dataset.qa==='zukan')qZukan();
  else if(b.dataset.qa==='bag')qBag();
  else if(b.dataset.qa==='undo')qUndo();
  else if(b.dataset.qa==='jump')qJumpPanel();
  else if(b.dataset.qa==='snd'){QSND.mode={on:'se',se:'off',off:'on'}[QSND.mode];try{localStorage.setItem('sainomado-quest-sound',QSND.mode)}catch(e){}b.textContent='おと：'+QSNDL[QSND.mode];qUnlock();qMusic();if(QSND.on)qBeep('sel')}
  else if(b.dataset.qa==='redo'){let sn=null;try{sn=JSON.parse(localStorage.getItem(QKEY+'-snap')||'null')}catch(e){}if(!sn||!sn.type){toast('まだ やりなおせる 章が ありません');return}
   if(b.dataset.sure){sn.zukan=Object.assign({},sn.zukan,Q.zukan);Q=sn;qSave();{const H=qHist();if(H.cur)H.cur.log=[];qHistSave(H)}location.reload()}else{b.dataset.sure='1';b.textContent='もう一度おすと この章の はじめへ';setTimeout(()=>{b.textContent='この章を やりなおす';delete b.dataset.sure},3000)}}
  else if(b.dataset.qa==='reset'){if(b.dataset.sure){Q=qNew();qSave();qClearHist();location.reload()}else{b.dataset.sure='1';b.textContent='もう一度おすと はじめから';setTimeout(()=>{b.textContent='はじめから';delete b.dataset.sure},3000)}}});
}
