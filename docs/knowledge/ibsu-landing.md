# IBSU Landing: სესიის შეჯამება

> გადაცემის თარიღი: 2026-12-07. დოკუმენტი შედგენილია repo-სა და git ისტორიაზე დაყრდნობით (`git log`, ფაილები, GitHub Actions runs). სადაც ინფორმაცია ვერ გადავამოწმე, წერია „უცნობია“.

---

## 0. პროექტის ბარათი

### Repo და branch-ები
- **Repo:** `easyvibesuxui-sketch/IBSU-Landing` (public). https://github.com/easyvibesuxui-sketch/IBSU-Landing
- **Default branch:** `claude/ibsu-landing-c`. მომხმარებელმა ის GitHub-ის settings-ში დააყენა.
- **Branch-ები.** თითოეული branch ცალკე, დამოუკიდებელი ვერსიაა. ისინი ერთმანეთში არ ერთიანდება.

| Branch | ვერსია | რა არის | ბოლო commit |
|---|---|---|---|
| `claude/nifty-heisenberg-aqmakx` | **A** | პირველი ვერსია: Pixar სტილის ისტორია, ჰორიზონტალური სიარული, 4 კლიპი. აქვეა საერთო deploy workflow `pages.yml`. **ხელუხლებელია** (იხ. §3). | `589c475` Pages: also build C (claude/ibsu-landing-c) at /c/ |
| `claude/ibsu-landing-b` | **B** | A-ს ჰორიზონტალური ისტორია, გადაწყვეტილი წერტილებიანი ლურჯი ჰოლოგრამის სტილში. მობილურზე ბოლოს ტელეფონი ჩანს. | `0810e2f` B: hologram phone ending on mobile |
| `claude/ibsu-landing-c` | **C** | **ყველაზე ახალი და აქტიური.** ახალი ისტორია: ბიჭი, გოგო და ციცინათელა (Pixar / Inside Out სტილი). | `6802dea` C story: shorter, even scroll steps with clean resting frames, და ამ დოკუმენტის commit |

- **ყველაზე ახალი branch:** `claude/ibsu-landing-c`. სამუშაო ამ branch-ზე უნდა გაგრძელდეს.
- B და C A-დან განშტოვდა:
  - B-ს merge-base: `246a0bf`
  - C-ს merge-base: `355f299`

### Pull request-ები
- **ღია ან დახურული PR არ არსებობს.** `GET /pulls?state=all` აბრუნებს 0-ს. ყველა ცვლილება პირდაპირ branch-ებზე push-ით შევიდა.

### Live ბმულები
- **A:** https://easyvibesuxui-sketch.github.io/IBSU-Landing/
- **B:** https://easyvibesuxui-sketch.github.io/IBSU-Landing/b/
- **C:** https://easyvibesuxui-sketch.github.io/IBSU-Landing/c/
- ბოლო წარმატებული deploy: 2026-11-16, run „Deploy to GitHub Pages“, conclusion `success`.
- სამივე GitHub Pages-ზეა. Vercel, Netlify ან სხვა ჰოსტინგი არ გამოყენებულა.
- **Figma:** ამ პროექტში Figma არ გამოყენებულა, ბმულები და node id-ები არ არსებობს.
- **ოფიციალური საიტი, რომელზეც CTA მიდის:** https://ibsu.edu.ge/

### Tech stack
- **Vite 8:** `base: './'`, ფარდობითი გზები, ამიტომ build `/IBSU-Landing/c/`-ის მსგავს ქვე-გზაზეც მუშაობს.
- **Vanilla JS:** ES modules, framework-ის გარეშე.
- **Scroll და ანიმაცია:** GSAP 3 (`gsap`, `ScrollTrigger`) და Lenis 1.3 (smooth scroll).
- **ფონტები:** `@fontsource`-ით, თვითონ ჰოსტირებული: Hanken Grotesk, Source Serif 4, Noto Sans/Serif Georgian, Spline Sans Mono.
- **Dev-only:**
  - `ffmpeg-static`: მედიის encode.
  - `playwright`: ვიზუალური შემოწმება.
- **Node:** 22. CI და container ორივე `v22.x`-ზეა.

### გაშვება, build და ტესტი
```bash
git clone https://github.com/easyvibesuxui-sketch/IBSU-Landing && cd IBSU-Landing
git checkout claude/ibsu-landing-c
npm ci                     # PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 if no browser download is wanted
npm run dev                # local dev (Vite)
npm run build              # → dist/
npm run preview -- --port 4174 --strictPort   # serve the built site at http://localhost:4174/
npm run encode             # assets-src/ → public/media/ (needed only after changing clips/keyframes/memories)
```

- **ავტომატური unit ტესტები არ არის.** შემოწმება ვიზუალურად ხდება, Playwright-ით:
  - `node scripts/shots.mjs <output-dir>` იღებს სქრინშოთებს desktop (1440×900) და mobile (390×844) ზომებზე, ისტორიის 8/45/88/100%-ზე და ყველა სექციაზე. მუშაობისთვის `vite preview` უნდა ეშვებოდეს 4174 პორტზე. Chromium-ის გზა იწერება `CHROME_PATH`-ში, default არის `/opt/pw-browsers/chromium`.
  - URL-ის `?snap=0` თიშავს „sticky“ სქროლს, რაც სქრინშოთების ტესტებისთვის გამოსადეგია.
  - `?lang=ka` ან `?lang=en` ირჩევს ენას.
- **Deploy:** ავტომატურია.
  - Push `claude/ibsu-landing-c`-ზე უშვებს workflow-ს „Rebuild Pages (C)“ (`.github/workflows/trigger-pages.yml`).
  - ის `gh workflow run pages.yml --ref claude/nifty-heisenberg-aqmakx` ბრძანებით იძახებს A branch-ის `pages.yml`-ს.
  - `pages.yml` ააგებს A-ს, B-ს და C-ს და აქვეყნებს შესაბამისად `/`, `/b/` და `/c/` მისამართებზე.

---

## 1. მიზანი: რას ვაკეთებდით და რატომ

**IBSU**-სთვის (International Black Sea University, თბილისი) ვაკეთებთ აბიტურიენტების landing page-ს. მიზანია ემოციური storytelling: სქროლი მართავს ანიმაციურ ვიდეოს (scroll-scrubbed video), სადაც პერსონაჟები ბავშვობიდან 18 წლამდე იზრდებიან და ბოლოს უნივერსიტეტის არჩევანამდე მიდიან.

- **ისტორიის ფინალი:** ლეპტოპის ეკრანზე იხსნება IBSU-ს საიტის ხედი და ჩნდება ერთი CTA, „Apply to IBSU“, რომელიც https://ibsu.edu.ge/-ზე მიდის.
- **ისტორიის შემდეგ:** ჩვეულებრივი სექციები, რეალური IBSU კონტენტით:
  - why
  - programmes
  - admission
  - tuition / grant calculator
  - explore
  - FAQ
  - apply
- **ენები:** ინგლისური და ქართული.

**ვერსია C-ის ბრიფი**, მომხმარებლის სიტყვებით:
- ახალი, დამოუკიდებელი ვერსია, A-ს Pixar სტილში, Inside Out (Emotions) განწყობით, მაღალი ხარისხით.
- გმირები არიან ბიჭი და გოგო. ერთად კითხულობენ წიგნს, იზრდებიან და მოგონებებს ქმნიან. თბილისი ან საქართველო სავალდებულო არ არის.
- კითხვისას წიგნიდან ციცინათელა ამოფრინდება და ბავშვები მას მიჰყვებიან. გარემო მხიარული და მეგობრულია, Pixar-ის სტილში.
- **Key მოგონებები:** პირველი ნაბიჯები, ბაღი, სკოლა, სპორტი.
- **ფინალი:**
  - უნივერსიტეტში ფიქრობენ, სად ჩააბარონ, და ხსნიან ლეპტოპს.
  - ციცინათელა ეკრანზე დაჯდება და ლაქად იქცევა.
  - ლაქა იშლება IBSU-ს საიტად და მთელ ეკრანს ავსებს.
