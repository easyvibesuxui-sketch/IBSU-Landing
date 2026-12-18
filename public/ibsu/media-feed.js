/* ============================================================
   IBSU MEDIA CENTRE — feed renderer
   Reads window.MEDIA and fills containers by id. Re-renders on the
   `media-lang` event so EN/GE stays live. Call the relevant
   MediaRender.* method from each page after the data + this script.
   ============================================================ */
window.MediaRender = (function () {
  var M = window.MEDIA;
  var MON_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var MON_GE = ['იან','თებ','მარ','აპრ','მაი','ივნ','ივლ','აგვ','სექ','ოქტ','ნოე','დეკ'];

  function ge() { return document.documentElement.classList.contains('ge'); }
  function t(en, geS) { return ge() ? geS : en; }
  function L(o) { return ge() ? o.ge : o.en; }

  function date(iso) {
    var p = iso.split('-'); var mo = parseInt(p[1], 10) - 1;
    return parseInt(p[2], 10) + ' ' + (ge() ? MON_GE[mo] : MON_EN[mo]) + ' ' + p[0];
  }
  function dateParts(iso) {
    var p = iso.split('-'); var mo = parseInt(p[1], 10) - 1;
    return { d: parseInt(p[2], 10), m: (ge() ? MON_GE[mo] : MON_EN[mo]), y: p[0] };
  }

  var ICON = {
    article: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7M9 9h2"/></svg>',
    video:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5L10 15.5z" fill="currentColor" stroke="none"/></svg>',
    photo:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L19 6h0a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    print:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h13v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v9a2 2 0 0 1-2 2M8 9h5M8 13h5M8 17h3"/></svg>',
    audio:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    radio:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z"/><path d="M16 4 8 8"/><circle cx="9" cy="14.5" r="2.5"/><path d="M16 13h2M16 16h2"/></svg>'
  };
  var ARR = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

  // per-category presentation meta for the hub desks
  var CAT = {
    news:       { acc: 'var(--eduhum)',  img: 'assets/photos/audience.png',     ic: ICON.article, en: 'The daily feed — campus and city, as reported by students.', ge: 'ყოველდღიური ნაკადი — კამპუსი და ქალაქი სტუდენტების თვალით.' },
    reportage:  { acc: 'var(--ox-mid)',  img: 'assets/photos/man-navy.png',      ic: ICON.article, en: 'On-the-ground reporting — people, places and the long look.', ge: 'რეპორტაჟი ადგილიდან — ადამიანები, ადგილები და ღრმა ხედვა.' },
    story:      { acc: 'var(--pop)',     img: 'assets/photos/woman-green.png',   ic: ICON.article, en: 'Features and human stories told at length.', ge: 'ისტორიები და ადამიანური ამბები, მოყოლილი ვრცლად.' },
    interview:  { acc: 'var(--ox-mid-2)',img: 'assets/photos/model.png',         ic: ICON.audio,   en: 'Conversations with makers, alumni and visiting voices.', ge: 'საუბრები შემქმნელებთან, კურსდამთავრებულებთან და სტუმრებთან.' },
    photo:      { acc: 'var(--eduhum)',  img: 'assets/photos/hero-campus.png',   ic: ICON.photo,   en: 'The city and the campus, frame by frame.', ge: 'ქალაქი და კამპუსი — კადრი კადრზე.' },
    multimedia: { acc: 'var(--pop-d)',   img: 'assets/photos/hero-meeting.jpg',  ic: ICON.video,   en: 'Video, audio and interactive work from the newsroom.', ge: 'ვიდეო, აუდიო და ინტერაქტიული ნამუშევრები რედაქციიდან.' },
    print:      { acc: 'var(--yellow)',  img: 'assets/photos/notebook-orange.png',ic: ICON.print,  en: 'The student paper and journals, in print and PDF.', ge: 'სტუდენტური გაზეთი და ჟურნალები — ბეჭდურად და PDF-ში.' }
  };

  function catLabel(key) { var c = M.categories.find(function (x) { return x.key === key; }); return c ? (ge() ? c.ge : c.en) : key; }
  function catFile(key) { var c = M.categories.find(function (x) { return x.key === key; }); return c && c.file ? c.file : 'Media.html'; }

  function byDate(a, b) { return a.date < b.date ? 1 : -1; }
  function inCat(s, key) { return s.cats.indexOf(key) !== -1; }

  function storyCard(s, delay) {
    var d = delay ? ' data-reveal-delay="' + delay + '"' : '';
    var fmt = M.formats[s.format];
    return '<div class="card news" data-reveal' + d + ' data-school="eduhum" data-format="' + s.format + '">' +
      '<a class="c-img" href="Media-Post.html?id=' + s.id + '"><img src="' + s.img + '" alt="">' +
        '<span class="badges"><span class="b-date">' + date(s.date) + '</span><span class="b-read">' + s.read + ' min</span></span></a>' +
      '<h3><a href="Media-Post.html?id=' + s.id + '">' + L(s).title + '</a></h3>' +
      '<div class="tags"><span class="school">' + catLabel(s.cats[0]) + '</span><span>' + (ge() ? fmt.ge : fmt.en) + '</span></div>' +
    '</div>';
  }

  /* ---- HUB: desks ---- */
  function hubDesks(id) {
    var el = document.getElementById(id); if (!el) return;
    el.innerHTML = M.categories.filter(function (c) { return c.file; }).map(function (c, i) {
      var meta = CAT[c.key];
      return '<a class="desk" href="' + c.file + '" data-reveal data-reveal-delay="' + (i % 3) + '" style="--dk:' + meta.acc + '">' +
        '<span class="dk-img"><img src="' + meta.img + '" alt=""></span>' +
        '<span class="dk-ico">' + meta.ic + '</span>' +
        '<span class="dk-k">' + t('Desk', 'რუბრიკა') + '</span>' +
        '<h3>' + (ge() ? c.ge : c.en) + '</h3>' +
        '<p>' + (ge() ? meta.ge : meta.en) + '</p>' +
        '<span class="dk-go">' + t('Open feed', 'ნახე ნაკადი') + ' ' + ARR + '</span>' +
      '</a>';
    }).join('');
  }

  /* ---- HUB: latest grid ---- */
  function hubLatest(id, n) {
    var el = document.getElementById(id); if (!el) return;
    el.innerHTML = M.stories.slice().sort(byDate).slice(0, n || 4).map(function (s, i) { return storyCard(s, i % 4); }).join('');
  }

  /* ---- FEED PAGE ---- */
  var feedState = { cat: null, fmt: 'all' };
  function renderFeed() {
    var grid = document.getElementById('feedGrid'); if (!grid) return;
    var list = M.stories.filter(function (s) { return inCat(s, feedState.cat); }).sort(byDate);
    if (feedState.fmt !== 'all') list = list.filter(function (s) { return s.format === feedState.fmt; });
    grid.innerHTML = list.map(function (s, i) { return storyCard(s, i % 4); }).join('') ||
      '<p style="color:var(--mute)">' + t('Nothing here yet.', 'ჯერ აქ არაფერია.') + '</p>';
    var cnt = document.getElementById('feedCount');
    if (cnt) cnt.textContent = list.length + ' ' + t('items', 'მასალა');
    grid.querySelectorAll('[data-reveal]').forEach(function (e) { e.classList.add('in'); });
  }
  function feed(catKey) {
    feedState.cat = catKey;
    // build format chips present in this category
    var bar = document.getElementById('feedChips');
    if (bar) {
      var fmts = []; M.stories.forEach(function (s) { if (inCat(s, catKey) && fmts.indexOf(s.format) === -1) fmts.push(s.format); });
      function chip(key, labEn, labGe) { return '<button class="fchip" data-fmt="' + key + '">' + t(labEn, labGe) + '</button>'; }
      bar.innerHTML = chip('all', 'All', 'ყველა') + fmts.map(function (f) { return chip(f, M.formats[f].en, M.formats[f].ge); }).join('');
      bar.querySelectorAll('.fchip').forEach(function (b) {
        b.addEventListener('click', function () {
          feedState.fmt = b.dataset.fmt;
          bar.querySelectorAll('.fchip').forEach(function (x) { x.classList.toggle('is-active', x === b); });
          renderFeed();
        });
      });
      bar.querySelector('.fchip').classList.add('is-active');
    }
    renderFeed();
  }

  /* ---- RADIO ---- */
  function radioNow() {
    var n = M.radio.now;
    var show = document.getElementById('rNowShow'); if (show) show.textContent = ge() ? n.showGe : n.showEn;
    var tr = document.getElementById('rNowTrack'); if (tr) tr.textContent = ge() ? n.trackGe : n.trackEn;
    var by = document.getElementById('rNowBy'); if (by) by.textContent = ge() ? n.byGe : n.byEn;
  }
  function shows(id) {
    var el = document.getElementById(id); if (!el) return;
    el.innerHTML = M.radio.shows.map(function (s) {
      var o = L(s);
      return '<div class="show-row">' +
        '<span class="show-when"><b>' + (ge() ? s.timeGe : s.timeEn).split('·')[0].trim() + '</b>' + (ge() ? s.timeGe : s.timeEn).split('·')[1] + '</span>' +
        '<span class="show-main"><h3>' + o.title + '</h3><p>' + o.desc + '</p><span class="show-host">' + ICON.audio + ' ' + o.host + '</span></span>' +
        '<span class="show-tag">' + (ge() ? s.tagGe : s.tagEn) + '</span>' +
      '</div>';
    }).join('');
  }

  /* ---- THESES ---- */
  function theses(id) {
    var el = document.getElementById(id); if (!el) return;
    el.innerHTML = M.theses.map(function (y) {
      var rows = y.items.map(function (it) {
        var o = L(it);
        return '<div class="thesis" data-reveal><span class="th-kind">' + ICON[it.format] + '</span>' +
          '<span><h3>' + o.title + '</h3><div class="th-author">' + o.author + '</div><div class="th-sup">' + (ge() ? it.supGe : it.supEn) + '</div></span></div>';
      }).join('');
      return '<div id="' + y.id + '" style="scroll-margin-top:96px"><div class="year-head"><h2>' + (ge() ? y.yearGe : y.yearEn) + '</h2><span class="yr-rule"></span><span class="yr-count">' + y.items.length + ' ' + t('works', 'ნამუშევარი') + '</span></div><div class="thesis-grid">' + rows + '</div></div>';
    }).join('');
    el.querySelectorAll('[data-reveal]').forEach(function (e) { e.classList.add('in'); });
  }

  /* ---- NEWSPAPER COLUMNS ---- */
  function columns() {
    Object.keys(M.columns).forEach(function (key) {
      var el = document.getElementById('col-' + key); if (!el) return;
      el.innerHTML = M.columns[key].map(function (c) {
        var o = L(c); var dp = dateParts(c.date);
        return '<a class="frow" href="Media-Post.html?id=' + (c.id || key) + '">' +
          '<span class="fr-date"><b>' + dp.d + '</b> ' + dp.m + ' ' + dp.y + '</span>' +
          '<span class="fr-main"><span class="fr-tags"><span class="fr-tag">' + o.author + '</span></span><h3>' + o.title + '</h3></span>' +
          '<span class="fr-go">' + ARR + '</span></a>';
      }).join('');
    });
  }

  /* ---- TEAM ---- */
  function team(id) {
    var el = document.getElementById(id); if (!el) return;
    el.innerHTML = M.team.map(function (m, i) {
      var o = L(m);
      return '<div class="member" data-reveal data-reveal-delay="' + (i % 4) + '"><span class="m-ph"><img src="' + m.img + '" alt=""><span class="m-on">' + o.name + '</span></span><div class="m-role">' + o.role + '</div></div>';
    }).join('');
    el.querySelectorAll('[data-reveal]').forEach(function (e) { e.classList.add('in'); });
  }

  /* ---- POST (single article) ---- */
  function post() {
    var id = new URLSearchParams(location.search).get('id');
    var s = (window.MEDIA_INDEX && window.MEDIA_INDEX[id]) ||
            M.stories.find(function (x) { return x.id === id; }) || M.stories[0];
    var o = L(s);
    var set = function (sel, val, html) { var e = document.querySelector(sel); if (e) { if (html) e.innerHTML = val; else e.textContent = val; } };
    set('#postTitle', o.title);
    set('#postImg', '<img src="' + s.img + '" alt="">', true);
    set('#postDate', date(s.date));
    set('#postCat', catLabel(s.cats[0]));
    set('#postRead', s.read + ' min ' + t('read', 'საკითხავი'));
    var crumbCat = document.getElementById('postCrumbCat');
    if (crumbCat) { crumbCat.textContent = catLabel(s.cats[0]); crumbCat.href = catFile(s.cats[0]); }
    set('#postStand', o.excerpt);
    // article body — render story-specific blocks, fall back to a short intro
    var bodyEl = document.getElementById('postBody');
    if (bodyEl) {
      var blocks = s.body;
      if (!blocks || !blocks.length) {
        blocks = [{ t: 'p', en: o.excerpt, ge: o.excerpt },
          { t: 'p',
            en: 'This story was reported, produced and published by students of the IBSU Media Centre. The full piece — with video, photographs and the original interviews — is published across the Media Centre’s desks.',
            ge: 'ეს ამბავი მოამზადეს, აწარმოეს და გამოაქვეყნეს IBSU მედია ცენტრის სტუდენტებმა. სრული მასალა — ვიდეოთი, ფოტოებითა და ორიგინალი ინტერვიუებით — გამოქვეყნებულია მედია ცენტრის რუბრიკებში.' }];
      }
      bodyEl.innerHTML = blocks.map(function (b) {
        var v = L(b);
        if (b.t === 'h') return '<h2>' + v + '</h2>';
        if (b.t === 'q') return '<blockquote class="pullquote">' + v + '</blockquote>';
        if (b.t === 'fig') return '<figure class="art-figure inline"><img src="' + b.src + '" alt="">' + (v ? '<figcaption>' + v + '</figcaption>' : '') + '</figure>';
        return '<p>' + v + '</p>';
      }).join('');
    }
    // related = same first category, other stories
    var rel = document.getElementById('postRelated');
    if (rel) {
      rel.innerHTML = M.stories.filter(function (x) { return x.id !== s.id && inCat(x, s.cats[0]); }).slice(0, 3).map(function (x) { return storyCard(x); }).join('');
      rel.querySelectorAll('[data-reveal]').forEach(function (e) { e.classList.add('in'); });
    }
    document.title = o.title + ' — IBSU Media Centre';
  }

  // re-render everything currently on the page when language flips
  function refresh() {
    if (document.getElementById('hubDesks')) hubDesks('hubDesks');
    if (document.getElementById('hubLatest')) hubLatest('hubLatest', 8);
    if (feedState.cat) renderFeed();
    if (document.getElementById('showList')) shows('showList');
    if (document.getElementById('rNowTrack')) radioNow();
    if (document.getElementById('thesesWrap')) theses('thesesWrap');
    if (document.getElementById('teamGrid')) team('teamGrid');
    if (document.getElementById('col-column')) columns();
    if (document.querySelector('#postTitle')) post();
  }
  document.addEventListener('media-lang', refresh);

  return { hubDesks: hubDesks, hubLatest: hubLatest, feed: feed, shows: shows, radioNow: radioNow, theses: theses, columns: columns, team: team, post: post };
})();
