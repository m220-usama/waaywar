// وعي v0.6 (lifelines, answer badges, category colors, bot names; v0.5 graphics + sound): territory quiz on a world map (24 regions) vs 1-3 bots. Timed questions and a flags category.
// Secure randomness: crypto.getRandomValues; Math.random only if window.crypto is missing (very old or non-browser engines).
(function(){const c=window.crypto,b=new Uint32Array(1),M=4294967296;
  const has=!!(c&&c.getRandomValues);
  window.WYR=has?function(){c.getRandomValues(b);return b[0]/M}:Math.random;
  // unbiased integer in [0,n) by rejection sampling
  window.WYI=function(n){if(!has)return Math.floor(Math.random()*n);const lim=M-(M%n);let x;do{c.getRandomValues(b);x=b[0]}while(x>=lim);return x%n};
  // Fisher-Yates, in place, returns the same array
  window.WYS=function(a){for(let i=a.length-1;i>0;i--){const j=window.WYI(i+1);const t=a[i];a[i]=a[j];a[j]=t}return a};
})();
const QTIME=15;
const SND=n=>{try{window.MWSound&&MWSound.sfx(n)}catch(e){}};
const CATI={history:'📜',geography:'🌍',science:'🔬',religion:'🕌',sports:'⚽',world:'🌐',flags:'🚩',arts:'🎨',tech:'💻'};
let PV=null,FXL=[];
const V5CSS=`
body{background:radial-gradient(1200px 600px at 50% -10%,var(--bgA) 0%,var(--bgB) 55%,var(--bgC) 100%) fixed}
body::before{content:'';position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle at 20% 30%,#e0b04a18 0,transparent 40%),radial-gradient(circle at 80% 70%,#2980b925 0,transparent 45%);animation:drift 14s ease-in-out infinite alternate}
@keyframes drift{to{transform:translate(3%,-2%) scale(1.08)}}
#app{position:relative}
h1{letter-spacing:1px;background:linear-gradient(var(--h1a),var(--acc));-webkit-background-clip:text;background-clip:text;color:transparent;animation:glow 3s ease-in-out infinite alternate}
@keyframes glow{from{filter:drop-shadow(0 0 2px #e0b04a55)}to{filter:drop-shadow(0 0 10px #e0b04acc)}}
button{background:linear-gradient(var(--btnA),var(--btnB));color:var(--btnF);box-shadow:0 3px 0 var(--btnC),0 6px 14px var(--shadow);transition:transform .08s,box-shadow .08s}
button:active{transform:translateY(3px);box-shadow:0 0 0 var(--btnC),0 2px 6px var(--shadow)}
button.sec{background:linear-gradient(var(--secA),var(--secB));color:var(--secF);box-shadow:0 3px 0 var(--secC),0 6px 14px var(--shadow)}
.card{background:linear-gradient(var(--cardA),var(--cardB));border:1px solid var(--line);box-shadow:0 8px 24px var(--shadow)}
.qcard{animation:cardin .3s ease-out}
@keyframes cardin{from{transform:translateY(14px) scale(.97);opacity:0}to{transform:none;opacity:1}}
.qcard .opt{animation:optin .35s both}.qcard .opt:nth-of-type(1){animation-delay:.05s}.qcard .opt:nth-of-type(2){animation-delay:.12s}.qcard .opt:nth-of-type(3){animation-delay:.19s}.qcard .opt:nth-of-type(4){animation-delay:.26s}
@keyframes optin{from{transform:translateX(18px);opacity:0}to{transform:none;opacity:1}}
.mapwrap{background:radial-gradient(circle at 50% 40%,var(--mapA) 0%,var(--mapB) 60%,var(--mapC) 100%);box-shadow:inset 0 0 40px #0005,0 6px 20px var(--shadow);border:1px solid var(--line)}
.mapwrap path{stroke:var(--mapS) !important;stroke-width:.25}
.mapwrap path.sel{stroke:var(--accL) !important;stroke-width:1.2;filter:drop-shadow(0 0 1.5px var(--accL))}
.pill{box-shadow:0 2px 6px #0006;border:1px solid #ffffff44;font-weight:700}
.tbar{height:10px;border-radius:6px;box-shadow:inset 0 1px 3px #000a}
.opt{background:linear-gradient(var(--optA),var(--optB));color:var(--optF);border:1px solid var(--line)}
.opt.right{background:linear-gradient(#37a56a,#2e8b57)}.opt.wrong{background:linear-gradient(#d44a3a,#c0392b);animation:shake .3s}
@keyframes shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.msg{font-weight:700;text-shadow:0 1px 6px #0008}
.ring{fill:none;stroke:#ffe27a;stroke-width:.6;transform-box:fill-box;transform-origin:center;animation:ring .8s ease-out both;pointer-events:none}
.ring.red{stroke:#ff6b5a}
@keyframes ring{from{transform:scale(.3);opacity:.95}to{transform:scale(3.4);opacity:0}}
.plus{font-size:4px;fill:#fff;font-weight:700;text-anchor:middle;paint-order:stroke;stroke:#000;stroke-width:.4px;animation:plus .9s ease-out both;pointer-events:none}
@keyframes plus{from{transform:translateY(0);opacity:1}to{transform:translateY(-6px);opacity:0}}
.pt{fill:#ffe27a;animation:pt .7s ease-out both;pointer-events:none}.pt.red{fill:#ff6b5a}
@keyframes pt{from{transform:translate(0,0) scale(1);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
.atk{stroke:#ff6b5a;stroke-width:.7;stroke-dasharray:2 1.2;animation:dash .5s linear infinite;pointer-events:none}
@keyframes dash{to{stroke-dashoffset:-6.4}}
.shk{animation:mshake .35s both}
@keyframes mshake{20%{transform:translate(-1.5px,1px)}40%{transform:translate(1.5px,-1px)}60%{transform:translate(-1px,0)}80%{transform:translate(1px,1px)}}
.trophy{font-size:56px;text-align:center;animation:bounce 1s ease-in-out infinite alternate}
@keyframes bounce{from{transform:translateY(0)}to{transform:translateY(-10px) rotate(4deg)}}
body.nofx *{animation:none !important;transition:none !important}
body.nofx::before{display:none}
`;

const V6CSS=`
.qcard{border-top:4px solid var(--cc,#e0b04a);box-shadow:0 8px 24px #0006,0 0 22px color-mix(in srgb,var(--cc,#e0b04a) 35%,transparent)}
.qcard .cat{color:var(--cc,#e0b04a);opacity:1;font-weight:700}
.qcard .opt{display:flex;align-items:center;gap:10px;text-align:start;box-shadow:0 3px 0 var(--optS,#22365a)}
.qcard .opt .lt{flex:none;width:30px;height:30px;border-radius:50%;background:#fff;color:var(--cc,#35507f);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;box-shadow:0 2px 0 #0004}
.qcard .opt .tx{flex:1}
.qcard .opt.gone{opacity:.25;text-decoration:line-through;pointer-events:none}
.qcard .opt.glow{outline:3px solid #ffe27a;animation:glowo .5s ease-in-out infinite alternate}
@keyframes glowo{from{box-shadow:0 0 4px #ffe27a}to{box-shadow:0 0 18px #ffe27a}}
.lifes{display:flex;gap:6px;margin:6px 0;flex-wrap:wrap}
.lifes button.life{flex:1 1 28%;position:relative;padding:8px 4px;font-size:12px;margin:0;line-height:1.25;background:linear-gradient(#7d5bbe,#5e3f9a);color:#fff;box-shadow:0 3px 0 #3d2870}
.lifes button.life b{display:block;font-size:20px}
.lifes button.life i{position:absolute;top:-6px;inset-inline-end:-4px;background:#fff;color:#1b2a49;border-radius:50%;width:20px;height:20px;font-style:normal;font-size:12px;line-height:20px;font-weight:800}
.lifes button.life:disabled{filter:grayscale(1);opacity:.45}
`;
(function(){const st=document.createElement('style');st.textContent=V6CSS;document.head.appendChild(st)})();
const CATC={history:'#a97a12',geography:'#2f8f7e',science:'#2f8f7e',religion:'#2f8f7e',sports:'#a97a12',world:'#2f8f7e',flags:'#a97a12',arts:'#a97a12',tech:'#2f8f7e'};
const LET={ar:['أ','ب','ج','د'],en:['A','B','C','D']};
const BOTN={ar:['الصقر','الأسد الذهبي','الثعلب الماكر','الفهد','العقرب','النسر الملكي'],en:['Falcon','Golden Lion','Sly Fox','Panther','Scorpion','Royal Eagle']};
const LIFE=[['skip','🐎'],['half','⚔️'],['ans','🔮'],['time','⏳'],['same','🔁']];
Object.assign(I18N.ar,{L_time:'توقف الزمن',L_timeD:'١٠ ثواني زيادة على السؤال',L_same:'درب آخر',L_sameD:'سؤال تاني من نفس القسم',L_skip:'قفزة الفارس',L_half:'السيفان',L_ans:'نور الحكيم',L_skipD:'سؤال جديد بدل ده',L_halfD:'يشطب إجابتين غلط',L_ansD:'يجاوب الصح عنك'});
Object.assign(I18N.en,{L_time:'Time Stop',L_timeD:'Adds 10 seconds to this question',L_same:'Another Path',L_sameD:'A new question from the same category',L_skip:"Knight's Leap",L_half:'Twin Swords',L_ans:"Oracle's Light",L_skipD:'Swap for a new question',L_halfD:'Removes two wrong answers',L_ansD:'Reveals and plays the right answer'});
(function(){const sc=document.createElement('script');sc.src='sound.js';document.head.appendChild(sc);const st=document.createElement('style');st.textContent=V5CSS;document.head.appendChild(st)})();
Object.assign(I18N.ar.cats,{flags:"أعلام الدول",arts:"فن وأدب",tech:"تكنولوجيا"});Object.assign(I18N.en.cats,{flags:"Flags",arts:"Arts & Literature",tech:"Technology"});
I18N.ar.timeUp="انتهى الوقت!";I18N.en.timeUp="Time is up!";
I18N.ar.flagQ="لأي دولة هذا العلم؟";I18N.en.flagQ="Which country does this flag belong to?";
I18N.ar.turnOf="الدور على:";I18N.en.turnOf="Turn:";I18N.ar.defend="دافع عن منطقتك";I18N.en.defend="Defend your region";I18N.ar.leave="خروج";I18N.en.leave="Leave";I18N.ar.sec="ث";I18N.en.sec="s";
I18N.ar.leaveQ="تسيب المباراة؟";I18N.en.leaveQ="Leave the match?";
I18N.ar.leaveQOn="لو خرجت هيكمل بوت مكانك، والمباراة بتكمل لباقي اللاعبين.";I18N.en.leaveQOn="A bot will finish the match in your place, and the match carries on for everyone else.";
I18N.ar.leaveQOff="لو خرجت المباراة هتقف.";I18N.en.leaveQOff="The match will stop if you leave.";
I18N.ar.leftBot="خرج وبوت بيلعب مكانه:";I18N.en.leftBot="left, a bot plays for them:";
(function(){window.MWL=0;const DL=['data/flags.js','data/flags2.js','data/q_batch1.js','data/q_batch2.js','data/q_batch3.js','data/q_batch4.js','data/q_diff.js','data/q_edit.js'];window.MWEXP=DL.length;DL.forEach(u=>{const f=document.createElement('script');f.src=u;f.onload=f.onerror=()=>{window.MWL++;if(window.MWL>=window.MWEXP){try{if(document.getElementById('go'))menu()}catch(e){}}};document.head.appendChild(f)});
const st=document.createElement('style');st.textContent='.tbar{height:6px;border-radius:3px;background:var(--mapB);margin:8px 0;overflow:hidden}.tbar i{display:block;height:100%;width:100%;background:var(--acc);transition:width .1s linear}.tbar i.low{background:#c0392b}.tnum{font-size:13px;opacity:.8;text-align:end}.flagemo{font-size:64px;text-align:center;margin:8px 0}.flagimg{display:block;margin:8px auto;width:192px;max-width:70%;height:auto;border:1px solid #fff3;border-radius:4px}';document.head.appendChild(st)})();
const WAR_ROUNDS=12,BONUS=2,LEVELS={easy:.4,medium:.6,hard:.8},QLVL={easy:1,medium:2,hard:3};
const COLORS_N=['#8f3a24','#2f4e73','#46682c','#7a4f0e'],COLORS_CB=['#0072b2','#d55e00','#009e73','#cc79a7'];
let COLORS=COLORS_N.slice();
const CONT_BASE={as:['#b5694a','#a05a3e'],af:['#c9a227','#b38f1f'],na:['#4a8fb3','#3d7a9a'],sa:['#6a994e','#5a8541'],eu:['#8e6bbf','#7a59a8'],oc:['#2a9d8f','#228b7e'],an:['#9fb4c7','#8aa0b5']};
const REG=WORLD.regions,N=REG.length,IDX={};REG.forEach((r,i)=>IDX[r.id]=i);
const LANDPATH=REG.map(r=>r.path).join('');
// owner colour is a wash over the parchment: blend it once, in code, so two
// regions that overlap never stack their tints into a third colour
const PARCH=[0xe9,0xda,0xb8],WASH_C={};
function washOf(hex){let c=WASH_C[hex];if(c)return c;const v=parseInt(hex.slice(1),16),
  r=v>>16&255,g=v>>8&255,b=v&255,m=(a,p)=>Math.round(a*.7+p*.3);
  c=WASH_C[hex]='rgb('+m(r,PARCH[0])+','+m(g,PARCH[1])+','+m(b,PARCH[2])+')';return c}
