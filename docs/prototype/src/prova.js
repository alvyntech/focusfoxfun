const pick=document.getElementById('pick'),stage=document.getElementById('stage')
function choose(index){
 let [name,market,meaning,sub,locale]=optionsNames[index]
 stage.innerHTML=`<div class="display"><div class="lockup"><img src="${assets.logo}" alt=""><b>${name}</b></div><div class="sub">${sub}</div><div class="sizes">${[88,56,32,16].map(size=>`<img src="${size>32?assets.icon:'marca/mini.svg'}" alt="Ícone em ${size} pixels" width="${size}" height="${size}">`).join('')}</div></div>
 <div class="rationale"><div class="sectionhead"><h2>${name}</h2><span class="pill">${market}</span></div><p>${meaning}</p>
 <div class="buttons"><a class="primary" href="index.html?nome=${index+1}&lang=${locale}">Ver no app ↗</a><a href="onboarding.html?nome=${index+1}&lang=${locale}">Ver nas boas-vindas</a></div></div>`
 for(const b of pick.querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.value)===index))
 location.hash=String(index+1)
}
pick.innerHTML=['Brasil','Canadá','Internacional'].map((group,i)=>`<div class="set"><h2>${group}</h2>${optionsNames.slice(i*3,i*3+3).map(([name],j)=>`<button data-value="${i*3+j}">${name}<span>→</span></button>`).join('')}</div>`).join('')
pick.onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.value)}
function init(){pick.setAttribute('aria-label','Nomes para o app');let i=Number(location.hash.slice(1))-1;choose(optionsNames[i]?i:6)}
init()
addEventListener('hashchange',()=>{if(!pick.querySelector('button[aria-pressed=true][data-value="'+(Number(location.hash.slice(1))-1)+'"]'))init()})

