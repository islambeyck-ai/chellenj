{
const T=window.T;
/* Hamma daraja bitta ro'yxatda. A1 Lektionlari 1..24, A2 niki 101..124, B1 niki 201..224: raqam natijalar saqlanadigan kalit
   bo'lgani uchun o'zgarmasligi kerak */
const DARS={...window.A1};
for(const l in window.A2)DARS[100+ +l]=window.A2[l];
for(const l in window.B1)DARS[200+ +l]=window.B1[l];
const LEVELS=['A1','A2','B1'],lvl=L=>LEVELS[Math.floor(L/100)],num=L=>L%100,name=L=>`${lvl(L)}, Lektion ${num(L)}`;
const nextL=L=>DARS[L+1]?L+1:DARS[(Math.floor(L/100)+1)*100+1]?(Math.floor(L/100)+1)*100+1:0;
const app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const f=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>k in o?o[k]:m);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>a[n%a.length];
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* ---------- so'zlar: kalit "der Tisch" ---------- */
const W={},LK=Object.keys(DARS).map(Number);
{
  const add=(L,ex)=>([a,w,pl,uz,note,hint,alt])=>{const k=a+' '+w;W[k]={k,a,w,pl,uz,note,hint,alt,L,ex};return k};
  /* keys: raundlardagi asosiy so'zlar, more: ixtiyoriy qo'shimcha so'zlar */
  for(const L of LK){DARS[L].keys=DARS[L].words.map(add(L,false));DARS[L].more=(DARS[L].extra||[]).map(add(L,true))}
}

/* artikl qoidalari: faqat artikl qoidaga mos kelsa ko'rsatiladi */
const RULES=[
  [/(ung|heit|keit|schaft|tät|tion|sion)$/,'die',e=>`-${e} bilan tugasa, die`],
  [/(chen|lein)$/,'das',e=>`-${e} bilan tugasa, doim das`],
  [/.{3}(ei)$/,'die',()=>'-ei bilan tugasa, die'],
  [/(ismus|ling)$/,'der',e=>`-${e} bilan tugasa, der`],
  [/(um|ment)$/,'das',e=>`-${e} bilan tugasa, ko‘pincha das`],
  [/(e)$/,'die',()=>'-e bilan tugasa, ko‘pincha die'],
  [/(ik)$/,'die',()=>'-ik bilan tugasa, ko‘pincha die'],
  [/.{3}(er)$/,'der',()=>'-er bilan tugasa, ko‘pincha der'],
];
function rule(x){
  if(x.note)return x.note;
  for(const[re,a,t]of RULES){const m=x.w.match(re);if(m)return a===x.a?t(m[1]):''}
  return '';
}

/* ---------- Telegram ---------- */
const tg=window.Telegram&&window.Telegram.WebApp,user=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user;
const v=n=>{try{return!!tg&&tg.isVersionAtLeast(n)}catch(e){return false}};
const cloud=user&&v('6.9')?tg.CloudStorage:null;
if(user){
  const theme=()=>{const d=tg.colorScheme==='dark';document.documentElement.dataset.theme=d?'dark':'light';
    try{tg.setHeaderColor(d?'#15140f':'#ffffff');tg.setBackgroundColor(d?'#15140f':'#ffffff')}catch(e){}};
  try{tg.ready();tg.expand();if(v('7.7'))tg.disableVerticalSwipes();theme();tg.onEvent('themeChanged',theme);if(v('6.1'))tg.BackButton.onClick(()=>back())}catch(e){}
}
const buzz=t=>{try{if(user&&v('6.1'))t==='tap'?tg.HapticFeedback.impactOccurred('light'):tg.HapticFeedback.notificationOccurred(t)}catch(e){}};

/* ---------- natijalarni saqlash: har Lektion alohida ----------
   w: {kalit:{a:1 artikli topilmagan, t:1 tarjimasi topilmagan, m:1 yod bo'lgan, d:takrorlash kuni, iv:oraliq}}
   r: {raund:{ok,n}}   s: {raund:tugallanmagan mashq}   u: vaqt */
const LS='artikl2-'+(user?user.id:'web')+'-';
const S={};
const blank=()=>({w:{},r:{},s:{},u:0});
const fix=o=>o&&typeof o==='object'&&o.w&&o.r&&o.s?o:null;
for(const L of LK){let o=null;try{o=fix(JSON.parse(localStorage.getItem(LS+L)))}catch(e){}S[L]=o||blank()}
const dirty=new Set();let ct=0;
function save(L){
  S[L].u=Date.now();
  try{localStorage.setItem(LS+L,JSON.stringify(S[L]))}catch(e){}
  if(cloud){dirty.add(L);clearTimeout(ct);ct=setTimeout(flush,1200)}
}
function flush(){
  clearTimeout(ct);
  for(const L of dirty){
    let j=encode(L,true);
    /* sig'masa, qo'shimcha so'zlar alohida yozuvga ('x'+L) o'tadi */
    if(j.length>4096)try{cloud.setItem('x'+L,words(L,true),()=>{});j=encode(L,true,false);if(j.length>4096)j=encode(L,false,false)}catch(e){}
    try{cloud.setItem('a'+L,j,()=>{})}catch(e){}
  }
  dirty.clear();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cloud)flush()});
const st=k=>S[W[k].L].w[k]||(S[W[k].L].w[k]={});
const get=k=>S[W[k].L].w[k]||{};
/* Telegram xotirasida bitta yozuv 4096 belgigacha, shuning uchun u yerga ixcham ko'rinishda yoziladi:
   "der Tisch":{m:1,iv:7,d:"2026-12-27"} -> "rTisch:4:7:20814" */
const DAY=864e5,CODE={der:'r',die:'e',das:'s'},DEC={r:'der',e:'die',s:'das'};
const zip=k=>CODE[k.slice(0,3)]+k.slice(4),unzip=k=>DEC[k[0]]+' '+k.slice(1);
/* raunddagi so'zlar ro'yxatdagi o'rni bilan yoziladi. Ro'yxat keyin o'zgarsa (h mos kelmasa),
   tugallanmagan raund boshidan boshlanadi, o'rganilgan so'zlar esa saqlanib qoladi */
const listId=L=>{let h=0;for(const c of DARS[L].keys.join())h=(h*31+c.charCodeAt(0))|0;return h};
/* ex: true faqat qo'shimcha so'zlar, false faqat asosiylar, berilmasa hammasi */
const words=(L,ex)=>Object.entries(S[L].w).filter(([k])=>ex===undefined||!!(W[k]&&W[k].ex)===ex)
  .map(([k,x])=>[zip(k),(x.a?1:0)|(x.t?2:0)|(x.m?4:0),x.iv||'',x.d?Date.parse(x.d)/DAY:''].join(':')).join(',');
