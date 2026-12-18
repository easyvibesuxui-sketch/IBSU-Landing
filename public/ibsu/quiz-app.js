/* ============================================================
   IBSU — Quiz app: flow, scoring, persistence, bilingual render
   Views: #qzIntro / #qzPlay / #qzResult  (toggled via .on)
   Persists answers + index in localStorage so a refresh resumes.
   ============================================================ */
(function () {
  var D = window.QUIZ_DATA;
  if (!D) return;
  var Q = D.questions, S = D.schools;
  var N = Q.length;

  var LS_ANS = 'ibsu-quiz-answers';
  var LS_IDX = 'ibsu-quiz-index';
  var LS_DONE = 'ibsu-quiz-done';

  /* ---- state ---- */
  var answers = load(LS_ANS) || [];      // array of true/false, length up to N
  var idx = clampIdx(parseInt(localStorage.getItem(LS_IDX), 10) || 0);
  var lastIdx = idx;                      // for animation direction
  function ge() { return document.documentElement.classList.contains('ge'); }
  function t(o) { return ge() ? (o.ge || o.en) : (o.en || o.ge); }

  /* ---- elements ---- */
  var el = {
    intro:   document.getElementById('qzIntro'),
    play:    document.getElementById('qzPlay'),
    result:  document.getElementById('qzResult'),
    start:   document.getElementById('qzStart'),
    resume:  document.getElementById('qzResume'),
    card:    document.getElementById('qzCard'),
    qNo:     document.getElementById('qzQNo'),
    qText:   document.getElementById('qzQText'),
    counter: document.getElementById('qzCounter'),
    pct:     document.getElementById('qzPct'),
    barFill: document.getElementById('qzBarFill'),
    yes:     document.getElementById('qzYes'),
    no:      document.getElementById('qzNo'),
    back:    document.getElementById('qzBack'),
    exit:    document.getElementById('qzExit'),
    resInner:document.getElementById('qzResultInner')
  };

  /* ---- helpers ---- */
  function load(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } }
  function save(){ try { localStorage.setItem(LS_ANS, JSON.stringify(answers)); localStorage.setItem(LS_IDX, String(idx)); } catch(e){} }
  function clampIdx(i){ return Math.max(0, Math.min(i, N - 1)); }
  function show(view){
    [el.intro, el.play, el.result].forEach(function(v){ if(v) v.classList.remove('on'); });
    if (view) { view.classList.add('on'); }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ---- intro ---- */
  function answeredCount(){ var c=0; for(var i=0;i<N;i++){ if(answers[i]===true||answers[i]===false) c++; } return c; }
  function syncIntro(){
    if (!el.resume) return;
    var done = localStorage.getItem(LS_DONE) === '1';
    var count = answeredCount();
    if (done || count > 0) {
      el.resume.classList.add('show');
      var lbl = el.resume.querySelector('.qz-resume-lbl');
      if (lbl) {
        if (done) lbl.setAttribute('data-en', 'See your result'), lbl.setAttribute('data-ge', 'ნახე შენი შედეგი');
        else lbl.setAttribute('data-en', 'Resume (' + count + '/' + N + ')'), lbl.setAttribute('data-ge', 'გააგრძელე (' + count + '/' + N + ')');
        lbl.textContent = ge() ? lbl.getAttribute('data-ge') : lbl.getAttribute('data-en');
      }
    } else {
      el.resume.classList.remove('show');
    }
  }

  /* ---- play / render question ---- */
  function renderQuestion(animDir){
    var q = Q[idx];
    if (!q) return;
    function paint(){
      el.qNo.textContent = (ge() ? 'კითხვა ' : 'Question ') + (idx + 1);
      el.qText.textContent = t(q);
      el.counter.innerHTML = '<b>' + (idx + 1) + '</b> / ' + N;
      var pct = Math.round(((idx) / N) * 100);
      el.pct.textContent = pct + '%';
      el.barFill.style.width = (((idx) / N) * 100) + '%';
      el.back.disabled = (idx === 0);
      // reflect a previously-given answer (when navigating back)
      el.yes.classList.toggle('chosen', answers[idx] === true);
      el.no.classList.toggle('chosen', answers[idx] === false);
      // replay the geometric "load-in" of the answer tiles for each question
      var ansWrap = el.yes && el.yes.parentNode;
      if (ansWrap){ ansWrap.classList.remove('qz-loaded'); void ansWrap.offsetWidth; ansWrap.classList.add('qz-loaded'); }
    }
    if (animDir) {
      el.card.classList.add(animDir === 'next' ? 'swap-out' : 'swap-out');
      setTimeout(function(){
        paint();
        el.card.classList.remove('swap-out');
        el.card.classList.add('swap-in');
        requestAnimationFrame(function(){
          el.card.classList.add('swap-settle');
          el.card.classList.remove('swap-in');
          setTimeout(function(){ el.card.classList.remove('swap-settle'); }, 280);
        });
      }, 150);
    } else {
      paint();
    }
  }

  /* ---- URL routing: each step is its own page/history entry ----
     #         -> intro (start page)
     #q-1..N   -> a single question page
     #result   -> the finish page                                 */
  function nav(hash){
    var url = hash ? hash : location.pathname + location.search;
    if (location.hash === hash || (!hash && !location.hash)) { route(); }
    else { history.pushState(null, '', url); route(); }
  }
  function routeTarget(){
    var h = location.hash;
    if (h === '#result') return { v:'result' };
    var m = h.match(/^#q-(\d+)$/);
    if (m){ var n = parseInt(m[1],10); if (n>=1 && n<=N) return { v:'play', idx:n-1 }; }
    return { v:'intro' };
  }
  function route(){
    var r = routeTarget();
    if (r.v === 'intro'){
      if (el.intro){ show(el.intro); syncIntro(); }
      else {
        // questions page has no intro view: open the first unanswered question
        var n = answeredCount(); if (n >= N) n = N - 1;
        idx = clampIdx(n);
        history.replaceState(null, '', '#q-' + (idx + 1));
        show(el.play); renderQuestion(null);
      }
    } else if (r.v === 'result'){
      localStorage.setItem(LS_DONE, '1'); save();
      // the finish page now lives on its own (Quiz-Result.html); keep #result as a redirect
      if (el.play){ location.replace('Quiz-Result.html'); return; }
      renderResult(); show(el.result);
    } else {
      if (!el.play){ if (el.intro) show(el.intro); lastIdx = idx; return; }
      var dir = r.idx > lastIdx ? 'next' : (r.idx < lastIdx ? 'prev' : null);
      idx = clampIdx(r.idx); save();
      show(el.play); renderQuestion(dir);
    }
    lastIdx = idx;
  }

  function answer(val){
    answers[idx] = val;
    save();
    if (idx < N - 1) { nav('#q-' + (idx + 2)); }
    else { localStorage.setItem(LS_DONE, '1'); location.href = 'Quiz-Result.html'; }
  }

  function goBack(){
    if (idx === 0) { if (el.intro) nav(''); else location.href = 'Quiz.html'; return; }
    history.back();
  }

  function startQuiz(reset){
    if (reset) {
      answers = []; idx = 0; lastIdx = 0;
      localStorage.removeItem(LS_DONE);
      save();
    }
    nav('#q-' + (idx + 1));
  }

  /* ---- scoring ---- */
  function computeScores(){
    var totals = {}, yes = {};
    Object.keys(S).forEach(function(k){ totals[k]=0; yes[k]=0; });
    for (var i=0;i<N;i++){
      var a = Q[i].a; totals[a]++;
      if (answers[i] === true) yes[a]++;
    }
    var rows = Object.keys(S).map(function(k){
      var pct = totals[k] ? yes[k]/totals[k] : 0;
      return { key:k, yes:yes[k], total:totals[k], pct:pct };
    });
    rows.sort(function(a,b){ return b.pct - a.pct || b.yes - a.yes; });
    return rows;
  }

  function finish(){ nav('#result'); }

  /* ---- result ---- */
  function renderResult(){
    var rows = computeScores();
    var top = rows[0];
    var anyYes = rows.some(function(r){ return r.yes > 0; });

    if (!anyYes) {
      el.resInner.innerHTML = neutralResultHTML();
      wireResultButtons();
      return;
    }

    var sc = S[top.key];
    var name = t(sc.name), tag = t(sc.tag), desc = t(sc.desc);
    var second = rows[1] && rows[1].yes > 0 ? S[rows[1].key] : null;

    var progs = sc.programs.map(function(p){
      return '<a href="Catalog.html">' + esc(t(p)) +
        ' <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>';
    }).join('');

    var meters = rows.map(function(r, i){
      var s = S[r.key];
      return '<div class="qz-meter' + (i===0?' lead':'') + '" style="--mc:' + s.accent + '">' +
        '<div class="qz-meter-top"><span>' + esc(t(s.name)) + '</span><b>' + Math.round(r.pct*100) + '%</b></div>' +
        '<div class="qz-meter-track"><i data-w="' + (r.pct*100) + '"></i></div>' +
      '</div>';
    }).join('');

    var L = labels();
    var secondLine = second
      ? '<p class="qz-res-second" style="font-size:14.5px;color:var(--mute);margin-top:14px;">' +
          esc(L.alsoLeans) + ' <b style="color:var(--ink)">' + esc(t(second.name)) + '</b>.</p>'
      : '';

    el.resInner.innerHTML =
      '<div class="qz-res-top" data-reveal>' +
        '<div class="qz-res-band" style="--rc:' + sc.accent + '">' +
          '<div class="qz-res-eyebrow">' + esc(L.bestMatch) + '</div>' +
          '<div class="qz-res-name">' + esc(name) + '</div>' +
          '<div class="qz-res-tag">' + esc(tag) + '</div>' +
        '</div>' +
        '<div class="qz-res-body" style="--rc:' + sc.accent + '">' +
          '<div>' +
            '<p class="qz-res-desc">' + esc(desc) + '</p>' +
            secondLine +
            '<div class="qz-res-progs"><h4>' + esc(L.programsHere) + '</h4>' +
              '<div class="qz-prog-list">' + progs + '</div>' +
            '</div>' +
            '<div class="qz-res-acts">' +
              '<a class="btn dark" href="' + sc.page + '">' + esc(L.exploreSchool) +
                ' <svg class="arr" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>' +
              '<a class="qz-ghost" href="Catalog.html">' + esc(L.browseCatalog) + '</a>' +
              '<button class="qz-text" id="qzRetake" type="button">' + esc(L.retake) + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="qz-breakdown"><h4>' + esc(L.howYouScored) + '</h4>' + meters + '</div>' +
        '</div>' +
      '</div>';

    // animate meters in
    requestAnimationFrame(function(){
      setTimeout(function(){
        [].slice.call(el.resInner.querySelectorAll('.qz-meter-track > i')).forEach(function(b){
          b.style.width = b.getAttribute('data-w') + '%';
        });
        var rt = el.resInner.querySelector('.qz-res-top');
        if (rt) rt.classList.add('in');
      }, 60);
    });
    wireResultButtons();
  }

  function neutralResultHTML(){
    var L = labels();
    return '<div class="qz-res-top" data-reveal><div class="qz-res-band" style="--rc:var(--ox-blue)">' +
      '<div class="qz-res-eyebrow">' + esc(L.bestMatch) + '</div>' +
      '<div class="qz-res-name">' + esc(L.neutralTitle) + '</div>' +
      '<div class="qz-res-tag">' + esc(L.neutralTag) + '</div>' +
      '</div><div class="qz-res-body" style="--rc:var(--ox-blue)"><div>' +
      '<p class="qz-res-desc">' + esc(L.neutralDesc) + '</p>' +
      '<div class="qz-res-acts">' +
        '<a class="btn dark" href="Navigator.html" style="--rc:var(--ox-blue)">' + esc(L.openNavigator) + '</a>' +
        '<button class="qz-ghost" id="qzRetake" type="button">' + esc(L.retake) + '</button>' +
      '</div></div></div></div>';
  }

  function wireResultButtons(){
    var rt = document.getElementById('qzRetake');
    if (rt) rt.addEventListener('click', function(){ startQuiz(true); });
  }

  /* ---- bilingual UI strings (not driven by IBSU_KA, kept local) ---- */
  function labels(){
    if (ge()) return {
      bestMatch:'შენი საუკეთესო შესაბამისობა', programsHere:'პროგრამები აქ',
      exploreSchool:'ნახე სკოლა', browseCatalog:'დაათვალიერე კატალოგი', retake:'თავიდან გაიარე',
      howYouScored:'როგორ დააგროვე ქულები', alsoLeans:'ასევე იხრები →',
      neutralTitle:'ჯერ კიდევ ვარკვევთ', neutralTag:'ცოტა მეტი მონაცემი გვჭირდება',
      neutralDesc:'შენ თითქმის ყველა კითხვას „არა“ უპასუხე, ამიტომ მკაფიო მიმართულება ჯერ არ ჩანს. გაიარე ხელახლა და უპასუხე იმაზე ფიქრით, რა გხიბლავს მართლა — ან გადახედე IBSU ნავიგატორს.',
      openNavigator:'გახსენი ნავიგატორი'
    };
    return {
      bestMatch:'Your best match', programsHere:'Programmes here',
      exploreSchool:'Explore the school', browseCatalog:'Browse the catalog', retake:'Take it again',
      howYouScored:'How you scored', alsoLeans:'You also lean toward →',
      neutralTitle:"Let's keep looking", neutralTag:'We need a little more to go on',
      neutralDesc:"You answered 'no' to almost everything, so there isn't a clear direction yet. Take it again and answer thinking about what genuinely draws you — or browse the IBSU Navigator.",
      openNavigator:'Open the Navigator'
    };
  }

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }

  /* ---- events ---- */
  if (el.start) el.start.addEventListener('click', function(){ startQuiz(true); });
  if (el.resume) el.resume.addEventListener('click', function(){
    if (localStorage.getItem(LS_DONE) === '1') { location.href = 'Quiz-Result.html'; }
    else { idx = clampIdx(answeredCount()); nav('#q-' + (idx + 1)); }
  });
  if (el.yes) el.yes.addEventListener('click', function(){ answer(true); });
  if (el.no)  el.no.addEventListener('click', function(){ answer(false); });
  if (el.back) el.back.addEventListener('click', goBack);
  if (el.exit) el.exit.addEventListener('click', function(){ if (el.intro) nav(''); else location.href = 'Quiz.html'; });

  // browser back / forward moves between quiz pages
  window.addEventListener('popstate', route);

  document.addEventListener('keydown', function(e){
    if (!el.play || !el.play.classList.contains('on')) return;
    var k = e.key.toLowerCase();
    if (k === 'y' || k === '1') { answer(true); }
    else if (k === 'n' || k === '2' || k === 'arrowright') { answer(false); }
    else if (k === 'arrowleft' || k === 'backspace') { e.preventDefault(); goBack(); }
  });

  // re-render text when language toggles
  document.addEventListener('quizlang', function(){
    syncIntro();
    if (el.play && el.play.classList.contains('on')) renderQuestion(null);
    if (el.result && el.result.classList.contains('on')) renderResult();
  });

  /* ---- boot ---- */
  syncIntro();
  route();   // render whichever page the URL points at (supports deep-link + refresh)
})();
