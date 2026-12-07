/* ---------- info ---------- */
function contactBtn(){return SITE.contactUrl?`<a class="btn primary" href="${esc(SITE.contactUrl)}" target="_blank" rel="noopener">お問い合わせフォーム</a>`:`<span class="chip soon">お問い合わせフォーム 準備中</span>`}
function profileHTML(){
  const P=SITE_CFG.prof||{};const Q=[].concat(P['資格']||[]).filter(Boolean);const yrs=String(P['実務年数']||'').trim(),cy=String(P['会社の年数']||'').trim();
  const items=[Q.length&&`<li><b>資格</b>${Q.map(esc).join('、')}</li>`,`<li><b>仕事</b>${cy?`業歴${esc(cy)}の不動産会社で、`:''}不動産の売買の仲介・管理${yrs?`（実務${esc(yrs)}）`:''}</li>`,P['相続の相談']?'<li><b>相談</b>住まいの売買に加えて、相続した家や手続きの相談にも対応</li>':'',P['地域']&&`<li><b>地域</b>${esc(P['地域'])}</li>`].filter(Boolean).join('');
  return `<div class="prof"><div class="prof-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><circle cx="12" cy="15" r="2.5"/></svg></div><div><p class="prof-n">${esc(P['名前']||'サイのまど運営者')}</p><ul>${items}</ul>
   <p>不動産の売買や相続の相談を日々受けている立場から、現場でよく聞かれる疑問や、決める前に知っておきたい数字をまとめています。記事とツールは、公的な統計や制度の資料を確認したうえで作成し、出典は「<a href="#data">使っているデータ</a>」で公開しています。</p></div></div>`;
}
/* 記事の最後の「この記事を書いた人」 */
function authorBoxHTML(){const P=SITE_CFG.prof||{};const Q=[].concat(P['資格']||[]).filter(Boolean),yrs=String(P['実務年数']||'').trim(),cy=String(P['会社の年数']||'').trim();
  return `<aside class="authorbox" aria-label="この記事を書いた人"><div class="prof-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><circle cx="12" cy="15" r="2.5"/></svg></div><div>
   <p class="at">この記事を書いた人</p><p><b class="an">${esc(P['名前']||'サイのまど運営者')}</b>${Q[0]?'（'+esc(Q[0])+'）':''}</p>
   <p>${cy?`業歴${esc(cy)}の不動産会社で、`:''}不動産の売買の仲介・管理${yrs?`（実務${esc(yrs)}）`:''}${P['相続の相談']?'や、相続した家の相談':''}に携わっています。記事は公的な資料を確認して作成し、制度が変わったときに見直しています。</p>
   <p style="margin:0"><a href="#about">運営者とサイトについて →</a></p></div></aside>`}
