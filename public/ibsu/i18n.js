/* ============================================================
   IBSU — Georgian translation layer
   Maps exact English text nodes -> Georgian. Originals are
   stored per-node so toggling back to EN is lossless.
   ============================================================ */
(function(){
  var DICT = {
    /* header / nav */
    "Admissions":"მიღება",
    "Entrant":"აბიტურიენტები",
    "News":"სიახლეები",
    "Research":"კვლევა",
    "Search":"ძებნა",
    "Menu":"მენიუ",
    "Apply":"განაცხადი",
    "About Us":"ჩვენ შესახებ",
    "Study":"სწავლა",
    "Applicants":"აბიტურიენტი",
    "Student":"სტუდენტი",
    "International Relations":"საერთაშორისო ურთიერთობები",
    "MIT":"MIT",
    "TEC":"TEC",
    "Contact":"კონტაქტი",

    /* study — degree categories */
    "Bachelor’s programs":"საბაკალავრო პროგრამები",
    "Master’s programs":"სამაგისტრო პროგრამები",
    "Doctoral programs":"სადოქტორო პროგრამები",
    /* bare degree words — used as tabs, breadcrumbs & hero leads site-wide */
    "Bachelor’s":"საბაკალავრო",
    "Master’s":"სამაგისტრო",
    "Doctoral":"სადოქტორო",
    "Doctorate":"დოქტორანტურა",
    "Certificate":"სერტიფიკატი",
    "Medical Doctor":"დიპლომირებული მედიკოსი",
    "Seventeen three-to-four-year programs across all five schools.":"ჩვიდმეტი სამ-ოთხწლიანი პროგრამა ხუთივე სკოლაში.",
    "Ten one-to-two-year programs, most taught in English.":"ათი ერთ-ორწლიანი პროგრამა, უმეტესობა ინგლისურენოვანი.",
    "Four PhD programs in business, computing and the humanities.":"ოთხი სადოქტორო პროგრამა ბიზნესში, კომპიუტერულ მეცნიერებასა და ჰუმანიტარიაში.",
    "A one-cycle six-year MD program, taught fully in English.":"ერთსაფეხურიანი ექვსწლიანი სამედიცინო პროგრამა, სრულად ინგლისურენოვანი.",
    "17 programs":"17 პროგრამა",
    "10 programs":"10 პროგრამა",
    "4 programs":"4 პროგრამა",
    "Six-year MD":"ექვსწლიანი MD",
    "№ 04 · One-cycle degree":"№ 04 · ერთსაფეხურიანი ხარისხი",
    "A one-cycle, six-year MD program taught fully in English — IBSU’s longest and most selective degree, leading directly to clinical practice.":"ერთსაფეხურიანი, ექვსწლიანი სამედიცინო პროგრამა სრულად ინგლისურ ენაზე — IBSU-ის ყველაზე ხანგრძლივი და შერჩევითი ხარისხი, რომელიც პირდაპირ კლინიკურ პრაქტიკას უკავშირდება.",
    "Explore the MD program":"გაეცანი სამედიცინო პროგრამას",
    "Teacher Training":"მასწავლებლის მომზადება",
    "Teacher-training program":"მასწავლებლის მომზადების პროგრამა",
    "An English-taught teacher-preparation program for graduates entering the profession — pedagogy, classroom practice and a supervised teaching placement.":"ინგლისურენოვანი მასწავლებლის მომზადების პროგრამა პროფესიაში შემავალი კურსდამთავრებულებისთვის — პედაგოგიკა, საკლასო პრაქტიკა და ზედამხედველობით განხორციელებული სასწავლო პრაქტიკა.",
    "Explore teacher training":"გაეცანი მასწავლებლის მომზადებას",

    /* search overlay */
    "Search IBSU":"ძებნა IBSU-ში",
    "Search the IBSU website, or search for undergraduate courses (first degrees) or graduate courses (after your first degree).":"მოძებნე IBSU-ის ვებსაიტი, ბაკალავრიატის (პირველი საფეხური) ან მაგისტრატურის პროგრამები.",
    "Site search":"საიტზე ძებნა",
    "Undergraduate courses":"ბაკალავრიატის პროგრამები",
    "Graduate courses":"მაგისტრატურის პროგრამები",

    /* hero */
    "05 May 2026 · Pulse":"05 მაისი 2026 · Pulse",
    "Humanity in an age of global change":"კაცობრიობა გლობალური ცვლილებების ეპოქაში",
    "Just over a quarter of the way into the 21st century, the world is in an era of profound global transition. IBSU's humanities research and education explore how people make sense of, and respond to, this age of global change.":"21-ე საუკუნის მეოთხედზე ცოტა მეტი გავიდა და მსოფლიო ღრმა გლობალური ტრანსფორმაციის ეპოქაშია. IBSU-ის ჰუმანიტარული კვლევა და განათლება იკვლევს, როგორ აღიქვამენ და პასუხობენ ადამიანები ცვლილებების ამ ეპოქას.",
    "Explore more stories":"მეტი ამბის ნახვა",

    /* course band */
    "Start your IBSU journey; search our courses now.":"დაიწყე შენი გზა IBSU-ში — მოძებნე ჩვენი პროგრამები ახლავე.",
    "Undergraduate":"ბაკალავრიატი",
    "Graduate":"მაგისტრატურა",
    "Level":"საფეხური",
    "Course":"პროგრამა",

    /* tiles */
    "Undergraduate admissions and outreach":"ბაკალავრიატის მიღება და ღონისძიებები",
    "Graduate admissions":"მაგისტრატურის მიღება",
    "The IBSU Excellence campaign":"კამპანია „IBSU Excellence“",

    /* section heads + pills */
    "Discover more":"გაიგე მეტი",
    "Latest news":"უახლესი სიახლეები",
    "View all news":"ყველა სიახლე",
    "Undergraduate student stories":"ბაკალავრიატის სტუდენტების ისტორიები",
    "Undergraduate admissions":"ბაკალავრიატის მიღება",
    "Applying to IBSU as a graduate student":"მაგისტრატურაში ჩაბარება IBSU-ში",
    "Spotlight on AI":"ფოკუსი: ხელოვნური ინტელექტი",
    "More AI features in Pulse":"მეტი AI მასალა Pulse-ში",
    "Explore the University":"გაეცანი უნივერსიტეტს",
    "More about the University":"მეტი უნივერსიტეტის შესახებ",
    "Discover more from IBSU":"აღმოაჩინე მეტი IBSU-სგან",
    "Studying at IBSU":"სწავლა IBSU-ში",

    /* excellence cards */
    "Together, let's turn today's biggest challenges into tomorrow's boldest breakthroughs.":"ერთად ვაქციოთ დღევანდელი გამოწვევები ხვალინდელ გარღვევებად.",
    "Climate change and the environment":"კლიმატის ცვლილება და გარემო",
    "When the planet calls, we always answer.":"როცა პლანეტა გვიხმობს, ჩვენ ყოველთვის ვპასუხობთ.",
    "Improving health: living longer and healthier lives":"ჯანმრთელობის გაუმჯობესება: ხანგრძლივი და ჯანსაღი ცხოვრება",
    "We're putting better health into everyone's hands.":"უკეთეს ჯანმრთელობას ყველას ხელში ვაბარებთ.",
    "Society, community and citizenship":"საზოგადოება, თემი და მოქალაქეობა",
    "While others step aside, we step up.":"სხვები რომ იხევენ, ჩვენ წინ ვდგებით.",

    /* latest news */
    "Move to reveal":"გადაატარე გამოსავლენად",
    "3 min":"3 წთ",
    "4 min":"4 წთ",
    "5 min":"5 წთ",
    "6 min":"6 წთ",
    "03 Jun 2026":"03 ივნ 2026",
    "02 Jun 2026":"02 ივნ 2026",
    "13 May 2026":"13 მაი 2026",
    "05 May 2026":"05 მაი 2026",
    "30 Apr 2026":"30 აპრ 2026",
    "29 Apr 2026":"29 აპრ 2026",
    "05 May 2026 · Pulse":"05 მაი 2026 · Pulse",
    "New type of inhibitor could help tackle resistance against 'last-resort' antibiotics":"ახალი ტიპის ინჰიბიტორი დაგვეხმარება „ბოლო რესურსის“ ანტიბიოტიკების მიმართ რეზისტენტობასთან ბრძოლაში",
    "Why IBSU is making graduate access a priority":"რატომ აქცევს IBSU მაგისტრატურაზე ხელმისაწვდომობას პრიორიტეტად",
    "Largest study of knee osteoarthritis tissue reveals core biological pathways":"მუხლის ოსტეოართრიტის ქსოვილის უმსხვილესმა კვლევამ ძირითადი ბიოლოგიური მექანიზმები გამოავლინა",
    "Strange winds reveal strongest hints yet of magnetic activity in exoplanets":"უცნაური ქარები ეგზოპლანეტებზე მაგნიტური აქტივობის უძლიერეს ნიშნებს ავლენს",

    /* tags */
    "Medicine":"მედიცინა",
    "Drug discovery":"წამლის აღმოჩენა",
    "Features":"სტატიები",
    "Education":"განათლება",
    "Medical Sciences":"სამედიცინო მეცნიერებები",
    "Physical Sciences":"ფიზიკური მეცნიერებები",
    "Space":"კოსმოსი",
    "Culture":"კულტურა",
    "Business":"ბიზნესი",
    "Expert opinion":"ექსპერტის აზრი",
    "Technology":"ტექნოლოგია",

    /* student stories */
    "What happens on a UNIQ Summer School?":"რა ხდება UNIQ ზაფხულის სკოლაში?",
    "Victoria, a student of IBSU's Astrophysics foundation programme, talks about her experiences with it … and pugs.":"ვიქტორია, IBSU-ის ასტროფიზიკის მოსამზადებელი პროგრამის სტუდენტი, ჰყვება თავის გამოცდილებაზე.",
    "Ella, a volunteer for Oxplore festival, talks about its role taking IBSU-style teaching and research round the country.":"ელა, Oxplore ფესტივალის მოხალისე, ჰყვება, როგორ აღწევს IBSU-ის სტილის სწავლება და კვლევა ქვეყნის მასშტაბით.",
    "An inside view of life at IBSU as a Crankstart Scholar.":"ცხოვრება IBSU-ში Crankstart-ის სტიპენდიანტის თვალით.",

    /* bento — discover tiles */
    "01 / Study":"01 / სწავლა",
    "Programs":"პროგრამები",
    "Fifty accredited bachelor, master and doctoral programs — filterable by school, level and language.":"ორმოცდაათი აკრედიტებული საბაკალავრო, სამაგისტრო და სადოქტორო პროგრამა — გაფილტრე სკოლის, საფეხურისა და ენის მიხედვით.",
    "02 / Faculties":"02 / ფაკულტეტები",
    "Schools":"სკოლები",
    "Business, Law, Education & Humanities, Computer Science and Medicine — five schools, one courtyard.":"ბიზნესი, სამართალი, განათლება და ჰუმანიტარია, კომპიუტერული მეცნიერება და მედიცინა — ხუთი სკოლა, ერთი ეზო.",
    "Library":"ბიბლიოთეკა",
    "18,000 printed items and electronic resources.":"18,000 ნაბეჭდი ერთეული და ელექტრონული რესურსი.",
    "International Relations":"საერთაშორისო ურთიერთობები",
    "Exchange, partners and admission for foreigners.":"გაცვლა, პარტნიორები და უცხოელთა მიღება.",
    "Student’s Life":"სტუდენტური ცხოვრება",
    "Twenty-plus clubs, sport and the IBSU blog.":"ოცზე მეტი კლუბი, სპორტი და IBSU-ის ბლოგი.",

    /* admissions test banner */
    "Applying for an undergraduate course that requires an admissions test?":"აბარებ ბაკალავრიატის პროგრამაზე, რომელიც მისაღებ ტესტს მოითხოვს?",
    "Undergraduate applicants can now create their UAT-UK test account, plus apply for access arrangements and a bursary.":"ბაკალავრიატის აბიტურიენტებს ახლა შეუძლიათ შექმნან UAT-UK ტესტის ანგარიში, ასევე მოითხოვონ სპეციალური პირობები და სტიპენდია.",
    "Admissions tests":"მისაღები ტესტები",

    /* graduate applications */
    "Courses accepting applications":"პროგრამები, რომლებიც განაცხადებს იღებენ",
    "Applications are still being accepted for entry in the 2026–27 academic year.":"განაცხადები კვლავ მიიღება 2026–27 სასწავლო წელს ჩასაბარებლად.",
    "Departments offering courses":"პროგრამების შემთავაზებელი დეპარტამენტები",
    "A wide range of departments offer graduate courses spanning all four divisions.":"მრავალი დეპარტამენტი გთავაზობთ სამაგისტრო პროგრამებს ოთხივე მიმართულებით.",
    "Where do I start?":"საიდან დავიწყო?",
    "A step-by-step guide to get you started with graduate study at IBSU.":"ნაბიჯ-ნაბიჯ გზამკვლევი IBSU-ში მაგისტრატურის დასაწყებად.",
    "Funding":"დაფინანსება",
    "Scholarships, Research Councils and studentships to fund your studies.":"სტიპენდიები და დაფინანსების შესაძლებლობები შენი სწავლისთვის.",

    /* spotlight on AI */
    "OpenBind releases first open dataset and AI model for drug discovery":"OpenBind აქვეყნებს პირველ ღია მონაცემთა ბაზასა და AI მოდელს წამლის აღმოჩენისთვის",
    "Expert comment: the firms racing to replace people with AI will be the first to fall":"ექსპერტის კომენტარი: კომპანიები, რომლებიც ხალხს AI-ით ანაცვლებენ, პირველები დაეცემიან",
    "Friendly AI chatbots make more mistakes and tell people what they want to hear":"მეგობრული AI ჩატბოტები მეტ შეცდომას უშვებენ და იმას ამბობენ, რისი მოსმენაც სურთ ხალხს",

    /* explore the university */
    "Colleges":"კოლეჯები",
    "Links to all IBSU Colleges and Permanent Private Halls.":"ბმულები IBSU-ის ყველა კოლეჯზე.",
    "Divisions and departments":"მიმართულებები და დეპარტამენტები",
    "List of University academic divisions and departments.":"უნივერსიტეტის აკადემიური მიმართულებებისა და დეპარტამენტების სია.",
    "Bodleian Libraries":"ბიბლიოთეკები",
    "The largest academic library service in the United Kingdom.":"უმსხვილესი აკადემიური საბიბლიოთეკო სერვისი.",
    "Jobs":"ვაკანსიები",
    "Build a career in an organisation that changes lives.":"ააგე კარიერა ორგანიზაციაში, რომელიც ცხოვრებას ცვლის.",

    /* carousel */
    "Leadership in a changing world: how IBSU shapes the next generation of decision-makers.":"ლიდერობა ცვალებად სამყაროში: როგორ ზრდის IBSU გადაწყვეტილების მიმღებთა ახალ თაობას.",
    "18 Jun at 6pm — Einstein in IBSU: Thinking in Music. Book now.":"18 ივნისი, 18:00 — აინშტაინი IBSU-ში: აზროვნება მუსიკაში. დაჯავშნე ახლა.",
    "Climate change and the challenges of development: how can we respond to this systemic crisis?":"კლიმატის ცვლილება და განვითარების გამოწვევები: როგორ ვუპასუხოთ ამ სისტემურ კრიზისს?",
    "12 Jun from 7pm — Museum Late Night: Life as We Know It. Book now.":"12 ივნისი, 19:00-დან — მუზეუმის ღამე: ცხოვრება როგორც ვიცნობთ. დაჯავშნე ახლა.",

    /* studying at IBSU */
    "Do you love to question and have an appetite for knowledge? IBSU might be the place for you.":"გიყვარს კითხვები და გაქვს ცოდნის წყურვილი? IBSU სწორედ შენთვისაა.",
    "Work with leading academics and world-class libraries, laboratories and collections.":"იმუშავე წამყვან აკადემიკოსებთან და მსოფლიო დონის ბიბლიოთეკებთან, ლაბორატორიებთან.",
    "Lifelong learning":"უწყვეტი განათლება",
    "Part-time courses online and in person bring an IBSU education within reach.":"ნაწილობრივი დატვირთვის ონლაინ და დასწრებული კურსები IBSU-ის განათლებას ხელმისაწვდომს ხდის.",
    "IBSU students":"IBSU-ის სტუდენტები",
    "Welcome to the IBSU students' website — everything for life at the University.":"მოგესალმებათ IBSU-ის სტუდენტების საიტი — ყველაფერი უნივერსიტეტში ცხოვრებისთვის.",

    /* footer */
    "Information about":"ინფორმაცია",
    "Strategic plan":"სტრატეგიული გეგმა",
    "IBSU's research":"IBSU-ის კვლევა",
    "Course fees and funding":"გადასახადები და დაფინანსება",
    "Libraries":"ბიბლიოთეკები",
    "Museums and collections":"მუზეუმები და კოლექციები",
    "Open days":"ღია კარის დღეები",
    "IBSU glossary":"IBSU-ის ლექსიკონი",
    "Sport":"სპორტი",
    "Conferences at IBSU":"კონფერენციები IBSU-ში",
    "Information for":"ვისთვის",
    "Prospective undergraduates":"მომავალი ბაკალავრები",
    "Prospective graduate students":"მომავალი მაგისტრანტები",
    "Prospective Lifelong Learning students":"უწყვეტი განათლების მსურველები",
    "Current IBSU students":"მოქმედი სტუდენტები",
    "Current IBSU staff":"თანამშრომლები",
    "Visitors / Tourists":"სტუმრები / ტურისტები",
    "Media":"მედია",
    "Alumni":"კურსდამთავრებულები",
    "Teachers":"მასწავლებლები",
    "Businesses / Partnerships":"ბიზნესი / პარტნიორობა",
    "Quick links":"სწრაფი ბმულები",
    "Any questions?":"გაქვს კითხვები?",
    "Jobs and vacancies":"სამსახური და ვაკანსიები",
    "Staff & vacancies":"პერსონალი და ვაკანსიები",
    "FAQ":"FAQ",
    "Term dates":"სემესტრის თარიღები",
    "Map":"რუკა",
    "Giving to IBSU":"შემოწირულობა IBSU-ისთვის",
    "Contact us":"დაგვიკავშირდი",
    "Legal":"იურიდიული",
    "Website privacy policy":"კონფიდენციალურობის პოლიტიკა",
    "Accessibility statement":"ხელმისაწვდომობის განცხადება",
    "Cookie settings":"Cookie პარამეტრები",
    "Connect with us":"დაგვიკავშირდით",
    "© 2026 IBSU · Concept recreation — not affiliated with the IBSU.":"© 2026 IBSU · კონცეფციის რეკრეაცია — არ არის დაკავშირებული IBSU-სთან."
  };

  /* Merge the per-page dictionaries (i18n-home.js / i18n-pages.js /
     i18n-pages2.js) that register themselves on window.IBSU_KA. Runs
     lazily on every translate() so script load order doesn't matter —
     hardcoded DICT entries above always win over IBSU_KA. */
  /* Normalise typographic punctuation so dictionary keys written with
     straight quotes/apostrophes still match HTML that uses curly ones
     (’ ‘ “ ” …) — and vice-versa. */
  function norm(s){
    return s
      .replace(/[\u2018\u2019\u02BC\u2032]/g, "'")
      .replace(/[\u201C\u201D\u2033]/g, '"');
  }

  var DICTN = {};
  function mergeKA(){
    var ka = window.IBSU_KA;
    if(ka){
      for(var k in ka){
        if(Object.prototype.hasOwnProperty.call(ka,k) && DICT[k] === undefined){
          DICT[k] = ka[k];
        }
      }
    }
    /* (re)build the normalised lookup. Exact DICT keys always win; the
       normalised index only fills gaps caused by punctuation mismatches. */
    DICTN = {};
    for(var key in DICT){
      if(Object.prototype.hasOwnProperty.call(DICT,key)){
        var nk = norm(key);
        if(DICTN[nk] === undefined) DICTN[nk] = DICT[key];
      }
    }
  }

  var orig = new WeakMap();
  var state = { lang:"en" };

  function placeholders(){
    var ge = state.lang === "ge";
    var so = document.querySelector(".so-field input");
    if(so) so.placeholder = ge ? "მოძებნე უნივერსიტეტის ვებსაიტი…" : "Search the University website…";
    var ci = document.getElementById("courseInput");
    if(ci){
      var pgTab = document.querySelector('#courseTabs .ctab[data-type="pg"]');
      var pg = pgTab && pgTab.classList.contains('is-active');
      if(ge) ci.placeholder = pg ? "მოძებნე მაგისტრატურის პროგრამა…" : "მოძებნე ბაკალავრიატის პროგრამა…";
      else   ci.placeholder = pg ? "Search for a graduate course…" : "Search for an undergraduate course…";
    }
  }

  function translate(toGe){
    mergeKA();
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while((n = w.nextNode())) nodes.push(n);
    nodes.forEach(function(node){
      var raw = node.nodeValue;
      var t = raw.trim();
      if(!t) return;
      if(toGe){
        var val = DICT[t];
        if(val === undefined) val = DICTN[norm(t)];
        if(val !== undefined){
          if(!orig.has(node)) orig.set(node, raw);
          node.nodeValue = raw.split(t).join(val);
        }
      } else if(orig.has(node)){
        node.nodeValue = orig.get(node);
      }
    });
    state.lang = toGe ? "ge" : "en";
    placeholders();
  }

  window.IBSU_i18n = { translate: translate, placeholders: placeholders, state: state };
})();
