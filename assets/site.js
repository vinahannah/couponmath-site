var L='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
var R='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
var SLIDES=[
 {i:1,a:'Browse ',b:'weekly deals',d:"See this week's picks in one place, with BOGO offers, coupons and the Rewards each one earns.",n:'Browse weekly deals'},
 {i:2,a:'Understand ',b:'every deal',d:"See the price, BOGO discount, coupon and Rewards for every deal, and what you'll pay.",n:'Understand every deal'},
 {i:3,a:'Plan your ',b:'trip',d:"Split your trip into transactions and see each one's total and the Rewards it earns.",n:'Plan your trip'},
 {i:4,a:'See your ',b:'trip summary',d:"All your transactions in one place: the total before and after coupons, Rewards used, and your estimated total.",n:'See your trip summary'},
 {i:5,a:'Add your ',b:'own deals',d:"Create custom deals and calculate your estimated totals.",n:'Add your own deals'},
 {i:6,a:'Check off ',b:'as you shop',d:'In the store, check off each deal as it goes in your cart and see how many are left.',n:'Check off as you shop'}
];
// Phone, home page only: the top video (hands) is the first slide; computer and the Take a look page: photos only
var VSLIDE={v:1,a:'Watch it ',b:'in action',d:'See how a coupon trip comes together, from picking deals to checking them off in the store.',n:'Watch it in action'};
function buildLook(box){
  var SL=(document.body.getAttribute('data-page')==='home'&&window.matchMedia('(max-width:900px)').matches)?[VSLIDE].concat(SLIDES):SLIDES;
  var st=document.createElement('div'); st.className='stage';
  st.innerHTML='<div class="lt"><div class="num"></div><h4></h4><p></p><div class="nb"><button class="cb pv1" type="button" aria-label="Previous">'+L+'</button><button class="cb nx1" type="button" aria-label="Next">'+R+'</button></div></div>'+
    '<div class="media"></div><div class="rt"></div>'+
    '<button class="parr pv2" type="button" aria-label="Previous" style="left:8px">'+L+'</button><button class="parr nx2" type="button" aria-label="Next" style="right:8px">'+R+'</button>';
  var mc=document.createElement('div'); mc.className='mcap'; mc.innerHTML='<div class="num"></div><h4></h4>'; box.appendChild(mc);
  box.appendChild(st);
  var dots=document.createElement('div'); dots.className='dots'; box.appendChild(dots);
  var rt=st.querySelector('.rt'), media=st.querySelector('.media'), cur=0;
  SL.forEach(function(s,k){
    var b=document.createElement('button'); b.type='button'; b.innerHTML='<b>'+(s.v?'▶':k+1)+'</b>'+s.n; b.onclick=function(){go(k)}; rt.appendChild(b);
    var d=document.createElement('button'); d.type='button'; d.setAttribute('aria-label',s.n); d.onclick=function(){go(k)}; dots.appendChild(d);
    var el;
    if(s.v){var v=document.createElement('video'); v.src='/media/hero.mp4'; v.poster='/media/hero.jpg'; v.muted=true; v.loop=true; v.playsInline=true; ['muted','loop','playsinline','webkit-playsinline'].forEach(function(a){v.setAttribute(a,'')}); v.preload='metadata';
      el=document.createElement('div'); el.className='vw'; el.appendChild(v); var fb=document.createElement('button'); fb.type='button'; fb.className='fs'; fb.textContent='⤢ Full screen'; fb.onclick=function(e){e.stopPropagation(); openFull(v);}; el.appendChild(fb);}
    else{el=document.createElement('div'); el.innerHTML='<img class="d" src="/media/d'+s.i+'.png" alt="'+s.n+'"'+(k>0?' loading="lazy"':'')+'><img class="m" src="/media/p'+s.i+'.png?v=2" alt="'+s.n+'"'+(k>0?' loading="lazy"':'')+'>';}
    el.hidden=true; media.appendChild(el);
  });
  function go(k){
    cur=(k+SL.length)%SL.length; var s=SL[cur];
    st.querySelector('.num').textContent=(cur+1)+' OF '+SL.length;
    st.querySelector('h4').innerHTML=s.a+'<span class="blue">'+s.b+'</span>';
    st.querySelector('.lt p').textContent=s.d;
    mc.querySelector('.num').textContent=(cur+1)+' OF '+SL.length; mc.querySelector('h4').innerHTML=s.a+'<span class="blue">'+s.b+'</span>';
    [].forEach.call(media.children,function(el,i){el.hidden=i!==cur; var vv=el.querySelector&&el.querySelector('video'); if(vv){ if(i===cur)cmStart(vv); else vv.pause(); }});
    [].forEach.call(rt.children,function(b,i){b.classList.toggle('on',i===cur)});
    [].forEach.call(dots.children,function(b,i){b.classList.toggle('on',i===cur)});
  }
  st.querySelector('.pv1').onclick=st.querySelector('.pv2').onclick=function(){go(cur-1)};
  st.querySelector('.nx1').onclick=st.querySelector('.nx2').onclick=function(){go(cur+1)};
  var x0=null; st.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  st.addEventListener('touchend',function(e){if(x0===null)return; var dx=e.changedTouches[0].clientX-x0; if(Math.abs(dx)>40)go(cur+(dx<0?1:-1)); x0=null});
  go(0);
}
document.querySelectorAll('[data-look]').forEach(buildLook);

