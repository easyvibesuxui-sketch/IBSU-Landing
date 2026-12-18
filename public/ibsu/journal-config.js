/* ============================================================
   IBSU Scientific Journals — per-journal configuration
   Everything that DIFFERS between the five journals. The shared
   structure (guidelines, review, ethics) lives in journal-data.js.
   Colours are the IBSU school-accent palette so each journal
   reads as part of the same family.
   ============================================================ */
(function (w) {
  "use strict";

  /* small helpers to keep entries terse */
  function ed(name, role, aff) { return { name: name, role: role, aff: aff }; }

  var JOURNALS = {

    /* ---------------------------------------------------------
       JEBS — Journal of Education in Black Sea Region
       (the WordPress flagship; school of Education accent)
       --------------------------------------------------------- */
    jebs: {
      id: "jebs",
      accent: "#cf9f0a",            // eduhum gold
      accentInk: "#3a2c00",
      abbr: "JEBS",
      url: "jebs.ibsu.edu.ge",
      title: { en: "Journal of Education in Black Sea Region", ge: "შავი ზღვის რეგიონის განათლების ჟურნალი" },
      issn: "2346-8246",
      eissn: "2667-9701",
      doi: "10.31578/jebs",
      freq: { en: "Two issues per year", ge: "წელიწადში ორი ნომერი" },
      since: 2015,
      scope: {
        en: "JEBS publishes original empirical and theoretical research on education in the Black Sea region and beyond. It welcomes contributions on educational policy, pedagogy, higher-education management, e-learning, language education and the social dimensions of teaching and learning.",
        ge: "JEBS აქვეყნებს ორიგინალურ ემპირიულ და თეორიულ კვლევას შავი ზღვის რეგიონისა და მის ფარგლებს გარეთ განათლების შესახებ. მიესალმება ნაშრომებს განათლების პოლიტიკაზე, პედაგოგიკაზე, უმაღლესი განათლების მენეჯმენტზე, ელ-სწავლებაზე, ენების სწავლებასა და სწავლა-სწავლების სოციალურ განზომილებებზე."
      },
      topics: {
        en: ["Educational policy & reform", "Higher-education management", "Pedagogy & curriculum", "E-learning & technology", "Language education", "Educational psychology"],
        ge: ["განათლების პოლიტიკა და რეფორმა", "უმაღლესი განათლების მენეჯმენტი", "პედაგოგიკა და სასწავლო გეგმა", "ელ-სწავლება და ტექნოლოგია", "ენების სწავლება", "განათლების ფსიქოლოგია"]
      },
      editor: { en: "Editor-in-Chief · Prof. Natela Doghonadze", ge: "მთავარი რედაქტორი · პროფ. ნათელა დოღონაძე" },
      board: [
        ed("Prof. Natela Doghonadze", { en: "Editor-in-Chief", ge: "მთავარი რედაქტორი" }, "IBSU, Georgia"),
        ed("Prof. Ekaterine Pipia", { en: "Associate Editor", ge: "ასოცირებული რედაქტორი" }, "IBSU, Georgia"),
        ed("Prof. Hasan Arslan", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "Çanakkale University, Turkey"),
        ed("Prof. Maia Chkotua", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "IBSU, Georgia"),
        ed("Prof. Kakhaber Djakeli", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "IBSU, Georgia")
      ],
      indexing: ["DOAJ", "Google Scholar", "ERIC", "Crossref", "ROAD", "Scilit", "ResearchBib"],
      issues: [
        { vol: 9, no: 2, year: 2025, current: true, articles: 7 },
        { vol: 9, no: 1, year: 2025, articles: 6 },
        { vol: 8, no: 2, year: 2024, articles: 8 },
        { vol: 8, no: 1, year: 2024, articles: 6 },
        { vol: 7, no: 2, year: 2023, articles: 7 }
      ],
      extras: { reviewerForm: true, statistics: true }
    },

    /* ---------------------------------------------------------
       JH — Journal of Humanities
       --------------------------------------------------------- */
    jh: {
      id: "jh",
      accent: "#7a4ea3",            // humanities violet
      accentInk: "#2b1640",
      abbr: "JH",
      url: "jh.ibsu.edu.ge",
      title: { en: "Journal of Humanities", ge: "ჰუმანიტარულ მეცნიერებათა ჟურნალი" },
      issn: "2298-0040",
      eissn: "2346-8289",
      doi: "10.31578/jh",
      freq: { en: "Two issues per year", ge: "წელიწადში ორი ნომერი" },
      since: 2012,
      scope: {
        en: "The Journal of Humanities publishes peer-reviewed research across linguistics, literature, philosophy, history, cultural and area studies. It is a forum for scholarship that connects the humanities of the Black Sea region with international debates.",
        ge: "ჰუმანიტარულ მეცნიერებათა ჟურნალი აქვეყნებს რეცენზირებად კვლევას ლინგვისტიკაში, ლიტერატურაში, ფილოსოფიაში, ისტორიასა და კულტურულ კვლევებში. ის აკავშირებს შავი ზღვის რეგიონის ჰუმანიტარიას საერთაშორისო დებატებთან."
      },
      topics: {
        en: ["Linguistics & applied linguistics", "Literature & literary theory", "Philosophy", "History & area studies", "Cultural studies", "Translation studies"],
        ge: ["ლინგვისტიკა და გამოყენებითი ლინგვისტიკა", "ლიტერატურა და ლიტერატურის თეორია", "ფილოსოფია", "ისტორია და რეგიონული კვლევები", "კულტურის კვლევები", "თარგმანის კვლევები"]
      },
      editor: { en: "Editor-in-Chief · Prof. Tamar Shuali", ge: "მთავარი რედაქტორი · პროფ. თამარ შუალი" },
      board: [
        ed("Prof. Tamar Shuali", { en: "Editor-in-Chief", ge: "მთავარი რედაქტორი" }, "IBSU, Georgia"),
        ed("Prof. Manana Garibashvili", { en: "Associate Editor", ge: "ასოცირებული რედაქტორი" }, "IBSU, Georgia"),
        ed("Prof. Innes Merabishvili", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "TSU, Georgia"),
        ed("Prof. Rusudan Asatiani", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "TSU, Georgia"),
        ed("Prof. Marika Tonska", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "University of Warsaw, Poland")
      ],
      indexing: ["DOAJ", "Google Scholar", "Crossref", "ROAD", "MLA", "ResearchBib"],
      issues: [
        { vol: 13, no: 1, year: 2025, current: true, articles: 6 },
        { vol: 12, no: 2, year: 2024, articles: 7 },
        { vol: 12, no: 1, year: 2024, articles: 5 },
        { vol: 11, no: 2, year: 2023, articles: 6 },
        { vol: 11, no: 1, year: 2023, articles: 6 }
      ],
      extras: { reviewerForm: false, statistics: false }
    },

    /* ---------------------------------------------------------
       JB — Journal of Business
       --------------------------------------------------------- */
    jb: {
      id: "jb",
      accent: "#2e8b4f",            // business green
      accentInk: "#0f3a20",
      abbr: "JB",
      url: "jb.ibsu.edu.ge",
      title: { en: "Journal of Business", ge: "ბიზნესის ჟურნალი" },
      issn: "2233-369X",
      eissn: "2346-8297",
      doi: "10.31578/jb",
      freq: { en: "Two issues per year", ge: "წელიწადში ორი ნომერი" },
      since: 2012,
      scope: {
        en: "The Journal of Business publishes original research in economics, management, marketing, finance and entrepreneurship, with particular attention to emerging markets and the economies of the Black Sea region.",
        ge: "ბიზნესის ჟურნალი აქვეყნებს ორიგინალურ კვლევას ეკონომიკაში, მენეჯმენტში, მარკეტინგში, ფინანსებსა და მეწარმეობაში, განსაკუთრებული ყურადღებით განვითარებად ბაზრებსა და შავი ზღვის რეგიონის ეკონომიკაზე."
      },
      topics: {
        en: ["Economics & development", "Management & organisation", "Marketing", "Finance & banking", "Entrepreneurship", "International business"],
        ge: ["ეკონომიკა და განვითარება", "მენეჯმენტი და ორგანიზაცია", "მარკეტინგი", "ფინანსები და საბანკო საქმე", "მეწარმეობა", "საერთაშორისო ბიზნესი"]
      },
      editor: { en: "Editor-in-Chief · Prof. Eka Sepashvili", ge: "მთავარი რედაქტორი · პროფ. ეკა სეფაშვილი" },
      board: [
        ed("Prof. Eka Sepashvili", { en: "Editor-in-Chief", ge: "მთავარი რედაქტორი" }, "IBSU, Georgia"),
        ed("Prof. Kakhaber Djakeli", { en: "Associate Editor", ge: "ასოცირებული რედაქტორი" }, "IBSU, Georgia"),
        ed("Prof. Lela Jamagidze", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "TSU, Georgia"),
        ed("Prof. Yılmaz Bayar", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "Bandırma University, Turkey"),
        ed("Prof. Vakhtang Charaia", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "IBSU, Georgia")
      ],
      indexing: ["DOAJ", "Google Scholar", "RePEc", "Crossref", "ROAD", "EconBiz"],
      issues: [
        { vol: 13, no: 1, year: 2025, current: true, articles: 6 },
        { vol: 12, no: 2, year: 2024, articles: 6 },
        { vol: 12, no: 1, year: 2024, articles: 7 },
        { vol: 11, no: 2, year: 2023, articles: 5 },
        { vol: 11, no: 1, year: 2023, articles: 6 }
      ],
      extras: { reviewerForm: false, statistics: false }
    },

    /* ---------------------------------------------------------
       JTST — Journal of Technical Science & Technologies
       --------------------------------------------------------- */
    jtst: {
      id: "jtst",
      accent: "#2f86c5",            // computing teal-blue
      accentInk: "#0c2f4a",
      abbr: "JTST",
      url: "jtst.ibsu.edu.ge",
      title: { en: "Journal of Technical Science and Technologies", ge: "ტექნიკურ მეცნიერებათა და ტექნოლოგიების ჟურნალი" },
      issn: "2298-0032",
      eissn: "2346-8270",
      doi: "10.31578/jtst",
      freq: { en: "Two issues per year", ge: "წელიწადში ორი ნომერი" },
      since: 2012,
      scope: {
        en: "JTST publishes research in computer science, information technology, engineering, mathematics and applied technical sciences, bridging theory and practical application.",
        ge: "JTST აქვეყნებს კვლევას კომპიუტერულ მეცნიერებაში, საინფორმაციო ტექნოლოგიებში, ინჟინერიაში, მათემატიკასა და გამოყენებით ტექნიკურ მეცნიერებებში, თეორიისა და პრაქტიკის დაკავშირებით."
      },
      topics: {
        en: ["Computer science", "Information technology", "Software engineering", "Applied mathematics", "Electrical & electronic engineering", "Data science & AI"],
        ge: ["კომპიუტერული მეცნიერება", "საინფორმაციო ტექნოლოგიები", "პროგრამული ინჟინერია", "გამოყენებითი მათემატიკა", "ელექტრო და ელექტრონული ინჟინერია", "მონაცემთა მეცნიერება და AI"]
      },
      editor: { en: "Editor-in-Chief · Prof. Tea Munjishvili", ge: "მთავარი რედაქტორი · პროფ. თეა მუნჯიშვილი" },
      board: [
        ed("Prof. Tea Munjishvili", { en: "Editor-in-Chief", ge: "მთავარი რედაქტორი" }, "IBSU, Georgia"),
        ed("Prof. Zurab Bosikashvili", { en: "Associate Editor", ge: "ასოცირებული რედაქტორი" }, "GTU, Georgia"),
        ed("Prof. Oleg Namicheishvili", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "TSU, Georgia"),
        ed("Prof. Hamlet Meladze", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "IBSU, Georgia"),
        ed("Prof. Koba Gelashvili", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "TSU, Georgia")
      ],
      indexing: ["DOAJ", "Google Scholar", "Crossref", "ROAD", "Scilit", "ResearchBib"],
      issues: [
        { vol: 13, no: 1, year: 2025, current: true, articles: 6 },
        { vol: 12, no: 2, year: 2024, articles: 5 },
        { vol: 12, no: 1, year: 2024, articles: 6 },
        { vol: 11, no: 2, year: 2023, articles: 6 },
        { vol: 11, no: 1, year: 2023, articles: 5 }
      ],
      extras: { reviewerForm: false, statistics: false }
    },

    /* ---------------------------------------------------------
       JSS — Journal of Social Sciences
       --------------------------------------------------------- */
    jss: {
      id: "jss",
      accent: "#7a1f2b",            // law claret
      accentInk: "#3a0d13",
      abbr: "JSS",
      url: "jss.ibsu.edu.ge",
      title: { en: "Journal of Social Sciences", ge: "სოციალურ მეცნიერებათა ჟურნალი" },
      issn: "2233-3878",
      eissn: "2346-8262",
      doi: "10.31578/jss",
      freq: { en: "Two issues per year", ge: "წელიწადში ორი ნომერი" },
      since: 2012,
      scope: {
        en: "The Journal of Social Sciences publishes interdisciplinary research in political science, international relations, law, sociology and public administration, with a focus on the Black Sea region and post-Soviet transformation.",
        ge: "სოციალურ მეცნიერებათა ჟურნალი აქვეყნებს ინტერდისციპლინურ კვლევას პოლიტიკურ მეცნიერებაში, საერთაშორისო ურთიერთობებში, სამართალში, სოციოლოგიასა და საჯარო მმართველობაში, შავი ზღვის რეგიონსა და პოსტსაბჭოთა ტრანსფორმაციაზე ფოკუსით."
      },
      topics: {
        en: ["Political science", "International relations", "Law", "Sociology", "Public administration", "Security studies"],
        ge: ["პოლიტიკური მეცნიერება", "საერთაშორისო ურთიერთობები", "სამართალი", "სოციოლოგია", "საჯარო მმართველობა", "უსაფრთხოების კვლევები"]
      },
      editor: { en: "Editor-in-Chief · Prof. Nika Chitadze", ge: "მთავარი რედაქტორი · პროფ. ნიკა ჩიტაძე" },
      board: [
        ed("Prof. Nika Chitadze", { en: "Editor-in-Chief", ge: "მთავარი რედაქტორი" }, "IBSU, Georgia"),
        ed("Prof. Tornike Sharashenidze", { en: "Associate Editor", ge: "ასოცირებული რედაქტორი" }, "GIPA, Georgia"),
        ed("Prof. Eka Akobia", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "Caucasus University, Georgia"),
        ed("Prof. Tracey German", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "King's College London, UK"),
        ed("Prof. Kornely Kakachia", { en: "Editorial Board", ge: "სარედაქციო საბჭო" }, "TSU, Georgia")
      ],
      indexing: ["DOAJ", "Google Scholar", "Crossref", "ROAD", "ResearchBib", "Index Copernicus"],
      issues: [
        { vol: 13, no: 1, year: 2025, current: true, articles: 6 },
        { vol: 12, no: 2, year: 2024, articles: 6 },
        { vol: 12, no: 1, year: 2024, articles: 5 },
        { vol: 11, no: 2, year: 2023, articles: 7 },
        { vol: 11, no: 1, year: 2023, articles: 6 }
      ],
      extras: { reviewerForm: false, statistics: false }
    }
  };

  w.JOURNALS = JOURNALS;
  w.JOURNAL_ORDER = ["jebs", "jh", "jb", "jtst", "jss"];
})(window);
