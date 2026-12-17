/* ВИГЛЯД «САД І ОКСАМИТ»: живий сад на головній, індикатор меню, поява екранів, святкові частинки.
   Нічого не змінює в даних і логіці кабінету: лише читає їх через window.MD і додає оформлення,
   поки в налаштуваннях вибрано цей вигляд. */
(function(){
const M=window.MD,de=document.documentElement,on=()=>de.dataset.look==='garden';
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s);

/* ---------- настрій: сад удень, оксамит увечері ---------- */
function mood(){if(!on()){delete de.dataset.mood;return}const m=de.dataset.gm||'auto',h=new Date().getHours();
 const v=m==='auto'?((h>=18||h<6)?'night':'day'):m;if(de.dataset.mood!==v){de.dataset.mood=v;placeSun()}}
setInterval(mood,60000);

/* ---------- сцена саду ---------- */
const FX=[400,330,470,285,520,365,440,245,560,305,500,215,600,430],FC=['#7aa7e0','#9b7fd6','#f0b14a','#e98b5a','#e2667f','#6fb56a','#c97ad6','#5a9bd8','#f07fb0','#ffb347','#8fc47e','#ff8cc0','#b07ae0','#ffd66b'];
let SC=null,last={tot:-1,done:-1};
function flower(i){const x=FX[i],y=372+(i%3)*12,st=46+(i%4)*12,c=FC[i];
 return`<g class="g-fp" data-i="${i}" transform="translate(${x} ${y})"><g class="g-bud"><path d="M0 0Q-2-9 0-18" stroke="#4f8a45" stroke-width="2.4" fill="none"/><ellipse cy="-22" rx="4.5" ry="7" fill="#6fae5f"/></g><g class="g-fl"><path d="M0 0Q-4-${st/2} 0-${st}" stroke="#4f8a45" stroke-width="3" fill="none"/><path d="M0-${st*.4}q-14-6-16-18q12 2 16 14" fill="#5f9a52"/><g transform="translate(0-${st})"><g class="g-hd" style="animation-delay:-${i*.7}s">${[0,72,144,216,288].map(a=>`<ellipse rx="7" ry="12" cy="-10" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="#ffd66b"/></g></g></g></g>`}
function build(){const d=document.createElement('div');d.innerHTML=`<svg class="g-scene" viewBox="0 0 800 430" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--g-sky1)"/><stop offset="1" stop-color="var(--g-sky2)"/></linearGradient>
<radialGradient id="gSun"><stop offset="0" stop-color="#fff7d6"/><stop offset=".55" stop-color="#ffd977"/><stop offset="1" stop-color="#ffd977" stop-opacity="0"/></radialGradient>
<radialGradient id="gMoon"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f6e9ff"/><stop offset="1" stop-color="#f6e9ff" stop-opacity="0"/></radialGradient></defs>
<rect width="800" height="430" fill="url(#gSky)"/>
<g class="g-n" fill="#fff">${[[80,60],[210,30],[330,80],[470,40],[560,95],[720,55],[640,20],[140,130],[400,120],[760,140]].map(([x,y],i)=>`<circle class="g-star" cx="${x}" cy="${y}" r="${1.1+(i%3)*.35}" style="animation-delay:${i*.37}s"/>`).join('')}</g>
<g id="gSunG"><circle r="70" fill="url(#gSun)" class="g-d"/><g class="g-rays g-d" stroke="#ffe39b" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M0-52v-12M0 52v12M-52 0h-12M52 0h12M37-37l8-8M-37 37l-8 8M37 37l8 8M-37-37l-8-8"/></g><circle r="26" fill="#ffe08a" class="g-d"/><g class="g-n"><circle r="60" fill="url(#gMoon)" opacity=".5"/><circle r="22" fill="#fff6fb"/><circle cx="9" cy="-6" r="20" fill="var(--g-sky1)" opacity=".9"/></g></g>
<g class="g-d" fill="#fff" opacity=".9"><g class="g-cloud" style="animation-duration:80s"><ellipse cx="60" cy="70" rx="46" ry="16"/><ellipse cx="90" cy="60" rx="30" ry="18"/></g><g class="g-cloud" style="animation-duration:110s;animation-delay:-50s"><ellipse cx="40" cy="140" rx="36" ry="12"/><ellipse cx="62" cy="132" rx="22" ry="13"/></g></g>
<path d="M0 270C140 220 260 250 380 235S640 200 800 240V430H0Z" fill="var(--g-h1)"/>
<g transform="translate(560 198)" fill="var(--g-h3)"><path d="M0 40L12 8L24 40Z"/><path d="M26 42L36 16L46 42Z"/><path d="M-40 46L-30 20L-20 46Z"/></g>
<g transform="translate(470 200)"><rect y="16" width="34" height="26" fill="#f7efe3"/><path d="M-4 18L17 0L38 18Z" fill="#c2577a"/><rect x="13" y="28" width="8" height="14" fill="#7a5a4a"/><rect x="25" y="4" width="5" height="10" fill="#7a5a4a"/><circle class="g-smoke" cx="27" cy="0" r="4" fill="#fff" opacity=".6"/><rect class="g-n" x="4" y="22" width="7" height="6" fill="#ffd77a"/></g>
<path d="M0 300C160 270 300 300 450 285S700 260 800 290V430H0Z" fill="var(--g-h2)"/>
<ellipse cx="610" cy="330" rx="150" ry="20" fill="var(--g-water)" opacity=".85"/>
<g transform="translate(600 308)"><g class="g-boat"><path d="M0 14h30l-5 8h-20z" fill="#fff"/><path d="M14 0v14M14 2l10 10h-10" stroke="#c2577a" stroke-width="2" fill="#f6d0dc"/></g></g>
<path d="M0 350C180 330 340 360 520 345S740 330 800 345V430H0Z" fill="var(--g-h3)"/>
<g stroke="#4f8a45" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7">${[[30,400],[115,420],[200,395],[280,415],[360,402],[430,425],[520,398],[640,418],[730,402],[780,425]].map(([x,y])=>`<path d="M${x} ${y}q-3-9-7-12M${x} ${y}q0-10 2-15M${x} ${y}q4-8 9-10"/>`).join('')}</g>
<g class="g-flw"></g>
<g class="g-n" fill="#ffe9a6"><circle class="g-ff" cx="150" cy="330" r="2.5"/><circle class="g-ff" cx="360" cy="315" r="2" style="animation-delay:-2s"/><circle class="g-ff" cx="690" cy="300" r="2.2" style="animation-delay:-4s"/></g>
</svg>`;return d.firstElementChild}
function placeSun(){if(!SC)return;const n=new Date(),night=de.dataset.mood==='night';const t=night?.62:Math.min(1,Math.max(0,(n.getHours()+n.getMinutes()/60-6)/12));
 SC.querySelector('#gSunG').setAttribute('transform',`translate(${80+t*640} ${200-Math.sin(t*Math.PI)*150})`)}
function stat(){try{return M.dayStat(M.today())}catch(e){return{tot:0,done:0}}}
function syncGarden(){const jr=document.querySelector('#view .jr');if(!jr)return;
 if(!SC){SC=build();placeSun()}
 if(SC.parentNode!==jr)jr.prepend(SC);
 const s=stat(),n=Math.min(14,s.tot),dn=Math.min(n,s.done);
 const g=SC.querySelector('.g-flw');
 if(last.tot!==n){g.innerHTML=Array.from({length:n},(_,i)=>flower(i)).join('');last.done=-1}
 const fps=g.querySelectorAll('.g-fp');fps.forEach((f,i)=>f.classList.toggle('on',i<dn));
 last.tot=n;last.done=dn;
 let b=jr.querySelector('.g-bloom');if(!b){b=document.createElement('div');b.className='g-bloom';const h=jr.querySelector('h1');(h||jr).insertAdjacentElement(h?'afterend':'beforeend',b)}
 const p=s.tot?Math.round(s.done/s.tot*100):0;
 const bh=`<i style="background:conic-gradient(var(--pri2) ${p}%,rgba(0,0,0,.1) 0)"></i>${!s.tot?'сад чекає на плани дня':s.done>=s.tot?'сад у повному цвіту':s.done?`${s.done} з ${s.tot} · сад розквітає`:'кожна справа розпустить квітку'}`;if(b.dataset.h!==bh){b.dataset.h=bh;b.innerHTML=bh}}

/* ---------- здоров'я: коло циклу й склянка води ---------- */
let lastWa=null;
function enhanceHealth(){const v=$('#view');if(!v||M.route()!=='health'){lastWa=null;return}
 const S=M.S,H=S.health,t0=M.today();
 const wrap=v.querySelector('.cycwrap');
 if(wrap&&!v.querySelector('.g-cyc')){const c=H.cycle,ci=M.cycInfo(t0),PH=M.PH;if(ci){
  const ov=c.len-14,seg=[['m',c.per],['f',Math.max(0,ov-2-c.per)],['o',3],['l',c.len-ov-1]],r=100,C=2*Math.PI*r;let st=0;
  const arcs=seg.map(([k,w])=>{const L=w/c.len*C,o=`<circle cx="130" cy="130" r="${r}" fill="none" stroke="${PH[k].c}" stroke-width="${k===ci.ph?24:18}" stroke-linecap="round" opacity="${k===ci.ph?1:.4}" stroke-dasharray="${Math.max(1,L-12).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-st-6).toFixed(1)}"/>`;st+=L;return w>0?o:''}).join('');
  const n=Math.min(ci.n,c.len),a=((n-.5)/c.len*360-90)*Math.PI/180,mx=130+Math.cos(a)*r,my=130+Math.sin(a)*r;
  const ticks=Array.from({length:c.len},(_,i)=>{const b=((i+.5)/c.len*360-90)*Math.PI/180;return`<circle cx="${(130+Math.cos(b)*(r-24)).toFixed(1)}" cy="${(130+Math.sin(b)*(r-24)).toFixed(1)}" r="${i+1===n?2.6:1.4}" fill="currentColor" opacity="${i+1===n?.9:.3}"/>`}).join('');
  const lit=1-Math.abs(n-c.len/2)/(c.len/2),sh=(n<c.len/2?-1:1)*(1-lit)*44;
  const left=ci.late?0:Math.max(0,c.len-ci.n+1);
  wrap.insertAdjacentHTML('beforebegin',`<div class="g-cyc"><svg class="g-wheel" viewBox="0 0 260 260" role="img" aria-label="День циклу ${ci.n} з ${c.len}, ${PH[ci.ph].n.toLowerCase()} фаза"><defs><clipPath id="gMc"><circle cx="130" cy="96" r="22"/></clipPath><radialGradient id="gMg" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#f3e9ff"/><stop offset="1" stop-color="#c9b6f0"/></radialGradient></defs><g class="g-arcs" transform="rotate(-90 130 130)">${arcs}</g>${ticks}<circle class="g-mk" cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="12" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/><circle cx="130" cy="96" r="22" fill="url(#gMg)"/><g clip-path="url(#gMc)"><circle cx="${(130+sh).toFixed(1)}" cy="96" r="22" fill="#5b3f8f" opacity=".55"/></g><text x="130" y="158" text-anchor="middle" font-family="var(--serif)" font-size="46" fill="currentColor">${ci.n}</text><text x="130" y="180" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor" opacity=".65">день з ${c.len}</text></svg>
  <div class="g-ci"><div class="g-big">${ci.late?'Затримка':left===1?'Завтра':`${left} ${left%10===1&&left%100!==11?'день':[2,3,4].includes(left%10)&&![12,13,14].includes(left%100)?'дні':'днів'}`}</div><div class="g-sub">${ci.late?'відзнач початок, коли почнеться':'до наступного циклу'}</div><div class="g-legend">${seg.filter(x=>x[1]>0).map(([k])=>`<span><b style="background:${PH[k].c}"></b>${PH[k].n}</span>`).join('')}</div></div></div>`)}}
 const gl=v.querySelector('.glass');
 if(gl&&!v.querySelector('.g-wat')){const wa=H.water[t0]||0,goal=H.goal||8,p=Math.min(1,wa/goal),from=lastWa===null?p:Math.min(1,lastWa/goal),up=lastWa!==null&&wa>lastWa;
  gl.insertAdjacentHTML('beforebegin',`<div class="g-wat${up?' pour':''}"><svg class="g-gl" viewBox="0 0 110 140" aria-hidden="true"><defs><clipPath id="gGc"><path d="M14 18L96 18L86 132Q85 136 80 136L30 136Q25 136 24 132Z"/></clipPath><linearGradient id="gWg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd7f5"/><stop offset="1" stop-color="#4fa3db"/></linearGradient></defs><path class="g-pour" d="M80 0Q72 30 62 122" stroke="#7cc0ea" stroke-width="6" fill="none" stroke-linecap="round"/><g clip-path="url(#gGc)"><g class="g-lvl" style="transform:translateY(${(136-from*118).toFixed(1)}px)"><path class="g-wv" d="M0 0Q15-6 30 0T60 0T90 0T120 0T150 0T180 0V150H0Z" fill="url(#gWg)" opacity=".92"/></g></g><path d="M14 18L96 18L86 132Q85 136 80 136L30 136Q25 136 24 132Z" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="2.5"/><path d="M24 30L30 120" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/></svg>
  <div class="g-wi"><div class="g-big">${wa}<small> / ${goal}</small></div><div class="g-sub">${wa*250} мл з ${goal*250} мл${wa>=goal?' · норма є!':''}</div><button class="btn" data-a="waterPlus"${wa>=goal?' disabled':''}>+ склянка</button></div></div>`);
  const lv=v.querySelector('.g-lvl');requestAnimationFrame(()=>requestAnimationFrame(()=>{lv.style.transform=`translateY(${(136-p*118).toFixed(1)}px)`}));
  if(up&&wa>=goal){const r=v.querySelector('.g-wat').getBoundingClientRect();setTimeout(()=>burst(r.left+r.width/2,r.top+40,34),500)}
  lastWa=wa}
 v.querySelectorAll('.wo').forEach(w=>{const b=w.querySelector('b');if(b&&b.getAttribute('style'))w.classList.add('g-today')})}

/* ---------- сон: шкала, яку тягнеш пальцем (дані: S.health.sleep[дата] = години) ---------- */
const DG={0:'01110100011001110101110011000101110',1:'00100011000010000100001000010001110',2:'01110100010000100010001000100011111',3:'11111000100010000010000011000101110',4:'00010001100101010010111110001000010',5:'11111100001111000001000011000101110',6:'00110010001000011110100011000101110',7:'11111000010001000100010000100001000',8:'01110100011000101110100011000101110',9:'01110100011000101111000010001001100',':':'00000001000010000000001000010000000'};
const GA0=-215,GA1=35,GR=104;
const sq=h=>h<5?'погано':h<6.5?'так собі':h<8.5?'добре':'чудово';
function sleepCard(){const S=M.S,t0=M.today(),sl=S.health.sleep||{},h=sl[t0];
 const days=Array.from({length:7},(_,i)=>{const d=M.addD(t0,i-6);return{d,h:sl[d],w:M.DN[(M.pd(d).getDay()+6)%7]}});
 const ticks=Array.from({length:37},(_,i)=>{const a=(GA0+i/36*(GA1-GA0))*Math.PI/180,r1=GR-(i%4?6:12);return`<line class="g-tk" data-i="${i}" x1="${(150+Math.cos(a)*r1).toFixed(1)}" y1="${(150+Math.sin(a)*r1).toFixed(1)}" x2="${(150+Math.cos(a)*(GR+6)).toFixed(1)}" y2="${(150+Math.sin(a)*(GR+6)).toFixed(1)}" stroke-width="3" stroke-linecap="round"/>`}).join('');
 return`<div class="card g-sleep"><div class="ch"><span class="eb"><i>(✦)</i> Сон</span><span class="sp"></span><span class="cnt g-sq">${h!=null?sq(h):'ще не записано'}</span></div>
 <div class="g-slw"><svg class="g-gauge" viewBox="0 0 300 222" role="slider" tabindex="0" aria-label="Скільки спала минулої ночі, годин" aria-valuemin="3" aria-valuemax="12">${ticks}<g class="g-dig"></g><circle class="g-knob" r="12" fill="var(--bg)" stroke="var(--pri2)" stroke-width="4"/><g font-size="11" font-weight="800" fill="currentColor" opacity=".55"><text x="6" y="216">погано</text><text x="44" y="30">так собі</text><text x="214" y="30">добре</text><text x="246" y="216">чудово</text></g></svg>
 <div class="g-sli"><div class="g-sub">Минулої ночі</div><div class="g-big g-slt"></div><div class="g-sub">потягни ручку по шкалі</div>
 <div class="g-slwk" aria-label="Сон за 7 ночей">${days.map(x=>`<span${x.d===t0?' class="t"':''}><i style="height:${x.h?Math.max(8,x.h/12*100):0}%"></i><b>${x.w}</b></span>`).join('')}</div></div></div></div>`}
function setSleepUI(card,h,empty){h=Math.max(3,Math.min(12,Math.round(h*4)/4));const a=(GA0+(h-3)/9*(GA1-GA0))*Math.PI/180,k=card.querySelector('.g-knob');
 k.setAttribute('cx',(150+Math.cos(a)*GR).toFixed(1));k.setAttribute('cy',(150+Math.sin(a)*GR).toFixed(1));
 const lim=(h-3)/9*36;card.querySelectorAll('.g-tk').forEach(t=>t.setAttribute('stroke',!empty&&+t.dataset.i<=lim?'var(--pri2)':'var(--soft2)'));
 const hh=Math.floor(h),mm=Math.round((h-hh)*60),str=hh+':'+String(mm).padStart(2,'0');let x=150-str.length*12,o='';
 for(const ch of str){const m=DG[ch];for(let j=0;j<35;j++)if(m[j]==='1')o+=`<circle cx="${(x+(j%5)*4.6+2).toFixed(1)}" cy="${(112+Math.floor(j/5)*4.6).toFixed(1)}" r="1.9" fill="currentColor" opacity="${empty?.3:1}"/>`;x+=24}
 card.querySelector('.g-dig').innerHTML=o;card.querySelector('.g-slt').textContent=empty?'—':`${hh} год${mm?' '+mm+' хв':''}`;
 card.querySelector('.g-gauge').setAttribute('aria-valuenow',h);if(!empty)card.querySelector('.g-sq').textContent=sq(h);return h}
function bindSleep(card){const g=card.querySelector('.g-gauge'),t0=M.today();let cur=(M.S.health.sleep||{})[t0],drag=false;
 setSleepUI(card,cur??7.5,cur==null);
 const commit=()=>{const S=M.S;S.health.sleep=S.health.sleep||{};S.health.sleep[t0]=cur;M.save('health');const b=card.querySelector('.g-slwk .t i');if(b)b.style.height=Math.max(8,cur/12*100)+'%'};
 const at=e=>{const r=g.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*300-150,y=(e.clientY-r.top)/r.height*222-150;let a=Math.atan2(y,x)*180/Math.PI;if(a>90)a-=360;a=Math.max(GA0,Math.min(GA1,a));cur=setSleepUI(card,3+(a-GA0)/(GA1-GA0)*9,false)};
 g.addEventListener('pointerdown',e=>{drag=true;g.setPointerCapture(e.pointerId);at(e)});g.addEventListener('pointermove',e=>{if(drag)at(e)});
 g.addEventListener('pointerup',()=>{if(!drag)return;drag=false;commit()});g.addEventListener('pointercancel',()=>{drag=false});
 g.addEventListener('keydown',e=>{const s={ArrowRight:.25,ArrowUp:.25,ArrowLeft:-.25,ArrowDown:-.25}[e.key];if(!s)return;e.preventDefault();cur=setSleepUI(card,(cur??7.5)+s,false);commit()})}
function enhanceSleep(){const v=$('#view');if(!v||M.route()!=='health'||v.querySelector('.g-sleep'))return;const cyc=v.querySelector('.g-cyc')||v.querySelector('.cycwrap')||v.querySelector('.tips');const host=cyc?cyc.closest('.card'):null;
 if(!host)return;host.insertAdjacentHTML('afterend',sleepCard());bindSleep(host.nextElementSibling)}

/* ---------- тиждень: стрічка днів і картки, що гортаються ---------- */
let wkSel=null,wkKey='';
function enhanceWeek(){const v=$('#view');if(!v||M.route()!=='week')return;const days=v.querySelector('.days');if(!days)return;
 const ds=[...days.querySelectorAll('.day')];if(!ds.length)return;
 const key=ds[0].querySelector('h3').firstChild.textContent;if(key!==wkKey){wkKey=key;wkSel=Math.max(0,ds.findIndex(d=>d.classList.contains('now')))}
 if(!v.querySelector('.g-wstrip')){const C=2*Math.PI*14;
  days.insertAdjacentHTML('beforebegin',`<div class="g-wstrip" role="tablist" aria-label="Дні тижня">${ds.map((d,i)=>{const h=d.querySelector('h3'),sm=h.querySelector('small'),[dn,tot]=(sm?sm.textContent:'0/0').split('/').map(Number),p=tot?dn/tot:0,t=h.firstChild.textContent.split(',');
   return`<button class="g-wd${d.classList.contains('now')?' now':''}" data-gwd="${i}" role="tab"><span>${t[0]}</span><svg width="38" height="38" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" fill="none" stroke="var(--soft2)" stroke-width="4"/><circle class="g-wr" cx="18" cy="18" r="14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-p)).toFixed(1)}" transform="rotate(-90 18 18)"/>${tot&&dn>=tot?'<path d="M12 18.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>':''}</svg><b>${(t[1]||'').trim()}</b></button>`}).join('')}</div>`)}
 const strip=v.querySelector('.g-wstrip'),mob=matchMedia('(max-width:760px)').matches;
 const mark=i=>strip.querySelectorAll('.g-wd').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-selected',k===i)});
 mark(wkSel);
 if(mob){days.classList.add('g-car');const c=ds[wkSel];if(c)days.scrollLeft=c.offsetLeft-days.offsetLeft-12}else days.classList.remove('g-car');
 if(!days.dataset.g){days.dataset.g=1;let tm;days.addEventListener('scroll',()=>{clearTimeout(tm);tm=setTimeout(()=>{if(!days.classList.contains('g-car'))return;const x=days.scrollLeft+days.clientWidth/2;let best=0,bd=1e9;ds.forEach((d,i)=>{const c=d.offsetLeft-days.offsetLeft+d.offsetWidth/2,dd=Math.abs(c-x);if(dd<bd){bd=dd;best=i}});wkSel=best;mark(best)},80)},{passive:true})}
 if(!strip.dataset.g){strip.dataset.g=1;strip.addEventListener('click',e=>{const b=e.target.closest('[data-gwd]');if(!b)return;wkSel=+b.dataset.gwd;mark(wkSel);const c=v.querySelectorAll('.days .day')[wkSel];if(!c)return;
  if(days.classList.contains('g-car'))days.scrollTo({left:c.offsetLeft-days.offsetLeft-12,behavior:RM()?'auto':'smooth'});else c.scrollIntoView({behavior:RM()?'auto':'smooth',block:'center'})})}}

/* ---------- звички: плитки на сьогодні ---------- */
const HC=['--g-t1','--g-t3','--g-t5','--g-t6','--g-t4','--g-t2'];
function hStreak(id){const L=M.S.habits.log;let d=M.today();if(!(L[d]||[]).includes(id))d=M.addD(d,-1);let n=0;while((L[d]||[]).includes(id)){n++;d=M.addD(d,-1)}return n}
function enhanceHabits(){const v=$('#view');if(!v||M.route()!=='habits'||v.querySelector('.g-habs'))return;const hero=v.querySelector('.hero');const H=M.S.habits.list,t0=M.today(),on=M.S.habits.log[t0]||[];if(!hero||!H.length)return;
 const n=H.filter(h=>on.includes(h.id)).length;
 hero.insertAdjacentHTML('afterend',`<div class="card g-habs"><div class="ch"><span class="eb"><i>(✦)</i> Сьогодні</span><span class="sp"></span><span class="g-hdots">${H.map(h=>`<b class="${on.includes(h.id)?'on':''}"></b>`).join('')}</span><span class="cnt">${n}/${H.length}</span></div>
 <div class="g-hgrid">${H.map((h,i)=>{const dn=on.includes(h.id),st=hStreak(h.id);return`<button class="g-h${dn?' on':''}" data-a="hab" data-id="${h.id}" data-d="${t0}" style="--c:var(${HC[i%HC.length]})" aria-pressed="${dn}"><span class="g-hf"></span><span class="g-htp"><span class="g-ck"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 8.5l3.2 3.2L13 4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="g-fire"><svg width="12" height="12" viewBox="0 0 24 24" fill="#e8743b"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z"/></svg>${st}</span></span><span class="g-hn">${M.esc(h.name)}</span><svg class="g-spr" width="26" height="30" viewBox="0 0 26 30" aria-hidden="true"><path d="M13 30V14" stroke="#4f8a45" stroke-width="2.4"/><path d="M13 18c-6 0-9-4-9-9 6 0 9 4 9 9zM13 15c0-6 3-10 9-10 0 6-3 10-9 10z" fill="#6fae5f"/></svg></button>`}).join('')}</div></div>`)}
document.addEventListener('click',e=>{if(!on())return;const b=e.target.closest('.g-h,[data-a=rgot],[data-a=rbuy]');if(!b)return;if(b.classList.contains('g-h')&&b.classList.contains('on'))return;const r=b.getBoundingClientRect();setTimeout(()=>burst(r.left+r.width/2,r.top+r.height/2,b.dataset.a==='rgot'?50:20),40)},true);

/* ---------- нагороди: колекція медалей із наявних даних ---------- */
function longest(id){const L=M.S.habits.log,ds=Object.keys(L).filter(d=>(L[d]||[]).includes(id)).sort();let best=0,cur=0,prev='';for(const d of ds){cur=prev&&M.addD(prev,1)===d?cur+1:1;best=Math.max(best,cur);prev=d}return best}
function medalStats(){const S=M.S;let tasks=0;for(const d in S.day.days){const D=S.day.days[d]||{};tasks+=(D.tasks||[]).filter(x=>x.done).length+(D.rdone||[]).length}
 const hs=Math.max(0,...S.habits.list.map(h=>longest(h.id))),goal=S.health.goal||8;
 return{tasks,hs,water:Object.values(S.health.water||{}).filter(v=>v>=goal).length,words:(S.lang.words||[]).length,got:(S.rew.items||[]).filter(i=>i.got).length,
  sport:Object.values(S.health.work||{}).flat().filter(w=>w&&w.done).length,sleep:Object.values(S.health.sleep||{}).filter(h=>h>=7).length,
  posts:Object.values(S.blog.posts||{}).flat().filter(p=>p&&p.pub).length,spent:S.rew.spent||0}}
const MED=[['hs',7,'Тиждень звички','7 днів поспіль одна звичка','M12 4l2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.8 9.6 9z'],['hs',30,'Місяць звички','30 днів поспіль','M12 3a9 9 0 1 0 0 18 7 7 0 0 1 0-18z'],
 ['tasks',100,'Сотня справ','100 виконаних справ','M5 12l4 4 10-10'],['tasks',500,'Майстриня справ','500 виконаних справ','M4 18l5-12 3 7 3-4 5 9z'],
 ['water',7,'Водний баланс','7 днів з нормою води','M12 3c3 5 6 8 6 11a6 6 0 0 1-12 0c0-3 3-6 6-11z'],['sport',10,'У русі','10 тренувань','M4 12h4l2-5 4 10 2-5h4'],
 ['sleep',7,'Солодкий сон','7 ночей по 7+ годин','M18 15A7 7 0 1 1 10 5a5.5 5.5 0 0 0 8 10z'],['words',100,'Поліглотка','100 слів у словнику','M4 5h16v11H9l-5 4z'],
 ['posts',10,'Блогерка','10 опублікованих постів','M8 5v14l11-7z'],['got',1,'Мрія збулась','перша річ з вішлиста','M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z']];
const MCOL=[['#ffd6e7','#d9cff7','#c9ecdc'],['#fff1c7','#ffd6e7','#d9cff7'],['#c9ecdc','#cfe6f7','#fff1c7'],['#d9cff7','#ffd6e7','#fff1c7']];
let flipped=new Set();
function enhanceRewards(){const v=$('#view');if(!v||M.route()!=='rewards'||v.querySelector('.g-meds'))return;const hero=v.querySelector('.hero');if(!hero)return;
 const st=medalStats(),got=MED.filter(m=>st[m[0]]>=m[1]).length,C=2*Math.PI*40;
 hero.insertAdjacentHTML('afterend',`<div class="card g-meds"><div class="ch"><span class="eb"><i>(✦)</i> Колекція медалей</span><span class="sp"></span><span class="cnt">${got} з ${MED.length}</span></div>
 <div class="g-mgrid">${MED.map((m,i)=>{const val=st[m[0]],okk=val>=m[1],p=Math.min(1,val/m[1]),c=MCOL[i%4],id='m'+i;
  return`<button class="g-md${okk?'':' lock'}${flipped.has(id)?' flip':''}" data-gmd="${id}" aria-label="${m[2]}: ${okk?'отримано':Math.min(val,m[1])+' з '+m[1]}"><span class="g-coinw"><svg class="g-prog" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="40" fill="none" stroke="var(--soft2)" stroke-width="4"/>${okk?'':`<circle cx="44" cy="44" r="40" fill="none" stroke="var(--pri2)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-p)).toFixed(1)}" transform="rotate(-90 44 44)"/>`}</svg><span class="g-coin" style="--a:${c[0]};--b:${c[1]};--c:${c[2]};animation-delay:${(i%5)*1.1}s"><span class="g-face"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#5a4660" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${m[4]}"/></svg></span><span class="g-back">${okk?'✓':`${Math.min(val,m[1])}/${m[1]}`}</span></span></span><b>${m[2]}</b><small>${m[3]}</small></button>`}).join('')}</div></div>`);
 if(!v.dataset.gmd){v.dataset.gmd=1}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-gmd]');if(!b||!on())return;const id=b.dataset.gmd;b.classList.toggle('flip');if(b.classList.contains('flip'))flipped.add(id);else flipped.delete(id);if(!b.classList.contains('lock')&&b.classList.contains('flip')){const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top+44,16)}});

/* ---------- мови: індикатор вкладок, що перепливає ---------- */
let LIND=null,lindL=null;
function enhanceLang(){const v=$('#view');if(!v||!['lang','blog'].includes(M.route())){lindL=null;return}const t=v.querySelector('.ltabs');if(!t)return;
 if(!LIND){LIND=document.createElement('span');LIND.className='g-lind';LIND.setAttribute('aria-hidden','true')}
 if(LIND.parentNode!==t)t.prepend(LIND);const a=t.querySelector('button.on');if(!a){LIND.style.opacity=0;return}LIND.style.opacity=1;
 const L=a.offsetLeft+'px';if(lindL===null){LIND.style.transition='none';LIND.style.left=L;LIND.style.top=a.offsetTop+'px';LIND.style.width=a.offsetWidth+'px';LIND.style.height=a.offsetHeight+'px';void LIND.offsetWidth;LIND.style.transition=''}
 else{LIND.style.left=L;LIND.style.top=a.offsetTop+'px';LIND.style.width=a.offsetWidth+'px';LIND.style.height=a.offsetHeight+'px'}lindL=L}

/* ---------- власні розділи: спільна композиція + своя сцена в шапці ---------- */
function sxKind(n){n=(n||'').toLowerCase();return/книг|book|читан/.test(n)?'books':/езотер|таро|tarot|астро|astro|магі/.test(n)?'eso':/спорт|sport|фітн|трен/.test(n)?'sport':/програм|code|код|dev|розроб/.test(n)?'code':/мульт|cartoon|аніма|anim/.test(n)?'toon':/хоб|hobby|рукод|в'яз|вишив/.test(n)?'hobby':'soft'}
function rnd(seed){let x=seed;return()=>(x=(x*9301+49297)%233280)/233280}
function sxArt(k,sec){const r=rnd(7);
 if(k==='books'){const its=(sec.subs||[]).flatMap(x=>[x,...(x.kids||[])]).flatMap(x=>x.items||[]);const B=['#b5643c','#3e5a4a','#2f3b55','#7a6ab0','#9a3a3a','#c49a3c','#4b7a8c','#c2577a','#5f8a52','#2b2a33'];
  const sp=(its.length?its:[{t:'Книга'},{t:'Роман'},{t:'Поезія'},{t:'Нотатки'},{t:'Есе'},{t:'Казки'}]).slice(0,12).concat(Array.from({length:Math.max(0,11-Math.min(12,its.length||6))},()=>({t:'',dec:1}))).map((it,i)=>`<span class="g-bk${it.st===1?' cur':''}${it.dec?' dec':''}" style="--c:${B[i%B.length]};--w:${18+Math.round(r()*12)}px;--h:${92+Math.round(r()*46)}px">${M.esc((it.t||'').slice(0,22))}</span>`).join('');
  return`<div class="g-shelf">${sp}<span class="g-cnd"></span><svg class="g-plant" width="40" height="56" viewBox="0 0 40 56"><path d="M10 40h20l-3 16H13z" fill="#c2577a"/><path d="M20 40C20 28 12 22 4 20c2 10 8 16 16 20zM20 40c0-14 8-22 16-24-2 12-8 20-16 24z" fill="#6fae5f"/></svg></div>`}
 if(k==='eso'){let st='';for(let i=0;i<46;i++)st+=`<circle class="g-star" cx="${(r()*400).toFixed(1)}" cy="${(r()*200).toFixed(1)}" r="${(.5+r()*1.4).toFixed(2)}" style="animation-delay:${(r()*3).toFixed(2)}s"/>`;
  return`<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" width="100%" height="100%"><g fill="#fff">${st}</g><polyline class="g-const" points="250,40 280,70 320,58 345,92 330,130 290,120" fill="none" stroke="#e9d8ff" stroke-width=".8" stroke-opacity=".6"/><g fill="#fff">${[[250,40],[280,70],[320,58],[345,92],[330,130],[290,120]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g><g transform="translate(360 36)"><circle r="16" fill="#fff4dc"/><circle cx="7" cy="-5" r="14" fill="#1d1240"/></g><g class="g-tarot" transform="translate(300 150) rotate(-12)"><rect x="-18" y="-28" width="36" height="56" rx="5" fill="#2a1a5e" stroke="#d9b8ff" stroke-width="1.2"/><path d="M0-12l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd77a"/></g><g class="g-tarot" style="animation-delay:-2s" transform="translate(340 160) rotate(10)"><rect x="-18" y="-28" width="36" height="56" rx="5" fill="#3a1a5e" stroke="#d9b8ff" stroke-width="1.2"/><circle r="9" fill="none" stroke="#ffd77a" stroke-width="1.5"/><circle r="3" fill="#ffd77a"/></g></svg>`}
 if(k==='sport')return`<svg viewBox="0 0 400 200" preserveAspectRatio="xMaxYMid slice" width="100%" height="100%"><g class="g-rings" transform="translate(330 90)">${[70,52,34].map((q,i)=>`<circle r="${q}" fill="none" stroke="${['#f07fb0','#7aa7e0','#8fc47e'][i]}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(2*Math.PI*q*(.55+i*.15)).toFixed(0)} 999" transform="rotate(-90)" opacity=".75"/>`).join('')}</g><path class="g-pulse" d="M0 170h120l12-30 16 52 14-70 14 48h224" fill="none" stroke="var(--pri2)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/></svg>`;
 if(k==='code'){const g=['</>','{ }','=>',';','()','[ ]','#','&&','fn','//'];return`<div class="g-code">${g.map((x,i)=>`<span style="left:${(45+r()*52).toFixed(0)}%;top:${(8+r()*78).toFixed(0)}%;animation-delay:-${(r()*8).toFixed(1)}s;font-size:${(14+r()*16).toFixed(0)}px">${x}</span>`).join('')}<i class="g-cur"></i></div>`}
 if(k==='toon')return`<div class="g-film"><div class="g-strip">${Array.from({length:16},(_,i)=>`<span style="background:${['#f3d2c8','#dcd4f2','#cfe1f2','#d4e6cf','#f4d3e2','#f0e3cb'][i%6]}"></span>`).join('')}</div></div><span class="g-ball"></span>`;
 if(k==='hobby')return`<svg viewBox="0 0 400 200" preserveAspectRatio="xMaxYMax slice" width="100%" height="100%"><path class="g-thread" d="M170 190C220 150 250 190 300 160" fill="none" stroke="#c2577a" stroke-width="2.5" stroke-linecap="round"/><g class="g-yarn" transform="translate(320 150)"><circle r="28" fill="#e98bb0"/><path d="M-26-8c18 4 36 2 50-10M-24 10c18-2 36-12 46-26M-14 24c10-10 26-30 30-46M-28 0c20 14 40 16 54 8" fill="none" stroke="#c2577a" stroke-width="2"/></g><g transform="translate(250 60)" opacity=".9"><ellipse rx="44" ry="30" fill="#f6ead8"/><circle cx="-22" cy="-8" r="7" fill="#e2667f"/><circle cx="-4" cy="-16" r="7" fill="#f0b14a"/><circle cx="16" cy="-12" r="7" fill="#6fb56a"/><circle cx="26" cy="6" r="7" fill="#7aa7e0"/><circle cx="-8" cy="12" r="8" fill="#fff" opacity=".8"/></g><g transform="translate(120 172)">${Array.from({length:8},(_,i)=>`<rect x="${i*16}" y="0" width="15" height="28" rx="2" fill="#fff" stroke="#d8cfc4"/>`).join('')}${[0,1,3,4,5].map(i=>`<rect x="${i*16+10}" y="0" width="10" height="17" rx="1.5" fill="#2b2a33"/>`).join('')}</g></svg>`;
 return`<div class="g-blobs"><i></i><i></i><i></i></div>`}