function plannerCard(w){
  return '<div class="tc'+(w?' wide':'')+'"><div class="top" data-pc>'+
   '<div class="slide on"><img src="/planner.jpg" alt="Coupon Trip Planner fillable PDF"></div>'+
   '<div class="slide v"><video src="/media/planner-video.mp4" poster="/media/planner-video.jpg" muted loop playsinline preload="metadata" aria-label="Coupon Trip Planner video"></video></div>'+
   '<span class="vlab" hidden>▶ Video</span><button class="fs" type="button" hidden>⤢ Full screen</button>'+
   '<button class="ca pl" type="button" aria-label="Back to picture" style="left:14px" hidden>'+L+'</button><button class="ca pr" type="button" aria-label="Watch the video" style="right:14px">'+R+'</button>'+
   '<div class="cd"><i class="on"></i><i></i></div></div>'+
   '<div class="bd"><div class="eck">PRINTABLE</div><h3>Coupon Trip Planner</h3><p>Prefer planning on paper or in a PDF? Plan every transaction with this fillable trip planner.</p>'+
   '<ul class="ck"><li><span>✓</span>Totals add up automatically</li><li><span>✓</span>Check off items as you shop</li><li><span>✓</span>1, 2, 3 and 4 transaction versions</li></ul>'+
   '<a class="btn buyPlanner" href="https://vinahannah.gumroad.com/l/couponplanner">Get the planner</a><div class="note">Instant download · Fillable PDF</div></div></div>';
}
function tripCard(w){
  return '<div class="tc tcard'+(w?' wide rev':'')+'"><div class="top"><div class="slide on"><img src="/tripcheck.jpg" alt="Trip Check by Hannah Vina"></div></div>'+
   '<div class="bd"><div class="eck">PERSONAL HELP</div><h3>Trip Check</h3><p>Planned your coupon trip? Email it to me and I\'ll check it before you shop.</p>'+
   '<ul class="ck"><li><span>✓</span>A second look at your transactions</li><li><span>✓</span>Catch mistakes before you shop</li><li><span>✓</span>Personal feedback within 48 hours</li></ul>'+
   '<a class="btn buyTripCheck" href="https://vinahannah.gumroad.com/l/checkmytrip">✓ Check my trip</a><div class="note">Notes app, document or handwritten list</div></div></div>';
}
var HT=document.getElementById('homeTools'); if(HT) HT.innerHTML=plannerCard(true)+tripCard(true);
var TP=document.getElementById('toolsPage'); if(TP) TP.innerHTML=plannerCard()+tripCard();
var ov=document.getElementById('ov'), ovv=document.getElementById('ovv');
if(!ov){ov=document.createElement('div'); ov.className='ov'; ov.id='ov'; ov.hidden=true; ov.innerHTML='<video id="ovv" muted loop playsinline webkit-playsinline></video><button class="x" id="ovx" type="button" aria-label="Close">✕</button>'; document.body.appendChild(ov); ovv=document.getElementById('ovv');}
ovv.muted=true; ovv.playsInline=true; ovv.setAttribute('webkit-playsinline','');
var ovFrom=null;
// Dec 23: pause / play button on every looping video. v.cmStop = the person paused it (or their device asks for less motion): nothing starts it again by itself.
var CALM=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches);
var PAUSE_I='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg>', PLAY_I='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>';
function cmStart(v){ if(v.cmStop) return; var p=v.play(); if(p&&p.catch)p.catch(function(){}); }
function cmPause(v,host){
  if(!v||v.cmBtn) return; if(CALM){ v.cmStop=true; v.removeAttribute('autoplay'); v.pause(); }
  var b=document.createElement('button'); b.type='button'; b.className='vpause'; v.cmBtn=b;
  function look(){ var off=v.paused; b.innerHTML=off?PLAY_I:PAUSE_I; b.setAttribute('aria-label',off?'Play video':'Pause video'); }
  b.addEventListener('click',function(e){ e.stopPropagation(); if(v.paused){ v.cmStop=false; cmStart(v); } else { v.cmStop=true; v.pause(); } });
  v.addEventListener('play',look); v.addEventListener('pause',look); look(); host.appendChild(b);
}
function openFull(v){ ovFrom=v; v.pause(); if(ovv.getAttribute('src')!==v.getAttribute('src')) ovv.src=v.getAttribute('src'); ovv.poster=v.poster||''; try{ovv.currentTime=v.currentTime||0;}catch(e){} ov.hidden=false; document.documentElement.style.overflow='hidden'; var p=ovv.play(); if(p&&p.catch)p.catch(function(){}); }
document.querySelectorAll('[data-pc]').forEach(function(t){
  var sl=t.querySelectorAll('.slide'), vid=t.querySelector('video'), dots=t.querySelectorAll('.cd i');
  function show(k){
    sl[0].classList.toggle('on',k===0); sl[1].classList.toggle('on',k===1);
    dots[0].classList.toggle('on',k===0); dots[1].classList.toggle('on',k===1);
    t.querySelector('.pl').hidden=k===0; t.querySelector('.pr').hidden=k===1;
    t.querySelector('.vlab').hidden=t.querySelector('.fs').hidden=k===0;
    if(k===1)cmStart(vid); else vid.pause(); if(vid.cmBtn)vid.cmBtn.hidden=k===0;
  }
  t.querySelector('.pr').onclick=function(){show(1)}; t.querySelector('.pl').onclick=function(){show(0)};
  cmPause(vid,t); vid.cmBtn.hidden=true;
  vid.onclick=function(){ vid.cmBtn.click(); };
  t.querySelector('.fs').onclick=function(e){ e.stopPropagation(); openFull(vid); };
  var x0=null; t.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  t.addEventListener('touchend',function(e){if(x0===null)return; var dx=e.changedTouches[0].clientX-x0; if(Math.abs(dx)>40)show(dx<0?1:0); x0=null});
});
function closeOv(){ovv.pause(); ov.hidden=true; document.documentElement.style.overflow=''; if(ovFrom&&!ovFrom.closest('[hidden]')&&!ovFrom.closest('.slide:not(.on)'))cmStart(ovFrom);}
if(ov){document.getElementById('ovx').onclick=function(e){e.stopPropagation(); closeOv();};
ov.addEventListener('click',function(e){if(e.target===ov)closeOv()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ov.hidden)closeOv()});}