- **ვიდეოს ხასიათი:** რბილი, Pixar სტილის გადასვლები, გამომეტყველი სახეები, მაქსიმალურად რეალისტური ქცევა და არცერთი არაბუნებრივი მოძრაობა.

---

## 2. რა გაკეთდა

### ეკრანები და ფუნქციები (ვერსია C)
1. **Story (pinned, scroll-scrubbed video):** ბლოკის სიმაღლეა `960svh`, ვიდეო გრძელდება დაახლოებით 25.2 წამი და შედგება 5 კლიპისგან (თითო 5.04 წმ). სცენები:
   - **K1:** ბიჭი და გოგო (დაახლოებით 6 წლის) ერთად კითხულობენ წიგნს.
   - **K2:** წიგნიდან ციცინათელა ამოფრინდება და ისინი დგებიან.
   - **K3:** დაახლოებით 10 წლის არიან და ციცინათელას მიჰყვებიან. ფონზე მოგონებების ოთახია, თაროებზე მანათობელი სფეროებით.
   - **K4:** დაახლოებით 14–15 წლის არიან, ზურგჩანთებით.
   - **K5:** 18 წლის არიან, უნივერსიტეტის ჰოლში, დაფით „What will you study?“.
   - **K6:** ხედი მხრებს უკნიდან. ლეპტოპი ღიაა და ეკრანის ცენტრში ციცინათელა ზის.
2. **ჩაპტერების ტექსტები (4):**
   - „Every story starts with a page you share.“
   - „Then a little light shows you the way.“
   - „Every step, a little taller. Every year, a little braver.“
   - „Until the light lands where it all begins.“
   - ქართული ვერსიები `ka.json`-შია.
3. **Memory orbs (4 მოგონება):**
   - პირველი ნაბიჯები (`steps`)
   - ბაღი (`kindergarten`)
   - სკოლის პირველი დღე (`school`)
   - პირველი მატჩი (`sport`)
4. **HUD:** ასაკის მთვლელი (06 → 18) და პროგრესის ზოლი. ასევე „Skip the story“ ღილაკი.
5. **ფინალი (ZOOM → INK → CTA):**
   - კამერა ლეპტოპის ეკრანს უახლოვდება მანამ, სანამ ეკრანი ხედის დაახლოებით 88%-ს არ დაიკავებს. ამ დროს ბავშვების სახეები კიდეებზე ჩანს.
   - შემდეგ ციცინათელადან „მელნის ლაქა“ იშლება: რამდენიმე რბილკიდიანი, არათანაბარი blob.
   - ლაქა აჩენს IBSU-ს საიტის სქრინშოთს სრული ხედით.
   - ბოლოს ჩნდება „Apply to IBSU“ ღილაკი.
6. **Sticky, ნაბიჯ-ნაბიჯ სქროლი:**
   - ყოველი wheel flick ან swipe ზუსტად ერთ „გაჩერებამდე“ მიდის (`SNAP_POINTS`, 12 წერტილი).
   - მოძრაობის სიჩქარე მუდმივია, აჩქარება და დამუხრუჭება რბილია.
   - ყოველ გაჩერებაზე მოკლე პაუზაა.
7. **სექციები ისტორიის შემდეგ:** why, programs (ფილტრი სკოლების მიხედვით), admission steps, tuition (გრანტის კალკულატორი), explore (ტრენინგების marquee), FAQ, apply, footer.
8. **ენის გადამრთველი:** EN ↔ KA. არჩევანი ინახება `localStorage`-ში, key `ibsu-lang`.

### მნიშვნელოვანი ფაილები და ფოლდერები (`claude/ibsu-landing-c`)

| გზა | რას შეიცავს |
|---|---|
| `index.html` | სტრუქტურა. Story stage შეიცავს video-ს, `frames/k1–k6.webp` fallback-ს, `.screen`-ს (საიტის სქრინშოთი), `.screen--glow`-ს და `.screen__firefly`-ს, CTA-ს და HUD-ს. ასევე სექციები: `#why #programs #admission #tuition #explore #faq #apply`. |
| `src/story.js` | ისტორიის მთელი ლოგიკა: timeline-ის კონსტანტები, video scrub, FOCUS pan, ჩაპტერები, orb-ები, ZOOM, INK mask, CTA და `SNAP_POINTS`. |
| `src/main.js` | Lenis, sticky step controller (`CRUISE/RAMP/HOLD`), nav-ის მდგომარეობა, reveal-ები და counter-ები. |
| `src/render.js` | DOM-ს აგებს კონტენტიდან: ჩაპტერებს, orb-ებს, პროგრამებს, კალკულატორს, explore-ს და FAQ-ს. |
| `src/i18n.js` | თარგმანი (`data-i18n`) და `?lang=`. |
| `src/content/en.json`, `ka.json` | მთელი ტექსტი. |
| `src/content/programs.js` | სკოლები, პროგრამები, საფასური, გრანტები და განვადების თვეები. |
| `src/styles/tokens.css`, `base.css`, `sections.css`, `story.css`, `motion.css` | სტილები. |
| `assets-src/clips/c1–c5.mp4` | Kling-ის ორიგინალი კლიპები. |
| `assets-src/keyframes/k1–k6.png` | კლიპების საწყისი და ბოლო კადრები. |
| `assets-src/memories/*.png` | orb-ების სურათები. |
| `assets-src/ref/style*.jpg` | A ვერსიის კადრები, სტილის რეფერენსად. |
| `assets-src/hero-screenshot.png` | IBSU-ს საიტის სქრინშოთის წყარო. |
| `public/media/` | encode-ის შედეგი: `story-{1080,720}.{webm,mp4}`, `frames/*.webp`, `memories/*.webp`, `hero-screenshot.webp` (ხელით გადაკეთებული, იხ. §4) და `campus.webp`. |
| `scripts/encode.mjs` | ffmpeg-ის pipeline, იხ. §4. |
| `scripts/shots.mjs` | Playwright-ის სქრინშოთების script. |
| `.github/workflows/trigger-pages.yml` | C-ზე push-ისას A-ს `pages.yml`-ს იძახებს. |

### C branch-ის commit-ები (ახლიდან ძველისკენ)
```
6802dea C story: shorter, even scroll steps with clean resting frames
87069db C story: slower cruise and strict one-step-per-gesture sticky scenes
5c72e3b C story: steady-speed scene scrolling with smooth ease in/out
cbe86cb C story: sticky scene-by-scene scroll with ease-in-out glides
7156fc2 C ending: open the IBSU site from the screen-filling frame with the friends at the edges
13a801d C ending: zoom into the laptop first, then the firefly ink opens the full IBSU site
8d2aea1 C: hand-shaped hole instead of a cut-out layer; nothing on the girl's side
2f35d69 C: hands and faces in front of the site; round ink on every screen
aa74b89 C: clean repaint where the screenshot's own buttons were
756b68e C: soft, rounded edges for the site on the laptop screen
913f8af C: keep the site on the laptop screen for the whole push-in
7b4c668 C: Pixar boy-and-girl story clips, memory orbs, firefly ink reveal
a6ca357 C: keyframes, five-clip timeline, size-normalising encoder
08bc470 C: memory orbs for first steps, kindergarten, school and sport
fbb2e16 C: firefly ink ending, boy-and-girl story copy
eacbbd5 C: style references from A
e5e2e10 C version: trigger combined Pages build from the C branch
```
A-ს მთავარი commit-ები:
- `d7731c9`: scaffold
- `eaf2e5a`: რეალური IBSU კონტენტი
- `075a53a`: Pixar სტილში გადაკეთება
- `de1b27d`: soft sticky scroll
- `246a0bf`: კლიპი C2-ის ჩანაცვლება
- `355f299`: Pages-ზე A და B
- `589c475`: Pages-ზე C-ის დამატება

