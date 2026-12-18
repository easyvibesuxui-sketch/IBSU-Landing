/* ============================================================
   IBSU STUDENT CLUBS — feed renderers (news, clubs, profile).
   Reads window.ClubsData. Re-renders on `clubs-lang`.
   Load AFTER clubs-data.js and BEFORE clubs-chrome.js.
   ============================================================ */
(function () {
  var D = window.ClubsData; if (!D) return;
  var MON_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var MON_GE = ['იან', 'თებ', 'მარ', 'აპრ', 'მაი', 'ივნ', 'ივლ', 'აგვ', 'სექ', 'ოქტ', 'ნოე', 'დეკ'];
  function ge() { return document.documentElement.classList.contains('ge'); }
  function t(o, k) { var v = o[k + (ge() ? '_ge' : '_en')]; return v == null ? '' : v; }
  function fdate(iso) { var d = new Date(iso); var m = ge() ? MON_GE : MON_EN; return d.getDate() + ' ' + m[d.getMonth()] + ' ' + d.getFullYear(); }
  function fdatetime(n) { var d = fdate(n.date); return n.time ? d + ' · ' + n.time : d; }
  var ARR = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

  function clubName(slug) { var c = D.bySlug(slug); return c ? t(c, 'name') : ''; }
  function clubCat(slug) { var c = D.bySlug(slug); return c ? t(c, 'cat') : ''; }
  function newsHref(n) { return 'Clubs-NewsPost.html?id=' + n.id; }
  function profHref(slug) { return 'Clubs-Profile.html?club=' + slug; }
  function projHref(p) { return 'Clubs-Project.html?id=' + p.id; }
  function projImg(p) { return p.img || ''; }
  // resolve a photo for a news item: own img, else its club's img
  function newsImg(n) { var c = D.bySlug(n.club); return n.img || (c && c.img) || ''; }
  // .ph placeholder with a cover photo layered on top (striped fallback shows if it fails)
  function ph(src, label, extra) {
    return '<div class="ph" data-ph="' + label + '"' + (extra || '') + '>' +
      (src ? '<img src="' + src + '" alt="" loading="lazy" onerror="this.remove()">' : '') + '</div>';
  }

  function newsFeature(n) {
    var c = D.bySlug(n.club);
    return '' +
      '<a class="news-feature" href="' + newsHref(n) + '" data-reveal style="--cc:' + (c ? c.color : 'var(--volt)') + '">' +
        '<div class="nf-img">' + ph(newsImg(n), t(n, 'title').slice(0, 22)) + '</div>' +
        '<div class="nf-body">' +
          '<span class="nf-cat">' + clubCat(n.club) + '</span>' +
          '<h3>' + t(n, 'title') + '</h3>' +
          '<div class="nf-date">' + fdatetime(n) + '</div>' +
          '<span class="nf-go">' + (ge() ? 'სრულად' : 'Read story') + ' ' + ARR + '</span>' +
        '</div>' +
      '</a>';
  }

  function newsCard(n, i) {
    var c = D.bySlug(n.club);
    return '' +
      '<a class="ncard" href="' + newsHref(n) + '" id="n' + n.id + '" data-cat="' + (c ? c.cat_en.toLowerCase() : '') + '" data-reveal data-reveal-delay="' + (i % 3) + '">' +
        '<div class="nc-img">' + ph(newsImg(n), t(n, 'title').slice(0, 18), ' style="--c2:' + (c ? c.color + '22' : '#23262f') + '"') +
          '<span class="nc-date">' + fdatetime(n) + '</span>' +
          '<span class="nc-cat" style="background:' + (c ? c.color : 'var(--volt)') + ';color:#fff">' + clubCat(n.club) + '</span>' +
        '</div>' +
        '<div class="nc-body"><h3>' + t(n, 'title') + '</h3>' +
          '<span class="nc-go">' + (ge() ? 'სრულად' : 'Read more') + ' ' + ARR + '</span>' +
        '</div>' +
      '</a>';
  }

  function projectCard(p, i) {
    return '' +
      '<a class="proj" href="' + projHref(p) + '" data-cat="' + p.cat_en.toLowerCase().replace(/\s+/g, '-') + '" data-reveal data-reveal-delay="' + (i % 2) + '" style="--cc:' + p.color + '">' +
        '<div class="pj-bg ph" data-ph="' + t(p, 'title').replace(/[“”"]/g, '').slice(0, 22) + '"><img src="' + projImg(p) + '" alt="" loading="lazy" onerror="this.remove()"></div>' +
        '<div class="pj-scrim"></div>' +
        '<div class="pj-body">' +
          '<span class="pj-cat">' + t(p, 'cat') + '</span>' +
          '<h3>' + t(p, 'title') + '</h3>' +
          '<p>' + t(p, 'blurb') + '</p>' +
          '<span class="pj-foot"><span class="pj-date">' + fdate(p.date) + '</span><span class="pj-go">' + (ge() ? 'სრულად' : 'View project') + ' ' + ARR + '</span></span>' +
        '</div>' +
      '</a>';
  }

  function clubCard(c, i) {    return '' +
      '<a class="cl-card" href="' + profHref(c.slug) + '" data-cat="' + c.cat_en.toLowerCase() + '" data-reveal data-reveal-delay="' + (i % 3) + '" style="--cc:' + c.color + '">' +
        '<div class="cc-top"><span class="cc-ghost"><svg viewBox="0 0 24 24">' + c.icon + '</svg></span><span class="cc-ic"><svg viewBox="0 0 24 24">' + c.icon + '</svg></span><span class="cc-cat">' + t(c, 'cat') + '</span></div>' +
        '<div class="cc-body">' +
          '<h3>' + t(c, 'name') + '</h3>' +
          '<p class="cc-desc">' + t(c, 'short') + '</p>' +
          '<div class="cc-meta">' +
            '<span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' + t(c, 'sched') + '</span>' +
            '<span><svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>' + c.members + ' ' + (ge() ? 'წევრი' : 'members') + '</span>' +
          '</div>' +
          '<span class="cc-go">' + (ge() ? 'კლუბის ნახვა' : 'View club') + ' ' + ARR + '</span>' +
        '</div>' +
      '</a>';
  }

  function render() {
    document.querySelectorAll('[data-feed="news-feature"]').forEach(function (el) {
      el.innerHTML = newsFeature(D.NEWS[0]);
    });
    document.querySelectorAll('[data-feed="news-grid"]').forEach(function (el) {
      var skip = parseInt(el.getAttribute('data-skip') || '0', 10);
      var limit = parseInt(el.getAttribute('data-limit') || '999', 10);
      el.innerHTML = D.NEWS.slice(skip, skip + limit).map(newsCard).join('');
    });
    document.querySelectorAll('[data-feed="club-grid"]').forEach(function (el) {
      var limit = parseInt(el.getAttribute('data-limit') || '999', 10);
      el.innerHTML = D.CLUBS.slice(0, limit).map(clubCard).join('');
    });
    document.querySelectorAll('[data-feed="project-grid"]').forEach(function (el) {
      var skip = parseInt(el.getAttribute('data-skip') || '0', 10);
      var limit = parseInt(el.getAttribute('data-limit') || '999', 10);
      el.innerHTML = (D.PROJECTS || []).slice(skip, skip + limit).map(projectCard).join('');
    });
    // re-observe reveals after injection
    document.querySelectorAll('[data-feed] [data-reveal]').forEach(function (e) { e.classList.add('in'); });
  }

  // expose profile resolver for the profile page
  window.ClubsFeed = {
    render: render,
    getProfileClub: function () {
      var m = location.search.match(/club=([\w-]+)/);
      return D.bySlug(m ? m[1] : 'sport') || D.CLUBS[0];
    },
    getProfileProject: function () {
      var m = location.search.match(/id=(\d+)/);
      return (m && D.byProjId(parseInt(m[1], 10))) || D.PROJECTS[0];
    },
    getProfileNews: function () {
      var m = location.search.match(/id=(\d+)/);
      return (m && D.byNewsId(parseInt(m[1], 10))) || D.NEWS[0];
    },
    t: t, fdate: fdate, fdatetime: fdatetime, clubCat: clubCat, clubName: clubName, newsImg: newsImg, newsHref: newsHref
  };

  render();
  document.addEventListener('clubs-lang', render);
})();