const ADJ=REG.map(r=>r.adj.map(a=>IDX[a]));
const contShade={};REG.forEach((r,i)=>{contShade[r.cont]=(contShade[r.cont]||0);r.shade=contShade[r.cont]++%2});
const CONT_IDS={};REG.forEach((r,i)=>(CONT_IDS[r.cont]=CONT_IDS[r.cont]||[]).push(i));
let lang=localStorage.getItem('wy_lang')||'ar',S=null,cfg={bots:2,level:'medium'},zoomPct=(window.innerWidth>=700?100:220);
let NET=null,myUid='me',seats=[],gen=0,busy=false,pending=null,handled=0,PICKMS=25000,LASTSNAP=null;
// How long the host waits for a remote player's answer. The client's own timer is QTIME, the 'time'
// lifeline adds 10 s, ask() pauses 600 ms before replying, and the answer still has to cross the
// network: a shorter deadline scores a correct answer wrong.
const ANSWER_MS=QTIME*1000+20000;
// Same idea for a region pick: the client's own pick timer is PICKMS, and the pick still has to travel.
const PICK_WAIT=PICKMS+10000;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bq=q=>(window.MWAuth&&MWAuth.badge)?MWAuth.badge(q):'';
const kind=p=>{const q=seats[p];if(q.type==='bot')return'bot';if(q.uid===myUid)return'local';return NET&&NET.present(q.uid)?'remote':'bot'};
const $=document.getElementById('app'),t=k=>I18N[lang][k];
const sleep=ms=>{const g=gen;return new Promise((r,j)=>setTimeout(()=>g===gen?r():j('abort'),ms))};
const rn=i=>lang==='ar'?REG[i].ar:REG[i].en, rs=i=>lang==='ar'?REG[i].sar:REG[i].sen;
function setLang(l,keep){lang=l;if(!keep)localStorage.setItem('wy_lang',l);document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr'}
const name=p=>{const q=seats[p];return q.type==='bot'?BOTN[lang][((p-1)+(S&&S.bo||0))%6]:(NET?q.name:(p===0?t('you'):q.name))};
const count=p=>S.owner.filter(o=>o===p).length;
function score(p){let s=count(p);for(const c in CONT_IDS){const ids=CONT_IDS[c];if(ids.length>1&&ids.every(i=>S.owner[i]===p))s+=BONUS}return s}
function bonusOf(p){let b=0;for(const c in CONT_IDS){const ids=CONT_IDS[c];if(ids.length>1&&ids.every(i=>S.owner[i]===p))b++}return b}
const RETIRED=new Set(['spo43','sci24']);
const flagEmo=c=>String.fromCodePoint(...[...String(c).toUpperCase()].map(ch=>127397+ch.charCodeAt(0)));
function flagQ(){const F=NET?window.FLAGS:(window.FLAGS||[]).concat(window.FLAGS2||[]);if(!F||F.length<4)return null;const a=F[Math.floor(WYR()*F.length)];const opts=[a];
  while(opts.length<4){const b=F[Math.floor(WYR()*F.length)];if(!opts.includes(b))opts.push(b)}
  WYS(opts);
  return{category:'flags',q:t('flagQ'),img:a.img,fc:a.c,options:opts.map(o=>lang==='ar'?o.ar:o.en),answer:opts.indexOf(a)}}
let POOLC={};
function qPool(l){if(window.QEDIT)QEDIT.apply();const x=window.QX&&QX[l]?QX[l]:[];const k=l+x.length+(window.QEDIT?'e':'');if(!POOLC[k])POOLC[k]=QUESTIONS[l].filter(q=>!RETIRED.has(q.id)).concat(x);return POOLC[k]}
function shuf(q){const idx=[0,1,2,3];for(let i=3;i>0;i--){const j=Math.floor(WYR()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}return{id:q.id,category:q.category,q:q.q,options:idx.map(i=>q.options[i]),answer:idx.indexOf(q.answer)}}
function pickQ(lv,cat){if(cat==='flags'){const fq=flagQ();if(fq)return fq}
  if(!cat&&WYR()<1/7){const fq=flagQ();if(fq)return fq}
  const all=qPool(lang);let pool=all;if(cat){const f=all.filter(q=>q.category===cat);if(f.length)pool=f}
  if(lv&&window.QD){const f=pool.filter(q=>QD[q.id]===lv);if(f.length)pool=f}
  const key='wy_seen_'+lang+(lv||'');let seen=[];try{seen=JSON.parse(localStorage.getItem(key)||'[]')}catch(e){}
  const sn=new Set(seen);let cand=pool.filter(q=>!sn.has(q.id));if(!cand.length){seen=[];cand=pool}
  if(!cand.length)cand=all;
  const q=cand[Math.floor(WYR()*cand.length)];if(!q)return null;
  seen.push(q.id);try{localStorage.setItem(key,JSON.stringify(seen))}catch(e){}
  return shuf(q)}
let HERO_SVG=''
const RELIEF='<image class="rl" href="data/world-relief.webp" x="0" y="0" width="'+WORLD.w+'" height="'+WORLD.h+'" preserveAspectRatio="none"/>';
function heroHTML(){
  return '<div class="hero"><div class="plate">'+esc(t('title'))+'</div><svg class="cmp" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#fff8e6" stroke="#1b1209" stroke-width="2.5"/><path d="M24 4 L28 24 L24 44 L20 24Z" fill="#c8321f" stroke="#1b1209" stroke-width="1.5"/><path d="M4 24 L24 20 L44 24 L24 28Z" fill="#1b1209"/><circle cx="24" cy="24" r="3" fill="#f2b632" stroke="#1b1209"/></svg><div class="tag">WAAY WAR</div></div>';
}
function menu(){
  gen++;QCARD=null;PV=null;FXL=[];NET=null;busy=false;pending=null;myUid='me';document.body.classList.remove('ingame','myturn');try{window.MWSound&&MWSound.mood('calm')}catch(e){}lang=localStorage.getItem('wy_lang')||'ar';setLang(lang);if(window.MWOnline&&MWOnline.close)MWOnline.close();
  const b=n=>`<button class="${cfg.bots===n?'on':'sec'}" data-b="${n}">${n}</button>`;
  const l=k=>`<button class="${cfg.level===k?'on':'sec'}" data-l="${k}">${t(k)}</button>`;
  $.innerHTML=`${heroHTML()}<div class="card"><div>${t('bots')}</div><div class="row">${b(1)}${b(2)}${b(3)}</div>
  <div style="margin-top:10px">${t('level')}</div><div class="row">${l('easy')}${l('medium')}${l('hard')}</div><div style="font-size:12px;opacity:.75;margin-top:6px">${t('m8_lvHint')}</div></div>
  <button id="go">${t('start')}</button><div class="row"><button id="on" class="sec">${t('online')}</button><button class="sec" id="dl">${t('m8_daily')}</button></div><div class="row"><button class="sec" id="st">${t('m8_stats')}</button><button class="sec" id="tr">${t('tr_btn')}</button></div>${window.MWAuth?MWAuth.menuHTML():''}`;
  $.querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>{cfg.bots=+x.dataset.b;menu()});
  $.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>{cfg.level=x.dataset.l;menu()});
  document.getElementById('go').onclick=()=>start();
  document.getElementById('on').onclick=openOnline;
  document.getElementById('dl').onclick=dailyPlay;
  document.getElementById('st').onclick=statsScreen;
  document.getElementById('tr').onclick=trainScreen;
  // a shared room link opens the online screen once, with the code already in the join field
  if(!ROOMSEEN&&/[?&]room=[A-Za-z0-9]{2,8}/.test(location.search||'')){ROOMSEEN=1;setTimeout(openOnline,60)}
  if(window.MWAuth)MWAuth.wireMenu();
}
function openOnline(){
  const go=()=>MWOnline.open();
  if(window.MWOnline)return go();
  const sc=document.createElement('script');sc.src='online.js';sc.onload=go;sc.onerror=()=>alert('online.js missing');document.head.appendChild(sc);
}
function start(){
  gen++;PV=null;FXL=[];NET=null;myUid='me';
  const mp=(window.MWAuth&&MWAuth.prof)?MWAuth.prof():{};
  seats=[{type:'human',uid:'me',g:mp.g||'',c:mp.c||'',a:mp.a||0}];
  const bav=(window.MWAuth&&MWAuth.bots)?MWAuth.bots(cfg.bots,mp.a||0):[];
  for(let i=0;i<cfg.bots;i++)seats.push({type:'bot',g:WYR()<.5?'m':'f',a:bav[i]||0});
  const np=seats.length;
  S={g:gen,np,bo:Math.floor(WYR()*6),ll:{skip:1,half:1,ans:1,time:1,same:1},acc:LEVELS[cfg.level],owner:Array(N).fill(-1),hp:Array(N).fill(1),cap:Array(N).fill(false),msg:'',round:0,phase:1,deck:null,ok:null};
  loop();
}
// ---- drawing ----
function fillOf(i){const o=S.owner[i];return o>=0?COLORS[o]:'#e8d9b6'}
// a five-point engraved star, used to mark a capital
function star(cx,cy,r){let d='';for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;d+=(k?'L':'M')+(cx+Math.cos(a)*rr).toFixed(2)+','+(cy+Math.sin(a)*rr).toFixed(2)}return d+'Z'}
let lastPub='';
function pushState(){const snap={owner:S.owner,hp:S.hp,cap:S.cap,round:S.round,phase:S.phase,msg:S.msg||'',final:!!S.final,ln:S.ln||null,hll:S.hll||null};const j=JSON.stringify(snap);if(j===lastPub)return;lastPub=j;try{NET.publish(snap)}catch(e){}}
// The host publishes the same state again after a dropped connection, so the others resync.
function republish(){if(!S)return;lastPub='';pushState()}

