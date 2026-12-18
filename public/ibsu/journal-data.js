/* ============================================================
   IBSU Scientific Journals — data layer
   ONE template, FIVE journals. Distinguishing data lives in
   JOURNALS[id]; content identical across journals lives in
   JOURNAL_SHARED. Every human string is bilingual {en, ge}.
   ============================================================ */
(function (w) {
  "use strict";

  /* ---- SHARED: identical on every journal site ---- */
  var SHARED = {
    instructions: {
      intro: {
        en: "Manuscripts must be original, previously unpublished, and not under consideration elsewhere. Submissions are made through the journal's online system and undergo double-blind peer review. There is no submission or processing charge.",
        ge: "ხელნაწერი უნდა იყოს ორიგინალური, ადრე გამოუქვეყნებელი და სხვაგან განსახილველად წარუდგენელი. განაცხადი კეთდება ჟურნალის ონლაინ სისტემით და გადის ორმხრივ-ბრმა რეცენზირებას. წარდგენა უფასოა."
      },
      blocks: [
        { h: { en: "Language & length", ge: "ენა და მოცულობა" },
          body: { en: "Articles are accepted in English. Manuscripts should be 4,000–8,000 words including references, with an abstract of 150–250 words and 4–6 keywords.", ge: "სტატიები მიიღება ინგლისურად. ხელნაწერი უნდა იყოს 4,000–8,000 სიტყვა ბიბლიოგრაფიის ჩათვლით, 150–250 სიტყვიანი აბსტრაქტითა და 4–6 საკვანძო სიტყვით." } },
        { h: { en: "Formatting", ge: "ფორმატირება" },
          body: { en: "Times New Roman 12 pt, 1.5 line spacing, A4 with 2.5 cm margins. Tables and figures numbered consecutively. Use the APA 7th edition referencing style throughout.", ge: "Times New Roman 12 pt, 1.5 ინტერვალი, A4 2.5 სმ მინდვრებით. ცხრილები და ფიგურები დანომრილია თანმიმდევრულად. გამოიყენეთ APA მე-7 გამოცემის სტილი." } },
        { h: { en: "Structure", ge: "სტრუქტურა" },
          body: { en: "Research articles follow: title, abstract, keywords, introduction, literature review, methodology, results, discussion, conclusion, references. Author-identifying information must be removed to enable blind review.", ge: "კვლევითი სტატია შეიცავს: სათაური, აბსტრაქტი, საკვანძო სიტყვები, შესავალი, ლიტერატურის მიმოხილვა, მეთოდოლოგია, შედეგები, განხილვა, დასკვნა, ბიბლიოგრაფია. საიდენტიფიკაციო ინფორმაცია ამოღებული უნდა იყოს ბრმა რეცენზიისთვის." } }
      ]
    },
    review: {
      intro: {
        en: "Every submission is screened by the editorial office and, if it fits the journal's scope, sent to at least two independent reviewers under a double-blind model — reviewers and authors remain anonymous to one another.",
        ge: "თითოეული განაცხადი მოწმდება სარედაქციო ოფისის მიერ და, თუ შეესაბამება ჟურნალის სფეროს, ეგზავნება მინიმუმ ორ დამოუკიდებელ რეცენზენტს ორმხრივ-ბრმა მოდელით — რეცენზენტი და ავტორი ანონიმურები რჩებიან."
      },
      steps: [
        { h: { en: "1 · Initial screening", ge: "1 · პირველადი შემოწმება" },
          body: { en: "The editor checks scope, originality, structure and language. Out-of-scope or incomplete manuscripts are desk-rejected within two weeks.", ge: "რედაქტორი ამოწმებს სფეროს, ორიგინალურობას, სტრუქტურასა და ენას. შეუსაბამო ან არასრული ხელნაწერი უარყოფილია ორ კვირაში." } },
        { h: { en: "2 · Double-blind review", ge: "2 · ორმხრივ-ბრმა რეცენზია" },
          body: { en: "Two or more reviewers assess significance, methodology, and contribution, returning a recommendation: accept, minor revision, major revision, or reject.", ge: "ორი ან მეტი რეცენზენტი აფასებს მნიშვნელობას, მეთოდოლოგიასა და წვლილს და აბრუნებს რეკომენდაციას: მიღება, მცირე/დიდი შესწორება ან უარყოფა." } },
        { h: { en: "3 · Decision & revision", ge: "3 · გადაწყვეტილება და შესწორება" },
          body: { en: "The editorial board makes the final decision based on reviewer reports. Authors revise and resubmit; revised papers may be sent for a second round.", ge: "სარედაქციო საბჭო იღებს საბოლოო გადაწყვეტილებას რეცენზიების საფუძველზე. ავტორი ასწორებს და ხელახლა წარადგენს; შესწორებული ნაშრომი შესაძლოა მეორე რაუნდში გაიგზავნოს." } },
        { h: { en: "4 · Publication", ge: "4 · გამოქვეყნება" },
          body: { en: "Accepted articles are copy-edited, typeset and assigned a DOI before appearing in the next available issue under an open-access licence.", ge: "მიღებული სტატია რედაქტირდება, იწყობა და ენიჭება DOI, შემდეგ ქვეყნდება უახლოეს ნომერში ღია წვდომის ლიცენზიით." } }
      ]
    },
    ethics: {
      intro: {
        en: "The journal follows the principles of the Committee on Publication Ethics (COPE). All parties — authors, editors and reviewers — are expected to uphold the highest standards of academic integrity.",
        ge: "ჟურნალი მიჰყვება გამოქვეყნების ეთიკის კომიტეტის (COPE) პრინციპებს. ყველა მხარე — ავტორი, რედაქტორი და რეცენზენტი — ვალდებულია დაიცვას აკადემიური კეთილსინდისიერების უმაღლესი სტანდარტი."
      },
      groups: [
        { h: { en: "Authors", ge: "ავტორები" },
          items: {
            en: ["Submit only original work and cite all sources accurately.", "Disclose any conflicts of interest and funding sources.", "Plagiarism in any form leads to immediate rejection."],
            ge: ["წარადგინეთ მხოლოდ ორიგინალური ნაშრომი და ზუსტად მიუთითეთ ყველა წყარო.", "გაამჟღავნეთ ინტერესთა კონფლიქტი და დაფინანსების წყაროები.", "ნებისმიერი სახის პლაგიატი იწვევს დაუყოვნებლივ უარყოფას."]
          } },
        { h: { en: "Editors", ge: "რედაქტორები" },
          items: {
            en: ["Judge manuscripts solely on academic merit.", "Ensure confidentiality of the review process.", "Act promptly on ethical concerns and corrections."],
            ge: ["შეაფასეთ ხელნაწერი მხოლოდ აკადემიური ღირსებით.", "უზრუნველყავით რეცენზიის კონფიდენციალურობა.", "სწრაფად იმოქმედეთ ეთიკურ საკითხებსა და შესწორებებზე."]
          } },
        { h: { en: "Reviewers", ge: "რეცენზენტები" },
          items: {
            en: ["Provide objective, constructive and timely assessments.", "Treat manuscripts as confidential documents.", "Declare any conflict of interest before reviewing."],
            ge: ["წარადგინეთ ობიექტური, კონსტრუქციული და დროული შეფასება.", "ხელნაწერი განიხილეთ როგორც კონფიდენციალური დოკუმენტი.", "გამოაცხადეთ ინტერესთა კონფლიქტი რეცენზიამდე."]
          } }
      ]
    }
  };

  w.JOURNAL_SHARED = SHARED;
})(window);
