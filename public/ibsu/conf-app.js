/* ============================================================
   IBSU CONFERENCES — shared behaviour
   Parallax · scroll-reveal · hero load-in · sticky header ·
   mobile drawer · EN/GE language · countdown · external ↗.
   Standalone sub-sites (IRCEELT + Silk Road); NOT part of the
   main menu IA.
   ============================================================ */
(function(){
  var root = document.documentElement;
  root.classList.add('has-js');

  /* ---------- language (EN/GE) ---------- */
  var KEY = 'ibsu-conf-lang';
  function setLang(l){
    var ge = (l === 'ge');
    if(ge) root.classList.add('ge'); else root.classList.remove('ge');
    try{ localStorage.setItem(KEY, l); }catch(e){}
    document.querySelectorAll('[data-lang-toggle]').forEach(function(b){
      b.textContent = ge ? 'EN' : 'ქარ';
      b.dataset.lang = l;
    });
    root.lang = ge ? 'ka' : 'en';
    if(window.IBSU_markExternal) window.IBSU_markExternal();
  }
  var saved = 'en';
  try{ saved = localStorage.getItem(KEY) || 'en'; }catch(e){}

  /* ---------- header solid on scroll ---------- */
  var head = document.querySelector('.chead');
  function onScroll(){
    if(head) head.classList.toggle('solid', window.scrollY > 40);
    parallax();
  }

  /* ---------- parallax ---------- */
  var pxEls = [];
  function collectPx(){ pxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]')); }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function parallax(){
    if(reduce) return;
    var vh = window.innerHeight;
    pxEls.forEach(function(el){
      var speed = parseFloat(el.dataset.parallax) || 0.2;
      var r = el.getBoundingClientRect();
      if(r.bottom < -200 || r.top > vh + 200) return;
      var centre = r.top + r.height/2 - vh/2;
      el.style.transform = 'translate3d(0,' + (-centre * speed).toFixed(1) + 'px,0)';
    });
  }

  /* ---------- reveal on scroll ---------- */
  function initReveal(){
    var els = document.querySelectorAll('[data-reveal]');
    if(!('IntersectionObserver' in window) || reduce){
      els.forEach(function(e){ e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function(ents){
      ents.forEach(function(en){
        if(en.isIntersecting){
          var el = en.target;
          var d = parseInt(el.dataset.delay || '0', 10);
          setTimeout(function(){ el.classList.add('in'); }, d);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function(e){ io.observe(e); });
  }

  /* ---------- mobile drawer ---------- */
  function initDrawer(){
    var burger = document.querySelector('.burger');
    var drawer = document.querySelector('.mdrawer');
    if(!burger || !drawer) return;
    var close = drawer.querySelector('.mclose');
    function open(){ drawer.classList.add('open'); document.body.style.overflow='hidden'; }
    function shut(){ drawer.classList.remove('open'); document.body.style.overflow=''; }
    burger.addEventListener('click', open);
    if(close) close.addEventListener('click', shut);
    drawer.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', shut); });
  }

  /* ---------- dot navigation scrollspy ---------- */
  function initDotnav(){
    var links = Array.prototype.slice.call(document.querySelectorAll('.dotnav a'));
    if(!links.length) return;
    var map = [];
    links.forEach(function(a){
      var id = (a.getAttribute('href') || '').replace('#','');
      var sec = id && document.getElementById(id);
      if(sec) map.push({ a:a, sec:sec });
    });
    function spy(){
      var mid = window.innerHeight * 0.4;
      var current = null;
      map.forEach(function(m){
        if(m.sec.getBoundingClientRect().top <= mid) current = m;
      });
      map.forEach(function(m){ m.a.classList.toggle('on', m === current); });
    }
    window.addEventListener('scroll', spy, { passive:true });
    spy();
  }

  /* ---------- countdown ---------- */
  function initCountdown(){
    var cd = document.querySelector('[data-countdown]');
    if(!cd) return;
    var target = new Date(cd.dataset.countdown).getTime();
    var cells = {
      d: cd.querySelector('[data-cd="d"]'),
      h: cd.querySelector('[data-cd="h"]'),
      m: cd.querySelector('[data-cd="m"]'),
      s: cd.querySelector('[data-cd="s"]')
    };
    function pad(n){ return (n<10?'0':'') + n; }
    function tick(){
      var diff = target - Date.now();
      if(diff < 0) diff = 0;
      var d = Math.floor(diff/86400000);
      var h = Math.floor(diff%86400000/3600000);
      var m = Math.floor(diff%3600000/60000);
      var s = Math.floor(diff%60000/1000);
      if(cells.d) cells.d.textContent = pad(d);
      if(cells.h) cells.h.textContent = pad(h);
      if(cells.m) cells.m.textContent = pad(m);
      if(cells.s) cells.s.textContent = pad(s);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- external-link ↗ marker (self-contained) ---------- */
  function markExternal(){
    var here = location.hostname;
    document.querySelectorAll('a[href]').forEach(function(a){
      if(a.hasAttribute('data-no-ext')) return;
      var href = a.getAttribute('href') || '';
      var ext = false;
      if(a.target === '_blank') ext = true;
      if(/^https?:\/\//i.test(href)){
        try{ if(new URL(href).hostname !== here) ext = true; }catch(e){}
      }
      var already = a.querySelector('.ext-mark');
      if(ext && !already){
        a.setAttribute('target','_blank');
        a.setAttribute('rel','noopener noreferrer');
        var s = document.createElementNS('http://www.w3.org/2000/svg','svg');
        s.setAttribute('class','ext-mark arr');
        s.setAttribute('viewBox','0 0 16 16');
        s.setAttribute('width','1em'); s.setAttribute('height','1em');
        s.style.display='inline-block'; s.style.verticalAlign='middle'; s.style.marginLeft='.35em';
        s.innerHTML='<path d="M5 11L11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
        a.appendChild(s);
      }
    });
  }
  window.IBSU_markExternal = markExternal;

  /* ---------- animated silk hero background ---------- */
  // Per-site palette: [darkRGB, brightRGB] threads lerp dark→bright by intensity.
  var SILK = {
    irceelt:  { ground:['#0b1c30','#15304c','#0b1c30'], lo:[16,38,62],  hi:[120,158,205], sheen:[196,143,59] },
    silkroad: { ground:['#350f06','#4d1c0f','#350f06'], lo:[58,20,10],  hi:[206,120,66], sheen:[214,164,72] }
  };
  function hexToRgb(h){ h=h.replace('#',''); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; }
  function initSilk(){
    var canvas = document.querySelector('[data-silk]');
    if(!canvas) return;
    var ctx = canvas.getContext('2d');
    if(!ctx) return;
    var key = root.getAttribute('data-conf') || 'irceelt';
    var pal = SILK[key] || SILK.irceelt;
    var host = canvas.parentElement;
    var DS = 0.5;                    // render at half-res for smoothness + speed
    var w = 2, h = 2, time = 0, raf = null;
    var speed = 0.012, scale = 2, noiseIntensity = 0.8;
    // mouse (in scale-space 0..scale); eased toward target
    var mx = scale/2, my = scale/2, tmx = scale/2, tmy = scale/2, mAmp = 0, tAmp = 0;

    function resize(){
      var r = host.getBoundingClientRect();
      w = Math.max(2, Math.ceil(r.width * DS));
      h = Math.max(2, Math.ceil(r.height * DS));
      canvas.width = w; canvas.height = h;
    }
    host.addEventListener('pointermove', function(e){
      var r = host.getBoundingClientRect();
      tmx = ((e.clientX - r.left) / r.width) * scale;
      tmy = ((e.clientY - r.top) / r.height) * scale;
      tAmp = 1;
    });
    host.addEventListener('pointerleave', function(){ tAmp = 0; });
    function noise(x,y){ var G=2.71828; var rx=G*Math.sin(G*x); var ry=G*Math.sin(G*y); return (rx*ry*(1+x))%1; }

    function draw(){
      // ease mouse
      mx += (tmx-mx)*0.05; my += (tmy-my)*0.05; mAmp += (tAmp-mAmp)*0.04;
      // ground gradient
      var g = ctx.createLinearGradient(0,0,w,h);
      g.addColorStop(0, pal.ground[0]); g.addColorStop(.5, pal.ground[1]); g.addColorStop(1, pal.ground[2]);
      ctx.fillStyle = g; ctx.fillRect(0,0,w,h);

      var img = ctx.createImageData(w,h), d = img.data;
      var lo=pal.lo, hi=pal.hi, sh=pal.sheen, tOffset = speed*time;
      for(var x=0;x<w;x++){
        var u = (x/w)*scale;
        var mdx = u - mx;
        for(var y=0;y<h;y++){
          var v = (y/h)*scale;
          // mouse swirl: bulge falls off with distance, animated
          var mdy = v - my;
          var infl = mAmp * 0.9 / (1 + (mdx*mdx + mdy*mdy)*16);
          var tx = u + infl*0.35*Math.sin(6.0*v + tOffset*0.6);
          var ty = v + 0.03*Math.sin(8.0*tx - tOffset) + infl*0.35*Math.cos(6.0*u + tOffset*0.6);
          var pattern = 0.6 + 0.4*Math.sin(
            5.0*(tx+ty + Math.cos(3.0*tx+5.0*ty) + 0.02*tOffset) +
            Math.sin(20.0*(tx+ty-0.1*tOffset))
          );
          var rnd = noise(x,y);
          var it = Math.max(0, Math.min(1, pattern - rnd/15.0*noiseIntensity));
          it = Math.min(1, it + infl*0.5);   // brighten silk near cursor
          // lerp dark→bright, then push a gold sheen into the brightest crests
          var sheen = Math.max(0, (it-0.72)/0.28);
          var r = lo[0]+(hi[0]-lo[0])*it; r = r+(sh[0]-r)*sheen*0.6;
          var gg = lo[1]+(hi[1]-lo[1])*it; gg = gg+(sh[1]-gg)*sheen*0.6;
          var b = lo[2]+(hi[2]-lo[2])*it; b = b+(sh[2]-b)*sheen*0.6;
          var i = (y*w+x)*4;
          d[i]=r; d[i+1]=gg; d[i+2]=b; d[i+3]=255;
        }
      }
      ctx.putImageData(img,0,0);

      // radial depth overlay
      var ov = ctx.createRadialGradient(w/2,h*0.42,0, w/2,h*0.42, Math.max(w,h)/1.6);
      ov.addColorStop(0,'rgba(0,0,0,0.05)'); ov.addColorStop(1,'rgba(0,0,0,0.45)');
      ctx.fillStyle = ov; ctx.fillRect(0,0,w,h);
    }
    function loop(){ time += 0.5; draw(); raf = requestAnimationFrame(loop); }

    resize();
    window.addEventListener('resize', function(){ resize(); if(reduce) draw(); });
    if(reduce){ draw(); }             // static frame for reduced-motion
    else { draw(); raf = requestAnimationFrame(loop); }
  }

  /* ---------- boot ---------- */
  function boot(){
    document.querySelectorAll('[data-lang-toggle]').forEach(function(b){
      b.addEventListener('click', function(){ setLang(root.classList.contains('ge') ? 'en' : 'ge'); });
    });
    setLang(saved);
    collectPx();
    initReveal();
    initDrawer();
    initDotnav();
    initCountdown();
    initSilk();
    parallax();
    // hero load-in (rAF + timeout fallback so it always reveals)
    var hero = document.querySelector('.hero');
    if(hero){
      var reveal = function(){ hero.classList.add('ready'); };
      requestAnimationFrame(function(){ requestAnimationFrame(reveal); });
      setTimeout(reveal, 120);
      window.addEventListener('load', reveal);
    }
    window.addEventListener('scroll', onScroll, { passive:true });
    window.addEventListener('resize', function(){ collectPx(); parallax(); });
    onScroll();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
