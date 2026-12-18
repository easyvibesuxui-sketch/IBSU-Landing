/* IBSU redesign — shared interactions:
   - Header tone & stuck states
   - Drawer submenu
   - Scroll reveals
   - Hall pillars 3D scroll
   - Light → book reveal coordinator
   - Stat counters
   - Cursor follower
*/

(function () {
  const html = document.documentElement;
  const body = document.body;

  // Robust scroll position — works whether window, <html>, or <body> scrolls.
  function getScrollY() {
    return window.scrollY || html.scrollTop || body.scrollTop || 0;
  }
  // Fire a callback on scroll no matter which element is the scroll container.
  function onAnyScroll(fn) {
    window.addEventListener("scroll", fn, { passive: true });
    document.addEventListener("scroll", fn, { passive: true, capture: true });
  }

  // -------- Cursor follower --------
  const cursor = document.querySelector(".cursor");
  const cursorDot = document.querySelector(".cursor-dot");
  if (cursor && cursorDot) {
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let cx = mx, cy = my;
    window.addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; });
    function tick() {
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`;
      cursorDot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
      requestAnimationFrame(tick);
    }
    tick();
    document.addEventListener("mouseover", (e) => {
      const t = e.target.closest("a, button, .school, .nav-item, .partners-list li, [data-cursor-hover]");
      if (t) cursor.classList.add("is-hover");
    });
    document.addEventListener("mouseout", (e) => {
      const t = e.target.closest("a, button, .school, .nav-item, .partners-list li, [data-cursor-hover]");
      if (t) cursor.classList.remove("is-hover");
    });
  }

  // -------- Header state (stuck + tone) --------
  const header = document.querySelector(".site-header");
  const utilBar = document.querySelector(".util-bar");
  const toneStops = [...document.querySelectorAll("[data-tone-stop]")];
  function updateHeader() {
    if (!header) return;
    const stuck = getScrollY() > 24;
    header.dataset.stuck = stuck ? "true" : "false";
    if (utilBar) utilBar.dataset.stuck = stuck ? "true" : "false";
    // Determine tone by the section currently under the header
    let tone = header.dataset.defaultTone || "light";
    const probeY = 60;
    for (const s of toneStops) {
      const r = s.getBoundingClientRect();
      if (r.top <= probeY && r.bottom > probeY) {
        tone = s.dataset.toneStop;
        break;
      }
    }
    header.dataset.tone = tone;
    body.dataset.tone = tone;
  }
  onAnyScroll(updateHeader);
  window.addEventListener("resize", updateHeader);
  updateHeader();

  // -------- Drawer submenus --------
  const drawer = document.querySelector(".drawer");
  const drawerScrim = drawer ? drawer.querySelector(".drawer-scrim") : null;
  const drawerPanels = drawer ? [...drawer.querySelectorAll("[data-drawer-panel]")] : [];
  const navItems = [...document.querySelectorAll(".nav-item[data-drawer-target]")];

  function openDrawer(target) {
    if (!drawer) return;
    drawer.dataset.open = "true";
    drawer.dataset.activePanel = target;
    drawerPanels.forEach(p => p.style.display = p.dataset.drawerPanel === target ? "block" : "none");
    navItems.forEach(n => n.dataset.open = n.dataset.drawerTarget === target ? "true" : "false");
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.dataset.open = "false";
    navItems.forEach(n => n.dataset.open = "false");
  }
  navItems.forEach(n => {
    n.addEventListener("click", (e) => {
      e.preventDefault();
      const target = n.dataset.drawerTarget;
      if (drawer.dataset.open === "true" && n.dataset.open === "true") {
        closeDrawer();
      } else {
        openDrawer(target);
      }
    });
    n.addEventListener("mouseenter", () => {
      if (drawer.dataset.open === "true") openDrawer(n.dataset.drawerTarget);
    });
  });
  if (drawerScrim) drawerScrim.addEventListener("click", closeDrawer);
  // Close the mega-menu after a destination is chosen (esp. same-page anchors)
  if (drawer) drawer.querySelectorAll("a[href]").forEach(a => a.addEventListener("click", closeDrawer));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeDrawer(); closeBurger(); closeDocArchive(); }
  });

  // -------- Documentation archive drawer (searchable) --------
  const docArchive = document.querySelector(".doc-archive");
  const docList    = docArchive ? docArchive.querySelector("[data-doc-list]") : null;
  const docSearch  = docArchive ? docArchive.querySelector("[data-doc-search]") : null;
  const docCount   = docArchive ? docArchive.querySelector("[data-doc-count]") : null;
  const docEmpty   = docArchive ? docArchive.querySelector("[data-doc-empty]") : null;
  const docQueryEl = docArchive ? docArchive.querySelector("[data-doc-query]") : null;
  let docData = [];

  function escHtml(s) {
    return s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }
  function highlight(name, q) {
    const safe = escHtml(name);
    if (!q) return safe;
    const i = name.toLowerCase().indexOf(q);
    if (i < 0) return safe;
    return escHtml(name.slice(0, i)) + "<mark>" + escHtml(name.slice(i, i + q.length)) + "</mark>" + escHtml(name.slice(i + q.length));
  }
  function renderDocs(query) {
    if (!docList) return;
    const q = (query || "").trim().toLowerCase();
    const matches = q ? docData.filter(d => d.t.toLowerCase().includes(q)) : docData;
    docList.innerHTML = matches.map(d =>
      '<a class="doc-item" href="' + d.u + '" target="_blank" rel="noopener">' +
        '<span class="doc-item-name">' + highlight(d.t, q) + '</span>' +
        '<span class="doc-item-type">' + d.k + '</span>' +
      '</a>'
    ).join("");
    if (docCount) {
      docCount.textContent = q
        ? matches.length + " of " + docData.length + " documents"
        : docData.length + " documents";
    }
    if (docEmpty) {
      const none = matches.length === 0;
      docEmpty.hidden = !none;
      if (none && docQueryEl) docQueryEl.textContent = "“" + query.trim() + "”";
    }
  }
  if (docArchive) {
    try {
      const raw = document.getElementById("doc-archive-data");
      docData = raw ? JSON.parse(raw.textContent) : [];
    } catch (err) { docData = []; }
    renderDocs("");
    if (docSearch) docSearch.addEventListener("input", () => renderDocs(docSearch.value));
  }
  function openDocArchive() {
    if (!docArchive) return;
    docArchive.dataset.open = "true";
    docArchive.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (docSearch) setTimeout(() => docSearch.focus(), 350);
  }
  function closeDocArchive() {
    if (!docArchive || docArchive.dataset.open !== "true") return;
    docArchive.dataset.open = "false";
    docArchive.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  document.querySelectorAll("[data-doc-open]").forEach(b => b.addEventListener("click", openDocArchive));
  document.querySelectorAll("[data-doc-close]").forEach(b => b.addEventListener("click", closeDocArchive));
  if (docList) docList.addEventListener("click", (e) => { if (e.target.closest(".doc-item")) closeDocArchive(); });

  // -------- Burger full menu --------
  const burger = document.querySelector(".burger-menu");
  function openBurger()  { if (burger) { burger.dataset.open = "true"; document.body.style.overflow = "hidden"; } }
  function closeBurger() { if (burger) { burger.dataset.open = "false"; document.body.style.overflow = ""; } }
  document.querySelectorAll("[data-burger-toggle]").forEach(b => b.addEventListener("click", openBurger));
  document.querySelectorAll("[data-burger-close]").forEach(b => b.addEventListener("click", closeBurger));
  if (burger) burger.querySelectorAll(".burger-col a").forEach(a => a.addEventListener("click", closeBurger));

  // -------- Language toggle is handled by i18n.js (EN ⇄ ქართული) --------

  // -------- Scroll reveals --------
  const reveals = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("is-in"));
  }

  // Word-by-word reveal: prepare spans (preserve <br>, <em>, etc.)
  document.querySelectorAll(".word-reveal").forEach(el => {
    if (el.dataset.processed) return;
    el.dataset.processed = "1";
    let wordIdx = 0;
    const wrapTextNode = (node) => {
      const frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(tok => {
        if (tok === "") return;
        if (/^\s+$/.test(tok)) {
          frag.appendChild(document.createTextNode(tok));
        } else {
          const span = document.createElement("span");
          span.className = "word";
          span.style.transitionDelay = (wordIdx++ * 0.04) + "s";
          span.textContent = tok;
          frag.appendChild(span);
        }
      });
      node.parentNode.replaceChild(frag, node);
    };
    const walk = (parent) => {
      [...parent.childNodes].forEach(child => {
        if (child.nodeType === 3) wrapTextNode(child);
        else if (child.nodeType === 1 && child.tagName !== "BR") walk(child);
      });
    };
    walk(el);
  });

  // -------- Hero parallax --------
  const heroImg = document.querySelector(".hero-media .img");
  const heroH1 = document.querySelector(".hero h1");
  function heroParallax() {
    if (!heroImg) return;
    const y = getScrollY();
    heroImg.style.transform = `translate3d(0, ${y * 0.35}px, 0) scale(${1 + y * 0.0003})`;
    if (heroH1) heroH1.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
  }

  // -------- Scroll-driven background --------
  // Direct video scrub: currentTime is driven by scroll progress via a rAF lerp.
  // This is smooth, adapts to any page height, and the final frame (logo) is
  // always visible at the footer.
  const bgVideo  = document.querySelector(".site-bg-video");
  const bgCanvas = document.querySelector(".site-bg-canvas");

  let _bgEndScroll = 1;
  function _measureBgEnd() {
    _bgEndScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }
  _measureBgEnd();
  window.addEventListener("load",   _measureBgEnd);
  window.addEventListener("resize", _measureBgEnd, { passive: true });

  if (bgVideo && bgCanvas) {
    const ctx = bgCanvas.getContext("2d", { alpha: false });
    const frames = [];          // ImageBitmap[] decoded ONCE up front
    let ready = false;          // all frames captured → scroll display enabled
    let scrollProg = Math.min(1, Math.max(0, getScrollY() / _bgEndScroll));
    let easedProg  = scrollProg;

    function sizeCanvas() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      bgCanvas.width  = Math.max(1, Math.round(window.innerWidth  * dpr));
      bgCanvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
    }

    function drawCover(bmp, alpha) {
      const cw = bgCanvas.width, ch = bgCanvas.height;
      const scale = Math.max(cw / bmp.width, ch / bmp.height);
      const w = bmp.width * scale, h = bmp.height * scale;
      ctx.globalAlpha = alpha;
      ctx.drawImage(bmp, (cw - w) / 2, (ch - h) / 2, w, h);
    }

    // Draw a continuous (float) frame index, cross-fading neighbours.
    function drawFrame(fi) {
      const max = frames.length - 1;
      fi = Math.max(0, Math.min(max, fi));
      const i0 = Math.floor(fi), i1 = Math.min(max, i0 + 1), f = fi - i0;
      ctx.globalAlpha = 1; ctx.fillStyle = "#00132f";
      ctx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
      drawCover(frames[i0], 1);
      if (i1 !== i0 && f > 0.001) drawCover(frames[i1], f);
      ctx.globalAlpha = 1;
    }

    // ---- scroll → frame, with responsive lerp (canvas draw never freezes) ----
    onAnyScroll(() => {
      scrollProg = Math.min(1, Math.max(0, getScrollY() / _bgEndScroll));
    });

    let raf = null;
    function tick() {
      raf = requestAnimationFrame(tick);
      if (!ready || !frames.length) return;
      easedProg += (scrollProg - easedProg) * 0.16;   // responsive, smooth
      easedProg = Math.min(1, Math.max(0, easedProg));
      drawFrame(easedProg * (frames.length - 1));
      // light brightens as you descend toward the footer
      const brightness = 0.78 + easedProg * 0.42;
      bgCanvas.style.filter = `blur(2px) brightness(${brightness.toFixed(3)})`;
    }

    // ---- procedural fallback (video can't be decoded) ----
    function fallback() {
      let p = 0;
      const cols = [[201,168,106],[74,93,107],[42,98,168]];
      function glow(cx,cy,r,c,a) {
        const g = ctx.createRadialGradient(cx,cy,0,cx,cy,r);
        g.addColorStop(0,`rgba(${c[0]},${c[1]},${c[2]},${a})`);
        g.addColorStop(1,`rgba(${c[0]},${c[1]},${c[2]},0)`);
        ctx.fillStyle = g; ctx.fillRect(0,0,bgCanvas.width,bgCanvas.height);
      }
      function paint(now) {
        const cw=bgCanvas.width,ch=bgCanvas.height;
        const pt = Math.min(1,Math.max(0,getScrollY()/_bgEndScroll));
        p += (pt-p)*0.12;
        const t=(now||0)/1000,big=Math.max(cw,ch);
        ctx.globalAlpha=1; ctx.fillStyle="#00132f"; ctx.fillRect(0,0,cw,ch);
        glow(cw*(0.18+0.5*p)+Math.sin(t*0.21)*cw*0.05,ch*(0.30+0.35*Math.sin(p*Math.PI)),big*0.55,cols[0],0.15+0.05*p);
        glow(cw*(0.86-0.45*p)+Math.cos(t*0.17)*cw*0.05,ch*(0.72-0.30*p),big*0.60,cols[1],0.17);
        glow(cw*0.5,ch*(1.12-0.95*p)+Math.sin(t*0.13)*ch*0.04,big*0.65,cols[2],0.10+0.10*p);
        requestAnimationFrame(paint);
      }
      requestAnimationFrame(paint);
    }

    // ---- one seek-at-a-time frame capture (no backlog → no freeze) ----
    function seek(t) {
      return new Promise((res) => {
        let settled = false;
        const done = () => { if (settled) return; settled = true; bgVideo.removeEventListener("seeked", done); res(); };
        bgVideo.addEventListener("seeked", done);
        try { bgVideo.currentTime = t; } catch (e) { done(); }
        setTimeout(done, 400);   // safety: never hang on a missed 'seeked'
      });
    }

    async function extractFrames() {
      const dur = bgVideo.duration;
      if (!dur || !isFinite(dur) || !bgVideo.videoWidth) throw new Error("no metadata");
      const srcW = bgVideo.videoWidth, srcH = bgVideo.videoHeight;
      const capW = Math.min(640, srcW);
      const capH = Math.round(capW * srcH / srcW);
      const off = document.createElement("canvas");
      off.width = capW; off.height = capH;
      const octx = off.getContext("2d");
      // dense enough that cross-fade reads as continuous motion
      const count = Math.max(48, Math.min(140, Math.round(dur * 14)));
      for (let i = 0; i < count; i++) {
        const t = (i / (count - 1)) * Math.max(0, dur - 0.04);
        await seek(t);
        octx.drawImage(bgVideo, 0, 0, capW, capH);
        frames.push(await createImageBitmap(off));
      }
    }

    async function boot() {
      sizeCanvas();
      ctx.fillStyle = "#00132f";
      ctx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
      // ambient motion while frames decode (so the wait isn't a dead navy screen)
      let loaderRaf = requestAnimationFrame(function load(now){
        loaderRaf = requestAnimationFrame(load);
        if (ready) return;
        const cw=bgCanvas.width,ch=bgCanvas.height,t=(now||0)/1000;
        ctx.globalAlpha=1; ctx.fillStyle="#00132f"; ctx.fillRect(0,0,cw,ch);
        const g=ctx.createRadialGradient(cw*0.5,ch*0.5,0,cw*0.5,ch*0.5,Math.max(cw,ch)*0.6);
        const a=0.10+0.04*Math.sin(t*0.8);
        g.addColorStop(0,`rgba(42,98,168,${a})`); g.addColorStop(1,"rgba(42,98,168,0)");
        ctx.fillStyle=g; ctx.fillRect(0,0,cw,ch);
      });

      try {
        const resp = await fetch(bgVideo.currentSrc || "assets/bg-video.webm");
        if (!resp.ok) throw new Error("fetch failed");
        const blobUrl = URL.createObjectURL(await resp.blob());
        bgVideo.removeAttribute("src");
        const s = bgVideo.querySelector("source"); if (s) s.remove();
        bgVideo.src = blobUrl; bgVideo.load();

        if (bgVideo.readyState < 2) {
          await new Promise((res, rej) => {
            const cleanup = () => {
              bgVideo.removeEventListener("loadeddata", ok);
              bgVideo.removeEventListener("canplay",    ok);
              bgVideo.removeEventListener("error",      fail);
            };
            const ok = () => { cleanup(); res(); };
            const fail = () => { cleanup(); rej(new Error("video error")); };
            bgVideo.addEventListener("loadeddata", ok);
            bgVideo.addEventListener("canplay",    ok);
            bgVideo.addEventListener("error",      fail);
            setTimeout(() => { cleanup(); rej(new Error("timeout")); }, 12000);
          });
        }

        bgVideo.pause();
        await extractFrames();        // decode everything ONCE
        cancelAnimationFrame(loaderRaf);
        _measureBgEnd();
        scrollProg = Math.min(1, Math.max(0, getScrollY() / _bgEndScroll));
        easedProg  = scrollProg;
        ready = true;                 // enable scroll-driven canvas display
        drawFrame(easedProg * (frames.length - 1));
        if (raf === null) tick();
      } catch (e) {
        cancelAnimationFrame(loaderRaf);
        console.warn("[bg] frame capture unavailable, using procedural fallback:", e && e.message);
        fallback();
      }
    }

    window.addEventListener("resize", () => { sizeCanvas(); if (ready) drawFrame(easedProg * (frames.length - 1)); }, { passive: true });
    bgVideo.pause();
    bgVideo.load();
    boot();
  }

  // -------- Hall pillars 3D scroll --------
  // Each .pillar-pair gets translated forward (z) and faded as you scroll through the hall.
  const hall = document.querySelector(".hall");
  const scene = document.querySelector(".hall-scene");
  const pairs = [...document.querySelectorAll(".pillar-pair")];
  const light = document.querySelector(".hall-light");
  const lightHalo = document.querySelector(".hall-light-halo");

  function hallScroll() {
    if (!hall || !scene) return;
    const rect = hall.getBoundingClientRect();
    const vh = window.innerHeight;
    // progress 0..1 across the hall
    const total = rect.height - vh;
    const progressRaw = Math.min(1, Math.max(0, -rect.top / total));
    const p = progressRaw;
    const intensity = parseFloat(html.dataset.animIntensity || "1");

    pairs.forEach((pair, i) => {
      const start = i / pairs.length;
      const local = (p - start) * pairs.length; // 0..1 across this pair's slot
      // Each pair starts far away (small + dim) and grows as you reach it
      const depth = Math.max(0, 1 - local) * (i + 1); // farther pairs start farther
      const z = -800 - depth * 200;
      const opacity = Math.max(0, Math.min(1, 0.15 + local * 1.1));
      const scale = 0.6 + Math.min(1.6, local * 1.4);
      const passZ = local > 1.05 ? (local - 1.05) * 1500 : 0; // fly past camera
      pair.style.transform = `translate3d(0, 0, ${z + passZ}px) scale(${scale})`;
      pair.style.opacity = local > 1.4 ? 0 : opacity;
      // Spread pillars wider as they approach
      const spread = 0.05 + Math.min(0.35, local * 0.4);
      const leftP = pair.querySelector(".pillar.left");
      const rightP = pair.querySelector(".pillar.right");
      if (leftP) leftP.style.left = `calc(50% - ${20 + spread * 50}vw)`;
      if (rightP) rightP.style.right = `calc(50% - ${20 + spread * 50}vw)`;
    });

    if (light) {
      const lightSize = 30 + p * 240 * intensity;
      light.style.width = lightSize + "px";
      light.style.height = lightSize + "px";
      light.style.opacity = 0.4 + p * 0.7;
    }
    if (lightHalo) {
      const haloSize = 400 + p * 1400 * intensity;
      lightHalo.style.width = haloSize + "px";
      lightHalo.style.height = haloSize + "px";
      lightHalo.style.opacity = 0.4 + p * 0.6;
    }
  }
  // -------- Reveal section: light → book --------
  const reveal = document.querySelector(".reveal-section");
  const bookLight = document.querySelector(".book-light");
  const book = document.querySelector(".book");

  function revealScroll() {
    if (!reveal || !book || !bookLight) return;
    const rect = reveal.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = rect.height + vh;
    const progress = Math.min(1, Math.max(0, (vh - rect.top) / total));
    const t = Math.min(1, Math.max(0, (progress - 0.35) / 0.5));
    bookLight.style.opacity = 1 - t * 0.7;
    bookLight.style.transform = `scale(${1 - t * 0.4})`;
    book.style.opacity = t;
    book.style.transform = `rotateY(${-14 + t * 8}deg) rotateX(${8 - t * 4}deg) scale(${0.7 + t * 0.3})`;
  }

  // -------- Unified rAF animation dispatcher --------
  // All scroll-driven visual updates run inside a single requestAnimationFrame
  // callback. This decouples rendering from scroll-event timing so every frame
  // is display-sync and jank-free — no stepped jumps even on high-DPI screens.
  let _animRaf = null;
  function _animTick() {
    _animRaf = null;
    heroParallax();
    hallScroll();
    revealScroll();
  }
  function _scheduleAnim() {
    if (_animRaf) return;
    _animRaf = requestAnimationFrame(_animTick);
  }

  onAnyScroll(_scheduleAnim);
  window.addEventListener("resize",  () => { _measureBgEnd(); _scheduleAnim(); }, { passive: true });

  // Fire once on load so the initial positions are correct.
  _animTick();

  // -------- Stat counters --------
  function animateCounters(scope) {
    scope.querySelectorAll("[data-count]").forEach(el => {
      if (el.dataset.counted) return;
      el.dataset.counted = "1";
      const end = parseFloat(el.dataset.count);
      const dur = parseInt(el.dataset.dur || "1600", 10);
      const dec = parseInt(el.dataset.dec || "0", 10);
      const suffix = el.dataset.suffix || "";
      const start = performance.now();
      function step(now) {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const v = (end * eased).toFixed(dec);
        el.textContent = v + suffix;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animateCounters(e.target);
          cio.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });
    document.querySelectorAll("[data-counter-scope]").forEach(s => cio.observe(s));
  }
})();
