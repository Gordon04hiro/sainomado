/* ---------- 新しいツール用のグラフ（折れ線・棒・横棒）。なぞると数字が出る ---------- */
const VZW=680,vzW=()=>{try{return window.innerWidth<560?420:680}catch(e){return 680}};
const vzNum=v=>(Math.round(v*10)/10).toLocaleString('ja-JP');
const vzLegend=items=>`<div class="legend" style="margin-top:6px">${items.map(it=>`<span><i style="display:inline-block;width:18px;height:${it.bar?10:0}px;${it.bar?`background:${it.color};border-radius:2px`:`border-top:3px ${it.dash?'dashed':'solid'} ${it.color}`}"></i>${esc(it.name)}</span>`).join('')}</div>`;
let vzSeq=0;
/* 折れ線：o={xs:[数値], series:[{name,color,vals,dash,fill}], xFmt, yUnit, xUnit, zones:[{from,to,label}], marks:[{x,label}], dot:x, rd:(i)=>'なぞったときの文' } */
function vzLine(o){
  const W=vzW(),H=o.h||250,L=56,R=14,T=18,B=30,xs=o.xs,x0=xs[0],x1=xs[xs.length-1];
  let lo=0,hi=0;o.series.forEach(s=>s.vals.forEach(v=>{if(v!=null){lo=Math.min(lo,v);hi=Math.max(hi,v)}}));
  const tk=niceTicks(lo,hi,4),y0=tk[0],y1=tk[tk.length-1];
  const X=x=>L+(x-x0)/((x1-x0)||1)*(W-L-R),Y=v=>T+(y1-v)*(H-T-B)/((y1-y0)||1);
  let g='';
  (o.zones||[]).forEach(z=>{g+=`<rect x="${X(z.from-0.5).toFixed(1)}" y="${T}" width="${Math.max(2,X(z.to+0.5)-X(z.from-0.5)).toFixed(1)}" height="${H-T-B}" fill="var(--bad)" fill-opacity=".09"/>${z.label?`<text x="${((X(z.from)+X(z.to))/2).toFixed(1)}" y="${T+12}" text-anchor="middle" style="fill:var(--bad);font-size:11px">${esc(z.label)}</text>`:''}`});
  tk.forEach(v=>{g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-width="${v===0?1.6:1}"${v===0?'':' stroke-dasharray="2 3"'}/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${v<0?'▲':''}${Math.abs(v).toLocaleString('ja-JP')}</text>`});
  niceTicks(x0,x1,5).filter(v=>v>=x0&&v<=x1).forEach(v=>{g+=`<text x="${X(v)}" y="${H-10}" text-anchor="middle">${o.xFmt?o.xFmt(v):v}</text>`});
  (o.marks||[]).forEach((m,k)=>{if(m.x<x0||m.x>x1)return;g+=`<line x1="${X(m.x)}" x2="${X(m.x)}" y1="${T}" y2="${H-B}" stroke="var(--coin)" stroke-dasharray="3 3" stroke-opacity=".8"/><text x="${X(m.x)+3}" y="${H-B-6-(k%3)*12}" style="fill:var(--coin);font-size:10px">${esc(m.label)}</text>`});
  o.series.slice().reverse().forEach(s=>{const pts=s.vals.map((v,i)=>v==null?null:X(xs[i]).toFixed(1)+','+Y(v).toFixed(1)).filter(Boolean).join(' ');
    if(s.fill)g+=`<polygon points="${X(x0)},${Y(Math.max(0,y0))} ${pts} ${X(x1)},${Y(Math.max(0,y0))}" fill="${s.color}" fill-opacity=".08"/>`;
    g+=`<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linejoin="round"${s.dash?' stroke-dasharray="5 4"':''}/>`});
  if(o.dot!=null){const i=xs.findIndex(x=>Math.abs(x-o.dot)<1e-6);if(i>=0)o.series.forEach(s=>{if(s.vals[i]!=null)g+=`<circle cx="${X(xs[i])}" cy="${Y(s.vals[i])}" r="5" fill="var(--surface)" stroke="${s.color}" stroke-width="2.6"/>`})}
  g+=`<text x="${L+4}" y="${T-5}" style="font-size:10px">（${esc(o.yUnit||'万円')}）</text>${o.xUnit?`<text x="${W-R}" y="${H-B-6}" text-anchor="end" style="font-size:10px">${esc(o.xUnit)} →</text>`:''}`;
  const id='vz'+(++vzSeq);VZ[id]={xs,L,R,rd:o.rd,X,W};
  return `<svg class="chart vz" id="${id}" data-vz="1" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria||'グラフ')}">${g}<line class="vzcur" x1="0" x2="0" y1="${T}" y2="${H-B}" stroke="var(--muted)" stroke-width="1" visibility="hidden"/><rect x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}" fill="transparent"/></svg>
   <div class="readout" id="${id}r">${o.rd&&o.dot!=null?o.rd(xs.findIndex(x=>Math.abs(x-o.dot)<1e-6)):'<span>グラフをなぞると、その点の数字が出ます</span>'}</div>${vzLegend(o.series)}`;
}
/* 縦棒（＋折れ線）：o={labels:[], bars:[{name,color,vals,colorNeg}], line:{name,color,vals}, yUnit, rd } */
function vzBars(o){
  const W=vzW(),H=o.h||250,L=56,R=14,T=18,B=30,nn=o.labels.length;
  let lo=0,hi=0;if(o.stack){o.labels.forEach((_,i)=>{hi=Math.max(hi,o.bars.reduce((t,b)=>t+Math.max(0,b.vals[i]||0),0))})}else o.bars.forEach(s=>s.vals.forEach(v=>{lo=Math.min(lo,v);hi=Math.max(hi,v)}));if(o.ref){lo=Math.min(lo,o.ref.v);hi=Math.max(hi,o.ref.v)}if(o.line)o.line.vals.forEach(v=>{lo=Math.min(lo,v);hi=Math.max(hi,v)});
  const tk=niceTicks(lo,hi,4),y0=tk[0],y1=tk[tk.length-1],bw=(W-L-R)/nn,Y=v=>T+(y1-v)*(H-T-B)/((y1-y0)||1),cx=i=>L+bw*(i+0.5);
  let g='';
  tk.forEach(v=>{g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-width="${v===0?1.6:1}"${v===0?'':' stroke-dasharray="2 3"'}/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${v<0?'▲':''}${Math.abs(v).toLocaleString('ja-JP')}</text>`});
  const k=o.stack?1:o.bars.length,w=Math.min(26,bw*0.7/k);
  if(o.stack){o.labels.forEach((_,i)=>{let acc=0;o.bars.forEach(s=>{const v=Math.max(0,s.vals[i]||0);if(!v)return;const y=Y(acc+v),h=Y(acc)-Y(acc+v);g+=`<rect x="${(cx(i)-w/2).toFixed(1)}" y="${y.toFixed(1)}" width="${(w-1).toFixed(1)}" height="${Math.max(0.5,h).toFixed(1)}" fill="${s.color}"/>`;acc+=v})})}
  else o.bars.forEach((s,j)=>s.vals.forEach((v,i)=>{if(!v)return;const x=cx(i)-w*k/2+w*j,y=Math.min(Y(v),Y(0)),h=Math.abs(Y(v)-Y(0));
    g+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(w-1).toFixed(1)}" height="${Math.max(0.5,h).toFixed(1)}" rx="2" fill="${v<0&&s.colorNeg?s.colorNeg:s.color}"/>`}));
  const step=Math.ceil(nn/12);o.labels.forEach((l,i)=>{if(i%step===0||(i===nn-1&&(nn-1)%step>=step/2+0.5))g+=`<text x="${cx(i)}" y="${H-10}" text-anchor="middle">${esc(l)}</text>`});
  if(o.ref){g+=`<line x1="${L}" x2="${W-R}" y1="${Y(o.ref.v).toFixed(1)}" y2="${Y(o.ref.v).toFixed(1)}" stroke="var(--bad)" stroke-dasharray="5 4"/><text x="${W-R}" y="${(Y(o.ref.v)-4).toFixed(1)}" text-anchor="end" style="fill:var(--bad);font-size:10px">${esc(o.ref.label)}</text>`}
  if(o.line){const pts=o.line.vals.map((v,i)=>cx(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ');g+=`<polyline points="${pts}" fill="none" stroke="${o.line.color}" stroke-width="2.4" stroke-linejoin="round"/>`+o.line.vals.map((v,i)=>`<circle cx="${cx(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3" fill="${o.line.color}"/>`).join('')}
  g+=`<text x="${L+4}" y="${T-5}" style="font-size:10px">（${esc(o.yUnit||'万円')}）</text>`;
  const id='vz'+(++vzSeq);VZ[id]={xs:o.labels.map((_,i)=>i),L,R,rd:o.rd,X:i=>cx(i),W};
  return `<svg class="chart vz" id="${id}" data-vz="1" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria||'グラフ')}">${g}<line class="vzcur" x1="0" x2="0" y1="${T}" y2="${H-B}" stroke="var(--muted)" stroke-width="1" visibility="hidden"/><rect x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}" fill="transparent"/></svg>
   <div class="readout" id="${id}r"><span>グラフをなぞると、その時点の数字が出ます</span></div>${vzLegend([...o.bars.map(b=>({name:b.name,color:b.color,bar:1})),...(o.line?[o.line]:[])])}`;
}
/* 横棒の比較：rows=[{label,a,b,c}]（a＝予算などの基準、b＝実績、c＝目印の線）、names=[aの名前,bの名前,cの名前] */
function vzHBars(rows,names){
  const W=440,rh=30,L=128,R=42,T=8,H=T+rows.length*rh+8,mx=Math.max(1,...rows.flatMap(r=>[r.a||0,r.b||0,r.c||0]));
  const X=v=>L+v/mx*(W-L-R);let g='';
  rows.forEach((r,i)=>{const y=T+i*rh;
    g+=`<text x="${L-8}" y="${y+18}" text-anchor="end" style="font-size:12.5px;fill:var(--ink)">${esc(r.label.length>8?r.label.slice(0,7)+'…':r.label)}</text>
     <rect x="${L}" y="${y+5}" width="${(X(r.a)-L).toFixed(1)}" height="18" rx="3" fill="var(--brand-soft,#e2f1ef)" stroke="var(--brand)" stroke-opacity=".35"/>`;
    if(r.b!=null)g+=`<rect x="${L}" y="${y+9}" width="${Math.max(1,X(r.b)-L).toFixed(1)}" height="10" rx="2" fill="${r.b>r.a?'var(--bad)':'var(--brand)'}"/>`;
    if(r.c!=null)g+=`<line x1="${X(r.c).toFixed(1)}" x2="${X(r.c).toFixed(1)}" y1="${y+2}" y2="${y+26}" stroke="var(--coin)" stroke-width="2"/>`;
    g+=`<text x="${(Math.max(X(r.a),r.b!=null?X(r.b):0)+6).toFixed(1)}" y="${y+18}" style="font-size:11px">${vzNum(r.b!=null?r.b:r.a)}</text>`});
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" style="max-width:600px" role="img" aria-label="${esc(names[0])}の比較">${g}</svg>
   <div class="legend" style="margin-top:6px"><span><i style="display:inline-block;width:18px;height:10px;background:var(--brand-soft,#e2f1ef);border:1px solid var(--brand)"></i>${esc(names[0])}</span>${names[1]?`<span><i style="display:inline-block;width:18px;height:6px;background:var(--brand)"></i>${esc(names[1])}${names[1]==='使った額'?'（赤は予算オーバー）':''}</span>`:''}${names[2]?`<span><i style="display:inline-block;width:0;height:14px;border-left:2px solid var(--coin)"></i>${esc(names[2])}</span>`:''}</div>`;
}
const VZ={};
document.addEventListener('pointermove',vzMove);document.addEventListener('pointerdown',vzMove);
function vzMove(e){const svg=e.target.closest&&e.target.closest('svg[data-vz]');if(!svg)return;const o=VZ[svg.id];if(!o||!o.rd)return;
  const b=svg.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*(o.W||VZW);let bi=0,bd=1e9;o.xs.forEach((v,i)=>{const d=Math.abs(o.X(v)-x);if(d<bd){bd=d;bi=i}});
  const cur=svg.querySelector('.vzcur');if(cur){cur.setAttribute('x1',o.X(o.xs[bi]));cur.setAttribute('x2',o.X(o.xs[bi]));cur.setAttribute('visibility','visible')}
  const r=document.getElementById(svg.id+'r');if(r)r.innerHTML=o.rd(bi)}
/* レーダー：axes=[{label,score(0〜5 or null),note}] */
function vzRadar(axes,title){
  const W=440,H=330,cx=W/2,cy=H/2+6,Rr=118,n=axes.length,ang=i=>-Math.PI/2+i*2*Math.PI/n,P=(i,r)=>[cx+Math.cos(ang(i))*r,cy+Math.sin(ang(i))*r];
  let g='';for(let lv=1;lv<=5;lv++)g+=`<polygon points="${axes.map((_,i)=>P(i,Rr*lv/5).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="${lv===5?'var(--brand-soft,#e2f1ef)':'none'}" fill-opacity=".5" stroke="var(--line)"/>`;
  axes.forEach((a,i)=>{const [x,y]=P(i,Rr),[lx,ly]=P(i,Rr+26);g+=`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)"/><text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" text-anchor="middle" style="font-size:13px;fill:var(--ink);font-weight:600">${esc(a.label)}</text><text x="${lx.toFixed(1)}" y="${(ly+19).toFixed(1)}" text-anchor="middle" style="font-size:11px">${a.score==null?'—':a.score+' / 5'}</text>`});
  const pts=axes.map((a,i)=>P(i,Rr*(a.score==null?0:a.score)/5).map(v=>v.toFixed(1)).join(',')).join(' ');
  g+=`<polygon points="${pts}" fill="var(--brand)" fill-opacity=".22" stroke="var(--brand)" stroke-width="2.4"/>`+axes.map((a,i)=>a.score==null?'':`<circle cx="${P(i,Rr*a.score/5)[0].toFixed(1)}" cy="${P(i,Rr*a.score/5)[1].toFixed(1)}" r="4" fill="var(--brand)"/>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" style="max-width:480px;margin:0 auto" role="img" aria-label="${esc(title||'レーダーチャート')}">${g}</svg>`;
}
/* 滝グラフ：steps=[{label,v,total(bool)}]。total は 0から積み上げた合計の柱 */
function vzWaterfall(steps,unit){
  const W=vzW(),H=270,L=50,R=8,T=34,B=40,nn=steps.length;let run=0;const bars=steps.map(s=>{if(s.total){const b={...s,a:0,b:s.v};run=s.v;return b}const a=run;run+=s.v;return{...s,a,b:run}});
  let lo=0,hi=0;bars.forEach(b=>{lo=Math.min(lo,b.a,b.b);hi=Math.max(hi,b.a,b.b)});
  const tk=niceTicks(lo,hi,4),y0=tk[0],y1=tk[tk.length-1],bw=(W-L-R)/nn,Y=v=>T+(y1-v)*(H-T-B)/((y1-y0)||1);
  let g='';tk.forEach(v=>{g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-width="${v===0?1.6:1}"${v===0?'':' stroke-dasharray="2 3"'}/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${v<0?'▲':''}${Math.abs(v).toLocaleString('ja-JP')}</text>`});
  bars.forEach((b,i)=>{const x=L+bw*i+bw*0.18,w=bw*0.64,y=Math.min(Y(b.a),Y(b.b)),h=Math.max(1,Math.abs(Y(b.a)-Y(b.b)));
    const col=b.total?(b.v<0?'var(--bad)':'var(--brand)'):(b.v<0?'var(--coin)':'var(--good,#1d7a4c)');
    g+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${col}" fill-opacity="${b.total?1:.85}"/>`;
    if(i<nn-1)g+=`<line x1="${(x+w).toFixed(1)}" x2="${(x+bw).toFixed(1)}" y1="${Y(b.b).toFixed(1)}" y2="${Y(b.b).toFixed(1)}" stroke="var(--muted)" stroke-dasharray="2 2"/>`;
    g+=`<text x="${(x+w/2).toFixed(1)}" y="${(y-5).toFixed(1)}" text-anchor="middle" style="font-size:11px;fill:var(--ink)">${b.v<0?'−':''}${vzNum(Math.abs(b.v))}</text><text x="${(x+w/2).toFixed(1)}" y="${H-22}" text-anchor="middle" style="font-size:11px">${esc(b.label)}</text>`});
  g+=`<text x="${L+4}" y="12" style="font-size:10px">（${esc(unit||'万円')}）</text>`;
  return `<svg class="chart vz" viewBox="0 0 ${W} ${H}" role="img" aria-label="損益の流れ">${g}</svg>`;
}
/* 貸借対照表の図：左に資産、右に負債＋純資産（面積の比） */
function vzBS(o){
  const W=440,H=300,T=24,B=10,colW=150,gap=40,x1=(W-colW*2-gap)/2,x2=x1+colW+gap,tot=Math.max(1,o.assets,o.liab+Math.max(0,o.equity)),Hh=H-T-B,s=v=>Math.max(0,v)/tot*Hh;
  const box=(x,y,h,col,label,v)=>h<=0?'':`<rect x="${x}" y="${y.toFixed(1)}" width="${colW}" height="${h.toFixed(1)}" fill="${col}" stroke="var(--surface)" stroke-width="2" rx="3"/>${h>26?`<text x="${x+colW/2}" y="${(y+h/2).toFixed(1)}" text-anchor="middle" style="font-size:12px;fill:#fff;font-weight:600">${esc(label)}</text><text x="${x+colW/2}" y="${(y+h/2+15).toFixed(1)}" text-anchor="middle" style="font-size:11px;fill:#fff">${vzNum(v)}</text>`:''}`;
  let g=`<text x="${x1+colW/2}" y="14" text-anchor="middle" style="font-size:12px;fill:var(--ink);font-weight:600">資産（持っているもの）</text><text x="${x2+colW/2}" y="14" text-anchor="middle" style="font-size:12px;fill:var(--ink);font-weight:600">負債＋純資産（お金の出どころ）</text>`;
  let y=T;g+=box(x1,y,s(o.cur),'#3f8f8a','流動資産',o.cur);y+=s(o.cur);g+=box(x1,y,s(o.assets-o.cur),'#6aa9a4','固定資産など',o.assets-o.cur);
  y=T;g+=box(x2,y,s(o.curL),'#c97a3a','流動負債',o.curL);y+=s(o.curL);g+=box(x2,y,s(o.liab-o.curL),'#e09a5c','固定負債',o.liab-o.curL);y+=s(o.liab-o.curL);
  g+=o.equity>=0?box(x2,y,s(o.equity),'#5a63b8','純資産',o.equity):`<text x="${x2+colW/2}" y="${Math.min(H-6,y+16).toFixed(1)}" text-anchor="middle" style="font-size:12px;fill:var(--bad);font-weight:600">債務超過 ${vzNum(-o.equity)}</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" style="max-width:480px;margin:0 auto" role="img" aria-label="貸借対照表の図">${g}</svg>`;
}
