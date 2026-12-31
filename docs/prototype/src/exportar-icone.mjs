import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const symbol=readFileSync('marca/simbolo.svg','utf8')
const art=symbol.slice(symbol.indexOf('<g id="linha"'),symbol.indexOf('</svg>'))
const svg=(content,title='FocusFoxFun')=>symbol.slice(0,symbol.indexOf('<title>'))+'<title>'+title+'</title>\n  '+content+'</svg>\n'
const icon=svg('<rect width="1024" height="1024" fill="white"/>\n  <g transform="translate(72 89) scale(.88)">'+art+'</g>')
const mini=svg('<path d="M455 652Q338 813 87 882" stroke-width="96" stroke="#4924B8" fill="none" stroke-linecap="round"/><g transform="rotate(24 620 360)"><path fill="#6C3BFF" d="M572 10 208 320 572 804Z"/><path fill="#00C2D1" d="M661 10 1024 320 661 804Z"/></g>')
const adaptive=svg('<g transform="translate(212 219) scale(.60)">'+art+'</g>')
for(const [name,data] of Object.entries({'icone':icon,'mini':mini,'android-foreground':adaptive,'android-mono':adaptive.replaceAll(/(fill|stroke)="#\w+"/g,'$1="black"')})) writeFileSync('marca/'+name+'.svg',data)
for(const s of [1024,512,192,180,96,48,32,16]){
  execFileSync('rsvg-convert',['-w',String(s),'-h',String(s),'-o','marca/focusfoxfun-'+s+'.png', s<=32?'marca/mini.svg':'marca/icone.svg'])
}