B-ს ბოლო commit-ები: `0810e2f`, `c6ec0af`, `cf4d956`, `29f5b32`, `ee7f4b7` (hologram restyle).

---

## 3. გადაწყვეტილებები და მიზეზები (მომხმარებლის წესები და პრეფერენციები)

**მომხმარებლის წესები:**
- **„მხოლოდ ახალ ვერსიას ვასწორებთ, პირველი იქნება ხელუხლებელი“.**
  - A არ იცვლება.
  - ყველა გასწორება მხოლოდ უახლეს ვერსიაზე, ამჟამად C-ზე, კეთდება.
  - ერთადერთი გამონაკლისი: A branch-ის `pages.yml`-ში დაემატა C-ის build. ეს მხოლოდ deploy ინფრასტრუქტურაა, საიტი არ შეცვლილა.
- **ვერსიები დამოუკიდებელია.** თითოეული ცალკე branch-ია და ცალკე ქვე-მისამართზე ქვეყნდება (`/`, `/b/`, `/c/`). არაფერი ერთიანდება ერთმანეთში.
- **ვიზუალი:**
  - Pixar / Inside Out სტილი, მეგობრული გარემო.
  - არანაირი არაბუნებრივი მოძრაობა.
  - ყველა გადასვლა რბილი უნდა იყოს.
- **ენა:** მომხმარებელი ქართულად წერს და პასუხებიც ქართულად სურს.

**C-ის ფინალის ევოლუცია.** მომხმარებლის უკუკავშირი იყო სქრინშოთებით, თანმიმდევრობით:
1. თავდაპირველად საიტის overlay ლეპტოპის ეკრანზე იდო და ზუმთან ერთად იზრდებოდა.
   - ზუმისას overlay ცდებოდა და სახეებს ფარავდა („ვიზუალური ბაგი“).
   - overlay ეკრანზე მთელი push-in-ის განმავლობაში დავამაგრე (`913f8af`).
2. ეკრანის კუთხეები გამოჩრილი იყო: „მოამრგვალე ან დაბლარე კუთხეები, ან კუთხეებში ოფასითის დაუწიე“. გავაკეთე რბილი, მომრგვალებული კიდეები (`756b68e`).
3. ქვედა მარცხენა კუთხე: სქრინშოთის საკუთარი ღილაკის ადგილას იყო ლაქა. სქრინშოთი ხელით გადავხატე (`aa74b89`).
4. ბიჭის ხელი საიტის ქვეშ ექცეოდა:
   - ჯერ გავაკეთე ამოჭრილი წინა ფენა (plate), ხელები და სახეები საიტის წინ (`2f35d69`).
   - მომხმარებელმა თქვა: „გოგოს მხარეს არ იყო საჭირო, ისეც არეულია ვიზუალურად“. ამიტომ plate ხელის ფორმის ხვრელით შევცვალე (`8d2aea1`).
   - მომხმარებელმა თქვა „ისევ იგივე ბაგია“.
5. **საბოლოო მიდგომა**, მომხმარებლის მოთხოვნით: „უფრო ადრე დაიწყე ჩაზუმვა ლეპტოპზე, რომ სრული იბსუს ვიზუალი ჩაზუმულზე გაიხსნას“.
   - ჯერ მხოლოდ ზუმია, overlay-ს გარეშე.
   - შემდეგ ციცინათელადან იშლება ლაქა და საიტს პირდაპირ საბოლოო, სრული ხედით აჩენს (`13a801d`).
   - plate, ხელის ხვრელი და feather-mask კოდი წაიშალა.
6. მომხმარებელმა გამოგზავნა კადრი: „ამ ფრეიმიდან უნდა დაიწყოს ჩაზუმვა“. იმ კადრზე ეკრანი ხედის დაახლოებით 88%-ს იკავებს და სახეები კიდეებზე ჩანს.
   - ზუმი ამ კადრზე ჩერდება და ლაქა აქედან იწყება.
   - ლაქის გაშლისას კამერა ნელა მიიწევს წინ (`ZOOM_FRAME = 0.88`, `ZOOM_OVER = 1.15`, commit `7156fc2`).
   - მიზეზი: წინა ვერსიაში კამერა ძალიან ახლოს მიდიოდა და ვიდეო ბუნდოვანი ხდებოდა.

**სქროლის ევოლუცია:**
1. **„სთიქი სქროლი მინდა და იზინგი“:**
   - ყოველი ჟესტი ერთ სცენაზე გადადის, ease-in-out-ით (`cbe86cb`).
   - გადასვლის ხანგრძლივობა ფიქსირებული იყო.
2. **„სქროლვა არაკონსისტენტურია, გაიქცევიან, ჩერდებიან, იზინგი აკლია და სტაბილური სიჩქარე“:**
   - მიზეზი: სცენები სხვადასხვა მანძილზეა, ხოლო ხანგრძლივობა თითქმის ერთნაირი იყო, ამიტომ სიჩქარე ხტოდა.
   - გამოსავალი: საკუთარი motion controller, მუდმივი cruise სიჩქარით და რბილი ramp-ით (`5c72e3b`).
3. **„ცოტა ნელი იყოს სიჩქარე, და სთიქი სთეფებად“:**
   - `CRUISE` 0.075-დან 0.05-მდე შემცირდა.
   - `RAMP` 0.6-დან 0.8-მდე გაიზარდა.
   - დაემატა `HOLD` 450 ms.
   - ერთი ჟესტი ზუსტად ერთი ნაბიჯია, მოძრაობისას შეყვანილი input იგნორირდება (`87069db`).
4. **„გააგრძელე“**, ანუ მომხმარებელი დაეთანხმა ჩემს შეთავაზებას, დამატებოდა შუალედური გაჩერებები:
   - გაჩერებები დაემატა კლიპების შეერთების ადგილებში და ჩაპტერებს შორის. ყოველი ნაბიჯი 2.5–3.5 წამია.
   - ყველა გაჩერება სუფთა კადრზე შეირჩა, გადასვლის ნათების და ნახევრად გამქრალი ტექსტის გარეშე.
   - ამისთვის ჩაპტერები 3 და 4 ცოტა ადრე მთავრდება (`6802dea`).

**ტექნიკური გადაწყვეტილებები:**
- **ვიდეოს ფორმატი:** VP9 WebM უპირატესია, H.264 MP4 fallback-ია. ზოგ Chromium build-ს H.264 არ აქვს.
- **Short GOP** (`-g 8 -bf 0`): scrub-ისას seek სწრაფია.
- **ვიდეოს ზომა:** მობილურზე იტვირთება 720p, დიდ ეკრანზე 1080p.
- **`endReady` gate:** zoom და overlay მხოლოდ მაშინ ჩანს, როცა ვიდეო ბოლო კადრზეა decoded (`!seeking && readyState >= 2`). მიზეზი: სწრაფი სქროლისას frame 0 ჩანდა overlay-ით.
- **Ink:** იზომება viewport-ის პიქსელებში, რომ მობილურზე ელიფსად არ გაიწელოს.
- **Kling-ის კლიპები** სხვადასხვა ზომისაა (1916×1080, 1928×1072, 1924×1076). ამიტომ encoder ჯერ ყველას აერთიანებს ერთ ზომაზე (scale + crop) და მერე აწებებს.
- **Deploy:**
  - Pages environment deploy-ს მხოლოდ default branch-იდან უშვებს. თავიდან default იყო A.
  - ამიტომ ერთი კომბინირებული `pages.yml` დგას A-ზე, ხოლო B და C მას `workflow_dispatch`-ით იძახებენ.
  - შემდეგ მომხმარებელმა default branch C-ზე გადაიტანა. deploy ამის შემდეგაც მუშაობს.

