/* ============================================================
   IBSU Navigator — content library data
   Three recurring series, tagged by subject/program.
   Each article carries bilingual (en/ge) fields.
   ============================================================ */
window.NV_SERIES = {
  advantage: {
    key: "advantage",
    en: "Program advantage", ge: "პროგრამის უპირატესობა",
    blurbEn: "Why this program is worth choosing at IBSU specifically.",
    blurbGe: "რატომ ღირს ამ პროგრამის არჩევა სწორედ IBSU-ში.",
    accent: "navy",
    icon: '<path d="M8 1.7l1.9 3.9 4.3.6-3.1 3 .8 4.3L8 11.5 4.2 13.5l.8-4.3-3.1-3 4.3-.6z"/>'
  },
  anatomy: {
    key: "anatomy",
    en: "Anatomy of a profession", ge: "პროფესიის ანატომია",
    blurbEn: "The traits, daily reality and mindset the work demands.",
    blurbGe: "თვისებები, ყოველდღიური რეალობა და აზროვნება, რომელსაც საქმე ითხოვს.",
    accent: "amber",
    icon: '<circle cx="8" cy="5.4" r="2.7"/><path d="M2.8 14c0-2.7 2.3-4.4 5.2-4.4s5.2 1.7 5.2 4.4"/>'
  },
  career: {
    key: "career",
    en: "Where you'll get hired", ge: "სად დასაქმდები",
    blurbEn: "The fields, roles and sectors the diploma opens.",
    blurbGe: "სფეროები, პოზიციები და სექტორები, რომელსაც დიპლომი ხსნის.",
    accent: "pink",
    icon: '<rect x="2.3" y="5.6" width="11.4" height="7.6" rx="1.2"/><path d="M5.8 5.6V4.4A1.4 1.4 0 0 1 7.2 3h1.6a1.4 1.4 0 0 1 1.4 1.4v1.2M2.5 8.8h11"/>'
  }
};

/* subject -> Georgian label + school */
window.NV_SUBJECTS = {
  "Psychology":            { ge: "ფსიქოლოგია",                  school: "eduhum" },
  "Public Relations":      { ge: "საზოგადოებასთან ურთიერთობა",  school: "eduhum" },
  "International Relations":{ ge: "საერთაშორისო ურთიერთობები",   school: "eduhum" },
  "Journalism":            { ge: "ჟურნალისტიკა",                school: "eduhum" },
  "English Philology":     { ge: "ინგლისური ფილოლოგია",         school: "eduhum" },
  "Law":                   { ge: "სამართალმცოდნეობა",           school: "law" },
  "Public Administration": { ge: "საჯარო მმართველობა",          school: "law" },
  "Computer Science":      { ge: "კომპიუტერული მეცნიერება",     school: "computing" },
  "Architecture":          { ge: "არქიტექტურა",                 school: "computing" },
  "Graphic Design":        { ge: "გრაფიკული დიზაინი",           school: "computing" },
  "Management":            { ge: "მენეჯმენტი",                  school: "business" },
  "Marketing":             { ge: "მარკეტინგი",                  school: "business" },
  "Finance":               { ge: "ფინანსები",                   school: "business" },
  "Medical Doctor":        { ge: "დიპლომირებული მედიკოსი",      school: "medicine" }
};

window.NV_SCHOOLS = {
  eduhum:    { en: "Education & Humanities",    ge: "განათლება და ჰუმანიტარია" },
  law:       { en: "Law & Governance",          ge: "სამართალი და მმართველობა" },
  computing: { en: "Computing & Architecture",  ge: "კომპიუტინგი და არქიტექტურა" },
  business:  { en: "School of Business",         ge: "ბიზნესის სკოლა" },
  medicine:  { en: "School of Medicine",         ge: "მედიცინის სკოლა" }
};

/* helper to keep article bodies terse */
function P(en, ge){ return { t: "p", en: en, ge: ge }; }
function H(en, ge){ return { t: "h", en: en, ge: ge }; }
function L(en, ge){ return { t: "li", en: en, ge: ge }; }