function encode(L,withS,ex){
  const o=S[L],ix=k=>DARS[L].keys.indexOf(k),w=words(L,ex);
  const s={};
  if(withS)for(const r in o.s){const q=o.s[r];s[r]={...q,q:r==='3'?q.q:q.q.map(ix),res:q.res.join(''),wk:(q.wk||[]).map(ix)}}
  return JSON.stringify({w,r:o.r,s,u:o.u,h:listId(L),...(ex===false?{x:1}:{})});
}
function decode(L,j,more){
  const o=JSON.parse(j),w={},at=i=>DARS[L].keys[i];
  if(o.h!==listId(L))o.s={};delete o.h;
  const list=[o.w,o.x&&more].filter(Boolean).join();delete o.x;
  for(const e of list?list.split(','):[]){
    const[k,fl,iv,d]=e.split(':'),x=w[unzip(k)]={};
    if(fl&1)x.a=1;if(fl&2)x.t=1;if(fl&4)x.m=1;if(iv)x.iv=+iv;if(d)x.d=new Date(d*DAY).toISOString().slice(0,10);
  }
  for(const r in o.s){const q=o.s[r];if(r!=='3')q.q=q.q.map(at);q.res=[...q.res].map(Number);q.wk=q.wk.map(at)}
  return fix({...o,w});
}

/* ---------- kanalga obuna ----------
   Birinchi mashq boshlangan Lektion erkin. Boshqa Lektion obuna tasdiqlangach ochiladi.
   Obuna bo'lganlarga oyna umuman chiqmaydi: avval tekshiriladi, keyin ko'rsatiladi.
   G: {l: birinchi Lektion, ok:1 obuna tasdiqlangan, w: ochmoqchi bo'lgan Lektion}. Telegram xotirasida ham turadi */
const O=window.SOZLAMA||{},init=(tg&&tg.initData)||'';
const gated=!!(O.kanal&&O.api&&(init||O.bot));
let G={},pass=false;
try{G=JSON.parse(localStorage.getItem(LS+'g'))||{}}catch(e){}
function setG(x){
  G={...G,...x};const j=JSON.stringify(G);
  try{localStorage.setItem(LS+'g',j)}catch(e){}
  if(cloud)try{cloud.setItem('g',j,()=>{})}catch(e){}
}
/* Lektionda mashq boshlandi: birinchisi eslab qolinadi, yangi boshlangani botga bildiriladi */
const told=new Set();
function begin(L){
  if(!G.l)setG({l:L});
  if(!told.has(L)){told.add(L);quiet()}
}
const begun=()=>LK.filter(L=>told.has(L)||['w','r','s'].some(x=>Object.keys(S[L][x]).length));
const free=L=>!gated||pass||G.ok||!G.l||G.l===L;
async function enter(L){
  if(free(L))return go({n:'lek',L});
  if(!init)return go({n:'gate',L});
  go({n:'wait',L});const at=view,r=await askSub();
  if(view!==at)return;
  /* server javob bermasa, odam aybdor emas: shu safar o'tkazamiz, keyingi kirishda yana tekshiriladi */
  if(r===null)pass=true;
  if(r===false)setG({w:L});
  go({n:r===false?'gate':'lek',L});
}
/* true: obuna, false: obuna emas, null: tekshirib bo'lmadi */
async function post(more){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
  try{
    /* sarlavhasiz oddiy matn: Apps Script faqat shunday so'rovning javobini o'qishga ruxsat beradi */
    return await(await fetch(O.api,{method:'POST',body:JSON.stringify({initData:init,...more}),signal:c.signal})).json();
  }catch(e){return {}}finally{clearTimeout(t)}
}
async function askSub(more){
  const o=await post(more);
  if(!o.ok||typeof o.sub!=='boolean')return null;
  if(o.sub&&!G.ok)setG({ok:1});
  return o.sub;
}
/* orqa fonda: kirgani va boshlagan Lektionlari bot egasining hisobiga yoziladi, obunasi ham tekshiriladi.
   Obuna bo'lib qaytgan odamga oyna o'zi ochiladi */
async function quiet(){
  if(!O.api||!init)return;
  const was=G.ok;
  if(!await askSub({l:begun()})||was)return;
  /* kanalga o'tganda ilova yopilib qolgan bo'lsa ham, o'sha Lektiondan davom etadi */
  const L=G.w;if(L)setG({w:0});
  if(view.n==='gate')go({n:'lek',L:view.L});else if(L&&view.n==='home')go({n:'lek',L});
}
async function confirmSub(el){
  const m=document.getElementById('gmsg');
  el.disabled=true;el.textContent=T.gate.checking;m.textContent='';
  const r=await askSub();
  if(view.n!=='gate')return;
  if(r===null)pass=true;
  if(r!==false){buzz('success');setG({w:0});return go({n:'lek',L:view.L})}
  el.disabled=false;el.textContent=T.gate.done;m.textContent=T.gate.no;buzz('warning');
}
function openLink(u){try{if(init)return tg.openTelegramLink(u)}catch(e){}window.open(u,'_blank','noopener')}
/* Mini app kanalning ustida ochilgan bo'lsa, havola bosilganda ham joyidan qimirlamaydi va kanal ko'rinmaydi.
   Birinchi bosishda ilovaga tegmaymiz (Telegram uni o'zi pastga tushiradi). Qayta bosilganda ham joyida
   qolsa, yopamiz, chunki Telegramda ilovani pastga tushiradigan buyruq yo'q. Qayta kirganda G.w dagi Lektiondan davom etadi */
let ch=0,taps=0;
const stay=()=>clearTimeout(ch);
function openChannel(){
  openLink(O.kanal);
  if(!init||!taps++)return;
  const t=Date.now();stay();
  ch=setTimeout(()=>{
    if(document.hidden||tg.isActive===false||Date.now()-t>2500)return;
    if(cloud)flush();
    try{tg.close()}catch(e){}
  },900);
}
const returned=()=>{if(view.n==='gate')quiet()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stay();else returned()});
try{if(init&&v('8.0')){tg.onEvent('deactivated',stay);tg.onEvent('activated',returned)}}catch(e){}

