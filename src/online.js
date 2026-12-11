// وعي online: lobby, rooms and chat on Firebase Realtime Database (free Spark plan). Loaded only when "Online" is opened.
(function(){
const I=I18N;
Object.assign(I.ar,{onTitle:"اللعب أونلاين",yourName:"اسمك",create:"إنشاء غرفة",join:"دخول غرفة",code:"كود الغرفة",joinGo:"ادخل",
 fillBots:"املأ المقاعد الفاضية بكمبيوتر",lobbyWait:"بانتظار اللاعبين…",startNow:"ابدأ الآن",players:"اللاعبون",back:"رجوع",
 needTwo:"محتاجين لاعبين اثنين على الأقل",noRoom:"الغرفة مش موجودة",started:"المباراة بدأت بالفعل",full:"الغرفة ممتلئة (4)",
 conn:"جاري الاتصال…",noCfg:"ملف firebase-config.js مش موجود أو ناقص. أضفه في مجلد src.",err:"حصل خطأ في الاتصال",hostLeft:"صاحب الغرفة خرج",
 pubTitle:"الغرف المفتوحة",pubRefresh:"تحديث",pubLoad:"بجيب الغرف…",pubNone:"مفيش غرف مفتوحة دلوقتي. اعمل غرفة أو ابعت الكود لأصحابك",pubErr:"قائمة الغرف مش متاحة دلوقتي. تقدر تدخل بكود الغرفة",pubJoin:"دخول",needName:"اكتب اسمك الأول فوق",resume:"↩ ارجع للمباراة",resumeGone:"المباراة دي خلصت أو اتقفلت",resumeHost:"صاحب الغرفة خرج، فالمباراة وقفت. ابدأ غرفة جديدة",chat:"دردشة",send:"إرسال",msgPh:"اكتب رسالة…",langNote:"لغة المباراة هي لغة صاحب الغرفة",secs:"ث",host:"(صاحب الغرفة)"});
Object.assign(I.en,{onTitle:"Play online",yourName:"Your name",create:"Create room",join:"Join room",code:"Room code",joinGo:"Join",
 fillBots:"Fill empty seats with bots",lobbyWait:"Waiting for players…",startNow:"Start now",players:"Players",back:"Back",
 needTwo:"Need at least 2 players",noRoom:"Room not found",started:"Match already started",full:"Room is full (4)",
 conn:"Connecting…",noCfg:"firebase-config.js is missing or incomplete. Add it in the src folder.",err:"Connection error",hostLeft:"The host left",
 pubTitle:"Open rooms",pubRefresh:"Refresh",pubLoad:"Loading rooms…",pubNone:"No open rooms right now. Create one or share your code",pubErr:"The room list is not available right now. You can still join with a room code",pubJoin:"Join",needName:"Type your name above first",resume:"↩ Back to the match",resumeGone:"That match has ended or closed",resumeHost:"The host left, so the match stopped. Start a new room",chat:"Chat",send:"Send",msgPh:"Type a message…",langNote:"Match language is the host's language",secs:"s",host:"(host)"});
Object.assign(I.ar,{qkBtn:'لعب سريع',qkFind:'بجيب لاعبين متاحين…',qkWait:'بنستنى لاعبين تانيين…',qkSlow:'مفيش حد غيرك دلوقتي، استنى شوية أو ارجع',qkOpen:'غرفة سريعة'});
Object.assign(I.en,{qkBtn:'Quick match',qkFind:'Finding players…',qkWait:'Waiting for more players…',qkSlow:'Nobody else is here yet, hold on or go back',qkOpen:'Quick room'});
Object.assign(I.ar,{ended:'المباراة وقفت',leftSeat:'خرج وبوت بيلعب مكانه'});Object.assign(I.en,{ended:'The match stopped',leftSeat:'left, a bot plays for them'});
Object.assign(I.ar,{profAdd:'أضفه صديق',profFriend:'✓ صديق',profRemove:'امسحه من الأصدقاء',profClose:'إغلاق',profMale:'ذكر',profFemale:'أنثى',profYou:'ده انت',profYouTag:'انت',frTitle:'أصدقائي',frNone:'لسه مفيش أصدقاء. دوس على اسم أي لاعب في الغرفة أو في المباراة وضيفه.',frHint:'لمّا تعمل غرفة ابعت الكود لصاحبك من زرار المشاركة تحت',shareCode:'ابعت كود الغرفة',shareText:'العب معايا وعي ⚔️ كود الغرفة: '});
Object.assign(I.ar,{stGames:'مباريات',stWins:'انتصارات',stAcc:'إجابات صح',stNone:'إحصائياته مش متاحة'});
Object.assign(I.en,{stGames:'Matches',stWins:'Wins',stAcc:'Correct answers',stNone:'Their stats are not available'},{
profAdd:'Add friend',profFriend:'✓ Friend',profRemove:'Remove friend',profClose:'Close',profMale:'Male',profFemale:'Female',profYou:'That is you',profYouTag:'you',frTitle:'My friends',frNone:'No friends yet. Tap a player in the room or in the match and add them.',frHint:'When you open a room, send the code to your friend with the share button below',shareCode:'Share room code',shareText:"Play Waay War with me ⚔️ Room code: "});
const t=k=>MW.t(k),esc=MW.esc,$=MW.$;
const CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789',LOBBY_MS=30000;
let FB=null,code=null,isHost=false,subs=[],timers=[],started=false,seatList=null,present={},curPlayers={};
// Turn ids must not restart at 1 in a new host, or they collide with the id the others last answered.
let turnId=Date.now()%1000000000;
let connOn=false,sayNow=()=>{},presOn=false,restoring=false,lastMeta=null,roomSeats=null,roomN=1,lobbyBots=false,hostT0=0,hostWait=0,hostTick=null;
let chatDone=false,chatOn=false,unread=0,lastSend=0,chatBox=null;
const nm=()=>(localStorage.getItem('wy_name')||'').trim().slice(0,20);
const MK='wy_match';
const savedMatch=()=>{try{const m=JSON.parse(localStorage.getItem(MK)||'null');return m&&m.code?m:null}catch(e){return null}};
// a link like ?room=ABCD4 fills the join field, so a shared room is one tap away
const URLROOM=(()=>{try{const m=/[?&]room=([A-Za-z0-9]{2,8})/.exec(location.search||'');return m?m[1].toUpperCase():''}catch(e){return''}})();
const roomUrl=c=>'https://m220-usama.github.io/waaywar/?room='+encodeURIComponent(String(c||'').toUpperCase());
const saveMatch=c=>{try{localStorage.setItem(MK,JSON.stringify({code:c,t:Date.now()}))}catch(e){}};
const clearMatch=()=>{try{localStorage.removeItem(MK)}catch(e){}};
const PUBT=10*60*1000;
let pubOK=true;
async function pubSet(){if(!isHost||!code||!pubOK)return;
  try{const n=Object.keys(curPlayers||{}).length||1;
    await FB.set('pub/'+code,{nm:clean(nm())||'?',pl:n,mx:4,lg:MW.getLang(),lv:MW.getCfg().level,t:FB.now()});
    FB.dropOnDisconnect('pub/'+code);
  }catch(e){pubOK=false}
}
async function pubDel(){if(!code)return;try{await FB.remove('pub/'+code)}catch(e){}}
const clean=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,20);
const bq=q=>(window.MWAuth&&MWAuth.badge)?MWAuth.badge(q):'';
const prof=()=>(window.MWAuth&&MWAuth.prof)?MWAuth.prof():{g:'',c:''};
// If the database rules do not accept the extra fields yet, fall back to the plain record so rooms keep working.
async function setPlayer(uid,rec){
  try{await FB.set(P('players/'+uid),rec)}
  catch(e){
    if(rec.st!==undefined){const r1=Object.assign({},rec);delete r1.st;try{await FB.set(P('players/'+uid),r1);return}catch(e1){}}
    if(rec.a!==undefined){const r0=Object.assign({},rec);delete r0.a;try{await FB.set(P('players/'+uid),r0);return}catch(e0){}}
    if(rec.g||rec.c){const r=Object.assign({},rec);delete r.g;delete r.c;delete r.a;await FB.set(P('players/'+uid),r)}
    else throw e;
  }
}
async function load(){
  if(FB)return FB;
  if(window.MW_FB_ADAPTER)return FB=await window.MW_FB_ADAPTER();
  // Share the one Firebase session that auth.js already opened (account or guest), so the uid never flips.
  if(window.MWAuth&&MWAuth.fbApi){try{return FB=await MWAuth.fbApi()}catch(e){console.error(e)}}
  if(!window.FIREBASE_CONFIG){
    await new Promise(r=>{const s=document.createElement('script');s.src='firebase-config.js?'+Date.now();s.onload=r;s.onerror=r;document.head.appendChild(s)});
  }
  const c=window.FIREBASE_CONFIG;
  if(!c||!c.apiKey||!c.databaseURL)throw new Error('cfg');
  const base='https://www.gstatic.com/firebasejs/13.4.0/';
  const [A,D,U]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-database.js'),import(base+'firebase-auth.js')]);
  const app=(A.getApps&&A.getApps().length)?A.getApp():A.initializeApp(c),auth=U.getAuth(app);
  if(!auth.currentUser)await U.signInAnonymously(auth);
  const db=D.getDatabase(app),R=p=>D.ref(db,p);
  return FB={uid:auth.currentUser.uid,
    get:async p=>(await D.get(R(p))).val(),
    set:(p,v)=>D.set(R(p),v),
    on:(p,cb,lim)=>D.onValue(lim?D.query(R(p),D.limitToLast(lim)):R(p),s=>cb(s.val())),
    push:(p,v)=>D.push(R(p),v),
    remove:p=>D.remove(R(p)),
    dropOnDisconnect:p=>D.onDisconnect(R(p)).remove(),
    now:()=>Date.now()};
}
const P=s=>'rooms/'+code+(s?'/'+s:'');
function sub(p,cb,lim){const u=FB.on(p,cb,lim);subs.push(u);return u}
// A dropped connection removes the player from the room, so re-announce whenever the socket comes back.
function presence(){
  if(!FB||!code)return;
  const me=()=>curPlayers[FB.uid]||present[FB.uid]||{};
  sayNow=()=>{if(!FB||!code||goneMe)return;const m=me();
    const p=prof();
    setPlayer(FB.uid,{name:clean(m.name||nm())||'?',j:m.j||FB.now(),g:p.g||null,c:p.c||null,a:p.a||null,st:mystats()}).catch(()=>{});
    FB.dropOnDisconnect(P('players/'+FB.uid));
    if(isHost)restoreRoom();};
  if(!presOn){presOn=true;FB.on('.info/connected',v=>{connOn=v===true;if(!connOn){hostT0=0;return}sayNow()})}
  if(connOn)sayNow();
}
// The room belongs to the host: when its socket comes back, put back whatever the drop took with it
// (its own seat, the meta the others read) so the match carries on instead of reading "the host left".
async function restoreRoom(){
  if(!isHost||!FB||!code||restoring)return;
  restoring=true;
  try{
    const m=await FB.get(P('meta'));
    if(!m){const st={host:FB.uid,status:started?'play':'lobby',lang:MW.getLang(),level:MW.getCfg().level,t0:FB.now()};
      if(started){st.seats=roomSeats;st.n=roomN||1}else st.bots=!!lobbyBots;
      await FB.set(P('meta'),st);}
    if(started&&MW.isActive&&MW.isActive()&&MW.republish)MW.republish();
  }catch(e){}
  restoring=false;
}
// The host's seat record goes away the moment its socket drops and comes back when it reconnects, so the
// others wait before they call it gone: a locked screen or a bad network is not the host leaving.
const HOST_WAIT=120000,ROOM_WAIT=15000;
function hostSeen(){return !!(lastMeta&&lastMeta.host&&present[lastMeta.host])}
function hostWatch(){
  if(isHost||!FB||!code){if(hostTick){clearInterval(hostTick);hostTick=null}hostT0=0;return}
  if(hostSeen()||!connOn){hostT0=0;if(hostTick){clearInterval(hostTick);hostTick=null}return}
  if(!hostT0){hostT0=Date.now();hostWait=lastMeta?HOST_WAIT:ROOM_WAIT}
  if(Date.now()-hostT0>=hostWait){const f=hostTick;hostTick=null;hostT0=0;if(f)clearInterval(f);hostGone();return}
  if(!hostTick)hostTick=setInterval(hostWatch,5000);
}
function hostGone(){
  if(isHost||!code)return;
  const live=MW.isActive&&MW.isActive();
  if(hostTick){clearInterval(hostTick);hostTick=null}hostT0=0;
  clearAll();code=null;lastMeta=null;hideChat();clearMatch();
  if(live){const d=document.getElementById('ag');if(!d){alert(MW.isFinal&&MW.isFinal()?t('ended'):t('hostLeft'));MW.leaveGame()}}
  else showMain(t('hostLeft'));
}
function clearAll(){subs.forEach(u=>{try{u()}catch(e){}});subs=[];timers.forEach(clearInterval);timers=[]}
function leaveRoom(){
  const c=code,h=isHost;starting=false;clearAll();
  if(hostTick){clearInterval(hostTick);hostTick=null}hostT0=0;lastMeta=null;roomSeats=null;roomN=1;restoring=false;
  if(h&&code)pubDel();
  if(FB&&c){try{h?FB.remove('rooms/'+c):FB.remove('rooms/'+c+'/players/'+FB.uid)}catch(e){}}
  code=null;isHost=false;started=false;seatList=null;present={};curPlayers={};hideChat();clearMatch();
}
function screen(html){$.innerHTML=(window.MW&&MW.backHTML?MW.backHTML():'')+html;if(window.MW&&MW.wireBack)MW.wireBack(()=>{leaveRoom();MW.menu()})}
function menuBtn(){const b=document.getElementById('bk');if(b)b.onclick=()=>{leaveRoom();MW.menu()}}
function showMain(msg){
  clearAll();
  screen(`<h1>🌐 ${t('onTitle')}</h1><div class="card"><div>${t('yourName')}</div><input id="nm" maxlength="20" value="${esc(nm())}">
  <div style="margin-top:10px"><label><input type="checkbox" id="bt" checked> ${t('fillBots')}</label></div>
  <div class="row" style="margin-top:6px">${['easy','medium','hard'].map(k=>`<button class="${MW.getCfg().level===k?'on':'sec'}" data-l="${k}">${t(k)}</button>`).join('')}</div>
  ${savedMatch()?`<button class="sec" id="rs">${t('resume')}</button>`:''}
  <button id="qk">⚡ ${t('qkBtn')}</button>
  <button id="cr">${t('create')}</button>
  <div style="margin-top:10px">${t('code')}</div><input id="cd" maxlength="5" autocapitalize="characters" style="text-transform:uppercase" value="${esc(URLROOM)}"><button class="sec" id="jn">${t('join')}</button></div>
  <div class="card"><div style="font-weight:700">👥 ${t('frTitle')}</div><div id="frL">${friendsHTML()}</div></div>
  <div class="card"><div style="font-weight:700">${t('pubTitle')}</div><div id="pubL"><div class="cat">${t('pubLoad')}</div></div><button class="sec" id="pubR">${t('pubRefresh')}</button></div>
  <div class="msg">${esc(msg||'')}</div><div class="cat" style="text-align:center">${t('langNote')}</div><button class="sec" id="bk">${t('back')}</button>`);
  menuBtn();
  $.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{MW.getCfg().level=b.dataset.l;showMain()});
  const name=()=>{const v=clean(document.getElementById('nm').value);if(!v){document.getElementById('nm').focus();return null}localStorage.setItem('wy_name',v);return v};
  document.getElementById('qk').onclick=()=>{const n=name();if(n)quickMatch(n)};
  document.getElementById('cr').onclick=()=>{const n=name();if(n)create(n,document.getElementById('bt').checked)};
  const rs=document.getElementById('rs');if(rs)rs.onclick=()=>resume();
  const loadPub=async()=>{
    const el=document.getElementById('pubL');if(!el)return;
    el.innerHTML=`<div class="cat">${t('pubLoad')}</div>`;
    try{
      await load();
      const v=await FB.get('pub')||{},now=FB.now();
      const rows=Object.keys(v).map(c=>Object.assign({c},v[c]||{})).filter(r=>r&&now-(r.t||0)<PUBT).sort((x,y)=>(y.t||0)-(x.t||0)).slice(0,8);
      el.innerHTML=rows.length?rows.map(r=>`<button class="sec pubj" data-c="${esc(r.c)}" style="text-align:start;font-weight:600">${esc(clean(r.nm))} · ${(r.pl||1)}/4 · ${esc(t(r.lv||'medium'))}</button>`).join(''):`<div class="cat">${t('pubNone')}</div>`;
      el.querySelectorAll('.pubj').forEach(x=>x.onclick=()=>{const n=name();if(!n){const m=document.querySelector('.msg');if(m)m.textContent=t('needName');return}join(n,x.dataset.c)});
    }catch(e){el.innerHTML=`<div class="cat">${t('pubErr')}</div>`}
  };
  $.querySelectorAll('.fr').forEach(b=>b.onclick=()=>profileCard(b.dataset.f));
  const pr=document.getElementById('pubR');if(pr)pr.onclick=loadPub;
  loadPub();
  document.getElementById('jn').onclick=()=>{const n=name();const c=document.getElementById('cd').value.trim().toUpperCase();if(n&&c)join(n,c)};
}
async function connect(){screen(`<h1>🌐</h1><div class="msg">${t('conn')}</div>`);try{await load();return true}catch(e){showMain(e&&e.message==='cfg'?t('noCfg'):t('err'));console.error(e);return false}}
async function create(name,bots){
  if(!await connect())return;
  try{
    let c,tries=0;
    do{c=Array.from({length:5},()=>CH[Math.floor(WYR()*CH.length)]).join('');tries++}while(tries<8&&await FB.get('rooms/'+c+'/meta'));
    code=c;isHost=true;started=false;
    await FB.set(P('meta'),{host:FB.uid,status:'lobby',bots:!!bots,lang:MW.getLang(),level:MW.getCfg().level,t0:FB.now()});
    const p=prof();
    await setPlayer(FB.uid,{name,j:FB.now(),g:p.g||null,c:p.c||null,a:p.a||null,st:mystats()});
    lobbyBots=!!bots;roomSeats=null;roomN=1;
    lobby(name);
    pubOK=true;pubSet();
  }catch(e){console.error(e);code=null;showMain(t('err'))}
}
const QKS=['QK1','QK2','QK3','QK4','QK5','QK6'],QKSTALE=120000;
async function quickMatch(name){
  if(!await connect())return;
  screen(`<h1>⚡ ${t('qkBtn')}</h1><div class="msg">${t('qkFind')}</div>`);
  try{
    let free=null,stale=false;
    for(const c of QKS){
      let meta=null,pl=null;
      try{meta=await FB.get('rooms/'+c+'/meta')}catch(e){meta=null}
      if(!meta){if(!free){free=c;stale=false}continue}
      if(meta.status==='lobby'&&meta.quick){
        const age=FB.now()-(meta.t0||0);
        try{pl=await FB.get('rooms/'+c+'/players')}catch(e){pl=null}
        const n=Object.keys(pl||{}).length;
        if(age<QKSTALE&&n<4)return join(name,c);
        if(age>=QKSTALE&&!free){free=c;stale=true}
      }
    }
    // Only an empty or abandoned slot may be taken over: a slot that holds a running match is never touched.
    if(free)return createQuick(free,name,stale);
    return showMain(t('qkSlow'));
  }catch(e){console.error(e);showMain(t('err'))}
}
async function createQuick(c,name,replace){
  try{
    code=c;isHost=true;started=false;
    if(replace){try{await FB.remove('rooms/'+c+'/players')}catch(e){}}
    await FB.set(P('meta'),{host:FB.uid,status:'lobby',bots:false,quick:true,lang:MW.getLang(),level:MW.getCfg().level,t0:FB.now()});
    const p=prof();
    await setPlayer(FB.uid,{name:clean(name||nm())||'?',j:FB.now(),g:p.g||null,c:p.c||null,a:p.a||null,st:mystats()});
    roomSeats=null;roomN=1;
    lobby(name||nm(),null,true);
  }catch(e){console.error(e);code=null;showMain(t('err'))}
}
async function join(name,c){
  if(!await connect())return;
  try{
    const meta=await FB.get('rooms/'+c+'/meta');
    if(!meta)return showMain(t('noRoom'));
    if(meta.status!=='lobby')return showMain(t('started'));
    const pl=await FB.get('rooms/'+c+'/players')||{};
    if(!pl[meta.host])return showMain(t('noRoom'));
    if(Object.keys(pl).length>=4)return showMain(t('full'));
    code=c;isHost=false;started=false;
    MW.setLang(meta.lang==='en'?'en':'ar',true);
    const p=prof();
    await setPlayer(FB.uid,{name,j:FB.now(),g:p.g||null,c:p.c||null,a:p.a||null,st:mystats()});
    FB.dropOnDisconnect(P('players/'+FB.uid));
    lobby(name,meta);
  }catch(e){console.error(e);code=null;showMain(t('err'))}
}
function lobby(myName,meta,quick){
  const QK=quick||!!(meta&&meta.quick);
  let t0=meta?meta.t0:FB.now(),bots=QK?false:(meta?meta.bots:true);
  const WIN=QK?12000:LOBBY_MS;
  const render=()=>{
    const ids=Object.keys(curPlayers).sort((a,b)=>(curPlayers[a].j||0)-(curPlayers[b].j||0));
    const left=Math.max(0,Math.ceil((WIN-(FB.now()-t0))/1000));
    screen(`<h1>${QK?'⚡':'🌐'} ${esc(code)}</h1><div class="card"><div>${t('players')} (${ids.length}/4)</div>${ids.map(u=>`<div class="pill tap" data-u="${esc(u)}" style="background:#35507f;display:block;margin:4px 0">${bq(curPlayers[u])}${esc(clean(curPlayers[u].name))}${u===FB.uid?' ★':''}</div>`).join('')}
    ${QK&&ids.length<2?`<div class="msg">${t('qkWait')}</div>`:isHost&&ids.length<2&&!bots?`<div class="msg">${t('needTwo')}</div>`:`<div class="msg">${t('lobbyWait')} ${isHost?left+' '+t('secs'):''}</div>`}</div>
    ${isHost?`<button id="sn">${t('startNow')}</button>`:''}<button class="sec" id="shc">📤 ${t('shareCode')}</button><button class="sec" id="bk">${t('back')}</button>`);
    menuBtn();const sn=document.getElementById('sn');if(sn)sn.onclick=()=>startMatch();
    const shc=document.getElementById('shc');if(shc)shc.onclick=()=>shareRoom();
    $.querySelectorAll('.pill[data-u]').forEach(e=>e.onclick=()=>profileCard(e.dataset.u));
  };
  presence();
  sub(P('players'),v=>{curPlayers=v||{};present=curPlayers;if(!started){render();if(isHost)pubSet()}checkFull()},0);
  sub(P('meta'),m=>{
    lastMeta=m||null;
    if(!m){hostWatch();return}
    if(!isHost&&m.status==='play'&&!started){beginClient(m)}
  });
  showChat();
  if(isHost){timers.push(setInterval(()=>{if(started)return;render();checkFull();
    const n=Object.keys(curPlayers).length;if(FB.now()-t0>=WIN&&(n>=2||bots))startMatch()},1000))}
  function checkFull(){if(isHost&&!started&&Object.keys(curPlayers).length>=4)startMatch()}
  render();
}
function net(){
  const n={uid:FB.uid,host:isHost,present:u=>!!present[u]&&!present[u].left,left:u=>{const p=present[u];return !!(p&&p.left)},
    publish:s=>FB.set(P('state'),s),
    respond:(id,v)=>{const o={id,c:v.c};if(v.s)o.s=v.s;if(Array.isArray(v.u)&&v.u.length)o.u=v.u.slice(0,3).map(String);return FB.set(P('resp/'+FB.uid),o)},
    request:(uid,turn,ms)=>new Promise(res=>{
      const id=++turnId;let un=null,done=false;
      const fin=v=>{if(done)return;done=true;clearTimeout(to);try{un&&un()}catch(e){}res(v)};
      const to=setTimeout(()=>fin(null),ms);
      un=FB.on(P('resp/'+uid),v=>{if(v&&v.left)fin(null);else if(v&&v.id===id)fin(v)});
      const o=JSON.parse(JSON.stringify(Object.assign({},turn,{id,uid})));
      FB.set(P('turn'),o).catch(()=>fin(null));
    }),
    matchEnd:()=>{if(!isHost||!code||chatDone)return;chatDone=true;try{FB.remove(P('chat')).catch(()=>{})}catch(e){}},
    rematch:sts=>{if(!isHost||!code)return;
      chatDone=false;
      FB.get(P('meta')).then(m=>{if(!m)return;const n=(m.n||0)+1;roomN=n;
        FB.set(P('meta'),Object.assign({},m,{status:'play',n,seats:sts})).then(()=>{
          MW.setLang(m.lang==='en'?'en':'ar',true);
          MW.hostGame(sts,net(),m.level).then(()=>{});
        });
      }).catch(()=>{});},
    leave:()=>quitMatch()};
  return n;
}
let starting=false;
function startMatch(){
  if(started||starting||!isHost)return;starting=true;chatDone=false;
  const ids=Object.keys(curPlayers).filter(u=>u!==FB.uid).sort((a,b)=>(curPlayers[a].j||0)-(curPlayers[b].j||0));
  const humans=[FB.uid,...ids].filter(u=>curPlayers[u]).slice(0,4).map(u=>({type:'human',uid:u,name:clean(curPlayers[u].name)||'?',g:curPlayers[u].g||'',c:curPlayers[u].c||'',a:curPlayers[u].a||0}));
  FB.get(P('meta')).then(m=>{
    starting=false;
    if(!m||started)return;
    let sts=humans.slice();
    if(m.bots){while(sts.length<4)sts.push({type:'bot',g:WYR()<.5?'m':'f',a:(window.MWAuth&&MWAuth.bots)?MWAuth.bots(sts.length,0)[sts.length-1]:0})}
    else if(sts.length<2)return;
    started=true;clearAll();roomSeats=sts;lobbyBots=!!m.bots;
    if(isHost)pubDel();
    present=curPlayers;
    sub(P('players'),v=>{present=v||{}});
    showChat();
    FB.set(P('meta'),Object.assign({},m,{status:'play',seats:sts})).then(()=>{
      MW.setLang(m.lang==='en'?'en':'ar',true);
      const n=net();
      presence();
      MW.hostGame(sts,n,m.level).then(()=>{});
    });
  });
}
function beginClient(m){
  started=true;
  for(const k in SEENLEFT)delete SEENLEFT[k];
  const sts=Array.from(m.seats||[]);
  if(!sts.some(s=>s.uid===FB.uid)){clearAll();leaveRoom();return showMain(t('full'))}
  clearAll();
  present={};
  MW.setLang(m.lang==='en'?'en':'ar',true);
  const n=net();
  presence();
  MW.clientGame(sts,n);
  saveMatch(code);
  sub(P('players'),v=>{present=v||{};seatGone(v);hostWatch()});
  sub(P('state'),s=>MW.onState(s));
  sub(P('turn'),v=>MW.onTurn(v));
  let mn=m.n||1;
  sub(P('meta'),mm=>{
    lastMeta=mm||null;
    if(!mm){hostWatch();return}
    if(mm.status==='play'&&mm.host===FB.uid&&!isHost){takeOver(mm);return}
    if(mm&&mm.status==='play'&&(mm.n||1)!==mn){mn=mm.n||1;MW.clientGame(Array.from(mm.seats||[]),net())}
  });
  showChat();
}
// Re-enter a match that is still running after the page or the app was closed.
async function resume(){
  const m=savedMatch();
  if(!m)return showMain();
  if(!await connect())return;
  try{
    const meta=await FB.get('rooms/'+m.code+'/meta');
    if(!meta||meta.status!=='play'){clearMatch();return showMain(t('resumeGone'))}
    if(meta.host===FB.uid){clearMatch();return showMain(t('resumeHost'))}
    const sts=Array.from(meta.seats||[]);
    if(!sts.some(s=>s.uid===FB.uid)){clearMatch();return showMain(t('resumeGone'))}
    code=m.code;isHost=false;started=true;
    clearAll();present={};
    MW.setLang(meta.lang==='en'?'en':'ar',true);
    const n=net();
    presence();
    MW.clientGame(sts,n);
    saveMatch(code);
    sub(P('players'),v=>{present=v||{};seatGone(v);hostWatch()});
    sub(P('state'),s=>MW.onState(s));
    sub(P('turn'),v=>MW.onTurn(v));
    sub(P('meta'),mm=>{lastMeta=mm||null;if(!mm){hostWatch();return}if(mm.status==='play'&&mm.host===FB.uid&&!isHost)takeOver(mm)});
    showChat();
  }catch(e){showMain(t('err'))}
}
function seatGone(v){
  const m=v||{};
  for(const u in m){if(m[u]&&m[u].left&&!SEENLEFT[u]){SEENLEFT[u]=1;if(MW.onLeft)MW.onLeft(clean(m[u].name||'')||'?')}}
}
const SEENLEFT={};
// ---- player card + friends (saved on this device) ----
const FK='wy_friends';
const mystats=()=>{try{const s=JSON.parse(localStorage.getItem('wy_stats')||'{}');return {g:s.games||0,w:s.wins||0,a:s.q?Math.round((s.right||0)/s.q*100):0}}catch(e){return{g:0,w:0,a:0}}};
const friendRaw=()=>{try{const v=JSON.parse(localStorage.getItem(FK)||'{}');return v&&typeof v==='object'?v:{}}catch(e){return{}}};
const friendMap=()=>{const r=friendRaw(),o={};Object.keys(r).forEach(k=>{if(r[k]&&!r[k].x)o[k]=r[k]});return o};
const friendSave=f=>{try{localStorage.setItem(FK,JSON.stringify(f))}catch(e){}try{if(window.MWAuth&&MWAuth.pushFriends)MWAuth.pushFriends()}catch(e){}};
function ctryName(c){const F=(window.FLAGS||[]).concat(window.FLAGS2||[]),ar=MW.getLang()!=='en';for(const f of F)if(f&&f.c===c)return ar?(f.ar||f.en||c):(f.en||f.ar||c);return c||''}
function seatOf(uid){
  const p=(curPlayers&&curPlayers[uid])||null;if(p)return {name:p.name,g:p.g,c:p.c,a:p.a};
  const st=(seatList||[]).find(s=>s.uid===uid);if(st)return {name:st.name,g:st.g,c:st.c,a:st.a};
  return null;
}
function profileCard(uid){
  if(!uid||!FB)return;
  const f=friendMap()[uid],r=seatOf(uid)||f||{};
  const isF=!!f,me=uid===FB.uid;
  const av=(window.MWAuth&&MWAuth.avatar)?MWAuth.avatar({a:r.a||0,g:r.g||''},132):'';
  const fl=r.c?`<img src="${MWAuth.flagUrl(r.c)}" alt="" style="width:22px;height:15px;vertical-align:-2px"> ${esc(ctryName(r.c))}`:'';
  const gd=r.g==='f'?t('profFemale'):r.g==='m'?t('profMale'):'';
  const raw=(curPlayers&&curPlayers[uid]&&curPlayers[uid].st)||(me?mystats():((f&&f.st)||null));
  const stH=raw?`<div style="margin-top:10px"><div class="bar"><span>${t('stGames')}</span><b>${raw.g||0}</b></div><div class="bar"><span>${t('stWins')}</span><b>${raw.w||0}</b></div><div class="bar"><span>${t('stAcc')}</span><b>${raw.a||0}%</b></div></div>`:`<div class="cat" style="margin-top:10px">${t('stNone')}</div>`;
  const old=document.getElementById('mwpf');if(old)old.remove();
  const d=document.createElement('div');d.id='mwpf';
  d.style.cssText='position:fixed;inset:0;z-index:95;background:#0009;display:flex;align-items:center;justify-content:center;padding:14px';
  d.innerHTML=`<div style="max-width:330px;width:100%"><div class="card" style="text-align:center;padding:16px">
    <div style="display:flex;justify-content:center">${av}</div>
    <h2 style="margin:8px 0 2px">${esc(clean(r.name||'?'))}</h2>
    <div class="cat">${gd}${gd&&fl?' · ':''}${fl}${me?' · '+t('profYouTag'):''}</div>
    ${stH}
    <div class="row" style="margin-top:14px">${me?'':`<button id="pfA" class="${isF?'sec':''}">${isF?t('profFriend'):t('profAdd')}</button>`}<button class="sec" id="pfX">${t('profClose')}</button></div>
  </div></div>`;
  document.body.appendChild(d);
  d.onclick=e=>{if(e.target===d)d.remove()};
  d.querySelector('#pfX').onclick=()=>d.remove();
  const a=d.querySelector('#pfA');
  if(a)a.onclick=()=>{
    const fm=friendRaw();
    if(fm[uid]&&!fm[uid].x){fm[uid]={x:Date.now()};a.textContent=t('profAdd');a.className='';}
    else{fm[uid]={name:clean(r.name||'?'),g:r.g||'',c:r.c||'',a:r.a||0,t:Date.now(),st:raw||null};a.textContent=t('profFriend');a.className='sec';}
    friendSave(fm);try{if(window.MW&&MW.menu&&document.getElementById('frL'))showMain()}catch(e){}
  };
}
function shareRoom(){
  const txt=t('shareText')+code+' · '+roomUrl(code);
  try{if(navigator.share){navigator.share({title:t('title'),text:txt}).catch(()=>{});return}}catch(e){}
  try{const w=window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank','noopener');if(w)return}catch(e){}
  try{navigator.clipboard.writeText(txt);const b=document.getElementById('shc');if(b)b.textContent='✓'}catch(e){}
}
function friendsHTML(){
  const fm=friendMap(),ids=Object.keys(fm).sort((a,b)=>(fm[b].t||0)-(fm[a].t||0));
  if(!ids.length)return `<div class="cat">${t('frNone')}</div>`;
  return ids.map(u=>`<button class="sec fr" data-f="${esc(u)}" style="display:flex;align-items:center;gap:8px;width:100%;margin:4px 0;text-align:start;font-weight:600">${(window.MWAuth&&MWAuth.avatar)?MWAuth.avatar({a:fm[u].a||0,g:fm[u].g||''},30):''}${esc(clean(fm[u].name||'?'))}</button>`).join('')+`<div class="cat" style="margin-top:4px">${t('frHint')}</div>`;
}
// ---- leaving a running match ----
// Offline the game just stops. Online the seat stays in the match and a bot plays it,
// so the others carry on; the host's seat works the same way and the engine moves to
// the next real player. When the last real player leaves, the room is closed.
let goneMe=false;
async function cancelDrop(p){
  try{
    if(FB&&FB.cancelDrop){await FB.cancelDrop(p);return}
    if(window.MWAuth&&MWAuth.sdk){const s=await MWAuth.sdk();await s.D.onDisconnect(s.D.ref(s.db,p)).cancel()}
  }catch(e){}
}
async function quitMatch(){
  const c=code,me=FB&&FB.uid;
  if(!c||!me||!started){return leaveRoom()}
  let meta=null,pl={};
  try{meta=await FB.get(P('meta'));pl=(await FB.get(P('players')))||{}}catch(e){}
  goneMe=true;
  try{
    const mine=Object.assign({},pl[me]||{name:clean(nm())||'?'},{left:1});
    try{await FB.set(P('players/'+me),mine)}catch(e){try{await FB.remove(P('players/'+me))}catch(e2){}}
    try{await FB.set(P('resp/'+me),{left:1})}catch(e){}
    if(meta&&meta.status==='play'){
      const others=Object.keys(pl).filter(u=>u!==me&&!pl[u].left);
      if(!others.length){try{await FB.remove('rooms/'+c)}catch(e){}}
      else if(isHost){
        const nxt=others.sort((a,b)=>((pl[a].j||0)-(pl[b].j||0)))[0];
        try{await FB.set(P('meta'),Object.assign({},meta,{host:nxt}))}
        catch(e){try{await FB.remove('rooms/'+c)}catch(e2){}}
        await cancelDrop('rooms/'+c);
      }
    }
  }catch(e){}
  clearAll();code=null;isHost=false;started=false;starting=false;seatList=null;present={};curPlayers={};hideChat();clearMatch();
}
// the host left: the next real player keeps the match going from the last state it saw
function takeOver(mm){
  if(!MW.isActive())return;
  const fin=!!(MW.isFinal&&MW.isFinal());
  isHost=true;started=true;goneMe=false;
  clearAll();
  present=curPlayers;
  const n=net();
  presence();
  if(fin)MW.showFinal();else MW.hostGame(Array.from(mm.seats||[]),n,mm.level,(MW.snap&&MW.snap())||null);
  sub(P('players'),v=>{present=v||{}});
  sub(P('meta'),m2=>{if(!m2&&code){clearAll();code=null;hideChat();if(MW.isActive()){const d=document.getElementById('ag');if(!d){alert(t('ended'));MW.leaveGame()}}}});
  showChat();
}
// ---- chat ----
function ensureChat(){
  if(chatBox)return chatBox;
  const st=document.createElement('style');
  st.textContent='#mwc{position:fixed;bottom:8px;inset-inline-start:8px;z-index:50;font-size:14px}#mwc .tg{width:auto;padding:8px 14px;border-radius:20px;margin:0}#mwc .pn{display:none;width:min(320px,92vw);background:#243759;border:1px solid #fff3;border-radius:12px;padding:8px;margin-bottom:6px}#mwc.o .pn{display:block}#mwc .ls{height:160px;overflow-y:auto;font-size:13px;margin-bottom:6px}#mwc .ls div{margin:2px 0;word-break:break-word}#mwc .ls b{color:#e0b04a}#mwc .fm{display:flex;gap:6px}#mwc .fm input{flex:1;min-width:0}#mwc .fm button{width:auto;margin:0;padding:6px 12px}#mwc .bd{background:#c0392b;border-radius:10px;padding:0 6px;font-size:12px}input{font:inherit;padding:10px;border-radius:10px;border:0;width:100%;margin:4px 0;background:#fff;color:#1b2a49}';
  document.head.appendChild(st);
  chatBox=document.createElement('div');chatBox.id='mwc';chatBox.style.display='none';
  chatBox.innerHTML='<div class="pn"><div class="ls"></div><form class="fm"><input maxlength="140" autocomplete="off"><button type="submit"></button></form></div><button class="tg"></button>';
  document.body.appendChild(chatBox);
  const tg=chatBox.querySelector('.tg');
  tg.onclick=()=>{chatOn=!chatOn;chatBox.classList.toggle('o',chatOn);if(chatOn){unread=0;lab();const l=chatBox.querySelector('.ls');l.scrollTop=l.scrollHeight}};
  chatBox.querySelector('form').onsubmit=e=>{e.preventDefault();sendChat()};
  return chatBox;
}
function lab(){chatBox.querySelector('.tg').innerHTML='💬 '+esc(t('chat'))+(unread?` <span class="bd">${unread}</span>`:'');chatBox.querySelector('form button').textContent=t('send');chatBox.querySelector('input').placeholder=t('msgPh')}
function showChat(){
  ensureChat();chatBox.style.display='';lab();let first=true,seen=0;
  sub(P('chat'),v=>{
    const keys=Object.keys(v||{}).sort(),l=chatBox.querySelector('.ls');
    l.innerHTML='';
    keys.forEach(k=>{const m=v[k];if(!m||typeof m.text!=='string')return;const d=document.createElement('div'),b=document.createElement('b');b.textContent=clean(m.name)+': ';d.appendChild(b);d.appendChild(document.createTextNode(m.text.slice(0,140)));l.appendChild(d)});
    l.scrollTop=l.scrollHeight;
    if(!first&&!chatOn&&keys.length>seen)unread+=keys.length-seen;
    seen=keys.length;first=false;lab();
  },30);
}
function hideChat(){if(chatBox){chatBox.style.display='none';chatBox.classList.remove('o');chatOn=false;unread=0;chatBox.querySelector('.ls').innerHTML=''}}
function sendChat(){
  const inp=chatBox.querySelector('input'),txt=inp.value.replace(/[\u0000-\u001f]/g,' ').trim().slice(0,140);
  if(!txt||!code||FB.now()-lastSend<2000)return;
  lastSend=FB.now();inp.value='';
  const me=curPlayers[FB.uid]||present[FB.uid];
  FB.push(P('chat'),{uid:FB.uid,name:clean((me&&me.name)||nm())||'?',text:txt,t:FB.now()}).catch(()=>{});
}
window.MWOnline={open:()=>showMain(),close:()=>{if(code)leaveRoom();else hideChat()},profile:uid=>profileCard(uid),friends:()=>friendMap(),_dbg:()=>({code,isHost,started}),_share:()=>shareRoom()};
})();
