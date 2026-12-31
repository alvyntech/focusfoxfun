const fs=require('node:fs'),path=require('node:path')
const app=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')
const target=process.argv[2]||path.join(__dirname,'navegador.html')
let html=`<html lang="pt-BR"><meta charset="utf-8"><title>FocusFoxFun · Medidas</title><style>body{font:18px system-ui;color:#181339}iframe{border:0;position:absolute;left:0;top:100%;transform:scale(.2);transform-origin:0 0}p{margin:8px}#out{font:16px monospace;white-space:pre-line}</style><body><h1>FocusFoxFun · Verificação responsiva</h1><div id="out"></div><div id="host"></div><script>
const spec=[[320,640],[360,770],[390,844],[430,895],[768,1024],[900,850],[1024,768],[1280,810],[1440,900],[1728,980]]
const source=${JSON.stringify(app.replace("let theme='auto'","let theme='light'")).replaceAll('</script>','<\\/script>')};
const host=document.getElementById('host'),output=document.getElementById('out')
async function run(){
 for(const [w,h] of spec){
 const frame=document.createElement('iframe');frame.width=w;frame.height=h;
 const loaded=new Promise(r=>frame.onload=r)
 frame.srcdoc=source;host.append(frame)
 await loaded
 const doc=frame.contentDocument, win=frame.contentWindow
 await doc.fonts.ready
 const click=k=>{const item=doc.querySelector('[data-act="'+k+'"]');if(!item)throw Error(k+' ausente em '+doc.title);item.click()}
 const wait=()=>new Promise(r=>setTimeout(r,18))
 let issues=[],count=0
 const inspect=name=>{
  count++
  const root=doc.documentElement
  const kids=[...doc.querySelectorAll('button,input:not([type=checkbox]),select,textarea')]
  let small=kids.find(a=>a.offsetWidth&&(a.offsetWidth<48||a.offsetHeight<48))
  if(root.scrollWidth>root.clientWidth+1)issues.push(name+' overflow '+root.scrollWidth+'/'+root.clientWidth)
  if(small)issues.push(name+' small '+(small.getAttribute('aria-label')||small.innerText)+' '+small.offsetWidth+'x'+small.offsetHeight)
  const pop=doc.querySelector('dialog[open]');if(pop&&pop.scrollWidth>pop.clientWidth+2)issues.push(name+' modal '+pop.scrollWidth+'/'+pop.clientWidth)
 }
 inspect('hoje')
 for(let i=0;i<5;i++){click('log:'+i);inspect('registro'+i);click('close')}
 for(const p of ['juntos','aulas','diario','resumo','ajustes','apoio','hoje']){click('go:'+p);inspect(p);if(p==='apoio'){click('region:other');inspect('outro lugar');click('region:ont')}}
 click('start');inspect('bolhas')
 if([...doc.querySelectorAll('#play button')].some(el=>el.offsetWidth<88||el.offsetHeight<88))issues.push('bolha')
 click('advance');inspect('torre');click('finish');inspect('fim');click('return')
 click('go:inicio');inspect('onboarding')
 click('step:1');click('age:0');inspect('idade')
 click('step:2');inspect('conforto')
 click('anim');click('big');click('create');inspect('menor2')
 if(doc.querySelector('[data-act=start]')||doc.documentElement.dataset.motion!=='off')issues.push('idade ou movimento')
 click('go:ajustes');click('lang');click('locale:2');inspect('fr')
 const line=document.createElement('p')
 line.textContent='TESTE '+w+' × '+h+' '+count+' estados · '+(issues.join(' / ')||'OK')
 output.append(line)
 frame.remove()
 }
 output.append('FIM testes')
}
run().catch(e=>output.append('ERRO '+e.message+' '+e.stack.slice(0,225)))</script></body></html>`
fs.writeFileSync(target,html)