/* ---------- xato haqida yozish: xabar bot orqali faqat egasiga boradi ---------- */
const canReport=!!(O.api&&init);
let dlg=null;
const closeDlg=()=>{if(dlg){dlg.remove();dlg=null}};
/* qaysi so'z yoki gap ekani o'zi qo'shiladi */
function where(){
  if(view.n!=='play'||!P)return '';
  const k=P.q[P.i],L=P.L||(W[k]?W[k].L:0),r=`${L?name(L)+', ':''}${T.rounds[P.r].name}: `;
  if(P.r===3){const{q,bs}=question();return r+bs.reduce((s,b)=>s.replace('_','['+b.ans+']'),q[0])}
  return r+`${k} = ${W[k].uz}`;
}
function report(){
  closeTip();closeDlg();
  const w=where(),R=T.report;
  dlg=document.createElement('dialog');dlg.className='rep';dlg.dataset.w=w;
  dlg.innerHTML=`<form method="dialog"><h2>${w?R.title:R.homeTitle}</h2>${w?`<p class="mut">${esc(w)}</p>`:''}
<textarea rows="3" maxlength="500" aria-label="${w?R.ph:R.homePh}" placeholder="${w?R.ph:R.homePh}"></textarea><p class="rmsg" role="status"></p>
<div class="pair"><button type="button" class="btn sec" data-act="repclose">${R.close}</button><button type="button" class="btn sun" data-act="repsend">${R.send}</button></div></form>`;
  document.body.append(dlg);dlg.addEventListener('close',closeDlg);dlg.showModal();
}
async function sendReport(el){
  const d=dlg,R=T.report,m=d.querySelector('.rmsg'),t=d.querySelector('textarea').value.trim(),w=d.dataset.w;
  if(!t&&!w){m.textContent=R.empty;return}
  el.disabled=true;el.textContent=R.sending;m.textContent='';
  const o=await post({xabar:t,joyi:w});
  if(d!==dlg)return;
  if(o.ok){buzz('success');d.querySelector('form').innerHTML=`<h2 role="status">${R.ok}</h2><button type="button" class="btn sun" data-act="repclose">${R.close}</button>`;return}
  el.disabled=false;el.textContent=R.send;m.textContent=o.error==='limit'?R.limit:R.fail;buzz('warning');
}
const repLink=on=>canReport?`<button class="link" id="rep" data-act="report"${on?'':' style="visibility:hidden"'}>${T.report.link}</button>`:'';

const known=L=>DARS[L].keys.filter(k=>get(k).m).length;
const all=()=>Object.keys(W);
const due=()=>all().filter(k=>{const o=get(k);return o.d&&o.d<=day()});
const bad=t=>all().filter(k=>get(k)[t]);

function markWrong(k){const o=st(k);o.a=1;delete o.m;o.iv=1;o.d=day(1)}
function markRight(k){
  const o=st(k);delete o.a;o.m=1;
  if(!o.d||o.d<=day()){o.iv=!o.iv||o.iv<7?7:Math.min(60,o.iv*2);o.d=day(o.iv)}
}

