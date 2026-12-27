/* IBSU G (after the Course of Empire template): texts and their places on the timeline, in English and Georgian.
   Everything a non-developer may want to edit lives in this file.

   `at(id, sec)` is a moment: `sec` seconds into the part called `id`. The parts are
   hero · in (the flight to the frame) · ch1 · ch2 · ch3 · out (back into the hall, now in the evening) · finale · return.
   Seconds are seconds of film, so a text that starts at at('ch2', 5.9) appears on the frame 5.9 s into chapter II.
   Film content: ch1 over the bridge, up the stairs to the five gateways, then up into the sky;
   ch2 down from the sky into the library, then out into the courtyard;
   ch3 to the graduation stairs, then back out to the whole evening painting. */

/* Words of the page itself (header, preloader, buttons, rail, overlay), by language. */
export const UI = {
  en: {
    lang: 'GE', langLabel: 'Switch to Georgian', htmlLang: 'en',
    title: 'Four Years at IBSU — International Black Sea University, Tbilisi',
    description: 'Three chapters. One university. Four years in a single scroll.',
    preTop: 'IBSU, Tbilisi, since 1995', name: 'Four Years<br>at IBSU', logoLabel: 'Four Years at IBSU — back to start',
    enter: 'Enter', soundOn: 'Sound [on]', soundOff: 'Sound [off]', hint: 'Best on a large screen. Scroll slowly.',
    status: ['Choosing', 'Studying', 'Graduating'], failed: 'Could not load',
    scrollTo: 'Scroll to', stepInside: 'step inside', watchAgain: 'watch again',
    again: 'Watch again', site: 'Open the IBSU site', cardLabel: 'View the painting',
    close: 'Close', view: 'Click to view', chapters: 'Chapters',
    rail: [['I/III — Morning', 'Year one<br>The choice'], ['II/III — Noon', 'The years<br>of study'], ['III/III — Evening', 'Graduation<br>The way out']],
    note: 'This painting was made for this page. The film you scrolled through grows out of it.',
    touch: 'Please do not touch!', noGl: 'This page needs WebGL 2.<br>Open it in a current browser.',
  },
  ka: {
    lang: 'EN', langLabel: 'Switch to English', htmlLang: 'ka',
    title: 'ოთხი წელი IBSU-ში — შავი ზღვის საერთაშორისო უნივერსიტეტი, თბილისი',
    description: 'სამი თავი. ერთი უნივერსიტეტი. ოთხი წელი ერთ სქროლში.',
    preTop: 'IBSU, თბილისი, 1995 წლიდან', name: 'ოთხი წელი<br>IBSU-ში', logoLabel: 'ოთხი წელი IBSU-ში — დასაწყისში დაბრუნება',
    enter: 'შესვლა', soundOn: 'ხმა [ჩართ.]', soundOff: 'ხმა [გამორთ.]', hint: 'დიდ ეკრანზე უკეთ ჩანს. ნელა დასქროლე.',
    status: ['არჩევანი', 'სწავლა', 'გამოსაშვები'], failed: 'ვერ ჩაიტვირთა',
    scrollTo: 'დასქროლე და', stepInside: 'შედი შიგნით', watchAgain: 'ნახე თავიდან',
    again: 'თავიდან ნახვა', site: 'IBSU-ს საიტის გახსნა', cardLabel: 'ნახატის ნახვა',
    close: 'დახურვა', view: 'დააჭირე სანახავად', chapters: 'თავები',
    rail: [['I/III — დილა', 'პირველი წელი<br>არჩევანი'], ['II/III — შუადღე', 'სწავლის<br>წლები'], ['III/III — საღამო', 'გამოსაშვები<br>გზა გარეთ']],
    note: 'ეს ნახატი ამ გვერდისთვის შეიქმნა. ფილმი, რომელიც ახლა ჩაიარე, მისგან იზრდება.',
    touch: 'გთხოვთ, ხელს ნუ ახლებთ!', noGl: 'ამ გვერდს WebGL 2 სჭირდება.<br>გახსენი ახალი ბრაუზერით.',
  },
};

