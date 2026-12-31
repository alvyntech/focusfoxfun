// Cenário original. Os personagens, as nuvens e a pipa se movem em camadas independentes.
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const grad=(id,stops,x=.28)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="1">${stops.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`
const shine=(x,y,r,c='#fff')=>`<path fill="${c}" transform="translate(${x} ${y}) scale(${r/12})" d="M-12 0Q-1-1 0-12Q2-1 12 0Q2 1 0 12Q-1 1-12 0Z"/>`
const flower=(x,y,s,c='#fff',rot=22)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="${c}">${times(5,i=>`<ellipse rx="5.3" ry="8" cy="-7" transform="rotate(${i*72})"/>`)}<circle r="5" fill="#ffba39"/></g>`
const bush=(x,y,k,angle,c,d)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">
 <path fill="${c}" d="M0 0C-60-2-78-70-19-33C-58-109-3-105 8-45C11-106 73-72 21-27C71-56 74-3 0 0"/>
 <path fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round" d="M2-1L-35-27M2-1L-10-57M0-1L24-44M1-1L37-20"/>
 </g>`
const cloud=(x,y,k)=>`<path opacity=".85" fill="#fff" transform="translate(${x} ${y}) scale(${k})" d="M0 0Q0-13 20-14Q27-32 54-26C77-85 136-63 143-28Q169-34 181-11Q211-9 208 0Z"/>`
const artGradients=()=>`<defs>${grad('grass','a5e38f 6ec895')}${grad('teal','5fead7 00b5b5 108897')}${grad('gold','ffdf79 ffa222')}${grad('forest','78d6bb 38a8a2')}${grad('skySun','fff8a5 ffcb63')}${grad('dusk','ac91ff 6445e0')}</defs>`
const foxTail=()=>`<g class="f-tail">
 <path d="M41-12C89 14 188-18 146-132Q128-154 126-123C116-63 29-114 41-12" fill="url(#russet)"/>
 <path d="M145-51Q170-88 146-135Q129-156 126-125Q123-102 97-93L113-85 109-75 129-75 126-62Z" fill="url(#cream)"/>
 <path d="M130-110Q127-93 115-92" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>
 </g>`
function foxFace(kit=false){
 const ear=(flip)=>`<g transform="scale(${flip} 1)"><g class="ear">
 <path d="M-84-12Q-110-119-92-118Q-64-120-22-58Z" fill="url(#russet)"/>
 <path d="M-91-84Q-92-97-88-100Q-80-104-49-61L-80-39Z" fill="#9d3e3d"/>
 <path d="M-82 -41Q-94-56-90-72L-80-64 -81-80Q-64-76-54-57" fill="#ffc99d"/>
 </g></g>`
 const eye=(x)=>kit?`<g class="eyes"><ellipse cx="${x}" cy="4" rx="10" ry="13" fill="#3f233c"/><circle cx="${x-3}" cy="-1" r="4.2" fill="#fff"/></g>`:`<path d="M${x-12} 5q11-18 24-1" fill="none" stroke="#512636" stroke-width="7.5" stroke-linecap="round"/>`
 return `<g class="foxhead">${ear(1)}${ear(-1)}
 <path fill="url(#coat)" d="M-90-6C-89-61-30-85 14-70Q48-69 75-33Q86-22 92-2L107 9 98 13 103 25Q72 73-2 73Q-86 69-103 23L-97 18-110 7Z"/>
 <path fill="#ff9437" d="M-29-66Q-29-84-52-89Q-22-97-7-80Q-13-92-2-97Q-1-85 23-71Z"/>
 <path fill="url(#cream)" d="M-99-2Q-98-8-82-7Q-54-6-36 19Q-27 29-22 21Q0-4 19 19Q28 31 38 18Q68-17 99-3L107 9 99 13 103 24Q73 72-2 73Q-81 69-103 23L-97 18-110 7Z"/>
 <g fill="#ffd89c"><path d="M-53-21q-1-11 12-11t4 8Z"/><path d="M53-21q1-11-12-11t-4 8Z"/></g>
 ${eye(-43)}${eye(43)}
 <ellipse fill="#ff9880" opacity=".72" cx="-65" cy="24" rx="14" ry="7"/><ellipse fill="#ff9880" opacity=".72" cx="65" cy="24" rx="14" ry="7"/>
 <path d="M-11 15Q-15 7 0 8Q17 7 12 15Q-1 33-11 15" fill="#3b2539"/>
 <path d="M0 22v6m-16 2q8 9 16-2 9 12 17 1" stroke="#653040" fill="none" stroke-width="3.6" stroke-linecap="round"/>
 </g>`
}
function fox(x,y,size,kit){
 return `<g transform="translate(${x} ${y}) scale(${size})">
 <ellipse cy="-1" rx="103" ry="16" fill="#37796f" opacity=".25"/>
 <g transform="scale(${kit?-1:1} 1)">${foxTail()}</g>
 <path fill="url(#russet)" d="M-57-9C-95-54-54-149-10-151Q77-151 72-39Q72 3 0 2Z"/>
 <path fill="url(#cream)" d="M-36-86L-1-118 33-110Q54-89 30-36L27-27 18-32Q-13-9-35-42Z"/>
 <path fill="url(#coat)" d="M-49-80Q-24-81-22-43L-20-14Q-35 5-54-16ZM25-36Q31-83 50-78Q61-76 55-20L53-12 26-10Z"/>
 <path fill="#9d473c" d="M-56-21Q-35-26-20-16L-18-4Q-40 6-65-2Q-69-14-56-21M26-17Q47-25 57-20Q73-11 65-1Q45 7 22-3Z"/>
 <path d="M-48-92Q-55-78-65-80M50-93Q58-79 66-87" stroke="#e56b32" stroke-width="6" stroke-linecap="round" fill="none"/>
 <g transform="translate(${kit?0:-9} -160) rotate(${kit?-9:-7})">${foxFace(kit)}</g>
 <path d="M-59-102Q-12-76 58-105L49-86Q7-65-54-84Z" fill="url(#${kit?'gold':'teal'})"/>
 <path d="M31-85Q63-86 84-56L67-44Q36-61 31-85" fill="${kit?'#fdab25':'#009aa5'}"/>
 <circle cx="38" cy="-90" r="13" fill="${kit?'#ffd550':'#00c2bd'}"/>
 </g>`
}
const park=()=>`<g class="distance"><circle cx="682" cy="105" r="81" fill="#fff7d3" opacity=".44"/><circle cx="682" cy="105" r="63" fill="url(#skySun)"/>
 <g class="clouds">${cloud(626,113,1.25)}${cloud(13,147,.9)}${cloud(354,86,.72)}${cloud(86,52,.47)}</g>
 <path d="M-20 345Q71 199 234 215C453 243 444 117 620 166Q738 216 864 83V381H0Z" fill="#aad6dc"/>
 <path d="M0 329C92 269 171 235 330 262S534 205 679 202Q786 207 849 154V390H0Z" fill="#84d0c5"/>
 <path d="M0 366Q120 218 294 284T637 255Q738 198 860 188V390H0Z" fill="#76c9a9"/>
 ${[[128,249,.57],[151,245,.75],[183,246,.42],[727,235,1.15],[776,214,.68],[807,236,1.24]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 30v-64" stroke="#5aa198" stroke-width="10"/><path fill="url(#forest)" d="M-38 0Q-52-1-22-32Q-40-34-12-62Q-25-67 0-104Q25-67 12-62Q40-34 22-32Q52-1 38 0Z"/></g>`).join('')}
 </g>
 <path d="M-25 369Q215 291 439 298Q617 223 860 274V401H0Z" fill="url(#grass)"/>
 <path d="M695 349Q777 300 845 316V379H494Z" fill="#58ba8c"/>
 <g stroke="#e6f9c0" stroke-width="4" stroke-linecap="round" fill="none">${times(26,i=>`<path d="M${73+i*137%760} ${330+i*265%38}l-4-6m6 5 6-7" opacity=".72"/>`)}</g>
 ${bush(788,364,1.31,26,'#057e89','#38a693')}${bush(247,350,.83,-28,'#52b89b','#299a8e')}
 ${bush(728,361,.8,-22,'#399d89','#258e86')}${bush(86,362,.74,-17,'#61bb9d','#4cab99')}
 ${flower(766,286,1.04)}${flower(796,318,.7,'#ffc444')}${flower(261,313,.87)}${flower(168,322,.51,'#fff5b5')}${flower(191,338,.82)}
 <g fill="none" stroke="#5897b7" stroke-width="3" stroke-linecap="round"><path d="M85 93q9-3 15 4 1-10 13-12M490 43q9-3 16 3 2-10 11-11M471 58q7-2 10 2 2-7 8-7"/></g>`
const kite=(small=false)=>`<g transform="translate(240 91) rotate(21)"><g class="sky-kite">
 <path d="M0 83C-38 151-121 34-161 102S-201 214-282 200" fill="none" stroke="#6166bc" stroke-linecap="round" stroke-width="3.3"/>
 <path d="M-65 97L-55 69-37 110-21 79Z" fill="#ff815e"/><path d="M-125 74l20 20-1-31-22 29Z" fill="#ffc33b"/>
 <path d="M0-80-81-15 0 86 81-15Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
 <path d="M-1-80-81-16-1-16Z" fill="#8856ff"/><path d="M1-80 81-16 1-16Z" fill="#17d4d2"/>
 <path d="M-1 86-81-14-1-14Z" fill="#5b29d5"/><path d="M1 86 81-14 1-14Z" fill="#00b2c9"/>
 <circle cy="-15" r="9" fill="white"/></g></g>`
function scene(mode=''){
 return `<svg class="park ${mode}" viewBox="0 0 830 370" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${artGradients()}${park()}
 ${fox(569,328,.94,false)}${fox(398,347,.665,true)}
 <path d="M244 75Q218 176 353 257" stroke="#7758ad" stroke-width="2.5" fill="none" class="thread"/>
 ${kite()}
 <g transform="translate(362 281) rotate(-18)"><path d="M0-27V8" stroke="#824cc7" stroke-width="10" stroke-linecap="round"/><ellipse cy="2" rx="15" ry="17" fill="#9c4e37"/><rect x="-9" y="-27" width="18" height="19" rx="5" fill="#ffc343"/><path d="M-8-19H8" stroke="white" stroke-width="4"/></g>
 <g class="lights">${shine(367,103,13)}${shine(340,133,8)}${shine(202,206,14,'#fff6b0')}${shine(663,208,9)}${shine(710,198,7)}</g>
 ${flower(324,340,.68,'#fff')}${flower(625,326,.77,'#fff')}${flower(676,354,1.05,'#ffda64')}${flower(713,324,.64)}${flower(108,351,.95,'#fee089')}
 </svg>`
}

const picture={
 sleep:`<path d="M35 8C15 27 36 64 65 45A30 30 0 1 1 35 8" fill="url(#violet)"/><path d="M19 40q4 7 10 2" fill="none" stroke="#573895" stroke-width="3.7" stroke-linecap="round"/>${shine(48,20,13,'#ffba34')}${shine(62,33,6,'#ffc74e')}`,
 meal:`<g transform="rotate(33 48 27)"><ellipse cx="48" cy="16" rx="9" ry="12" fill="#f68943"/><rect x="45" y="20" width="6" height="26" fill="#f68943"/></g><rect x="19" y="57" width="33" height="6" rx="3" fill="#ef8144"/><ellipse cx="34" cy="32" rx="28" ry="6" fill="#ffbf55"/><path d="M5 32H64Q60 60 34 60T5 32" fill="url(#sunny)"/><path d="M10 39q25 6 49 0" stroke="white" stroke-width="4" opacity=".9" fill="none"/><path d="M14 24q-6-4 0-14m10 14q-6-4 0-14" stroke="#ef9944" stroke-linecap="round" fill="none" stroke-width="3"/>`,
 potty:`<path d="M13 44h42l5 17H15q-5 0-4-5Z" fill="#2da4c9"/><path d="M10 14a8 8 0 0 1 16 0v17h38q1 27-35 24Q9 54 10 14" fill="url(#water)"/><rect x="22" y="27" width="45" height="9" rx="4.5" fill="#1487b8"/><path d="M18 15v12m14 15h14" stroke="white" opacity=".78" stroke-width="4.5" stroke-linecap="round"/>`,
 rain:`<path d="M15 44C-1 43 1 21 16 20Q22-2 45 11Q50 14 51 22C70 18 73 43 55 44Z" fill="url(#shower)"/><path d="M25 51l-4 8m16-8-5 12m17-12-4 8" stroke="#5e83dc" stroke-width="5" stroke-linecap="round"/>`,
 joy:`${times(10,i=>`<path d="M36 5v5" transform="rotate(${i*36} 36 36)" stroke="#ffab29" stroke-width="5" stroke-linecap="round"/>`)}<circle cx="36" cy="36" r="20" fill="url(#sunny)"/><g stroke="#844229" stroke-linecap="round" fill="none" stroke-width="3"><path d="M28 32v2m15-2v2m-12 7q5 6 10 0"/></g>`,
 ball:`<circle cx="36" cy="36" r="30" fill="#ff7363"/><path d="M9 24Q44 39 55 60Q33 76 9 50ZM15 15Q31-2 51 10L28 35Z" fill="#ffd25e"/><path d="M51 10Q62 17 65 29L29 35Z" fill="#5bdaca"/><path d="M29 35Q54 31 66 38Q66 52 57 58Z" fill="#fff5cd"/><circle cx="30" cy="35" r="8" fill="#fff"/><path d="M17 20q6-8 15-8" stroke="#fff" stroke-width="5" opacity=".64" stroke-linecap="round" fill="none"/>`,
 book:`<path fill="#6748dc" d="M4 16Q24 14 36 23Q53 14 68 16V60Q51 58 36 67Q23 58 4 60Z"/><path fill="#fff" d="M9 11Q22 8 36 18Q52 7 63 11V54Q51 53 36 62Q24 54 9 54Z"/><path d="M36 18V62M15 33l14 4M15 42l14 4M43 45l14-4" stroke="#d4c8ff" stroke-width="3"/><path d="M47 12v24l5-4 5 2V10Z" fill="#ff9952"/>`,
 blocks:`<rect x="5" y="37" width="29" height="28" rx="5" fill="#ff8a46"/><rect x="38" y="37" width="29" height="28" rx="5" fill="#00baaf"/><path d="M12 30 32 7q4-5 8 0l20 23q3 4-2 4H14q-6 0-2-4" fill="url(#violet)"/><circle cx="19" cy="51" r="6" fill="#ffd370"/><path d="M47 45h12v12H47Z" fill="#9cf2dc"/>`,
 bubbles:`${[[24,44,20],[51,20,13],[58,52,9]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bubble)" stroke="#7bb3df" stroke-width="1.8"/><path d="M${x-r*.65} ${y}q1 -${r*.6} ${r*.65} -${r*.65}" stroke="white" fill="none" stroke-width="3" stroke-linecap="round"/>`).join('')}`,
 bloom:`<path d="M36 38v29" stroke="#277b70" stroke-width="4"/><path d="M36 64Q14 65 11 46Q33 44 36 64M36 57Q43 35 61 42Q56 58 36 57" fill="url(#leaf)"/>${flower(36,26,1.61,'#ff818b')}`,
 plant:`<path d="M35 50V26" stroke="#278e6a" stroke-width="4"/><path d="M33 39Q6 39 6 14Q35 14 33 39M35 30Q35 7 64 5Q60 31 35 30" fill="url(#leaf)"/><path d="M15 44h41l-6 23H21Z" fill="#eb754a"/><rect x="11" y="40" width="48" height="9" rx="4" fill="#ffa254"/>`,
 paper:`<g transform="rotate(-9 34 36)"><rect width="49" height="56" x="9" y="9" rx="7" fill="#8e6cec"/><rect width="40" height="47" x="14" y="13" rx="4" fill="#fff"/><rect width="21" height="11" x="23" y="4" rx="4" fill="#26c4b1"/><path d="M22 26h24m-24 9h19m-19 9h11" fill="none" stroke="#baa6f9" stroke-linecap="round" stroke-width="3"/></g><path d="m39 60 1-10 20-22 8 8-20 22Z" fill="#ffba3b"/>`,
 fox:`<g transform="translate(36 42) scale(.31)">${foxFace(true)}</g>`,
 star:`<path d="m36 3q3 0 12 19l19 4q6 1-9 15l-5 5 3 18q1 5-19-6L19 67q-5 0 0-21L5 31q-4-5 19-8Q32 4 36 3Z" fill="url(#sunny)"/><path d="M24 34v2m22-2v2m-14 6q5 5 9 0" fill="none" stroke="#7a4829" stroke-width="3.5" stroke-linecap="round"/>`,
 rhythm:`<ellipse cx="36" cy="55" rx="28" ry="9" fill="#7051ce"/><rect x="8" y="27" width="56" height="28" fill="#a287ff"/><path d="M10 29 22 54 36 29 51 54 62 28" fill="none" stroke="#ede4ff" stroke-width="4"/><ellipse cx="36" cy="27" rx="29" ry="10" fill="#ffecb5" stroke="#f6a639" stroke-width="4"/><path d="m8 5 21 17M64 5 43 22" stroke="#995126" stroke-width="4" stroke-linecap="round"/><circle cx="29" cy="22" r="6" fill="#ff8361"/><circle cx="43" cy="22" r="6" fill="#ff8361"/>`,
 music:`<path d="M23 55V19l35-9v38" stroke="#8060df" fill="none" stroke-width="7"/><path d="M22 25 58 16" stroke="#8060df" stroke-width="8"/><ellipse cx="15" cy="55" rx="12" ry="9" fill="#8060df"/><ellipse cx="50" cy="48" rx="12" ry="9" fill="#8060df"/>${shine(10,13,9,'#ffb524')}`
}
function gallery(){return `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
 ${grad('sunny','ffe566 ffa328')}${grad('violet','ac96ff 7152d7')}${grad('water','98deff 59baf4')}${grad('shower','b7bdfb 857ecb')}${grad('leaf','86e59d 11ad90')}${grad('bubble','92d6ff d6f6ff aeadf8')}${grad('coat','ffb44c ff8f35 f06633')}${grad('cream','fffef6 fff1ca')}${grad('russet','ffae45 fa7932 ea592d')}
 ${Object.entries(picture).map(([key,svg])=>`<symbol id="obj-${key}" viewBox="0 0 72 72">${svg}</symbol>`).join('')}</defs></svg>`}
const pic=(key,size=48)=>key==='kite'?`<img alt="" class="pic" width="${size}" height="${size}" src="${assets.logo}">`:`<svg width="${size}" height="${size}" class="pic" aria-hidden="true" viewBox="0 0 72 72"><use href="#obj-${key}"/></svg>`
function storybook(){return `<svg class="storybook" viewBox="0 0 220 166" aria-hidden="true">
 <ellipse cx="110" cy="149" rx="91" ry="9" fill="#d2c5fb"/>
 <g transform="rotate(-8 110 93)"><path d="M24 73Q51 56 106 83Q159 52 198 71L206 139Q162 126 108 151Q47 131 15 138Z" fill="#5231b6"/><path d="M18 66Q56 55 106 76Q165 50 198 60L205 131Q159 122 108 147Q54 124 14 133Z" fill="#9268fd"/>
 <path d="M27 60Q74 51 106 77Q151 47 191 55L199 124Q146 117 109 142Q67 116 22 126Z" fill="#ddd4ff"/>
 <path d="M31 49Q83 47 106 77L109 138Q63 112 24 118Z" fill="#fffef8"/><path d="M106 77Q154 46 187 46L196 116Q151 110 109 138Z" fill="#fffbef"/>
 <g stroke="#dfd6fd" stroke-width="4" stroke-linecap="round" fill="none"><path d="M47 82q20 0 38 10M44 94q25 1 43 10M131 98q14-9 39-10M133 109q18-8 40-8"/></g>
 <path d="M49 119l23 2-8 31-9-11-12 7Z" fill="#ff8550"/></g>
 <g class="sprig"><path d="M109 78Q99 41 120 20" stroke="#278e75" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M106 63Q73 63 65 26Q100 24 106 63M108 48Q99 8 141 4Q144 34 108 48" fill="url(#leaf)"/></g>
 ${shine(54,26,13,'#ffb736')}${shine(171,29,15,'#ffb736')}${shine(192,15,7,'white')}${shine(17,40,6,'white')}</svg>`}

