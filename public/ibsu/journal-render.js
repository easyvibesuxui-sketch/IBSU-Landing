/* ============================================================
   IBSU Scientific Journals — page renderers.
   window.JournalPages[name]() returns HTML for each in-page
   "page", plus aside() for the persistent sidebar. Helpers come
   from window.JX (journal-app.js).
   ============================================================ */
(function (w, d) {
  "use strict";

  function J() { return w.JX.J; }
  function esc(s) { return w.JX.esc(s); }
  function ui(k) { return w.JX.ui(k); }
  function L(o) { return w.JX.L()(o); }
  function ini(n) { return w.JX.initials(n); }

  function currentIssue() {
    var iss = J().issues || [];
    for (var i = 0; i < iss.length; i++) if (iss[i].current) return iss[i];
    return iss[0];
  }

  /* ===================== SIDEBAR ===================== */
  function aside() {
    var j = J();
    // Quick links — mirror the real journal sidebars
    var qlinks = [
      ["#guidelines", { en: "Instructions for Authors", ge: "ინსტრუქცია ავტორებს" }],
      ["#editorial", { en: "Editorial Team", ge: "სარედაქციო გუნდი" }],
      ["#indexing", { en: "Abstracting & Indexing", ge: "აბსტრაჰირება და ინდექსირება" }],
      ["#review", { en: "Review Process", ge: "რეცენზირების პროცესი" }],
      ["#ethics", { en: "Publication Ethics", ge: "გამოცემის ეთიკა" }],
      ["#scope", { en: "Aim & Scope", ge: "მიზანი და სფერო" }],
      ["#contact", { en: "Contact Us", ge: "დაგვიკავშირდი" }]
    ].map(function (x) { return '<a href="' + x[0] + '">' + esc(L(x[1])) + '</a>'; }).join("");

    var facts = '<div class="jx-facts">' +
      row(ui("issn"), esc(j.issn)) + row(ui("eissn"), esc(j.eissn)) +
      row(ui("doiPrefix"), esc(j.doi)) + row(ui("frequency"), esc(L(j.freq))) +
      row(ui("founded"), String(j.since)) + '</div>';

    var idx = (j.indexing || []).map(function (x) { return '<span class="ixchip">' + esc(x) + '</span>'; }).join("");

    return '<div class="aside-card" data-reveal><h5>' + ui("factsTitle") + '</h5>' + facts + '</div>' +
      '<div class="aside-card" data-reveal><h5>' + ui("quickLinks") + '</h5><nav class="quick-links">' + qlinks + '</nav></div>' +
      '<div class="aside-card" data-reveal><h5>' + ui("indexedIn") + '</h5><div class="aside-index">' + idx + '</div></div>';
  }

  /* ===================== HOME ===================== */
  function home() {
    var j = J(), cur = currentIssue();
    var topics = (j.topics[w.JX.lang] || j.topics.en).slice(0, 8);
    var chips = topics.map(function (t) { return '<span class="jx-chip">' + esc(t) + '</span>'; }).join("");

    var cfp = "";
    if (j.callForPapers) {
      cfp = '<div class="cfp" data-reveal><span class="tag">' + ui("cfpTag") + '</span>' +
        '<h3>' + esc(cur ? cur.vol + " · " + cur.year : L(j.title)) + '</h3>' +
        '<p>' + esc(L(j.callForPapers)) + '</p>' +
        '<a class="cfp-btn" href="#submission"><span>' + ui("cfpBtn") + '</span>' + arrow() + '</a></div>';
    }

    var stats = "";
    if (j.rich && j.stats) {
      var st = j.stats;
      stats = '<div style="margin-top:34px;" data-reveal>' +
        '<h4 class="rk">' + ui("statsTitle") + (st.issue ? ' · ' + esc(L(st.issue)) : '') + '</h4>' +
        '<div class="jx-stats">' +
          stat(st.submitted, ui("stSubmitted")) +
          stat(st.accepted, ui("stAccepted")) +
          stat(st.rejected, ui("stRejected")) +
          stat(st.rejection || (st.rejPct != null ? st.rejPct + "%" : "—"), ui("stRej")) +
        '</div></div>';
    }

    return '<div class="jx-page">' +
      (cfp ? cfp + '<div style="height:30px"></div>' : '') +
      '<div class="jx-page-head" data-reveal><div class="jx-kicker">' + ui("aboutJ") + '</div>' +
        '<h2>' + ui("scope") + '</h2></div>' +
      '<div class="jx-prose" data-reveal><p>' + esc(L(j.scope)) + '</p></div>' +
      '<h4 class="rk" style="margin-top:28px;">' + ui("coverage") + '</h4>' +
      '<div class="jx-chips" data-reveal>' + chips + '</div>' +
      stats +
      '<div class="jx-cta" style="margin-top:34px;" data-reveal>' +
        '<div><h3>' + ui("ctaTitle") + '</h3><p>' + ui("ctaText") + '</p></div>' +
        '<a class="jx-btn" href="#submission"><span>' + ui("submit") + '</span>' + arrow() + '</a></div>' +
    '</div>';
  }

  /* ===================== AIM & SCOPE ===================== */
  function scope() {
    var j = J();
    var topics = (j.topics[w.JX.lang] || j.topics.en);
    var chips = topics.map(function (t) { return '<span class="jx-chip">' + esc(t) + '</span>'; }).join("");
    return page(ui("scope"), L(j.title), null,
      '<div class="jx-prose" data-reveal><p>' + esc(L(j.scope)) + '</p>' +
      '<p>' + esc(L({ en: "The journal welcomes original research articles, review articles and short communications. All submissions are evaluated for academic rigour, originality and relevance to the journal's scope.", ge: "ჟურნალი იღებს ორიგინალურ კვლევით სტატიებს, მიმოხილვით სტატიებსა და მოკლე შეტყობინებებს. ყველა განაცხადი ფასდება აკადემიური სიზუსტის, ორიგინალურობისა და ჟურნალის სფეროსთან შესაბამისობით." })) + '</p></div>' +
      '<h4 class="rk" style="margin-top:30px;">' + ui("coverage") + '</h4>' +
      '<div class="jx-chips" data-reveal>' + chips + '</div>');
  }

  /* ===================== EDITORIAL TEAM ===================== */
  function editorial() {
    var j = J(), board = (j.board[w.JX.lang] || j.board.en);
    var items = board.map(function (m, i) {
      var name = m.split(" — ")[0], aff = m.split(" — ").slice(1).join(" — ");
      var lead = i === 0;
      return '<li><span class="ava">' + esc(ini(name)) + '</span><span class="who"><b>' + esc(name) + '</b>' +
        (aff ? '<span>' + esc(aff) + '</span>' : '') + '</span>' +
        (lead ? '<span class="lead-badge">' + ui("boardLead") + '</span>' : '') + '</li>';
    }).join("");
    return page(ui("editorial"), ui("editorial"),
      L({ en: "The editorial board brings together scholars from IBSU and partner universities across the region.", ge: "სარედაქციო საბჭო აერთიანებს მეცნიერებს IBSU-დან და რეგიონის პარტნიორი უნივერსიტეტებიდან." }),
      '<ul class="jx-board" data-reveal>' + items + '</ul>');
  }

  /* ===================== INSTRUCTIONS ===================== */
  function guidelines() {
    var g = w.JX.SHARED.instructions;
    var blocks = g.blocks.map(function (b) {
      return '<div class="jx-block"><h3>' + esc(L(b.h)) + '</h3><p>' + esc(L(b.body)) + '</p></div>';
    }).join("");
    return page(ui("guidelines"), ui("guidelines"), L(g.intro),
      '<div data-reveal>' + blocks +
        '<div class="jx-cta" style="margin-top:30px;"><div><h3>' + ui("guideTpl") + '</h3>' +
        '<p>' + esc(L({ en: "Prepare your manuscript using the official formatting template before submission.", ge: "მოამზადეთ ხელნაწერი ოფიციალური შაბლონით წარდგენამდე." })) + '</p></div>' +
        '<a class="jx-btn ghost" href="#">' + download() + '<span>' + ui("guideTpl") + '</span></a></div></div>');
  }

  /* ===================== REVIEW PROCESS ===================== */
  function review() {
    var r = w.JX.SHARED.review;
    var steps = r.steps.map(function (s, i) {
      return '<div class="jx-step"><span class="n">' + (i + 1) + '</span><div><h4>' + esc(L(s.h).replace(/^\d+\s*·\s*/, "")) + '</h4><p>' + esc(L(s.body)) + '</p></div></div>';
    }).join("");
    return page(ui("review"), ui("review"), L(r.intro), '<div class="jx-steps" data-reveal>' + steps + '</div>');
  }

  /* ===================== SUBMISSION ===================== */
  function submission() {
    var j = J();
    var cfp = j.callForPapers ? '<div class="jx-note" data-reveal style="margin-bottom:24px;"><b>' + ui("cfpTag") + ':</b> ' + esc(L(j.callForPapers)) + '</div>' : '';
    var form =
      '<form class="jx-form" data-jform data-reveal>' +
        '<div class="jx-row2"><div class="jx-field"><label>' + ui("fName") + '</label><input type="text" required></div>' +
        '<div class="jx-field"><label>' + ui("fEmail") + '</label><input type="email" required></div></div>' +
        '<div class="jx-field"><label>' + ui("fAffil") + '</label><input type="text"></div>' +
        '<div class="jx-field"><label>' + ui("fTitle") + '</label><input type="text" required></div>' +
        '<div class="jx-field"><label>' + ui("fMsg") + '</label><textarea></textarea></div>' +
        '<div><button class="jx-btn" type="submit"><span>' + ui("fSubmit") + '</span>' + arrow() + '</button></div>' +
        '<div class="jform-note" style="display:none;color:var(--j);font-weight:600;font-size:14.5px;"></div>' +
      '</form>';
    var rich = "";
    if (j.rich) {
      rich = '<div style="margin-top:40px;" data-reveal><div class="jx-page-head"><div class="jx-kicker">' + ui("reviewerTitle") + '</div><h2 style="font-size:26px;">' + ui("reviewerTitle") + '</h2><p class="jx-lede">' + ui("reviewerText") + '</p></div>' +
        '<form class="jx-form" data-jform>' +
          '<div class="jx-row2"><div class="jx-field"><label>' + ui("fName") + '</label><input type="text" required></div>' +
          '<div class="jx-field"><label>' + ui("fEmail") + '</label><input type="email" required></div></div>' +
          '<div class="jx-field"><label>' + ui("fExpertise") + '</label><input type="text" required></div>' +
          '<div><button class="jx-btn ghost" type="submit"><span>' + ui("fApply") + '</span>' + arrow() + '</button></div>' +
          '<div class="jform-note" style="display:none;color:var(--j);font-weight:600;font-size:14.5px;"></div>' +
        '</form></div>';
    }
    return '<div class="jx-page">' +
      '<div class="jx-page-head" data-reveal><div class="jx-kicker">' + ui("submission") + '</div><h2>' + ui("onlineSystem") + '</h2><p class="jx-lede">' + ui("submitLede") + '</p></div>' +
      cfp + form + rich + '</div>';
  }

  /* ===================== CURRENT ISSUE ===================== */
  function current() {
    var iss = J().issues || [], ci = 0;
    for (var k = 0; k < iss.length; k++) { if (iss[k].current) { ci = k; break; } }
    var cur = iss[ci];
    if (!cur) return page(ui("current"), ui("current"), "—", "");
    var toc = (cur.articles || []).map(function (a, ai) {
      return '<li><a class="art-row" href="#a/' + ci + '/' + ai + '"><div><div class="t-title">' + esc(L(a.title)) + '</div><div class="t-auth">' + esc(a.authors) + '</div></div><div class="t-pages">' + ui("pp") + ' ' + esc(a.pages) + '</div></a></li>';
    }).join("");
    return '<div class="jx-page">' +
      '<div class="jx-page-head" data-reveal><div class="jx-kicker">' + ui("current") + '</div><h2>' + esc(cur.vol) + ' <span class="em">· ' + cur.year + '</span></h2></div>' +
      '<div class="jx-current" data-reveal>' + bigCover(cur) +
        '<div class="jx-current-body"><span class="badge">' + ui("inThisIssue") + '</span>' +
          '<ul class="jx-toc">' + (toc || '<li><div class="t-title" style="color:var(--mute)">—</div></li>') + '</ul></div>' +
      '</div></div>';
  }

  /* ===================== ARTICLE DETAIL ===================== */
  function article() {
    var j = J(), iss = j.issues || [];
    var m = (location.hash || "").match(/^#a\/(\d+)\/(\d+)/);
    var ii = m ? +m[1] : 0, ai = m ? +m[2] : 0;
    var issue = iss[ii];
    if (!issue || !issue.articles || !issue.articles[ai]) return current();
    var a = issue.articles[ai];
    var doi = artDoi(j, issue, ai);
    var kws = keywords(a);
    var apa = apaCite(j, issue, a, doi);
    var chips = kws.map(function (t) { return '<span class="jx-chip">' + esc(t) + '</span>'; }).join("");
    return '<div class="jx-page jx-article">' +
      '<a class="jx-back" href="#current">' + backArrow() + '<span>' + ui("backToIssue") + '</span></a>' +
      '<div class="jx-page-head" data-reveal><div class="jx-kicker">' + esc(issue.vol) + ' · ' + issue.year + '</div>' +
        '<h2>' + esc(L(a.title)) + '</h2>' +
        '<p class="art-authors">' + esc(a.authors) + '</p></div>' +
      '<div class="art-meta-bar" data-reveal>' +
        metaItem(ui("pages"), ui("pp") + ' ' + esc(a.pages)) +
        metaItem("DOI", '<a href="https://doi.org/' + esc(doi) + '" target="_blank" rel="noopener">' + esc(doi) + '</a>') +
        metaItem(ui("license"), "CC BY 4.0") +
      '</div>' +
      '<div class="art-actions" data-reveal>' +
        '<a class="jx-btn" href="' + esc(j.url) + '" target="_blank" rel="noopener">' + pdfIcon() + '<span>' + ui("downloadPdf") + '</span></a>' +
        '<a class="jx-btn ghost" href="' + esc(j.url) + '" target="_blank" rel="noopener">' + extIcon() + '<span>' + ui("viewOnOjs") + '</span></a>' +
      '</div>' +
      '<div class="jx-block" data-reveal><h3>' + ui("abstract") + '</h3><p>' + esc(genAbstract(j, a)) + '</p></div>' +
      '<div data-reveal style="margin-top:6px;"><h4 class="rk">' + ui("keywords") + '</h4><div class="jx-chips">' + chips + '</div></div>' +
      '<div class="art-cite" data-reveal><h4 class="rk">' + ui("howToCite") + ' · APA</h4><p class="cite-text">' + esc(apa) + '</p></div>' +
    '</div>';
  }

  /* ===================== ARCHIVE ===================== */
  function archive() {
    var iss = J().issues || [];
    var blocks = iss.map(function (it, ii) {
      var rows = (it.articles || []).map(function (a, ai) {
        return '<li><a class="art-row" href="#a/' + ii + '/' + ai + '"><div><div class="t-title">' + esc(L(a.title)) + '</div><div class="t-auth">' + esc(a.authors) + '</div></div><div class="t-pages">' + ui("pp") + ' ' + esc(a.pages) + '</div></a></li>';
      }).join("");
      return '<div class="arch-issue" data-reveal><div class="arch-head"><div class="spine"></div><div><b>' + esc(it.vol) + '</b><span>' + it.year + (it.current ? ' · ' + ui("currentTag") : '') + '</span></div></div>' +
        (rows ? '<ul class="jx-toc">' + rows + '</ul>' : '<p class="arch-empty">' + ui("inPrep") + '</p>') + '</div>';
    }).join("");
    return page(ui("archive"), ui("archive"),
      L({ en: "All published volumes are open access and permanently available online.", ge: "ყველა გამოქვეყნებული ტომი ღია წვდომისაა და მუდმივად ხელმისაწვდომია ონლაინ." }),
      '<div class="jx-archive-list">' + blocks + '</div>');
  }

  /* ===================== INDEXING ===================== */
  function indexing() {
    var list = J().indexing || [];
    var cards = list.map(function (x) {
      return '<div class="ix"><span class="mk">' + esc(x.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase()) + '</span><b>' + esc(x) + '</b></div>';
    }).join("");
    return page(ui("indexing"), ui("indexedIn"),
      L({ en: "The journal is indexed and abstracted in the following databases and services.", ge: "ჟურნალი ინდექსირებული და აბსტრაჰირებულია შემდეგ ბაზებსა და სერვისებში." }),
      '<div class="jx-index" data-reveal>' + cards + '</div>');
  }

  /* ===================== ETHICS ===================== */
  function ethics() {
    var e = w.JX.SHARED.ethics;
    var groups = e.groups.map(function (g) {
      var items = (g.items[w.JX.lang] || g.items.en).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("");
      return '<div class="jx-block"><h3>' + esc(L(g.h)) + '</h3><ul>' + items + '</ul></div>';
    }).join("");
    return page(ui("ethics"), ui("ethics"), L(e.intro), '<div data-reveal>' + groups + '</div>');
  }

  /* ===================== CONTACT ===================== */
  function contact() {
    var j = J();
    return '<div class="jx-page"><div class="jx-page-head" data-reveal><div class="jx-kicker">' + ui("contact") + '</div><h2>' + ui("contactTitle") + '</h2><p class="jx-lede">' + ui("contactLede") + '</p></div>' +
      '<form class="jx-form" data-jform data-reveal>' +
        '<div class="jx-row2"><div class="jx-field"><label>' + ui("fName") + '</label><input type="text" required></div>' +
        '<div class="jx-field"><label>' + ui("fEmail") + '</label><input type="email" required></div></div>' +
        '<div class="jx-field"><label>' + ui("fSubject") + '</label><input type="text"></div>' +
        '<div class="jx-field"><label>' + ui("fMsg") + '</label><textarea required></textarea></div>' +
        '<div><button class="jx-btn" type="submit"><span>' + ui("fSend") + '</span>' + arrow() + '</button></div>' +
        '<div class="jform-note" style="display:none;color:var(--j);font-weight:600;font-size:14.5px;"></div>' +
      '</form>' +
      '<div class="jx-note" data-reveal style="margin-top:22px;"><b>' + ui("office") + ':</b> ' + ui("addr") +
        ' · <a href="mailto:' + j.id + '@ibsu.edu.ge">' + j.id + '@ibsu.edu.ge</a></div></div>';
  }


  /* ===================== PRIVACY ===================== */
  function privacy() {
    var j = J();
    var g = [
      [{ en: "Who is responsible", ge: "ვინ არის პასუხისმგებელი" }, [
        { en: "The journal is published by International Black Sea University (2 David Agmashenebeli Alley 13km, Tbilisi 0131, Georgia). The editorial office is the contact point for anything concerning your personal data.", ge: "ჟურნალს გამოსცემს შავი ზღვის საერთაშორისო უნივერსიტეტი (დავით აღმაშენებლის ხეივანი 13კმ, №2, თბილისი 0131). პერსონალურ მონაცემებთან დაკავშირებულ ნებისმიერ საკითხზე საკონტაქტო წერტილი სარედაქციო ოფისია." },
        { en: "Data is processed under the Law of Georgia on Personal Data Protection.", ge: "მონაცემები მუშავდება საქართველოს კანონის „პერსონალურ მონაცემთა დაცვის შესახებ“ შესაბამისად." }
      ]],
      [{ en: "What we collect", ge: "რას ვაგროვებთ" }, [
        { en: "Author and reviewer details — name, affiliation, e-mail, ORCID where given.", ge: "ავტორისა და რეცენზენტის მონაცემები — სახელი, აფილაცია, ელფოსტა, ORCID (მითითების შემთხვევაში)." },
        { en: "Manuscripts, review reports and the correspondence attached to them.", ge: "ხელნაწერები, სარეცენზიო დასკვნები და მათთან დაკავშირებული მიმოწერა." },
        { en: "Basic technical data about your visit, through essential cookies.", ge: "ვიზიტის ძირითადი ტექნიკური მონაცემები, აუცილებელი ქუქიების მეშვეობით." }
      ]],
      [{ en: "How it is used", ge: "როგორ გამოიყენება" }, [
        { en: "To run double-blind peer review and to reach you about your submission.", ge: "ორმხრივ-ბრმა რეცენზირების წარმართვისა და თქვენს ნაშრომზე კომუნიკაციისთვის." },
        { en: "To publish accepted articles — author name, affiliation and abstract become part of the public scholarly record.", ge: "მიღებული სტატიების გამოსაქვეყნებლად — ავტორის სახელი, აფილაცია და აბსტრაქტი საჯარო სამეცნიერო ჩანაწერის ნაწილი ხდება." },
        { en: "To supply metadata to the indexing services listed on the Indexing page.", ge: "ინდექსირების გვერდზე ჩამოთვლილი სერვისებისთვის მეტამონაცემების გადასაცემად." }
      ]],
      [{ en: "Retention and your rights", ge: "შენახვა და თქვენი უფლებები" }, [
        { en: "Reviewer identities are never disclosed to authors. Unpublished submissions are archived and then deleted; published articles remain permanently available.", ge: "რეცენზენტების ვინაობა ავტორებს არასდროს ეცნობება. გამოუქვეყნებელი ნაშრომები არქივდება და შემდეგ იშლება; გამოქვეყნებული სტატიები მუდმივად ხელმისაწვდომია." },
        { en: "You may ask to access, correct or delete your unpublished personal data by writing to the editorial office.", ge: "სარედაქციო ოფისისთვის მიმართვით შეგიძლიათ მოითხოვოთ თქვენს გამოუქვეყნებელ პერსონალურ მონაცემებზე წვდომა, შესწორება ან წაშლა." }
      ]]
    ].map(function (x) {
      return '<div class="jx-block"><h3>' + esc(L(x[0])) + '</h3><ul>' + x[1].map(function (i) { return '<li>' + esc(L(i)) + '</li>'; }).join("") + '</ul></div>';
    }).join("");
    return page(ui("privacy"), L({ en: "Privacy notice", ge: "კონფიდენციალურობის პოლიტიკა" }),
      L({ en: "How the journal handles the personal data of authors, reviewers and readers — kept short and plain.", ge: "როგორ ეპყრობა ჟურნალი ავტორების, რეცენზენტებისა და მკითხველების პერსონალურ მონაცემებს — მოკლედ და მარტივად." }),
      '<div data-reveal>' + g + '</div>' +
      '<div class="jx-note" data-reveal style="margin-top:22px;"><b>' + ui("office") + ':</b> <a href="mailto:' + j.id + '@ibsu.edu.ge">' + j.id + '@ibsu.edu.ge</a></div>');
  }

  /* ===================== COOKIES ===================== */
  function cookies() {
    var rows = [
      [{ en: "Essential", ge: "აუცილებელი" }, { en: "Language (EN/GE), the journal you are reading and basic security. Always on — the site cannot work without them.", ge: "ენა (EN/GE), მიმდინარე ჟურნალი და ძირითადი უსაფრთხოება. ყოველთვის ჩართული — მათ გარეშე საიტი არ იმუშავებს." }],
      [{ en: "Analytics", ge: "ანალიტიკა" }, { en: "Anonymous counts of which articles are opened and downloaded, used to report readership. Set only with your consent.", ge: "ანონიმური სტატისტიკა, რომელი სტატიები იხსნება და იტვირთება — მკითხველობის ანგარიშისთვის. ისმება მხოლოდ თქვენი თანხმობით." }],
      [{ en: "Third party", ge: "მესამე მხარე" }, { en: "None. The journal embeds no advertising or social tracking scripts.", ge: "არ არსებობს. ჟურნალი არ იყენებს სარეკლამო ან სოციალური თვალთვალის სკრიპტებს." }]
    ].map(function (x) {
      return '<div class="jx-crow"><b>' + esc(L(x[0])) + '</b><span>' + esc(L(x[1])) + '</span></div>';
    }).join("");
    var toggle = '<div class="jx-consent" data-reveal>' +
      '<label class="jx-switch"><input type="checkbox" id="jxAnalytics"><span></span>' +
      '<em>' + esc(L({ en: "Allow analytics cookies", ge: "ანალიტიკის ქუქიების დაშვება" })) + '</em></label>' +
      '<p id="jxConsentNote"></p></div>';
    return page(ui("cookies"), L({ en: "Cookies", ge: "ქუქი ფაილები" }),
      L({ en: "What this site stores on your device, and the one choice you control.", ge: "რას ინახავს ეს საიტი თქვენს მოწყობილობაზე და რომელ არჩევანს აკონტროლებთ თქვენ." }),
      '<div class="jx-ctable" data-reveal>' + rows + '</div>' + toggle +
      '<div class="jx-note" data-reveal style="margin-top:22px;">' + esc(L({ en: "You can also clear or block cookies in your browser settings at any time; the journal will keep working, but your language choice will not be remembered.", ge: "ქუქიების წაშლა ან დაბლოკვა ბრაუზერის პარამეტრებშიც შეგიძლიათ; ჟურნალი იმუშავებს, თუმცა ენის არჩევანი აღარ დაიმახსოვრდება." })) + '</div>');
  }

  /* ===================== FAQ ===================== */
  function faq() {
    var qs = [
      [{ en: "Is there a submission or publication fee?", ge: "არის თუ არა წარდგენის ან გამოქვეყნების საფასური?" }, { en: "No. Submission, review and publication are free of charge, and all articles are open access.", ge: "არა. წარდგენა, რეცენზირება და გამოქვეყნება უფასოა, ყველა სტატია კი ღია წვდომითაა." }],
      [{ en: "How long does review take?", ge: "რამდენ ხანს გრძელდება რეცენზირება?" }, { en: "A first decision usually arrives within six to eight weeks. Papers needing a third reviewer take longer, and you are told if that happens.", ge: "პირველი გადაწყვეტილება ჩვეულებრივ ექვს-რვა კვირაში მიდის. მესამე რეცენზენტის საჭიროებისას ვადა იზრდება და ამის შესახებ გეცნობებათ." }],
      [{ en: "In what language may I publish?", ge: "რა ენაზე შემიძლია გამოქვეყნება?" }, { en: "Articles are published in English. Abstracts are published in English and Georgian; the editorial office can help with the Georgian abstract.", ge: "სტატიები ქვეყნდება ინგლისურად. აბსტრაქტები — ინგლისურად და ქართულად; ქართულ აბსტრაქტში რედაქცია დაგეხმარებათ." }],
      [{ en: "What referencing style do you use?", ge: "რომელ ციტირების სტილს იყენებთ?" }, { en: "APA, 7th edition, throughout — see the Instructions page and the manuscript template.", ge: "APA, მე-7 გამოცემა — იხილეთ ინსტრუქციების გვერდი და ხელნაწერის შაბლონი." }],
      [{ en: "Can I submit to two IBSU journals at once?", ge: "შემიძლია ერთდროულად ორ IBSU ჟურნალში წარდგენა?" }, { en: "No. Simultaneous submission of the same manuscript is not accepted. Withdraw first, then submit elsewhere.", ge: "არა. ერთი და იმავე ხელნაწერის ერთდროული წარდგენა დაუშვებელია. ჯერ გამოიხმეთ, შემდეგ წარადგინეთ სხვაგან." }],
      [{ en: "Who owns the copyright?", ge: "ვის ეკუთვნის საავტორო უფლება?" }, { en: "Authors keep copyright and grant the journal a licence to publish. Readers may share the work with attribution.", ge: "საავტორო უფლება ავტორს რჩება, ჟურნალს კი გამოქვეყნების ლიცენზია ეძლევა. მკითხველს შეუძლია მასალის გაზიარება ავტორის მითითებით." }],
      [{ en: "How do I become a reviewer?", ge: "როგორ გავხდე რეცენზენტი?" }, { en: "Send your CV and areas of expertise through the form on the Review Process page.", ge: "გამოგზავნეთ CV და ექსპერტიზის სფეროები რეცენზირების გვერდზე განთავსებული ფორმით." }],
      [{ en: "Where can I find past issues?", ge: "სად ვიპოვო წინა ნომრები?" }, { en: "Every volume is listed on the Past Issues page, with article-level pages and PDFs.", ge: "ყველა ტომი ჩამოთვლილია წინა ნომრების გვერდზე, სტატიების გვერდებითა და PDF-ებით." }],
      [{ en: "My article is published but not indexed yet.", ge: "სტატია გამოქვეყნდა, მაგრამ ჯერ არაა ინდექსირებული." }, { en: "Indexing services update on their own cycles, typically four to twelve weeks after an issue closes. Write to us if it takes longer.", ge: "ინდექსირების სერვისები საკუთარი ციკლით ნახლდებიან — ჩვეულებრივ ნომრის დახურვიდან ოთხიდან თორმეტ კვირაში. თუ მეტი დრო გავიდა, მოგვწერეთ." }]
    ].map(function (x) {
      return '<details class="jx-q"><summary>' + esc(L(x[0])) + '</summary><div class="jx-a"><p>' + esc(L(x[1])) + '</p></div></details>';
    }).join("");
    return page(ui("faq"), L({ en: "Frequently asked questions", ge: "ხშირად დასმული კითხვები" }),
      L({ en: "What authors and reviewers ask the editorial office most often.", ge: "რას ეკითხებიან ავტორები და რეცენზენტები რედაქციას ყველაზე ხშირად." }),
      '<div class="jx-faq" data-reveal>' + qs + '</div>');
  }

  /* ---------- shared bits ---------- */
  function page(kicker, title, lede, body) {
    return '<div class="jx-page">' +
      '<div class="jx-page-head" data-reveal><div class="jx-kicker">' + esc(kicker) + '</div><h2>' + esc(title) + '</h2>' +
      (lede ? '<p class="jx-lede">' + esc(lede) + '</p>' : '') + '</div>' + body + '</div>';
  }
  function row(k, v) { return '<div class="row"><span class="k">' + k + '</span><span class="v">' + v + '</span></div>'; }
  function metaItem(k, v) { return '<div class="mi"><span class="mi-k">' + esc(k) + '</span><span class="mi-v">' + v + '</span></div>'; }
  function nums(s) { return String(s).match(/\d+/g) || []; }
  function artDoi(j, issue, ai) { var n = nums(issue.vol); return j.doi + ".v" + (n[0] || "1") + "i" + (n[1] || "1") + "." + (ai + 1); }
  function keywords(a) {
    var stop = { the: 1, and: 1, of: 1, in: 1, for: 1, on: 1, to: 1, with: 1, among: 1, during: 1, a: 1, an: 1, into: 1, from: 1, post: 1 };
    var ws = L(a.title).toLowerCase().replace(/[^a-z\s-]/g, "").split(/\s+/).filter(function (x) { return x.length > 3 && !stop[x]; });
    var seen = {}, out = [];
    ws.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } });
    return out.slice(0, 4);
  }
  function apaCite(j, issue, a, doi) {
    var n = nums(issue.vol);
    return a.authors + " (" + issue.year + "). " + L(a.title) + ". " + L(j.title) + ", " + (n[0] || "") + "(" + (n[1] || "") + "), " + a.pages + ". https://doi.org/" + doi;
  }
  function genAbstract(j, a) {
    var f = L(j.field).toLowerCase();
    var t = L(a.title); t = t.charAt(0).toLowerCase() + t.slice(1);
    return "This peer-reviewed article examines " + t + ", situating the question within current scholarship in " + f + ". Drawing on evidence from the Black Sea region and beyond, the study outlines its methodology, presents its principal findings and discusses the implications for both research and practice. The paper contributes to ongoing academic debate in the field and identifies directions for further inquiry.";
  }
  function stat(n, lab) { return '<div class="jx-stat"><b>' + esc(String(n)) + '</b><span>' + esc(lab) + '</span></div>'; }
  function arrow() { return '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'; }
  function backArrow() { return '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'; }
  function pdfIcon() { return '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11m0 0 4-4m-4 4-4-4M5 19h14"/></svg>'; }
  function extIcon() { return '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5M19 5l-9 9M19 13v6H5V5h6"/></svg>'; }
  function download() { return '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14"/></svg>'; }
  function bigCover(it) {
    var j = J();
    return '<div class="jx-cover"><div><div class="c-top">IBSU · ' + esc(L(j.field)) + '</div><div class="c-abbr" style="margin-top:8px;">' + esc(j.abbr) + '</div></div>' +
      '<div><div class="c-vol">' + esc(it.vol) + '</div><div class="c-issn">' + esc(it.year) + ' · ISSN ' + esc(j.issn) + '</div></div></div>';
  }

  w.JournalPages = { aside: aside, home: home, scope: scope, editorial: editorial, guidelines: guidelines, review: review, submission: submission, current: current, archive: archive, indexing: indexing, contact: contact, ethics: ethics, article: article, privacy: privacy, cookies: cookies, faq: faq };
})(window, document);