const T = {
  en: {
    ch: [
      {
        caption: 'I/III, The choice', year: 'Chapter I', title: 'The choice',
        label: ['Five schools', 'One campus', 'Tbilisi, Georgia'],
        alt: 'Painting: a student on a sunlit terrace before five arched gateways of a university.',
        text: [
          'Five gateways, five schools: Business; Computer Science and Architecture; Law and State Governance; Medicine; Education, Humanities and Social Sciences.',
          'International Black Sea University has taught in English since 1995. Every programme starts with this choice.',
        ],
      },
      {
        caption: 'II/III, The years', year: 'Chapter II', title: 'The years',
        label: ['Lectures in English', 'Library and campus', 'Tbilisi, Georgia'],
        alt: 'Painting: students reading at long tables in a tall, sunlit library.',
        text: [
          'Long tables, tall windows, books in several languages. Lectures, seminars and evenings of study.',
          'Between classes: the courtyard, friends from Georgia and from abroad, clubs and exchanges.',
        ],
      },
      {
        caption: 'III/III, The way out', year: 'Chapter III', title: 'The way out',
        label: ['Graduation', 'The world beyond', 'Tbilisi, Georgia'],
        alt: 'Painting: graduates throwing their caps into the air on the university stairs at sunset.',
        text: [
          'Caps in the air on the same stairs where the first day began.',
          'A degree taught in English, and a city to come back to.',
        ],
      },
    ],
    hero: { label: 'International Black Sea University', title: 'Four Years<br>at IBSU', body: 'Three chapters. One university. Four years in a single scroll.' },
    city: { label: 'Chapter I · The choice', title: 'Over the river,<br>a city of learning', body: 'Old Tbilisi below, the Caucasus beyond. Georgia’s first English-language university waits at the end of the bridge.' },
    gates: { label: 'Chapter I · The choice', title: 'Five schools', body: 'Business. Computer Science and Architecture. Law and State Governance. Medicine. Education, Humanities and Social Sciences. One of them is yours.' },
    sky: 'Then the years begin.',
    library: { label: 'Chapter II · The years', title: 'The library', body: 'Lectures in English, long evenings over books, and teachers who know your name.' },
    yard: { label: 'Chapter II · The years', title: 'The courtyard', body: 'Friends from Georgia and from abroad, clubs, exchanges, and the talks between classes.' },
    soon: 'And then, sooner than you think,',
    grad: { label: 'Chapter III · The way out', title: 'Graduation', body: 'Caps in the air on the stairs where it all started.' },
    world: { label: 'Chapter III · The way out', title: 'The world beyond', body: 'A degree taught in English, and a city you will always come back to.' },
    finale: { label: 'International Black Sea University', title: 'Your story starts <br class="wide">with one choice.', body: 'Programmes, tuition, grants and admission steps are on the IBSU site.' },
  },
  ka: {
    ch: [
      {
        caption: 'I/III, არჩევანი', year: 'თავი I', title: 'არჩევანი',
        label: ['ხუთი სკოლა', 'ერთი კამპუსი', 'თბილისი, საქართველო'],
        alt: 'ნახატი: სტუდენტი მზიან ტერასაზე, უნივერსიტეტის ხუთი თაღოვანი კარიბჭის წინ.',
        text: [
          'ხუთი კარიბჭე, ხუთი სკოლა: ბიზნესი; კომპიუტერული მეცნიერება და არქიტექტურა; სამართალი და სახელმწიფო მმართველობა; მედიცინა; განათლება, ჰუმანიტარული და სოციალური მეცნიერებები.',
          'შავი ზღვის საერთაშორისო უნივერსიტეტი 1995 წლიდან ინგლისურ ენაზე ასწავლის. ყველა პროგრამა ამ არჩევანით იწყება.',
        ],
      },
      {
        caption: 'II/III, წლები', year: 'თავი II', title: 'წლები',
        label: ['ლექციები ინგლისურად', 'ბიბლიოთეკა და კამპუსი', 'თბილისი, საქართველო'],
        alt: 'ნახატი: სტუდენტები გრძელ მაგიდებთან კითხულობენ მაღალ, მზიან ბიბლიოთეკაში.',
        text: [
          'გრძელი მაგიდები, მაღალი ფანჯრები, წიგნები სხვადასხვა ენაზე. ლექციები, სემინარები და სწავლის საღამოები.',
          'ლექციებს შორის: ეზო, მეგობრები საქართველოდან და სხვა ქვეყნებიდან, კლუბები და გაცვლითი პროგრამები.',
        ],
      },
      {
        caption: 'III/III, გზა გარეთ', year: 'თავი III', title: 'გზა გარეთ',
        label: ['გამოსაშვები', 'სამყარო გარეთ', 'თბილისი, საქართველო'],
        alt: 'ნახატი: კურსდამთავრებულები მზის ჩასვლისას უნივერსიტეტის კიბეებზე ქუდებს ჰაერში ისვრიან.',
        text: [
          'ქუდები ჰაერში, იმავე კიბეებზე, სადაც პირველი დღე დაიწყო.',
          'ინგლისურ ენაზე მიღებული ხარისხი და ქალაქი, სადაც ყოველთვის დაბრუნდები.',
        ],
      },
    ],
    hero: { label: 'შავი ზღვის საერთაშორისო უნივერსიტეტი', title: 'ოთხი წელი<br>IBSU-ში', body: 'სამი თავი. ერთი უნივერსიტეტი. ოთხი წელი ერთ სქროლში.' },
    city: { label: 'თავი I · არჩევანი', title: 'მდინარის თავზე,<br>ცოდნის ქალაქი', body: 'ქვემოთ ძველი თბილისია, შორს კავკასიონი. ხიდის ბოლოს საქართველოს პირველი ინგლისურენოვანი უნივერსიტეტი გელოდება.' },
    gates: { label: 'თავი I · არჩევანი', title: 'ხუთი სკოლა', body: 'ბიზნესი. კომპიუტერული მეცნიერება და არქიტექტურა. სამართალი და სახელმწიფო მმართველობა. მედიცინა. განათლება, ჰუმანიტარული და სოციალური მეცნიერებები. ერთ-ერთი შენია.' },
    sky: 'მერე წლები იწყება.',
    library: { label: 'თავი II · წლები', title: 'ბიბლიოთეკა', body: 'ლექციები ინგლისურად, გრძელი საღამოები წიგნებთან და ლექტორები, რომლებმაც შენი სახელი იციან.' },
    yard: { label: 'თავი II · წლები', title: 'ეზო', body: 'მეგობრები საქართველოდან და სხვა ქვეყნებიდან, კლუბები, გაცვლითი პროგრამები და საუბრები ლექციებს შორის.' },
    soon: 'და მერე, ვიდრე მიხვდები,',
    grad: { label: 'თავი III · გზა გარეთ', title: 'გამოსაშვები', body: 'ქუდები ჰაერში, იმ კიბეებზე, სადაც ყველაფერი დაიწყო.' },
    world: { label: 'თავი III · გზა გარეთ', title: 'სამყარო გარეთ', body: 'ინგლისურ ენაზე მიღებული ხარისხი და ქალაქი, სადაც ყოველთვის დაბრუნდები.' },
    finale: { label: 'შავი ზღვის საერთაშორისო უნივერსიტეტი', title: 'შენი ისტორია <br class="wide">ერთი არჩევანით იწყება.', body: 'პროგრამები, სწავლის საფასური, გრანტები და ჩაბარების ნაბიჯები IBSU-ს საიტზეა.' },
  },
};