window.NV_ARTICLES = [
  /* ---------- PSYCHOLOGY ---------- */
  {
    id: "psy-adv", subject: "Psychology", series: "advantage",
    titleEn: "The IBSU advantage — Psychology",
    titleGe: "IBSU-ს უპირატესობა — ფსიქოლოგია",
    excerptEn: "Skills a robot can't replace, a programme built around real practice, and the human edge that matters most in an age of AI.",
    excerptGe: "უნარები, რომლებსაც AI ვერ ჩაანაცვლებს, რეალურ პრაქტიკაზე აგებული პროგრამა და ადამიანური უპირატესობა.",
    body: [
      P("Why choose IBSU's Psychology programme? Because it teaches what a machine never will. In an era of automation, emotional intelligence and the human connection are the skills that hold their value.",
        "რატომ უნდა აირჩიო IBSU-ს ფსიქოლოგიის პროგრამა? იმიტომ, რომ ის ასწავლის იმას, რასაც მანქანა ვერასდროს შეძლებს. ავტომატიზაციის ეპოქაში ემოციური ინტელექტი და ადამიანური კავშირი ის უნარებია, რომელიც ფასს ინარჩუნებს."),
      H("What sets the programme apart", "რა განასხვავებს პროგრამას"),
      L("Practice from year one — supervised case work, not only theory.", "პრაქტიკა პირველივე კურსიდან — ზედამხედველობით ნამუშევარი, არა მხოლოდ თეორია."),
      L("Faculty who are practising psychologists and researchers.", "ლექტორები, რომლებიც მოქმედი ფსიქოლოგები და მკვლევრები არიან."),
      L("A bridge into the labour market through internships and partner clinics.", "ხიდი შრომის ბაზრამდე სტაჟირებებითა და პარტნიორი კლინიკებით."),
      P("You leave with a way of thinking — how to understand a person without judging them — that no other discipline trains as deliberately.",
        "შენ ტოვებ პროგრამას აზროვნების წესით — როგორ გაიგო ადამიანი განკითხვის გარეშე — რასაც სხვა დისციპლინა ასე მიზანმიმართულად არ ავარჯიშებს.")
    ]
  },
  {
    id: "psy-ana", subject: "Psychology", series: "anatomy",
    titleEn: "Anatomy of a profession — Psychologist",
    titleGe: "პროფესიის ანატომია — ფსიქოლოგი",
    excerptEn: "Empathy without judgement, patience, and a steady boundary between you and the work. The character the role really asks for.",
    excerptGe: "ემპათია განკითხვის გარეშე, მოთმინება და მკაფიო საზღვარი შენსა და საქმეს შორის. ხასიათი, რომელსაც როლი ნამდვილად ითხოვს.",
    body: [
      H("Character and traits", "ხასიათი და თვისებები"),
      L("Empathy and acceptance — you can understand a person without judging them. Your office is a place where any emotion is allowed.", "ემპათია და მიმღებლობა — შეგიძლია ადამიანის გაგება განკითხვის გარეშე. შენი კაბინეტი ადგილია, სადაც ნებისმიერი ემოცია დაშვებულია."),
      L("Patience — change is slow, and you learn to sit with that.", "მოთმინება — ცვლილება ნელია და სწავლობ, რომ ამას გაუძლო."),
      L("Boundaries — you carry people's stories without carrying them home.", "საზღვრები — ატარებ ადამიანების ისტორიებს, მაგრამ სახლში არ მიგაქვს."),
      P("It is demanding work. But for the right person it is among the most meaningful — you are present at the moments that change a life's direction.",
        "ეს მძიმე საქმეა. მაგრამ შესაფერისი ადამიანისთვის ერთ-ერთი ყველაზე მნიშვნელოვანი — შენ ესწრები მომენტებს, რომლებიც ცხოვრების მიმართულებას ცვლის.")
    ]
  },
  {
    id: "psy-car", subject: "Psychology", series: "career",
    titleEn: "Where you'll get hired — Psychology",
    titleGe: "სად დასაქმდები — ფსიქოლოგია",
    excerptEn: "From clinics and schools to corporate HR, NGOs, research and online practice — the diploma travels widely.",
    excerptGe: "კლინიკებიდან და სკოლებიდან კორპორაციულ HR-მდე, NGO-ებამდე, კვლევამდე და ონლაინ პრაქტიკამდე — დიპლომი შორს მიდის.",
    body: [
      H("Where this diploma can take you", "სად მიგიყვანს ეს დიპლომი"),
      L("Clinical and medical settings", "კლინიკური და სამედიცინო სფერო"),
      L("Education — schools, counselling, special needs", "განათლება — სკოლები, კონსულტირება, სპეციალური საჭიროებები"),
      L("The corporate sector — HR, people & culture", "კორპორაციული სექტორი — HR, ხალხი და კულტურა"),
      L("International organisations and NGOs", "საერთაშორისო ორგანიზაციები და NGO-ები"),
      L("Research and academia", "კვლევა და აკადემია"),
      L("Private and online psychological practice", "კერძო და ონლაინ ფსიქოლოგიური პრაქტიკა")
    ]
  },

  /* ---------- PUBLIC RELATIONS ---------- */
  {
    id: "pr-adv", subject: "Public Relations", series: "advantage",
    titleEn: "The IBSU advantage — Public Relations",
    titleGe: "IBSU-ს უპირატესობა — საზოგადოებასთან ურთიერთობა",
    excerptEn: "Start your career earlier with an intensive 180-credit, three-year degree built around live campaigns.",
    excerptGe: "დაიწყე კარიერა ადრე — ინტენსიური 180-კრედიტიანი, სამწლიანი ხარისხი, აგებული ცოცხალ კამპანიებზე.",
    body: [
      P("Finish in three years through an intensive 180-credit programme, and step into the industry while your peers are still studying.",
        "დაასრულე სამ წელში ინტენსიური 180-კრედიტიანი პროგრამით და შედი ინდუსტრიაში, სანამ შენი თანატოლები ჯერ კიდევ სწავლობენ."),
      H("Why it works", "რატომ მუშაობს"),
      L("Project-based learning — you build real campaigns, not hypothetical ones.", "პროექტზე დაფუძნებული სწავლა — აშენებ რეალურ კამპანიებს, არა ჰიპოთეტურს."),
      L("A media-literate curriculum tuned to social platforms and the press.", "მედია-წიგნიერი სასწავლო გეგმა, მორგებული სოციალურ პლატფორმებსა და პრესაზე."),
      L("A portfolio you can show an employer on day one.", "პორტფოლიო, რომელსაც დამსაქმებელს პირველივე დღეს აჩვენებ.")
    ]
  },
  {
    id: "pr-ana", subject: "Public Relations", series: "anatomy",
    titleEn: "Anatomy of a profession — PR specialist",
    titleGe: "პროფესიის ანატომია — პიარ სპეციალისტი",
    excerptEn: "Emotional intelligence, resilience under pressure, and a feel for the public mood. What the role really takes.",
    excerptGe: "ემოციური ინტელექტი, სტრესგამძლეობა და საზოგადოებრივი განწყობის შეგრძნება. რას ითხოვს როლი.",
    body: [
      H("Character and traits", "ხასიათი და თვისებები"),
      L("Emotional intelligence — you sense public moods. What are people thinking? What worries them? How should we speak to them?", "ემოციური ინტელექტი — გრძნობ საზოგადოებრივ განწყობებს. რას ფიქრობს ხალხი? რა აწუხებთ? როგორ ვესაუბროთ მათ?"),
      L("Resilience — a calm head when a story breaks at midnight.", "სტრესგამძლეობა — მშვიდი თავი, როცა ამბავი შუაღამისას ვრცელდება."),
      L("Storytelling — you turn a message into something people remember.", "თხრობა — გადააქცევ გზავნილს იმად, რასაც ხალხი იმახსოვრებს."),
      P("PR rewards people who are curious about other people and quick to read a room.",
        "პიარი აჯილდოებს მათ, ვისაც სხვა ადამიანები აინტერესებს და სწრაფად კითხულობს გარემოს.")
    ]
  },
  {
    id: "pr-car", subject: "Public Relations", series: "career",
    titleEn: "Where you'll get hired — Public Relations",
    titleGe: "სად დასაქმდები — საზოგადოებასთან ურთიერთობა",
    excerptEn: "Corporate communications, media and platforms, events, NGOs, advertising, marketing and social media.",
    excerptGe: "კორპორაციული კომუნიკაცია, მედია და პლატფორმები, ღონისძიებები, NGO-ები, რეკლამა, მარკეტინგი და სოციალური მედია.",
    body: [
      H("Where this diploma can take you", "სად მიგიყვანს ეს დიპლომი"),
      L("The corporate sector — communications and brand", "კორპორაციული სექტორი — კომუნიკაცია და ბრენდი"),
      L("Media and internet platforms", "მედია და ინტერნეტ პლატფორმები"),
      L("International organisations and NGOs", "საერთაშორისო ორგანიზაციები და NGO-ები"),
      L("Event and campaign management", "ღონისძიებებისა და კამპანიების ორგანიზება"),
      L("Advertising, marketing and social media", "რეკლამა, მარკეტინგი და სოციალური მედია")
    ]
  },

  /* ---------- COMPUTER SCIENCE ---------- */
  {
    id: "cs-adv", subject: "Computer Science", series: "advantage",
    titleEn: "The IBSU advantage — Computer Science",
    titleGe: "IBSU-ს უპირატესობა — კომპიუტერული მეცნიერება",
    excerptEn: "An English-taught, industry-aligned curriculum, real projects, and a direct line into Georgia's tech sector.",
    excerptGe: "ინგლისურენოვანი, ინდუსტრიაზე მორგებული გეგმა, რეალური პროექტები და პირდაპირი გზა ტექ სექტორში.",
    body: [
      P("Computer Science at IBSU is taught with one eye on the classroom and one on the job market — the stack you learn is the stack employers hire for.",
        "კომპიუტერული მეცნიერება IBSU-ში ისწავლება ერთი თვალით აუდიტორიაზე, მეორეთი — შრომის ბაზარზე — სტეკი, რომელსაც სწავლობ, ის სტეკია, რომელზეც დამსაქმებლები ქირაობენ."),
      H("What sets it apart", "რა განასხვავებს"),
      L("Project- and lab-based courses from the first year.", "პროექტსა და ლაბორატორიაზე დაფუძნებული კურსები პირველი წლიდან."),
      L("English-language instruction — work-ready for global teams.", "ინგლისურენოვანი სწავლება — მზაობა გლობალური გუნდებისთვის."),
      L("Links to the local tech industry through internships.", "კავშირები ადგილობრივ ტექ ინდუსტრიასთან სტაჟირებებით.")
    ]
  },
  {
    id: "cs-ana", subject: "Computer Science", series: "anatomy",
    titleEn: "Anatomy of a profession — Software engineer",
    titleGe: "პროფესიის ანატომია — პროგრამული ინჟინერი",
    excerptEn: "Logical patience, a habit of breaking big problems into small ones, and comfort with never being finished learning.",
    excerptGe: "ლოგიკური მოთმინება, დიდი ამოცანების პატარებად დაშლის ჩვევა და სწავლის გაუთავებლობასთან შეგუება.",
    body: [
      H("Character and traits", "ხასიათი და თვისებები"),
      L("Patience with problems — you enjoy the puzzle, not just the answer.", "მოთმინება ამოცანებთან — გამოცანა გსიამოვნებს, არა მხოლოდ პასუხი."),
      L("Decomposition — you break a big system into parts you can reason about.", "დაშლა — დიდ სისტემას ყოფ ნაწილებად, რომლებზეც აზროვნება შეგიძლია."),
      L("Lifelong learning — the tools change; the curiosity stays.", "მუდმივი სწავლა — ხელსაწყოები იცვლება; ცნობისმოყვარეობა რჩება."),
      P("The best engineers are not the fastest typists — they are the clearest thinkers.",
        "საუკეთესო ინჟინრები არ არიან ყველაზე სწრაფი მბეჭდავები — ისინი ყველაზე ნათლად მოაზროვნეები არიან.")
    ]
  },
  {
    id: "cs-car", subject: "Computer Science", series: "career",
    titleEn: "Where you'll get hired — Computer Science",
    titleGe: "სად დასაქმდები — კომპიუტერული მეცნიერება",
    excerptEn: "Software houses, fintech and banking, startups, data and AI, and remote work for teams anywhere.",
    excerptGe: "პროგრამული კომპანიები, ფინტექი და ბანკები, სტარტაპები, მონაცემები და AI, დისტანციური სამუშაო.",
    body: [
      H("Where this diploma can take you", "სად მიგიყვანს ეს დიპლომი"),
      L("Software development companies", "პროგრამული უზრუნველყოფის კომპანიები"),
      L("Fintech and banking", "ფინტექი და საბანკო სექტორი"),
      L("Startups and product teams", "სტარტაპები და პროდუქტ-გუნდები"),
      L("Data, machine learning and AI", "მონაცემები, მანქანური სწავლება და AI"),
      L("Remote work for international teams", "დისტანციური სამუშაო საერთაშორისო გუნდებისთვის")
    ]
  },

  /* ---------- ARCHITECTURE ---------- */
  {
    id: "arch-adv", subject: "Architecture", series: "advantage",
    titleEn: "The IBSU advantage — Architecture",
    titleGe: "IBSU-ს უპირატესობა — არქიტექტურა",
    excerptEn: "Studio culture, small cohorts, and tutors who treat every project as a real brief, not an exercise.",
    excerptGe: "სტუდიური კულტურა, მცირე ჯგუფები და ტუტორები, რომლებიც ყველა პროექტს რეალურ დავალებად აღიქვამენ.",
    body: [
      P("Architecture is learned at the drawing board and in the model shop. IBSU keeps cohorts small so the studio stays a conversation, not a lecture.",
        "არქიტექტურა ნახაზის დაფასთან და მაკეტის სახელოსნოში ისწავლება. IBSU ჯგუფებს მცირედ ინარჩუნებს, რომ სტუდია საუბარი დარჩეს, არა ლექცია."),
      H("What sets it apart", "რა განასხვავებს"),
      L("Studio-based teaching with close tutor feedback.", "სტუდიაზე დაფუძნებული სწავლება ტუტორის ახლო უკუკავშირით."),
      L("Briefs grounded in the real city and its sites.", "დავალებები, რომლებიც რეალურ ქალაქსა და მის ადგილებს ეფუძნება."),
      L("A portfolio that opens doors to practice and to master's study abroad.", "პორტფოლიო, რომელიც ხსნის კარს პრაქტიკისა და საზღვარგარეთ მაგისტრატურისკენ.")
    ]
  },
  {
    id: "arch-car", subject: "Architecture", series: "career",
    titleEn: "Where you'll get hired — Architecture",
    titleGe: "სად დასაქმდები — არქიტექტურა",
    excerptEn: "Architecture and design studios, urban planning, interiors, visualisation, and your own practice.",
    excerptGe: "არქიტექტურული და დიზაინ სტუდიები, ურბანული დაგეგმარება, ინტერიერი, ვიზუალიზაცია და საკუთარი პრაქტიკა.",
    body: [
      H("Where this diploma can take you", "სად მიგიყვანს ეს დიპლომი"),
      L("Architecture and design studios", "არქიტექტურული და დიზაინ სტუდიები"),
      L("Urban planning and the public sector", "ურბანული დაგეგმარება და საჯარო სექტორი"),
      L("Interior and exhibition design", "ინტერიერისა და საგამოფენო დიზაინი"),
      L("Architectural visualisation and BIM", "არქიტექტურული ვიზუალიზაცია და BIM"),
      L("Independent practice", "დამოუკიდებელი პრაქტიკა")
    ]
  },

  /* ---------- LAW ---------- */
  {
    id: "law-adv", subject: "Law", series: "advantage",
    titleEn: "The IBSU advantage — Law",
    titleGe: "IBSU-ს უპირატესობა — სამართალმცოდნეობა",
    excerptEn: "Moot courts, legal-clinic practice, and faculty who argue real cases — law learned by doing, not only reading.",
    excerptGe: "სასამართლო სიმულაციები, იურიდიული კლინიკა და მოქმედი იურისტი ლექტორები — სამართალი პრაქტიკით.",
    body: [
      P("Law at IBSU is taught through argument. Moot courts and a working legal clinic turn statutes into the live skill of making a case.",
        "სამართალი IBSU-ში არგუმენტით ისწავლება. სასამართლო სიმულაციები და მოქმედი იურიდიული კლინიკა კანონებს ცოცხალ უნარად აქცევს."),
      H("What sets it apart", "რა განასხვავებს"),
      L("Moot court competitions and advocacy training.", "სასამართლო სიმულაციები და ადვოკატირების ვარჯიში."),
      L("A legal clinic where students advise real clients under supervision.", "იურიდიული კლინიკა, სადაც სტუდენტები რეალურ კლიენტებს ურჩევენ ზედამხედველობით."),
      L("Faculty who practise — judges, advocates and counsel.", "მოქმედი ლექტორები — მოსამართლეები, ადვოკატები და იურისტები.")
    ]
  },
  {
    id: "law-ana", subject: "Law", series: "anatomy",
    titleEn: "Anatomy of a profession — Lawyer",
    titleGe: "პროფესიის ანატომია — იურისტი",
    excerptEn: "Precision with words, a stomach for detail, and the nerve to argue a position you can defend.",
    excerptGe: "სიზუსტე სიტყვებში, დეტალის ატანის უნარი და სიმამაცე, დაიცვა პოზიცია, რომელსაც ამართლებ.",
    body: [
      H("Character and traits", "ხასიათი და თვისებები"),
      L("Precision — one word can decide a clause, a contract, a case.", "სიზუსტე — ერთ სიტყვას შეუძლია გადაწყვიტოს მუხლი, კონტრაქტი, საქმე."),
      L("Stamina for detail — you read what others skim.", "გამძლეობა დეტალთან — კითხულობ იმას, რასაც სხვები ათვალიერებენ."),
      L("Composure — you argue hard without taking it personally.", "სიმშვიდე — მკაცრად კამათობ, ოღონდ პირადად არ აღიქვამ."),
      P("Good lawyers are made by judgement as much as by knowledge — knowing which argument to make, and when.",
        "კარგ იურისტს ისევე ქმნის გონივრული მსჯელობა, როგორც ცოდნა — იცი, რომელი არგუმენტი გამოიყენო და როდის.")
    ]
  },
  {
    id: "law-car", subject: "Law", series: "career",
    titleEn: "Where you'll get hired — Law",
    titleGe: "სად დასაქმდები — სამართალმცოდნეობა",
    excerptEn: "Law firms, the courts and prosecution, in-house counsel, public service and international bodies.",
    excerptGe: "იურიდიული ფირმები, სასამართლო და პროკურატურა, კომპანიის იურისტი, საჯარო სამსახური და საერთაშორისო ორგანოები.",
    body: [
      H("Where this diploma can take you", "სად მიგიყვანს ეს დიპლომი"),
      L("Law firms and private practice", "იურიდიული ფირმები და კერძო პრაქტიკა"),
      L("Courts, prosecution and the judiciary", "სასამართლო, პროკურატურა და მართლმსაჯულება"),
      L("In-house legal counsel", "კომპანიის შიდა იურისტი"),
      L("Public administration and government", "საჯარო მმართველობა და მთავრობა"),
      L("International and human-rights organisations", "საერთაშორისო და ადამიანის უფლებების ორგანიზაციები")
    ]
  },

  /* ---------- MANAGEMENT ---------- */
  {
    id: "mgmt-adv", subject: "Management", series: "advantage",
    titleEn: "The IBSU advantage — Management",
    titleGe: "IBSU-ს უპირატესობა — მენეჯმენტი",
    excerptEn: "Case method, a business-club network, and bilingual instruction that opens both local and international jobs.",
    excerptGe: "ქეის-მეთოდი, ბიზნეს-კლუბის ქსელი და ორენოვანი სწავლება, რომელიც ხსნის ადგილობრივ და საერთაშორისო სამსახურს.",
    body: [
      P("Management at IBSU is taught the way decisions are actually made — through cases, teamwork and real budgets, in Georgian and in English.",
        "მენეჯმენტი IBSU-ში ისე ისწავლება, როგორც გადაწყვეტილებები მიიღება — ქეისებით, გუნდური მუშაობითა და რეალური ბიუჯეტებით, ქართულად და ინგლისურად."),
      H("What sets it apart", "რა განასხვავებს"),
      L("The case method — you decide, then defend the decision.", "ქეის-მეთოდი — წყვეტ და შემდეგ იცავ გადაწყვეტილებას."),
      L("Bilingual tracks for local and global careers.", "ორენოვანი მიმართულებები ადგილობრივი და გლობალური კარიერისთვის."),
      L("A student business club and employer links.", "სტუდენტური ბიზნეს-კლუბი და დამსაქმებლებთან კავშირები.")
    ]
  },
  {
    id: "mgmt-ana", subject: "Management", series: "anatomy",
    titleEn: "Anatomy of a profession — Manager",
    titleGe: "პროფესიის ანატომია — მენეჯერი",
    excerptEn: "Decisiveness under uncertainty, the patience to develop people, and ownership of outcomes you don't fully control.",
    excerptGe: "გადაწყვეტილების მიღება გაურკვევლობაში, ხალხის განვითარების მოთმინება და პასუხისმგებლობა შედეგებზე.",
    body: [
      H("Character and traits", "ხასიათი და თვისებები"),
      L("Decisiveness — you act on good-enough information.", "გადაწყვეტილებიანობა — მოქმედებ საკმარის ინფორმაციაზე."),
      L("People sense — you get the best from a team by knowing it.", "ხალხის გრძნობა — გუნდისგან საუკეთესოს იღებ მისი ცოდნით."),
      L("Ownership — you answer for results, even shared ones.", "პასუხისმგებლობა — პასუხს აგებ შედეგებზე, თუნდაც საერთოზე."),
      P("Management is less about authority and more about making other people effective.",
        "მენეჯმენტი ნაკლებად ეხება ხელისუფლებას და მეტად — სხვების ეფექტიანობას.")
    ]
  },

  /* ---------- MARKETING ---------- */
  {
    id: "mkt-ana", subject: "Marketing", series: "anatomy",
    titleEn: "Anatomy of a profession — Marketer",
    titleGe: "პროფესიის ანატომია — მარკეტოლოგი",
    excerptEn: "Curiosity about why people choose, comfort with data, and a creative streak that survives a spreadsheet.",
    excerptGe: "ცნობისმოყვარეობა, რატომ ირჩევს ხალხი, მონაცემებთან კომფორტი და კრეატიულობა, რომელიც ცხრილს გადაურჩება.",
    body: [
      H("Character and traits", "ხასიათი და თვისებები"),
      L("Curiosity — you want to know why a customer chose, not just that they did.", "ცნობისმოყვარეობა — გინდა იცოდე, რატომ აირჩია მომხმარებელმა, არა მხოლოდ რომ აირჩია."),
      L("Numeracy — you read a funnel and a budget without flinching.", "რიცხვებთან მეგობრობა — კითხულობ ფანელსა და ბიუჯეტს შეუფერხებლად."),
      L("Creativity — the idea still has to land.", "კრეატიულობა — იდეამ მაინც უნდა იმუშაოს."),
      P("Modern marketing rewards people who are equally happy in a spreadsheet and a storyboard.",
        "თანამედროვე მარკეტინგი აჯილდოებს მათ, ვისაც ერთნაირად კარგად გრძნობს თავს ცხრილსა და სცენარში.")
    ]
  },
  {
    id: "mkt-car", subject: "Marketing", series: "career",
    titleEn: "Where you'll get hired — Marketing",
    titleGe: "სად დასაქმდები — მარკეტინგი",
    excerptEn: "Brand and product teams, agencies, e-commerce, social and content, and analytics.",
    excerptGe: "ბრენდისა და პროდუქტის გუნდები, სააგენტოები, ელ-კომერცია, სოციალური და კონტენტი, ანალიტიკა.",
    body: [
      H("Where this diploma can take you", "სად მიგიყვანს ეს დიპლომი"),
      L("Brand and product marketing", "ბრენდისა და პროდუქტის მარკეტინგი"),
      L("Advertising and creative agencies", "სარეკლამო და კრეატიული სააგენტოები"),
      L("E-commerce and retail", "ელ-კომერცია და საცალო ვაჭრობა"),
      L("Social media and content", "სოციალური მედია და კონტენტი"),
      L("Marketing analytics", "მარკეტინგული ანალიტიკა")
    ]
  },

  /* ---------- FINANCE ---------- */
  {
    id: "fin-car", subject: "Finance", series: "career",
    titleEn: "Where you'll get hired — Finance",
    titleGe: "სად დასაქმდები — ფინანსები",
    excerptEn: "Banks, audit and advisory, corporate finance, investment, and the public financial sector.",
    excerptGe: "ბანკები, აუდიტი და საკონსულტაციო, კორპორაციული ფინანსები, ინვესტიციები და საჯარო ფინანსები.",
    body: [
      H("Where this diploma can take you", "სად მიგიყვანს ეს დიპლომი"),
      L("Banking and financial services", "საბანკო და ფინანსური მომსახურება"),
      L("Audit and advisory firms", "აუდიტისა და საკონსულტაციო ფირმები"),
      L("Corporate finance and treasury", "კორპორაციული ფინანსები და ხაზინა"),
      L("Investment and asset management", "ინვესტიციები და აქტივების მართვა"),
      L("Public finance and regulation", "საჯარო ფინანსები და რეგულირება")
    ]
  },

  /* ---------- INTERNATIONAL RELATIONS ---------- */
  {
    id: "ir-adv", subject: "International Relations", series: "advantage",
    titleEn: "The IBSU advantage — International Relations",
    titleGe: "IBSU-ს უპირატესობა — საერთაშორისო ურთიერთობები",
    excerptEn: "An English-taught degree, Erasmus+ exchange, and a campus that is genuinely international.",
    excerptGe: "ინგლისურენოვანი ხარისხი, Erasmus+ გაცვლა და ნამდვილად საერთაშორისო კამპუსი.",
    body: [
      P("You study the world in a classroom that already looks like it — students from across the region, taught in English, with exchange built in.",
        "შენ სწავლობ მსოფლიოს აუდიტორიაში, რომელიც უკვე ჰგავს მას — სტუდენტები რეგიონის მასშტაბით, ინგლისურად, ჩაშენებული გაცვლით."),
      H("What sets it apart", "რა განასხვავებს"),
      L("English-language instruction throughout.", "ინგლისურენოვანი სწავლება სრულად."),
      L("Erasmus+ and partner-university exchange.", "Erasmus+ და პარტნიორ უნივერსიტეტებთან გაცვლა."),
      L("Model UN, debate and a diplomacy-minded student life.", "Model UN, დებატები და დიპლომატიაზე ორიენტირებული სტუდენტური ცხოვრება.")
    ]
  },
  {
    id: "ir-car", subject: "International Relations", series: "career",
    titleEn: "Where you'll get hired — International Relations",
    titleGe: "სად დასაქმდები — საერთაშორისო ურთიერთობები",
    excerptEn: "Diplomacy and the civil service, international organisations, NGOs, journalism and global business.",
    excerptGe: "დიპლომატია და საჯარო სამსახური, საერთაშორისო ორგანიზაციები, NGO-ები, ჟურნალისტიკა და გლობალური ბიზნესი.",
    body: [
      H("Where this diploma can take you", "სად მიგიყვანს ეს დიპლომი"),
      L("Diplomacy and the foreign service", "დიპლომატია და საგარეო სამსახური"),
      L("International organisations", "საერთაშორისო ორგანიზაციები"),
      L("NGOs and think tanks", "NGO-ები და კვლევითი ცენტრები"),
      L("Journalism and analysis", "ჟურნალისტიკა და ანალიტიკა"),
      L("Global business and trade", "გლობალური ბიზნესი და ვაჭრობა")
    ]
  },

  /* ---------- JOURNALISM ---------- */
  {
    id: "jour-ana", subject: "Journalism", series: "anatomy",
    titleEn: "Anatomy of a profession — Journalist",
    titleGe: "პროფესიის ანატომია — ჟურნალისტი",
    excerptEn: "Curiosity that won't quit, fairness, and the courage to ask the question in the room.",
    excerptGe: "დაუშრეტელი ცნობისმოყვარეობა, სამართლიანობა და სიმამაცე, დასვა კითხვა.",
    body: [
      H("Character and traits", "ხასიათი და თვისებები"),
      L("Curiosity — you follow the thread others drop.", "ცნობისმოყვარეობა — მისდევ ძაფს, რომელსაც სხვები უშვებენ."),
      L("Fairness — you give the other side its say.", "სამართლიანობა — მეორე მხარესაც აძლევ სიტყვას."),
      L("Courage — you ask the uncomfortable question.", "სიმამაცე — სვამ უხერხულ კითხვას."),
      P("The craft is part writing, part nerve — and entirely about trust with your reader.",
        "ხელობა ნაწილობრივ წერაა, ნაწილობრივ — გამბედაობა, და მთლიანად — ნდობა შენს მკითხველთან.")
    ]
  },
  {
    id: "jour-car", subject: "Journalism", series: "career",
    titleEn: "Where you'll get hired — Journalism",
    titleGe: "სად დასაქმდები — ჟურნალისტიკა",
    excerptEn: "Newsrooms and broadcast, digital media, communications, and documentary and content production.",
    excerptGe: "რედაქციები და მაუწყებლობა, ციფრული მედია, კომუნიკაცია და დოკუმენტური და კონტენტ წარმოება.",
    body: [
      H("Where this diploma can take you", "სად მიგიყვანს ეს დიპლომი"),
      L("Newsrooms, print and broadcast", "რედაქციები, ბეჭდური და მაუწყებლობა"),
      L("Digital and social media", "ციფრული და სოციალური მედია"),
      L("Corporate and institutional communications", "კორპორაციული და ინსტიტუციური კომუნიკაცია"),
      L("Documentary and content production", "დოკუმენტური და კონტენტ წარმოება")
    ]
  },

  /* ---------- GRAPHIC DESIGN ---------- */
  {
    id: "gd-adv", subject: "Graphic Design", series: "advantage",
    titleEn: "The IBSU advantage — Graphic Design",
    titleGe: "IBSU-ს უპირატესობა — გრაფიკული დიზაინი",
    excerptEn: "A studio that builds a real portfolio, industry-standard tools, and critique that makes you better fast.",
    excerptGe: "სტუდია, რომელიც რეალურ პორტფოლიოს აშენებს, ინდუსტრიის სტანდარტული ხელსაწყოები და კრიტიკა.",
    body: [
      P("Design is judged by the work, so the programme is built around making it — briefs, critique and a portfolio you can take to an employer.",
        "დიზაინი ნამუშევრით ფასდება, ამიტომ პროგრამა მის შექმნაზეა აგებული — დავალებები, კრიტიკა და პორტფოლიო."),
      H("What sets it apart", "რა განასხვავებს"),
      L("Brief-driven studio projects every term.", "დავალებაზე დაფუძნებული სტუდიური პროექტები ყოველ სემესტრში."),
      L("Industry-standard tools and workflows.", "ინდუსტრიის სტანდარტული ხელსაწყოები და სამუშაო პროცესები."),
      L("Regular critique that sharpens your eye.", "რეგულარული კრიტიკა, რომელიც თვალს გიმახვილებს.")
    ]
  },
  {
    id: "gd-car", subject: "Graphic Design", series: "career",
    titleEn: "Where you'll get hired — Graphic Design",
    titleGe: "სად დასაქმდები — გრაფიკული დიზაინი",
    excerptEn: "Studios and agencies, in-house brand teams, product and UI design, and freelance practice.",
    excerptGe: "სტუდიები და სააგენტოები, შიდა ბრენდ-გუნდები, პროდუქტისა და UI დიზაინი და ფრილანსი.",
    body: [
      H("Where this diploma can take you", "სად მიგიყვანს ეს დიპლომი"),
      L("Design studios and agencies", "დიზაინ სტუდიები და სააგენტოები"),
      L("In-house brand and marketing teams", "შიდა ბრენდისა და მარკეტინგის გუნდები"),
      L("Product, UI and UX design", "პროდუქტის, UI და UX დიზაინი"),
      L("Freelance and independent practice", "ფრილანსი და დამოუკიდებელი პრაქტიკა")
    ]
  },

  /* ---------- MEDICINE ---------- */
  {
    id: "md-adv", subject: "Medical Doctor", series: "advantage",
    titleEn: "The IBSU advantage — Medical Doctor (MD)",
    titleGe: "IBSU-ს უპირატესობა — დიპლომირებული მედიკოსი",
    excerptEn: "An English-taught MD, early clinical contact, and a diploma recognised for international practice.",
    excerptGe: "ინგლისურენოვანი MD, ადრეული კლინიკური კონტაქტი და საერთაშორისოდ აღიარებული დიპლომი.",
    body: [
      P("The English-taught MD pairs a rigorous medical curriculum with clinical exposure early enough to matter — and a qualification built for international practice.",
        "ინგლისურენოვანი MD აერთიანებს მკაცრ სამედიცინო გეგმას ადრეულ კლინიკურ გამოცდილებასთან — და კვალიფიკაციას, რომელიც საერთაშორისო პრაქტიკისთვისაა აგებული."),
      H("What sets it apart", "რა განასხვავებს"),
      L("English-language instruction across the programme.", "ინგლისურენოვანი სწავლება მთელ პროგრამაში."),
      L("Early and structured clinical contact.", "ადრეული და სტრუქტურირებული კლინიკური კონტაქტი."),
      L("A path toward licensing and practice abroad.", "გზა ლიცენზირებისა და საზღვარგარეთ პრაქტიკისკენ.")
    ]
  },
  {
    id: "md-ana", subject: "Medical Doctor", series: "anatomy",
    titleEn: "Anatomy of a profession — Doctor",
    titleGe: "პროფესიის ანატომია — ექიმი",
    excerptEn: "Endurance, a calm hand, and the kind of empathy that holds up across a long, demanding career.",
    excerptGe: "გამძლეობა, მშვიდი ხელი და ემპათია, რომელიც გრძელ, მძიმე კარიერას უძლებს.",
    body: [
      H("Character and traits", "ხასიათი და თვისებები"),
      L("Endurance — long hours, high stakes, sustained focus.", "გამძლეობა — გრძელი საათები, მაღალი ფსონები, მუდმივი ფოკუსი."),
      L("Composure — a steady hand when it counts most.", "სიმშვიდე — მყარი ხელი, როცა ეს ყველაზე მნიშვნელოვანია."),
      L("Empathy that lasts — care that doesn't burn out by year five.", "ემპათია, რომელიც რჩება — ზრუნვა, რომელიც მეხუთე წელს არ იწვის."),
      P("Medicine asks for the whole person — the science and the bedside manner, together.",
        "მედიცინა მთელ ადამიანს ითხოვს — მეცნიერებას და პაციენტთან ურთიერთობას ერთად.")
    ]
  }
];
