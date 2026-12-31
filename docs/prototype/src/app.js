const $=q=>document.querySelector(q)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ic=(name,n=21)=>`<svg class="ic" width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]||''}</svg>`
const btn=(a,t,cl='',props='')=>`<button type="button" data-act="${esc(a)}" class="${cl}" ${props}>${t}</button>`
const iconBtn=(a,i,t,cl='')=>btn(a,ic(i),cl+' iconbtn',`aria-label="${esc(t)}" title="${esc(t)}"`)
const rowBtn=(act,icon,text,detail='',cl='')=>btn(act,`${ic(icon)}<span class="fill"><strong>${text}</strong>${detail?`<small>${detail}</small>`:''}</span>${ic('chevron-right',18)}`,'row '+cl)
const submit=(text,icon='check',cl='primary')=>`<button type="submit" class="${cl}">${icon?ic(icon,19):''}${text}</button>`
const select=(name,list,val,props='')=>`<select name="${name}" ${props}>${list.map(([k,v])=>`<option value="${esc(k)}" ${String(k)===String(val)?'selected':''}>${esc(v)}</option>`).join('')}</select>`
const field=(label,html,tip='')=>`<label class="field"><span>${label}</span>${html}${tip?`<small>${tip}</small>`:''}</label>`
const check=(name,label,checked=false,props='')=>`<label class="tick"><input type="checkbox" name="${name}" ${checked?'checked':''} ${props}><span>${label}</span></label>`
const pill=(text,kind='',i)=>`<span class="pill ${kind}">${i?ic(i,14):''}${text}</span>`
const note=(text,i='info',cl='')=>`<div class="note ${cl}">${ic(i,18)}<span>${text}</span></div>`
const params=new URLSearchParams(location.search), chosen=optionsNames[Number(params.get('nome'))-1]||optionsNames[6], brand=chosen[0]
let lang=Math.max(0,langs.findIndex(l=>l.startsWith(params.get('lang')||chosen[4]))), pdfLang=lang
const ui=['hoje','juntos','aulas','diario','resumo'], links=['inicio','apoio','ajustes']
const icons={hoje:'house',juntos:'blocks',aulas:'book-open',diario:'notebook-pen',resumo:'file-text',ajustes:'settings',apoio:'life-buoy',inicio:'circle-play'}
const ages=['under','small','older']
const day=(delta=0)=>{const d=new Date();d.setDate(d.getDate()+delta);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')}
const format=(s,l=lang,options={dateStyle:'medium'})=>new Date(s+'T12:00').toLocaleDateString(langs[l],options)
const sample=()=>{
 const notes=[
 ['Fez uma ponte com dois livros.','Built a bridge with two books.','A fait un pont avec deux livres.'],
 ['Experimentou manga.','Tried mango.','A goûté à la mangue.'],
 ['Esperamos o ônibus.','We waited for the bus.','On a attendu le bus.']]
 return {nick:'Lia',age:1,logs:[[4,0,'10:15',[0],0],[1,-1,'12:30',[1,2],1],[0,-1,'07:30',[2]],[2,-2,'09:10',[0,1]],[3,-4,'16:00',[0,2],2],[0,-7,'20:00',[0]],[4,-9,'11:40',[1]],[2,-15,'13:00',[1,0]]].map(([id,n,time,picks,note],i)=>({uid:i+1,id,date:day(n),time,picks,note:notes[note]?.[lang]||''})),
 sessions:[-2,-5,-10].map((n,i)=>({date:day(n),ids:[i,i+1,i+2],done:[i,i+1,i+2],skips:[]})),
 read:[3],idea:null,questions:['Quem pode orientar a família enquanto esperamos?\nO que vale anotar até a próxima consulta?','Who can support our family while we wait?\nWhat should we note before our next visit?','Qui peut nous accompagner pendant l’attente ?\nQue peut-on noter avant le prochain rendez-vous ?'][lang].split('\n').map((text,uid)=>({uid,text}))}
}
const blank=()=>({age:null,nick:'',logs:[],sessions:[],read:[],idea:null,questions:[]})
const startEmpty=location.hash==='#novo'||location.pathname.endsWith('onboarding.html')
let p=startEmpty?blank():sample(),step=0,draft={}, route='',filter=-1, lesson=0, page=0, pick=[0,1,2], game=null, response=0, editor, timer
let theme='auto',region='ont',sound=false,motion=true,big=false
let compare=params.has('variant'),variant=Math.max('ABC'.indexOf(params.get('variant')),0)
const media=matchMedia('(prefers-color-scheme: dark)'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
function skin(){
 const d=document.documentElement
 d.dataset.theme=theme==='dark'||theme==='auto'&&media.matches?'dark':'light'
 d.dataset.motion=motion&&!reduced.matches?'on':'off'
 d.dataset.big=big?'yes':'no';d.lang=langs[lang]
}
const eligible=()=>p.age===1||p.age===2
const acts=()=>content.brincadeiras[lang],lessons=()=>content.microaulas[lang]
const daily=()=>lessons().find(l=>!p.read.includes(l.id))||lessons()[0]
const name=()=>esc(p.nick)||t('child')
const logo=()=>`<div class="logo ${brand.length>8?'wide':''}"><img src="${assets.logo}" alt="">${brand}</div>`
const arrow=(a,k,cl='textbtn')=>btn(a,t(k)+ic('arrow-right',18),cl)
const chip=(a,label,v)=>btn(a,label,'chip',`aria-pressed="${v}"`)
const toggle=(key,value,i,action=key,disabled=false)=>btn(action,ic(i)+`<span class="fill">${t(key)}</span><span class="switch"></span>`,'row',`role="switch" aria-checked="${value}" ${disabled?'disabled':''}`)
const popup=$('#popup')
function hide(){if(popup.open)popup.close();popup.innerHTML='';document.body.classList.remove('hasmodal')}
function show(title,html,large=false){
 popup.className=large?'big':''
 popup.innerHTML=`<div class="modalhead"><h2 id="dialog-title">${title}</h2>${iconBtn('close','x',t('close'))}</div><div class="modalbody">${html}</div>`
 if(!popup.open)popup.showModal()
 popup.scrollTop=0;document.body.classList.add('hasmodal')
}
function toast(s){
 clearTimeout(timer)
 $('#toast').innerHTML=ic('circle-check')+esc(s)+iconBtn('dismiss','x',t('close'))
 $('#toast').hidden=false
 timer=setTimeout(()=>$('#toast').hidden=true,3600)
}
function go(to,replace=false){
 hide()
 if(!eligible()&&['juntos','sessao','fim'].includes(to))to='hoje'
 if(p.age==null)to='inicio'
 if(to==='inicio'){step=0;draft={nick:p.nick,age:p.age}}
 if(to==='diario')filter=-1
 if(to==='sessao'&&!game)to='juntos'
 if(to==='fim'&&!game)to='hoje'
 route=ui.concat(links,['sessao','fim','aula']).includes(to)?to:'hoje'
 try{if(location.protocol!=='about:'&&location.hash!=='#'+route)history[replace?'replaceState':'pushState'](null,'','#'+route)}catch{location.hash=route}
 draw(true)
}
function draw(top=false){
 skin()
 const screens={hoje:home,juntos:catalog,aulas:library,diario:journal,resumo:report,ajustes:settings,apoio:safety,inicio:onboarding,sessao:session,fim:farewell,aula:reader}
 document.title=brand+' · '+t(({sessao:'juntos',fim:'end',aula:'aulas'})[route]||route)
 let alone=['inicio','sessao','fim','aula'].includes(route)
 $('#app').innerHTML=(alone?'':nav())+`<main tabindex="-1" class="${route}">${alone?'':header()}${screens[route]()}</main>`
 if(top){scrollTo(0,0);$('main').focus({preventScroll:true})}
}
const navItems=keys=>keys.filter(k=>eligible()||!['juntos','resumo'].includes(k)).map(k=>btn('go:'+k,ic(icons[k],22)+`<span>${t(k)}</span>`,'navitem '+(route===k?'active':''),route===k?'aria-current="page"':'')).join('')
const profileBtn=()=>btn('profile',pic('fox',37)+`<span>${name()}<small>${t(ages[p.age])}</small></span>`+ic('chevron-down',17),'profile')
const soundBtn=()=>iconBtn('sound',sound?'volume-2':'volume-off',t('sound')+' · '+t(sound?'on':'off'),'bubble')
const langBtn=()=>btn('lang',ic('globe',18)+langs[lang].slice(0,2).toUpperCase(),'locale','aria-label="'+t('lang')+'"')
function nav(){
 return `<aside>${logo()}<nav>${navItems(ui)}</nav><div class="spacer"></div><div class="links">${navItems(links)}</div><div class="signature"><img alt="Alvyn Tech" src="${assets.alvyn}"></div></aside>
 <div class="topmobile">${iconBtn('menu','menu',t('menu'))}${logo()}${soundBtn()}</div><nav class="tabbar">${navItems(ui)}</nav>`
}
function header(){
 return `<header class="topbar"><div><h1>${route==='hoje'?t('hello'):t(route)}${route==='hoje'?pic('joy',38):''}</h1>${route==='hoje'?`<p>${format(day(),lang,{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase())}</p>`:''}</div><div class="tools">${soundBtn()}${langBtn()}${profileBtn()}</div></header>`
}
const summaryBtn=()=>btn('go:resumo',pic('paper',63)+`<span class="fill"><b>${t('prepare')}</b><small>${t('recent')}</small></span><span class="summarylink">${t('summaryLink')}</span>`+ic('arrow-right',20),'prep')
function home(){
 const play=eligible(), l=daily(), first=play&&variant!==1
 const done=p.sessions.some(a=>a.date===day())
 const hero=`<div class="hero">${scene()}<div class="intro">
 ${pill(first?t('group')+' · '+t('time'):t('daily')+' · 3 min','',first?'clock':'book-open')}
 <h2>${first?t('hero').replace(/(\S+[?!]?)(\s*[?!])?$/, '<em>$&</em>'):l.titulo}</h2>
 <p>${first?t(done?'another':'intro'):t('outline')}</p>
 <div class="actions">${first?btn('start',ic('play',18)+t('start'),'primary')+btn('go:juntos',ic('shuffle',17)+t('change'),'textbtn'):arrow('lesson:'+l.id,'watch','primary')}</div></div></div>`
 const lil=`<div class="lessonCard card">${storybook()}<div>${pill(first?t('daily'):t('juntos'),'',first?'book-open':'blocks')}<h2>${first?l.titulo:t('hero')}</h2><small>${ic('clock',15)} ${first?'3 min':t('time')}</small>${arrow(first?'lesson:'+l.id:'go:juntos',first?'watch':'pickAll')}</div></div>`
 const idea=p.idea?.date===day()?`<div class="card idea"><div class="line">${pic('plant',50)}<div class="fill"><h3>${t('idea')}</h3><p>${lessons()[p.idea.id].ideia}</p></div>${btn('did',ic('check',16)+t('did'),'secondary')}${iconBtn('removeIdea','x',t('removeIdea'))}</div></div>`:''
 const opts=compare?`<div class="variants">${times(3,i=>chip('layout:'+i,'ABC'[i],i===variant))}${iconBtn('hideVariants','x',t('close'))}</div>`:''
 return `<div class="homegrid">${variant===2?quick()+hero:hero}${idea}${variant!==2&&play?'<div class="duo">'+lil+quick()+'</div>':variant===2?(play?lil:''):quick()}${play?summaryBtn():note(t('underNote'),'heart')}<small class="foot">${t('safeDemo')}</small></div>${opts}`
}