**AI მედიის გენერაცია (Kling MCP):**
- **Keyframes:** `kling-image-v3_0_omni`. A-ს კადრები (`assets-src/ref/`) სტილის რეფერენსად იყო გამოყენებული.
- **გაზრდილი პერსონაჟები (K4, K5):** `gpt-image2`. Gemini (`gemini-3-pro-image`) პერსონაჟებს თითქმის ვერ ზრდიდა.
- **კლიპები:** `kling-video-v3_0`, 1080p, 5 წამი, first + tail frame, `prefer_multi_shots=false`, `enable_audio=false`.
- **Kling gateway:** ზოგ prompt-ზე ან URL-ზე აბრუნებდა HTTP 445 „Access Denied“-ს, მაგალითად სიტყვაზე „phone“. გამოსავალი: ნეიტრალური ფორმულირება და სურათების ხელახალი ჰოსტინგი ახალი სახელებით.
- ყველა კლიპი კადრ-კადრ შემოწმდა, ართეფაქტები არ აქვს.

---

## 4. ტექნიკური დეტალები

### არქიტექტურა
- **სტატიკური საიტი:** სერვერი და API არ არის. კონტენტი არის JSON/JS ფაილებში და DOM ერთხელ იგება (`render.js`).
- **ენის გადართვა:** ცვლის ყველა `data-i18n` node-ის ტექსტს.
- **Story timeline:** ყველა მნიშვნელობა არის pinned scroll-ის წილი (0 → 1). კონსტანტები `src/story.js`-ის თავშია:
  - `VIDEO_END = 0.78`: ვიდეო 0-დან 0.78-მდე მიდის.
  - `ZOOM = [0.785, 0.85]`, `INK = [0.85, 0.93]`, `CTA_ON = [0.92, 0.98]`.
  - `ZOOM_FRAME = 0.88`, `ZOOM_OVER = 1.15`.
  - `CHAPTERS = [[0.01,0.13],[0.15,0.3],[0.32,0.48],[0.54,0.7]]`
  - `SNAP_POINTS = [0, 0.07, 0.156, 0.225, 0.312, 0.41, 0.49, 0.6, 0.72, 0.78, 0.85, 1]`
  - `MEMORIES = [0.17, 0.5]`, `AGE = [[0.15, 6], [0.6, 18]]`.
  - `FOCUS`: ვიწრო ეკრანზე `object-fit: cover` კადრის დიდ ნაწილს ჭრის, ამიტომ `object-position` პერსონაჟებს მიჰყვება.
- **Video scrub:** `gsap.ticker`-ში `currentTime` მიისწრაფის `targetTime`-ისკენ lerp-ით (0.18). ZOOM ფაზაში პირდაპირ target-ს იღებს.
- **ლეპტოპის ეკრანი:** `SCREEN_QUAD` არის ეკრანის 4 კუთხე ბოლო კადრზე, 16:9 კადრის წილებში. `quadMatrix(w, h, quad)` ითვლის CSS `matrix3d`-ს (homography).
- **INK:**
  - CSS `mask-image`-ში რამდენიმე radial-gradient-ია (`INK_BLOBS`: `[dx, dy, delay, speed]`). ისინი ციცინათელის ეკრანზე პოზიციიდან (`INK_ORIGIN = [0.5, 0.47]`) იზრდება.
  - ზომები ითვლება viewport-ის პიქსელებში.
  - ამ ფაზის ბოლოს `backdrop` ნავი ფერისაა, რომ მაღალ ეკრანზე ცარიელი ადგილი შეავსოს.
- **საიტის სქრინშოთი:** `public/media/hero-screenshot.webp`, ზომა 1902×840 (`SHOT_ASPECT`).
  - nav ზოლი ამოჭრილია.
  - სქრინშოთის საკუთარი ღილაკები გადახატულია: ზემოთ და ქვემოთ მდებარე პიქსელებით შეივსო, შენობის კიდე გაგრძელდა.
  - ჩვენი CTA დგას `SHOT_BUTTON`-ზე.
  - landscape-ზე ფარავს მთელ ხედს. portrait-ზე სათაურის სვეტი viewport-ის სიგანეს იკავებს.
- **Sticky step controller** (`src/main.js`, ჩართულია `?snap=0`-ის გარეშე და reduced-motion-ის გარეშე):
  - **Lenis:** `lerp: 0.09`, `wheelMultiplier: 0.9`. `lenis.options.virtualScroll` იჭერს wheel და touch მოვლენებს ისტორიის ფარგლებში.
  - **მოძრაობა:**
    - სიჩქარე მიისწრაფის ±`CRUISE * span` px/s-ისკენ (`CRUISE = 0.05` story/s), აჩქარება `vMax / RAMP` (`RAMP = 0.8 s`).
    - დამუხრუჭება მიჰყვება მრუდს `v = sqrt(2·a·d)`, ამიტომ ზუსტად target-ზე ჩერდება.
    - პოზიცია იწერება `lenis.scrollTo(pos, { immediate: true, force: true })`-ით.
  - **ერთი ჟესტი = ერთი ნაბიჯი:**
    - მოძრაობისას და ჩამოსვლის შემდეგ `HOLD = 450 ms`-ის განმავლობაში input შთაინთქმება.
    - ტრეკპადის ინერციის მოვლენებს ფილტრავს `wheelArmed`: ბორბალი ხელახლა „იარაღდება“ მხოლოდ 140 ms სიჩუმის შემდეგ.
    - Touch ნაბიჯს იწვევს 24 px-ზე მეტი swipe.
  - **ისტორიის საზღვრები:** პირველ წერტილამდე და ბოლო წერტილის შემდეგ სქროლი თავისუფალია.
  - **კლავიატურა და scrollbar:** თუ გაჩერება გაჩერების წერტილიდან `SNAP_REACH = 0.3` viewport-ზე ახლოსაა, უახლოეს წერტილამდე რბილად მიცურავს.

### მედია pipeline (`npm run encode` → `scripts/encode.mjs`)
- **Keyframes:** `k*.png` → `frames/k*.webp`, სიგანე 1920, quality 78.
- **Memories:** → 480×480 webp, quality 80.
- **კლიპები:** `c1..c5.mp4` თითოეული ერთიანდება ერთ ზომაზე: scale/crop → 16:9, `setsar=1`, `fps=24`. შემდეგ `concat`-ით ეწებება ერთ ფაილად.
  - **1080p:** H.264 CRF 23 და VP9 CRF 36.
  - **720p:** H.264 CRF 26 და VP9 CRF 38.
  - **ორივესთვის:** `-g 8`. H.264-ს დამატებით აქვს `-bf 0` და `+faststart`.

### დიზაინის token-ები (`src/styles/tokens.css`)
- **ფერები:**
  - `--ox-blue #00205c`, `--ox-mid #1e62b3`
  - `--ink #10202f`, `--paper #fff`, `--gray #eef0f2`, `--mute #52606e`
  - `--amber #f15f2e`: თარიღები და ვადები
  - `--yellow #ffcb2e`: მხოლოდ მთავარი CTA
  - `--pop #e0357e`: ნავიგაციის აქცენტები
  - `--void #020a1c`: story stage