export function buildContent(at, end, lang = 'en') {
  const t = T[lang] || T.en;
  /* ---- Chapters (card, rail, overlay) ---- */
  const bounds = [[at('ch1', 0.35), at('ch2')], [at('ch2'), at('ch3')], [at('ch3'), at('out')]];
  const CHAPTERS = t.ch.map((c, i) => ({
    start: bounds[i][0], end: bounds[i][1],
    cardCaption: c.caption,
    thumb: `assets/paintings/ch${i + 1}-thumb.webp`,
    overlay: { year: c.year, title: c.title, label: c.label, image: `assets/paintings/ch${i + 1}.webp`, alt: c.alt, text: c.text },
  }));

  /* Card is hidden while the camera is between paintings. */
  const CARD_RANGES = [
    [at('ch1', 0.9), at('ch1', 7.4)],
    [at('ch2', 1.3), at('ch2', 8.4)],
    [at('ch3', 3.4), at('ch3', 8.8)],
  ];

  /* Rail is visible from the first painting to the way out. */
  const RAIL_RANGE = [at('ch1', 0.35), at('out', 0.4)];

  /* ---- Scenes (texts over the film) ----
     type 'title'  : small label + big title bottom left, paragraph on the right
     type 'center' : one line in the middle of the screen
     width         : paragraph width in design pixels (1440 grid)
     phoneWidth    : its width on a phone (390 grid), where every paragraph sits in the middle of the screen
     <br class="wide"> in a title breaks the line on a computer only */
  const W = lang === 'ka' ? 276 : 244;   // Georgian words are longer
  const SCENES = [
    { id: 'hero', type: 'title', ranges: [[0, at('in', 1.6)], [at('return', 4.84), end + 1]], ...t.hero, width: W, phoneWidth: 240 },
    { id: 'ch1', type: 'title', range: [at('ch1', 0.9), at('ch1', 3.2)], ...t.city, width: W, phoneWidth: 320 },
    { id: 'gates', type: 'title', range: [at('ch1', 3.6), at('ch1', 6.6)], ...t.gates, width: W, phoneWidth: 320 },
    { id: 'sky', type: 'center', range: [at('ch1', 8.6), at('ch2', 0.5)], text: t.sky, phoneWidth: 300 },
    { id: 'ch2', type: 'title', range: [at('ch2', 1.3), at('ch2', 4.6)], ...t.library, width: W, phoneWidth: 320 },
    { id: 'yard', type: 'title', range: [at('ch2', 5.8), at('ch2', 8.4)], ...t.yard, width: W, phoneWidth: 320 },
    { id: 'soon', type: 'center', range: [at('ch2', 8.6), at('ch3', 2.6)], text: t.soon, phoneWidth: 260 },
    { id: 'ch3', type: 'title', range: [at('ch3', 3.4), at('ch3', 6.0)], ...t.grad, width: W, phoneWidth: 320 },
    { id: 'world', type: 'title', range: [at('ch3', 6.4), at('ch3', 8.8)], ...t.world, width: W, phoneWidth: 320 },
    {
      id: 'finale', type: 'title', range: [at('out', 3.9), at('return', 0.55)], ...t.finale, width: W, phoneWidth: 320,
      bodyRange: [at('out', 3.9), at('finale', 3.1)],   // paragraph gives way to the buttons
    },
  ];

  /* "Open the IBSU site" and "Watch again" are offered in the evening hall. Scrolling on does the same as Watch again. */
  const AGAIN_RANGE = [at('finale', 3.1), at('return', 0.55)];

  /* How long the button takes to play the return to the first hall, in milliseconds. */
  const AGAIN_MS = 5200;

  /* The scroll hint reads "watch again" from the way out of the last painting until the first hall is back. */
  const HINT_AGAIN_RANGE = [at('out', 3.9), at('return', 4.84)];

  /* The painting may not be touched: where the cursor says so (the two halls at rest). */
  const TOUCH_RANGES = [[0, at('in', 1.2)], [at('out', 4.2), at('return', 0.9)], [at('return', 4.84), end + 1]];

  return { CHAPTERS, CARD_RANGES, RAIL_RANGE, SCENES, AGAIN_RANGE, AGAIN_MS, HINT_AGAIN_RANGE, TOUCH_RANGES };
}
