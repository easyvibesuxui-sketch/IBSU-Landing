/* ============================================================
   IBSU Navigator — library app: render, filter, search, reader
   Bilingual: reads document.documentElement.classList 'ge'
   ============================================================ */
(function(){
  var ART = window.NV_ARTICLES || [];
  var SERIES = window.NV_SERIES || {};
  var SUBJECTS = window.NV_SUBJECTS || {};
  var SCHOOLS = window.NV_SCHOOLS || {};

  function ge(){ return document.documentElement.classList.contains('ge'); }
  function L(en, g){ return ge() ? (g || en) : en; }

  /* ---- UI label dictionary (dynamic chrome the static i18n won't catch) ---- */
  var UI = {
    all:        ["All series","ყველა სერია"],
    allSubjects:["All subjects","ყველა საგანი"],
    search:     ["Search by subject, profession, keyword…","ძებნა საგნით, პროფესიით, საკვანძო სიტყვით…"],
    results:    ["guides","გზამკვლევი"],
    read:       ["Read guide","წაიკითხე"],
    none:       ["No guides match your filters yet.","ჯერ ვერცერთი გზამკვლევი ვერ მოიძებნა."],
    clear:      ["Clear filters","ფილტრების გასუფთავება"],
    back:       ["All guides","ყველა გზამკვლევი"],
    related:    ["More on this subject","მეტი ამ საგანზე"],
    inSeries:   ["More in this series","მეტი ამ სერიაში"],
    part:       ["Part of the series","სერიის ნაწილი"],
    school:     ["School","სკოლა"],
    explore:    ["See this program","ნახე პროგრამა"]
  };
  function ui(k){ return ge() ? UI[k][1] : UI[k][0]; }

  /* ---- state ---- */
  var state = { series:"all", subject:"all", q:"" };

  /* ---- elements ---- */
  var elGrid, elCount, elSeriesTabs, elSubjectSel, elSearch, elEmpty;
  var elReader, elReaderBody;

  function subjectLabel(s){ var info = SUBJECTS[s]; return ge() && info ? info.ge : s; }
  function seriesLabel(k){ var s = SERIES[k]; return s ? (ge()? s.ge : s.en) : k; }
  function seriesIcon(k){
    var s = SERIES[k]; if(!s || !s.icon) return "";
    return '<svg class="nv-ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+s.icon+'</svg>';
  }
  function badge(k){
    return '<span class="nv-badge nv-acc-'+((SERIES[k]||{}).accent||'navy')+'">'+seriesIcon(k)+'<span>'+seriesLabel(k)+'</span></span>';
  }

  function filtered(){
    var q = state.q.trim().toLowerCase();
    return ART.filter(function(a){
      if(state.series !== "all" && a.series !== state.series) return false;
      if(state.subject !== "all" && a.subject !== state.subject) return false;
      if(q){
        var hay = (a.titleEn+" "+a.titleGe+" "+a.excerptEn+" "+a.excerptGe+" "+a.subject+" "+(SUBJECTS[a.subject]?SUBJECTS[a.subject].ge:"")+" "+seriesLabel(a.series)).toLowerCase();
        if(hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function cardHTML(a){
    var s = SERIES[a.series] || {};
    return '<article class="nv-card" data-id="'+a.id+'" tabindex="0" role="button" aria-label="'+ (ge()?a.titleGe:a.titleEn) +'">'+
      '<div class="nv-card-top">'+
        badge(a.series)+
        '<span class="nv-subj">'+subjectLabel(a.subject)+'</span>'+
      '</div>'+
      '<h3>'+(ge()?a.titleGe:a.titleEn)+'</h3>'+
      '<p>'+(ge()?a.excerptGe:a.excerptEn)+'</p>'+
      '<span class="nv-read">'+ui('read')+' <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span>'+
    '</article>';
  }

  function renderGrid(){
    var list = filtered();
    elCount.textContent = list.length + " " + ui('results');
    if(list.length === 0){
      elGrid.innerHTML = "";
      elEmpty.hidden = false;
      return;
    }
    elEmpty.hidden = true;
    elGrid.innerHTML = list.map(cardHTML).join("");
  }

  function renderSeriesTabs(){
    var html = '<button class="nv-tab'+(state.series==="all"?" on":"")+'" data-series="all"><svg class="nv-ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.2" y="2.2" width="4.6" height="4.6" rx="1"/><rect x="9.2" y="2.2" width="4.6" height="4.6" rx="1"/><rect x="2.2" y="9.2" width="4.6" height="4.6" rx="1"/><rect x="9.2" y="9.2" width="4.6" height="4.6" rx="1"/></svg>'+ui('all')+'</button>';
    Object.keys(SERIES).forEach(function(k){
      var s = SERIES[k];
      html += '<button class="nv-tab nv-acc-'+s.accent+(state.series===k?" on":"")+'" data-series="'+k+'">'+seriesIcon(k)+seriesLabel(k)+'</button>';
    });
    elSeriesTabs.innerHTML = html;
  }

  function renderSubjectSel(){
    // subjects that actually have at least one article
    var present = {};
    ART.forEach(function(a){ present[a.subject] = true; });
    var keys = Object.keys(SUBJECTS).filter(function(s){ return present[s]; });
    // group by school
    var html = '<option value="all">'+ui('allSubjects')+'</option>';
    Object.keys(SCHOOLS).forEach(function(scKey){
      var inSchool = keys.filter(function(s){ return SUBJECTS[s].school === scKey; });
      if(!inSchool.length) return;
      html += '<optgroup label="'+(ge()?SCHOOLS[scKey].ge:SCHOOLS[scKey].en)+'">';
      inSchool.forEach(function(s){
        html += '<option value="'+s+'"'+(state.subject===s?" selected":"")+'>'+subjectLabel(s)+'</option>';
      });
      html += '</optgroup>';
    });
    elSubjectSel.innerHTML = html;
  }

  /* ---- reader ---- */
  function bodyHTML(a){
    return a.body.map(function(b){
      var txt = ge() ? (b.ge||b.en) : b.en;
      if(b.t==="h") return '<h3>'+txt+'</h3>';
      if(b.t==="li") return '<li>'+txt+'</li>';
      return '<p>'+txt+'</p>';
    }).join("")
    // wrap consecutive <li> into <ul>
    .replace(/(<li>.*?<\/li>)(?=(<li>|<h3>|<p>|$))/g, function(m){ return m; });
  }

  function renderBody(a){
    // build with proper <ul> grouping
    var out = "", inList = false;
    a.body.forEach(function(b){
      var txt = ge() ? (b.ge||b.en) : b.en;
      if(b.t==="li"){
        if(!inList){ out += '<ul class="nv-list">'; inList = true; }
        out += '<li>'+txt+'</li>';
      } else {
        if(inList){ out += '</ul>'; inList = false; }
        if(b.t==="h") out += '<h3>'+txt+'</h3>';
        else out += '<p>'+txt+'</p>';
      }
    });
    if(inList) out += '</ul>';
    return out;
  }

  /* program detail deep-links per subject (best-effort to existing pages) */
  var PROGRAM_LINK = {
    "Psychology":"Program.html","Public Relations":"Program.html","International Relations":"Program.html",
    "Journalism":"Program.html","English Philology":"Program.html","Law":"Program.html",
    "Public Administration":"Program.html","Computer Science":"Program.html","Architecture":"Program.html",
    "Graphic Design":"Program.html","Management":"Program.html","Marketing":"Program.html",
    "Finance":"Program.html","Medical Doctor":"Medical Program.html"
  };
  var SCHOOL_LINK = {
    eduhum:"School-Education.html", law:"School-Law.html", computing:"School-Computing.html",
    business:"School-Business.html", medicine:"School-Medicine.html"
  };

  function openReader(id){
    var a = ART.find(function(x){ return x.id===id; });
    if(!a) return;
    var s = SERIES[a.series] || {};
    var sc = SUBJECTS[a.subject];
    var schoolKey = sc ? sc.school : null;

    var related = ART.filter(function(x){ return x.subject===a.subject && x.id!==a.id; }).slice(0,3);
    var relHTML = related.length ? (
      '<div class="nv-related"><span class="nv-rel-k">'+ui('related')+'</span><div class="nv-rel-grid">'+
      related.map(function(r){
        var rs = SERIES[r.series]||{};
        return '<button class="nv-rel-card" data-id="'+r.id+'">'+badge(r.series)+'<b>'+(ge()?r.titleGe:r.titleEn)+'</b></button>';
      }).join("")+'</div></div>'
    ) : "";

    var progLink = PROGRAM_LINK[a.subject] || "Catalog.html";
    var schoolLink = schoolKey ? SCHOOL_LINK[schoolKey] : null;

    elReaderBody.innerHTML =
      '<button class="nv-back" data-close>'+
        '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 8H3M7 4 3 8l4 4"/></svg> '+ui('back')+
      '</button>'+
      '<article class="nv-article">'+
        '<header class="nv-art-head">'+
          '<div class="nv-art-meta">'+
            badge(a.series)+
            '<span class="nv-subj">'+subjectLabel(a.subject)+'</span>'+
          '</div>'+
          '<h1>'+(ge()?a.titleGe:a.titleEn)+'</h1>'+
          '<p class="nv-art-ex">'+(ge()?a.excerptGe:a.excerptEn)+'</p>'+
        '</header>'+
        '<div class="nv-art-body">'+renderBody(a)+'</div>'+
        '<div class="nv-art-cta">'+
          '<a class="btn" href="'+progLink+'">'+ui('explore')+' <svg class="arr" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>'+
          (schoolLink ? '<a class="nv-ghost" href="'+schoolLink+'">'+(ge()?SCHOOLS[schoolKey].ge:SCHOOLS[schoolKey].en)+'</a>' : '')+
        '</div>'+
        relHTML+
      '</article>';

    elReader.classList.add('open');
    elReader.setAttribute('aria-hidden','false');
    document.body.classList.add('nv-lock');
    elReader.scrollTop = 0;
    var bk = elReaderBody.querySelector('.nv-back');
    if(bk) bk.focus();
    state.openId = id;
  }

  function closeReader(){
    elReader.classList.remove('open');
    elReader.setAttribute('aria-hidden','true');
    document.body.classList.remove('nv-lock');
    state.openId = null;
  }

  /* ---- wire ---- */
  function init(){
    elGrid = document.getElementById('nvGrid');
    elCount = document.getElementById('nvCount');
    elSeriesTabs = document.getElementById('nvSeriesTabs');
    elSubjectSel = document.getElementById('nvSubject');
    elSearch = document.getElementById('nvSearch');
    elEmpty = document.getElementById('nvEmpty');
    elReader = document.getElementById('nvReader');
    elReaderBody = document.getElementById('nvReaderBody');
    if(!elGrid) return;

    renderSeriesTabs();
    renderSubjectSel();
    renderGrid();

    elSeriesTabs.addEventListener('click', function(e){
      var b = e.target.closest('.nv-tab'); if(!b) return;
      state.series = b.dataset.series;
      [].forEach.call(elSeriesTabs.querySelectorAll('.nv-tab'), function(t){ t.classList.toggle('on', t===b); });
      renderGrid();
    });
    elSubjectSel.addEventListener('change', function(){ state.subject = this.value; renderGrid(); });
    elSearch.addEventListener('input', function(){ state.q = this.value; renderGrid(); });

    elGrid.addEventListener('click', function(e){
      var c = e.target.closest('.nv-card'); if(!c) return;
      openReader(c.dataset.id);
    });
    elGrid.addEventListener('keydown', function(e){
      if(e.key!=='Enter' && e.key!==' ') return;
      var c = e.target.closest('.nv-card'); if(!c) return;
      e.preventDefault(); openReader(c.dataset.id);
    });

    elReader.addEventListener('click', function(e){
      if(e.target.closest('[data-close]') || e.target===elReader){ closeReader(); return; }
      var rc = e.target.closest('.nv-rel-card');
      if(rc){ openReader(rc.dataset.id); }
    });
    document.addEventListener('keydown', function(e){ if(e.key==='Escape' && elReader.classList.contains('open')) closeReader(); });

    // empty-state clear button
    var cb = document.getElementById('nvClear');
    if(cb) cb.addEventListener('click', function(){
      state.series="all"; state.subject="all"; state.q="";
      elSearch.value=""; elSubjectSel.value="all";
      renderSeriesTabs(); renderGrid();
    });

    // deep-link ?a=<id> or ?subject=<key>
    try{
      var p = new URLSearchParams(location.search);
      var sub = p.get('subject');
      if(sub && SUBJECTS[sub]){ state.subject = sub; elSubjectSel.value = sub; renderGrid(); }
      var aid = p.get('a');
      if(aid) openReader(aid);
    }catch(e){}

    // re-render on language toggle
    var mo = new MutationObserver(function(){
      var open = state.openId;
      renderSeriesTabs(); renderSubjectSel(); renderGrid();
      elSearch.placeholder = ui('search');
      var ec = document.getElementById('nvEmptyTxt'); if(ec) ec.textContent = ui('none');
      var cbx = document.getElementById('nvClear'); if(cbx) cbx.textContent = ui('clear');
      if(open) openReader(open);
    });
    mo.observe(document.documentElement, { attributes:true, attributeFilter:['class'] });

    // initial placeholders
    elSearch.placeholder = ui('search');
    var et = document.getElementById('nvEmptyTxt'); if(et) et.textContent = ui('none');
    var cbx = document.getElementById('nvClear'); if(cbx) cbx.textContent = ui('clear');
  }

  if(document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
