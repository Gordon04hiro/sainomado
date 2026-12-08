/* ---------- 広告枠（AdSense と アフィリエイト） ----------
   ・AdSenseの枠は content/site.yml の adslots に番号を入れた枠だけ表示（空なら何も出ない）
   ・アフィリエイトは content/affiliates.yml にコードを入れたものだけ表示（PR表示つき）
   ・入力のたびに描き直す場所には置かない（広告が何度も読み込まれないように） */
function adUnit(name){
  const id=SITE_CFG.adsense,slot=(SITE_CFG.adslots||{})[name];
  if(!id||!slot) return '';
  return `<div class="ad" data-ad="${esc(name)}"><span class="ad-lab">スポンサーリンク</span><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(id)}" data-ad-slot="${esc(slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins></div>`;
}
function affBox(key){
  const a=AFF_ADS[key]; if(!a) return '';
  return `<aside class="pr-box" data-aff="${esc(key)}"><span class="pr-label">PR</span><b>${esc(a.h).split('、').map((t,i,x)=>`<span class="nb">${t}${i<x.length-1?'、':''}</span>`).join('')}</b>${a.d?`<p>${esc(a.d)}</p>`:''}<div class="pr-code">${a.code}</div></aside>`;
}
/* 結果のすぐ下に置くPR枠：affiliates.yml のコードからテキストリンクのURLだけを使う（画像・計測タグは入れない） */
function affInline(key,head,note,btn){
  const a=AFF_ADS[key];if(!a)return '';const urls=[...String(a.code).matchAll(/<a[^>]+href="([^"]+)"/g)].map(m=>m[1]);const url=urls[urls.length-1];if(!url)return '';
  return `<aside class="pr-box pr-inline" data-aff="${esc(key)}" style="margin:14px 0"><span class="pr-label">PR</span><b>${esc(head)}</b>${note?`<p>${note}</p>`:''}<a class="btn primary" href="${esc(url)}" rel="nofollow sponsored noopener" target="_blank" style="display:inline-block;margin-top:6px">${esc(btn)} →</a><p class="unit" style="margin:8px 0 0">当サイトはアフィリエイト広告を利用しています。</p></aside>`;
}
/* 自社の広告（site.yml の 自社広告）。ページの内容（テーマ）に合わせて出し分ける。where はどのページから来たか（utm_content） */
function houseTheme(kind,v){const h=SITE_CFG.houseAd;if(!h||!h['出す']||!h['テーマ'])return null;
  return Object.keys(h['テーマ']).find(t=>[].concat(h['テーマ'][t][kind]||[]).includes(v))||null}
function houseAd(theme,where){
  const h=SITE_CFG.houseAd;if(!theme||!h||!h['リンク'])return '';
  const T=h['テーマ'][theme]||{},B=window.BASE||'',L=String(h['リンク']);
  const url=L+(L.includes('?')?'&':'?')+'utm_source=sainomado&utm_medium=banner&utm_campaign=kj_'+theme+'&utm_content='+encodeURIComponent(where);
  return `<aside class="house-ad"><span class="pr-label">広告</span><a href="${esc(url)}" target="_blank" rel="noopener sponsored" data-house="${esc(theme+':'+where)}"><picture><source media="(max-width:600px)" srcset="${B}assets/ads/kj-${theme}-rect.webp" width="600" height="500"><img src="${B}assets/ads/kj-${theme}-wide.webp" width="1200" height="400" alt="${esc(h['名前']||'')}　${esc(T['説明']||'')}（ホームページへ）" loading="lazy"></picture></a></aside>`;
}
const houseFor=(kind,v,where)=>houseAd(houseTheme(kind,v),where);
/* 姉妹サイト（Malt Lovers）のバナー：AdSenseの入っていない枠に、記事ごとに決まった割合（例：3本に1本）で出す。
   相続の記事と、病気・もしもの保障の記事には出さない（お酒の広告が場面に合わないため。25-pages.js で判定） */
