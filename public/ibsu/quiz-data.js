/* ============================================================
   IBSU — "Choose a profession" quiz data
   68 yes/no questions, each tagged to one of the five IBSU schools.
   Scoring normalises by category size, so an uneven question count
   per school does not bias the result. Bilingual (en / ge).
   ============================================================ */
window.QUIZ_DATA = (function () {

  /* ---- the five outcomes (mirror the real IBSU schools) ---- */
  var schools = {
    business: {
      key: 'business', accent: '#2e8b4f', page: 'School-Business.html',
      name:  { en: 'School of Business', ge: 'ბიზნესის სკოლა' },
      tag:   { en: 'You think in systems, numbers and outcomes',
               ge: 'შენ სისტემებით, ციფრებითა და შედეგებით აზროვნებ' },
      desc:  { en: 'Organising, planning and the logic of money and markets come naturally to you. Business at IBSU turns that instinct into management, finance and entrepreneurship you can build a career on.',
               ge: 'თქვენ ძლიერი ნებისყოფის, ცნობისმოყვარე ადამიანი ხართ, რომელსაც უყვარს დეტალებზე დაკვირვება. გაქვთ დიდი ინტერესი სიახლეების მიმართ. პასუხისმგებლობის აღების უნარის გამომუშავება გჭირდებათ და იქნებით კარგი ეკონომისტი, მკვლევარი, მეცნიერი.' },
      programs: [
        { en: 'Business Administration', ge: 'ბიზნესის ადმინისტრირება' },
        { en: 'Finance', ge: 'ფინანსები' },
        { en: 'Economics', ge: 'ეკონომიკა' },
        { en: 'Marketing', ge: 'მარკეტინგი' }
      ]
    },
    law: {
      key: 'law', accent: '#7a1f2b', page: 'School-Law.html',
      name:  { en: 'School of Law', ge: 'სამართლის სკოლა' },
      tag:   { en: 'You care about rules, rights and fairness',
               ge: 'შენ წესები, უფლებები და სამართლიანობა გადარდებს' },
      desc:  { en: 'You are drawn to how rules are made, argued and applied, and to standing up for people. The Law programme builds the reasoning and advocacy to do exactly that.',
               ge: 'შენ გიზიდავს, როგორ იქმნება, განიხილება და გამოიყენება წესები და როგორ იცავ ადამიანებს. სამართლის პროგრამა სწორედ ამისთვის საჭირო მსჯელობასა და ადვოკატირებას გასწავლის.' },
      programs: [
        { en: 'Law (LLB)', ge: 'სამართალი (LLB)' }
      ]
    },
    cs: {
      key: 'cs', accent: '#2f86d6', page: 'School-Computing.html',
      name:  { en: 'Computer Science & Architecture', ge: 'კომპიუტერული მეცნიერებისა და არქიტექტურის სკოლა' },
      tag:   { en: 'You like building, solving and designing',
               ge: 'შენ გიყვარს შექმნა, ამოხსნა და დიზაინი' },
      desc:  { en: 'Logic, machines, structure and form all pull at you. This school spans software and computing through to architecture and design — fields where you build the thing, not just describe it.',
               ge: 'ლოგიკა, მანქანები, სტრუქტურა და ფორმა — ეს ყველაფერი გიზიდავს. ეს სკოლა მოიცავს პროგრამირებასა და გამოთვლებს, არქიტექტურასა და დიზაინს — სფეროებს, სადაც ნივთს ქმნი და არა მხოლოდ აღწერ.' },
      programs: [
        { en: 'Computer Science', ge: 'კომპიუტერული მეცნიერება' },
        { en: 'Information Technology', ge: 'საინფორმაციო ტექნოლოგიები' },
        { en: 'Architecture', ge: 'არქიტექტურა' }
      ]
    },
    eduhum: {
      key: 'eduhum', accent: '#cf9f0a', page: 'School-Education.html',
      name:  { en: 'Education, Humanities & Social Sciences', ge: 'განათლების, ჰუმანიტარულ და სოციალურ მეცნიერებათა სკოლა' },
      tag:   { en: 'You are drawn to people, language and ideas',
               ge: 'შენ ადამიანები, ენა და იდეები გიზიდავს' },
      desc:  { en: 'Stories, expression, culture and human behaviour are where you come alive. This school covers psychology, journalism, languages, education and international affairs.',
               ge: 'ისტორიები, გამოხატვა, კულტურა და ადამიანის ქცევა — სწორედ აქ ცოცხლდები. ეს სკოლა მოიცავს ფსიქოლოგიას, ჟურნალისტიკას, ენებს, განათლებასა და საერთაშორისო ურთიერთობებს.' },
      programs: [
        { en: 'Psychology', ge: 'ფსიქოლოგია' },
        { en: 'Journalism', ge: 'ჟურნალისტიკა' },
        { en: 'English Philology', ge: 'ინგლისური ფილოლოგია' },
        { en: 'International Relations', ge: 'საერთაშორისო ურთიერთობები' },
        { en: 'Education', ge: 'განათლება' }
      ]
    },
    medicine: {
      key: 'medicine', accent: '#1f9e86', page: 'School-Medicine.html',
      name:  { en: 'School of Medicine', ge: 'მედიცინის სკოლა' },
      tag:   { en: 'You are curious about the body, science and care',
               ge: 'შენ ცოცხალი სამყარო, მეცნიერება და მზრუნველობა გაინტერესებს' },
      desc:  { en: 'Biology, the laboratory and the impulse to help draw you in. The six-year, English-taught Medical Doctor programme is built for exactly that curiosity and care.',
               ge: 'ბიოლოგია, ლაბორატორია და დახმარების სურვილი გიზიდავს. ექვსწლიანი, ინგლისურენოვანი ექიმის (MD) პროგრამა სწორედ ამ ცნობისმოყვარეობასა და მზრუნველობაზეა აგებული.' },
      programs: [
        { en: 'Medicine (MD)', ge: 'მედიცინა (MD)' }
      ]
    }
  };

  /* ---- 68 questions, each mapped to a school key ---- */
  var questions = [
    { a:'medicine', en:'Are you curious about how birds migrate?', ge:'გაინტერესებს როგორ მიგრირებენ ფრინველები?' },
    { a:'cs',       en:'Do you like observing the weather and making your own forecasts?', ge:'გიყვარს ამინდზე დაკვირვება და საკუთარი პროგნოზების გაკეთება?' },
    { a:'business', en:'Do you work out the interest on money paid into or out of a bank?', ge:'ბანკში შეტანილ/გამოტანილ ფულზე პროცენტს ითვლი/დაითვლი?' },
    { a:'cs',       en:'Do you enjoy design and drawing?', ge:'გიყვარს დიზაინი და ხატვა?' },
    { a:'eduhum',   en:'Do you like visiting museums?', ge:'გიყვარს მუზეუმებში სიარული?' },
    { a:'eduhum',   en:'Are you interested in studying the writing style of contemporary authors?', ge:'გაინტერესებს თანამედროვე მწერლების წერის სტილის შესწავლა?' },
    { a:'medicine', en:'Are you interested in laboratory instruments, such as the microscope?', ge:'გაინტერესებს ლაბორატორიული ინსტრუმენტები, მაგალითად, როგორიცაა მიკროსკოპი?' },
    { a:'business', en:'Are you interested in organising a sales campaign?', ge:'გაინტერესებს გაყიდვების კამპანიის ორგანიზება?' },
    { a:'business', en:'Do you like organising and running a meeting?', ge:'მოგწონს შეხვედრის ორგანიზება და მართვა?' },
    { a:'business', en:'Are you interested in running a small business?', ge:'გაინტერესებს მცირე ბიზნესის წარმოება?' },
    { a:'business', en:'Do you like planning work for other people?', ge:'მოგწონს სამუშაოს დაგეგმვა სხვა ადამიანებისთვის?' },
    { a:'eduhum',   en:'Do you enjoy taking part in small group discussions?', ge:'მოგწონს მცირე ჯგუფურ დისკუსიებში მონაწილეობა?' },
    { a:'medicine', en:'Do you like finding and watching videos about surgical procedures?', ge:'გიყვარს ქირურგიული პროცედურის შესახებ ვიდეოების მოძიება და ყურება?' },
    { a:'business', en:'Do you like finding errors in a financial report?', ge:'გიყვარს ფინანსურ ანგარიშში შეცდომების პოვნა?' },
    { a:'cs',       en:'Do you enjoy drawing up plans and diagrams?', ge:'მოგწონს გეგმებისა და სქემების შედგენა?' },
    { a:'business', en:'Are you interested in record-keeping — sorting and filing documents?', ge:'გაინტერესებს საქმის წარმოება, საქაღალდებში გადანაწილება/ჩალაგება?' },
    { a:'medicine', en:'Can you help people in emergency situations?', ge:'შეგიძლია საგანგებო სიტუაციებში ადამიანების დახმარება?' },
    { a:'business', en:"Are you interested in managing all of an organisation's finances?", ge:'გაინტერესებს ორგანიზაციის ყველა ფინანსური საქმის მართვა?' },
    { a:'eduhum',   en:'Do you like composing or arranging music?', ge:'მოგწონს მუსიკალური ნაწარმოების შედგენა ან არანჟირება?' },
    { a:'law',      en:'Do you like developing new rules or policies?', ge:'მოგწონს ახალი წესების ან პოლიტიკის შემუშავება?' },
    { a:'medicine', en:'Do you like studying biology?', ge:'მოგწონს ბიოლოგიის შესწავლა?' },
    { a:'law',      en:'Would you take part in a campaign run for political goals?', ge:'ჩაერთვები პოლიტიკური მიზნებისთვის დაგეგმილ კამპანიაში?' },
    { a:'cs',       en:'Do you like sorting, collecting and storing things?', ge:'მოგწონს ნივთების დახარისხება, დაგროვება და შენახვა?' },
    { a:'law',      en:'Are you interested in working on a community (village, region) development project?', ge:'გაინტერესებს თემის (სოფლის, რეგიონის) განვითარების პროექტზე მუშაობა?' },
    { a:'cs',       en:'Are you interested in learning to repair computers?', ge:'გაინტერესებს კომპიუტერის შეკეთების სწავლა?' },
    { a:'business', en:'Do you like setting schedules and managing time?', ge:'გიყვარს საათის დაყენება და დროის მართვა?' },
    { a:'medicine', en:'Are you curious about how the brain works?', ge:'გაინტერესებს როგორ მუშაობს ტვინი?' },
    { a:'eduhum',   en:'Do you like taking creative photographs?', ge:'გიყვარს კრეატიული ფოტოების გადაღება?' },
    { a:'business', en:'Are you interested in keeping track of expenses?', ge:'გაინტერესებს ხარჯების აღრიცხვა?' },
    { a:'eduhum',   en:'If you could play, would you play in a band?', ge:'დაკვრა რომ იცოდე/იცი დაუკრავდი ბენდში?' },
    { a:'eduhum',   en:'If you could play, would you play in a jazz orchestra?', ge:'დაკვრა რომ იცოდე/იცი დაუკრავდი ჯაზის ორკესტრში?' },
    { a:'business', en:'Could you put together a budget for your class trip?', ge:'შეგიძლია გააკეთო ბიუჯეტი შენი კლასის ექსკურსიისთვის?' },
    { a:'business', en:'Can you work with others on a single project?', ge:'შეგიძლია სხვებთან ერთად ერთ პროექტზე მუშაობა?' },
    { a:'eduhum',   en:'Are you interested in writing a film script?', ge:'გაინტერესებს ფილმის სცენარის დაწერა?' },
    { a:'law',      en:'Would you survey your classmates to find out their complaints?', ge:'ჩაატარებდი კლასელების გამოკითხვას მათი პრეტენზიების გამოსავლენად?' },
    { a:'medicine', en:'Can you give first aid to someone who is injured?', ge:'შეგიძლია აღმოუჩინო პირველადი დახმარება დაშავებულს?' },
    { a:'eduhum',   en:'Could you choose the music to play on a local radio station?', ge:'შეგიძლია მუსიკის შერჩევა ადგილობრივ რადიოსადგურზე დასაკრავად?' },
    { a:'law',      en:'Would you be a member of your city council?', ge:'იქნებოდი შენი ქალაქის საკრებულოს წევრი?' },
    { a:'medicine', en:'Do you try to help a person in distress?', ge:'ცდილობ დაეხმარო ადამიანს გასაჭირში?' },
    { a:'cs',       en:'Are you interested in operating electronic equipment?', ge:'გაინტერესებს ელექტრონული მოწყობილობის მართვა?' },
    { a:'cs',       en:'Are you interested in watching a technician repair a television?', ge:'გაინტერესებს უყურო, როგორ ასწორებს ხელოსანი ტელევიზორს?' },
    { a:'eduhum',   en:'Would you be a guide for visitors?', ge:'იქნებოდი ვიზიტორთა მეგზური?' },
    { a:'eduhum',   en:"Are you interested in learning how to solve people's problems?", ge:'გაინტერესებს იმის სწავლა, როგორ გადაჭრა ადამიანების პრობლემები?' },
    { a:'eduhum',   en:'Would you organise a museum tour for your class?', ge:'გაუკეთებ შენი კლასის მუზეუმში ექსკურსიას ორგანიზებას?' },
    { a:'medicine', en:'Would you counsel and support people who use drugs?', ge:'გაუწევ კონსულტაციას/დახმარებას ნარკოტიკების მომხმარებლებს?' },
    { a:'business', en:'Do you like reading posts about prominent businesspeople online?', ge:'გაინტერესებს ინტერნეტში გამოჩენილი ბიზნესმენების შესახებ პოსტების კითხვა?' },
    { a:'business', en:'Are you interested in how installment payments are calculated?', ge:'გაინტერესებს როგორ ითვლება და ხდება განვადებით ანაზღაურება?' },
    { a:'cs',       en:'Are you interested in — or able to — design a metal sculpture?', ge:'გაინტერესებს/შეგიძლია ლითონის სკულპტურის დაპროექტება?' },
    { a:'law',      en:"Can you explain people's legal rights to them?", ge:'შეგიძლია ადამიანებისთვის მათი სამართლებრივი უფლებების ახსნა?' },
    { a:'eduhum',   en:'Can you write short stories?', ge:'შეგიძლია მოთხრობების წერა?' },
    { a:'business', en:'Would you help people make financial decisions?', ge:'დაეხმარები ადამიანებს ფინანსური გადაწყვეტილებების მიღებაში?' },
    { a:'business', en:'Are you interested in what taxes you pay?', ge:'გაინტერესებს რა გადასახადებს იხდი?' },
    { a:'eduhum',   en:'Can you write a review of a film you watched or a book you read?', ge:'შეგიძლია დაწერო კრიტიკა ნანახ ფილმზე ან წაკითხულ წიგნზე?' },
    { a:'business', en:'Do you know how much money you need each month to cover your expenses?', ge:'იცი რამდენი ლარი გჭირდება ყოველ თვე შენი ხარჯების დასაფარად?' },
    { a:'eduhum',   en:'Would you act in a play or a film?', ge:'იქნებოდი მსახიობი სპექტაკლში ან ფილმში?' },
    { a:'law',      en:'Are you good at calming arguments between friends?', ge:'კარგად გამოგდის მეგობრებს შორის კამათის დამშვიდება?' },
    { a:'eduhum',   en:'Have you helped someone make an important decision?', ge:'დაეხმარე ვინმეს მნიშვნელოვანი გადაწყვეტილების მიღებაში?' },
    { a:'business', en:'Do you know how much you spend on transport each month?', ge:'იცი რამდენ ლარს ხარჯავ ყოველ თვე ტრანსპორტში?' },
    { a:'eduhum',   en:'Are you good at entertaining people with jokes and stories?', ge:'კარგად გამოგდის ხალხის გართობა ხუმრობებითა და ისტორიებით?' },
    { a:'cs',       en:'Working outdoors, away from a building', ge:'შენობის გარეთ მუშაობა' },
    { a:'medicine', en:'Reading scientific literature', ge:'სამეცნიერო ლიტერატურის კითხვა' },
    { a:'medicine', en:'Working in a research office', ge:'კვლევით ოფისში მუშაობა' },
    { a:'cs',       en:'Applying mathematics in practice', ge:'მათემატიკის პრაქტიკაში გამოყენება' },
    { a:'cs',       en:'Studying physics', ge:'ფიზიკის შესწავლა' },
    { a:'cs',       en:'Studying mathematics', ge:'მათემატიკის შესწავლა' },
    { a:'cs',       en:'Designing and modelling furniture, clothing and posters', ge:'ავეჯის, ტანსაცმლის, პლაკატების დიზაინი და მოდელირება' },
    { a:'eduhum',   en:'Studying human relationships', ge:'ადამიანური ურთიერთობების შესწავლა' },
    { a:'business', en:'Studying the paths to success in business', ge:'ბიზნესში წარმატების მისაღწევი გზების შესწავლა' }
  ];

  return { schools: schools, questions: questions };
})();
