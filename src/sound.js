// وعي v0.5 sound: everything is synthesized live with the Web Audio API. No audio files, no licences.
(function(){
'use strict';
const KEY='wy_snd';
const st={on:true,mv:.35,sv:.8,fx:1};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const lg=()=>document.documentElement.lang==='en'?'en':'ar';
const TX={
 ar:{title:'الإعدادات',music:'الموسيقى',sfx:'المؤثرات',fx:'تقليل الحركات',on:'الصوت شغال'},
 en:{title:'Settings',music:'Music',sfx:'Effects',fx:'Reduce effects',on:'Sound on'}};
const tx=k=>TX[lg()][k];
let ctx=null,out,mg,sg,an,noiseBuf,rvIn,mood='calm',playing=false,timer=null,nextT=0,step=0;
const hz=m=>440*Math.pow(2,(m-69)/12);
function gains(){if(!ctx)return;mg.gain.value=st.on?st.mv*.4:0;sg.gain.value=st.on?st.sv*.7:0}
function ensure(){
  if(ctx)return ctx;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
  ctx=new AC();
  const comp=ctx.createDynamicsCompressor();an=ctx.createAnalyser();an.fftSize=1024;
  mg=ctx.createGain();sg=ctx.createGain();
  const shelf=ctx.createBiquadFilter();shelf.type='highshelf';shelf.frequency.value=6000;shelf.gain.value=-5;
  mg.connect(shelf);sg.connect(shelf);shelf.connect(comp);comp.connect(an);an.connect(ctx.destination);
  const n=ctx.sampleRate*1,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;noiseBuf=b;
  const rl=Math.floor(ctx.sampleRate*1.4),ir=ctx.createBuffer(1,rl,ctx.sampleRate),id=ir.getChannelData(0);
  for(let i=0;i<rl;i++)id[i]=(Math.random()*2-1)*Math.pow(1-i/rl,2.4);
  rvIn=ctx.createGain();const cv=ctx.createConvolver();cv.buffer=ir;const rg=ctx.createGain();rg.gain.value=.5;rvIn.connect(cv);cv.connect(rg);rg.connect(mg);
  ctx.onstatechange=()=>{if(ctx.state!=='running')stopMusic();else if(st.on&&!playing)startMusic()};
  gains();return ctx;
}
// One fixed filter+gain chain per (waveform, filter) shape, reused by every cue and every music note,
// so an hour of play does not pile thousands of nodes onto the audio graph.
const SLOTS={};
function slot(key,t,cap,mk){
  let a=SLOTS[key];if(!a)a=SLOTS[key]=[];
  let v=null;for(const p of a)if(p.free<=t&&(!v||p.free<v.free))v=p;
  if(!v&&a.length<cap){v=mk();a.push(v)}
  if(!v){v=a[0];for(const p of a)if(p.free<v.free)v=p}
  return v;
}
function tone(f,dur,o){
  o=o||{};const t=o.t||ctx.currentTime,ty=o.type||'sine';
  if(!o.lp&&(ty==='square'||ty==='sawtooth'))o.lp=2000;
  const v=slot('t'+ty+(o.lp?'L':'P'),t,10,()=>{const fl=ctx.createBiquadFilter(),g=ctx.createGain();fl.type=o.lp?'lowpass':'allpass';g.gain.value=0;fl.connect(g);g.connect(sg);return{f:fl,g,free:0}});
  v.free=t+dur+.06;
  const osc=ctx.createOscillator();osc.type=ty;
  osc.frequency.setValueAtTime(f,t);
  if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t+dur);
  if(o.det)osc.detune.setValueAtTime(o.det,t);
  if(o.lp)v.f.frequency.setValueAtTime(o.lp,t);
  const g=v.g.gain,amp=o.v||.3,a=o.a||.012;
  g.cancelScheduledValues(t);g.setValueAtTime(.0001,t);g.linearRampToValueAtTime(amp,t+a);g.exponentialRampToValueAtTime(.0001,t+dur);
  osc.connect(v.f);osc.start(t);osc.stop(t+dur+.05);
}
function noise(dur,o){
  o=o||{};const t=o.t||ctx.currentTime,ty=o.type||'bandpass';
  const v=slot('n'+ty,t,8,()=>{const fl=ctx.createBiquadFilter(),g=ctx.createGain();fl.type=ty;g.gain.value=0;fl.connect(g);g.connect(sg);return{f:fl,g,free:0}});
  v.free=t+dur+.06;
  const s=ctx.createBufferSource();s.buffer=noiseBuf;
  if(o.q)v.f.Q.value=o.q;
  v.f.frequency.setValueAtTime(o.f1||800,t);
  if(o.f2)v.f.frequency.exponentialRampToValueAtTime(o.f2,t+dur);
  const g=v.g.gain;
  g.cancelScheduledValues(t);g.setValueAtTime(.0001,t);g.linearRampToValueAtTime(o.v||.3,t+(o.a||.01));g.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(v.f);s.start(t);s.stop(t+dur+.05);
}
const FX={
 click(){tone(520,.07,{type:'triangle',v:.22,to:360})},
 sel(){tone(660,.09,{type:'sine',v:.28});tone(990,.12,{type:'sine',v:.18,t:ctx.currentTime+.05})},
 place(){tone(110,.35,{type:'sine',v:.5,to:55});noise(.2,{type:'lowpass',f1:600,f2:100,v:.3});[0,.12].forEach((d,i)=>tone(hz(60+i*7),.3,{type:'triangle',v:.2,t:ctx.currentTime+.1+d}))},
 claim(){[72,76,79].forEach((m,i)=>tone(hz(m),.25,{type:'triangle',v:.24,t:ctx.currentTime+i*.07}))},
 atk(){noise(.4,{type:'bandpass',f1:300,f2:1200,q:1.6,v:.22,a:.2});tone(180,.4,{type:'triangle',v:.1,to:420,lp:1100})},
 hit(){noise(.25,{type:'lowpass',f1:1100,f2:150,v:.5});tone(90,.25,{type:'sine',v:.5,to:45})},
 cap(){noise(.3,{type:'lowpass',f1:1100,f2:150,v:.45});tone(90,.3,{type:'sine',v:.5,to:45});[67,71,74,79].forEach((m,i)=>tone(hz(m),.3,{type:'triangle',v:.22,t:ctx.currentTime+.18+i*.08}))},
 right(){tone(hz(76),.15,{type:'triangle',v:.3});tone(hz(83),.3,{type:'triangle',v:.3,t:ctx.currentTime+.12})},
 wrong(){tone(220,.35,{type:'triangle',v:.2,to:110,lp:800})},
 tick(){tone(1200,.045,{type:'triangle',v:.085,lp:2200})},
 ping(){tone(hz(84),.2,{type:'sine',v:.3});tone(hz(88),.3,{type:'sine',v:.25,t:ctx.currentTime+.12})},
 win(){[60,64,67,72,67,72,76,79].forEach((m,i)=>{tone(hz(m),.35,{type:'triangle',v:.28,t:ctx.currentTime+i*.13});tone(hz(m-12),.35,{type:'sine',v:.2,t:ctx.currentTime+i*.13})})},
 lose(){[67,64,60,55].forEach((m,i)=>tone(hz(m),.5,{type:'triangle',v:.25,t:ctx.currentTime+i*.22,lp:1200}))},
 horn(){[45,45,52].forEach((m,i)=>tone(hz(m),1.1,{type:'triangle',v:.16,a:.12,lp:900,t:ctx.currentTime+i*.02}));tone(hz(33),1.2,{type:'sine',v:.3,a:.1,to:30});noise(.5,{type:'lowpass',f1:900,f2:200,v:.12,a:.15})}
};
let lastCue='',lastCueAt=0;
function sfx(n){
  try{
    const at=Date.now();if(n===lastCue&&at-lastCueAt<60)return;lastCue=n;lastCueAt=at;
    if(st.on&&navigator.vibrate&&st.fx&&(n==='click'||n==='cap'||n==='hit'))navigator.vibrate(n==='click'?8:30);
    if(!st.on||!ctx||ctx.state!=='running')return;
    const f=FX[n];if(f)f();
  }catch(e){}
}
// ---- generative music: cinematic strategy (D minor). Synthesized live, no audio files ----
const BPM={calm:76,war:98,final:118};
const CH=[[50,53,57,62],[46,50,53,58],[53,57,60,65],[48,52,55,60]],ROOT=[26,22,29,24];
const MEL=[[[69,0,2],[65,2,1],[67,3,1]],[[65,0,2],[62,2,1],[60,3,1]],[[69,0,1],[72,1,2],[70,3,1]],[[67,0,2],[64,2,2]]];
function mtone(f,t,dur,o){
  o=o||{};const ty=o.type||'sine';
  const v=slot('m'+ty+(o.lp?'L':'P'),t,24,()=>{const fl=ctx.createBiquadFilter(),g=ctx.createGain(),q=ctx.createGain();fl.type=o.lp?'lowpass':'allpass';g.gain.value=0;q.gain.value=0;fl.connect(g);g.connect(mg);g.connect(q);q.connect(rvIn);return{f:fl,g,q,free:0}});
  v.free=t+dur+.06;
  const os=ctx.createOscillator(),g=v.g;os.type=ty;os.frequency.setValueAtTime(f,t);
  if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+dur);
  if(o.det)os.detune.setValueAtTime(o.det,t);
  if(o.lp){v.f.frequency.cancelScheduledValues(t);v.f.frequency.setValueAtTime(o.lp,t);if(o.lpTo)v.f.frequency.linearRampToValueAtTime(o.lpTo,t+dur);v.f.Q.value=.7}
  const a=o.a||.005,amp=o.v||.1,r=Math.min(o.r||.08,dur*.9);
  g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+a);g.gain.setValueAtTime(amp,t+Math.max(a,dur-r));g.gain.linearRampToValueAtTime(0,t+dur);
  v.q.gain.cancelScheduledValues(t);v.q.gain.setValueAtTime(o.rev||0,t);
  if(o.vib){const l=ctx.createOscillator(),lgn=ctx.createGain();l.frequency.value=o.vib;lgn.gain.value=f*.012;l.connect(lgn);lgn.connect(os.frequency);l.start(t);l.stop(t+dur+.1)}
  os.connect(v.f);os.start(t);os.stop(t+dur+.05);
}
function mnoise(t,dur,o){
  o=o||{};const ty=o.type||'highpass';
  const v=slot('q'+ty,t,8,()=>{const fl=ctx.createBiquadFilter(),g=ctx.createGain(),q=ctx.createGain();fl.type=ty;g.gain.value=0;q.gain.value=0;fl.connect(g);g.connect(mg);g.connect(q);q.connect(rvIn);return{f:fl,g,q,free:0}});
  v.free=t+dur+.06;
  const s=ctx.createBufferSource(),f=v.f,g=v.g,amp=o.v||.1;
  s.buffer=noiseBuf;s.loop=true;
  f.frequency.cancelScheduledValues(t);f.frequency.setValueAtTime(o.f||6000,t);if(o.fTo)f.frequency.exponentialRampToValueAtTime(o.fTo,t+dur);f.Q.value=o.q||.7;
  g.gain.cancelScheduledValues(t);
  if(o.rise){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+dur*.95);g.gain.linearRampToValueAtTime(0,t+dur)}else{g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}
  v.q.gain.cancelScheduledValues(t);v.q.gain.setValueAtTime(o.rev||0,t);
  s.connect(f);s.start(t,Math.random()*.8);s.stop(t+dur+.05);
}
function drum(t,v,dur,rev){mtone(95,t,dur||.9,{type:'sine',v:v,to:36,a:.003,r:.3,rev:rev==null?.55:rev});mnoise(t,(dur||.9)*.55,{type:'lowpass',f:600,fTo:90,v:v*.45,rev:rev==null?.6:rev})}
function doStep(t,s){
  const bar=Math.floor(s/16),sb=s%16,bi=bar%4,ch=CH[bi],b=60/BPM[mood],s16=b/4,bl=b*4;
  if(sb===0){
    const lpA=mood==='calm'?340:mood==='war'?460:600,lpB=mood==='calm'?1000:mood==='war'?1300:1700;
    ch.forEach(m=>{[-12,12].forEach(d=>mtone(hz(m),t,bl+.4,{type:'sawtooth',v:.026,a:mood==='final'?.5:1.2,r:1,lp:lpA,lpTo:lpB,det:d,rev:.7}))});
    mtone(hz(ROOT[bi]),t,bl,{type:'sine',v:.24,a:.25,r:.6});mtone(hz(ROOT[bi]+12),t,bl,{type:'triangle',v:.05,a:.5,r:.6});
    drum(t,mood==='calm'?.46:.6);
  }
  if(sb===8)drum(t,mood==='calm'?(bar%2===1?.34:0):.5);
  // slow cello-like lead (menu): phrase per bar after the first
  if(mood==='calm'&&bar>=1&&sb%4===0){const q=sb/4;MEL[bi].forEach(([n,qq,l])=>{if(qq===q)mtone(hz(n),t,l*b+.3,{type:'sawtooth',v:.042,a:.25,r:.4,lp:1600,vib:5.2,rev:.7})})}
  if(mood!=='calm'){
    // low ostinato and rolling toms
    if(sb%2===0)mtone(hz(ROOT[bi]+12),t,s16*1.8,{type:'sawtooth',v:mood==='final'?.075:.06,a:.012,r:.05,lp:mood==='final'?700:520});
    if(mood==='final'&&sb%4===2)mtone(hz(ch[3]),t,s16*1.6,{type:'sawtooth',v:.03,lp:1600,a:.012,r:.05,rev:.4});
    if(sb>=12&&sb%2===0&&(bar%2===1||mood==='final'))drum(t,.2+.03*(sb-12),.35,.3);
    if(mood==='final'&&sb%4===0&&sb>0)drum(t,.3,.4,.3);
    if(sb===0&&mood==='war'&&bi===0)mtone(hz(69),t,b*.9,{type:'sawtooth',v:.04,a:.01,r:.3,lp:3000,rev:.7});
    if(sb%4===2)mnoise(t,.05,{type:'highpass',f:5200,v:mood==='final'?.028:.016});
  }
  // riser into the next round of chords
  if(bi===3&&sb===8)mnoise(t,b*2,{type:'bandpass',f:500,fTo:3000,q:1.3,v:mood==='calm'?.1:.14,rise:true,rev:.4});
  if(bi===0&&sb===0&&bar>0)mtone(hz(69),t,b*.9,{type:'sawtooth',v:.04,a:.01,r:.3,lp:3000,rev:.7});
}
function sched(){
  if(!ctx||!playing||ctx.state!=='running')return;
  const s16=60/BPM[mood]/4;
  if(nextT<ctx.currentTime)nextT=ctx.currentTime+.05;
  while(nextT<ctx.currentTime+.9){doStep(nextT,step);nextT+=s16;step++}
}
function startMusic(){if(!ctx||playing)return;playing=true;nextT=ctx.currentTime+.1;timer=setInterval(sched,250)}
function stopMusic(){playing=false;if(timer){clearInterval(timer);timer=null}}
function apply(){
  gains();
  if(st.on){const c=ensure();if(c){if(c.state!=='running')c.resume();startMusic()}}else stopMusic();
  document.body.classList.toggle('nofx',!st.fx);
  const b=document.getElementById('mwsnd');if(b)b.textContent='⚙️';
  const m=document.getElementById('mwmute');if(m)m.textContent=st.on?'🔊':'🔇';
}
// ---- UI ----
const css=`#mwsnd{position:fixed;bottom:8px;inset-inline-end:8px;z-index:60;width:auto;margin:0;padding:8px 12px;border-radius:20px;font-size:16px}
#mwmute{position:fixed;bottom:8px;inset-inline-end:60px;z-index:60;width:auto;margin:0;padding:8px 12px;border-radius:20px;font-size:16px}
#mwsp{position:fixed;bottom:52px;inset-inline-end:8px;z-index:60;width:min(280px,92vw);background:var(--panel,#243759);border:1px solid var(--line,#fff3);border-radius:12px;padding:10px;display:none;font-size:14px;box-shadow:0 8px 24px #0008}
#mwsp.o{display:block}#mwsp label{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0}#mwsp input[type=range]{flex:1;width:auto;margin:0;padding:0}
`;
function build(){
  const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
  const m=document.createElement('button');m.id='mwmute';m.className='sec';m.setAttribute('aria-label','mute');document.body.appendChild(m);
  m.onclick=()=>{st.on=!st.on;save();apply();if(st.on)sfx('click')};
  const b=document.createElement('button');b.id='mwsnd';b.className='sec';b.setAttribute('aria-label','settings');document.body.appendChild(b);
  const p=document.createElement('div');p.id='mwsp';document.body.appendChild(p);
  b.onclick=()=>{
    p.classList.toggle('o');
    if(p.classList.contains('o'))panel();
  };
  apply();
}
function panel(){
  const p=document.getElementById('mwsp');
  const T=window.MWTheme||null,u=(T&&T.ui)?T.ui():{},th=(T&&T.get)?T.get():'night';
  const on=k=>th===k?' on':'';
  const M=window.MW,lg=(M&&M.getLang&&(document.getElementById('go')||document.getElementById('aug')))?M.getLang():null;
  const lgRow=lg?`<div class="row" style="margin:6px 0"><button class="${lg==='ar'?'on':'sec'}" data-lg="ar" aria-pressed="${lg==='ar'}">عربي</button><button class="${lg==='en'?'on':'sec'}" data-lg="en" aria-pressed="${lg==='en'}">English</button></div>`:'';
  p.innerHTML=`<b>${tx('title')}</b>${lgRow}<label><span>${tx('on')}</span><input type="checkbox" id="mwon" ${st.on?'checked':''}></label><label><span>${tx('music')}</span><input type="range" id="mwmv" min="0" max="100" value="${Math.round(st.mv*100)}"></label><label><span>${tx('sfx')}</span><input type="range" id="mwsv" min="0" max="100" value="${Math.round(st.sv*100)}"></label><label><span>${tx('fx')}</span><input type="checkbox" id="mwfx" ${st.fx?'':'checked'}></label>
  <div style="border-top:1px solid var(--line,#fff3);margin:8px 0"></div><b>${u.title||'Theme'}</b>
  <div class="row" style="margin:6px 0"><button class="${th==='night'?'on':'sec'}" data-th="night">${u.night||'Night'}</button><button class="${th==='sand'?'on':'sec'}" data-th="sand">${u.sand||'Sand'}</button><button class="${th==='green'?'on':'sec'}" data-th="green">${u.green||'Green'}</button></div>
  <label><span>${u.cb||'Colour-blind map'}</span><input type="checkbox" id="mwcb" ${(T&&T.cb&&T.cb())?'checked':''}></label>`;
  p.querySelectorAll('[data-lg]').forEach(b=>b.onclick=()=>{if(b.dataset.lg===lg)return;M.setLang(b.dataset.lg);if(document.getElementById('go'))M.menu();else if(window.MWAuth&&MWAuth.entry)MWAuth.entry();panel()});
  document.getElementById('mwon').onchange=e=>{st.on=e.target.checked;save();apply();};
  document.getElementById('mwmv').oninput=e=>{st.mv=e.target.value/100;save();gains()};
  document.getElementById('mwsv').oninput=e=>{st.sv=e.target.value/100;save();gains()};
  document.getElementById('mwsv').onchange=()=>sfx('click');
  document.getElementById('mwfx').onchange=e=>{st.fx=e.target.checked?0:1;save();apply()};
  if(T){
    p.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{T.set(b.dataset.th);panel()});
    const cb=document.getElementById('mwcb');if(cb)cb.onchange=e=>T.setCb(e.target.checked);
  }
}
// first tap anywhere unlocks audio for users who already chose sound on
document.addEventListener('pointerdown',e=>{
  if(st.on){const c=ensure();if(c&&c.state!=='running')c.resume();if(c)startMusic()}
  const b=e.target&&e.target.closest&&e.target.closest('button');
  if(b&&b.id!=='mwsnd')sfx('click');
},true);
function wake(){if(!ctx||!st.on)return;if(ctx.state!=='running')ctx.resume();startMusic()}
document.addEventListener('visibilitychange',()=>{
  if(!ctx)return;
  if(document.hidden){stopMusic();if(ctx.state==='running')ctx.suspend()}
  else wake();
});
window.addEventListener('focus',wake);
window.addEventListener('pageshow',wake);
document.addEventListener('resume',wake);
try{if(window.Capacitor&&window.Capacitor.App)window.Capacitor.App.addListener('appStateChange',s=>{if(s&&s.isActive)wake()})}catch(e){}
window.MWSound={sfx,mood:m=>{if(m==='war'||m==='calm'||m==='final')mood=m},isOn:()=>!!st.on,fx:()=>!!st.fx,_an:()=>an,_ctx:()=>ctx,_st:st};
if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
})();
