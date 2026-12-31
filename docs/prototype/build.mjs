import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=name=>readFileSync(name,'utf8')
const data=(name,mime)=>'data:'+mime+';base64,'+readFileSync(name).toString('base64')
const fontcss=s=>s.replaceAll('@@INTER@@',data('assets/inter.woff2','font/woff2')).replaceAll('@@MONT@@',data('assets/montserrat.ttf','font/ttf'))
const assets={logo:data('marca/simbolo.svg','image/svg+xml'),alvyn:data('assets/alvyn-tech.svg','image/svg+xml'),icon:data('marca/icone.svg','image/svg+xml')}
const preamble=(title,css)=>`<!doctype html>
<!-- Protótipo descartável. Como a família prefere começar? Abra ?variant=A para comparar as três telas. -->
<html lang="pt-BR"><head><meta charset="UTF-8"><title>${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark"><meta name="robots" content="noindex">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<link rel="icon" href="${data('marca/mini.svg','image/svg+xml')}">
<style>${fontcss(css)}</style></head>`
const bundles=Object.fromEntries(['brincadeiras','microaulas'].map(type=>[type,['pt-BR','en-CA','fr-CA'].map(l=>JSON.parse(read('conteudo/'+type+'.'+l+'.json')).itens)]))
const js=files=>`<script>'use strict';(()=>{
const assets=${JSON.stringify(assets)};
const content=${JSON.stringify(files.includes('src/app.js')?bundles:{}).replaceAll('<','\\u003c')};
${files.map(read).join('\n').replace(/<\\?\/script/gi,'<\\/script')}
})();</script></body></html>`
const shell=preamble('FocusFoxFun · Protótipo',read('src/estilo.css')+read('src/movimento.css'))+`
<body><div id="drawings"></div><div id="app"></div><dialog id="popup" aria-labelledby="dialog-title"></dialog>
<div id="toast" role="status" aria-live="polite" hidden></div><noscript>Ative o JavaScript para usar o protótipo.</noscript>`
const page=shell+js(['assets/lucide.js',...['arte','idiomas','nomes','resumo','app','telas','acoes'].map(s=>'src/'+s+'.js')])
for(const name of ['index','onboarding'])writeFileSync(name+'.html',page)

const extra=(name,t)=>preamble(t,read('src/estilo.css')).replace("default-src 'none';","default-src 'none'; frame-src 'self' file:;").replace('img-src data: blob:','img-src data: blob: file: \'self\'')+read('src/'+name+'.html').replace('@@ALVYN@@',assets.alvyn)
writeFileSync('nomes.html',extra('nomes','FocusFoxFun · Nomes e ícone')+js(['src/nomes.js','src/prova.js']))
writeFileSync('mobile.html',extra('mobile','FocusFoxFun · Prévia no celular'))