/* ---------- talaffuz ---------- */
const synth=window.speechSynthesis;
let voice=null;
const findVoice=()=>{try{voice=synth.getVoices().find(x=>/^de/i.test(x.lang))||null}catch(e){}};
if(synth){findVoice();try{synth.addEventListener('voiceschanged',findVoice)}catch(e){}}
function speak(t){try{synth.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';if(voice)u.voice=voice;u.rate=.88;synth.speak(u)}catch(e){}}

/* ---------- belgilar ---------- */
const ico=d=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={ok:ico('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),back:ico('<path d="M15 5l-7 7 7 7"/>'),go:ico('<path d="M9 5l7 7-7 7"/>'),lock:ico('<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/>'),
  say:ico('<path d="M4 10v4h3l5 4V6L7 10z" fill="currentColor"/><path d="M16 9.2a4 4 0 010 5.6M18.6 6.6a8 8 0 010 10.8"/>')};
/* savat: ichida nechta so'z bo'lsa, shuncha qog'oz ko'rinadi (4 tagacha) */
function basket(n){
  const slips=[[24,-10],[50,7],[37,-3],[60,14]].slice(0,Math.min(n,4)).map(([x,r])=>`<rect x="${x}" y="7" width="20" height="30" rx="4" fill="var(--sun)" stroke="var(--ink)" stroke-width="2" transform="rotate(${r} ${x+10} 22)"/>`).join('');
  return `<svg viewBox="0 0 104 82" aria-hidden="true">${slips}
<path d="M13 32h78l-8 42a7 7 0 01-7 6H28a7 7 0 01-7-6z" fill="currentColor"/>
<path d="M17 46h70M20 60h64M30 37l5 43M44 37l2 43M60 37l-2 43M74 37l-5 43" stroke="var(--bg)" stroke-width="2" opacity=".38" fill="none"/>
<rect x="7" y="25" width="90" height="12" rx="6" fill="currentColor"/><rect x="7" y="25" width="90" height="12" rx="6" fill="#fff" opacity=".22"/>
<circle cx="52" cy="58" r="17" fill="var(--bg)"/><text x="52" y="66" text-anchor="middle" font-family="Lexend,sans-serif" font-size="23" font-weight="800" fill="var(--ink)">${n}</text></svg>`;
}
const sayBtn=t=>synth?`<button class="say" data-act="say" data-t="${esc(t)}" aria-label="${T.listen}">${I.say}</button>`:'';
const row=k=>{const x=W[k];return `<div class="w"><span><b class="at ${x.a}">${x.a}</b> ${esc(x.w)}</span><em>${esc(x.uz)}</em>${synth?`<button class="ic" data-act="say" data-t="${esc(k)}" aria-label="${T.listen}: ${esc(k)}">${I.say}</button>`:''}</div>`};
const dots='<span class="dots"><i></i><i></i><i></i></span>';
const size=n=>Math.min(46,Math.floor((Math.min(innerWidth,620)-72)/(n*.6+1.2)));

/* ---------- sahifalar ---------- */
let view={n:'home'},P=null,lock=0,timers=[];
const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
let shown=0;
function go(x){shown=Date.now();timers.forEach(clearTimeout);timers=[];view=x;closeTip();closeDlg();render();scrollTo(0,0);renew();
  try{if(user&&v('6.1'))x.n==='home'?tg.BackButton.hide():tg.BackButton.show()}catch(e){}}
function back(){
  if(dlg)return closeDlg();
  const n=view.n;
  if(n==='play'||n==='intro'||n==='result'){const L=P&&P.L,from=P&&P.from,P0=P&&P.fl;P=null;return go(L?{n:'lek',L}:{n:from||'home',L:P0})}
  go(['lek','gate','wait'].includes(n)?{n:'level',v:lvl(view.L)}:{n:'home'});
}
const topbar=x=>`<div class="in top"><button class="ic" data-act="back" aria-label="${T.back}">${I.back}</button>${x||''}</div>`;
const V={
  home(){
    const d=due().length,m=new Set([...bad('a'),...bad('t')]).size;
    return `<header class="hero"><div class="in"><div class="fan" aria-hidden="true"><div class="der"><b>der</b>Tisch</div><div class="das"><b>das</b>Bett</div><div class="die"><b>die</b>Lampe</div></div>
<h1>${T.home.title}</h1><p>${T.home.sub}</p></div></header>
<div class="in stack">${LEVELS.map(v=>{const ks=all().filter(k=>!W[k].ex&&lvl(W[k].L)===v),n=ks.length,ok=ks.filter(k=>get(k).m).length;
  return `<button class="lv" data-act="level" data-v="${v}"><b>${v}</b><span>${f(T.home.known,{ok,n})}<span class="bar"><i style="width:${ok/n*100}%"></i></span></span>${I.go}</button>`}).join('')}
<div class="locks">${['B2'].map(x=>`<div class="lock"><div><b>${x}</b>${I.lock}</div><span>${T.home.soon}</span></div>`).join('')}</div>
<div>${d?`<button class="line" data-act="review"><span><b>${T.home.review}</b><span class="mut">${f(T.home.reviewSub,{n:d})}</span></span><span class="count">${d}</span></button>`:''}
<button class="line" data-act="mist"><span><b>${T.home.mistakes}</b><span class="mut">${m?f(T.home.mistakesSub,{n:m}):T.home.mistakesNone}</span></span><span class="count${m?'':' z'}">${m}</span></button>
${canReport?`<button class="line" data-act="report"><span><b>${T.report.home}</b><span class="mut">${T.report.homeSub}</span></span>${I.go}</button>`:''}</div>
</div>`;
  },
  level(){
    return `<header class="head">${topbar()}<div class="in"><h1>${view.v}</h1><p>${T.level.sub}</p></div></header><div class="in list">${LK.filter(L=>lvl(L)===view.v).map(L=>{
      const x=DARS[L];
      return `<button class="line" data-act="lek" data-l="${L}"><span class="num">${num(L)}</span><span><b>Lektion ${num(L)}</b><span class="mut">${esc(x.topic)}</span><span class="bar"><i style="width:${known(L)/x.keys.length*100}%"></i></span></span><span class="mut">${known(L)}/${x.keys.length}</span></button>`}).join('')}</div>`;
  },
  lek(){
    const L=view.L,x=DARS[L],s=S[L],now=[1,2,3].find(r=>!s.r[r]);
    return `<header class="head">${topbar()}<div class="in"><h1>${name(L)}</h1><p><b>${esc(x.title)}</b><br>${esc(x.topic)}</p><p>${f(T.home.known,{ok:known(L),n:x.keys.length})}</p></div></header><div class="in stack">
${[1,2,3].map(r=>{const t=T.rounds[r],q=s.s[r],d=s.r[r],lk=lockedBy(L,r);if(r===3&&!testOf(L).length)return '';
  if(lk)return `<button class="rd shut" data-act="shut" data-n="${lk}"><span><span class="mut">${f(T.round,{n:r})}</span><b>${t.name}</b><span class="mut msg" role="status">${t.sub}</span></span><span class="go">${I.lock}</span></button>`;
  return `<button class="rd${r===now?' now':''}" data-act="play" data-r="${r}"><span><span class="mut">${f(T.round,{n:r})}</span><b>${t.name}</b><span class="mut">${q?f(T.paused,{i:q.i,n:q.q.length}):d?f(t.done,{ok:d.ok,n:d.n}):t.sub}</span></span><span>${d&&!q?`<span class="go tick">${I.ok}</span>`:`<span class="go">${I.go}</span>`}</span></button>`}).join('')}
<details><summary>${T.allWords} (${x.keys.length})</summary>${x.keys.map(row).join('')}</details>
${x.more.length?`<details><summary>${T.extra.title} (${x.more.length})</summary><p class="mut" style="margin-bottom:12px">${T.extra.sub}</p><div class="pair"><button class="btn sun" data-act="extra" data-r="1">${T.extra.cards}</button><button class="btn sun" data-act="extra" data-r="2">${T.extra.quiz}</button></div>${x.more.map(row).join('')}</details>`:''}</div>`;
  },
  wait(){return `<div class="gate">${topbar()}<div class="in wait" role="status"><span class="dots"><i></i><i></i><i></i></span>${T.gate.opening}</div></div>`},
  gate(){
    return `<div class="gate">${topbar()}<div class="in"><div class="fan" aria-hidden="true"><div class="der"><b>der</b>Kanal</div><div class="das"><b>das</b>Wort</div><div class="die"><b>die</b>Sprache</div></div>
<h1>${T.gate.title}</h1><p>${T.gate.text}</p>
<div class="acts">${init?`<button class="btn" data-act="chan">${T.gate.channel}</button><button class="btn lite" data-act="subbed">${T.gate.done}</button><p id="gmsg" role="status"></p>`:`<button class="btn" data-act="inbot">${T.gate.inBot}</button>`}</div></div></div>`;
  },
  mist(){
    const g=['a','t'].map(t=>[t,bad(t)]);
    return `<header class="head">${topbar()}<div class="in"><h1>${T.mistakes.title}</h1></div></header><div class="in stack">${g.every(x=>!x[1].length)?`<p>${T.mistakes.empty}</p>`:
      `<p class="mut">${T.mistakes.note}</p>`+g.filter(x=>x[1].length).map(([t,ks])=>`<section><h2>${T.mistakes[t]} (${ks.length})</h2><div style="margin:10px 0 14px">${ks.map(row).join('')}</div><button class="btn sun" data-act="fixm" data-t="${t}">${T.mistakes.go}</button></section>`).join('')}</div>`;
  },
  /* raund oldidan ~2 soniya turadigan ekran, bossa o'tib ketadi */
  intro(){
    return `<div class="intro" role="button" tabindex="0" data-act="skip"><div class="in"><b>${P.r}</b><h2>${f(T.round,{n:P.r}).toUpperCase()}</h2><h1>${T.rounds[P.r].name}</h1><p>${f(T.rounds[P.r].intro,{n:P.q.length})}</p></div></div>`;
  },
  play(){return P.r===1?cards():P.r===2?quiz():test()},
  result(){
    const n=P.q.length,ok=P.res.filter(Boolean).length,pc=ok/n*100,miss=P.q.filter((_,i)=>!P.res[i]);
    const lv=T.result.levels.find(x=>pc>=x.min),nx=P.L&&P.r<3&&(P.r+1<3||testOf(P.L).length)?P.r+1:0;
    const ks=P.r===3?[...new Set(P.wk||[])]:miss;
    return `<header class="res">${topbar()}<div class="in"><div class="big" role="img" aria-label="${f(T.result.score,{n,ok})}">${ok}<small>/${n}</small></div><div class="strip" aria-hidden="true">${P.res.map(x=>`<i${x?'':' class="x"'}></i>`).join('')}</div><p class="say2">${pick(lv.say,P.seed)}</p></div></header>
<div class="in stack">${miss.length?`<button class="btn" data-act="retry">${f(T.result.retry,{n:miss.length})}</button>`:''}
${nx?`<button class="btn ${miss.length?'sec':'sun'}" data-act="play" data-r="${nx}">${f(T.result.next,{n:nx,w:T.rounds[nx].name})}</button>`:P.L&&nextL(P.L)?`<button class="btn ${miss.length?'sec':'sun'}" data-act="lek" data-l="${nextL(P.L)}">${lvl(nextL(P.L))===lvl(P.L)?T.result.nextL:f(T.result.nextLevel,{w:name(nextL(P.L))})}</button>`:''}
<button class="btn sec" data-act="back">${P.L||P.fl?T.result.back:P.from==='mist'?T.back:T.result.home}</button>
${ks.length?`<section><h2 style="margin:10px 0 8px">${T.result.missed}</h2>${ks.map(row).join('')}${P.r===2?`<p class="mut" style="margin-top:10px">${T.result.later}</p>`:''}</section>`:''}</div>`;
  },
};
function render(){app.innerHTML=V[view.n]()}

/* ---------- mashqni boshlash ---------- */
/* 2-raund 1-dagi hamma so'z ko'rib chiqilgach, 3-raund 2-dan keyin ochiladi. Raundga shunchaki
   kirib qo'ygani hisobga olinmaydi. S[L].r[n] raund oxirigacha borilganda yoziladi va o'chmaydi.
   Qulf bo'lsa, avval tugatilishi kerak bo'lgan raund raqamini qaytaradi, ochiq bo'lsa 0 */
function lockedBy(L,r){
  for(let n=1;n<r;n++)if(!S[L].r[n])return n;
  return 0;
}
/* P: {L,r,q,i,res,retry,from}. L=0 bo'lsa, xatolar yoki takrorlash mashqi (saqlanmaydi) */
function start(L,r,q,extra){
  P={L,r,q,i:0,res:[],seed:Math.floor(Math.random()*99),step:0,streak:0,...extra};
  keep();L&&!P.retry?intro():go({n:'play'});
}
const INTRO=2200;
function intro(){go({n:'intro'});later(()=>{if(view.n==='intro')go({n:'play'})},INTRO)}
const pack=(i,res)=>({q:P.q,i,res,retry:P.retry?1:0,wk:P.wk||[]});
function keep(){
  if(!P.L)return;
  const s=S[P.L].s;
  if(P.i>=P.q.length)delete s[P.r];else s[P.r]=pack(P.i,P.res);
  save(P.L);
}
function open(L,r){
  if(lockedBy(L,r))return;
  begin(L);
  const x=DARS[L],s=S[L].s[r],ts=testOf(L).map(t=>t[0]);
  const valid=r===3?t=>ts.includes(t):k=>x.keys.includes(k);
  if(s&&s.q.every(valid)&&s.i<s.q.length){P={L,r,q:s.q,i:s.i,res:s.res,retry:!!s.retry,wk:s.wk||[],seed:s.i,step:0,streak:0};return intro()}
  start(L,r,r===1?x.keys.slice():r===2?shuffle(x.keys):shuffle(ts));
}
function advance(ok){
  P.res[P.i]=ok?1:0;P.i++;P.step=0;P.ans=null;P.sel=[];P.cur=0;
  if(P.i>=P.q.length){
    if(P.L&&!P.retry)S[P.L].r[P.r]={ok:P.res.filter(Boolean).length,n:P.q.length};
    keep();return go({n:'result'});
  }
  keep();timers.forEach(clearTimeout);timers=[];closeTip();render();
}
const progbar=()=>topbar(`<div class="pg"><div class="cnt">${P.L?f(T.round,{n:P.r})+' · '+T.rounds[P.r].name+' · ':''}${P.i+1}/${P.q.length}</div><div class="prog"><i style="width:${P.i/P.q.length*100}%"></i></div></div>`);

/* ---------- 1-raund: kartochka va savatlar ---------- */
function binCount(b){return (P.bins||[]).filter(x=>x===b).length}
function cards(){
  const x=W[P.q[P.i]],z=P.step;
  return progbar()+`<div class="in play"><div class="card drag in2" id="card" role="button" tabindex="0" data-act="flip">${cardIn(x,z)}</div>
<p class="mut hint" id="hint" aria-live="polite">${T.hint[z]}</p>
<div class="bins">${['a','t','ok'].map(b=>`<button class="bin ${b}${z<(b==='a'?1:2)?' dim':''}" data-act="bin" data-b="${b}">${basket(binCount(b))}<span>${T.bins[b]}</span></button>`).join('')}</div>
<div class="links"><button class="link" data-act="undo"${P.prev?'':' style="visibility:hidden"'}>${T.undo}</button>${repLink(z>1)}</div></div>`;
}
const cardIn=(x,z)=>`${z?sayBtn(x.k):''}<div class="wd" style="font-size:${size(x.k.length)}px"><span class="pill ${x.a}${z?' on':''}">${z?x.a:dots}</span><span>${esc(x.w)}</span></div>
<div class="uz" style="min-height:31px">${z>1?esc(x.uz):x.hint?`(${x.hint})`:''}</div>${z>1&&rule(x)?`<div class="rule">${esc(rule(x))}</div>`:''}`;
function flip(){
  if(P.step>=2)return;P.step++;buzz('tap');
  const c=document.getElementById('card');c.innerHTML=cardIn(W[P.q[P.i]],P.step);
  document.getElementById('hint').textContent=T.hint[P.step];
  const rp=document.getElementById('rep');if(rp&&P.step>1)rp.style.visibility='';
  app.querySelectorAll('.bin').forEach(b=>b.classList.toggle('dim',P.step<(b.dataset.b==='a'?1:2)));
}
function toBin(b,el){
  if(lock)return;
  if(P.step<(b==='a'?1:2)){document.getElementById('hint').textContent=T.openFirst;buzz('warning');return resetCard()}
  const k=P.q[P.i],o=st(k);
  P.prev={k,o:{...o}};
  if(b==='a'){o.a=1;delete o.m;o.d=o.d&&o.d<day(1)?o.d:day(1)}else if(b==='t'){o.t=1;o.d=o.d&&o.d<day(1)?o.d:day(1)}else delete o.t;
  if(!P.L)save(W[k].L);
  (P.bins=P.bins||[]).push(b);buzz(b==='ok'?'success':'tap');
  const c=document.getElementById('card'),r=c.getBoundingClientRect(),t=el.getBoundingClientRect();
  const base=c.dx||c.dy?[c.dx,c.dy]:[0,0];
  c.classList.remove('in2');c.classList.add('fly');
  c.style.transform=`translate(${base[0]+t.left+t.width/2-r.left-r.width/2}px,${base[1]+t.top+20-r.top-r.height/2}px) scale(.12)`;c.style.opacity='.3';
  lock=1;setTimeout(()=>{lock=0;if(view.n==='play'&&P&&P.q[P.i]===k)advance(b==='ok')},250);
}
function undo(){
  if(!P.prev||lock)return;
  const{k,o}=P.prev;S[W[k].L].w[k]=o;P.prev=null;P.i--;P.res.pop();P.bins.pop();P.step=0;keep();if(!P.L)save(W[k].L);render();
}
/* surish */
let D=null,noClick=0;
const resetCard=()=>{const c=document.getElementById('card');if(c){c.style.transform='';c.dx=c.dy=0}};
const binAt=(x,y)=>[...app.querySelectorAll('.bin')].find(b=>{const r=b.getBoundingClientRect();return x>=r.left-4&&x<=r.right+4&&y>=r.top-24});
app.addEventListener('pointerdown',e=>{
  const c=e.target.closest('.drag');if(!c||e.target.closest('.say')||lock||!e.isPrimary)return;
  D={c,x:e.clientX,y:e.clientY,m:false};
});
addEventListener('pointermove',e=>{
  if(!D||!e.isPrimary)return;const x=e.clientX-D.x,y=e.clientY-D.y;
  if(!D.m&&Math.hypot(x,y)<9)return;
  if(!D.m){D.m=true;D.c.classList.remove('in2');D.c.style.transition='none';D.c.style.zIndex=3;try{D.c.setPointerCapture(e.pointerId)}catch(_){}
    const r=D.c.getBoundingClientRect();D.c.style.transformOrigin=`${D.x-r.left}px ${D.y-r.top}px`}
  D.c.style.transform=`translate(${x}px,${y}px) scale(.34) rotate(${Math.max(-10,Math.min(10,x/16))}deg)`;
  const h=binAt(e.clientX,e.clientY);app.querySelectorAll('.bin').forEach(b=>b.classList.toggle('hit',b===h));
});
function drop(e){
  if(!D||!e.isPrimary)return;const d=D;D=null;if(!d.m)return;
  noClick=Date.now();d.c.style.transition='';
  app.querySelectorAll('.bin').forEach(b=>b.classList.remove('hit'));
  const h=e.type==='pointerup'&&binAt(e.clientX,e.clientY);
  if(h){d.c.style.transformOrigin='';toBin(h.dataset.b,h)}else resetCard();
}
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);

/* ---------- 2-raund va 3-raund: javob tanlash ----------
   P.step: 0 savol, 1 karta yashil/qizil yonib turibdi, 2 to'g'ri javob va izoh */
const FLASH=850;
function feedback(){return P.ok?(T.streak[P.streak]||pick(T.right,P.seed+P.i)):P.step===2?T.wrong:''}
const cls=()=>P.step===1?(P.ok?' good':' bad'):P.step===0?' in2':'';
const fb=()=>P.step&&feedback()?`<div class="fb" role="status">${esc(feedback())}</div>`:'';
const nextBtn=`<button class="btn" data-act="next">${T.next}</button>`;
function quiz(){
  const x=W[P.q[P.i]],z=P.step;
  return progbar()+`<div class="in play"><div class="card${cls()}">${fb()}${z===2?sayBtn(x.k):''}
<div class="wd" style="font-size:${size(x.k.length)}px"><span class="pill ${x.a}${z===2?' on':''}">${z===0?dots:z===1?P.ans:x.a}</span><span>${esc(x.w)}</span></div>
${z<2&&x.hint?`<div class="uz">(${x.hint})</div>`:''}${z===2?`<div class="uz">${esc(x.uz)}</div><div class="more">${x.pl==='='?'':x.pl?f(T.plural,{w:'die '+esc(x.pl)}):T.noPlural}</div>${rule(x)||!P.ok?`<div class="rule">${esc(rule(x)||T.noRule)}</div>`:''}`:''}</div>
<div class="opts">${z===2?nextBtn:['der','die','das'].map(a=>`<button class="opt ${a}" data-act="ans" data-a="${a}">${a}</button>`).join('')}</div>${repLink(z===2)}</div>`;
}
/* savol turlari: tugmalar va har artiklga to'g'ri javob */
const KIND={};
{
  /* c: kelishik, faqat izoh uchun */
  const N='Nominativ',A='Akkusativ',D='Dativ',add=(k,opts,der,die,das,c)=>KIND[k]={opts,der,die,das,c:c||N};
  add('nom',['der','die','das'],'der','die','das');
  add('akk',['der','den','die','das'],'den','die','das',A);
  add('dat',['der','den','dem','das'],'dem','der','dem',D);
  /* Wo? yoki Wohin?: ikkalasida ham hamma javob ko'rinadi */
  add('wo',['der','die','das','den','dem'],'dem','der','dem',D);
  add('wohin',['der','die','das','den','dem'],'den','die','das',A);
  add('pron',['er','sie','es'],'er','sie','es');
  add('pronakk',['ihn','sie','es'],'ihn','sie','es',A);
  add('prondat',['ihm','ihr','ihn'],'ihm','ihr','ihm',D);
  add('rel',['der','die','das'],'der','die','das');
  add('relakk',['der','den','die','das'],'den','die','das',A);
  add('reldat',['der','den','dem'],'dem','der','dem',D);
  add('zu',['zum','zur'],'zum','zur','zum',D);
  add('bei',['beim','bei der'],'beim','bei der','beim',D);
  add('von',['vom','von der'],'vom','von der','vom',D);
  /* wegen, trotz, während: ot ham -s yoki -es oladi */
  add('gen',['der','des','die'],'des','der','des','Genitiv');
  add('eingen',['eines','einer','einen'],'eines','einer','eines','Genitiv');
  add('welch',['welcher','welche','welches'],'welcher','welche','welches');
  add('dies',['dieser','diese','dieses'],'dieser','diese','dieses');
  /* ein, kein, mein… : nom ein/eine/ein, akk einen/eine/ein, dat einem/einer/einem */
  for(const e of ['ein','kein','mein','dein','ihr','sein','unser','euer']){
    const x=e==='euer'?'eur':e;
    add(e,[e,x+'e'],e,x+'e',e);
    add(e+'akk',[e,x+'e',x+'en'],x+'en',x+'e',e,A);
    add(e+'dat',[x+'em',x+'er',x+'en'],x+'em',x+'er',x+'em',D);
  }
}
/* sifatlar: "adj0akk:heiß" va "adj0dat:heiß" artiklsiz (heißen Kakao), "adj:rot" ein dan keyin, "adjakk:rot" einen/eine/ein dan keyin, "defakk:rot" den/die/das dan keyin */
function kindOf(k){
  if(KIND[k])return KIND[k];
  const[t,x]=k.split(':'),e=x+'e',en=x+'en',er=x+'er',es=x+'es',em=x+'em';
  return KIND[k]=t==='adj0akk'?{opts:[en,e,es],der:en,die:e,das:es,c:'Akkusativ',bare:1}
    :t==='adj0dat'?{opts:[em,er,en],der:em,die:er,das:em,c:'Dativ',bare:1}
    :t==='adj'?{opts:[er,e,es],der:er,die:e,das:es,c:'Nominativ',pre:{der:'ein',die:'eine',das:'ein'}}
    :t==='adjakk'?{opts:[en,e,es],der:en,die:e,das:es,c:'Akkusativ',pre:{der:'einen',die:'eine',das:'ein'}}
    :{opts:[e,en],der:en,die:e,das:e,c:'Akkusativ',pre:{der:'den',die:'die',das:'das'}};
}
/* shu Lektiongacha o'tilgan grammatikaga mos savollar */
function testOf(L){
  const g=new Set(LK.filter(l=>l<=L).flatMap(l=>DARS[l].gram||[]));
  return (DARS[L].test||[]).filter(q=>q.slice(1).every(b=>g.has(b.split(/[ :]/)[0])));
}
function blanks(q,L){
  return q.slice(1).map(b=>{const[kind,w,by]=b.split(' '),k=all().find(k=>W[k].w===w&&W[k].L<=L),x=W[k];
    /* den Präsidenten, des Dialekts: gapda ot -n yoki -s bilan tursa, izohda ham shunday yoziladi */
    const t=q[0].match(/[\p{L}-]+/gu),fm=t.includes(x.w)?x.w:[x.pl,x.w+'s',x.w+'es'].find(w=>t.includes(w))||x.w;
    return {kind,k,x,fm,by,ans:kindOf(kind)[x.a]}});
}
const question=()=>{const q=testOf(P.L).find(t=>t[0]===P.q[P.i]);return {q,bs:blanks(q,P.L)}};
function why({kind,x,fm,by,ans}){
  if(kind==='nom'&&!by)return `Gapning egasi: ${x.k}`;
  const K=kindOf(kind),say=by&&by.replace(/_/g,' ')+' + '+K.c+': ';
  if(kind==='zu'||kind==='bei'||kind==='von')return `${kind} + Dativ: ${x.k} → ${ans} ${x.w}`;
  if(/^rel/.test(kind))return by?`${say}${x.a===ans?`${x.k}, ${ans} …`:`${x.k} → ${ans}`}`:`Nisbiy olmosh gapning egasi: ${x.k}, ${ans} …`;
  if(K.bare)return `${say}${x.k} → ${ans} ${fm} (artiklsiz)`;
  if(K.pre)return `${by?say:''}${x.k} → ${K.pre[x.a]} ${ans} ${fm}`;
  const def=['nom','akk','dat','wo','wohin'].includes(kind),to=/^pron/.test(kind)?ans:`${ans} ${fm}`;
  return (by?say:'')+(def&&fm===x.w?(x.a===ans?`${x.a} o‘zgarmaydi`:`${x.a} → ${ans}`):`${x.k} → ${to}`);
}
function test(){
  const{q,bs}=question(),z=P.step,sel=P.sel||(P.sel=[]),cur=P.cur||0;
  let n=0,cap=true;
  const words=q[0].split(' ').map(t=>{
    const m=t.match(/^(_|[\p{L}-]+)(.*)$/u),up=cap;cap=/[.?!]$/.test(t);
    if(m[1]!=='_')return `<span class="tok" role="button" tabindex="0" data-act="tip" data-w="${esc(m[1])}">${esc(m[1])}</span>${esc(m[2])}`;
    const j=n++,b=bs[j];let s=z===2?b.ans:sel[j];if(s&&up)s=s[0].toUpperCase()+s.slice(1);
    const two=bs.length>1&&!z;
    return `<span class="pill ${b.x.a}${z===2?' on':''}${two&&j===cur?' cur':''}"${two?` role="button" tabindex="0" data-act="blank" data-j="${j}"`:''}>${s||dots}</span>${esc(m[2])}`}).join(' ');
  const full=bs.reduce((s,b)=>s.replace('_',b.ans),q[0]).replace(/(^|[.?!] )(\p{L})/gu,(m,a,c)=>a+c.toUpperCase());
  const ex=bs.length>1&&!P.ok?bs.filter((b,j)=>sel[j]!==b.ans):bs;
  const opts=kindOf(bs[cur].kind).opts;
  return progbar()+`<div class="in play"><div class="card${sel.length&&!z?'':cls()}">${fb()}${z===2?sayBtn(full):''}<div class="sen">${words}</div>${z===2?`<div class="rule">${ex.map(b=>esc(why(b))).join('<br>')}</div>`:''}</div>
${z===2&&canReport?repLink(true):`<p class="mut hint">${z?'':T.glossHint}</p>`}
<div class="opts${opts.length===5?' five':opts.length===4?' four':opts.length===2?' two':''}${opts.some(o=>o.length>5)?' long':''}">${z===2?nextBtn:opts.map(a=>`<button class="opt n" data-act="ans" data-a="${a}">${a}</button>`).join('')}</div></div>`;
}
function answer(a){
  if(P.step)return;closeTip();
  if(P.r===3){
    const{bs}=question(),cur=P.cur||0;
    P.sel[cur]=a;
    const rest=bs.findIndex((_,j)=>!P.sel[j]);
    if(rest>=0){P.cur=rest;buzz('tap');return render()}
    const miss=bs.filter((b,j)=>P.sel[j]!==b.ans).map(b=>b.k);
    P.ok=!miss.length;P.wk=[...(P.wk||[]),...miss];
  }else{
    /* gapdagi xato kelishik xatosi bo'lishi mumkin, shuning uchun so'z holatini faqat 2-raund o'zgartiradi */
    const k=P.q[P.i];P.ans=a;P.ok=a===W[k].a||a===W[k].alt;P.ok?markRight(k):markWrong(k);save(W[k].L);
  }
  P.streak=P.ok?P.streak+1:0;P.step=1;
  /* yarim yo'lda chiqib ketsa ham javob saqlansin */
  if(P.L&&P.i+1<P.q.length){S[P.L].s[P.r]=pack(P.i+1,[...P.res,P.ok?1:0]);save(P.L)}
  buzz(P.ok?'success':'error');render();
  later(()=>{if(view.n==='play'&&P&&P.step===1){P.step=2;P.at=Date.now();render()}},FLASH);
}

/* ---------- gapdagi so'z tarjimasi ---------- */
let tip=null;
const gloss=w=>(P.L>200&&window.GLOSS3[w])||(P.L>100&&window.GLOSS2[w])||window.GLOSS[w];
function closeTip(){if(tip){tip.remove();tip=null}}
function showTip(el){
  const w=el.dataset.w,same=tip&&tip.el===el;closeTip();if(same)return;
  const n=all().find(k=>W[k].w===w||W[k].pl===w)||all().find(k=>W[k].w+'s'===w||W[k].w+'es'===w),uz=gloss(w)||(n&&W[n].uz)||gloss(w.toLowerCase());if(!uz)return;
  tip=document.createElement('div');tip.className='tip';tip.setAttribute('role','status');tip.textContent=uz;tip.el=el;document.body.append(tip);
  const r=el.getBoundingClientRect(),b=tip.getBoundingClientRect();
  tip.style.left=Math.max(8,Math.min(innerWidth-b.width-8,r.left+r.width/2-b.width/2))+'px';tip.style.top=Math.max(8,r.top-b.height-4)+'px';
}

/* ---------- bosishlar ---------- */
const ACT={
  shut:(d,el)=>{const m=el.querySelector('.msg');m.textContent=f(T.locked,{n:d.n});m.style.fontWeight=600;el.classList.remove('no');void el.offsetWidth;el.classList.add('no');buzz('warning')},
  blank:d=>{P.cur=+d.j;render()},
  back,level:d=>go({n:'level',v:d.v}),lek:d=>enter(+d.l),chan:openChannel,inbot:()=>openLink(O.bot),subbed:(d,el)=>confirmSub(el),report,repclose:closeDlg,repsend:(d,el)=>sendReport(el),mist:()=>go({n:'mist'}),
  play:d=>open(view.n==='lek'?view.L:P.L,+d.r),
  review:()=>start(0,2,shuffle(due()).slice(0,30),{from:'home'}),
  fixm:d=>start(0,d.t==='a'?2:1,shuffle(bad(d.t)).slice(0,30),{from:'mist'}),
  retry:()=>{const m=P.q.filter((_,i)=>!P.res[i]);start(P.L,P.r,shuffle(m),{retry:true,from:P.from,fl:P.fl})},
  skip:()=>{if(Date.now()-shown>200)go({n:'play'})},
  extra:d=>{const L=view.L,m=DARS[L].more;begin(L);start(0,+d.r,+d.r===2?shuffle(m):m.slice(),{from:'lek',fl:L})},
  say:d=>speak(d.t),flip,undo,bin:(d,el)=>toBin(d.b,el),ans:d=>answer(d.a),tip:(d,el)=>showTip(el),
  next:()=>{if(P.step===2&&Date.now()-P.at>250)advance(P.ok)},
};
document.addEventListener('click',e=>{
  if(Date.now()-noClick<80)return;
  const b=e.target.closest('[data-act]');
  if(!b||b.dataset.act!=='tip')closeTip();
  if(b)ACT[b.dataset.act](b.dataset,b);
});
document.addEventListener('keydown',e=>{
  const b=e.target.closest&&e.target.closest('[role=button][data-act]');
  if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return ACT[b.dataset.act](b.dataset,b)}
  if(view.n!=='play'||dlg)return;
  if(/^[1-4]$/.test(e.key)){const o=app.querySelectorAll('.opt,.bin')[e.key-1];if(o)o.click()}
  else if((e.key==='Enter'||e.key===' ')&&e.target===document.body){const n=app.querySelector('[data-act=next],[data-act=flip]');if(n){e.preventDefault();n.click()}}
});

/* ---------- yangi versiya ----------
   GitHub Pages sahifani telefonda 10 daqiqagacha eski holicha ushlab turadi. Shuning uchun ilova ochilganda va
   unga qaytilganda index.html dagi ?v= raqami tekshiriladi. Yangisi bo'lsa, faqat bosh sahifada (mashq yoki
   xabar yozish bo'linmasin) qayta yuklanadi. Natijalar localStorage va Telegram xotirasida, ularga tegilmaydi */
const VER=+((document.querySelector('script[src*="app.js?v="]')||{src:''}).src.split('v=')[1]||0);
let fresh=0,seen=0;
async function checkNew(){
  if(!VER||Date.now()-seen<3e4)return;seen=Date.now();
  try{
    const u=location.href.split('#')[0],t=await(await fetch(u,{cache:'reload'})).text();
    fresh=+(/app\.js\?v=(\d+)/.exec(t)||[])[1]||0;renew();
  }catch(e){}
}
function renew(){
  if(fresh<=VER||view.n!=='home'||dlg)return;
  /* bitta versiya uchun bir marta: qandaydir sabab bilan eskisi qaytsa, aylanib qolmasin */
  try{if(sessionStorage.getItem('artikl-v')===String(fresh))return;sessionStorage.setItem('artikl-v',fresh)}catch(e){return}
  if(cloud)flush();
  location.reload();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkNew()});

