let audio
function tone(hz=390){
 if(!sound||!window.AudioContext)return
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  const a=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain()
  osc.frequency.value=hz;gain.gain.setValueAtTime(0,a);gain.gain.linearRampToValueAtTime(.05,a+.015);gain.gain.exponentialRampToValueAtTime(.0001,a+.27)
  osc.connect(gain).connect(audio.destination);osc.start(a);osc.stop(a+.3)
 }catch{sound=false}
}
function download(text,ext,mime){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:mime}));a.download='focusfoxfun-'+day()+'.'+ext;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function openProfile(){
 show(t('profile'),`<div class="stack">${profileFields()}${btn('saveprofile',t('save'),'primary')}</div>`)
}
function finish(){
 if(!game||route!=='sessao')return
 if(game.done.length)p.sessions.push(game)
 go('fim',true)
}
function refresh(action){
 const y=scrollY
 draw()
 const el=document.querySelector('button[data-act="'+action+'"]:not(:disabled)')
 if(el?.offsetWidth)el.focus({preventScroll:true})
 scrollTo(0,y)
}
function handle(action,b){
 const [a,k,v]=action.split(':'),n=+k
 switch(a){
 case 'go':return go(k)
 case 'close':return hide()
 case 'dismiss':$('#toast').hidden=true;break
 case 'menu':return show(t('menu'),`<div class="stack">${profileBtn()}${rowBtn('lang','globe',languages[lang])}${navItems(links)}</div>`)
 case 'profile':draft={nick:p.nick,age:p.age};return openProfile()
 case 'saveprofile':Object.assign(p,draft);game=null;go(!eligible()&&route==='juntos'?'hoje':route,true);return toast(t('member'))
 case 'age':
  draft.age=n
  if(popup.open)openProfile();else refresh(action)
  break
 case 'step':if(n===2&&draft.age==null)return;step=n;draw(true);break
 case 'example':p=sample();return go('hoje')
 case 'create':if(draft.age==null)return;Object.assign(p,draft);return go('hoje')
 case 'lang':return show(t('lang'),languages.map((s,i)=>btn('locale:'+i,ic(i===lang?'check':'globe')+s,'row')).join(''))
 case 'locale':lang=n;hide();draw();break
 case 'sound':sound=!sound;tone();refresh(action);break
 case 'anim':motion=!motion;refresh(action);break
 case 'big':big=!big;refresh(action);break
 case 'compare':compare=true;return go('hoje')
 case 'layout':variant=n;refresh(action);break
 case 'hideVariants':compare=false;draw();break
 case 'mix':{
  const old=pick.join(',')
  do{
   const pool=acts().map(x=>x.id)
   pick=Array.from({length:3},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
  }while(pick.join(',')===old)
  refresh(action);break
 }
 case 'clear':pick=[];refresh(action);break
 case 'pick':
  if(pick.includes(n))pick=pick.filter(v=>v!==n)
  else if(pick.length<3)pick.push(n)
  else return toast(t('pickHelp'))
  refresh(action);break
 case 'start':
  if(!eligible()||pick.length!==3)return go('juntos')
  response=0;game={date:day(),ids:[...pick],at:0,done:[],skips:[]};return go('sessao')
 case 'touch':case 'more':{
  if(!eligible()||!game||route!=='sessao')return
  const i=game.ids[game.at]
  response=a==='more'?0:i===0?response|(1<<n):i===6?n+1:i===1?(response+1)%4:response+1
  tone([620,260,410,350,490,130,392,330,523,470,392,350][i]+response%3*40)
  if(i===3||i===9){$('#play .toy').classList.toggle('flip',response%2===1);if(i===9)$('#play b').textContent=t(response%2?'up':'down')}
  else $('#play').innerHTML=playfield(i)
  if(b.matches(':focus-visible')||!b.isConnected)$('#play button:not(:disabled)')?.focus({preventScroll:true,focusVisible:false})
  break
 }
 case 'pause':return show(t('paused'),`<div class="stack">${pic('sleep',80)}<p>${t('noTask')}</p>${btn('close',ic('play')+t('resume'),'primary')}${btn('finish',t('finish'),'textbtn')}</div>`)
 case 'skip':case 'advance':
  game[a==='skip'?'skips':'done'].push(game.ids[game.at])
  if(game.at===2)return finish()
  game.at++;response=0;draw(true);break
 case 'finish':return finish()
 case 'return':game=null;return go('hoje',true)
 case 'lesson':lesson=n;page=0;return go('aula')
 case 'prev':case 'next':page+=a==='prev'?-1:1;draw(true);break
 case 'readOnly':case 'will':
  if(!p.read.includes(lesson))p.read.push(lesson)
  if(a==='will'){p.idea={date:day(),id:lesson};go('hoje',true);toast(t('trial'))}
  else go('aulas',true)
  break
 case 'did':case 'removeIdea':p.idea=null;draw();toast(t('ideaGone'));break
 case 'region':region=k;refresh(action);break
 case 'dropq':{
  const q=p.questions.find(x=>x.uid===n)
  return show(t('eraseQuestion')+'?',`<div class="stack"><p>${esc(q.text)}</p>${btn('dropq2:'+n,t('erase'),'danger')}${btn('close',t('cancel'),'textbtn')}</div>`)
 }
 case 'dropq2':p.questions=p.questions.filter(x=>x.uid!==n);hide();draw();return toast(t('questionGone'))
 case 'log':editor={id:n,date:day(),time:new Date().toTimeString().slice(0,5),picks:[],note:''};return editLog()
 case 'edit':editor=structuredClone(p.logs.find(x=>x.uid===n));return editLog()
 case 'picklog':
  editor.picks[n]=editor.picks[n]===+v?null:+v
  b.parentNode.querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(editor.picks[n]===i)))
  break
 case 'erase':return show(t('erase')+'?',`<div class="stack"><p>${topic(editor.id)} · ${format(editor.date)} · ${editor.time}</p>${btn('delete',t('erase'),'danger')}${btn('edit:'+editor.uid,t('cancel'),'textbtn')}</div>`)
 case 'delete':p.logs=p.logs.filter(x=>x.uid!==editor.uid);hide();draw();return toast(t('removed'))
 case 'filter':filter=n;refresh(action);break
 case 'zoom':return show(t('preview'),paperSVG(pageLayout(summary())),true)
 case 'pdf':{const r=pageLayout(summary());return r.printOnly?window.print():download(makePDF(r),'pdf','application/pdf')}
 case 'text':return download(plainReport(summary()),'txt','text/plain;charset=utf-8')
 case 'export':return download(JSON.stringify({version:2,...p,idea:p.idea?.date===day()?p.idea:null,questions:p.questions.map(q=>q.text),age:t(ages[p.age]),settings:{region,lang:langs[lang],pdfLang:langs[pdfLang],theme,sound,motion,big},logs:p.logs.map(e=>({...e,topic:topic(e.id),details:details(e)})),plays:acts().map(a=>a.titulo),lessons:lessons().map(a=>a.titulo)},null,2),'json','application/json')
 case 'wipe':case 'wipe2':{
  const last=a==='wipe2'
  return show(t(last?'last':'confirm'),`<div class="stack"><p>${t(last?'warning':'confirmText')}</p>${btn(last?'eraseAll':'wipe2',t(last?'final':'next'),'danger')}${btn('close',t('cancel'),'secondary')}</div>`)
 }
 case 'eraseAll':
  p=blank();sound=big=compare=false;motion=true;theme='auto';region='ont';game=editor=null;pick=[0,1,2];lesson=page=response=variant=0;lang=pdfLang=0;$('#toast').hidden=true;return go('inicio',true)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(b&&!b.disabled)handle(b.dataset.act,b)
})
document.addEventListener('input',e=>{
 const el=e.target
 if(el.name==='nick')draft.nick=el.value.trim()
 if(el.name==='question'){p.questions.find(q=>q.uid===+el.dataset.uid).text=el.value;$('#report').innerHTML=preview()}
})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.name==='theme'){theme=el.value;skin()}
 if(el.name==='pdfLang'){pdfLang=+el.value;$('#report').innerHTML=preview()}
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 if(e.target.dataset.form==='question'){
  const text=new FormData(e.target).get('text').trim()
  if(text)p.questions.push({uid:Math.max(-1,...p.questions.map(q=>q.uid))+1,text})
  draw();return $('[name=text]').focus()
 }
 if(e.target.dataset.form!=='log')return
 Object.assign(editor,Object.fromEntries(new FormData(e.target)))
 if(editor.uid)p.logs=p.logs.map(x=>editor.uid===x.uid?editor:x)
 else p.logs.unshift({...editor,uid:Date.now()})
 filter=-1;hide();draw();toast(t('logged'))
})
popup.addEventListener('cancel',e=>{e.preventDefault();hide()})
document.addEventListener('keydown',e=>{
 if(popup.open)return
 if(compare&&route==='hoje'&&['ArrowLeft','ArrowRight'].includes(e.key)){variant=(variant+(e.key==='ArrowLeft'?2:1))%3;draw()}
 if(route==='sessao'&&e.key==='Escape')handle('pause')
})
addEventListener('popstate',()=>{
 if(location.hash==='#'+route)return
 if(route==='sessao'&&game)return finish()
 go(location.hash.slice(1),true)
})
media.addEventListener('change',skin);reduced.addEventListener('change',()=>draw())
$('#drawings').innerHTML=gallery()
go(location.hash.slice(1)||'hoje',true)
