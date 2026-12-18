/* ============================================================
   IBSU MEDIA CENTRE — shared chrome (self-injecting)
   Injects: header · search overlay · full-screen menu · footer.
   Wires: scroll-solid header · search open/close · EN/GE language
   (dispatches `media-lang`) · accent palette from localStorage.
   Load LAST on every media page. Safe to load once per page.
   ============================================================ */
(function () {
  if (window.__mcChrome) return; window.__mcChrome = true;

  /* ---- accent: apply saved palette before paint ---- */
  try {
    var acc = localStorage.getItem('media-accent') || 'signal';
    document.documentElement.setAttribute('data-accent', acc);
  } catch (e) { document.documentElement.setAttribute('data-accent', 'signal'); }

  var ARR = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

  /* sub-link helper */
  function sub(href, en, ge) {
    return '<li><a href="' + href + '"><span class="t" data-en="' + en + '" data-ge="' + ge + '">' + en + '</span><span class="go">' + ARR + '</span></a></li>';
  }

  var HEADER =
'<header class="site-header" id="siteHeader" data-screen-label="Header">' +
  '<div class="container header-row">' +
    '<a href="Media.html" class="mc-brand" aria-label="IBSU Media Centre">' +
      '<img class="logo-img" src="assets/ibsu-logo-white.png" alt="IBSU">' +
      '<span class="mc-word"><b>Media Centre</b><span data-en="Student newsroom" data-ge="სტუდენტური რედაქცია">Student newsroom</span></span>' +
    '</a>' +
    '<nav class="header-nav" aria-label="Primary">' +
      '<a href="Media-News.html" data-en="News" data-ge="ახალი ამბები">News</a>' +
      '<a href="Media-Radio.html" data-en="Radio IBSU" data-ge="რადიო IBSU">Radio IBSU</a>' +
      '<a href="Media-Newspaper.html" data-en="Newspaper" data-ge="გაზეთი">Newspaper</a>' +
    '</nav>' +
    '<div class="lang-switch">' +
      '<button type="button" class="lang-toggle" id="langToggle" data-lang="en" aria-label="Switch language">' +
        '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h15M10 2.5c2.2 2 3.4 4.8 3.4 7.5S12.2 15.5 10 17.5C7.8 15.5 6.6 12.7 6.6 10S7.8 4.5 10 2.5Z"/></svg>' +
        '<span class="lt-code">GE</span>' +
      '</button>' +
    '</div>' +
    '<div class="header-pill">' +
      '<button id="searchOpen"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="9" r="6"/><path d="M13.5 13.5 17 17"/></svg> <span data-en="Search" data-ge="ძებნა">Search</span></button>' +
      '<span class="sep"></span>' +
      '<a href="Media-Radio.html" class="hp-live"><span class="blip"></span> Live</a>' +
      '<span class="sep"></span>' +
      '<button data-menu-target="news"><span class="bars"><span></span><span></span><span></span></span> <span data-en="Menu" data-ge="მენიუ">Menu</span></button>' +
    '</div>' +
  '</div>' +
'</header>';

  var SEARCH =
'<div class="search-overlay" id="searchOverlay" role="dialog" aria-label="Search">' +
  '<img class="so-watermark" src="assets/ibsu-logo-color.png" alt="" aria-hidden="true">' +
  '<button class="so-close" id="searchClose" aria-label="Close search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5 19 19 M19 5 5 19"/></svg></button>' +
  '<div class="so-inner">' +
    '<h2 data-en="Search the Media Centre" data-ge="ძებნა მედია ცენტრში">Search the Media Centre</h2>' +
    '<p data-en="Search across news, reportage, multimedia, the radio archive and the IBSU newspaper." data-ge="მოძებნე სიახლეები, რეპორტაჟები, მულტიმედია, რადიოს არქივი და IBSU გაზეთი.">Search across news, reportage, multimedia, the radio archive and the IBSU newspaper.</p>' +
    '<div class="so-field"><input type="search" placeholder="Search the Media Centre…" aria-label="Search"></div>' +
    '<div class="so-links"><a href="Media-News.html" data-en="News" data-ge="სიახლეები">News</a><a href="Media-Radio.html" data-en="Radio IBSU" data-ge="რადიო IBSU">Radio IBSU</a><a href="Media-Newspaper.html" data-en="Newspaper" data-ge="გაზეთი">Newspaper</a></div>' +
  '</div>' +
'</div>';

  var MENU =
'<div class="mc-menu" id="mcMenu" data-open="false" role="dialog" aria-modal="true" aria-label="Menu">' +
  '<div class="mc-sheet"></div>' +
  '<div class="mc-watermark" aria-hidden="true">M</div>' +
  '<div class="mc-frame">' +
    '<div class="mc-top">' +
      '<a href="Media.html" aria-label="IBSU Media Centre"><img class="logo-img" src="assets/ibsu-logo-white.png" alt="IBSU"></a>' +
      '<button class="mc-close" id="mcClose"><span data-en="Close" data-ge="დახურვა">Close</span><span class="x"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 5 19 19 M19 5 5 19"/></svg></span></button>' +
    '</div>' +
    '<div class="mc-body">' +
      '<ul class="mc-list" id="mcList">' +
        '<li><a class="mc-link" href="Media-About.html" data-key="about" style="--acc:var(--eduhum)"><span class="label" data-en="About Us" data-ge="ჩვენ შესახებ">About Us</span><span class="arrow"></span></a></li>' +
        '<li><a class="mc-link" href="Media-News.html" data-key="news" style="--acc:var(--pop)"><span class="label" data-en="News" data-ge="ახალი ამბები">News</span><span class="arrow"></span></a></li>' +
        '<li><a class="mc-link" href="Media-Radio.html" data-key="radio" style="--acc:var(--yellow)"><span class="label" data-en="Radio IBSU" data-ge="რადიო IBSU">Radio IBSU</span><span class="arrow"></span></a></li>' +
        '<li><a class="mc-link" href="Media-Theses.html" data-key="theses" style="--acc:var(--ox-mid-2)"><span class="label" data-en="Diploma Theses" data-ge="სადიპლომო ნაშრომები">Diploma Theses</span><span class="arrow"></span></a></li>' +
        '<li><a class="mc-link" href="Media-Newspaper.html" data-key="paper" style="--acc:var(--pop)"><span class="label" data-en="IBSU Newspaper" data-ge="IBSU გაზეთი">IBSU Newspaper</span><span class="arrow"></span></a></li>' +
        '<li><a class="mc-link" href="Media-Students.html" data-key="students" style="--acc:var(--eduhum)"><span class="label" data-en="Students" data-ge="სტუდენტები">Students</span><span class="arrow"></span></a></li>' +
      '</ul>' +
      '<div class="mc-detail" id="mcDetail">' +
        '<div class="mc-panel" data-panel="about">' +
          '<div class="d-tag" data-en="— who we are" data-ge="— ვინ ვართ">— who we are</div>' +
          '<p class="d-blurb" data-en="The student newsroom of the School of <em>Education, Humanities &amp; Social Sciences</em>." data-ge="<em>განათლების, ჰუმანიტარულ და სოციალურ მეცნიერებათა</em> სკოლის სტუდენტური რედაქცია.">The student newsroom of the School of <em>Education, Humanities &amp; Social Sciences</em>.</p>' +
          '<ul class="mc-sub">' + sub('Media-About.html', 'About Us', 'ჩვენ შესახებ') + sub('Media-Club.html', 'Media Club', 'მედია კლუბი') + sub('Media-Contact.html', 'Contact', 'კონტაქტი') + '</ul>' +
        '</div>' +
        '<div class="mc-panel" data-panel="news">' +
          '<div class="d-tag" data-en="— the desks" data-ge="— რუბრიკები">— the desks</div>' +
          '<p class="d-blurb" data-en="Reporting, filmed and published by <em>journalism</em> students." data-ge="რეპორტაჟი, გადაღებული და გამოქვეყნებული <em>ჟურნალისტიკის</em> სტუდენტების მიერ.">Reporting, filmed and published by <em>journalism</em> students.</p>' +
          '<ul class="mc-sub">' + sub('Media-News.html', 'News', 'სიახლეები') + sub('Media-Reportage.html', 'Reportage', 'რეპორტაჟი') + sub('Media-Story.html', 'Story', 'სიუჟეტი') + sub('Media-Interview.html', 'Interview', 'ინტერვიუ') + sub('Media-Photo.html', 'Photo reportage', 'ფოტორეპორტაჟი') + sub('Media-Multimedia.html', 'Multimedia', 'მულტიმედია') + sub('Media-Print.html', 'Print media', 'ბეჭდური მედია') + '</ul>' +
        '</div>' +
        '<div class="mc-panel" data-panel="radio">' +
          '<div class="d-tag" data-en="— on air" data-ge="— ეთერში">— on air</div>' +
          '<p class="d-blurb" data-en="Student-run campus radio — <em>live</em> and on demand." data-ge="სტუდენტების მართული კამპუსის რადიო — <em>პირდაპირ</em> და ჩანაწერში.">Student-run campus radio — <em>live</em> and on demand.</p>' +
          '<ul class="mc-sub">' + sub('Media-Radio.html', 'Radio IBSU', 'რადიო IBSU') + sub('Media-Radio.html#shows', 'Shows', 'გადაცემები') + '</ul>' +
        '</div>' +
        '<div class="mc-panel" data-panel="theses">' +
          '<div class="d-tag" data-en="— graduating work" data-ge="— სადიპლომო">— graduating work</div>' +
          '<p class="d-blurb" data-en="Final journalism projects — <em>films</em>, features and print." data-ge="ჟურნალისტიკის სადიპლომო ნამუშევრები — <em>ფილმები</em>, სტატიები და ბეჭდური.">Final journalism projects — <em>films</em>, features and print.</p>' +
          '<ul class="mc-sub">' + sub('Media-Theses.html#y2025', '2024–2025', '2024–2025') + sub('Media-Theses.html#y2021', '2020–2021', '2020–2021') + sub('Media-Theses.html#y2020', '2019–2020', '2019–2020') + '</ul>' +
        '</div>' +
        '<div class="mc-panel" data-panel="paper">' +
          '<div class="d-tag" data-en="— the paper" data-ge="— გაზეთი">— the paper</div>' +
          '<p class="d-blurb" data-en="The student newspaper — columns, profiles and <em>reviews</em>." data-ge="სტუდენტური გაზეთი — სვეტები, პროფილები და <em>რეცენზიები</em>.">The student newspaper — columns, profiles and <em>reviews</em>.</p>' +
          '<ul class="mc-sub">' + sub('Media-Newspaper.html#column', 'Op-ed column', 'საავტორო სვეტი') + sub('Media-Newspaper.html#profile', 'Profile', 'პროფილი') + sub('Media-Newspaper.html#review', 'Review', 'რეცენზია') + sub('Media-Newspaper.html#blog', 'Blog', 'ბლოგი') + sub('Media-Newspaper.html#online', 'Online edition', 'ონლაინ გაზეთი') + '</ul>' +
        '</div>' +
        '<div class="mc-panel" data-panel="students">' +
          '<div class="d-tag" data-en="— the people" data-ge="— ხალხი">— the people</div>' +
          '<p class="d-blurb" data-en="The reporters, editors and presenters who <em>make it</em>." data-ge="რეპორტიორები, რედაქტორები და წამყვანები, რომლებიც <em>ქმნიან</em> ამ ყველაფერს.">The reporters, editors and presenters who <em>make it</em>.</p>' +
          '<ul class="mc-sub">' + sub('Media-Students.html', 'Students', 'სტუდენტები') + sub('Media-Club.html', 'Media Club', 'მედია კლუბი') + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="mc-foot">' +
      '<div class="mc-langs"><button data-lang="en" class="is-active">English</button><span class="sep">/</span><button data-lang="ge">ქართული</button></div>' +
      '<div class="mc-social">' +
        '<a href="https://www.facebook.com/media.ibsu.edu.ge" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9V7c0-.8.5-1 1-1h2V2.5h-3c-2.5 0-4 1.7-4 4V9H7v3.5h3V21.5h4V12.5h2.7l.6-3.5z"/></svg></a>' +
        '<a href="https://www.instagram.com/ibsumediacentre/" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>' +
        '<a href="https://www.youtube.com/" target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.5 7.2c-.3-1.1-1.1-1.9-2.2-2.2C18.4 4.5 12 4.5 12 4.5s-6.4 0-8.3.5C2.6 5.3 1.8 6.1 1.5 7.2 1 9.1 1 12 1 12s0 2.9.5 4.8c.3 1.1 1.1 1.9 2.2 2.2 1.9.5 8.3.5 8.3.5s6.4 0 8.3-.5c1.1-.3 1.9-1.1 2.2-2.2.5-1.9.5-4.8.5-4.8s0-2.9-.5-4.8zM10 15.5v-7l6 3.5z"/></svg></a>' +
      '</div>' +
    '</div>' +
  '</div>' +
'</div>';

  var FOOTER =
'<footer class="site-footer" data-screen-label="Footer">' +
  '<div class="container">' +
    '<div class="foot-top">' +
      '<div class="foot-crest"><a href="Media.html" class="mc-brand"><img class="logo-img" src="assets/ibsu-logo-hires.webp" alt="IBSU" style="height:64px"><span class="mc-word"><b>Media Centre</b><span data-en="Student newsroom" data-ge="სტუდენტური რედაქცია">Student newsroom</span></span></a></div>' +
      '<div class="foot-col"><h6 data-en="News" data-ge="ახალი ამბები">News</h6><ul>' +
        '<li><a href="Media-News.html" data-en="News" data-ge="სიახლეები">News</a></li><li><a href="Media-Reportage.html" data-en="Reportage" data-ge="რეპორტაჟი">Reportage</a></li><li><a href="Media-Story.html" data-en="Story" data-ge="სიუჟეტი">Story</a></li><li><a href="Media-Interview.html" data-en="Interview" data-ge="ინტერვიუ">Interview</a></li><li><a href="Media-Photo.html" data-en="Photo reportage" data-ge="ფოტორეპორტაჟი">Photo reportage</a></li><li><a href="Media-Multimedia.html" data-en="Multimedia" data-ge="მულტიმედია">Multimedia</a></li>' +
      '</ul></div>' +
      '<div class="foot-col"><h6 data-en="Sections" data-ge="განყოფილებები">Sections</h6><ul>' +
        '<li><a href="Media-Radio.html" data-en="Radio IBSU" data-ge="რადიო IBSU">Radio IBSU</a></li><li><a href="Media-Newspaper.html" data-en="IBSU Newspaper" data-ge="IBSU გაზეთი">IBSU Newspaper</a></li><li><a href="Media-Theses.html" data-en="Diploma Theses" data-ge="სადიპლომო ნაშრომები">Diploma Theses</a></li><li><a href="Media-Print.html" data-en="Print media" data-ge="ბეჭდური მედია">Print media</a></li><li><a href="Media-Students.html" data-en="Students" data-ge="სტუდენტები">Students</a></li>' +
      '</ul></div>' +
      '<div class="foot-col"><h6 data-en="Media Centre" data-ge="მედია ცენტრი">Media Centre</h6><ul>' +
        '<li><a href="Media-About.html" data-en="About Us" data-ge="ჩვენ შესახებ">About Us</a></li><li><a href="Media-Club.html" data-en="Media Club" data-ge="მედია კლუბი">Media Club</a></li><li><a href="Media-Contact.html" data-en="Contact" data-ge="კონტაქტი">Contact</a></li><li><a href="School-Education.html" data-en="Our School" data-ge="ჩვენი სკოლა">Our School</a></li><li><a href="index.html" data-en="IBSU main site" data-ge="IBSU მთავარი საიტი">IBSU main site</a></li>' +
      '</ul></div>' +
    '</div>' +
    '<div class="connect"><h6 data-en="Connect with us" data-ge="დაგვიკავშირდით">Connect with us</h6><div class="socials">' +
      '<a href="https://www.facebook.com/media.ibsu.edu.ge" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9V7c0-.8.5-1 1-1h2V2.5h-3c-2.5 0-4 1.7-4 4V9H7v3.5h3V21.5h4V12.5h2.7l.6-3.5z"/></svg></a>' +
      '<a href="https://www.instagram.com/ibsumediacentre/" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>' +
      '<a href="https://www.youtube.com/" target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.5 7.2c-.3-1.1-1.1-1.9-2.2-2.2C18.4 4.5 12 4.5 12 4.5s-6.4 0-8.3.5C2.6 5.3 1.8 6.1 1.5 7.2 1 9.1 1 12 1 12s0 2.9.5 4.8c.3 1.1 1.1 1.9 2.2 2.2 1.9.5 8.3.5 8.3.5s6.4 0 8.3-.5c1.1-.3 1.9-1.1 2.2-2.2.5-1.9.5-4.8.5-4.8s0-2.9-.5-4.8zM10 15.5v-7l6 3.5z"/></svg></a>' +
    '</div></div>' +
    '<div class="foot-bottom" style="display:flex;flex-wrap:wrap;gap:8px 22px;align-items:center;justify-content:space-between">' +
      '<span data-en="© 2026 IBSU Media Centre · School of Education, Humanities &amp; Social Sciences · Concept recreation — not affiliated with IBSU." data-ge="© 2026 IBSU მედია ცენტრი · განათლების, ჰუმანიტარულ და სოციალურ მეცნიერებათა სკოლა · კონცეფციის რეკრეაცია — არ არის აფილირებული IBSU-სთან.">© 2026 IBSU Media Centre · School of Education, Humanities &amp; Social Sciences · Concept recreation — not affiliated with IBSU.</span>' +
      '<span class="foot-legal" style="display:inline-flex;gap:18px;flex-wrap:wrap"><a href="Media-Privacy.html" data-en="Privacy" data-ge="კონფიდენციალურობა">Privacy</a><a href="Media-Cookies.html" data-en="Cookies" data-ge="Cookie ფაილები">Cookies</a><a href="Media-FAQ.html" data-en="FAQ" data-ge="ხშირი კითხვები">FAQ</a></span>' +
    '</div>' +
  '</div>' +
'</footer>';

  function injectTop(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); document.body.insertBefore(t.content, document.body.firstChild); }
  function injectBottom(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); document.body.appendChild(t.content); }

  function boot() {
    injectTop(HEADER);
    injectBottom(SEARCH);
    injectBottom(MENU);
    injectBottom(FOOTER);

    /* header solid on scroll */
    var hdr = document.getElementById('siteHeader');
    function onScroll() { hdr.classList.toggle('solid', window.scrollY > 80); }
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

    /* search */
    var so = document.getElementById('searchOverlay');
    document.getElementById('searchOpen').addEventListener('click', function () { so.classList.add('open'); var i = so.querySelector('input'); if (i) setTimeout(function () { i.focus(); }, 80); });
    document.getElementById('searchClose').addEventListener('click', function () { so.classList.remove('open'); });

    /* menu */
    var menu = document.getElementById('mcMenu');
    var links = [].slice.call(menu.querySelectorAll('.mc-link'));
    var panels = [].slice.call(menu.querySelectorAll('.mc-panel'));
    var activeKey = null;
    function setActive(key) {
      activeKey = key; var al = null;
      links.forEach(function (l) { var on = l.dataset.key === key; l.classList.toggle('is-active', on); if (on) al = l; });
      panels.forEach(function (p) { p.classList.toggle('is-active', p.dataset.panel === key); });
      if (al) { var a = getComputedStyle(al).getPropertyValue('--acc').trim(); if (a) { menu.style.setProperty('--active-acc', a); var d = document.getElementById('mcDetail'); if (d) d.style.setProperty('--acc', a); } }
    }
    function open(key) { menu.setAttribute('data-open', 'true'); document.body.style.overflow = 'hidden'; setActive(key || links[0].dataset.key); }
    function close() { menu.setAttribute('data-open', 'false'); document.body.style.overflow = ''; }
    [].slice.call(document.querySelectorAll('[data-menu-target]')).forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); open(b.dataset.menuTarget); }); });
    document.getElementById('mcClose').addEventListener('click', close);
    links.forEach(function (l) { l.addEventListener('mouseenter', function () { setActive(l.dataset.key); }); l.addEventListener('focus', function () { setActive(l.dataset.key); }); });
    menu.querySelectorAll('a[href]').forEach(function (a) { a.addEventListener('click', function () { if (a.getAttribute('href') !== '#') close(); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); so.classList.remove('open'); } });

    /* language */
    function translate(ge) {
      document.querySelectorAll('[data-en]').forEach(function (el) {
        var val = el.getAttribute(ge ? 'data-ge' : 'data-en'); if (val == null) return;
        if (/<[a-z]/i.test(val)) el.innerHTML = val; else el.textContent = val;
      });
    }
    var langToggle = document.getElementById('langToggle');
    var ltCode = langToggle.querySelector('.lt-code');
    var mcLangBtns = [].slice.call(menu.querySelectorAll('.mc-langs button'));
    function setLang(l) {
      var ge = (l === 'ge');
      document.documentElement.lang = ge ? 'ka' : 'en';
      document.documentElement.classList.toggle('ge', ge);
      langToggle.dataset.lang = l; ltCode.textContent = ge ? 'EN' : 'GE';
      mcLangBtns.forEach(function (b) { b.classList.toggle('is-active', b.dataset.lang === l); });
      translate(ge);
      if (activeKey) setActive(activeKey);
      document.dispatchEvent(new CustomEvent('media-lang', { detail: { ge: ge } }));
      try { localStorage.setItem('media-lang', l); } catch (e) {}
    }
    langToggle.addEventListener('click', function () { setLang(langToggle.dataset.lang === 'ge' ? 'en' : 'ge'); });
    mcLangBtns.forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang); }); });
    window.MediaLang = { set: setLang, isGe: function () { return document.documentElement.classList.contains('ge'); } };
    try { var saved = localStorage.getItem('media-lang'); if (saved) setLang(saved); else translate(false); } catch (e) { translate(false); }

    /* reveal */
    var rev = [].slice.call(document.querySelectorAll('[data-reveal]'));
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
      rev.forEach(function (el) { io.observe(el); });
      setTimeout(function () { rev.forEach(function (el) { el.classList.add('in'); }); }, 2500);
    } else { rev.forEach(function (el) { el.classList.add('in'); }); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  // Site-wide external-link rule (adds the ↗ arrow) — self-injecting once.
  if (!document.querySelector('script[data-ext-links]')) {
    var _el = document.createElement('script');
    _el.src = 'external-links.js?v=2';
    _el.setAttribute('data-ext-links', '');
    document.body.appendChild(_el);
  }
})();