- **ფონტები:**
  - `--serif`: Source Serif 4 და Noto Serif Georgian
  - `--sans`: Hanken Grotesk და Noto Sans Georgian
  - `--mono`: Spline Sans Mono
- **ტიპოგრაფიის სკალა:** `--step--1 … --step-4` (`clamp`).
- **Layout:** `--gutter clamp(16px, 5vw, 72px)`, `--maxw 1320px`, `--radius 14px`, `--pill 999px`.

### ინტეგრაციები
- **GitHub Pages:** Actions-ით.
- **Kling AI MCP:** გამოყენებულია მხოლოდ მედიის გენერაციისთვის, runtime-ში არ მონაწილეობს.
- ანალიტიკა, ფორმები და backend: არ არის.
- „Explore“ ბარათების გარე ბმულები `render.js`-შია (`EXPLORE_LINKS`): Google Form და ibsu.edu.ge-ს გვერდები.

---

## 5. რა დარჩა და ცნობილი პრობლემები

- **ბოლო ცვლილება ტელეფონზე შეუმოწმებელია:** მობილურზე swipe-ით არ გამიტესტავს. Desktop-ზე wheel-ით შემოწმდა: 11 ნაბიჯი, თითო 2.3–4.1 წმ. ნაბიჯ-ნაბიჯ სქროლის წინა ვერსია touch-ზე შემოწმდა.
- **მომხმარებლის საბოლოო შეფასება უცნობია.** შეკითხვები, რომლებიც ღია დარჩა:
  - გაჩერებები ძალიან ბევრია თუ არა?
  - რომელიმე გაჩერების კადრი უნდა შეიცვალოს?
  - ტემპი მოსწონს? (`CRUISE`)
- **ბოლო ნაბიჯი უფრო გრძელია:** 0.85 → 1 (INK + CTA) დაახლოებით 4 წამი გრძელდება, სხვები 2.5–3.5 წამი.
  - 0.93-ზე გაჩერება ცადეს, მაგრამ იქ CTA ნახევრად ჩანდა, ამიტომ წაიშალა.
- **0.312-ზე ერთი memory orb ნახევრად გამქრალია.** კადრი სუფთაა, ეს მცირე ვიზუალური დეტალია.
- **Desktop-ზე ლაქის დაწყებისას** ქვედა მარცხენა კუთხეში წამით გოგოს თმა ჩანს, სანამ ლაქა ხედს დაფარავს.
- **„Skip the story“ (`scrollTo`, Lenis-ის `duration: 1.6`) და step controller-ის კონფლიქტი შესაძლებელია.** თუ skip glide-ის დროს დაჭირეს, ორი მოძრაობა შეიძლება შეეჯახოს. ეს არ გამიტესტავს.
- **`README.md` მოძველებულია.** ის A-ს თავდაპირველ ვერსიას აღწერს: 4 კლიპი, „Start“ ღილაკი, 6 მოგონება. C-ს არ ასახავს.
- **Deploy-ის დამოკიდებულება A-ზე:**
  - კომბინირებული `pages.yml` A branch-ზეა, ხოლო A ხელუხლებელია.
  - შემოთავაზებული იყო workflow-ს A-დან გადატანა, მაგალითად default branch C-ზე. მომხმარებელს არ მოუთხოვია, შესრულებული არ არის.
- **A-ში C-ის გასწორებები არ გადატანილა** (overlay და endReady fix-ები). წესის თანახმად, მხოლოდ მომხმარებლის მოთხოვნით.
- **ქართული ტექსტის სიზუსტე:** C-ის ქართული ჩაპტერები მომხმარებელს ცალკე არ დაუმტკიცებია. უცნობია.
- **კონტენტის აქტუალობა:** საფასური, გრანტები და ვადები აღებულია https://ibsu.edu.ge/entrant/-დან 2026-09-28-ის მდგომარეობით. ყოველ მისაღებ სეზონზე უნდა გადამოწმდეს.
- **ავტომატური ტესტები და CI ლინტი არ არის.** შემოწმება მხოლოდ ვიზუალურია, Playwright-ით.

---

## 6. ტერმინები და ბიზნეს-ლოგიკა

**ვერსიები:**
- **A / B / C:** ერთი landing page-ის სამი დამოუკიდებელი ვიზუალური ვერსია, ერთ Pages საიტზე: `/`, `/b/` და `/c/`. C ყველაზე ახალია და მასზე მიმდინარეობს მუშაობა.

**ისტორიის ელემენტები:**
- **Story:** pinned სექცია, სადაც სქროლი ვიდეოს მართავს (scroll-scrubbed).
- **Keyframe (K1–K6):** კლიპის საწყისი ან ბოლო სურათი. Kling ორი keyframe-იდან აგენერირებს 5-წამიან კლიპს. ეს სურათები fallback-ადაც გამოიყენება, სანამ ვიდეო ჩაიტვირთება ან როცა reduced motion ჩართულია.
- **Clip (c1–c5):** 5-წამიანი Kling ვიდეო. ერთად ქმნიან ერთ `story-*.webm/mp4` ფაილს.
- **Chapter:** ისტორიის 4 ტექსტური ხაზი („№ 01 … № 04“).
- **Memory orb / core memory:** Inside Out-ის „მოგონების სფეროს“ იდეა. მრგვალი სურათი წარწერით, რომელიც სცენაში ჩაივლის.
- **HUD:** ასაკის მთვლელი და პროგრესის ზოლი ისტორიაში.
- **Snap point / გაჩერება:** ისტორიის წერტილი, სადაც sticky სქროლი ჩერდება.

**ფინალის ფაზები და პარამეტრები:**
- **ZOOM:** კამერის მიახლოება ლეპტოპის ეკრანზე.
- **INK:** ციცინათელადან გაშლილი ლაქა, რომელიც IBSU-ს საიტს აჩენს.
- **CTA:** ბოლოს ჩნდება „Apply to IBSU“ ღილაკი, რომელიც https://ibsu.edu.ge/-ზე მიდის.
- **SCREEN_QUAD:** ლეპტოპის ეკრანის კუთხეების კოორდინატები ვიდეოს ბოლო კადრზე.
- **CRUISE / RAMP / HOLD:** sticky სქროლის სიჩქარე, აჩქარების დრო და პაუზა ყოველ ნაბიჯზე.

**ბიზნეს-ლოგიკა:**
- **გრანტის კალკულატორი** (`programs.js`, `render.js`):
  - მომხმარებელი ირჩევს პროგრამას, რომელსაც წლიური საფასური აქვს, და მონიშნავს გრანტებს.
  - ერთდროულად მხოლოდ ერთი გრანტი გამოიყენება, ყველაზე მაღალი პროცენტით.
  - „creativeOnly“ გრანტი მხოლოდ შემოქმედებით პროგრამებზე ვრცელდება.
  - შედეგი: გადასახდელი თანხა და თვიური განვადება (`INSTALMENT_MONTHS`).
- **აბიტურიენტი (entrant):** სამიზნე აუდიტორია, ანუ ის, ვინც IBSU-ში ჩაბარებას გეგმავს.

---

## 7. ვერსია D (2026-12-18, AIL-184 / AIL-186)

- **Branch:** `claude/ibsu-landing-d` (C-დან, `b6f7163`). **Live:** https://easyvibesuxui-sketch.github.io/IBSU-Landing/d/
- **რა არის:** ახალი IBSU საიტის პირველი ეკრანი, ინტერაქტიული პრელოადერი. ისტორია იგივეა, რაც C-ში, ბოლოს კი ახალი საიტი (Entrant 2026) იხსნება.
- **Deploy:** A branch-ის `pages.yml` ახლა D-საც აგებს `/d/`-ზე (ისევ მხოლოდ ინფრასტრუქტურა). D-ზე push უშვებს „Rebuild Pages (D)“ workflow-ს.

