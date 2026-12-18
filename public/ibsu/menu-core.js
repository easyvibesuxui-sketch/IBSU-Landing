/* IBSU full-screen menu — self-contained, self-injecting.
   Load this on any page that has a header with [data-menu-target] triggers.
   It injects the menu-chrome.css stylesheet, the .menu markup, and wires
   open/close/active-panel/language. Safe to load more than once. */
(function () {
  if (window.__ibsuMenuLoaded) return;
  window.__ibsuMenuLoaded = true;

  function boot() {
    // 1. stylesheet — keep a handle so we can release the boot guard only
    //    once it has actually loaded (see step 2).
    var chromeLink = document.querySelector('link[data-menu-chrome]');
    var chromeFresh = false;
    if (!chromeLink) {
      chromeLink = document.createElement('link');
      chromeLink.rel = 'stylesheet';
      chromeLink.href = 'menu-chrome.css?v=15';
      chromeLink.setAttribute('data-menu-chrome', '');
      document.head.appendChild(chromeLink);
      chromeFresh = true;
    }

    // 2. markup — inject under a boot guard that suppresses transitions while
    //    the (async) stylesheet's off-state first applies to the live markup.
    //    A frozen transition would otherwise pin opacity/color and outrank even
    //    inline !important. Release the guard ONLY after the stylesheet has
    //    loaded + a frame, so the release can never race the CSS load.
    if (!document.getElementById('menu')) {
      var tpl = document.createElement('template');
      tpl.innerHTML = MENU_HTML.trim();
      document.body.appendChild(tpl.content);
      var injected = document.getElementById('menu');
      if (injected) {
        injected.setAttribute('data-booting', '');
        var release = function () {
          requestAnimationFrame(function () {
            requestAnimationFrame(function () { injected.removeAttribute('data-booting'); });
          });
        };
        var sheetReady = function () {
          // already parsed (cached) — link.sheet is non-null and has rules
          try { return chromeLink.sheet && chromeLink.sheet.cssRules.length > 0; }
          catch (e) { return !!chromeLink.sheet; }
        };
        if (!chromeFresh && sheetReady()) {
          release();
        } else {
          chromeLink.addEventListener('load', release, { once: true });
          chromeLink.addEventListener('error', release, { once: true });
          // safety net if neither event fires (e.g. instant cache hit pre-listener)
          setTimeout(function () { if (injected.hasAttribute('data-booting') && sheetReady()) release(); }, 400);
          setTimeout(function () { injected.removeAttribute('data-booting'); }, 1500);
        }
      }
    }

    // 3. wiring
    var menu = document.getElementById('menu');
    if (!menu) return;
    var closeBtn = document.getElementById('menuClose');
    var openTriggers = [].slice.call(document.querySelectorAll('[data-menu-target]'));
    var links = [].slice.call(menu.querySelectorAll('.menu-link'));
    var panels = [].slice.call(menu.querySelectorAll('.detail-panel'));
    var langBtns = [].slice.call(menu.querySelectorAll('.langs button'));
    var menuDetail = document.getElementById('menuDetail');
    var detailBack = document.getElementById('detailBack');
    var detailTitle = document.getElementById('detailTitle');
    var detailTitleLabel = detailTitle && detailTitle.querySelector('.dt-label');
    var mq = window.matchMedia('(max-width: 860px)');
    var lang = 'en';
    var activeKey = null;

    function setActive(key) {
      activeKey = key;
      var activeLink = null;
      links.forEach(function (l) {
        var on = l.dataset.key === key;
        l.classList.toggle('is-active', on);
        if (on) activeLink = l;
      });
      panels.forEach(function (p) { p.classList.toggle('is-active', p.dataset.panel === key); });
      if (activeLink) {
        var acc = getComputedStyle(activeLink).getPropertyValue('--acc').trim();
        if (acc) {
          menu.style.setProperty('--active-acc', acc);
          if (menuDetail) menuDetail.style.setProperty('--acc', acc);
        }
        // Mirror the active section into the mobile sub-drawer header: the big
        // title links to the hub page and carries the bilingual labels so it
        // re-translates with the rest of the menu.
        if (detailTitle && detailTitleLabel) {
          detailTitle.setAttribute('href', activeLink.getAttribute('href') || '#');
          var lbl = activeLink.querySelector('.label');
          if (lbl) {
            detailTitleLabel.textContent = lbl.textContent;
            var en = lbl.getAttribute('data-en'); var ge = lbl.getAttribute('data-ge');
            if (en != null) detailTitleLabel.setAttribute('data-en', en);
            if (ge != null) detailTitleLabel.setAttribute('data-ge', ge);
          }
        }
      }
    }

    // Drive the whole PAGE language the same way the page's header toggle
    // does — so on mobile (where the header language switcher is hidden) the
    // drawer is the single, complete language control.
    function applyPageLang(ge) {
      document.documentElement.classList.toggle('ge', ge);
      if (window.IBSU_i18n) window.IBSU_i18n.translate(ge);
      // keep the (desktop-visible) header toggle visual in sync
      var ht = document.getElementById('langToggle');
      if (ht) {
        ht.dataset.lang = ge ? 'ge' : 'en';
        var c = ht.querySelector('.lt-code');
        if (c) c.textContent = ge ? 'EN' : 'GE';
      }
      // canonical key shared with every page's header toggle
      try { localStorage.setItem('ibsu-lang', ge ? 'ge' : 'en'); } catch (e) {}
    }

    function applyLang(l) {
      lang = l;
      document.documentElement.lang = (l === 'ge') ? 'ka' : 'en';
      menu.querySelectorAll('[data-' + l + ']').forEach(function (el) {
        var val = el.getAttribute('data-' + l);
        if (val == null) return;
        if (el.classList.contains('d-blurb')) {
          el.innerHTML = val.replace(/&lt;/g, '<').replace(/&gt;/g, '>');
        } else {
          el.textContent = val;
        }
      });
      langBtns.forEach(function (b) { b.classList.toggle('is-active', b.dataset.lang === l); });
      if (activeKey) setActive(activeKey);
      applyPageLang(l === 'ge');
      try { localStorage.setItem('ibsu-menu-lang', l); } catch (e) {}
    }

    function showDetail() { menu.setAttribute('data-view', 'detail'); }
    function showRoot() { menu.setAttribute('data-view', 'root'); }

    function openMenu(key) {
      showRoot();
      // reflect the page's current language on the drawer buttons (covers the
      // case where the user switched language via the desktop header toggle)
      var pageGe = document.documentElement.classList.contains('ge');
      lang = pageGe ? 'ge' : 'en';
      langBtns.forEach(function (b) { b.classList.toggle('is-active', b.dataset.lang === lang); });
      menu.setAttribute('data-open', 'true');
      document.body.style.overflow = 'hidden';
      setActive(key || (links[0] && links[0].dataset.key));
    }
    function closeMenu() {
      menu.setAttribute('data-open', 'false');
      document.body.style.overflow = '';
      showRoot();
    }
    if (detailBack) detailBack.addEventListener('click', showRoot);

    openTriggers.forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        openMenu(b.dataset.menuTarget);
      });
    });
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.getAttribute('data-open') === 'true') closeMenu();
    });

    links.forEach(function (l) {
      l.addEventListener('mouseenter', function () { setActive(l.dataset.key); });
      l.addEventListener('focus', function () { setActive(l.dataset.key); });
      // On phones the detail column is hidden, so a tap must NOT navigate to the
      // hub — it drills into the section's sub-drawer instead. stopImmediate...
      // prevents the generic a[href] close handler below from firing.
      l.addEventListener('click', function (e) {
        if (mq.matches) {
          e.preventDefault();
          e.stopImmediatePropagation();
          setActive(l.dataset.key);
          showDetail();
        }
      });
    });
    menu.querySelectorAll('a[href]').forEach(function (a) {
      a.addEventListener('click', function () {
        if (a.getAttribute('href') !== '#') closeMenu();
      });
    });

    langBtns.forEach(function (b) {
      b.addEventListener('click', function () { applyLang(b.dataset.lang); });
    });

    // Restore from the canonical page key so the drawer agrees with the page
    // header (fall back to the legacy drawer-only key, then the page's class).
    try {
      var saved = localStorage.getItem('ibsu-lang') || localStorage.getItem('ibsu-menu-lang');
      if (!saved && document.documentElement.classList.contains('ge')) saved = 'ge';
      if (saved && saved !== 'en') {
        applyLang(saved);
      } else {
        langBtns.forEach(function (b) { b.classList.toggle('is-active', b.dataset.lang === 'en'); });
      }
    } catch (e) {}
  }

  var MENU_HTML = `
<div class="menu" id="menu" data-open="false" role="dialog" aria-modal="true" aria-label="Main menu">
  <div class="menu-sheet"></div>
  <div class="menu-watermark" id="menuWatermark" aria-hidden="true"></div>
  <div class="menu-frame">

    <div class="menu-top">
      <a href="index.html" aria-label="IBSU"><img class="logo-mark" src="assets/ibsu-logo-white.png" alt="IBSU"></a>
      <button class="menu-close" id="menuClose">
        <span data-en="Close" data-ge="დახურვა">Close</span>
        <span class="x"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5 19 19 M19 5 5 19"/></svg></span>
      </button>
    </div>

    <div class="menu-body">
      <ul class="menu-list" id="menuList">
        <li>
          <a class="menu-link" href="About.html" data-key="about">
            <span class="label" data-en="About Us" data-ge="ჩვენ შესახებ">About Us</span><span class="arrow"></span>
          </a>
        </li>
        <li>
          <a class="menu-link" href="Programs.html" data-key="study">
            <span class="label" data-en="Study" data-ge="სწავლა">Study</span><span class="arrow"></span>
          </a>
        </li>
        <li>
          <a class="menu-link" href="Entrant.html" data-key="applicants">
            <span class="label" data-en="Applicants" data-ge="აბიტურიენტი">Applicants</span><span class="arrow"></span>
          </a>
        </li>
        <li>
          <a class="menu-link" href="Student.html" data-key="student">
            <span class="label" data-en="Student" data-ge="სტუდენტი">Student</span><span class="arrow"></span>
          </a>
        </li>
        <li>
          <a class="menu-link" href="TEC-MIT-IBSU.html" data-key="tec">
            <span class="label" data-en="MIT x IBSU" data-ge="MIT x IBSU">MIT x IBSU</span><span class="arrow"></span>
          </a>
        </li>
        <li>
          <a class="menu-link" href="News.html" data-key="news">
            <span class="label" data-en="News" data-ge="სიახლეები">News</span><span class="arrow"></span>
          </a>
        </li>
        <li>
          <a class="menu-link" href="Research.html" data-key="research">
            <span class="label" data-en="Research" data-ge="კვლევა">Research</span><span class="arrow"></span>
          </a>
        </li>
      </ul>

      <div class="menu-detail" id="menuDetail">
        <div class="detail-mhead">
          <button class="detail-back" id="detailBack" type="button">
            <span class="db-ico"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M13 8H3M7 4 3 8l4 4"/></svg></span>
            <span data-en="Menu" data-ge="მენიუ">Menu</span>
          </button>
          <a class="detail-title" id="detailTitle" href="#">
            <span class="dt-label"></span>
            <span class="dt-go"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 10h11M10 5l5 5-5 5"/></svg></span>
          </a>
        </div>
        <div class="detail-panel" data-panel="about">
          <div class="d-tag" data-en="— about us" data-ge="— ჩვენ შესახებ">— about us</div>
          <p class="d-blurb" data-en="A private research university in &lt;em&gt;Tbilisi&lt;/em&gt;." data-ge="კერძო კვლევითი უნივერსიტეტი &lt;em&gt;თბილისში&lt;/em&gt;.">A private research university in <em>Tbilisi</em>.</p>
          <ul class="sub-list">
            <li><a href="Mission.html"><span class="t" data-en="Mission, Vision &amp; Values" data-ge="მისია, ხედვა, ღირებულებები">Mission, Vision &amp; Values</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="About-University.html"><span class="t" data-en="About the University" data-ge="უნივერსიტეტის შესახებ">About the University</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Quality.html"><span class="t" data-en="Quality Assurance" data-ge="ხარისხის უზრუნველყოფა">Quality Assurance</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="IRO.html"><span class="t" data-en="International Relations" data-ge="საერთაშორისო ურთიერთობები">International Relations</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
          </ul>
        </div>
        <div class="detail-panel" data-panel="study">
          <div class="d-tag" data-en="— study" data-ge="— სწავლა">— study</div>
          <p class="d-blurb" data-en="Programs taught in English, at &lt;em&gt;European&lt;/em&gt; standards." data-ge="ინგლისურენოვანი პროგრამები &lt;em&gt;ევროპული&lt;/em&gt; სტანდარტებით.">Programs taught in English, at <em>European</em> standards.</p>
          <ul class="sub-list">
            <li><a href="Programs-Hub.html"><span class="t" data-en="Programs" data-ge="პროგრამები">Programs</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Schools.html"><span class="t" data-en="Schools" data-ge="სკოლები">Schools</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Languages.html"><span class="t" data-en="Language Center" data-ge="ენების ცენტრი">Language Center</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Academy.html"><span class="t" data-en="IBSU Academy" data-ge="IBSU აკადემია">IBSU Academy</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Exchange.html"><span class="t" data-en="Exchange programmes" data-ge="გაცვლითი პროგრამები">Exchange programmes</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Library.html"><span class="t" data-en="Library" data-ge="ბიბლიოთეკა">Library</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
          </ul>
        </div>
        <div class="detail-panel" data-panel="applicants">
          <div class="d-tag" data-en="— applicants" data-ge="— აბიტურიენტი">— applicants</div>
          <p class="d-blurb" data-en="Everything before day one — &lt;em&gt;fees, grants&lt;/em&gt; and open days." data-ge="ყველაფერი პირველ დღემდე — &lt;em&gt;საფასური, გრანტები&lt;/em&gt; და ღია კარის დღეები.">Everything before day one — <em>fees, grants</em> and open days.</p>
          <ul class="sub-list">
            <li><a href="Entrant.html#start"><span class="t" data-en="Where to start" data-ge="საიდან დაიწყო">Where to start</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Entrant.html#tuition"><span class="t" data-en="Tuition &amp; fees" data-ge="სწავლის საფასური">Tuition &amp; fees</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Entrant.html#calculator"><span class="t" data-en="Grants calculator" data-ge="გრანტების კალკულატორი">Grants calculator</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Entrant.html#open-day"><span class="t" data-en="Open Day" data-ge="ღია კარის დღე">Open Day</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Seasonal-Schools.html"><span class="t" data-en="Seasonal schools" data-ge="სეზონური სკოლები">Seasonal schools</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Meet-the-Lecturers.html"><span class="t" data-en="Meet the lecturers" data-ge="შეხვდი ლექტორებს">Meet the lecturers</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Group-Visits.html"><span class="t" data-en="Group visits" data-ge="ჯგუფური ვიზიტები">Group visits</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Navigator.html"><span class="t" data-en="IBSU Navigator" data-ge="IBSU ნავიგატორი">IBSU Navigator</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Quiz.html"><span class="t" data-en="Choose a profession test" data-ge="აირჩიე პროფესიის ტესტი">Choose a profession test</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Entrant.html#career-guide"><span class="t" data-en="Career guide" data-ge="კარიერის გზამკვლევი">Career guide</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
          </ul>
        </div>
        <div class="detail-panel" data-panel="student">
          <div class="d-tag" data-en="— student" data-ge="— სტუდენტი">— student</div>
          <p class="d-blurb" data-en="&lt;em&gt;Tbilisi&lt;/em&gt; as the campus — life, services and beyond." data-ge="&lt;em&gt;თბილისი&lt;/em&gt; როგორც კამპუსი — ცხოვრება და სერვისები."><em>Tbilisi</em> as the campus — life, services and beyond.</p>
          <ul class="sub-list">
            <li><a href="Academic-Calendar.html"><span class="t" data-en="Academic Calendar" data-ge="აკადემიური კალენდარი">Academic Calendar</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Exchange.html"><span class="t" data-en="Exchange programmes" data-ge="გაცვლითი პროგრამები">Exchange programmes</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Student-Clubs.html"><span class="t" data-en="Student Clubs" data-ge="სტუდენტური კლუბები">Student Clubs</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="News-Student.html"><span class="t" data-en="Student news" data-ge="სტუდენტური სიახლეები">Student news</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="IBSU-Blog.html"><span class="t" data-en="IBSU Blog" data-ge="IBSU ბლოგი">IBSU Blog</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Career.html"><span class="t" data-en="Career Planning" data-ge="კარიერის დაგეგმვა">Career Planning</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
          </ul>
          <a class="d-external" href="https://emis.ibsu.edu.ge/login" target="_blank" rel="noopener" data-no-ext>
            <span class="dx-label">EMIS IBSU</span>
          </a>
        </div>
        <div class="detail-panel" data-panel="tec">
          <div class="d-tag" data-en="— innovation" data-ge="— ინოვაცია">— innovation</div>
          <p class="d-blurb" data-en="A partnership with &lt;em&gt;MIT&lt;/em&gt; — innovation, AI and startups." data-ge="პარტნიორობა &lt;em&gt;MIT&lt;/em&gt;-თან — ინოვაცია, AI და სტარტაპები.">A partnership with <em>MIT</em> — innovation, AI and startups.</p>
          <ul class="sub-list">
            <li><a href="TEC-MIT-IBSU.html"><span class="t">MIT × IBSU</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="TEC-Orbit.html"><span class="t">Orbit</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="TEC-Universal-AI.html"><span class="t">Universal AI</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="TEC.html"><span class="t" data-en="Technical &amp; Entrepreneurial Center" data-ge="ტექნიკური და სამეწარმეო ცენტრი">Technical &amp; Entrepreneurial Center</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="TEC-Projects.html"><span class="t" data-en="Projects" data-ge="პროექტები">Projects</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
          </ul>
        </div>
        <div class="detail-panel" data-panel="news">
          <div class="d-tag" data-en="— news" data-ge="— სიახლეები">— news</div>
          <p class="d-blurb" data-en="Stories, features and &lt;em&gt;announcements&lt;/em&gt; from campus." data-ge="ამბები, ისტორიები და &lt;em&gt;განცხადებები&lt;/em&gt; კამპუსიდან.">Stories, features and <em>announcements</em> from campus.</p>
          <ul class="sub-list">
            <li><a href="News.html"><span class="t" data-en="News" data-ge="სიახლეები">News</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="News-Schools.html"><span class="t" data-en="School news" data-ge="სკოლების სიახლეები">School news</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="News-Scientific.html"><span class="t" data-en="Scientific news" data-ge="სამეცნიერო სიახლეები">Scientific news</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="News-Student.html"><span class="t" data-en="Student news" data-ge="სტუდენტური სიახლეები">Student news</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Announcements.html"><span class="t" data-en="Announcements" data-ge="განცხადებები">Announcements</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Events.html"><span class="t" data-en="Events Calendar" data-ge="ღონისძიების კალენდარი">Events Calendar</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="IBSU-Media.html"><span class="t" data-en="IBSU in the Media" data-ge="IBSU მედიაში">IBSU in the Media</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
          </ul>
        </div>
        <div class="detail-panel" data-panel="research">
          <div class="d-tag" data-en="— research" data-ge="— კვლევა">— research</div>
          <p class="d-blurb" data-en="The journals, the conference programme and &lt;em&gt;funded research projects&lt;/em&gt;." data-ge="ჟურნალები, საკონფერენციო პროგრამა და &lt;em&gt;დაფინანსებული კვლევითი პროექტები&lt;/em&gt;.">The journals, the conference programme and <em>funded research projects</em>.</p>
          <ul class="sub-list">
            <li><a href="Research-Conferences.html"><span class="t" data-en="Conferences" data-ge="კონფერენციები">Conferences</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Scientific-Journals.html"><span class="t" data-en="Journals" data-ge="ჟურნალები">Journals</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
            <li><a href="Research-Projects.html"><span class="t" data-en="Projects" data-ge="პროექტები">Projects</span><span class="go"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a></li>
          </ul>
        </div>
      </div>
    </div>

    <nav class="menu-quick" aria-label="Quick links">
      <a href="Entrant.html"><span data-en="Applicants" data-ge="აბიტურიენტი">Applicants</span></a>
      <a href="IRO.html"><span data-en="International Relations" data-ge="საერთაშორისო ურთიერთობები">International Relations</span></a>
      <a href="TEC-MIT-IBSU.html"><span>MIT × IBSU</span></a>
    </nav>

    <div class="menu-foot">
      <div class="langs">
        <button class="is-active" data-lang="en">English</button>
        <span class="sep">/</span>
        <button data-lang="ge">ქართული</button>
      </div>
      <a href="Entrant.html#start" class="apply" data-en="Apply" data-ge="განაცხადი">Apply</a>
      <a href="Contact.html" class="contact-btn" data-en="Contact" data-ge="კონტაქტი">Contact</a>
    </div>

  </div>
</div>`;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // Newsletter subscription band — self-injecting above the footer on every page.
  if (!document.querySelector('script[data-newsletter]')) {
    var nl = document.createElement('script');
    nl.src = 'newsletter.js?v=1';
    nl.setAttribute('data-newsletter', '');
    document.body.appendChild(nl);
  }

  // Site-wide external-link rule (adds the ↗ arrow) — self-injecting once.
  if (!document.querySelector('script[data-ext-links]')) {
    var el = document.createElement('script');
    el.src = 'external-links.js?v=2';
    el.setAttribute('data-ext-links', '');
    document.body.appendChild(el);
  }
})();
