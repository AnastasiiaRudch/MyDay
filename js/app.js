(()=>{
/* повернення зі сторінки Google (вхід для плеєра Content Factory на телефоні): забираємо доступ з адреси до того, як спрацює маршрутизація */
(function(){const h=location.hash||'';if(!/state=cfplay/.test(h))return;const q=new URLSearchParams(h.slice(1)),t=q.get('access_token');try{if(t)sessionStorage.setItem('cf:tok',JSON.stringify({t,e:Date.now()+(+(q.get('expires_in')||3600)-60)*1000,u:'*'}));else sessionStorage.setItem('cf:autherr',q.get('error')||'x');localStorage.setItem('kab:bv','cf')}catch(e){}history.replaceState(null,'',location.pathname+location.search+'#blog')})();
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const pad=n=>String(n).padStart(2,'0');
const dk=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return dk(d)};
const today=()=>dk(new Date());
const monday=s=>{const d=pd(s);d.setDate(d.getDate()-(d.getDay()+6)%7);return dk(d)};
const diff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pl=(n,a)=>a[n%10==1&&n%100!=11?0:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?1:2];
const dni=n=>pl(n,['день','дні','днів']);
const DN=['Пн','Вт','Ср','Чт','Пт','Сб','Нд'];
const MN=['січень','лютий','березень','квітень','травень','червень','липень','серпень','вересень','жовтень','листопад','грудень'];
const MG=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
const WD=['неділя','понеділок','вівторок','середа','четвер','пʼятниця','субота'];
const dlong=s=>{const d=pd(s);return `${d.getDate()} ${MG[d.getMonth()]}`};
const fmtH=s=>{s=Math.round(s/60);return `${Math.floor(s/60)}:${pad(s%60)}`};
const fmtL=s=>{s=Math.round(s/60);const h=Math.floor(s/60);return h?`${h} год ${pad(s%60)} хв`:`${s} хв`};
const isoW=s=>{const d=pd(s);d.setDate(d.getDate()+3-(d.getDay()+6)%7);const w1=new Date(d.getFullYear(),0,4);return 1+Math.round(((d-w1)/864e5-3+(w1.getDay()+6)%7)/7)};
const P={home:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
week:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',habits:'<path d="M10 6h10M10 12h10M10 18h10"/><path d="M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5 2.5-2.5M3.5 18l1.5 1.5 2.5-2.5"/>',
rewards:'<rect x="3.5" y="8" width="17" height="5" rx="1.5"/><path d="M5.5 13v7h13v-7M12 8v12M12 8c-1.5-4-6-4.5-6-2s4 2 6 2zm0 0c1.5-4 6-4.5 6-2s-4 2-6 2z"/>',
lang:'<path d="M4 5h16v11h-9l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',blog:'<rect x="3" y="7" width="18" height="13" rx="3.5"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8.5 7l1.5-3h4l1.5 3"/>',
health:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.6A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',hobby:'<path d="M12 3a9 9 0 1 0 0 18c1.3 0 2-.8 2-1.8 0-1.4-1.2-1.6-1.2-2.8 0-1 .8-1.6 1.9-1.6H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',
prog:'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',sport:'<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',books:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9 7h6"/>',
cartoons:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 3l4 4 4-4"/>',esoteric:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',star:'<path d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 16.5l-5.1 2.8L8 13.5l-4.3-4 5.8-.7z"/>',
plus:'<path d="M12 5v14M5 12h14"/>',more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
leaf:'<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15"/><path d="M5 19l8-8"/>',chev:'<path d="M6 9l6 6 6-6"/>',l:'<path d="M15 6l-6 6 6 6"/>',r:'<path d="M9 6l6 6-6 6"/>',
play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="3.2"/>',stop:'<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/>',music:'<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
idea:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',drop:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>'};
const svg=(k,c='')=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[k]||P.star}</svg>`;
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const SC=['var(--pri)','var(--acc)','var(--lime)','var(--tan)','var(--red)','var(--cream)'];

/* ---------- стан ---------- */
const KEYS=['day','week','habits','lang','blog','health','sec','rew','set','stk','res','trk'];
const DCATS=[{id:'work',n:'Робота',c:'#386641'},{id:'study',n:'Навчання',c:'#a8c256'},{id:'home',n:'Дім',c:'#c29979'},{id:'health',n:"Здоров'я",c:'#c33149'},{id:'me',n:'Особисте',c:'#e8a0b4'},{id:'content',n:'Контент',c:'#a22522'}];
const CATC=['#386641','#a8c256','#c29979','#c33149','#a22522','#e8a0b4','#f3d9b1','#5b8cc9','#8e6cc2','#e89a3c','#4fa3a5','#6b6b6b'];
const DEF={day:()=>({days:{},focus:{},log:{},routines:[]}),week:()=>({goals:{}}),habits:()=>({list:[],log:{}}),
lang:()=>({words:[],texts:{en:'',he:'',uk:''},cur:'en'}),blog:()=>({plan:{},ideas:[],posts:{}}),
health:()=>({work:{},water:{},meals:{},cycle:{starts:[],len:28,per:5},sym:{},goal:8,sleep:{}}),sec:()=>({list:[]}),rew:()=>({items:[],goal:'',spent:0}),stk:()=>({items:[],hide:false}),trk:()=>({}),res:()=>({kinds:[{id:'book',n:'Книги',e:'📚'},{id:'art',n:'Статті',e:'📰'},{id:'vid',n:'Відео',e:'🎬'},{id:'pod',n:'Подкасти',e:'🎧'}],items:[]}),set:()=>({active:'christmas',custom:[],path:{id:'cat',mode:'fixed'},name:{greet:'Анастасіє',journal:'Анастасії',logo:'anastasiia'}})};
const T0=today(),W0=monday(T0);
const t=(x,slot,o={})=>({id:uid(),t:x,slot,done:false,...o});
const habLog={};for(let i=1;i<14;i++){const d=addD(T0,-i),a=[];if(i%5)a.push('h1');if(i<9||i%3==0)a.push('h2');if(i%2)a.push('h3');habLog[d]=a}
const pastDays={};for(let i=1;i<12;i++){const d=addD(T0,-i);pastDays[d]={energy:3,mood:4,main:'',mainDone:i%3!=0,win:'',rdone:i%4?['r1']:['r1','r2'],tasks:[{...t('Справа дня','d'),done:i%5!=0}]}}
const SEED={
day:{routines:[{id:'r1',sec:'lang',t:'Картки: повторення слів',min:10,tag:'Повторення',since:addD(T0,-30)},{id:'r2',sec:'lang',t:'Іврит: 5 нових слів',min:15,tag:'Лексика',since:addD(T0,-30)}],
 days:{...pastDays,[T0]:{energy:0,mood:0,main:'',mainDone:false,win:'',rdone:['r1'],tasks:[t('Йога 20 хв','m',{done:true}),t('Англійська: email-лист, 5 речень','m',{sec:'lang',tag:'Письмо',min:15}),t("Код-рев'ю",'d',{sec:'prog',min:30}),t('Зняти рілс','d',{sec:'blog',tag:'Зйомка',min:40}),t('Піаніно','e',{sec:'hobby',min:30})]},
 [addD(T0,1)]:{energy:0,mood:0,main:'',mainDone:false,win:'',tasks:[t('Урок івриту','m',{sec:'lang',min:45}),t('Пост у Telegram','e',{sec:'blog'})]}},
 focus:{[T0]:{prog:3000,lang:900},[addD(T0,-1)]:{prog:5400,hobby:1800}},log:{[T0]:[{id:uid(),s:'prog',secs:3000,note:'Ендпоінт звітів'},{id:uid(),s:'lang',secs:900,note:'Картки: повторення слів'}]}},
week:{goals:{[W0]:[{id:uid(),t:'3 тренування',done:false},{id:uid(),t:'Вивчити 50 слів',done:false},{id:uid(),t:'2 пости в Instagram',done:true}]}},
habits:{list:[{id:'h1',name:'Спорт'},{id:'h2',name:'Інстаграм'},{id:'h3',name:'Мови 15 хв'}],log:habLog},
lang:{cur:'en',texts:{en:'Every morning I drink a cup of tea and plan my day. Then I write code and learn new words. In the evening I go for a walk and read a good book.',he:'בבוקר אני שותה קפה. אני לומדת עברית כל יום. בערב אני קוראת ספר טוב.',uk:''},
 words:[]},
blog:{mig:true,plan:{},ideas:[{id:uid(),t:'Мій робочий стіл: до/після',pl:'ig'},{id:uid(),t:'Як я вчу іврит з нуля',pl:'yt'},{id:uid(),t:'Підбірка книг на зиму',pl:'tg'}],
 posts:{[T0]:[{id:uid(),t:'Рілс: ранок програміста',pl:'ig',pub:false}],[addD(T0,1)]:[{id:uid(),t:'Карусель: 5 порад',pl:'ig',pub:false}],[addD(T0,-2)]:[{id:uid(),t:'Рілс про вишивку',pl:'ig',pub:true},{id:uid(),t:'Дайджест тижня',pl:'tg',pub:true}],[addD(T0,4)]:[{id:uid(),t:'Влог тижня',pl:'yt',pub:false}],[addD(T0,-6)]:[{id:uid(),t:'Сторіз-опитування',pl:'ig',pub:true}]}},
health:{work:{[W0]:[{t:'Йога',done:true},{t:'Силове: ноги',done:false},{t:'',done:false},{t:'Біг 5 км',done:false},{t:'',done:false},{t:'Пілатес',done:false},{t:'Прогулянка',done:false}]},
 water:{[T0]:3},meals:{[T0]:[{id:uid(),k:'Сніданок',t:'Вівсянка з ягодами'}]},cycle:{starts:[addD(T0,-9)],len:28,per:5},sym:{},goal:8},
sec:{list:[
 {id:'hobby',name:'Хобі',desc:"Малювання, піаніно, вишивка, в'язання",st:'art',subs:[
  {id:uid(),name:'Малювання',notes:'',items:[{id:uid(),t:'Скетчбук: 10 хвилин щодня',st:1},{id:uid(),t:'Акварель: зимовий пейзаж',st:0}]},
  {id:uid(),name:'Піаніно',notes:'',items:[{id:uid(),t:'Етюд Черні №1',st:1},{id:uid(),t:'Гами до мажор / ля мінор',st:2}]},
  {id:uid(),name:'Вишивка',notes:'',items:[{id:uid(),t:'Рушник з орнаментом',st:0}]},
  {id:uid(),name:"В'язання",notes:'',items:[{id:uid(),t:'Шарф з мериносу',st:1}]}]},
 {id:'prog',name:'Програмування',desc:'Бекенд, фронтенд, дані та пет-проєкти',st:'work',subs:[
  {id:uid(),name:'Java / Spring',notes:'',items:[{id:uid(),t:'Spring Security: OAuth2',st:1},{id:uid(),t:'Testcontainers для інтеграційних тестів',st:0}]},
  {id:uid(),name:'Angular',notes:'',items:[{id:uid(),t:'Перевести форми на signals',st:0}]},
  {id:uid(),name:'Python / Data',notes:'',items:[{id:uid(),t:'Delta Lake: OPTIMIZE і Z-order',st:2}]},
  {id:uid(),name:'Пет-проєкти',notes:'',items:[]}]},
 {id:'sport',name:'Спорт',desc:'Цілі й програми тренувань',st:'work',subs:[
  {id:uid(),name:'Цілі',notes:'',items:[{id:uid(),t:'Підтягнутися 3 рази',st:1},{id:uid(),t:'Пробігти 10 км',st:0}]},
  {id:uid(),name:'Програми',notes:'',items:[{id:uid(),t:'Ранкова розтяжка 15 хв',st:2}]}]},
 {id:'books',name:'Книги',desc:'Що читаю і що хочу прочитати',st:'read',subs:[
  {id:uid(),name:'Художні',notes:'',items:[{id:uid(),t:'Маленький принц — французькою',st:0}]},
  {id:uid(),name:'Розвиток',notes:'',items:[{id:uid(),t:'Atomic Habits',st:1}]}]},
 {id:'cartoons',name:'Мультики',desc:'Список до перегляду',st:'watch',subs:[
  {id:uid(),name:'Повнометражні',notes:'',items:[{id:uid(),t:'Мій сусід Тоторо',st:2},{id:uid(),t:'Вовкохідці',st:0}]},
  {id:uid(),name:'Серіали',notes:'',items:[]}]},
 {id:'esoteric',name:'Езотерика',desc:'Таро, місяць, практики',st:'work',subs:[
  {id:uid(),name:'Таро',notes:'',items:[{id:uid(),t:'Старші аркани: повторити значення',st:1}]},
  {id:uid(),name:'Практики',notes:'',items:[]}]}]},
stk:{items:[],hide:false},
trk:{},
res:{kinds:[{id:'book',n:'Книги',e:'📚'},{id:'art',n:'Статті',e:'📰'},{id:'vid',n:'Відео',e:'🎬'},{id:'pod',n:'Подкасти',e:'🎧'}],items:[]},
set:{active:'christmas',custom:[],name:{greet:'Анастасіє',journal:'Анастасії',logo:'anastasiia'}},
rew:{goal:'w1',spent:0,items:[{id:'w1',kind:'thing',name:'Пряжа меринос на светр',emo:'🧶',price:250,eur:'€60',saved:10,got:false},{id:uid(),kind:'thing',name:'Скетчбук і акварель',emo:'🎨',price:150,eur:'€35',saved:0,got:false},
 {id:uid(),kind:'thing',name:'Нова колода Таро',emo:'🃏',price:200,eur:'€40',saved:0,got:false},{id:uid(),kind:'thing',name:'Ноти для піаніно',emo:'🎹',price:100,eur:'€15',saved:0,got:false},
 {id:uid(),kind:'self',name:'Вечір кіно',emo:'🎬',price:30},{id:uid(),kind:'self',name:'Кава в улюбленому місці',emo:'☕',price:20},{id:uid(),kind:'self',name:'Ранок без будильника',emo:'🌙',price:40}]}
};
const ST={work:['план','в процесі','готово'],art:['ідея','в роботі','готово'],read:['хочу','читаю','прочитано'],watch:['хочу','дивлюсь','переглянуто']};
const S={},fromSeed=new Set(),fromLocal=new Set();
for(const k of KEYS){let v=null;try{v=JSON.parse(localStorage.getItem('kab:'+k))}catch{}
 if(v){S[k]={...DEF[k](),...v};fromLocal.add(k)}else{S[k]={...DEF[k](),...JSON.parse(JSON.stringify(SEED[k]))};fromSeed.add(k)}}
function migrate(){const B=S.blog;if(!B.mig){for(const wk in B.plan)for(const p in B.plan[wk])(B.plan[wk][p]||[]).forEach((x,i)=>{if(x&&x.trim()){const d=addD(wk,i);(B.posts[d]||(B.posts[d]=[])).push({id:uid(),t:x.trim(),pl:p,pub:d<today()})}});B.plan={};B.mig=true}
 if(!S.day.log)S.day.log={};if(!S.day.routines)S.day.routines=[];if(!S.set.cats)S.set.cats=[];if(!S.set.secC)S.set.secC={}}
function migCats(){const cats=S.set.cats||[];let ch=false;const nm=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N} ]/gu,'').trim();
 const fix=o=>{if(!o||!o.cat)return;const c=cats.find(x=>x.id===o.cat);if(c){const s=FSEC().find(x=>x[0]!=='other'&&nm(x[1])===nm(c.n));if(s&&!o.sec)o.sec=s[0];else if(!s&&o.tag!==undefined&&!o.tag)o.tag=c.n;else if(!s&&o.tag===undefined)o.tag=c.n}delete o.cat;ch=true};
 for(const D of Object.values(S.day.days))(D.tasks||[]).forEach(fix);S.day.routines.forEach(fix);
 for(const s of S.sec.list)for(const n of s.subs.flatMap(x=>[x,...(x.kids||[])]))(n.items||[]).forEach(o=>{if(o.cat){delete o.cat;ch=true}});
 if(ch){save('day');save('sec')}}
migrate();

const DB={ready:false,col:null,t:{},busy:{},again:{},sent:{}},dirty=new Set();
function prune(){const lim=addD(today(),-400);for(const o of [S.day.days,S.day.focus,S.day.log])for(const d in o)if(d<lim)delete o[d];
 for(const d in S.day.days){const x=S.day.days[d];if(!x.tasks.length&&!x.main&&!x.win&&!x.energy&&!x.mood&&!(x.rdone||[]).length&&!x.rest)delete S.day.days[d]}}
function save(k){fromSeed.delete(k);if(k==='day')prune();try{localStorage.setItem('kab:'+k,JSON.stringify(S[k]));localStorage.setItem('kab:t:'+k,String(Date.now()))}catch{}
 if(DB.ready){clearTimeout(DB.t[k]);DB.t[k]=setTimeout(()=>push(k),700)}else dirty.add(k)}
async function push(k){if(DB.busy[k]){DB.again[k]=true;return}DB.busy[k]=true;
 try{const t=Date.now();DB.sent[k]=t;await DB.col.doc(k).set({v:JSON.stringify(S[k]),t});try{localStorage.setItem('kab:t:'+k,String(t))}catch{}setSync(1)}catch{setSync(0)}
 DB.busy[k]=false;if(DB.again[k]){DB.again[k]=false;push(k)}}
let SYNC=0;function setSync(ok){SYNC=ok;const e=$('#syncbox');if(e){e.className='sync'+(ok?' ok':'');e.lastChild.textContent=syncText()}}
const syncText=()=>FBH?(FB.user?(SYNC?`Синхронізовано · ${FB.user.email||''}`:'Синхронізую…'):'Збережено лише в цьому браузері'):(SYNC?'Все збережено в хмарі, доступно з будь-якого пристрою':'Збережено в цьому браузері');

/* ---------- Firebase: вхід через Google і синхронізація (для сайту на GitHub Pages) ---------- */
const FBH=!window.claude&&/(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
const FBCFG={apiKey:"AIzaSyAEoVYsMZcf4VR5Byzu9Q9PhVCNIfkwJMs",authDomain:"myday-a8f3f.firebaseapp.com",projectId:"myday-a8f3f",storageBucket:"myday-a8f3f.firebasestorage.app",messagingSenderId:"489744734911",appId:"1:489744734911:web:0f37080e8108f20adf440a"};
const FB={user:null,auth:null,fs:null,unsub:[],pendingRender:false,err:''};
const loadJs=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function initFB(){try{const v='10.14.1',b=`https://www.gstatic.com/firebasejs/${v}/`;await loadJs(b+'firebase-app-compat.js');await Promise.all([loadJs(b+'firebase-auth-compat.js'),loadJs(b+'firebase-firestore-compat.js')]);
  firebase.initializeApp(FBCFG);FB.auth=firebase.auth();FB.fs=firebase.firestore();
  FB.auth.onAuthStateChanged(u=>{FB.user=u;if(u)fbConnect(u);else{fbStop();setSync(0);renderAll()}})}
 catch(e){FB.err='Не вдалося завантажити Firebase';setSync(0)}}
function fbStop(){FB.unsub.forEach(f=>{try{f()}catch{}});FB.unsub=[];DB.ready=false;DB.col=null}
const byKey=(arr,kf)=>{const m=new Map();(arr||[]).forEach(x=>m.set(kf(x),x));return m};
const wKey=w=>w.lang+'|'+norm(w.w);
function bury(ws){const g=S.lang.gone||(S.lang.gone={}),t=Date.now();for(const w of ws)g[wKey(w)]=t}
const buried=(w,g)=>!!(g&&g[wKey(w)])&&!((w.ts||0)>g[wKey(w)]);
function wScore(w){return (w.h||[]).length*100+(w.box||0)*10+(w.nq?2:0)+(w.emo?1:0)}
function mergeData(k,a,b){// a — локальні, b — з хмари; об'єднання без втрат
 try{if(k==='lang'){const m=byKey(b.words,w=>w.lang+'|'+norm(w.w));for(const w of a.words||[]){const key=w.lang+'|'+norm(w.w),o=m.get(key);if(!o||wScore(w)>wScore(o))m.set(key,w)}
   const texts={...(a.texts||{})};for(const l in (b.texts||{}))if(b.texts[l])texts[l]=b.texts[l];const imp={...(a.imp||{})};for(const x in (b.imp||{}))imp[x]=imp[x]||b.imp[x];
   const gone={...(a.gone||{})};for(const x in (b.gone||{}))gone[x]=Math.max(gone[x]||0,b.gone[x]);
   return{...a,...b,gone,words:[...m.values()].filter(w=>!buried(w,gone)),texts,imp}}
  if(k==='habits'){const list=[...byKey([...(b.list||[]),...(a.list||[])],h=>h.id).values()],log={...(b.log||{})};for(const d in (a.log||{}))log[d]=[...new Set([...(log[d]||[]),...a.log[d]])];return{...a,...b,list,log}}
  if(k==='day'){const days={...(b.days||{})};for(const d in (a.days||{})){const x=a.days[d],y=days[d];if(!y){days[d]=x;continue}
    const tm=byKey(y.tasks,t=>t.id);(x.tasks||[]).forEach(t=>{const o=tm.get(t.id);if(!o||(t.done&&!o.done))tm.set(t.id,t)});
    days[d]={...x,...y,main:y.main||x.main,mainDone:y.mainDone||x.mainDone,win:y.win||x.win,energy:y.energy||x.energy,mood:y.mood||x.mood,tasks:[...tm.values()],rdone:[...new Set([...(y.rdone||[]),...(x.rdone||[])])]}}
   const focus={...(b.focus||{})};for(const d in (a.focus||{})){const f={...(focus[d]||{})};for(const s in a.focus[d])f[s]=Math.max(f[s]||0,a.focus[d][s]);focus[d]=f}
   const log={...(b.log||{})};for(const d in (a.log||{}))log[d]=[...byKey([...(log[d]||[]),...a.log[d]],l=>l.id).values()];
   const routines=[...byKey([...(b.routines||[]),...(a.routines||[])],r=>r.id).values()];return{...a,...b,days,focus,log,routines}}}
 catch{}return null}
async function fbConnect(u){fbStop();setSync(0);renderAll();
 try{const col=FB.fs.collection('users').doc(u.uid).collection('data');const prevUid=localStorage.getItem('kab:uid'),mine=!prevUid||prevUid===u.uid;const toPush=[];
  for(const k of KEYS){const s=await col.doc(k).get({source:'server'});const hasLocal=mine&&!fromSeed.has(k)&&localStorage.getItem('kab:'+k)!==null;
   const lt=hasLocal?(+localStorage.getItem('kab:t:'+k)||1):0,rt=s.exists?(s.data().t||0):0;
   if(s.exists){let R;try{R={...DEF[k](),...JSON.parse(s.data().v)}}catch{continue}
    const M=hasLocal?mergeData(k,S[k],R):null;
    if(M){S[k]=M;if(JSON.stringify(M)!==JSON.stringify(R))toPush.push(k)}else if(rt>=lt||!hasLocal){S[k]=R}else{toPush.push(k);continue}
    fromSeed.delete(k);localStorage.setItem('kab:'+k,JSON.stringify(S[k]));localStorage.setItem('kab:t:'+k,String(Math.max(rt,lt)))}
   else if(hasLocal)toPush.push(k)}
  localStorage.setItem('kab:uid',u.uid);DB.col=col;DB.ready=true;migrate();applyTheme();toPush.forEach(push);dirty.clear();
  for(const k of KEYS)FB.unsub.push(col.doc(k).onSnapshot(s=>{if(!s.exists||s.metadata.hasPendingWrites)return;const d=s.data();if(!d||d.t===DB.sent[k]||d.t<=(+localStorage.getItem('kab:t:'+k)||0))return;
   try{S[k]={...DEF[k](),...JSON.parse(d.v)};localStorage.setItem('kab:'+k,JSON.stringify(S[k]));localStorage.setItem('kab:t:'+k,String(d.t));if(k==='set')applyTheme();fbRender()}catch{}}));
  setSync(1);renderAll();toast(toPush.length?'Синхронізовано — дані з цього пристрою додано в хмару':'Синхронізовано')}
 catch(e){FB.err='Немає доступу до бази — перевір правила Firestore';setSync(0);renderAll()}}
function fbRender(){const a=document.activeElement;if(a&&a.matches('input,textarea,select')){FB.pendingRender=true;return}renderAll()}
document.addEventListener('focusout',()=>{if(FB.pendingRender){FB.pendingRender=false;setTimeout(()=>{const a=document.activeElement;if(!a||!a.matches('input,textarea,select'))renderAll();else FB.pendingRender=true},50)}});
async function fbSignIn(){if(!FB.auth)return toast(FB.err||'Firebase ще завантажується…');const p=new firebase.auth.GoogleAuthProvider();
 try{await FB.auth.signInWithPopup(p)}catch(e){if(e&&/popup|cancel|operation-not-supported/.test(e.code||'')){try{await FB.auth.signInWithRedirect(p)}catch{toast('Не вдалося увійти')}}else toast('Не вдалося увійти: '+(e&&e.code||''))}}
const fbCard=()=>FBH?`<div class="card"><div class="ch"><span class="eb"><i>(07)</i> Акаунт і синхронізація</span><span class="sp"></span><small>${FB.user?'дані однакові на всіх пристроях':'зараз дані лише в цьому браузері'}</small></div>
 ${FB.user?`<div class="row">${FB.user.photoURL?`<img src="${esc(FB.user.photoURL)}" alt="" style="width:40px;height:40px;border-radius:50%" referrerpolicy="no-referrer">`:''}<div style="flex:1"><b>${esc(FB.user.displayName||'')}</b><div class="hint" style="margin:0">${esc(FB.user.email||'')} · ${SYNC?'синхронізовано':'синхронізую…'}</div></div><button class="btn gh sm" data-a="fbOut">Вийти</button></div>`
 :`<p style="margin:0 0 12px">Увійди через Google, щоб кабінет був однаковим на комп'ютері й телефоні. Під час першого входу дані з цього пристрою збережуться в хмару.</p><button class="btn" data-a="fbIn">Увійти через Google</button>${FB.err?`<p class="hint" style="color:var(--redt)">${esc(FB.err)}</p>`:''}`}</div>`:'';

async function initDB(){if(!window.claude||!window.claude.use){setSync(0);return}
 const to=setTimeout(()=>setSync(0),10000);
 try{const db=await claude.use('db'),u=await claude.use('user');if(!db||!u){clearTimeout(to);setSync(0);return}
  DB.col=db.collection('data/users/'+await u.id());
  for(const k of KEYS){const s=await DB.col.doc(k).get();const cached=s.metadata&&s.metadata.fromCache;
   if(s.exists){try{S[k]={...DEF[k](),...JSON.parse(s.data().v)};fromSeed.delete(k);dirty.delete(k);localStorage.setItem('kab:'+k,JSON.stringify(S[k]))}catch{}}
   else if(!cached&&fromLocal.has(k))dirty.add(k)}
  migrate();applyTheme();DB.ready=true;clearTimeout(to);for(const k of dirty)push(k);dirty.clear();setSync(1);renderAll()}
 catch{clearTimeout(to);setSync(0)}}

/* ---------- утиліти ---------- */
let toastT;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2400)}
const getDay=d=>{const x=S.day.days[d]||(S.day.days[d]={energy:0,mood:0,main:'',mainDone:false,win:'',tasks:[]});if(!x.rdone)x.rdone=[];return x};
const dayRO=d=>S.day.days[d]||{tasks:[],rdone:[]};
const LC={en:'en-US',he:'he-IL',uk:'uk-UA'},LN={en:'Англійська',he:'Іврит',uk:'Українська'};
function speak(w,lang){try{const s=window.speechSynthesis;if(!s)throw 0;const u=new SpeechSynthesisUtterance(w);u.lang=LC[lang];
 const v=s.getVoices().find(v=>v.lang.replace('_','-').startsWith(LC[lang].slice(0,2)));if(v)u.voice=v;s.cancel();s.speak(u)}catch{toast('Браузер не вміє озвучувати')}}
const FSEC=()=>[['lang','Мови'],['blog','Блог і контент'],['health',"Здоров'я"],...S.sec.list.map(s=>[s.id,s.name]),['other','Інше']];
const secName=id=>(FSEC().find(x=>x[0]===id)||[id,'Інше'])[1];
const icoOf=id=>P[id]?id:'star';
function focusRange(dates){const r={};let tot=0;for(const d of dates){const f=S.day.focus[d]||{};for(const k in f){r[k]=(r[k]||0)+f[k];tot+=f[k]}}return{r,tot}}
const weekDates=w=>[...Array(7)].map((_,i)=>addD(w,i));
const focusWeek=()=>focusRange(weekDates(monday(today())));
function streak(id){let d=today();const L=S.habits.log;if(!(L[d]||[]).includes(id))d=addD(d,-1);let n=0;while((L[d]||[]).includes(id)){n++;d=addD(d,-1)}return n}

/* ---------- повторення і категорії задач ---------- */
const catOf=id=>id&&(S.set.cats||[]).find(c=>c.id===id)||null;
const SECDEF={lang:'#5b8cc9',blog:'#a22522',health:'#c33149',hobby:'#e8a0b4',prog:'#386641',sport:'#e89a3c',books:'#c29979',cartoons:'#8e6cc2',esoteric:'#4fa3a5',other:'#9a8f84'};
function secColor(id){const C=S.set.secC||{};if(C[id])return C[id];if(SECDEF[id])return SECDEF[id];const i=FSEC().findIndex(x=>x[0]===id);return CATC[(i<0?0:i)%CATC.length]}
const secCol=id=>id&&id!=='other'&&FSEC().some(x=>x[0]===id)?{n:secName(id),c:secColor(id)}:null;
const secChip=id=>{const c=secCol(id);return c?`<em class="cc" style="--cc:${c.c}"><i></i>${esc(c.n)}</em>`:''};
const secSt=id=>{const c=secCol(id);return c?` style="--cc:${c.c}"`:''};
const catChip=id=>{const c=catOf(id);return c?`<em class="cc" style="--cc:${c.c}"><i></i>${esc(c.n)}</em>`:''};
const catSt=id=>{const c=catOf(id);return c?` style="--cc:${c.c}"`:''};
const DNF=['понеділок','вівторок','середу','четвер','пʼятницю','суботу','неділю'],NTH={1:'1-й',2:'2-й',3:'3-й',4:'4-й','-1':'останній'};
const dow=d=>(pd(d).getDay()+6)%7;
const mdiff=(a,b)=>{const x=pd(a),y=pd(b);return (y.getFullYear()-x.getFullYear())*12+y.getMonth()-x.getMonth()};
function repHit(r,d){if((r.since||'')>d)return false;const R=r.rep||{k:'day',n:1};if(R.until&&d>R.until)return false;if((r.skip||[]).includes(d))return false;
 const n=Math.max(1,+R.n||1),s=r.since||d,dd=pd(d);
 switch(R.k){case 'day':return diff(s,d)%n===0;
  case 'wd':return dow(d)<5;case 'we':return dow(d)>=5;
  case 'week':{const ds=R.dw&&R.dw.length?R.dw:[dow(s)];return ds.includes(dow(d))&&Math.floor(diff(monday(s),monday(d))/7)%n===0}
  case 'month':{if(mdiff(s,d)%n)return false;const md=R.md&&R.md.length?R.md:[pd(s).getDate()],last=new Date(dd.getFullYear(),dd.getMonth()+1,0).getDate(),day=dd.getDate();
   return md.some(x=>x==='L'?day===last:(+x===day||(+x>last&&day===last)))}
  case 'nth':{if(mdiff(s,d)%n)return false;if(dow(d)!==+R.wd)return false;const day=dd.getDate(),last=new Date(dd.getFullYear(),dd.getMonth()+1,0).getDate();return +R.nth===-1?day+7>last:Math.ceil(day/7)===+R.nth}
  case 'year':{const x=pd(s);return dd.getMonth()===x.getMonth()&&dd.getDate()===x.getDate()&&(dd.getFullYear()-x.getFullYear())%n===0}}
 return true}
function repLabel(r){const R=r.rep||{k:'day',n:1},n=+R.n||1,s=r.since||today();let t;
 switch(R.k){case 'day':t=n===1?'щодня':`кожні ${n} ${pl(n,['день','дні','днів'])}`;break;case 'wd':t='по буднях';break;case 'we':t='по вихідних';break;
  case 'week':{const ds=(R.dw&&R.dw.length?R.dw:[dow(s)]).slice().sort();t=(n===1?'щотижня: ':`кожні ${n} тиж.: `)+ds.map(i=>DN[i].toLowerCase()).join(', ');break}
  case 'month':{const md=R.md&&R.md.length?R.md:[pd(s).getDate()];const nums=md.filter(x=>x!=='L').map(Number).sort((a,b)=>a-b);t=(n===1?'щомісяця ':`кожні ${n} міс. `)+(nums.length?nums.join(', ')+' числа':'')+(md.includes('L')?(nums.length?' і ':'')+'в останній день':'');break}
  case 'nth':t=(n===1?'щомісяця ':`кожні ${n} міс. `)+`в ${NTH[R.nth]} ${DNF[+R.wd]}`;break;
  case 'year':{const x=pd(s);t='щороку '+x.getDate()+' '+MG[x.getMonth()];break}default:t='повторюється'}
 return t+(R.until?` · до ${pd(R.until).toLocaleDateString('uk-UA')}`:'')}
const routinesFor=d=>S.day.routines.filter(r=>repHit(r,d));
function dayStat(d){const D=dayRO(d),R=routinesFor(d),rd=D.rdone||[];const tot=D.tasks.length+R.length,done=D.tasks.filter(x=>x.done).length+R.filter(r=>rd.includes(r.id)).length;return{tot,done,rest:!!D.rest}}
const workOf=d=>{const w=S.health.work[monday(d)];return w&&w[diff(monday(d),d)]||null};
// Публікації дня: записи Блогу + публікації Content Factory (з cfPublications, без копій). Елементи CF мають поле cf.
const postsOf=d=>{const a=S.blog.posts[d]||[],c=window.CF&&CF.postsOn?CF.postsOn(d):[];return c.length?a.concat(c):a};
const MW=w=>!w.src||w.main;
const dueWords=()=>S.lang.words.filter(w=>MW(w)&&(w.next||'')<=today());
/* Нові слова (ще не позначені «знаю») приходять не більше N на день для кожної мови.
   Невивчені лишаються й наступного дня, а нових додається рівно стільки, скільки вивчено: разом завжди N.
   Решта нових чекає (переноситься на завтра). Повторення вже вивчених слів не обмежуємо. */
const perDayOf=L=>Math.max(5,Math.min(50,+((S.lang.daily||{})[L])||20));
const SEEDW=[['apple','en'],['journey','en'],['brave','en'],['morning','en'],['book','en'],['שלום','he'],['ספר','he'],['מים','he'],['בוקר','he'],['обрій','uk'],['звитяга','uk']];
function normNew(){const t0=today(),by={};let ch=false;
 if(!S.lang.seedOut){const ks=new Set(SEEDW.map(([w,l])=>l+'|'+norm(w))),rm=S.lang.words.filter(w=>ks.has(wKey(w)));bury(SEEDW.map(([w,lang])=>({w,lang})));S.lang.words=S.lang.words.filter(w=>!ks.has(wKey(w)));S.lang.seedOut=true;ch=true}
 if(S.lang.gone){const n=S.lang.words.length;S.lang.words=S.lang.words.filter(w=>!buried(w,S.lang.gone));if(S.lang.words.length!==n)ch=true}
 for(const w of S.lang.words){if(!MW(w)||(w.box||0)>0||!w.w||!w.tr)continue;if((w.next||'')<=t0)(by[w.lang]||(by[w.lang]=[])).push(w)}
 for(const L in by){const per=perDayOf(L),a=by[L];if(a.length<=per)continue;
  a.sort((x,y)=>(x.next||'').localeCompare(y.next||'')||((y.h||[]).length?1:0)-((x.h||[]).length?1:0));
  const tm=addD(t0,1);for(const w of a.slice(per)){w.next=tm;ch=true}}
 if(ch)save('lang');return ch}
function earnedDay(d){const D=S.day.days[d];let p=0;if(D)p+=D.tasks.filter(x=>x.done).length+(D.rdone||[]).length+(D.mainDone?2:0);p+=(S.habits.log[d]||[]).length;p+=Math.floor(Object.values(S.day.focus[d]||{}).reduce((a,b)=>a+b,0)/1500);const w=workOf(d);if(w&&w.done&&w.t)p+=2;return p}
function earned(){const ds=new Set([...Object.keys(S.day.days),...Object.keys(S.habits.log),...Object.keys(S.day.focus)]);for(const wk in S.health.work)for(let i=0;i<7;i++)ds.add(addD(wk,i));let p=0;for(const d of ds)p+=earnedDay(d);return p}
const balance=()=>earned()-S.rew.items.filter(i=>i.kind==='thing').reduce((a,i)=>a+(i.saved||0),0)-(S.rew.spent||0);
let DEL=null;const delBtn=(key,act,extra='')=>DEL===key?`<button class="ic sure" data-a="${act}" data-key="${esc(key)}" ${extra}>Видалити?</button>`:`<button class="ic" data-a="${act}" data-key="${esc(key)}" ${extra} aria-label="Видалити">×</button>`;
function taskRow(tk,d,o={}){return `<li class="trow ${tk.done?'done':''} ${secCol(tk.sec)?'hc':''}"${secSt(tk.sec)}><input type="checkbox" data-c="tdone" data-d="${d}" data-id="${tk.id}" ${tk.done?'checked':''} aria-label="Виконано"><div class="tt"><span class="tte" data-a="teOpen" data-k="t" data-d="${d}" data-id="${tk.id}">${esc(tk.t)}</span>${o.sec?secChip(tk.sec):''}${o.date?`<small class="rpl">📅 ${ddm(d)}</small>`:''}${o.date&&tk.mv?`<small title="Скільки разів переносилась">↷ ${tk.mv}</small>`:''}${tk.tag?`<em>${esc(tk.tag)}</em>`:''}${tk.min?`<small>${tk.min} хв</small>`:''}</div>${tk.done?'':`<button class="ic" data-a="tmrw" data-d="${d}" data-id="${tk.id}" title="На наступний день" aria-label="Перенести на наступний день">→</button>`}<button class="ic" data-a="teOpen" data-k="t" data-d="${d}" data-id="${tk.id}" title="Налаштувати: повторення, категорія" aria-label="Налаштувати задачу">${svg('gear')}</button><button class="ic" data-a="tdel" data-d="${d}" data-id="${tk.id}" aria-label="Видалити">×</button></li>`}
function rRow(r,d,o={}){const on=(dayRO(d).rdone||[]).includes(r.id);return `<li class="trow ${on?'done':''} ${secCol(r.sec)?'hc':''}"${secSt(r.sec)}><input type="checkbox" data-c="rdone" data-d="${d}" data-id="${r.id}" ${on?'checked':''} aria-label="Виконано"><div class="tt"><span class="tte" data-a="teOpen" data-k="r" data-d="${d}" data-id="${r.id}">${esc(r.t)}</span>${o.sec?secChip(r.sec):''}${r.tag?`<em>${esc(r.tag)}</em>`:''}<small class="rpl">↻ ${esc(repLabel(r))}</small>${r.min?`<small>${r.min} хв</small>`:''}</div><button class="ic" data-a="teOpen" data-k="r" data-d="${d}" data-id="${r.id}" title="Налаштувати: повторення, категорія" aria-label="Налаштувати повторення">${svg('gear')}</button>${delBtn('r:'+r.id,'delR')}</li>`}
function moveTask(from,id,to){const a=getDay(from),i=a.tasks.findIndex(x=>x.id===id);if(i<0)return;const[tk]=a.tasks.splice(i,1);tk.done=false;if(to>from){tk.mv=(tk.mv||0)+1;if(!tk.od)tk.od=from}getDay(to).tasks.push(tk);if(tk.iid){const it=itemByIid(tk.iid);if(it&&it.due===from){it.due=to;save('sec')}}}
function parseMin(v){const m=v.match(/\s(\d{1,3})\s?(хв|хвилин\S*|m|min)\.?$/i);return m?[v.slice(0,m.index).trim(),+m[1]]:[v,0]}
const hdrOf=(id,def)=>{const H=(S.set.hdr||{})[id]||{};return{t:(H.t||'').trim()||def,s:(H.s||'').trim()||def}};
function hero(eb,title,sub,stats,scr){return `<section class="hero"><div><span class="eb">${eb}</span>${scr?`<span class="scr">${scr}</span>`:''}<h1>${title}</h1><p>${sub}</p></div><div class="stats">${stats.map(s=>`<div class="stat"><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div></section>`}

/* ---------- таймер і музика ---------- */
const TM={sec:'prog',mins:25,run:false,acc:0,start:0,note:''};
const el=()=>TM.acc+(TM.run?(Date.now()-TM.start)/1000:0);
function tstr(){const e=el();const s=TM.mins?Math.max(0,TM.mins*60-e):e;return `${pad(Math.floor(s/60))}:${pad(Math.floor(s%60))}`}
function logFocus(secs,sec=TM.sec,note=TM.note,d=today()){secs=Math.round(secs);if(secs<30)return 0;const f=S.day.focus[d]||(S.day.focus[d]={});f[sec]=(f[sec]||0)+secs;(S.day.log[d]||(S.day.log[d]=[])).push({id:uid(),s:sec,secs,note});save('day');return secs}
function stopTimer(done){const e=el();TM.run=false;TM.acc=0;const s=logFocus(e);if(s)toast(`Записано в журнал і в фокус: ${Math.round(s/60)} хв`);TM.note='';
 if(done){try{const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.frequency.value=660;g.gain.setValueAtTime(.15,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+1.2);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+1.2)}catch{}}render()}
const DL=2*Math.PI*92;
function dialUpd(){const d=document.getElementById('tdisp');if(!d)return;d.textContent=tstr();const e=el(),p=TM.mins?Math.min(1,e/(TM.mins*60)):(e%3600)/3600;
 const a=document.getElementById('darc'),k=document.getElementById('dknob'),st=document.getElementById('tst');if(a)a.style.strokeDashoffset=DL*(1-p);
 if(k){const ang=p*2*Math.PI-Math.PI/2;k.setAttribute('cx',110+92*Math.cos(ang));k.setAttribute('cy',110+92*Math.sin(ang))}
 if(st)st.textContent=TM.run?'фокус':e>0?'пауза':'готова до старту'}
setInterval(()=>{dialUpd();if(TM.run&&TM.mins&&el()>=TM.mins*60)stopTimer(true)},500);
let MUSIC=null;function music(){try{if(MUSIC){MUSIC.close();MUSIC=null;return}const c=new AudioContext(),n=c.sampleRate*4,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=l*3.2}
 const s=c.createBufferSource();s.buffer=b;s.loop=true;const g=c.createGain();g.gain.value=.35;s.connect(g).connect(c.destination);s.start();MUSIC=c}catch{toast('Звук недоступний у цьому браузері')}}

/* ---------- ГОЛОВНА ---------- */
let PD=today(),START_OPEN=false,OPEN=new Set(['lang']),MYV='list',FT='w',WT='d',MAN=false,SE=null,PW=monday(today());
const CAT=s=>`<svg class="kit" viewBox="0 0 84 66" aria-hidden="true"><path d="M16 58c-8 0-11-6-7-10 3-3 7-1 6-6" fill="none" style="stroke:var(--tan)" stroke-width="5" stroke-linecap="round"/><ellipse cx="40" cy="46" rx="25" ry="17" style="fill:var(--tan)"/><ellipse cx="45" cy="51" rx="12" ry="9" style="fill:var(--cream)"/><circle cx="57" cy="28" r="15" style="fill:var(--tan)"/><path d="M45 20l2-13 9 9zM60 16l10-8 1 13z" style="fill:var(--tan)"/><path d="M47 17l1.4-6 4 4zM63 13.5l5-3.6.4 5.6z" style="fill:var(--cream)"/>${s?'<path d="M50 28q2.5 2.5 5 0M60 28q2.5 2.5 5 0" style="stroke:var(--pri)" stroke-width="1.8" fill="none" stroke-linecap="round"/>':'<circle cx="52" cy="27" r="2.4" style="fill:var(--pri)"/><circle cx="62" cy="27" r="2.4" style="fill:var(--pri)"/>'}<path d="M55.5 32.5h3l-1.5 2z" style="fill:var(--acc)"/><path d="M48 33h-6M48 35l-5 2M66 33h6M66 35l5 2" style="stroke:var(--red)" stroke-width=".9"/></svg>`;
const YARN='<svg class="yarn" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" style="fill:var(--acc)"/><path d="M8 13q12 6 24 0M6 20q14 8 28 0M8 27q12 6 24 0M14 7q-4 13 2 27M25 6q6 14 0 28" style="stroke:var(--red)" stroke-width="1.6" fill="none"/><path d="M33 28q6 5 2 11" style="stroke:var(--acc)" stroke-width="2" fill="none"/></svg>';

/* ---------- шлях дня: хто йде до цілі ---------- */
const f=v=>`style="fill:var(--${v})"`,sk=(v,w=2)=>`style="fill:none;stroke:var(--${v});stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"`;
const WH='style="fill:#fff;stroke:var(--line);stroke-width:1.5"';
const zz=s=>s?`<text x="4" y="14" font-size="12" font-weight="800" ${f('mut')}>z z</text>`:'';
const eyes=(a,b,y,s)=>s?`<path d="M${a-2} ${y}h4M${b-2} ${y}h4" ${sk('ink',1.6)}/>`:`<circle cx="${a}" cy="${y}" r="1.9" ${f('ink')}/><circle cx="${b}" cy="${y}" r="1.9" ${f('ink')}/>`;
const T=(s,body)=>`<svg class="kit" viewBox="0 0 84 66" aria-hidden="true">${body}${zz(s)}</svg>`;
const G=body=>`<svg class="yarn" viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
const PATHS=[
{id:'cat',name:'Котик і клубочок',t:s=>CAT(s),g:YARN,m:['котик ще спить… відміть першу задачу','котик прокинувся і йде до клубочка','вже близько — ще трохи!','клубочок у котика — день закрито']},
{id:'ginger',name:'Пряничний чоловічок і будиночок',t:s=>T(s,`<path d="M22 36H58" ${sk('tan',10)}/><path d="M40 42L31 60M40 42L49 60" ${sk('tan',10)}/><ellipse cx="40" cy="40" rx="10" ry="12" ${f('tan')}/><circle cx="40" cy="17" r="11" ${f('tan')}/><path d="M24 33v6M56 33v6M28 57l6 2M52 57l-6 2" ${sk('cream',1.8)}/><circle cx="40" cy="36" r="2.2" ${f('acc')}/><circle cx="40" cy="44" r="2.2" ${f('acc')}/>${eyes(36,44,15,s)}<path d="M36 21q4 3 8 0" ${sk('cream',1.8)}/>`),
 g:G(`<rect x="31" y="8" width="5" height="10" ${f('tan')}/><rect x="8" y="22" width="32" height="24" rx="2" ${f('tan')}/><path d="M3 24L24 6l21 18z" ${f('red')}/><path d="M5 24q3 3 6 0t6 0 6 0 6 0 6 0 6 0 6 0" ${sk('cream',2)}/><rect x="19" y="32" width="10" height="14" rx="5" ${f('acc')}/><rect x="11" y="27" width="6" height="6" rx="1" ${f('cream')}/><rect x="31" y="27" width="6" height="6" rx="1" ${f('cream')}/><circle cx="17" cy="17" r="1.7" ${f('lime')}/><circle cx="24" cy="12" r="1.7" ${f('cream')}/><circle cx="31" cy="18" r="1.7" ${f('lime')}/>`),
 m:['чоловічок ще в печі… відміть першу задачу','чоловічок вибрався з печі й біжить додому','вже видно пряничний дах — ще трохи!','чоловічок удома — день закрито']},
{id:'snow',name:'Сніговик і ялинка',t:s=>T(s,`<circle cx="40" cy="51" r="13" ${WH}/><circle cx="40" cy="31" r="10" ${WH}/><circle cx="40" cy="15" r="8" ${WH}/><rect x="30" y="7" width="20" height="3" rx="1.5" ${f('pri')}/><rect x="33" y="0" width="14" height="8" rx="1.5" ${f('pri')}/><path d="M32 23h16M46 23l3 7" ${sk('acc',4)}/><path d="M40 16l8 2-8 2z" ${f('red')}/>${eyes(37,43,13,s)}<circle cx="40" cy="31" r="1.6" ${f('tan')}/><circle cx="40" cy="36" r="1.6" ${f('tan')}/><path d="M30 30l-10-6M50 30l10-6" ${sk('tan',2)}/>`),
 g:G(`<rect x="21" y="38" width="6" height="9" ${f('tan')}/><path d="M24 5L11 21h6L8 31h8L6 40h36l-10-9h8l-9-10h6z" ${f('pri')}/><path d="M24 1l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z" ${f('acc')}/><circle cx="18" cy="27" r="1.8" ${f('red')}/><circle cx="30" cy="35" r="1.8" ${f('cream')}/><circle cx="28" cy="18" r="1.8" ${f('cream')}/><circle cx="16" cy="36" r="1.8" ${f('lime')}/>`),
 m:['сніговик ще дрімає… відміть першу задачу','сніговик котиться до ялинки','ялинка вже поруч — ще трохи!','сніговик біля ялинки — день закрито']},
{id:'bee',name:'Бджілка і квітка',t:s=>T(s,`<ellipse cx="34" cy="22" rx="8" ry="11" style="fill:#fff;opacity:.85;stroke:var(--line)"/><ellipse cx="44" cy="22" rx="8" ry="11" style="fill:#fff;opacity:.85;stroke:var(--line)"/><path d="M22 38h-6" ${sk('tan',3)}/><ellipse cx="40" cy="38" rx="17" ry="11" ${f('cream')}/><path d="M33 29v18M41 28v20M49 29v18" ${sk('tan',4)}/><circle cx="58" cy="36" r="8" ${f('tan')}/>${eyes(57,62,34,s)}<path d="M58 28l3-7M62 29l5-6" ${sk('tan',1.6)}/>`),
 g:G(`<path d="M24 46V24" ${sk('pri',3)}/><path d="M24 38q-10-2-12-10 10 0 12 10z" ${f('lime')}/>${[0,72,144,216,288].map(a=>`<circle cx="${24+8*Math.cos(a*Math.PI/180)}" cy="${16+8*Math.sin(a*Math.PI/180)}" r="6.5" ${f('acc')}/>`).join('')}<circle cx="24" cy="16" r="5" ${f('cream')}/>`),
 m:['бджілка ще спить у вулику…','бджілка летить до квітки','квітка вже пахне — ще трохи!','бджілка на квітці — день закрито']},
{id:'snail',name:'Равлик і полуниця',t:s=>T(s,`<rect x="16" y="54" width="54" height="9" rx="4.5" ${f('cream')}/><path d="M62 56V44" ${sk('cream',7)}/><path d="M61 42l-3-9M64 42l5-8" ${sk('cream',2.5)}/>${s?'':`<circle cx="58" cy="32" r="2.4" ${f('ink')}/><circle cx="69" cy="33" r="2.4" ${f('ink')}/>`}<circle cx="38" cy="42" r="15" ${f('tan')}/><path d="M38 42m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-10 0a8.5 8.5 0 1 1 17 0" ${sk('cream',2.2)}/>`),
 g:G(`<path d="M24 45C10 37 7 23 13 17c4-4 18-4 22 0 6 6 3 20-11 28z" ${f('acc')}/><path d="M14 15l5 2 5-5 5 5 5-2-3 6H17z" ${f('pri')}/>${[[18,24],[28,23],[23,31],[17,33],[30,32],[24,39]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1" ry="1.6" ${f('cream')}/>`).join('')}`),
 m:['равлик сховався в мушлю…','равлик повзе до полуниці','полуниця зовсім поруч!','равлик дістався полуниці — день закрито']},
{id:'rocket',name:'Ракета і місяць',t:s=>T(s,`<path d="M16 34l-12-6 4 6-4 6z" ${f('red')}/><path d="M16 34l-6-3 2 3-2 3z" ${f('lime')}/><path d="M24 26l-9-9h11l9 10zM24 42l-9 9h11l9-10z" ${f('acc')}/><path d="M16 34c10-13 36-13 54 0-18 13-44 13-54 0z" ${f('cream')}/><circle cx="52" cy="34" r="6" ${f('pri')}/><circle cx="52" cy="34" r="6" ${sk('tan',2)}/>${s?`<path d="M49 34h6" ${sk('cream',1.6)}/>`:`<circle cx="50" cy="32" r="1.6" style="fill:#fff"/>`}`),
 g:G(`<path d="M28 5a19 19 0 1 0 14 32A16 16 0 0 1 28 5z" ${f('cream')}/><path d="M28 5a19 19 0 1 0 14 32A16 16 0 0 1 28 5z" ${sk('tan',1.5)}/><circle cx="17" cy="28" r="2.6" ${f('tan')}/><circle cx="24" cy="37" r="1.8" ${f('tan')}/><circle cx="14" cy="18" r="1.5" ${f('tan')}/><path d="M40 8l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM44 22l.8 1.6 1.6.8-1.6.8-.8 1.6-.8-1.6-1.6-.8 1.6-.8z" ${f('acc')}/>`),
 m:['ракета на старті… відміть першу задачу','ракета летить до місяця','місяць уже близько!','посадка на місяці — день закрито']},
{id:'boat',name:'Кораблик і маяк',t:s=>T(s,`<path d="M40 48V8" ${sk('tan',2.5)}/><path d="M40 8l9 3-9 3z" ${f('acc')}/><path d="M43 12l20 32H43z" ${WH}/><path d="M37 18L21 44h16z" ${f('cream')}/><path d="M12 48h58l-9 12H21z" ${f('red')}/><circle cx="30" cy="53" r="2" ${f('cream')}/><circle cx="40" cy="53" r="2" ${f('cream')}/><circle cx="50" cy="53" r="2" ${f('cream')}/><path d="M6 64q5-4 10 0t10 0 10 0 10 0 10 0 10 0 10 0" ${sk('lime',2)}/>`),
 g:G(`<path d="M17 46l3-29h8l3 29z" ${WH}/><path d="M18.4 37h11.2l.6 6H17.8zM19.4 25h9.2l.5 5H18.9z" ${f('acc')}/><rect x="18" y="10" width="12" height="7" rx="1" ${f('pri')}/><rect x="21" y="11.5" width="6" height="4" ${f('lime')}/><path d="M16 10l8-6 8 6z" ${f('red')}/><path d="M32 13l10-4M32 14h11M32 15l10 4" ${sk('lime',1.6)}/>`),
 m:['кораблик ще в гавані…','кораблик пливе до маяка','маяк уже світить — ще трохи!','кораблик біля маяка — день закрито']},
{id:'hedgehog',name:'Їжачок і яблуко',t:s=>T(s,`<path d="M15 52L17 39l5 6 2-13 5 9 3-13 5 11 4-12 4 11 4-9 3 11 5-7 1 14z" ${f('tanink')}/><ellipse cx="38" cy="52" rx="23" ry="11" ${f('tan')}/><path d="M55 42q16 5 15 12-6 4-15 2z" ${f('cream')}/><circle cx="70" cy="52" r="2.6" ${f('ink')}/>${s?`<path d="M60 46h4" ${sk('ink',1.6)}/>`:`<circle cx="62" cy="46" r="1.9" ${f('ink')}/>`}<ellipse cx="28" cy="62" rx="5" ry="2.6" ${f('tanink')}/><ellipse cx="48" cy="62" rx="5" ry="2.6" ${f('tanink')}/>`),
 g:G(`<path d="M24 15c-6-4-17-2-17 10 0 10 8 21 17 19 9 2 17-9 17-19 0-12-11-14-17-10z" ${f('acc')}/><path d="M24 15q0-6 3-9" ${sk('tan',2.4)}/><path d="M26 10q6-7 11-3-5 7-11 3z" ${f('lime')}/><path d="M13 23q1-5 5-6" ${sk('cream',2)}/>`),
 m:['їжачок згорнувся клубком…','їжачок тупотить до яблука','яблуко вже поруч!','їжачок знайшов яблуко — день закрито']},
{id:'bird',name:'Пташка і гніздо',t:s=>T(s,`<path d="M36 55l-2 8M45 55l2 8" ${sk('tanink',2)}/><path d="M25 38l-13-7 4 10-4 9 13-6z" ${f('red')}/><circle cx="41" cy="40" r="17" ${f('acc')}/><ellipse cx="45" cy="46" rx="10" ry="8" ${f('cream')}/><path d="M28 39q9-11 18 0-9 8-18 0z" ${f('red')}/><path d="M57 36l9 3-9 3z" ${f('tan')}/>${s?`<path d="M49 34h4" ${sk('ink',1.6)}/>`:`<circle cx="51" cy="34" r="2" ${f('ink')}/>`}`),
 g:G(`<ellipse cx="16" cy="27" rx="5" ry="6" ${f('cream')}/><ellipse cx="24" cy="25" rx="5" ry="6" ${f('cream')}/><ellipse cx="32" cy="27" rx="5" ry="6" ${f('cream')}/><path d="M3 28h42q-2 16-21 16T3 28z" ${f('tan')}/><path d="M7 33q8 4 16 0t16 0M10 38q7 3 14 0t14 0" ${sk('tanink',1.4)}/>`),
 m:['пташка ще спить…','пташка летить до гнізда','гніздо вже видно!','пташка вдома — день закрито']},
{id:'bear',name:'Ведмедик і мед',t:s=>T(s,`<rect x="20" y="52" width="9" height="12" rx="4.5" ${f('tan')}/><rect x="42" y="52" width="9" height="12" rx="4.5" ${f('tan')}/><ellipse cx="36" cy="47" rx="21" ry="14" ${f('tan')}/><circle cx="50" cy="22" r="5" ${f('tan')}/><circle cx="66" cy="21" r="5" ${f('tan')}/><circle cx="50" cy="22" r="2.3" ${f('cream')}/><circle cx="66" cy="21" r="2.3" ${f('cream')}/><circle cx="58" cy="32" r="12" ${f('tan')}/><ellipse cx="65" cy="37" rx="6.5" ry="4.8" ${f('cream')}/><ellipse cx="69" cy="35" rx="2.5" ry="1.9" ${f('ink')}/>${eyes(55,62,29,s)}`),
 g:G(`<rect x="10" y="16" width="28" height="29" rx="8" ${f('tan')}/><rect x="14" y="25" width="20" height="11" rx="3" ${f('cream')}/><text x="24" y="33" text-anchor="middle" font-size="7" font-weight="800" ${f('tanink')}>мед</text><rect x="9" y="10" width="30" height="8" rx="3" ${f('red')}/><path d="M14 18v4a2 2 0 0 0 4 0v-4M27 18v6a2 2 0 0 0 4 0v-6" ${f('tan')}/>`),
 m:['ведмедик ще в барлозі…','ведмедик іде до меду','мед уже пахне — ще трохи!','ведмедик з медом — день закрито']}];
const dayNo=()=>Math.floor(pd(today())/864e5);
function curPath(){const P=S.set.path||{id:'cat',mode:'fixed'};return P.mode==='daily'?PATHS[dayNo()%PATHS.length]:(PATHS.find(x=>x.id===P.id)||PATHS[0])}
const pathMsg=(p,st,pct)=>p.m[!st.done?0:pct<50?1:pct<100?2:3];

function pHome(){const d=today(),D=getDay(d),h=new Date().getHours(),now=new Date(),R=routinesFor(d);
 const g=h<5?'Доброї ночі':h<12?'Доброго ранку':h<18?'Доброго дня':h<23?'Доброго вечора':'Доброї ночі';
 const st=dayStat(d),pct=st.tot?Math.round(st.done/st.tot*100):0,wo=workOf(d),posts=postsOf(d),due=dueWords().length,wa=S.health.water[d]||0;
 const sumTxt=`Сьогодні ${WD[now.getDay()]}, ${dlong(d)}: у плані ${st.tot} ${pl(st.tot,['задача','задачі','задач'])}, ${posts.length} ${pl(posts.length,['публікація','публікації','публікацій'])}${wo&&wo.t?`, тренування «${esc(wo.t)}»`:', день без тренування'}. На повторення ${pl(due,['чекає','чекають','чекають'])} ${due} ${pl(due,['слово','слова','слів'])}.`;
 const PT=curPath(),catMsg=pathMsg(PT,st,pct);
 const goal=S.rew.items.find(i=>i.id===S.rew.goal&&!i.got);
 const fw=focusWeek(),fd=focusRange([d]);
 const startDone=D.energy&&D.mood&&D.main&&!START_OPEN;
 const rate=(k,lo,hi)=>`<div><span class="eb3" style="margin-top:0;display:block">${k==='energy'?'Енергія':'Настрій'}</span><div class="rate">${[1,2,3,4,5].map(n=>`<button data-a="rate" data-k="${k}" data-n="${n}" class="${D[k]==n?'on':''}">${n}</button>`).join('')}</div><p class="hint">${lo} → ${hi}</p></div>`;
 const langT=[...R.filter(r=>r.sec==='lang'),...D.tasks.filter(x=>x.sec==='lang')],langD=R.filter(r=>r.sec==='lang'&&D.rdone.includes(r.id)).length+D.tasks.filter(x=>x.sec==='lang'&&x.done).length,langN=langT.find(x=>!(x.done||D.rdone.includes(x.id)));
 const und=D.tasks.filter(x=>!x.done);
 // (02) головне
 const mains=[{k:'main',ico:'star',on:D.mainDone,b:D.main,s:'головне на сьогодні',ok:!!D.main},{k:'wo',ico:'sport',on:wo&&wo.done,b:wo&&wo.t,s:'тренування',ok:!!(wo&&wo.t)},{k:'post',ico:'blog',on:posts[0]&&posts[0].pub,b:posts[0]&&posts[0].t,s:posts[0]?PL[posts[0].pl][0]:'публікація',ok:!!posts[0]}];
 const mOk=mains.filter(m=>m.ok),mDone=mOk.filter(m=>m.on).length;
 const nextT=(D.main&&!D.mainDone)?{t:D.main,s:(D.tasks.find(x=>x.t===D.main)||{}).sec}:(und[0]?{t:und[0].t,s:und[0].sec}:null);
 const fsec=FSEC(),cur=FT==='w'?fw:fd,dates=FT==='w'?weekDates(monday(d)):[d];
 const logs=dates.flatMap(x=>(S.day.log[x]||[]).map(l=>({...l,d:x}))).reverse();
 const W=S.lang.words.filter(MW),wd=WT==='d'?(W.length?W[Math.floor(pd(d)/864e5)%W.length]:null):(()=>{const n=W.filter(w=>!w.box);return n.length?n[Math.floor(pd(d)/864e5)%n.length]:null})();
 return `<section class="jr"><div class="top"><span class="eb"><i>(${pd(d).getDate()})</i> Журнал ${esc(S.set.name.journal)}</span><span class="eb" style="color:var(--mut)">${WD[now.getDay()]}</span></div>
 <div class="scr">hello, beautiful</div><h1>${g}${S.set.name.greet?', '+esc(S.set.name.greet):''}</h1><p>${sumTxt}</p>
 <div class="jchips"><button class="jc" data-a="toSum">🌙 ${h>=20?'підсумок дня':'підсумок дня з 20:00'}</button><button class="jc" data-a="prevDay">📅 минулий день</button><button class="jc" data-a="waterPlus">💧 ${wa}/${S.health.goal} +</button>${FBH&&!FB.user?`<button class="jc" data-a="fbIn">☁️ увійти, щоб синхронізувати</button>`:''}</div></section>
 ${fromSeed.size===KEYS.length?'<p class="hint" style="margin:-8px 6px 0">Тут приклади для старту — редагуй або видаляй, усе збережеться.</p>':''}
 <div class="card"><div class="row"><i style="font-family:var(--serif);font-size:19px">${catMsg}</i><span class="sp"></span><button class="pill" data-a="pathNext" title="Інший шлях дня">↻ інший</button><span class="cnt">${st.done}/${st.tot} · ${pct}%</span></div>
  <div class="cat">${PT.t(!st.done).replace('class="kit"',`class="kit" style="left:calc((100% - 126px) * ${pct/100})"`)}${PT.g}</div>
  <div class="gm"><span class="pts"><i></i>${balance()} ${pl(balance(),['бал','бали','балів'])} <span>· сьогодні +${earnedDay(d)}</span></span>${goal?`<a class="wish" href="#rewards"><span>${esc(goal.emo)} ${esc(goal.name)}</span><b>${goal.saved}/${goal.price}</b></a>`:''}<a class="lnk" href="#rewards">магазин нагород →</a></div></div>
 <div class="card"><div class="ch"><span class="eb"><i>(01)</i> Старт дня</span><span class="sp"></span><small>${startDone?'':'відповідай, і картка сховається'}</small></div>
  ${startDone?`<div class="row"><span class="cnt">енергія ${D.energy}</span><span class="cnt">настрій ${D.mood}</span><span style="flex:1;font-weight:700">Головне: ${esc(D.main)}</span><button class="pill" data-a="startOpen">змінити</button></div>`:
  `<div class="sd">${rate('energy','без сил','повна сил')}${rate('mood','сумно','чудово')}</div>
  ${D.energy&&D.energy<=2?'<p class="hint">Енергії мало — лиши головну справу й легкий план, решту перенеси.</p>':''}
  <span class="eb3" style="display:block">Головне на сьогодні</span>
  <input class="in" data-i="main" data-enter="startClose" value="${esc(D.main)}" placeholder="Одна головна річ сьогодні, наприклад «зняти рілс»">
  ${und.length?`<div class="row" style="margin-top:10px"><small style="color:var(--mut)">або з задач:</small>${und.slice(0,4).map(x=>`<button class="pill" data-a="setMain" data-id="${x.id}">${esc(x.t.length>34?x.t.slice(0,34)+'…':x.t)}</button>`).join('')}</div>`:''}`}
  <div class="tiles"><a class="tile" href="#lang" style="text-decoration:none"><span class="ib">${svg('lang')}</span><div><b>Мови ${langD}/${langT.length}</b><span>${esc(langN?langN.t:'все зроблено')}</span></div></a>
  <a class="tile" href="#health" style="text-decoration:none"><span class="ib">${svg('sport')}</span><div><b>${esc(wo&&wo.t||'Відпочинок')}</b><span>${wo&&wo.t?'тренування сьогодні':'без тренування'}</span></div></a>
  <a class="tile" href="#blog" style="text-decoration:none"><span class="ib">${svg('blog')}</span><div><b>${posts.length} ${pl(posts.length,['публікація','публікації','публікацій'])}</b><span>${esc(posts[0]?posts[0].t:'нічого не заплановано')}</span></div></a></div></div>
 <div class="card"><div class="ch"><span class="eb"><i>(02)</i> Сьогодні головне</span><span class="sp"></span><span class="cnt">${mDone}/${mOk.length}</span></div>
  <div class="tiles" style="margin-top:0">${mains.map(m=>m.ok?`<button class="tile ${m.on?'done':''}" data-a="mtog" data-k="${m.k}"><span class="ib">${svg(m.ico)}</span><div><b>${esc(m.b)}</b><span>${m.s}${m.on?' · готово':''}</span></div></button>`:`<button class="tile add" data-a="madd" data-k="${m.k}"><span class="ib">${svg('plus')}</span><div><b>Додати</b><span>${m.s}</span></div></button>`).join('')}</div>
  ${nextT?`<button class="btn go" data-a="startTask" data-t="${esc(nextT.t)}" data-s="${esc(nextT.s||'other')}">${svg('play')}<span>Почати: ${esc(nextT.t)}</span></button>`:''}</div>
 ${pubWeek('03','Публікації на цьому тижні')}
 <div class="g2"><div>
  <div class="card timer" id="timer"><div class="th"><div><h2>Таймер фокусу</h2><p class="tsub">Сьогодні: <b>${fmtL(fd.tot)}</b> · за тиждень: <b>${fmtL(fw.tot)}</b></p></div>
   <select class="tsel" data-c="fsec" aria-label="Розділ">${fsec.map(([k,n])=>`<option value="${k}" ${TM.sec===k?'selected':''}>${esc(n)}</option>`).join('')}</select></div>
   <div class="dial"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="92" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="3"/>${[...Array(12)].map((_,i)=>{const a=i/12*2*Math.PI;return `<circle cx="${110+70*Math.cos(a)}" cy="${110+70*Math.sin(a)}" r="1.6" fill="rgba(255,255,255,.45)"/>`}).join('')}<circle cx="110" cy="110" r="60" fill="rgba(10,30,15,.28)"/><circle id="darc" cx="110" cy="110" r="92" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="${DL}" stroke-dashoffset="${DL}" transform="rotate(-90 110 110)"/><circle id="dknob" cx="110" cy="18" r="8" fill="#fff"/></svg>
   <div class="dc"><b id="tdisp">${tstr()}</b><span id="tst">готова до старту</span></div></div>
   ${TM.note?`<p class="tsub" style="text-align:center;margin:-2px 0 8px">${esc(TM.note)}</p>`:''}
   <div class="tpre">${[15,25,50,0].map(m=>`<button class="${TM.mins===m?'on':''}" data-a="fpre" data-n="${m}" ${TM.run?'disabled':''}>${m?m+' хв':'∞'}</button>`).join('')}</div>
   <div class="tctl"><button class="tb" data-a="tstop" ${el()>0?'':'disabled'} aria-label="Стоп і записати">${svg('stop')}</button><button class="tb" data-a="tgo" aria-label="${TM.run?'Пауза':'Старт'}">${svg(TM.run?'pause':'play')}</button><button class="tb ${MUSIC?'on':''}" data-a="music" aria-label="Фоновий шум">${svg('music')}</button><span class="sp"></span><button class="tdark" data-a="man">${svg('plus')} Вручну</button></div>
   <div class="tfoot"><span>${MUSIC?'Грає шум дощу':'Музика вимкнена'}</span><a href="https://www.youtube.com/results?search_query=lofi+focus+music" target="_blank" rel="noopener">YouTube ↗</a></div>
   ${MAN?`<div class="man"><div class="row"><input class="in" id="man-m" type="number" min="1" max="600" placeholder="хвилин" style="flex:0 0 110px"><input class="in" id="man-n" placeholder="Що робила (необов'язково)"></div><div class="row"><button class="tdark" data-a="manSave">Записати в ${esc(secName(TM.sec))}</button><button class="pill" data-a="man">Скасувати</button></div></div>`:''}</div>
  <div class="card"><span class="eb">Час у фокусі · ${FT==='w'?'цей тиждень':'сьогодні'}</span><div class="big" style="margin-top:10px">${fmtL(cur.tot)}</div>
   <div class="stk">${Object.entries(cur.r).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<i style="width:${v/cur.tot*100}%;background:${secCol(k)}"></i>`).join('')}</div>
   <div class="leg">${Object.entries(cur.r).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<span><i style="background:${secColor(k)}"></i>${esc(secName(k))} <b>${Math.round(v/cur.tot*100)}%</b></span>`).join('')||'<span>Ще нічого — запусти таймер</span>'}</div>
   <div class="row"><div class="seg"><button class="${FT==='d'?'on':''}" data-a="ft" data-n="d">Сьогодні</button><button class="${FT==='w'?'on':''}" data-a="ft" data-n="w">Тиждень</button></div><span class="sp"></span><button class="pill" data-a="man">${svg('plus')} Додати час</button></div>
   <div style="margin-top:10px">${logs.slice(0,6).map(l=>`<div class="ses"><i style="background:${secColor(l.s)}"></i><span>${esc(l.note||secName(l.s))}</span>${SE===l.id?`<input class="in" id="se-in" type="number" min="0" value="${Math.round(l.secs/60)}" aria-label="Хвилин"><button class="pill" data-a="sesSave" data-id="${l.id}" data-d="${l.d}">ок</button>`:`<b>${Math.round(l.secs/60)} хв</b><button class="ic" data-a="sesEdit" data-id="${l.id}" aria-label="Змінити">✎</button>`}</div>`).join('')}</div></div>
  <div class="card"><div class="ch"><span class="eb"><i>(04)</i> Слово дня</span><span class="sp"></span><div class="seg"><button class="${WT==='d'?'on':''}" data-a="wt" data-n="d">Зі словника</button><button class="${WT==='n'?'on':''}" data-a="wt" data-n="n">Нове</button></div></div>
   ${wd?`<div class="wod"><div class="emo">${esc(wd.emo||'✨')}</div><div style="flex:1"><b dir="auto">${esc(ww(wd))}</b><span>${esc(wd.tr)} · ${LN[wd.lang]}</span></div><button class="spk" data-a="say" data-w="${esc(ww(wd))}" data-l="${wd.lang}" aria-label="Озвучити">${SPK}</button></div>`:'<p class="empty">Додай слова у словник</p>'}
   <p class="hint"><a href="#lang" style="font-weight:700;color:var(--prit)">Відкрити словник →</a> · на повторення ${due}</p></div>
 </div><div>${planCard()}</div></div>
 <div class="g2b"><div class="card"><div class="ch"><span class="eb"><i>(05)</i> Звички</span><span class="sp"></span><a class="pill" href="#habits" style="text-decoration:none">трекер</a></div>${S.habits.list.map(x=>{const on=(S.habits.log[d]||[]).includes(x.id),s=streak(x.id);return `<div class="hab"><span>${esc(x.name)}</span><small>${s} ${dni(s)} поспіль</small><button class="sw ${on?'on':''}" data-a="hab" data-id="${x.id}" data-d="${d}" aria-label="${esc(x.name)}"></button></div>`}).join('')||'<p class="empty">Додай звички у трекері</p>'}</div>
 <div class="card ${h>=20?'eve':''}" id="sum"><div class="ch"><span class="eb"><i>(06)</i> Підсумок дня</span><span class="sp"></span><small>${h>=20?'час підбити підсумки':'відкриється о 20:00, але можна й раніше'}</small></div>
  <div class="g3" style="gap:18px"><div><span class="eb3" style="display:block;margin-top:0">Що вийшло</span><textarea data-i="win" placeholder="Три речі, якими я задоволена сьогодні…">${esc(D.win)}</textarea>
  ${st.done||D.mainDone?`<p class="hint">Виконано: ${[D.mainDone?D.main:'',...R.filter(r=>D.rdone.includes(r.id)).map(r=>r.t),...D.tasks.filter(x=>x.done).map(x=>x.t)].filter(Boolean).map(esc).join(' · ')}</p>`:''}</div>
  <div><span class="eb3" style="display:block;margin-top:0">Що перенести</span><ul class="list">${und.map(x=>taskRow(x,d)).join('')||'<li class="empty">Все зроблено 🎉</li>'}</ul>
  ${und.length?`<button class="btn gh sm" style="margin-top:10px" data-a="carryAll">Перенести все на завтра</button>`:''}</div></div></div></div>`}

function planCard(){const d=PD,D=dayRO(d),R=routinesFor(d),st=dayStat(d),t0=today(),wo=workOf(d);
 const secIds=[...new Set([...R.filter(r=>r.sec).map(r=>r.sec),...D.tasks.filter(x=>x.sec).map(x=>x.sec)])];
 const mine=D.tasks.filter(x=>!x.sec),mineR=R.filter(r=>!r.sec);
 const grp=id=>{const rs=R.filter(r=>r.sec===id),ts=D.tasks.filter(x=>x.sec===id),rd=D.rdone||[],tot=rs.length+ts.length,dn=rs.filter(r=>rd.includes(r.id)).length+ts.filter(x=>x.done).length,op=OPEN.has(id);
  return `<div class="grp ${op?'open':''}"><button class="gh" data-a="grp" data-s="${id}"><span class="ib2">${svg(icoOf(id))}</span><b>${esc(secName(id))}</b><small>${dn} з ${tot}</small><div class="bar"><i style="width:${tot?dn/tot*100:0}%"></i></div>${svg('chev','chev')}</button>
  ${op?`<div class="gb">${rs.length?`<p class="eb3">Повторювані</p><ul class="list">${rs.map(r=>rRow(r,d)).join('')}</ul>`:''}${ts.length?`<p class="eb3">За розкладом</p><ul class="list">${ts.map(x=>taskRow(x,d)).join('')}</ul>`:''}
  <div class="addrow"><input class="in" id="ga-${id}" data-enter="addSecTask" data-s="${id}" placeholder="+ задача (напр. «Граматика 15 хв»)"><button class="pill" data-a="addRoutine" data-s="${id}">+ щодня</button></div></div>`:''}</div>`};
 const slot=(k,n)=>{const ls=mine.filter(x=>(x.slot||'d')===k),lr=mineR.filter(r=>(r.slot||'d')===k);return ls.length+lr.length?`<p class="eb3">${n}</p><ul class="list">${lr.map(r=>rRow(r,d)).join('')}${ls.map(x=>taskRow(x,d)).join('')}</ul>`:''};
 const lab=d===t0?'Сьогодні':d===addD(t0,-1)?'Вчора':d===addD(t0,1)?'Завтра':dlong(d);
 return `<div class="card" id="plan"><div class="ph"><span class="ib2">${svg('list')}</span><span class="eb">План на ${lab.toLowerCase()}</span><span class="sp"></span><label class="ib2 btnl" title="Обрати дату">${svg('week')}<input type="date" data-c="pdate" value="${d}" aria-label="Дата плану"></label><button class="pill ${D.rest?'on':''}" data-a="rest">${svg('leaf')} відпочинок</button></div>
 <div class="pd"><span class="cnt">${st.done}/${st.tot}</span><div class="seg">${[[-1,'Вчора'],[0,'Сьогодні'],[1,'Завтра']].map(([n,l])=>`<button class="${d===addD(t0,n)?'on':''}" data-a="pdn" data-n="${n}">${l}</button>`).join('')}</div><span class="dchip">${pd(d).toLocaleDateString('uk-UA')}</span></div>
 ${D.rest?'<div class="rest">🌿 День відпочинку — задачі не горять, серії не зламаються.</div>':''}
 ${secIds.length?`<p class="eb3">З розділів</p>${secIds.map(grp).join('')}`:''}
 ${wo&&wo.t?`<div class="wrow"><input type="checkbox" data-c="wodone2" data-d="${d}" ${wo.done?'checked':''} aria-label="Тренування виконано"><span class="ib2" style="width:30px;height:30px">${svg('sport')}</span><div class="tt"><span style="${wo.done?'text-decoration:line-through;color:var(--mut)':''}">${esc(wo.t)}</span><small>тренування</small></div></div>`:''}
 <div class="row" style="margin-top:6px"><p class="eb3">Мої задачі</p><span class="sp"></span><div class="seg"><button class="${MYV==='list'?'on':''}" data-a="myv" data-n="list">Список</button><button class="${MYV==='time'?'on':''}" data-a="myv" data-n="time">За часом</button></div></div>
 ${MYV==='list'?`<ul class="list">${mineR.map(r=>rRow(r,d)).join('')}${mine.map(x=>taskRow(x,d)).join('')||(mineR.length?'':'<li class="empty">Особистих задач немає</li>')}</ul>`:(slot('m','Ранок')+slot('d','День')+slot('e','Вечір')||'<p class="empty">Особистих задач немає</p>')}
 <div class="addrow"><input class="in" id="in-task" data-enter="addTask" placeholder="Нова задача, напр. «Пошта 15 хв»"><select id="in-sec" aria-label="Розділ"><option value="">Мої задачі</option>${FSEC().filter(x=>x[0]!=='other').map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('')}</select><select id="in-slot" aria-label="Час"><option value="m">ранок</option><option value="d" selected>день</option><option value="e">вечір</option></select><button class="btn sm" data-a="go" data-t="in-task">Додати</button></div></div>`}

const PL={ig:['Instagram','var(--acc)','var(--onacc)'],yt:['YouTube','var(--red)','var(--onred)'],tg:['Telegram','var(--pri)','var(--onpri)'],
 tt:['TikTok','#111111','#fff'],fb:['Facebook','#1877F2','#fff'],pi:['Pinterest','#E60023','#fff'],ot:['Інше','#6b6b6b','#fff']};
const PLB=['ig','yt','tg'];   // майданчики самого Блогу; решта — лише з публікацій Content Factory
function pubWeek(n,title){const ds=weekDates(PW),t0=today(),all=ds.flatMap(postsOf),cols=[...PLB,...Object.keys(PL).filter(k=>!PLB.includes(k)&&all.some(p=>p.pl===k))];
 return `<div class="card"><div class="ch"><span class="eb"><i>(${n})</i> ${title}</span><small>${dlong(PW)} — ${dlong(addD(PW,6))} · вийшло ${all.filter(p=>p.pub).length} з ${all.length}</small><span class="sp"></span><button class="rb" data-a="pw" data-n="-1" aria-label="Попередній тиждень">${svg('l')}</button><button class="rb" data-a="pw" data-n="1" aria-label="Наступний тиждень">${svg('r')}</button></div>
 <div class="scroll"><table class="pw"><thead><tr><th></th>${cols.map(k=>{const[nm,c]=PL[k];return `<th><i style="background:${c}"></i>${nm}</th>`}).join('')}</tr></thead><tbody>
 ${ds.map((d,i)=>`<tr class="${d===t0?'td':''}"><th>${DN[i]} ${pd(d).getDate()}</th>${cols.map(p=>`<td>${postsOf(d).filter(x=>x.pl===p).map(x=>`<button class="pc ${x.pub?'pub':''} ${x.cf?'cfp':''}" data-a="ptog" data-d="${d}" data-id="${x.id}" title="Позначити як опубліковане">${x.pub?'✓ ':''}${esc(x.t)}</button>`).join('')}<button class="addc" data-a="qaPost" data-d="${d}" data-p="${p}" aria-label="Додати публікацію">+</button></td>`).join('')}</tr>`).join('')}
 </tbody></table></div></div>`}

/* ---------- правий календар ---------- */
let CM=today().slice(0,7),CD=today();
const MYC='#9a8f84';
function doneSecs(d){const D=S.day.days[d],out=new Map();const add=(sec)=>{const c=secCol(sec);const k=c?sec:'-';if(!out.has(k))out.set(k,c?c.c:MYC)};
 if(D){for(const x of D.tasks||[])if(x.done)add(x.sec);const rd=D.rdone||[];for(const r of S.day.routines)if(rd.includes(r.id))add(r.sec)}
 if(postsOf(d).some(p=>p.pub))add('blog');const w=workOf(d);if(w&&w.t&&w.done)add('health');return out}
function rail(){const[y,m]=CM.split('-').map(Number),t0=today(),first=new Date(y,m-1,1),off=(first.getDay()+6)%7,start=addD(dk(first),-off);
 const n=Math.ceil((off+new Date(y,m,0).getDate())/7)*7,cells=[...Array(n)].map((_,i)=>addD(start,i));
 const closed=cells.filter(d=>d.startsWith(CM)&&d<=t0&&(s=>s.tot&&s.done===s.tot)(dayStat(d))).length;
 const cell=d=>{const s=dayStat(d),p=postsOf(d),w=workOf(d);let c='';if(d===t0)c='today';else if(dayRO(d).rest)c='rest';else if(s.tot&&s.done===s.tot&&d<=t0)c='full';else if(s.done)c='part';else if(p.length)c='pub';
  return `<button class="cdd ${c} ${d.startsWith(CM)?'':'out'} ${d===CD?'sel':''}" data-a="cday" data-d="${d}" style="--p:${s.tot?Math.round(s.done/s.tot*100):0}" aria-label="${dlong(d)}"><span class="n"><span>${pd(d).getDate()}</span></span><span class="dots">${(m=>[...m.values()].slice(0,5).map(c=>`<i style="background:${c}"></i>`).join('')+(m.size>5?'<i class="more"></i>':''))(doneSecs(d))}</span></button>`};
 const D=dayRO(CD),wo=workOf(CD),cd=pd(CD);
 const items=[...postsOf(CD).map(p=>`<div class="ai ${p.pub?'done':''}"><span class="ib2">${svg('blog')}</span><div><b>«${esc(p.t)}»</b><span>${PL[p.pl][0]} · ${p.pub?'вийшло':'заплановано'}</span></div></div>`),
  ...(wo&&wo.t?[`<div class="ai ${wo.done?'done':''}"><span class="ib2">${svg('sport')}</span><div><b>${esc(wo.t)}</b><span>тренування</span></div></div>`]:[]),
  ...routinesFor(CD).map(r=>`<div class="ai ${(D.rdone||[]).includes(r.id)?'done':''} ${secCol(r.sec)?'hc':''}"${secSt(r.sec)}><span class="ib2">${svg(icoOf(r.sec||'list'))}</span><div><b>${esc(r.t)}</b><span>${r.sec?esc(secName(r.sec)):'мої задачі'} · ↻ ${esc(repLabel(r))}</span></div></div>`),
  ...D.tasks.map(x=>`<div class="ai ${x.done?'done':''} ${secCol(x.sec)?'hc':''}"${secSt(x.sec)}><span class="ib2">${svg(icoOf(x.sec||'list'))}</span><div><b>${esc(x.t)}</b><span>${x.sec?esc(secName(x.sec)):'мої задачі'}${x.min?` · ${x.min} хв`:''}</span></div></div>`)];
 return `<div class="card cal"><h2><button class="rb" data-a="cm" data-n="-1" aria-label="Попередній місяць">${svg('l')}</button><span class="mon">${MN[m-1].charAt(0).toUpperCase()+MN[m-1].slice(1)} ${y}</span><button class="rb" data-a="cm" data-n="1" aria-label="Наступний місяць">${svg('r')}</button></h2>
 <small style="color:var(--mut)"><b style="color:var(--ink)">${closed}</b> ${dni(closed)} закрито в ${MG[m-1].replace(/я$/,'і').replace('травні','травні')}</small>
 <div class="cgrid">${DN.map(x=>`<span class="h">${x}</span>`).join('')}<span></span>${[...Array(n/7)].map((_,r)=>cells.slice(r*7,r*7+7).map(cell).join('')+`<span class="wn">W${isoW(cells[r*7])}</span>`).join('')}</div>
 <div class="cleg">${(()=>{const m=new Map();for(const d of cells)if(d.startsWith(CM))for(const[k,c]of doneSecs(d))if(!m.has(k))m.set(k,c);return m.size?[...m].map(([k,c])=>`<span><i style="background:${c}"></i>${k==='-'?'мої задачі':esc(secName(k))}</span>`).join(''):'<span>крапки — розділи, де щось виконано</span>'})()}<span><i style="background:var(--lime);border-radius:50%"></i>усе закрито</span><span><i style="background:conic-gradient(var(--lime) 50%,var(--soft2) 0)"></i>частково</span></div></div>
 <div class="card ag"><h3>${cd.getDate()} ${MG[cd.getMonth()]} <span>${WD[cd.getDay()]}</span></h3><div class="row" style="margin:10px 0 4px"><button class="pill" data-a="creset">↺ сьогодні</button><button class="pill" data-a="cweek">Тиждень</button><button class="pill" data-a="cplan">План дня</button></div>
 ${items.join('')||'<p class="empty">На цей день нічого немає</p>'}</div>`}



/* ---------- шлях персонажа в розділі ---------- */
const TRS=[['wake','Ранок, ще нічого не зроблено','🐶','щасливий, щойно прокинувся'],['go','В дорозі — частину зроблено','🐕','іде до цілі'],['sad','Вечір, а справи не зроблені','🥺','сумний'],['done','Усе зроблено вдень','😊','усміхнений на фініші'],['rest','Усе зроблено ввечері','😴','щасливо лежить пузиком догори'],['goal','Фініш (необовʼязково)','🦴','що чекає в кінці шляху']];
let TRE=null,TRB='';
const trkOf=id=>S.trk[id]||null;
function trkState(id,tot,dn){const T=trkOf(id)||{},ev=+(T.ev||18),h=new Date().getHours(),evn=h>=ev;
 if(tot&&dn>=tot)return evn?'rest':'done';if(evn&&(tot>dn))return 'sad';if(dn>0)return 'go';return 'wake'}
const trkImg=(T,k)=>{const s=(T&&T.img||{})[k];return s?`<img src="${s}" alt="" draggable="false">`:`<span class="te">${(TRS.find(x=>x[0]===k)||[])[2]||'🐾'}</span>`};
function trkView(id,tot,dn){const T=trkOf(id);if(!T||!T.on)return '';const st=trkState(id,tot,dn),p=tot?dn/tot:0,msg={wake:'Прокинулись! Попереду '+tot+' '+pl(tot,['справа','справи','справ']),go:`В дорозі: ${dn} з ${tot}`,sad:tot?`Вечір… лишилось ${tot-dn}`:'',done:'Усе зроблено! 🎉',rest:'День закрито — можна відпочивати'}[st];
 return `<div class="trk ${st}"><div class="trkl">${[...Array(Math.max(tot,1)+1)].map((_,i)=>`<i class="${tot&&i<=dn?'on':''}" style="left:${tot?i/tot*100:0}%"></i>`).join('')}<b style="width:${p*100}%"></b></div>
 <div class="trkc" style="--p:${p}">${trkImg(T,st)}</div><div class="trkg">${trkImg(T,'goal')}</div></div>
 <div class="trkm"><span>${esc(msg||'')}</span><span class="sp"></span><button class="ic" data-a="trkEdit" data-s="${id}" title="Налаштувати шлях" aria-label="Налаштувати шлях">${svg('gear')}</button></div>`}
function trkEditor(id){const T=trkOf(id)||{img:{}},img=T.img||{};
 return `<div class="trke"><div class="row"><b>Шлях персонажа</b><span class="sp"></span><label class="hint" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" data-c="trkOn" data-s="${id}" ${T.on?'checked':''}> показувати</label></div>
 <p class="hint" style="margin:4px 0 10px">Додай фото для кожного стану — кабінет виріже персонажа, як стікер. Без фото буде емодзі.</p>
 <div class="trkslots">${TRS.map(([k,n,e,d])=>`<div class="trks"><div class="trkp">${trkImg(T,k)}</div><div><b>${n}</b><small>${d}</small><div class="row" style="margin-top:6px;gap:6px"><label class="pill" style="cursor:pointer">🖼️ Фото<input type="file" accept="image/*" data-c="trkFile" data-s="${id}" data-k="${k}" style="display:none"></label>${img[k]?`<button class="pill" data-a="trkDel" data-s="${id}" data-k="${k}">Прибрати</button>`:''}</div></div></div>`).join('')}</div>
 <div class="row" style="margin-top:10px"><label class="hint" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" data-c="trkCut" ${TRCUT?'checked':''}> вирізати персонажа з фото</label><label class="hint" style="margin:0;display:flex;gap:6px;align-items:center">Вечір з<select data-c="trkEv" data-s="${id}">${[15,16,17,18,19,20,21,22].map(h=>`<option value="${h}" ${(+(T.ev||18))===h?'selected':''}>${h}:00</option>`).join('')}</select></label><span class="sp"></span><button class="btn sm" data-a="trkEdit" data-s="${id}">Готово</button></div>
 ${TRB?`<p class="hint" style="font-weight:700">${esc(TRB)}</p>`:''}</div>`}
let TRCUT=true;
async function trkMake(id,k,file){TRB=TRCUT?'Вирізаю персонажа… першого разу завантажується модель (~40 МБ)':'Готую фото…';render();let url;
 try{let blob=file;if(TRCUT){const m=await import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm');blob=await m.removeBackground(file)}url=await stkFinish(blob,TRCUT)}
 catch(e){try{url=await stkFinish(file,false);TRB='Вирізати не вдалось — фото додано як є'}catch{TRB='Не вдалося прочитати фото';render();return}}
 const T=S.trk[id]||(S.trk[id]={on:true,img:{}});T.img=T.img||{};T.img[k]=url;T.on=true;if(!/не вдал/i.test(TRB))TRB='';save('trk');render()}
/* ---------- «Сьогодні» в кожному розділі ---------- */
function secToday(id,extra=''){const t0=today(),D=dayRO(t0),R=routinesFor(t0).filter(r=>r.sec===id),T=D.tasks.filter(x=>x.sec===id),rd=D.rdone||[];
 const tot=R.length+T.length,dn=R.filter(r=>rd.includes(r.id)).length+T.filter(x=>x.done).length;
 const ov=Object.entries(S.day.days).filter(([d])=>d<t0).reduce((n,[d,X])=>n+X.tasks.filter(x=>x.sec===id&&!x.done).length,0);
 const fut=Object.entries(S.day.days).filter(([d])=>d>t0).reduce((n,[d,X])=>n+X.tasks.filter(x=>x.sec===id&&!x.done).length,0);
 return `<div class="card stoday"${secSt(id)}><div class="ch"><span class="eb"><i class="ndot"></i> Сьогодні · ${esc(secName(id))}</span><span class="cnt">${dn}/${tot}</span><span class="sp"></span>${ov?`<button class="pill warn" data-a="secOver" data-s="${id}">Прострочені (${ov}) → сьогодні</button>`:''}${fut?`<button class="pill" data-a="secFut" data-s="${id}">Наперед: ${fut}</button>`:''}</div>
 ${TRE===id?trkEditor(id):trkView(id,tot,dn)}${!trkOf(id)||!trkOf(id).on?(TRE===id?'':`<button class="pill trkadd" data-a="trkEdit" data-s="${id}">🐾 Шлях з персонажем</button>`):''}
 ${extra}${tot?`<ul class="list">${R.map(r=>rRow(r,t0)).join('')}${T.map(x=>taskRow(x,t0)).join('')}</ul>`:(extra?'':'<p class="empty" style="margin:6px 0">На сьогодні тут нічого. Додай справу нижче або постав дату чи повторення пункту через ⚙.</p>')}
 <div class="addrow"><input class="in" id="st-${id}" data-enter="secTodayAdd" data-s="${id}" placeholder="+ справа на сьогодні, напр. «${id==='lang'?'Граматика':id==='health'?'Прогулянка':'Справа'} 20 хв»"><button class="btn sm" data-a="go" data-t="st-${id}">Додати</button></div></div>`}
/* ---------- ТИЖДЕНЬ ---------- */
/* ---------- усі завдання ---------- */
let WV='week',AT='over',AC='*',AS='*',AQ='',ALIM=150;
const ddm=d=>{const x=pd(d),o={day:'numeric',month:'short'};if(x.getFullYear()!==new Date().getFullYear())o.year='numeric';return x.toLocaleDateString('uk-UA',o)};
function allTasks(){const t0=today(),out=[];for(const[d,D]of Object.entries(S.day.days))for(const tk of D.tasks||[])out.push({d,tk});return out}
function nextHit(r,from){let d=from;for(let i=0;i<800;i++){if(repHit(r,d))return d;d=addD(d,1)}return null}
function pAll(){const t0=today(),A_=allTasks(),q=AQ.trim().toLowerCase();
 const okF=(cat,sec,t)=>(AS==='*'||(AS==='-'?!secCol(sec):sec===AS))&&(!q||String(t).toLowerCase().includes(q));
 const T=A_.filter(x=>okF(x.tk.cat,x.tk.sec,x.tk.t));
 const R=S.day.routines.filter(r=>okF(r.cat,r.sec,r.t));
 const items=S.sec.list.flatMap(s=>nodesOf(s).flatMap(sb=>sb.items.map(i=>({s,sb,i})))).filter(x=>x.i.st!==2&&!x.i.rid&&!x.i.rt&&!x.i.due&&okF(x.i.cat,x.s.id,x.i.t));
 const rdn=id=>Object.values(S.day.days).filter(D=>(D.rdone||[]).includes(id)).length;
 const G={over:T.filter(x=>!x.tk.done&&x.d<t0).sort((a,b)=>a.d<b.d?-1:1),
  today:T.filter(x=>x.d===t0),
  future:T.filter(x=>!x.tk.done&&x.d>t0).sort((a,b)=>a.d<b.d?-1:1),
  moved:T.filter(x=>!x.tk.done&&x.tk.mv).sort((a,b)=>(b.tk.mv-a.tk.mv)||(a.d<b.d?-1:1)),
  nodate:items,
  rep:R.filter(r=>!(r.rep&&r.rep.until&&r.rep.until<t0)),
  repEnd:R.filter(r=>r.rep&&r.rep.until&&r.rep.until<t0),
  done:T.filter(x=>x.tk.done).sort((a,b)=>a.d<b.d?1:-1)};
 const todayR=routinesFor(t0).filter(r=>okF(r.cat,r.sec,r.t));
 // публікації (Блог + Content Factory): невиконані від найдавніших, включно з простроченими
 const PUBS=[...new Set([...Object.keys(S.blog.posts),...(window.CF&&CF.pubDates?CF.pubDates():[])])].sort().flatMap(d=>postsOf(d).filter(p=>!p.pub&&(AS==='*'||AS==='blog')&&(!q||String(p.t).toLowerCase().includes(q))).map(p=>({d,p})));
 const tabs=[['over','Прострочені',G.over.length],['today','Сьогодні',G.today.length+todayR.length],['future','Майбутні',G.future.length],['moved','Відкладені',G.moved.length],['nodate','Без дати',G.nodate.length],['rep','Повторювані',G.rep.length],['done','Виконані',G.done.length],['repEnd','Завершені повтори',G.repEnd.length],['pubs','Публікації',PUBS.length]].filter(x=>x[0]!=='repEnd'||x[2]);
 if(!tabs.some(x=>x[0]===AT))AT='over';
 const lim=a=>a.slice(0,ALIM),more=a=>a.length>ALIM?`<button class="btn gh sm" style="margin-top:10px" data-a="allMore">Показати ще (${a.length-ALIM})</button>`:'';
 const tl=a=>`<ul class="list">${lim(a).map(x=>taskRow(x.tk,x.d,{sec:1,date:1})).join('')}</ul>${more(a)}`;
 const rRowAll=r=>{const nx=nextHit(r,t0),dn=rdn(r.id);return `<li class="trow ${secCol(r.sec)?'hc':''}"${secSt(r.sec)}><span class="ib2" style="width:30px;height:30px;flex:none">${svg(icoOf(r.sec||'list'))}</span><div class="tt"><span class="tte" data-a="teOpen" data-k="r" data-d="${nx||t0}" data-id="${r.id}">${esc(r.t)}</span>${secChip(r.sec)}<small class="rpl">↻ ${esc(repLabel(r))}</small>${r.min?`<small>${r.min} хв</small>`:''}<small>${nx?'наступне: '+(nx===t0?'сьогодні':ddm(nx)):'більше не буде'} · виконано ${dn} ${pl(dn,['раз','рази','разів'])} · з ${ddm(r.since||t0)}</small></div><button class="ic" data-a="teOpen" data-k="r" data-d="${nx||t0}" data-id="${r.id}" aria-label="Налаштувати">${svg('gear')}</button>${delBtn('r:'+r.id,'delR')}</li>`};
 let body='';
 if(AT==='today')body=`<ul class="list">${todayR.map(r=>rRow(r,t0,{sec:1})).join('')}${G.today.map(x=>taskRow(x.tk,x.d,{sec:1})).join('')}</ul>`;
 else if(AT==='pubs')body=PUBS.length?`<ul class="list">${lim(PUBS).map(({d,p})=>`<li class="trow ${d<t0?'late':''}"><input type="checkbox" data-c="pubTog" data-d="${d}" data-id="${p.id}" aria-label="Опубліковано"><div class="tt"><span>${esc(p.t)}</span><em>${PL[p.pl][0]}</em><small>${d===t0?'сьогодні':ddm(d)}${p.tm?' о '+fmtT(p.tm):''}${p.acc?' · '+esc(p.acc):''}${d<t0?' · прострочено':''}</small></div>${p.cf?`<button class="ic" data-a="cfPub" data-id="${p.cf}" aria-label="Відкрити в Content Factory">🎬</button>`:''}</li>`).join('')}</ul>${more(PUBS)}`:'<p class="empty">Немає запланованих публікацій</p>';
 else if(AT==='rep'||AT==='repEnd')body=`<ul class="list">${G[AT].map(rRowAll).join('')}</ul>`;
 else if(AT==='nodate')body=`<p class="hint" style="margin-top:0">Пункти з розділів без дати й повторення, які ще не готові. ⚙ — запланувати, ＋ — у план на сьогодні.</p><ul class="list">${lim(G.nodate).map(({s,i})=>`<li class="trow hc"${secSt(s.id)}><span class="ib2" style="width:30px;height:30px;flex:none">${svg(icoOf(s.id))}</span><div class="tt"><span class="tte" data-a="teOpenS" data-s="${s.id}" data-id="${i.id}">${esc(i.t)}</span>${secChip(s.id)}<small>${(ST[s.st]||ST.work)[i.st]}</small></div><button class="ic" data-a="planIt" data-s="${s.id}" data-id="${i.id}" data-t="${esc(i.t)}" aria-label="В план на сьогодні">＋</button><button class="ic" data-a="teOpenS" data-s="${s.id}" data-id="${i.id}" aria-label="Налаштувати">${svg('gear')}</button></li>`).join('')}</ul>${more(G.nodate)}`;
 else if(AT==='done'){let last='',h='';for(const x of lim(G.done)){const m=x.d.slice(0,7);if(m!==last){h+=`${last?'</ul>':''}<p class="eb3">${MN[+m.slice(5)-1]} ${m.slice(0,4)}</p><ul class="list">`;last=m}h+=taskRow(x.tk,x.d,{sec:1,date:1})}body=h+(last?'</ul>':'')+more(G.done)}
 else body=(AT==='over'&&G.over.length?`<div class="row" style="margin-bottom:8px"><button class="btn acc sm" data-a="allOver">Усі прострочені (${G.over.length}) → сьогодні</button></div>`:'')+tl(G[AT]);
 const empty={over:'Прострочених немає 🎉',today:'На сьогодні нічого',future:'Майбутніх задач немає',moved:'Нічого не відкладалось',nodate:'Усі пункти розділів заплановані',rep:'Повторюваних задач ще немає',done:'Ще нічого не виконано',repEnd:''}[AT];
 const cats=S.set.cats||[];
 return `<div class="card"><div class="alltabs">${tabs.map(([k,n,c])=>`<button class="${AT===k?'on':''} ${k==='over'&&c?'warn':''}" data-a="allTab" data-k="${k}">${n}<span>${c}</span></button>`).join('')}</div>
 <div class="allf"><input class="in" data-i="allQ" value="${esc(AQ)}" placeholder="Пошук у задачах"></div>
 <div class="tecat allc"><button class="${AS==='*'?'on':''}" data-a="allSec" data-k="*">усі розділи</button><button class="${AS==='-'?'on':''}" data-a="allSec" data-k="-">мої задачі</button>${FSEC().filter(x=>x[0]!=='other').map(([k,n])=>`<button class="${AS===k?'on':''}" data-a="allSec" data-k="${k}" style="--cc:${secColor(k)}"><i></i>${esc(n)}</button>`).join('')}</div>
 <div class="allb">${/<li/.test(body)?body:`<p class="empty">${empty}</p>`}</div></div>`}

let WK=monday(today());
function pWeek(){const goals=S.week.goals[WK]||[],t0=today();let all=0,dn=0;const dates=weekDates(WK);
 dates.forEach(d=>{const s=dayStat(d);all+=s.tot;dn+=s.done});
 const lab=`${dlong(WK)} — ${dlong(addD(WK,6))}`;
 const over=WK===monday(t0)?dates.filter(d=>d<t0).reduce((n,d)=>n+dayRO(d).tasks.filter(x=>!x.done).length,0):0;
 const vt=`<div class="wvt"><div class="seg"><button class="${WV==='week'?'on':''}" data-a="wv" data-k="week">Тиждень</button><button class="${WV==='all'?'on':''}" data-a="wv" data-k="all">Усі завдання</button></div></div>`;
 if(WV==='all'){const T=allTasks(),ov=T.filter(x=>!x.tk.done&&x.d<t0).length;return hero('<i>(01)</i> Тиждень і завдання','Усі завдання','Усе, що було, є і буде — по категоріях',[[T.filter(x=>x.tk.done).length,'виконано'],[ov,'прострочено'],[S.day.routines.length,'повторюваних']])+vt+pAll()}
 return hero('<i>(01)</i> Тиждень і завдання','Тиждень',lab,[[`${goals.filter(g=>g.done).length}/${goals.length}`,'цілей тижня'],[`${dn}/${all}`,'завдань виконано'],[all?Math.round(dn/all*100)+'%':'—','прогрес']])
 +vt+`<div class="wkbar"><b>${WK===monday(t0)?'Цей тиждень':lab}</b><button class="btn gh sm" data-a="wk" data-n="-1">‹ Попередній</button><button class="btn gh sm" data-a="wk" data-n="0">Сьогодні</button><button class="btn gh sm" data-a="wk" data-n="1">Наступний ›</button></div>
 <div class="g3"><div class="card"><div class="ch"><span class="eb">Цілі тижня</span></div><ul class="list">${goals.map(g=>`<li class="trow ${g.done?'done':''}"><input type="checkbox" data-c="gdone" data-id="${g.id}" ${g.done?'checked':''} aria-label="Ціль виконана"><div class="tt"><span>${esc(g.t)}</span></div><button class="ic" data-a="gdel" data-id="${g.id}" aria-label="Видалити">×</button></li>`).join('')||'<li class="empty">Додай 2–3 цілі на тиждень</li>'}</ul>
 <div class="addrow"><input class="in" id="in-goal" data-enter="addGoal" placeholder="Нова ціль"><button class="btn sm" data-a="go" data-t="in-goal">Додати</button></div></div>
 <div class="card"><div class="ch"><span class="eb">Перенесення</span></div><p class="hint" style="margin-top:0">Невиконане не губиться: перенеси його далі одним натиском.</p><div class="row" style="margin-top:12px">${over?`<button class="btn acc" data-a="overdue">Прострочене (${over}) → сьогодні</button>`:''}<button class="btn gh" data-a="carryWeek">Невиконане → наступний тиждень</button></div></div></div>
 <div class="days">${dates.map((d,i)=>{const ts=dayRO(d).tasks,s=dayStat(d);return `<div class="day ${d===t0?'now':''}"><h3>${DN[i]}, ${pd(d).getDate()}<small>${s.done}/${s.tot}</small></h3><ul class="list">${routinesFor(d).map(r=>rRow(r,d,{sec:1})).join('')}${ts.map(x=>taskRow(x,d,{sec:1})).join('')}</ul><input class="in" data-enter="addWTask" data-d="${d}" placeholder="+ завдання"></div>`}).join('')}</div>`}

/* ---------- ЗВИЧКИ ---------- */
let HM=today().slice(0,7);
function pHabits(){const[y,m]=HM.split('-').map(Number),n=new Date(y,m,0).getDate(),t0=today(),L=S.habits.log,H=S.habits.list;
 const ds=[...Array(n)].map((_,i)=>`${HM}-${pad(i+1)}`),past=ds.filter(d=>d<=t0);
 let tot=0;H.forEach(h=>past.forEach(d=>{if((L[d]||[]).includes(h.id))tot++}));
 const pct=H.length&&past.length?Math.round(tot/(H.length*past.length)*100):0,td=(L[t0]||[]).filter(id=>H.some(h=>h.id===id)).length;
 return hero('<i>(02)</i> Звички','Звички',`${MN[m-1]} ${y}`,[[`${td}/${H.length}`,'сьогодні'],[pct+'%','виконання за місяць'],[Math.max(0,...H.map(h=>streak(h.id))),'найдовша серія']])
 +`<div class="card"><div class="wkbar" style="margin-bottom:12px"><b>Трекер на місяць</b><button class="btn gh sm" data-a="hm" data-n="-1">‹</button><button class="btn gh sm" data-a="hm" data-n="0">Цей місяць</button><button class="btn gh sm" data-a="hm" data-n="1">›</button></div>
 <div class="scroll"><table class="mt"><thead><tr><th class="nm"></th>${ds.map((d,i)=>`<th style="${d===t0?'color:var(--acct)':''}">${i+1}<br>${DN[(pd(d).getDay()+6)%7].slice(0,1)}</th>`).join('')}<th></th></tr></thead><tbody>
 ${H.map(h=>{const c=past.filter(d=>(L[d]||[]).includes(h.id)).length;return `<tr><td class="nm">${esc(h.name)}<small>${streak(h.id)} ${dni(streak(h.id))} поспіль</small></td>${ds.map(d=>`<td><button class="cell ${(L[d]||[]).includes(h.id)?'on':''} ${d===t0?'td':''}" data-a="hab" data-id="${h.id}" data-d="${d}" ${d>t0?'disabled':''} aria-label="${esc(h.name)} ${d}"></button></td>`).join('')}<td class="pc2">${past.length?Math.round(c/past.length*100):0}%</td><td>${delBtn('h:'+h.id,'delHab')}</td></tr>`}).join('')}
 </tbody></table></div>${H.length?'':'<p class="empty">Ще немає звичок</p>'}
 <div class="addrow" style="max-width:520px"><input class="in" id="in-hab" data-enter="addHab" placeholder="Нова звичка, напр. «Вода 8 склянок»"><button class="btn sm" data-a="go" data-t="in-hab">Додати</button></div></div>`}

/* ---------- НАГОРОДИ ---------- */
let RADD=null;
function pRew(){const b=balance(),th=S.rew.items.filter(i=>i.kind==='thing'),sf=S.rew.items.filter(i=>i.kind==='self');
 const tints=['var(--pink)','var(--cream)','color-mix(in srgb,var(--lime) 30%,var(--card))','var(--tanbg)'];
 const form=k=>RADD===k?`<div class="card" style="margin-top:12px;box-shadow:none;border:1.5px solid var(--line)"><div class="row"><input class="in" id="ra-n" placeholder="${k==='thing'?'Річ, напр. «Плащ у клітинку»':'Нагорода, напр. «Ванна з піною»'}"><input class="in" id="ra-e" placeholder="Емодзі" style="flex:0 0 90px;text-align:center"><input class="in" id="ra-p" type="number" min="1" placeholder="бали" style="flex:0 0 100px">${k==='thing'?'<input class="in" id="ra-c" placeholder="ціна, €" style="flex:0 0 110px">':''}<button class="btn sm" data-a="raSave" data-k="${k}">Додати</button></div></div>`:'';
 return hero('<i>(03)</i> Магазин нагород','Нагороди','Бали за задачі, рутину, звички, тренування й фокус. Копи на речі або витрачай на маленькі радощі.',[[b,pl(b,['бал','бали','балів'])+' на рахунку'],[`+${earnedDay(today())}`,'сьогодні'],[th.filter(i=>i.got).length,'отримано']])
 +`<p class="hint" style="margin:0 6px">Як нараховуються бали: задача чи рутина +1, головна справа +2, звичка +1, тренування +2, кожні 25 хв фокусу +1.</p>
 <div class="card"><div class="ch"><span class="eb">Вішлист — речі за бали</span><span class="sp"></span><button class="pill" data-a="radd" data-k="thing">+ річ</button></div>${form('thing')}
 <div class="shop">${th.map((i,n)=>{const left=Math.max(0,i.price-(i.saved||0)),full=!left;return `<div class="it ${i.got?'got':''} ${S.rew.goal===i.id?'goal':''}"><div class="pic" style="background:${tints[n%4]}">${S.rew.goal===i.id&&!i.got?'<span class="tg">копимо</span>':''}${esc(i.emo||'🎁')}</div><b>${esc(i.name)}</b><div class="pr">● ${i.price}<span>${esc(i.eur||'')}</span></div>
  <div class="bar"><i style="width:${Math.min(100,(i.saved||0)/i.price*100)}%"></i></div><div class="pg">в копілці ${i.saved||0} з ${i.price}</div>
  ${i.got?'<div class="pg" style="color:var(--prit);font-weight:800">отримано ✓</div>':full?`<button class="btn sm" data-a="rgot" data-id="${i.id}">Отримати 🎉</button>`:`<div class="acts">${[10,50].map(v=>`<button class="pill" data-a="rsave" data-id="${i.id}" data-n="${v}" ${b<1?'disabled':''}>+${v}</button>`).join('')}<button class="pill" data-a="rsave" data-id="${i.id}" data-n="all" ${b<1?'disabled':''}>+все</button><button class="pill" data-a="rback" data-id="${i.id}" aria-label="Повернути бали">↩</button></div>
  <div class="acts">${S.rew.goal===i.id?`<span class="pill on">копимо</span>`:`<button class="pill" data-a="rgoal" data-id="${i.id}">копити</button>`}<span class="pill" style="cursor:default">ще ${left}</span>${delBtn('rw:'+i.id,'rdel')}</div>`}</div>`}).join('')}</div></div>
 <div class="card"><div class="ch"><span class="eb">Свої нагороди — маленькі радощі</span><span class="sp"></span><button class="pill" data-a="radd" data-k="self">+ своя нагорода</button></div>${form('self')}
 <div class="shop">${sf.map((i,n)=>`<div class="it"><div class="pic" style="background:${tints[(n+1)%4]};aspect-ratio:2/1;font-size:44px">${esc(i.emo||'✨')}</div><b>${esc(i.name)}</b><div class="pr">● ${i.price}</div><div class="acts"><button class="btn sm" data-a="rbuy" data-id="${i.id}" ${b<i.price?'disabled':''}>Взяти</button>${delBtn('rw:'+i.id,'rdel')}</div></div>`).join('')}</div>
 <p class="hint">Вже витрачено на радощі: ${S.rew.spent||0} ${pl(S.rew.spent||0,['бал','бали','балів'])}</p></div>`}

/* ---------- МОВИ ---------- */
let EX=null,FC={show:false,i:0,undo:null};
/* свайп по картці: залежно від налаштування — гортати слова або відповідати «знаю» / «ще раз» */
{let sx=null,sy=0,el=null;
 document.addEventListener('pointerdown',e=>{const c=e.target.closest('[data-fcswipe]');if(!c||e.button>0)return;el=c;sx=e.clientX;sy=e.clientY;FC.drag=false},true);
 document.addEventListener('pointermove',e=>{if(!el||sx===null)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!FC.drag&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy))FC.drag=true;if(FC.drag){el.style.transition='none';el.style.transform=`translateX(${dx}px) rotate(${dx/22}deg)`;e.preventDefault()}},{passive:false,capture:true});
 const end=e=>{if(!el)return;const c=el,dx=(e.clientX??sx)-sx;el=null;sx=null;if(!FC.drag){c.style.transform='';return}
  c.style.transition='transform .3s cubic-bezier(.2,.8,.2,1),opacity .3s';const m=S.set.fcSwipe||'nav';
  if(Math.abs(dx)<70){c.style.transform='';setTimeout(()=>FC.drag=false,0);return}
  c.style.transform=`translateX(${dx>0?120:-120}%) rotate(${dx>0?12:-12}deg)`;c.style.opacity='0';
  setTimeout(()=>{FC.drag=false;if(m==='nav'){FC.i=(FC.i||0)+(dx<0?1:-1);FC.show=false;render()}else{const know=m==='rk'?dx>0:dx<0;A.fcAns({dataset:{id:c.dataset.fcswipe,n:know?'1':'0'}})}},220)};
 document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',e=>{if(el){el.style.transform='';el=null;sx=null;FC.drag=false}},true)}
let PRE={w:''},DQ='',DLIM=200;const HE_PER_DAY=20;
const WRX=/(\p{L}[\p{L}\p{M}'’-]*)/u;
const norm=s=>String(s||'').toLowerCase().replace(/[֑-ׇ]/g,'').replace(/[’']/g,"'");
const ww=w=>w.nq||w.w;
let EMO=null,EMOS=null;
let EKW=null;const cp2e=c=>{try{return String.fromCodePoint(...c.split('-').map(x=>parseInt(x,16)))}catch{return''}};
async function loadEKW(){if(EKW)return EKW;EKW={w:{},p:{}};try{const idx=await stkIndex();for(const[c,k]of idx){const e=cp2e(c);for(const t of k.split(' ')){if(t.length<3)continue;if(!(t in EKW.w))EKW.w[t]=e;const p=t.slice(0,5);if(t.length>=4&&!(p in EKW.p))EKW.p[p]=e}}}catch{}return EKW}
// пошук емодзі за словом (укр/англ/рос), як у клавіатурі телефона
async function emoFind(q,n=24){await loadEmo();const idx=await stkIndex();const ts=(String(q||'').toLowerCase().match(/[a-zа-яіїєґё'0-9-]+/g)||[]).filter(x=>x.length>=2);if(!ts.length)return[];const out=[],seen=new Set(),add=e=>{if(e&&!seen.has(e)){seen.add(e);out.push(e)}};
 for(const t of ts)if(EMO&&EMO[t])add(EMO[t]);
 const sc=[];idx.forEach(([c,k],i)=>{const ws=k.split(' ');let s=0,m=0;for(const t of ts){if(ws.includes(t)){s+=3;m++}else if(t.length>=3&&ws.some(w=>w.startsWith(t))){s+=1;m++}}if(m)sc.push([s+m*10,i,c])});
 sc.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);for(const[, ,c]of sc){if(out.length>=n)break;add(cp2e(c))}return out.slice(0,n)}
function emoCands(tr,n=10){const out=[];const add=e=>{if(e&&!out.includes(e))out.push(e)};const ts=(String(tr||'').toLowerCase().replace(/\([^)]*\)/g,'').match(/[a-zа-яіїєґё'-]+/g)||[]).filter(x=>x.length>2);
 if(EMO)for(const x of ts){add(EMO[x]);add(EMOS[x.slice(0,5)])}
 if(EKW&&STK.idx)for(const x of ts){add(EKW.w[x]);for(const[c,k]of STK.idx){if(out.length>=n)break;if(k.split(' ').some(t=>t===x||(x.length>=5&&t.startsWith(x.slice(0,5)))))add(cp2e(c))}}
 return out.slice(0,n)}
async function loadEmo(){if(EMO)return EMO;try{const r=await fetch('data/emoji.json');EMO=await r.json()}catch{EMO={}}loadEKW();EMOS={};for(const k in EMO){const s=k.slice(0,5);if(k.length>=4&&!(s in EMOS))EMOS[s]=EMO[k]}return EMO}
function pickEmo(tr){if(!EMO)return'';const segs=String(tr||'').toLowerCase().replace(/\([^)]*\)/g,'').replace(/[’ʼ]/g,"'").split(/[;,/]/);
 for(const seg of segs){const t=(seg.match(/[a-zа-яіїєґё'-]+/g)||[]).filter(x=>x.length>2);for(const x of t)if(EMO[x])return EMO[x]}
 for(const seg of segs){const t=(seg.match(/[a-zа-яіїєґё'-]+/g)||[]).filter(x=>x.length>=4);for(const x of t){const e=EMOS[x.slice(0,5)];if(e)return e}}
 if(EKW){for(const seg of segs){const t=(seg.match(/[a-zа-яіїєґё'-]+/g)||[]).filter(x=>x.length>2);for(const x of t)if(EKW.w[x])return EKW.w[x];for(const x of t)if(x.length>=4&&EKW.p[x.slice(0,5)])return EKW.p[x.slice(0,5)]}}return''}
let SELM=false,SELW=new Set(),EDW=null;
function known(lang){return new Set(S.lang.words.filter(w=>w.lang===lang).map(w=>norm(w.w)))}
function makeEx(){const L=S.lang.cur,txt=(S.lang.texts[L]||'').replace(/\s+/g,' ').trim(),K=known(L);
 const sents=(txt.match(/[^.!?]+[.!?]*/g)||[]).map(s=>s.trim()).filter(s=>s.split(' ').length>=3);
 const sh=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
 const gaps=sh(sents).slice(0,6).map(s=>{const ws=s.split(' ');let c=ws.map((w,i)=>[i,w.match(/^([^\p{L}]*)(\p{L}[\p{L}\p{M}'’-]*)([^\p{L}]*)$/u)]).filter(x=>x[1]&&x[1][2].length>=3);
  const pref=c.filter(x=>K.has(norm(x[1][2])));if(pref.length)c=pref;if(!c.length)return null;const[i,m]=c[Math.floor(Math.random()*c.length)];
  return{pre:[...ws.slice(0,i),m[1]].join(' ').trimEnd(),post:m[3]+' '+ws.slice(i+1).join(' '),ans:m[2],val:'',ok:null}}).filter(Boolean);
 const asm=sh(sents.filter(s=>{const n=s.split(' ').length;return n>=3&&n<=11})).slice(0,4).map(s=>{const ws=s.replace(/[.!?]+$/,'').split(' ');return{ws,order:sh(ws.map((_,i)=>i)),picked:[],ok:null}});
 EX={gaps,asm,lang:L}}

/* ---------- імпорт словника з файлу ---------- */
let IMP=null,IMPP=false,IMPL=null,IMPD=20;
const HEB=/[֐-׿]/;
async function readDocx(file){const buf=new Uint8Array(await file.arrayBuffer()),dv=new DataView(buf.buffer);let e=buf.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('zip');
 const cnt=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const td=new TextDecoder();
 for(let i=0;i<cnt;i++){if(dv.getUint32(p,true)!==0x02014b50)break;const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),name=td.decode(buf.subarray(p+46,p+46+nl));
  if(name==='word/document.xml'){const st=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true),data=buf.subarray(st,st+csz);if(meth===0)return td.decode(data);
   return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}
  p+=46+nl+xl+cl}
 throw new Error('nodoc')}
const unx=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
const docxLines=xml=>xml.split(/<\/w:p>/).map(s=>unx(s.replace(/<w:tab\/>/g,'\t').replace(/<w:br\/>/g,' ').replace(/<[^>]+>/g,'')));
const BUL=/^\s*(?:[-*•·◦▪▫■□●○►▸▹→⇒➤✓✔☐☑✅🔹🔸>+]+|\(?\d{1,4}[.)]|\(?[a-zа-я][.)])\s+/iu;
function cleanMk(s){s=String(s).replace(/[\u200e\u200f\u202a-\u202e]/g,'').replace(/\*+|`+|~~|__/g,'').replace(/\s{2,}/g,' ').trim();
 const q=s.match(/^["'«“„](.*)["'»”“]$/);if(q)s=q[1].trim();return s.replace(/[\s,;:]+$/,'').trim()}
const CYR=/[А-Яа-яЁёІіЇїЄєҐґ]/;
function cleanLine(s){let p;do{p=s;s=s.replace(BUL,'')}while(s!==p);return s}
function fixMarks(){let n=0;for(const w of S.lang.words){const a=cleanMk(cleanLine(w.w||'')),b=cleanMk(w.tr||'');if(a&&a!==w.w){w.w=a;n++}if(b&&b!==w.tr){w.tr=b;n++}}if(n)save('lang');return n}
function parseLines(lines,lang,csv){let pg='';const map=new Map(),bad=[];
 for(let s of lines){s=cleanLine(s.replace(/ /g,' ').replace(/[\u200e\u200f]/g,'').trim()).trim();if(!s||/^[-*_=•·~]{3,}$/.test(s)||/^#+\s/.test(s))continue;const pm=cleanMk(s).match(/^(сторінка|страница|стор\.?|стр\.?|page|p\.)\s*(\d+)$/i);if(pm){pg=pm[2];continue}
  if(csv&&!/\t/.test(s))s=s.replace(/[,;]/,'\t');
  const m=s.match(/^(.+?)(\t+)(.+)$/)||s.match(/^(.+?)(\s+[—–-]\s+)(.+)$/)||s.match(/^(.+?)(\s*[:=]\s+)(.+)$/)||(lang!=='uk'&&(s.match(/^([^А-Яа-яЁёІіЇїЄєҐґ]*[^\sА-Яа-яЁёІіЇїЄєҐґ\d.,;:!?()"'«»-][^А-Яа-яЁёІіЇїЄєҐґ]*?)(\s+|\s*[,;.]\s*)([А-Яа-яЁёІіЇїЄєҐґ].*)$/)||s.match(/^([А-Яа-яЁёІіЇїЄєҐґ][^\u0590-\u05FFA-Za-z]*?)(\s+)([\u0590-\u05FFA-Za-z].*)$/)));if(!m){bad.push(s);continue}
  let a=cleanMk(m[1]),b=cleanMk(m[3]);if(lang!=='uk'&&CYR.test(a)&&!CYR.test(b))[a,b]=[b,a];if(!a||!b){bad.push(s);continue}if(lang==='he'){if(!HEB.test(a)&&HEB.test(b))[a,b]=[b,a];if(!HEB.test(a)){bad.push(s);continue}}
  const k=norm(a),x=map.get(k);if(x){if(!x.tr.split('; ').includes(b))x.tr+='; '+b;if(pg&&!x.pg.split(', ').includes(pg))x.pg+=(x.pg?', ':'')+pg}else map.set(k,{w:a,tr:b,pg,emo:''})}
 return{rows:[...map.values()],bad}}
function addWords(rows,lang,perDay,src){const t0=today(),have=new Map(S.lang.words.filter(w=>w.lang===lang).map(w=>[norm(w.w),w]));let n=0,m=0;
 for(const x of rows){const ex=have.get(norm(x.w));if(ex){for(const part of x.tr.split('; '))if(!norm(ex.tr).includes(norm(part)))ex.tr+='; '+part;if(!ex.emo)ex.emo=x.emo||pickEmo(ex.tr);if(x.nq)ex.nq=x.nq;if(x.pg)ex.pg=x.pg;if(src&&ex.src!==src&&!(ex.rs||[]).includes(src))(ex.rs||(ex.rs=[])).push(src);m++;continue}
  const w={id:uid(),w:x.w,tr:x.tr,emo:x.emo||pickEmo(x.tr),lang,box:0,next:addD(t0,Math.floor(n/Math.max(1,perDay))),added:t0,ts:Date.now()};if(src)w.src=src;if(x.pg)w.pg=x.pg;if(x.nq)w.nq=x.nq;S.lang.words.push(w);have.set(norm(x.w),w);n++}
 return{n,m}}
let HEBM=null,HEBL=false;
async function loadHeb(){if(HEBM)return HEBM;try{const l=await (await fetch('data/hebrew.json')).json();HEBM=new Map(l.map(x=>[norm(x.w),x]))}catch{HEBM=new Map()}return HEBM}
function heMissing(){if(!HEBM)return 0;return S.lang.words.filter(w=>w.lang==='he'&&!w.nq&&HEBM.has(norm(w.w))).length}
function heEnrich(){let n=0;if(!HEBM)return 0;for(const w of S.lang.words){if(w.lang!=='he')continue;const x=HEBM.get(norm(w.w));if(!x)continue;if(x.nq&&!w.nq){w.nq=x.nq;n++}if(!w.emo&&x.emo)w.emo=x.emo}return n}
const hePlaque=()=>{if(S.lang.cur!=='he')return'';if(!HEBM){if(!HEBL){HEBL=true;loadHeb().then(()=>{if(route()==='lang')render()})}return''}const n=heMissing();return n?`<div class="row" style="background:color-mix(in srgb,var(--lime) 25%,var(--card));border-radius:18px;padding:12px 16px"><span style="flex:1"><b>${n} ${pl(n,['слово','слова','слів'])} без огласовок.</b> Для них є огласовки й емодзі з твого конспекту.</span><button class="btn sm" data-a="heUpdate">Додати огласовки</button></div>`:''};

function impCard(L){const il=IMPL||L,known=new Set(S.lang.words.filter(w=>w.lang===(IMP?IMP.lang:il)).map(w=>norm(w.w)));
 const nNew=IMP?IMP.rows.filter(r=>!known.has(norm(r.w))).length:0,heDone=(S.lang.imp||{}).he1;
 return `<div class="card" id="imp"><div class="ch"><span class="eb"><i>(★)</i> Додати словник</span><span class="sp"></span><small>Word (.docx), .txt або .csv — кожен рядок «слово - переклад»</small></div>
 <div class="row"><label class="btn" style="cursor:pointer">📄 Обрати файл<input type="file" accept=".docx,.txt,.csv,.tsv,text/plain" data-c="impFile" style="display:none"></label><span class="hint" style="margin:0">або</span><button class="pill ${IMPP?'on':''}" data-a="impPaste">вставити текст</button><span class="sp"></span>
 <label class="hint" style="margin:0;display:flex;gap:6px;align-items:center">у словник <select data-c="impLang">${['en','he','uk'].map(k=>`<option value="${k}" ${il===k?'selected':''}>${LN[k]}</option>`).join('')}</select></label>
 <label class="hint" style="margin:0;display:flex;gap:6px;align-items:center">нових карток на день <input type="number" class="in" min="1" max="500" value="${IMPD}" data-c="impDay" style="width:80px;min-height:38px;padding:4px 8px"></label></div>
 ${IMPP?`<textarea id="impTxt" dir="auto" style="margin-top:10px" placeholder="שלום - привіт&#10;ספר - книга&#10;Сторінка 2&#10;מים - вода"></textarea><button class="btn sm" style="margin-top:8px" data-a="impParse">Розібрати текст</button>`:''}
 ${IMP?`<div style="margin-top:14px;background:var(--soft);border-radius:18px;padding:14px"><p style="margin:0 0 8px"><b>${esc(IMP.name)}</b>: знайдено <b>${IMP.rows.length}</b> ${pl(IMP.rows.length,['слово','слова','слів'])} — ${nNew} нових${IMP.rows.length-nNew?`, ${IMP.rows.length-nNew} вже є у словнику (додам їм нові значення)`:''}${IMP.bad.length?`; пропущено ${IMP.bad.length} ${pl(IMP.bad.length,['рядок','рядки','рядків'])} без «слово - переклад»`:''}.</p>
  <div class="scroll"><table class="roles"><thead><tr><th>Слово</th><th>Переклад</th><th>Стор.</th></tr></thead><tbody>${IMP.rows.slice(0,6).map(r=>`<tr><td dir="auto"><b>${esc(r.w)}</b></td><td>${esc(r.tr)}</td><td>${esc(r.pg)}</td></tr>`).join('')}</tbody></table></div>
  ${IMP.rows.length>6?`<p class="hint">…і ще ${IMP.rows.length-6}</p>`:''}
  ${IMP.bad.length?`<details style="margin-top:6px"><summary class="hint" style="cursor:pointer">Пропущені рядки</summary><ul class="hint">${IMP.bad.slice(0,30).map(b=>`<li dir="auto">${esc(b)}</li>`).join('')}${IMP.bad.length>30?`<li>…ще ${IMP.bad.length-30}</li>`:''}</ul></details>`:''}
  <div class="row" style="margin-top:10px"><button class="btn" data-a="impGo" ${IMP.rows.length?'':'disabled'}>Додати в «${LN[IMP.lang]}»</button><button class="pill" data-a="impCancel">Скасувати</button></div>
  <p class="hint">Слова додаються так, як написані у файлі — сам кабінет не перекладає.</p></div>`:''}
 ${L==='he'?`<p class="hint" style="margin-top:14px">Вбудований словник з твого конспекту — 1 283 слова з українським перекладом (файл <code>data/hebrew.json</code> у проєкті, зроблений з «Hebrew_Russian_vocabulary.docx»). ${heDone?'Вже доданий.':''} <button class="mini" data-a="heImport">${heDone?'Додати ще раз / оновити':'Додати'}</button></p>${false?`<div class="row" style="margin-top:10px;background:color-mix(in srgb,var(--lime) 25%,var(--card));border-radius:16px;padding:12px"><span style="flex:1"><b>Нове:</b> огласовки (נִקּוּד) і емодзі для слів з конспекту. Додасть їх до слів, які вже є у твоєму словнику, — нічого не видаляє і не скидає прогрес.</span><button class="btn sm" data-a="heUpdate">Оновити мій словник</button></div>`:''}`:''}</div>`}


/* ---------- прогрес запам'ятовування ---------- */
const SRS=[0,1,2,4,8,16,30,90,180];
const STG=[['new','Нові','ще не повторювала'],['learn','Вчу','повтор через 1–4 дні'],['fix','Закріплюю','через 8–16 днів'],['long','Довгострокові','через 1–3 місяці'],['done','Вивчено','повтор раз на пів року']];
const stageOf=w=>{const b=w.box||0;return b===0?((w.h||[]).length?'learn':'new'):b<=3?'learn':b<=5?'fix':b<=7?'long':'done'};
const STC={new:'var(--soft2)',learn:'color-mix(in srgb,var(--pri) 28%,var(--card))',fix:'color-mix(in srgb,var(--pri) 52%,var(--card))',long:'color-mix(in srgb,var(--pri) 76%,var(--card))',done:'var(--pri)'};
let STF=null;
function memCard(L,LW){const t0=today(),cnt={};STG.forEach(([k])=>cnt[k]=0);LW.forEach(w=>cnt[stageOf(w)]++);const tot=LW.length||1;
 const days=[...Array(30)].map((_,i)=>addD(t0,i-29)),act=days.map(d=>{let k=0,a=0;LW.forEach(w=>(w.h||[]).forEach(([hd,r])=>{if(hd===d)r?k++:a++}));return{d,k,a}});
 const mx=Math.max(1,...act.map(x=>x.k+x.a)),revs=act.reduce((s,x)=>s+x.k+x.a,0);
 const fut=[...Array(7)].map((_,i)=>{const d=addD(t0,i);return{d,n:LW.filter(w=>(i===0?(w.next||'')<=d:(w.next||'')===d)).length}});
 const list=STF?LW.filter(w=>stageOf(w)===STF).sort((a,b)=>(a.next||'').localeCompare(b.next||'')):[];
 const fd=d=>{const x=pd(d);return `${x.getDate()} ${MG[x.getMonth()].slice(0,3)}`};
 return `<div class="card" id="mem"><div class="ch"><span class="eb"><i>(04)</i> Прогрес запам'ятовування</span><span class="sp"></span><span class="cnt">${LN[L]}</span></div>
 <div class="mstats"><div><b>${cnt.long+cnt.done}</b><span>у довгостроковій пам'яті</span></div><div><b>${cnt.fix}</b><span>закріплюю</span></div><div><b>${revs}</b><span>повторень за 30 днів</span></div><div><b>${fut[0].n}</b><span>до повторення сьогодні</span></div></div>
 <p class="eb3">Етапи слів · натисни, щоб побачити слова</p>
 <div class="stbar" role="img" aria-label="${STG.map(([k,n])=>n+' '+cnt[k]).join(', ')}">${STG.filter(([k])=>cnt[k]).map(([k,n])=>`<button style="flex:${cnt[k]};background:${STC[k]}" data-a="stf" data-k="${k}" title="${n}: ${cnt[k]} ${pl(cnt[k],['слово','слова','слів'])}" aria-label="${n}: ${cnt[k]}"></button>`).join('')}</div>
 <div class="stleg">${STG.map(([k,n,s])=>`<button class="${STF===k?'on':''}" data-a="stf" data-k="${k}"><i style="background:${STC[k]}"></i><b>${cnt[k]}</b> ${n}<small>${s}</small></button>`).join('')}</div>
 ${STF?`<div class="stlist"><p class="eb3">${STG.find(x=>x[0]===STF)[1]} · ${list.length}</p>${list.slice(0,80).map(w=>{const h=w.h||[],last=h.length?h[h.length-1][0]:'';return `<div class="sti"><span class="e">${esc(w.emo||'·')}</span><div style="flex:1;min-width:0"><b dir="auto">${esc(ww(w))}</b><small>${esc(w.tr)}</small></div><div class="hdots" aria-label="Історія повторень">${h.slice(-12).map(([d,r])=>`<i class="${r?'k':'a'}" title="${fd(d)}: ${r?'знаю':'ще раз'}"></i>`).join('')}</div><small class="stm">${h.length?`${h.length}× · ост. ${fd(last)}`:'ще не було'}<br>далі ${w.next&&w.next>t0?fd(w.next):'сьогодні'}</small></div>`}).join('')||'<p class="empty">Тут поки порожньо</p>'}${list.length>80?`<p class="hint">…і ще ${list.length-80}</p>`:''}</div>`:''}
 <p class="eb3">Повторення за 30 днів</p>
 <div class="leg" style="margin:0 0 8px"><span><i style="background:var(--pri)"></i>знаю</span><span><i style="background:var(--acc)"></i>ще раз</span></div>
 ${revs?`<div class="actc">${act.map((x,i)=>`<div class="ac" title="${fd(x.d)}: знаю ${x.k}, ще раз ${x.a}"><div class="acs" style="height:${(x.k+x.a)/mx*100}%">${x.a?`<i style="flex:${x.a};background:var(--acc)"></i>`:''}${x.k?`<i style="flex:${x.k};background:var(--pri)"></i>`:''}</div><small>${i%7===2||i===29?fd(x.d):''}</small></div>`).join('')}</div>`:'<p class="empty">Тут з’явиться графік, щойно ти почнеш відповідати «Знаю» / «Ще раз» на картках.</p>'}
 <p class="eb3">Скільки слів чекає наступні 7 днів</p>
 <div class="fut">${fut.map((x,i)=>`<div><b>${x.n}</b><span>${i===0?'сьогодні':DN[(pd(x.d).getDay()+6)%7]+' '+pd(x.d).getDate()}</span></div>`).join('')}</div></div>`}

/* ---------- мовні ігри ---------- */
let LT='today',LST='dict',GS=null,GPOOL='today',DF='all';
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[a[i],a[k]]=[a[k],a[i]]}return a};
const trS=w=>{const t=String(w.tr||'').split(/[;,]/)[0].replace(/\([^)]*\)/g,'').trim();return t||w.tr};
function todayWords(L){const t0=today();return S.lang.words.filter(w=>w.lang===L&&MW(w)&&w.tr&&w.w&&((w.next||'')<=t0||(w.h||[]).some(([d])=>d===t0)))}
function gPool(L){const all=S.lang.words.filter(w=>w.lang===L&&MW(w)&&w.tr&&w.w);const mode=LT==='today'?'today':GPOOL;let p=all;
 if(mode==='today'){p=todayWords(L);if(p.length<6){const ids=new Set(p.map(w=>w.id));const more=shuf(all.filter(w=>!ids.has(w.id)&&(w.h||[]).length&&stageOf(w)!=='done'));p=p.concat(more.slice(0,6-p.length))}return shuf(p.length>=3?p:all)}
 if(mode==='learn')p=all.filter(w=>(w.h||[]).length&&stageOf(w)!=='done');else if(mode==='new')p=all.filter(w=>!(w.h||[]).length);else if(mode==='due')p=all.filter(w=>(w.next||'')<=today());
 return shuf(p.length>=6?p:all)}
const GAMES=[['pairs','Пари','Зістав слово з перекладом: 6 пар на швидкість. Помилка — +3 секунди.','linear-gradient(135deg,var(--pri),color-mix(in srgb,var(--lime) 80%,var(--pri)))','var(--onpri)','🧩'],
 ['fall','Листопад','Слово падає згори — встигни вибрати переклад, поки воно не впало. Клавіші 1–4, 3 життя, швидкість росте.','linear-gradient(135deg,var(--red),var(--acc))','var(--onred)','🍂'],
 ['tf','Вірно / невірно','60 секунд: слово і переклад — правильно чи ні? Стрілки ← →, серія без помилок множить очки.','linear-gradient(135deg,var(--tan),color-mix(in srgb,var(--cream) 70%,var(--tan)))','#2b221c','⚡'],
 ['anag','Збери слово','Літери розсипались — склади слово за перекладом. 10 слів, підказка коштує очки.','linear-gradient(135deg,var(--acc),color-mix(in srgb,var(--cream) 60%,var(--acc)))','var(--onacc)','🔤']];
const grec=L=>((S.lang.games||{})[L]||{});
function setRec(L,k,v,lower){const g=S.lang.games||(S.lang.games={}),r=g[L]||(g[L]={});const old=r[k];if(old==null||(lower?v<old:v>old)){r[k]=v;save('lang');return true}return false}
function gameTiles(L,mini){const R=grec(L),n=S.lang.words.filter(w=>w.lang===L&&MW(w)&&w.tr).length;
 const rec=k=>k==='pairs'?(R.pairs!=null?`рекорд ${R.pairs} с`:''):R[k]!=null?`рекорд ${R[k]}`:'';
 return `<div class="card"><div class="ch"><span class="eb"><i>(${mini?'02':'01'})</i> Ігри зі словами</span><small>${n} ${pl(n,['слово','слова','слів'])} з перекладом</small>${mini?'':`<span class="sp"></span><label class="hint" style="margin:0;display:flex;gap:6px;align-items:center">слова: <select data-c="gpool">${[['today','слова дня (картки)'],['due','на повторення'],['learn','ті, що вчу'],['new','нові'],['all','усі']].map(([k,t])=>`<option value="${k}" ${GPOOL===k?'selected':''}>${t}</option>`).join('')}</select></label>`}</div>
 ${n<4?'<p class="empty">Додай хоча б 4 слова з перекладом, щоб грати.</p>':`<div class="gtiles ${mini?'mini':''}">${GAMES.map(([k,nm,d,bg,fg,ic])=>`<button class="gtile" style="background:${bg};color:${fg}" data-a="gstart" data-k="${k}"><b>${ic} ${nm}</b>${mini?'':`<span>${d}</span>`}${rec(k)?`<em>${rec(k)}</em>`:''}</button>`).join('')}</div>`}</div>`}
function gStart(k,L){if(GS&&GS.iv)clearInterval(GS.iv);const pool=gPool(L);GS={id:k,L,tok:Math.random(),score:0,over:false};
 if(k==='pairs'){const seen=new Set(),ws=[];for(const w of pool){const t=norm(trS(w));if(!seen.has(t)){seen.add(t);ws.push(w)}if(ws.length===6)break}Object.assign(GS,{ws,Lo:shuf([...ws.keys()]),Ro:shuf([...ws.keys()]),sel:null,done:[],err:0,t0:Date.now(),bad:null})}
 if(k==='fall'){Object.assign(GS,{pool,i:0,lives:3,speed:38,y:0});gfNext()}
 if(k==='tf'){Object.assign(GS,{pool,i:0,streak:0,end:Date.now()+60000,flash:''});gtNext();GS.iv=setInterval(()=>{const el=document.getElementById('gtime');if(!GS||GS.id!=='tf'||!el){clearInterval(GS&&GS.iv);return}const s=Math.max(0,Math.ceil((GS.end-Date.now())/1000));el.textContent=s;if(s<=0){clearInterval(GS.iv);GS.over=true;GS.rec=setRec(GS.L,'tf',GS.score);logAct('tf',{score:GS.score,n:GS.right||0,of:GS.total||0});render()}},250)}
 if(k==='anag'){const p=pool.map(w=>({w,s:String(w.w).split(/\s*[=,]\s*/)[0].trim()})).filter(x=>/^\S+$/.test(x.s)&&[...x.s].length>=2&&[...x.s].length<=10);Object.assign(GS,{list:p.slice(0,10),round:0});gaNext()}}
function gfNext(){const p=GS.pool,cur=p[GS.i++%p.length],ct=norm(trS(cur)),dp=p.length>=4?p:S.lang.words.filter(w=>w.lang===GS.L&&w.tr),others=shuf(dp.filter(w=>norm(trS(w))!==ct)).slice(0,3);GS.cur=cur;GS.opts=shuf([cur,...others]);GS.y=0;GS.wrong=null;GS.last=performance.now();GS.tok=Math.random();const tok=GS.tok;
 requestAnimationFrame(function loop(ts){if(!GS||GS.id!=='fall'||GS.over||GS.tok!==tok)return;const el=document.getElementById('gfw'),ar=document.getElementById('garea');if(!el||!ar){requestAnimationFrame(loop);return}
  const dt=Math.min(.05,(ts-GS.last)/1000);GS.last=ts;GS.y+=GS.speed*dt;const H=ar.clientHeight-el.offsetHeight-6;el.style.transform=`translateY(${Math.min(GS.y,H)}px)`;
  if(GS.y>=H){gfMiss();return}requestAnimationFrame(loop)})}
function gfMiss(){GS.lives--;if(GS.lives<=0){GS.over=true;GS.rec=setRec(GS.L,'fall',GS.score);logAct('fall',{score:GS.score});render();return}toast(`Не встигла: ${trS(GS.cur)}`);gfNext();render()}
function gtNext(){const p=GS.pool,cur=p[GS.i++%p.length],ok=Math.random()<.5;let shown=trS(cur);if(!ok){const o=shuf((p.length>=4?p:S.lang.words.filter(w=>w.lang===GS.L&&w.tr)).filter(w=>norm(trS(w))!==norm(trS(cur))))[0];shown=o?trS(o):shown}GS.cur=cur;GS.ok=ok||shown===trS(cur);GS.shown=shown}
function gaNext(){if(GS.round>=GS.list.length){GS.over=true;GS.rec=setRec(GS.L,'anag',GS.score);logAct('anag',{score:GS.score,n:GS.solvedN||0,of:GS.list.length});return}const x=GS.list[GS.round];GS.cur=x.w;GS.target=[...x.s];let sh=shuf([...GS.target.keys()]);if(GS.target.length>1&&sh.every((v,i)=>v===i))sh=sh.reverse();GS.order=sh;GS.picked=[];GS.hint=0;GS.solved=false;GS.bad=false}
function gpPick(side,i){const g=GS;if(!g||g.over||g.done.includes(i))return;const s=g.sel;
 if(s&&s.side===side&&s.i===i){g.sel=null;return render()}
 if(!s||s.side===side){g.sel={side,i};g.bad=null;return render()}
 const li=side==='L'?i:s.i,ri=side==='R'?i:s.i;
 if(li===ri){g.done.push(i);g.sel=null;if(g.done.length===g.ws.length){g.time=Math.round((Date.now()-g.t0)/1000)+g.err*3;g.over=true;g.rec=setRec(g.L,'pairs',g.time,true);logAct('pairs',{t:g.time,err:g.err,n:g.ws.length})}render()}
 else{g.err++;g.bad=[li,ri];g.sel=null;render();setTimeout(()=>{if(GS===g){g.bad=null;render()}},450)}}

function gameArea(L){const g=GS,meta=GAMES.find(x=>x[0]===g.id),rtl=L==='he'?'rtl':'auto';
 const head=`<div class="ch"><span class="eb">${meta[5]} ${meta[1]}</span><span class="sp"></span>${g.id==='fall'?`<span class="cnt">${'❤️'.repeat(Math.max(0,g.lives))}</span>`:''}${g.id==='tf'?`<span class="cnt">⏱ <span id="gtime">${Math.max(0,Math.ceil((g.end-Date.now())/1000))}</span></span>`:''}${g.id!=='pairs'?`<span class="cnt">${g.score} очок</span>`:''}<button class="pill" data-a="gexit">Закрити</button></div>`;
 if(g.over){const txt=g.id==='pairs'?`${g.time} с, помилок: ${g.err}`:`${g.score} очок`;return `<div class="card garea">${head}<div class="gover"><div style="font-size:56px">${g.rec?'🏆':'🎉'}</div><h2 class="serif">${g.rec?'Новий рекорд!':'Гру закінчено'}</h2><p>${txt}</p><div class="row" style="justify-content:center"><button class="btn" data-a="gstart" data-k="${g.id}">Ще раз</button><button class="pill" data-a="gexit">${LT==='today'?'До заняття →':'До ігор'}</button></div></div></div>`}
 if(g.id==='pairs'){const sec=Math.round((Date.now()-g.t0)/1000);return `<div class="card garea">${head}<p class="hint" style="margin:-6px 0 12px">Обери слово з будь-якого боку, потім його пару з іншого. Натисни ще раз, щоб зняти виділення · знайдено ${g.done.length} з ${g.ws.length}</p>
  <div class="gpairs"><div>${g.Lo.map(i=>`<button class="gp ${g.done.includes(i)?'ok':''} ${g.sel&&g.sel.side==='L'&&g.sel.i===i?'sel':''} ${g.bad&&g.bad[0]===i?'no':''}" dir="${rtl}" data-a="gpl" data-n="${i}" ${g.done.includes(i)?'disabled':''}>${esc(ww(g.ws[i]))}</button>`).join('')}</div>
  <div>${g.Ro.map(i=>`<button class="gp ${g.done.includes(i)?'ok':''} ${g.sel&&g.sel.side==='R'&&g.sel.i===i?'sel':''} ${g.bad&&g.bad[1]===i?'no':''}" data-a="gpr" data-n="${i}" ${g.done.includes(i)?'disabled':''}>${esc(g.ws[i].emo||'')} ${esc(trS(g.ws[i]))}</button>`).join('')}</div></div></div>`}
 if(g.id==='fall')return `<div class="card garea">${head}<div class="gfall" id="garea"><div class="gfw" id="gfw" dir="${rtl}" style="transform:translateY(${g.y}px)">${esc(g.cur.emo||'')} ${esc(ww(g.cur))}</div><div class="ground"></div></div>
  <div class="gopts">${g.opts.map((o,i)=>`<button class="gp ${g.wrong===i?'no':''}" data-a="gfa" data-n="${i}"><kbd>${i+1}</kbd> ${esc(trS(o))}</button>`).join('')}</div></div>`;
 if(g.id==='tf')return `<div class="card garea">${head}<div class="gtf ${g.flash}"><b dir="${rtl}">${esc(g.cur.emo||'')} ${esc(ww(g.cur))}</b><span>=</span><b>${esc(g.shown)}</b><small>серія ${g.streak} · множник ×${1+Math.floor(g.streak/5)}</small></div>
  <div class="row" style="justify-content:center"><button class="btn acc" data-a="gta" data-n="0">← Невірно</button><button class="btn" data-a="gta" data-n="1">Вірно →</button></div></div>`;
 if(g.id==='anag'){const x=g.cur;return `<div class="card garea">${head}<p class="hint" style="margin:-6px 0 8px">Слово ${g.round+1} з ${g.list.length}</p><div class="gana"><div class="clue">${esc(x.emo||'✨')} ${esc(x.tr)}</div>
  <div class="aline ${g.solved?'ok':''} ${g.bad?'no':''}" dir="${rtl}">${g.target.map((_,i)=>`<span>${g.picked[i]!=null?esc(g.target[g.picked[i]]):''}</span>`).join('')}</div>
  ${g.solved?`<p class="solved" dir="${rtl}">${esc(ww(x))}</p><div class="row" style="justify-content:center"><button class="spk" data-a="say" data-w="${esc(ww(x))}" data-l="${x.lang}" aria-label="Озвучити">${SPK}</button><button class="btn" data-a="gan">Далі →</button></div>`:
  `<div class="abank" dir="${rtl}">${g.order.map(i=>`<button class="wchip" data-a="gal" data-n="${i}" ${g.picked.includes(i)?'disabled style="opacity:.25"':''}>${esc(g.target[i])}</button>`).join('')}</div>
  <div class="row" style="justify-content:center"><button class="pill" data-a="gab">⌫ Стерти</button><button class="pill" data-a="gah">💡 Підказка</button><button class="pill" data-a="gas">Пропустити</button></div>`}</div></div>`}
 return ''}

/* ---------- вправи зі словника і журнал занять ---------- */
const ACTN={pairs:['🧩','Пари'],fall:['🍂','Листопад'],tf:['⚡','Вірно / невірно'],anag:['🔤','Збери слово'],active:['✍️','Слова в актив'],mini:['📝','Міні-текст'],text:['📄','Вправи з тексту']};
function logAct(g,o){const a=S.lang.act||(S.lang.act=[]);a.push({d:today(),L:S.lang.cur,g,ts:Date.now(),...o});if(a.length>800)a.splice(0,a.length-800);save('lang')}
const actRes=x=>x.g==='pairs'?`${x.n} пар за ${x.t} с${x.err?`, помилок ${x.err}`:''}`:x.g==='active'?`${x.n} з ${x.of} правильно`:x.g==='mini'?`${x.n} з ${x.of} слів використано`:x.g==='text'?`${x.n} з ${x.of} правильно`:x.of?`${x.score} очок · ${x.n} з ${x.of}`:`${x.score} очок`;
let AW=null,MT=null;
const wVars=w=>String(w.w).split(/\s*[=,]\s*/).map(s=>norm(s).trim()).filter(Boolean);
function awNew(L){AW={L,ws:gPool(L).slice(0,8),vals:[],ok:null}}
function mtNew(L){MT={L,ws:gPool(L).slice(0,4),text:''}}
function poolSel(){return `<label class="hint" style="margin:0;display:flex;gap:6px;align-items:center">слова: <select data-c="gpool">${[['today','слова дня (картки)'],['all','усі'],['due','на повторення'],['learn','ті, що вчу'],['new','нові']].map(([k,t])=>`<option value="${k}" ${GPOOL===k?'selected':''}>${t}</option>`).join('')}</select></label>`}
function wordEx(L){const rtl=L==='he'?'rtl':'auto';if(!AW||AW.L!==L)awNew(L);if(!MT||MT.L!==L)mtNew(L);
 const used=MT.ws.map(w=>wVars(w).some(v=>norm(MT.text).includes(v)));
 return `<div class="g3"><div class="card"><div class="ch"><span class="eb"><i>(01)</i> Слова в актив</span><span class="sp"></span>${poolSel()}</div>
  <p class="hint" style="margin:-4px 0 12px">Згадай слово за перекладом і напиши його${L==='he'?' (огласовки не потрібні)':''}.</p>
  ${AW.ws.map((w,i)=>`<div class="awr ${AW.ok?AW.ok[i]?'ok':'no':''}"><span class="e">${esc(w.emo||'·')}</span><span class="t">${esc(trS(w))}</span><input class="in" dir="${rtl}" data-i="awv" data-n="${i}" value="${esc(AW.vals[i]||'')}" autocomplete="off" aria-label="Слово для «${esc(trS(w))}»">${AW.ok&&!AW.ok[i]?`<small dir="${rtl}">${esc(ww(w))}</small>`:''}</div>`).join('')||'<p class="empty">Немає слів для цього вибору</p>'}
  <div class="row" style="margin-top:12px">${AW.ok?`<b>${AW.ok.filter(Boolean).length} з ${AW.ws.length}</b><span class="sp"></span><button class="btn" data-a="awNew">Нові 8 слів</button>`:`<button class="btn" data-a="awChk">Перевірити</button><button class="pill" data-a="awNew">Інші слова</button>`}</div></div>
 <div class="card"><div class="ch"><span class="eb"><i>(02)</i> Міні-текст</span><span class="sp"></span><button class="pill" data-a="mtNew">Інші слова</button></div>
  <p class="hint" style="margin:-4px 0 10px">3–5 речень на просту тему з цими 4 словами. Помилки — нормально, головне вжити слова.</p>
  <div class="chips" style="margin-bottom:10px">${MT.ws.map((w,i)=>`<span class="chip ${used[i]?'on':''}" dir="auto">${esc(w.emo||'')} ${esc(ww(w))} · ${esc(trS(w))}</span>`).join('')}</div>
  <textarea data-i="mtv" dir="${rtl}" style="min-height:150px" placeholder="Напиши тут свій текст…">${esc(MT.text)}</textarea>
  <div class="row" style="margin-top:10px"><span class="hint" style="margin:0" id="mtcnt">використано ${used.filter(Boolean).length} з 4</span><span class="sp"></span><button class="btn" data-a="mtSave">Зберегти в журнал</button></div>
  ${(S.lang.minis||[]).filter(x=>x.L===L).slice(-3).reverse().map(x=>`<div class="mtold"><small>${esc(x.d)} · ${esc(x.words.join(', '))}</small><p dir="${rtl}">${esc(x.text)}</p></div>`).join('')}</div></div>`}
function actCard(L){const t0=today(),A=(S.lang.act||[]).filter(x=>x.L===L),LW=S.lang.words.filter(w=>w.lang===L);
 const pts={};LW.forEach(w=>(w.h||[]).forEach(([d])=>pts[d]=(pts[d]||0)+1));A.forEach(x=>pts[x.d]=(pts[x.d]||0)+8);
 const start=addD(monday(t0),-7*15),days=[...Array(16*7)].map((_,i)=>addD(start,i)),lvl=n=>!n?0:n<10?1:n<25?2:n<50?3:4;
 const wk=addD(t0,-6),wA=A.filter(x=>x.d>=wk),wC=LW.reduce((s,w)=>s+(w.h||[]).filter(([d])=>d>=wk).length,0),actDays=days.filter(d=>pts[d]).length;
 const fd=d=>{const x=pd(d);return `${x.getDate()} ${MG[x.getMonth()].slice(0,3)}`};
 return `<div class="card" id="act"><div class="ch"><span class="eb"><i>(05)</i> Журнал занять</span><span class="sp"></span><span class="cnt">${LN[L]}</span></div>
 <div class="mstats"><div><b>${actDays}</b><span>днів із заняттями за 16 тижнів</span></div><div><b>${wC}</b><span>карток за тиждень</span></div><div><b>${wA.filter(x=>GAMES.some(g=>g[0]===x.g)).length}</b><span>ігор за тиждень</span></div><div><b>${wA.filter(x=>!GAMES.some(g=>g[0]===x.g)).length}</b><span>вправ за тиждень</span></div></div>
 <p class="eb3">Календар занять · 16 тижнів · кожен квадратик — один день, стовпчик — тиждень</p>
 <div class="heatw"><div class="hdays"><span></span><span>Пн</span><span></span><span>Ср</span><span></span><span>Пт</span><span></span><span>Нд</span></div><div style="min-width:0;flex:1;max-width:560px">
 <div class="hmon">${[...Array(16)].map((_,c)=>{const d=pd(days[c*7]),p=c?pd(days[(c-1)*7]):null;return `<span>${!p||p.getMonth()!==d.getMonth()?MN[d.getMonth()].slice(0,3)+(c===0||d.getMonth()===0?' '+d.getFullYear():''):''}</span>`}).join('')}</div>
 <div class="heat" role="img" aria-label="Календар занять за 16 тижнів">${[...Array(16)].map((_,c)=>`<div>${[...Array(7)].map((_,r)=>{const d=days[c*7+r];const done=(S.lang.lessons||{})[L]&&S.lang.lessons[L].includes(d);return `<i class="h${d>t0?'x':lvl(pts[d])} ${done?'hl':''} ${d===t0?'ht':''}" title="${DN[r]}, ${fd(d)} ${pd(d).getFullYear()}: ${pts[d]?`${(LW.reduce((s,w)=>s+(w.h||[]).filter(([x])=>x===d).length,0))} карток, ${A.filter(x=>x.d===d).length} ігор і вправ${done?' · заняття виконано ✓':''}`:'без занять'}"></i>`}).join('')}</div>`).join('')}</div></div></div>
 <div class="leg" style="margin-top:8px"><span>${fd(days[0])} ${pd(days[0]).getFullYear()} — ${fd(t0)} ${pd(t0).getFullYear()}</span><span class="sp"></span><span>менше</span>${[0,1,2,3,4].map(l=>`<i class="hh h${l}"></i>`).join('')}<span>більше</span><span><i class="hh h2 hl"></i> заняття дня виконано</span><span><i class="hh h0 ht"></i> сьогодні</span></div>
 <p class="eb3">Останні заняття</p>
 ${A.slice(-15).reverse().map(x=>`<div class="ses"><em style="font-style:normal;width:26px;flex:none;text-align:center">${ACTN[x.g][0]}</em><span style="white-space:normal"><b>${ACTN[x.g][1]}</b> · ${actRes(x)}</span><b style="font-weight:600;color:var(--mut)">${fd(x.d)}</b></div>`).join('')||'<p class="empty">Тут з’являться твої ігри й вправи.</p>'}</div>`}

/* ---------- заняття дня ---------- */
let LS=null;
const LACT={pairs:['🧩','Гра «Пари»'],fall:['🍂','Гра «Листопад»'],tf:['⚡','Гра «Вірно / невірно»'],anag:['🔤','Гра «Збери слово»'],active:['✍️','Вправа «Слова в актив»']};
function lessonPlan(L,d=today()){let h=0;for(const ch of d+L)h=(h*31+ch.charCodeAt(0))>>>0;const pool=['pairs','fall','tf','anag','active'];const pick=[];
 while(pick.length<2){h=(h*1103515245+12345)>>>0;const k=pool[h%pool.length];if(!pick.includes(k))pick.push(k)}return['cards',...pick]}
function stepDone(L,k){const t0=today(),LW=S.lang.words.filter(w=>w.lang===L&&MW(w));
 if(k==='cards'){const due=LW.filter(w=>(w.next||'')<=t0).length,ans=LW.reduce((s,w)=>s+(w.h||[]).filter(([d])=>d===t0).length,0);return due===0||ans>=20}
 return (S.lang.act||[]).some(x=>x.L===L&&x.d===t0&&x.g===k)}
function lessonState(L){const plan=lessonPlan(L),done=plan.map(k=>stepDone(L,k));return{plan,done,n:done.filter(Boolean).length,all:done.every(Boolean)}}
function lessonView(L,cardsCard){const st=lessonState(L),t0=today(),LW=S.lang.words.filter(w=>w.lang===L&&MW(w));
 if(st.all){const ls=S.lang.lessons||(S.lang.lessons={}),a=ls[L]||(ls[L]=[]);if(!a.includes(t0)){a.push(t0);if(a.length>400)a.shift();save('lang')}}
 if(!LS||!st.plan.includes(LS))LS=st.plan[st.done.indexOf(false)]||st.plan[0];
 const ansToday=LW.reduce((s,w)=>s+(w.h||[]).filter(([d])=>d===t0).length,0),due=LW.filter(w=>(w.next||'')<=t0).length;
 const lsDays=((S.lang.lessons||{})[L]||[]);let k2=lsDays.includes(t0)?t0:addD(t0,-1),lstreak=0;while(lsDays.includes(k2)){lstreak++;k2=addD(k2,-1)}
 const info=k=>k==='cards'?['🃏','Картки на повторення',due?`${ansToday} відповідей · лишилось ${due}`:`${ansToday} відповідей · усе повторено`]:[LACT[k][0],LACT[k][1],stepDone(L,k)?'зроблено':k==='active'?'8 слів за перекладом':'одна повна гра'];
 let content='';
 if(LS==='cards')content=cardsCard;
 else if(LS==='active')content=wordEx(L).replace('<div class="g3">','<div>').replace(/<div class="card"><div class="ch"><span class="eb"><i>\(02\)<\/i> Міні-текст[\s\S]*$/,'</div>');
 else content=GS&&GS.id===LS?gameArea(L):`<div class="card" style="text-align:center;padding:30px"><div style="font-size:48px">${LACT[LS][0]}</div><h2 class="serif" style="font-size:30px;margin:8px 0">${LACT[LS][1].replace(/^Гра /,'')}</h2><p class="hint" style="margin:0 0 6px">${(GAMES.find(g=>g[0]===LS)||[])[2]||''}</p><p class="hint" style="margin:0 0 14px"><b>Слова:</b> тільки сьогоднішні з карток — ${todayWords(L).length} ${pl(todayWords(L).length,['слово','слова','слів'])}${todayWords(L).length<6?', плюс кілька з тих, що вчиш':''}</p><button class="btn" data-a="gstart" data-k="${LS}">${svg('play')} Почати</button></div>`;
 return `<div class="card lessonc"><div class="ch"><span class="eb"><i>(★)</i> Заняття на сьогодні</span><small>${WD[new Date().getDay()]}, ${dlong(t0)} · щодня новий набір</small><span class="sp"></span><span class="cnt">${st.n} з ${st.plan.length}</span></div>
 <div class="bar" style="height:8px;margin-bottom:14px"><i style="width:${st.n/st.plan.length*100}%"></i></div>
 <div class="row" style="gap:8px;align-items:center;margin:-4px 0 14px;font-size:14px;flex-wrap:wrap"><span>Нових слів на день:</span><button class="pill" data-a="ldaily" data-n="-5" aria-label="Менше">−</button><b style="min-width:2ch;text-align:center">${perDayOf(L)}</b><button class="pill" data-a="ldaily" data-n="5" aria-label="Більше">+</button><small class="hint" style="flex-basis:100%">нові приходять, лише коли попередні позначено «знаю» — разом щодня не більше ${perDayOf(L)}</small></div>
 ${st.all?`<div class="lwin"><div style="font-size:44px">🎉</div><div><b>Ти молодець! Мінімум на сьогодні виконано.</b><span>Заняття дня зараховано${lstreak>1?` · ${lstreak} ${dni(lstreak)} поспіль`:''}. Можеш пограти ще або відпочити.</span></div></div>`:''}
 <div class="lsteps">${st.plan.map((k,i)=>{const[ic,nm,sub]=info(k);return `<button class="lstep ${st.done[i]?'done':''} ${LS===k?'on':''}" data-a="lstep" data-k="${k}"><span class="num">${st.done[i]?'✓':i+1}</span><span class="ic">${ic}</span><span><b>${nm}</b><small>${sub}</small></span></button>`}).join('')}</div></div>
 ${content}`}

function pLang(){if(S.lang.words.some(w=>/\*|`|^\s*[-•·]\s/.test(w.w)||/\*|`/.test(w.tr)))fixMarks();const L=S.lang.cur,W=S.lang.words,LWA=W.filter(w=>w.lang===L),LW=LWA.filter(MW),t0=today(),due=LW.filter(w=>(w.next||'')<=t0),K=known(L),rtl=L==='he'?'rtl':'auto';
 const fresh=LW.filter(w=>(w.added||'')>=addD(t0,-6)).length;
 if(EX&&EX.lang!==L)EX=null;const txt=S.lang.texts[L]||'';
 const hl=txt.split(WRX).map((p,i)=>i%2?`<span class="w ${K.has(norm(p))?'kn':'new'}" ${K.has(norm(p))?'':`data-a="pick" data-w="${esc(p)}"`}>${esc(p)}</span>`:esc(p)).join('');
 const noE=LW.filter(w=>!w.emo).length;const fcI=due.length?((FC.i||0)%due.length+due.length)%due.length:0,card=due[fcI],fcDone=LW.filter(w=>(w.h||[]).some(([d,n])=>d===t0&&n)&&(w.next||'')>t0).length;const dq=norm(DQ);const DSRC=LWA.filter(w=>DF==='all'||(DF==='main'?MW(w):!MW(w))),nExtra=LWA.length-LW.length;const found=DSRC.filter(w=>!dq||norm(w.w).includes(dq)||norm(w.tr).includes(dq)||(w.pg&&('стор. '+w.pg).includes(dq))).slice().reverse(),shown=found.slice(0,DLIM);
 const tabs=[['today','Сьогодні'],['words','Слова'],['texts','Тексти'],['games','Ігри'],['res','Ресурси'],['progress','Прогрес']],subs=[['dict','Словник'],['cards','Картки'],['import','Додати словник']];
 const dset=new Set();LW.forEach(w=>(w.h||[]).forEach(([d])=>dset.add(d)));(S.lang.act||[]).filter(x=>x.L===L).forEach(x=>dset.add(x.d));let sd=dset.has(t0)?t0:addD(t0,-1),streakD=0;while(dset.has(sd)){streakD++;sd=addD(sd,-1)}
 const longN=LW.filter(w=>['long','done'].includes(stageOf(w))).length,wkR=LW.reduce((s,w)=>s+(w.h||[]).filter(([d])=>d>=addD(t0,-6)).length,0);
 const LS={en:['english','ENGLISH','A'],he:['ivrit','ІВРИТ · עִבְרִית','א'],uk:['ukrainska','УКРАЇНСЬКА','Ї']}[L];
 const textCard=`<div class="card"><div class="ch"><span class="eb"><i>(01)</i> Текст → вправи</span></div><textarea data-i="ltext" dir="${rtl}" placeholder="Встав будь-який текст: пісню, статтю, діалог…">${esc(txt)}</textarea>
  <div class="row" style="margin-top:10px"><button class="btn" data-a="mkex">${EX?'Нові вправи':'Зробити вправи'}</button><span class="hint" style="margin:0"><span class="w new">нове слово</span> — натисни, щоб додати у словник · <span class="w kn">вже знаю</span></span></div>
  ${txt.trim()?`<div class="txt" dir="${rtl}">${hl}</div>`:''}
  ${EX?`<div class="g3" style="margin-top:8px;gap:24px">
   <div><p class="eb3">Встав пропущені слова</p>${EX.gaps.length?`<ol class="ex" dir="${rtl}">${EX.gaps.map((g,i)=>`<li>${esc(g.pre)} <input class="gap ${g.ok===true?'ok':g.ok===false?'no':''}" data-i="gap" data-n="${i}" value="${esc(g.val)}" aria-label="Пропуск ${i+1}" autocomplete="off"> ${esc(g.post)} ${g.ok===false?`<span class="ans">${esc(g.ans)}</span>`:''}</li>`).join('')}</ol><button class="btn sm" style="margin-top:10px" data-a="chkgap">Перевірити</button>`:'<p class="empty">Потрібно довше речення</p>'}</div>
   <div><p class="eb3">Збери текст</p>${EX.asm.map((a,i)=>`<div style="margin-bottom:14px" dir="${rtl}"><div class="wline ${a.ok===true?'ok':a.ok===false?'no':''}">${a.picked.map((wi,j)=>`<button class="wchip" data-a="unpick" data-n="${i}" data-j="${j}">${esc(a.ws[wi])}</button>`).join('')}</div><div class="wbank">${a.order.filter(wi=>!a.picked.includes(wi)).map(wi=>`<button class="wchip" data-a="pickw" data-n="${i}" data-w="${wi}">${esc(a.ws[wi])}</button>`).join('')}</div>${a.ok===false?`<span class="ans">${esc(a.ws.join(' '))}</span>`:''}</div>`).join('')||'<p class="empty">Потрібні речення з 3–11 слів</p>'}${EX.asm.length?'<button class="btn sm" data-a="chkasm">Перевірити</button>':''}</div>
  </div>`:''}</div>`;
 const dictCard=`<div class="card"><div class="ch"><span class="eb"><i>(01)</i> Словник</span><span class="sp"></span><span class="cnt">${LN[L]}</span></div>
  <div class="row"><input class="in" id="nw" dir="${rtl}" placeholder="Слово" value="${esc(PRE.w)}"><input class="in" id="ntr" placeholder="Переклад" data-enter="addWord"></div>
  <div class="row" style="margin-top:8px"><input class="in" id="nem" placeholder="Емодзі" style="flex:0 0 90px;text-align:center;font-size:20px"><button class="btn" data-a="addWord">Додати слово</button></div>
  <div class="emos">${'🍎📖💧☀️🌙🏠❤️🐱🌸☕🎹🧶🎨💻🚶✨🧭🦁'.match(/\p{Extended_Pictographic}️?/gu).map(e=>`<button data-a="emo" data-e="${e}">${e}</button>`).join('')}</div>
  <input class="in" style="margin:14px 0 10px" data-i="dq" value="${esc(DQ)}" placeholder="Пошук у словнику">${nExtra?`<div class="chips" style="margin:-2px 0 10px">${[['all','Усі',LWA.length],['main','Основні',LW.length],['extra','📚 З ресурсів',nExtra]].map(([k,n,c])=>`<button class="chip ${DF===k?'on':''}" data-a="df" data-k="${k}">${n} · ${c}</button>`).join('')}</div>`:''}
  ${found.length>shown.length?`<p class="hint" style="margin:-4px 0 8px">Показано ${shown.length} з ${found.length} — уточни пошук або <button class="mini" data-a="dmore">показати ще</button></p>`:''}<div class="dtools">${noE?`<button class="pill" data-a="emoAuto">🪄 Підібрати емодзі (${noE})</button>`:''}<button class="pill ${SELM?'on':''}" data-a="selMode">${SELM?'Готово':'☑ Вибрати'}</button>${SELM?`<button class="pill" data-a="selAll">Вибрати всі показані</button><button class="pill" data-a="selDel" style="${DEL==='wsel'?'background:var(--red);color:var(--onred);border-color:var(--red)':''}">${DEL==='wsel'?'Точно видалити':'Видалити вибрані'} (<span id="selcnt">${SELW.size}</span>)</button>`:''}${LW.length?`<button class="pill" data-a="allDel" style="margin-left:auto;${DEL==='wall'?'background:var(--red);color:var(--onred);border-color:var(--red)':''}">${DEL==='wall'?`Точно видалити всі ${LW.length}?`:'Очистити словник'}</button>`:''}</div>
  <div class="dict">${shown.map(w=>EDW===w.id?`<div class="dw ed"><input class="in" id="ew-e" value="${esc(w.emo||'')}" placeholder="🙂" style="width:62px;text-align:center;font-size:20px" aria-label="Емодзі"><div style="flex:1;display:grid;gap:6px"><input class="in" id="ew-w" dir="auto" value="${esc(w.w)}" aria-label="Слово">${w.lang==='he'?`<input class="in" id="ew-q" dir="rtl" value="${esc(w.nq||'')}" placeholder="з огласовками" aria-label="З огласовками">`:''}<input class="in" id="ew-t" value="${esc(w.tr)}" aria-label="Переклад"><div class="row"><button class="btn sm" data-a="wsave">Зберегти</button><button class="pill" data-a="wcancel">Скасувати</button></div></div></div>`:
  `<div class="dw">${SELM?`<input type="checkbox" data-c="wsel" data-id="${w.id}" ${SELW.has(w.id)?'checked':''} aria-label="Вибрати">`:''}<div class="e">${esc(w.emo||'·')}</div><div style="flex:1"><b dir="auto">${esc(ww(w))}</b>${!MW(w)?`<span class="rtag" title="Додаткове слово з ресурсу — не йде в щоденні картки">${esc(resName(w.src))}</span>`:''}${w.nq&&w.nq!==w.w?`<small dir="rtl" style="display:block;color:var(--mut);font-size:12.5px">${esc(w.w)}</small>`:''}<span>${esc(w.tr)}${w.pg?` · <small style="opacity:.75">стор. ${esc(w.pg)}</small>`:''}</span></div><button class="spk" data-a="say" data-w="${esc(ww(w))}" data-l="${w.lang}" aria-label="Озвучити">${SPK}</button><button class="ic" data-a="wedit" data-id="${w.id}" aria-label="Змінити">✎</button>${delBtn('w:'+w.id,'delWord')}</div>`).join('')||'<p class="empty">Слів поки немає</p>'}</div></div>`;
 const cardsCard=` <div class="card"><div class="ch"><span class="eb"><i>(01)</i> Картки на повторення</span><span class="sp"></span><span class="cnt">${due.length} сьогодні</span></div>
  ${card?`<div class="fcbar"><span>Картка <b>${fcDone+fcI+1}</b> з <b>${fcDone+due.length}</b></span>${FC.undo?`<button class="mini" data-a="fcUndo">↶ Повернути «${esc(FC.undo.w)}»</button>`:''}</div>
  <div class="fc" data-a="flip" data-fcswipe="${card.id}"><div><div class="e">${esc(card.emo||'✨')}</div><b dir="auto">${esc(ww(card))}</b>${FC.show?`<p>${esc(card.tr)}</p>`:'<p class="fch">натисни, щоб побачити переклад</p>'}</div></div>
  <div class="row" style="margin-top:12px;justify-content:center;flex-wrap:nowrap;gap:6px"><button class="ic fcnav" data-a="fcNav" data-n="-1" aria-label="Попереднє слово" ${due.length<2?'disabled':''}>‹</button><button class="spk" data-a="say" data-w="${esc(ww(card))}" data-l="${card.lang}" aria-label="Озвучити">${SPK}</button><button class="btn acc" data-a="fcAns" data-n="0" data-id="${card.id}">Ще раз</button><button class="btn" data-a="fcAns" data-n="1" data-id="${card.id}">Знаю</button><button class="ic fcnav" data-a="fcNav" data-n="1" aria-label="Наступне слово" ${due.length<2?'disabled':''}>›</button></div>
  <div class="fcsw"><span>Свайп по картці:</span>${[['nav','← → гортати'],['rk','вправо — знаю'],['lk','вліво — знаю']].map(([k,t])=>`<button class="chip ${(S.set.fcSwipe||'nav')===k?'on':''}" data-a="fcSw" data-k="${k}">${t}</button>`).join('')}</div>
  <p class="hint" style="text-align:center">«Знаю» — наступний повтор через ${SRS[Math.min((card.box||0)+1,8)]} ${dni(SRS[Math.min((card.box||0)+1,8)])}. Далі: 1, 2, 4, 8, 16, 30 днів, 3 і 6 місяців</p>`:`<p class="empty">На сьогодні все повторено.</p>${LT==='today'?`<button class="btn" data-a="lnext">До наступного завдання →</button>`:''}`}</div>`;
 let body=hePlaque();
 if(LT==='today')body+=secToday('lang')+lessonView(L,cardsCard);
 else if(LT==='words')body+=`<div class="stabs">${subs.map(([k,n])=>`<button class="${LST===k?'on':''}" data-a="lst" data-k="${k}">${n}${k==='cards'&&due.length?` <span class="badge" style="margin:0">${due.length}</span>`:''}</button>`).join('')}</div>${LST==='dict'?dictCard:LST==='cards'?`<div style="max-width:640px">${cardsCard}</div>`:impCard(L)}`;
 else if(LT==='texts')body+=wordEx(L)+textCard.replace('<i>(01)</i> Текст → вправи','<i>(03)</i> Вправи з власного тексту');
 else if(LT==='games')body+=(GS?gameArea(L):'')+gameTiles(L,false);
 else if(LT==='res')body+=pRes(L);
 else body+=memCard(L,LW)+actCard(L);
 return `<div class="tabs">${['en','he','uk'].map(k=>`<button class="${k===L?'on':''}" data-a="lang" data-l="${k}">${LN[k]}</button>`).join('')}</div>
 <section class="lhero"><div class="lhtop"><span class="eb"><i>(04)</i> Мовний журнал</span><span class="eb" style="color:var(--mut)">${pd(t0).getDate()}.${pad(pd(t0).getMonth()+1)}</span></div>
  <div class="lhmain"><div><div class="scr">${LS[0]}</div><h1>${LS[1]}</h1><p>Слова — в актив, повтор — вчасно, ігри — щодня. Слово вважається вивченим, коли пройшло всі повтори аж до пів року.</p></div><div class="lbadge">${LS[2]}</div></div>
  <div class="lstats">${[[LW.length,'слів у словнику'],[longN,'довгострокові'],[due.length,'на повторення'],[wkR,'повторень за тиждень'],[streakD,dni(streakD)+' поспіль']].map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join('')}</div></section>
 ${(()=>{const st=lessonState(L);return `<div class="lesson"><div><b>Заняття на 15 хвилин ${st.all?'· виконано ✓':`· ${st.n} з ${st.plan.length}`}</b><span>${st.plan.map(k=>k==='cards'?'картки':LACT[k][1].replace('Гра ','гра ').replace('Вправа ','вправа ')).join(' → ')}</span></div><button class="btn" data-a="lessonGo">${svg('play')} ${st.all?'Відкрити заняття':st.n?'Продовжити заняття':'Почати заняття'}</button></div>`})()}
 <div class="ltabs">${tabs.map(([k,n])=>`<button class="${LT===k?'on':''}" data-a="lt" data-k="${k}">${n}</button>`).join('')}</div>
 ${body}`}

/* ---------- ресурси: книги, статті, відео ---------- */
const HEBW=/^[א-תװ-״'"׳״\-\s]+$/;
async function nakdanOne(t){const r=await fetch('https://nakdan-2-0.loadbalancer.dicta.org.il/api',{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({task:'nakdan',data:t,genre:'modern',addmorph:false,keepqq:false,nodageshdefmem:false,patachma:false,keepmetagim:true})});
 const j=await r.json(),arr=Array.isArray(j)?j:(j.data||[]);let out='';for(const x of arr){if(x.sep||!x.options||!x.options.length){out+=x.word||x.w||'';continue}let o=x.options[0];if(Array.isArray(o))o=o[0];if(o&&typeof o==='object')o=o.w||o.word||'';out+=String(o||x.word||'').replace(/\|/g,'')}
 return out.trim()}
let NAKBUSY=false;
async function nakdanFill(words){if(NAKBUSY)return 0;const todo=words.filter(w=>w.lang==='he'&&!w.nq&&HEBW.test(w.w)&&!w.nqx);if(!todo.length)return 0;NAKBUSY=true;let n=0;
 try{for(let i=0;i<todo.length;i+=6){const part=todo.slice(i,i+6);const res=await Promise.all(part.map(w=>nakdanOne(w.w).catch(()=>null)));
  part.forEach((w,k)=>{const q=res[k];if(q&&q!==w.w&&norm(q)===norm(w.w)){w.nq=q;n++}else if(res[k]!==null)w.nqx=1});if(res.every(x=>x===null))break}}finally{NAKBUSY=false}
 if(n)save('lang');return n}
async function enrichRes(r){if(r.L!=='he')return;await loadHeb();const W=rWords(r);let ch=heEnrich();await loadEmo();await loadEKW();for(const w of W)if(!w.emo){const e=pickEmo(w.tr);if(e){w.emo=e;ch++}}
 if(ch)save('lang');if(ch)render();const n=await nakdanFill(W);if(n){render()}}

let RK='book',RSEL=null,RD=null,RFC=false,RB=null;
const resName=id=>{const r=S.res.items.find(x=>x.id===id);return r?'📚 '+r.t:'📚 ресурс'};
const rKind=id=>S.res.kinds.find(k=>k.id===id)||{id,n:'Інше',e:'📎'};
const rST=k=>k==='vid'?ST.watch:k==='pod'?['хочу','слухаю','прослухано']:ST.read;
const rWords=r=>S.lang.words.filter(w=>w.src===r.id||(w.rs||[]).includes(r.id));
function resCover(r,cls){return r.img?`<img class="${cls}" src="${esc(r.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'${cls} ph',textContent:'${rKind(r.k).e}'}))">`:`<div class="${cls} ph">${rKind(r.k).e}</div>`}
function bookSec(r){if(r.k!=='book')return;let s=S.sec.list.find(x=>x.id==='books')||S.sec.list.find(x=>/книг/i.test(x.name));
 if(!s){s={id:'books',name:'Книги',desc:'Що читаю і що хочу прочитати',st:'read',subs:[]};S.sec.list.push(s)}
 const subN=LN[r.L]||'Мовні';let sb=s.subs.find(x=>x.name===subN);if(!sb){sb={id:uid(),name:subN,notes:'',items:[]};s.subs.push(sb)}
 let it=itemsOf(s).find(i=>i.rid===r.id);const t=r.t+(r.a?' — '+r.a:'');
 if(!it){it={id:uid(),t,st:r.st,rid:r.id};sb.items.unshift(it)}else{it.t=t;it.st=r.st}save('sec')}
async function jget(u){const x=await fetch(u);if(!x.ok)throw new Error(x.status);return x.json()}
async function bookSearch(q){const out=[];
 try{const j=await jget('https://www.googleapis.com/books/v1/volumes?maxResults=8&q='+encodeURIComponent(q));for(const it of j.items||[]){const b=it.volumeInfo||{},im=(b.imageLinks||{}).thumbnail||(b.imageLinks||{}).smallThumbnail;if(im)out.push({t:b.title+(b.subtitle?': '+b.subtitle:''),a:(b.authors||[]).join(', '),img:im.replace(/^http:/,'https:').replace('&edge=curl',''),url:b.infoLink||''})}}catch{}
 if(out.length<4)try{const j=await jget('https://openlibrary.org/search.json?limit=8&q='+encodeURIComponent(q));for(const d of j.docs||[])if(d.cover_i)out.push({t:d.title,a:(d.author_name||[]).join(', '),img:`https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg`,url:'https://openlibrary.org'+d.key})}catch{}
 return out}
async function linkMeta(url){const m={};const yt=url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/);
 if(yt){m.img=`https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg`;const wu='https://www.youtube.com/watch?v='+yt[1];
  for(const api of ['https://www.youtube.com/oembed?format=json&url=','https://noembed.com/embed?url=']){try{const o=await jget(api+encodeURIComponent(wu));if(o&&o.title){m.t=o.title;m.a=o.author_name||'';return m}}catch{}}}
 try{const j=await jget('https://api.microlink.io/?url='+encodeURIComponent(url));const d=j.data||{};if(d.title)m.t=d.title;if(d.author)m.a=d.author;if(!m.img&&d.image&&d.image.url)m.img=d.image.url;if(!m.img&&d.logo&&d.logo.url&&RK!=='book')m.img=d.logo.url}catch{}
 const isbn=(url.replace(/-/g,'').match(/(?:^|\D)(97[89]\d{10}|\d{9}[\dX])(?:\D|$)/)||[])[1];
 if(RK==='book'&&isbn){const c=await bookSearch('isbn:'+isbn);if(c[0]){m.t=m.t||c[0].t;m.a=m.a||c[0].a;m.img=c[0].img}}
 if(RK==='book'&&m.t&&(!m.img||/logo|favicon/i.test(m.img))){const c=await bookSearch(m.t.replace(/[|–—].*$/,'').trim());if(c[0])m.img=c[0].img}
 return m}
async function imgToData(file,max=420){const b=await createImageBitmap(file),sc=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*sc);c.height=Math.round(b.height*sc);c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}
function resForm(L){const d=RD,k=rKind(RK),isB=RK==='book';
 return `<div class="card rform"><div class="ch"><span class="eb"><i>(+)</i> ${isB?'Нова книга':'Новий ресурс · '+esc(k.n)}</span><span class="sp"></span><button class="ic" data-a="resCancel" aria-label="Закрити">×</button></div>
 <div class="rfg"><div class="rfc">${d.img?`<img src="${esc(d.img)}" alt="" referrerpolicy="no-referrer">`:`<div class="ph">${k.e}</div>`}
  <label class="pill" style="cursor:pointer;justify-content:center">🖼️ Своя обкладинка<input type="file" accept="image/*" data-c="resImg" style="display:none"></label></div>
 <div style="display:grid;gap:8px;align-content:start">
  <div class="row"><input class="in" id="rd-url" value="${esc(d.url||'')}" placeholder="Посилання (необовʼязково)" data-enter="resFetch" data-i="rdf" data-f="url"><button class="btn gh sm" data-a="resFetch">${d.busy==='url'?'Шукаю…':'Підтягнути'}</button></div>
  <input class="in" id="rd-t" value="${esc(d.t||'')}" placeholder="${isB?'Назва книги':'Назва'}" data-i="rdf" data-f="t" ${isB?'data-enter="resFind"':''}>
  <input class="in" id="rd-a" value="${esc(d.a||'')}" placeholder="${isB?'Автор':'Автор / канал / сайт'}" data-i="rdf" data-f="a">
  <input class="in" id="rd-img" value="${esc(d.img&&!d.img.startsWith('data:')?d.img:'')}" placeholder="Посилання на картинку обкладинки (необовʼязково)" data-i="rdf" data-f="img">
  <div class="row">${isB?`<button class="btn gh sm" data-a="resFind">${d.busy==='find'?'Шукаю…':'🔎 Знайти обкладинку за назвою'}</button>`:''}<select id="rd-st" aria-label="Статус">${rST(RK).map((s,i)=>`<option value="${i}" ${(d.st||0)==i?'selected':''}>${s}</option>`).join('')}</select><span class="sp"></span><button class="btn" data-a="resSave">Додати</button></div>
  ${window.claude?'<p class="hint" style="margin:0">Тут, в артефакті, підтягнути обкладинку з інтернету не вийде — на сайті (GitHub Pages) працює. Можна завантажити свою картинку.</p>':''}
  ${isB?'<p class="hint" style="margin:0">Книга автоматично зʼявиться і в розділі «Книги».</p>':''}
 </div></div>
 ${d.cands&&d.cands.length?`<p class="eb3">Обери обкладинку</p><div class="rcands">${d.cands.map((c,i)=>`<button data-a="resPick" data-n="${i}" title="${esc(c.t)}${c.a?' — '+esc(c.a):''}"><img src="${esc(c.img)}" alt="" loading="lazy" referrerpolicy="no-referrer"><small>${esc(c.t)}</small></button>`).join('')}</div>`:d.cands?'<p class="hint">Нічого не знайшлось — спробуй іншу назву або завантаж свою картинку.</p>':''}
 </div>`}
function pRes(L){const R=S.res,items=R.items.filter(r=>r.L===L);
 if(RSEL){const r=R.items.find(x=>x.id===RSEL);if(r)return resView(r);RSEL=null}
 const kItems=items.filter(r=>r.k===RK),st=rST(RK);
 return `<div class="stabs">${R.kinds.map(k=>`<button class="${RK===k.id?'on':''}" data-a="rk" data-k="${k.id}">${k.e} ${esc(k.n)} <span style="opacity:.6">${items.filter(r=>r.k===k.id).length}</span></button>`).join('')}<input class="in" style="width:170px;min-height:40px" data-enter="rkAdd" placeholder="+ підрозділ"></div>
 ${RD?resForm(L):''}
 <div class="rgrid">${RD?'':`<button class="rcard radd" data-a="resNew"><div class="rcov ph">＋</div><b>${RK==='book'?'Додати книгу':'Додати '+esc(rKind(RK).n.toLowerCase())}</b><small>посилання, назва або своя картинка</small></button>`}
 ${kItems.map(r=>{const n=rWords(r).length;return `<button class="rcard" data-a="resOpen" data-id="${r.id}">${resCover(r,'rcov')}<b>${esc(r.t)}</b>${r.a?`<small>${esc(r.a)}</small>`:''}<span class="rmeta"><em class="rst s${r.st}">${st[r.st]}</em>${n?`<em>${n} ${pl(n,['слово','слова','слів'])}</em>`:''}</span></button>`}).join('')}</div>
 ${!kItems.length&&!RD?`<p class="hint">Тут будуть ${esc(rKind(RK).n.toLowerCase())} мовою «${LN[L]}». Слова з них потрапляють у словник як додаткові — вони не змішуються з основними картками, поки ти сама їх туди не перенесеш.</p>`:''}
 ${R.kinds.find(k=>k.id===RK)&&!['book','art','vid','pod'].includes(RK)?`<div class="row" style="justify-content:flex-end">${DEL==='rk:'+RK?`<button class="btn acc sm" data-a="rkDel">Так, видалити підрозділ і його ресурси</button>`:`<button class="btn gh sm" data-a="rkDel">Видалити підрозділ</button>`}</div>`:''}`}

let RQW=null,RQE=null,EED=null;
function resQs(r){const Q=r.qs||[],done=Q.filter(x=>x.said||x.a).length,dir=r.L==='he'?'rtl':'auto';
 return `<div class="card"><div class="ch"><span class="eb"><i>(03)</i> Питання</span><span class="sp"></span><span class="cnt">${done}/${Q.length}</span></div>
 <textarea id="rq-n" dir="auto" style="min-height:64px" placeholder="Нове питання… Кілька — кожне з нового рядка"></textarea><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn sm" data-a="rqAdd" data-id="${r.id}">Додати питання</button></div>
 <div class="rqs">${Q.map((x,i)=>{const ed=RQE===x.id,wr=RQW===x.id;return `<div class="rq ${x.said||x.a?'ok':''}">
  <div class="rqh"><span class="rqn">${i+1}</span>${ed?`<textarea id="rq-e" dir="auto" style="min-height:60px;flex:1">${esc(x.q)}</textarea>`:`<b dir="auto">${esc(x.q)}</b>`}
  ${ed?`<button class="btn sm" data-a="rqEsave" data-id="${r.id}" data-q="${x.id}">✓</button>`:`<button class="ic" data-a="rqEdit" data-q="${x.id}" aria-label="Змінити питання">✎</button>${DEL==='rq:'+x.id?`<button class="btn acc sm" data-a="rqDel" data-id="${r.id}" data-q="${x.id}">Видалити?</button>`:`<button class="ic" data-a="rqDel" data-id="${r.id}" data-q="${x.id}" aria-label="Видалити питання">×</button>`}`}</div>
  ${x.a&&!wr?`<p class="rqa" dir="auto">${esc(x.a)}</p>`:''}
  ${wr?`<textarea id="rq-a" dir="${dir}" style="min-height:110px;margin-top:8px" placeholder="Твоя відповідь…">${esc(x.a||'')}</textarea><div class="row" style="margin-top:8px"><button class="btn sm" data-a="rqAsave" data-id="${r.id}" data-q="${x.id}">Зберегти відповідь</button><button class="btn gh sm" data-a="rqAcancel">Скасувати</button></div>`
  :`<div class="row rqb"><button class="pill ${x.said?'on':''}" data-a="rqSaid" data-id="${r.id}" data-q="${x.id}">${x.said?'🗣 Розповіла ✓':'🗣 Розповім вголос'}</button><button class="pill ${x.a?'on':''}" data-a="rqWrite" data-q="${x.id}">${x.a?'✍️ Змінити відповідь':'✍️ Написати відповідь'}</button>${x.said||x.a?`<span class="hint" style="margin:0">${x.said?'вголос '+fmtD(x.said):''}${x.said&&x.ad?' · ':''}${x.ad?'письмово '+fmtD(x.ad):''}</span>`:''}</div>`}
 </div>`}).join('')||'<p class="empty">Додай питання до цього ресурсу — а потім відповідай на них вголос або письмово.</p>'}</div>
 ${Q.length&&done?`<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn gh sm" data-a="rqReset" data-id="${r.id}">↺ Пройти питання знову</button></div>`:''}</div>`}
const fmtD=d=>{const[y,m,dd]=d.split('-');return `${+dd}.${m}`};
/* відео з ресурсів грає прямо в кабінеті: YouTube, Vimeo, TED, прямі відеофайли */
function embSrc(u){u=String(u||'').trim();let m;
 if(m=u.match(/(?:youtube\.com\/(?:watch\?[^#]*?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)){const t=(u.match(/[?&#](?:t|start)=(\d+)/)||[])[1];return{k:'yt',v:/shorts\//.test(u),src:`https://www.youtube-nocookie.com/embed/${m[1]}?playsinline=1&rel=0&modestbranding=1&autoplay=1${t?'&start='+t:''}`}}
 if(m=u.match(/vimeo\.com\/(?:video\/)?(\d+)/))return{k:'vm',src:`https://player.vimeo.com/video/${m[1]}?autoplay=1&playsinline=1`};
 if(m=u.match(/ted\.com\/talks\/([\w-]+)/))return{k:'ted',src:`https://embed.ted.com/talks/${m[1]}`};
 if(/\.(mp4|webm|m4v|mov)(\?|$)/i.test(u))return{k:'file',src:u};
 return null}
function resPlayer(r){const e=embSrc(r.url);if(!e)return;let el=document.getElementById('rplayer');if(!el){el=document.createElement('div');el.id='rplayer';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el)}
 el.setAttribute('aria-label',r.t||'Відео');
 el.innerHTML=`<div class="rpbox ${e.v?'v':''}"><div class="rph"><b>${esc(r.t||'')}</b><button class="ic" data-rpclose aria-label="Закрити">×</button></div><div class="rpf">${e.k==='file'?`<video src="${esc(e.src)}" controls autoplay playsinline></video>`:`<iframe src="${esc(e.src)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(r.t||'Відео')}"></iframe>`}</div><div class="rpa"><a class="pill" href="${esc(r.url)}" target="_blank" rel="noopener">↗ Відкрити на сайті</a></div></div>`;
 el.classList.add('on');document.documentElement.style.overflow='hidden'}
/* вбудований віджет: плеєр живе поза сторінкою, що перемальовується, і лише накладається на своє місце —
   тому відео не перезапускається, коли додаєш незнайомі слова чи змінюєш статус */
let RPI=null;
function rInline(r){const e=embSrc(r.url);if(!e)return;rInlineClose();resPlayerClose();const el=document.createElement('div');el.className='rinl';
 el.innerHTML=e.k==='file'?`<video src="${esc(e.src)}" controls autoplay playsinline></video>`:`<iframe src="${esc(e.src)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(r.t||'Відео')}"></iframe>`;
 document.body.appendChild(el);RPI={id:r.id,el,v:!!e.v};render()}
function rInlineClose(){if(RPI){RPI.el.remove();RPI=null}}
function rInlineSync(){if(!RPI)return;const ph=document.querySelector(`[data-rslot="${RPI.id}"] .rslot-in`);if(!ph){rInlineClose();return}
 const b=ph.getBoundingClientRect();Object.assign(RPI.el.style,{top:(b.top+scrollY)+'px',left:(b.left+scrollX)+'px',width:b.width+'px',height:b.height+'px'})}
{const kick=()=>{rInlineSync();requestAnimationFrame(rInlineSync);[120,400,900].forEach(t=>setTimeout(rInlineSync,t))};
 const go=()=>{const v=document.getElementById('view');if(v)new MutationObserver(()=>{if(RPI)kick()}).observe(v,{childList:true});addEventListener('resize',()=>RPI&&kick());new ResizeObserver(()=>RPI&&rInlineSync()).observe(document.body)};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go()}
function resPlayerClose(){const el=document.getElementById('rplayer');if(!el)return;el.classList.remove('on');el.innerHTML='';document.documentElement.style.overflow=''}
document.addEventListener('click',e=>{const el=document.getElementById('rplayer');if(!el||!el.classList.contains('on'))return;if(e.target.closest('[data-rpclose]')||e.target===el)resPlayerClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')resPlayerClose()});
let ENR={};function resView(r){if(!ENR[r.id]){ENR[r.id]=1;setTimeout(()=>enrichRes(r),0)}const L=r.L,st=rST(r.k),W=rWords(r),t0=today(),due=W.filter(w=>!MW(w)&&(w.next||'')<=t0),c=due[0],rtl=L==='he'?'rtl':'auto',ex=W.filter(w=>!MW(w)).length;
 return `<div class="row" style="margin-bottom:12px"><button class="pill" data-a="resBack">${svg('l')} ${esc(rKind(r.k).n)}</button></div>
 <div class="rview"><div class="rcol"><div class="card rhead">${resCover(r,'rbig')}
  <div style="min-width:0"><span class="eb">${rKind(r.k).e} ${esc(rKind(r.k).n)} · ${LN[L]}</span>
  ${RD&&RD.edit===r.id?`<input class="in" id="re-t" value="${esc(r.t)}" style="margin:8px 0"><input class="in" id="re-a" value="${esc(r.a||'')}" placeholder="Автор"><input class="in" id="re-u" value="${esc(r.url||'')}" placeholder="Посилання" style="margin-top:8px"><input class="in" id="re-i" value="${esc(r.img&&!r.img.startsWith('data:')?r.img:'')}" placeholder="Посилання на обкладинку" style="margin-top:8px">
   <div class="row" style="margin-top:8px"><label class="pill" style="cursor:pointer">🖼️ Своя обкладинка<input type="file" accept="image/*" data-c="reImg" data-id="${r.id}" style="display:none"></label><button class="btn sm" data-a="reSave" data-id="${r.id}">Зберегти</button><button class="btn gh sm" data-a="reCancel">Скасувати</button></div>`
  :`<h2 class="serif rtitle">${esc(r.t)}</h2>${r.a?`<p class="hint" style="margin:0 0 8px;font-size:15px">${esc(r.a)}</p>`:''}
   <div class="seg" style="margin:6px 0 10px">${st.map((s,i)=>`<button class="${r.st===i?'on':''}" data-a="resSt" data-id="${r.id}" data-n="${i}">${s}</button>`).join('')}</div>
   <div class="row">${r.url&&embSrc(r.url)?`<button class="btn sm" data-a="resPlay" data-id="${r.id}">▶ Дивитися тут</button><button class="pill" data-a="resPop" data-id="${r.id}">⤢ Великий екран</button>`:''}${r.url?`<a class="pill" href="${esc(r.url)}" target="_blank" rel="noopener">↗ Відкрити</a>`:''}<button class="pill" data-a="reEdit" data-id="${r.id}">✎ Змінити</button>${DEL==='res:'+r.id?`<button class="btn acc sm" data-a="resDel" data-id="${r.id}">Видалити${ex?` разом з ${ex} ${pl(ex,['словом','словами','словами'])}`:''}?</button>`:`<button class="pill" data-a="resDel" data-id="${r.id}">Видалити</button>`}</div>`}
  <textarea style="min-height:90px;margin-top:12px" data-i="rnote" data-id="${r.id}" placeholder="Нотатки, цитати, на якій сторінці зупинилась…">${esc(r.notes||'')}</textarea></div></div>
  ${RPI&&RPI.id===r.id?`<div class="card rslot" data-rslot="${r.id}"><div class="ch"><span class="eb"><i>(▶)</i> Відео</span><span class="sp"></span><button class="pill" data-a="resPop" data-id="${r.id}">⤢ Великий екран</button><button class="ic" data-a="resInClose" aria-label="Закрити відео">×</button></div><div class="rslot-in ${RPI.v?'v':''}"></div><p class="hint" style="margin:8px 0 0">Дивись і додавай незнайомі слова нижче — відео не зупиниться.</p></div>`:''}
 <div class="card"><div class="ch"><span class="eb"><i>(02)</i> Незнайомі слова</span><span class="sp"></span><span class="cnt">${W.length}</span></div>
  <div class="row"><input class="in" id="rw-w" dir="${rtl}" placeholder="Слово"><input class="in" id="rw-t" placeholder="Переклад" data-enter="rwAdd" data-id="${r.id}"><input class="in" id="rw-p" placeholder="${r.k==='vid'?'Хвилина':'Стор.'}" style="flex:0 0 80px" data-enter="rwAdd" data-id="${r.id}"><button class="btn" data-a="rwAdd" data-id="${r.id}">Додати</button></div>
  <p class="hint">Емодзі${L==='he'?' і огласовки (нікуд)':''} підберуться самі. Слова йдуть у словник як додаткова категорія «${esc(r.t)}».</p>
  <div class="row" style="margin:2px 0 8px"><button class="pill ${RB?'on':''}" data-a="rbTog">📋 Додати багато слів: текстом або файлом</button></div>
  ${RB?`<div class="rbulk"><textarea id="rb-t" dir="auto" placeholder="${L==='he'?'שלום - привіт&#10;ספר - книга':'apple - яблуко&#10;journey - подорож'}&#10;Сторінка 12&#10;brave: сміливий">${esc(RB.txt||'')}</textarea>
   <div class="row" style="margin-top:8px"><button class="btn sm" data-a="rbParse" data-id="${r.id}">Розпізнати</button><label class="pill" style="cursor:pointer">📄 Файл .txt / .csv / .docx<input type="file" accept=".txt,.csv,.tsv,.docx,text/plain" data-c="rbFile" data-id="${r.id}" style="display:none"></label></div>
   <p class="hint" style="margin:6px 0 0">Один рядок — одне слово: «слово - переклад», «слово: переклад», через Tab або просто пробіл, якщо слово й переклад різними мовами (שלום привіт). Рядок «Сторінка 12» задає сторінку для слів нижче.</p>
   ${RB.rows?(()=>{const have=new Set(S.lang.words.filter(w=>w.lang===L).map(w=>norm(w.w))),nw=RB.rows.filter(x=>!have.has(norm(x.w))).length;return `<div class="rbprev"><b>${RB.name?esc(RB.name)+': ':''}знайдено ${RB.rows.length} ${pl(RB.rows.length,['слово','слова','слів'])}</b><span>нових ${nw}${RB.rows.length-nw?` · вже є в словнику ${RB.rows.length-nw} (привʼяжу до книги)`:''}${RB.bad.length?` · не розпізнано ${RB.bad.length}`:''}</span>
    <div class="rbl">${RB.rows.slice(0,12).map(x=>`<span dir="auto"><b>${esc(x.w)}</b> — ${esc(x.tr)}${x.pg?` <small>стор. ${esc(x.pg)}</small>`:''}</span>`).join('')}${RB.rows.length>12?`<span class="hint">і ще ${RB.rows.length-12}…</span>`:''}</div>
    ${RB.bad.length?`<p class="hint" style="margin:6px 0 0">Не розпізнано: ${RB.bad.slice(0,5).map(esc).join(' · ')}${RB.bad.length>5?' …':''}</p>`:''}
    ${RB.rows.length?`<button class="btn" style="margin-top:10px" data-a="rbAdd" data-id="${r.id}">Додати ${RB.rows.length} ${pl(RB.rows.length,['слово','слова','слів'])}</button>`:''}</div>`})():''}</div>`:''}
  ${ex?`<div class="row" style="margin:4px 0 10px"><button class="pill" data-a="rwAllMain" data-id="${r.id}">⇪ Перенести всі ${ex} в основні</button></div>`:''}
  <div class="dict">${W.slice().reverse().map(w=>`<div class="dw"><button class="e eb2" data-a="emoEd" data-id="${w.id}" title="Змінити емодзі">${esc(w.emo||'＋')}</button><div style="flex:1"><b dir="auto">${esc(ww(w))}</b><small>${esc(w.tr)}${w.pg?` · ${r.k==='vid'?'хв':'стор.'} ${esc(w.pg)}`:''}</small>${EED===w.id?`<div class="emoed">${emoCands(w.tr).map(e=>`<button data-a="emoSet" data-id="${w.id}" data-e="${e}">${e}</button>`).join('')}<input class="in" id="emo-in" placeholder="свій" data-enter="emoIn" data-id="${w.id}" maxlength="8"></div>`:''}</div>
   <button class="spk" data-a="say" data-w="${esc(ww(w))}" data-l="${w.lang}" aria-label="Озвучити">${SPK}</button>
   ${MW(w)?'<span class="rtag on">в основних</span>':`<button class="pill" data-a="rwMain" data-id="${w.id}" title="Додати в щоденні картки">→ в основні</button>`}
   ${w.src===r.id?(DEL==='rw:'+w.id?`<button class="btn acc sm" data-a="rwDel" data-id="${w.id}">Видалити?</button>`:`<button class="ic" data-a="rwDel" data-id="${w.id}" aria-label="Видалити">×</button>`):''}</div>`).join('')||'<p class="empty">Поки порожньо</p>'}</div></div></div>
 <div class="rcol"><div class="card"><div class="ch"><span class="eb"><i>(01)</i> Картки з ${r.k==='book'?'книги':'ресурсу'}</span><span class="sp"></span><span class="cnt">${due.length} сьогодні</span></div>
  ${c?`<div class="fc" data-a="flip"><div><div class="e">${esc(c.emo||'✨')}</div><b dir="auto">${esc(ww(c))}</b>${FC.show?`<p>${esc(c.tr)}</p>`:'<p class="fch">натисни, щоб побачити переклад</p>'}</div></div>
  <div class="row" style="margin-top:12px;justify-content:center"><button class="spk" data-a="say" data-w="${esc(ww(c))}" data-l="${c.lang}" aria-label="Озвучити">${SPK}</button><button class="btn acc" data-a="fcAns" data-n="0" data-id="${c.id}">Не знаю</button><button class="btn" data-a="fcAns" data-n="1" data-id="${c.id}">Знаю</button></div>
  <p class="hint" style="text-align:center">Окремий набір: ці слова не потрапляють у щоденні картки, поки не перенесеш їх в основні.</p>`:`<p class="empty">${ex?'На сьогодні все повторено ✓':'Додай незнайомі слова — тут зʼявляться картки саме з них.'}</p>`}</div>${resQs(r)}</div></div>`}
/* ---------- БЛОГ ---------- */
let BM=today().slice(0,7),BD=today();
let BV=(()=>{try{return localStorage.getItem('kab:bv')||'blog'}catch{return 'blog'}})();
// Захист від «вильоту»: поки відкритий Content Factory, стоїть позначка. Якщо сторінка впала (Safari: «Повторення проблеми»),
// позначка лишається — і наступного разу відкриється звичайний Блог, а не Content Factory.
let CF_CRASH=false;try{if(localStorage.getItem('kab:cf:boot')){localStorage.removeItem('kab:cf:boot');const n=(+localStorage.getItem('kab:cf:crashes')||0)+1;localStorage.setItem('kab:cf:crashes',n);if(BV==='cf'&&n>=2){BV='blog';localStorage.setItem('kab:bv','blog');CF_CRASH=true;localStorage.setItem('kab:cf:crashes','0')}}}catch{}
setTimeout(()=>{try{if(BV==='cf'&&route()==='blog'&&!document.hidden)localStorage.setItem('kab:cf:crashes','0')}catch{}},20000);
const cfBoot=on=>{try{on?localStorage.setItem('kab:cf:boot','1'):localStorage.removeItem('kab:cf:boot')}catch{}};
addEventListener('pagehide',()=>cfBoot(false));addEventListener('hashchange',()=>{if(route()!=='blog')cfBoot(false)});
document.addEventListener('visibilitychange',()=>cfBoot(!document.hidden&&BV==='cf'&&route()==='blog'));
const blogSw=()=>(CF_CRASH&&BV!=='cf'?`<div class="card" style="margin-bottom:12px"><p class="hint" style="margin:0">⚠️ Минулого разу Content Factory на цьому пристрої закрився з помилкою, тому відкрито звичайний Блог. Можна спробувати ще раз кнопкою «Content Factory».</p><details style="margin-top:8px"><summary class="hint" style="cursor:pointer">Діагностика (скинь скрін розробниці)</summary><pre class="cf-log">${esc(window.CF&&CF.dlogText?CF.dlogText().split('\n').slice(-25).join('\n'):'')}</pre></details></div>`:'')+`<div class="tabs">${[['blog','Блог'],['cf','Content Factory']].map(([k,n])=>`<button class="${BV===k?'on':''}" data-a="bv" data-k="${k}">${n}</button>`).join('')}</div>`;
function pBlog(){cfBoot(BV==='cf');if(BV==='cf')return blogSw()+(window.CF?window.CF.view():'<div class="card"><p class="empty">Content Factory завантажується…</p></div>');const t0=today(),[y,m]=BM.split('-').map(Number);
 const mPosts=[...Array(new Date(y,m,0).getDate())].flatMap((_,i)=>postsOf(`${BM}-${String(i+1).padStart(2,'0')}`));
 const first=new Date(y,m-1,1),off=(first.getDay()+6)%7,start=addD(dk(first),-off);
 const cells=[...Array(Math.ceil((off+new Date(y,m,0).getDate())/7)*7)].map((_,i)=>addD(start,i));
 const sel=postsOf(BD);
 const HB=hdrOf('blog','Блог і контент');return blogSw()+hero('<i>(05)</i> Проєкт',esc(HB.t),'Instagram, YouTube і Telegram: план тижня, ідеї, календар',[[mPosts.length,'публікацій за місяць'],[mPosts.filter(p=>p.pub).length,'вже вийшло'],[S.blog.ideas.length,'ідей у банку']],esc(HB.s))
 +secToday('blog',postsOf(t0).length?`<ul class="list">${postsOf(t0).map(p=>`<li class="trow ${p.pub?'done':''}"><input type="checkbox" data-c="pubTog" data-d="${t0}" data-id="${p.id}" ${p.pub?'checked':''} aria-label="Опубліковано"><div class="tt"><span>${esc(p.t)}</span><em>${PL[p.pl][0]}</em><small>публікація</small></div></li>`).join('')}</ul>`:'')
 +pubWeek('01','План тижня по майданчиках')
 +`<div class="g3"><div class="card"><div class="ch"><span class="eb"><i>(02)</i> Банк ідей</span></div><div class="addrow" style="margin-top:0"><input class="in" id="in-idea" data-enter="addIdea" placeholder="Ідея для посту"><select id="ipl" aria-label="Майданчик">${PLB.map(k=>`<option value="${k}">${PL[k][0]}</option>`).join('')}</select><button class="btn sm" data-a="go" data-t="in-idea">Додати</button></div>
  <ul class="list" style="margin-top:8px">${S.blog.ideas.map(i=>`<li class="trow"><span style="width:10px;height:10px;border-radius:50%;background:${PL[i.pl][1]};margin-top:6px;flex:none"></span><div class="tt"><span>${esc(i.t)}</span><small>${PL[i.pl][0]}</small></div><label class="mini" style="position:relative">в календар<input type="date" data-c="idate" data-id="${i.id}" style="position:absolute;inset:0;opacity:0;cursor:pointer" aria-label="Дата публікації"></label><button class="ic" data-a="idel" data-id="${i.id}" aria-label="Видалити">×</button></li>`).join('')||'<li class="empty">Записуй ідеї, поки вони свіжі</li>'}</ul></div>
 <div class="card"><div class="ch"><span class="eb"><i>(03)</i> Календар публікацій</span><span class="sp"></span><button class="rb" data-a="bm" data-n="-1" aria-label="Попередній місяць">${svg('l')}</button><span class="cnt">${MN[m-1]} ${y}</span><button class="rb" data-a="bm" data-n="1" aria-label="Наступний місяць">${svg('r')}</button></div>
  <div class="mcal">${DN.map(n=>`<div class="h">${n}</div>`).join('')}${cells.map(d=>`<button class="cd ${d.startsWith(BM)?'':'out'} ${d===t0?'td':''} ${d===BD?'sel':''}" data-a="bd" data-d="${d}"><b>${pd(d).getDate()}</b>${postsOf(d).map(p=>`<em class="${p.pub?'pub':''}" style="background:${PL[p.pl][1]};color:${PL[p.pl][2]}">${esc(p.t)}</em>`).join('')}</button>`).join('')}</div>
  <p class="eb3">${dlong(BD)}</p>
  <ul class="list">${sel.map(p=>`<li class="trow ${p.pub?'done':''}"><input type="checkbox" data-c="ppub" data-id="${p.id}" ${p.pub?'checked':''} aria-label="Опубліковано"><div class="tt"><span>${esc(p.t)}</span><small>${PL[p.pl][0]}</small></div>${p.cf?`<button class="ic" data-a="cfPub" data-id="${p.cf}" aria-label="Відкрити в Content Factory" title="Відкрити в Content Factory">🎬</button>`:`<button class="ic" data-a="pdel" data-id="${p.id}" aria-label="Видалити">×</button>`}</li>`).join('')||'<li class="empty">На цей день нічого</li>'}</ul>
  <div class="addrow"><input class="in" id="in-post" data-enter="addPost" placeholder="Публікація"><select id="ppl" aria-label="Майданчик">${PLB.map(k=>`<option value="${k}">${PL[k][0]}</option>`).join('')}</select><button class="btn sm" data-a="go" data-t="in-post">Додати</button></div></div></div>`}

/* ---------- ЗДОРОВ'Я ---------- */
const PH={m:{n:'Менструальна',c:'var(--red)',on:'var(--onred)',eat:'Тепле й поживне: супи, гречка, яйця, шпинат і бобові для заліза, імбирний чай.',tr:"Прогулянки, м'яка йога, розтяжка. Відпочинок — теж тренування."},
f:{n:'Фолікулярна',c:'var(--lime)',on:'var(--onlime)',eat:'Легкі страви, білок, свіжі овочі, ферментовані продукти.',tr:'Час для нового і складного: силові, HIIT, танці.'},
o:{n:'Овуляторна',c:'var(--acc)',on:'var(--onacc)',eat:'Клітковина, ягоди, зелень, риба, насіння льону.',tr:'Пік сили й витривалості: інтенсивні силові, біг, групові.'},
l:{n:'Лютеїнова',c:'var(--tan)',on:'#2b221c',eat:'Складні вуглеводи (батат, вівсянка), магній: горіхи, банан, какао. Менше солі й кави.',tr:"Помірні силові, пілатес, ходьба; під кінець фази — м'якше."}};
const SYM=['спазми','головний біль','втома','здуття','акне','перепади настрою','чутливі груди','тяга до солодкого','багато енергії','гарний настрій'];
function phaseOf(n,c){const ov=c.len-14;return n<=c.per?'m':n<ov-1?'f':n<=ov+1?'o':'l'}
function cycInfo(d){const c=S.health.cycle,st=c.starts.filter(s=>s<=d).sort();if(!st.length)return null;const n=diff(st.at(-1),d)+1;return{n,ph:phaseOf(Math.min(n,c.len),c),late:n>c.len,next:addD(st.at(-1),c.len)}}
function pHealth(){const t0=today(),H=S.health,c=H.cycle,ci=cycInfo(t0),wk=monday(t0),W=H.work[wk]||[],wa=H.water[t0]||0,sy=H.sym[t0]||[],ml=H.meals[t0]||[];
 const ov=c.len-14,seg=[['m',c.per],['f',Math.max(0,ov-2-c.per)],['o',3],['l',c.len-ov-1]];
 const HH=hdrOf('health',"Здоров'я");return hero('<i>(06)</i> Проєкт',esc(HH.t),'Тренування, харчування, вода і цикл',[[`${wa}/${H.goal}`,'склянок води'],[`${W.filter(x=>x.done).length}/${W.filter(x=>x.t).length}`,'тренувань за тиждень'],[ci?`${ci.n}`:'—',ci?`день циклу · ${PH[ci.ph].n.toLowerCase()}`:'день циклу']],esc(HH.s))+secToday('health')
 +`<div class="card"><div class="ch"><span class="eb"><i>(01)</i> Цикл</span><span class="sp"></span>${ci?`<span class="cnt" style="background:${PH[ci.ph].c};color:${PH[ci.ph].on}">${PH[ci.ph].n} фаза</span>`:''}</div>
  ${ci?`<div class="cycwrap"><div class="cyc">${seg.map(([k,w])=>`<span style="width:${w/c.len*100}%;background:${PH[k].c}"></span>`).join('')}</div><div class="mk" style="left:calc(${(Math.min(ci.n,c.len)-.5)/c.len*100}% - 2px)"><b>день ${ci.n}</b></div></div>
  <p style="margin:4px 0 14px;font-weight:700">${ci.late?`Цикл довший за звичний на ${ci.n-c.len} ${dni(ci.n-c.len)}. Відзнач початок, коли почнеться.`:`Наступний цикл орієнтовно ${dlong(ci.next)}`}</p>
  <div class="tips"><div><h3>Що їсти</h3><p>${PH[ci.ph].eat}</p></div><div><h3>Як тренуватися</h3><p>${PH[ci.ph].tr}</p></div></div>`:'<p class="empty">Відзнач перший день циклу — кабінет порахує фазу і підкаже, що їсти та як тренуватися.</p>'}
  <div class="row" style="margin-top:16px"><button class="btn acc" data-a="cycNow">Почався сьогодні</button><label class="hint" style="margin:0">або дата <input type="date" class="in" style="width:auto;display:inline-block" data-c="cycDate" max="${t0}"></label>
  <label class="hint" style="margin:0">довжина <input type="number" class="in" style="width:80px;display:inline-block" min="20" max="40" value="${c.len}" data-c="cycLen"></label><label class="hint" style="margin:0">місячні <input type="number" class="in" style="width:70px;display:inline-block" min="2" max="9" value="${c.per}" data-c="cycPer"></label></div>
  ${c.starts.length?`<p class="hint">Останні початки: ${c.starts.slice().sort().slice(-4).reverse().map(s=>`${dlong(s)} <button class="mini" data-a="cycDel" data-d="${s}" aria-label="Видалити">×</button>`).join(' ')}</p>`:''}
  <p class="eb3">Симптоми сьогодні</p><div class="chips">${SYM.map(s=>`<button class="chip ${sy.includes(s)?'on':''}" data-a="sym" data-s="${s}">${s}</button>`).join('')}</div>
  <p class="hint">Загальні підказки, не медична порада.</p></div>
 <div class="g3"><div class="card"><div class="ch"><span class="eb"><i>(02)</i> Тренування на тиждень</span></div>${DN.map((n,i)=>{const w=W[i]||{t:'',done:false},d=addD(wk,i),p=cycInfo(d);return `<div class="wo"><b style="${d===t0?'color:var(--acct)':''}">${n} ${pd(d).getDate()}</b><input class="in" data-i="wo" data-n="${i}" value="${esc(w.t)}" placeholder="відпочинок"><input type="checkbox" data-c="wodone" data-n="${i}" ${w.done?'checked':''} aria-label="Виконано">${p?`<small>${PH[p.ph].n.toLowerCase()} фаза</small>`:''}</div>`}).join('')}</div>
 <div class="card"><div class="ch"><span class="eb"><i>(03)</i> Вода і харчування</span></div><p class="eb3" style="margin-top:0">Вода · ${wa*250} мл з ${H.goal*250}</p>
  <div class="glass">${[...Array(H.goal)].map((_,i)=>`<button class="${i<wa?'on':''}" data-a="water" data-n="${i+1}" aria-label="${i+1} склянок"></button>`).join('')}</div>
  <p class="eb3">Що я їла сьогодні</p><ul class="list">${ml.map(x=>`<li class="trow"><div class="tt"><em style="margin:0 8px 0 0">${esc(x.k)}</em><span>${esc(x.t)}</span></div><button class="ic" data-a="mdel" data-id="${x.id}" aria-label="Видалити">×</button></li>`).join('')||'<li class="empty">Ще нічого не записано</li>'}</ul>
  <div class="addrow"><select id="mk" aria-label="Прийом їжі">${['Сніданок','Обід','Вечеря','Перекус'].map(k=>`<option>${k}</option>`).join('')}</select><input class="in" id="in-meal" data-enter="addMeal" placeholder="Що саме"><button class="btn sm" data-a="go" data-t="in-meal">Додати</button></div>
  ${ci?`<p class="hint">Підказка фази: ${PH[ci.ph].eat}</p>`:''}</div></div>`}

/* ---------- РОЗДІЛИ ---------- */
const SUB={};

const nodesOf=s=>s.subs.flatMap(x=>[x,...(x.kids||[])]);
const itemsOf=s=>nodesOf(s).flatMap(x=>x.items||[]);
const subItems=x=>[...(x.items||[]),...(x.kids||[]).flatMap(k=>k.items||[])];
function splitTop(str){const out=[];let cur='',dep=0;for(const ch of String(str)){if('([{（'.includes(ch))dep++;if(')]}）'.includes(ch))dep=Math.max(0,dep-1);if((ch===','||ch===';')&&dep===0){out.push(cur);cur=''}else cur+=ch}out.push(cur);return out.map(x=>x.trim()).filter(Boolean)}
function parseSubs(str){return splitTop(str).map(p=>{const m=p.match(/^(.*?)\s*[([{（](.*)[)\]}）]?\s*$/);if(m&&m[1].trim()){const kids=splitTop(m[2].replace(/[)\]}）]\s*$/,'')).map(k=>k.replace(/[()]/g,'').trim()).filter(Boolean);return{name:m[1].trim(),kids}}return{name:p.replace(/[()]/g,'').trim(),kids:[]}}).filter(x=>x.name)}
const mkNode=n=>({id:uid(),name:n,notes:'',items:[]});
function addSubsTo(s,str){let last=null;for(const{name,kids}of parseSubs(str)){let sb=s.subs.find(x=>x.name.toLowerCase()===name.toLowerCase());if(!sb){sb=mkNode(name);s.subs.push(sb)}
 if(kids.length){sb.kids=sb.kids||[];for(const k of kids)if(!sb.kids.some(x=>x.name.toLowerCase()===k.toLowerCase()))sb.kids.push(mkNode(k))}last=sb}return last}
let KID={},ITD='';
const leafOf=sb=>{if(!sb||!(sb.kids&&sb.kids.length))return sb;if(KID[sb.id]===sb.id&&sb.items.length)return sb;return sb.kids.find(k=>k.id===KID[sb.id])||(sb.items.length?sb:sb.kids[0])};

/* ---------- синхронізація задач розділу з пунктами ---------- */
const isSmart=n=>!!n&&/^\s*(сьогодні|today|сегодня)\s*$/i.test(n.name);
const leavesOf=s=>s.subs.flatMap(x=>x.kids&&x.kids.length?x.kids:[x]);
function defLeaf(s,pref){const L=leavesOf(s).filter(n=>!isSmart(n));if(pref&&!isSmart(pref)&&L.includes(pref))return pref;return L.find(n=>/todo|справи|задачі/i.test(n.name))||L[0]||null}
function ensureLeaf(s){let l=defLeaf(s);if(!l){l=mkNode('TODO');s.subs.push(l)}return l}
function smartItems(s){const t0=today();return itemsOf(s).filter(i=>i.due===t0||(i.rt&&(r=>r&&repHit(r,t0))(S.day.routines.find(x=>x.id===i.rt))))}
const itemByIid=iid=>{for(const s of S.sec.list)for(const n of nodesOf(s)){const it=(n.items||[]).find(x=>x.id===iid);if(it)return it}return null};
function syncSecTasks(){const t0=today(),ids=new Set(S.sec.list.map(s=>s.id));let ch=false;
 for(const[d,D]of Object.entries(S.day.days)){if(d<t0)continue;for(const tk of D.tasks||[]){if(!tk.sec||!ids.has(tk.sec))continue;if(tk.iid&&itemByIid(tk.iid))continue;const s=S.sec.list.find(x=>x.id===tk.sec),l=ensureLeaf(s),it={id:uid(),t:tk.t,st:tk.done?2:0,due:d};if(tk.min)it.min=tk.min;l.items.push(it);tk.iid=it.id;ch=true}}
 for(const r of S.day.routines){if(!r.sec||!ids.has(r.sec))continue;if(r.iid&&itemByIid(r.iid))continue;const s=S.sec.list.find(x=>x.id===r.sec),l=ensureLeaf(s),it={id:uid(),t:r.t,st:0,rt:r.id};if(r.min)it.min=r.min;l.items.push(it);r.iid=it.id;ch=true}
 if(ch){save('sec');save('day')}}
function pSec(id){try{syncSecTasks()}catch(e){}const s=S.sec.list.find(x=>x.id===id);if(!s)return'<div class="card"><p>Розділ не знайдено.</p><a href="#home">На головну</a></div>';
 const top=s.subs.find(x=>x.id===SUB[id])||s.subs[0],sub=leafOf(top),SM=isSmart(sub),LI=sub?(SM?smartItems(s):sub.items):[],items=itemsOf(s),dn=items.filter(i=>i.st===2).length,st=ST[s.st]||ST.work,fw=focusWeek().r[id]||0;
 const HS=hdrOf(id,s.name);return hero('<i>(07)</i> Проєкт',esc(HS.t),esc(s.desc||''),[[`${dn}/${items.length}`,st[2]],[items.length?Math.round(dn/items.length*100)+'%':'—','прогрес'],[items.filter(i=>i.st===1).length,st[1]],[fmtH(fw),'фокус за тиждень']],esc(HS.s))+secToday(id)
 +`<div class="tabs">${s.subs.map(x=>{const a=isSmart(x)?smartItems(s):subItems(x);return `<button class="${top&&x.id===top.id?'on':''}" data-a="sub" data-s="${id}" data-id="${x.id}">${esc(x.name)}${x.kids&&x.kids.length?' ▾':''} <span style="opacity:.6">${a.filter(i=>i.st===2).length}/${a.length}</span></button>`}).join('')}<input class="in" style="width:200px;min-height:44px" data-enter="addSub" data-s="${id}" placeholder="+ підрозділ" title="Можна з підпідрозділами: Покупки(Побут, Довгострокові)"></div>
 ${top&&top.kids&&top.kids.length?`<div class="stabs ktabs">${top.items.length&&top.kids&&top.kids.length?`<button class="${sub===top?'on':''}" data-a="kid" data-p="${top.id}" data-id="${top.id}">Загальне <span class="kc">${top.items.length}</span></button>`:''}${(top.kids||[]).map(k=>{const a=isSmart(k)?smartItems(s):k.items;return `<button class="${sub&&sub.id===k.id?'on':''}" data-a="kid" data-p="${top.id}" data-id="${k.id}">${esc(k.name)} <span class="kc">${a.filter(i=>i.st===2).length}/${a.length}</span></button>`}).join('')}<input class="in" data-enter="addKid" data-s="${id}" data-p="${top.id}" placeholder="+ у «${esc(top.name)}»"></div>`:''}
 ${sub?`<div class="g3 secg"><div class="card"><div class="ch"><span class="eb">${sub!==top?esc(top.name)+' · ':''}${esc(sub.name)}${SM?' · авто':''}</span><span class="sp"></span>${delBtn('sub:'+sub.id,'delSub',`data-s="${id}"`)}</div>
  <div class="bar" style="margin-bottom:10px"><i style="width:${LI.length?LI.filter(i=>i.st===2).length/LI.length*100:0}%"></i></div>
  ${SM?'<p class="hint" style="margin:0 0 6px">Автоматично: усі пункти розділу на сьогодні — з датою на сьогодні або з повторенням.</p>':''}<ul class="list secl">${LI.map(i=>`<li class="trow ${i.st===2?'done':''}"><button class="mini" style="min-width:7.5em;${i.st===1?'background:var(--cream);color:var(--ink)':i.st===2?'background:var(--pri2);color:var(--onpri)':''}" data-a="ist" data-s="${id}" data-id="${i.id}">${st[i.st]}</button>${(()=>{const r=i.rid&&S.res.items.find(x=>x.id===i.rid);return r?`<button class="rthumb" data-a="openRes" data-id="${r.id}" title="Відкрити книгу і її слова">${resCover(r,'rmini')}</button>`:''})()}<div class="tt"><span class="tte" data-a="teOpenS" data-s="${id}" data-id="${i.id}">${esc(i.t)}</span>${(()=>{const r=i.rt&&S.day.routines.find(x=>x.id===i.rt);return r?`<small class="rpl">↻ ${esc(repLabel(r))}</small>`:i.due?`<small class="rpl">📅 ${pd(i.due).toLocaleDateString('uk-UA',{day:'numeric',month:'short'})}</small>`:''})()}${i.min?`<small>${i.min} хв</small>`:''}${i.rid&&S.res.items.find(x=>x.id===i.rid)?`<small>${(n=>n+' '+pl(n,['слово','слова','слів']))(rWords(S.res.items.find(x=>x.id===i.rid)).length)} · <a href="#lang" data-a="openRes" data-id="${i.rid}">відкрити</a></small>`:''}</div><button class="ic" data-a="planIt" data-s="${id}" data-id="${i.id}" data-t="${esc(i.t)}" title="Додати в план на сьогодні" aria-label="В план на сьогодні">＋</button><button class="ic" data-a="teOpenS" data-s="${id}" data-id="${i.id}" title="Налаштувати: дата, повторення, категорія" aria-label="Налаштувати пункт">${svg('gear')}</button><button class="ic" data-a="idelS" data-s="${id}" data-id="${i.id}" aria-label="Видалити">×</button></li>`).join('')||'<li class="empty">Додай перший пункт</li>'}</ul>
  <div class="addrow secadd"><input class="in" id="in-item" data-enter="addItem" data-s="${id}" placeholder="Новий пункт, напр. «Розклад 15 хв»"><div class="dqk"><button class="pill ${ITD===today()?'on':''}" data-a="itemToday" title="Поставити на сьогодні">Сьогодні</button><button class="pill ${ITD&&ITD!==today()?'on':''}" data-a="itemCal" title="Обрати дату">📅 ${ITD&&ITD!==today()?ddm(ITD):'Дата'}</button><input type="date" id="itd" class="hdate" data-c="itemDate" value="${ITD||''}" tabindex="-1" aria-label="Дата пункту">${ITD?`<button class="ic" data-a="itemNoDate" title="Без дати" aria-label="Прибрати дату">×</button>`:''}</div><button class="btn sm" data-a="go" data-t="in-item">Додати</button></div>
  ${ITD?`<p class="hint" style="margin:4px 0 0">Нові пункти стануть у план на <b>${ITD===today()?'сьогодні':ddm(ITD)}</b> і зʼявляться в «Сьогодні» цього розділу в цей день.</p>`:''}
  <p class="hint">Статус змінюється натиском: ${st.join(' → ')} · ＋ кладе пункт у план на сьогодні · ⚙ — дата і повторення · підпідрозділи: «+ підрозділ» з дужками, напр. Цілі(Сила, Біг)</p></div>
  <div class="card"><div class="ch"><span class="eb">Нотатки</span></div><textarea style="min-height:220px" data-i="snote" data-s="${id}" placeholder="Ідеї, посилання, прогрес…">${esc(sub.notes)}</textarea>
  <button class="btn gh sm" style="margin-top:10px" data-a="focusSec" data-s="${id}">${svg('play')} Фокус на «${esc(s.name)}»</button></div></div>`:'<div class="card"><p class="empty">Додай перший підрозділ вище.</p></div>'}
 <div class="row" style="justify-content:flex-end"><span class="hint" style="margin:0">Керування розділом</span><button class="btn gh sm" data-a="secRen" data-s="${id}">Перейменувати</button>${DEL==='sec:'+id?`<button class="btn acc sm" data-a="delSec" data-key="sec:${id}">Так, видалити розділ</button>`:`<button class="btn gh sm" data-a="delSec" data-key="sec:${id}">Видалити розділ</button>`}</div>`}
function pNew(){return hero('<i>(+)</i> Новий','Свій розділ','Подорожі, рецепти, курс, колекція — що завгодно',[[S.sec.list.length,'розділів зараз']])
 +`<div class="card" style="max-width:640px"><p class="eb3" style="margin-top:0">Назва</p><input class="in" id="ns-n" placeholder="Напр. Подорожі">
 <p class="eb3">Короткий опис</p><input class="in" id="ns-d" placeholder="Куди хочу і що вже побачила">
 <p class="eb3">Підрозділи через кому</p><input class="in" id="ns-s" placeholder="Сьогодні, TODO, Покупки(Побут, Довгострокові)"><p class="hint" style="margin:4px 0 0">У дужках — підпідрозділи: <b>Покупки(Побут, Довгострокові)</b>. Їх можна додати й пізніше.</p>
 <p class="eb3">Статуси пунктів</p><select id="ns-t">${Object.entries(ST).map(([k,a])=>`<option value="${k}">${a.join(' → ')}</option>`).join('')}</select>
 <div class="row" style="margin-top:18px"><button class="btn" data-a="newSec">Створити розділ</button></div></div>`}


/* ---------- теми і налаштування ---------- */
const BUILTIN=[{id:'christmas',name:'Christmas',builtin:true,colors:['#c33149','#a8c256','#f3d9b1','#c29979','#a22522','#386641'],roles:{pri:5,lime:1,acc:0,red:4,tan:3,cream:2}},
 {id:'peachy',name:'Peachy Delight',builtin:true,colors:['#d8e2dc','#ffe5d9','#ffcad4','#f4acb7','#9d8189'],roles:{pri:4,lime:3,acc:0,red:4,tan:2,cream:1}}];
const ROLES=[['pri','Головний','Кнопки, активний пункт меню, перемикачі, сьогоднішній день у календарі, великі заголовки, таймер'],
 ['lime','Прогрес','Смужки прогресу, закриті дні й кільця в календарі, крапки задач, вода в склянках, верх таймера'],
 ['acc','Акцент','Номери блоків (01), лічильники в меню, публікації й Instagram, клубочок, відблиск у таймері'],
 ['red','Другий акцент','Приписка «hello, beautiful», кнопка «Вручну», YouTube, підтвердження видалення'],
 ['tan','Теплий','Теги в задачах, котик, дні відпочинку, монетка балів, підписи'],
 ['cream','Фон','Фон сторінки й полів, середина градієнтів у шапках, вечірній підсумок']];
const hx=h=>{h=String(h).replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0)};
const toHex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const mixc=(a,b,t)=>{const x=hx(a),y=hx(b);return toHex(x.map((v,i)=>v+(y[i]-v)*t))};
const lum=h=>{const c=hx(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const onCol=h=>cr(h,'#ffffff')>=3?'#ffffff':'#2b221c';
const safe=(h,bg,to,min=4.5)=>{let c=h;for(let i=0;i<24&&cr(c,bg)<min;i++)c=mixc(c,to,.12);return c};
const allPals=()=>[...BUILTIN,...(S.set.custom||[])];
const palOf=id=>allPals().find(p=>p.id===id)||BUILTIN[0];
const roleHex=(p,r)=>{const v=p.roles[r];return typeof v==='number'?(p.colors[v]||'#888888'):(v||'#888888')};
function themeVars(p){const g=r=>roleHex(p,r),P=g('pri'),L=g('lime'),A=g('acc'),R=g('red'),T=g('tan'),C=g('cream');
 const W='#ffffff',INK='#2b221c',CD='#221d18',BD='#17130f',ld=(a,b)=>`light-dark(${a},${b})`;
 const pD=safe(P,CD,W),aD=safe(A,CD,W),rD=safe(R,CD,W),tD=safe(T,CD,W);
 return{'--pri':ld(P,pD),'--pri2':ld(P,pD),'--onpri':ld(onCol(P),onCol(pD)),'--prit':ld(safe(P,W,'#000000'),pD),
 '--lime':L,'--onlime':onCol(L),'--acc':ld(A,aD),'--onacc':ld(onCol(A),onCol(aD)),'--acct':ld(safe(A,W,'#000000'),aD),
 '--red':ld(R,rD),'--onred':ld(onCol(R),onCol(rD)),'--redt':ld(safe(R,W,'#000000'),rD),
 '--tan':T,'--tanbg':ld(mixc(T,W,.72),mixc(T,BD,.7)),'--tanink':ld(safe(mixc(T,INK,.3),W,'#000000'),tD),
 '--cream':ld(C,mixc(C,BD,.72)),'--bg':ld(mixc(C,W,.5),BD),'--soft':ld(mixc(C,W,.74),'#2b241e'),'--soft2':ld(mixc(C,W,.38),'#3a3128'),'--line':ld(mixc(mixc(C,T,.15),W,.42),'#3a3129'),
 '--pink':ld(mixc(A,W,.84),mixc(A,BD,.72)),'--pinkink':ld(safe(A,W,'#000000'),aD),'--mut':ld(safe(mixc(T,INK,.35),W,'#000000',4.5),'#c2a88c')}}
const varStyle=p=>Object.entries(themeVars(p)).map(([k,v])=>`${k}:${v}`).join(';');
function applyTheme(){const vs=themeVars(palOf(S.set.active)),st=document.documentElement.style;for(const k in vs)st.setProperty(k,vs[k]);applyLook()}
/* ---------- вигляд «Сад і Оксамит»: окремі файли, вмикаються лише за вибором; «Класичний» нічого з них не завантажує ---------- */
function applyLook(){const g=S.set.look==='garden',de=document.documentElement;de.dataset.look=g?'garden':'classic';
 if(!g){delete de.dataset.mood;return}
 de.dataset.gm=S.set.gmood||'auto';
 if(!document.getElementById('gcss')){const f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Prata&family=Nunito:wght@500;600;700;800;900&display=swap';document.head.appendChild(f);
  const l=document.createElement('link');l.id='gcss';l.rel='stylesheet';l.href='css/garden.css?v=8';document.head.appendChild(l);
  const sc=document.createElement('script');sc.src='js/garden.js?v=6';sc.defer=true;document.body.appendChild(sc)}
 if(window.GARDEN)GARDEN.mood()}
let SEL=null,REN=null;
function lookCard(){const g=S.set.look==='garden',gm=S.set.gmood||'auto';
 const opt=(k,on,bg,t,s)=>`<button data-a="look" data-k="${k}" aria-pressed="${on}" style="text-align:left;border-radius:22px;padding:10px;border:2px solid ${on?'var(--pri2)':'var(--line)'};background:var(--card);cursor:pointer;display:grid;gap:6px"><span style="height:78px;border-radius:14px;background:${bg};display:block"></span><b>${t}</b><small style="color:var(--mut)">${s}</small></button>`;
 return `<div class="card"><div class="ch"><span class="eb"><i>(✦)</i> Вигляд</span><span class="sp"></span><small>Можна перемкнути будь-коли — дані й функції ті самі</small></div>
 <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${opt('classic',!g,'linear-gradient(#f8efdf 0 0) padding-box,#f8efdf;box-shadow:inset 0 0 0 10px #f8efdf,inset 0 0 0 40px #fff','Класичний','теперішній вигляд')}${opt('garden',g,'linear-gradient(180deg,#a9d4f0,#fbe9d7 52%,#9cc58a 53%,#5f9653 100%)','Сад і Оксамит','живий сад, скло й анімації')}</div>
 ${g?`<div class="hmode" style="margin-top:12px"><span>Настрій</span><div class="seg">${[['auto','Авто: сад удень, оксамит увечері'],['day','Завжди сад'],['night','Завжди оксамит']].map(([k,t])=>`<button class="${gm===k?'on':''}" data-a="gmood" data-k="${k}">${t}</button>`).join('')}</div></div>`:''}</div>`}
function pSet(){const act=palOf(S.set.active),p=palOf(SEL||S.set.active),ro=p.builtin,N=S.set.name;
 const roleCell=r=>{const v=p.roles[r];return `<div class="dots8">${p.colors.map((c,i)=>`<button class="dot8 ${v===i?'on':''}" style="background:${c}" data-a="roleSet" data-r="${r}" data-n="${i}" ${ro?'disabled':''} aria-label="${c}" title="${c}"></button>`).join('')}${ro?'':`<label class="dot8 cus ${typeof v==='string'?'on':''}" title="Свій колір" style="${typeof v==='string'?`background:${v}`:''}"><input type="color" value="${roleHex(p,r)}" data-c="roleHex" data-r="${r}" aria-label="Свій колір"></label>`}</div>`};
 const prv={pri:'<button class="btn sm">Кнопка</button><span class="pill on">активне</span>',lime:'<div class="bar"><i style="width:65%;background:var(--lime)"></i></div><span class="cdd full" style="min-height:0"><span class="n" style="width:28px;height:28px">6</span></span>',
  acc:'<span class="eb"><i>(01)</i></span><span class="badge" style="margin:0">11</span><span class="pc" style="width:auto;margin:0">Рілс</span>',red:'<span style="font-family:var(--script);color:var(--redt);font-size:22px">hello</span><span class="tdark" style="min-height:34px;padding:0 12px;border-radius:12px;font-size:13px">Вручну</span>',
  tan:'<span class="tt"><em style="margin:0">Письмо</em></span><span class="pts" style="padding:4px 10px"><i></i>66</span>',cream:'<span style="display:inline-block;width:110px;height:36px;border-radius:10px;background:var(--bg);border:1.5px solid var(--line)"></span>'};
 return hero('<i>(⚙)</i> Налаштування акаунта','Налаштування',`Кольори, палітри й підписи для акаунта ${esc(N.logo)}. Зберігаються окремо для кожного акаунта.`,[[allPals().length,pl(allPals().length,['палітра','палітри','палітр'])],[esc(act.name),'активна палітра']])
 +lookCard()+`<div class="card"><div class="ch"><span class="eb"><i>(01)</i> Палітри</span><span class="sp"></span><small>Вбудовані палітри можна скопіювати й змінити копію</small></div>
 <div class="pals">${allPals().map(x=>`<div class="pal ${x.id===p.id?'sel':''}" data-a="palSel" data-id="${x.id}"><div class="strip">${x.colors.map(c=>`<i style="background:${c}"></i>`).join('')}</div>
  ${REN===x.id?`<input class="in" id="ren-pal" value="${esc(x.name)}" data-enter="palRen" data-id="${x.id}" aria-label="Назва палітри">`:`<b>${esc(x.name)}${x.id===S.set.active?' <span class="cnt" style="background:var(--pri2);color:var(--onpri)">активна</span>':''}${x.builtin?' <span class="cnt">вбудована</span>':''}</b>`}
  <div class="acts">${x.id===S.set.active?'':`<button class="btn sm" data-a="palApply" data-id="${x.id}">Застосувати</button>`}<button class="pill" data-a="palCopy" data-id="${x.id}">Копіювати</button>${x.builtin?'':`<button class="pill" data-a="palRenOpen" data-id="${x.id}">Перейменувати</button>${delBtn('pal:'+x.id,'palDel')}`}</div></div>`).join('')}</div></div>
 <div class="card"><div class="ch"><span class="eb"><i>(02)</i> Кольори палітри «${esc(p.name)}»</span><span class="sp"></span>${ro?'<small>Щоб змінити, натисни «Копіювати»</small>':`<button class="pill" data-a="colAdd">${svg('plus')} колір</button>`}</div>
 <div class="swl">${p.colors.map((c,i)=>{const used=ROLES.filter(([r])=>p.roles[r]===i).map(x=>x[1].toLowerCase());return `<div class="swe"><input type="color" value="${c}" data-c="colPick" data-i="colLive" data-n="${i}" ${ro?'disabled':''} aria-label="Колір ${i+1}"><div style="flex:1"><input class="in" value="${c}" data-c="colHex" data-n="${i}" ${ro?'readonly':''} aria-label="Код кольору ${i+1}"><small>${used.length?used.join(', '):'поки ніде'}</small></div>${ro||p.colors.length<2?'':`<button class="ic" data-a="colDel" data-n="${i}" aria-label="Прибрати колір">×</button>`}</div>`}).join('')}</div></div>
 <div class="card"><div class="ch"><span class="eb"><i>(03)</i> Де який колір</span><span class="sp"></span><small>${ro?'Вбудована палітра — лише перегляд':'Обери колір з палітри або свій'}</small></div>
 <div class="scroll"><table class="roles"><thead><tr><th>Роль</th><th>Де видно</th><th>Колір</th><th>Як виглядає</th></tr></thead><tbody>
 ${ROLES.map(([r,n,d])=>`<tr><td style="width:10em"><b>${n}</b><small style="font-family:ui-monospace,monospace">${roleHex(p,r)}</small></td><td><small style="color:var(--ink)">${d}</small></td><td>${roleCell(r)}</td><td style="${p.id===act.id?'':varStyle(p)}"><div class="prv">${prv[r]}</div></td></tr>`).join('')}</tbody></table></div></div>
 <div class="card"><div class="ch"><span class="eb"><i>(04)</i> Попередній перегляд «${esc(p.name)}»</span><span class="sp"></span>${p.id===S.set.active?'<small>Ця палітра вже на всьому кабінеті</small>':`<button class="btn sm" data-a="palApply" data-id="${p.id}">Застосувати до кабінету</button>`}</div>
 <div class="prev" style="${varStyle(p)}"><div class="jr" style="padding:0"><span class="eb"><i>(10)</i> Журнал</span><div class="scr" style="font-size:26px;margin-top:4px">hello, beautiful</div><h1 style="font-size:40px">Доброго дня</h1></div>
  <div class="card"><div class="row"><span class="eb"><i>(01)</i> План</span><span class="sp"></span><span class="cnt">2/3</span></div><div class="bar" style="margin:12px 0"><i style="width:66%"></i></div>
  <div class="row"><button class="btn sm">Додати</button><button class="btn acc sm">Почався сьогодні</button><span class="pill on">Сьогодні</span><span class="tt"><em style="margin:0">Письмо</em></span><span class="badge" style="margin:0">11</span><span class="pts" style="padding:4px 10px"><i></i>66 балів</span></div></div>
  <div class="card timer" style="padding:16px"><div class="row"><b style="font-family:var(--serif);font-size:22px;text-transform:uppercase">Таймер фокусу</b><span class="sp"></span><span class="tdark" style="min-height:38px">Вручну</span></div></div></div></div>
 <div class="card" id="paths"><div class="ch"><span class="eb"><i>(05)</i> Шлях дня</span><span class="sp"></span><label class="pill" style="cursor:pointer"><input type="checkbox" data-c="pathDaily" ${(S.set.path||{}).mode==='daily'?'checked':''} style="width:18px;height:18px"> щодня випадковий</label><button class="btn sm" data-a="pathNext">🎲 Запропонувати ще</button></div>
 <p class="hint" style="margin:-4px 0 14px">Хто йде до цілі, поки ти закриваєш задачі на Головній. Обери свій або натискай «Запропонувати ще».</p>
 <div class="pths">${PATHS.map(x=>{const on=x.id===curPath().id;return `<button class="pth ${on?'sel':''}" data-a="pathSet" data-id="${x.id}"><div class="cat mini">${x.t(false).replace('class="kit"','class="kit" style="left:calc((100% - 96px) * .35)"')}${x.g}</div><b>${x.name}</b><span>${esc(x.m[1])}</span>${on?'<span class="cnt" style="background:var(--pri2);color:var(--onpri);justify-self:start">обрано</span>':''}</button>`}).join('')}</div></div>
 <div class="card"><div class="ch"><span class="eb"><i>(06)</i> Профіль</span><span class="sp"></span><small>Як кабінет звертається до тебе</small></div>
 <div class="g3"><label class="hint" style="display:grid;gap:4px;margin:0">Звертання в привітанні<input class="in" data-i="nm" data-k="greet" value="${esc(N.greet)}" placeholder="Анастасіє"></label>
 <label class="hint" style="display:grid;gap:4px;margin:0">«Журнал …»<input class="in" data-i="nm" data-k="journal" value="${esc(N.journal)}" placeholder="Анастасії"></label>
 <label class="hint" style="display:grid;gap:4px;margin:0">Логотип у меню<input class="in" data-i="nm" data-k="logo" value="${esc(N.logo)}" placeholder="anastasiia"></label></div></div>${secColCard()}${fbCard()}`}


function secColCard(){const t0=today();
 return `<div class="card"><div class="ch"><span class="eb"><i>(08)</i> Розділи і кольори</span><span class="sp"></span><small>Розділ задачі = пункт меню зліва</small></div>
 <div class="hmode"><span>Формат часу</span><div class="seg"><button class="${!h12()?'on':''}" data-a="timeFmt" data-k="24">24 години · 18:30</button><button class="${h12()?'on':''}" data-a="timeFmt" data-k="12">AM/PM · 6:30 PM</button></div></div>
 <div class="hmode"><span>Шапка всередині розділу</span><div class="seg"><button class="${S.set.heroMode!=='sec'?'on':''}" data-a="heroMode" data-k="theme">Як тема — однакова для всіх</button><button class="${S.set.heroMode==='sec'?'on':''}" data-a="heroMode" data-k="sec">Кольором розділу</button></div></div>
 <div class="hprev">${['theme','sec'].map(k=>`<div class="hp ${k}" style="--sc:${secColor('hobby')}"><small>${k==='theme'?'як тема':'кольором розділу'}</small><b>ХОБІ</b><i>1/6</i></div>`).join('')}</div>
 <p class="hint" style="margin-top:0">Кожна задача належить пункту меню (або «Моїм задачам»). Колір розділу — це смужка біля задач у плані, тижні, календарі й «Усіх завданнях». Новий розділ — через «＋ Свій розділ» у меню. Порожні поля шапки = назва розділу.</p>
 <div class="catl">${FSEC().filter(x=>x[0]!=='other').map(([id,n])=>{const c=secColor(id);return `<div class="catr" style="--cc:${c}"><label class="catsw" title="Змінити колір"><i></i><input type="color" value="${c}" data-c="secC" data-id="${id}" aria-label="Колір розділу ${esc(n)}"></label><b style="flex:1 1 140px">${esc(n)}</b>${id==='lang'?'<small class="hint" style="margin:0;flex:1 1 100%;order:9">У Мовах шапка показує назву обраної мови.</small>':`<div class="hdrin" style="order:9"><label><span>Назва в шапці</span><input class="in" data-i="hdrT" data-id="${id}" value="${esc(((S.set.hdr||{})[id]||{}).t||'')}" placeholder="${esc(n)}"></label><label><span>Рукописний підпис</span><input class="in scrin" data-i="hdrS" data-id="${id}" value="${esc(((S.set.hdr||{})[id]||{}).s||'')}" placeholder="${esc(n)}"></label></div>`}<div class="catpal">${CATC.map(x=>`<button style="background:${x}" data-a="secPick" data-id="${id}" data-c="${x}" aria-label="Колір ${x}" class="${x===c?'on':''}"></button>`).join('')}</div></div>`}).join('')}</div></div>`}
function catCard(){const C=S.set.cats||[],used=id=>S.day.routines.filter(r=>r.cat===id).length+Object.values(S.day.days).reduce((n,D)=>n+D.tasks.filter(x=>x.cat===id).length,0);
 return `<div class="card"><div class="ch"><span class="eb"><i>(08)</i> Категорії задач</span><span class="sp"></span><small>Колір смужки біля задач у плані, тижні й календарі</small></div>
 <div class="catl">${C.map(c=>`<div class="catr" style="--cc:${c.c}"><label class="catsw" title="Змінити колір"><i></i><input type="color" value="${c.c}" data-c="catC" data-id="${c.id}" aria-label="Колір категорії ${esc(c.n)}"></label><input class="in" value="${esc(c.n)}" data-i="catN" data-id="${c.id}" aria-label="Назва категорії"><div class="catpal">${CATC.map(x=>`<button style="background:${x}" data-a="catPick" data-id="${c.id}" data-c="${x}" aria-label="Колір ${x}" class="${x===c.c?'on':''}"></button>`).join('')}</div><small>${used(c.id)} задач</small>${delBtn('cat:'+c.id,'catDel')}</div>`).join('')}</div>
 <div class="addrow"><input class="in" id="cat-new" placeholder="Нова категорія, напр. «Сімʼя»" data-enter="catAdd"><button class="btn sm" data-a="go" data-t="cat-new">Додати</button></div></div>`}
const editPal=()=>{const p=palOf(SEL||S.set.active);return p.builtin?null:p};
function afterPal(p,full=true){save('set');if(p.id===S.set.active)applyTheme();if(full)render()}

const stkR=()=>route()==='blog'&&BV==='cf'?'blog-cf':route();
/* ---------- стікери ---------- */
const STK_CDN='https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/';
const STK_THEMES=[['🎄','christmas','christmas,santa,snowman,wrapped gift,bell celebration,candle,deer,snowflake,cookie,mitten,sled,christmas tree,firework,sparkles,ribbon,gingerbread,star'],['❄️','зима','snowflake,snowman,cold face,mitten,scarf,ice skate,skis,snow,sled,penguin,polar bear'],['🌸','квіти','flower,blossom,rose,tulip,hibiscus,sunflower,bouquet,lotus,hyacinth,seedling,herb,four leaf clover,leaf'],['☕','кава','coffee,hot beverage,teacup,croissant,shortcake,cookie,doughnut,bagel,waffle,mate,teapot'],['🔮','магія','crystal ball,magic wand,sparkles,crescent moon,candle,hamsa,nazar,mage,fairy,joker,flower playing cards,game die,star'],['🌙','місяць','moon,crescent,star,night,comet,milky way,ringed planet'],['🐱','кіт','cat,kitten,tiger face,lion face,paw prints'],['❤️','серце','heart,love letter,kiss,rose,ribbon,couple'],['📚','книга','book,books,notebook,ledger,scroll,pencil,graduation,bookmark,glasses'],['🎨','мистецтво','artist palette,paintbrush,crayon,framed picture,performing arts,art'],['🍓','фрукти','strawberry,red apple,green apple,cherries,peach,lemon,grapes,watermelon,banana,pear,kiwi,blueberries,mango,pineapple,tangerine'],['✨','зірка','star,sparkles,glowing star,dizzy,shooting star,comet'],['🧶','рукоділля','yarn,thread,knot,sewing needle,scissors,safety pin,coat,mitten'],['🎹','музика','musical,piano,guitar,violin,microphone,headphone,trumpet,saxophone,drum,banjo,accordion'],['🏃','спорт','running,soccer,basketball,tennis,yoga,lotus position,weight lifting,medal,trophy,bicycle,swimming,volleyball'],['🍰','десерт','birthday cake,shortcake,cupcake,pie,candy,lollipop,chocolate,ice cream,doughnut,cookie,custard,honey pot,shaved ice']];
let STK={open:false,tab:'find',q:'',res:[],i:0,idx:null,sel:null,own:null,busy:'',cut:true,outline:true};
const stkDev=()=>innerWidth<860?'m':'d';
const stkSrc=s=>s.startsWith('f:')?STK_CDN+s.slice(2)+'.webp':s;
async function stkIndex(){if(STK.idx)return STK.idx;try{STK.idx=await (await fetch('data/stickers.json')).json()}catch{STK.idx=[]}return STK.idx}
async function stkSearch(q){const idx=await stkIndex();q=norm(q).trim();const th=STK_THEMES.find(x=>x[1]===q);let r=[];
 if(th){const ws=th[2].split(',');r=idx.filter(([,k])=>ws.some(t=>new RegExp('(^|\\s)'+t).test(k)))}
 else if(q){const ts=q.split(/\s+/);r=idx.filter(([,k])=>ts.every(t=>k.includes(t)));if(!r.length)r=idx.filter(([,k])=>ts.some(t=>t.length>2&&k.includes(t)))}
 if(!q)r=shuf(idx);else if(th)r=shuf(r);STK.res=q?r:r.slice(0,200);STK.i=0;STK.q=q;stkPanel()}
function stkLayer(){let L=document.getElementById('stkl');const app=document.querySelector('.app');if(!app)return;if(!L){L=document.createElement('div');L.id='stkl';app.appendChild(L)}
 const r=stkR(),d=stkDev(),items=S.stk.hide?[]:S.stk.items.filter(x=>x.r===r&&x.dev===d);
 L.innerHTML=items.map(x=>`<div class="stkr ${STK.sel===x.id?'sel':''}" data-sid="${x.id}" style="left:${x.x}px;top:${x.y}px;width:${x.w}px;transform:rotate(${x.rot||0}deg)"><img src="${esc(stkSrc(x.src))}" alt="" draggable="false">${STK.sel===x.id?`<button class="sh del" data-sh="del" aria-label="Видалити стікер">×</button><button class="sh rot" data-sh="rot" aria-label="Повернути">⟳</button><button class="sh siz" data-sh="siz" aria-label="Змінити розмір">⤡</button><button class="sh up" data-sh="up" aria-label="Наперед">⇡</button>`:''}</div>`).join('')}
function stkPanel(){let P=document.getElementById('stkp');if(!STK.open){if(P)P.remove();return}if(!P){P=document.createElement('div');P.id='stkp';document.body.appendChild(P)}
 const cur=STK.res[STK.i],n=S.stk.items.filter(x=>x.r===stkR()&&x.dev===stkDev()).length,inClaude=!!window.claude;
 P.innerHTML=`<div class="stkh"><b class="serif" style="font-size:24px">Стікери</b><span class="sp"></span><button class="ic" data-a="stkClose" aria-label="Закрити">×</button></div>
 <div class="seg" style="margin-bottom:12px"><button class="${STK.tab==='find'?'on':''}" data-a="stkTab" data-k="find">Пошук</button><button class="${STK.tab==='own'?'on':''}" data-a="stkTab" data-k="own">Своя картинка</button></div>
 ${STK.tab==='find'?`<div class="row"><input class="in" id="stkq" value="${esc(STK.q)}" placeholder="Тема: christmas, квіти, кава…" data-enter="stkGo"><button class="btn sm" data-a="stkGo">Шукати</button></div>
  <div class="chips" style="margin:10px 0">${STK_THEMES.map(([e,t])=>`<button class="chip" data-a="stkTheme" data-t="${t}">${e} ${t}</button>`).join('')}<button class="chip" data-a="stkRand">🎲 випадкові</button></div>
  ${inClaude?'<p class="hint">Стікери з пошуку показуються на сайті (GitHub Pages). Тут, в артефакті, працюють тільки свої картинки.</p>':''}
  ${STK.res.length?`<div class="stkview"><button class="rb" data-a="stkPrev" aria-label="Попередній">${svg('l')}</button><img src="${STK_CDN+cur[0]}.webp" alt="" draggable="false"><button class="rb" data-a="stkNext" aria-label="Наступний">${svg('r')}</button></div>
  <p class="hint" style="text-align:center;margin:4px 0 10px">${STK.i+1} з ${STK.res.length} · ${esc(cur[1].split(' ').slice(0,4).join(' '))}</p>
  <div class="row" style="justify-content:center"><button class="btn" data-a="stkPut" data-src="f:${cur[0]}">Приліпити на сторінку</button><button class="pill" data-a="stkNext">ще ›</button></div>`:STK.q?'<p class="empty">Нічого не знайдено — спробуй інше слово (можна англійською).</p>':'<p class="empty">Напиши тему або обери її вище.</p>'}`
 :`<p class="hint" style="margin-top:0">Збережи картинку з Pinterest чи будь-звідки, а потім обери її тут або встав (Ctrl+V). Кабінет виріже головний об'єкт і зробить стікер.</p>
  <label class="btn" style="cursor:pointer">🖼️ Обрати картинку<input type="file" accept="image/*" data-c="stkFile" style="display:none"></label>
  <div class="row" style="margin-top:10px"><label class="hint" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" data-c="stkCut" ${STK.cut?'checked':''}> вирізати об'єкт</label><label class="hint" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" data-c="stkOut" ${STK.outline?'checked':''}> біла обвідка</label></div>
  ${STK.busy?`<p class="hint" style="font-weight:700">${esc(STK.busy)}</p>`:''}
  ${STK.own?`<div class="stkview own"><img src="${STK.own}" alt=""></div><div class="row" style="justify-content:center"><button class="btn" data-a="stkPut" data-src="own">Приліпити на сторінку</button></div>`:''}`}
 <div class="stkf"><label class="hint" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" data-c="stkHide" ${S.stk.hide?'':'checked'}> показувати стікери</label><span class="sp"></span><span class="hint" style="margin:0">на цій сторінці: ${n}</span></div>
 <p class="hint" style="margin:6px 0 0">Натисни на стікер на сторінці, щоб посунути, повернути ⟳, змінити розмір ⤡ або видалити ×.</p>`;
 if(STK.tab==='find'&&!STK.res.length&&!STK.q)stkSearch('')}
async function stkMake(file){STK.busy='Готую картинку…';STK.own=null;stkPanel();
 try{let blob=file;if(STK.cut){STK.busy='Вирізаю об’єкт… Першого разу завантажується модель (~40 МБ), це може зайняти хвилину.';stkPanel();
   const m=await import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm');blob=await m.removeBackground(file,{progress:(k,c,t)=>{if(t){STK.busy=`Завантажую модель: ${Math.round(c/t*100)}%`;const p=document.querySelector('#stkp .hint[style*="700"]');if(p)p.textContent=STK.busy}}})}
  STK.own=await stkFinish(blob,STK.cut&&STK.outline);STK.busy=''}
 catch(e){STK.busy='Не вдалося вирізати об’єкт — додаю картинку без вирізання.';try{STK.own=await stkFinish(file,false)}catch{STK.busy='Не вдалося прочитати картинку'}}
 stkPanel()}
async function stkFinish(blob,outline){const img=await createImageBitmap(blob);let c=document.createElement('canvas');c.width=img.width;c.height=img.height;let x=c.getContext('2d');x.drawImage(img,0,0);
 const d=x.getImageData(0,0,c.width,c.height).data;let a=c.width,b=c.height,e=0,f=0;for(let yy=0;yy<c.height;yy+=2)for(let xx=0;xx<c.width;xx+=2){if(d[(yy*c.width+xx)*4+3]>20){if(xx<a)a=xx;if(xx>e)e=xx;if(yy<b)b=yy;if(yy>f)f=yy}}
 if(e<=a||f<=b){a=0;b=0;e=c.width;f=c.height}
 const W=e-a,H=f-b,sc=Math.min(1,340/Math.max(W,H)),R=outline?Math.max(4,Math.round(10*sc*Math.max(W,H)/340)):0,cw=Math.round(W*sc)+R*2+4,ch=Math.round(H*sc)+R*2+4;
 const o=document.createElement('canvas');o.width=cw;o.height=ch;const ox=o.getContext('2d');
 if(outline){const s=document.createElement('canvas');s.width=cw;s.height=ch;const sx=s.getContext('2d');sx.drawImage(c,a,b,W,H,R+2,R+2,W*sc,H*sc);sx.globalCompositeOperation='source-in';sx.fillStyle='#fff';sx.fillRect(0,0,cw,ch);
  for(let k=0;k<24;k++){const t=k/24*Math.PI*2;ox.drawImage(s,Math.cos(t)*R,Math.sin(t)*R)}}
 ox.drawImage(c,a,b,W,H,R+2,R+2,W*sc,H*sc);
 let url=o.toDataURL('image/webp',.82);if(!url.startsWith('data:image/webp'))url=o.toDataURL('image/png');return url}
function stkPut(src){const app=document.querySelector('.app').getBoundingClientRect(),w=stkDev()==='m'?110:150,id=uid();
 S.stk.items.push({id,r:stkR(),dev:stkDev(),src,x:Math.round(innerWidth/2-app.left-w/2+(Math.random()*60-30)),y:Math.round(innerHeight/2-app.top-w/2+(Math.random()*60-30)),w,rot:Math.round(Math.random()*16-8)});
 S.stk.hide=false;STK.sel=id;save('stk');stkLayer();if(stkDev()==='m'){STK.open=false;stkPanel()}toast('Стікер приліплено — тягни його куди хочеш')}
let STD=null;
document.addEventListener('pointerdown',e=>{const s=e.target.closest('.stkr');if(!s){if(STK.sel&&!e.target.closest('#stkp')){STK.sel=null;stkLayer()}return}
 const it=S.stk.items.find(x=>x.id===s.dataset.sid);if(!it)return;const h=e.target.closest('[data-sh]');
 if(h&&h.dataset.sh==='del'){S.stk.items=S.stk.items.filter(x=>x!==it);STK.sel=null;save('stk');stkLayer();return}
 if(h&&h.dataset.sh==='up'){S.stk.items=S.stk.items.filter(x=>x!==it).concat(it);save('stk');stkLayer();return}
 e.preventDefault();if(STK.sel!==it.id){STK.sel=it.id;stkLayer()}const el=document.querySelector(`.stkr[data-sid="${it.id}"]`),r=el.getBoundingClientRect();
 STD={it,el,mode:h?h.dataset.sh:'move',sx:e.clientX,sy:e.clientY,x0:it.x,y0:it.y,w0:it.w,cx:r.left+r.width/2,cy:r.top+r.height/2,moved:false};try{el.setPointerCapture(e.pointerId)}catch{}});
document.addEventListener('pointermove',e=>{if(!STD)return;const{it,el}=STD,dx=e.clientX-STD.sx,dy=e.clientY-STD.sy;STD.moved=true;
 if(STD.mode==='move'){it.x=Math.round(STD.x0+dx);it.y=Math.round(STD.y0+dy);el.style.left=it.x+'px';el.style.top=it.y+'px'}
 else if(STD.mode==='siz'){it.w=Math.max(40,Math.min(600,Math.round(STD.w0+Math.max(dx,dy))));el.style.width=it.w+'px'}
 else if(STD.mode==='rot'){it.rot=Math.round(Math.atan2(e.clientY-STD.cy,e.clientX-STD.cx)*180/Math.PI+90);el.style.transform=`rotate(${it.rot}deg)`}});
document.addEventListener('pointerup',()=>{if(STD){if(STD.moved)save('stk');STD=null}});
document.addEventListener('paste',e=>{if(e.target&&e.target.id==='rd-url')setTimeout(()=>{if(/^https?:\/\//i.test(v('rd-url').trim()))A.resFetch()},30)});
document.addEventListener('paste',e=>{if(!STK.open||STK.tab!=='own')return;const f=[...(e.clipboardData||{}).files||[]].find(x=>x.type.startsWith('image/'));if(f){e.preventDefault();stkMake(f)}});

/* ---------- навігація ---------- */
const route=()=>location.hash.slice(1)||'home';
const GEN=()=>[['home','Головна','home'],['week','Тиждень і завдання','week'],['habits','Звички','habits'],['settings','Налаштування','gear'],['rewards','Нагороди','rewards']];
const PRJ=()=>[['lang','Мови','lang'],['blog','Блог і контент','blog'],['health',"Здоров'я",'health'],...S.sec.list.map(s=>['s-'+s.id,s.name,icoOf(s.id)]),['new','Свій розділ','plus']];
function renderNav(){const r=route(),t0=today(),und=dayStat(t0).tot-dayStat(t0).done,due=dueWords().length;
 const bd={week:und,lang:due};
 const a=([k,n,ic])=>{const sid=k.startsWith('s-')?k.slice(2):k,c=secCol(sid);return `<a href="#${k}" class="${r===k?'on':''}"${c?` style="--cc:${c.c}"`:''}>${svg(ic)}${c?'<i class="ndot"></i>':''}<span>${esc(n)}</span>${bd[k]?`<span class="badge">${bd[k]}</span>`:''}</a>`};
 $('#side').innerHTML=`<div class="logo">${esc(S.set.name.logo)}<b>●</b></div><div class="sg">Загальне</div>${GEN().map(a).join('')}<div class="sg">Проєкти</div>${PRJ().map(a).join('')}${FBH&&!FB.user?`<button class="btn sm" data-a="fbIn" style="margin-top:auto;margin-bottom:8px">Увійти через Google</button>`:''}<div class="sync ${SYNC?'ok':''}" id="syncbox" style="${FBH&&!FB.user?'margin-top:0':''}"><i></i><span>${syncText()}</span></div>`;
 const main=['home','week','lang','health'];
 $('#bot').innerHTML=[['home','Головна'],['week','Тиждень'],['lang','Мови'],['health',"Здоров'я"]].map(([k,n])=>`<a href="#${k}" class="${r===k?'on':''}">${svg(k)}${n}</a>`).join('')+`<button data-a="more" class="${main.includes(r)?'':'on'}">${svg('more')}Ще</button>`;
 $('#sheetin').innerHTML=[...GEN(),...PRJ()].map(([k,n,ic])=>`<a href="#${k}">${svg(ic)}${esc(n)}</a>`).join('');
 const n=new Date();$('#dpill').textContent=`${WD[n.getDay()]}, ${dlong(today())}`;document.body.dataset.r=r;$('.mtop').innerHTML=`${esc(S.set.name.logo)}<b>●</b>`}
function render(){try{normNew()}catch(e){}const r=route(),v=$('#view');
 v.innerHTML=r==='home'?pHome():r==='week'?pWeek():r==='habits'?pHabits():r==='settings'?pSet():r==='rewards'?pRew():r==='lang'?pLang():r==='blog'?pBlog():r==='health'?pHealth():r==='new'?pNew():r.startsWith('s-')?pSec(r.slice(2)):pHome();
 const sid=['lang','blog','health'].includes(r)?r:r.startsWith('s-')?r.slice(2):'',c=S.set.heroMode==='sec'&&sid&&secCol(sid);v.classList.toggle('tinted',!!c);if(c)v.style.setProperty('--sc',c.c);else v.style.removeProperty('--sc');
 $('#rail').innerHTML=rail();dialUpd();stkLayer()}
function renderAll(){try{migCats()}catch(e){}renderNav();render()}
window.addEventListener('hashchange',()=>{DEL=null;STK.sel=null;ITD='';$('#sheet').classList.remove('open');renderAll();scrollTo(0,0)});

/* ---------- пошук ---------- */
function searchIdx(q){q=norm(q);const out=[],t0=today(),hit=s=>norm(s||'').includes(q);
 for(const d in S.day.days)if(d>=addD(t0,-30))for(const x of S.day.days[d].tasks)if(hit(x.t))out.push(['Задача',x.t,dlong(d),'home',d]);
 for(const r of S.day.routines)if(hit(r.t))out.push(['Рутина',r.t,secName(r.sec),'home',t0]);
 for(const w of S.lang.words)if(hit(w.w)||hit(w.tr))out.push(['Слово',`${w.emo||''} ${w.w} — ${w.tr}`,LN[w.lang],'lang']);
 for(const i of S.blog.ideas)if(hit(i.t))out.push(['Ідея',i.t,PL[i.pl][0],'blog']);
 for(const d in S.blog.posts)for(const p of S.blog.posts[d])if(hit(p.t))out.push(['Публікація',p.t,dlong(d),'blog']);
 for(const wk in S.health.work)S.health.work[wk].forEach((w,i)=>{if(w.t&&hit(w.t))out.push(['Тренування',w.t,dlong(addD(wk,i)),'health'])});
 for(const s of S.sec.list){if(hit(s.name))out.push(['Розділ',s.name,'','s-'+s.id]);for(const sb of nodesOf(s))for(const it of sb.items)if(hit(it.t))out.push(['Проєкт',it.t,`${s.name} · ${sb.name}`,'s-'+s.id,'',sb.id])}
 for(const i of S.rew.items)if(hit(i.name))out.push(['Нагорода',i.name,`${i.price} балів`,'rewards']);
 return out.slice(0,10)}
$('#search').addEventListener('input',e=>{const q=e.target.value.trim(),box=$('#sres');if(q.length<2){box.classList.remove('on');return}
 const r=searchIdx(q);box.innerHTML=r.length?r.map(([ty,txt,meta,h,d,sub])=>`<button data-a="goto" data-h="${h}" data-d="${d||''}" data-sub="${sub||''}"><span class="cnt">${ty}</span><span>${esc(txt)}</span><small>${esc(meta)}</small></button>`).join(''):'<p class="empty" style="padding:10px">Нічого не знайдено</p>';box.classList.add('on')});
document.addEventListener('click',e=>{if(!e.target.closest('.sbox'))$('#sres').classList.remove('on');if(!e.target.closest('#qmenu')&&!e.target.closest('[data-a=qa]'))$('#qmenu').innerHTML=''});


/* ---------- власний календар-вибірник дат ---------- */
let DP=null;
function openDP(input,anchor){if(!input)return;const v=input.value||'';DP={input,anchor:anchor||input.closest('label.btnl,label.mini')||input,m:(v||(input.min>today()?input.min:today())).slice(0,7),min:input.min||'',max:input.max||'',clear:!input.required};drawDP()}
function closeDP(){DP=null;document.getElementById('dp')?.remove()}
function drawDP(){if(!DP)return;let el=document.getElementById('dp');if(!el){el=document.createElement('div');el.id='dp';el.setAttribute('role','dialog');el.setAttribute('aria-label','Вибір дати');document.body.appendChild(el)}
 const[y,m]=DP.m.split('-').map(Number),first=new Date(y,m-1,1),off=(first.getDay()+6)%7,start=addD(dk(first),-off),n=Math.ceil((off+new Date(y,m,0).getDate())/7)*7,t0=today(),sel=DP.input.value;
 const ok=d=>(!DP.min||d>=DP.min)&&(!DP.max||d<=DP.max);
 const nextMon=addD(t0,7-((pd(t0).getDay()+6)%7)),q=[['Сьогодні',t0],['Завтра',addD(t0,1)],['Наст. понеділок',nextMon],['Через тиждень',addD(t0,7)]].filter(x=>ok(x[1]));
 el.innerHTML=`<div class="dph"><button class="rb" data-a="dpNav" data-n="-1" aria-label="Попередній місяць">${svg('l')}</button><b>${MN[m-1].charAt(0).toUpperCase()+MN[m-1].slice(1)} <span>${y}</span></b><button class="rb" data-a="dpNav" data-n="1" aria-label="Наступний місяць">${svg('r')}</button></div>
 <div class="dpg">${DN.map((x,i)=>`<span class="dpw ${i>4?'we':''}">${x}</span>`).join('')}${[...Array(n)].map((_,i)=>{const d=addD(start,i),dd=pd(d).getDate(),w=i%7;return `<button class="dpd ${d.startsWith(DP.m)?'':'out'} ${w>4?'we':''} ${d===t0?'td':''} ${d===sel?'on':''}" data-a="dpPick" data-d="${d}" ${ok(d)?'':'disabled'} aria-label="${dlong(d)}">${dd}</button>`}).join('')}</div>
 <div class="dpq">${q.map(([l,d])=>`<button class="${d===sel?'on':''}" data-a="dpPick" data-d="${d}">${l}<small>${pd(d).toLocaleDateString('uk-UA',{day:'numeric',month:'short'})}</small></button>`).join('')}</div>
 <div class="dpf">${DP.clear&&sel?`<button class="btn gh sm" data-a="dpClear">Без дати</button>`:''}<span class="sp"></span><button class="btn gh sm" data-a="dpClose">Закрити</button></div>`;
 const mob=innerWidth<600;el.classList.toggle('dpsheet',mob);
 if(!mob){const r=DP.anchor.getBoundingClientRect(),W=312,H=el.offsetHeight||380;let left=Math.min(Math.max(8,r.left),innerWidth-W-8),top=r.bottom+8;if(top+H>innerHeight-8)top=Math.max(8,r.top-H-8);el.style.left=left+'px';el.style.top=top+'px'}else{el.style.left='';el.style.top=''}}
/* ---------- вибір часу: свій, 24 години або AM/PM за налаштуванням ---------- */
const h12=()=>S.set.timeFmt==='12';
const p2=n=>String(n).padStart(2,'0');
const fmtT=v=>{if(!v||!/^\d{1,2}:\d{2}/.test(v))return '';let[h,m]=v.split(':').map(Number);if(!h12())return `${p2(h)}:${p2(m)}`;const ap=h<12?'AM':'PM';return `${h%12||12}:${p2(m)} ${ap}`};
const tmInput=(id,v,ph='—:—')=>`<input class="in tmi" type="text" id="${id}" data-tm data-v="${esc(v||'')}" value="${esc(fmtT(v))}" placeholder="${ph}" readonly inputmode="none" aria-label="Час">`;
let TP=null;
function openTP(input){const v=input.dataset.v||'';const[h,m]=/^\d{1,2}:\d{2}/.test(v)?v.split(':').map(Number):[null,null];TP={input,h,m};drawTP()}
function closeTP(){TP=null;document.getElementById('tp')?.remove()}
function drawTP(){if(!TP)return;let el=document.getElementById('tp');if(!el){el=document.createElement('div');el.id='tp';el.setAttribute('role','dialog');el.setAttribute('aria-label','Вибір часу');document.body.appendChild(el)}
 const twelve=h12(),H=TP.h,M_=TP.m,pm=H!=null&&H>=12;
 const hrs=twelve?[12,1,2,3,4,5,6,7,8,9,10,11]:[...Array(24).keys()];
 const hOn=x=>H!=null&&(twelve?(H%12||12)===x:H===x);
 const q=['09:00','12:00','15:00','18:00','19:00','20:00'];
 el.innerHTML=`<div class="tph"><b>${H!=null?esc(fmtT(`${p2(H)}:${p2(M_??0)}`)):'Оберіть час'}</b>${twelve?`<div class="seg tpap"><button class="${H!=null&&!pm?'on':''}" data-a="tpAp" data-k="am">AM</button><button class="${pm?'on':''}" data-a="tpAp" data-k="pm">PM</button></div>`:''}</div>
 <p class="tpl">Година</p><div class="tpg ${twelve?'h12':'h24'}">${hrs.map(x=>`<button class="${hOn(x)?'on':''}" data-a="tpH" data-n="${x}">${twelve?x:p2(x)}</button>`).join('')}</div>
 <p class="tpl">Хвилини</p><div class="tpg mm">${[0,5,10,15,20,25,30,35,40,45,50,55].map(x=>`<button class="${M_===x?'on':''}" data-a="tpM" data-n="${x}">${p2(x)}</button>`).join('')}</div>
 <div class="dpq">${q.map(v=>`<button data-a="tpQ" data-v="${v}">${esc(fmtT(v))}</button>`).join('')}</div>
 <div class="dpf"><button class="btn gh sm" data-a="tpClear">Без часу</button><span class="sp"></span><button class="btn sm" data-a="tpDone">Готово</button></div>`;
 const mob=innerWidth<600;el.classList.toggle('dpsheet',mob);
 if(!mob){const r=TP.input.getBoundingClientRect(),W=312,Hh=el.offsetHeight||420;let left=Math.min(Math.max(8,r.left),innerWidth-W-8),top=r.bottom+8;if(top+Hh>innerHeight-8)top=Math.max(8,r.top-Hh-8);el.style.left=left+'px';el.style.top=top+'px'}else{el.style.left='';el.style.top=''}}
function tpApply(){const i=TP.input;if(TP.h==null){i.dataset.v='';i.value=''}else{const v=`${p2(TP.h)}:${p2(TP.m??0)}`;i.dataset.v=v;i.value=fmtT(v)}i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}
document.addEventListener('click',e=>{const i=e.target.closest&&e.target.closest('input[data-tm]');if(i){e.preventDefault();openTP(i)}},true);
document.addEventListener('keydown',e=>{const i=e.target;if(i&&i.matches&&i.matches('input[data-tm]')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openTP(i)}if(TP&&e.key==='Escape'){e.stopPropagation();closeTP()}},true);
document.addEventListener('mousedown',e=>{if(TP&&!e.target.closest('#tp')&&!e.target.closest('input[data-tm]'))closeTP()});
function dpSet(v){const i=DP.input;i.value=v;closeDP();i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}
document.addEventListener('click',e=>{const i=e.target.closest&&e.target.closest('input[type=date]');if(i){e.preventDefault();openDP(i)}},true);
document.addEventListener('keydown',e=>{const i=e.target;if(i&&i.matches&&i.matches('input[type=date]')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openDP(i)}if(DP&&e.key==='Escape')closeDP()});
document.addEventListener('mousedown',e=>{if(DP&&!e.target.closest('#dp')&&!e.target.closest('input[type=date]')&&!e.target.closest('[data-a=itemCal]'))closeDP()});
addEventListener('resize',()=>{if(DP)drawDP()});
/* ---------- швидке додавання ---------- */
let QA=null;
function openQA(type,pre={}){QA={type,...pre};$('#qmenu').innerHTML='';const t0=today(),secOpts=`<option value="">Мої задачі</option>${FSEC().filter(x=>x[0]!=='other').map(([k,n])=>`<option value="${k}" ${pre.s===k?'selected':''}>${esc(n)}</option>`).join('')}`,plOpts=Object.entries(PL).map(([k,[n]])=>`<option value="${k}" ${pre.p===k?'selected':''}>${n}</option>`).join('');
 const F={task:['Нова задача',`<label>Задача<input class="in" id="q1" placeholder="напр. «Граматика 15 хв»"></label><label>Дата<input class="in" type="date" id="q2" value="${pre.d||PD}"></label><label>Розділ (пункт меню)<select id="q3">${secOpts}</select></label><label>Час доби<select id="q4"><option value="m">ранок</option><option value="d" selected>день</option><option value="e">вечір</option></select></label><label>Повторення<select id="q5"><option value="">не повторювати</option><option value="day">щодня</option><option value="wd">по буднях</option><option value="week">щотижня в цей день</option><option value="month">щомісяця цього числа</option><option value="year">щороку</option></select></label><p class="hint" style="margin:0">Інші варіанти повторення — через ⚙ біля задачі.</p>`],
 word:['Нове слово',`<label>Слово<input class="in" id="q1" dir="auto"></label><label>Переклад<input class="in" id="q2"></label><label>Емодзі<input class="in" id="q3" placeholder="🍎"></label><label>Мова<select id="q4">${Object.entries(LN).map(([k,n])=>`<option value="${k}" ${S.lang.cur===k?'selected':''}>${n}</option>`).join('')}</select></label>`],
 idea:['Нова ідея',`<label>Ідея<input class="in" id="q1"></label><label>Майданчик<select id="q2">${plOpts}</select></label>`],
 post:['Публікація',`<label>Що публікуємо<input class="in" id="q1"></label><label>Дата<input class="in" type="date" id="q2" value="${pre.d||t0}"></label><label>Майданчик<select id="q3">${plOpts}</select></label>`],
 work:['Тренування',`<label>Тренування<input class="in" id="q1" placeholder="напр. Силове: спина"></label><label>Дата<input class="in" type="date" id="q2" value="${pre.d||t0}"></label>`]}[type];
 $('#modalin').innerHTML=`<h2>${F[0]}</h2>${F[1]}<div class="row" style="margin-top:6px"><button class="btn" data-a="qaSave">Зберегти</button><button class="btn gh" data-a="qaClose">Скасувати</button></div>`;$('#modal').classList.add('on');setTimeout(()=>document.getElementById('q1')?.focus(),30)}

/* ---------- редактор задачі: повторення, категорія ---------- */
let TE=null;const t_=o=>({id:uid(),t:o.t,slot:o.slot||'d',done:false,...(o.sec?{sec:o.sec}:{}),...(o.min?{min:o.min}:{}),...(o.cat?{cat:o.cat}:{})});
const secItem=(sid,id)=>{const s=S.sec.list.find(x=>x.id===sid);if(!s)return null;for(const sb of nodesOf(s)){const it=sb.items.find(x=>x.id===id);if(it)return it}return null};
function teFind(){if(!TE)return null;if(TE.kind==='s')return secItem(TE.sid,TE.id);if(TE.kind==='r')return S.day.routines.find(r=>r.id===TE.id);const D=S.day.days[TE.d];return D&&D.tasks.find(x=>x.id===TE.id)}
function openTEs(sid,id){const it=secItem(sid,id);if(!it)return;const r=it.rt&&S.day.routines.find(x=>x.id===it.rt);
 TE={kind:'s',sid,id,d:today(),f:{t:it.t,min:(r?r.min:it.min)||'',sec:sid,slot:(r?r.slot:it.slot)||'d',cat:it.cat||'',date:r?r.since:(it.due||''),rep:r?JSON.parse(JSON.stringify(r.rep||{k:'day',n:1})):{k:'none',n:1}},newCat:false};drawTE()}
function openTE(kind,d,id){const o=kind==='r'?S.day.routines.find(r=>r.id===id):(S.day.days[d]||{tasks:[]}).tasks.find(x=>x.id===id);if(!o)return;
 const R=kind==='r'?JSON.parse(JSON.stringify(o.rep||{k:'day',n:1})):{k:'none',n:1};
 TE={kind,d,id,f:{t:o.t,min:o.min||'',sec:o.sec&&o.sec!=='other'?o.sec:(o.sec==='other'?'other':''),slot:o.slot||'d',cat:o.cat||'',date:kind==='r'?(o.since||d):d,rep:R},newCat:false};drawTE()}
function teSync(){if(!TE||!document.getElementById('te-t'))return;const f=TE.f;f.t=v('te-t');f.min=v('te-min');f.date=TE.kind==='s'?v('te-date'):(v('te-date')||f.date);if(f.rep.k!=='none'&&!f.date)f.date=today();
 const n=document.getElementById('te-n');if(n)f.rep.n=Math.max(1,+n.value||1);const u=document.getElementById('te-until');if(u)f.rep.until=u.value||'';
 const nth=document.getElementById('te-nth');if(nth){f.rep.nth=+nth.value;f.rep.wd=+v('te-wd')}}
function drawTE(){const f=TE.f,R=f.rep,k=R.k,isR=TE.kind==='r',isS=TE.kind==='s';if(k!=='none'&&!f.date)f.date=today();const fd=f.date||today();
 const kinds=[['none','Не повторювати'],['day','Щодня / кожні N днів'],['wd','По буднях (пн–пт)'],['we','По вихідних (сб–нд)'],['week','Щотижня в обрані дні'],['month','Щомісяця в обрані числа'],['nth','Щомісяця в N-й день тижня'],['year','Щороку']];
 const sd=pd(fd),dwDef=[dow(fd)],mdDef=[sd.getDate()];
 const N=(w)=>`<label class="ten">Кожні<input class="in" type="number" min="1" max="99" id="te-n" value="${R.n||1}" data-c="teDate">${w}</label>`;
 let sub='';
 if(k==='day')sub=N('дн.');
 if(k==='week'){const ds=R.dw&&R.dw.length?R.dw:dwDef;sub=`<div class="tedw">${DN.map((x,i)=>`<button class="${ds.includes(i)?'on':''}" data-a="teDw" data-n="${i}">${x}</button>`).join('')}</div>${N('тиж.')}`}
 if(k==='month'){const md=(R.md&&R.md.length?R.md:mdDef).map(String);sub=`<div class="temd">${[...Array(31)].map((_,i)=>`<button class="${md.includes(String(i+1))?'on':''}" data-a="teMd" data-n="${i+1}">${i+1}</button>`).join('')}<button class="wide ${md.includes('L')?'on':''}" data-a="teMd" data-n="L">останній день</button></div><p class="hint" style="margin:0">Якщо в місяці немає такого числа (напр. 31), задача буде в останній день.</p>${N('міс.')}`}
 if(k==='nth'){const nth=R.nth||Math.min(4,Math.ceil(sd.getDate()/7)),wd=R.wd??dow(fd);sub=`<div class="row"><select id="te-nth" aria-label="Котрий" data-c="teDate">${Object.entries(NTH).map(([a,b])=>`<option value="${a}" ${String(nth)===a?'selected':''}>${b}</option>`).join('')}</select><select id="te-wd" aria-label="День тижня" data-c="teDate">${DNF.map((x,i)=>`<option value="${i}" ${wd==i?'selected':''}>${x.replace('пʼятницю','пʼятниця').replace('середу','середа')}</option>`).join('')}</select></div>${N('міс.')}`}
 if(k==='year')sub=`<p class="hint" style="margin:0">Щороку ${sd.getDate()} ${MG[sd.getMonth()]} — дату початку можна змінити вище.</p>`;
 const cats=S.set.cats||[];
 $('#modalin').innerHTML=`<h2>${isS?'Пункт розділу':isR?'Повторювана задача':'Задача'}</h2>${isS?`<p class="hint" style="margin:-6px 0 0">${esc(secName(TE.sid))} · дата або повторення ставлять пункт у план дня</p>`:''}
 <label>Назва<input class="in" id="te-t" value="${esc(f.t)}"></label>
 <div class="row"><label style="flex:1">${k==='none'?(isS?'Запланувати на дату (необовʼязково)':'Дата'):'Починаючи з'}<input class="in" type="date" id="te-date" value="${f.date||''}" data-c="teDate"></label><label style="flex:0 0 96px">Хвилин<input class="in" type="number" min="0" id="te-min" value="${f.min||''}" placeholder="—"></label></div>
 <div class="tel">Час доби<div class="seg">${[['m','ранок'],['d','день'],['e','вечір']].map(([a,b])=>`<button class="${f.slot===a?'on':''}" data-a="teSlot" data-n="${a}">${b}</button>`).join('')}</div></div>
 ${isS?'':`<div class="tel">Розділ (пункт меню)<div class="tecat"><button class="${!f.sec?'on':''}" data-a="teSec" data-n="">Мої задачі</button>${FSEC().filter(x=>x[0]!=='other').map(([a,b])=>`<button class="${f.sec===a?'on':''}" data-a="teSec" data-n="${a}" style="--cc:${secColor(a)}"><i></i>${esc(b)}</button>`).join('')}</div><span style="font-weight:500">Задача зʼявиться в «Сьогодні» цього пункту меню. Колір розділу — в Налаштуваннях.</span></div>`}
 <label>Повторення<select id="te-k" data-c="teK">${kinds.map(([a,b])=>`<option value="${a}" ${k===a?'selected':''}>${b}</option>`).join('')}</select></label>
 ${sub?`<div class="tesub">${sub}</div>`:''}
 ${k!=='none'?`<label>Закінчити<input class="in" type="date" id="te-until" value="${R.until||''}" min="${fd}" data-c="teDate"><span style="font-weight:500">Порожньо — повторювати без кінця</span></label><p class="tepv">↻ ${esc(repLabel({rep:R,since:fd}))}<br><small>Найближчі: ${teNext().map(x=>pd(x).toLocaleDateString('uk-UA',k==='year'||k==='nth'&&(+R.n||1)>2?{day:'numeric',month:'short',year:'numeric'}:{day:'numeric',month:'short',weekday:'short'})).join(' · ')||'—'}</small></p>`:''}
 <div class="row" style="margin-top:6px"><button class="btn" data-a="teSave">Зберегти</button><button class="btn gh" data-a="qaClose">Скасувати</button><span class="sp"></span>${isR?`<button class="btn gh sm" data-a="teSkip" title="Прибрати тільки з цього дня">Пропустити ${pd(TE.d).toLocaleDateString('uk-UA',{day:'numeric',month:'short'})}</button>`:''}</div>`;
 $('#modal').classList.add('on')}
function teNext(){const f=TE.f,o={rep:f.rep,since:f.date},out=[];let d=f.date>today()?f.date:today();for(let i=0;i<800&&out.length<4;i++){if(repHit(o,d))out.push(d);d=addD(d,1)}return out}
const closeQA=()=>{QA=null;TE=null;$('#modal').classList.remove('on')};
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeQA()});

/* ---------- дії ---------- */
const v=id=>(document.getElementById(id)||{}).value||'';
const A={
go:b=>{const i=document.getElementById(b.dataset.t);if(i)A[i.dataset.enter](i)},
df:b=>{DF=b.dataset.k;DLIM=200;render()},
rk:b=>{RK=b.dataset.k;RD=null;DEL=null;render()},
rkAdd:i=>{const n=i.value.trim();if(!n)return;const e=(n.match(/\p{Extended_Pictographic}/u)||['📎'])[0];const id=uid();S.res.kinds.push({id,n:n.replace(/\p{Extended_Pictographic}️?/gu,'').trim()||n,e});RK=id;save('res');render()},
rkDel:()=>{if(DEL!=='rk:'+RK){DEL='rk:'+RK;return render()}DEL=null;const ids=new Set(S.res.items.filter(r=>r.k===RK).map(r=>r.id));S.res.items=S.res.items.filter(r=>!ids.has(r.id));S.lang.words=S.lang.words.filter(w=>!(ids.has(w.src)&&!w.main));S.res.kinds=S.res.kinds.filter(k=>k.id!==RK);RK='book';save('res');save('lang');render()},
resNew:()=>{RD={st:0};render();setTimeout(()=>document.getElementById(RK==='book'?'rd-t':'rd-url')?.focus(),30)},
resCancel:()=>{RD=null;render()},
resFetch:async()=>{const u=v('rd-url').trim();if(!/^https?:\/\//i.test(u))return toast('Встав посилання, що починається з https://');RD.url=u;RD.busy='url';render();
 const m=await linkMeta(u);RD.busy='';if(m.t&&!RD.t)RD.t=m.t;if(m.a&&!RD.a)RD.a=m.a;if(m.img)RD.img=m.img;
 if(!m.t&&!m.img)toast('Не вдалося нічого підтягнути з цього посилання — заповни назву вручну');else toast(m.img?'Готово: є назва і картинка':'Назву знайдено, картинки немає');render()},
resFind:async()=>{const q=[v('rd-t'),v('rd-a')].join(' ').trim();if(!q)return toast('Напиши назву книги');RD.t=v('rd-t');RD.a=v('rd-a');RD.busy='find';render();RD.cands=await bookSearch(q);RD.busy='';render()},
resPick:b=>{const c=RD.cands[+b.dataset.n];RD.img=c.img;if(!RD.t)RD.t=c.t;if(!RD.a)RD.a=c.a;if(!RD.url)RD.url=c.url;RD.cands=null;render()},
resSave:()=>{const t=v('rd-t').trim();if(!t)return toast('Потрібна назва');const r={id:uid(),k:RK,L:S.lang.cur,t,a:v('rd-a').trim(),url:v('rd-url').trim(),img:RD.img||'',st:+v('rd-st')||0,notes:'',added:today()};
 S.res.items.unshift(r);bookSec(r);save('res');RD=null;RB=null;RSEL=r.id;toast(r.k==='book'?'Книгу додано — і в розділ «Книги» теж':'Додано');render()},
resOpen:b=>{RSEL=b.dataset.id;RD=null;RB=null;RQW=null;RQE=null;DEL=null;FC.show=false;render();scrollTo({top:document.querySelector('.ltabs')?.offsetTop||0,behavior:'smooth'})},
resPlay:b=>{const r=S.res.items.find(x=>x.id===b.dataset.id);if(!r)return;if(!r.st){r.st=1;bookSec(r);save('res')}rInline(r);setTimeout(()=>{const s=document.querySelector('[data-rslot]');if(s)s.scrollIntoView({behavior:'smooth',block:'start'})},60)},
resPop:b=>{const r=S.res.items.find(x=>x.id===b.dataset.id);if(!r)return;if(RPI){rInlineClose();render()}if(!r.st){r.st=1;bookSec(r);save('res');render()}resPlayer(r)},
resInClose:()=>{rInlineClose();render()},
resBack:()=>{RSEL=null;RD=null;RB=null;render()},
resSt:b=>{const r=S.res.items.find(x=>x.id===b.dataset.id);r.st=+b.dataset.n;bookSec(r);save('res');render()},
reEdit:b=>{RD={edit:b.dataset.id};render()},
reCancel:()=>{RD=null;render()},
reSave:b=>{const r=S.res.items.find(x=>x.id===b.dataset.id);const t=v('re-t').trim();if(t)r.t=t;r.a=v('re-a').trim();r.url=v('re-u').trim();const im=v('re-i').trim();if(im)r.img=im;else if(r.img&&!r.img.startsWith('data:'))r.img='';bookSec(r);RD=null;save('res');render()},
resDel:b=>{const id=b.dataset.id;if(DEL!=='res:'+id){DEL='res:'+id;return render()}DEL=null;S.res.items=S.res.items.filter(r=>r.id!==id);
 S.lang.words=S.lang.words.filter(w=>!(w.src===id&&!w.main));for(const w of S.lang.words){if(w.src===id)delete w.src;if(w.rs)w.rs=w.rs.filter(x=>x!==id)}
 for(const s of S.sec.list)for(const sb of nodesOf(s))sb.items=sb.items.filter(i=>i.rid!==id);RSEL=null;save('res');save('lang');save('sec');toast('Видалено');render()},
rwAdd:async b=>{const id=b.dataset.id,r=S.res.items.find(x=>x.id===id),w=v('rw-w').trim(),tr=v('rw-t').trim(),pg=v('rw-p').trim();if(!w||!tr)return toast('Потрібні слово і переклад');
 await loadEmo();if(r.L==='he')await loadHeb();const ex=S.lang.words.find(x=>x.lang===r.L&&norm(x.w)===norm(w));
 if(ex){if(ex.src!==id&&!(ex.rs||[]).includes(id))(ex.rs||(ex.rs=[])).push(id);if(!norm(ex.tr).includes(norm(tr)))ex.tr+='; '+tr;toast('Це слово вже є у словнику — привʼязала його до книги')}
 else{const o={id:uid(),w,tr,emo:pickEmo(tr),lang:r.L,box:0,next:today(),added:today(),src:id,ts:Date.now()};if(pg)o.pg=pg;S.lang.words.push(o);if(r.L==='he')heEnrich();toast('Додано у слова з «'+r.t+'»')}
 save('lang');render();ENR[id]=0;setTimeout(()=>document.getElementById('rw-w')?.focus(),30)},

emoEd:async b=>{EED=EED===b.dataset.id?null:b.dataset.id;await loadEmo();await loadEKW();await stkIndex();render();setTimeout(()=>document.getElementById('emo-in')?.focus(),30)},
emoSet:b=>{const w=S.lang.words.find(x=>x.id===b.dataset.id);w.emo=b.dataset.e;EED=null;save('lang');render()},
emoIn:i=>{const e=(i.value.match(/\p{Extended_Pictographic}[️‍\p{Extended_Pictographic}\p{Emoji_Modifier}]*/u)||[])[0];if(!e)return toast('Встав емодзі');const w=S.lang.words.find(x=>x.id===i.dataset.id);w.emo=e;EED=null;save('lang');render()},
rqAdd:b=>{const r=S.res.items.find(x=>x.id===b.dataset.id),ls=v('rq-n').split(/\r?\n/).map(s=>cleanLine(s.trim())).map(s=>cleanMk(s)).filter(Boolean);if(!ls.length)return toast('Напиши питання');r.qs=r.qs||[];for(const q of ls)r.qs.push({id:uid(),q});save('res');render();setTimeout(()=>document.getElementById('rq-n')?.focus(),30)},
rqEdit:b=>{RQE=b.dataset.q;RQW=null;render();setTimeout(()=>document.getElementById('rq-e')?.focus(),30)},
rqEsave:b=>{const r=S.res.items.find(x=>x.id===b.dataset.id),x=r.qs.find(q=>q.id===b.dataset.q),t=v('rq-e').trim();if(t)x.q=t;RQE=null;save('res');render()},
rqDel:b=>{const k='rq:'+b.dataset.q;if(DEL!==k){DEL=k;return render()}DEL=null;const r=S.res.items.find(x=>x.id===b.dataset.id);r.qs=r.qs.filter(q=>q.id!==b.dataset.q);save('res');render()},
rqSaid:b=>{const r=S.res.items.find(x=>x.id===b.dataset.id),x=r.qs.find(q=>q.id===b.dataset.q);x.said=x.said?null:today();save('res');if(x.said)toast('Молодець! Відповідь вголос зараховано 🗣');render()},
rqWrite:b=>{RQW=b.dataset.q;RQE=null;render();setTimeout(()=>document.getElementById('rq-a')?.focus(),30)},
rqAsave:b=>{const r=S.res.items.find(x=>x.id===b.dataset.id),x=r.qs.find(q=>q.id===b.dataset.q),t=v('rq-a').trim();x.a=t;x.ad=t?today():null;RQW=null;save('res');if(t)toast('Відповідь збережено ✍️');render()},
rqAcancel:()=>{RQW=null;render()},
rqReset:b=>{const r=S.res.items.find(x=>x.id===b.dataset.id);for(const x of r.qs){x.said=null}save('res');toast('Позначки «розповіла» скинуто — письмові відповіді лишились');render()},
rbTog:()=>{RB=RB?null:{};render();if(RB)setTimeout(()=>document.getElementById('rb-t')?.focus(),30)},
rbParse:b=>{const t=v('rb-t'),r=S.res.items.find(x=>x.id===b.dataset.id);if(!t.trim())return toast('Встав слова в поле');RB={txt:t,...parseLines(t.split(/\r?\n/),r.L,false)};render()},
rbAdd:async b=>{const r=S.res.items.find(x=>x.id===b.dataset.id);if(!RB||!RB.rows)return;await loadEmo();if(r.L==='he')await loadHeb();const res=addWords(RB.rows,r.L,1e9,r.id);if(r.L==='he')heEnrich();save('lang');RB=null;ENR[r.id]=0;toast(`Додано ${res.n} ${pl(res.n,['слово','слова','слів'])}${res.m?`, ще ${res.m} вже були в словнику`:''}`);render()},
rwMain:b=>{const w=S.lang.words.find(x=>x.id===b.dataset.id);w.main=true;w.next=today();save('lang');toast('Тепер це слово і в щоденних картках');renderAll()},
rwAllMain:b=>{let n=0;for(const w of S.lang.words)if(w.src===b.dataset.id&&!w.main){w.main=true;n++}save('lang');toast(`${n} ${pl(n,['слово','слова','слів'])} перенесено в основні`);renderAll()},
rwDel:b=>{const id=b.dataset.id;if(DEL!=='rw:'+id){DEL='rw:'+id;return render()}DEL=null;S.lang.words=S.lang.words.filter(w=>w.id!==id);save('lang');render()},
openRes:b=>{const r=S.res.items.find(x=>x.id===b.dataset.id);if(!r)return;S.lang.cur=r.L;LT='res';RK=r.k;RSEL=r.id;RD=null;location.hash='#lang';render()},
stkOpen:()=>{STK.open=!STK.open;stkPanel()},
stkClose:()=>{STK.open=false;stkPanel()},
stkTab:b=>{STK.tab=b.dataset.k;stkPanel()},
stkGo:()=>{stkSearch(v('stkq'))},
stkTheme:b=>{stkSearch(b.dataset.t)},
stkRand:()=>{STK.q='';stkSearch('')},
stkNext:()=>{if(STK.res.length){STK.i=(STK.i+1)%STK.res.length;stkPanel()}},
stkPrev:()=>{if(STK.res.length){STK.i=(STK.i-1+STK.res.length)%STK.res.length;stkPanel()}},
stkPut:b=>{const src=b.dataset.src==='own'?STK.own:b.dataset.src;if(!src)return;if(src.length>350000)return toast('Картинка завелика для стікера');stkPut(src);if(b.dataset.src==='own'){STK.own=null;stkPanel()}},
pathNext:()=>{const cur=curPath(),o=PATHS.filter(x=>x.id!==cur.id),n=o[Math.floor(Math.random()*o.length)];S.set.path={id:n.id,mode:'fixed'};save('set');render();toast(`Сьогодні: ${n.name}`)},
pathSet:b=>{S.set.path={id:b.dataset.id,mode:'fixed'};save('set');render()},
palSel:(b,e)=>{if(e.target.closest('button,input'))return;SEL=b.dataset.id;REN=null;render()},
palApply:b=>{S.set.active=b.dataset.id;SEL=b.dataset.id;save('set');applyTheme();renderAll();toast(`Палітра «${palOf(b.dataset.id).name}» застосована`)},
palCopy:b=>{const s=palOf(b.dataset.id),n={id:uid(),name:s.name+' (копія)',colors:[...s.colors],roles:{...s.roles}};S.set.custom.push(n);SEL=n.id;REN=n.id;save('set');render();setTimeout(()=>{const i=document.getElementById('ren-pal');if(i){i.focus();i.select()}},30)},
palRenOpen:b=>{REN=b.dataset.id;render();setTimeout(()=>document.getElementById('ren-pal')?.focus(),30)},
palRen:i=>{const p=S.set.custom.find(x=>x.id===i.dataset.id),val=i.value.trim();if(p&&val)p.name=val;REN=null;save('set');renderAll()},
palDel:b=>{if(DEL!==b.dataset.key){DEL=b.dataset.key;return render()}DEL=null;const id=b.dataset.key.slice(4);S.set.custom=S.set.custom.filter(x=>x.id!==id);if(S.set.active===id){S.set.active='christmas';applyTheme()}if(SEL===id)SEL=null;save('set');renderAll()},
colAdd:()=>{const p=editPal();if(!p)return;p.colors.push(mixc(p.colors[0]||'#cccccc',p.colors.at(-1)||'#ffffff',.5));afterPal(p)},
colDel:b=>{const p=editPal();if(!p)return;const i=+b.dataset.n;for(const r in p.roles){const v=p.roles[r];if(v===i)p.roles[r]=p.colors[i];else if(typeof v==='number'&&v>i)p.roles[r]=v-1}p.colors.splice(i,1);afterPal(p)},
roleSet:b=>{const p=editPal();if(!p)return;p.roles[b.dataset.r]=+b.dataset.n;afterPal(p)},

more:()=>$('#sheet').classList.add('open'),
qa:()=>{const m=$('#qmenu');if(m.innerHTML){m.innerHTML='';return}m.innerHTML=`<div class="qmenu">${[['task','Задача','list'],['word','Слово','lang'],['idea','Ідея','idea'],['post','Публікація','blog'],['work','Тренування','sport']].map(([k,n,ic])=>`<button data-a="qaOpen" data-k="${k}">${svg(ic)}${n}</button>`).join('')}</div>`},
catAdd:i=>{const n=i.value.trim();if(!n)return;S.set.cats.push({id:uid(),n,c:CATC[S.set.cats.length%CATC.length]});save('set');render()},
catPick:b=>{const c=S.set.cats.find(x=>x.id===b.dataset.id);c.c=b.dataset.c;save('set');render()},
catDel:b=>{if(DEL!==b.dataset.key){DEL=b.dataset.key;return render()}DEL=null;const id=b.dataset.key.slice(4);S.set.cats=S.set.cats.filter(c=>c.id!==id);for(const r of S.day.routines)if(r.cat===id)delete r.cat;for(const D of Object.values(S.day.days))for(const x of D.tasks)if(x.cat===id)delete x.cat;save('set');save('day');render()},
wv:b=>{WV=b.dataset.k;ALIM=150;render()},
allTab:b=>{AT=b.dataset.k;ALIM=150;render()},
trkEdit:b=>{TRE=TRE===b.dataset.s?null:b.dataset.s;TRB='';if(TRE&&!S.trk[TRE]){S.trk[TRE]={on:true,img:{}};save('trk')}render()},
trkDel:b=>{const T=S.trk[b.dataset.s];if(T&&T.img){delete T.img[b.dataset.k];save('trk');render()}},
secTodayAdd:i=>{const val=i.value.trim();if(!val)return;const[tx,min]=parseMin(val),tk=t(tx,'d',{sec:i.dataset.s,...(min?{min}:{})}),s=S.sec.list.find(x=>x.id===i.dataset.s);if(s){const l=ensureLeaf(s),it={id:uid(),t:tx,st:0,due:today()};if(min)it.min=min;l.items.push(it);tk.iid=it.id;save('sec')}getDay(today()).tasks.push(tk);save('day');renderAll();setTimeout(()=>document.getElementById('st-'+i.dataset.s)?.focus(),30)},
secOver:b=>{const t0=today(),id=b.dataset.s;let n=0;for(const[d,D]of Object.entries(S.day.days))if(d<t0)D.tasks.filter(x=>x.sec===id&&!x.done).forEach(x=>{moveTask(d,x.id,t0);n++});save('day');toast(`Перенесено на сьогодні: ${n}`);renderAll()},
secFut:b=>{WV='all';AT='future';AS=b.dataset.s;location.hash='#week'},
tpH:b=>{const n=+b.dataset.n;if(h12()){const pm=TP.h!=null&&TP.h>=12;TP.h=(n%12)+(pm?12:0)}else TP.h=n;if(TP.m==null)TP.m=0;tpApply();drawTP()},
tpM:b=>{if(TP.h==null)TP.h=12;TP.m=+b.dataset.n;tpApply();closeTP()},
tpAp:b=>{if(TP.h==null)TP.h=b.dataset.k==='pm'?12:0;else{const base=TP.h%12;TP.h=base+(b.dataset.k==='pm'?12:0)}if(TP.m==null)TP.m=0;tpApply();drawTP()},
tpQ:b=>{const[h,m]=b.dataset.v.split(':').map(Number);TP.h=h;TP.m=m;tpApply();closeTP()},
tpClear:()=>{TP.h=null;TP.m=null;tpApply();closeTP()},
tpDone:()=>closeTP(),
look:b=>{S.set.look=b.dataset.k;save('set');applyLook();renderAll();toast(b.dataset.k==='garden'?'Вигляд «Сад і Оксамит» увімкнено':'Повернено класичний вигляд')},
gmood:b=>{S.set.gmood=b.dataset.k;save('set');applyLook();render()},
timeFmt:b=>{S.set.timeFmt=b.dataset.k;save('set');renderAll();if(window.CF&&CF.fmtChanged)CF.fmtChanged()},
heroMode:b=>{S.set.heroMode=b.dataset.k;save('set');render()},
bv:b=>{BV=b.dataset.k;CF_CRASH=false;try{localStorage.setItem('kab:bv',BV)}catch{}render()},
secPick:b=>{S.set.secC[b.dataset.id]=b.dataset.c;save('set');render();renderNav()},
allSec:b=>{AS=b.dataset.k;render()},
allMore:()=>{ALIM+=300;render()},
allOver:()=>{const t0=today();let n=0;for(const[d,D]of Object.entries(S.day.days))if(d<t0)D.tasks.filter(x=>!x.done).forEach(x=>{moveTask(d,x.id,t0);n++});save('day');toast(`Перенесено на сьогодні: ${n}`);renderAll()},
teOpenS:b=>openTEs(b.dataset.s,b.dataset.id),
teOpen:b=>openTE(b.dataset.k,b.dataset.d,b.dataset.id),
teSlot:b=>{teSync();TE.f.slot=b.dataset.n;drawTE()},
teSec:b=>{teSync();TE.f.sec=b.dataset.n;drawTE()},
teNewCat:()=>{teSync();TE.newCat=!TE.newCat;drawTE();setTimeout(()=>document.getElementById('te-cn')?.focus(),30)},
teCatAdd:()=>{const n=v('te-cn').trim();if(!n)return toast('Назви категорію');teSync();const id=uid();S.set.cats.push({id,n,c:v('te-cc')});save('set');TE.f.cat=id;TE.newCat=false;drawTE()},
teDw:b=>{teSync();const R=TE.f.rep,i=+b.dataset.n;let ds=R.dw&&R.dw.length?R.dw.slice():[dow(TE.f.date)];ds=ds.includes(i)?ds.filter(x=>x!==i):[...ds,i];if(!ds.length)return toast('Обери хоча б один день');R.dw=ds;drawTE()},
teMd:b=>{teSync();const R=TE.f.rep,x=b.dataset.n;let md=(R.md&&R.md.length?R.md:[pd(TE.f.date).getDate()]).map(String);md=md.includes(x)?md.filter(y=>y!==x):[...md,x];if(!md.length)return toast('Обери хоча б одне число');R.md=md.map(y=>y==='L'?'L':+y);drawTE()},
teSkip:()=>{const r=S.day.routines.find(x=>x.id===TE.id);if(!r)return;(r.skip||(r.skip=[])).push(TE.d);save('day');closeQA();toast('Пропущено тільки цей день');renderAll()},
teSave:()=>{teSync();const f=TE.f,t=f.t.trim();if(!t)return toast('Потрібна назва');const o=teFind();if(!o){closeQA();return}
 if(TE.kind==='s'){const sid=TE.sid;o.t=t;delete o.cat;o.min=+f.min||0;o.slot=f.slot;let r=o.rt&&S.day.routines.find(x=>x.id===o.rt);
  const linked=()=>Object.entries(S.day.days).flatMap(([d,D])=>D.tasks.filter(x=>x.iid===o.id&&!x.done).map(x=>[d,D,x]));
  if(f.rep.k==='none'){if(r){S.day.routines=S.day.routines.filter(x=>x!==r);delete o.rt}
   const L=linked();if(f.date){o.due=f.date;let tk;if(L.length){const[d,D,x]=L[0];D.tasks=D.tasks.filter(y=>y!==x);tk=x}else tk=t_({t,slot:f.slot,sec:sid});Object.assign(tk,{t,slot:f.slot,iid:o.id});delete tk.cat;if(+f.min)tk.min=+f.min;else delete tk.min;getDay(f.date).tasks.push(tk);for(const[d,D,x]of L.slice(1))D.tasks=D.tasks.filter(y=>y!==x);toast('Заплановано на '+pd(f.date).toLocaleDateString('uk-UA'))}
   else{delete o.due;for(const[d,D,x]of L)if(d>=today())D.tasks=D.tasks.filter(y=>y!==x)}}
  else{const rp=JSON.parse(JSON.stringify(f.rep));if(!rp.until)delete rp.until;const base={t,min:+f.min||0,sec:sid,slot:f.slot,since:f.date||today(),rep:rp,iid:o.id};
   if(r)Object.assign(r,base);else{r={id:uid(),tag:'',...base};S.day.routines.push(r);o.rt=r.id}delete o.due;for(const[d,D,x]of linked())if(d>=today())D.tasks=D.tasks.filter(y=>y!==x);toast('Повторюється: '+repLabel(r))}
  OPEN.add(sid);save('sec');save('day');closeQA();renderAll();return}
 const base={t,min:+f.min||0,sec:f.sec||'',slot:f.slot};delete o.cat;
 if(f.rep.k==='none'){
  if(TE.kind==='t'){Object.assign(o,base);if(!o.sec)delete o.sec;if(!o.min)delete o.min;if(f.date!==TE.d){const D=getDay(TE.d);D.tasks=D.tasks.filter(x=>x!==o);getDay(f.date).tasks.push(o)}if(o.iid){const it=itemByIid(o.iid);if(it){it.t=t;it.due=f.date;save('sec')}}}
  else{S.day.routines=S.day.routines.filter(r=>r!==o);const tk=t_(base);getDay(f.date).tasks.push(tk);toast('Тепер це звичайна задача на '+pd(f.date).toLocaleDateString('uk-UA'))}}
 else{const rep=JSON.parse(JSON.stringify(f.rep));if(!rep.until)delete rep.until;
  if(TE.kind==='r'){Object.assign(o,base,{since:f.date,rep})}
  else{const D=getDay(TE.d);D.tasks=D.tasks.filter(x=>x!==o);const r={id:uid(),...base,tag:o.tag||'',since:f.date,rep};if(o.iid){r.iid=o.iid;const it=itemByIid(o.iid);if(it){it.rt=r.id;delete it.due;it.t=t;save('sec')}}S.day.routines.push(r);if(o.done){const D2=getDay(TE.d);(D2.rdone||(D2.rdone=[])).push(r.id)}toast('Задача тепер повторюється: '+repLabel(r))}}
 save('day');closeQA();renderAll()},
qaOpen:b=>openQA(b.dataset.k),
qaPost:b=>openQA('post',{d:b.dataset.d,p:b.dataset.p}),
qaClose:closeQA,
qaSave:()=>{const ty=QA&&QA.type;if(!ty)return;const q1=v('q1').trim();if(!q1)return toast('Заповни перше поле');
 if(ty==='task'){const[tx,min]=parseMin(q1),sec=v('q3'),rk=v('q5'),cat=undefined;if(rk){S.day.routines.push({id:uid(),sec:sec||'',t:tx,min,tag:'',since:v('q2')||today(),slot:v('q4'),cat,rep:{k:rk,n:1}})}else getDay(v('q2')||today()).tasks.push(t(tx,v('q4'),{sec:sec||undefined,min:min||undefined,cat}));save('day')}
 if(ty==='word'){const tr=v('q2').trim();if(!tr)return toast('Потрібен переклад');S.lang.words.push({id:uid(),w:q1,tr,emo:v('q3').trim(),lang:v('q4'),box:0,next:today(),added:today(),ts:Date.now()});save('lang')}
 if(ty==='idea'){S.blog.ideas.unshift({id:uid(),t:q1,pl:v('q2')});save('blog')}
 if(ty==='post'){const d=v('q2')||today();(S.blog.posts[d]||(S.blog.posts[d]=[])).push({id:uid(),t:q1,pl:v('q3'),pub:false});save('blog')}
 if(ty==='work'){const d=v('q2')||today(),wk=monday(d),w=S.health.work[wk]||(S.health.work[wk]=[...Array(7)].map(()=>({t:'',done:false})));w[diff(wk,d)].t=q1;save('health')}
 closeQA();toast('Додано');renderAll()},
goto:b=>{$('#sres').classList.remove('on');$('#search').value='';if(b.dataset.d)PD=b.dataset.d;const h=b.dataset.h;if(b.dataset.sub)SUB[h.slice(2)]=b.dataset.sub;
 if(location.hash.slice(1)===h){renderAll()}else location.hash=h;if(b.dataset.d)setTimeout(()=>document.getElementById('plan')?.scrollIntoView({behavior:'smooth'}),60)},
rate:b=>{const D=getDay(today()),k=b.dataset.k,n=+b.dataset.n;D[k]=D[k]===n?0:n;save('day');render()},
startOpen:()=>{START_OPEN=true;render()},
startClose:()=>{START_OPEN=false;render()},
setMain:b=>{const D=getDay(today()),x=D.tasks.find(y=>y.id===b.dataset.id);if(x){D.main=x.t;START_OPEN=false;save('day');render()}},
mtog:b=>{const d=today(),k=b.dataset.k;if(k==='main'){const D=getDay(d);D.mainDone=!D.mainDone;save('day')}else if(k==='wo'){const w=workOf(d);if(w){w.done=!w.done;save('health')}}else{const p=postsOf(d)[0];if(p&&p.cf){CF.setPub(p.cf,!p.pub);return}if(p){p.pub=!p.pub;save('blog')}}renderAll()},
madd:b=>{const k=b.dataset.k;if(k==='main'){START_OPEN=true;render();setTimeout(()=>document.querySelector('[data-i=main]')?.focus(),30)}else openQA(k==='wo'?'work':'post',{d:today()})},
startTask:b=>{if(TM.run)return toast('Таймер уже йде');TM.sec=b.dataset.s||'other';TM.note=b.dataset.t;TM.acc=0;TM.start=Date.now();TM.run=true;render();document.getElementById('timer')?.scrollIntoView({behavior:'smooth',block:'center'})},
toSum:()=>document.getElementById('sum')?.scrollIntoView({behavior:'smooth'}),
prevDay:()=>{PD=addD(today(),-1);render();document.getElementById('plan')?.scrollIntoView({behavior:'smooth'})},
waterPlus:()=>{const d=today();S.health.water[d]=Math.min(S.health.goal,(S.health.water[d]||0)+1);save('health');render();toast(`💧 ${S.health.water[d]} з ${S.health.goal}`)},
addTask:i=>{const val=i.value.trim();if(!val)return;const[tx,min]=parseMin(val),sec=v('in-sec');getDay(PD).tasks.push(t(tx,v('in-slot')||'d',{sec:sec||undefined,min:min||undefined}));if(sec)OPEN.add(sec);save('day');renderAll();document.getElementById('in-task')?.focus()},
addSecTask:i=>{const val=i.value.trim();if(!val)return;const[tx,min]=parseMin(val);getDay(PD).tasks.push(t(tx,'d',{sec:i.dataset.s,min:min||undefined}));save('day');renderAll();document.getElementById('ga-'+i.dataset.s)?.focus()},
addRoutine:b=>{const i=document.getElementById('ga-'+b.dataset.s),val=i&&i.value.trim();if(!val)return toast('Напиши рутину в поле зліва');const[tx,min]=parseMin(val);S.day.routines.push({id:uid(),sec:b.dataset.s,t:tx,min,tag:'',since:PD});save('day');toast('Додано в щоденну рутину');renderAll()},
delR:b=>{if(DEL!==b.dataset.key){DEL=b.dataset.key;return render()}DEL=null;S.day.routines=S.day.routines.filter(r=>'r:'+r.id!==b.dataset.key);save('day');renderAll()},
addWTask:i=>{const val=i.value.trim();if(!val)return;const[tx,min]=parseMin(val);getDay(i.dataset.d).tasks.push(t(tx,'d',{min:min||undefined}));save('day');renderAll();document.querySelector(`[data-enter=addWTask][data-d="${i.dataset.d}"]`)?.focus()},
tmrw:b=>{moveTask(b.dataset.d,b.dataset.id,addD(b.dataset.d,1));save('day');toast('Перенесено на наступний день');renderAll()},
tdel:b=>{const D=getDay(b.dataset.d),tk=D.tasks.find(x=>x.id===b.dataset.id);D.tasks=D.tasks.filter(x=>x.id!==b.dataset.id);if(tk&&tk.iid){const it=itemByIid(tk.iid);if(it&&it.due===b.dataset.d){delete it.due;save('sec')}}save('day');renderAll()},
carryAll:()=>{const d=today(),D=getDay(d);D.tasks.filter(x=>!x.done).forEach(x=>moveTask(d,x.id,addD(d,1)));if(D.main&&!D.mainDone){const n=getDay(addD(d,1));if(!n.main)n.main=D.main}save('day');toast('Невиконане чекає на завтра');renderAll()},
grp:b=>{const s=b.dataset.s;OPEN.has(s)?OPEN.delete(s):OPEN.add(s);render()},
pdn:b=>{PD=addD(today(),+b.dataset.n);render()},
rest:()=>{const D=getDay(PD);D.rest=!D.rest;save('day');renderAll()},
myv:b=>{MYV=b.dataset.n;render()},
pw:b=>{PW=addD(PW,7*+b.dataset.n);render()},
cfPub:b=>{BV='cf';try{localStorage.setItem('kab:bv','cf')}catch{}if(route()!=='blog')location.hash='#blog';if(window.CF&&CF.openPub)CF.openPub(b.dataset.id);else render()},
ptog:b=>{const p=postsOf(b.dataset.d).find(x=>x.id===b.dataset.id);if(p&&p.cf){CF.setPub(p.cf,!p.pub);toast(!p.pub?'Позначено як опубліковане':'Повернуто в план');return}if(p){p.pub=!p.pub;save('blog');toast(p.pub?'Позначено як опубліковане':'Повернуто в план');renderAll()}},
fpre:b=>{TM.mins=+b.dataset.n;render()},
tgo:()=>{if(TM.run){TM.acc=el();TM.run=false}else{TM.start=Date.now();TM.run=true}render()},
tstop:()=>stopTimer(false),
music:()=>{music();render()},
man:()=>{MAN=!MAN;render();if(MAN)setTimeout(()=>{document.getElementById('timer')?.scrollIntoView({behavior:'smooth',block:'center'});document.getElementById('man-m')?.focus()},30)},
manSave:()=>{const m=+v('man-m');if(!m)return toast('Вкажи хвилини');logFocus(m*60,TM.sec,v('man-n').trim());MAN=false;toast(`Записано в журнал і в фокус: ${m} хв`);render()},
ft:b=>{FT=b.dataset.n;render()},
wt:b=>{WT=b.dataset.n;render()},
sesEdit:b=>{SE=b.dataset.id;render();document.getElementById('se-in')?.focus()},
sesSave:b=>{const d=b.dataset.d,L=S.day.log[d]||[],l=L.find(x=>x.id===b.dataset.id);if(l){const nv=Math.max(0,Math.round(+v('se-in')*60)),f=S.day.focus[d]||(S.day.focus[d]={});f[l.s]=Math.max(0,(f[l.s]||0)-l.secs+nv);if(!nv)S.day.log[d]=L.filter(x=>x!==l);else l.secs=nv;save('day')}SE=null;render()},
say:b=>speak(b.dataset.w,b.dataset.l),
hab:b=>{const L=S.habits.log,d=b.dataset.d,a=L[d]||(L[d]=[]),i=a.indexOf(b.dataset.id);i<0?a.push(b.dataset.id):a.splice(i,1);if(!a.length)delete L[d];save('habits');render()},
addHab:i=>{const val=i.value.trim();if(!val)return;S.habits.list.push({id:uid(),name:val});save('habits');render()},
delHab:b=>{if(DEL!==b.dataset.key){DEL=b.dataset.key;return render()}DEL=null;const id=b.dataset.key.slice(2);S.habits.list=S.habits.list.filter(h=>h.id!==id);save('habits');render()},
hm:b=>{const n=+b.dataset.n;if(!n)HM=today().slice(0,7);else{const[y,m]=HM.split('-').map(Number);const d=new Date(y,m-1+n,1);HM=`${d.getFullYear()}-${pad(d.getMonth()+1)}`}render()},
cm:b=>{const[y,m]=CM.split('-').map(Number);const d=new Date(y,m-1+ +b.dataset.n,1);CM=`${d.getFullYear()}-${pad(d.getMonth()+1)}`;render()},
cday:b=>{CD=b.dataset.d;render()},
creset:()=>{CD=today();CM=CD.slice(0,7);render()},
cweek:()=>{WK=monday(CD);location.hash='week'},
cplan:()=>{PD=CD;if(route()!=='home')location.hash='home';else render();setTimeout(()=>document.getElementById('plan')?.scrollIntoView({behavior:'smooth'}),60)},
wk:b=>{const n=+b.dataset.n;WK=n?addD(WK,7*n):monday(today());render()},
addGoal:i=>{const val=i.value.trim();if(!val)return;(S.week.goals[WK]||(S.week.goals[WK]=[])).push({id:uid(),t:val,done:false});save('week');render();document.getElementById('in-goal')?.focus()},
gdel:b=>{S.week.goals[WK]=(S.week.goals[WK]||[]).filter(g=>g.id!==b.dataset.id);save('week');render()},
overdue:()=>{const t0=today();let n=0;for(let i=0;i<7;i++){const d=addD(WK,i);if(d>=t0)break;dayRO(d).tasks.filter(x=>!x.done).forEach(x=>{moveTask(d,x.id,t0);n++})}save('day');toast(`Перенесено на сьогодні: ${n}`);renderAll()},
carryWeek:()=>{const nx=addD(WK,7);let n=0;for(let i=0;i<7;i++){const d=addD(WK,i);dayRO(d).tasks.filter(x=>!x.done).forEach(x=>{moveTask(d,x.id,nx);n++})}
 const g=(S.week.goals[WK]||[]).filter(x=>!x.done);if(g.length){const ng=S.week.goals[nx]||(S.week.goals[nx]=[]);g.forEach(x=>{if(!ng.some(y=>y.t===x.t))ng.push({id:uid(),t:x.t,done:false})});save('week')}
 save('day');toast(`На наступний тиждень: ${n} завдань, ${g.length} цілей`);renderAll()},
radd:b=>{RADD=RADD===b.dataset.k?null:b.dataset.k;render();setTimeout(()=>document.getElementById('ra-n')?.focus(),30)},
raSave:b=>{const n=v('ra-n').trim(),p=+v('ra-p');if(!n||!p)return toast('Потрібні назва і ціна в балах');const k=b.dataset.k;S.rew.items.push({id:uid(),kind:k,name:n,emo:v('ra-e').trim()||(k==='thing'?'🎁':'✨'),price:p,eur:k==='thing'?v('ra-c').trim():'',saved:0,got:false});RADD=null;save('rew');render()},
rsave:b=>{const i=S.rew.items.find(x=>x.id===b.dataset.id),bal=balance();if(!i||bal<1)return;const want=b.dataset.n==='all'?i.price-(i.saved||0):+b.dataset.n,add=Math.min(want,bal,i.price-(i.saved||0));i.saved=(i.saved||0)+add;save('rew');toast(`+${add} у копілку`);render()},
rback:b=>{const i=S.rew.items.find(x=>x.id===b.dataset.id);if(i&&i.saved){toast(`${i.saved} повернуто на рахунок`);i.saved=0;save('rew');render()}},
rgoal:b=>{S.rew.goal=b.dataset.id;save('rew');render()},
rgot:b=>{const i=S.rew.items.find(x=>x.id===b.dataset.id);if(i){i.got=true;if(S.rew.goal===i.id)S.rew.goal=(S.rew.items.find(x=>x.kind==='thing'&&!x.got)||{}).id||'';save('rew');toast('Ти це заслужила 🎉');render()}},
rbuy:b=>{const i=S.rew.items.find(x=>x.id===b.dataset.id);if(i&&balance()>=i.price){S.rew.spent=(S.rew.spent||0)+i.price;save('rew');toast(`${i.emo} ${i.name} — насолоджуйся!`);render()}},
rdel:b=>{if(DEL!==b.dataset.key){DEL=b.dataset.key;return render()}DEL=null;S.rew.items=S.rew.items.filter(x=>'rw:'+x.id!==b.dataset.key);save('rew');render()},
lang:b=>{if(GS&&GS.iv)clearInterval(GS.iv);GS=null;S.lang.cur=b.dataset.l;EX=null;FC.show=false;PRE.w='';save('lang');render()},
mkex:()=>{if(!(S.lang.texts[S.lang.cur]||'').trim())return toast('Спершу встав текст');makeEx();render()},
chkgap:()=>{EX.gaps.forEach(g=>g.ok=norm(g.val.trim())===norm(g.ans));logAct('text',{n:EX.gaps.filter(g=>g.ok).length,of:EX.gaps.length});toast(`${EX.gaps.filter(g=>g.ok).length} з ${EX.gaps.length} правильно`);render()},
pickw:b=>{const a=EX.asm[+b.dataset.n];a.picked.push(+b.dataset.w);a.ok=null;render()},
unpick:b=>{const a=EX.asm[+b.dataset.n];a.picked.splice(+b.dataset.j,1);a.ok=null;render()},
chkasm:()=>{EX.asm.forEach(a=>a.ok=a.picked.map(i=>a.ws[i]).join(' ')===a.ws.join(' '));toast(`${EX.asm.filter(a=>a.ok).length} з ${EX.asm.length} зібрано`);render()},
pick:b=>{PRE.w=b.dataset.w;render();const tr=document.getElementById('ntr');tr.scrollIntoView({behavior:'smooth',block:'center'});tr.focus()},
emo:b=>{document.getElementById('nem').value=b.dataset.e},
heImport:async b=>{b.disabled=true;b.textContent='Додаю…';try{const r=await fetch('data/hebrew.json',{cache:'no-store'});if(!r.ok)throw 0;const list=await r.json();await loadEmo();const{n,m}=addWords(list,'he',IMPD);S.lang.imp={...(S.lang.imp||{}),he1:true,he2:true};S.lang.cur='he';save('lang');toast(`Додано ${n} слів${m?`, оновлено ${m}`:''}`);renderAll()}catch{b.disabled=false;toast('Не вдалося завантажити вбудований словник')}},
impPaste:()=>{IMPP=!IMPP;render();if(IMPP)setTimeout(()=>document.getElementById('impTxt')?.focus(),30)},
impParse:()=>{const t=v('impTxt');if(!t.trim())return toast('Встав текст');const lang=IMPL||S.lang.cur,r=parseLines(t.split(/\r?\n/),lang,false);IMP={...r,lang,name:'Вставлений текст'};IMPP=false;render()},
impCancel:()=>{IMP=null;render()},
impGo:async()=>{if(!IMP)return;await loadEmo();if(IMP.lang==='he')await loadHeb();const{n,m}=addWords(IMP.rows,IMP.lang,IMPD);if(IMP.lang==='he')heEnrich();S.lang.cur=IMP.lang;save('lang');toast(`Додано ${n} ${pl(n,['слово','слова','слів'])}${m?`, оновлено ${m}`:''}`);IMP=null;renderAll()},
heUpdate:async b=>{b.disabled=true;b.textContent='Оновлюю…';await loadHeb();const n=heEnrich();save('lang');toast(`Огласовки додано: ${n}`);render()},
emoAuto:async()=>{await loadEmo();const L=S.lang.cur;let n=0,m=0;for(const w of S.lang.words){if(w.lang!==L||w.emo)continue;const e=pickEmo(w.tr);if(e){w.emo=e;n++}else m++}save('lang');toast(`Підібрано ${n} емодзі${m?`, для ${m} пари не знайшлося — постав вручну через ✎`:''}`);render()},
stf:b=>{STF=STF===b.dataset.k?null:b.dataset.k;render();setTimeout(()=>document.getElementById('mem')?.scrollIntoView({behavior:'smooth',block:'start'}),30)},
fbIn:()=>fbSignIn(),
fbOut:async()=>{if(FB.auth){await FB.auth.signOut();toast('Ти вийшла з акаунта. Дані лишились у цьому браузері')}},
awNew:()=>{awNew(S.lang.cur);render()},
awChk:()=>{AW.ok=AW.ws.map((w,i)=>wVars(w).includes(norm(AW.vals[i]||'').trim()));logAct('active',{n:AW.ok.filter(Boolean).length,of:AW.ws.length});render()},
mtNew:()=>{mtNew(S.lang.cur);render()},
mtSave:()=>{if(!MT.text.trim())return toast('Спершу напиши текст');const used=MT.ws.filter(w=>wVars(w).some(v=>norm(MT.text).includes(v))).length;(S.lang.minis||(S.lang.minis=[])).push({d:today(),L:MT.L,words:MT.ws.map(ww),text:MT.text});if(S.lang.minis.length>200)S.lang.minis.shift();logAct('mini',{n:used,of:4});toast('Текст збережено в журнал');mtNew(S.lang.cur);render()},
lt:b=>{LT=b.dataset.k;if(LT!=='games'&&LT!=='today'&&GS){if(GS.iv)clearInterval(GS.iv);GS=null}render()},
lst:b=>{LST=b.dataset.k;render()},
lessonGo:()=>{LT='today';LS=null;render();setTimeout(()=>document.querySelector('.lessonc')?.scrollIntoView({behavior:'smooth',block:'start'}),40)},
lstep:b=>{if(GS&&GS.iv)clearInterval(GS.iv);if(GS&&GS.id!==b.dataset.k)GS=null;LS=b.dataset.k;render()},
gstart:b=>{if(LT!=='today')LT='games';else LS=b.dataset.k;gStart(b.dataset.k,S.lang.cur);render();setTimeout(()=>document.querySelector('.garea')?.scrollIntoView({behavior:'smooth',block:'start'}),40)},
lnext:()=>{if(GS&&GS.iv)clearInterval(GS.iv);GS=null;LS=null;render();setTimeout(()=>document.querySelector('.lessonc')?.scrollIntoView({behavior:'smooth',block:'start'}),40)},
gexit:()=>{if(GS&&GS.iv)clearInterval(GS.iv);GS=null;if(LT==='today')LS=null;render()},
gpl:b=>gpPick('L',+b.dataset.n),
gpr:b=>gpPick('R',+b.dataset.n),
gfa:b=>{if(!GS||GS.over)return;const i=+b.dataset.n;if(GS.opts[i]===GS.cur){GS.score+=10;GS.speed+=4;gfNext();render()}else{GS.lives--;GS.wrong=i;if(GS.lives<=0){GS.over=true;GS.rec=setRec(GS.L,'fall',GS.score);logAct('fall',{score:GS.score})}render()}},
gta:b=>{if(!GS||GS.over)return;const v=!!+b.dataset.n;GS.total=(GS.total||0)+1;if(v===GS.ok){GS.right=(GS.right||0)+1;GS.streak++;GS.score+=10*(1+Math.floor(GS.streak/5));GS.flash='good'}else{GS.streak=0;GS.flash='bad'}gtNext();render()},
gal:b=>{const i=+b.dataset.n;if(GS.picked.includes(i))return;GS.picked.push(i);GS.bad=false;if(GS.picked.length===GS.target.length){if(GS.picked.map(k=>GS.target[k]).join('')===GS.target.join('')){GS.solved=true;GS.solvedN=(GS.solvedN||0)+1;GS.score+=Math.max(2,10-GS.hint*3);speak(ww(GS.cur),GS.cur.lang)}else{GS.bad=true;render();setTimeout(()=>{if(GS&&GS.id==='anag'){GS.picked=GS.picked.slice(0,GS.hint);GS.bad=false;render()}},500);return}}render()},
gab:()=>{if(GS.picked.length>GS.hint)GS.picked.pop();render()},
gah:()=>{if(GS.hint>=GS.target.length-1)return;GS.hint++;const used=[];GS.picked=GS.target.slice(0,GS.hint).map(ch=>{const k=GS.target.findIndex((c,ix)=>c===ch&&!used.includes(ix));used.push(k);return k});render()},
gas:()=>{GS.round++;gaNext();render()},
gan:()=>{GS.round++;gaNext();render()},
selMode:()=>{SELM=!SELM;SELW.clear();DEL=null;render()},
selAll:()=>{const L=S.lang.cur,dq=norm(DQ);S.lang.words.filter(w=>w.lang===L&&(!dq||norm(w.w).includes(dq)||norm(w.tr).includes(dq))).forEach(w=>SELW.add(w.id));render()},
selDel:b=>{if(!SELW.size)return;if(DEL!=='wsel'){DEL='wsel';return render()}DEL=null;const n=SELW.size;bury(S.lang.words.filter(w=>SELW.has(w.id)));S.lang.words=S.lang.words.filter(w=>!SELW.has(w.id));SELW.clear();SELM=false;save('lang');toast(`Видалено ${n} ${pl(n,['слово','слова','слів'])}`);renderAll()},
allDel:()=>{const L=S.lang.cur;if(DEL!=='wall'){DEL='wall';return render()}DEL=null;const n=S.lang.words.filter(w=>w.lang===L).length;bury(S.lang.words.filter(w=>w.lang===L));S.lang.words=S.lang.words.filter(w=>w.lang!==L);if(L==='he')S.lang.imp={...(S.lang.imp||{}),he1:false,he2:false};save('lang');toast(`Словник «${LN[L]}» очищено: ${n} ${pl(n,['слово','слова','слів'])}`);renderAll()},
wedit:b=>{EDW=b.dataset.id;render();setTimeout(()=>document.getElementById('ew-e')?.focus(),30)},
wsave:()=>{const w=S.lang.words.find(x=>x.id===EDW);if(w){const nw=v('ew-w').trim(),nt=v('ew-t').trim();if(nw)w.w=nw;if(nt)w.tr=nt;w.emo=v('ew-e').trim();if(w.lang==='he'){const q=v('ew-q').trim();if(q)w.nq=q;else delete w.nq}save('lang')}EDW=null;render()},
wcancel:()=>{EDW=null;render()},
dmore:()=>{DLIM+=300;render()},
addWord:async()=>{await loadEmo();if(S.lang.cur==='he')await loadHeb();const w=v('nw').trim(),tr=v('ntr').trim(),emo=v('nem').trim()||pickEmo(tr);
 if(!w||!tr)return toast('Потрібні слово і переклад');S.lang.words.push({id:uid(),w,tr,emo,lang:S.lang.cur,box:0,next:today(),added:today(),ts:Date.now()});if(S.lang.cur==='he')heEnrich();PRE.w='';save('lang');toast('Додано в словник');renderAll()},
delWord:b=>{if(DEL!==b.dataset.key){DEL=b.dataset.key;return render()}DEL=null;bury(S.lang.words.filter(w=>w.id===b.dataset.key.slice(2)));S.lang.words=S.lang.words.filter(w=>w.id!==b.dataset.key.slice(2));save('lang');renderAll()},
flip:()=>{if(FC.drag){FC.drag=false;return}FC.show=!FC.show;render()},
fcNav:b=>{FC.i=(FC.i||0)+(+b.dataset.n);FC.show=false;render()},
fcSw:b=>{S.set.fcSwipe=b.dataset.k;save('set');render()},
fcUndo:()=>{const u=FC.undo,L=S.lang.words,w=u&&L.find(x=>x.id===u.id);FC.undo=null;if(!w)return render();w.box=u.box;w.next=u.next;if(w.h)w.h.length=Math.min(w.h.length,u.hl);const k=L.indexOf(w);if(k!==u.pos){L.splice(k,1);L.splice(Math.min(u.pos,L.length),0,w)}FC.i=u.i;FC.show=false;save('lang');renderAll()},
ldaily:b=>{const L=S.lang.cur;S.lang.daily=S.lang.daily||{};S.lang.daily[L]=Math.max(5,Math.min(50,perDayOf(L)+(+b.dataset.n)));if(+b.dataset.n>0){const t0=today();for(const w of S.lang.words)if(w.lang===L&&MW(w)&&!(w.box>0)&&w.next===addD(t0,1))w.next=t0}save('lang');render()},
fcAns:b=>{const w=S.lang.words.find(x=>x.id===b.dataset.id);if(!w)return;FC.undo={id:w.id,w:ww(w),box:w.box||0,next:w.next,hl:(w.h||[]).length,pos:S.lang.words.indexOf(w),i:FC.i||0};(w.h||(w.h=[])).push([today(),+b.dataset.n]);if(w.h.length>60)w.h.splice(0,w.h.length-60);if(+b.dataset.n){w.box=Math.min((w.box||0)+1,8);w.next=addD(today(),SRS[w.box])}else{w.box=0;w.next=today();const L=S.lang.words;L.push(L.splice(L.indexOf(w),1)[0])}FC.show=false;save('lang');renderAll()},
bm:b=>{const[y,m]=BM.split('-').map(Number),d=new Date(y,m-1+ +b.dataset.n,1);BM=`${d.getFullYear()}-${pad(d.getMonth()+1)}`;render()},
bd:b=>{BD=b.dataset.d;render()},
addIdea:i=>{const val=i.value.trim();if(!val)return;S.blog.ideas.unshift({id:uid(),t:val,pl:v('ipl')});save('blog');render()},
idel:b=>{S.blog.ideas=S.blog.ideas.filter(x=>x.id!==b.dataset.id);save('blog');render()},
addPost:i=>{const val=i.value.trim();if(!val)return;(S.blog.posts[BD]||(S.blog.posts[BD]=[])).push({id:uid(),t:val,pl:v('ppl'),pub:false});save('blog');render()},
pdel:b=>{S.blog.posts[BD]=(S.blog.posts[BD]||[]).filter(p=>p.id!==b.dataset.id);if(!S.blog.posts[BD].length)delete S.blog.posts[BD];save('blog');render()},
cycNow:()=>{const c=S.health.cycle;if(!c.starts.includes(today()))c.starts.push(today());save('health');toast('Новий цикл відзначено');render()},
cycDel:b=>{const c=S.health.cycle;c.starts=c.starts.filter(s=>s!==b.dataset.d);save('health');render()},
sym:b=>{const d=today(),a=S.health.sym[d]||(S.health.sym[d]=[]),i=a.indexOf(b.dataset.s);i<0?a.push(b.dataset.s):a.splice(i,1);save('health');render()},
water:b=>{const d=today(),n=+b.dataset.n;S.health.water[d]=(S.health.water[d]||0)===n?n-1:n;save('health');render()},
addMeal:i=>{const val=i.value.trim();if(!val)return;const d=today();(S.health.meals[d]||(S.health.meals[d]=[])).push({id:uid(),k:v('mk'),t:val});save('health');render()},
mdel:b=>{const d=today();S.health.meals[d]=(S.health.meals[d]||[]).filter(x=>x.id!==b.dataset.id);save('health');render()},
sub:b=>{SUB[b.dataset.s]=b.dataset.id;DEL=null;render()},
addSub:i=>{const val=i.value.trim();if(!val)return;const s=S.sec.list.find(x=>x.id===i.dataset.s),n=addSubsTo(s,val);if(n)SUB[s.id]=n.id;save('sec');render()},
addKid:i=>{const val=i.value.trim();if(!val)return;const s=S.sec.list.find(x=>x.id===i.dataset.s),p=s.subs.find(x=>x.id===i.dataset.p);p.kids=p.kids||[];let last;for(const n of splitTop(val)){const k=mkNode(n.replace(/[()]/g,'').trim());p.kids.push(k);last=k}if(last)KID[p.id]=last.id;save('sec');render()},
kid:b=>{KID[b.dataset.p]=b.dataset.id;render()},
delSub:b=>{if(DEL!==b.dataset.key){DEL=b.dataset.key;return render()}DEL=null;const s=S.sec.list.find(x=>x.id===b.dataset.s);s.subs=s.subs.filter(x=>'sub:'+x.id!==b.dataset.key);for(const x of s.subs)if(x.kids)x.kids=x.kids.filter(k=>'sub:'+k.id!==b.dataset.key);save('sec');render()},
addItem:i=>{const val=i.value.trim();if(!val)return;const s=S.sec.list.find(x=>x.id===i.dataset.s);let sub=leafOf(s.subs.find(x=>x.id===SUB[s.id])||s.subs[0]);let dd=ITD;if(isSmart(sub)){sub=ensureLeaf(s);dd=dd||today()}const[tx,min]=parseMin(val),it={id:uid(),t:tx,st:0};if(min)it.min=min;sub.items.push(it);
 if(dd){const ITD=dd;it.due=ITD;const tk=t_({t:tx,slot:'d',sec:s.id,min});tk.iid=it.id;getDay(ITD).tasks.push(tk);save('day');toast('Додано на '+(ITD===today()?'сьогодні':ddm(ITD)))}
 save('sec');renderAll();document.getElementById('in-item')?.focus()},
itemToday:()=>{const v0=document.getElementById('in-item')?.value||'';ITD=ITD===today()?'':today();render();const n=document.getElementById('in-item');if(n){n.value=v0;n.focus()}},
itemCal:b=>{const d=document.getElementById('itd');if(!d)return;if(DP){closeDP();return}openDP(d,b)},
dpNav:b=>{const[y,m]=DP.m.split('-').map(Number),x=new Date(y,m-1+(+b.dataset.n),1);DP.m=dk(x).slice(0,7);drawDP()},
dpPick:b=>dpSet(b.dataset.d),
dpClear:()=>dpSet(''),
dpClose:closeDP,
itemNoDate:()=>{const v0=document.getElementById('in-item')?.value||'';ITD='';render();const n=document.getElementById('in-item');if(n){n.value=v0;n.focus()}},
ist:b=>{const s=S.sec.list.find(x=>x.id===b.dataset.s);for(const sb of nodesOf(s)){const it=sb.items.find(x=>x.id===b.dataset.id);if(it){it.st=(it.st+1)%3;const r=it.rid&&S.res.items.find(x=>x.id===it.rid);if(r){r.st=it.st;save('res')}if(it.due){const tk=(S.day.days[it.due]||{tasks:[]}).tasks.find(x=>x.iid===it.id);if(tk){tk.done=it.st===2;save('day')}}if(it.rt){const D=getDay(today()),rd=D.rdone||(D.rdone=[]),k=rd.indexOf(it.rt);if(it.st===2&&k<0&&smartItems(s).includes(it))rd.push(it.rt);if(it.st!==2&&k>=0)rd.splice(k,1);save('day')}}}save('sec');renderAll()},
idelS:b=>{const s=S.sec.list.find(x=>x.id===b.dataset.s),it=secItem(b.dataset.s,b.dataset.id);if(it&&it.rt){S.day.routines=S.day.routines.filter(r=>r.id!==it.rt);save('day')}nodesOf(s).forEach(sb=>sb.items=sb.items.filter(x=>x.id!==b.dataset.id));save('sec');render()},
planIt:b=>{const it=b.dataset.id&&secItem(b.dataset.s,b.dataset.id),o={sec:b.dataset.s};if(it){o.iid=it.id;if(it.min)o.min=it.min}getDay(today()).tasks.push(t(b.dataset.t,it&&it.slot||'d',o));OPEN.add(b.dataset.s);save('day');toast('Додано в план на сьогодні');renderAll()},
focusSec:b=>{TM.sec=b.dataset.s;location.hash='home';setTimeout(()=>document.getElementById('timer')?.scrollIntoView({behavior:'smooth',block:'center'}),80)},
secRen:b=>{const s=S.sec.list.find(x=>x.id===b.dataset.s);const h=document.querySelector('.hero h1');h.innerHTML=`<input class="in" id="ren" value="${esc(s.name)}" data-enter="renSec" data-s="${s.id}" style="font-size:28px;font-weight:800;max-width:420px">`;document.getElementById('ren').focus()},
renSec:i=>{const val=i.value.trim();if(!val)return;S.sec.list.find(x=>x.id===i.dataset.s).name=val;save('sec');renderAll()},
delSec:b=>{if(DEL!==b.dataset.key){DEL=b.dataset.key;return render()}DEL=null;S.sec.list=S.sec.list.filter(x=>'sec:'+x.id!==b.dataset.key);save('sec');location.hash='home'},
newSec:()=>{const n=v('ns-n').trim();if(!n)return toast('Дай розділу назву');const subs=parseSubs(v('ns-s'));
 const s={id:uid(),name:n,desc:v('ns-d').trim(),st:v('ns-t'),subs:(subs.length?subs:[{name:'Головне',kids:[]}]).map(x=>({...mkNode(x.name),...(x.kids.length?{kids:x.kids.map(mkNode)}:{})}))};
 S.sec.list.push(s);save('sec');location.hash='s-'+s.id}
};
const C={
trkOn:i=>{const T=S.trk[i.dataset.s]||(S.trk[i.dataset.s]={img:{}});T.on=i.checked;save('trk');render()},
trkEv:i=>{const T=S.trk[i.dataset.s]||(S.trk[i.dataset.s]={img:{}});T.ev=+i.value;save('trk');render()},
trkCut:i=>{TRCUT=i.checked},
trkFile:i=>{const f=i.files&&i.files[0];if(f)trkMake(i.dataset.s,i.dataset.k,f);i.value=''},
itemDate:i=>{const v0=document.getElementById('in-item')?.value||'';ITD=i.value||'';render();const n=document.getElementById('in-item');if(n){n.value=v0;n.focus()}},
pubTog:i=>{const p=postsOf(i.dataset.d).find(x=>x.id===i.dataset.id);if(p&&p.cf){CF.setPub(p.cf,i.checked);return}if(p){p.pub=i.checked;save('blog');renderAll()}},
secC:i=>{S.set.secC[i.dataset.id]=i.value;save('set');render();renderNav()},
allS:i=>{AS=i.value;render()},
teK:i=>{teSync();const k=i.value;TE.f.rep={k,n:1,until:TE.f.rep.until||''};drawTE()},
teDate:i=>{teSync();drawTE()},
catC:i=>{const c=S.set.cats.find(x=>x.id===i.dataset.id);if(c){c.c=i.value;save('set');render()}},
rbFile:async i=>{const f=i.files&&i.files[0];if(!f)return;const r=S.res.items.find(x=>x.id===i.dataset.id);try{let lines;if(/\.docx$/i.test(f.name))lines=docxLines(await readDocx(f));else if(/\.doc$/i.test(f.name)){toast('Старий формат .doc не читається — збережи як .docx');return}else lines=(await f.text()).split(/\r?\n/);
 RB={name:f.name,...parseLines(lines,r.L,/\.csv$/i.test(f.name))};render()}catch{toast('Не вдалося прочитати файл — спробуй .docx або .txt')}i.value=''},
resImg:async i=>{const f=i.files&&i.files[0];if(!f)return;try{RD.img=await imgToData(f);RD.t=v('rd-t');RD.a=v('rd-a');RD.url=v('rd-url');render()}catch{toast('Не вдалося прочитати картинку')}},
reImg:async i=>{const f=i.files&&i.files[0];if(!f)return;const r=S.res.items.find(x=>x.id===i.dataset.id);try{r.img=await imgToData(f);RD=null;save('res');render()}catch{toast('Не вдалося прочитати картинку')}},
stkFile:i=>{const f=i.files&&i.files[0];if(f)stkMake(f);i.value=''},
stkCut:i=>{STK.cut=i.checked},
stkOut:i=>{STK.outline=i.checked},
stkHide:i=>{S.stk.hide=!i.checked;save('stk');stkLayer();stkPanel()},
gpool:i=>{GPOOL=i.value;AW=null;MT=null;if(LT==='texts')render()},
wsel:i=>{i.checked?SELW.add(i.dataset.id):SELW.delete(i.dataset.id);DEL=null;const c=document.getElementById('selcnt');if(c)c.textContent=SELW.size},
impFile:async i=>{const f=i.files&&i.files[0];if(!f)return;const lang=IMPL||S.lang.cur;try{let lines;if(/\.docx$/i.test(f.name))lines=docxLines(await readDocx(f));else if(/\.doc$/i.test(f.name)){toast('Старий формат .doc не читається — збережи як .docx');return}else lines=(await f.text()).split(/\r?\n/);
 const r=parseLines(lines,lang,/\.(csv)$/i.test(f.name));IMP={...r,lang,name:f.name};render();setTimeout(()=>document.getElementById('imp')?.scrollIntoView({behavior:'smooth',block:'start'}),30)}catch(e){toast('Не вдалося прочитати файл — спробуй .docx або .txt')}i.value=''},
impLang:i=>{IMPL=i.value;if(IMP){IMP.lang=i.value}render()},
impDay:i=>{IMPD=Math.max(1,Math.min(500,+i.value||20))},
pathDaily:i=>{S.set.path={id:curPath().id,mode:i.checked?'daily':'fixed'};save('set');render()},
colPick:i=>{const p=editPal();if(!p)return;p.colors[+i.dataset.n]=i.value;afterPal(p)},
colHex:i=>{const p=editPal();if(!p)return;let val=i.value.trim();if(!val.startsWith('#'))val='#'+val;if(!/^#[0-9a-f]{6}$/i.test(val)){toast('Код кольору — 6 символів, напр. #c33149');return render()}p.colors[+i.dataset.n]=val.toLowerCase();afterPal(p)},
roleHex:i=>{const p=editPal();if(!p)return;p.roles[i.dataset.r]=i.value;afterPal(p)},
tdone:i=>{const tk=getDay(i.dataset.d).tasks.find(x=>x.id===i.dataset.id);if(tk){tk.done=i.checked;const it=tk.iid&&itemByIid(tk.iid);if(it&&!it.rt){it.st=i.checked?2:(it.st===2?0:it.st);save('sec')}}save('day');renderAll()},
rdone:i=>{const D=getDay(i.dataset.d),k=D.rdone.indexOf(i.dataset.id);i.checked?(k<0&&D.rdone.push(i.dataset.id)):(k>=0&&D.rdone.splice(k,1));save('day');renderAll()},
pdate:i=>{if(i.value){PD=i.value;render()}},
fsec:i=>{if(TM.run||el()>0){logFocus(el());TM.acc=0;if(TM.run)TM.start=Date.now()}TM.sec=i.value;if(MAN)render()},
gdone:i=>{const g=(S.week.goals[WK]||[]).find(x=>x.id===i.dataset.id);if(g)g.done=i.checked;save('week');render()},
idate:i=>{if(!i.value)return;const k=S.blog.ideas.findIndex(x=>x.id===i.dataset.id);if(k<0)return;const[x]=S.blog.ideas.splice(k,1);(S.blog.posts[i.value]||(S.blog.posts[i.value]=[])).push({id:x.id,t:x.t,pl:x.pl,pub:false});BD=i.value;BM=i.value.slice(0,7);save('blog');toast('Додано в календар');render()},
ppub:i=>{const p=postsOf(BD).find(x=>x.id===i.dataset.id);if(p&&p.cf){CF.setPub(p.cf,i.checked);return}if(p)p.pub=i.checked;save('blog');render()},
cycDate:i=>{if(!i.value)return;const c=S.health.cycle;if(!c.starts.includes(i.value))c.starts.push(i.value);save('health');render()},
cycLen:i=>{S.health.cycle.len=Math.min(40,Math.max(20,+i.value||28));save('health');render()},
cycPer:i=>{S.health.cycle.per=Math.min(9,Math.max(2,+i.value||5));save('health');render()},
wodone:i=>{const wk=monday(today()),w=S.health.work[wk]||(S.health.work[wk]=[...Array(7)].map(()=>({t:'',done:false})));w[+i.dataset.n].done=i.checked;save('health');render()},
wodone2:i=>{const w=workOf(i.dataset.d);if(w){w.done=i.checked;save('health');renderAll()}}
};
const I={
hdrT:i=>{const H=S.set.hdr||(S.set.hdr={}),h=H[i.dataset.id]||(H[i.dataset.id]={});h.t=i.value;save('set')},
hdrS:i=>{const H=S.set.hdr||(S.set.hdr={}),h=H[i.dataset.id]||(H[i.dataset.id]={});h.s=i.value;save('set')},
allQ:i=>{AQ=i.value;clearTimeout(window.__aq);window.__aq=setTimeout(()=>{const p=i.selectionStart;render();const n=document.querySelector('[data-i=allQ]');if(n){n.focus();n.setSelectionRange(p,p)}},250)},
catN:i=>{const c=S.set.cats.find(x=>x.id===i.dataset.id);if(c){c.n=i.value;save('set')}},
rdf:i=>{if(RD)RD[i.dataset.f]=i.value},
rnote:i=>{const r=S.res.items.find(x=>x.id===i.dataset.id);if(r){r.notes=i.value;save('res')}},
awv:i=>{AW.vals[+i.dataset.n]=i.value},
mtv:i=>{MT.text=i.value;const n=MT.ws.filter(w=>wVars(w).some(v=>norm(MT.text).includes(v))).length;const c=document.getElementById('mtcnt');if(c)c.textContent=`використано ${n} з 4`;document.querySelectorAll('.chips .chip').forEach((el,k)=>{if(MT.ws[k])el.classList.toggle('on',wVars(MT.ws[k]).some(v=>norm(MT.text).includes(v)))})},
colLive:i=>{const p=editPal();if(!p)return;p.colors[+i.dataset.n]=i.value;const h=i.parentElement.querySelector('.in');if(h)h.value=i.value;if(p.id===S.set.active)applyTheme();const pv=document.querySelector('.prev');if(pv)pv.setAttribute('style',varStyle(p))},
nm:i=>{S.set.name[i.dataset.k]=i.value;save('set');renderNav()},
main:i=>{getDay(today()).main=i.value;save('day')},
win:i=>{getDay(today()).win=i.value;save('day')},
ltext:i=>{S.lang.texts[S.lang.cur]=i.value;save('lang')},
gap:i=>{EX.gaps[+i.dataset.n].val=i.value},
dq:i=>{DQ=i.value;DLIM=200;const p=i.selectionStart;render();const n=document.querySelector('[data-i=dq]');n.focus();n.setSelectionRange(p,p)},
wo:i=>{const wk=monday(today()),w=S.health.work[wk]||(S.health.work[wk]=[...Array(7)].map(()=>({t:'',done:false})));w[+i.dataset.n].t=i.value;save('health')},
snote:i=>{const s=S.sec.list.find(x=>x.id===i.dataset.s),sub=leafOf(s.subs.find(x=>x.id===SUB[s.id])||s.subs[0]);sub.notes=i.value;save('sec')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const f=A[b.dataset.a];if(f){e.preventDefault();f(b,e)}});
document.addEventListener('change',e=>{const i=e.target.closest('[data-c]');if(i&&C[i.dataset.c])C[i.dataset.c](i)});
document.addEventListener('input',e=>{const i=e.target.closest('[data-i]');if(i&&I[i.dataset.i])I[i.dataset.i](i)});
document.addEventListener('keydown',e=>{if(GS&&!GS.over&&route()==='lang'&&(LT==='games'||LT==='today')&&!e.target.closest('input,textarea,select')){if(GS.id==='fall'&&/^[1-4]$/.test(e.key)){A.gfa({dataset:{n:+e.key-1}});return}if(GS.id==='tf'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();A.gta({dataset:{n:e.key==='ArrowRight'?1:0}});return}}if(e.key==='Enter'&&!e.isComposing){const i=e.target.closest('[data-enter]');if(i&&i.tagName==='INPUT'){e.preventDefault();A[i.dataset.enter](i)}else if(QA&&e.target.closest('#modal')&&e.target.tagName==='INPUT'){e.preventDefault();A.qaSave()}}
 if(e.key==='Escape'){$('#sheet').classList.remove('open');closeQA();$('#qmenu').innerHTML='';$('#sres').classList.remove('on')}});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')e.currentTarget.classList.remove('open')});
try{speechSynthesis.getVoices()}catch{}

window.MD={dayStat:d=>dayStat(d),cycInfo:d=>cycInfo(d),get PH(){return PH},hero,FB,FBH,get S(){return S},save,render,renderAll,toast,esc,svg,uid,today,dk,pd,addD,pl,loadJs,DN,MN,route,isBlogCF:()=>route()==='blog'&&BV==='cf',
 emoFind,fmtT,tmInput,h12,safeRender:()=>{const a=document.activeElement;if(a&&a.matches('input,textarea,select')&&a.closest('#view'))return false;render();return true}};
applyTheme();renderAll();FBH?initFB():initDB();
let lastH=new Date().getHours(),lastD=today();
setInterval(()=>{const h=new Date().getHours();if((h!==lastH||today()!==lastD)&&!document.activeElement.matches('input,textarea,select')){lastH=h;if(today()!==lastD){lastD=today();PD=today()}renderAll()}},60000);
})();