var PAGE=document.body.getAttribute('data-page');
var GROUP={'take-a-look':'app','updates':'app','planning-tools':'tools','about':'about'};
var ham=document.getElementById('ham'), pm=document.getElementById('pmenu');
document.querySelectorAll('.mi').forEach(function(m){m.classList.toggle('on',m.getAttribute('data-g')===GROUP[PAGE])});
pm.querySelectorAll('a[data-v]').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-v')===PAGE)});
document.querySelectorAll('[data-cp]').forEach(function(btn){btn.onclick=function(){var b=this,el=b.parentNode.querySelector('[data-em]'),t=el.textContent; function done(){b.classList.add('ok'); b.title='Copied'; setTimeout(function(){b.classList.remove('ok'); b.title='Copy'},1500)} function sel(){var r=document.createRange(); r.selectNodeContents(el); var g=getSelection(); g.removeAllRanges(); g.addRange(r)} try{navigator.clipboard.writeText(t).then(done,sel)}catch(e){sel()}}});
ham.onclick=function(e){e.stopPropagation(); pm.hidden=!pm.hidden; ham.setAttribute('aria-expanded',String(!pm.hidden));};
document.addEventListener('click',function(e){ if(!pm.hidden&&!pm.contains(e.target)) {pm.hidden=true; ham.setAttribute('aria-expanded','false');} });
// Phone top bar keeps only Sign in / up + ☰ (Nov 25): the app download moves into the menu
(function(){var andr=/Android/i.test(navigator.userAgent);var d=document.createElement('div');d.innerHTML=(andr?'<a href="/app/"><b>Use it on the web</b><small>Works in any browser</small></a>':'<a class="toStore pmdl" href="https://apps.apple.com/app/id6812436686" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8s-1.9-.8-3.1-.8a4.6 4.6 0 0 0-3.9 2.4c-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.7 2.5 3 2.4 1.2 0 1.6-.8 3.1-.8s1.8.8 3.1.8c1.3 0 2.1-1.2 2.9-2.4a10 10 0 0 0 1.3-2.7c0 0-2.6-1-2.7-3.9zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z"/></svg><span>Download</span></a>')+'<div class="sep"></div>';while(d.lastChild)pm.insertBefore(d.lastChild,pm.firstChild);})();
// Sign in / up from the menu: an older Add to Planner pick on this browser isn't added later
document.querySelectorAll('a.si,a.sil').forEach(function(a){a.addEventListener('click',function(){try{localStorage.removeItem('@pending_add_v1');}catch(e){}});});
document.querySelectorAll('.drop a,.brand').forEach(function(a){a.addEventListener('click',function(){ if(document.activeElement) document.activeElement.blur(); })});


