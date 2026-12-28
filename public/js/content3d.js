/* IBSU G (after the Course of Empire template): texts and their places on the timeline, in English and Georgian.
   Everything a non-developer may want to edit lives in this file.

   `at(id, sec)` is a moment: `sec` seconds into the part called `id`. The parts are
   hero · in (the flight to the frame) · ch1 · ch2 · ch3 · out (into the screen) · finale (the IBSU site) · return.
   Seconds are seconds of film, so a text that starts at at('ch2', 5.9) appears on the frame 5.9 s into chapter II.
   Film content (round 4, the owner's shot list): ch1 the yard and the book, into the book: football, a turn to the
   right, two friends; ch2 up into the school picture, the classroom, low between the desks, into the satchel, the
   family photo, the birthday cake; ch3 the candles blown out, into the flame, the two of them grown up before IBSU,
   fingertips, up the stairs, the hall with the screen. Then the camera goes into the screen: the IBSU site. */

/* Words of the page itself (header, preloader, buttons, rail, overlay), by language. */
export const UI = {
  en: {
    lang: 'GE', langLabel: 'Switch to Georgian', htmlLang: 'en',
    title: 'The Road to IBSU — International Black Sea University, Tbilisi',
    description: 'A boy, a girl and one book: three chapters, from a school yard to the stairs of IBSU.',
    preTop: 'IBSU, Tbilisi, since 1995', name: 'The Road<br>to IBSU', logoLabel: 'The Road to IBSU — back to start',
    enter: 'Enter', soundOn: 'Sound [on]', soundOff: 'Sound [off]', hint: 'Best on a large screen. Scroll slowly.',
    status: ['Childhood', 'School', 'IBSU'], failed: 'Could not load',
    scrollTo: 'Scroll to', stepInside: 'step inside', watchAgain: 'watch again',
    again: 'Watch again', site: 'Open the IBSU site', cardLabel: 'View the painting',
    close: 'Close', view: 'Tap to view', chapters: 'Chapters',
    rail: [['I/III — Childhood', 'The first<br>book'], ['II/III — School', 'Desks and<br>birthdays'], ['III/III — IBSU', 'Up the stairs<br>to IBSU']],
    note: 'This painting was made for this page. The film you scrolled through grows out of it.',
    touch: 'Please do not touch!', noGl: 'This page needs WebGL 2.<br>Open it in a current browser.',
  },
  ka: {
    lang: 'EN', langLabel: 'Switch to English', htmlLang: 'ka',
    title: 'გზა IBSU-მდე — შავი ზღვის საერთაშორისო უნივერსიტეტი, თბილისი',
    description: 'ბიჭი, გოგო და ერთი წიგნი: სამი თავი, სკოლის ეზოდან IBSU-ს კიბემდე.',
    preTop: 'IBSU, თბილისი, 1995 წლიდან', name: 'გზა<br>IBSU-მდე', logoLabel: 'გზა IBSU-მდე — დასაწყისში დაბრუნება',
    enter: 'შესვლა', soundOn: 'ხმა [ჩართ.]', soundOff: 'ხმა [გამორთ.]', hint: 'დიდ ეკრანზე უკეთ ჩანს. ნელა დასქროლე.',
    status: ['ბავშვობა', 'სკოლა', 'IBSU'], failed: 'ვერ ჩაიტვირთა',
    scrollTo: 'დასქროლე და', stepInside: 'შედი შიგნით', watchAgain: 'ნახე თავიდან',
    again: 'თავიდან ნახვა', site: 'IBSU-ს საიტის გახსნა', cardLabel: 'ნახატის ნახვა',
    close: 'დახურვა', view: 'დააჭირე სანახავად', chapters: 'თავები',
    rail: [['I/III — ბავშვობა', 'პირველი<br>წიგნი'], ['II/III — სკოლა', 'მერხები და<br>დაბადების დღეები'], ['III/III — IBSU', 'კიბით<br>IBSU-მდე']],
    note: 'ეს ნახატი ამ გვერდისთვის შეიქმნა. ფილმი, რომელიც ახლა ჩაიარე, მისგან იზრდება.',
    touch: 'ხელს ნუ ახლებთ!', noGl: 'ამ გვერდს WebGL 2 სჭირდება.<br>გახსენი ახალი ბრაუზერით.',
  },
};