### რა შეიცვალა C-სთან შედარებით
1. **ლოგო (Kling):** ოფიციალური ლოგო (`/opt/projects/knowledge/artifacts/ibsu/ibsu-logo/ibsu-logo-original.png`) Kling-ით გადაკეთდა ოქროსფერ, მანათობელ სტილზე. ფორმები და წარწერები იგივეა. ფაილები: `assets-src/d/logo-kling.png` (Kling-ის შედეგი), `logo-gold.png` (გამჭვირვალე ფონით), `public/media/snitch-body.webp` (გლობუსის ელიფსი).
2. **სნიჩი:** ციცინათელას ნაცვლად დაფრინავს IBSU-ს ლოგო: სხეული გლობუსია, ფრთები ლოგოს ოთხ-ოთხი ზოლი, რომლებიც ფრენისას იშლება და ფარფატებს. კოდის ფენაა (`.snitch`, `story.js`), კლიპები თავიდან არ დაგენერირებულა. ციცინათელას პოზიცია ყოველ კადრზე გაზომილია: `public/media/snitch-path.json` = `[x, y, size, opacity, vx, vy]`, 605 კადრი, აგებს `scripts/d/snitch_path.py`. სნიჩი ვიდეოს რეალურ `currentTime`-ს მიჰყვება.
3. **მოგონებები:** მრგვალი სფეროების ნაცვლად ჩარჩოიანი ქარდებია (ფოტო, ასაკი, წარწერა; მუქი მინა, ოქროსფერი ხაზი, Entrant 2026-ის ფერები). თითო ქარდი თითო გაჩერებაზეა (`CARDS = [0.225, 0.312, 0.41, 0.49]`), ამიტომ ნახევრად გამქრალი აღარაფერი ჩანს. ტელეფონზე ქარდი ვიწრო ზოლია თავების ზემოთ.
4. **„What will you study?“:** დაფის წარწერა ვიდეოდან მოიხსნა და მის ადგილას ოქროსფერი IBSU-ს ემბლემაა. Kling-ის კრედიტი არ დახარჯულა: დაფა კადრ-კადრ ითვლება (`assets-src/d/sign-track.json`, `scripts/d/signtrack.py`) და იცვლება (`scripts/d/board.py`, `scripts/d/bake.py` → `assets-src/d/story-baked.mp4`, git-ში არ ინახება). გოგოს თმა და ხელი დაფის წინ რჩება. კითხვა ახლა ფიქრის ბუშტებშია ბიჭისა და გოგოს თავებთან: ბიჭი: Business, Computer Science & Architecture, Law & State Governance; გოგო: Medicine, Education, Humanities & Social Sciences. ბუშტები 0.6 გაჩერებაზეა, ჩაპტერი № 04 ლეპტოპის სცენაზე გადავიდა (`[0.635, 0.775]`).
5. **ფინალი:** ZOOM-ისას სნიჩის ფრთები სწორდება და ლეპტოპის ეკრანზე ზუსტად IBSU-ს ლოგოს ემსგავსება (`DIVE = [0.85, 0.88]`). შემდეგ ეკრანში ჩაყვინთავს, ჩნდება ნათება და იქიდან მელანივით იშლება ცოცხალი ახალი საიტი (`INK = [0.875, 0.97]`, iframe `site/index.html?embed=1`). `p ≥ 0.965`-დან საიტი მთელ ეკრანზეა და მუშაობს. გვერდის სქროლი იკეტება, ჩნდება ღილაკი „Replay the intro“. სქრინშოთი და „Apply“ CTA აღარ არის. C-ის სექციები (programmes, tuition და სხვ.) D-ში აღარ არის.
6. **ახალი საიტი:** `public/site/` = `artifacts/ibsu/ibsu-entrant-2026/index.html`-ის ასლი (`scripts/site-copy.py`): ვიდეოები ცალკე ფაილებადაა (mp4 + webm), iframe-ში საკუთარი loader აღარ ჩანს, footer-ში AI Lab-ის credit ხაზია. საიტი მხოლოდ ინგლისურადაა. D-ის ტექსტები EN და KA ენებზეა.

### მედია pipeline (D)
```bash
python3 scripts/d/bake.py      # needs numpy + opencv-python-headless; ~90 s, streams frame by frame (buffering all frames OOMs the server)
npm run encode                 # uses assets-src/d/story-baked.mp4 and k5/k6-baked.png when present
python3 scripts/site-copy.py public/site "$(node -e "console.log(require('ffmpeg-static'))")"   # only if the Entrant artifact changes
node scripts/shots.mjs <dir> http://127.0.0.1:4174/   # every resting point, desktop + mobile; checks that the site opens at the end
```

### ცნობილი საკითხები
- ტელეფონზე 0.225–0.49 გაჩერებებზე სნიჩი კადრის გარეთაა (C-ის ციცინათელაც იქ არ ჩანდა): მობილური ჭრილი ბავშვებს მიჰყვება.
- დაფის ჩანაცვლებისას 535–537 კადრებზე (სულ სამი კადრი) გოგოს სახელოს კიდე ოდნავ რბილია.
- ფრენისას ციცინათელას ყვითელი ფრთა სნიჩის უკნიდან ოდნავ მოჩანს.
- iframe-ში საიტი მხოლოდ ინგლისურადაა. KA ვერსიას ცალკე თარგმანი სჭირდება.

### D v2 (2026-12-18, AIL-187)
მფლობელის 4 მოთხოვნა (AIL-2, 21:54). Kling-ზე დაიხარჯა 57 კრედიტი (ლიმიტი 100): ფრთიანი ლოგო 40 (gemini-3-pro-image, 2 ვარიანტი), ფრენის ვიდეო 15 (kling-video-v2_5, 5 წმ, 720p), ქარდის ჩარჩო 2 (kling-image-v3_0). კლიენტი: `~/.hermes/profiles/ceo/cache/scratch/ibsu-d2/kling.py`.
1. **სნიჩი (Kling):** კოდის ფრთები შეიცვალა Kling-ის ვიდეოთი: ოქროსფერი ლოგო ბუმბულიანი ფრთებით, შავ ფონზე (`assets-src/d/snitch-kling.mp4`, `snitch-wings-kling.png`). `scripts/d/snitch_sprite.py` ყოველ კადრში ლოგოს პოულობს, ადგილზე აჩერებს, ზემოდან ორიგინალ ლოგოს ადებს (ასოები და ფორმები ზუსტია) და შავ ფონს luma key-ით აშორებს → `public/media/snitch-sprite.webp` (33 კადრი, 6×6, 24 fps, ნამდვილი alpha) + `snitch-sprite.json`. მოძრაობას ისევ `snitch-path.json` იძლევა. ლეპტოპზე დაჯდომისას `snitch-logo.webp`.
2. **ქარდის ჩარჩო (Kling):** Kling Image 3.0-ის ოქროსფერი ჩარჩო (`assets-src/d/card-frame-kling.png`) → `scripts/d/card_frame.py` → `public/media/card-frame.webp` (CSS `border-image`, slice 230) + `card-crest.webp` (ზედა ორნამენტი). ფოტო, ასაკი და წარწერა ისევ HTML ტექსტია, EN + KA.
3. **5 sticky ნაბიჯი:** სქროლი აღარ არის. `STEPS = [0.07, 0.41, 0.6, 0.85, 1]` (`src/story.js`): 1 შესავალი + სნიჩი, 2 მოგონების ქარდები, 3 ფიქრის ბუშტები, 4 სნიჩი ლეპტოპში, 5 ახალი საიტი. თითო wheel/swipe/ღილაკი (↑↓, PageUp/PageDown, Space, Home/End) = ერთი ნაბიჯი, სცენა თავისით თამაშობს შემდეგ ნაბიჯამდე (~4–5 წმ), მოძრაობისას დამატებითი input იგნორდება. ეკრანზე ნაბიჯების ინდიკატორი არ არის (მფლობელის მოთხოვნა, 23:15): 5 ნაბიჯი მხოლოდ ქცევაა; screen reader-ი „Step n of 5“-ს ისმენს (`data-step-live`). „Replay the intro“ საიტის გახსნისას ქვედა მარცხენა კუთხეში ჩნდება. Reduced motion: ნაბიჯი ანიმაციის გარეშე იცვლება. ტესტი: `node scripts/d/inputs-check.mjs` (preview 4174-ზე).
4. **ფინალი:** Entrant 2026-ის ნაცვლად Study at IBSU (`artifacts/ibsu/ibsu-study-at-ibsu`, `scripts/site-copy.py` → `public/site/`). ლოგოს ლეპტოპში ჩაყვინთვა და „Replay the intro“ დარჩა. საიტის მისამართი ერთ ადგილასაა: `SITE_URL` `src/story.js`-ის თავში. მფლობელი ითხოვს, რომ აქ საბოლოოდ მისი Claude Design-ის IBSU დიზაინი (~120 გვერდი) გაიხსნას. როცა export AIL-2-ზე აიტვირთება: დავდოთ `public/site-v2/`-ში (ან მსგავსად), `SITE_URL` შევცვალოთ და შიდა ბმულები შევამოწმოთ. მანამდე Study at IBSU დროებითია.