/* ---------- ishga tushirish: avval Telegram xotirasi, keyin sahifa ---------- */
function boot(){
  /* t.me/bot?startapp=l8 havolasi A1 ning, a2l8 A2 ning, b1l8 B1 ning 8-Lektionini ochadi */
  const m=/^(a2|b1)?l(\d+)$/.exec((tg&&tg.initDataUnsafe&&tg.initDataUnsafe.start_param)||''),L=m?+m[2]+({a2:100,b1:200}[m[1]]||0):0;
  DARS[L]?enter(L):go({n:'home'});
  quiet();checkNew();
}
let up=false;const once=()=>{if(!up){up=true;boot()}};
if(cloud){
  setTimeout(once,2500);
  /* yozuvlar ko'p, shuning uchun 50 tadan so'raladi */
  const ks=[...LK.map(L=>'a'+L),...LK.map(L=>'x'+L),'g'],o={};let left=Math.ceil(ks.length/50);
  const part=(err,x)=>{
    if(!err&&x)Object.assign(o,x);
    if(--left)return;
    if(o.g)try{const c=JSON.parse(o.g);G={l:c.l||G.l,ok:G.ok||c.ok,w:c.w};localStorage.setItem(LS+'g',JSON.stringify(G))}catch(e){}
    for(const L of LK){let c=null;try{c=o['a'+L]?decode(L,o['a'+L],o['x'+L]):null}catch(e){}
      if(c&&c.u>S[L].u&&!(up&&P&&(view.n==='play'||view.n==='intro'))){S[L]=c;try{localStorage.setItem(LS+L,JSON.stringify(c))}catch(e){}}}
    if(up){if(!['play','intro','result'].includes(view.n))render()}else once();
  };
  try{for(let i=0;i<ks.length;i+=50)cloud.getItems(ks.slice(i,i+50),part)}catch(e){once()}
}else once();
}
