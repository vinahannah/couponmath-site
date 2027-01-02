// couponmath.com home: CVS Deals this week, category chips, store promos (first cards), then every deal.
// Tapping a deal opens its details in a pop-up on the site; Add to Planner shows the sign-up sheet here,
// and Mix & match opens in a window over the site, so nobody has to leave couponmath.com (Nov 25).
(function(){
  var K="sb_publishable_Til6cvd0tAebF5CKhA9qWw_Lx4ygo6P";
  var BASE="https://noylxdmcugembxnwpipb.supabase.co/rest/v1/";
  var H={headers:{apikey:K,Authorization:'Bearer '+K}};
  var STORE_MSG='Deals currently available for CVS only. More stores will be added in the future.';
  var PENDING='@pending_add_v1', AUTH='sb-noylxdmcugembxnwpipb-auth-token';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function money(n){return '$'+Number(n||0).toFixed(2);}
  var CAT={beauty:'Beauty',oral_care:'Oral Care',hair:'Hair',skin_care:'Skin Care',personal_care:'Personal Care',household:'Household',health:'Health',baby:'Baby',grocery:'Grocery'};
  var ORDER=Object.keys(CAT);
  function label(c){if(CAT[c])return CAT[c];c=String(c||'other').replace(/_/g,' ');return c.replace(/\b\w/g,function(x){return x.toUpperCase();});}
  function oneLine(s){return String(s||'').replace(/\s*\n\s*/g,' ');}
  function $(id){return document.getElementById(id);}
  function isLink(u){u=String(u||'').trim();return !!u&&!/\s/.test(u)&&/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/|$|\?)/i.test(u);}
  // Dec 19: same rule as the app: a coupon counts through the end of its last day (local time), then it's left out and
  // "You pay" goes back up by its amount. Every deal goes through this right after it loads.
  function expired(c){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec((c&&c.expires)||'');return !!m&&new Date(+m[1],m[2]-1,+m[3],23,59,59,999).getTime()<Date.now();}
  function fresh(d){
    var all=d&&d.coupons_list||[],gone=all.filter(expired);if(d)d._hadCl=all.length>0;if(!gone.length)return d;
    var lost=gone.reduce(function(t,c){return t+(Number(c.value)||0);},0);
    d.coupons_list=all.filter(function(c){return !expired(c);});
    if(d.coupon_value!=null)lost=Math.min(lost,Number(d.coupon_value)||0);
    d.final_price=Math.round((Number(d.final_price||0)+lost)*100)/100;return d;
  }
  // Jan 1 (#46): parts Hannah hid (Shown/Hidden eyes, deals.upcoming_hide) stay hidden, same as the app:
  // lines hidden = no price lines; coupons hidden = not shown or taken off; either one = no You pay; Rewards hidden = no Earn
  function hide(d){
    var h=d&&d.upcoming_hide; if(!h)return d;
    // Jan 1: hidden coupons come back onto final_price, so nothing (Under $5, Price) hints at them
    // Jan 1 (Batch 3): when the deal had coupon lines (even if all expired, fresh() already put those back), never fall back to coupon_value
    // Jan 1 (Batch 8): only coupon lines still on the row come back onto final_price; never coupon_value (since SQL 120 the
    // public row already has the hidden coupons stripped, and on BOGO deals coupon_value holds the BOGO discount)
    if(h.coupons){var hc=(d.coupons_list||[]).reduce(function(t,c){return t+(Number(c.value)||0);},0);d.final_price=Math.round((Number(d.final_price||0)+hc)*100)/100;d.coupons_list=[];d.coupon_value=0;}
    if(h.lines){d.item_price=0;d.items_detail=[];}
    if(h.rewards)d.rewards_earned=0;
    if(h.lines||h.coupons)d._noPay=1;
    return d;
  }
  function prep(d){return hide(fresh(d));}
  function ttl(d){return [d.title,d.title2].map(function(x){return String(x||'').trim();}).filter(Boolean).join(' · ');}
  function signedIn(){try{var v=localStorage.getItem(AUTH);return !!(v&&JSON.parse(v).access_token);}catch(e){return false;}}
  function track(name,props){try{if(window.cmTrack)window.cmTrack(name,props);}catch(e){}}

  // Store button: same message as the app
  // Dec 29 (2): the same Stores pop-up as the app (CVS available now, Dollar General coming next, Walgreens coming soon)
  // with Notify me: signed in on this browser = on right away (the web app saves it to the account); otherwise sign up /
  // sign in first (the web app turns it on once they're signed in: @stores_notify_pending_v1)
  var SPEND='@stores_notify_pending_v1';
  var sb=$('storeBtn'), sp=$('storePop');
  // Dec 29 (4): look G1: each store in a soft tint of its color with a store icon; Walgreens grayed out.
  // After Notify me: green "You're on the list!" + "You'll receive an email…" (it turns on Email updates); no question line.
  var SICON=function(c){return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="'+c+'" stroke-width="2" stroke-linejoin="round" d="M4 9l1.5-4h13L20 9M4 9v10h16V9M4 9c0 1.5 1.2 2.5 2.7 2.5S9.3 10.5 9.3 9c0 1.5 1.2 2.5 2.7 2.5S14.7 10.5 14.7 9c0 1.5 1.2 2.5 2.6 2.5S20 10.5 20 9M10 19v-4h4v4"/></svg>';};
  var ONHTML='<div class="ston">✓ You\'re on the list!</div><p class="stonl">You\'ll receive an email when a new store is added.</p>';
  function storesHtml(on){
    // Dec 29 (Hannah): the CVS row is a button: closes the box and goes to the top of the CVS deals; the other stores aren't tappable
    var row=function(cls,n,ic,t,go){return go?'<button type="button" class="strow strowb '+cls+'" data-scvs="1" aria-label="See CVS deals"><span class="stic">'+ic+'</span><b>'+n+'</b>'+t+'</button>':'<div class="strow '+cls+'"><span class="stic">'+ic+'</span><b>'+n+'</b>'+t+'</div>';};
    return '<button type="button" class="cmx" data-x aria-label="Close">✕</button><h3 class="sth">Stores</h3>'+
      row('stcvs','CVS',SICON('#fff'),'<span class="stnow">✓ Available now</span>',1)+
      row('stdg','Dollar General',SICON('#1A1A1A'),'<span class="stnext">Coming soon!</span>')+
      row('stwg','Walgreens',SICON('#fff'),'<span class="stsoon">Future store</span>')+
      (on?ONHTML:'<p class="stq">Want to know when a new store is added?</p><button type="button" class="stbtn" data-snotify="1">🔔 Notify me</button>');
  }
  if(sb){
    if(sp)sp.hidden=true;
    sb.addEventListener('click',function(e){e.stopPropagation();var on=false;try{on=localStorage.getItem('@stores_notify_v1')==='1';}catch(x){}openBox(storesHtml(on),'stbox','Stores');track('home_stores_open',{});});
  }
  function storesNotify(){
    // Dec 29 (Hannah): the website has no sign-in of its own, so Notify me always goes to the web app:
    // signed in there = it turns on and the app shows the Stores box (green); not signed in = Sign up first (then it turns on).
    try{localStorage.setItem(SPEND,'1');localStorage.setItem('@stores_open_v1','1');}catch(e){}
    var si=signedIn();
    track('home_stores_notify',{signed:si?1:0});
    closeBox();
    location.href=si?'/app/':'/app/sign-up';
  }


  var deals=[], byId={}, cat='all';
  var SC='<svg class="sc" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.5L20 18M8.5 16.5L20 6"/></svg>';
  function photo(d){return d&&(d.image_url||(d.image_urls&&d.image_urls[0]))||'';}
  // Jan 1: cards and store promo photos load the small copy saved next to each admin photo ("abc.jpg" → "abc_t.jpg", 360 px);
  // the pop-up keeps the full photo. No small copy = the full photo (onerror).
  function thumbOf(u){var c=String(u||'').split('?')[0];if(c.indexOf('/deal-images/')<0||c.indexOf('/deal-images/trim/')>=0||/_t\.jpg$/i.test(c))return '';return /\.(jpe?g|png|webp|gif)$/i.test(c)?c.replace(/\.(jpe?g|png|webp|gif)$/i,'_t.jpg'):c+'_t.jpg';}
  function thumbImg(u){var t=thumbOf(u);return t?'<img loading="lazy" src="'+esc(t)+'" data-full="'+esc(u)+'" onerror="this.onerror=null;this.src=this.getAttribute(\'data-full\')" alt="">':'<img loading="lazy" src="'+esc(u)+'" alt="">';}

  // Deal card (style 1): name, deal in gray, coupon tags, Earn left / You pay right
  // Dec 30: one small gray Price line (Reg. crossed out when on sale)
  // Jan 1 (option A, like the app's deal card): a BOGO deal shows Price = every item at its full price, then its own orange
  // line "BOGO 50% off −$3.15". off = what the BOGO line(s) take off (bogoLine % off lines and classic 2-line BOGO deals);
  // item_price is already after the BOGO, so full = item_price + off. You pay (final_price) is unchanged.
  function bogoOf(d){
    var its=(d&&d.items_detail)||[],off=0,lab='',get=1,buy=1;
    its.forEach(function(i,k){
      if(!i||!(i.bogoLine||i.isBogoDiscounted))return;
      var o=Number(i.originalPrice!=null?i.originalPrice:i.price)||0,q=Math.max(1,Number(i.quantity)||1);
      off+=Math.max(0,o-(Number(i.price)||0))*q;
      if(!lab&&i.bogoLabel)lab=String(i.bogoLabel);
      if(i.isBogoDiscounted&&!i.bogoLine){get=q;if(its.length===2&&its[1-k])buy=Math.max(1,Number(its[1-k].quantity)||1);}
    });
    off=Math.round(off*100)/100; if(!(off>0.004))return null;
    if(!lab){ // same words as the app (constants/bogo.ts bogoKindLabel / bogoLineLabel)
      var k=String(d.bogo_discount||''),pc=/^(\d+)pct$/.exec(k),o2=k==='free'?'FREE':pc?pc[1]+'% off':'';
      lab=buy===1&&get===1?(k==='free'?'BOGO FREE':pc?'BOGO '+pc[1]+'% off':'BOGO Discount'):(o2?'Buy '+buy+' get '+get+' '+o2:'Buy '+buy+' get '+get);
    }
    return {off:off,full:Math.round(((Number(d.item_price)||0)+off)*100)/100,label:lab.replace(/\bfree\b/gi,'FREE')};
  }
  function bogoRow(b,cls){return '<div class="'+cls+' bgl"><span>'+esc(b.label)+'</span><span>−'+money(b.off)+'</span></div>';}
  function prLine(d){
    var p=Number(d.item_price)||0;if(!(p>0))return'';
    var reg=(d.items_detail||[]).reduce(function(t,i){var q=Number(i&&i.quantity)||1;return t+((i&&i.onSale&&Number(i.regularPrice)>Number(i.price))?Number(i.regularPrice):Number((i&&(i.originalPrice||i.price))||0))*q;},0);
    var b=bogoOf(d); if(b)p=b.full;
    return '<div class="pr"><span>Price</span><span>'+(reg>p+0.004?'<em><i class="rg">Reg. </i><s>'+money(reg)+'</s></em> ':'')+money(p)+'</span></div>'+(b?bogoRow(b,'pr'):'');
  }
  function card(d){
    var cps=(d.coupons_list||[]).map(function(c){return '<span>'+esc(c.description||'Coupon')+' '+money(c.value)+SC+'</span>';}).join('');
    // Option B (Nov 25): Earn as a blue badge on the photo; You pay on one line
    // Nov 25 (option B): deal tags on one line at the top left of the photo; Earn is its own line under You pay
    var earn=d.rewards_earned>0?'<div class="ern"><small>Earn</small><b>'+money(d.rewards_earned)+'</b></div>':'';
    var id=esc(d.id);
    return '<article class="dcard">'+
      '<button type="button" class="ph" data-open="'+id+'" aria-label="'+esc(tagList(d).map(function(o){return o.x;}).concat(oneLine(d.brand)+' details').join(', '))+'">'+(photo(d)?thumbImg(photo(d)):'')+tagsHtml(d)+'</button>'+
      '<div><button type="button" class="br" data-open="'+id+'">'+esc(oneLine(d.brand))+'</button>'+(ttl(d)?'<div class="of">'+esc(ttl(d))+'</div>':'<div class="of" aria-hidden="true">&nbsp;</div>')+'</div>'+
      (cps?'<div class="cp">'+cps+'</div>':'')+prLine(d)+sumHtml(d)+addBtn(d,'Add to Planner')+'</article>';
  }
  // Jan 1: Earn | You pay (You pay left out while a price line or coupon is hidden)
  function sumHtml(d){
    var e=d.rewards_earned>0, p=!d._noPay;
    if(e&&p)return '<div class="sbs"><div><small>Earn</small><b class="e">'+money(d.rewards_earned)+'</b></div><i></i><div><small>You pay</small><b>'+money(d.final_price)+'</b></div></div>';
    if(e)return '<div class="tot"><small>Earn</small><b class="e">'+money(d.rewards_earned)+'</b></div>';
    if(p)return '<div class="tot"><small>You pay</small><b>'+money(d.final_price)+'</b></div>';
    return '';
  }
  // Jan 1 (#50): a deal inside a live store promo (also one shown on its own, like Cetaphil) goes through the promo's Mix & match
  function addBtn(d,word){
    var pr=promoOf(d.id);
    if(pr)return '<button type="button" class="add" data-mix="'+esc(pr.id)+'" data-pick="'+esc(d.id)+'">+ Add in Mix &amp; match</button>';
    return '<button type="button" class="add" data-add="'+esc(d.id)+'">'+word+'</button>';
  }
  function offerOf(p){return String(p.title||'').replace(/^Spend (\$[\d.]+) get (\$[\d.]+)$/i,'Spend $1, get $2 in Rewards');}
  // Store promo: the app's card (circle top right, STORE PROMO tag), in the grid like a deal
  function promoCard(p){
    var ids=p.mix.dealIds, imgs=[];
    ids.forEach(function(id){var u=photo(byId[id]);if(u&&imgs.indexOf(u)<0)imgs.push(u);});
    var cells=imgs.slice(0,4).map(function(u){return '<span>'+thumbImg(u)+'</span>';});
    return '<article class="pcard" data-mix="'+esc(p.id)+'" tabindex="0" role="button">'+
      '<span class="tag">STORE PROMO</span><div class="pg n'+cells.length+'">'+cells.join('')+'</div>'+
      '<div><div class="br">'+esc(p.mix.promoName||oneLine(p.brand))+'</div><div class="of">'+esc(offerOf(p))+'</div></div>'+
      '<span class="mm">Mix &amp; match ›</span></article>';
  }

  // Dec 28: one or two promos = a wide row card (computer: 1 = big banner, 2 = side by side; phones: 1 = full-width card)
  function promoRow(p){
    var ids=p.mix.dealIds.filter(function(id){return byId[id];}), imgs=[];
    ids.forEach(function(id){var u=photo(byId[id]);if(u&&imgs.indexOf(u)<0)imgs.push(u);});
    return '<div class="prow" data-mix="'+esc(p.id)+'" data-n="'+ids.length+'" tabindex="0" role="button">'+
      '<div class="pl"><span class="tag">STORE PROMO</span><div class="ln"><span class="br">'+esc(p.mix.promoName||oneLine(p.brand))+'</span><span class="of">'+esc(offerOf(p))+'</span></div></div>'+
      '<div class="pph">'+imgs.slice(0,8).map(function(u){return '<span>'+thumbImg(u)+'</span>';}).join('')+'<span class="more"></span></div>'+
      '<span class="mm">Mix &amp; match ›</span></div>';
  }
  function fitPromos(){
    [].forEach.call(document.querySelectorAll('.prow'),function(r){
      if(!r.offsetParent)return;
      var k=innerWidth<=700?4:5, ph=r.querySelectorAll('.pph>span:not(.more)'), n=Number(r.getAttribute('data-n'))||ph.length, mo=r.querySelector('.more');
      [].forEach.call(ph,function(e,i){e.style.display=i<k?'':'none';});
      var left=n-Math.min(k,ph.length); mo.style.display=left>0?'':'none'; mo.innerHTML=left>0?'+'+left+'<small>more</small>':'';
    });
  }
  addEventListener('resize',fitPromos);
  function promosHtml(ps){
    if(!ps.length)return'';
    if(ps.length<=2) return '<div class="promos pw pw'+ps.length+'"><div class="pwr">'+ps.map(promoRow).join('')+'</div><div class="grid g4 pwc">'+ps.map(promoCard).join('')+'</div></div>';
    // Dec 29: phones: every store promo gets its own full-width row (like a single promo); computers keep the cards
    return '<div class="grid g4 promos pc">'+ps.map(promoCard).join('')+'</div><div class="promos pw pw1 pstack">'+ps.map(function(p){return '<div class="pwr">'+promoRow(p)+'</div>';}).join('')+'</div>';
  }
  function tagTexts(d){if(!d.deal_tag)return[];if(d.deal_tag!=='Custom')return[d.deal_tag];return String(d.deal_tag_custom||'').split('\n').map(function(t){return t.trim();}).filter(Boolean);}
  // Tags like the app: light color background, colored words; same order as the app (Top Pick, BOGO, Spend Deal, rest)
  var BUILT={BOGO:'#F76707',Freebie:'#2E7D32',Moneymaker:'#E65100'};
  function tagList(d){
    if(!d.deal_tag)return[];
    var t=[];
    if(d.deal_tag!=='Custom')t=[{x:d.deal_tag,c:BUILT[d.deal_tag]||'#3B63E8'}];
    else{var tx=String(d.deal_tag_custom||'').split('\n'),cs=String(d.deal_tag_color||'').split('\n');tx.forEach(function(v,i){v=v.trim();if(v)t.push({x:v,c:(/^\s*bogo\b/i.test(v)?'#F76707':(cs[i]||cs[0]||'#3B63E8').trim())});});}
    function rk(v){return /^\W*top\s*picks?\W*$/i.test(v)?0:/\bbogo\b/i.test(v)?1:/^\W*spend\s*deals?\W*$/i.test(v)?2:3;}
    t=t.filter(function(o){return !/^\W*spend\s*deals?\W*$/i.test(o.x);}); // Dec 28: no Spend Deal tag (same as the app)
    t=t.filter(function(o){return !/^\W*top\s*picks?\W*$/i.test(o.x)&&!/\bbogo\b/i.test(o.x);}); // Dec 29 (2): no Top Pick or BOGO tags
    return t.map(function(o,i){return {o:o,i:i};}).sort(function(a,b){return (rk(a.o.x)-rk(b.o.x))||(a.i-b.i);}).map(function(a){var o=a.o;if(/^\s*free\s*$/i.test(o.x))o.x='FREE';return o;});
  }
  // Dec 23: tag words a shade darker so they're easy to read on their light background (same as the app, constants/dealTags.ts tagInk)
  var INK={'#0071E3':'#0058B8','#F76707':'#B23C00','#2E7D32':'#1F6B25','#E8A317':'#8A5A00'};
  function ink(c){return INK[c.toUpperCase()]||c;}
  // Dec 30: Money maker tag gets the $ icon like the app (MaterialIcons attach-money)
  var MMI='<svg class="mmi" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" style="vertical-align:-1px;margin-right:2px"><path fill="currentColor" d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/></svg>';
  function tagsHtml(d){
    var t=tagList(d);if(!t.length)return'';
    return '<span class="tg">'+t.map(function(o){var c=/^#[0-9a-f]{6}$/i.test(o.c)?o.c:'#3B63E8';var top=/^\W*top\s*picks?\W*$/i.test(o.x);if(top)c='#E8A317';var mm=/money\s*maker/i.test(o.x);return '<span style="color:'+ink(c)+';background:'+(top?'#FFF1CC':c+'22')+'">'+(top?'★ ':'')+(mm?MMI:'')+esc(o.x)+'</span>';}).join('')+'</span>';
  }
  function matchQ(d,q){
    if(q==='__top')return tagTexts(d).some(function(t){return /^\W*top\s*picks?\W*$/i.test(t);});
    return Number(d.item_price)>0&&Number(d.final_price)<=5;
  }
  // ── Dec 3: sections layout (★ Top Picks, store promos, All deals with category squares) from the week of Sun Dec 6 ──
  var NEW_FROM=Date.parse('2026-12-06T05:00:00Z');
  var NEW=Date.now()>=NEW_FROM||/[?&]layout=new\b/.test(location.search);
  var ICP={
    beauty:'<path fill="currentColor" d="M9 23C8.45 23 8 22.55 8 22V13C8 12.45 8.45 12 9 12H15C15.55 12 16 12.45 16 13V22C16 22.55 15.55 23 15 23H9M10 11C9.45 11 9 10.55 9 10V5.25C9 5.25 11 3 11.75 1C12.83 1.67 13.92 2.33 14.46 3.83C15 5.33 15 7.67 15 10C15 10.55 14.55 11 14 11H10Z"/>',
    oral_care:'<path fill="currentColor" d="M12.91 6.43L15.03 8.55L16.09 7.5L15.03 6.43L17.86 3.6L18.92 4.66L20 3.6L17.86 1.5M3 20.57L4.43 22L14.5 11.9L16.63 11.19L21.4 6.43C22.18 5.65 22.18 4.38 21.4 3.6L15.55 9.44L13.43 10.15Z"/>',
    hair:'<path fill="currentColor" d="M9.64 7.64c.23-.5.36-1.05.36-1.64 0-2.21-1.79-4-4-4S2 3.79 2 6s1.79 4 4 4c.59 0 1.14-.13 1.64-.36L10 12l-2.36 2.36C7.14 14.13 6.59 14 6 14c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4c0-.59-.13-1.14-.36-1.64L12 14l7 7h3v-1L9.64 7.64zM6 8c-1.1 0-2-.89-2-2s.9-2 2-2 2 .89 2 2-.9 2-2 2zm0 12c-1.1 0-2-.89-2-2s.9-2 2-2 2 .89 2 2-.9 2-2 2zm6-7.5c-.28 0-.5-.22-.5-.5s.22-.5.5-.5.5.22.5.5-.22.5-.5.5zM19 3l-6 6 2 2 7-7V3z"/>',
    skin_care:'<path fill="currentColor" d="M15.49 9.63c-.18-2.79-1.31-5.51-3.43-7.63-2.14 2.14-3.32 4.86-3.55 7.63 1.28.68 2.46 1.56 3.49 2.63 1.03-1.06 2.21-1.94 3.49-2.63zM12 15.45C9.85 12.17 6.18 10 2 10c0 5.32 3.36 9.82 8.03 11.49.63.23 1.29.4 1.97.51.68-.12 1.33-.29 1.97-.51C18.64 19.82 22 15.32 22 10c-4.18 0-7.85 2.17-10 5.45z"/>',
    personal_care:'<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.2 2H13.8V4.6H10.2Z"/><path d="M13.8 3H16"/><path d="M10.6 4.6H13.4V7H10.6Z"/><path d="M9.4 7H14.6C16 7 17 8 17 9.4V20C17 21.1 16.1 22 15 22H9C7.9 22 7 21.1 7 20V9.4C7 8 8 7 9.4 7Z"/><rect x="9.4" y="12" width="5.2" height="5.6" rx="1"/></g>',
    household:'<path fill="currentColor" d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>',
    health:'<path fill="currentColor" d="M20 6h-4V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zM10 4h4v2h-4V4zm6 11h-3v3h-2v-3H8v-2h3v-3h2v3h3v2z"/>',
    baby:'<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="rotate(20 12 12)"><path d="M10 4.6C10 3.1 10.9 2 12 2S14 3.1 14 4.6C14 5.6 14.8 6.1 15.4 6.6H8.6C9.2 6.1 10 5.6 10 4.6Z"/><rect x="7.4" y="6.6" width="9.2" height="2.6" rx="1.2"/><path d="M8.6 9.2C8.1 11 7.6 12.2 8.1 14C8.5 15.5 7.6 17 7.6 19C7.6 21 8.7 22 10.2 22H13.8C15.3 22 16.4 21 16.4 19C16.4 17 15.5 15.5 15.9 14C16.4 12.2 15.9 11 15.4 9.2"/></g>',
    grocery:'<path fill="currentColor" d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49C21.25 4.25 21.08 4 20.96 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>'
  };
  function catIcon(c){return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">'+(ICP[c]||'<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/>')+'</svg>';}
  var tp={videos:[],order:[]}, topAll=false, sq=null, viewAll=true; // Dec 15: the website opens on View all
  function nyWeekKey(){var d=new Date();var ny=new Date(d.toLocaleString('en-US',{timeZone:'America/New_York'}));ny.setDate(ny.getDate()-ny.getDay());return ny.getFullYear()+'-'+String(ny.getMonth()+1).padStart(2,'0')+'-'+String(ny.getDate()).padStart(2,'0');}
  // Dec 21: Top Picks open on "Best deals first" = biggest % off after coupons and Rewards (same as the app); "View by category" groups them.
  var topCat=false, tcSeen=false; try{tcSeen=localStorage.getItem('cm_tops_view')==='1';}catch(e){}
  function best(d){
    var its=d.items_detail||[],reg=0;
    its.forEach(function(i){var q=Number(i.quantity||1)||1;reg+=((i.onSale&&Number(i.regularPrice)>0?Number(i.regularPrice):null)||(Number(i.originalPrice)>0?Number(i.originalPrice):Number(i.price||0)))*q;});
    if(!its.length||reg<=0) reg=Number(d.item_price)||0;
    var net=Math.round((Number(d.final_price||0)-Number(d.rewards_earned||0))*100)/100;
    if(d._noPay)return {net:9999,pct:0};
    return {net:net,pct:net<=0?100:reg>0?Math.max(0,Math.min(100,Math.round((1-net/reg)*100))):0};
  }
  function drawNew(box,pub,promos,cats){
    var ch=$('chips'); if(ch) ch.hidden=true;
    var tops=pub.filter(function(d){return matchQ(d,'__top');}).map(function(d,i){return {d:d,i:i,b:best(d)};}).sort(function(a,b){return (b.b.pct-a.b.pct)||(a.b.net-b.b.net)||(a.i-b.i);}).map(function(o){return o.d;});
    var vids=tp.videos.map(function(u,i){var h=/^https?:/i.test(u)?u:'https://'+u;return '<a class="vb" href="'+esc(h)+'" target="_blank" rel="noopener" data-vid="'+(i+1)+'" aria-label="Watch the Top Picks video'+(tp.videos.length>1?' '+(i+1):'')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'+(tp.videos.length===1?'Watch video':'<span class="wl">Watch video</span><span class="ws">Video</span> '+(i+1))+'</a>';}).join('');
    var html='';
    if(tops.length){
      // Dec 28: the video button sits right of the title (phones: a round ▶)
      html+='<section class="tops"><div class="sh"><h2><span class="st">★</span> Top Picks</h2>'+(vids?'<span class="vbs">'+vids+'</span>':'')+'</div>'; // Dec 29 (2): no View by category in Top Picks
      topCat=false;
      if(topCat){
        var tcs=cats.filter(function(c){return tops.some(function(d){return (d.category||'other')===c;});});
        html+=tcs.map(function(c){return '<h3 class="tch">'+catIcon(c)+esc(label(c))+'</h3><div class="grid g4">'+tops.filter(function(d){return (d.category||'other')===c;}).map(card).join('')+'</div>';}).join('');
      } else {
        // Dec 29: every Top Pick shows (no See all Top Picks button)
        html+='<div class="grid g4 topg">'+tops.map(card).join('')+'</div>';
      }
      html+='</section>';
    }
    html+=promosHtml(promos);
    if(cats.length){
      if(!sq||cats.indexOf(sq)<0) sq=cats[0];
      // Dec 8: "View all" (option B): every deal under small category titles (not remembered on the website)
      html+='<div class="shva"><h2 class="sh2">All deals</h2><button type="button" class="vab" data-va="1">'+(viewAll?'View by category':'View all')+'</button></div>';
      if(viewAll){
        // Dec 9: no category titles: every deal right under "All deals" (category order kept)
        html+='<div class="grid g4">'+cats.map(function(c){return pub.filter(function(d){return (d.category||'other')===c;}).map(card).join('');}).join('')+'</div>';
      } else {
        html+='<div class="fl catfl" role="tablist">'+cats.map(function(c){return '<button type="button" role="tab" aria-selected="'+(sq===c)+'" class="'+(sq===c?'on':'')+'" data-sq="'+esc(c)+'">'+esc(label(c))+'</button>';}).join('')+'</div>';
        html+='<div class="grid g4">'+pub.filter(function(d){return (d.category||'other')===sq;}).map(card).join('')+'</div>';
      }
    }
    box.innerHTML=html; fitPromos();
  }
  // ── Dec 29: new deal layout (app_content deal_layout.everyone, or couponmath.com/?layout=new to preview) ──────────
  // Line under the title, Top Picks (all, "▶ Watch video"), Store Promos (each its own row), All deals = one list with
  // category chips. Cards like the app (no hearts, links, "Counts toward", crossed-out regular price, Top Pick / BOGO /
  // Popular tags); ⓘ next to Earn on the first card. Up and down only.
  var V2=/[?&]layout=new\b/.test(location.search), v2cat='all';
  function v2Tags(d){return tagList(d).filter(function(o){return !/^\W*top\s*picks?\W*$/i.test(o.x)&&!/^\s*(bogo|buy \d+ get|popular|coming soon)/i.test(o.x);});}
  function card2(d,tip){
    var id=esc(d.id), cps=(d.coupons_list||[]), ct=cps.reduce(function(t,c){return t+(Number(c.value)||0);},0);
    // Jan 1: Price = You pay + coupons (adds up for BOGO / spend deals); no Price when the lines are hidden
    var pay=Number(d.final_price||0), price=(d.upcoming_hide&&d.upcoming_hide.lines)?0:Math.round((pay+ct)*100)/100;
    var t=v2Tags(d).slice(0,2).map(function(o){var c=/^#[0-9a-f]{6}$/i.test(o.c)?o.c:'#3B63E8';return '<span style="color:'+ink(c)+';background:'+c+'22">'+(/money\s*maker/i.test(o.x)?MMI:'')+esc(o.x)+'</span>';}).join('');
    var lines=String(d.brand||'').split('\n').map(function(x){return x.trim();}).filter(Boolean);
    var b2=price>0?bogoOf(d):null; if(b2)price=Math.round((price+b2.off)*100)/100;
    var rows=(price>0?'<div class="r"><span>Price</span><span>'+money(price)+'</span></div>'+(b2?bogoRow(b2,'r'):''):'')+(ct>0?'<div class="r"><span>'+(cps.length>1?'Coupons':'Coupon')+'</span><span>-'+money(ct)+'</span></div>':'');
    var earn=Number(d.rewards_earned||0);
    var sum=d._noPay?(earn>0?'<div class="s1"><span>Earn</span><b class="e">'+money(earn)+'</b></div>':''):earn>0?'<div class="s2"><div><small>Earn'+(tip?' <button type="button" class="eti" aria-label="What is Earn?">ⓘ</button><span class="etb" role="tooltip">Earn = Rewards you get back to use on your next trip.</span>':'')+'</small><b class="e">'+money(earn)+'</b></div><i></i><div><small>You Pay</small><b>'+money(pay)+'</b></div></div>'
      :'<div class="s1"><span>You Pay</span><b>'+money(pay)+'</b></div>';
    return '<article class="c2"><div class="t2">'+t+'</div>'+
      '<button type="button" class="p2" data-open="'+id+'" aria-label="'+esc(oneLine(d.brand)+' details')+'">'+(photo(d)?thumbImg(photo(d)):'')+'</button>'+
      '<button type="button" class="n2" data-open="'+id+'">'+lines.map(esc).join('<br>')+'</button>'+(ttl(d)?'<div class="o2">'+esc(ttl(d))+'</div>':'<div class="o2"></div>')+
      '<div class="g2"></div><div class="rs">'+rows+'</div>'+sum+
      addBtn(d,'+ Add to Planner')+'</article>';
  }
  function drawV2(box,pub,promos,cats){
    var ch=$('chips'); if(ch) ch.hidden=true;
    var tops=pub.filter(function(d){return matchQ(d,'__top');}).map(function(d,i){return {d:d,i:i,b:best(d)};}).sort(function(a,b){return (b.b.pct-a.b.pct)||(a.b.net-b.b.net)||(a.i-b.i);}).map(function(o){return o.d;});
    var vids=tp.videos.map(function(u,i){var h=/^https?:/i.test(u)?u:'https://'+u;return '<a class="vb2" href="'+esc(h)+'" target="_blank" rel="noopener" data-vid="'+(i+1)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>Watch video'+(tp.videos.length>1?' '+(i+1):'')+'</a>';}).join('');
    var first=true; function c2(d){var tip=first&&Number(d.rewards_earned||0)>0;if(tip)first=false;return card2(d,tip);}
    var html='<p class="sub2">Plan your coupon trips faster with Coupon Math. <a href="/take-a-look">How it works ›</a></p>';
    if(tops.length) html+='<section class="b2"><div class="h2r"><h2><span class="st">★</span> Top Picks</h2>'+vids+'</div><div class="gr2">'+tops.map(c2).join('')+'</div></section>';
    if(promos.length) html+='<section class="b2 bp2"><div class="h2r"><h2><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#0050FC" d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2z"/></svg> Store Promos</h2></div><div class="promos pw pw1">'+promos.map(function(p){return '<div class="pwr">'+promoRow(p)+'</div>';}).join('')+'</div></section>';
    if(cats.length){
      if(v2cat!=='all'&&cats.indexOf(v2cat)<0) v2cat='all';
      html+='<h2 class="ad2">All deals</h2><div class="ch2" role="tablist"><button type="button" role="tab" data-c2="all" aria-selected="'+(v2cat==='all')+'" class="'+(v2cat==='all'?'on':'')+'">All</button>'+cats.map(function(c){return '<button type="button" role="tab" data-c2="'+esc(c)+'" aria-selected="'+(v2cat===c)+'" class="'+(v2cat===c?'on':'')+'">'+esc(label(c))+'</button>';}).join('')+'</div>';
      var list=v2cat==='all'?cats.reduce(function(a,c){return a.concat(pub.filter(function(d){return (d.category||'other')===c;}));},[]):pub.filter(function(d){return (d.category||'other')===v2cat;});
      html+='<section class="b2"><div class="gr2">'+list.map(c2).join('')+'</div></section>';
    }
    box.innerHTML=html; fitPromos();
  }
  function fitSq(){var r=document.querySelector('.sqs');if(!r)return;var hh=[].find.call(r.querySelectorAll('b'),function(b){return b.textContent==='Household';})||r.querySelector('b');if(!hh)return;var w=hh.parentNode.clientWidth-12;var s=innerWidth<=700?17:22;r.style.setProperty('--fs',s+'px');while(hh.getBoundingClientRect().width>w&&s>10){s-=.5;r.style.setProperty('--fs',s+'px');}}
  addEventListener('resize',function(){fitSq();});
  function draw(){
    var box=$('allDeals'); if(!box) return;
    if(NEW){
      var pub0=deals.filter(function(d){return d.published;});
      document.body.classList.toggle('v2',V2);
      var promos0=deals.filter(function(d){return d.mix&&d.mix.live!==false&&d.mix.dealIds&&d.mix.dealIds.length;});
      var cats0=[];pub0.forEach(function(d){var c=d.category||'other';if(cats0.indexOf(c)<0)cats0.push(c);});
      cats0.sort(function(a,b){var x=ORDER.indexOf(a),y=ORDER.indexOf(b);return (x<0?99:x)-(y<0?99:y);});
      if(V2){drawV2(box,pub0,promos0,cats0);return;}
      drawNew(box,pub0,promos0,cats0);return;
    }
    var pub=deals.filter(function(d){return d.published;});
    var promos=deals.filter(function(d){return d.mix&&d.mix.live!==false&&d.mix.dealIds&&d.mix.dealIds.length;});
    var cats=[];pub.forEach(function(d){var c=d.category||'other';if(cats.indexOf(c)<0)cats.push(c);});
    cats.sort(function(a,b){var x=ORDER.indexOf(a),y=ORDER.indexOf(b);return (x<0?99:x)-(y<0?99:y);});
    var ch=$('chips');
    // Nov 25: Top picks and Under $5 after All (same rules as the app's quick filters)
    var quick=[['__top','★ Top picks'],['__under5','Under $5']].filter(function(q){return pub.some(function(d){return matchQ(d,q[0]);});});
    if(ch) ch.innerHTML='<button type="button" data-c="all" class="'+(cat==='all'?'on':'')+'">All</button>'+quick.map(function(q){return '<button type="button" data-c="'+q[0]+'" class="'+(cat===q[0]?'on':'')+'">'+q[1]+'</button>';}).join('')+cats.map(function(c){return '<button type="button" data-c="'+esc(c)+'" class="'+(cat===c?'on':'')+'">'+esc(label(c))+'</button>';}).join('');
    var isQ=cat==='__top'||cat==='__under5';
    var list=cat==='all'?pub:isQ?pub.filter(function(d){return matchQ(d,cat);}):pub.filter(function(d){return (d.category||'other')===cat;});
    var shownPromos=cat==='all'?promos:isQ?[]:promos.filter(function(p){return p.mix.dealIds.some(function(id){return byId[id]&&(byId[id].category||'other')===cat;});});
    box.innerHTML='<div class="grid g4">'+shownPromos.map(promoCard).join('')+list.map(card).join('')+'</div>';
  }
  var ch0=$('chips');
  if(ch0) ch0.addEventListener('click',function(e){var b=e.target.closest('[data-c]');if(!b)return;cat=b.getAttribute('data-c');draw();track('home_chip',{c:cat});});
  var ad0=$('allDeals');
  if(ad0) ad0.addEventListener('click',function(e){
    var c2b=e.target.closest('[data-c2]'); if(c2b){v2cat=c2b.getAttribute('data-c2');draw();track('home_chip_v2',{c:v2cat});return;}
    if(e.target.closest('.eti')){var a=e.target.closest('.c2');if(a)a.classList.toggle('tipon');track('home_earn_info');return;}
    var s=e.target.closest('[data-sq]'); if(s){sq=s.getAttribute('data-sq');draw();track('home_cat',{c:sq});return;}
    if(e.target.closest('[data-tc]')){topCat=!topCat;tcSeen=true;try{localStorage.setItem('cm_tops_view','1');}catch(x){}draw();track('home_top_view',{by:topCat?'category':'best'});return;}
    if(e.target.closest('[data-va]')){viewAll=!viewAll;draw();track('home_view_all',{on:viewAll});if(viewAll){/* Dec 9: "All deals" moves up under the top bar */var h=document.querySelector('.shva'),nv=document.querySelector('.nav');if(h){var y=h.getBoundingClientRect().top+window.pageYOffset-((nv?nv.getBoundingClientRect().height:0)+8);window.scrollTo({top:Math.max(0,y),behavior:'smooth'});}}return;}
    if(e.target.closest('[data-topall]')){topAll=true;draw();track('home_top_all');/* Dec 9: scroll so the first deal that was hidden is at the top */var g=document.querySelector('.topg'),c5=g&&g.children[4],nv5=document.querySelector('.nav');if(c5){var y5=c5.getBoundingClientRect().top+window.pageYOffset-((nv5?nv5.getBoundingClientRect().height:0)+10);window.scrollTo({top:Math.max(0,y5),behavior:'smooth'});}return;}
    var v=e.target.closest('[data-vid]'); if(v){track('home_top_video',{n:v.getAttribute('data-vid')});}
  });

  // ── Pop-ups ────────────────────────────────────────────────────────────
  var root=document.createElement('div'); root.className='cmov'; root.hidden=true; document.body.appendChild(root);
  var lastFocus=null;
  function openBox(html,cls,name){
    lastFocus=document.activeElement;
    root.innerHTML='<div class="cmbox '+(cls||'')+'" role="dialog" aria-modal="true" aria-label="'+esc(name||'Deal')+'">'+html+'</div>';
    root.hidden=false; document.documentElement.classList.add('cmlock');
    var x=root.querySelector('[data-x]'); if(x) x.focus();
  }
  function closeBox(){root.hidden=true;root.innerHTML='';document.documentElement.classList.remove('cmlock');if(lastFocus&&lastFocus.focus)lastFocus.focus();}
  root.addEventListener('click',function(e){
    if(e.target===root||e.target.closest('[data-x]')){closeBox();return;}
    if(e.target.closest('[data-snotify]')){storesNotify();return;}
    if(e.target.closest('[data-scvs]')){closeBox();window.scrollTo({top:0,behavior:'smooth'});track('home_stores_cvs',{});return;}
    var a=e.target.closest('[data-add]'); if(a){addDeal(a.getAttribute('data-add'));return;}
    var g=e.target.closest('[data-go]'); if(g){go(g.getAttribute('data-go'));return;}
    var sh=e.target.closest('[data-share]'); if(sh){shareDeal(sh.getAttribute('data-share'));return;}
    var mg=e.target.closest('[data-mixgo]'); if(mg){openMix(mg.getAttribute('data-mixgo'),mg.getAttribute('data-pick'));}
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!root.hidden)closeBox();});
  // Dec 23: while a pop-up is open, Tab stays inside it
  function stops(){return [].filter.call(root.querySelectorAll('a[href],button,input,select,textarea,iframe,[tabindex="0"]'),function(n){return !n.disabled&&n.offsetParent;});}
  document.addEventListener('keydown',function(e){
    if(e.key!=='Tab'||root.hidden)return;
    var s=stops();if(!s.length)return;var a=document.activeElement,i=s.indexOf(a);
    if(i<0||(e.shiftKey&&i===0)||(!e.shiftKey&&i===s.length-1)){e.preventDefault();s[e.shiftKey?s.length-1:0].focus();}
  });
  document.addEventListener('focusin',function(e){if(root.hidden||root.contains(e.target))return;var s=stops();if(s.length)s[0].focus();});
  var X='<button type="button" class="cmx" data-x aria-label="Close">✕</button>';

  function lines(d){
    var cps=(d.coupons_list||[]).map(function(c){return '<div class="ln g"><span>'+esc(c.description||'Coupon')+'</span><b>-'+money(c.value)+'</b></div>';}).join('');
    return '<div class="ln"><span>Price</span><b>'+money(d.item_price)+'</b></div>'+cps;
  }
  // Dec 9: which store promo a deal belongs to (a promo deal can't be added alone)
  function promoOf(id){for(var i=0;i<deals.length;i++){var p=deals[i];if(p.mix&&p.mix.dealIds&&p.mix.dealIds.indexOf(id)>=0&&p.mix.live!==false)return p;}return null;}
  var SH='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  var weekLabel='';
  function isPromoCard(d){return !!(d&&d.deal_type==='spend_get'&&d.mix&&Array.isArray(d.mix.dealIds));}
  function openDeal(id,fromShare){
    var d=byId[id]; if(!d) return;
    if(isPromoCard(d)){openMix(d.id);return;}
    var note=d.notes?'<div class="nt">'+esc(d.notes)+'</div>':'';
    var pr=promoOf(d.id);
    var head=fromShare?'<div class="cmlg"><img src="/icon.png" alt=""><div><b>Coupon <span>Math</span></b><small>CVS deals this week'+(weekLabel?' · '+esc(weekLabel):'')+'</small></div>'+X+'</div>':'<div class="cmhd"><span></span>'+X+'</div>';
    // Jan 1 (Batch 3): a deal shared from Upcoming (its week hasn't started) can't be added yet, promo deal or not
    // Jan 1: a plain date week_start ("2027-01-03") is New York midnight, not UTC midnight
    var wsPlain=d.week_start&&/^\d{4}-\d{2}-\d{2}$/.test(String(d.week_start));
    var nyToday=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'});
    var soon=d.week_start&&(wsPlain?String(d.week_start)>nyToday:Date.parse(d.week_start)>Date.now());
    var sday=soon?(wsPlain?new Date(d.week_start+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'long',timeZone:'UTC'}):new Date(d.week_start).toLocaleDateString('en-US',{weekday:'long',timeZone:'America/New_York'})):'';
    var btn=soon?'<div class="cmend"><b>Coming '+esc(sday)+'</b><span>This deal can be added to your Planner once its week starts.</span></div>'
      :pr?'<div class="cmpr"><b>'+esc(pr.mix.promoName||oneLine(pr.brand))+'</b><span>'+esc(offerOf(pr))+'</span><small>Mix &amp; match with other deals in this promo</small></div>'+
      '<button type="button" class="cmbtn" data-mixgo="'+esc(pr.id)+'" data-pick="'+esc(d.id)+'">+ Add in Mix &amp; match</button>'
      :'<button type="button" class="cmbtn" data-add="'+esc(d.id)+'">Add to my planner</button>';
    // Dec 29 (2): the app's new deal details: share at the top, tag, photo, name (one line per brand line) and the two
    // titles with a dot, all centered; price box with PRICE / coupons, then Earn | You Pay
    var bl=String(d.brand||'').split('\n').map(function(x){return x.trim();}).filter(Boolean);
    var ttl=[d.title,d.title2].map(function(x){return String(x||'').trim();}).filter(Boolean).join(' · ');
    var tg=tagList(d).filter(function(o){return !/^\W*top\s*picks?\W*$/i.test(o.x)&&!/\bbogo\b/i.test(o.x);});
    var tgh=tg.length?'<div class="dvtg">'+tg.map(function(o){var c=/^#[0-9a-f]{6}$/i.test(o.c)?o.c:'#3B63E8';return '<span style="color:'+ink(c)+';background:'+c+'22">'+(/money\s*maker/i.test(o.x)?MMI:'')+esc(o.x)+'</span>';}).join('')+'</div>':'';
    var cps2=(d.coupons_list||[]).map(function(c){return '<div class="dvr"><span>'+esc(String(c.description||'Coupon').toUpperCase())+'</span><b class="g">-'+money(c.value)+'</b></div>';}).join('');
    var sum=d._noPay?(d.rewards_earned>0?'<div class="dvs one"><small class="e">Earn</small><b class="e">'+money(d.rewards_earned)+'</b></div>':'')
      :d.rewards_earned>0?'<div class="dvs"><div><small class="e">Earn</small><b class="e">'+money(d.rewards_earned)+'</b></div><i></i><div><small>You Pay</small><b>'+money(d.final_price)+'</b></div></div>'
      :'<div class="dvs one"><small>You Pay</small><b>'+money(d.final_price)+'</b></div>';
    var head2=fromShare?head:'<div class="cmhd dvh"><button type="button" class="dvsh" data-share="'+esc(d.id)+'" aria-label="Share this deal">'+SH+'</button>'+X+'</div>';
    openBox(head2+(fromShare?'<div class="dvh2"><button type="button" class="dvsh" data-share="'+esc(d.id)+'" aria-label="Share this deal">'+SH+'</button></div>':'')+
      '<div class="dv2">'+tgh+'<div class="dvph">'+(photo(d)?'<img src="'+esc(photo(d))+'" alt="">':'')+'</div>'+
      '<div class="dvnm">'+bl.map(esc).join('<br>')+'</div>'+(ttl?'<div class="dvof">'+esc(ttl)+'</div>':'')+'</div>'+
      note+(Number(d.item_price)>0||cps2||sum?'<div class="dvbox">'+(Number(d.item_price)>0?(function(){var b=bogoOf(d);return '<div class="dvr"><span>PRICE</span><b>'+money(b?b.full:d.item_price)+'</b></div>'+(b?'<div class="dvr bgl"><span>'+esc(b.label.toUpperCase())+'</span><b>−'+money(b.off)+'</b></div>':'');})():'')+cps2+sum+'</div>':'')+
      btn+(fromShare?'<button type="button" class="cmsee" data-x>See all of this week\'s deals ›</button>':''),'deal',oneLine(d.brand)||d.title);
    if(!fromShare) track('home_deal_open',{id:d.id}); // Jan 1: a shared link counts once (shared_deal_open)
  }
  // Share: phones = the phone's share menu, computers = copy the link
  function shareDeal(id){
    var d=byId[id]; if(!d) return;
    var url='https://couponmath.com/?deal='+encodeURIComponent(id);
    var title=oneLine(d.brand)+(d.title?' · '+d.title:'');
    var phone=matchMedia('(pointer:coarse)').matches;
    
    if(phone&&navigator.share){navigator.share({title:title,url:url}).then(function(){track('site_deal_share',{id:id,how:'share'});},function(){});return;}
    var done=function(){track('site_deal_share',{id:id,how:'copy'});var t=document.createElement('div');t.className='cmtoast';t.textContent='Link copied';document.body.appendChild(t);setTimeout(function(){t.remove();},1800);};
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(done,function(){prompt('Copy this link',url);});}else{prompt('Copy this link',url);}
  }
  // The sign-up sheet: the deal as it will look in the Planner, then Sign up and add deal
  function addDeal(id){
    var d=byId[id]; if(!d) return;
    savePending(id);
    // Already signed in on this browser: straight to the app, which adds it
    if(signedIn()){try{localStorage.setItem(PENDING,JSON.stringify({kind:'deal',dealId:id,at:Date.now(),src:'site'}));}catch(e){}track('home_add',{id:id,signed:1});closeBox();var g=document.createElement('div');g.className='cmgo';g.innerHTML='<img src="/icon.png" alt=""><b>Adding to your Planner</b><small>Opening Coupon Math…</small><i></i>';document.body.appendChild(g);setTimeout(function(){location.href='/app/';},900);return;}
    var cps=(d.coupons_list||[]).map(function(c){return '<div class="ln g"><span>'+esc(c.description||'Coupon')+'</span><b>-'+money(c.value)+'</b></div>';}).join('');
    openBox('<div class="cmhd"><span class="ey">PREVIEW OF YOUR PLANNER</span>'+X+'</div>'+
      '<div class="cmpv"><div class="cmpvl"><div class="cmpvp">'+(photo(d)?'<img src="'+esc(photo(d))+'" alt="">':'')+'</div>'+
      (d.rewards_earned>0?'<div class="cmpve"><small>Earn</small><b>'+money(d.rewards_earned)+'</b></div>':'')+'</div>'+
      '<div class="cmpvr"><div class="br">'+esc(oneLine(d.brand))+'</div>'+(ttl(d)?'<div class="of">'+esc(ttl(d))+'</div>':'')+
      (Number(d.item_price)>0?'<div class="ln"><span class="pc">Price<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span><b>'+money(d.item_price)+'</b></div>':'')+cps+
      (d._noPay?'':'<div class="ln tt"><span>TOTAL</span><b>'+money(d.final_price)+'</b></div>')+'</div></div>'+
      '<button type="button" class="cmbtn" data-go="sign-up">Sign up and add deal</button>'+
      '<div class="alt">Already have an account? <button type="button" data-go="sign-in">Sign in</button></div>','sheet','Preview of your Planner');
    track('home_add',{id:id});
  }
  var pendingId=null;
  function savePending(id){pendingId=id;}
  function go(to){
    try{if(pendingId)localStorage.setItem(PENDING,JSON.stringify({kind:'deal',dealId:pendingId,at:Date.now(),src:'site'}));}catch(e){}
    track('home_sheet_go',{to:to});
    location.href='/app/'+to;
  }
  // Mix & match: the app's screen in a window over the site
  function openMix(id,pick,quiet){
    var p=byId[id]; if(!p) return;
    openBox('<div class="cmhd mx"><span class="mt">Mix &amp; match</span>'+X+'</div>'+
      '<div class="mxw"><div class="mxl">Loading…</div><iframe title="Mix &amp; match" src="/app/mix/'+encodeURIComponent(id)+(pick?'?pick='+encodeURIComponent(pick):'')+'"></iframe></div>','mix','Mix & match');
    var f=root.querySelector('iframe'), l=root.querySelector('.mxl');
    if(f) f.addEventListener('load',function(){setTimeout(function(){if(l)l.style.display='none';},900);});
    if(!quiet) track('home_mix_open',{id:id,pick:pick||null}); // a shared link counts once (shared_deal_open)
  }
  document.addEventListener('click',function(e){
    if(!root.hidden&&root.contains(e.target)) return;
    var o=e.target.closest('[data-open]'); if(o){openDeal(o.getAttribute('data-open'));return;}
    var a=e.target.closest('[data-add]'); if(a){addDeal(a.getAttribute('data-add'));return;}
    var m=e.target.closest('[data-mix]'); if(m){openMix(m.getAttribute('data-mix'),m.getAttribute('data-pick'));}
  });
  document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[data-mix]')){e.preventDefault();openMix(e.target.getAttribute('data-mix'),e.target.getAttribute('data-pick'));}});

  // Jan 1 (Batch 3): never Only-for-my-haul or custom deals
  // Batch 8: a failed read (no connection) rejects, so it's never mistaken for "This deal has ended"
  function getDeal(id){return fetch(BASE+'deals?select='+FIELDS+'&id=eq.'+encodeURIComponent(id)+'&is_custom=eq.false&haul_only=is.false',H).then(function(r){if(!r.ok)throw new Error('load');return r.json();}).then(function(r){return Array.isArray(r)&&r[0]?prep(r[0]):null;});}
  function failBox(){
    openBox('<div class="cmend"><b>This deal couldn\'t load</b><span>Check your connection and try again in a moment.</span></div>'+
      '<button type="button" class="cmbtn" data-x>OK</button>','deal','This deal couldn\'t load');
  }
  function isLive(d){var n=Date.now();return !!d&&(d.published||(d.mix&&d.mix.live===true))&&(!d.week_start||Date.parse(d.week_start)<=n)&&(!d.expires_at||Date.parse(d.expires_at)>n);}
  function endedBox(d){
    var head='<div class="cmlg"><img src="/icon.png" alt=""><div><b>Coupon <span>Math</span></b><small>CVS deals this week'+(weekLabel?' · '+esc(weekLabel):'')+'</small></div><button type="button" class="cmx" data-x aria-label="Close">✕</button></div>';
    var bl=d?String(d.brand||'').split('\n').map(function(x){return x.trim();}).filter(Boolean):[];
    openBox(head+'<div class="dv2">'+(d&&photo(d)?'<div class="dvph"><img src="'+esc(photo(d))+'" alt=""></div>':'')+
      (bl.length?'<div class="dvnm">'+bl.map(esc).join('<br>')+'</div>':'')+'</div>'+
      '<div class="cmend"><b>This deal has ended</b><span>See what\'s on sale this week instead.</span></div>'+
      '<button type="button" class="cmbtn" data-x>See all of this week\'s deals ›</button>','deal','This deal has ended');
    track('shared_deal_ended',{id:d?d.id:null});
  }
  // Ended deals can't be read with the public key, so the "running another week" link comes from carried_in_pairs()
  // (only pairs whose newer version is published); follow it (a few hops) to the version that's live now
  function carriedTo(sid){
    return fetch(BASE+'rpc/carried_in_pairs',{method:'POST',headers:{apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json'},body:'{}'})
      .then(function(r){if(!r.ok)throw new Error('load');return r.json();}).then(function(rows){
        var m={};(Array.isArray(rows)?rows:[]).forEach(function(p){m[p.from_id]=p.to_id;});
        var id=sid,hops=0;while(m[id]&&hops<6){id=m[id];hops++;}
        return hops?id:null;
      });
  }
  function openShared(sid){
    // Jan 1 (Batch 8): a shared store promo card opens its Mix & match window (not the deal pop-up with Add to my planner)
    var show=function(d){byId[d.id]=d;if(isPromoCard(d)&&isLive(d))openMix(d.id,null,true);else openDeal(d.id,true);track('shared_deal_open',{id:sid,shown:d.id});}; // a promo not live yet = the "Coming Sunday" pop-up
    var d0=byId[sid];
    if(d0&&isLive(d0)){show(d0);return;}
    (d0?Promise.resolve(d0):getDeal(sid)).then(function(d){
      if(d&&(isLive(d)||!(d.expires_at&&Date.parse(d.expires_at)<=Date.now()))){show(d);return;} // this week or coming up
      // Jan 1 (Batch 3): follow the deal's own carry_next first (store promo deals are live through mix.live, and
      // carried_in_pairs only pairs published deals); then carried_in_pairs
      var hop=function(x,n){
        if(!x||!x.carry_next||n>=6)return Promise.resolve(null);
        return (byId[x.carry_next]?Promise.resolve(byId[x.carry_next]):getDeal(x.carry_next)).then(function(y){
          if(!y)return null;if(isLive(y))return y;return hop(y,n+1);
        });
      };
      hop(d,0).then(function(live){
        if(live){show(live);return;}
        carriedTo(sid).then(function(to){
          if(!to){endedBox(d);return;}
          (byId[to]?Promise.resolve(byId[to]):getDeal(to)).then(function(n){if(n&&isLive(n))show(n);else endedBox(d);},failBox);
        },failBox);
      },failBox);
    },failBox);
  }
  function weekShort(w){var m=String(w||'').match(/^([A-Za-z]{3}) (\d+)\s*[–-]\s*([A-Za-z]{3}) (\d+)$/);return m?(m[1]===m[3]?m[1]+' '+m[2]+' – '+m[4]:w):w;}
  var now=new Date().toISOString();
  // Jan 1 (Batch 3): reload when the store week changes or a shown deal has ended while the tab stayed open
  // (checked when the tab comes back and once a minute; never while a pop-up is open)
  var loadWeek=nyWeekKey();
  function stale(){if(nyWeekKey()!==loadWeek)return true;var n=Date.now();for(var i=0;i<deals.length;i++){var e=deals[i].expires_at;if(e&&Date.parse(e)<=n)return true;}return false;}
  function maybeReload(){if(document.visibilityState==='hidden'||!root.hidden)return;if(stale()){try{var u=new URL(location.href);if(u.searchParams.has('deal')){u.searchParams.delete('deal');history.replaceState(null,'',u.pathname+u.search+u.hash);}}catch(e){}try{sessionStorage.setItem('cm_auto_reload','1');}catch(e){}location.reload();}}
  document.addEventListener('visibilitychange',maybeReload);window.addEventListener('focus',maybeReload);setInterval(maybeReload,60000);
  var FIELDS='id,deal_type,brand,title,title2,deal_tag,deal_tag_custom,deal_tag_color,item_price,items_detail,final_price,coupon_value,rewards_earned,coupons_list,image_url,category,week_label,week_start,expires_at,carry_next,upcoming_hide,store,sort_order,mix,published,notes,link_url';
  var q=BASE+'deals?select='+FIELDS+
    '&is_custom=eq.false&haul_only=is.false&or=(published.eq.true,mix.not.is.null)&week_start=lte.'+encodeURIComponent(now)+'&expires_at=gt.'+encodeURIComponent(now)+'&order=sort_order.asc';
  var ad=$('allDeals');
  // Jan 1 (Hannah): the website keeps today's look even when the app switches everyone to the new layout; ?layout=new still previews it
  var lyLoad=Promise.resolve();
  var tpLoad=NEW?fetch(BASE+'app_content?key=eq.top_picks_videos&select=content',H).then(function(r){return r.json();}).then(function(r){try{var all=JSON.parse(r[0].content)||{};var w=all[nyWeekKey()]||{};tp={videos:[w.v1,w.v2].filter(Boolean),order:w.order||[]};}catch(e){}}).catch(function(){}):Promise.resolve();
  Promise.all([fetch(q,H).then(function(r){return r.json();}),tpLoad,lyLoad]).then(function(res){var rows=res[0];
    deals=(Array.isArray(rows)?rows:[]).map(prep);
    deals.forEach(function(d){byId[d.id]=d;});
    var pub=deals.filter(function(d){return d.published;});
    if(pub.length){
      // Jan 1: the week shown comes from the newest week's deal (an older deal given a later end date keeps its old label)
      var nw=pub.reduce(function(a,d){return String(d.week_start||'')>String(a.week_start||'')?d:a;},pub[0]);
      var wl=nw.week_label||'';
      weekLabel=weekShort(wl);
      if($('dwk')) $('dwk').textContent=wl;
      if($('dwks')) $('dwks').textContent=weekShort(wl);
      var st=$('dstore'); if(st&&nw.store) st.textContent=nw.store;
      draw();
    } else if(ad) ad.innerHTML='<div class="empty">This week\'s deals are coming soon.</div>';
    // Dec 8: a shared deal (couponmath.com/?deal=<id>) opens its pop-up right away
    // Jan 1 (#47, #48): also while nothing is published yet; an ended deal jumps to its running-another-week version when
    // that one is live, otherwise "This deal has ended" (no Add button)
    try{var sid=new URLSearchParams(location.search).get('deal'); if(sid) openShared(sid);}catch(e){}
  }).catch(function(){if(ad)ad.innerHTML='<div class="empty">Deals couldn\'t load. Try again in a moment.</div>';
    // Jan 1 (Batch 8): a shared ?deal= link still opens (getDeal fetches it by itself)
    try{var sid2=new URLSearchParams(location.search).get('deal'); if(sid2) openShared(sid2);}catch(e){}});
})();

// Dec 29: a floating "↑ Back to top" on the right (a little in from the edge), on computers and phones; it shows once
// they've scrolled down and hides at the top. Replaces the phones' round ˅ / ˄ arrow.
(function(){
  if(!document.body||!document.body.classList.contains('dealsPage'))return;
  var b=document.createElement('button');b.type='button';b.className='btop';b.setAttribute('aria-label','Back to top');
  // Dec 29 (2): an arrow in a circle, "Back to top" in gray under it; sits higher so it never covers the footer links
  b.innerHTML='<span class="bc"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"/></svg></span><span class="bl">Back to top</span>';
  function place(){var g=document.querySelector('.gbar'),gb=24;if(g){var r=g.getBoundingClientRect();if(r.height&&getComputedStyle(g).display!=='none'&&r.top<window.innerHeight)gb=Math.max(24,window.innerHeight-r.top+12);}b.style.bottom=(gb+70)+'px';}
  // Dec 29 (2): only once they reach the bottom of the page
  function onScroll(){place();var h=document.documentElement.scrollHeight;b.classList.toggle('on',window.pageYOffset>window.innerHeight*0.8&&window.pageYOffset+window.innerHeight>=h-260);}
  b.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});try{if(window.cmTrack)window.cmTrack('home_back_top',{});}catch(e){}});
  document.body.appendChild(b);window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',place);place();onScroll();
})();
