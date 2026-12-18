/* ============================================================
   IBSU MEDIA CENTRE — content (bilingual EN / GE)
   Real items carried over from media.ibsu.edu.ge are marked
   `real:true` and lead every feed; the rest extend each desk in
   the same student-journalism register. Images reuse the shared
   campus photo set. Consumed by media-feed.js.
   ============================================================ */
window.MEDIA = (function () {

  // news desks (category keys mirror the WordPress site)
  var categories = [
    { key: 'news',       file: 'Media-News.html',       en: 'News',            ge: 'სიახლეები' },
    { key: 'reportage',  file: 'Media-Reportage.html',  en: 'Reportage',       ge: 'რეპორტაჟი' },
    { key: 'story',      file: 'Media-Story.html',      en: 'Story',           ge: 'სიუჟეტი' },
    { key: 'interview',  file: 'Media-Interview.html',  en: 'Interview',       ge: 'ინტერვიუ' },
    { key: 'photo',      file: 'Media-Photo.html',      en: 'Photo reportage', ge: 'ფოტორეპორტაჟი' },
    { key: 'multimedia', file: 'Media-Multimedia.html', en: 'Multimedia',      ge: 'მულტიმედია' },
    { key: 'print',      file: null,                    en: 'Print media',     ge: 'ბეჭდური მედია' } // no page yet (owner, AIL-187): label only, no desk or links
  ];

  // format → icon + label
  var formats = {
    article:    { en: 'Article',    ge: 'სტატია' },
    video:      { en: 'Video',      ge: 'ვიდეო' },
    photo:      { en: 'Photo',      ge: 'ფოტო' },
    print:      { en: 'Print',      ge: 'ბეჭდური' },
    audio:      { en: 'Audio',      ge: 'აუდიო' }
  };

  var stories = [
    { id: 'air-pollution', real: true, cats: ['multimedia', 'news'], date: '2026-06-17', read: 6, format: 'video', img: 'assets/photos/hero-building.jpg',
      en: { title: 'Air pollution — a global problem', excerpt: 'A multimedia explainer on what Tbilisi’s air actually carries, who measures it, and the small habits that move the numbers.' },
      ge: { title: 'ატმოსფერული დაბინძურება — გლობალური პრობლემა', excerpt: 'მულტიმედია ახსნა იმაზე, რას შეიცავს თბილისის ჰაერი რეალურად, ვინ ზომავს მას და რა მცირე ჩვევები ცვლის ციფრებს.' } },

    { id: 'colourful-walls', real: true, cats: ['multimedia', 'news'], date: '2026-06-16', read: 4, format: 'photo', img: 'assets/photos/stickers.png',
      en: { title: 'Colourful walls in a grey city', excerpt: 'A photo and video walk through the murals quietly repainting Tbilisi’s back streets — and the students behind the brushes.' },
      ge: { title: 'ფერადი კედლები ნაცრისფერ ქალაქში', excerpt: 'ფოტო და ვიდეო მოგზაურობა მურალებში, რომლებიც ჩუმად გადაღებავენ თბილისის უკანა ქუჩებს — და სტუდენტებში, ფუნჯის უკან.' } },

    { id: 'fianella', real: true, cats: ['multimedia', 'news'], date: '2026-06-16', read: 5, format: 'video', img: 'assets/photos/model.png',
      en: { title: '“Fianella”', excerpt: 'A short multimedia portrait of a young designer turning a single fabric into a whole collection.' },
      ge: { title: '„ფიანელა“', excerpt: 'მოკლე მულტიმედია პორტრეტი ახალგაზრდა დიზაინერზე, რომელიც ერთ ქსოვილს მთელ კოლექციად აქცევს.' } },

    { id: 'driving-exam', real: true, cats: ['multimedia', 'news'], date: '2026-06-03', read: 5, format: 'video', img: 'assets/photos/man-check.png',
      en: { title: 'The driving-licence exam — European standard or bureaucratic barrier?', excerpt: 'Multimedia students follow candidates through the redesigned practical test and ask what really changed on the test track.' },
      ge: { title: 'მართვის მოწმობის გამოცდა — ევროსტანდარტი თუ ბიუროკრატიული ბარიერი?', excerpt: 'მულტიმედიის სტუდენტები თვალს ადევნებენ კანდიდატებს განახლებულ პრაქტიკულ გამოცდაზე და სვამენ კითხვას — რა შეიცვალა საგამოცდო მოედანზე.' } },

    { id: 'theatre-81', real: true, cats: ['multimedia', 'news', 'reportage'], date: '2026-06-03', read: 6, format: 'video', img: 'assets/photos/audience.png',
      en: { title: '“Come and See” — the Technical University’s theatre troupe turns 81', excerpt: 'A video report from behind the curtain of one of Tbilisi’s oldest student stages, still rehearsing every week.' },
      ge: { title: '„მოდი ნახე“ — ტექნიკური უნივერსიტეტის თეატრალური დასი 81 წლისაა', excerpt: 'ვიდეორეპორტაჟი თბილისის ერთ-ერთი უძველესი სტუდენტური სცენის კულისებიდან, რომელიც დღემდე ყოველკვირა რეპეტიციას აგრძელებს.' } },

    { id: 'old-age-market', real: true, cats: ['reportage', 'news'], date: '2026-06-02', read: 7, format: 'article', img: 'assets/photos/man-navy.png',
      en: { title: '“Old age frozen in the cold of the market”', excerpt: 'A reportage on the elderly traders who spend their winters at an open-air market, and the dignity they hold onto.' },
      ge: { title: '„ბაზრის სიცივეში გაყინული სიბერე“', excerpt: 'რეპორტაჟი ხანდაზმულ მოვაჭრეებზე, რომლებიც ზამთარს ღია ბაზარზე ატარებენ — და ღირსებაზე, რომელსაც არ უშვებენ.' } },

    { id: 'misani', real: true, cats: ['print', 'news'], date: '2026-05-05', read: 3, format: 'print', img: 'assets/photos/notebook-pink.png',
      en: { title: 'The literary journal “Misani”', excerpt: 'The new print issue of the student literary journal is out — poetry, essays and first fiction from across the school.' },
      ge: { title: 'ჟურნალი მისანი', excerpt: 'სტუდენტური ლიტერატურული ჟურნალის ახალი ბეჭდური ნომერი გამოვიდა — პოეზია, ესეები და პირველი მცდელობის პროზა სკოლის მასშტაბით.' } },

    { id: 'diagnosis', real: true, cats: ['story', 'news'], date: '2026-04-14', read: 6, format: 'article', img: 'assets/photos/woman-teal.png',
      en: { title: '“When I first heard the diagnosis”', excerpt: 'Three young people tell, in their own words, the moment everything changed — and what living well has meant since.' },
      ge: { title: '„როცა პირველად გავიგე დიაგნოზი“', excerpt: 'სამი ახალგაზრდა საკუთარი სიტყვებით ჰყვება მომენტს, როცა ყველაფერი შეიცვალა — და რას ნიშნავს მას შემდეგ სრულფასოვანი ცხოვრება.' } },

    { id: 'stereotypes', real: true, cats: ['story', 'news'], date: '2026-04-06', read: 4, format: 'article', img: 'assets/photos/woman-green.png',
      en: { title: 'Shatter the stereotypes!', excerpt: 'A campaign feature on the gender stereotypes students meet first — at home, in lectures and in their first jobs.' },
      ge: { title: 'დაამსხვრიე სტერეოტიპები!', excerpt: 'სტატია კამპანიაზე გენდერული სტერეოტიპების შესახებ, რომლებსაც სტუდენტები პირველად ხვდებიან — სახლში, ლექციებზე და პირველ სამსახურში.' } },

    { id: 'doc-filmmaker', cats: ['interview', 'multimedia'], date: '2026-05-28', read: 8, format: 'video', img: 'assets/photos/model.png',
      en: { title: 'Interview: a documentary filmmaker on telling true stories', excerpt: 'A Georgian documentarian talks to our students about access, trust and the ethics of pointing a camera at real life.' },
      ge: { title: 'ინტერვიუ: დოკუმენტალისტი ჭეშმარიტი ისტორიების მოყოლაზე', excerpt: 'ქართველი დოკუმენტალისტი ესაუბრება ჩვენს სტუდენტებს ხელმისაწვდომობაზე, ნდობასა და კამერის რეალურ ცხოვრებაზე მიმართვის ეთიკაზე.' } },

    { id: 'dawn-photo', cats: ['photo'], date: '2026-05-20', read: 2, format: 'photo', img: 'assets/photos/hero-campus.png',
      en: { title: 'Photo reportage: Tbilisi before the city wakes', excerpt: 'Twelve frames shot between 5 and 7 a.m. — the bakers, the sweepers and the first metro of the day.' },
      ge: { title: 'ფოტორეპორტაჟი: თბილისი, სანამ ქალაქი გაიღვიძებს', excerpt: 'თორმეტი კადრი, გადაღებული დილის 5-დან 7 საათამდე — მცხობელები, დამგველები და დღის პირველი მეტრო.' } },

    { id: 'night-bakery', cats: ['reportage', 'photo'], date: '2026-05-12', read: 6, format: 'article', img: 'assets/photos/notebook-orange.png',
      en: { title: 'Reportage: the night shift at a neighbourhood bakery', excerpt: 'From midnight to sunrise with the bakers who keep a Saburtalo block in fresh bread.' },
      ge: { title: 'რეპორტაჟი: ღამის ცვლა უბნის საცხობში', excerpt: 'შუაღამიდან გათენებამდე მცხობლებთან ერთად, რომლებიც საბურთალოს ერთ კვარტალს ცხელ პურს უნახავენ.' } },

    { id: 'interpreter', cats: ['multimedia', 'story'], date: '2026-05-08', read: 5, format: 'video', img: 'assets/photos/group.png',
      en: { title: 'A day in the life of a sign-language interpreter', excerpt: 'A multimedia portrait following one interpreter from a morning newsroom to an evening lecture hall.' },
      ge: { title: 'ერთი დღე ჟესტური ენის თარჯიმნის ცხოვრებიდან', excerpt: 'მულტიმედია პორტრეტი, რომელიც ერთ თარჯიმანს მიჰყვება დილის რედაქციიდან საღამოს სააუდიტორიომდე.' } },

    { id: 'alumna-broadcaster', cats: ['interview'], date: '2026-04-30', read: 7, format: 'article', img: 'assets/photos/woman-teal.png',
      en: { title: 'Interview: from the IBSU newsroom to the national broadcaster', excerpt: 'A graduate of the journalism programme on her first year as a reporter — and what she wishes she had filmed more of as a student.' },
      ge: { title: 'ინტერვიუ: IBSU-ის რედაქციიდან ეროვნულ მაუწყებლამდე', excerpt: 'ჟურნალისტიკის პროგრამის კურსდამთავრებული რეპორტიორობის პირველ წელზე — და იმაზე, რის გადაღებასაც სტუდენტობისას მეტს ისურვებდა.' } },

    { id: 'last-kiosk', cats: ['story', 'photo'], date: '2026-04-22', read: 5, format: 'article', img: 'assets/photos/desk-blue.png',
      en: { title: 'The last kiosk on the street', excerpt: 'One vendor, forty years on the same corner, and a city changing faster than the shelves behind him.' },
      ge: { title: 'ბოლო ჯიხური ქუჩაში', excerpt: 'ერთი გამყიდველი, ორმოცი წელი ერთსა და იმავე კუთხეში — და ქალაქი, რომელიც მის უკან დახლზე უფრო სწრაფად იცვლება.' } },

    { id: 'grad-frames', cats: ['photo', 'news'], date: '2026-04-10', read: 2, format: 'photo', img: 'assets/photos/anniversary.png',
      en: { title: 'Graduation 2025, in frames', excerpt: 'The gowns, the families, the throw of the caps — the class of 2025 photographed by the Media Centre.' },
      ge: { title: 'გამოშვება 2025, კადრებში', excerpt: 'მანტიები, ოჯახები, ქუდების ჰაერში სროლა — 2025 წლის გამოშვება მედია ცენტრის ობიექტივში.' } },

    { id: 'how-students-vote', cats: ['reportage', 'news'], date: '2026-03-28', read: 6, format: 'article', img: 'assets/photos/audience.png',
      en: { title: 'Reportage: how students decide who to vote for', excerpt: 'Ahead of the student-council election, we ask first-years what actually moves their vote.' },
      ge: { title: 'რეპორტაჟი: როგორ წყვეტენ სტუდენტები, ვის მისცენ ხმა', excerpt: 'სტუდენტური თვითმმართველობის არჩევნების წინ ვეკითხებით პირველკურსელებს, რა განსაზღვრავს მათ არჩევანს.' } },

    { id: 'campus-60', cats: ['multimedia'], date: '2026-03-20', read: 1, format: 'video', img: 'assets/photos/hero-meeting.jpg',
      en: { title: 'Campus in 60 seconds', excerpt: 'A one-minute film of a full day at IBSU, from the first coffee to the last bus.' },
      ge: { title: 'კამპუსი 60 წამში', excerpt: 'ერთწუთიანი ფილმი IBSU-ში გატარებულ სრულ დღეზე — პირველი ყავიდან ბოლო ავტობუსამდე.' } },

    { id: 'war-correspondent', cats: ['interview', 'news'], date: '2026-03-12', read: 9, format: 'article', img: 'assets/photos/man-navy.png',
      en: { title: 'Interview: a war correspondent meets the newsroom', excerpt: 'A visiting reporter on fear, fact-checking under fire, and why she still files every day.' },
      ge: { title: 'ინტერვიუ: ომის კორესპონდენტი რედაქციას ხვდება', excerpt: 'მოწვეული რეპორტიორი შიშზე, ცეცხლის ქვეშ ფაქტების გადამოწმებასა და იმაზე, რატომ აგრძელებს ყოველდღე მუშაობას.' } },

    { id: 'spring-issue', cats: ['print', 'news'], date: '2026-03-05', read: 3, format: 'print', img: 'assets/photos/notebook-orange.png',
      en: { title: 'The spring issue of the student newspaper is out', excerpt: 'Sixteen pages — campus news, two long reads and a new satirical back page.' },
      ge: { title: 'სტუდენტური გაზეთის საგაზაფხულო ნომერი გამოვიდა', excerpt: 'თექვსმეტი გვერდი — საუნივერსიტეტო სიახლეები, ორი ვრცელი მასალა და ახალი სატირული ბოლო გვერდი.' } },

    { id: 'student-rent', cats: ['story', 'reportage'], date: '2026-02-26', read: 6, format: 'article', img: 'assets/photos/study-hero.png',
      en: { title: 'The rent question in the student district', excerpt: 'Four students, four flats, four budgets — what a semester of housing really costs now.' },
      ge: { title: 'ქირის საკითხი სტუდენტურ უბანში', excerpt: 'ოთხი სტუდენტი, ოთხი ბინა, ოთხი ბიუჯეტი — რა ჯდება დღეს რეალურად ერთი სემესტრის საცხოვრებელი.' } }
  ];

  // radio — now playing + schedule
  var radio = {
    now: { showEn: 'The Newsroom', showGe: 'რედაქცია', trackEn: 'Friday news roundup — live', trackGe: 'პარასკევის სიახლეების მიმოხილვა — პირდაპირ', byEn: 'with Nino & Luka', byGe: 'ნინო და ლუკა' },
    shows: [
      { day: 'mon-fri', timeEn: 'Mon–Fri · 09:00', timeGe: 'ორშ–პარ · 09:00', tagEn: 'Morning', tagGe: 'დილა',
        en: { title: 'Morning Campus', host: 'Saba Kapanadze', desc: 'Wake-up show — the day’s schedule, weather and what everyone’s talking about on campus.' },
        ge: { title: 'დილის კამპუსი', host: 'საბა კაპანაძე', desc: 'გასაღვიძებელი გადაცემა — დღის განრიგი, ამინდი და ის, რაზეც კამპუსზე საუბრობენ.' } },
      { day: 'fri', timeEn: 'Fri · 17:00', timeGe: 'პარ · 17:00', tagEn: 'News', tagGe: 'სიახლეები',
        en: { title: 'The Newsroom', host: 'Nino Beridze & Luka Tsiklauri', desc: 'The week in IBSU and Tbilisi news, with reporters live from the desk.' },
        ge: { title: 'რედაქცია', host: 'ნინო ბერიძე და ლუკა წიკლაური', desc: 'კვირის IBSU და თბილისის სიახლეები, რეპორტიორებთან ერთად პირდაპირ ეთერში.' } },
      { day: 'tue', timeEn: 'Tue · 19:00', timeGe: 'სამ · 19:00', tagEn: 'Culture', tagGe: 'კულტურა',
        en: { title: 'Press Pause', host: 'Mariam Gelashvili', desc: 'Film, books and music — reviews and one long interview each week.' },
        ge: { title: 'პაუზა', host: 'მარიამ გელაშვილი', desc: 'კინო, წიგნები და მუსიკა — რეცენზიები და ერთი ვრცელი ინტერვიუ ყოველ კვირას.' } },
      { day: 'wed', timeEn: 'Wed · 20:00', timeGe: 'ოთხ · 20:00', tagEn: 'Music', tagGe: 'მუსიკა',
        en: { title: 'Frequency', host: 'DJ collective', desc: 'Two hours of new Georgian and international music, picked by students.' },
        ge: { title: 'სიხშირე', host: 'DJ კოლექტივი', desc: 'ორი საათი ახალი ქართული და საერთაშორისო მუსიკა, შერჩეული სტუდენტების მიერ.' } },
      { day: 'thu', timeEn: 'Thu · 18:00', timeGe: 'ხუთ · 18:00', tagEn: 'Talk', tagGe: 'საუბარი',
        en: { title: 'Open Mic', host: 'rotating hosts', desc: 'Student voices — debates, first-person essays and call-ins.' },
        ge: { title: 'ღია მიკროფონი', host: 'ცვალებადი წამყვანები', desc: 'სტუდენტური ხმები — დებატები, პირადი ესეები და სატელეფონო ჩართვები.' } },
      { day: 'sat', timeEn: 'Sat · 12:00', timeGe: 'შაბ · 12:00', tagEn: 'Talk', tagGe: 'საუბარი',
        en: { title: 'After Lectures', host: 'Ana Kvaratskhelia', desc: 'A relaxed weekend talk show with guests from across the university.' },
        ge: { title: 'ლექციების შემდეგ', host: 'ანა კვარაცხელია', desc: 'მშვიდი შაბათ-კვირის ტოქ-შოუ უნივერსიტეტის სტუმრებთან ერთად.' } }
    ]
  };

  // diploma theses by academic year
  var theses = [
    { id: 'y2025', yearEn: '2024–2025', yearGe: '2024–2025', items: [
      { format: 'video', supEn: 'Supervisor: T. Tsuladze', supGe: 'ხელმძღვ.: თ. წულაძე', en: { title: 'A documentary on the disappearing courtyards of old Tbilisi', author: 'Mariam Gelashvili' }, ge: { title: 'დოკუმენტური ფილმი ძველი თბილისის გამქრალ ეზოებზე', author: 'მარიამ გელაშვილი' } },
      { format: 'video', supEn: 'Supervisor: G. Maisuradze', supGe: 'ხელმძღვ.: გ. მაისურაძე', en: { title: 'TV report: the economics of a student’s month', author: 'Luka Tsiklauri' }, ge: { title: 'სატელევიზიო რეპორტაჟი: სტუდენტის თვის ეკონომიკა', author: 'ლუკა წიკლაური' } },
      { format: 'article', supEn: 'Supervisor: T. Tsuladze', supGe: 'ხელმძღვ.: თ. წულაძე', en: { title: 'Long-form: how local media covers the climate', author: 'Nino Beridze' }, ge: { title: 'ვრცელი მასალა: როგორ აშუქებს ადგილობრივი მედია კლიმატს', author: 'ნინო ბერიძე' } },
      { format: 'photo', supEn: 'Supervisor: D. Abramishvili', supGe: 'ხელმძღვ.: დ. აბრამიშვილი', en: { title: 'Photo thesis: faces of the night-shift city', author: 'Saba Kapanadze' }, ge: { title: 'ფოტო ნაშრომი: ღამის ცვლის ქალაქის სახეები', author: 'საბა კაპანაძე' } }
    ] },
    { id: 'y2021', yearEn: '2020–2021', yearGe: '2020–2021', items: [
      { format: 'video', supEn: 'Supervisor: G. Maisuradze', supGe: 'ხელმძღვ.: გ. მაისურაძე', en: { title: 'Reporting a pandemic from a closed campus', author: 'Ana Kvaratskhelia' }, ge: { title: 'პანდემიის გაშუქება დაკეტილი კამპუსიდან', author: 'ანა კვარაცხელია' } },
      { format: 'article', supEn: 'Supervisor: T. Tsuladze', supGe: 'ხელმძღვ.: თ. წულაძე', en: { title: 'Disinformation and the first-time voter', author: 'Giorgi Lomidze' }, ge: { title: 'დეზინფორმაცია და პირველად ამომრჩეველი', author: 'გიორგი ლომიძე' } },
      { format: 'video', supEn: 'Supervisor: D. Abramishvili', supGe: 'ხელმძღვ.: დ. აბრამიშვილი', en: { title: 'Short film: the radio that kept a city company', author: 'Elene Kapanadze' }, ge: { title: 'მოკლემეტრაჟიანი ფილმი: რადიო, რომელიც ქალაქს კომპანიას უწევდა', author: 'ელენე კაპანაძე' } }
    ] },
    { id: 'y2020', yearEn: '2019–2020', yearGe: '2019–2020', items: [
      { format: 'article', supEn: 'Supervisor: G. Maisuradze', supGe: 'ხელმძღვ.: გ. მაისურაძე', en: { title: 'The local newspaper that refused to close', author: 'Tamar Nadiradze' }, ge: { title: 'ადგილობრივი გაზეთი, რომელმაც დახურვაზე უარი თქვა', author: 'თამარ ნადირაძე' } },
      { format: 'video', supEn: 'Supervisor: T. Tsuladze', supGe: 'ხელმძღვ.: თ. წულაძე', en: { title: 'A video portrait of three street musicians', author: 'Davit Beridze' }, ge: { title: 'სამი ქუჩის მუსიკოსის ვიდეო პორტრეტი', author: 'დავით ბერიძე' } }
    ] }
  ];

  // newspaper columns (tabbed)
  var columns = {
    column: [
      { date: '2026-05-30', en: { title: 'Why a campus needs its own newsroom', author: 'Editorial' }, ge: { title: 'რატომ სჭირდება კამპუსს საკუთარი რედაქცია', author: 'სარედაქციო' } },
      { date: '2026-05-16', en: { title: 'In defence of the slow read', author: 'N. Beridze' }, ge: { title: 'ნელი კითხვის დასაცავად', author: 'ნ. ბერიძე' } }
    ],
    profile: [
      { date: '2026-05-22', en: { title: 'The lecturer who films her own field trips', author: 'Profile' }, ge: { title: 'ლექტორი, რომელიც საკუთარ ექსპედიციებს იღებს', author: 'პროფილი' } },
      { date: '2026-04-18', en: { title: 'Meet the student who runs the radio at dawn', author: 'Profile' }, ge: { title: 'გაიცანი სტუდენტი, რომელიც გამთენიისას რადიოს უძღვება', author: 'პროფილი' } }
    ],
    review: [
      { date: '2026-05-10', en: { title: 'Review: the spring theatre season on campus', author: 'M. Gelashvili' }, ge: { title: 'რეცენზია: საგაზაფხულო თეატრალური სეზონი კამპუსზე', author: 'მ. გელაშვილი' } },
      { date: '2026-04-02', en: { title: 'Review: a first novel by a graduate', author: 'Books desk' }, ge: { title: 'რეცენზია: კურსდამთავრებულის პირველი რომანი', author: 'წიგნების რუბრიკა' } }
    ],
    blog: [
      { date: '2026-06-01', en: { title: 'Notes from a first week on the news desk', author: 'Student blog' }, ge: { title: 'ჩანაწერები სიახლეების რუბრიკაში გატარებული პირველი კვირიდან', author: 'სტუდენტური ბლოგი' } },
      { date: '2026-05-05', en: { title: 'How we fact-check in an afternoon', author: 'Student blog' }, ge: { title: 'როგორ ვამოწმებთ ფაქტებს ერთ შუადღეში', author: 'სტუდენტური ბლოგი' } }
    ],
    online: [
      { date: '2026-06-02', en: { title: 'Read the latest online edition', author: 'Online' }, ge: { title: 'წაიკითხე უახლესი ონლაინ ნომერი', author: 'ონლაინ' } }
    ]
  };

  // students / team
  var team = [
    { img: 'assets/photos/woman-teal.png',  en: { name: 'Nino Beridze', role: 'Editor-in-chief' }, ge: { name: 'ნინო ბერიძე', role: 'მთავარი რედაქტორი' } },
    { img: 'assets/photos/man-navy.png',     en: { name: 'Luka Tsiklauri', role: 'News editor' }, ge: { name: 'ლუკა წიკლაური', role: 'სიახლეების რედაქტორი' } },
    { img: 'assets/photos/woman-green.png',  en: { name: 'Mariam Gelashvili', role: 'Culture & reviews' }, ge: { name: 'მარიამ გელაშვილი', role: 'კულტურა და რეცენზიები' } },
    { img: 'assets/photos/man-check.png',    en: { name: 'Saba Kapanadze', role: 'Photo & video' }, ge: { name: 'საბა კაპანაძე', role: 'ფოტო და ვიდეო' } },
    { img: 'assets/photos/model.png',        en: { name: 'Ana Kvaratskhelia', role: 'Radio producer' }, ge: { name: 'ანა კვარაცხელია', role: 'რადიოს პროდიუსერი' } },
    { img: 'assets/photos/group.png',        en: { name: 'Giorgi Lomidze', role: 'Multimedia' }, ge: { name: 'გიორგი ლომიძე', role: 'მულტიმედია' } },
    { img: 'assets/photos/woman-teal.png',   en: { name: 'Elene Kapanadze', role: 'Social & online' }, ge: { name: 'ელენე კაპანაძე', role: 'სოციალური და ონლაინ' } },
    { img: 'assets/photos/man-navy.png',     en: { name: 'Davit Beridze', role: 'Print & layout' }, ge: { name: 'დავით ბერიძე', role: 'ბეჭდვა და დაკაბადონება' } }
  ];

  return { categories: categories, formats: formats, stories: stories, radio: radio, theses: theses, columns: columns, team: team };
})();
