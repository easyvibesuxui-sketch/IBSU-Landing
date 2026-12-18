/* ============================================================
   IBSU — Quiz RESULT page (standalone Quiz-Result.html)
   Reads the saved answers, scores them and renders the finish
   page. Mirrors renderResult() in quiz-app.js so the embedded
   and standalone results stay identical. Bilingual (en / ge).
   ============================================================ */
(function () {
  var D = window.QUIZ_DATA;
  if (!D) return;
  var Q = D.questions, S = D.schools;
  var N = Q.length;

  var LS_ANS = 'ibsu-quiz-answers';
  var LS_IDX = 'ibsu-quiz-index';
  var LS_DONE = 'ibsu-quiz-done';

  var answers = load(LS_ANS) || [];
  var resInner = document.getElementById('qzResultInner');
  if (!resInner) return;

  function load(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } }
  function ge(){ return document.documentElement.classList.contains('ge'); }
  function t(o){ return ge() ? (o.ge || o.en) : (o.en || o.ge); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }

  /* ---- scoring (normalised by category size) ---- */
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

  function answeredCount(){ var c=0; for(var i=0;i<N;i++){ if(answers[i]===true||answers[i]===false) c++; } return c; }

  /* ---- bilingual UI strings (kept local, mirrors quiz-app.js) ---- */
  function labels(){
    if (ge()) return {
      title:'Quiz - აირჩიე პროფესია',
      eyebrow:'შენი შედეგი',
      bestMatch:'შენი საუკეთესო შესაბამისობა', programsHere:'პროგრამები აქ',
      exploreSchool:'ნახე სკოლა', browseCatalog:'დაათვალიერე კატალოგი', retake:'თავიდან დაწყება',
      howYouScored:'როგორ დააგროვე ქულები', alsoLeans:'ასევე იხრები →',
      basedOn:'დაფუძნებულია შენს', answersOf:'პასუხზე',
      neutralTitle:'ჯერ კიდევ ვარკვევთ', neutralTag:'ცოტა მეტი მონაცემი გვჭირდება',
      neutralDesc:'შენ თითქმის ყველა კითხვას „არა“ უპასუხე, ამიტომ მკაფიო მიმართულება ჯერ არ ჩანს. გაიარე ხელახლა და უპასუხე იმაზე ფიქრით, რა გხიბლავს მართლა — ან გადახედე IBSU ნავიგატორს.',
      openNavigator:'გახსენი ნავიგატორი'
    };
    return {
      title:'Quiz - Choose a profession',
      eyebrow:'Your result',
      bestMatch:'Your best match', programsHere:'Programmes here',
      exploreSchool:'Explore the school', browseCatalog:'Browse the catalog', retake:'Take it again',
      howYouScored:'How you scored', alsoLeans:'You also lean toward →',
      basedOn:'Based on your', answersOf:'answers',
      neutralTitle:"Let's keep looking", neutralTag:'We need a little more to go on',
      neutralDesc:"You answered 'no' to almost everything, so there isn't a clear direction yet. Take it again and answer thinking about what genuinely draws you — or browse the IBSU Navigator.",
      openNavigator:'Open the Navigator'
    };
  }

  /* ---- render — a single clean card: heading + description + restart ---- */
  function renderResult(){
    var rows = computeScores();
    var top = rows[0];
    var anyYes = rows.some(function(r){ return r.yes > 0; });
    var L = labels();

    if (!anyYes) {
      resInner.innerHTML = neutralResultHTML(L);
      revealCard(); wireResultButtons();
      return;
    }

    var sc = S[top.key];
    var desc = t(sc.desc);

    resInner.innerHTML =
      '<div class="qz-res-card" style="--rc:' + sc.accent + '">' +
        '<h1 class="qz-res-headline">' + esc(L.title) + '</h1>' +
        '<p class="qz-res-lead">' + esc(desc) + '</p>' +
        '<div class="qz-res-simple-acts">' +
          '<button class="btn" id="qzRetake" type="button">' + esc(L.retake) + '</button>' +
        '</div>' +
      '</div>';

    revealCard();
    wireResultButtons();
  }

  function neutralResultHTML(L){
    return '<div class="qz-res-card" style="--rc:var(--ox-blue)">' +
      '<h1 class="qz-res-headline">' + esc(L.title) + '</h1>' +
      '<p class="qz-res-lead">' + esc(L.neutralDesc) + '</p>' +
      '<div class="qz-res-simple-acts">' +
        '<button class="btn" id="qzRetake" type="button">' + esc(L.retake) + '</button>' +
      '</div></div>';
  }

  function revealCard(){
    requestAnimationFrame(function(){
      var c = resInner.querySelector('.qz-res-card');
      if (c) c.classList.add('in');
    });
  }

  /* Take it again: clear progress, jump back into the questions */
  function wireResultButtons(){
    var rt = document.getElementById('qzRetake');
    if (rt) rt.addEventListener('click', function(){
      try {
        localStorage.removeItem(LS_ANS);
        localStorage.removeItem(LS_IDX);
        localStorage.removeItem(LS_DONE);
      } catch(e){}
      location.href = 'Quiz-Questions.html#q-1';
    });
  }

  /* mark the quiz complete (so the intro shows "See your result") */
  try { if (answeredCount() > 0) localStorage.setItem(LS_DONE, '1'); } catch(e){}

  /* re-render when the language toggles */
  document.addEventListener('quizlang', renderResult);

  renderResult();
})();
