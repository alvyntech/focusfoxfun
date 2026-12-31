const fs=require('fs'),assert=require('assert/strict')
const {JSDOM,VirtualConsole}=require('jsdom')
process.chdir(require('node:path').resolve(__dirname,'..'))
const vc=new VirtualConsole(),errors=[]
vc.on('jsdomError',e=>{if(e.type!=='css-parsing'){errors.push(e.message); console.error(e.cause||e.message)}})
const D=new JSDOM(fs.readFileSync('index.html','utf8'),{
 url:require('node:url').pathToFileURL(process.cwd()+'/index.html').href,
 runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){
  w.scrollTo=()=>{};w.matchMedia=()=>({matches:false,addEventListener(){}})
  Object.defineProperty(w.crypto,'subtle',{value:crypto.subtle})
  w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.Blob=Blob;w.URL.createObjectURL=blob=>{global.last=blob;return 'blob:fake'};w.URL.revokeObjectURL=()=>{}
  w.HTMLCanvasElement.prototype.getContext=()=>({measureText:s=>({width:s.length*5.7})})
  w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')}
  w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open')}
  w.HTMLAnchorElement.prototype.click=function(){}
 }
})
const w=D.window,$=q=>w.document.querySelector(q),all=q=>[...w.document.querySelectorAll(q)]
const tick=(n=18)=>new Promise(r=>setTimeout(r,n))
const el=q=>{const e=$(q);if(!e)throw new Error('missing '+q+' on '+w.location.hash+' : '+$('#app').textContent.slice(0,170)+'.. '+$('#popup').textContent.slice(-120)); return e}
const click=a=>el('[data-act="'+a+'"]').click(),first=q=>el(q).click()
const type=(k,v)=>{const n=el('[name="'+k+'"]');n.value=v;n.dispatchEvent(new w.Event('input',{bubbles:true}));n.dispatchEvent(new w.Event('change',{bubbles:true}))}
const go=async a=>{click('go:'+a);await tick();assert.equal(w.location.hash,'#'+a)}
const send=async (wait=10)=>{const form=el('form[data-form]');assert(form.checkValidity(),'invalid '+form.textContent);form.requestSubmit();await tick(wait)}
const detail=(n=0)=>all('.entry')[n].click()
const text=(q,s)=>assert(el(q).textContent.includes(s),q+' without '+s)
const missing=(q,s)=>assert(!el(q).textContent.includes(s),q+' includes '+s)
const closed=()=>assert(!$('#popup').open,'popup unexpectedly open')
const confirm=msg=>console.log('ok',msg)
w.structuredClone=structuredClone
async function run(){
 text('main','Vamos brincar')
 assert.equal(all('.tile').length,5)
 for(let i=0;i<3;i++){
  click('lang');click('locale:'+i)
  await go('resumo');type('pdfLang',i);click('pdf')
  const data=Buffer.from(await last.arrayBuffer())
  assert.equal(data.subarray(0,4).toString(),'%PDF')
  if(!i)fs.writeFileSync('materiais/exemplo-consulta.pdf',data)
  assert.equal(all('.paper').length,1)
  await go('hoje')
 }
 click('lang');click('locale:0')
 confirm('pt, en, fr e PDF')
 for(let i=0;i<12;i+=3){
  await go('juntos');assert.equal(all('.catalog button').length,12);click('clear')
  for(let j=0;j<3;j++)click('pick:'+(i+j))
  click('start');click('pause');click('close')
  for(let j=0;j<3;j++){first('#play button');first('#play button:not([disabled])');click('advance')}
  text('main','longe da tela');missing('main','Como foi');click('return')
 }
 click('start');click('skip');click('pause');click('finish');click('return')
 await go('ajustes');click('export')
 assert.equal(JSON.parse(await last.text()).sessions.length,7,'sessão sem brincadeira feita não é guardada')
 confirm('12 brincadeiras, pausa, interrupção, fim e sessão vazia descartada')
 await go('aulas')
 for(let i=0;i<10;i++){
  click('lesson:'+i);click('next');click('next');click('next');click(i===9?'will':'readOnly')
 }
 text('main','Ideia de hoje');click('did');missing('main','Ideia de hoje')
 for(let i=0;i<5;i++){
  click('log:'+i);click('picklog:0:0');type('note','Texto <teste>');await send()
 }
 await go('diario');click('filter:0');first('.entry');click('erase');click('delete')
 await go('resumo');type('pdfLang',0)
 const ask=async s=>{el('[name=text]').value=s;await send()}
 assert.equal(all('[name=question]').length,2)
 await ask('Pergunta nova?');assert.equal(all('[name=question]').length,3);text('#report','Pergunta nova?')
 type('question','Editada?');text('#report','Editada?')
 click('dropq:0');text('#popup','Editada?');click('close');assert.equal(all('[name=question]').length,3)
 click('dropq:0');click('dropq2:0');assert.equal(all('[name=question]').length,2);missing('#report','Editada?')
 for(const s of ['Sessões','Brincadeiras feitas'])missing('#report',s)
 const page=el('.paper').textContent
 assert(page.indexOf('Perguntas da família')<page.indexOf('Registros por tema')&&page.indexOf('Registros por tema')<page.indexOf('Observações em ordem'),'ordem do resumo')
 for(let i=0;i<9;i++)await ask('X'.repeat(290)+i)
 text('#report','seleção')
 const y=s=>Number([...all('.paper text')].find(n=>n.textContent.includes(s)).getAttribute('y'))
 assert(y('Registros por tema')<=842/2+15,'perguntas passam da meia página');assert(y('Observações em ordem')<766)
 assert(el('.paper').textContent.includes('Momento bom · Brincadeira'),'registro mais recente fora da página')
 click('text');const full=await last.text();for(let i=0;i<9;i++)assert(full.includes('X'.repeat(290)+i))
 confirm('10 aulas, ideia de hoje, diário e perguntas em lista, com prioridade no resumo')
 await go('apoio');text('main','911');missing('main','192');click('region:other');missing('main','911');text('main','lugar onde você está')
 click('lang');click('locale:1');missing('main','911');click('lang');click('locale:0');click('region:ont');text('main','911')
 confirm('contatos por região, sem depender do idioma')
 await go('ajustes');click('export')
 const d=JSON.parse(await last.text());assert.equal(d.read.length,10);assert.equal(d.sessions.length,7);assert.equal(d.questions.length,11);assert(!('attempts' in d)&&!d.sessions.some(s=>'rating' in s));assert.equal(d.logs.length,12)
 click('wipe');click('wipe2');click('eraseAll');click('step:1')
 type('nick','Sol');click('age:0');click('step:2');click('anim');click('create')
 assert.equal(w.document.documentElement.dataset.motion,'off')
 missing('#app','Juntos');assert(!$('[data-act=start]'))
 w.location.hash='#sessao';await tick();assert.equal(w.location.hash,'#hoje')
 click('profile');click('age:2');click('saveprofile');text('main','Vamos brincar')
 confirm('exportação, apagar, onboarding, bloqueio de sessão por idade e ajuste do perfil')
 assert.deepEqual(errors,[])
}
run().then(()=>{console.log('OK');w.close();process.exit(0)}).catch(e=>{console.error(e.stack);process.exit(1)})
