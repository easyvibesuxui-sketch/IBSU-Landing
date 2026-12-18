/* ============================================================
   IBSU STUDENT CLUBS — "GRAVITY"  ·  shared chrome (self-injecting)
   Injects: header · search overlay · full-screen menu · footer.
   Wires: scroll-solid header · search · EN/GE language (data-en/ge,
   persisted, dispatches `clubs-lang`) · full-screen menu open/close.
   Load LAST on every page. Set <body data-here="news"> to mark nav.
   ============================================================ */
(function () {
  if (window.__clChrome) return; window.__clChrome = true;

  var ARR = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
  var ARRUP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>';

  var NAV = [
    ['Clubs.html', 'Home', 'მთავარი', 'home'],
    ['Clubs-News.html', 'News', 'სიახლეები', 'news'],
    ['Clubs-Directory.html', 'Clubs', 'კლუბები', 'clubs'],
    ['Clubs-About.html', 'About', 'ჩვენ შესახებ', 'about'],
    ['Clubs-Projects.html', 'Projects', 'პროექტები', 'projects'],
    ['Clubs-Team.html', 'Team', 'გუნდი', 'team'],
    ['Clubs-Calendar.html', 'Calendar', 'კალენდარი', 'calendar'],
    ['Clubs-Contact.html', 'Contact', 'კონტაქტი', 'contact']
  ];
  var FORMS = [
    ['Clubs-Join.html', 'Join a club', 'კლუბში გაწევრიანება'],
    ['Clubs-About.html#start', 'Start a club', 'კლუბის დაარსება'],
    ['Clubs-Join.html#activity', 'Activity application', 'აქტივობის განაცხადი'],
    ['Clubs-Join.html#goods', 'Goods request', 'საქონლის მოთხოვნა'],
    ['Clubs-Calendar.html', 'Academic calendar', 'აკადემიური კალენდარი']
  ];

  var FB = 'https://facebook.com', IG = 'https://instagram.com', TW = 'https://twitter.com';
  function soc() {
    return '<a href="' + FB + '" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9V7c0-.8.5-1 1-1h2V2.5h-3c-2.5 0-4 1.7-4 4V9H7v3.5h3V21.5h4V12.5h2.7l.6-3.5z"/></svg></a>' +
      '<a href="' + IG + '" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>' +
      '<a href="' + TW + '" target="_blank" rel="noopener" aria-label="X"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 3h3l-6.6 7.5L21.7 21h-5.9l-4.2-5.5L6.6 21H3.5l7-8L2.6 3h6l3.8 5z"/></svg></a>';
  }

  var BRAND =
    '<a href="Clubs.html" class="cl-brand" aria-label="IBSU Student Clubs">' +
      '<img class="logo-img" src="assets/ibsu-logo-white.png" alt="IBSU">' +
      '<span class="cl-mark"><b>GRA<em>V</em>ITY<span class="cl-clubs"> CLUBS</span></b><span data-en="IBSU" data-ge="IBSU">IBSU</span></span>' +
    '</a>';

  var HEADER =
'<header class="cl-header" id="clHeader" data-screen-label="Header"><div class="cl-row">' +
  BRAND +
  '<div class="cl-tools">' +
    '<button class="cl-lang" id="clLang" data-lang="en" aria-label="Switch language"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h15M10 2.5c2.2 2 3.4 4.8 3.4 7.5S12.2 15.5 10 17.5C7.8 15.5 6.6 12.7 6.6 10S7.8 4.5 10 2.5Z"/></svg><span class="lt-code">GE</span></button>' +
    '<button class="cl-icon" id="clSearchOpen" aria-label="Search"><svg viewBox="0 0 20 20"><circle cx="9" cy="9" r="6"/><path d="M13.5 13.5 17 17"/></svg></button>' +
    '<button class="cl-menu-btn" id="clMenuOpen"><span class="bars"><span></span><span></span><span></span></span><span class="lbl" data-en="Menu" data-ge="მენიუ">Menu</span></button>' +
  '</div>' +
'</div></header>';

  var SEARCH =
'<div class="cl-search" id="clSearch" role="dialog" aria-label="Search">' +
  '<div class="so-wm" aria-hidden="true">CLUBS</div>' +
  '<button class="so-close" id="clSearchClose" aria-label="Close search"><svg viewBox="0 0 24 24"><path d="M5 5 19 19M19 5 5 19"/></svg></button>' +
  '<div class="so-inner">' +
    '<h2 data-en="Search Clubs" data-ge="კლუბების ძებნა">Search Clubs</h2>' +
    '<p data-en="Find a club, an event or the latest from across IBSU student life." data-ge="მოძებნე კლუბი, ღონისძიება ან უახლესი ამბები IBSU-ის სტუდენტური ცხოვრებიდან.">Find a club, an event or the latest from across IBSU student life.</p>' +
    '<div class="so-field"><input type="search" placeholder="Search…" aria-label="Search"></div>' +
    '<div class="so-links"><a href="Clubs-Directory.html" data-en="Clubs" data-ge="კლუბები">Clubs</a><a href="Clubs-News.html" data-en="News" data-ge="სიახლეები">News</a><a href="Clubs-Join.html" data-en="Join" data-ge="გაწევრიანება">Join</a></div>' +
  '</div>' +
'</div>';

  var MENU =
'<div class="cl-fsmenu" id="clMenu" data-open="false" role="dialog" aria-modal="true" aria-label="Menu">' +
  '<div class="fm-wm" aria-hidden="true">GO</div>' +
  '<div class="fm-top">' +
    '<a href="Clubs.html" aria-label="Home"><img class="logo-img" src="assets/ibsu-logo-white.png" alt="IBSU"></a>' +
    '<button class="fm-close" id="clMenuClose"><span data-en="Close" data-ge="დახურვა">Close</span><span class="x"><svg viewBox="0 0 24 24"><path d="M5 5 19 19M19 5 5 19"/></svg></span></button>' +
  '</div>' +
  '<div class="fm-body">' +
    '<nav class="fm-nav" aria-label="Primary">' +
      NAV.map(function (n, i) { return '<a href="' + n[0] + '"><span class="idx">0' + (i + 1) + '</span><span data-en="' + n[1] + '" data-ge="' + n[2] + '">' + n[1] + '</span></a>'; }).join('') +
    '</nav>' +
    '<div class="fm-side">' +
      '<div><h4 data-en="Forms & requests" data-ge="ფორმები და განაცხადები">Forms & requests</h4>' +
        '<div class="fm-forms">' +
          FORMS.map(function (f) { return '<a href="' + f[0] + '"><span data-en="' + f[1] + '" data-ge="' + f[2] + '">' + f[1] + '</span>' + ARR + '</a>'; }).join('') +
        '</div>' +
      '</div>' +
      '<div class="fm-foot">' +
        '<div class="fm-langs"><button data-lang="en" class="is-active">English</button><span class="sep">/</span><button data-lang="ge">ქართული</button></div>' +
        '<div class="fm-social">' + soc() + '</div>' +
      '</div>' +
    '</div>' +
  '</div>' +
'</div>';

  function col(title_en, title_ge, items) {
    return '<div class="cl-foot-col"><h6 data-en="' + title_en + '" data-ge="' + title_ge + '">' + title_en + '</h6><ul>' +
      items.map(function (it) { return '<li><a href="' + it[0] + '" data-en="' + it[1] + '" data-ge="' + it[2] + '">' + it[1] + '</a></li>'; }).join('') +
      '</ul></div>';
  }

  var FOOTER =
'<footer class="cl-footer" data-screen-label="Footer"><div class="wrap">' +
  '<div class="cl-foot-top">' +
    '<div class="cl-foot-brand">' +
      '<img class="logo-img" src="assets/ibsu-logo-white.png" alt="IBSU">' +
      '<div class="cl-mark"><b style="font-size:24px">GRA<em style="color:var(--volt)">V</em>ITY CLUBS</b><span style="display:block;font-family:var(--mono);font-size:9px;letter-spacing:.22em;text-transform:uppercase;opacity:.6;margin-top:4px" data-en="IBSU" data-ge="IBSU">IBSU</span></div>' +
      '<p data-en="A dozen student-run clubs and a full season of sport, culture and competition at Black Sea International University." data-ge="ათეულამდე სტუდენტური კლუბი და სავსე სეზონი სპორტის, კულტურისა და შეჯიბრებებისა შავი ზღვის საერთაშორისო უნივერსიტეტში.">A dozen student-run clubs and a full season of sport, culture and competition at Black Sea International University.</p>' +
    '</div>' +
    col('Explore', 'გაეცანი', [['Clubs-Directory.html', 'Clubs', 'კლუბები'], ['Clubs-News.html', 'News', 'სიახლეები'], ['Clubs-Projects.html', 'Projects', 'პროექტები'], ['Clubs-Team.html', 'Team', 'გუნდი']]) +
    col('Get involved', 'ჩაერთე', [['Clubs-Join.html', 'Join a club', 'გაწევრიანება'], ['Clubs-About.html#start', 'Start a club', 'კლუბის დაარსება'], ['Clubs-Join.html#activity', 'Activity form', 'აქტივობის ფორმა'], ['Clubs-Contact.html', 'Contact', 'კონტაქტი']]) +
    col('IBSU', 'IBSU', [['Student.html', 'Student hub', 'სტუდენტის გვერდი'], ['Events.html', 'Events', 'ღონისძიებები'], ['News-Student.html', 'Student news', 'სტუდენტური სიახლეები'], ['index.html', 'Main site', 'მთავარი საიტი']]) +
  '</div>' +
  '<div class="cl-foot-bottom">' +
    '<span data-en="© 2026 IBSU Student Clubs · Concept recreation — not affiliated with IBSU." data-ge="© 2026 IBSU სტუდენტური კლუბები · კონცეფციის რეკრეაცია — არ არის აფილირებული IBSU-სთან.">© 2026 IBSU Student Clubs · Concept recreation — not affiliated with IBSU.</span>' +
    '<span class="cl-foot-legal" style="display:inline-flex;gap:18px;flex-wrap:wrap;margin-left:auto"><a href="Clubs-Privacy.html" data-en="Privacy" data-ge="კონფიდენციალურობა">Privacy</a><a href="Clubs-Cookies.html" data-en="Cookies" data-ge="Cookie ფაილები">Cookies</a><a href="Clubs-FAQ.html" data-en="FAQ" data-ge="ხშირი კითხვები">FAQ</a></span>' +
    '<div class="socials">' + soc() + '</div>' +
  '</div>' +
'</div></footer>';

  function injTop(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); document.body.insertBefore(t.content, document.body.firstChild); }
  function injBot(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); document.body.appendChild(t.content); }

  function boot() {
    injTop(HEADER);
    injBot(SEARCH);
    injBot(MENU);
    injBot(FOOTER);

    /* mark current nav */
    var here = document.body.getAttribute('data-here');
    if (here) { document.querySelectorAll('.cl-nav a[data-key="' + here + '"]').forEach(function (a) { a.classList.add('is-here'); }); }

    /* header solid on scroll */
    var hdr = document.getElementById('clHeader');
    function onScroll() { hdr.classList.toggle('solid', window.scrollY > 60); }
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

    /* search */
    var so = document.getElementById('clSearch');
    document.getElementById('clSearchOpen').addEventListener('click', function () { so.classList.add('open'); var i = so.querySelector('input'); if (i) setTimeout(function () { i.focus(); }, 80); });
    document.getElementById('clSearchClose').addEventListener('click', function () { so.classList.remove('open'); });

    /* full-screen menu */
    var menu = document.getElementById('clMenu');
    function mOpen() { menu.setAttribute('data-open', 'true'); document.body.style.overflow = 'hidden'; }
    function mClose() { menu.setAttribute('data-open', 'false'); document.body.style.overflow = ''; }
    document.getElementById('clMenuOpen').addEventListener('click', mOpen);
    document.getElementById('clMenuClose').addEventListener('click', mClose);
    menu.querySelectorAll('a[href]').forEach(function (a) { a.addEventListener('click', function () { if (a.getAttribute('href').indexOf('#') !== 0) mClose(); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { mClose(); so.classList.remove('open'); } });

    /* language */
    function translate(ge) {
      document.querySelectorAll('[data-en]').forEach(function (el) {
        var val = el.getAttribute(ge ? 'data-ge' : 'data-en'); if (val == null) return;
        if (/<[a-z]/i.test(val)) el.innerHTML = val; else el.textContent = val;
      });
    }
    var langBtn = document.getElementById('clLang');
    var ltCode = langBtn.querySelector('.lt-code');
    var fmLangBtns = [].slice.call(menu.querySelectorAll('.fm-langs button'));
    function setLang(l) {
      var ge = (l === 'ge');
      document.documentElement.lang = ge ? 'ka' : 'en';
      document.documentElement.classList.toggle('ge', ge);
      langBtn.dataset.lang = l; ltCode.textContent = ge ? 'EN' : 'GE';
      fmLangBtns.forEach(function (b) { b.classList.toggle('is-active', b.dataset.lang === l); });
      translate(ge);
      document.dispatchEvent(new CustomEvent('clubs-lang', { detail: { ge: ge } }));
      try { localStorage.setItem('clubs-lang', l); } catch (e) {}
    }
    langBtn.addEventListener('click', function () { setLang(langBtn.dataset.lang === 'ge' ? 'en' : 'ge'); });
    fmLangBtns.forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang); }); });
    window.ClubsLang = { set: setLang, isGe: function () { return document.documentElement.classList.contains('ge'); } };
    try { var saved = localStorage.getItem('clubs-lang'); if (saved) setLang(saved); else translate(false); } catch (e) { translate(false); }

    /* reveal */
    var rev = [].slice.call(document.querySelectorAll('[data-reveal]'));
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
      rev.forEach(function (el) { io.observe(el); });
      setTimeout(function () { rev.forEach(function (el) { el.classList.add('in'); }); }, 2600);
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
