/* ---------- 予実管理（月次）（yojitsu）：単位は万円。実績は結果の中の表に入れる ---------- */
const yjM=v=>v==null?'—':(Math.round(v*10)/10).toLocaleString('ja-JP');
const yjP=v=>v==null||!isFinite(v)?'—':(Math.round(v*10)/10).toFixed(1);
function yojitsuCalc(V){
  const st=Math.min(12,Math.max(1,Math.round(n(V.startM))||1)),uri=Math.max(0,n(V.uri)),hr=Math.max(0,n(V.hendoRate))/100,kotei=Math.max(0,n(V.kotei));
  const act=V.act||{},num=x=>x===''||x==null||isNaN(parseFloat(x))?null:parseFloat(x);
  const rows=[];let cb=0,ca=0,cu=0,cbu=0;
  for(let i=0;i<12;i++){const m=(st-1+i)%12+1,a=act['m'+m]||{},bU=uri/12,bH=bU*hr,bK=kotei/12,bP=bU-bH-bK;
    const aU=num(a.u),has=aU!=null,aH=has?(num(a.h)!=null?num(a.h):aU*hr):null,aK=has?(num(a.k)!=null?num(a.k):bK):null,aP=has?aU-aH-aK:null;
    cb+=bP;if(has){ca+=aP;cu+=aU;cbu+=bU}
    rows.push({i,m,bU,bH,bK,bP,aU,aH,aK,aP,has,cumB:cb,cumA:has?ca:null})}
  const done=rows.filter(r=>r.has),last=done.length?done[done.length-1].i:-1;
  const doneB=done.reduce((s,r)=>s+r.bP,0),doneA=done.reduce((s,r)=>s+r.aP,0);
  const rate=cbu>0?cu/cbu:1,useRate=V.remain==='rate';
  let fc=0,fu=0;const fcLine=[];rows.forEach(r=>{if(r.has){fc+=r.aP;fu+=r.aU}else{const u=r.bU*(useRate?rate:1);fc+=u-u*(done.length&&useRate?done.reduce((s,x)=>s+x.aH,0)/Math.max(1e-9,cu):hr)-r.bK;fu+=u}fcLine.push(r.i>=last?fc:null)});
  /* 差の内訳（終わった月の合計）：売上の差・原価率の差・固定費の差 */
  const sU=done.reduce((s,r)=>s+r.aU,0),sBU=done.reduce((s,r)=>s+r.bU,0),sH=done.reduce((s,r)=>s+r.aH,0),sK=done.reduce((s,r)=>s+r.aK,0),sBK=done.reduce((s,r)=>s+r.bK,0);
  const vSales=(sU-sBU)*(1-hr),vRate=(hr-(sU>0?sH/sU:hr))*sU,vFix=sBK-sK;
  return{rows,done,doneB,doneA,diff:doneA-doneB,rate,cu,cbu,fc,fu,budgetP:cb,budgetU:uri,fcLine,vSales,vRate,vFix,hr,last};
}
const YOJITSUDEF={id:'yojitsu',title:'予実管理（月次）',example:'年間の売上予算6,000万円・変動費率60%・固定費2,100万円、4月から3か月分の実績',
  lead:'年間の予算を月に割り振り、毎月の実績（売上・変動費・固定費）を入れていくと、予算との差、差が生まれた理由（売上・原価率・固定費）、このままいった場合の着地見込みをグラフで見られます。',
  guide:`<p style="margin:0 0 8px"><b>予算</b>は前の期の決算書から、<b>実績</b>は毎月の試算表（会計ソフトの「月次推移表」）から入れます。</p>
   <div class="cfwrap"><table class="cf fit"><thead><tr><th>この欄</th><th style="text-align:left">どこを見る・どう考える</th></tr></thead><tbody>
   ${[['年間の売上予算','前の期の売上高×（1＋今期の伸びの見込み）。営業の計画（客数×単価など）から積み上げるとより確か'],['変動費率','前の期の（売上原価＋外注費など）÷売上高。仕入値が上がりそうなら少し高めに'],['年間の固定費予算','前の期の販売費及び一般管理費（個人は経費の計）＋支払利息。採用・昇給・家賃の変更など、今期わかっている増減を足す'],['毎月の実績・売上','月次推移表のその月の「売上高」'],['毎月の実績・変動費','その月の「売上原価」＋外注費など。空欄なら予算の変動費率で計算します'],['毎月の実績・固定費','その月の「販売費及び一般管理費」＋支払利息。空欄なら予算の月割りで計算します']].map(r=>`<tr><th style="text-align:left">${r[0]}</th><td style="text-align:left">${r[1]}</td></tr>`).join('')}
   </tbody></table></div>
   <p style="margin:10px 0 0;font-size:13.5px">実績は、毎月の試算表が出たら<b>その月の行だけ</b>入れれば十分です。賞与や決算の調整が入る月は、ほかの月とずれやすいので、累計で見るのがコツです。</p>`,
  base:()=>({startM:'4',uri:6000,hendoRate:60,kotei:2100,remain:'budget',act:{m4:{u:480,h:300,k:170},m5:{u:470,h:290,k:178},m6:{u:530,h:330,k:172}}}),
  groups:[
   {g:'年間の予算',f:[
    {id:'startM',l:'期のはじめの月',type:'sel',o:Array.from({length:12},(_,i)=>[String(i+1),(i+1)+'月']),h:'決算月の翌月。3月決算なら4月'},
    {id:'uri',l:'年間の売上予算',u:'万円',st:0.1},
    {id:'hendoRate',l:'変動費率（売上に対する割合）',u:'%',st:0.5},
    {id:'kotei',l:'年間の固定費予算',u:'万円',st:0.1},
    {id:'remain',l:'まだの月の見込み',type:'sel',o:[['budget','予算どおりと考える'],['rate','ここまでの売上の達成率・変動費率が続くと考える']]}]}
  ],
  blank:V=>{V.act={}},
  calc:V=>yojitsuCalc(V),
  result(V,R){
    const neg=v=>v<0?' class="neg"':'',rs=R.rows,sg=v=>(v>=0?'＋':'')+yjM(v);
    const grid=`<div class="cfwrap"><table class="cf yjgrid"><thead><tr><th>月</th><th>売上の予算</th><th>売上の実績</th><th>変動費の実績</th><th>固定費の実績</th><th>利益の実績</th><th>予算との差</th></tr></thead><tbody>
      ${rs.map(r=>{const a=(V.act||{})['m'+r.m]||{},inp=(k,ph)=>`<input type="number" inputmode="decimal" step="0.1" id="yj_${r.m}_${k}" data-yj="${r.m}" data-yk="${k}" value="${a[k]==null?'':esc(a[k])}" placeholder="${ph}" style="width:6.5em;text-align:right">`;
        return `<tr><th>${r.m}月</th><td>${yjM(r.bU)}</td><td>${inp('u','')}</td><td>${inp('h',yjM(r.bU*R.hr))}</td><td>${inp('k',yjM(r.bK))}</td><td>${r.has?`<b${neg(r.aP)}>${yjM(r.aP)}</b>`:'—'}</td><td>${r.has?`<span${neg(r.aP-r.bP)}>${sg(r.aP-r.bP)}</span>`:'—'}</td></tr>`}).join('')}</tbody></table></div>
      <p class="unit" style="margin:4px 0 0">試算表が出たら、その月の売上を入れてください（変動費・固定費は空欄なら予算の割合で計算します）。入れた内容はこの端末に保存されます。</p>`;
    const tips=[];
    if(R.done.length){
      tips.push(`入力した${R.done.length}か月の累計で、売上は予算の<b>${yjP(R.rate*100)}%</b>（${yjM(R.cu)}万円）、利益は予算${yjM(R.doneB)}万円に対して<b${neg(R.doneA)}>${yjM(R.doneA)}万円</b>（<b${neg(R.diff)}>${sg(R.diff)}万円</b>）です。`);
      const parts=[['売上の差',R.vSales],['原価率の差',R.vRate],['固定費の差',R.vFix]].sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
      tips.push(`差の内訳は、${parts.map(p=>`${p[0]} <b${neg(p[1])}>${sg(p[1])}万円</b>`).join('、')}。いちばん大きいのは<b>${parts[0][0]}</b>なので、まずここの原因（${parts[0][0]==='売上の差'?'客数・単価・受注のずれ':parts[0][0]==='原価率の差'?'仕入値・値引き・ロス・外注の増加':'人件費・広告・修繕などの増減'}）を確かめましょう。`);
      tips.push(`このままいくと、年間の着地見込みは売上<b>${yjM(R.fu)}万円</b>、利益<b${neg(R.fc)}>${yjM(R.fc)}万円</b>（予算${yjM(R.budgetP)}万円に対して${sg(R.fc-R.budgetP)}万円）です。`);
      const left=12-R.done.length;if(left>0&&R.fc<R.budgetP)tips.push(`予算の利益に届くには、残り${left}か月で毎月<b>${yjM((R.budgetP-R.fc)/left)}万円</b>ずつ利益を上乗せする必要があります（限界利益率${yjP((1-R.hr)*100)}%なら、売上で月${yjM((R.budgetP-R.fc)/left/Math.max(0.01,1-R.hr))}万円）。`);
    }else tips.push('下の表に、終わった月の実績（売上）を入れると、予算との差と着地見込みが出ます。');
    const lb=rs.map(r=>r.m+'月');
    return `<h2>計算結果</h2><p class="unit">入力するたびに自動で更新されます（単位：万円）。</p>
    <div class="panels"><section class="panel"><div class="ph"><span class="nm">ここまでの累計（${R.done.length}か月）</span></div><div class="kv">${kvRow('売上の達成率',yjP(R.rate*100)+'<small>%</small>')}${kvRow('利益（実績）',yjM(R.doneA)+'<small>万円</small>',R.doneA<0)}${kvRow('予算との差',sg(R.diff)+'<small>万円</small>',R.diff<0)}</div></section>
     <section class="panel"><div class="ph"><span class="nm">年間の着地見込み</span></div><div class="kv">${kvRow('売上',yjM(R.fu)+'<small>万円</small>')}${kvRow('利益',yjM(R.fc)+'<small>万円</small>',R.fc<0)}${kvRow('利益の予算',yjM(R.budgetP)+'<small>万円</small>')}</div></section></div>
    <section class="chartcard" style="margin-top:14px"><h3 style="font-size:16px;margin:0 0 4px">利益の累計：予算・実績・着地見込み</h3><p class="unit" style="margin:0 0 8px">実線が実績、点線が予算、紫が「このままいった場合」の見込みです。</p>
     ${vzLine({xs:rs.map(r=>r.i),series:[{name:'予算の累計',color:'var(--muted)',vals:rs.map(r=>r.cumB),dash:1},{name:'実績の累計',color:'var(--brand)',vals:rs.map(r=>r.cumA)},{name:'着地見込み',color:'var(--planC)',vals:R.fcLine,dash:1}],xFmt:v=>lb[Math.round(v)]||'',aria:'利益の累計',
       rd:i=>{const r=rs[i];return `<span><b>${r.m}月</b>まで</span><span>予算 <b>${yjM(r.cumB)}</b></span><span>実績 <b>${r.cumA==null?'—':yjM(r.cumA)}</b></span>${R.fcLine[i]!=null?`<span>見込み <b>${yjM(R.fcLine[i])}</b></span>`:''}`}})}</section>
    <section class="chartcard"><h3 style="font-size:16px;margin:0 0 8px">毎月の売上：予算と実績</h3>
     ${vzBars({labels:lb,bars:[{name:'売上の予算',color:'var(--line)',vals:rs.map(r=>r.bU)},{name:'売上の実績',color:'var(--brand)',vals:rs.map(r=>r.aU||0)}],aria:'毎月の売上',
       rd:i=>{const r=rs[i];return `<span><b>${r.m}月</b></span><span>予算 <b>${yjM(r.bU)}</b></span><span>実績 <b>${r.has?yjM(r.aU):'—'}</b></span>${r.has?`<span>達成率 <b>${yjP(r.aU/Math.max(0.01,r.bU)*100)}%</b></span>`:''}`}})}</section>
    <section class="advice"><h3>入力した予算と実績から</h3><ul>${tips.map(t=>`<li>${t}</li>`).join('')}</ul></section>
    <h3 style="margin-top:22px">毎月の実績を入れる</h3>${grid}
    <div class="taxnote">予算は年間の額を12か月で均等に割っています。季節で売上が大きく変わる業種は、累計と着地見込みで判断してください。差の内訳は、売上の差に予算の限界利益率をかけたもの、原価率の差に実績の売上をかけたもの、固定費の差の3つに分けた目安です。</div>`;
  },
  dock:(V,R)=>['利益の着地見込み',yjM(R.fc)+' 万円',R.fc<R.budgetP],
  related:['rieki','shikin','kessan']
};
Object.assign(GDEF,{yojitsu:YOJITSUDEF});
/* 実績の表：入力したら保存し、欄を離れたら結果を描き直す（入力中の欄にフォーカスを戻す） */
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.yj)return;const V=gtState(YOJITSUDEF);V.act=V.act||{};const k='m'+t.dataset.yj;V.act[k]=Object.assign({},V.act[k]||{},{[t.dataset.yk]:t.value===''?'':parseFloat(t.value)});V.example=false;gtSave(YOJITSUDEF)});
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.yj)return;setTimeout(()=>{const id=document.activeElement&&document.activeElement.id;gtBar(YOJITSUDEF);gtRender(YOJITSUDEF);if(id){const el=document.getElementById(id);if(el)el.focus()}},0)});
