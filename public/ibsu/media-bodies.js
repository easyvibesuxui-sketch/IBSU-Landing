/* ============================================================
   IBSU MEDIA CENTRE — per-article bodies (bilingual EN / GE)
   Attaches a `body` block-array to each story in window.MEDIA so
   the single-article page renders real, story-specific copy
   instead of a shared template.
   Block types: { t:'p' } paragraph · { t:'h' } subhead
                { t:'q' } pullquote   · { t:'fig', src } figure
   Each block carries en / ge text. Loaded after media-data.js
   and before media-feed.js on Media-Post.html.
   ============================================================ */
(function () {
  if (!window.MEDIA || !window.MEDIA.stories) return;

  var B = {
    'air-pollution': [
      { t: 'p', en: 'On most winter mornings the sensor on the roof of the journalism building reads numbers that the people walking below never see. Our multimedia team spent three weeks learning to read them — and learning how little separates a normal commute from a quietly unhealthy one.', ge: 'ზამთრის უმეტეს დილას ჟურნალისტიკის კორპუსის სახურავზე დამონტაჟებული სენსორი ისეთ ციფრებს აჩვენებს, რომელსაც ქვემოთ მოსიარულე ხალხი ვერასდროს ხედავს. ჩვენმა მულტიმედია გუნდმა სამი კვირა დახარჯა იმის სასწავლად, როგორ უნდა წაიკითხო ეს ციფრები — და იმის გასაგებად, რა ცოტა აშორებს ჩვეულებრივ მგზავრობას ჩუმად მავნე მგზავრობისგან.' },
      { t: 'p', en: 'Air pollution is invisible by design. The particles that matter most — the ones small enough to pass from the lung into the blood — are far thinner than a human hair. We filmed the city through a macro lens and through the data dashboards at the same time, so the two pictures could be put side by side.', ge: 'ჰაერის დაბინძურება თავისი ბუნებით უხილავია. ყველაზე მნიშვნელოვანი ნაწილაკები — ის, რომლებიც საკმარისად პატარაა ფილტვიდან სისხლში გადასასვლელად — ადამიანის თმაზე ბევრად წვრილია. ქალაქი ერთდროულად გადავიღეთ მაკრო ობიექტივითა და მონაცემთა დაფებით, რომ ორი სურათი ერთმანეთის გვერდით დაგვედო.' },
      { t: 'q', en: '“The number means nothing until you stand at the crossing and watch it climb while the bus idles.”', ge: '„ეს ციფრი არაფერს ნიშნავს, სანამ გადასასვლელთან არ დადგები და არ უყურებ, როგორ იზრდება ის, სანამ ავტობუსი უქმად დგას.“' },
      { t: 'p', en: 'What surprised us was not the bad days but how much ordinary choices move the line: a tram instead of a car, a route one street over, a window opened at the right hour. The full film, with the raw sensor footage, is published on the Multimedia desk.', ge: 'ყველაზე მეტად გვაოცებდა არა ცუდი დღეები, არამედ ის, რამდენად ცვლის ხაზს ჩვეულებრივი არჩევანი: ტრამვაი მანქანის ნაცვლად, ერთი ქუჩით გვერდით გავლა, ფანჯრის გაღება სწორ საათში. სრული ფილმი, სენსორის დაუმუშავებელ კადრებთან ერთად, გამოქვეყნებულია მულტიმედიის რუბრიკაში.' }
    ],

    'colourful-walls': [
      { t: 'p', en: 'There is a back street in Saburtalo where, until last spring, every wall was the same shade of damp concrete. Today one of them carries a four-metre heron. We went looking for the people who put it there.', ge: 'საბურთალოზე არის უკანა ქუჩა, სადაც გასულ გაზაფხულამდე ყველა კედელი ერთი და იმავე ფერის სველი ბეტონი იყო. დღეს ერთ-ერთ მათგანზე ოთხმეტრიანი ყანჩა ზის. წავედით იმ ხალხის მოსაძებნად, ვინც ის იქ დახატა.' },
      { t: 'p', en: 'Most of the murals are unsigned. The students behind them work fast, often before sunrise, and rarely tell the building owners in advance. What they share is a frustration with how grey the city reads in February and a conviction that a wall is public property in every sense that matters.', ge: 'მურალების უმეტესობა უხელმოწეროა. მათ უკან მდგარი სტუდენტები სწრაფად მუშაობენ, ხშირად გათენებამდე, და შენობის მფლობელებს იშვიათად აფრთხილებენ წინასწარ. მათ აერთიანებთ იმედგაცრუება იმით, რა ნაცრისფერია ქალაქი თებერვალში, და რწმენა, რომ კედელი საზოგადო საკუთრებაა ყველა მნიშვნელოვანი გაგებით.' },
      { t: 'q', en: '“We are not vandals. A vandal leaves a wall worse. We leave it so people stop and look up.”', ge: '„ჩვენ ვანდალები არ ვართ. ვანდალი კედელს უარესს ტოვებს. ჩვენ ისე ვტოვებთ, რომ ხალხი გაჩერდეს და ზევით აიხედოს.“' },
      { t: 'p', en: 'Not everyone welcomes the colour. We spoke to a shop owner who painted over one mural twice, and to a resident who now waters the planters beneath another. The photo-and-video walk follows both sides of the same street.', ge: 'ფერს ყველა არ ესალმება. ვესაუბრეთ მაღაზიის მფლობელს, რომელმაც ერთი მურალი ორჯერ გადააფერადა, და მცხოვრებს, რომელიც ახლა მის ქვემოთ ვაზებს რწყავს. ფოტო და ვიდეო მოგზაურობა ერთი და იმავე ქუჩის ორივე მხარეს მიჰყვება.' }
    ],

    'fianella': [
      { t: 'p', en: 'Fianella started with a single bolt of off-white linen and a sewing machine borrowed from a grandmother. A year later it is a fourteen-piece collection that has walked one small show and sold out of its first run.', ge: '„ფიანელა“ ერთი თოფი მოყავისფრო-თეთრი სელითა და ბებიისგან ნათხოვარი საკერავი მანქანით დაიწყო. ერთ წელიწადში ის თოთხმეტნაწილიანი კოლექციაა, რომელმაც ერთ მცირე ჩვენებაზე გაიარა და პირველი პარტია სრულად გაყიდა.' },
      { t: 'p', en: 'The designer, a third-year student, builds every piece from the same cloth on purpose. The discipline, she says, is the point: when the fabric never changes, the only way to make a new garment interesting is the cut.', ge: 'დიზაინერი, მესამე კურსის სტუდენტი, ყველა ნივთს განზრახ ერთი და იმავე ქსოვილისგან ქმნის. დისციპლინა, მისი თქმით, სწორედ ეს არის: როცა ქსოვილი არასოდეს იცვლება, ახალი ტანსაცმლის საინტერესოდ გასაკეთებლად ერთადერთი გზა ჭრაა.' },
      { t: 'q', en: '“One fabric is not a limit. It is the only way I learn what I can actually do.”', ge: '„ერთი ქსოვილი შეზღუდვა არ არის. ეს ერთადერთი გზაა, ვისწავლო, რის გაკეთება მართლა შემიძლია.“' },
      { t: 'p', en: 'Our portrait follows a single garment from a flat pattern on the studio floor to the runway. It is a small film about a large idea: that creativity grows fastest inside a constraint you choose for yourself.', ge: 'ჩვენი პორტრეტი ერთ ნივთს მიჰყვება სტუდიის იატაკზე გაშლილი ნახაზიდან პოდიუმამდე. ეს მცირე ფილმია დიდ იდეაზე: შემოქმედება ყველაზე სწრაფად იმ შეზღუდვის შიგნით იზრდება, რომელსაც თავად ირჩევ.' }
    ],

    'driving-exam': [
      { t: 'p', en: 'The practical driving test was redesigned this year to bring it closer to the European standard. The agency calls it safer and fairer. Some candidates call it a moving target. We spent four days on the test track to see which it is.', ge: 'მართვის მოწმობის პრაქტიკული გამოცდა წელს ხელახლა შეიქმნა, რომ ევროპულ სტანდარტთან მიახლოებულიყო. უწყება მას უფრო უსაფრთხოსა და სამართლიანს უწოდებს. ზოგი კანდიდატი მას მოძრავ სამიზნეს ეძახის. საგამოცდო მოედანზე ოთხი დღე გავატარეთ, რომ გაგვერკვია, რომელია სიმართლე.' },
      { t: 'p', en: 'On paper the changes are modest: a longer route, two new manoeuvres, a stricter scoring sheet. In practice they have pushed the pass rate down and the waiting list up. Driving schools have had to rebuild their lessons around exercises that did not exist in spring.', ge: 'ქაღალდზე ცვლილებები მოკრძალებულია: უფრო გრძელი მარშრუტი, ორი ახალი მანევრი, უფრო მკაცრი შეფასების ფურცელი. პრაქტიკაში მათ ჩაბარების მაჩვენებელი დასწიეს, ხოლო რიგი — გაზარდეს. ავტოსკოლებს გაკვეთილების ხელახლა აგება მოუწიათ იმ სავარჯიშოების გარშემო, რომლებიც გაზაფხულზე არ არსებობდა.' },
      { t: 'q', en: '“I am not against a hard exam. I am against finding out the rules on the day.”', ge: '„მე მკაცრი გამოცდის წინააღმდეგი არ ვარ. მე იმის წინააღმდეგი ვარ, რომ წესები გამოცდის დღეს გავიგო.“' },
      { t: 'p', en: 'The examiners we filmed were as patient as the system allowed. The friction, where we found it, was less about the test than about how the change was communicated. The full report rides along for one candidate’s third attempt.', ge: 'ექსპერტები, რომლებიც გადავიღეთ, იმდენად მომთმენი იყვნენ, რამდენადაც სისტემა იძლეოდა. დაძაბულობა, სადაც ის ვიპოვეთ, ნაკლებად გამოცდას ეხებოდა და მეტად იმას, როგორ იყო ცვლილება კომუნიცირებული. სრული რეპორტაჟი ერთი კანდიდატის მესამე მცდელობას მიჰყვება.' }
    ],

    'theatre-81': [
      { t: 'p', en: 'Eighty-one years ago a handful of engineering students at the Technical University decided that a campus needed a stage. The troupe they founded has never missed a season since — not through war, not through pandemic, not through the years when only four people came to rehearsal.', ge: 'ოთხმოცდაერთი წლის წინ ტექნიკური უნივერსიტეტის რამდენიმე საინჟინრო სტუდენტმა გადაწყვიტა, რომ კამპუსს სცენა სჭირდებოდა. მათ მიერ დაარსებულ დასს მას შემდეგ არც ერთი სეზონი არ გამოუტოვებია — არც ომის, არც პანდემიის, არც იმ წლების დროს, როცა რეპეტიციაზე მხოლოდ ოთხი ადამიანი მოდიოდა.' },
      { t: 'p', en: 'We filmed a full week of rehearsals behind the curtain of their new production. The cast is mostly first- and second-years; the director has been with the troupe for thirty seasons and remembers every actor who ever left for a professional stage.', ge: 'სრული კვირის რეპეტიციები გადავიღეთ მათი ახალი დადგმის კულისებში. დასი ძირითადად პირველ და მეორე კურსელებისგან შედგება; რეჟისორი დასთან ოცდაათი სეზონია არის და ახსოვს ყველა მსახიობი, ვინც ოდესმე პროფესიულ სცენაზე წავიდა.' },
      { t: 'q', en: '“We are not training actors. We are keeping a habit alive — that students make things together, out loud.”', ge: '„ჩვენ მსახიობებს არ ვამზადებთ. ჩვენ ჩვევას ვინარჩუნებთ ცოცხლად — რომ სტუდენტები ერთად, ხმამაღლა ქმნიან რაღაცას.“' },
      { t: 'p', en: 'The report, “Come and See”, takes its title from the troupe’s standing invitation, painted above the rehearsal-room door. The video is on the Multimedia desk.', ge: 'რეპორტაჟი „მოდი ნახე“ სათაურს დასის მუდმივი მოწვევიდან იღებს, რომელიც სარეპეტიციო ოთახის კარის თავზეა დახატული. ვიდეო მულტიმედიის რუბრიკაშია.' }
    ],

    'old-age-market': [
      { t: 'p', en: 'At the far end of the open-air market, past the produce and the hardware, there is a row of folding stools where the oldest traders sit. Some have held the same metre of pavement for thirty years. In January it is the coldest place in the city that is still technically a workplace.', ge: 'ღია ბაზრის შორეულ ბოლოში, ხილ-ბოსტნეულისა და რკინეულის იქით, არის დასაკეცი სკამების რიგი, სადაც ყველაზე ხანდაზმული მოვაჭრეები სხედან. ზოგი ერთსა და იმავე მეტრ ტროტუარს ოცდაათი წელია ინახავს. იანვარში ეს ქალაქის ყველაზე ცივი ადგილია, რომელიც ჯერ კიდევ ფორმალურად სამუშაო ადგილია.' },
      { t: 'p', en: 'We sat with them across several mornings. They sell small things — socks, batteries, single cigarettes, dried bay leaves — and they keep careful, unspoken track of one another. When one stool is empty for two days, someone walks to the flat to check.', ge: 'მათთან რამდენიმე დილა ვისხედით. ისინი პატარა ნივთებს ყიდიან — წინდებს, ბატარეებს, ცალკეულ სიგარეტებს, გამხმარ დაფნის ფოთლებს — და ერთმანეთს ფრთხილად, უსიტყვოდ ადევნებენ თვალს. როცა ერთი სკამი ორი დღე ცარიელია, ვიღაც ბინამდე მიდის შესამოწმებლად.' },
      { t: 'q', en: '“I do not come for the money. I come so the day has a shape.”', ge: '„ფულისთვის არ მოვდივარ. იმისთვის მოვდივარ, რომ დღეს ფორმა ჰქონდეს.“' },
      { t: 'p', en: 'This is not a story about poverty, though poverty is in it. It is about how people hold on to a place in the world. We have kept their words as they spoke them.', ge: 'ეს არ არის ამბავი სიღარიბეზე, თუმცა სიღარიბე მასშია. ეს არის იმაზე, როგორ ინარჩუნებენ ადამიანები ადგილს ამქვეყნად. მათი სიტყვები ისე შევინახეთ, როგორც წარმოთქვეს.' }
    ],

    'misani': [
      { t: 'p', en: 'The student literary journal Misani is out in print again — its tenth issue, and the thickest yet. This edition gathers poetry, three essays and the first published fiction of two first-year writers.', ge: 'სტუდენტური ლიტერატურული ჟურნალი „მისანი“ ისევ ბეჭდურად გამოვიდა — მისი მეათე ნომერი და დღემდე ყველაზე სქელი. ეს გამოცემა აერთიანებს პოეზიას, სამ ესეს და ორი პირველკურსელი მწერლის პირველად გამოქვეყნებულ პროზას.' },
      { t: 'p', en: 'Misani is made entirely by students, from the reading of submissions to the layout of the final page. The editors read everything anonymously; names are revealed only after a piece is accepted. This year they read more than two hundred submissions for forty places.', ge: '„მისანს“ მთლიანად სტუდენტები აკეთებენ — ნაშრომების წაკითხვიდან ბოლო გვერდის დაკაბადონებამდე. რედაქტორები ყველაფერს ანონიმურად კითხულობენ; სახელები მხოლოდ მასალის მიღების შემდეგ ცხადდება. წელს ორას ნაშრომზე მეტი წაიკითხეს ორმოცი ადგილისთვის.' },
      { t: 'q', en: '“A first poem in print changes a writer. Suddenly it is real, and it has readers who are not your friends.”', ge: '„პირველი ლექსი ბეჭდურად ცვლის მწერალს. უცებ ის ნამდვილია და ჰყავს მკითხველი, რომელიც შენი მეგობარი არ არის.“' },
      { t: 'p', en: 'Copies are on the racks in the library and the journalism building. A handful of pieces are read aloud at the launch evening; the rest you will have to turn the pages for.', ge: 'ეგზემპლარები ბიბლიოთეკისა და ჟურნალისტიკის კორპუსის სტენდებზეა. რამდენიმე ნაშრომი პრეზენტაციის საღამოს ხმამაღლა იკითხება; დანარჩენისთვის გვერდების გადაფურცვლა მოგიწევთ.' }
    ],

    'diagnosis': [
      { t: 'p', en: 'Three young people agreed to tell us, in their own words, about the moment a doctor said something that divided their life into a before and an after. None of them wanted pity. All of them wanted to be understood.', ge: 'სამმა ახალგაზრდამ დაგვთანხმდა, საკუთარი სიტყვებით მოეყოლა იმ მომენტზე, როცა ექიმმა რაღაც თქვა, რამაც მათი ცხოვრება „მანამდედ“ და „მას შემდეგ“ გაყო. არცერთს არ უნდოდა სიბრალული. ყველას უნდოდა, რომ გაეგოთ.' },
      { t: 'p', en: 'We made one rule for ourselves: no medical voice-over, no statistics laid over their faces. The reporting is built from long interviews, lightly edited, with the silences left in. What a diagnosis is on a chart and what it is in a life turn out to be very different documents.', ge: 'საკუთარ თავს ერთი წესი დავუწესეთ: არანაირი სამედიცინო ჩაწერა, არანაირი სტატისტიკა მათ სახეებზე ზემოდან. რეპორტაჟი აგებულია გრძელ, მსუბუქად დამონტაჟებულ ინტერვიუებზე, სადაც პაუზები დატოვებულია. დიაგნოზი ბარათზე და დიაგნოზი ცხოვრებაში სრულიად განსხვავებული დოკუმენტები აღმოჩნდა.' },
      { t: 'q', en: '“The hardest part was not the news. It was telling my mother, and watching her decide to be brave for me.”', ge: '„ყველაზე რთული ამბავი არ იყო. ყველაზე რთული დედისთვის თქმა იყო და ყურება, როგორ გადაწყვიტა ჩემთვის გამბედავი ყოფილიყო.“' },
      { t: 'p', en: 'They are, all three, living well — a phrase each of them defined differently and at length. We let them have the last word, because the story is theirs.', ge: 'სამივე სრულფასოვნად ცხოვრობს — ფრაზა, რომელიც თითოეულმა სხვადასხვაგვარად და ვრცლად განმარტა. ბოლო სიტყვა მათ მივანდეთ, რადგან ეს ამბავი მათია.' }
    ],

    'stereotypes': [
      { t: 'p', en: 'The campaign “Shatter the stereotypes!” began as a wall of sticky notes outside the cafeteria, each one finishing the sentence “People expect me to…”. Within a week the wall was full and a second one went up.', ge: 'კამპანია „დაამსხვრიე სტერეოტიპები!“ კაფეტერიის წინ წებოვანი ფურცლების კედლად დაიწყო, სადაც თითოეული ამთავრებდა წინადადებას „ხალხი ჩემგან ელის, რომ…“. ერთ კვირაში კედელი გაივსო და მეორე დაიდგა.' },
      { t: 'p', en: 'We read all of them. The gender stereotypes students named were rarely dramatic; they were small, daily and worn smooth by repetition — who is asked to take the notes, who is assumed to be good at maths, who is told to smile more.', ge: 'ყველა წავიკითხეთ. გენდერული სტერეოტიპები, რომლებიც სტუდენტებმა დაასახელეს, იშვიათად იყო დრამატული; ისინი პატარა, ყოველდღიური და გამეორებით გაცვეთილი იყო — ვის სთხოვენ ჩანაწერების წარმოებას, ვინ ითვლება მათემატიკაში ძლიერად, ვის ეუბნებიან, მეტი გაიღიმეო.' },
      { t: 'q', en: '“A stereotype is a small thing you hear a thousand times. The thousandth one is the one that stays.”', ge: '„სტერეოტიპი პატარა რამეა, რომელსაც ათასჯერ ისმენ. სწორედ მეათასე რჩება.“' },
      { t: 'p', en: 'The feature pairs the anonymous notes with three students who agreed to be named. None of them think one wall will fix anything. All of them think it is better to say the thing out loud than to keep finishing the sentence in your head.', ge: 'სტატია ანონიმურ ფურცლებს უხამებს სამ სტუდენტს, რომლებიც დასახელებას დათანხმდნენ. არცერთი არ ფიქრობს, რომ ერთი კედელი რამეს გამოასწორებს. ყველა ფიქრობს, რომ ჯობია, ეს რამ ხმამაღლა თქვა, ვიდრე წინადადება გონებაში ამთავრო.' }
    ],

    'doc-filmmaker': [
      { t: 'p', en: 'A Georgian documentary filmmaker, whose last film followed a single family for six years, came to the newsroom for an afternoon that ran well into the evening. The students wanted craft answers. She kept turning the questions back to ethics.', ge: 'ქართველი დოკუმენტალისტი, რომლის ბოლო ფილმიც ერთ ოჯახს ექვსი წელი მიჰყვებოდა, რედაქციაში მოვიდა შუადღისთვის, რომელიც კარგა საღამომდე გაგრძელდა. სტუდენტებს პროფესიული პასუხები უნდოდათ. ის კი კითხვებს მუდამ ეთიკისკენ აბრუნებდა.' },
      { t: 'p', en: 'Access, she argued, is the easy part; trust is the work. Her rule is to show people the footage before anyone else sees it — not for approval, but so the subject is never ambushed by their own image.', ge: 'ხელმისაწვდომობა, მისი თქმით, მარტივი ნაწილია; ნდობა — ნამდვილი სამუშაო. მისი წესია, ხალხს კადრები სხვებზე ადრე აჩვენოს — არა მოწონებისთვის, არამედ იმისთვის, რომ გმირი თავისივე გამოსახულებამ არასოდეს გააკვირვოს.' },
      { t: 'q', en: '“Pointing a camera at a person is a promise. Most of documentary is keeping it.”', ge: '„ადამიანზე კამერის მიმართვა დაპირებაა. დოკუმენტალისტიკის უმეტესობა მის შესრულებაშია.“' },
      { t: 'p', en: 'The full conversation — including her advice on the one shot every beginner overuses — is published as audio on the Interview desk.', ge: 'სრული საუბარი — მათ შორის მისი რჩევა იმ ერთ კადრზე, რომელსაც ყველა დამწყები ზედმეტად იყენებს — აუდიოს სახით გამოქვეყნებულია ინტერვიუს რუბრიკაში.' }
    ],

    'dawn-photo': [
      { t: 'p', en: 'Between five and seven in the morning Tbilisi belongs to a different population: the bakers, the street sweepers, the market porters and the drivers of the first metro. We photographed two hours of it across one week.', ge: 'დილის ხუთიდან შვიდ საათამდე თბილისი სხვა მოსახლეობას ეკუთვნის: მცხობლებს, ქუჩის დამგველებს, ბაზრის მტვირთავებსა და პირველი მეტროს მემანქანეებს. ამ ორ საათს ერთი კვირის განმავლობაში ვიღებდით.' },
      { t: 'p', en: 'Twelve frames made the final edit. There is no text in the gallery on purpose; the captions are only a place and a time. The light at that hour does most of the work, and the people in it had no audience but us.', ge: 'საბოლოო მონტაჟში თორმეტი კადრი მოხვდა. გალერეაში ტექსტი განზრახ არ არის; წარწერა მხოლოდ ადგილი და დროა. ამ საათის სინათლე საქმის უმეტესობას აკეთებს, ხოლო კადრში მოხვედრილ ხალხს ჩვენ გარდა აუდიტორია არ ჰყავდა.' },
      { t: 'q', en: '“The city is most honest before it remembers it is being watched.”', ge: '„ქალაქი ყველაზე გულწრფელია მანამ, სანამ გაიხსენებს, რომ მას უყურებენ.“' },
      { t: 'p', en: 'See the full set of twelve on the Photo desk.', ge: 'სრული თორმეტკადრიანი სერია იხილეთ ფოტოს რუბრიკაში.' }
    ],

    'night-bakery': [
      { t: 'p', en: 'The bread that a Saburtalo block eats at eight in the morning is shaped at one. We spent a single shift, midnight to sunrise, with the two bakers who keep the oven going while the neighbourhood sleeps.', ge: 'პური, რომელსაც საბურთალოს ერთი კვარტალი დილის რვა საათზე ჭამს, ღამის ერთზე ფორმდება. ერთი ცვლა გავატარეთ, შუაღამიდან გათენებამდე, ორ მცხობელთან ერთად, რომლებიც ღუმელს ანთებენ, სანამ უბანი სძინავს.' },
      { t: 'p', en: 'The work is hot, repetitive and strangely quiet. The older baker has done it for nineteen years; the younger one started in spring and is still learning to read the dough by the back of his hand. Between batches they talked, and we listened.', ge: 'სამუშაო ცხელი, ერთფეროვანი და უცნაურად მშვიდია. უფროსი მცხობელი მას ცხრამეტი წელია აკეთებს; უმცროსმა გაზაფხულზე დაიწყო და ჯერ კიდევ სწავლობს, ხელის ზურგით როგორ წაიკითხოს ცომი. პარტიებს შორის ისინი საუბრობდნენ, ჩვენ კი ვუსმენდით.' },
      { t: 'q', en: '“People think bread is flour and water. Bread is timing. Everything here is timing.”', ge: '„ხალხს ჰგონია, პური ფქვილი და წყალია. პური დროის განცდაა. აქ ყველაფერი დროის განცდაა.“' },
      { t: 'p', en: 'By six the first customers are at the window in slippers. The bakers will be asleep by the time the block is fully awake. The reportage, with photographs, is on the Reportage desk.', ge: 'ექვს საათზე პირველი მომხმარებლები ფანჯარასთან არიან ფლოსტებით. მცხობლებს უკვე ეძინებათ, სანამ კვარტალი მთლიანად გაიღვიძებს. რეპორტაჟი ფოტოებითურთ რეპორტაჟის რუბრიკაშია.' }
    ],

    'interpreter': [
      { t: 'p', en: 'A sign-language interpreter is, for hours at a time, the voice and the hands of someone else’s words. We followed one through a full day — a morning newsroom, a hospital appointment, an evening lecture — to see what the job costs and what it gives.', ge: 'ჟესტური ენის თარჯიმანი საათების განმავლობაში სხვისი სიტყვების ხმა და ხელებია. ერთს მთელი დღე მივყევით — დილის რედაქცია, ვიზიტი საავადმყოფოში, საღამოს ლექცია — რომ დაგვენახა, რა ღირს ეს საქმე და რას აძლევს.' },
      { t: 'p', en: 'The physical demand surprised us most: the shoulders, the precision, the constant micro-decisions about tone. She interprets not only words but irony, hesitation and the difference between a polite and an impatient question.', ge: 'ფიზიკურმა დატვირთვამ ყველაზე მეტად გაგვაკვირვა: მხრები, სიზუსტე, ტონის შესახებ მუდმივი მცირე გადაწყვეტილებები. ის თარგმნის არა მხოლოდ სიტყვებს, არამედ ირონიას, ყოყმანსა და განსხვავებას თავაზიან და მოუთმენელ კითხვას შორის.' },
      { t: 'q', en: '“I am invisible when I do it well. That is the whole craft — to disappear into someone else’s sentence.”', ge: '„როცა კარგად ვაკეთებ, უხილავი ვარ. სწორედ ეს არის ხელოვნება — სხვის წინადადებაში გაქრობა.“' },
      { t: 'p', en: 'The multimedia portrait keeps her hands in frame throughout. It is on the Multimedia desk.', ge: 'მულტიმედია პორტრეტი მის ხელებს მთელი ფილმის განმავლობაში კადრში ინარჩუნებს. ის მულტიმედიის რუბრიკაშია.' }
    ],

    'alumna-broadcaster': [
      { t: 'p', en: 'A year ago she was editing copy in this newsroom. Today she files daily for the national broadcaster. She came back for an afternoon to talk about the gap between the two — which is smaller and stranger than she expected.', ge: 'ერთი წლის წინ ის ამ რედაქციაში ტექსტებს არედაქტირებდა. დღეს ის ეროვნული მაუწყებლისთვის ყოველდღე ამზადებს მასალას. შუადღით დაბრუნდა, რომ ეს ორ სამყაროს შორის სხვაობაზე ესაუბრა — რომელიც უფრო მცირე და უცნაურია, ვიდრე ელოდა.' },
      { t: 'p', en: 'Her first year, she said, taught her that speed is a skill you can practise but accuracy is a habit you have to build long before the deadline. She wishes she had filmed more as a student — not for the films, but for the reps.', ge: 'მისი პირველი წელი, თქვა, ასწავლა, რომ სიჩქარე უნარია, რომელსაც ვარჯიშით აიმაღლებ, ხოლო სიზუსტე ჩვევაა, რომელიც ვადის დადგომამდე დიდი ხნით ადრე უნდა ჩამოაყალიბო. ნანობს, რომ სტუდენტობისას მეტი არ გადაუღია — არა ფილმებისთვის, არამედ ვარჯიშისთვის.' },
      { t: 'q', en: '“At university every mistake is a lesson. After it, every mistake is on air. Make your mistakes here.”', ge: '„უნივერსიტეტში ყველა შეცდომა გაკვეთილია. შემდეგ ყველა შეცდომა ეთერშია. შეცდომები აქ დაუშვი.“' },
      { t: 'p', en: 'The full interview is on the Interview desk.', ge: 'სრული ინტერვიუ ინტერვიუს რუბრიკაშია.' }
    ],

    'last-kiosk': [
      { t: 'p', en: 'On a corner that has changed almost beyond recognition, one kiosk has not. The same man has opened the same shutter for forty years, selling newspapers to fewer and fewer people who still buy them.', ge: 'კუთხეში, რომელიც თითქმის ვერ იცნობ, ერთი ჯიხური არ შეცვლილა. ერთი და იგივე კაცი ერთსა და იმავე საკეტს ორმოცი წელია ხსნის და გაზეთებს უფრო და უფრო ნაკლებ ადამიანს ჰყიდის, ვინც ჯერ კიდევ ყიდულობს მათ.' },
      { t: 'p', en: 'He remembers the street’s old shape better than any map. Around him the corner has cycled through a photo lab, a phone shop, two cafés and a bank. He has outlasted all of them by selling the one thing nobody opens a new business to sell.', ge: 'მას ქუჩის ძველი სახე ნებისმიერ რუკაზე უკეთ ახსოვს. მის გარშემო კუთხემ ფოტოლაბორატორია, ტელეფონების მაღაზია, ორი კაფე და ბანკი გამოიცვალა. ის ყველას გადაურჩა იმით, რომ ერთ ნივთს ჰყიდის, რომლის გასაყიდადაც ახალ ბიზნესს არავინ ხსნის.' },
      { t: 'q', en: '“The street forgot me years ago. That is fine. I did not open the kiosk to be remembered.”', ge: '„ქუჩამ მე წლების წინ დამივიწყა. არაუშავს. ჯიხური იმისთვის არ გამიხსნია, რომ დავმახსოვრებულიყავი.“' },
      { t: 'p', en: 'The story is small on purpose. It is about one man, one corner and the speed at which a city forgets its own furniture.', ge: 'ამბავი განზრახ პატარაა. ის ერთ კაცზე, ერთ კუთხესა და იმ სიჩქარეზეა, რომლითაც ქალაქი საკუთარ ავეჯს ივიწყებს.' }
    ],

    'grad-frames': [
      { t: 'p', en: 'Graduation is the one day a year the campus belongs entirely to families. We photographed the class of 2025 from the first nervous arrival to the last cap thrown — and the quieter moments in between that the official camera tends to miss.', ge: 'გამოშვება წელიწადში ის ერთი დღეა, როცა კამპუსი მთლიანად ოჯახებს ეკუთვნის. 2025 წლის გამოშვება გადავიღეთ პირველი ნერვიული მოსვლიდან ბოლო ქუდის ჰაერში სროლამდე — და იმ უფრო მშვიდი მომენტებიც, რომლებსაც ოფიციალური კამერა ხშირად აცდენს.' },
      { t: 'p', en: 'The best frames were not on the stage. They were a grandmother straightening a gown, two friends finding each other in the crowd, a father quietly filming the whole ceremony on a phone he held too high.', ge: 'საუკეთესო კადრები სცენაზე არ იყო. ის იყო ბებია, რომელიც მანტიას ასწორებდა, ორი მეგობარი, რომლებიც ბრბოში ერთმანეთს პოულობდნენ, მამა, რომელიც მთელ ცერემონიას ჩუმად იღებდა ზედმეტად მაღლა აწეული ტელეფონით.' },
      { t: 'q', en: '“Everyone looks at the stage. The photograph is usually in the second row.”', ge: '„ყველა სცენას უყურებს. ფოტო კი, ჩვეულებრივ, მეორე რიგშია.“' },
      { t: 'p', en: 'The full gallery is on the Photo desk.', ge: 'სრული გალერეა ფოტოს რუბრიკაშია.' }
    ],

    'how-students-vote': [
      { t: 'p', en: 'Ahead of the student-council election we asked a simple question of first-years: what actually decides your vote? The answers were rarely about manifestos and almost always about people.', ge: 'სტუდენტური თვითმმართველობის არჩევნების წინ პირველკურსელებს მარტივი კითხვა დავუსვით: რა წყვეტს რეალურად შენს ხმას? პასუხები იშვიათად ეხებოდა საარჩევნო პლატფორმებს და თითქმის ყოველთვის — ადამიანებს.' },
      { t: 'p', en: 'A candidate who answered a message at midnight before exams. A friend who vouched for a friend. A promise made in person rather than on a poster. The campaign that looked best on the wall was rarely the one that moved the vote.', ge: 'კანდიდატი, რომელმაც გამოცდების წინ შუაღამისას შეტყობინებას უპასუხა. მეგობარი, რომელმაც მეგობარს თავი დაუდო. დაპირება, პირადად მიცემული და არა პლაკატზე. კამპანია, რომელიც კედელზე საუკეთესოდ გამოიყურებოდა, იშვიათად ცვლიდა ხმას.' },
      { t: 'q', en: '“I did not read a single programme. I voted for the one who actually showed up to our floor.”', ge: '„არც ერთი პროგრამა არ წამიკითხავს. იმას მივეცი ხმა, ვინც მართლა მოვიდა ჩვენს სართულზე.“' },
      { t: 'p', en: 'The reportage does not predict the result. It maps how a young electorate decides — which turns out to be how most electorates decide, only said more honestly.', ge: 'რეპორტაჟი შედეგს არ წინასწარმეტყველებს. ის ასახავს, როგორ წყვეტს ახალგაზრდა ამომრჩეველი — რაც, აღმოჩნდა, ისეა, როგორც ამომრჩეველთა უმეტესობა წყვეტს, უბრალოდ უფრო გულწრფელად ნათქვამი.' }
    ],

    'campus-60': [
      { t: 'p', en: 'One day at IBSU, compressed into sixty seconds. We set out to film a single full day on campus — first coffee to last bus — and cut it down to one frame for roughly every twenty minutes that passed.', ge: 'ერთი დღე IBSU-ში, სამოც წამში დატეული. გადავწყვიტეთ, კამპუსზე ერთი სრული დღე გადაგვეღო — პირველი ყავიდან ბოლო ავტობუსამდე — და დაგვემოკლებინა დაახლოებით ერთ კადრამდე ყოველ ოც წუთზე.' },
      { t: 'p', en: 'The result is less a film than a pulse: doors, stairs, lecture halls filling and emptying, the courtyard at noon, the library at the hour when it goes quiet. No narration, no music but the building’s own sound.', ge: 'შედეგი ფილმზე მეტად პულსია: კარები, კიბეები, სააუდიტორიოები, რომლებიც ივსება და იცლება, ეზო შუადღისას, ბიბლიოთეკა იმ საათში, როცა ის მიწყნარდება. არანაირი ჩაწერა, არანაირი მუსიკა შენობის საკუთარი ხმის გარდა.' },
      { t: 'q', en: '“A campus has a rhythm. You only see it when you speed the day up.”', ge: '„კამპუსს რიტმი აქვს. მას მხოლოდ მაშინ ხედავ, როცა დღეს აჩქარებ.“' },
      { t: 'p', en: 'Watch the minute on the Multimedia desk.', ge: 'ერთწუთიანი ფილმი იხილეთ მულტიმედიის რუბრიკაში.' }
    ],

    'war-correspondent': [
      { t: 'p', en: 'A visiting war correspondent spent an afternoon with the newsroom, and the room went very quiet. She did not tell adventure stories. She talked about fear, about the discipline of fact-checking when the facts are on fire, and about why she still files every single day.', ge: 'მოწვეულმა ომის კორესპონდენტმა შუადღე რედაქციასთან ერთად გაატარა და ოთახი ძალიან ჩაჩუმდა. მან სათავგადასავლო ისტორიები არ მოყვა. ისაუბრა შიშზე, ფაქტების გადამოწმების დისციპლინაზე მაშინ, როცა ფაქტები ცეცხლშია, და იმაზე, რატომ ამზადებს დღემდე ყოველდღე მასალას.' },
      { t: 'p', en: 'Her hardest lesson, she said, is that the first version of any event is almost always wrong, and that the pressure to publish it is strongest exactly when you should resist it most. She has been wrong in print, and she described what it cost.', ge: 'მისი ყველაზე რთული გაკვეთილი, თქვა, ის არის, რომ ნებისმიერი მოვლენის პირველი ვერსია თითქმის ყოველთვის მცდარია და მისი გამოქვეყნების ზეწოლა ყველაზე ძლიერია სწორედ მაშინ, როცა ყველაზე მეტად უნდა გაუძლო. ის ბეჭდურად შემცდარა და აღწერა, რა დაუჯდა ეს.' },
      { t: 'q', en: '“Courage is not the absence of fear. It is filing a true sentence while afraid.”', ge: '„გამბედაობა შიშის არარსებობა არ არის. ეს არის ჭეშმარიტი წინადადების დაწერა მაშინ, როცა გეშინია.“' },
      { t: 'p', en: 'We have published the conversation almost unedited, including the long pause after a student asked whether it was worth it.', ge: 'საუბარი თითქმის დაუმონტაჟებლად გამოვაქვეყნეთ, მათ შორის ის ხანგრძლივი პაუზა, რომელიც სტუდენტის შეკითხვას მოჰყვა — ღირდა თუ არა.' }
    ],

    'spring-issue': [
      { t: 'p', en: 'The spring issue of the student newspaper is out — sixteen pages, the longest yet. It leads with campus news, carries two long reads, and introduces something new: a satirical back page that the editors fought about for a week.', ge: 'სტუდენტური გაზეთის საგაზაფხულო ნომერი გამოვიდა — თექვსმეტი გვერდი, დღემდე ყველაზე გრძელი. ის იწყება საუნივერსიტეტო სიახლეებით, შეიცავს ორ ვრცელ მასალას და ახალ რუბრიკას წარადგენს: სატირულ ბოლო გვერდს, რომელზეც რედაქტორები ერთ კვირას კამათობდნენ.' },
      { t: 'p', en: 'Putting a print paper together in a digital newsroom is, deliberately, a slow discipline. Every page is laid out by hand; every headline has to physically fit. The constraint, the editors say, makes them write tighter than the website ever does.', ge: 'ბეჭდური გაზეთის აწყობა ციფრულ რედაქციაში განზრახ ნელი დისციპლინაა. ყველა გვერდი ხელითაა დაკაბადონებული; ყველა სათაური ფიზიკურად უნდა ჩაეტიოს. შეზღუდვა, რედაქტორების თქმით, აიძულებთ, უფრო მჭიდროდ წერონ, ვიდრე ვებგვერდზე ოდესმე.' },
      { t: 'q', en: '“On the web you can always add a line. On the page, every word has to earn the space it costs.”', ge: '„ვებზე ყოველთვის შეგიძლია სტრიქონი დაამატო. გვერდზე ყველა სიტყვამ უნდა დაიმსახუროს ადგილი, რომელსაც იკავებს.“' },
      { t: 'p', en: 'Copies are out across campus, and the PDF is on the Print desk.', ge: 'ეგზემპლარები კამპუსზეა, PDF კი — ბეჭდური მედიის რუბრიკაში.' }
    ],

    'student-rent': [
      { t: 'p', en: 'We asked four students to open their housing budgets to us: four flats, four neighbourhoods, four very different monthly numbers. The question was simple — what does a semester of living actually cost now? The answers were not.', ge: 'ოთხ სტუდენტს ვთხოვეთ, საცხოვრებლის ბიუჯეტი გაეხსნა ჩვენთვის: ოთხი ბინა, ოთხი უბანი, ოთხი ძალიან განსხვავებული თვიური ციფრი. კითხვა მარტივი იყო — რა ჯდება დღეს რეალურად ერთი სემესტრის ცხოვრება? პასუხები — არა.' },
      { t: 'p', en: 'Rent has climbed faster than the stipends and the part-time wages that pay it. The students we followed have absorbed the gap in ways that do not show up on a budget line: longer commutes, more flatmates, fewer meals out, a second job that eats the study hours it was meant to fund.', ge: 'ქირა უფრო სწრაფად გაიზარდა, ვიდრე სტიპენდიები და ნახევარგანაკვეთიანი ხელფასები, რომლებიც მას ფარავს. სტუდენტებმა, რომლებსაც მივყევით, სხვაობა ისე აიტანეს, რომ ბიუჯეტის ხაზზე არ ჩანს: უფრო გრძელი მგზავრობა, მეტი თანამოსახლე, ნაკლები სადილი გარეთ, მეორე სამსახური, რომელიც სწორედ იმ სასწავლო საათებს ჭამს, რომელთა დასაფინანსებლადაც იყო.' },
      { t: 'q', en: '“I do not budget for rent. I budget around it. Everything else is what is left.”', ge: '„ქირისთვის არ ვაკეთებ ბიუჯეტს. ბიუჯეტს მის გარშემო ვაკეთებ. დანარჩენი ის არის, რაც რჩება.“' },
      { t: 'p', en: 'No single flat tells the story; four together begin to. We have kept the numbers exact and the names changed at the students’ request.', ge: 'ერთი ბინა ამბავს არ ჰყვება; ოთხი ერთად — იწყებს. ციფრები ზუსტად შევინახეთ, სახელები კი სტუდენტების თხოვნით შევცვალეთ.' }
    ]
  };

  window.MEDIA.stories.forEach(function (s) {
    if (B[s.id]) s.body = B[s.id];
  });

  /* ---- Newspaper columns: give each entry a stable id + a short body
     so the single-article page can open them (previously every column
     row collapsed to id=<columnKey> and fell back to the first story). ---- */
  var COL = {
    column: [
      [
        { t: 'p', en: 'Every university talks about its students. Fewer let students do the talking. A campus newsroom is the difference — a place where the people who live the university get to report it, in their own voice, on their own terms.', ge: 'ყველა უნივერსიტეტი თავის სტუდენტებზე საუბრობს. ბევრი არ აძლევს სტუდენტებს ლაპარაკის უფლებას. საუნივერსიტეტო რედაქცია სწორედ ეს განსხვავებაა — ადგილი, სადაც ხალხი, რომელიც უნივერსიტეტს ცხოვრობს, თავადვე ასუბუქებს მას, საკუთარი ხმით, საკუთარი პირობებით.' },
        { t: 'p', en: 'A newsroom also teaches what no seminar can: how to stand behind a sentence with your name on it. Every story published here was verified, attributed and argued over. That argument is the education.', ge: 'რედაქცია იმასაც ასწავლის, რასაც არც ერთი სემინარი: როგორ დაუდგე გვერდით წინადადებას, რომელზეც შენი სახელი წერია. აქ გამოქვეყნებული ყველა მასალა გადამოწმდა, მიეწერა ავტორს და გადაიკამათა. სწორედ ეს კამათია განათლება.' },
        { t: 'q', en: '“A newsroom is the one classroom where being wrong has a byline. That is exactly why it teaches.”', ge: '„რედაქცია ის ერთადერთი აუდიტორიაა, სადაც შეცდომას ავტორი ჰყავს. სწორედ ამიტომ ასწავლის ის.“' }
      ],
      [
        { t: 'p', en: 'The feed scrolls; the long read stays. In defence of the slow read: there are stories a campus cannot tell in a headline, and a newspaper that only chases the fast ones quietly decides those stories do not matter.', ge: 'ლენტა ჩამოედინება; ვრცელი მასალა რჩება. ნელი კითხვის დასაცავად: არსებობს ამბები, რომელთაც კამპუსი სათაურით ვერ მოჰყვება, და გაზეთი, რომელიც მხოლოდ სწრაფებს დასდევს, ჩუმად წყვეტს, რომ ეს ამბები არ ფასობს.' },
        { t: 'p', en: 'We publish long reads on purpose and without apology. They are slower to make and slower to read, and both of those are the point. Attention is the only currency a reader spends, and the long read asks for it honestly.', ge: 'ვრცელ მასალებს განზრახ და ბოდიშის მოუხდელად ვაქვეყნებთ. ისინი უფრო ნელა იქმნება და უფრო ნელა იკითხება, და ორივე ეს არსია. ყურადღება ერთადერთი ვალუტაა, რომელსაც მკითხველი ხარჯავს, და ვრცელი მასალა მას გულწრფელად სთხოვს.' },
        { t: 'q', en: '“Speed is a service. Depth is a stance. A good paper owes its readers both.”', ge: '„სიჩქარე მომსახურებაა. სიღრმე პოზიციაა. კარგი გაზეთი მკითხველს ორივეს უხდის.“' }
      ]
    ],
    profile: [
      [
        { t: 'p', en: 'Most lecturers bring slides. This one brings footage. For fifteen years she has filmed every field trip she has led — not for the archive, but because a camera changes how a class looks at the world in front of it.', ge: 'ლექტორების უმეტესობა სლაიდებს მოაქვს. ეს კი — კადრებს. თხუთმეტი წელია, ის ყველა ექსპედიციას იღებს, რომელსაც ხელმძღვანელობს — არა არქივისთვის, არამედ იმიტომ, რომ კამერა ცვლის, როგორ უყურებს ჯგუფი წინ მდებარე სამყაროს.' },
        { t: 'p', en: 'Her students learn the subject and, almost by accident, learn to see. The footage piles up in folders she rarely revisits; the point was never the film. The point was the looking.', ge: 'მისი სტუდენტები საგანს სწავლობენ და, თითქმის შემთხვევით, ხედვასაც სწავლობენ. კადრები გროვდება საქაღალდეებში, რომლებსაც ის იშვიათად უბრუნდება; საქმე არასოდეს ფილმში იყო. საქმე ხედვაში იყო.' },
        { t: 'q', en: '“I do not film so we can watch it later. I film so we look harder now.”', ge: '„იმისთვის არ ვიღებ, რომ მერე ვუყუროთ. იმისთვის ვიღებ, რომ ახლა უფრო ყურადღებით ვუყუროთ.“' }
      ],
      [
        { t: 'p', en: 'While the campus sleeps, one student is on air. She produces and presents the dawn slot on the Media Centre’s radio — an hour most people only hear by accident, on the way to a bus or the end of a long night.', ge: 'სანამ კამპუსს სძინავს, ერთი სტუდენტი ეთერშია. ის მედია ცენტრის რადიოს გამთენიის საათს აწარმოებს და უძღვება — საათს, რომელსაც ხალხის უმეტესობა მხოლოდ შემთხვევით ისმენს, ავტობუსისკენ მიმავალი ან გრძელი ღამის ბოლოს.' },
        { t: 'p', en: 'She chose the slot nobody wanted and made it her own. The early hour, she says, has its own listeners — and a quiet honesty that prime time never quite allows.', ge: 'მან ის საათი აირჩია, რომელიც არავის უნდოდა, და თავისად აქცია. ადრიან საათს, მისი თქმით, საკუთარი მსმენელი ჰყავს — და მშვიდი გულწრფელობა, რომელსაც პიკის დრო ვერასდროს იძლევა.' },
        { t: 'q', en: '“No one listens at five by accident. The dawn audience is the most loyal one there is.”', ge: '„ხუთ საათზე შემთხვევით არავინ უსმენს. გამთენიის აუდიტორია ყველაზე ერთგულია.“' }
      ]
    ],
    review: [
      [
        { t: 'p', en: 'The spring theatre season closed this month, and it deserves more than a programme note. Across three productions the campus stages showed an ambition that ran well ahead of their budgets — and, more than once, ahead of the professional houses too.', ge: 'საგაზაფხულო თეატრალური სეზონი ამ თვეში დაიხურა და ის პროგრამის შენიშვნაზე მეტს იმსახურებს. სამ დადგმაში კამპუსის სცენებმა ამბიცია აჩვენეს, რომელიც ბიუჯეტებს ბევრად უსწრებდა — და, არაერთხელ, პროფესიულ თეატრებსაც.' },
        { t: 'p', en: 'Not everything worked. One production reached past its grasp and knew it; another played it too safe. But a student season is allowed to fail interestingly, and this one did, twice, brilliantly.', ge: 'ყველაფერი არ გამოვიდა. ერთმა დადგმამ ხელი იმაზე შორს გაიწოდა, ვიდრე სწვდებოდა, და თვითონაც იცოდა; მეორემ ზედმეტად უსაფრთხოდ ითამაშა. მაგრამ სტუდენტურ სეზონს უფლება აქვს, საინტერესოდ ჩავარდეს, და ეს სეზონი ორჯერ, ბრწყინვალედ ჩავარდა.' },
        { t: 'q', en: '“Student theatre is allowed one luxury the professionals are not: it can risk everything, because it has nothing to lose but a Tuesday night.”', ge: '„სტუდენტურ თეატრს ერთი ფუფუნება აქვს, რომელიც პროფესიონალებს არ აქვთ: მას ყველაფრის რისკი შეუძლია, რადგან სამშაბათი საღამოს გარდა დასაკარგი არაფერი აქვს.“' }
      ],
      [
        { t: 'p', en: 'A graduate of the programme has published her first novel, and it is better than a first novel has any right to be. The book carries the unmistakable marks of a journalist learning to be a novelist — the reported detail, the refusal to look away.', ge: 'პროგრამის კურსდამთავრებულმა პირველი რომანი გამოსცა და ის უკეთესია, ვიდრე პირველ რომანს უფლება აქვს იყოს. წიგნს ჟურნალისტის ნათელი კვალი ატყვია, რომელიც მწერლობას სწავლობს — დაკვირვებული დეტალი, თვალის არიდების უარყოფა.' },
        { t: 'p', en: 'Where it stumbles, it stumbles forward. The plot occasionally creaks under the weight of its own research, but the sentences never do. This is a writer worth following from the very first book.', ge: 'სადაც ის ბორძიკობს, წინ ბორძიკობს. სიუჟეტი ხანდახან საკუთარი კვლევის სიმძიმის ქვეშ იჭიმება, წინადადებები კი — არასოდეს. ეს მწერალია, რომელსაც პირველივე წიგნიდან ღირს თვალყურის დევნება.' },
        { t: 'q', en: '“You can take the reporter out of the newsroom. This novel proves you cannot, and should not, take the newsroom out of the reporter.”', ge: '„რეპორტიორი რედაქციიდან გამოყვანა შეიძლება. ეს რომანი ამტკიცებს, რომ რედაქცია რეპორტიორიდან ვერ გამოიყვან და არც უნდა.“' }
      ]
    ],
    blog: [
      [
        { t: 'p', en: 'Nobody warns you how loud a quiet newsroom is. Notes from a first week on the news desk: the phones, the half-finished sentences, the editor who answers a question with three sharper ones. By Friday I understood maybe a tenth of it.', ge: 'არავინ გაფრთხილებს, რა ხმაურიანია მშვიდი რედაქცია. ჩანაწერები სიახლეების რუბრიკაში გატარებული პირველი კვირიდან: ტელეფონები, ნახევრად დაუმთავრებელი წინადადებები, რედაქტორი, რომელიც კითხვას სამი უფრო მკვეთრით პასუხობს. პარასკევისთვის, ალბათ, მეათედი მესმოდა.' },
        { t: 'p', en: 'What I did not expect was how generous it is. Everyone is busy and everyone, somehow, has a minute to explain why a comma matters or why we are not running a story yet. The first week teaches you that the standard is the kindness.', ge: 'რასაც არ ველოდი, ის იყო, რა გულუხვია ის. ყველა დაკავებულია და ყველას, რატომღაც, აქვს წუთი, რომ აგიხსნას, რატომ აქვს მნიშვნელობა მძიმეს ან რატომ ჯერ არ ვუშვებთ მასალას. პირველი კვირა გასწავლის, რომ სტანდარტი სიკეთეა.' },
        { t: 'q', en: '“On day one I thought the job was writing. By day five I understood it is mostly asking, and listening to the answer.”', ge: '„პირველ დღეს მეგონა, საქმე წერა იყო. მეხუთე დღისთვის გავიგე, რომ ის ძირითადად კითხვაა და პასუხის მოსმენა.“' }
      ],
      [
        { t: 'p', en: 'A reader assumes fact-checking is slow. Most days, it is a sprint. How we fact-check in an afternoon: a working method, written down for the next person who inherits the desk with a deadline two hours away and three claims to confirm.', ge: 'მკითხველს ჰგონია, ფაქტების გადამოწმება ნელია. უმეტეს დღეებში ეს სპრინტია. როგორ ვამოწმებთ ფაქტებს ერთ შუადღეში: სამუშაო მეთოდი, ჩაწერილი მომდევნო ადამიანისთვის, რომელიც რუბრიკას ორ საათში დასადგარ ვადასა და სამ დასადასტურებელ ფაქტთან ერთად მემკვიდრეობით მიიღებს.' },
        { t: 'p', en: 'The rule we keep above the desk is simple: one source is a rumour, two is a lead, three is a story. The afternoon is spent getting from one to three, and knowing when you have not.', ge: 'წესი, რომელსაც მაგიდის თავზე ვინახავთ, მარტივია: ერთი წყარო ჭორია, ორი — კვალი, სამი — ამბავი. შუადღე ერთიდან სამამდე მისვლაში გადის და იმის ცოდნაში, როდის არ მიხვედხარ.' },
        { t: 'q', en: '“Fast and right are not opposites. Method is the bridge between them.”', ge: '„სწრაფი და სწორი საპირისპირო არ არის. მეთოდი მათ შორის ხიდია.“' }
      ]
    ],
    online: [
      [
        { t: 'p', en: 'The latest online edition is live. It collects the week’s reporting in one place — the desks, the long reads, the radio and the photo galleries — for readers who would rather have it gathered than chase it across the site.', ge: 'უახლესი ონლაინ ნომერი გამოქვეყნდა. ის კვირის მასალას ერთ ადგილას აგროვებს — რუბრიკები, ვრცელი მასალები, რადიო და ფოტოგალერეები — მკითხველისთვის, რომელსაც ურჩევნია, ის თავმოყრილი ჰქონდეს, ვიდრე საიტზე დასდიოს.' },
        { t: 'p', en: 'The online edition is free, updates every week, and is made entirely by students. Read it here, or follow the desks directly — both lead to the same newsroom.', ge: 'ონლაინ ნომერი უფასოა, ყოველკვირა ახლდება და მთლიანად სტუდენტების მიერ კეთდება. წაიკითხეთ აქ, ან მიჰყევით რუბრიკებს პირდაპირ — ორივე ერთსა და იმავე რედაქციამდე მიდის.' }
      ]
    ]
  };

  Object.keys(window.MEDIA.columns || {}).forEach(function (key) {
    window.MEDIA.columns[key].forEach(function (c, i) {
      c.id = 'col-' + key + '-' + i;
      c.cats = ['print'];
      c.read = c.read || 3;
      c.img = c.img || 'assets/photos/notebook-pink.png';
      if (COL[key] && COL[key][i]) c.body = COL[key][i];
    });
  });

  /* Flat index so the single-article page can resolve a story OR a column. */
  window.MEDIA_INDEX = {};
  window.MEDIA.stories.forEach(function (s) { window.MEDIA_INDEX[s.id] = s; });
  Object.keys(window.MEDIA.columns || {}).forEach(function (key) {
    window.MEDIA.columns[key].forEach(function (c) { window.MEDIA_INDEX[c.id] = c; });
  });
})();
