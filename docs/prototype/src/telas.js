function profileFields(){
 return `<div class="stack">${field(t('nick'),`<input name="nick" maxlength="18" value="${esc(draft.nick)}" autocomplete="off">`,t('nickHint'))}
 <div><b>${t('age')}</b><div class="ages">${ages.map((v,i)=>btn('age:'+i,pic(['plant','bloom','kite'][i],44)+t(v),'choice','aria-pressed="'+(draft.age===i)+'"')).join('')}</div></div>
 ${draft.age===0?note(t('underNote'),'heart'):''}</div>`
}
function sensory(){
 return `<div class="control">${toggle('sound',sound,sound?'volume-2':'volume-off')}${toggle('anim',motion&&!reduced.matches,'wind','anim',reduced.matches)}${reduced.matches?'<small>'+t('reduce')+'</small>':''}${toggle('big',big,'accessibility')}<div class="line">${ic('sun-moon')}<b class="fill">${t('theme')}</b>${select('theme',['auto','light','dark'].map(v=>[v,t(v)]),theme,'aria-label="'+t('theme')+'"')}</div></div>`
}
const dots=(n,max)=>`<div class="steps" aria-label="${t('step')} ${n+1} / ${max}">${times(max,i=>`<i class="${i<=n?'past':''}"></i>`)}</div>`
function onboarding(){
 let body=step===0?`<h1>${t('welcome')}</h1><p>${t('wcopy')}</p>${arrow('step:1','create','primary stretch')}${btn(p.age===null?'example':'go:hoje',t(p.age===null?'sample':'return'),'textbtn stretch')}<small>${t('safeDemo')}</small>`:
 step===1?`<h1>${t('meet')}</h1><p>${t('why')}</p>${profileFields()}${btn('step:2',t('next')+ic('arrow-right'),'stretch primary',draft.age==null?'disabled':'')}`:
 `<h1>${t('comfort')}</h1><p>${t('comfortCopy')}</p>${sensory()}${arrow('create','enter','primary stretch')}<small>${t('info')}</small>`
 return `<div class="introbar">${step?iconBtn('step:'+(step-1),'arrow-left',t('back')):logo()}<div class="actions">${iconBtn('anim','wind',t('anim')+' · '+t(motion&&!reduced.matches?'on':'off'),motion&&!reduced.matches?'':'active')}${langBtn()}</div></div>
 <div class="greeting s${step}"><div class="skyframe">${scene()}${step?'<div class="drift">'+(step===1?pic('fox',120):pic('music',105))+'</div>':''}</div><div class="hello">${dots(step,3)}${body}</div></div>`
}
function settings(){
 return `<div class="split"><div class="stack"><div class="card stack"><h2>${t('profile')}</h2>${profileBtn()}${rowBtn('lang','globe',languages[lang])}</div><div class="card"><h2>${t('settings')}</h2>${sensory()}</div></div>
 <div class="stack"><div class="card stack"><h2>${t('privacy')}</h2><p>${t('memory')}</p>${btn('export',ic('download')+t('allData'),'secondary')}${btn('wipe',ic('trash-2')+t('wipe'),'red')}</div>
 <div class="card">${rowBtn('go:apoio','life-buoy',t('safetyTitle'))}${rowBtn('go:inicio','circle-play',t('introAgain'))}${rowBtn('compare','panels-top-left',t('design'))}</div>${note(t('exampleText'))}</div></div>`
}
function safety(){
 return `<div class="narrow stack"><div class="card stack">${pic('fox',82)}<h2>${t('safetyTitle')}</h2><p>${t('safetyCopy')}</p>${note(t('info'),'info')}</div>
 <div class="card stack"><h2>${t('emergency')}</h2><small>${t('region')}</small><div class="actions">${['ont','other'].map(r=>chip('region:'+r,t(r),region===r)).join('')}</div>${region==='ont'?`<div class="call">${t('ont')}<h2>${t('call')} 911</h2></div><p>${t('nonurgent')}</p>`:`<p>${t('elsewhere')}</p>`}</div>
 ${region==='ont'?`<div class="card stack"><h3>${t('sources')}</h3><small>${t('sourcesHint')}</small>${[[t('development'),'www.ontario.ca/page/early-child-development'],['Ontario · 911','www.ontario.ca/page/emergency-rooms'],['Health811','www.ontario.ca/page/your-health?lang=en']].map(([k,u])=>`<a href="https://${u}" target="_blank" rel="noopener noreferrer">${k} ↗</a>`).join('')}</div>`:''}</div>`
}
function catalog(){
 return `<div class="stack"><div class="line"><div><h2>${t('pickGroup')}</h2><p>${t('pickHelp')}</p></div>${btn('mix',ic('shuffle')+t('mix'),'textbtn')}</div>
 <div class="catalog">${acts().map(({arte,titulo,id})=>btn('pick:'+id,pic(arte,74)+`<b>${titulo}</b><i>${pick.includes(id)?pick.indexOf(id)+1:''}</i>`,'card choice','aria-pressed="'+pick.includes(id)+'"')).join('')}</div>
 <div class="card line pickbar"><div><b>${t('selected')} · ${pick.length}/3</b><small>${t('time')}</small></div>${btn('clear',t('clear'),'textbtn')}${btn('start',ic('play',18)+t('start'),'primary',pick.length===3?'':'disabled')}</div>${note(t('exampleText'))}</div>`
}
function library(){
 return `<div class="stack"><p>${t('read')}</p><div class="library">${lessons().map(({id,titulo,arte})=>btn('lesson:'+id,pic(arte,65)+`<span class="fill"><b>${titulo}</b><small>3 min ${p.read.includes(id)?' · '+t('viewed'):''}</small></span>`+ic('chevron-right',18),'card')).join('')}</div>${note(t('exampleText'))}</div>`
}
function reader(){
 const l=lessons()[lesson]
 return `<div class="reader stack"><div class="line">${iconBtn(page?'prev':'go:aulas','arrow-left',t('back'))}${pill(t('forAdult')+' · 3 min','','book-open')}${iconBtn('go:aulas','x',t('close'))}</div>
 <article class="card stack">${dots(page,4)}<div class="portrait">${page===3?storybook():pic(l.arte,128)}</div><small>${page===3?t('optional'):t('step')+' '+(page+1)+' / 3'}</small>
 <h1>${page===3?t('try'):l.titulo}</h1><p>${l.passos[page]||l.ideia}</p>
 ${page===3?btn('will',ic('heart')+t('will'),'primary')+btn('readOnly',t('readOnly'),'textbtn'):arrow('next','next','primary')}</article><small>${t('exampleText')}</small></div>`
}
function session(){
 const i=game.ids[game.at],a=acts()[i]
 return `<div class="session stack"><div class="line"><b>${t('act')} ${game.at+1} / 3</b><div class="actions">${soundBtn()}${iconBtn('pause','pause',t('pause'),'bubble')}${btn('finish',ic('circle-stop')+t('finish'),'textbtn')}</div></div>
 ${dots(game.at,3)}
 <div class="playfield"><h1>${a.convite}</h1><div id="play">${playfield(i)}</div></div>
 <div class="card script">${pic('fox',60)}<div><b>${t('parents')} · ${a.titulo}</b><p>${a.para_o_adulto}</p></div></div>
 <div class="line">${btn('skip',t('skip'),'textbtn')}${arrow('advance',game.at===2?'end':'advance','primary')}</div><small>${t('noTask')}</small></div>`
}
function playfield(i){
 const r=response,on=r%2===1,a=acts()[i]
 if(i===0)return times(3,n=>btn('touch:'+n,'<span></span>','soap s'+n+(r&(1<<n)?' burst':''),`aria-label="${a.titulo} ${n+1}" ${r&(1<<n)?'disabled':''}`))+(r===7?btn('more',ic('rotate-ccw')+t('more'),'secondary more'):'')
 if(i===6)return ['ball','book'].map((k,n)=>btn('touch:'+n,pic(k,110)+t(k),'choose','aria-pressed="'+(r===n+1)+'"')).join('')
 let figure=pic(a.arte,140),label=''
 if(i===1){figure=`<span class="tower">${r?times(r,n=>'<i></i>'):pic('blocks',90)}</span>`;label=t(r===3?'drop':'build')}
 if(i===2)figure=pic(on?'bloom':'plant',145)
 if(i===4){figure=pic(on?'plant':'fox',145);label=t(on?'hide':'peek')}
 if(i===7){figure=pic(on?'rain':'joy',145);label=t(on?'rain':'sun')}
 if(i===8)figure=`<span style="transform:scale(${[.45,.72,1][r%3]})">${pic('plant',150)}</span>`
 if(i===9)label=t(on?'up':'down')
 if(i===11)figure=`<span class="sequence">${pic(on?'book':'meal',94)}${ic('arrow-right',30)}${pic(on?'meal':'book',94)}</span>`
 return btn('touch',figure+(label?'<b>'+label+'</b>':''),'toy toy'+i+(on?' flip':'')+(r?' touched':''),'aria-label="'+esc(a.convite)+'"')
}
function farewell(){
 const a=acts()[game.done.at(-1)??game.ids[game.at]]
 return `<div class="reader stack"><div class="finalsky">${scene()}</div><h1>${t('away')}</h1><p>${t('offNote')}</p><div class="card stack"><h3>${t('offIdea')}</h3><p>${a.longe_da_tela}</p></div>${btn('return',ic('house')+t('return'),'primary')}</div>`
}
function quick(){
 return `<div class="quick card"><div class="sectionhead"><h2>${t(route==='hoje'?'quick':'record')}</h2>${route==='hoje'?arrow('go:diario','journalLink'):''}</div>
 <div class="tiles">${topics.map(([art,,color],i)=>btn('log:'+i,`<span style="--tile:${color}">${pic(art,47)}</span><b>${topic(i)}</b>`,'tile')).join('')}</div></div>`
}
const ordered=()=>[...p.logs].sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time)||b.uid-a.uid)
const details=(e,l=lang)=>[...e.picks.map((v,j)=>choices(topics[e.id][3][j],l)[v]),e.note].filter(Boolean).join(' · ')
function journal(){
 const entries=ordered().filter(e=>filter===-1||filter===e.id)
 return `<div class="stack narrow">${quick()}<h2>${t('history')}</h2><div class="actions">${[-1,0,1,2,3,4].map(i=>chip('filter:'+i,i===-1?t('all'):topic(i),filter===i)).join('')}</div>
 <div class="card feed">${entries.map(e=>btn('edit:'+e.uid,pic(topics[e.id][0],49)+`<span class="fill"><b>${topic(e.id)}</b><small>${format(e.date)} · ${e.time}</small><span class="preview">${esc(details(e))}</span></span>`+ic('pencil',17),'entry')).join('')||`<h3>${t('logEmpty')}</h3><p>${t('logHelp')}</p>`}</div>${summaryBtn()}</div>`
}
function editLog(){
 const e=editor
 show(t('logtitle'),`<form class="stack" data-form="log"><div class="actions">${pic(topics[e.id][0],55)}<h3>${topic(e.id)}</h3></div>
 <div class="pair">${field(t('date'),`<input type="date" name="date" value="${e.date}" max="${day()}" required>`)}${field(t('timefield'),`<input type="time" name="time" value="${e.time}" required>`)}</div>
 ${topics[e.id][3].map((s,j)=>`<div class="actions">${choices(s).map((c,i)=>chip('picklog:'+j+':'+i,c,e.picks[j]===i)).join('')}</div>`).join('')}
 ${field(t('note'),`<textarea maxlength="480" name="note" placeholder="${t('placeholder')}">${esc(e.note)}</textarea>`,t('recordNote'))}
 <div class="line">${e.uid?btn('erase',ic('trash-2',17)+t('erase'),'red'):btn('close',t('cancel'),'textbtn')}${submit(t('save'))}</div></form>`)
}
function summary(l=pdfLang){
 const range=e=>e.date>=day(-13)&&e.date<=day()
 const logs=ordered().filter(range)
 const qs=p.questions.map(q=>q.text.trim()).filter(Boolean)
 const count=topics.map((_,id)=>topic(id,l)+' ('+logs.filter(e=>e.id===id).length+')')
 const secs=[[t('question',l),qs.length?qs:[t('noq',l)]],
 [t('counts',l),[count.slice(0,3).join('   ·   '),count.slice(3).join('   ·   ')]],
 [t('logList',l),logs.length?logs.map(e=>[format(e.date,l,{day:'numeric',month:'short'}),e.time,topic(e.id,l),details(e,l)].filter(Boolean).join('   ·   ')):[t('logEmpty',l)]]]
 return {l,title:t('report',l),sub:[p.nick,t(ages[p.age],l),format(day(-13),l)+' — '+format(day(),l)].filter(Boolean).join('   ·   '),secs}
}
const plainReport=r=>[r.title,r.sub,'',...r.secs.flatMap(([h,xs])=>[h,...xs.map(s=>'• '+s),'']),t('source',r.l)].join('\n')
function preview(){
 const layout=pageLayout(summary())
 return `<div class="actions">${btn('pdf',ic(layout.printOnly?'printer':'download',18)+t(layout.printOnly?'print':'pdf'),'primary')}${iconBtn('zoom','zoom-in',t('zoom'),'bubble')}</div>
 ${layout.cut?note(t('cut')):''}${layout.printOnly?note(t('printPDF')):''}${paperSVG(layout)}${btn('text',ic('file-down')+t('text'),'textbtn')}`
}
function questionList(){
 return `<div class="stack questions"><b>${t('question')}</b><small>${t('ask')}</small>${p.questions.map(q=>`<div class="ask"><textarea rows="2" name="question" data-uid="${q.uid}" maxlength="300" aria-label="${t('question')}">${esc(q.text)}</textarea>${iconBtn('dropq:'+q.uid,'trash-2',t('eraseQuestion'))}</div>`).join('')}
 <form class="stack" data-form="question">${field(t('newQuestion'),`<textarea rows="2" name="text" placeholder="${t('askExample')}" maxlength="300" required></textarea>`)}${submit(t('addQuestion'),'plus','secondary')}</form></div>`
}
function report(){
 return `<div class="split"><div class="card stack"><h2>${t('report')}</h2><p>${t('period')} · ${format(day(-13))} – ${format(day())}</p>${questionList()}${field(t('reportlang'),select('pdfLang',languages.map((a,i)=>[i,a]),pdfLang),t('qHint'))}${note(t('historyOnly'))}</div>
 <div class="card stack" id="report">${preview()}</div></div>`
}