function enhanceSec(){const v=$('#view'),r=M.route();if(!v||!r.startsWith('s-'))return;const hero=v.querySelector('.hero');if(!hero||hero.dataset.gsx)return;
 const id=r.slice(2),sec=(M.S.sec.list||[]).find(x=>x.id===id);if(!sec)return;const k=sxKind(sec.name);hero.dataset.gsx=k;hero.classList.add('g-sx','g-sx-'+k);
 const nav=document.querySelector(`.side a[href="#${r}"]`),cc=nav&&nav.style.getPropertyValue('--cc');if(cc)hero.style.setProperty('--sxc',cc);
 hero.insertAdjacentHTML('afterbegin',`<span class="g-sxart" aria-hidden="true">${sxArt(k,sec)}</span>`)}

/* ---------- налаштування: підказка про палітри ---------- */
function enhanceSettings(){const v=$('#view');if(!v||M.route()!=='settings'||v.querySelector('.g-palnote'))return;const c=[...v.querySelectorAll('.card .eb')].find(e=>/Палітри/.test(e.textContent));if(!c)return;
 c.closest('.ch').insertAdjacentHTML('afterend','<p class="g-palnote">Палітри змінюють кольори класичного вигляду. У «Саду й Оксамиті» кольори свої — удень сад, увечері оксамит.</p>')}

