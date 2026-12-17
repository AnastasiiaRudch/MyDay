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
 b.innerHTML=`<i style="background:conic-gradient(var(--pri2) ${p}%,rgba(0,0,0,.1) 0)"></i>${!s.tot?'сад чекає на плани дня':s.done>=s.tot?'сад у повному цвіту':s.done?`${s.done} з ${s.tot} · сад розквітає`:'кожна справа розпустить квітку'}`}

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
let qd=false;function sync(){if(qd)return;qd=true;requestAnimationFrame(()=>{qd=false;if(!on())return;mood();syncGarden();syncNav()})}
const mo=new MutationObserver(sync);
function attach(){const v=$('#view'),b=$('#bot');if(v)mo.observe(v,{childList:true});if(b)mo.observe(b,{childList:true});sync()}
addEventListener('resize',()=>{lastL=null;sync()});
window.GARDEN={mood(){mood();sync()},burst};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',attach);else attach();
mood();if(on())enter();
})();
