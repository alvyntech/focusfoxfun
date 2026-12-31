const pdfEscapes={'€':128,'…':133,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151}
const safeWin=s=>Array.from(s).every(c=>c.codePointAt(0)<256||pdfEscapes[c])
const pageWidth=(s,size)=>{
 if(typeof document==='undefined') return [...s].reduce((v,c)=>v+(/[il., ]/.test(c)?.29:/[MW@]/.test(c)?.91:.56),0)*size
 const ctx=pageWidth.canvas??=document.createElement('canvas').getContext('2d')
 ctx.font=size+'px Arial, sans-serif'
 return ctx.measureText(s).width
}
function fitText(str,maxLines,n=11) {
 let t=str.replace(/\s+/g,' ').trim(),out=[]
 while(t&&out.length<maxLines){
  let k=Math.min(t.length,140)
  while(k>0&&pageWidth(t.slice(0,k)+(out.length===maxLines-1?'…':''),n)>503) k--
  if(k<t.length&&t.lastIndexOf(' ',k)>k*.57) k=t.lastIndexOf(' ',k)
  out.push(t.slice(0,k))
  t=t.slice(k).trim()
 }
 if(t) out[out.length-1]+='…'
 return out
}
function pageLayout(r){
 let ops=[],cut=false
 const add=(x,y,size,s,bold=false)=>ops.push({x,y,size,s,bold})
 const rule=y=>ops.push({y})
 add(40,51,20,r.title,true)
 add(40,75,11.5,r.sub);rule(92)
 let room=Math.floor((766-105-r.secs.length*36)/15)
 // Perguntas primeiro, em até meia página. Depois as contagens e, no que sobrar, os registros mais recentes.
 const most=[5,3,3]
 let desired=r.secs.map(([,xs],i)=>xs.reduce((z,t)=>z+fitText(t,most[i]).length,0))
 let budgets=[Math.min(desired[0],Math.floor(room/2)),desired[1]]
 budgets.push(Math.max(1,Math.min(desired[2],room-budgets[0]-budgets[1])))
 let y=111
 for(const [i,[h,xs]] of r.secs.entries()){
  add(40,y+4,13,h,true)
  let remaining=budgets[i]
  y+=24
  for(let j=0;j<xs.length;j++){
   const lines=fitText(xs[j],Math.max(1,Math.min(most[i],remaining-(j<xs.length-1?1:0))))
   if(lines.at(-1)?.endsWith('…'))cut=true
   if(remaining===1&&j<xs.length-1){
    add(42,y,10.5,'+ '+(xs.length-j)+' '+t('moreItems',r.l));y+=15;cut=true;break
   }
   lines.forEach((line,n)=>{ add(42,y,11,(n?'   ':'•  ')+line);y+=15;remaining-- })
  }
  y+=12
 }
 rule(779)
 add(40,801,8,t('source',r.l)+(cut?'   ·   '+t('cut',r.l):''))
 add(530,801,10,'1 / 1',true)
 return {ops,cut,printOnly:ops.some(o=>o.s&&!safeWin(o.s))}
}
const paperSVG=({ops})=>`<svg viewBox="0 0 595 842" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="paper" fill="#1a1a1a" font-family="Arial,sans-serif"><rect width="595" height="842" fill="white"/>${ops.map(o=>o.s===undefined?`<path d="M40 ${o.y}H555" stroke="#777" stroke-width=".7"/>`:`<text x="${o.x}" y="${o.y}" font-size="${o.size}" font-weight="${o.bold?'bold':'normal'}">${esc(o.s)}</text>`).join('')}</svg>`
// Uma página com fontes PDF padrão e texto selecionável. Para outros alfabetos, usa a impressão do navegador.
function makePDF({ops}){
 const win=s=>Array.from(s,c=>String.fromCharCode(pdfEscapes[c]||c.codePointAt(0))).join('').replace(/[()\\]/g,c=>'\\'+c)
 const body=ops.map(o=>o.s==null?`0.5 G 0.6 w 40 ${842-o.y} m 555 ${842-o.y} l S`:`BT /F${o.bold?2:1} ${o.size} Tf ${o.x} ${842-o.y} Td (${win(o.s)}) Tj ET`).join('\n')+'\n'
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
 '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
 ...['Helvetica','Helvetica-Bold'].map(name=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+name+' /Encoding /WinAnsiEncoding >>'),
 '<< /Length '+body.length+' >>\nstream\n'+body+'endstream']
 let out='%PDF-1.4\n%âãÏÓ\n',xref='xref\n0 7\n0000000000 65535 f \n'
 objects.forEach((obj,i)=>{xref+=String(out.length).padStart(10,'0')+' 00000 n \n';out+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'})
 out+=xref+'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n'+out.length+'\n%%EOF\n'
 return Uint8Array.from(out,c=>c.charCodeAt(0))
}