/* ---------- індикатор у нижньому меню ---------- */
let IND=null,lastL=null;
function syncNav(){const bot=$('#bot');if(!bot)return;if(!IND){IND=document.createElement('span');IND.className='g-ind';IND.setAttribute('aria-hidden','true')}
 if(IND.parentNode!==bot)bot.prepend(IND);const a=bot.querySelector('.on');if(!a||!bot.offsetWidth){IND.style.width='0';return}
 const L=a.offsetLeft+'px',W=a.offsetWidth+'px';if(lastL===null){IND.style.transition='none';IND.style.left=L;IND.style.width=W;void IND.offsetWidth;IND.style.transition=''}else{IND.style.left=L;IND.style.width=W}lastL=L}

/* ---------- поява екрана лише при переході, не при кожному натиску ---------- */
let enterT;function enter(){const v=$('#view');if(!v||RM())return;v.classList.remove('g-enter');void v.offsetWidth;v.classList.add('g-enter');clearTimeout(enterT);enterT=setTimeout(()=>v.classList.remove('g-enter'),1100)}
addEventListener('hashchange',()=>{if(on())enter()});

/* ---------- частинки при виконаній справі ---------- */
let cv=null,cx,P=[],run=false;
function fx(){if(cv)return;cv=document.createElement('canvas');cv.id='g-fx';document.body.appendChild(cv);cx=cv.getContext('2d');fit();addEventListener('resize',fit)}
function fit(){if(!cv)return;cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio}
function burst(x,y,n){if(RM()||!on())return;fx();const C=['#f07fb0','#ffd66b','#9b7fd6','#6fb56a','#7aa7e0','#fff'];
 for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=2+Math.random()*5;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,r:2+Math.random()*4,c:C[i%C.length],l:1,s:Math.random()<.5})}
 if(!run){run=true;requestAnimationFrame(tick)}}