5. **ფინალი = Claude Design-ის IBSU საიტი (2026-12-18, AIL-187):** მფლობელის export (AIL-2, ორი zip, გახსნილი `/opt/projects/knowledge/artifacts/ibsu-claude-design/`) დევს `public/ibsu/`-ში → live `/d/ibsu/`. `SITE_URL = 'ibsu/index.html?embed=1'`. არ არის შეტანილი: `_runtime/files`, `uploads` (მხოლოდ `uploads/robot-head.mp4`, რომელსაც გვერდი იყენებს), `archive`, `screenshots`, `scraps`, `*.md`. 800 KB-ზე დიდი PNG-ები 1800px-მდე შემცირდა იგივე სახელით (58 → 40 MB). Study at IBSU (`public/site/`) რეზერვად დარჩა.
   - ბმულები: 231 ფაილში 3781 შიდა ბმული/რესურსი შემოწმდა. მთავარი გვერდიდან და მენიუდან 53 გვერდი გაიხსნა, 404 არ იყო. ერთადერთი გატეხილი: `Media-Print.html` (Media მენიუ და footer) — ეს ფაილი export-შიც არ არის. მფლობელის პასუხით (23:24) ბმული მოიხსნა: Media მენიუ და footer (`media-chrome.js`), Media hub-ის desk (`media-data.js` → `file: null`, `media-feed.js`), Site Architecture. გვერდს მფლობელი მერე შექმნის; მაშინ `media-data.js`-ში `file` დავაბრუნოთ. `chrome-template.js`-ის ბმულები (`School.html`, `index-template.html`) გამოუყენებელი შაბლონია.
   - ტესტი: headless Chromium-ში (GPU-ს გარეშე) `marble-bg.js` WebGL ფონი 2 fps-ზე მიდის და ინტროს ბოლო გადასვლას ძალიან ანელებს, ამიტომ ამ სერვერზე ტესტები `NO_MARBLE=1`-ით ეშვება (`scripts/shots.mjs` და `BASE=<url> NO_MARBLE=1 node scripts/d/inputs-check.mjs <dir>`), რაც `marble-bg.js`-ს ბლოკავს (5/5 ნაბიჯი, 1440×900 და 390×844, შეცდომა არ იყო). ნამდვილ ბრაუზერში GPU-თი ეს პრობლემა არ უნდა იყოს; სუსტ მოწყობილობაზე შესამოწმებელია.

6. **ფიქრის ბუშტები (Kling, 2026-12-18 23:15 მფლობელის მოთხოვნა):** CSS-ის ბუშტები მოიხსნა. Kling Image 3.0-ის ბუშტი (`assets-src/d/thought-bubble-kling.png`, 2 კრედიტი) → `scripts/d/thought_bubble.py` → `public/media/thought-cloud.webp` (ღრუბელი) + `thought-trail.webp` (ორი პატარა ბურთულა, CSS აბრუნებს თავისკენ). კითხვა და სკოლები ისევ HTML ტექსტია, EN + KA. Kling-ის ჯამი AIL-187-ზე: 59 კრედიტი 100-დან.

7. **სკოლები ღილაკებად (Kling, 2026-12-19, AIL-200):** „What will I study?“ ლეიბლად დარჩა. თითო სკოლა ცალკე ღილაკია (`a.thought__school`), რომელიც Claude Design საიტის სკოლის გვერდს ხსნის (`SCHOOL_PAGES` `src/render.js`-ში: Business → `ibsu/School-Business.html`, Computer Science & Architecture → `School-Computing.html`, Law → `School-Law.html`, Medicine → `School-Medicine.html`, Education → `School-Education.html`). ღილაკის სურათი Kling Image 3.0 Omni-ითაა (image-to-image, სტილის რეფერენსი ფიქრის ბუშტი; 2 კრედიტი): `assets-src/d/school-button-kling.png` → `scripts/d/school_button.py` → `public/media/school-button.webp` (ჩვეულებრივი) + `school-button-hover.webp` (ანთებული, hover და კლავიატურის ფოკუსი). CSS მას 9-slice `border-image`-ით ჭიმავს (slice 56 116), ტექსტი HTML-ია. ბუშტი ახლა `min-height`-ითაა და ღილაკებს ზრდის; ტელეფონზე ბუშტი 286px-მდეა და გოგოს ბუშტი 16px-ით დაბლა ჩამოვიდა. Kling-ის ჯამი: 61 კრედიტი 100-დან.
   - ტესტი: headless-ში ღილაკზე დაჭერა მხოლოდ მაშინ ხსნის გვერდს, როცა iframe-ის საიტი (`marble-bg.js`) დაბლოკილია; GPU-ს გარეშე ის მთავარ thread-ს იკავებს. 5/5 ბმული გაიხსნა სწორი სათაურით.

8. **სნიჩი ფრთების გარეშე (Kling, 2026-12-19, AIL-201):** მფლობელის შენიშვნა: ლოგოს ფრთები უკვე აქვს (ოქროსფერი ზოლები), გარედან დამატებული ბუმბულიანი ფრთები ზედმეტია, მოძრაობა უნდა იყოს მარტივი, ნაივური. ბუმბულიანი ფრთები მოიხსნა (`assets-src/d/snitch-wings-kling.png` წაიშალა). ახალი Kling ვიდეო (`kling-video-v2_5`, 5 წმ, 720p, საწყისი სურათი ოქროსფერი ლოგო ფრთების გარეშე): ოთხ-ოთხი ზოლი თავად იქნევა მაღლა-დაბლა, როგორც ქაღალდის სათამაშო (`assets-src/d/snitch-kling.mp4`). `scripts/d/snitch_sprite.py` ახლა ლოგოს ცენტრს პოულობს (ოვალი და წარწერები, არა მოძრავი ზოლები), ზემოდან ორიგინალ ცენტრს ადებს და Kling-ის ზოლებს ტოვებს → `snitch-sprite.webp` (40 კადრი, 6×7). `story.js`: `FLAP_FPS = 30`, `FIREFLY_LIFT = 0.42` (ლოგო ფილმის ციცინათელაზე ოდნავ მაღლა ფრენს, რომ მისი ღია ფრთები დაფაროს; ლეპტოპზე ზუსტად ჯდება). Kling: 30 კრედიტი (2 ვიდეო; მეორე prompt-ში მოქნევა უფრო დიდი და მკაფიოა, საიტზე მეორეა). Kling-ის ჯამი AIL-187 ლიმიტზე: 91 კრედიტი 100-დან.

