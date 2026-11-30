/* ---------- 家を買う スタートガイド（start） ----------
   はじめて家を買う人が、買い方を選び、順番（ダンドリ）を確かめ、総予算を出し、要望を整理するための書き込み式のページ。
   ・チェック・入力はこの端末（localStorage）にだけ保存し、送信しない
   ・冒頭の動画は音なしのループ。動きを減らす設定の人には止めた絵を出す */
const STKEY='sainomado-start-v1';
const STDEF={type:'chumon',done:{},wish:{},memo:'',bud:{sav:600,live:25,keep:6,newl:100,gift:0,rent:9,park:0.5,plus:1,hold:'',rate:'',yrs:35,take:40,land:40,reno:300}};
let ST=null;try{ST=JSON.parse(localStorage.getItem(STKEY)||'null')}catch(e){}
if(!ST||typeof ST!=='object')ST=JSON.parse(JSON.stringify(STDEF));
ST.bud=Object.assign({},STDEF.bud,ST.bud||{});ST.done=ST.done||{};ST.wish=ST.wish||{};
const stSave=()=>{try{localStorage.setItem(STKEY,JSON.stringify(ST))}catch(e){}};

/* ---- 絵（線のアイコンと、買い方のイラスト） */
const STI={
 talk:'<path d="M4 6h11a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M19 9h1a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1v2l-3-2"/><path d="M6 10.5h7M6 13h4"/>',
 yen:'<circle cx="12" cy="12" r="9"/><path d="M8.5 7.5 12 12l3.5-4.5M12 12v5M9 12.5h6M9 15h6"/>',
 pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/>',
 crane:'<path d="M3 21h18M6 21V5l12 2M6 5l4 4M14 7v4"/><path d="M12 21v-6l4-3 4 3v6"/>',
 sign:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 15h4"/><path d="M9 19c1.5-1.5 2.5-1.5 3 0s1.5 1 3-.5"/>',
 bank:'<path d="M3 9 12 4l9 5M4 20h16M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/>',
 hammer:'<path d="m14 6 4 4M12.5 7.5l4 4-2 2-4-4z"/><path d="M11 9 3.5 16.5a1.8 1.8 0 0 0 2.5 2.5L13.5 11.5"/><path d="M16 4.5 19.5 8"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l2.5 2.5M14 9l2 2"/>',
 heart:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M12 18s-3.5-2.2-3.5-4.4A1.9 1.9 0 0 1 12 12.4a1.9 1.9 0 0 1 3.5 1.2C15.5 15.8 12 18 12 18z"/>',
 road:'<path d="M5 21 9 3M19 21 15 3M12 5v2M12 11v2M12 17v2"/>',
 quake:'<path d="M3 12h3l2-5 3 10 3-8 2 3h5"/>',
 docx:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M10 12l5 5M15 12l-5 5"/>',
 field:'<path d="M3 20h18M5 20c1-4 3-6 7-6s6 2 7 6"/><path d="M8 14V9M12 14V7M16 14V9M8 9c-1.5 0-2-1-2-2M12 7c1.5 0 2-1 2-2M16 9c1.5 0 2-1 2-2"/>',
 tap:'<path d="M4 9h9a3 3 0 0 1 3 3v2M4 7v4M16 14v1"/><path d="M16 18c0 1.1-.9 2-2 2s-2-.9-2-2 2-3.5 2-3.5"/><path d="M8 9V5h3"/>',
 tank:'<rect x="4" y="9" width="16" height="10" rx="3"/><path d="M8 9V6h8v3M4 14h16"/>',
 wall:'<path d="M3 20h18M3 20V9l8-5v16M11 8h10M11 12h10M11 16h10M15 8v4M19 12v4M15 16v4"/>',
 wave:'<path d="M3 15c2 0 2-2 4.5-2S10 15 12 15s2-2 4.5-2S19 15 21 15M3 19c2 0 2-2 4.5-2S10 19 12 19s2-2 4.5-2S19 19 21 19"/><path d="M8 10 12 5l4 5"/>',
 walk:'<circle cx="13" cy="4.5" r="1.8"/><path d="m9 21 2.5-6L14 17v4M11.5 15l1-6-3 1.5L8 13M12.5 9l2.5 3 3 1"/>',
 shield:'<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
 kids:'<circle cx="8" cy="6" r="2.2"/><circle cx="16.5" cy="8.5" r="1.8"/><path d="M4.5 20v-6a3.5 3.5 0 0 1 7 0v6M14 20v-4.5a2.5 2.5 0 0 1 5 0V20"/>',
 trend:'<path d="M3 20h18M5 16l4-4 3 3 7-7M15 8h4v4"/>',
 flyer:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8 7h8M8 10h5M8 14h8M8 17h3"/>',
 build:'<path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 7h3M8 10h3M8 13h3M8 16h3M16.5 12h1M16.5 15h1"/>',
 swap:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
 print:'<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3"/><rect x="7" y="14" width="10" height="7"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>'
};
const sti=(k,sz=22)=>`<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${STI[k]}</svg>`;
// 買い方のイラスト（120×90）
const START={
 chumon:`<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="8" y="76" width="104" height="4" rx="2" fill="#f0e2cf"/><path d="M22 76V20h4v56M24 20h52M24 24l10-4M60 20v14" stroke="#16706a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M57 34h6l-3 6z" fill="#d9622b"/><rect x="46" y="48" width="40" height="28" rx="2" fill="#fff" stroke="#16706a" stroke-width="2.4"/><path d="M42 50 66 34l24 16" fill="#ffe2c8" stroke="#d9622b" stroke-width="2.4" stroke-linejoin="round"/><path d="M52 56h8v8h-8zM72 56h8v8h-8z" fill="#e5f1ec" stroke="#16706a" stroke-width="1.6"/><path d="M90 70l14-14M94 56h10v10" stroke="#16706a" stroke-width="2" fill="none" stroke-dasharray="3 3"/></svg>`,
 tateuri:`<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="6" y="76" width="108" height="4" rx="2" fill="#f0e2cf"/>${[10,44,78].map((x,i)=>`<path d="M${x} 50 ${x+16} 36l16 14v26H${x}z" fill="${i===1?'#ffe2c8':'#fff'}" stroke="#16706a" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x+11} 76V64h10v12" fill="#e5f1ec" stroke="#16706a" stroke-width="1.8"/>`).join('')}<path d="M60 36V16" stroke="#75665b" stroke-width="2"/><path d="M60 16h18l-4 5 4 5H60" fill="#d9622b"/></svg>`,
 chuko:`<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="8" y="76" width="104" height="4" rx="2" fill="#f0e2cf"/><path d="M26 46 56 24l30 22v30H26z" fill="#fff" stroke="#16706a" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 50 56 22l36 28" fill="none" stroke="#d9622b" stroke-width="3" stroke-linecap="round"/><rect x="34" y="52" width="14" height="12" fill="#e5f1ec" stroke="#16706a" stroke-width="1.6"/><rect x="62" y="56" width="12" height="20" fill="#ffe2c8" stroke="#16706a" stroke-width="1.6"/><path d="M90 30l8 8M88 40l12-12M96 22l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" stroke="#d9622b" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
 mansion:`<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="8" y="76" width="104" height="4" rx="2" fill="#f0e2cf"/><rect x="34" y="12" width="40" height="64" rx="2" fill="#fff" stroke="#16706a" stroke-width="2.4"/>${[0,1,2,3,4].map(r=>[0,1,2].map(c=>`<rect x="${39+c*11}" y="${18+r*11}" width="7" height="6" fill="${r===2&&c===1?'#ffe2c8':'#e5f1ec'}"/>`).join('')).join('')}<rect x="74" y="40" width="26" height="36" rx="2" fill="#ffe2c8" stroke="#16706a" stroke-width="2.2"/><path d="M80 48h4M90 48h4M80 58h4M90 58h4" stroke="#16706a" stroke-width="2"/><circle cx="20" cy="62" r="10" fill="#4fae8f"/><path d="M20 72v4" stroke="#8a6a4f" stroke-width="3"/></svg>`
};

/* ---- 買い方 */
const STTYPES={
 chumon:{n:'注文住宅（土地から）',s:'注文住宅',d:'土地を探して、建築会社と一から建てる。間取りも設備も自由に決められるぶん、いちばん手間と時間がかかります。',m:[3,1,1,1],term:'10か月〜1年半',cost:8,hold:2.5,pros:'間取り・性能・デザインを自分たちで決められる',cons:'総額が膨らみやすく、土地と建物の両方に判断が要る'},
 tateuri:{n:'建売住宅（新築一戸建て）',s:'建売住宅',d:'土地と建物をセットで買う新築。完成した家を見て決められて、価格もはっきりしています。',m:[1,2,3,3],term:'3〜6か月',cost:6,hold:2.5,pros:'価格が明確。完成物件なら見てから買えてすぐ住める',cons:'間取りや仕様は選べないことが多い'},
 chuko:{n:'中古一戸建て（＋リフォーム）',s:'中古一戸建て',d:'すでにある家を買って、必要に応じてリフォーム。同じ予算で広さや立地を取りやすい買い方です。',m:[2,3,2,2],term:'3〜6か月（＋工事1〜3か月）',cost:8,hold:3,pros:'同じ予算で、より広く・より便利な場所を選びやすい',cons:'建物の状態や「安い理由」を見極める目が要る'},
 mansion:{n:'マンション（新築・中古）',s:'マンション',d:'駅に近い立地や、管理を任せられる気楽さが魅力。毎月の管理費・修繕積立金も予算に入れて考えます。',m:[1,2,3,3],term:'3〜6か月（新築は完成待ちも）',cost:7,hold:4.5,pros:'立地・防犯・管理の手軽さ。中古は管理の実績を見て選べる',cons:'管理費・修繕積立金がずっと続き、駐車場代がかかることも'}
};
const STMETER=['間取りの自由度','価格の抑えやすさ','入居までの早さ','手間の少なさ'];

/* ---- ダンドリ（9ステップ。買い方によって出すものを変える） */
const STSTEPS=[
 {id:'kimeru',ic:'talk',t:'家族で「どんな暮らしをしたいか」を決める',term:'2週間〜1か月',
  todo:[['k1','今の住まいの不満と、新しい家でかなえたいことを家族それぞれ書き出す'],['k2','通勤・通学・保育園・実家との距離など、エリアの条件を決める'],['k3','買い方（注文・建売・中古・マンション）の候補を絞る'],['k4','いつまでに住みたいか（入学・更新の時期など）を決める']],
  memo:'全部の希望がかなう家は、予算内にはまずありません。条件に「必須」「できれば」「なくていい」の3段階をつけておくと、物件を見たときに迷いません（このページの「要望の整理」で書き込めます）。',go:[['wish','要望を整理する']]},
 {id:'yosan',ic:'yen',t:'予算を決める（借りられる額ではなく、返せる額で）',term:'2週間',
  todo:[['y1','貯金から、手元に残す生活費（半年〜1年分）を引いて、自己資金を出す'],['y2','親からの援助があるか確かめる（贈与の非課税は申告が必要）'],['y3','毎月の返済額を、手取りの20〜25%以内で決める'],['y4','金利が上がっても払えるかを、金額で確かめる'],['y5','金融機関の事前審査を受ける']],
  memo:'「いくら借りられるか」は銀行が決めますが、「いくらなら返せるか」は家族にしかわかりません。事前審査は物件が決まる前でも受けられるので、先に通しておくと、気に入った物件にすぐ申し込めます。',go:[['budget','総予算を計算する'],['#loan','住宅ローン・購入予算診断'],['#lifeplan','ライフプラン診断'],['#zoyo','住宅資金の贈与税']]},
 {id:'sagasu',ic:'pin',t:'エリアと物件（土地）を探す',term:'1〜6か月',
  todo:[['s1','ポータルサイトで、希望エリアの相場をつかむ'],['s2','気になる物件・土地を地図にメモして、ハザードマップを重ねる'],['s3','平日と休日、昼と夜に現地を歩いてみる'],['s4','販売図面の「取引態様」と「備考欄」まで読む'],['s5','建築会社に、その土地で希望の家が建つか見てもらう',['chumon']],['s6','建物の状態を確かめる（インスペクションの利用も）',['chuko']],['s7','修繕積立金の額・長期修繕計画・管理の状態を確かめる',['mansion']]],
  memo:'相場より安い物件には、必ず理由があります。再建築できない、旧耐震、私道や擁壁の負担、浸水の想定など、「安さの正体」を先に確かめましょう（このページの「見極めのポイント」にまとめています）。',memoT:{chumon:'土地は、建ぺい率・容積率・高さの制限、道路との関係、上下水道の引き込み、地盤や擁壁で、建てられる家と追加の費用が大きく変わります。土地の値段だけで決めず、建物と合わせた総額で比べましょう。'},go:[['#chizu','住まいの地図メモ'],['#souba','売却相場の目安'],['#chuko','中古住宅チェックシート'],['check','見極めのポイント']]},
 {id:'kaisha',ic:'crane',t:'建築会社を選び、プランと見積もりを比べる',term:'1〜3か月',only:['chumon'],
  todo:[['c1','気になる会社の見学会・モデルハウスに行く（良かった点・気になった点をメモ）'],['c2','2〜3社に、同じ要望でプランと見積もりを頼む'],['c3','見積もりの「一式」の中身と、別になっている工事（地盤改良・外構・給排水など）を確かめる'],['c4','標準の設備とオプションの境目を確かめる'],['c5','アフター点検の時期と内容を確かめる']],
  memo:'見積もりは合計金額より、「何が入っていて、何が入っていないか」で比べます。外構・地盤改良・給排水の引き込み・照明・カーテンは、本体の価格と別になっていることが多い項目です。'},
 {id:'keiyaku',ic:'sign',t:'申し込み・契約',term:'2週間〜1か月',
  todo:[['p1','購入申込書（買付証明書）を出し、価格や条件を相談する'],['p2','重要事項説明書の写しを、契約の数日前にもらって読んでおく'],['p3','契約不適合責任の通知期間・手付解除の期限・住宅ローン特約の期限を確かめる'],['p4','売買契約を結び、手付金を払う'],['p5','工事請負契約は、図面・仕様書・見積書が確定してから結ぶ',['chumon']]],
  memo:'重要事項説明は、契約の前に宅地建物取引士が説明するものですが、当日に初めて読むと、とても読み切れません。数日前に写しをもらい、わからないところに印をつけて質問しておくのがおすすめです。'},
 {id:'loan',ic:'bank',t:'住宅ローンの本審査・契約',term:'2週間〜1か月',
  todo:[['l1','本審査を申し込む（源泉徴収票・住民票・印鑑証明書などを用意）'],['l2','金利のタイプ（変動・固定）と返済期間を決める'],['l3','団体信用生命保険の保障の範囲を確かめる'],['l4','ローンの契約（金銭消費貸借契約）を結ぶ'],['l5','着工金・中間金をどう払うか（つなぎ融資・分割実行）を決める',['chumon']]],
  memo:'本審査が終わるまでは、車のローンやカードの分割払いを新しく始めないようにしましょう。審査の結果が変わることがあります。',go:[['#koujo','住宅ローン控除の目安'],['#prepay','繰上げ返済シミュレーター']]},
 {id:'kouji',ic:'hammer',t:'工事（着工〜完成）',term:'4〜6か月',only:['chumon','chuko'],termT:{chuko:'1〜3か月'},tT:{chuko:'リフォーム工事'},
  todo:[['w1','着工前に、近所へあいさつをする',['chumon']],['w2','着工金・中間金の支払い時期と金額を確かめる',['chumon']],['w3','工事中の現場を見に行き、気になる点は担当者に伝える',['chumon']],['w4','リフォームの内容と見積もりを確定する',['chuko']],['w5','引き渡しから工事・入居までの日程を組む（仮住まいの要否も）',['chuko']],['w6','カーテン・照明・家具・家電のサイズを測って準備する']],
  memo:'工事中は、図面ではわからなかったことに気づく時期です。コンセントの位置や棚の高さなど、変えられるうちに伝えましょう。あとからの変更は、追加の費用と日数がかかります。'},
 {id:'hikiwatashi',ic:'key',t:'引き渡し・入居',term:'1か月',
  todo:[['h1','引き渡し前に立ち会い、傷・不具合・設備の動きを確かめる'],['h2','残りの代金を払い、登記をする（司法書士が手続き）'],['h3','火災保険・地震保険の内容を決める'],['h4','引っ越し、住所変更、ライフライン（電気・ガス・水道・ネット）の手続き']],
  memo:'立ち会いで見つけた傷や不具合は、写真を撮って、いつまでに直すかを書面で残してもらいましょう。住み始めてからだと、もとからあったものか区別がつきにくくなります。',go:[['#chukai','仲介手数料の計算']]},
 {id:'nyukyo',ic:'heart',t:'住み始めてから',term:'1年目〜',
  todo:[['n1','1年目は、住宅ローン控除の確定申告をする（会社員は2年目から年末調整）'],['n2','親から援助を受けたら、翌年に贈与税の申告をする'],['n3','不動産取得税の通知と、軽減の手続きを確かめる'],['n4','定期点検を受け、修繕費の積み立てを始める']],
  memo:'住宅ローン控除は、1年目に自分で確定申告をしないと始まりません。2〜3月の申告の時期に、ローンの残高証明書や登記事項証明書がそろっているか確かめておきましょう。',go:[['#koujo','住宅ローン控除の目安'],['after','入居後の手入れ']]}
];
const stSteps=t=>STSTEPS.filter(s=>!s.only||s.only.includes(t));
const stTodos=(s,t)=>s.todo.filter(x=>!x[2]||x[2].includes(t));
function stCount(t){const ts=stSteps(t).flatMap(s=>stTodos(s,t));return {all:ts.length,done:ts.filter(x=>ST.done[x[0]]).length}}

/* ---- 要望の整理 */
const STWISH=[
 ['立地・まわり',['駅まで歩ける','車2台以上とめられる','小学校が近い','実家が近い','スーパー・病院が近い','災害の想定が少ない','静かな住宅街']],
 ['広さ・間取り',['個室の数（子ども部屋など）','広いLDK','畳の部屋・畳コーナー','在宅ワークの部屋','たっぷりの収納','洗う・干す・しまうが近い家事動線','階段の少ない暮らし（平屋など）']],
 ['設備・性能',['断熱・省エネの性能','耐震の性能','太陽光発電','食洗機','浴室乾燥機','床暖房','EVの充電']],
 ['外まわり',['日当たり','庭','ウッドデッキ・テラス','カーポート・外構','眺め']],
 ['お金・将来',['毎月の住居費を今より上げない','将来売りやすい・貸しやすい','修繕費が少ない','親との同居・近居に対応','ペットと暮らせる']]
];
const STWV=['','must','want','no'], STWL={must:'必須',want:'できれば',no:'なくていい'};

/* ---- 見極めのポイント（安いには理由がある） */
const STPIT=[
 ['road','再建築できない','建築基準法の道路に2m以上接していないと、建て替えができません。価格は安くても、ローンが組みにくく売るときも苦労します。'],
 ['quake','旧耐震の建物','1981年5月以前に建築確認を受けた建物は、今の耐震基準より前の設計です。補強の費用と、住宅ローン控除が使えるかを確かめます。'],
 ['docx','法令に合っていない建物','増築で建ぺい率をこえている、確認を受けていないなど。住宅ローンが通らないことがあります。'],
 ['field','市街化調整区域','原則として家を建てにくい区域です。建て替えや売却に条件がつき、ローンが出にくいこともあります。'],
 ['tap','私設の水道','地域で管理する水道は、組合費や修繕の負担、将来の公営化の負担金がかかることがあります。'],
 ['tank','浄化槽（下水道なし）','点検・清掃の費用が毎年かかります。将来、下水道につなぐときの負担金も確かめます。'],
 ['wall','造成地・擁壁','高低差のある土地は、擁壁の状態と作り直しの費用が大きなポイント。古い擁壁は建て替えのときに問題になることも。'],
 ['wave','浸水・土砂災害の想定','ハザードマップで、洪水・土砂災害・津波などの想定を確かめます。過去の浸水の有無も聞いておきましょう。']
];
const STEYE=[['walk','利便性','駅・バス、スーパー、病院、役所'],['shield','安全性','歩道・街灯・見通し、ハザード'],['kids','子育て','学校・保育園・公園・小児科'],['trend','将来性','用途地域・まちの計画・売りやすさ']];

/* ---- 入居後の手入れの目安（木造一戸建て） */
const STMAINT=[['屋根','塗装 10〜15年／葺き替え 25〜30年','r'],['外壁','目地の打ち替え・塗装 10〜15年','w'],['ベランダ','防水の点検・やり直し 10〜15年','b'],['給湯器','交換 10〜15年','g'],['水まわり','キッチン・浴室・トイレの交換 15〜25年','m'],['内装','クロスの張り替え 10〜15年／床 20〜30年','i'],['シロアリ','防蟻処理 5年ごと','t']];

/* ---- 計算 */
const stPV=(m,r,n)=>{const i=r/1200;return i?m*(1-Math.pow(1+i,-n))/i:m*n};
const stPMT=(p,r,n)=>{const i=r/1200;return i?p*i/(1-Math.pow(1+i,-n)):p/n};
const stN=v=>{const x=parseFloat(String(v).replace(/[^\d.\-]/g,''));return isFinite(x)?x:0};
const stF=v=>Math.round(v).toLocaleString('ja-JP');
function stCalc(){
 const b=ST.bud,T=STTYPES[ST.type];
 const rate=b.rate===''?CFG.loanRates.hendo:stN(b.rate), hold=b.hold===''?T.hold:stN(b.hold), yrs=Math.max(1,Math.min(50,stN(b.yrs)||35));
 const A=Math.max(0,stN(b.sav)-stN(b.live)*stN(b.keep)-stN(b.newl)+stN(b.gift));
 const B=Math.max(0,stN(b.rent)+stN(b.park)+stN(b.plus)-hold);
 const C=Math.floor(stPV(B,rate,yrs*12)/10)*10;
 const total=A+C, cr=T.cost/100;
 let parts;
 if(ST.type==='chumon'){const base=total/(1+cr),land=base*Math.min(90,Math.max(0,stN(b.land)))/100,bld=base-land;parts=[['土地',land,'land'],['建物の本体',bld*.78,'body'],['付帯工事・外構',bld*.22,'sub'],['諸費用',total-base,'cost']]}
 else if(ST.type==='chuko'){const reno=Math.min(total,stN(b.reno)),base=(total-reno)/(1+cr);parts=[['物件の価格',base,'land'],['リフォーム',reno,'sub'],['諸費用',total-reno-base,'cost']]}
 else{const base=total/(1+cr);parts=[['物件の価格',base,'land'],['諸費用',total-base,'cost']]}
 const take=stN(b.take), ratio=take>0?B/take*100:0;
 return {A,B,C,total,rate,hold,yrs,parts,ratio};
}

/* ---- 画面 */
function vStart(v){
 const T=STTYPES[ST.type],c=stCount(ST.type),B=window.BASE||'';
 v.innerHTML=`<div class="st">
 <section class="sthero" aria-label="家を買う スタートガイド">
  <video class="sthero-v" autoplay muted loop playsinline preload="metadata" poster="${B}assets/start/poster.webp" aria-hidden="true" tabindex="-1"><source src="${B}assets/start/hero.mp4" type="video/mp4"></video>
  <div class="sthero-in wrap">
   <div class="crumb st-crumb"><a href="#home">サイのまど</a> › 家を買う スタートガイド</div>
   <p class="st-k">家を買う スタートガイド｜書き込み式</p>
   <h1>はじめての家探し、<br><em>迷わない順番</em>で。</h1>
   <p class="st-lead">買い方を選んで、やることにチェック。総予算と、家族の要望もここで書き出せます。不動産の実務の目線で、「安いには理由がある」見極め方までまとめました。</p>
   <div class="st-acts"><button type="button" class="btn primary big" data-st="jump" data-to="st-type">はじめる</button><button type="button" class="btn big st-ghost" data-st="jump" data-to="st-budget">総予算をすぐ出す</button></div>
   <ul class="st-stats"><li><b>4</b><span>つの買い方</span></li><li><b>${STSTEPS.length}</b><span>つのステップ</span></li><li><b id="st-pct">${c.all?Math.round(c.done/c.all*100):0}</b><span>% 完了</span></li></ul>
   <p class="st-safe">✓ チェックと入力は、この端末の中だけに保存されます（送信しません）</p>
  </div>
 </section>
 <nav class="stnav" aria-label="このページの目次"><div class="wrap stnav-in">
  ${[['st-type','1','買い方'],['st-flow','2','ダンドリ'],['st-budget','3','総予算'],['st-wish','4','要望'],['st-check','5','見極め'],['st-after','6','入居後']].map(([id,n,t])=>`<button type="button" data-st="jump" data-to="${id}"><i>${n}</i>${t}</button>`).join('')}
  <span class="stnav-ring" title="チェックの進み具合"><svg viewBox="0 0 36 36" width="30" height="30"><circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" stroke-width="4"/><circle id="st-ring" cx="18" cy="18" r="15" fill="none" stroke="var(--coin)" stroke-width="4" stroke-linecap="round" stroke-dasharray="94.2" stroke-dashoffset="${94.2*(1-(c.all?c.done/c.all:0))}" transform="rotate(-90 18 18)"/></svg></span>
 </div></nav>

 <section class="stpart" id="st-type"><div class="wrap">
  <header class="sth rv"><span class="st-part">PART 1</span><h2>まず、どの買い方にする？</h2><p>買い方で、かかる時間も、お金の内訳も、やることも変わります。選ぶと、下のダンドリと総予算がその買い方に切り替わります（あとから変えても大丈夫です）。</p></header>
  <div class="sttypes" role="radiogroup" aria-label="買い方">${Object.entries(STTYPES).map(([k,t])=>`<button type="button" class="sttype rv" role="radio" aria-checked="${ST.type===k}" data-st="type" data-k="${k}"><span class="sttype-art">${START[k]}</span><b>${t.n}</b><span class="sttype-d">${t.d}</span><span class="stmeter">${STMETER.map((m,i)=>`<span><small>${m}</small><i>${[1,2,3].map(j=>`<em class="${j<=t.m[i]?'on':''}"></em>`).join('')}</i></span>`).join('')}</span><span class="sttype-term">入居までの目安 <b>${t.term}</b></span></button>`).join('')}</div>
  <div class="stcmp rv"><table class="cf fit"><thead><tr><th></th>${Object.values(STTYPES).map(t=>`<th>${t.s}</th>`).join('')}</tr></thead><tbody>
   <tr><th>良いところ</th>${Object.values(STTYPES).map(t=>`<td>${t.pros}</td>`).join('')}</tr>
   <tr><th>気をつけたいこと</th>${Object.values(STTYPES).map(t=>`<td>${t.cons}</td>`).join('')}</tr>
   <tr><th>諸費用の目安</th>${Object.values(STTYPES).map(t=>`<td>物件価格の${t.cost}%前後</td>`).join('')}</tr>
   <tr><th>買ったあと毎月かかるお金</th>${Object.values(STTYPES).map(t=>`<td>月${t.hold}万円前後〜</td>`).join('')}</tr>
  </tbody></table><p class="unit">諸費用・毎月かかるお金は一般的な目安です。毎月のお金は、固定資産税と修繕の積み立て（マンションは管理費・修繕積立金）を含みます。</p></div>
  <div class="stnote rv"><b>「どれが正解か」より「わが家の軸」で。</b>耐震・断熱・立地・返せる予算には、正解に近い基準があります。そこから先は、車や服と同じで「好き」で選んでいい世界です。家は一生ものとは限りません。子どもが巣立てば、必要な家も変わります。</div>
 </div></section>

 <section class="stpart alt" id="st-flow"><div class="wrap">
  <header class="sth rv"><span class="st-part">PART 2</span><h2>やることを、順番にチェック</h2><p id="st-flowlead"></p></header>
  <div class="stprog rv"><div class="stprog-bar"><i id="st-bar"></i></div><span id="st-cnt"></span></div>
  <ol class="stflow" id="st-steps"></ol>
 </div></section>

 <section class="stpart" id="st-budget"><div class="wrap">
  <header class="sth rv"><span class="st-part">PART 3</span><h2>総予算 ＝ 自己資金 ＋ 返せる借入額</h2><p>家の予算は「いくら借りられるか」からではなく、「毎月いくらなら返せるか」から逆算します。数字を入れると、その場で計算します。</p></header>
  <div class="stbud">
   <div class="stcalc rv">
    <div class="stbox"><h3><span class="stb">A</span>自己資金</h3>
     ${stIn('sav','いまの貯金','万円')}${stIn('live','毎月の生活費','万円')}
     <label class="stin"><span>手元に残す期間</span><select data-stb="keep">${[3,6,12].map(n=>`<option value="${n}"${+ST.bud.keep===n?' selected':''}>${n}か月分</option>`).join('')}</select></label>
     ${stIn('newl','引っ越し・家具・家電','万円')}${stIn('gift','親などからの援助','万円')}
     <p class="stf">貯金 − 生活費×期間 − 引っ越しなど ＋ 援助 ＝ <b id="st-A"></b></p></div>
    <div class="stbox"><h3><span class="stb">B</span>毎月返せる額</h3>
     ${stIn('rent','いまの家賃','万円/月')}${stIn('park','駐車場代','万円/月')}${stIn('plus','家のために上乗せできる額','万円/月')}${stIn('hold','買ったあと毎月かかるお金','万円/月','st-holdp')}
     <p class="stf">家賃 ＋ 駐車場 ＋ 上乗せ − 毎月かかるお金 ＝ <b id="st-B"></b></p></div>
    <div class="stbox"><h3><span class="stb">C</span>返せる借入額</h3>
     ${stIn('rate','金利','%','st-ratep')}${stIn('yrs','返済期間','年')}${stIn('take','世帯の手取り月収','万円/月')}
     <p class="stf">Bの額を、この金利・期間で返せる借入額 ＝ <b id="st-C"></b></p></div>
    <div class="stbox" id="st-typein"></div>
   </div>
   <div class="stres rv" aria-live="polite">
    <p class="stres-k">わが家の総予算の目安</p>
    <p class="stres-big"><b class="num" id="st-T">0</b><span>万円</span></p>
    <p class="stres-eq"><span>A 自己資金 <b id="st-A2"></b></span><span>＋</span><span>C 借入 <b id="st-C2"></b></span></p>
    <div class="ststack" id="st-stack"></div>
    <ul class="stlegend" id="st-legend"></ul>
    <div class="stgauge"><div class="stgauge-h"><span>返済が手取りに占める割合</span><b id="st-ratio"></b></div><div class="stgauge-bar"><i id="st-gauge"></i><span class="g1"></span><span class="g2"></span></div><p class="unit">目安は手取りの20〜25%以内。教育費や車の買い替えがある家庭は、低めにしておくと安心です。</p></div>
    <div id="st-warn"></div>
    <h4>金利が上がったら、毎月の返済は？</h4>
    <table class="cf fit stup" id="st-up"></table>
    <p class="unit">元利均等・ボーナス返済なし。変動金利は、5年間は返済額が変わらない・上がっても1.25倍までといった決まりがある場合もありますが、そのぶん利息の支払いが後ろに回るだけで、なくなるわけではありません。</p>
   </div>
  </div>
  <details class="sthy rv"><summary>毎月の返済額と借入額の早見表を見る</summary><div id="st-hy"></div></details>
  <div class="stmoney rv">
   <h3>見落としがちなお金</h3>
   <div class="stmoney-g">
    <div><b>諸費用は現金で</b><p>仲介手数料、登記費用、ローンの手数料、火災保険、印紙代など。新築で物件価格の3〜7%、中古で6〜10%が目安で、現金で払うものが多くあります。</p></div>
    <div><b>注文住宅は、払う時期が分かれる</b><p>土地代、建物の契約金・着工金・中間金・残金と、何回かに分けて払います。住宅ローンは原則、完成・引き渡しのときに出るので、それより前の支払いは自己資金か、つなぎ融資・分割実行で用意します。</p></div>
    <div><b>買ったあとも毎年かかる</b><p>固定資産税・都市計画税、修繕の積み立て、マンションなら管理費・修繕積立金と駐車場代。家賃と比べるときは、ここまで入れて比べます。</p></div>
    <div><b>使える制度は使う</b><p>住宅ローン控除、省エネ住宅の補助金、親からの援助の非課税など。省エネの性能が高い家ほど有利な制度が多く、申告や申請が必要なものばかりです。</p></div>
   </div>
   <div class="stlinks">${[['#loan','住宅ローン・購入予算診断','年収から、無理のない借入額'],['#rent2buy','家賃と同じ返済で買える家','今の家賃から逆算'],['#koujo','住宅ローン控除の目安','毎年いくら戻るか'],['#zoyo','住宅資金の贈与税の目安','親からの援助の非課税'],['#lifeplan','ライフプラン診断','95歳までの家計で確かめる']].map(([h,t,d])=>`<a class="stlink" href="${h}"><b>${t}</b><small>${d}</small><span>→</span></a>`).join('')}</div>
  </div>
 </div></section>

 <section class="stpart alt" id="st-wish"><div class="wrap">
  <header class="sth rv"><span class="st-part">PART 4</span><h2>家族の要望を整理する</h2><p>項目を押すたびに「必須 → できれば → なくていい」と切り替わります。家族で1つずつ話しながら決めると、家を見に行ったときの判断が早くなります。</p></header>
  <div class="stwish rv" id="st-wishg"></div>
  <label class="stmemo rv"><span>家族のひとこと・ゆずれないこと</span><textarea data-stm="1" rows="3" placeholder="例：子どもが小学校に上がる前に引っ越したい。夫は書斎、妻は広いキッチンが希望">${esc(ST.memo||'')}</textarea></label>
  <div class="stsum rv" id="st-sum"></div>
 </div></section>

 <section class="stpart" id="st-check"><div class="wrap">
  <header class="sth rv"><span class="st-part">PART 5</span><h2>見極めのポイント</h2><p>不動産の実務で、契約の前に必ず確かめていることをまとめました。物件探しの途中で見返してください。</p></header>
  <h3 class="sth3 rv">「安い」には、必ず理由がある</h3>
  <div class="stpits">${STPIT.map(([ic,t,d])=>`<div class="stpit rv"><span class="stpit-ic">${sti(ic,26)}</span><b>${t}</b><p>${d}</p></div>`).join('')}</div>
  <h3 class="sth3 rv">まちは「4つの目線」で歩く</h3>
  <div class="steyes">${STEYE.map(([ic,t,d])=>`<div class="steye rv"><span>${sti(ic,30)}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
  <p class="stnote2 rv">平日と休日、朝と夜で、同じ場所でも印象は変わります。通勤・通学・保育園のお迎えなど、家族それぞれの毎日の動きで「良い立地」を考えましょう。隣の家や空き地の様子も、住んでからでは変えられません。</p>
  <div class="stfly rv">
   <div class="stfly-art" aria-hidden="true"><svg viewBox="0 0 220 280"><rect x="6" y="6" width="208" height="268" rx="8" fill="#fff" stroke="#f0e2cf" stroke-width="2"/><rect x="18" y="18" width="120" height="16" rx="3" fill="#e5f1ec"/><rect x="146" y="18" width="56" height="16" rx="3" fill="#ffe2c8"/><rect x="18" y="44" width="110" height="82" rx="4" fill="#fbf0e2"/><path d="M40 110 73 70l33 40z" fill="#e5f1ec"/><rect x="136" y="44" width="66" height="82" rx="4" fill="#fbf0e2"/><path d="M142 60h54M142 72h40M142 84h54M142 96h30" stroke="#d8c8b4" stroke-width="4" stroke-linecap="round"/><path d="M18 142h184M18 156h150M18 170h184M18 184h120" stroke="#eadccb" stroke-width="5" stroke-linecap="round"/><rect x="14" y="200" width="192" height="40" rx="5" fill="none" stroke="#d9622b" stroke-width="3" stroke-dasharray="6 4"/><path d="M24 214h120M24 226h90" stroke="#d8c8b4" stroke-width="4" stroke-linecap="round"/><rect x="140" y="248" width="66" height="18" rx="4" fill="none" stroke="#16706a" stroke-width="3"/><circle cx="196" cy="200" r="11" fill="#d9622b"/><text x="196" y="205" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">1</text><circle cx="196" cy="248" r="11" fill="#16706a"/><text x="196" y="253" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">2</text></svg></div>
   <div><h3>販売図面は「備考欄」と「取引態様」から読む</h3>
    <p><span class="stno o">1</span><b>備考欄</b>：再建築不可、私道の負担、セットバック、告知事項、引き渡しの条件など、価格の理由が書かれていることが多い場所です。小さな字ほど大切です。</p>
    <p><span class="stno">2</span><b>取引態様</b>：「売主」なら仲介手数料はかかりません。「媒介（仲介）」なら、手数料の上限は物件価格×3%＋6万円＋消費税（400万円をこえる場合）です。</p>
    <p>マンションは、管理費・修繕積立金の額に加えて、積立金の残高、長期修繕計画、共用部の清掃の様子まで見ます。マンションは「管理を買う」と言われるほどです。</p></div>
  </div>
  <h3 class="sth3 rv">売主によって変わる「契約不適合責任」</h3>
  <div class="stcmp rv"><table class="cf fit"><thead><tr><th>売主</th><th>責任の内容（一般的な扱い）</th></tr></thead><tbody>
   <tr><th>個人</th><td>「責任を負わない（免責）」や、通知期間を引き渡しから2〜3か月程度に短くする特約が多く、現状のまま引き渡すのが一般的です。買う前の確認がより大切になります</td></tr>
   <tr><th>不動産会社（宅建業者）</th><td>通知期間を引き渡しから2年以上とする特約は認められますが、それより買主に不利な特約（全部免責など）は無効です</td></tr>
   <tr><th>新築住宅</th><td>柱や基礎など構造の主要な部分と、雨水の侵入を防ぐ部分は、引き渡しから10年間、売主・建築会社が責任を負うことが法律で決まっています</td></tr>
  </tbody></table><p class="unit">売主が知っていて告げなかった不具合は、免責の特約があっても責任を免れません。中古はインスペクション（建物の状態の調査）と、既存住宅売買瑕疵保険も検討しましょう。</p></div>
  <div class="stnote rv"><b>「出口」も考えておく。</b>こだわりの強い注文住宅ほど、次の買い手の好みと合わず、売るときに値下げが必要になりがちです。建物はいつか価値がゼロに近づく前提で、「土地の価値」と「売れるか・貸せるか」も選ぶ基準に入れておくと、住み替えの選択肢が残ります。</div>
 </div></section>

 <section class="stpart alt" id="st-after"><div class="wrap">
  <header class="sth rv"><span class="st-part">PART 6</span><h2>住み始めてからの手入れ</h2><p>家は、手入れの時期とお金を先に知っておくと慌てません。木造一戸建ての一般的な目安です（建物の状態や地域・使い方で変わります）。</p></header>
  <div class="stmaint rv">
   <svg class="stmaint-art" viewBox="0 0 320 230" aria-hidden="true"><path d="M20 210h280" stroke="#f0e2cf" stroke-width="6" stroke-linecap="round"/><path d="M70 110 160 40l90 70v100H70z" fill="#fff" stroke="#16706a" stroke-width="3" stroke-linejoin="round"/><path d="M54 116 160 32l106 84" fill="none" stroke="#d9622b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="92" y="126" width="40" height="30" rx="3" fill="#e5f1ec" stroke="#16706a" stroke-width="2"/><rect x="188" y="126" width="40" height="30" rx="3" fill="#e5f1ec" stroke="#16706a" stroke-width="2"/><rect x="146" y="160" width="30" height="50" rx="3" fill="#ffe2c8" stroke="#16706a" stroke-width="2"/><rect x="250" y="160" width="26" height="40" rx="3" fill="#fbf0e2" stroke="#75665b" stroke-width="2"/><path d="M180 108h50v8h-50z" fill="#d9cbb8"/>${[[160,62,'1'],[70,168,'2'],[205,112,'3'],[263,150,'4'],[112,141,'5'],[208,141,'6'],[118,206,'7']].map(([x,y,n])=>`<circle cx="${x}" cy="${y}" r="11" fill="#16706a"/><text x="${x}" y="${y+4.5}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${n}</text>`).join('')}</svg>
   <ol class="stmaint-l">${STMAINT.map(([t,d])=>`<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
  </div>
  <p class="stnote2 rv">修繕のために、一戸建てなら月1〜2万円を自分で積み立てておくと安心です。マンションは修繕積立金があっても、専有部分（室内の設備や内装）の交換は自分で負担します。</p>
 </div></section>

 <section class="stend"><div class="wrap">
  <h2>このページのまとめ</h2>
  <div class="stess">${[['予算が先、物件はあと','手取りの20〜25%で毎月の返済額を決めて、総予算を逆算する'],['現地を見て、価格の理由を読む','図面だけで決めず、建物・まち・隣地まで自分の目で'],['使える制度は使う','ローン控除・補助金・援助の非課税。知らないと数百万円の差に'],['家は住み替えていい','暮らしは変わる。次の選択肢が残る買い方を']].map(([t,d],i)=>`<div class="stes rv"><i>${i+1}</i><b>${t}</b><p>${d}</p></div>`).join('')}</div>
  <div class="st-acts c"><button type="button" class="btn primary big" data-st="print">${sti('print',18)} 書き込んだ内容を印刷・PDFにする</button><a class="btn big" href="#matome">わが家のまとめを見る</a></div>
  <p class="unit c">このページは一般的な情報で、個別の物件や税金・法律の判断ではありません。金利・制度・補助金は変わることがあるので、最新の情報は金融機関・税務署・自治体などで確かめてください。</p>
  ${typeof pageShareHTML==='function'?pageShareHTML('tool'):''}
 </div></section>
 </div>`;
 stFlow();stBudIn();stBud();stWish();stReveal();stVideo();
}
function stIn(k,l,u,pid){const ph=k==='hold'?STTYPES[ST.type].hold:k==='rate'?CFG.loanRates.hendo:'';return `<label class="stin"><span>${l}</span><span class="stin-f"><input type="text" inputmode="decimal" data-stb="${k}" value="${esc(ST.bud[k])}"${ph!==''?` placeholder="${ph}"${pid?` id="${pid}"`:''}`:''} aria-label="${l}"><small>${u}</small></span></label>`}
function stFlow(){
 const t=ST.type,el=document.getElementById('st-steps');if(!el)return;
 document.getElementById('st-flowlead').textContent=`いま「${STTYPES[t].n}」のダンドリを表示しています。入居までの目安は${STTYPES[t].term}。チェックはこの端末に保存されるので、途中でページを閉じても続きからできます。`;
 el.innerHTML=stSteps(t).map((s,i)=>{const td=stTodos(s,t),dn=td.filter(x=>ST.done[x[0]]).length;
  return `<li class="ststep rv${dn===td.length?' done':''}"><div class="ststep-n"><span class="ststep-ic">${sti(s.ic,28)}</span><i>STEP ${i+1}</i></div>
  <div class="ststep-c"><div class="ststep-h"><h3>${(s.tT&&s.tT[t])||s.t}</h3><span class="chip muted">${(s.termT&&s.termT[t])||s.term}</span><span class="ststep-cnt">${dn}/${td.length}</span></div>
   <ul class="sttodo">${td.map(([id,txt])=>`<li><label><input type="checkbox" data-stc="${id}"${ST.done[id]?' checked':''}><span class="stbox-ck">${sti('check',14)}</span><span>${txt}</span></label></li>`).join('')}</ul>
   <div class="stpoint"><span class="stpoint-k">POINT</span><p>${(s.memoT&&s.memoT[t])||s.memo}</p></div>
   ${s.go?`<div class="stgo">${s.go.map(([h,l])=>h.startsWith('#')?`<a href="${h}">${l} →</a>`:`<button type="button" data-st="jump" data-to="st-${h}">${l} ↓</button>`).join('')}</div>`:''}
  </div></li>`}).join('');
 stProg();stReveal();
}
function stProg(){const c=stCount(ST.type),p=c.all?c.done/c.all:0;
 const b=document.getElementById('st-bar');if(b)b.style.width=(p*100)+'%';
 const n=document.getElementById('st-cnt');if(n)n.textContent=`${c.done} / ${c.all} 完了`;
 const r=document.getElementById('st-ring');if(r)r.setAttribute('stroke-dashoffset',String(94.2*(1-p)));
 const q=document.getElementById('st-pct');if(q)q.textContent=String(Math.round(p*100));}
function stBudIn(){const el=document.getElementById('st-typein');if(!el)return;const t=ST.type;
 el.innerHTML=t==='chumon'?`<h3><span class="stb">＋</span>土地と建物の配分</h3><label class="stin"><span>総予算のうち土地にかける割合</span><span class="stin-f"><input type="range" min="0" max="80" step="5" data-stb="land" value="${esc(ST.bud.land)}" aria-label="土地にかける割合"><small id="st-landv">${ST.bud.land}%</small></span></label><p class="unit">土地が高い地域ほど、建物に回せる額が減ります。建築会社に相談すると、土地と建物の配分の目安を出してもらえます。</p>`
 :t==='chuko'?`<h3><span class="stb">＋</span>リフォーム</h3>${stIn('reno','リフォームの予算','万円')}<p class="unit">購入とリフォームの費用をまとめて借りられる住宅ローンもあります。</p>`
 :`<h3><span class="stb">＋</span>${STTYPES[t].s}の諸費用</h3><p class="unit">諸費用は物件価格の${STTYPES[t].cost}%前後で計算しています。${t==='mansion'?'新築マンションは仲介手数料がかからないことが多く、中古は仲介手数料がかかります。':'売主から直接買う場合は、仲介手数料がかかりません。'}</p>`;
 const hp=document.getElementById('st-holdp');if(hp)hp.placeholder=STTYPES[t].hold;}
function stBud(){
 const r=stCalc(),$=id=>document.getElementById(id);if(!$('st-T'))return;
 $('st-A').textContent=$('st-A2').textContent=stF(r.A)+'万円';$('st-B').textContent=(Math.round(r.B*10)/10).toLocaleString('ja-JP')+'万円/月';$('st-C').textContent=$('st-C2').textContent=stF(r.C)+'万円';
 stTween($('st-T'),r.total);
 const col={land:'var(--brand)',body:'#d9622b',sub:'#f0a26a',cost:'#ffd9bd'},tot=r.total||1;
 $('st-stack').innerHTML=r.parts.map(([n,v,k])=>`<i style="flex:${Math.max(0,v)/tot};background:${col[k]}" title="${n}"></i>`).join('');
 $('st-legend').innerHTML=r.parts.map(([n,v,k])=>`<li><i style="background:${col[k]}"></i>${n}<b>${stF(Math.max(0,v))}万円</b></li>`).join('');
 const g=Math.min(40,r.ratio);$('st-gauge').style.width=(g/40*100)+'%';$('st-gauge').className=r.ratio>30?'bad':r.ratio>25?'warn':'good';
 $('st-ratio').textContent=r.ratio?Math.round(r.ratio)+'%':'—';
 const cost=r.parts.find(p=>p[2]==='cost')[1];
 const w=[];if(r.ratio>25)w.push(`毎月の返済が手取りの${Math.round(r.ratio)}%です。目安（20〜25%）を上回っているので、上乗せの額や家賃との比べ方を見直してみてください。`);
 if(r.A<cost)w.push(`自己資金（${stF(r.A)}万円）が、諸費用の目安（${stF(cost)}万円）より少なめです。諸費用は現金で払うものが多いので、手元のお金の計画を確かめましょう。`);
 if(r.B<=0)w.push('毎月返せる額が0円になっています。家賃・上乗せの額と、買ったあと毎月かかるお金を確かめてください。');
 $('st-warn').innerHTML=w.map(x=>`<p class="stwarn">${x}</p>`).join('');
 const P=r.C,n=r.yrs*12,rows=[[`今の金利 ${r.rate}%`,r.rate],[`＋1% → ${(r.rate+1).toFixed(1)}%`,r.rate+1],[`＋2% → ${(r.rate+2).toFixed(1)}%`,r.rate+2],[`固定（フラット35の目安 ${CFG.loanRates.flat}%）`,CFG.loanRates.flat]];
 const base=stPMT(P,r.rate,n);
 $('st-up').innerHTML=`<thead><tr><th>金利</th><th>毎月の返済</th><th>今との差</th></tr></thead><tbody>${rows.map(([l,rt])=>{const m=stPMT(P,rt,n);return `<tr><th>${l}</th><td>${(m).toFixed(1)}万円</td><td>${m-base>0.05?'+'+(m-base).toFixed(1)+'万円':'—'}</td></tr>`}).join('')}</tbody>`;
 const ms=[6,8,10,12,14,16],ys=[35,30,25,20];
 $('st-hy').innerHTML=`<p class="unit">金利${r.rate}%・元利均等・ボーナス返済なしで、毎月の返済額から借りられる額の目安（10万円未満切り捨て）。</p><div class="cfwrap"><table class="cf fit"><thead><tr><th>返済期間</th>${ms.map(m=>`<th>月${m}万円</th>`).join('')}</tr></thead><tbody>${ys.map(y=>`<tr><th>${y}年</th>${ms.map(m=>`<td>${stF(Math.floor(stPV(m,r.rate,y*12)/10)*10)}万円</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function stTween(el,to){const from=+el.dataset.v||0;el.dataset.v=to;
 if(/jsdom/i.test(navigator.userAgent||'')||!window.requestAnimationFrame||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){el.textContent=stF(to);return}
 const t0=performance.now(),d=600;cancelAnimationFrame(el._raf);
 const f=now=>{const p=Math.min(1,(now-t0)/d),e=1-Math.pow(1-p,3);el.textContent=stF(from+(to-from)*e);if(p<1)el._raf=requestAnimationFrame(f)};el._raf=requestAnimationFrame(f)}
function stWish(){
 const el=document.getElementById('st-wishg');if(!el)return;
 el.innerHTML=STWISH.map(([cat,items],ci)=>`<div class="stwcat"><h3>${cat}</h3><div class="stwitems">${items.map((it,ii)=>{const k=ci+'-'+ii,v=ST.wish[k]||'';return `<button type="button" class="stw ${v}" data-st="wish" data-k="${k}" aria-label="${it}：${STWL[v]||'未選択'}"><span>${it}</span>${v?`<small>${STWL[v]}</small>`:''}</button>`}).join('')}</div></div>`).join('');
 stSum();}
function stSum(){const el=document.getElementById('st-sum');if(!el)return;
 const pick=v=>STWISH.flatMap(([c,items],ci)=>items.map((it,ii)=>ST.wish[ci+'-'+ii]===v?it:null)).filter(Boolean);
 const m=pick('must'),w=pick('want'),n=pick('no');
 el.innerHTML=`<h3>わが家の条件シート</h3><div class="stsum-g"><div class="must"><b>必須（${m.length}）</b>${m.length?`<ul>${m.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p class="unit">まだありません</p>'}</div><div class="want"><b>できれば（${w.length}）</b>${w.length?`<ul>${w.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p class="unit">まだありません</p>'}</div><div class="no"><b>なくていい（${n.length}）</b>${n.length?`<ul>${n.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p class="unit">まだありません</p>'}</div></div>${m.length>7?'<p class="stwarn">「必須」が多めです。予算の中で全部をかなえるのは難しいことが多いので、本当にゆずれないものを3〜5個に絞ってみましょう。</p>':''}`;}
function stReveal(){
 const els=[...document.querySelectorAll('.st .rv:not(.in)')];
 if(!('IntersectionObserver' in window)||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){els.forEach(e=>e.classList.add('in'));return}
 if(!stReveal.io)stReveal.io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');stReveal.io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 els.forEach(e=>stReveal.io.observe(e));}
function stVideo(){const vd=document.querySelector('.sthero-v');if(!vd)return;
 if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){try{vd.removeAttribute('autoplay');vd.pause()}catch(e){}}}
function stPrint(){
 const r=stCalc(),c=stCount(ST.type),t=ST.type,el=document.getElementById('printArea');if(!el)return;
 const pick=v=>STWISH.flatMap(([cc,items],ci)=>items.map((it,ii)=>ST.wish[ci+'-'+ii]===v?it:null)).filter(Boolean);
 el.innerHTML=`<h1>わが家の家づくり・家探しシート</h1><p>買い方：${STTYPES[t].n}｜チェック ${c.done}/${c.all} 完了｜サイのまど「家を買う スタートガイド」</p>
 <h2>総予算の目安：${stF(r.total)}万円</h2><p>A 自己資金 ${stF(r.A)}万円 ＋ C 借入 ${stF(r.C)}万円（毎月の返済 ${(Math.round(r.B*10)/10)}万円・金利${r.rate}%・${r.yrs}年）</p><p>${r.parts.map(([n,v])=>`${n} ${stF(Math.max(0,v))}万円`).join('／')}</p>
 <h2>要望</h2><p><b>必須：</b>${pick('must').join('、')||'—'}</p><p><b>できれば：</b>${pick('want').join('、')||'—'}</p><p><b>なくていい：</b>${pick('no').join('、')||'—'}</p>${ST.memo?`<p><b>家族のひとこと：</b>${esc(ST.memo)}</p>`:''}
 <h2>ダンドリ</h2>${stSteps(t).map((s,i)=>`<p><b>STEP${i+1} ${(s.tT&&s.tT[t])||s.t}</b><br>${stTodos(s,t).map(([id,x])=>(ST.done[id]?'☑ ':'☐ ')+x).join('<br>')}</p>`).join('')}
 <p style="font-size:9px;color:#666">一般的な目安です。入力内容はこの端末の中だけに保存されています。</p>`;
 track('start_print',{type:t});prPrint();}
if(!window.__stEv){window.__stEv=1;
 document.addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b||!b.closest('.st'))return;const a=b.dataset.st;
  if(a==='jump'){const el=document.getElementById(b.dataset.to);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})}
  else if(a==='type'){const k=b.dataset.k;if(!STTYPES[k]||ST.type===k)return;ST.type=k;stSave();track('start_type',{type:k});
   document.querySelectorAll('.sttype').forEach(x=>x.setAttribute('aria-checked',String(x.dataset.k===k)));stFlow();stBudIn();stBud();toast(`「${STTYPES[k].s}」のダンドリと総予算に切り替えました`)}
  else if(a==='wish'){const k=b.dataset.k,v=ST.wish[k]||'',nv=STWV[(STWV.indexOf(v)+1)%STWV.length];if(nv)ST.wish[k]=nv;else delete ST.wish[k];stSave();
   b.className='stw '+nv;b.innerHTML=`<span>${b.querySelector('span').textContent}</span>${nv?`<small>${STWL[nv]}</small>`:''}`;b.setAttribute('aria-label',b.textContent);stSum()}
  else if(a==='print')stPrint();});
 document.addEventListener('change',e=>{const c=e.target.closest('[data-stc]');if(!c)return;
  if(c.checked)ST.done[c.dataset.stc]=1;else delete ST.done[c.dataset.stc];stSave();
  const li=c.closest('.ststep');if(li){const all=li.querySelectorAll('[data-stc]'),d=li.querySelectorAll('[data-stc]:checked');li.querySelector('.ststep-cnt').textContent=`${d.length}/${all.length}`;li.classList.toggle('done',d.length===all.length)}
  stProg();if(c.checked)track('start_check',{id:c.dataset.stc})});
 document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset&&t.dataset.stb!==undefined&&t.closest('.st')){ST.bud[t.dataset.stb]=t.value;stSave();if(t.dataset.stb==='land'){const lv=document.getElementById('st-landv');if(lv)lv.textContent=t.value+'%'}stBud()}
  else if(t.dataset&&t.dataset.stm){ST.memo=t.value;stSave();clearTimeout(stSum.t);stSum.t=setTimeout(stSum,300)}});
 document.addEventListener('change',e=>{const t=e.target;if(t.tagName==='SELECT'&&t.dataset.stb!==undefined&&t.closest('.st')){ST.bud[t.dataset.stb]=t.value;stSave();stBud()}});
}