function tick(){const d=devicePixelRatio;cx.clearRect(0,0,cv.width,cv.height);P=P.filter(p=>p.l>0);
 for(const p of P){p.x+=p.vx;p.y+=p.vy;p.vy+=.18;p.vx*=.98;p.l-=.017;cx.globalAlpha=Math.max(0,p.l);cx.fillStyle=p.c;cx.beginPath();if(p.s)cx.arc(p.x*d,p.y*d,p.r*d,0,7);else cx.rect(p.x*d,p.y*d,p.r*1.6*d,p.r*d);cx.fill()}
 if(P.length)requestAnimationFrame(tick);else{run=false;cx.clearRect(0,0,cv.width,cv.height)}}
let pt={x:innerWidth/2,y:innerHeight/2};
document.addEventListener('pointerdown',e=>{pt={x:e.clientX,y:e.clientY}},true);
document.addEventListener('click',()=>{if(!on())return;const b=stat();setTimeout(()=>{const a=stat();if(a.done>b.done&&a.tot===b.tot){burst(pt.x,pt.y,18);if(a.done===a.tot&&a.tot>0)for(let k=0;k<4;k++)setTimeout(()=>burst(innerWidth*(.2+.2*k),innerHeight*.4,36),k*170)}},60)},true);

/* ---------- стежимо за перемальовуванням кабінету ---------- */
let qd=false;function sync(){if(qd)return;qd=true;requestAnimationFrame(()=>{qd=false;if(!on())return;mood();syncGarden();enhanceHealth();enhanceSleep();enhanceWeek();enhanceHabits();enhanceRewards();enhanceLang();enhanceSettings();enhanceSec();syncNav()})}
const mo=new MutationObserver(sync);
function attach(){const v=$('#view'),b=$('#bot');if(v)mo.observe(v,{childList:true,subtree:true});if(b)mo.observe(b,{childList:true});sync()}
addEventListener('resize',()=>{lastL=null;sync()});
window.GARDEN={mood(){mood();sync()},burst};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',attach);else attach();
mood();if(on())enter();
})();
