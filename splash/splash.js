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

/* Opening screen: static BookOrbis logo for 1 s, then fades into the app. Tap to skip. */
(function(){
  if (window.__bsSplash) return; window.__bsSplash = 1;
  var css = '#bs-splash{position:fixed;inset:0;z-index:2147483000;background:#050505;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;transition:opacity .3s ease}'
    + '#bs-splash.bs-out{opacity:0;pointer-events:none}'
    + '#bs-splash img{width:min(42vw,180px);height:auto;aspect-ratio:1;display:block}'
    + '#bs-splash b{font:300 30px/1 "Inter Tight",-apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif;letter-spacing:.02em;color:#fff}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var root = document.createElement('div'); root.id = 'bs-splash'; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<img src="splash/logo.webp" alt=""><b>BookOrbis</b>';
  document.body.insertBefore(root, document.body.firstChild);
  var done = false;
  function finish(){ if (done) return; done = true; root.classList.add('bs-out');
    setTimeout(function(){ root.remove(); st.remove(); document.dispatchEvent(new Event('splashdone')); }, 320); }
  root.addEventListener('click', finish);           /* tap to skip */
  setTimeout(finish, 1000);
})();