const T = {
  en: {
    ch: [
      {
        caption: 'I/III, Childhood', year: 'Chapter I', title: 'Childhood',
        label: ['A yard', 'One book', 'Two friends'],
        alt: 'Painting: a boy in blue and a girl in red reading one book together on a bench in a Renaissance courtyard.',
        text: [
          'The whole film grows out of this painting: a yard, a bench and one book read by two.',
          'Inside the book: football in the street, a turn to the right, and a friend at your side.',
        ],
      },
      {
        caption: 'II/III, School', year: 'Chapter II', title: 'School',
        label: ['Desks', 'A satchel', 'Birthdays'],
        alt: 'Painting: a vaulted Renaissance classroom with rows of wooden desks and a satchel by a bench.',
        text: [
          'Rows of desks under a painted vault. A satchel, a family photo, candles on a cake.',
          'One wish every year. One year the wish has a name.',
        ],
      },
      {
        caption: 'III/III, IBSU', year: 'Chapter III', title: 'IBSU',
        label: ['International Black Sea University', 'Five schools', 'Tbilisi, Georgia'],
        alt: 'Painting: the young man in blue and the young woman in red touch fingertips at the foot of the stairs of the university.',
        text: [
          'The flame of the last candle opens onto the university: the two of them, grown up, at the foot of its stairs.',
          'Five schools teach in English here: Business; Computer Science and Architecture; Law and State Governance; Medicine; Education, Humanities and Social Sciences.',
        ],
      },
    ],
    hero: { label: 'International Black Sea University', title: 'The Road<br>to IBSU', body: 'A boy, a girl and one book. Three chapters, from a school yard to the university stairs.' },
    yard: { label: 'Chapter I · Childhood', title: 'It starts<br>with a book', body: 'A bench in the yard, two children and one book they read together.' },
    ball: { label: 'Chapter I · Childhood', title: 'The first team', body: 'Inside the book: a football, a game in the street, a goal that everyone remembers.' },
    friends: { label: 'Chapter I · Childhood', title: 'Friends', body: 'The friend at your side then is often the one at your side later.' },
    school: 'Then school begins.',
    classroom: { label: 'Chapter II · School', title: 'The classroom', body: 'Rows of desks, a satchel under the bench and the first poems you learn by heart.' },
    birthday: { label: 'Chapter II · School', title: 'Birthdays', body: 'A family photo in the satchel. Candles on a cake, and one wish every year.' },
    wish: 'One year the wish has a name.',
    ibsu: { label: 'Chapter III · IBSU', title: 'IBSU', body: 'Five schools: Business; Computer Science and Architecture; Law and State Governance; Medicine; Education. Taught in English since 1995.' },
    stairs: { label: 'Chapter III · IBSU', title: 'Up the stairs', body: 'Side by side, up the stairs and into the hall. The rest is on the screen.' },
    screen: 'Your chapter starts here.',
  },
  ka: {
    ch: [
      {
        caption: 'I/III, ბავშვობა', year: 'თავი I', title: 'ბავშვობა',
        label: ['ეზო', 'ერთი წიგნი', 'ორი მეგობარი'],
        alt: 'ნახატი: ცისფერში ჩაცმული ბიჭი და წითელში ჩაცმული გოგო რენესანსის ეზოში, სკამზე ერთ წიგნს ერთად კითხულობენ.',
        text: [
          'მთელი ფილმი ამ ნახატიდან იზრდება: ეზო, სკამი და ერთი წიგნი, რომელსაც ორნი კითხულობენ.',
          'წიგნის შიგნით: ფეხბურთი ქუჩაში, მოსახვევი მარჯვნივ და მეგობარი გვერდით.',
        ],
      },
      {
        caption: 'II/III, სკოლა', year: 'თავი II', title: 'სკოლა',
        label: ['მერხები', 'ჩანთა', 'დაბადების დღეები'],
        alt: 'ნახატი: რენესანსის თაღოვანი საკლასო ოთახი ხის მერხების რიგებით და ჩანთით სკამთან.',
        text: [
          'მერხების რიგები მოხატული თაღის ქვეშ. ჩანთა, ოჯახის სურათი, სანთლები ტორტზე.',
          'ყოველ წელს ერთი სურვილი. ერთ წელს სურვილს სახელი აქვს.',
        ],
      },
      {
        caption: 'III/III, IBSU', year: 'თავი III', title: 'IBSU',
        label: ['შავი ზღვის საერთაშორისო უნივერსიტეტი', 'ხუთი სკოლა', 'თბილისი, საქართველო'],
        alt: 'ნახატი: ცისფერში ჩაცმული ჭაბუკი და წითელში ჩაცმული ქალიშვილი უნივერსიტეტის კიბის ძირში თითებით ეხებიან ერთმანეთს.',
        text: [
          'ბოლო სანთლის ალი უნივერსიტეტზე იხსნება: ისინი უკვე გაზრდილები არიან და მის კიბესთან დგანან.',
          'აქ ხუთი სკოლა ინგლისურ ენაზე ასწავლის: ბიზნესი; კომპიუტერული მეცნიერება და არქიტექტურა; სამართალი და სახელმწიფო მმართველობა; მედიცინა; განათლება, ჰუმანიტარული და სოციალური მეცნიერებები.',
        ],
      },
    ],
    hero: { label: 'შავი ზღვის საერთაშორისო უნივერსიტეტი', title: 'გზა<br>IBSU-მდე', body: 'ბიჭი, გოგო და ერთი წიგნი. სამი თავი, სკოლის ეზოდან უნივერსიტეტის კიბემდე.' },
    yard: { label: 'თავი I · ბავშვობა', title: 'ყველაფერი<br>წიგნით იწყება', body: 'სკამი ეზოში, ორი ბავშვი და ერთი წიგნი, რომელსაც ერთად კითხულობენ.' },
    ball: { label: 'თავი I · ბავშვობა', title: 'პირველი გუნდი', body: 'წიგნის შიგნით ფეხბურთია: თამაში ქუჩაში და გოლი, რომელიც ყველას ახსოვს.' },
    friends: { label: 'თავი I · ბავშვობა', title: 'მეგობრები', body: 'ვინც მაშინ გვერდით გიდგას, ხშირად მერეც გვერდით გრჩება.' },
    school: 'მერე სკოლა იწყება.',
    classroom: { label: 'თავი II · სკოლა', title: 'საკლასო ოთახი', body: 'მერხების რიგები, ჩანთა სკამის ქვეშ და პირველი ლექსები, რომლებიც ზეპირად ისწავლე.' },
    birthday: { label: 'თავი II · სკოლა', title: 'დაბადების დღეები', body: 'ჩანთაში ოჯახის სურათია. ტორტზე სანთლები და ყოველ წელს ერთი სურვილი.' },
    wish: 'ერთ წელს სურვილს სახელი აქვს.',
    ibsu: { label: 'თავი III · IBSU', title: 'IBSU', body: 'ხუთი სკოლა: ბიზნესი; კომპიუტერული მეცნიერება და არქიტექტურა; სამართალი და სახელმწიფო მმართველობა; მედიცინა; განათლება. სწავლება ინგლისურად, 1995 წლიდან.' },
    stairs: { label: 'თავი III · IBSU', title: 'კიბით ზემოთ', body: 'გვერდიგვერდ, კიბეზე და დარბაზში. დანარჩენი ეკრანზეა.' },
    screen: 'შემდეგი თავი შენია.',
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

  /* Card is shown while the chapter's painting (the yard, the classroom, IBSU) is on screen. */
  const CARD_RANGES = [
    [at('ch1', 0.6), at('ch1', 3.4)],
    [at('ch2', 8.4), at('ch2', 12.2)],
    [at('ch3', 8.6), at('ch3', 11.4)],
  ];

  /* Rail is visible from the first painting until the camera goes into the screen. */
  const RAIL_RANGE = [at('ch1', 0.35), at('out', 0.4)];

  /* ---- Scenes (texts over the film) ----
     type 'title'  : small label + big title bottom left, paragraph on the right
     type 'center' : one line in the middle of the screen
     width         : paragraph width in design pixels (1440 grid)
     phoneWidth    : its width on a phone (390 grid), where every paragraph sits in the middle of the screen
     <br class="wide"> in a title breaks the line on a computer only
     strong        : the title sits over the cream book page, so it gets a heavier label and a stronger dark halo
     bodyAt 'table': the paragraph sits over the table (computer) or above the heads (portrait), clear of the faces
     at 'top'      : the centre line sits above the children's heads instead of across their faces */
  const W = lang === 'ka' ? 276 : 244;   // Georgian words are longer
  const SCENES = [
    { id: 'hero', type: 'title', ranges: [[0, at('in', 1.6)], [at('return', 4.84), end + 1]], ...t.hero, width: W, phoneWidth: 240 },
    { id: 'yard', type: 'title', range: [at('ch1', 0.6), at('ch1', 3.0)], ...t.yard, width: W, phoneWidth: 320, strong: true },
    { id: 'ball', type: 'title', range: [at('ch1', 5.2), at('ch1', 8.0)], ...t.ball, width: W, phoneWidth: 320 },
    { id: 'friends', type: 'title', range: [at('ch1', 8.8), at('ch1', 11.2)], ...t.friends, width: W, phoneWidth: 320 },
    { id: 'school', type: 'center', range: [at('ch1', 11.5), at('ch2', 1.4)], text: t.school, phoneWidth: 300 },
    { id: 'classroom', type: 'title', range: [at('ch2', 8.4), at('ch2', 12.2)], ...t.classroom, width: W, phoneWidth: 320 },
    { id: 'birthday', type: 'title', range: [at('ch2', 16.4), at('ch2', 19.4)], ...t.birthday, width: W, phoneWidth: 320, bodyAt: 'table' },
    { id: 'wish', type: 'center', range: [at('ch2', 19.6), at('ch3', 2.2)], text: t.wish, phoneWidth: 280, at: 'top' },
    { id: 'ibsu', type: 'title', range: [at('ch3', 8.6), at('ch3', 11.4)], ...t.ibsu, width: W, phoneWidth: 320 },
    { id: 'stairs', type: 'title', range: [at('ch3', 11.8), at('ch3', 14.6)], ...t.stairs, width: W, phoneWidth: 320 },
    { id: 'screen', type: 'center', range: [at('out', 0.2), at('out', 1.8)], text: t.screen, phoneWidth: 280 },
  ];

  /* The IBSU site is on screen (and can be used) from here; "Watch again" sits in its corner. */
  const AGAIN_RANGE = [at('finale', 0), at('return', 0.55)];

  /* How long the button takes to play the return to the first hall, in milliseconds. */
  const AGAIN_MS = 5200;

  /* The scroll hint reads "watch again" from the screen until the first hall is back. */
  const HINT_AGAIN_RANGE = [at('out', 3.9), at('return', 4.84)];

  /* The painting may not be touched: where the cursor says so (the hall at rest). */
  const TOUCH_RANGES = [[0, at('in', 1.2)], [at('return', 4.84), end + 1]];

  return { CHAPTERS, CARD_RANGES, RAIL_RANGE, SCENES, AGAIN_RANGE, AGAIN_MS, HINT_AGAIN_RANGE, TOUCH_RANGES };
}
