/* ---------- 新しいツール用のグラフ（折れ線・棒・横棒）。なぞると数字が出る ---------- */
const VZW=680;
const vzNum=v=>(Math.round(v*10)/10).toLocaleString('ja-JP');
const vzLegend=items=>`<div class="legend" style="margin-top:6px">${items.map(it=>`<span><i style="display:inline-block;width:18px;height:${it.bar?10:0}px;${it.bar?`background:${it.color};border-radius:2px`:`border-top:3px ${it.dash?'dashed':'solid'} ${it.color}`}"></i>${esc(it.name)}</span>`).join('')}</div>`;
let vzSeq=0;
/* 折れ線：o={xs:[数値], series:[{name,color,vals,dash,fill}], xFmt, yUnit, xUnit, zones:[{from,to,label}], marks:[{x,label}], dot:x, rd:(i)=>'なぞったときの文' } */
function vzLine(o){
  const W=VZW,H=o.h||250,L=56,R=14,T=18,B=30,xs=o.xs,x0=xs[0],x1=xs[xs.length-1];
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
  const id='vz'+(++vzSeq);VZ[id]={xs,L,R,rd:o.rd,X};
  return `<svg class="chart" id="${id}" data-vz="1" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria||'グラフ')}">${g}<line class="vzcur" x1="0" x2="0" y1="${T}" y2="${H-B}" stroke="var(--muted)" stroke-width="1" visibility="hidden"/><rect x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}" fill="transparent"/></svg>
   <div class="readout" id="${id}r">${o.rd&&o.dot!=null?o.rd(xs.findIndex(x=>Math.abs(x-o.dot)<1e-6)):'<span>グラフをなぞると、その点の数字が出ます</span>'}</div>${vzLegend(o.series)}`;
}
/* 縦棒（＋折れ線）：o={labels:[], bars:[{name,color,vals,colorNeg}], line:{name,color,vals}, yUnit, rd } */
function vzBars(o){
  const W=VZW,H=o.h||250,L=56,R=14,T=18,B=30,nn=o.labels.length;
  let lo=0,hi=0;o.bars.forEach(s=>s.vals.forEach(v=>{lo=Math.min(lo,v);hi=Math.max(hi,v)}));if(o.line)o.line.vals.forEach(v=>{lo=Math.min(lo,v);hi=Math.max(hi,v)});
  const tk=niceTicks(lo,hi,4),y0=tk[0],y1=tk[tk.length-1],bw=(W-L-R)/nn,Y=v=>T+(y1-v)*(H-T-B)/((y1-y0)||1),cx=i=>L+bw*(i+0.5);
  let g='';
  tk.forEach(v=>{g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-width="${v===0?1.6:1}"${v===0?'':' stroke-dasharray="2 3"'}/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${v<0?'▲':''}${Math.abs(v).toLocaleString('ja-JP')}</text>`});
  const k=o.bars.length,w=Math.min(26,bw*0.7/k);
  o.bars.forEach((s,j)=>s.vals.forEach((v,i)=>{if(!v)return;const x=cx(i)-w*k/2+w*j,y=Math.min(Y(v),Y(0)),h=Math.abs(Y(v)-Y(0));
    g+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(w-1).toFixed(1)}" height="${Math.max(0.5,h).toFixed(1)}" rx="2" fill="${v<0&&s.colorNeg?s.colorNeg:s.color}"/>`}));
  const step=Math.ceil(nn/12);o.labels.forEach((l,i)=>{if(i%step===0||i===nn-1)g+=`<text x="${cx(i)}" y="${H-10}" text-anchor="middle">${esc(l)}</text>`});
  if(o.line){const pts=o.line.vals.map((v,i)=>cx(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ');g+=`<polyline points="${pts}" fill="none" stroke="${o.line.color}" stroke-width="2.4" stroke-linejoin="round"/>`+o.line.vals.map((v,i)=>`<circle cx="${cx(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3" fill="${o.line.color}"/>`).join('')}
  g+=`<text x="${L+4}" y="${T-5}" style="font-size:10px">（${esc(o.yUnit||'万円')}）</text>`;
  const id='vz'+(++vzSeq);VZ[id]={xs:o.labels.map((_,i)=>i),L,R,rd:o.rd,X:i=>cx(i)};
  return `<svg class="chart" id="${id}" data-vz="1" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria||'グラフ')}">${g}<line class="vzcur" x1="0" x2="0" y1="${T}" y2="${H-B}" stroke="var(--muted)" stroke-width="1" visibility="hidden"/><rect x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}" fill="transparent"/></svg>
   <div class="readout" id="${id}r"><span>グラフをなぞると、その年の数字が出ます</span></div>${vzLegend([...o.bars.map(b=>({name:b.name,color:b.color,bar:1})),...(o.line?[o.line]:[])])}`;
}
/* 横棒の比較：rows=[{label,a,b,c}]（a＝予算などの基準、b＝実績、c＝目印の線）、names=[aの名前,bの名前,cの名前] */
function vzHBars(rows,names){
  const W=440,rh=30,L=128,R=42,T=8,H=T+rows.length*rh+8,mx=Math.max(1,...rows.flatMap(r=>[r.a||0,r.b||0,r.c||0]));
  const X=v=>L+v/mx*(W-L-R);let g='';
  rows.forEach((r,i)=>{const y=T+i*rh;
    g+=`<text x="${L-8}" y="${y+18}" text-anchor="end" style="font-size:12.5px;fill:var(--ink)">${esc(r.label.length>9?r.label.slice(0,9)+'…':r.label)}</text>
     <rect x="${L}" y="${y+5}" width="${(X(r.a)-L).toFixed(1)}" height="18" rx="3" fill="var(--brand-soft,#e2f1ef)" stroke="var(--brand)" stroke-opacity=".35"/>`;
    if(r.b!=null)g+=`<rect x="${L}" y="${y+9}" width="${Math.max(1,X(r.b)-L).toFixed(1)}" height="10" rx="2" fill="${r.b>r.a?'var(--bad)':'var(--brand)'}"/>`;
    if(r.c!=null)g+=`<line x1="${X(r.c).toFixed(1)}" x2="${X(r.c).toFixed(1)}" y1="${y+2}" y2="${y+26}" stroke="var(--coin)" stroke-width="2"/>`;
    g+=`<text x="${(Math.max(X(r.a),r.b!=null?X(r.b):0)+6).toFixed(1)}" y="${y+18}" style="font-size:11px">${vzNum(r.b!=null?r.b:r.a)}</text>`});
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" style="max-width:600px" role="img" aria-label="${esc(names[0])}の比較">${g}</svg>
   <div class="legend" style="margin-top:6px"><span><i style="display:inline-block;width:18px;height:10px;background:var(--brand-soft,#e2f1ef);border:1px solid var(--brand)"></i>${esc(names[0])}</span>${names[1]?`<span><i style="display:inline-block;width:18px;height:6px;background:var(--brand)"></i>${esc(names[1])}（赤は予算オーバー）</span>`:''}${names[2]?`<span><i style="display:inline-block;width:0;height:14px;border-left:2px solid var(--coin)"></i>${esc(names[2])}</span>`:''}</div>`;
}
const VZ={};
document.addEventListener('pointermove',vzMove);document.addEventListener('pointerdown',vzMove);
function vzMove(e){const svg=e.target.closest&&e.target.closest('svg[data-vz]');if(!svg)return;const o=VZ[svg.id];if(!o||!o.rd)return;
  const b=svg.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*VZW;let bi=0,bd=1e9;o.xs.forEach((v,i)=>{const d=Math.abs(o.X(v)-x);if(d<bd){bd=d;bi=i}});
  const cur=svg.querySelector('.vzcur');if(cur){cur.setAttribute('x1',o.X(o.xs[bi]));cur.setAttribute('x2',o.X(o.xs[bi]));cur.setAttribute('visibility','visible')}
  const r=document.getElementById(svg.id+'r');if(r)r.innerHTML=o.rd(bi)}