function mlAdFor(key,where){
  const m=SITE_CFG.mlAd;if(!m||!m['出す']||!m['リンク'])return '';
  const r=Math.max(1,parseInt(m['割合'])||3);let h=0;for(const ch of String(key))h=(h*31+ch.charCodeAt(0))>>>0;if(h%r)return '';
  const B=window.BASE||'',L=String(m['リンク']),url=L+(L.includes('?')?'&':'?')+'utm_source=sainomado&utm_medium=banner&utm_campaign=ml&utm_content='+encodeURIComponent(where);
  return `<aside class="house-ad ml-ad"><span class="pr-label">広告</span><a href="${esc(url)}" target="_blank" rel="noopener sponsored" data-mlad="${esc(where)}"><picture><source media="(max-width:600px)" srcset="${B}assets/ads/ml-rect.webp" width="600" height="500"><img src="${B}assets/ads/ml-wide.webp" width="1200" height="400" alt="${esc(m['名前']||'Malt Lovers')}（サイトへ）" loading="lazy"></picture></a></aside>`;
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-mlad]');if(a)track('ml_banner_click',{place:a.dataset.mlad})});
document.addEventListener('click',e=>{const a=e.target.closest('[data-house]');if(a){const [t,p]=a.dataset.house.split(':');track('kj_banner_click',{theme:t,place:p})}});
/* ツールごとに出すアフィリエイト（affiliates.yml の名前） */
const TOOL_AFF={
 osaifu:[], chizu:[], hoshou:[], iryou:[], kasu:[], souba:[], chuko:['住宅ローン比較'], koujo:['住宅ローン比較','ふるさと納税'], furusato:['ふるさと納税'], chukai:[], zoyo:['住宅ローン比較'], souzokubun:[],
 lifeplan:['証券口座','子ども口座','住宅ローン借り換え'], loan:['住宅ローン比較'], vs:['住宅ローン比較'], rent2buy:['住宅ローン比較'], prepay:['住宅ローン借り換え'], karikaesim:['住宅ローン借り換え'],
 sell:[], akiya:[], souzoku:[], souzoku2:[], souzokuzei:[]
};
/* ページの下の広告（ツールのページだけ。#view の外なので、入力で描き直されない） */
function adTail(r){
  const box=document.getElementById('adtail'); if(!box) return;
  /* 借り換えの広告は、ライフプラン診断では「持ち家で住宅ローンを払っている」人にだけ出す */
  const hasLoan=()=>{try{const S=LP&&LP.plans&&LP.plans.A;return !!S&&!LP.example&&S.house==='own'&&n(S.loanPay)>0&&n(S.loanEnd)>n(S.age)}catch(e){return false}};
  const affs=(TOOL_AFF[r]||[]).filter(k=>k!=='住宅ローン借り換え'||r!=='lifeplan'||hasLoan()).map(affBox).filter(Boolean);
  const unit=TOOL_AFF[r]?adUnit('ツールの下'):'';
  box.innerHTML=(affs.length?`<p class="pr-note">当サイトはアフィリエイト広告を利用しています。「PR」と表示したリンクから申し込みがあると、当サイトが報酬を受け取ることがあります。</p>${affs.join('')}`:'')+houseFor('ツール',r,'tool_'+r)+unit;
  box.hidden=!box.innerHTML;
}
/* 記事の本文に、見出し2つごとに広告を入れる */
function withMidAds(html){
  const u=adUnit('記事の中'); if(!u) return html;
  let k=0; return html.replace(/<h2/g,m=>{k++;return k>1&&k%2===1?u+m:m});
}
/* 新しく置かれた広告枠を読み込む */
function fillAds(){
  if(!SITE_CFG.adsense) return;
  document.querySelectorAll('ins.adsbygoogle:not([data-pushed])').forEach(el=>{el.setAttribute('data-pushed','1');try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}});
}
