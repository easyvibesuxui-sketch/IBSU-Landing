/* ============================================================
   IBSU — per-level program listing
   Mounts a self-contained filter bar + table into
   <div id="programListing" data-level="bachelor|master|doctorate|medical|teacher">.
   Load AFTER i18n.js (so window.IBSU_i18n exists). Reuses the
   catalog dataset, scoped to one degree level.
   ============================================================ */
(function(){
  var mount = document.getElementById('programListing');
  if(!mount) return;
  var LEVEL = (mount.getAttribute('data-level') || 'bachelor').toLowerCase();

  /* --- Georgian strings (merged, never overwriting existing) --- */
  window.IBSU_KA = Object.assign({
    "Program":"პროგრამა",
    "Programs":"პროგრამები",
    "School":"სკოლა",
    "Language":"ენა",
    "Search programs by keyword…":"მოძებნე პროგრამა საკვანძო სიტყვით…",
    "All schools":"ყველა სკოლა",
    "All languages":"ყველა ენა",
    "English":"ინგლისური",
    "Georgian":"ქართული",
    "Reset":"გასუფთავება",
    "of":"/",
    "programs":"პროგრამა",
    "New":"ახალი",
    "No programs match these filters.":"ამ ფილტრებს პროგრამა არ შეესაბამება.",
    "Computer Science & Architecture":"კომპიუტერული მეცნიერება და არქიტექტურა",
    "Education & Humanities":"განათლება და ჰუმანიტარია",
    "School of Business":"ბიზნესის სკოლა",
    "School of Law":"სამართლის სკოლა",
    "School of Medicine":"მედიცინის სკოლა"
  }, window.IBSU_KA || {});

  var LEVEL_CLS = {
    bachelor:"lvl-bachelor", master:"lvl-master", doctorate:"lvl-doctorate",
    medical:"lvl-medical", teacher:"lvl-teacher"
  };

  var S_BUS = "School of Business",
      S_CS  = "Computer Science & Architecture",
      S_LAW = "School of Law",
      S_EDU = "Education & Humanities",
      S_MED = "School of Medicine";
  var DATA = [
    { lvl:"bachelor", name:"Business Administration — Management",        school:S_BUS, langs:["ge","en"] },
    { lvl:"bachelor", name:"Business Administration — Marketing",         school:S_BUS, langs:["ge","en"] },
    { lvl:"bachelor", name:"Business Administration — Finances",          school:S_BUS, langs:["ge","en"] },
    { lvl:"bachelor", name:"Business Administration — Accounting & Audit",school:S_BUS, langs:["ge","en"] },
    { lvl:"bachelor", name:"Business Administration — Tourism",           school:S_BUS, langs:["ge","en"] },
    { lvl:"bachelor", name:"Economics",                                  school:S_BUS, langs:["ge","en"] },
    { lvl:"bachelor", name:"Computer Science & Artificial Intelligence",  school:S_CS,  langs:["ge","en"] },
    { lvl:"bachelor", name:"Architecture",                               school:S_CS,  langs:["ge","en"] },
    { lvl:"bachelor", name:"Graphic Design",                             school:S_CS,  langs:["en"], isNew:true },
    { lvl:"bachelor", name:"Law",                                        school:S_LAW, langs:["ge"] },
    { lvl:"bachelor", name:"Public Administration & State Governance",    school:S_LAW, langs:["ge"] },
    { lvl:"bachelor", name:"American Studies",                           school:S_EDU, langs:["en"] },
    { lvl:"bachelor", name:"English Philology",                          school:S_EDU, langs:["en"] },
    { lvl:"bachelor", name:"International Relations",                     school:S_EDU, langs:["ge","en"] },
    { lvl:"bachelor", name:"Journalism",                                 school:S_EDU, langs:["ge"] },
    { lvl:"bachelor", name:"Public Relations",                           school:S_EDU, langs:["ge"], isNew:true },
    { lvl:"bachelor", name:"Psychology",                                 school:S_EDU, langs:["ge","en"], isNew:true },
    { lvl:"master", name:"Business Administration — Management", school:S_BUS, langs:["ge","en"] },
    { lvl:"master", name:"Business Administration — Marketing",  school:S_BUS, langs:["en"] },
    { lvl:"master", name:"Business Administration — Finance",    school:S_BUS, langs:["ge","en"] },
    { lvl:"master", name:"Law",                                 school:S_LAW, langs:["ge"] },
    { lvl:"master", name:"US Foreign Affairs",                  school:S_EDU, langs:["en"] },
    { lvl:"master", name:"American Studies",                    school:S_EDU, langs:["en"] },
    { lvl:"master", name:"Educational Administration",          school:S_EDU, langs:["ge"] },
    { lvl:"master", name:"Digital Media & Communication",       school:S_EDU, langs:["ge"] },
    { lvl:"master", name:"Computer Science",                    school:S_CS,  langs:["en"] },
    { lvl:"master", name:"Management & Information Technologies",school:S_CS,  langs:["en"] },
    { lvl:"doctorate", name:"Business Administration", school:S_BUS, langs:["en"] },
    { lvl:"doctorate", name:"Computer Science",        school:S_CS,  langs:["en"] },
    { lvl:"doctorate", name:"American Studies",        school:S_EDU, langs:["en"] },
    { lvl:"doctorate", name:"Educational Science",     school:S_EDU, langs:["en"] },
    { lvl:"medical", name:"Medical Doctor — one-cycle MD", school:S_MED, langs:["en"], href:"Medical Program.html" },
    { lvl:"teacher", name:"Teacher Training Educational Program", school:S_EDU, langs:["en"] }
  ];
  var ROWS = [];
  DATA.forEach(function(d){
    if(d.lvl !== LEVEL) return;
    d.langs.forEach(function(l){
      ROWS.push({ lvl:d.lvl, name:d.name, school:d.school, lang:l, isNew:d.isNew, href:d.href });
    });
  });

  function ge(s){ var d = window.IBSU_KA || {}; return d[s] || s; }
  var ARROW = '<svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>';
  var TICK  = '<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>';

  /* ---- build markup ---- */
  mount.classList.add('plist');
  mount.innerHTML =
    '<div class="cat-tools">'+
      '<div class="cat-filters">'+
        '<label class="cf-search">'+
          '<svg viewBox="0 0 20 20"><circle cx="9" cy="9" r="6"/><path d="M13.5 13.5 17 17"/></svg>'+
          '<input type="search" id="plSearch" autocomplete="off" placeholder="Search programs by keyword…" aria-label="Search programs by keyword">'+
        '</label>'+
        '<div class="cf-dd" id="plDdSchool"></div>'+
        '<div class="cf-dd" id="plDdLang"></div>'+
        '<button type="button" class="cf-reset" id="plReset">'+
          '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.6"/><path d="M20 5v6h-6"/></svg> Reset'+
        '</button>'+
        '<div class="cf-count"><strong id="plCount">0</strong> <span>of</span> <strong id="plTotal">0</strong> <span>programs</span></div>'+
      '</div>'+
    '</div>'+
    '<div class="cat-table">'+
      '<div class="ct-headrow" aria-hidden="true"><div>Program</div><div>School</div><div>Language</div><div></div></div>'+
      '<div class="ct-list" id="plList" role="list"></div>'+
      '<div class="ct-empty" id="plEmpty">No programs match these filters.</div>'+
    '</div>';

  /* ---- custom select ---- */
  function CustomSelect(container, conf){
    var btn  = document.createElement('button');
    btn.type = 'button'; btn.className = 'cf-dd-btn';
    btn.setAttribute('aria-haspopup','listbox');
    btn.setAttribute('aria-expanded','false');
    if(conf.label) btn.setAttribute('aria-label', conf.label);
    var lbl  = document.createElement('span');
    var chev = document.createElement('span'); chev.className = 'chev';
    btn.appendChild(lbl); btn.appendChild(chev);
    var menu = document.createElement('ul');
    menu.className = 'cf-dd-menu'; menu.setAttribute('role','listbox');
    if(conf.label) menu.setAttribute('aria-label', conf.label);
    container.appendChild(btn); container.appendChild(menu);
    var items = [], value = null, activeIdx = -1;
    function isOpen(){ return container.classList.contains('open'); }
    function setActive(i){ activeIdx = i; items.forEach(function(it,idx){ it.el.classList.toggle('active', idx===i); }); }
    function open(){ container.classList.add('open'); btn.setAttribute('aria-expanded','true'); var sel=-1; items.forEach(function(it,idx){ if(it.value===value) sel=idx; }); setActive(sel<0?0:sel); }
    function close(){ container.classList.remove('open'); btn.setAttribute('aria-expanded','false'); setActive(-1); }
    function select(v, fire){ value=v; var hit=null; items.forEach(function(it){ var on=it.value===v; it.el.setAttribute('aria-selected', on?'true':'false'); if(on) hit=it; }); lbl.textContent = hit?hit.label:''; if(fire!==false && conf.onChange) conf.onChange(v); }
    btn.addEventListener('click', function(){ isOpen()?close():open(); });
    btn.addEventListener('keydown', function(e){
      if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Enter'||e.key===' '){
        e.preventDefault();
        if(!isOpen()){ open(); return; }
        if(e.key==='Enter'||e.key===' '){ if(items[activeIdx]){ select(items[activeIdx].value,true); close(); } return; }
        var d = e.key==='ArrowDown'?1:-1; setActive(Math.max(0, Math.min(items.length-1, (activeIdx<0?0:activeIdx)+d)));
      } else if(e.key==='Escape'){ if(isOpen()){ e.preventDefault(); close(); } }
    });
    return {
      el: container,
      setOptions: function(list, val){
        items = []; menu.innerHTML = '';
        list.forEach(function(o){
          var li = document.createElement('li'); li.className='cf-dd-opt'; li.setAttribute('role','option');
          var t = document.createElement('span'); t.textContent = o.label;
          var tk = document.createElement('span'); tk.className='tick'; tk.innerHTML = TICK;
          li.appendChild(t); li.appendChild(tk);
          var rec = { value:o.value, label:o.label, el:li };
          li.addEventListener('click', function(){ select(o.value,true); close(); btn.focus(); });
          li.addEventListener('mouseenter', function(){ setActive(items.indexOf(rec)); });
          items.push(rec); menu.appendChild(li);
        });
        select(val!==undefined?val:(list[0]&&list[0].value), false);
      },
      setValue: function(v){ select(v, false); },
      close: close
    };
  }

  var listEl   = mount.querySelector('#plList');
  var emptyEl  = mount.querySelector('#plEmpty');
  var searchEl = mount.querySelector('#plSearch');
  var countEl  = mount.querySelector('#plCount');
  var totalEl  = mount.querySelector('#plTotal');
  var resetEl  = mount.querySelector('#plReset');

  var state = { school:"", lang:"", q:"" };

  var ddSchool = CustomSelect(mount.querySelector('#plDdSchool'), { label:"Filter by school", onChange:function(v){ state.school=v; render(); } });
  var ddLang   = CustomSelect(mount.querySelector('#plDdLang'),   { label:"Filter by language", onChange:function(v){ state.lang=v; render(); } });

  var schools = [];
  ROWS.forEach(function(d){ if(schools.indexOf(d.school)<0) schools.push(d.school); });
  ddSchool.setOptions([{ value:"", label:"All schools" }].concat(schools.map(function(s){ return { value:s, label:s }; })), "");
  ddLang.setOptions([{ value:"", label:"All languages" },{ value:"en", label:"English" },{ value:"ge", label:"Georgian" }], "");

  document.addEventListener('click', function(e){ if(!e.target.closest('.cf-dd')){ ddSchool.close(); ddLang.close(); } });

  listEl.className = "ct-list " + (LEVEL_CLS[LEVEL] || "");

  function render(){
    var q = state.q.trim().toLowerCase();
    var rows = ROWS.filter(function(d){
      if(state.school && d.school !== state.school) return false;
      if(state.lang && d.lang !== state.lang) return false;
      if(q){ var hay = (d.name+" "+d.school+" "+ge(d.name)+" "+ge(d.school)).toLowerCase(); if(hay.indexOf(q)<0) return false; }
      return true;
    });
    listEl.innerHTML = rows.map(function(d){
      var langs = '<span class="lang-tag '+d.lang+'">'+(d.lang==="ge"?"Georgian":"English")+'</span>';
      var newBadge = d.isNew ? '<span class="new">New</span>' : '';
      return ''+
      '<a class="prow" role="listitem" href="'+(d.href||'Program.html')+'">'+
        '<span class="pr-name"><span class="nm">'+d.name+'</span>'+newBadge+'</span>'+
        '<span class="pr-school desk">'+d.school+'</span>'+
        '<span class="pr-langs desk">'+langs+'</span>'+
        '<span class="pr-meta-mob"><span class="pr-langs">'+langs+'</span><span class="pr-school">'+d.school+'</span></span>'+
        '<span class="pr-go">'+ARROW+'</span>'+
      '</a>';
    }).join('');
    countEl.textContent = rows.length;
    totalEl.textContent = ROWS.length;
    emptyEl.classList.toggle('show', rows.length===0);
    if(document.documentElement.classList.contains('ge') && window.IBSU_i18n){ window.IBSU_i18n.translate(true); }
  }

  searchEl.addEventListener('input', function(){ state.q = searchEl.value; render(); });
  resetEl.addEventListener('click', function(){
    state.school=""; state.lang=""; state.q="";
    ddSchool.setValue(""); ddLang.setValue(""); searchEl.value="";
    render();
  });

  render();

  function syncPlaceholder(){
    var geOn = document.documentElement.classList.contains('ge');
    searchEl.placeholder = geOn ? "მოძებნე პროგრამა საკვანძო სიტყვით…" : "Search programs by keyword…";
  }
  new MutationObserver(syncPlaceholder).observe(document.documentElement, { attributes:true, attributeFilter:['class'] });
  syncPlaceholder();
})();