// ---------- Text from Admin → Website (bio, photo, updates) ----------
function esc(t){return t.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function inl(t){return t.replace(/\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/__([^_\n]+)__/g,'<u>$1</u>').replace(/\*([^*\n]+)\*/g,'<i>$1</i>');}
function fmt(text){return esc(text.trim()).split(/\n\s*\n/).map(function(p){var lines=p.split('\n');if(lines.every(function(l){return /^\s*- /.test(l);}))return '<ul>'+lines.map(function(l){return '<li>'+inl(l.replace(/^\s*- /,''))+'</li>';}).join('')+'</ul>';return '<p>'+inl(p).replace(/\n/g,'<br>')+'</p>';}).join('');}
function showUpdates(list){
  var box=document.getElementById('updates'); if(!box) return; box.innerHTML='';
  (list||[]).forEach(function(u){
    if(!u||u.show===false||!(u.message||'').trim()) return;
    var d=document.createElement('div'); d.className='post';
    d.innerHTML=(u.title?'<h3>'+esc(u.title)+'</h3>':'')+fmt(u.message)+(u.signature?'<div class="sig">– '+esc(u.signature)+'</div>':'');
    box.appendChild(d);
  });
  if(!box.children.length) box.innerHTML='<div class="post"><p>No updates yet.</p></div>';
}
function applySite(c){
  if(c.photo_url&&/^https:\/\//.test(c.photo_url)) document.querySelectorAll('[data-photo]').forEach(function(i){i.src=c.photo_url;});
  var st=document.getElementById('subtitle'); if(st&&typeof c.subtitle==='string'&&c.subtitle.trim()&&c.subtitle.trim()!=='Coupon Math') st.textContent=c.subtitle.trim();
  var at=document.getElementById('aboutTitle'); if(at&&typeof c.about_title==='string'&&c.about_title.trim()) at.textContent=c.about_title.trim();
  var ab=document.getElementById('aboutText'); if(ab&&typeof c.about_me==='string'&&c.about_me.trim()){ab.innerHTML=fmt(c.about_me); ab.hidden=false;}
  showUpdates(c.updates||(c.update?[c.update]:[]));
}
var cached=null,cachedRaw=null;
try{cachedRaw=localStorage.getItem('cm_site_v1'); cached=cachedRaw&&JSON.parse(cachedRaw);}catch(e){}
if(cached){try{applySite(cached);}catch(e){}}
fetch("https://noylxdmcugembxnwpipb.supabase.co/rest/v1/app_content?key=eq.website&select=content",{headers:{apikey:"sb_publishable_Til6cvd0tAebF5CKhA9qWw_Lx4ygo6P",Authorization:"Bearer sb_publishable_Til6cvd0tAebF5CKhA9qWw_Lx4ygo6P"},cache:'no-store'})
  .then(function(r){return r.json();})
  .then(function(rows){var raw=rows&&rows[0]&&rows[0].content,c=null;try{c=raw&&JSON.parse(raw);}catch(e){}
    if(!c){if(!cached)showUpdates([]);return;}
    try{localStorage.setItem('cm_site_v1',raw);}catch(e){}
    if(raw!==cachedRaw)applySite(c);})
  .catch(function(){if(!cached)showUpdates([]);});

// ---------- Visit counts (same as before) ----------
var ME=false,VISITOR=null;
function cookie(k){var m=document.cookie.match(new RegExp('(?:^|; )'+k+'=([^;]*)'));return m?m[1]:null;}
function setCookie(k,v){try{document.cookie=k+'='+v+'; max-age=315360000; path=/; SameSite=Lax; Secure';}catch(e){}}
function keep(k,v){try{localStorage.setItem(k,v);}catch(e){}setCookie(k,v);}
function read(k){var v=null;try{v=localStorage.getItem(k);}catch(e){}return v||cookie(k);}
try{
  if(/[?&]me\b/.test(location.search)) keep('cm_me','1');
  ME=read('cm_me')==='1';
  if(/[?&]me\b/.test(location.search)){var n=document.createElement('div');n.textContent=ME?'✓ Visits from this browser are no longer counted':'Could not turn off counting in this browser (Private Browsing?)';n.style.cssText='position:fixed;left:12px;right:12px;top:12px;z-index:60;background:'+(ME?'#2E7D32':'#C62828')+';color:#fff;font-weight:700;font-size:14px;text-align:center;padding:12px;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.2)';document.body.appendChild(n);setTimeout(function(){n.remove();},5000);}
}catch(e){}
VISITOR=read('cm_vid'); if(!VISITOR) VISITOR=Math.random().toString(36).slice(2)+Date.now().toString(36); keep('cm_vid',VISITOR);
var SRC=(function(){var q=(location.search.match(/[?&]src=([a-z]+)/i)||[])[1];var ua=navigator.userAgent||'',ref=document.referrer||'';
  if(/tiktok/i.test(q||'')||/musical_ly|BytedanceWebview|TikTok/i.test(ua)||/tiktok\./i.test(ref))return 'tiktok';
  if(/instagram/i.test(q||'')||/Instagram/i.test(ua)||/instagram\./i.test(ref))return 'instagram';return 'other';})();
// Jan 1: small details with an event (SQL 129 site_events.props): a plain object, up to 8 keys, only text / number /
// true-false values, text cut to 60 characters; anything else is left out
function smallProps(p){if(!p||typeof p!=='object'||Array.isArray(p))return null;var o={},n=0;for(var k in p){if(!Object.prototype.hasOwnProperty.call(p,k))continue;if(n>=8)break;var v=p[k],t=typeof v;if(t==='string')v=v.slice(0,60);else if(t==='number'){if(!isFinite(v))continue;}else if(t!=='boolean')continue;o[String(k).slice(0,40)]=v;n++;}return n?o:null;}
function sendEv(b){return fetch("https://noylxdmcugembxnwpipb.supabase.co/rest/v1/site_events",{method:'POST',keepalive:true,headers:{apikey:"sb_publishable_Til6cvd0tAebF5CKhA9qWw_Lx4ygo6P",Authorization:"Bearer sb_publishable_Til6cvd0tAebF5CKhA9qWw_Lx4ygo6P",'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(b)});}
// a refused row with details (database not updated yet, or details too big) is sent again without them, so the event isn't lost
function track(ev,props){if(ME&&ev!=='me')return;try{var b={event:ev,visitor:VISITOR,source:SRC},pr=smallProps(props);if(pr)b.props=pr;sendEv(b).then(function(r){if(!r.ok&&b.props&&r.status>=400&&r.status<500){delete b.props;sendEv(b).catch(function(){});}}).catch(function(){});}catch(e){}}
window.cmTrack=function(ev,props){track(ev,props);};
if(/[?&]me\b/.test(location.search)) track('me');
// Jan 1: deals.js reloads the page itself at the week change / when a deal ends; that load isn't a new visit
var cmAutoReload=false;try{cmAutoReload=sessionStorage.getItem('cm_auto_reload')==='1';sessionStorage.removeItem('cm_auto_reload');}catch(e){}
if(PAGE==='home'&&!cmAutoReload) track('view');
(function(){var ph=document.getElementById('photo'); if(!ph) return; var taps=0,timer=null;
  ph.addEventListener('click',function(){taps++;clearTimeout(timer);timer=setTimeout(function(){taps=0;},1500);if(taps<5)return;taps=0;keep('cm_me','1');ME=true;track('me');
    var c=document.createElement('div');c.textContent='✓';c.style.cssText='position:absolute;width:22px;height:22px;border-radius:11px;background:#2E7D32;color:#fff;font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center;pointer-events:none;transition:opacity .4s';
    var r=this.getBoundingClientRect();c.style.left=(r.right+window.scrollX-16)+'px';c.style.top=(r.top+window.scrollY-6)+'px';document.body.appendChild(c);setTimeout(function(){c.style.opacity='0';},1200);setTimeout(function(){c.remove();},1700);});})();
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(!a)return;
  if(a.classList.contains('buyPlanner'))track('planner'); else if(a.classList.contains('buyTripCheck'))track('tripcheck');
  else if(a.classList.contains('toStore'))track('appstore');
  else if(a.classList.contains('toWeb'))track('web_app');
  else if(a.getAttribute('aria-label')==='TikTok')track('tiktok'); else if(a.getAttribute('aria-label')==='Instagram')track('instagram'); else if(a.getAttribute('aria-label')==='Pinterest')track('pinterest');},true);

// Keep the looping videos going: restart if a phone stops one at the end, and start again when it scrolls back into view
(function(){
  function keepGoing(v, isOn){
    v.addEventListener('ended',function(){ if(isOn()&&ov.hidden){ v.currentTime=0; cmStart(v); } });
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting&&v.paused&&isOn()&&ov.hidden) cmStart(v); }); },{threshold:.25}).observe(v);
    document.addEventListener('visibilitychange',function(){ if(!document.hidden&&v.paused&&isOn()&&ov.hidden) cmStart(v); });
  }
  var hv=document.querySelector('.hvid video'); if(hv){ keepGoing(hv,function(){return true;});
    var hb=document.createElement('button'); hb.type='button'; hb.className='fs hfs'; hb.textContent='⤢ Full screen'; hb.onclick=function(e){e.stopPropagation(); openFull(hv);}; var hw=document.createElement('div'); hw.className='vw'; hv.parentNode.insertBefore(hw,hv); hw.appendChild(hv); hw.appendChild(hb); cmPause(hv,hw); }
  document.querySelectorAll('video').forEach(function(v){ v.playsInline=true; v.setAttribute('playsinline',''); v.setAttribute('webkit-playsinline',''); v.disablePictureInPicture=true; });
  document.querySelectorAll('.media video').forEach(function(v){ keepGoing(v,function(){return !v.closest('[hidden]') && ov.hidden;}); });
})();