// ---- vintage map layer (v2.1): sea, graticule, rhumb lines, compass rose and a double rule.
// Built once and re-attached on every redraw, so the engraving never costs anything per turn.
let DECO=null;
function buildDeco(){
  const W=WORLD.w,H=WORLD.h;
  let g='';
  for(let i=1;i<12;i++)g+=`<line class="gr" x1="${(i*W/12).toFixed(2)}" y1="0" x2="${(i*W/12).toFixed(2)}" y2="${H}"/>`;
  for(let j=1;j<6;j++)g+=`<line class="gr" x1="0" y1="${(j*H/6).toFixed(2)}" x2="${W}" y2="${(j*H/6).toFixed(2)}"/>`;
  // rhumb lines from the compass
  const cx=95,cy=140;
  for(let k=0;k<16;k++){const a=k*Math.PI/8,dx=Math.cos(a)*420,dy=Math.sin(a)*420;
    g+=`<line class="rh" x1="${cx}" y1="${cy}" x2="${(cx+dx).toFixed(1)}" y2="${(cy+dy).toFixed(1)}"/>`}
  // compass rose: eight points, long and short
  let r='';
  for(let k=0;k<8;k++){
    const a=k*Math.PI/4,len=k%2?9:15,wid=k%2?2.1:3.2;
    const px=cx+Math.cos(a)*len,py=cy+Math.sin(a)*len;
    const lx=cx+Math.cos(a+Math.PI/2)*wid,ly=cy+Math.sin(a+Math.PI/2)*wid;
    const rx=cx+Math.cos(a-Math.PI/2)*wid,ry=cy+Math.sin(a-Math.PI/2)*wid;
    r+=`<path class="roset" d="M${cx},${cy}L${lx.toFixed(1)},${ly.toFixed(1)}L${px.toFixed(1)},${py.toFixed(1)}L${rx.toFixed(1)},${ry.toFixed(1)}Z"/>`;
  }
  g+=`<g>${r}<circle class="rose" cx="${cx}" cy="${cy}" r="17.5"/><circle class="rose" cx="${cx}" cy="${cy}" r="19.6"/><circle class="rosef" cx="${cx}" cy="${cy}" r="1.6"/></g>`;
  // double rule inside the frame
  g+=`<rect class="fr1" x="1.1" y="1.1" width="${W-2.2}" height="${H-2.2}"/><rect class="fr2" x="2.6" y="2.6" width="${W-5.2}" height="${H-5.2}"/>`;
  return `<svg class="deco" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><radialGradient id="wysea" cx="50%" cy="45%" r="72%"><stop offset="0" stop-color="#d8ddd0"/><stop offset=".6" stop-color="#bcc9be"/><stop offset="1" stop-color="#a4b5ad"/></radialGradient><pattern id="wyhatch" width="9" height="5.4" patternUnits="userSpaceOnUse"><line x1="0" y1="2.7" x2="9" y2="2.7" stroke="#55654c" stroke-width=".26"/></pattern></defs><rect class="sea" width="${W}" height="${H}"/><rect class="hatch" width="${W}" height="${H}"/>${g}</svg>`;
}
function draw(extra='',onPick=null){
  if(!S||S.g!==gen)return;
  if(NET&&NET.host)pushState();
  let snd=null;
  if(PV){for(let i=0;i<N;i++){const o=S.owner[i];let k=null;
    if(o!==PV.o[i])k=PV.o[i]<0?(S.cap[i]?'place':'claim'):'cap';else if(S.hp[i]<PV.h[i])k='hit';
    if(k){FXL.push({i,k,t:Date.now()});const pr={place:4,cap:3,hit:2,claim:1};if(!snd||pr[k]>pr[snd])snd=k}}}
  if(snd)SND(snd);
  PV={o:S.owner.slice(),h:S.hp.slice()};
  try{window.MWSound&&MWSound.mood(S.phase===3?(S.round>=WAR_ROUNDS-2?'final':'war'):'calm')}catch(e){}
  if(S.phase===3&&S.round>=WAR_ROUNDS-2&&!S.fin){S.fin=1;SND('horn')}
  const nofx=document.body.classList.contains('nofx'),nowT=Date.now();
  FXL=FXL.filter(f=>nowT-f.t<1100);
  let fxm='',shk='';
  if(!nofx){
    for(const f of FXL){const el=((nowT-f.t)/1000).toFixed(2),r=REG[f.i],d=`style="animation-delay:-${el}s"`,red=f.k==='hit'?' red':'';
      if(f.k==='claim'||f.k==='cap'||f.k==='hit')fxm+=`<path class="flash${red}" d="${r.path}" ${d}/>`;
      fxm+=`<circle class="ring${red}" cx="${r.cx}" cy="${r.cy}" r="2.5" ${d}/>`;
      if(f.k==='claim'||f.k==='cap')fxm+=`<text class="plus" x="${r.cx}" y="${r.cy-2}" ${d}>${f.k==='claim'?'+1':'⚔'}</text>`;
      for(let k=0;k<6;k++){const a=k*Math.PI/3+f.i;fxm+=`<circle class="pt${red}" cx="${r.cx}" cy="${r.cy}" r=".7" style="--dx:${(Math.cos(a)*6).toFixed(1)}px;--dy:${(Math.sin(a)*6).toFixed(1)}px;animation-delay:-${el}s"/>`}
      if((f.k==='cap'||f.k==='hit')&&nowT-f.t<400)shk=`class="shk" style="animation-delay:-${el}s;"`;
    }
    if(S.ln&&S.ln.length===4)fxm+=`<line class="atk" x1="${S.ln[0]}" y1="${S.ln[1]}" x2="${S.ln[2]}" y2="${S.ln[3]}"/>`;
  }
  const old=document.querySelector('.mapwrap'),sl=old?old.scrollLeft:null;
  const sel=S.ok||[];
  // land is parchment; an owner is a wash of colour over it, never a flat fill
  const wash=REG.map((r,i)=>S.owner[i]>=0&&!sel.includes(i)?`<path d="${r.path}" fill="${washOf(COLORS[S.owner[i]])}"/>`:'').join('');
  const ownEdge=REG.map((r,i)=>S.owner[i]>=0?`<path class="ownedge" d="${r.path}"/>`:'').join('');
  const pick=i=>S.owner[i]>=0?`fill="${washOf(COLORS[S.owner[i]])}"`:'fill="#c99a2e" fill-opacity=".45"';
  const top=sel.map(i=>`<path class="sel" data-i="${i}" d="${REG[i].path}" ${pick(i)}/><circle class="hit" data-i="${i}" cx="${REG[i].cx}" cy="${REG[i].cy}" r="5"/>`).join('');
  const caps=REG.map((r,i)=>S.cap[i]?`<path class="capmark" d="${star(r.cx,r.cy-4,1.45)}"/>`:'').join('');
  const labels=REG.map((r,i)=>`<text class="lbl" x="${r.cx}" y="${r.cy}">${rs(i)}${S.hp[i]>1?' ♥♥':''}</text>`).join('');
  // scores: the leader wears a crown, and a pill pops when its number goes up
  const scv=[...Array(S.np).keys()].map(p=>score(p));
  const prev=S.psc||[];
  const mx=scv.length?Math.max(...scv):0;
  const lead=mx>0?scv.indexOf(mx):-1;
  const sc=[...Array(S.np).keys()].map(p=>`<span class="pill${NET?' tap':''}${p===lead?' lead':''}${prev[p]!=null&&scv[p]>prev[p]?' bump':''}" data-p="${p}" style="background:${COLORS[p]}">${p===lead?'\ud83d\udc51 ':''}${bq(seats[p])}${esc(name(p))}: ${scv[p]}</span>`).join('');
  S.psc=scv.slice();
  const ph=S.phase===1?t('phase1'):S.phase===2?t('phase2'):t('phase3');
  const rp=S.phase===3?`<span class="rpill">${t('round')} ${Math.min(S.round,WAR_ROUNDS)}/${WAR_ROUNDS}</span>`:'';
  document.body.classList.add('ingame');
  $.innerHTML=`<div class="board"><div class="bar bphase">${backHTML()}<b>${ph}</b><span class="zoom"><button class="sec" id="lv">${t('leave')}</button>${t('zoom')}<button class="sec" data-z="-1">−</button><button class="sec" data-z="1">+</button></span></div><div class="bar bscore">${rp}${sc}</div>
  <div class="mapwrap" dir="ltr"><div class="mapbox" style="width:${zoomPct}%"><svg class="live" viewBox="0 0 ${WORLD.w} ${WORLD.h}" ${shk||''}><path class="coast" d="${LANDPATH}"/><path class="land" d="${LANDPATH}"/>${wash}${top}<path class="edge" d="${LANDPATH}"/>${ownEdge}${caps}${labels}${fxm}</svg></div></div><div class="chips bchips">${sel.length?sel.map(i=>`<button class="sec" data-i="${i}">${rn(i)}</button>`).join(''):''}</div><div class="msg bmsg">${esc(S.msg||'')}</div><div id="ex" class="bex">${extra}</div></div>`;
  if(QCARD&&!document.contains(QCARD)){const ex=document.getElementById('ex');if(ex)ex.appendChild(QCARD)}
  const mb=document.querySelector('.mapbox');
  if(mb){if(!DECO){const t=document.createElement('div');t.innerHTML=buildDeco();DECO=t.firstChild}if(DECO.parentNode!==mb)mb.insertBefore(DECO,mb.firstChild)}
  const w=document.querySelector('.mapwrap');
  w.scrollLeft=sl!==null?sl:Math.max(0,w.scrollWidth*.56-w.clientWidth/2);
  $.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{zoomPct=Math.max(100,Math.min(500,zoomPct+(+b.dataset.z)*80));draw(extra,onPick)});
  const doLeave=()=>{if(confirm(t('leaveQ')+'\n'+(NET?t('leaveQOn'):t('leaveQOff'))))leaveGame()};
  const lv=document.getElementById('lv');if(lv)lv.onclick=doLeave;wireBack(doLeave);
  if(NET)$.querySelectorAll('.bscore [data-p]').forEach(e=>e.onclick=()=>{const s=seats[+e.dataset.p];if(s&&s.uid&&s.uid!==myUid&&window.MWOnline&&MWOnline.profile)MWOnline.profile(s.uid)});
  if(onPick)$.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>onPick(+e.dataset.i));
  if(S.phase>=2)chkContinent();
}
function quitTo(n,next){if(n&&n.leave){Promise.resolve(n.leave()).then(next,next)}else next()}
function leaveGame(){const n=NET;gen++;NET=null;quitTo(n,menu)}
// choose a region (or skip). Online: times out to a random pick (or skip).
const choose=(ids,hint,skip)=>new Promise(res=>{
  S.ok=ids;let done=false,tm=null;
  const fin=i=>{if(done)return;done=true;clearTimeout(tm);S.ok=null;document.body.classList.remove('myturn');if(i>=0)SND('sel');res(i)};
  draw((hint?`<div class="card">${esc(hint)}</div>`:'')+(skip?`<button class="sec" id="sk">${t('skip')}</button>`:''),fin);
  document.body.classList.add('myturn');
  const sk=document.getElementById('sk');if(sk)sk.onclick=()=>fin(-1);
  if(NET)tm=setTimeout(()=>fin(skip?-1:ids[Math.floor(WYR()*ids.length)]),PICKMS);
});
Object.assign(I18N.ar,{rep:'⚑ بلّغ عن سؤال غلط',repTitle:'[سؤال] ',repH:'إيه الغلط في السؤال؟ اكتب هنا:',repQ:'السؤال',repCat:'القسم',repOpt:'الاختيارات',repAns:'الإجابة الصح حسب اللعبة',repLang:'اللغة',repVer:'نسخة اللعبة',repUnk:'مش معروفة',repImg:'صورة العلم'});
Object.assign(I18N.en,{rep:'⚑ Report a wrong question',repTitle:'[question] ',repH:'What is wrong with the question? Write here:',repQ:'Question',repCat:'Category',repOpt:'Options',repAns:'Correct answer in the game',repLang:'Language',repVer:'Game version',repUnk:'unknown',repImg:'Flag image'});
// opens a GitHub issue already filled with the question, so a wrong fact can be reported in one tap
function reportQ(q,ans){
  try{
    const cat=((CATI[q.category]||'')+' '+(t('cats')[q.category]||q.category||'')).trim();
    const opts=(q.options||[]).map((o,i)=>LET[lang][i]+') '+o).join('  ');
    const ansTxt=(ans!=null&&q.options&&q.options[ans]!=null)?q.options[ans]:t('repUnk');
    const body=[t('repH'),'',
      t('repQ')+': '+q.q,
      t('repCat')+': '+cat,
      t('repOpt')+': '+opts,
      t('repAns')+': '+ansTxt,
      (/^https:\/\/flagcdn\.com\//.test(String(q.img||''))?t('repImg')+': '+q.img:null),
      t('repLang')+': '+(lang==='ar'?'العربية':'English'),
      t('repVer')+': '+APP_V].filter(x=>x!==null).join('\n');
    const url='https://github.com/m220-usama/waaywar/issues/new?title='+encodeURIComponent(t('repTitle')+String(q.q||'').slice(0,70))+'&body='+encodeURIComponent(body);
    window.open(url,'_blank','noopener');
  }catch(e){}
}
// q has .answer for local/host play; without it (client side) returns the chosen index only.
let QCARD=null;   // the question card on screen, so a redraw does not wipe an open question
function ask(q,ll,used){
  const ANS=q.answer!=null?q.answer:(q.x?q.x.a:null);
  return new Promise(res=>{
    const m=document.createElement('div');m.className='card qcard';
    m.style.setProperty('--cc',CATC[q.category]||'#e0b04a');
    const lifeH=ll?`<div class="lifes">${LIFE.map(([k,ic])=>`<button class="life" data-l="${k}" title="${esc(t('L_'+k+'D'))}"${ll[k]>0?'':' disabled'}><b>${ic}</b>${t('L_'+k)}<i>${ll[k]}</i></button>`).join('')}</div>`:'';
    m.innerHTML=`<div class="cat">${CATI[q.category]||''} ${t('cats')[q.category]}</div><div class="tbar"><i></i></div><div class="tnum"></div>${lifeH}<p>${esc(q.q)}</p>${q.img&&/^(data:image\/|https:\/\/flagcdn\.com\/)/.test(q.img)?`<img class="flagimg" src="${q.img}" alt="">`:''}${q.options.map((o,i)=>`<button class="opt" data-o="${i}"><span class="lt">${LET[lang][i]}</span><span class="tx">${esc(o)}</span></button>`).join('')}<button class="rep" type="button" id="repq">${t('rep')}</button>`;
    document.getElementById('ex').appendChild(m);QCARD=m;
    document.body.classList.add('myturn');
    const rq=m.querySelector('#repq');if(rq)rq.onclick=e=>{e.preventDefault();e.stopPropagation();reportQ(q,ANS)};
    const fim=m.querySelector('.flagimg');if(fim&&q.fc)fim.onerror=()=>{const d=document.createElement('div');d.className='flagemo';d.textContent=flagEmo(q.fc);fim.replaceWith(d)};
    const all=m.querySelectorAll('.opt'),bar=m.querySelector('.tbar i'),num=m.querySelector('.tnum');
    let done=false,lastSec=99,total=QTIME*1000,end=Date.now()+total;
    const tick=()=>{const left=Math.max(0,end-Date.now());const sc2=Math.ceil(left/1000);if(!done&&left>0&&left<5000&&sc2!==lastSec){lastSec=sc2;SND('tick')}bar.style.width=(left/total*100)+'%';bar.classList.toggle('low',left<5000);num.textContent=Math.ceil(left/1000)+' '+t('sec');if(left<=0&&!done)finish(-1)};
    const timer=setInterval(tick,100);tick();
    async function finish(i){
      if(done)return;done=true;QCARD=null;clearInterval(timer);all.forEach(x=>x.disabled=true);document.body.classList.remove('myturn');
      if(q.answer==null){if(i>=0)all[i].classList.add('sel');else num.textContent=t('timeUp');await sleep(600);res(i);return}
      SND(i===q.answer?'right':'wrong');
      if(i!==q.answer)m.classList.add('bad');
      if(i>=0)all[i].classList.add(i===q.answer?'right':'wrong');else num.textContent=t('timeUp');
      all[q.answer].classList.add('right');
      // say the right answer in words; the explanation line only appears when the question data carries one
      if(i!==q.answer){
        const why=q.why||q.exp||q.explain;
        const d=document.createElement('div');d.className='ansline';
        d.textContent='\u2714 '+t('ansWas')+' '+q.options[q.answer]+(why?' \u2014 '+why:'');
        m.appendChild(d);try{m.scrollIntoView({block:'nearest'})}catch(e){}
      }
      await sleep(i===q.answer?900:1600);res(i)}
    all.forEach(b=>b.onclick=()=>finish(+b.dataset.o));
    if(ll)m.querySelectorAll('.life').forEach(b=>b.onclick=async()=>{
      const k=b.dataset.l;if(done||!(ll[k]>0)||ANS==null)return;
      ll[k]--;if(used)used.push(k);SND('ping');m.querySelectorAll('.life').forEach(x=>{if(x.dataset.l===k){x.querySelector('i').textContent=ll[k];x.disabled=true}});
      if(k==='skip'){done=true;clearInterval(timer);all.forEach(x=>x.disabled=true);await sleep(250);res(-2);return}
      if(k==='time'){total+=10000;end+=10000;num.textContent=Math.ceil(Math.max(0,end-Date.now())/1000)+' '+t('sec');return}
      if(k==='same'){done=true;clearInterval(timer);all.forEach(x=>x.disabled=true);await sleep(250);res(-3);return}
      if(k==='half'){const wr=(q.answer!=null?WYS([0,1,2,3].filter(j=>j!==q.answer&&!all[j].classList.contains('gone'))).slice(0,2):q.x.h.filter(j=>j!==ANS&&j>=0&&j<4));wr.forEach(j=>{all[j].classList.add('gone');all[j].disabled=true});b.disabled=true;return}
      if(k==='ans'){all[ANS].classList.add('glow');b.disabled=true;m.querySelectorAll('.life').forEach(x=>x.disabled=true);await sleep(900);finish(ANS)}
    });
    m.scrollIntoView({block:'nearest'});
  });
}
// ---- rules ----
const botAnswers=()=>WYR()<S.acc;
const freeRegions=()=>S.owner.map((o,i)=>o<0?i:-1).filter(i=>i>=0);
function claimable(p){const f=freeRegions(),near=f.filter(i=>ADJ[i].some(a=>S.owner[a]===p));return near.length?near:f}
function targets(p){const s=new Set();S.owner.forEach((o,i)=>{if(o===p)ADJ[i].forEach(a=>{if(S.owner[a]>=0&&S.owner[a]!==p)s.add(a)})});return [...s]}
function resolve(att,i,aRight,dRight){
  if(aRight&&!dRight){S.hp[i]--;if(S.hp[i]<=0){S.owner[i]=att;S.hp[i]=1;S.cap[i]=false;return 'cap'}return 'hit'}
  return 'held';
}
function botCapital(p){
  const free=freeRegions(),far=free.filter(i=>!S.owner.some((o,j)=>o>=0&&S.cap[j]&&(j===i||ADJ[i].includes(j))));
  const pool=far.length?far:free;const i=pool[Math.floor(WYR()*pool.length)];S.owner[i]=p;S.hp[i]=2;S.cap[i]=true;
}
const turnMsg=(p,txt)=>NET?`${t('turnOf')} ${name(p)}`:txt;
function repairCapitals(){for(let p=0;p<S.np;p++){if(count(p)>0)continue;const f=freeRegions();if(!f.length)return;const i=f[Math.floor(WYR()*f.length)];S.owner[i]=p;S.hp[i]=2;S.cap[i]=true}}
Object.assign(I18N.ar,{mm:'🏠 القائمة الرئيسية',rm:'↩ العب تاني',waitR:'لو صاحب الغرفة بدأ مباراة جديدة هتدخل معاه تلقائي',backWait:'انقطع… بانتظار رجوعه:',backOk:'رجع ✔'});
Object.assign(I18N.en,{mm:'🏠 Main menu',rm:'↩ Play again',waitR:'If the host starts a new match you will join it automatically',backWait:'disconnected, waiting for',backOk:'back ✔'});
// Give a human who dropped a moment to come back before their turn is played for them.
const GRACE=20000,WAITED={};
async function waitBack(p){
  if(!NET)return;const s=seats[p];if(!s||s.type==='bot'||s.uid===myUid)return;
  if(NET.left&&NET.left(s.uid))return;
  if(NET.present(s.uid)){delete WAITED[s.uid];return}
  // already waited for this player a moment ago: play for them instead of stalling every turn
  if(WAITED[s.uid]&&Date.now()-WAITED[s.uid]<120000)return;
  const keep=S.msg,g=gen;S.msg=t('backWait')+' '+name(p);draw();
  const t0=Date.now();
  while(Date.now()-t0<GRACE){
    await sleep(600);
    if(gen!==g)return;
    if(NET.present(s.uid)){S.msg=t('backOk')+' '+name(p);draw();await sleep(1200);S.msg=keep;draw();return}
  }
  S.msg=keep;WAITED[s.uid]=Date.now();
}
// returns true if seat p answers a question correctly (bot = dice, local = UI, remote = over the network)
async function answerFor(p,msg){
  const k=kind(p);if(k==='bot')return botAnswers();
  const LV=QLVL[cfg.level]||0;let q=pickQ(LV);
  if(msg!==undefined)S.msg=msg;
  draw();
  if(k==='local'){
    const ll=NET?lifeOf(myUid):S.ll;
    for(;;){const r=await ask(q,ll);if(r===-2){q=pickQ(LV);draw();continue}if(r===-3){q=pickQ(LV,q.category);draw();continue}const ok=r===q.answer;rec(q.category,ok);return ok}
  }
  const uid=seats[p].uid,L=lifeOf(uid);let r=null;
  for(let tries=0;;tries++){
    const strip={category:q.category,q:q.q,options:q.options};if(q.img)strip.img=q.img;
    strip.x={h:WYS([0,1,2,3].filter(j=>j!==q.answer)).slice(0,2),a:q.answer};
    r=await NET.request(uid,{type:'q',q:strip},ANSWER_MS);
    if(r&&r.s===1&&L.skip>0&&tries<3){L.skip--;q=pickQ(LV);continue}
    if(r&&r.s===2&&L.same>0&&tries<3){L.same--;q=pickQ(LV,q.category);continue}
    break}
  if(!r||r.s===1)return false;
  let ok=r.c===q.answer;
  // The client owns its lifeline buttons; if its copy is one snapshot ahead of ours, take the
  // count down to zero but never throw away an answer that was right.
  (Array.isArray(r.u)?r.u:[]).forEach(k=>{if(k==='half'||k==='ans'||k==='time'){if(L[k]>0)L[k]--;else L[k]=0}});
  return ok;
}
function lifeOf(uid){S.hll=S.hll||{};return S.hll[uid]=S.hll[uid]||{skip:1,half:1,ans:1,time:1,same:1}}
// pick a region for seat p (local UI or remote); returns index or -1 (skip)
async function pickFor(p,ids,hintKey,skip){
  const k=kind(p);
  if(k==='bot')return skip?-1:ids[Math.floor(WYR()*ids.length)];
  S.msg=turnMsg(p,t(hintKey));
  if(k==='local')return choose(ids,t(hintKey),skip);
  draw();
  const r=await NET.request(seats[p].uid,{type:'pick',ids,skip:!!skip,hint:hintKey},PICK_WAIT);
  const c=r&&typeof r.c==='number'?r.c:null;
  if(c!==null&&ids.includes(c))return c;
  if(c===-1&&skip)return -1;
  return skip?-1:ids[Math.floor(WYR()*ids.length)];
}
async function claimTurn(p){
  if(!freeRegions().length)return;
  await waitBack(p);
  if(kind(p)==='bot'){
    if(botAnswers()){const pool=claimable(p),i=pool[Math.floor(WYR()*pool.length)];S.owner[i]=p;S.hp[i]=1;S.cap[i]=false;S.msg=`${name(p)} ${t('botClaim')} ${rn(i)}`}
    else S.msg=`${name(p)}: ${t('wrongA')}`;
    return;
  }
  const right=await answerFor(p,turnMsg(p,t('claimTurn')));
  if(!freeRegions().length)return;
  if(right){const i=await pickFor(p,claimable(p),'claim',false);S.owner[i]=p;S.hp[i]=1;S.cap[i]=false;S.msg=NET?`${name(p)} ${t('botClaim')} ${rn(i)}`:''}
  else S.msg=NET?`${name(p)}: ${t('wrongA')}`:t('wrongA');
}
async function fight(att,i){
  const def=S.owner[i],ak=kind(att);
  await waitBack(def);
  {const fr=ADJ[i].find(a=>S.owner[a]===att);S.ln=fr!=null?[REG[fr].cx,REG[fr].cy,REG[i].cx,REG[i].cy]:null;if(S.ln)SND('atk')}
  if(ak==='bot'&&kind(def)!=='bot'){S.msg=`${name(att)} ${t('botAtk')} ${rn(i)}`;draw()}
  const a=ak==='bot'?botAnswers():await answerFor(att,turnMsg(att,t('claimTurn')));
  const d=await answerFor(def,`${name(att)} ${t('botAtk')} ${rn(i)} · ${t('defend')}: ${name(def)}`);
  S.ln=null;
  const r=resolve(att,i,a,d);
  if(!NET&&ak==='local')S.msg=`${rn(i)}: `+(r==='cap'?t('captured'):r==='hit'?t('hit'):t('held'));
  else S.msg=`${name(att)} ${t('botAtk')} ${rn(i)} (${name(def)}) ${r==='cap'?t('botWon'):r==='hit'?t('hit'):t('botLost')}`;
}
async function attackTurn(p){
  const tg=targets(p);if(!tg.length)return;
  await waitBack(p);
  if(kind(p)==='bot'){
    const weak=tg.filter(i=>S.hp[i]===1),pool=weak.length?weak:tg;
    return fight(p,pool[Math.floor(WYR()*pool.length)]);
  }
  const i=await pickFor(p,tg,'attack',true);
  S.msg='';if(i<0)return;
  draw();await fight(p,i);
}
const alive=()=>[...Array(S.np).keys()].filter(p=>count(p)>0);
const over=()=>alive().length<=1||!alive().some(p=>kind(p)!=='bot');
// a short banner between rounds so the end of a round registers
function roundBeat(n){
  try{if(!document.body.classList.contains('nofx')){const d=document.createElement('div');d.className='rbeat';d.textContent=t('roundEnd')+' '+n;document.body.appendChild(d);setTimeout(()=>d.remove(),1200)}}catch(e){}
  return sleep(650);
}
function finalHTML(){
  const sc=[...Array(S.np).keys()].map(p=>[p,score(p),count(p),bonusOf(p)]).sort((a,b)=>b[1]-a[1]);
  const rows=sc.map(([p,s,c,b])=>`<div class="bar"><span class="pill" style="background:${COLORS[p]}">${bq(seats[p])}${esc(name(p))}</span><span>${c} ${t('regions')}${b?` + ${b}× ${t('bonus')} (+${b*BONUS})`:''} = <b>${s}</b> ${t('pts')}</span></div>`).join('');
  const rmH=(!NET||(NET&&NET.host))?`<button id="rm">${t('rm')}</button>`:`<div class="cat" style="text-align:center;margin:6px 0">${t('waitR')}</div>`;
  return `<div class="card finalcard"><div class="trophy">🏆</div><h2 style="text-align:center">${t('win')}: ${bq(seats[sc[0][0]])}${esc(name(sc[0][0]))}</h2>${rows}</div>${rmH}<button class="sec" id="ag">${t('mm')}</button>`;
}
function finalFx(){
  document.body.classList.remove('ingame');if(S.fxDone)return;S.fxDone=true;
  const sc=[...Array(S.np).keys()].map(p=>[p,score(p)]).sort((a,b)=>b[1]-a[1]);
  const me=seats.findIndex(x=>x.uid===myUid);const win=sc[0][0]===me;
  recGame(win);SND(win?'win':'lose');if(win)confetti();
}
function confetti(){
  if(document.body.classList.contains('nofx'))return;
  const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:70';
  c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);const x=c.getContext('2d');
  const cols=['#e0b04a','#c0392b','#2e8b57','#2980b9','#fff'];
  const P=Array.from({length:60},()=>({x:WYR()*c.width,y:-20-WYR()*c.height*.4,vx:(WYR()-.5)*3,vy:2+WYR()*3,s:5+WYR()*6,c:cols[Math.floor(WYR()*5)],r:WYR()*6}));
  const t0=Date.now();
  (function f(){const el=Date.now()-t0;x.clearRect(0,0,c.width,c.height);
    P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.r+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});
    if(el<2600)requestAnimationFrame(f);else c.remove()})();
}
function showFinal(){
  S.final=true;S.msg='';draw(finalHTML());finalFx();
  try{if(NET&&NET.matchEnd)NET.matchEnd()}catch(e){}
  const ag=document.getElementById('ag');if(ag)ag.onclick=()=>{const n=NET;gen++;NET=null;quitTo(n,menu)};
  const rm=document.getElementById('rm');if(rm)rm.onclick=()=>{try{if(NET&&NET.rematch)NET.rematch(seats.slice());else if(!NET)start()}catch(e){}};
}
async function loop(resume){
  const G=gen;
  try{
  if(resume){
    S.owner=Array.from({length:N},(_,i)=>resume.owner&&resume.owner[i]!=null?resume.owner[i]:-1);
    S.hp=Array.from({length:N},(_,i)=>resume.hp&&resume.hp[i]!=null?resume.hp[i]:1);
    S.cap=Array.from({length:N},(_,i)=>!!(resume.cap&&resume.cap[i]));
    S.phase=Math.max(2,Math.min(3,resume.phase||2));
    S.round=Math.max(0,resume.round||0);
    if(resume.hll)S.hll=resume.hll;
    repairCapitals();draw();await sleep(700);
  }else{
  S.phase=1;
  const humans=[...Array(S.np).keys()].filter(p=>seats[p].type!=='bot');
  for(const p of humans){
    const ids=NET?freeRegions():[...Array(N).keys()];
    const c=await pickFor(p,ids,'placeCap',false);S.owner[c]=p;S.hp[c]=2;S.cap[c]=true;S.msg='';draw();
  }
  for(let p=0;p<S.np;p++)if(seats[p].type==='bot')botCapital(p);
  }
  S.phase=2;S.msg='';draw();await sleep(500);
  claim:while(freeRegions().length){
    for(let p=0;p<S.np&&freeRegions().length;p++){
      if(over())break claim;
      await claimTurn(p);draw();await sleep(kind(p)==='bot'?700:500);
    }
  }
  S.phase=3;
  for(S.round=(resume&&resume.phase>=3&&S.round>0)?S.round:1;S.round<=WAR_ROUNDS;S.round++){
    S.msg='';draw();
    for(let p=0;p<S.np;p++){
      if(over())break;
      if(count(p)>0){const bot=kind(p)==='bot';await attackTurn(p);draw();await sleep(bot?900:600)}
    }
    if(over())break;
    if(S.round<WAR_ROUNDS)await roundBeat(S.round);
  }
  showFinal();
  }catch(e){if(e!=='abort')console.error(e)}
}
// ---- online hooks (online.js calls these) ----
function hostGame(sts,net,level,resume){
  for(const k in WAITED)delete WAITED[k];
  gen++;QCARD=null;PV=null;FXL=[];NET=net;myUid=net.uid;seats=sts;if(level)cfg.level=level;busy=false;pending=null;lastPub='';
  S={g:gen,np:seats.length,acc:LEVELS[cfg.level],owner:Array(N).fill(-1),hp:Array(N).fill(1),cap:Array(N).fill(false),msg:'',round:0,phase:1,deck:null,ok:null};
  return loop(resume||null);
}
function clientGame(sts,net){
  gen++;QCARD=null;PV=null;FXL=[];NET=net;myUid=net.uid;seats=sts;busy=false;pending=null;handled=0;
  S={g:gen,np:seats.length,acc:.5,owner:Array(N).fill(-1),hp:Array(N).fill(1),cap:Array(N).fill(false),msg:'',round:0,phase:1,ok:null,cl:{skip:1,half:1,ans:1,time:1,same:1}};
  draw();
}
function applySnap(sn){
  if(!S||!NET||NET.host)return;
  LASTSNAP=sn;
  S.owner=Array.from({length:N},(_,i)=>sn.owner&&sn.owner[i]!=null?sn.owner[i]:-1);
  S.hp=Array.from({length:N},(_,i)=>sn.hp&&sn.hp[i]!=null?sn.hp[i]:1);
  S.cap=Array.from({length:N},(_,i)=>!!(sn.cap&&sn.cap[i]));
  S.round=sn.round||0;S.phase=sn.phase||1;S.msg=String(sn.msg||'').slice(0,300);S.final=!!sn.final;
  try{const hl=sn.hll&&sn.hll[myUid];if(hl){S.cl={skip:+hl.skip||0,half:+hl.half||0,ans:+hl.ans||0,time:+hl.time||0,same:+hl.same||0}}}catch(e){}
  const pl=S.ln;S.ln=Array.isArray(sn.ln)?Array.from(sn.ln).map(Number):null;if(S.ln&&!pl)SND('atk');
  if(S.final)showFinalClient();else draw();
}
function showFinalClient(){draw(finalHTML());finalFx();const ag=document.getElementById('ag');if(ag)ag.onclick=()=>{const n=NET;gen++;NET=null;quitTo(n,menu)}}
function onState(sn){if(!sn)return;if(busy){pending=sn;return}applySnap(sn)}
async function onTurn(turn){
  if(!turn||!NET||NET.host||turn.uid!==myUid||handled===turn.id)return;
  handled=turn.id;busy=true;const G=gen;SND('ping');
  try{
    let c,extra=null;
    if(turn.type==='q'){S.msg='';draw();const used=[];c=await ask(turn.q,turn.q&&turn.q.x?S.cl:null,used);if(c===-2){c=-1;extra={s:1}}else if(c===-3){c=-1;extra={u:used,s:2}}else{if(turn.q&&turn.q.x)rec(turn.q.category,c===turn.q.x.a);if(used.length)extra={u:used}}}
    else{const ids=Array.from(turn.ids||[]);c=await choose(ids,t(turn.hint),!!turn.skip)}
    if(G!==gen)return;
    NET.respond(turn.id,Object.assign({c},extra||{}));
  }catch(e){if(e!=='abort')console.error(e)}
  finally{if(G===gen){busy=false;S.ok=null;if(pending){const p=pending;pending=null;applySnap(p)}else draw()}}
}