### D 4 ნაბიჯი (2026-12-19, AIL-202)
მფლობელის მოთხოვნა (AIL-2, 20:06): უფრო დახვეწილი მულტფილმი და მოძრაობა, 4 ნაბიჯი: 1 წიგნის კითხვა, 2 მოგონებები, 3 „What will I study?“, 4 ლეპტოპთან მისვლა და სქროლვა. Storyboard: AIL-202 დოკუმენტი `storyboard`.
1. **ახალი ფილმი (Kling):** 5 კლიპი, `kling-video-v2_5`, 5 წმ, 1080p, ხმის გარეშე, საწყისი + ბოლო კადრით (`assets-src/clips/c1–c5.mp4`, თითო 122 კადრი, 24 fps, ჯამში 610 კადრი = 25,4 წმ): C1 კითხვა (k1 → ახალი კადრი), C2 მოგონებები (წიგნიდან სინათლე, დგებიან, ბიბლიოთეკაში დგანან), C3 სინათლის მორევი, იზრდებიან და დარბაზში გადიან (ბოლო კადრი = ძველი `k5-baked`), C4 მაგიდასთან მისვლა, დაჯდომა, ლეპტოპის გახსნა, C5 სქროლვა (ბოლო კადრი = ძველი `k6-baked`, ამიტომ `SCREEN_QUAD` და ლეპტოპზე ჩაჯდომა იგივე დარჩა). ახალი Kling კადრები (`kling-image-v3_0_omni`): `assets-src/d/four/key-reading.png`, `key-memories.png`, `key-laptop.png`. C4-ის დაფაზე Kling-მა წარწერა აურია (კადრები ~38–73): `scripts/d/fix_board4.py` გერბს ადევნებს თვალს და 37-ე კადრის სუფთა „IBSU“-ს ადებს (Kling-ის პიქსელები; ორიგინალი `assets-src/d/four/c4-kling.mp4`).
2. **`npm run encode`:** კლიპებს აერთებს და `public/media/frames/k1–k6.webp`-ს ფილმიდანვე იღებს კლიპების საზღვრებზე (0, 121, 243, 365, 487, 609). ძველი `story-baked.mp4` / `bake.py` აღარ გამოიყენება.
3. **4 sticky ნაბიჯი (`src/story.js`, `src/main.js`):** `STEPS` = კლიპ 1, 2, 3-ის ბოლო კადრი + 1 (საიტი). წინ ფილმი თავის ნამდვილ სიჩქარეზე უკრავს (`FILM_RATE`; ძველი ვერსია ~1,9-ჯერ აჩქარებდა), ბოლოს push-in/ჩაყვინთვა/მელანი `END_RATE = 0.075`-ით. გაჩერებისას ფილმი „სუნთქავს“: კლიპის ბოლო 0,55 წმ ნელა წინ-უკან (`HOLD_WIN`, `HOLD_PERIOD`). უკან: წინა ნაბიჯის კადრი 0,3 წმ-ში გადადის ფილმზე (`cutTo`, `<img data-cut>`), ფილმი უკან არ უკრავს. ერთი ჟესტი = ერთი ნაბიჯი, ეკრანზე ინდიკატორი არ არის, screen reader: „Step n of 4“.
4. **მოძრაობა:** მოგონების ქარდები წიგნის სინათლიდან სათითაოდ ამოფრინდებიან ზამბარით (`back.out`) და დახრა სწორდება; დარბაზისკენ გზაზე სინათლეში ადიან და ქრებიან. ფიქრის ბუშტები: ჯერ კვალი იზრდება თავიდან, მერე ღრუბელი იბერება, მერე სკოლის ღილაკები სათითაოდ (`--trail`, `--cloud`, `--swell`, `--b`). სნიჩის გზა ხელით არის დახატული (`scripts/d/snitch_path4.py` → `snitch-path.json`): წიგნიდან ამოდის, ქარდების ზემოთ ჩერდება, მორევს მიჰყვება, დარბაზში ფილმის ციცინათელაზე ჯდება, მერე ლეპტოპზე. წარწერები: № 01 ნაბიჯ 1-ზე, № 02 და № 03 გზაში, № 04 ლეპტოპისკენ; ნაბიჯ 2-სა და 3-ზე წარწერა არ არის (ქარდები და ბუშტები არის შინაარსი).
5. **ტესტი:** `scripts/shots.mjs` (ნაბიჯებს გვერდიდან კითხულობს) და `scripts/d/inputs-check.mjs` 4 ნაბიჯზე; EN და KA, 1440×900 და 390×844, reduced motion — შეცდომის გარეშე. ნაბიჯი 1→2 ≈ 7 წმ, 3→4 ≈ 14,6 წმ (10 წმ ფილმი + ფინალი).
6. **Kling:** 133 კრედიტი (ლიმიტი 210): 4 სურათის გამოძახება × 2 = 8, 5 კლიპი × 25 = 125. გამეორება არ დაგვჭირდა.
7. **ლოგო თავებს აღარ კვეთს (2026-12-25, AIL-322, კოდი, კრედიტი 0):** ძველ გზაზე ოქროსფერი ლოგო გოგოს სახეზე გადადიოდა ორჯერ: როცა ბავშვები წიგნიდან დგებიან (კადრები ~136–176) და დიდი მორევისას (~272–312). ფილმი და ხელოვნება არ შეცვლილა, მხოლოდ გზა: `scripts/d/snitch_path4.py`-ის C2/C3 გასაღებები. ახლა ლოგო წიგნის სინათლიდან გოგოს ნიკაპის ქვემოთ გამოდის, მის გარე მხარეს ადის ქარდებისკენ; მორევისას გოგოს გარე მხარეს მორევის სინათლეს მიჰყვება, მერე თავს ზემოდან გადაუფრენს და ძველებურად მათ შორის ციცინათელაზე ჯდება. ნაბიჯები და დრო იგივეა. თავების ჩარჩოები (კადრები 120–368, ყოველ მე-8 კადრზე გაზომილი): `scripts/d/heads-c2c3.json`; `snitch_path4.py` ბეჭდავს უახლოეს მანძილს თავამდე. ტელეფონზე (`src/story.js`, `far`): როცა ლოგო ეკრანის კიდეს სცდება და ზედა ზოლამდე 120px-ზე მეტი რჩება, კიდეზე აღარ ადის (ბავშვები ეკრანის მთელ სიგანეს იკავებენ), არამედ კიდეზე ქრება და ზედა ზოლში ჩნდება (~0,2 წმ); მოკლე გადასვლები (C4) ძველებურად სრიალებს. ტესტი: `node scripts/d/snitch-heads-check.mjs <dir>` (preview 4174-ზე ან `BASE=`): კადრი-კადრ 122–365, 1920×1080, 1440×900, 1366×768, 390×844, EN და GE. ძველი გზა: 102 გადაკვეთა desktop-ზე, 47 ტელეფონზე; ახალი: 0, console შეცდომა 0.