function bylineHTML(){const P=SITE_CFG.prof||{};return `<p class="byline">執筆・監修：<a href="#about">${esc(P['名前']||'サイのまど運営者')}</a>${[].concat(P['資格']||[])[0]?'（'+esc([].concat(P['資格'])[0])+'）':''}</p>`}
/* 無料のFPツール（「FPツール 無料」「ライフプラン シミュレーション」などで探している一般の方向け） */
function vFpTool(v){
  const tl=(id,t,d)=>`<a class="tool" href="#${id}"><span class="ic">${IC[(TOOLS.find(x=>x.href==='#'+id)||{}).ic||'plan']}</span><h3>${t}</h3><p>${d}</p></a>`;
  v.innerHTML=`<div class="wrap doc"><div class="crumb"><a href="#home">サイのまど</a> › 自分で使える無料のFPツール</div>
  <h1>自分で使える無料のFPツール｜ライフプランとキャッシュフロー表をかんたんに</h1>
  <p class="lead">FP（ファイナンシャルプランナー）が家計の相談で使う「ライフプラン表」や「キャッシュフロー表」は、自分でも作れます。サイのまどのツールなら、登録不要・無料のまま、スマホでも使えます。</p>
  <h2>FPツールでわかること</h2>
  <ul>
   <li><b>何年後にお金が足りなくなりそうか</b>：95歳までの毎年の収入・支出・貯蓄の残高を、表とグラフで見られます</li>
   <li><b>家を買う・買わないで、どう変わるか</b>：「家を買う／買わない」「65歳まで働く／70歳まで働く」など、3つのパターンを並べて比べられます</li>
   <li><b>夫婦それぞれの時期のずれ</b>：収入・定年・退職金・年金・保険料・NISA・iDeCoを、ご本人と配偶者で分けて入れられます</li>
   <li><b>運用しなかった場合との違い</b>：NISAなどで運用した場合と、しなかった場合の差も確かめられます</li>
   <li><b>保存して見直せる</b>：入力を端末に保存できるほか、PDF・Excelでも保存できます</li>
  </ul>
  <h2>むずかしい知識はいりません</h2>
  <p>「質問に答えて入力（約5分）」を選ぶと、家族・収入・住まい・資産の順に、質問に答えていくだけで表ができます。年金の見込み額は、ねんきん定期便や国の<a href="https://nenkin-shisan.mhlw.go.jp/main.html" target="_blank" rel="noopener">公的年金シミュレーター</a>で確かめた数字を入れると、より実際に近くなります。</p>
  <h2>入力した情報は送信されません</h2>
  <p>計算はすべてお使いの端末（ブラウザ）の中で行い、入力した金額やご家族の情報は、当サイトのサーバーを含め、どこにも送信されません。ログインやメールアドレスの登録もありません。</p>
  <h2>まずはここから</h2>
  <div class="tools" style="margin:12px 0 4px">
   ${tl('lifeplan','ライフプラン診断','95歳までのキャッシュフロー表と家計のバランスシート')}
   ${tl('loan','住宅ローン・購入予算診断','無理なく返せる借入額と、審査の上限の目安')}
   ${tl('vs','賃貸vs持ち家','住み続けた場合の総額を比べる')}
   ${tl('koujo','住宅ローン控除の目安','年収から、毎年戻る額の目安')}
   ${tl('furusato','ふるさと納税の上限の目安','自己負担2,000円で済む寄附額の目安')}
   ${tl('souzokuzei','相続税がかかるかチェック','家族構成と財産から、基礎控除を超えそうか')}
  </div>
  <h2>あわせて読みたい</h2>
  <ul>
   <li><a href="#a-cashflow-hyou">キャッシュフロー表の作り方と見方</a></li>
   <li><a href="#a-tomobataraki-rougo">共働き夫婦の老後資金　2人の「退職」と「年金」の時期がずれるときの考え方</a></li>
   <li><a href="#a-fp-soudan-junbi">FPに家計の相談をする前に準備するもの</a></li>
  </ul>
  <h2>ご利用にあたって</h2>
  <ul>
   <li>結果は、入力された条件と一般的な計算方法による<b>目安</b>です。将来の結果を保証するものではありません</li>
   <li>税金の表示は一般的な計算式による計算例です。個別の税額や特例の判断は、税理士・税務署にご確認ください</li>
   <li>計算の前提（物価上昇率・教育費・年金の改定率など）と出典は、<a href="#data">使っているデータ</a>で公開しています</li>
  </ul></div>`;
}
function vAbout(v){
  v.innerHTML=`<div class="wrap doc"><div class="crumb"><a href="#home">サイのまど</a> › サイトについて</div><h1>サイトについて</h1>
  <p class="lead">サイのまど（さいのまど）は、住まいとお金の決断を、自分の数字で落ち着いて確かめるための無料ツールと記事のサイトです。営業担当者や銀行とは別の立場で使える<b>「家計のセカンドオピニオン」</b>を目指しています。</p>
  <h2>なぜ作ったのか</h2>
  <p>不動産の仕事をしていると、物件の価格や、住宅ローンで「いくら借りられるか」の話はたくさん出てきます。一方で、「その家を買ったあと、子どもの教育費や老後のお金まで含めて、家計は本当に大丈夫か」を、家族で落ち着いて確かめる機会は意外と少ないと感じてきました。</p>
  <p>決断の場では、どうしても目の前の物件や手続きに気持ちが向きます。だからこそ、契約や売却の前に、誰にも急かされず、自分の数字で確かめられる道具があれば——そんな思いから、このサイトを作りました。</p>
  <h2>大切にしていること</h2>
  <ul>
   <li><b>売り込みではなく、数字で考える</b>：「借りられる額」より「暮らしを守れる額」。不動産会社の広告やアフィリエイトがあっても、ツールの計算や記事の結論は変えません</li>
   <li><b>入力した情報は送信しない</b>：計算はすべてお使いの端末の中で行います。登録もメールアドレスもいりません</li>
   <li><b>根拠を見えるようにする</b>：税率や制度、教育費などの数字は、公的な資料をもとにして<a href="#data">使っているデータ</a>で公開し、制度が変わるたびに見直しています</li>
   <li><b>決めつけない</b>：結果は入力した条件にもとづく目安です。最後に決めるのは、使う方ご自身とご家族です</li>
  </ul>
  <h2>サイのまどでできること</h2>
  <ul>
   <li><b>家計全体を見る</b>：ライフプラン診断で、95歳までのキャッシュフロー表と家計の決算書を作り、条件を変えたパターンと比べられます</li>
   <li><b>家を買う</b>：無理なく返せる借入額、賃貸と持ち家の比較、住宅ローン控除、住宅資金の贈与税など</li>
   <li><b>家を売る・住み替える</b>：売ったあとの手取り、仲介手数料、住み替え後のローンなど</li>
   <li><b>相続に備える</b>：相続の準備チェック、相続税がかかるか、相続した家・空き家をどうするか</li>
  </ul>
  <p>売却や住宅ローンのツールで出した結果は、ライフプラン診断に入れて、家計全体への影響まで続けて確かめられます。</p>
  <h2 id="profile">運営者について</h2>${profileHTML()}
  <h2>ツールの計算について</h2><p>計算はすべてお使いの端末（ブラウザ）の中で行い、入力内容はどこにも送信されません。結果は入力された条件にもとづく目安で、将来の結果を保証するものではありません。税金に関する表示は、一般的な計算方法による計算例です。特例が使えるかどうかの判断や実際の税額は、税理士または税務署にご確認ください。</p>
  <h2>情報の更新について</h2><p>税金や社会保険、住宅ローン控除などの制度は、毎年のように変わります。サイのまどでは、税制改正や制度の変更があったときに、ツールの計算と記事を見直しています。数字の出典と、いつ時点の情報かは<a href="#data">使っているデータ</a>にまとめています。</p>
  <h2>広告について</h2><p>サイトの運営費は、広告（Google アドセンス）とアフィリエイト、不動産会社の広告でまかなっています。どれも「広告」「PR」と分かるように表示します。広告の有無によって、ツールの計算や記事の内容を変えることはありません。</p>
  <h2 id="contact">お問い合わせ</h2><p>ご意見・不具合のご連絡は、お問い合わせフォームからお願いします。個別の税務相談・法律相談・不動産の価格査定にはお答えしていません。税金は税理士・税務署、登記は司法書士、法律問題は弁護士などの専門家にご相談ください。</p>${contactBtn()}</div>`;
}
function vPrivacy(v){
  v.innerHTML=`<div class="wrap doc"><div class="crumb"><a href="#home">サイのまど</a> › プライバシーポリシー</div><h1>プライバシーポリシー</h1>
  <h2>ツールに入力された情報について</h2><p>当サイトのツールに入力された内容は、お使いの端末（ブラウザ）の中だけで計算・保存され、当サイト運営者のサーバーやその他の第三者に送信されることはありません。</p>
  <h2>広告の配信について</h2><p>当サイトは、第三者配信の広告サービス「Google アドセンス」を利用しています。広告配信事業者は、ユーザーの興味に応じた広告を表示するために Cookie を使用することがあります。Google などの第三者配信事業者は、Cookie を使用して、ユーザーが当サイトや他のサイトに過去にアクセスした際の情報に基づいて広告を配信します。Google が広告 Cookie を使用することにより、Google やそのパートナーは、当サイトや他のサイトへのアクセス情報に基づいて、適切な広告をユーザーに表示できます。</p>
  <p>ユーザーは、<a href="https://adssettings.google.com/" target="_blank" rel="noopener">Google の広告設定</a>で、パーソナライズ広告を無効にできます。また、<a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">www.aboutads.info</a> にアクセスすれば、パーソナライズ広告に使われる第三者配信事業者の Cookie を無効にできます。Google による情報の扱いについては、<a href="https://policies.google.com/technologies/ads?hl=ja" target="_blank" rel="noopener">Google の広告に関するポリシー</a>をご覧ください。</p>
  <h2>アフィリエイトについて</h2><p>当サイトは、アフィリエイトプログラムを利用して商品・サービスを紹介することがあります。紹介先での購入・申込みにより、当サイト運営者が報酬を受け取る場合があります。</p>
  <h2>不動産会社の広告について</h2><p>当サイトには、不動産会社（KJプランニング株式会社）のバナー広告を掲載しています。バナーを押すと、その会社のホームページが開きます。どのページのバナーから移動したかを数えるため、リンクのアドレスに目印（utmパラメータ）を付けています。ツールに入力した内容が送られることはありません。</p>
  <h2>アクセス解析ツールについて</h2><p>当サイトは、アクセス状況を把握するために Google アナリティクスを利用することがあります。Google アナリティクスは Cookie を使用してデータを収集します。データは匿名で収集されており、個人を特定するものではありません。ツールに入力した金額や、共有リンクに含まれる計算の条件は、Google アナリティクスに送られないようにしています。</p>
  <p>この端末からのアクセスを、アクセス解析に送らないようにすることもできます（この端末・このブラウザだけに効きます）。<br><button type="button" class="btn small ghost" data-act="gaoff" id="gaoffbtn">${(()=>{try{return localStorage.getItem('sainomado-ga-off')?'アクセス解析に送る設定に戻す':'この端末のアクセスを解析に送らない'}catch(e){return 'この端末のアクセスを解析に送らない'}})()}</button> <span class="unit" id="gaoffst"></span></p>
  <h2>外部への情報の送信について</h2><p>当サイトでは、次のサービスにより、閲覧したページのアドレス、閲覧日時、ブラウザの種類、Cookieの識別子などの情報が、各社に送信されることがあります。</p><ul><li><b>Google アナリティクス（Google LLC）</b>：アクセス状況の把握のため。<a href="https://policies.google.com/technologies/partner-sites?hl=ja" target="_blank" rel="noopener">Googleのポリシー</a></li><li><b>Google アドセンス（Google LLC）</b>：広告の配信のため（利用を始めた場合）</li><li><b>アフィリエイト（各ASP・広告主）</b>：広告の成果を確認するため（広告を掲載したページのみ）</li></ul><p>Cookieは、ブラウザの設定で無効にできます。Google アナリティクスによる収集は、<a href="https://tools.google.com/dlpage/gaoptout?hl=ja" target="_blank" rel="noopener">オプトアウト アドオン</a>で止めることもできます。</p>
  <h2>免責事項</h2><p>当サイトのツールは一般的な計算方法による目安を示すもので、個別の税務相談・法律相談に応じるものではありません。当サイトの情報やツールの計算結果は、正確性に努めていますが、その内容を保証するものではありません。当サイトの利用により生じた損害について、当サイト運営者は責任を負いかねます。</p>
  <h2>このポリシーの変更</h2><p>当サイトは、法令の改正やサービス内容の変更に合わせて、このポリシーを見直すことがあります。変更後の内容は、このページに掲載した時点から効力を持ちます。</p>
  <h2>お問い合わせ</h2><p>お問い合わせフォームからご連絡ください。</p>${contactBtn()}
  <p class="unit" style="margin-top:18px">制定日：2026年11月16日（最終改定：2026年11月17日）</p></div>`;
}


/* プライバシーポリシーの「この端末のアクセスを解析に送らない」：次のページから Google アナリティクスを止める */
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="gaoff"]');if(!b)return;let off=false;try{off=!!localStorage.getItem('sainomado-ga-off');if(off)localStorage.removeItem('sainomado-ga-off');else localStorage.setItem('sainomado-ga-off','1')}catch(err){}
  b.textContent=off?'この端末のアクセスを解析に送らない':'アクセス解析に送る設定に戻す';const st=document.getElementById('gaoffst');if(st)st.textContent=off?'送る設定に戻しました。':'この端末のアクセスは、次のページから解析に送られません。'});