// ---- stats + daily challenge (v0.8) ----
Object.assign(I18N.ar,{m8_ws:'سلسلة انتصارات حالية',m8_wbest:'أطول سلسلة انتصارات',m8_strong:'أقوى قسم',m8_lvHint:'المستوى بيحدد صعوبة الأسئلة وقوة الكمبيوتر',m8_daily:'📅 تحدي اليوم',m8_stats:'📊 إحصائياتي',m8_dTitle:'تحدي اليوم',m8_back:'رجوع',m8_q:'سؤال',m8_score:'نتيجتك',m8_streak:'أيام متتالية',m8_share:'شارك نتيجتك',m8_copied:'تم النسخ',m8_done:'لعبت تحدي النهارده. تعالى بكرة لتحدي جديد',m8_wait:'جاري تحميل الأسئلة... جرّب كمان لحظة',m8_games:'مباريات',m8_wins:'انتصارات',m8_acc:'الإجابات الصح',m8_best:'أطول سلسلة أيام',m8_cat:'حسب القسم',m8_reset:'مسح الإحصائيات',m8_sure:'متأكد إنك عايز تمسح الإحصائيات؟',m8_none:'لسه مفيش بيانات. العب مباراة أو تحدي اليوم'});
Object.assign(I18N.en,{m8_ws:'Current win streak',m8_wbest:'Best win streak',m8_strong:'Strongest category',m8_lvHint:'The level sets question difficulty and how strong the bots are',m8_daily:'📅 Daily challenge',m8_stats:'📊 My stats',m8_dTitle:'Daily challenge',m8_back:'Back',m8_q:'Question',m8_score:'Your score',m8_streak:'day streak',m8_share:'Share your result',m8_copied:'Copied',m8_done:"You played today's challenge. Come back tomorrow for a new one",m8_wait:'Loading questions... try again in a moment',m8_games:'Games',m8_wins:'Wins',m8_acc:'Correct answers',m8_best:'Best day streak',m8_cat:'By category',m8_reset:'Reset stats',m8_sure:'Reset all your stats?',m8_none:'No data yet. Play a match or the daily challenge'});
const emptyStats=()=>({games:0,wins:0,q:0,right:0,cat:{},daily:null,best:0,ws:0,wbest:0});
function getStats(){try{return Object.assign(emptyStats(),JSON.parse(localStorage.getItem('wy_stats')||'{}'))}catch(e){return emptyStats()}}
function saveStats(s){try{localStorage.setItem('wy_stats',JSON.stringify(s))}catch(e){}try{if(window.MWAuth&&MWAuth.save)MWAuth.save(s)}catch(e){}}
function resetStats(){const s=emptyStats();s.rs=Date.now();saveStats(s);try{if(window.MWAuth&&MWAuth.flush)MWAuth.flush()}catch(e){}return s}
function rec(cat,ok){const s=getStats();s.q++;if(ok)s.right++;const c=s.cat[cat]=s.cat[cat]||[0,0];c[1]++;if(ok)c[0]++;s.run=ok?(s.run||0)+1:0;saveStats(s);if(s.run>=10)unlock('streak10');if(s.q>=100)unlock('q100')}
function recGame(win){const s=getStats();s.games++;if(win){s.wins++;s.ws=(s.ws||0)+1;if(s.ws>(s.wbest||0))s.wbest=s.ws}else s.ws=0;saveStats(s);if(win&&s.wins===1)unlock('firstWin')}
const pct=(a,b)=>b?Math.round(a/b*100):0;
const ACH=['firstWin','streak10','continent','daily','daily3','q100'];
Object.assign(I18N.ar,{ach_title:'الإنجازات',ach_firstWin:'أول انتصار',ach_streak10:'١٠ إجابات صح ورا بعض',ach_continent:'سيطرة على قارة',ach_daily:'لعبت تحدي اليوم',ach_daily3:'٣ أيام تحدي متتالية',ach_q100:'١٠٠ سؤال',ach_new:'إنجاز جديد'});
Object.assign(I18N.en,{ach_title:'Achievements',ach_firstWin:'First win',ach_streak10:'10 correct in a row',ach_continent:'Continent controlled',ach_daily:'Played the daily challenge',ach_daily3:'3-day daily streak',ach_q100:'100 questions',ach_new:'Achievement unlocked'});
function toast(msg){try{const d=document.createElement('div');d.className='achtoast';d.textContent='🏅 '+msg;document.body.appendChild(d);setTimeout(()=>{d.style.opacity='0';setTimeout(()=>d.remove(),600)},3600)}catch(e){}}
function unlock(id){try{const s=getStats();s.ach=s.ach||{};if(s.ach[id])return;s.ach[id]=Date.now();saveStats(s);SND('ping');toast(t('ach_'+id))}catch(e){}}
function chkContinent(){try{if(!S||S.g!==gen)return;const me=seats.findIndex(x=>x.uid===myUid);if(me<0)return;const by={};REG.forEach((r,i)=>{if(S.owner[i]===me){(by[r.cont]=by[r.cont]||[]).push(i)}});for(const c in by){const all=[];REG.forEach((r,i)=>{if(r.cont===c)all.push(i)});if(all.length>=2&&all.every(i=>S.owner[i]===me)){unlock('continent');return}}}catch(e){}}
function statsHTML(){
  const s=getStats();
  const none='\u2014';
  const cats=Object.keys(s.cat).filter(c=>s.cat[c]&&s.cat[c][1]>0);
  const rows=cats.map(c=>{const p=pct(s.cat[c][0],s.cat[c][1]);return `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between"><span>${CATI[c]||''} ${t('cats')[c]||c}</span><b>${p}% <small style="opacity:.7">(${s.cat[c][0]}/${s.cat[c][1]})</small></b></div><div class="tbar"><i style="width:${p}%;background:${CATC[c]||'#e0b04a'}"></i></div></div>`}).join('');
  let strong=null;
  for(const c of cats){const [r,n]=s.cat[c];if(n<3)continue;const p=r/n;if(!strong||p>strong.p||(p===strong.p&&n>strong.n))strong={c,p,n,r}}
  const strongTxt=strong?`${CATI[strong.c]||''} ${t('cats')[strong.c]||strong.c} \u00b7 ${pct(strong.r,strong.n)}%`:'';
  const row=(k,v)=>`<div class="bar"><span>${t(k)}</span><b>${v||none}</b></div>`;
  const card=`<div class="card">${row('m8_games',s.games?String(s.games):'')}${row('m8_wins',s.games?s.wins+' ('+pct(s.wins,s.games)+'%)':'')}${row('m8_acc',s.q?pct(s.right,s.q)+'% ('+s.right+'/'+s.q+')':'')}${row('m8_ws',s.games?String(s.ws||0):'')}${row('m8_wbest',s.games?String(s.wbest||0):'')}${row('m8_strong',strongTxt)}${row('m8_best',s.best?String(s.best):'')}</div>`;
  return `${card}${rows?`<div class="card"><div style="font-weight:700">${t('m8_cat')}</div>${rows}</div>`:''}<div class="card"><div style="font-weight:700">${t('ach_title')}</div><div class="achg">${ACH.map(a=>`<div class="ach ${(s.ach&&s.ach[a])?'got':''}"><span>${(s.ach&&s.ach[a])?'\ud83c\udfc5':'\ud83d\udd12'}</span>${t('ach_'+a)}</div>`).join('')}</div></div>${(s.q||s.games)?'':`<div class="card">${t('m8_none')}</div>`}`;
}
function statsScreen(){
  document.body.classList.remove('ingame');gen++;
  const acc=window.MWAuth?MWAuth.acct():null;
  $.innerHTML=`${backHTML()}<h1>${t('m8_stats')}</h1><div class="cat" style="text-align:center;margin:-8px 0 8px">${acc?'👤 ':'📱 '}${t(acc?'au_statsAcc':'au_statsGuest')}</div>${statsHTML()}<button id="sb">${t('m8_back')}</button><button class="sec" id="sr">${t('m8_reset')}</button>`;
  wireBack(menu);document.getElementById('sb').onclick=()=>menu();
  document.getElementById('sr').onclick=()=>{if(confirm(t('m8_sure'))){resetStats();statsScreen()}};
}
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function hashS(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const DAILY_N=10;
function dailyQs(k){
  const pool=qPool(lang).slice().sort((a,b)=>a.id<b.id?-1:1),r=rng(hashS('mw-'+k));
  const ids=pool.map((_,i)=>i);for(let i=ids.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
  return ids.slice(0,DAILY_N).map(i=>{const q=pool[i],ix=[0,1,2,3];for(let a=3;a>0;a--){const b=Math.floor(r()*(a+1));[ix[a],ix[b]]=[ix[b],ix[a]]}return{id:q.id,category:q.category,q:q.q,options:ix.map(x=>q.options[x]),answer:ix.indexOf(q.answer)}});
}
function dailyResult(d){
  const k=d.date,txt=`${t('title')} 📅 ${k}\n${d.score}/${DAILY_N} ${d.marks.map(m=>m?'🟩':'🟥').join('')}\nhttps://m220-usama.github.io/waaywar/`;
  $.innerHTML=`${backHTML()}<h1>📅 ${t('m8_dTitle')}</h1><div class="card" style="text-align:center"><div style="font-size:40px">${d.score>=8?'🏆':d.score>=5?'👏':'💪'}</div><h2>${t('m8_score')}: ${d.score}/${DAILY_N}</h2><div style="font-size:22px;letter-spacing:2px">${d.marks.map(m=>m?'🟩':'🟥').join('')}</div><p>🔥 ${d.streak} ${t('m8_streak')}</p></div><button id="sh">${t('m8_share')}</button><button class="sec" id="db">${t('m8_back')}</button>`;
  wireBack(menu);document.getElementById('db').onclick=()=>menu();
  document.getElementById('sh').onclick=async()=>{try{if(navigator.share){await navigator.share({text:txt});return}}catch(e){}try{await navigator.clipboard.writeText(txt);document.getElementById('sh').textContent=t('m8_copied')}catch(e){prompt('',txt)}};
}
async function dailyPlay(){
  if((window.MWL||0)<(window.MWEXP||0)){alert(t('m8_wait'));return}
  document.body.classList.remove('ingame');gen++;const G=gen;PV=null;NET=null;const k=dayKey(),st=getStats();
  if(st.daily&&st.daily.date===k){$.innerHTML='';dailyResult(st.daily);return}
  const qs=dailyQs(k),marks=[];let score=0;
  $.innerHTML=`${backHTML()}<h1>📅 ${t('m8_dTitle')}</h1><div class="card" id="dp" style="text-align:center"></div><div id="ex"></div><button class="sec" id="db">${t('m8_back')}</button>`;
  const dq=()=>{gen++;menu()};wireBack(dq);document.getElementById('db').onclick=dq;
  try{
    for(let i=0;i<qs.length;i++){
      document.getElementById('dp').textContent=`${t('m8_q')} ${i+1}/${DAILY_N}  ·  ${score}`;
      const r=await ask(qs[i],null);if(G!==gen)return;
      const ok=r===qs[i].answer;marks.push(ok);if(ok)score++;rec(qs[i].category,ok);
      const ex=document.getElementById('ex');if(ex)ex.innerHTML='';
    }
  }catch(e){return}
  if(G!==gen)return;
  const s2=getStats(),y=new Date();y.setDate(y.getDate()-1);
  const streak=s2.daily&&s2.daily.date===dayKey(y)?(s2.daily.streak||1)+1:1;
  const d={date:k,score,marks,streak};s2.daily=d;s2.best=Math.max(s2.best||0,streak);saveStats(s2);
  SND(score>=5?'win':'lose');if(score>=8)confetti();
  unlock('daily');if(streak>=3)unlock('daily3');
  dailyResult(d);
}

// ---- themes + colour-blind map (v0.9) ----
Object.assign(I18N.ar,{m9_theme:'المظهر',m9_night:'أطلس',m9_sand:'رملي',m9_green:'أخضر',m9_cb:'ألوان الخريطة لعمى الألوان'});
Object.assign(I18N.en,{m9_theme:'Theme',m9_night:'Atlas',m9_sand:'Sand',m9_green:'Green',m9_cb:'Colour-blind map colours'});
const THEMES=['night','sand','green'],THCOL={night:'#1b2a49',sand:'#f3e7d3',green:'#0f2a22'};
// ---- quick training (v2): solo rapid fire, no map, no turn waiting ----
Object.assign(I18N.ar,{tr_btn:'\u26a1 تدريب سريع',tr_title:'\u26a1 تدريب سريع',tr_n:'سؤال',tr_score:'النتيجة',tr_done:'خلصت التدريب',tr_again:'تدريب تاني',tr_sum:'جاوبت صح',tr_best:'أطول سلسلة صح',tr_hint:'١٥ سؤال بسرعة، من غير خريطة ولا انتظار'});
Object.assign(I18N.en,{tr_btn:'\u26a1 Quick training',tr_title:'\u26a1 Quick training',tr_n:'Question',tr_score:'Score',tr_done:'Training done',tr_again:'Train again',tr_sum:'Correct',tr_best:'Best run',tr_hint:'15 questions, fast, no map and no waiting'});
const TRN=15;
let TR=null;
function trainScreen(){
  gen++;NET=null;PV=null;FXL=[];QCARD=null;
  document.body.classList.remove('ingame');
  const G=gen;
  TR={i:0,ok:0,run:0,best:0,n:TRN};
  $.innerHTML=`${backHTML()}<h1>${t('tr_title')}</h1><div class="card"><div class="bar"><span>${t('tr_n')} <b id="tri">1</b>/${TRN}</span><span>${t('tr_score')} <b id="trs">0</b></span><span>\ud83d\udd25 <b id="trk">0</b></span></div><div class="cat" style="margin-top:6px">${t('tr_hint')}</div></div><div id="trq"></div>`;
  wireBack(()=>{gen++;menu()});
  trainQ(G);
}
function trainQ(G){
  if(G!==gen||!TR)return;
  if(TR.i>=TR.n)return trainDone(G);
  const q=pickQ(null);if(!q)return trainDone(G);
  const box=document.getElementById('trq');if(!box)return;
  box.innerHTML=`<div class="card qcard" style="--cc:${CATC[q.category]||'#e0b04a'}"><div class="cat">${CATI[q.category]||''} ${t('cats')[q.category]||''}</div><p>${esc(q.q)}</p>${q.img&&/^(data:image\/|https:\/\/flagcdn\.com\/)/.test(q.img)?`<img class="flagimg" src="${q.img}" alt="">`:''}${q.options.map((o,i)=>`<button class="opt" data-o="${i}"><span class="lt">${LET[lang][i]}</span><span class="tx">${esc(o)}</span></button>`).join('')}</div>`;
  const card=box.querySelector('.qcard'),all=box.querySelectorAll('.opt');
  all.forEach(b=>b.onclick=()=>{
    if(G!==gen||!TR)return;
    const i=+b.dataset.o,ok=i===q.answer;
    all.forEach(x=>x.disabled=true);
    if(!ok)b.classList.add('wrong');
    all[q.answer].classList.add('right');
    SND(ok?'right':'wrong');
    if(!ok){const why=q.why||q.exp||q.explain;const d=document.createElement('div');d.className='ansline';d.textContent='\u2714 '+t('ansWas')+' '+q.options[q.answer]+(why?' \u2014 '+why:'');card.appendChild(d)}
    rec(q.category,ok);
    TR.i++;if(ok){TR.ok++;TR.run++;if(TR.run>TR.best)TR.best=TR.run}else TR.run=0;
    const si=document.getElementById('tri'),ss=document.getElementById('trs'),sk=document.getElementById('trk');
    if(si)si.textContent=Math.min(TR.i+1,TR.n);if(ss)ss.textContent=TR.ok;if(sk)sk.textContent=TR.run;
    setTimeout(()=>trainQ(G),ok?450:1100);
  });
}
function trainDone(G){
  if(G!==gen||!TR)return;
  const pc=TR.n?Math.round(TR.ok/TR.n*100):0;
  $.innerHTML=`${backHTML()}<h1>${t('tr_done')}</h1><div class="card" style="text-align:center"><div style="font-size:42px">${pc>=80?'\ud83c\udfc6':pc>=50?'\ud83d\udc4f':'\ud83d\udcaa'}</div><h2>${TR.ok}/${TR.n}</h2><div class="bar"><span>${t('tr_sum')}</span><b>${pc}%</b></div><div class="bar"><span>${t('tr_best')}</span><b>${TR.best}</b></div></div><button id="ta">${t('tr_again')}</button><button class="sec" id="tm">${t('mm')}</button>`;
  wireBack(menu);
  document.getElementById('ta').onclick=()=>trainScreen();
  document.getElementById('tm').onclick=()=>{gen++;menu()};
}
function applyTheme(th){if(THEMES.indexOf(th)<0)th='night';document.body.classList.remove('th-sand','th-green');if(th!=='night')document.body.classList.add('th-'+th);const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',THCOL[th])}
function setTheme(th){try{localStorage.setItem('wy_theme',th)}catch(e){}applyTheme(th)}
function applyCb(){COLORS=((localStorage.getItem('wy_cb')==='1')?COLORS_CB:COLORS_N).slice();try{if(S&&S.g===gen)draw()}catch(e){}}
function setCb(v){try{localStorage.setItem('wy_cb',v?'1':'0')}catch(e){}applyCb()}
window.MWTheme={get:()=>localStorage.getItem('wy_theme')||'night',set:setTheme,cb:()=>localStorage.getItem('wy_cb')==='1',setCb:setCb,ui:()=>({title:t('m9_theme'),night:t('m9_night'),sand:t('m9_sand'),green:t('m9_green'),cb:t('m9_cb')})};
applyTheme(localStorage.getItem('wy_theme')||'night');applyCb();

// ---- updates (v0.5) ----
const APP_V='1.0.0',SITE='https://m220-usama.github.io/waaywar/src/';
const TU=window.MW_TEST||{};
const VERURL=TU.ver||SITE+'version.json',WEBURL=TU.web||SITE+'index.html',RELURL='https://github.com/m220-usama/waaywar/releases/latest';
Object.assign(I18N.ar,{upTitle:'نسخة جديدة من اللعبة متاحة',upNow:'حدّث الآن',upLater:'لاحقًا',upDl:'تنزيل',upNeedNative:'النسخة دي محتاجة تنزيل التطبيق من جديد'});
Object.assign(I18N.en,{upTitle:'A new version is available',upNow:'Update now',upLater:'Later',upDl:'Download',upNeedNative:'This one needs a fresh app download'});
const verCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0?1:-1}return 0};
const IS_WEB=TU.web?false:(/github\.io$/.test(location.hostname)||location.search.includes('mw=web'));
function showUpdate(kind,notes,onNow){
  if(document.getElementById('mwup'))return;
  const d=document.createElement('div');d.id='mwup';
  d.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:90;max-width:520px;margin:0 auto;background:linear-gradient(#2a4170,#223859);border:1px solid #e0b04a;border-radius:14px;padding:12px;box-shadow:0 10px 30px #000a';
  d.innerHTML=`<div style="font-weight:700">🔔 ${t('upTitle')}</div>${notes?`<div style="font-size:13px;opacity:.85;margin:4px 0">${esc(notes)}</div>`:''}${kind==='native'?`<div style="font-size:13px;opacity:.85;margin:4px 0">${t('upNeedNative')}</div>`:''}<div class="row"><button id="upn">${kind==='native'?t('upDl'):t('upNow')}</button><button class="sec" id="upl">${t('upLater')}</button></div>`;
  document.body.appendChild(d);
  document.getElementById('upl').onclick=()=>d.remove();
  document.getElementById('upn').onclick=()=>{d.remove();onNow()};
}
function webUpdates(){
  if(!('serviceWorker' in navigator)||window.Capacitor)return;
  let reload=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reload)location.reload()});
  navigator.serviceWorker.register('sw.js').then(reg=>{
    const ask=()=>showUpdate('web','',()=>{reload=true;if(reg.waiting)reg.waiting.postMessage('skip');else location.reload()});
    if(reg.waiting&&navigator.serviceWorker.controller)ask();
    reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(nw)nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&navigator.serviceWorker.controller)ask()})});
    reg.update().catch(()=>{});
    let last=Date.now();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>30*60*1000){last=Date.now();reg.update().catch(()=>{})}});
  }).catch(()=>{});
}
async function getVer(ms){
  const c=new AbortController(),to=setTimeout(()=>c.abort(),ms);
  try{const r=await fetch(VERURL+(VERURL.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store',signal:c.signal});if(!r.ok)return null;return await r.json()}catch(e){return null}finally{clearTimeout(to)}
}
async function nativeUpdates(){
  const v=await getVer(6000);if(!v||!v.v)return;
  if(verCmp(v.v,APP_V)<=0)return;
  const notes=lang==='ar'?(v.notes_ar||''):(v.notes_en||'');
  if(v.minNative&&verCmp(v.minNative,APP_V)>0)return showUpdate('native',notes,()=>window.open(RELURL,'_blank'));
  if(localStorage.getItem('wy_web')==='1'){location.replace(WEBURL);return}
  showUpdate('web',notes,()=>{localStorage.setItem('wy_web','1');location.href=WEBURL});
}
// installed apps: the version comes from the latest GitHub release, so it never goes stale
Object.assign(I18N.ar,{upDling:'جاري تنزيل التحديث',upInst:'بنثبّت التحديث وهيفتح التطبيق تاني',upFail:'التحديث ماكملش. جرّب تاني بعدين'});
Object.assign(I18N.en,{upDling:'Downloading the update',upInst:'Installing the update, the app will reopen',upFail:'The update did not finish. Try again later'});
const tagNum=s=>String(s||'').replace(/^[^0-9]*/,'');
function desktopInstall(D){
  const d=document.createElement('div');d.id='mwup';
  d.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:90;max-width:520px;margin:0 auto;background:linear-gradient(#2a4170,#223859);border:1px solid #e0b04a;border-radius:14px;padding:12px;box-shadow:0 10px 30px #000a';
  const set=m=>{d.innerHTML=`<div style="font-weight:700">🔔 ${esc(m)}</div>`};
  set(t('upDling'));document.body.appendChild(d);
  try{D.onProgress(p=>set(t('upDling')+' '+p+'%'))}catch(e){}
  const bad=()=>{set(t('upFail'));setTimeout(()=>d.remove(),5000)};
  D.download().then(r=>{if(r&&r.ok){set(t('upInst'));setTimeout(()=>{D.install()},700)}else bad()}).catch(bad);
}
async function desktopUpdates(){
  const D=window.wyDesktop;let r=null;try{r=await D.check()}catch(e){}
  if(!r||!r.available)return;
  showUpdate('web','',()=>desktopInstall(D));
}
async function androidUpdates(){
  const c=new AbortController(),to=setTimeout(()=>c.abort(),8000);let j=null;
  try{const r=await fetch('https://api.github.com/repos/m220-usama/waaywar/releases/latest',{cache:'no-store',signal:c.signal});if(r.ok)j=await r.json()}catch(e){}finally{clearTimeout(to)}
  if(!j||!j.tag_name||verCmp(tagNum(j.tag_name),tagNum(window.WY_TAG))<=0)return;
  // the phone downloads the APK, then asks the player to install it
  showUpdate('native','',()=>window.open(WY_REL+'Waywar-Android.apk','_blank'));
}
setTimeout(()=>{try{const p=wyPlat();
  if(p==='desktop'&&window.wyDesktop)desktopUpdates();
  else if(p==='android'&&window.WY_TAG)androidUpdates();
  else IS_WEB?webUpdates():nativeUpdates()}catch(e){}},1500);

// ---- welcome message (shown once per device, flag wy_wn) ----
Object.assign(I18N.ar,{wnT:'أهلاً بيك في وعي',wnInv:'اعزم أصحابك',wnTx:'تعالى العب معايا وعي',wnCp:'اتنسخ الرابط ✓',wn1:'مش كل حرب بتتكسب بالسلاح. فيه حرب بتتكسب باللي انت عارفه. وعيك هو سلاحك، والعالم خريطتك.',wnOk:'تمام'});
Object.assign(I18N.en,{wnT:'Welcome to Waay War',wnInv:'Invite your friends',wnTx:'Come play Waay War with me',wnCp:'Link copied ✓',wn1:'Not every war is won with weapons. Some wars are won with what you know. Your awareness is your weapon, and the world is your map.',wnOk:'Got it'});
const WY_WEB='https://m220-usama.github.io/waaywar/',WY_REL='https://github.com/m220-usama/waaywar/releases/latest/download/';
// link to share: the Android app shares the APK, the desktop app shares the EXE, everything else the web link
function wyPlat(w){try{w=w||window;
  const C=w.Capacitor;if(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform()&&typeof C.getPlatform==='function'&&C.getPlatform()==='android')return 'android';
  const ua=(w.navigator&&w.navigator.userAgent)||'';if(/\bElectron\//.test(ua)&&w.location&&w.location.protocol==='file:')return 'desktop';
  }catch(e){}return 'web'}
function wyShareUrl(w){const p=wyPlat(w);return p==='android'?WY_REL+'Waywar-Android.apk':p==='desktop'?WY_REL+'Waywar-Windows.exe':WY_WEB}
function showWhatsNew(){
  try{if(localStorage.getItem('wy_wn')==='welcome1')return;if(!document.getElementById('go')||document.getElementById('mwup')||document.getElementById('mwwn'))return;
  const d=document.createElement('div');d.id='mwwn';
  d.style.cssText='position:fixed;inset:0;z-index:92;background:#0009;display:flex;align-items:center;justify-content:center;padding:14px';
  if(!document.getElementById('wnCss')){const st=document.createElement('style');st.id='wnCss';st.textContent='@keyframes wnIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}@keyframes wnFd{from{opacity:0}to{opacity:1}}#mwwn{animation:wnFd .3s ease-out both}#mwwn .card{animation:wnIn .5s ease-out both}#mwwn h2{animation:wnIn .5s .15s ease-out both}#mwwn .wnB{animation:wnIn .6s .5s ease-out both}#mwwn .wnA{animation:wnIn .5s .8s ease-out both}@media (prefers-reduced-motion:reduce){#mwwn,#mwwn .card,#mwwn h2,#mwwn .wnB,#mwwn .wnA{animation:none}}';document.head.appendChild(st)}
  d.innerHTML=`<div class="card" style="max-width:360px;width:100%;padding:16px"><h2 style="margin:0 0 8px;text-align:center">⚔️ ${t('wnT')}</h2><div class="wnB" style="font-size:15px;line-height:1.9;text-align:center">${t('wn1')}</div><div class="row wnA" style="margin-top:12px"><button id="wnInv">${t('wnInv')}</button></div><div class="row wnA" style="margin-top:8px"><button id="wnOk">${t('wnOk')}</button></div></div>`;
  document.body.appendChild(d);
  const cl=()=>{try{localStorage.setItem('wy_wn','welcome1')}catch(e){}d.remove()};
  document.getElementById('wnInv').onclick=async()=>{const u=wyShareUrl(),b=document.getElementById('wnInv'),old=b.textContent;
    try{if(navigator.share){await navigator.share({title:t('wnT'),text:t('wnTx'),url:u});return}}catch(e){if(e&&e.name==='AbortError')return}
    let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch(e){try{const a=document.createElement('textarea');a.value=u;document.body.appendChild(a);a.select();ok=document.execCommand('copy');a.remove()}catch(e2){}}
    if(ok){b.textContent=t('wnCp');setTimeout(()=>{b.textContent=old},2200)}};
  document.getElementById('wnOk').onclick=cl;d.onclick=e=>{if(e.target===d)cl()};}catch(e){}
}
{let wn=0;const wi=setInterval(()=>{wn++;if(wn>200||localStorage.getItem('wy_wn')==='welcome1'||document.getElementById('mwwn')){clearInterval(wi);return}showWhatsNew()},2000)}

function onLeft(nm){if(!S||S.g!==gen)return;S.msg=t('leftBot')+' '+nm;draw()}
// ---- back arrow (v2): one visible control on every game screen ----
Object.assign(I18N.ar,{bkA:'رجوع',ansWas:'الإجابة الصح:',roundEnd:'انتهت الجولة'});Object.assign(I18N.en,{bkA:'Back',ansWas:'Correct answer:',roundEnd:'Round over'});
const BACKF={fn:null};
let ROOMSEEN=0;
(function(){const st=document.createElement('style');st.textContent='.tback{flex:none;width:auto;display:inline-flex;align-items:center;justify-content:center;min-width:42px;height:42px;padding:0 12px;border-radius:12px;font-size:20px;line-height:1;margin:0}.tback:active{transform:translateY(3px);box-shadow:0 0 0 var(--secC)}.toprow{display:flex;justify-content:flex-start;margin:0 0 6px} .flash{fill:#ffe27a;stroke:#fff;stroke-width:.35;opacity:0;pointer-events:none;animation:flash .9s ease-out both} .flash.red{fill:#ff6b5a}@keyframes flash{0%{opacity:.9}55%{opacity:.35}100%{opacity:0}} .pill.bump{animation:bump .55s ease-out}@keyframes bump{0%{transform:scale(1)}38%{transform:scale(1.16)}100%{transform:scale(1)}} .pill.lead{box-shadow:0 0 0 2px #ffe27a,0 2px 10px #0006} .rpill{flex:none;font-weight:800;font-size:12px;padding:4px 9px;border-radius:10px;background:#ffe27a22;border:1px solid #ffe27a88;color:#ffe9b0} .qcard.bad{animation:shake .34s ease-in-out;box-shadow:0 0 0 2px #c0392b99,0 8px 24px var(--shadow)} .opt.right{animation:pop .34s ease-out}@keyframes pop{0%{transform:scale(.95)}55%{transform:scale(1.05)}100%{transform:none}} body.myturn .bphase{position:relative} body.myturn .bphase::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 2px var(--acc),0 0 16px var(--acc);opacity:.2;pointer-events:none;animation:turnGlow 1.25s ease-in-out infinite alternate}@keyframes turnGlow{to{opacity:.95}} .rbeat{position:fixed;top:36%;left:0;right:0;margin:auto;width:max-content;max-width:86vw;padding:14px 22px;border-radius:16px;background:#0d1a2fdd;color:#ffe9b0;font-weight:800;font-size:20px;text-align:center;z-index:65;pointer-events:none;animation:rbeat 1.15s ease-out both}@keyframes rbeat{0%{transform:scale(.82);opacity:0}16%{transform:scale(1);opacity:1}78%{opacity:1}100%{transform:scale(1.05);opacity:0}} .finalcard{animation:finalin .5s cubic-bezier(.2,1.2,.4,1) both}@keyframes finalin{0%{transform:scale(.9) translateY(10px);opacity:0}100%{transform:none;opacity:1}} @media (prefers-reduced-motion: reduce){.flash,.pill.bump,.qcard,.qcard.bad,.opt,.opt.right,.ansline,.ring,.pt,.plus,.atk,.shk,.rbeat,.finalcard{animation:none!important}body.myturn .bphase::after{animation:none!important;opacity:.8}}.ansline{margin:10px 0 2px;padding:9px 11px;border-radius:10px;background:#2e8b5722;border:1px solid #2e8b5766;font-weight:700;font-size:14px;line-height:1.4;animation:ansin .25s ease-out}@keyframes ansin{from{transform:translateY(6px);opacity:0}to{transform:none;opacity:1}}';document.head.appendChild(st)})();
function backHTML(){return `<button class="tback" id="tbk" type="button" aria-label="${esc(t('bkA'))}" title="${esc(t('bkA'))}"><span aria-hidden="true">${lang==='ar'?'\u2192':'\u2190'}</span></button>`}
function wireBack(fn){BACKF.fn=fn||null;const b=document.getElementById('tbk');if(b)b.onclick=e=>{e.preventDefault();e.stopPropagation();if(BACKF.fn)BACKF.fn()}}
function backNow(){if(BACKF.fn)return BACKF.fn();return false}
// Android hardware back does exactly what the arrow does; with no handler it leaves the app as before.
try{const C=window.Capacitor;if(C&&C.App&&C.App.addListener)C.App.addListener('backButton',()=>{if(!backNow()){try{C.App.exitApp()}catch(e){}}})}catch(e){}
window.MW={$,t,esc,bq,menu,backHTML,wireBack,recGame,rec,getStats,ask,pickQ,statsHTML,statsScreen,resetStats,hostGame,clientGame,onState,onTurn,leaveGame,setLang,getLang:()=>lang,getCfg:()=>cfg,isActive:()=>!!S&&S.g===gen&&!!NET,snap:()=>LASTSNAP,isFinal:()=>!!(S&&S.final),onLeft,showFinal,republish};
if(window.MWAuth&&MWAuth.boot)MWAuth.boot();else menu();
