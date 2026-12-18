/* ============================================================
   IBSU Scientific Journals — application core.
   Each journal is a STANDALONE site. This reads ?j=<id>, then
   renders the journal's OWN chrome (strip, header, nav, sidebar,
   footer) + routes in-page "pages" by hash. Page bodies are
   rendered by journal-render.js (window.JournalPages).
   ============================================================ */
(function (w, d) {
  "use strict";

  var JOURNALS = w.JOURNALS, SHARED = w.JOURNAL_SHARED;

  var params = new URLSearchParams(location.search);
  var jid = params.get("j");
  if (!jid || !JOURNALS[jid]) jid = "jebs";
  var J = JOURNALS[jid];

  var lang = "en";
  try { var s = localStorage.getItem("ibsu-lang"); if (s === "ge") lang = "ge"; } catch (e) {}

  function L(o) { if (o == null) return ""; if (typeof o === "string") return o; return o[lang] != null ? o[lang] : o.en; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function initials(name) {
    var m = String(name).replace(/^(Prof\.|Assoc\.|Asst\.|Dr\.)\s*/g, "").trim().split(/\s+/);
    return ((m[0] || "")[0] || "") + ((m[m.length - 1] || "")[0] || "");
  }
  w.JX = { L: function () { return L; }, esc: esc, initials: initials, get J() { return J; }, get lang() { return lang; }, SHARED: SHARED, JOURNALS: JOURNALS };

  var UI = {
    home: { en: "Home", ge: "მთავარი" },
    scope: { en: "Aim & Scope", ge: "მიზანი და სფერო" },
    editorial: { en: "Editorial Team", ge: "სარედაქციო გუნდი" },
    guidelines: { en: "Instructions", ge: "ინსტრუქციები" },
    review: { en: "Review Process", ge: "რეცენზირება" },
    submission: { en: "Submission", ge: "წარდგენა" },
    current: { en: "Current Issue", ge: "მიმდინარე ნომერი" },
    archive: { en: "Past Issues", ge: "წინა ნომრები" },
    indexing: { en: "Indexing", ge: "ინდექსირება" },
    contact: { en: "Contact", ge: "კონტაქტი" },
    ethics: { en: "Publication Ethics", ge: "გამოცემის ეთიკა" },
    submit: { en: "Submit a manuscript", ge: "ხელნაწერის წარდგენა" },
    issn: { en: "ISSN (print)", ge: "ISSN (ბეჭდური)" },
    eissn: { en: "e-ISSN", ge: "e-ISSN" },
    doiPrefix: { en: "DOI prefix", ge: "DOI პრეფიქსი" },
    frequency: { en: "Frequency", ge: "პერიოდულობა" },
    founded: { en: "Founded", ge: "დაარსდა" },
    field: { en: "Field", ge: "დარგი" },
    aboutJ: { en: "About the journal", ge: "ჟურნალის შესახებ" },
    coverage: { en: "Subject coverage", ge: "თემატური დაფარვა" },
    factsTitle: { en: "Journal at a glance", ge: "ჟურნალი ერთი შეხედვით" },
    readMore: { en: "Open current issue", ge: "მიმდინარე ნომერი" },
    inThisIssue: { en: "In this issue", ge: "ამ ნომერში" },
    currentTag: { en: "Current", ge: "მიმდინარე" },
    pp: { en: "pp.", ge: "გვ." },
    indexedIn: { en: "Indexed & abstracted in", ge: "ინდექსირებულია" },
    ctaTitle: { en: "Have a manuscript ready?", ge: "გაქვს მზა ხელნაწერი?" },
    ctaText: { en: "Submissions are open year-round through the journal's online system. Review is double-blind and there is no submission fee.", ge: "განაცხადები მიიღება მთელი წლის განმავლობაში ჟურნალის ონლაინ სისტემით. რეცენზია ორმხრივ-ბრმაა და წარდგენა უფასოა." },
    guideTpl: { en: "Download manuscript template", ge: "ხელნაწერის შაბლონის ჩამოტვირთვა" },
    boardLead: { en: "Editor-in-Chief", ge: "მთავარი რედაქტორი" },
    contactTitle: { en: "Contact the editorial office", ge: "დაუკავშირდი რედაქციას" },
    contactLede: { en: "Questions about submissions, review status or indexing? Write to the editorial office and we will respond within five working days.", ge: "კითხვები წარდგენაზე, რეცენზიის სტატუსსა თუ ინდექსირებაზე? მოგვწერეთ რედაქციაში და გიპასუხებთ ხუთ სამუშაო დღეში." },
    fName: { en: "Full name", ge: "სახელი და გვარი" },
    fEmail: { en: "Email", ge: "ელ. ფოსტა" },
    fAffil: { en: "Affiliation", ge: "აფილაცია" },
    fSubject: { en: "Subject", ge: "თემა" },
    fTitle: { en: "Manuscript title", ge: "ხელნაწერის სათაური" },
    fMsg: { en: "Message", ge: "შეტყობინება" },
    fSend: { en: "Send message", ge: "გაგზავნა" },
    fSubmit: { en: "Submit manuscript", ge: "ხელნაწერის გაგზავნა" },
    office: { en: "Editorial office", ge: "სარედაქციო ოფისი" },
    addr: { en: "International Black Sea University, 2 David Agmashenebeli Alley 13km, Tbilisi 0131, Georgia", ge: "შავი ზღვის საერთაშორისო უნივერსიტეტი, დავით აღმაშენებლის ხეივანი 13კმ, თბილისი 0131, საქართველო" },
    sent: { en: "Thank you — your submission has been received.", ge: "გმადლობთ — თქვენი განაცხადი მიღებულია." },
    quickLinks: { en: "Quick links", ge: "სწრაფი ბმულები" },
    cfpTag: { en: "Call for Papers", ge: "სტატიების მიღება" },
    cfpBtn: { en: "Go to submission", ge: "წარდგენაზე გადასვლა" },
    statsTitle: { en: "Editorial statistics", ge: "სარედაქციო სტატისტიკა" },
    stSubmitted: { en: "Submitted", ge: "წარდგენილი" },
    stAccepted: { en: "Accepted", ge: "მიღებული" },
    stRejected: { en: "Rejected", ge: "უარყოფილი" },
    stRej: { en: "Rejection rate", ge: "უარყოფის მაჩვ." },
    reviewerTitle: { en: "Become a reviewer", ge: "გახდი რეცენზენტი" },
    reviewerText: { en: "We welcome qualified scholars to join our pool of peer reviewers. Send us your details and areas of expertise.", ge: "მოხარული ვართ მივიღოთ კვალიფიციური მკვლევრები რეცენზენტთა გუნდში. გამოგვიგზავნეთ თქვენი მონაცემები და კვლევის სფეროები." },
    fExpertise: { en: "Areas of expertise", ge: "ექსპერტიზის სფეროები" },
    fApply: { en: "Apply to review", ge: "განაცხადის გაგზავნა" },
    backIbsu: { en: "IBSU", ge: "IBSU" },
    allJournals: { en: "IBSU Journals", ge: "IBSU ჟურნალები" },
    onlineSystem: { en: "Online submission system", ge: "ონლაინ წარდგენის სისტემა" },
    submitLede: { en: "Manuscripts are submitted through the journal's online system. Prepare your paper with the template and the author guidelines before you begin.", ge: "ხელნაწერი წარდგენილია ჟურნალის ონლაინ სისტემით. დაიწყებამდე მოამზადეთ ნაშრომი შაბლონითა და ავტორის ინსტრუქციებით." },
    otherJournals: { en: "Other IBSU journals", ge: "IBSU-ის სხვა ჟურნალები" },
    backToIssue: { en: "Back to issue", ge: "ნომერზე დაბრუნება" },
    pages: { en: "Pages", ge: "გვერდები" },
    license: { en: "License", ge: "ლიცენზია" },
    downloadPdf: { en: "Download PDF", ge: "PDF-ის ჩამოტვირთვა" },
    viewOnOjs: { en: "View on journal site", ge: "ჟურნალის საიტზე ნახვა" },
    abstract: { en: "Abstract", ge: "აბსტრაქტი" },
    keywords: { en: "Keywords", ge: "საკვანძო სიტყვები" },
    howToCite: { en: "How to cite", ge: "როგორ მოვიხსენიოთ" },
    inPrep: { en: "In preparation", ge: "მზადების პროცესში" },
    privacy: { en: "Privacy", ge: "კონფიდენციალურობა" },
    cookies: { en: "Cookie settings", ge: "ქუქიების პარამეტრები" },
    faq: { en: "FAQ", ge: "ხშირი კითხვები" },
    legal: { en: "Legal & help", ge: "სამართალი და დახმარება" }
  };
  w.JX.UI = UI;
  w.JX.ui = function (k) { return L(UI[k]); };
  function ui(k) { return L(UI[k]); }

  var PAGES = ["home", "scope", "editorial", "guidelines", "review", "submission", "current", "archive", "indexing", "contact"];
  var ROUTABLE = PAGES.concat(["ethics", "privacy", "cookies", "faq"]);
  w.JX.PAGES = PAGES;

  function paintTheme() {
    var r = d.documentElement;
    r.style.setProperty("--j", J.accent);
    r.style.setProperty("--j-dark", J.accentDark || "#12223a");
    /* derived accents (--j-bright / --j-soft / --j-glow) come from journal.css */
    d.title = J.abbr + " — " + L(J.title) + " · IBSU";
    var hero = d.getElementById("jxHero");
    if (hero) { var bg = hero.querySelector(".jhero-bg"); if (bg && w.JournalShader) w.JournalShader.mount(bg, { accent: J.accent, dark: J.accentDark }); }
  }

  /* ---- top strip: breadcrumb + language ---- */
  function renderStrip() {
    var el = d.getElementById("jxStrip");
    el.innerHTML = "";          /* utility strip retired — lang toggle now lives in the header */
    el.style.display = "none";
  }

  /* ---- header: emblem + journal name + search ---- */
  function renderHeader() {
    var el = d.getElementById("jxHeader");
    el.innerHTML = '<div class="in">' +
      '<a class="jsite-id" href="#home" aria-label="' + esc(J.abbr) + ' home">' +
        '<span class="jsite-emblem"><b>' + esc(J.abbr) + '</b><span>ISSN</span></span>' +
        '<span class="jsite-name"><b>' + esc(L(J.title)) + '</b><span>' + esc(L(J.field)) + ' · IBSU</span></span>' +
      '</a>' +
      '<div></div>' +
      '<div class="jsite-actions">' +
        '<label class="jsite-search"><svg viewBox="0 0 20 20"><circle cx="9" cy="9" r="6"/><path d="M13.5 13.5 17 17" stroke-linecap="round"/></svg>' +
          '<input type="search" placeholder="' + (lang === "ge" ? "ძიება…" : "Search…") + '" aria-label="Search"></label>' +
        '<button class="jsite-lang" id="langToggle" type="button" aria-label="Switch language">' +
          '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h15M10 2.5c2.2 2 3.4 4.8 3.4 7.5S12.2 15.5 10 17.5C7.8 15.5 6.6 12.7 6.6 10 6.6 7.3 7.8 4.5 10 2.5Z"/></svg>' +
          '<span class="lt-code">' + (lang === "ge" ? "EN" : "ქარ") + '</span></button>' +
        '<button class="jsite-burger" id="jxBurger" type="button" aria-controls="jxNav" aria-expanded="false" aria-label="' + (lang === "ge" ? "მენიუ" : "Menu") + '">' +
          '<span class="jb-lines"><span></span><span></span><span></span></span>' +
          '<span class="jb-label">' + (lang === "ge" ? "მენიუ" : "Menu") + '</span></button>' +
      '</div>' +
    '</div>';
    var tgl = d.getElementById("langToggle");
    if (tgl) tgl.addEventListener("click", function () { setLang(lang === "ge" ? "en" : "ge"); });
    var bg = d.getElementById("jxBurger");
    if (bg) bg.addEventListener("click", toggleNav);
  }

  /* ---- primary nav (off-canvas menu behind the burger) ---- */
  function renderNav() {
    var el = d.getElementById("jxNav");
    var items = "";
    PAGES.forEach(function (p, i) {
      var n = ("0" + (i + 1)).slice(-2);
      items += '<a href="#' + p + '" data-page="' + p + '">' +
        '<span class="jnav-num">' + n + '</span>' +
        '<span class="jnav-lbl">' + w.JX.ui(p) + '</span></a>';
    });
    el.innerHTML =
      '<div class="jnav-scrim" data-nav-close></div>' +
      '<div class="jnav-panel" role="dialog" aria-modal="true" aria-label="' + (lang === "ge" ? "ჟურნალის სექციები" : "Journal sections") + '">' +
        '<div class="jnav-panel-head">' +
          '<span class="jnav-eyebrow">' + esc(J.abbr) + ' · ' + esc(L(J.field)) + '</span>' +
          '<button class="jnav-close" type="button" data-nav-close aria-label="' + (lang === "ge" ? "დახურვა" : "Close menu") + '">' +
            '<svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15" stroke-linecap="round"/></svg></button>' +
        '</div>' +
        '<nav class="jnav-list" aria-label="' + (lang === "ge" ? "ჟურნალის სექციები" : "Journal sections") + '">' + items + '</nav>' +
      '</div>';
    [].forEach.call(el.querySelectorAll("[data-nav-close]"), function (b) { b.addEventListener("click", closeNav); });
    [].forEach.call(el.querySelectorAll("a[data-page]"), function (a) { a.addEventListener("click", closeNav); });
  }

  function openNav() {
    var el = d.getElementById("jxNav"); if (el) el.classList.add("is-open");
    d.body.classList.add("jnav-open");
    var b = d.getElementById("jxBurger"); if (b) b.setAttribute("aria-expanded", "true");
  }
  function closeNav() {
    var el = d.getElementById("jxNav"); if (el) el.classList.remove("is-open");
    d.body.classList.remove("jnav-open");
    var b = d.getElementById("jxBurger"); if (b) b.setAttribute("aria-expanded", "false");
  }
  function toggleNav() {
    (d.body.classList.contains("jnav-open") ? closeNav : openNav)();
  }

  /* ---- sidebar ---- */
  function renderAside() {
    var el = d.getElementById("jxAside");
    el.innerHTML = (w.JournalPages.aside ? w.JournalPages.aside() : "");
  }

  /* ---- HERO (home only): cinematic full-bleed masthead ---- */
  function arrowSvg() { return '<svg class="arr" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'; }
  function heroMeta(k, v) { return '<div class="m"><span class="mk">' + esc(k) + '</span><span class="mv">' + esc(v) + '</span></div>'; }
  function ensureHeroBg(el) {
    var bg = el.querySelector(".jhero-bg");
    if (!bg) {
      bg = d.createElement("div");
      bg.className = "jhero-bg";
      bg.setAttribute("data-shader", "");
      bg.setAttribute("aria-hidden", "true");
      el.appendChild(bg);
    }
    return bg;
  }
  function heroContentEl(el) {
    var c = el.querySelector(".jhero-in");
    if (!c) {
      c = d.createElement("div");
      c.className = "jhero-in";
      el.appendChild(c);
    }
    return c;
  }
  function renderHero() {
    var el = d.getElementById("jxHero");
    if (!el) return;
    if (currentPage() !== "home") {
      el.className = "jsite-hero";
      el.innerHTML = "";
      if (w.JournalShader) w.JournalShader.stopAll();
      return;
    }
    var lede = String(L(J.scope)).split(". ")[0];
    if (lede && lede.slice(-1) !== ".") lede += ".";
    var freqShort = String(L(J.freq)).split(" \u00b7 ")[0].split(" (")[0];
    var curIss = (J.issues || []).filter(function (i) { return i.current; })[0] || (J.issues || [])[0];
    function meta(k, v) { return '<div class="m"><span class="mk">' + esc(k) + '</span><span class="mv">' + esc(v) + '</span></div>'; }
    el.className = "jhero";
    var bg = ensureHeroBg(el);
    var content = heroContentEl(el);
    content.innerHTML =
        '<nav class="jcrumbs" aria-label="Breadcrumb"><a href="Scientific-Journals.html">' + ui("allJournals") + '</a><span>/</span>' + esc(J.abbr) + '</nav>' +
        '<div class="jhero-grid">' +
          '<div class="jhero-main">' +
            '<span class="jhero-kicker">' + esc(L(J.field)) + ' \u00b7 ' + (lang === "ge" ? "\u10d3\u10d0\u10d0\u10e0\u10e1\u10d3\u10d0 " : "Since ") + J.since + '</span>' +
            '<h1>' + esc(L(J.title)) + '</h1>' +
            '<p class="jhero-lede">' + esc(lede) + '</p>' +
            '<div class="jhero-cta">' +
              '<a class="jx-btn" href="#submission"><span>' + ui("submit") + '</span>' + arrowSvg() + '</a>' +
              '<a class="jx-btn ghost light" href="#current"><span>' + ui("readMore") + '</span></a>' +
            '</div>' +
            '<div class="jhero-meta">' +
              meta(ui("issn"), J.issn) + meta(ui("eissn"), J.eissn) +
              meta(ui("doiPrefix"), J.doi) + meta(ui("frequency"), freqShort) +
            '</div>' +
          '</div>' +
          '<aside class="jhero-side">' +
            '<div class="jhero-cover">' +
              '<div class="c-top">IBSU \u00b7 ' + esc(L(J.field)) + '</div>' +
              '<div class="c-abbr">' + esc(J.abbr) + '</div>' +
              '<div class="c-foot"><span class="c-vol">' + (curIss ? esc(curIss.vol) + ' \u00b7 ' + curIss.year : '') + '</span><span class="c-issn">ISSN ' + esc(J.issn) + '</span></div>' +
            '</div>' +
          '</aside>' +
        '</div>';
    if (w.JournalShader) w.JournalShader.mount(bg, { accent: J.accent, dark: J.accentDark });
  }

  /* ---- scroll motion: reveal-on-view, parallax, counters, progress ---- */
  var prefersReduced = !!(w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var revealIO = null, scrollTick = false;

  function initScrollFx() {
    d.documentElement.classList.add("reveal-on");
    var items = [].slice.call(d.querySelectorAll("[data-reveal]"));
    if (revealIO) revealIO.disconnect();
    if (prefersReduced || !("IntersectionObserver" in w)) {
      items.forEach(function (it) { it.classList.add("in"); });
      setupCounters(); updateProgress(); return;
    }
    revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0.06 });
    var vh = w.innerHeight || 800;
    items.forEach(function (it) {
      if (it.getBoundingClientRect().top < vh * 0.96) {
        // already in/near view — reveal via timer (fires even when backgrounded)
        setTimeout(function () { it.classList.add("in"); }, 50);
      } else {
        revealIO.observe(it);
      }
    });
    setupCounters();
    updateProgress();
  }

  function setupCounters() {
    [].forEach.call(d.querySelectorAll(".jx-stat b"), function (b) {
      var raw = b.textContent.trim(), m = raw.match(/^(\d+)(\D*)$/);
      if (!m) return;
      var target = parseInt(m[1], 10), suffix = m[2] || "";
      if (prefersReduced || !("IntersectionObserver" in w)) return;
      b.textContent = "0" + suffix;
      var done = false;
      var obs = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && !done) { done = true; animateCount(b, target, suffix); obs.disconnect(); }
        });
      }, { threshold: 0.4 });
      obs.observe(b);
    });
  }
  function animateCount(b, target, suffix) {
    var start = null, dur = 1100;
    function step(t) {
      if (start == null) start = t;
      var p = Math.min((t - start) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      b.textContent = Math.round(target * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function updateProgress() {
    var y = w.pageYOffset || d.documentElement.scrollTop || 0;
    var h = d.documentElement.scrollHeight - w.innerHeight;
    var pb = d.getElementById("jxProgress");
    if (pb) pb.style.width = (h > 0 ? Math.min(100, y / h * 100) : 0) + "%";
    if (!prefersReduced && y < w.innerHeight * 1.25) {
      [].forEach.call(d.querySelectorAll("[data-parallax]"), function (elp) {
        var s = parseFloat(elp.getAttribute("data-parallax")) || 0;
        elp.style.transform = "translate3d(0," + (y * s).toFixed(1) + "px,0)";
      });
    }
  }
  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function () { scrollTick = false; updateProgress(); });
  }

  /* ---- footer ---- */
  function renderFooter() {
    var el = d.getElementById("jxFooter");
    var others = Object.keys(JOURNALS).map(function (id) {
      var x = JOURNALS[id];
      return '<li><a href="Journal.html?j=' + id + '">' + esc(x.abbr) + ' — ' + esc(L(x.field)) + '</a></li>';
    }).join("");
    var navLinks = ["scope", "editorial", "guidelines", "submission", "archive", "indexing", "contact"].map(function (p) {
      return '<li><a href="#' + p + '">' + w.JX.ui(p) + '</a></li>';
    }).join("");
    el.innerHTML = '<div class="in"><div class="jsite-foot-top">' +
      '<div class="fbrand"><b>' + esc(L(J.title)) + '</b>' +
        '<p>ISSN ' + esc(J.issn) + ' · e-ISSN ' + esc(J.eissn) + ' · DOI ' + esc(J.doi) + '<br>' +
        esc(L({ en: "Published by International Black Sea University.", ge: "გამოცემულია შავი ზღვის საერთაშორისო უნივერსიტეტის მიერ." })) + '</p></div>' +
      '<div><h6>' + esc(L(J.abbr === "JEBS" ? { en: "Sections", ge: "სექციები" } : { en: "Sections", ge: "სექციები" })) + '</h6><ul>' + navLinks + '</ul></div>' +
      '<div><h6>' + w.JX.ui("otherJournals") + '</h6><ul>' + others + '</ul></div>' +
    '</div>' +
    '<div class="jsite-foot-bottom"><span>© ' + (new Date().getFullYear()) + ' ' + esc(L(J.title)) + '. ' + esc(L({ en: "All rights reserved.", ge: "ყველა უფლება დაცულია." })) + '</span>' +
      '<span>' + esc(L({ en: "Concept recreation — not affiliated with IBSU.", ge: "კონცეპტ-რეკრეაცია — არ არის დაკავშირებული IBSU-სთან." })) + '</span>' +
      '<span class="jfoot-legal"><a href="#privacy">' + ui("privacy") + '</a><a href="#cookies">' + ui("cookies") + '</a><a href="#faq">' + ui("faq") + '</a></span></div>' +
    '</div>';
  }

  /* ---- router ---- */
  function currentPage() {
    var h = (location.hash || "").replace("#", "");
    if (h.indexOf("a/") === 0) return "article";
    return ROUTABLE.indexOf(h) >= 0 ? h : "home";
  }
  function route() {
    var p = currentPage();
    d.body.classList.toggle("is-home", p === "home");
    var main = d.getElementById("jxMain");
    var fn = (w.JournalPages && w.JournalPages[p]) || w.JournalPages.home;
    main.innerHTML = fn();
    renderHero();
    [].forEach.call(d.querySelectorAll("#jxNav a"), function (a) {
      a.classList.toggle("active", a.getAttribute("data-page") === p);
    });
    w.scrollTo({ top: 0, behavior: "auto" });
    initScrollFx();
    wireForms();
    wireConsent();
  }



  function wireConsent() {
    var box = d.getElementById("jxAnalytics");
    if (!box) return;
    var on = false;
    try { on = localStorage.getItem("ibsu-journal-consent") === "on"; } catch (e) {}
    box.checked = on;
    var note = d.getElementById("jxConsentNote");
    function paint() {
      if (note) note.textContent = L(box.checked
        ? { en: "Analytics cookies are on for this device.", ge: "ანალიტიკის ქუქიები ჩართულია ამ მოწყობილობაზე." }
        : { en: "Analytics cookies are off. Only essential cookies are used.", ge: "ანალიტიკის ქუქიები გამორთულია. გამოიყენება მხოლოდ აუცილებელი ქუქიები." });
    }
    paint();
    box.addEventListener("change", function () {
      try { localStorage.setItem("ibsu-journal-consent", box.checked ? "on" : "off"); } catch (e) {}
      paint();
    });
  }

  function wireForms() {
    [].forEach.call(d.querySelectorAll("form[data-jform]"), function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var note = f.querySelector(".jform-note");
        if (note) { note.textContent = w.JX.ui("sent"); note.style.display = "block"; }
        f.reset();
      });
    });
  }

  function setLang(l) {
    lang = (l === "ge") ? "ge" : "en";
    d.documentElement.lang = (lang === "ge") ? "ka" : "en";
    d.documentElement.classList.toggle("ge", lang === "ge");
    try { localStorage.setItem("ibsu-lang", lang); } catch (e) {}
    paintTheme(); renderStrip(); renderHeader(); renderNav(); renderAside(); renderFooter(); route();
  }
  w.JX.setLang = setLang;

  function boot() {
    d.documentElement.lang = (lang === "ge") ? "ka" : "en";
    d.documentElement.classList.toggle("ge", lang === "ge");
    paintTheme(); renderStrip(); renderHeader(); renderNav(); renderAside(); renderFooter();
    w.addEventListener("hashchange", route);
    w.addEventListener("scroll", onScroll, { passive: true });
    w.addEventListener("resize", updateProgress, { passive: true });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && d.body.classList.contains("jnav-open")) closeNav(); });
    route();
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();

})(window, document);
