(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Name letters */
  const nameEl=document.getElementById('name');
  const t=nameEl.textContent; nameEl.textContent='';
  [...t].forEach((c,i)=>{const s=document.createElement('span');s.textContent=c;s.setAttribute('aria-hidden','true');s.style.animationDelay=(.1+i*.07)+'s';nameEl.appendChild(s)});

  /* Skyline layers */
  let seed=11; const r=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
  function skyline(fill,minH,maxH,win,spires){
    const W=1600,H=380;let x=0,b='',w2='';
    while(x<W){
      const w=46+r()*110,h=minH+r()*(maxH-minH),y=H-h;
      b+=`<rect x="${x|0}" y="${y|0}" width="${(w+1)|0}" height="${h|0}"/>`;
      if(spires&&r()>.65)b+=`<rect x="${(x+w/2-2)|0}" y="${(y-34)|0}" width="4" height="34"/>`;
      if(r()>.75)b+=`<polygon points="${x|0},${y|0} ${(x+w/2)|0},${(y-22)|0} ${(x+w)|0},${y|0}"/>`;
      if(win)for(let wy=y+16;wy<H-18;wy+=24)for(let wx=x+9;wx<x+w-12;wx+=18)if(r()>.74)w2+=`<rect x="${wx|0}" y="${wy|0}" width="8" height="11"/>`;
      x+=w;
    }
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><g fill="${fill}">${b}</g>${win?`<g fill="${win}">${w2}</g>`:''}</svg>`;
  }
  const L=[...document.querySelectorAll('.city .layer')];
  L[0].innerHTML=skyline('#a07597',160,330,null,true);
  L[1].innerHTML=skyline('#5e3f72',110,250,'rgba(255,214,140,.55)',true);
  L[2].innerHTML=skyline('#1b1236',50,150,'rgba(41,224,232,.65)',false);

  /* Parallax */
  let mx=0,my=0;
  const apply=()=>L.forEach(l=>{const d=+l.dataset.depth;l.style.transform=`translate3d(${-mx*d*40}px,${-my*d*12 + scrollY*d*.15}px,0)`});
  if(!reduce){
    addEventListener('mousemove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;requestAnimationFrame(apply)});
    addEventListener('scroll',()=>requestAnimationFrame(apply),{passive:true});
  }


  /* ---------- Guardian swing-in ---------- */
  let swung=false;
  const whos=[...document.querySelectorAll('.who.pending')];
  function revealGuardian(bounce){
    whos.forEach(w=>{w.classList.remove('pending');if(bounce){w.classList.remove('landed');void w.offsetWidth;w.classList.add('landed')}});
    setTimeout(dropDrone,bounce?250:600);
  }
  function swingIn(){
    const tgt=[document.querySelector('.perch .who svg:last-child'),document.querySelector('.mtop .who svg')]
      .find(el=>el&&el.getBoundingClientRect().width>0);
    if(!tgt){revealGuardian(false);return}
    const r=tgt.getBoundingClientRect();
    const box=document.getElementById('swing'),sw=document.getElementById('swinger'),line=document.getElementById('cable');
    const w=r.width,h=r.height;sw.style.width=w+'px';sw.style.height=h+'px';
    const P={x:r.left+w/2,y:r.top+h*.06};
    const A={x:innerWidth*.42,y:-innerHeight*.3};
    const L=Math.hypot(P.x-A.x,P.y-A.y);
    const tf=Math.atan2(P.x-A.x,P.y-A.y), ts=-1.15;
    box.hidden=false;
    const dur=1700,t0=performance.now();
    function frame(now){
      const t=Math.min((now-t0)/dur,1);
      const th=tf+(ts-tf)*Math.exp(-3.6*t)*Math.cos(2.5*Math.PI*t);
      const x=A.x+L*Math.sin(th),y=A.y+L*Math.cos(th);
      sw.style.transform=`translate(${x-w/2}px,${y-h*.06}px) rotate(${-th*28}deg)`;
      line.setAttribute('x1',A.x);line.setAttribute('y1',A.y);line.setAttribute('x2',x);line.setAttribute('y2',y);
      if(t<1){requestAnimationFrame(frame);return}
      // land: show the real guardian, retract the cable
      sw.style.visibility='hidden';revealGuardian(true);
      const r0=performance.now();
      (function retract(n){
        const k=Math.min((n-r0)/380,1),e=k*k;
        line.setAttribute('x2',x+(A.x-x)*e);line.setAttribute('y2',y+(A.y-y)*e);
        if(k<1)requestAnimationFrame(retract);else{box.hidden=true;sw.style.visibility=''}
      })(r0);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Drone ---------- */
  const drone=document.getElementById('drone');
  function dropDrone(){drone.classList.add('down')}
  function setWire(){const base=innerWidth<768?70:110;drone.style.setProperty('--wire',(base+Math.min(scrollY*.35,140))+'px')}
  setWire();addEventListener('scroll',setWire,{passive:true});
  let zipT=0;
  function zip(){if(drone.classList.contains('zip'))return;drone.classList.add('zip');clearTimeout(zipT);zipT=setTimeout(()=>drone.classList.remove('zip'),1400)}
  drone.querySelector('.bot').addEventListener('mouseenter',zip);
  drone.querySelector('.bot').addEventListener('click',zip);

  /* Router */
  const views=[...document.querySelectorAll('.view')];
  const titles={home:'Home',about:'About',projects:'Projects',experience:'Experience',lost:'Not found',vault:'Vault'};
  let current='home';
  function route(target){
    let v=target||(location.hash||'#home').slice(1)||'home';
    if(!['home','about','projects','experience','vault'].includes(v))v='lost';
    current=v;
    if(!swung){swung=true;if(v==='home'&&!reduce)setTimeout(swingIn,350);else revealGuardian(false)}
    views.forEach(s=>s.classList.toggle('active',s.dataset.view===v));
    document.body.classList.toggle('inner',v!=='home');
    document.querySelectorAll('.sticker,.tabbar a').forEach(a=>{
      if(a.getAttribute('href')==='#'+v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    const bare=v==='lost'||v==='vault';
    document.querySelector('.topbar').style.display=bare?'none':'';
    document.querySelector('.mob').style.display=bare?'none':'';
    document.querySelector('.fab').style.display=bare?'none':'';
    document.title=titles[v]+' | Saravanan Kumar';
    scrollTo(0,0);
  }
  addEventListener('hashchange',()=>route());
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');if(!a)return;
    e.preventDefault();
    const h=a.getAttribute('href');
    try{history.pushState(null,'',h)}catch(_){}
    route(h.slice(1));
  });
  addEventListener('popstate',()=>route());
  addEventListener('keydown',e=>{if(e.key==='Escape'&&current!=='home'){try{history.pushState(null,'','#home')}catch(_){}route('home')}});
  route();

  /* ---------- Music engine: original tracks synthesised live (no audio files) ---------- */
  const TRACKS=[
    {name:'Night Shift',tag:['Favourite','fav'],bpm:90,lead:'square',lg:.035,cut:2200,
     ch:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],bs:[45,41,36,43],
     mel:[76,0,74,72,0,69,0,72,72,0,69,0,65,0,67,69,67,0,64,0,67,0,72,0,74,0,71,0,67,0,0,0]},
    {name:'Firewall Drift',tag:['Most played','hot'],bpm:76,lead:'triangle',lg:.06,cut:2600,
     ch:[[50,53,57],[46,50,53],[53,57,60],[48,52,55]],bs:[38,34,41,36],
     mel:[74,0,72,0,69,0,0,72,70,0,69,0,65,0,0,0,69,0,72,0,77,0,76,0,72,0,0,69,67,0,0,0]},
    {name:'Packet Rain',bpm:100,lead:'sine',lg:.07,cut:3000,
     ch:[[52,55,59],[48,52,55],[55,59,62],[50,54,57]],bs:[40,36,43,38],
     mel:[64,67,71,67,64,67,71,74,64,67,72,67,64,67,72,76,62,67,71,67,62,67,71,74,62,66,69,66,62,66,69,74]},
    {name:'Zero Day Sunset',bpm:84,lead:'triangle',lg:.06,cut:2400,
     ch:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],bs:[41,40,38,36],
     mel:[72,0,0,71,69,0,67,0,67,0,0,69,71,0,72,0,69,0,0,67,65,0,64,0,64,0,62,0,60,0,0,0]},
    {name:'Root Access',bpm:110,lead:'sawtooth',lg:.022,cut:1800,
     ch:[[48,51,55],[44,48,51],[51,55,58],[46,50,53]],bs:[36,32,39,34],
     mel:[72,0,75,0,79,0,75,0,72,0,75,0,80,0,79,0,75,0,79,0,82,0,79,0,77,0,74,0,70,0,0,0]}
  ];
  const LOOPS=4, STEPS=32*LOOPS;
  const eighth=t=>60/t.bpm/2, total=t=>STEPS*eighth(t);
  let actx=null,master=null,analyser=null,bus=null,noiseBuf=null,timer=null;
  let cur=0,playing=false,step=0,nextT=0,startT=0,pausedStep=0,vol=.6,muted=false;
  const hz=n=>440*Math.pow(2,(n-69)/12);
  const fmt=x=>`${Math.floor(x/60)}:${String(Math.floor(x%60)).padStart(2,'0')}`;

  function initAudio(){
    if(actx)return true;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    actx=new AC();master=actx.createGain();analyser=actx.createAnalyser();analyser.fftSize=64;
    master.connect(analyser);analyser.connect(actx.destination);applyVol();
    noiseBuf=actx.createBuffer(1,actx.sampleRate*.1,actx.sampleRate);
    const d=noiseBuf.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1;
    return true;
  }
  function applyVol(){if(master)master.gain.setTargetAtTime(muted?0:vol*vol*1.4,actx.currentTime,.03)}
  function newBus(){if(bus){const old=bus;old.gain.setTargetAtTime(0,actx.currentTime,.02);setTimeout(()=>old.disconnect(),300)}
    bus=actx.createGain();bus.connect(master)}
  function tone(f,t,dur,type,g,cut){
    const o=actx.createOscillator(),gn=actx.createGain(),fl=actx.createBiquadFilter();
    o.type=type;o.frequency.value=f;fl.type='lowpass';fl.frequency.value=cut;
    gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(g,t+.02);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(fl);fl.connect(gn);gn.connect(bus);o.start(t);o.stop(t+dur+.05);
  }
  function hat(t,g){const sn=actx.createBufferSource();sn.buffer=noiseBuf;const f=actx.createBiquadFilter();f.type='highpass';f.frequency.value=7000;
    const gn=actx.createGain();gn.gain.setValueAtTime(g,t);gn.gain.exponentialRampToValueAtTime(.0001,t+.05);sn.connect(f);f.connect(gn);gn.connect(bus);sn.start(t);sn.stop(t+.06)}
  function kick(t){const o=actx.createOscillator(),g=actx.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(40,t+.15);
    g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.3)}
  function schedule(){
    const T=TRACKS[cur],e8=eighth(T);
    while(nextT<actx.currentTime+.15){
      if(step>=STEPS){play((cur+1)%TRACKS.length,0);return}
      const e=step%32,bar=Math.floor(e/8),intro=step<32;
      if(e%8===0){T.ch[bar].forEach(n=>tone(hz(n),nextT,e8*8,'triangle',.06,1400));tone(hz(T.bs[bar]),nextT,e8*7,'sine',.22,400)}
      if(!intro||step>=16){if(e%4===0)kick(nextT);hat(nextT,e%2?.03:.05)}
      if(!intro&&T.mel[e])tone(hz(T.mel[e]),nextT,e8*1.8,T.lead,T.lg,T.cut);
      nextT+=e8;step++;
    }
  }
  function play(i,from){
    if(!initAudio())return;
    clearInterval(timer);actx.resume();newBus();
    cur=i;step=from||0;nextT=actx.currentTime+.06;startT=nextT-step*eighth(TRACKS[cur]);
    playing=true;schedule();timer=setInterval(schedule,40);ui();
  }
  function pause(){
    if(!playing)return;clearInterval(timer);pausedStep=step;playing=false;
    if(bus)bus.gain.setTargetAtTime(0,actx.currentTime,.03);ui();
  }
  function toggle(){if(swallow)return;playing?pause():play(cur,pausedStep)}
  function elapsed(){const T=TRACKS[cur];return playing?Math.max(0,actx.currentTime-startT):pausedStep*eighth(T)}
  function seek(frac){const st=Math.max(0,Math.min(STEPS-1,Math.floor(frac*STEPS)));if(playing)play(cur,st);else{pausedStep=st;ui()}}
  function pick(i){pausedStep=0;play(i,0)}

  /* ---------- Player UI ---------- */
  const $=id=>document.getElementById(id);
  const pm=$('pm'),pmScreen=$('pmScreen');
  const PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"/></svg>';
  const PAUSE='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  const pl=$('pl');
  TRACKS.forEach((t,k)=>{
    const li=document.createElement('li');
    li.innerHTML=`<button type="button"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 18V5l10-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/></svg><span class="nm">${t.name}</span>${t.tag?`<span class="tag ${t.tag[1]}">${t.tag[0]}</span>`:''}<span class="len">${fmt(total(t))}</span></button>`;
    li.firstChild.addEventListener('click',()=>{cur===k&&playing?pause():(cur===k?play(k,pausedStep):pick(k))});
    pl.appendChild(li);
  });
  const viz=$('viz');for(let k=0;k<18;k++)viz.appendChild(document.createElement('i'));
  const bars=[...viz.children];

  function ui(){
    const T=TRACKS[cur];
    document.querySelectorAll('.track').forEach(el=>el.textContent=T.name);
    document.querySelectorAll('.dur').forEach(el=>el.textContent=fmt(total(T)));
    $('npTitle').textContent=T.name;$('npDur').textContent=fmt(total(T));
    document.querySelector('.lk-track').textContent=T.name;
    document.querySelector('.lk-state').textContent=playing?'Music · Now playing':'Music · Paused';
    $('npPlay').innerHTML=playing?PAUSE:PLAY;$('npPlay').setAttribute('aria-label',playing?'Pause':'Play');
    document.querySelectorAll('.playbtn').forEach(b=>{b.innerHTML=playing?PAUSE.replace('<svg','<svg class="u-pbico"'):PLAY.replace('<svg','<svg class="u-pbico"');b.setAttribute('aria-label',playing?'Pause music':'Play music')});
    document.querySelectorAll('.fab').forEach(f=>f.classList.toggle('on',playing));
    [...pl.querySelectorAll('button')].forEach((b,k)=>{b.classList.toggle('now',k===cur);b.setAttribute('aria-current',k===cur?'true':'false')});
    pmScreen.classList.toggle('playing',playing);
    progress();
  }
  function progress(){
    const T=TRACKS[cur],el=Math.min(elapsed(),total(T)),f=el/total(T)*100;
    $('npFill').style.width=f+'%';$('npCur').textContent=fmt(el);$('npBar').setAttribute('aria-valuenow',Math.round(f));
    document.querySelectorAll('.prog').forEach(p=>p.style.width=f+'%');
    document.querySelectorAll('.times .cur').forEach(c=>c.textContent=fmt(el));
  }
  const vdata=new Uint8Array(32);
  (function loop(){
    if(actx)progress();
    if(!pm.hidden){
      if(analyser&&playing){analyser.getByteFrequencyData(vdata);bars.forEach((b,k)=>b.style.height=(3+vdata[k+1]/255*25)+'px')}
      else bars.forEach(b=>b.style.height='3px');
    }
    requestAnimationFrame(loop);
  })();

  /* controls */
  $('npPlay').addEventListener('click',toggle);
  $('npPrev').addEventListener('click',()=>{elapsed()>3?(playing?play(cur,0):(pausedStep=0,ui())):pick((cur+TRACKS.length-1)%TRACKS.length)});
  $('npNext').addEventListener('click',()=>pick((cur+1)%TRACKS.length));
  const barEl=$('npBar');
  function seekFrom(e){const r=barEl.getBoundingClientRect();seek((e.clientX-r.left)/r.width)}
  barEl.addEventListener('pointerdown',e=>{seekFrom(e);barEl.setPointerCapture(e.pointerId)});
  barEl.addEventListener('keydown',e=>{const f=elapsed()/total(TRACKS[cur]);if(e.key==='ArrowRight'){seek(f+.05);e.preventDefault()}if(e.key==='ArrowLeft'){seek(f-.05);e.preventDefault()}});
  const volEl=$('vol'),muteEl=$('mute');
  volEl.addEventListener('input',()=>{vol=volEl.value/100;muted=vol===0;$('volOut').textContent=volEl.value+'%';muteEl.classList.toggle('off',muted);applyVol()});
  muteEl.addEventListener('click',()=>{muted=!muted;if(!muted&&vol===0){vol=.4;volEl.value=40;$('volOut').textContent='40%'}muteEl.classList.toggle('off',muted);muteEl.setAttribute('aria-label',muted?'Unmute':'Mute');applyVol()});

  /* pages inside the phone */
  function showPage(name){
    pm.querySelectorAll('.pm-page').forEach(p=>p.classList.toggle('on',p.dataset.page===name));
    pm.querySelectorAll('.dk[data-goto]').forEach(d=>d.classList.toggle('on',d.dataset.goto===name));
  }
  pm.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.goto)));

  /* clock */
  function clock(){const d=new Date();const t=d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',hour12:false});
    pm.querySelectorAll('.pm-clock').forEach(c=>c.textContent=t);
    $('pmDate').textContent=d.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'})}
  clock();setInterval(clock,15000);

  /* open / close */
  let opener=null;
  function openPlayer(page){
    opener=document.activeElement;pm.hidden=false;document.body.style.overflow='hidden';
    showPage(page||'music');ui();clock();
    setTimeout(()=>pm.querySelector('.pm-close').focus(),50);
  }
  function closePlayer(){pm.hidden=true;document.body.style.overflow='';if(opener&&opener.focus)opener.focus()}
  pm.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click',closePlayer));
  document.addEventListener('keydown',e=>{
    if(pm.hidden)return;
    if(e.key==='Escape'){e.stopPropagation();closePlayer()}
    if(e.key==='Tab'){ // keep focus inside the phone
      const f=[...pm.querySelectorAll('button,a,input,[tabindex="0"]')].filter(x=>x.offsetParent);
      if(!f.length)return;const a=f[0],z=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){z.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===z){a.focus();e.preventDefault()}
    }
  },true);

  const mini=$('miniPhone');
  mini.addEventListener('click',()=>openPlayer('music'));
  mini.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openPlayer('music')}});
  document.querySelectorAll('.playbtn').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();toggle()}));
  document.querySelectorAll('.fab').forEach(b=>b.addEventListener('click',()=>openPlayer('music')));

  /* ---------- Autoplay on open ----------
     Browsers only allow sound after the visitor interacts with the page,
     so we try right away and otherwise start on the very first tap, click or key press. */
  let swallow=false;
  const hint=$('soundHint');
  function unlocked(){return actx&&actx.state==='running'}
  function tryAutoplay(){
    play(cur,0);
    setTimeout(()=>{if(!unlocked()){hint.hidden=false;arm()}},300);
  }
  function arm(){
    const go=e=>{
      ['pointerdown','keydown','touchend'].forEach(t=>removeEventListener(t,go,true));
      hint.hidden=true;
      if(e.target.closest&&e.target.closest('.playbtn,#npPlay'))swallow=true; // don't let that same tap pause it again
      setTimeout(()=>swallow=false,400);
      actx.resume().then(()=>play(cur,0));
    };
    ['pointerdown','keydown','touchend'].forEach(t=>addEventListener(t,go,true));
  }
  hint.addEventListener('click',()=>hint.hidden=true);
  tryAutoplay();
  ui();
})();

/* Hidden CTF: the vault only stores the flag's SHA-256 hash, never the flag itself */
(function(){
  console.log('%cGuardian online.','color:#29e0e8;font:700 14px monospace','\nCurious? Every recon starts with view-source.');
  const form=document.getElementById('vaultForm');if(!form)return;
  const HASH='f6a1f0161496d92e9272f150a964fede30f52eaae4c4b839b4f8129cdbcdfcfa';
  const msg=document.getElementById('vaultMsg'),win=document.getElementById('vaultWin'),input=document.getElementById('vaultFlag');
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!(window.crypto&&crypto.subtle)){msg.textContent='The vault needs a secure (HTTPS) connection.';return}
    const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input.value.trim()));
    const hex=[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
    if(hex===HASH){msg.className='ok';msg.textContent='ACCESS GRANTED. Nice work, agent.';form.hidden=true;win.hidden=false}
    else{msg.className='bad';msg.textContent='ACCESS DENIED. That is not the flag. This attempt has been logged. Probably.';input.select()}
  });
})();
