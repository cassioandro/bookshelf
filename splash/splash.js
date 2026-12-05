/* iOS home-screen app: the first layout can come out one status bar short, leaving a black strip at the bottom.
   In the home-screen app, full-screen layers take the whole screen height instead. */
(function(){
  /* iOS can leave the whole page shifted up (after the keyboard, or on launch), which opens a gap at the bottom.
     The page never scrolls by design, so put it back at the top whenever that happens and no field is being typed in. */
  var r = document.documentElement;
  function typing(){ var a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
  function top0(){ if (typing()) return; if (window.scrollY || window.pageYOffset || r.scrollTop || (document.body && document.body.scrollTop)) { window.scrollTo(0, 0); r.scrollTop = 0; if (document.body) document.body.scrollTop = 0; } }
  function soon(){ setTimeout(top0, 60); setTimeout(top0, 350); }
  ['pageshow', 'focusout', 'orientationchange', 'resize', 'load'].forEach(function(e){ addEventListener(e, soon); });
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) soon(); });
  if (window.visualViewport) visualViewport.addEventListener('resize', soon);
  setTimeout(top0, 200); setTimeout(top0, 800);

  var sa = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  if (!sa) return;
  var st = document.createElement('style');
  st.textContent = 'html,body{height:var(--fh,100lvh)}.bg,.app,.cvx,.lib,.sh,#bs-splash{bottom:auto!important;height:var(--fh,100lvh)!important}';
  document.head.appendChild(st);
  function f(){ var h = innerHeight; if (innerWidth === screen.width && innerHeight >= innerWidth) h = Math.max(h, screen.height); r.style.setProperty('--fh', h + 'px'); }
  f(); addEventListener('resize', f); addEventListener('pageshow', f);
  addEventListener('orientationchange', function(){ setTimeout(f, 300); });
  setTimeout(f, 120); setTimeout(f, 600);
})();

/* keyboard: while typing in search, keep the bottom bar (search and its buttons) just above the iOS keyboard */
(function(){
  var vv = window.visualViewport; if (!vv) return;
  function lift(){ var b = document.querySelector('.bot'); if (!b) return; var a = document.activeElement;
    if (!(a && a.id === 'q')) { b.style.transform = ''; return; }
    b.style.transition = 'none'; b.style.transform = '';
    var sp = document.getElementById('sp') || b, over = sp.getBoundingClientRect().bottom + 12 - (vv.offsetTop + vv.height);
    b.style.transition = 'transform .18s ease-out'; b.style.transform = over > 1 ? 'translateY(' + (-Math.round(over)) + 'px)' : ''; }
  vv.addEventListener('resize', lift); vv.addEventListener('scroll', lift);
  document.addEventListener('focusin', function(){ setTimeout(lift, 60); setTimeout(lift, 400); });
  document.addEventListener('focusout', function(){ setTimeout(lift, 60); });
})();