// Android phones: the web version comes first (hero), and the top bar / footer button opens the web app instead of the App Store
(function(){ if(!/Android/i.test(navigator.userAgent)) return; document.documentElement.classList.add('android');
  function swap(){ document.querySelectorAll('.dlp.toStore').forEach(function(a){ a.href='/app/'; a.removeAttribute('target'); a.classList.remove('toStore'); a.classList.add('toWeb'); a.innerHTML='<span>Open web app</span>'; });
    document.querySelectorAll('.fdl .asb.toStore').forEach(function(a){ a.href='/app/'; a.removeAttribute('target'); a.classList.remove('toStore','asb'); a.classList.add('toWeb','wbb'); a.innerHTML='<span><b>Use it on the web</b><small>Works in any browser</small></span>'; }); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',swap); else swap(); })();

// Web button ⓘ: tap to open/close the bubble; tapping anywhere else closes it
(function(){ var b=document.querySelector('.wbi'), p=document.querySelector('.wbp'); if(!b||!p) return;
  function set(open){ p.hidden=!open; b.setAttribute('aria-expanded', open?'true':'false'); }
  b.addEventListener('click',function(e){ e.stopPropagation(); var open=p.hidden; set(open); if(open) track('web_info'); });
  document.addEventListener('click',function(e){ if(!p.hidden && !p.contains(e.target)) set(false); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') set(false); }); })();

// Nov 25: no QR code pop-up on the Download button (Hannah)
// The App page always starts at the very top (Nov 25)
if(PAGE==='take-a-look'&&!location.hash){try{history.scrollRestoration='manual';}catch(e){}window.scrollTo(0,0);}