/* Bookshelf opening animation (2 s). Shown once per app launch, then fades into the app. */
(function(){
  if (window.__bsSplash) return; window.__bsSplash = 1;
  var css = '#bs-splash{position:fixed;inset:0;z-index:2147483000;background:#FCDBBA;display:flex;align-items:center;justify-content:center;overflow:hidden;transition:opacity .35s ease}'
    + '#bs-splash.bs-out{opacity:0;pointer-events:none}'
    + '#bs-stage{position:relative;width:1088px;height:1920px;flex:none;opacity:0}'
    + '#bs-stage img,#bs-stage .bs-abs{position:absolute;display:block}'
    + '#bs-stage .bs-l{opacity:0;transform-origin:50% 100%}'
    + '#bs-steam path{fill:none;stroke:#1C3DAA;stroke-width:8;stroke-linecap:round;opacity:0}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var root = document.createElement('div'); root.id = 'bs-splash'; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<div id="bs-stage">' + "<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\"><filter id=\"bs-rough\" x=\"-20%\" y=\"-20%\" width=\"140%\" height=\"140%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.04\" numOctaves=\"2\" seed=\"3\" result=\"n\"/><feDisplacementMap in=\"SourceGraphic\" in2=\"n\" scale=\"5\"/></filter></svg>\n<img src=\"splash/base.webp\" alt=\"\" style=\"left:0;top:0;width:1088px;height:1920px\">\n<svg class=\"bs-abs\" id=\"bs-steam\" style=\"left:0;top:0\" width=\"1088\" height=\"1920\" aria-hidden=\"true\"><g filter=\"url(#bs-rough)\">\n        <path id=\"bs-s1\" d=\"M888 836 C872 812 904 796 888 772 C872 748 904 732 890 706\"/>\n        <path id=\"bs-s2\" d=\"M921 830 C905 808 937 792 921 770 C907 750 935 738 923 720\"/>\n        <path id=\"bs-s3\" d=\"M904 834 C890 814 918 800 905 782 C893 764 917 752 906 738\"/>\n      </g></svg>\n<img id=\"bs-z1\" src=\"splash/Z.webp\" alt=\"\" style=\"left:700px;top:1150px;width:95px;height:82px\">\n<img id=\"bs-z2\" src=\"splash/Z.webp\" alt=\"\" style=\"left:700px;top:1150px;width:95px;height:82px;opacity:0\">\n<svg class=\"bs-abs\" style=\"left:0;top:0\" width=\"1088\" height=\"1920\" aria-hidden=\"true\"><g fill=\"none\" stroke-linecap=\"round\" filter=\"url(#bs-rough)\">\n      <g class=\"pf\" id=\"bs-pf1\" opacity=\"0\"><path d=\"M580 742 Q628.2 673.4 655.9 674.4\" stroke=\"#1C3DAA\" stroke-width=\"18\"/><path d=\"M580 742 Q628.2 673.4 655.9 674.4\" stroke=\"#FBF1E2\" stroke-width=\"10\"/></g>\n      <g class=\"pf\" id=\"bs-pf2\" opacity=\"0\"><path d=\"M580 742 Q597.5 680.6 619.0 660.0\" stroke=\"#1C3DAA\" stroke-width=\"18\"/><path d=\"M580 742 Q597.5 680.6 619.0 660.0\" stroke=\"#FBF1E2\" stroke-width=\"10\"/></g>\n      <g class=\"pf\" id=\"bs-pf3\" opacity=\"0\"><path d=\"M580 742 Q570.8 690.8 582.0 655.9\" stroke=\"#1C3DAA\" stroke-width=\"18\"/><path d=\"M580 742 Q570.8 690.8 582.0 655.9\" stroke=\"#FBF1E2\" stroke-width=\"10\"/></g>\n      <g class=\"pf\" id=\"bs-pf4\" opacity=\"0\"><path d=\"M580 742 Q551.2 688.8 547.2 660.0\" stroke=\"#1C3DAA\" stroke-width=\"18\"/><path d=\"M580 742 Q551.2 688.8 547.2 660.0\" stroke=\"#FBF1E2\" stroke-width=\"10\"/></g>\n      <g class=\"pf\" id=\"bs-pf5\" opacity=\"0\"><path d=\"M580 742 Q530.8 699.1 522.5 672.3\" stroke=\"#1C3DAA\" stroke-width=\"18\"/><path d=\"M580 742 Q530.8 699.1 522.5 672.3\" stroke=\"#FBF1E2\" stroke-width=\"10\"/></g>\n      <g class=\"pf\" id=\"bs-pf6\" opacity=\"0\"><path d=\"M580 742 Q524.6 706.2 502.0 690.8\" stroke=\"#1C3DAA\" stroke-width=\"18\"/><path d=\"M580 742 Q524.6 706.2 502.0 690.8\" stroke=\"#FBF1E2\" stroke-width=\"10\"/></g>\n      </g></svg>\n<img id=\"bs-tail\" src=\"splash/T.webp\" alt=\"\" style=\"left:648px;top:1348px;width:172px;height:94px;transform-origin:164px 42px\">\n<img class=\"bs-l\" src=\"splash/L0.webp\" alt=\"\" style=\"left:172px;top:1553px;width:149px;height:183px\"><img class=\"bs-l\" src=\"splash/L1.webp\" alt=\"\" style=\"left:317px;top:1601px;width:90px;height:109px\"><img class=\"bs-l\" src=\"splash/L2.webp\" alt=\"\" style=\"left:402px;top:1596px;width:88px;height:107px\"><img class=\"bs-l\" src=\"splash/L3.webp\" alt=\"\" style=\"left:489px;top:1548px;width:90px;height:161px\"><img class=\"bs-l\" src=\"splash/L4.webp\" alt=\"\" style=\"left:573px;top:1591px;width:73px;height:117px\"><img class=\"bs-l\" src=\"splash/L5.webp\" alt=\"\" style=\"left:644px;top:1551px;width:88px;height:156px\"><img class=\"bs-l\" src=\"splash/L6.webp\" alt=\"\" style=\"left:727px;top:1605px;width:82px;height:107px\"><img class=\"bs-l\" src=\"splash/L7.webp\" alt=\"\" style=\"left:808px;top:1560px;width:38px;height:155px\"><img class=\"bs-l\" src=\"splash/L8.webp\" alt=\"\" style=\"left:841px;top:1548px;width:98px;height:177px\">\n<img id=\"bs-ul\" src=\"splash/U.webp\" alt=\"\" style=\"left:370px;top:1722px;width:380px;height:63px;clip-path:inset(0 100% 0 0)\">" + '</div>';
  document.body.insertBefore(root, document.body.firstChild);
  var stage = document.getElementById('bs-stage'), $ = function(id){ return document.getElementById('bs-' + id); };
  function fit(){ var s = Math.min(innerWidth/1088, innerHeight/1920); stage.style.transform = 'scale(' + s + ')'; }
  fit(); addEventListener('resize', fit);
  var done = false, anims = [];
  function finish(){ if (done) return; done = true; root.classList.add('bs-out');
    setTimeout(function(){ anims.forEach(function(a){ a.cancel(); }); root.remove(); st.remove(); removeEventListener('resize', fit);
      document.dispatchEvent(new Event('splashdone')); }, 380); }
  root.addEventListener('click', finish);           /* tap to skip */
  var A = function(el, kf, o){ var a = el.animate(kf, Object.assign({fill:'both', easing:'cubic-bezier(.2,.7,.2,1)'}, o)); anims.push(a); return a; };

  /* sound: soft page flick. Browsers only allow it if audio is already unlocked, so it is often silent at launch. */
  var ctx = null;
  try { var C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); } catch (e) {}
  function pageFlip(t){ /* light, thin paper flick: soft, short, not hissy */
    var c=ctx, dur=0.24, len=Math.floor(c.sampleRate*dur), b=c.createBuffer(1,len,c.sampleRate), d=b.getChannelData(0), last=0;
    for(var i=0;i<len;i++){ last=last*0.45+(Math.random()*2-1)*0.55; d[i]=last; }   /* pinkish noise */
    var s=c.createBufferSource(); s.buffer=b;
    var f=c.createBiquadFilter(); f.type='bandpass'; f.Q.value=0.8;
    f.frequency.setValueAtTime(1800,t); f.frequency.linearRampToValueAtTime(2600,t+0.1); f.frequency.linearRampToValueAtTime(2000,t+dur);
    var lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=4200;
    var g=c.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.06,t+0.06);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    s.connect(f); f.connect(lp); lp.connect(g); g.connect(c.destination); s.start(t); s.stop(t+dur+0.02);
  }

  function start(){
    if (!stage.animate) return finish();
    if (ctx && ctx.state === 'running') { try { pageFlip(ctx.currentTime + 0.52); } catch (e) {} }
    A(stage, [{opacity:0}, {opacity:1}], {duration:320});
    ['s1','s2','s3'].forEach(function(id, i){ var p = $(id), L = p.getTotalLength(); p.style.strokeDasharray = L;
      A(p, [{strokeDashoffset:L, opacity:0, transform:'translateY(6px)'}, {strokeDashoffset:0, opacity:1, offset:.45},
            {strokeDashoffset:-L*0.55, opacity:0, transform:'translateY(-26px)'}], {duration:2400, delay:-900+i*800, iterations:Infinity, easing:'ease-in-out'}); });
    A($('z1'), [{opacity:1, transform:'translate(0,0) scale(1)'}, {opacity:1, offset:.35}, {opacity:0, transform:'translate(14px,-60px) scale(1.2)'}], {duration:2200, delay:150, iterations:Infinity, easing:'ease-in-out'});
    A($('z2'), [{opacity:0, transform:'translate(0,6px) scale(.6)'}, {opacity:1, offset:.3, transform:'translate(0,0) scale(.9)'}, {opacity:0, transform:'translate(18px,-70px) scale(1.25)'}], {duration:2200, delay:1250, iterations:Infinity, easing:'ease-in-out'});
    for (var k = 1; k <= 6; k++) A($('pf' + k), [{opacity:1}, {opacity:1}], {duration:85, delay:520 + (k-1)*85, fill:'none', easing:'linear'});
    A($('tail'), [{transform:'rotate(0)'}, {transform:'rotate(7deg)', offset:.35}, {transform:'rotate(-3deg)', offset:.7}, {transform:'rotate(0)'}], {duration:480, delay:760, easing:'ease-in-out'});
    var ls = root.querySelectorAll('.bs-l');
    for (var i = 0; i < ls.length; i++) A(ls[i], [{opacity:0, transform:'translateY(-70px) scale(.55) rotate(-6deg)'},
      {opacity:1, offset:.55, transform:'translateY(10px) scale(1.06,.94) rotate(2deg)'}, {opacity:1, offset:.8, transform:'translateY(-4px) scale(.98,1.02)'},
      {opacity:1, transform:'translateY(0) scale(1)'}], {duration:380, delay:880 + i*55, easing:'cubic-bezier(.3,.6,.4,1)'});
    A($('ul'), [{clipPath:'inset(0 100% 0 0)'}, {clipPath:'inset(0 0 0 0)'}], {duration:340, delay:1430, easing:'cubic-bezier(.6,0,.3,1)'});
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) anims.forEach(function(a){ if (a.effect.getTiming().iterations !== Infinity) a.finish(); else a.cancel(); });
    setTimeout(finish, 2100);
  }
  /* wait for the picture (from cache after the first launch); give up quickly if it is slow */
  var base = stage.querySelector('img'), started = false;
  function go(){ if (!started) { started = true; start(); } }
  if (base.complete && base.naturalWidth) go(); else { base.addEventListener('load', go); base.addEventListener('error', finish); }
  setTimeout(function(){ if (!started) finish(); }, 1500);
})();
