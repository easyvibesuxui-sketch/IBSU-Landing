/* ============================================================
   IBSU — Newsletter subscription band.
   Self-injecting, self-wiring, fully self-contained (no token
   dependency) so it renders identically on every page system
   (IBSU Design + Hall). Loaded once from menu-core.js, it inserts a
   "subscribe to all news" strip directly above the .site-footer.

   - Bilingual EN/GE, driven by <html class="ge"> (same signal the
     site i18n layer uses); re-renders on language toggle.
   - Email captured to localStorage (concept site — no backend).
   - Idempotent: safe to load more than once.
   ============================================================ */
(function () {
  if (window.__ibsuNewsletter) return;
  window.__ibsuNewsletter = true;

  var SUBS_KEY = "ibsu-newsletter-subs";   // array of {email, ts}
  var LAST_KEY = "ibsu-newsletter-email";  // last confirmed email

  /* ---------- copy ---------- */
  var T = {
    eyebrow:  { en: "Stay in the loop", ge: "იყავი კურსში" },
    title:    { en: "Get every IBSU story in your inbox",
                ge: "მიიღე ყველა სიახლე IBSU-დან შენს ელფოსტაზე" },
    sub:      { en: "News, announcements, events and research from across the five schools — one short email, no more than twice a month.",
                ge: "სიახლეები, განცხადებები, ღონისძიებები და კვლევა ხუთივე სკოლიდან — ერთი მოკლე წერილი, თვეში არაუმეტეს ორჯერ." },
    ph:       { en: "your.name@email.com", ge: "your.name@email.com" },
    submit:   { en: "Subscribe", ge: "გამოწერა" },
    consent:  { en: "By subscribing you agree to our privacy policy. Unsubscribe anytime.",
                ge: "გამოწერით თქვენ ეთანხმებით ჩვენს კონფიდენციალურობის პოლიტიკას. გააუქმეთ ნებისმიერ დროს." },
    bad:      { en: "Please enter a valid email address.",
                ge: "გთხოვთ, შეიყვანოთ მართებული ელფოსტის მისამართი." },
    okTitle:  { en: "You're subscribed.", ge: "გამოწერა შესრულდა." },
    okBody:   { en: "Thanks — we'll send IBSU news to", ge: "გმადლობთ — IBSU-ს სიახლეებს გამოგიგზავნით მისამართზე" },
    again:    { en: "Use a different email", ge: "სხვა ელფოსტის გამოყენება" }
  };

  function ge() { return document.documentElement.classList.contains("ge"); }
  function t(k) { return T[k][ge() ? "ge" : "en"]; }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  function lastEmail() {
    try { return localStorage.getItem(LAST_KEY) || ""; } catch (e) { return ""; }
  }
  function saveEmail(email) {
    try {
      var arr = JSON.parse(localStorage.getItem(SUBS_KEY) || "[]");
      if (!arr.some(function (s) { return s.email === email; })) {
        arr.push({ email: email, ts: Date.now() });
        localStorage.setItem(SUBS_KEY, JSON.stringify(arr));
      }
      localStorage.setItem(LAST_KEY, email);
    } catch (e) {}
  }
  function clearLast() { try { localStorage.removeItem(LAST_KEY); } catch (e) {} }

  /* ---------- styles ---------- */
  var CSS = '' +
  '.nl-band{background:#001735;background:linear-gradient(180deg,#001a3d,#001329);' +
    'border-top:1px solid rgba(255,255,255,.08);color:#fff;' +
    'padding:clamp(40px,5vw,72px) 0;position:relative;z-index:1;}' +
  '.nl-inner{max-width:1180px;margin:0 auto;padding-inline:clamp(20px,5vw,48px);}' +
  '.nl-card{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(28px,4vw,64px);' +
    'align-items:center;}' +
  '.nl-eyebrow{font-family:var(--mono,var(--font-mono,ui-monospace,"SF Mono",Menlo,monospace));' +
    'font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#ffcb2e;' +
    'font-weight:600;margin:0 0 16px;}' +
  '.nl-title{font-family:inherit;font-weight:600;line-height:1.08;margin:0;' +
    'font-size:clamp(25px,2.8vw,40px);max-width:18ch;letter-spacing:-.01em;}' +
  '.nl-sub{margin:18px 0 0;font-size:clamp(15px,1.1vw,17px);line-height:1.55;' +
    'color:#cdd7e6;max-width:52ch;}' +
  '.nl-form{margin:0;}' +
  '.nl-row{display:flex;gap:10px;flex-wrap:wrap;}' +
  '.nl-field{flex:1 1 240px;min-width:0;display:flex;align-items:center;' +
    'background:#fff;border-radius:46px;padding:4px 4px 4px 22px;' +
    'border:1px solid transparent;transition:box-shadow .2s,border-color .2s;}' +
  '.nl-field:focus-within{box-shadow:0 0 0 4px rgba(255,203,46,.28);border-color:#ffcb2e;}' +
  '.nl-field input{flex:1;min-width:0;border:none;outline:none;background:transparent;' +
    'font-family:inherit;font-size:16px;color:#10202f;padding:14px 0;}' +
  '.nl-field input::placeholder{color:#8a97a6;}' +
  '.nl-btn{flex:none;border:none;cursor:pointer;background:#ffcb2e;color:#00205c;' +
    'font-family:inherit;font-weight:700;font-size:15px;border-radius:44px;' +
    'padding:14px 26px;transition:background .2s,transform .2s;white-space:nowrap;}' +
  '.nl-btn:hover{background:#ffd95c;transform:translateY(-1px);}' +
  '.nl-btn:active{transform:translateY(0);}' +
  '.nl-consent{margin:14px 2px 0;font-size:12.5px;line-height:1.5;color:#90a0b4;}' +
  '.nl-err{margin:12px 2px 0;font-size:13.5px;color:#ffb4a2;font-weight:600;' +
    'min-height:0;display:none;}' +
  '.nl-err.show{display:block;}' +
  '.nl-ok{display:flex;gap:16px;align-items:flex-start;}' +
  '.nl-ok-mark{flex:none;width:46px;height:46px;border-radius:50%;background:#ffcb2e;' +
    'color:#00205c;display:grid;place-items:center;}' +
  '.nl-ok-mark svg{width:22px;height:22px;}' +
  '.nl-ok-title{font-family:inherit;font-weight:600;font-size:clamp(19px,1.5vw,23px);margin:2px 0 0;}' +
  '.nl-ok-body{margin:8px 0 0;font-size:15px;line-height:1.55;color:#cdd7e6;}' +
  '.nl-ok-body b{color:#fff;font-weight:600;word-break:break-all;}' +
  '.nl-again{margin:12px 0 0;background:none;border:none;cursor:pointer;padding:0;' +
    'font-family:inherit;font-size:13.5px;color:#ffcb2e;font-weight:600;' +
    'border-bottom:1px solid rgba(255,203,46,.4);}' +
  '.nl-again:hover{border-bottom-color:#ffcb2e;}' +
  '@media (max-width:860px){.nl-card{grid-template-columns:1fr;gap:26px;}' +
    '.nl-title{max-width:none;}.nl-sub{max-width:none;}}';

  /* ---------- markup ---------- */
  function buildForm() {
    return '' +
      '<form class="nl-form" novalidate>' +
        '<div class="nl-row">' +
          '<label class="nl-field">' +
            '<input type="email" name="email" autocomplete="email" data-nl="ph" aria-label="Email address">' +
          '</label>' +
          '<button type="submit" class="nl-btn" data-nl="submit"></button>' +
        '</div>' +
        '<p class="nl-err" data-nl="bad"></p>' +
        '<p class="nl-consent" data-nl="consent"></p>' +
      '</form>';
  }
  function buildOk() {
    return '' +
      '<div class="nl-ok">' +
        '<div class="nl-ok-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 10 18 20 6"/></svg></div>' +
        '<div>' +
          '<h3 class="nl-ok-title" data-nl="okTitle"></h3>' +
          '<p class="nl-ok-body"><span data-nl="okBody"></span> <b class="nl-ok-email"></b>.</p>' +
          '<button type="button" class="nl-again" data-nl="again"></button>' +
        '</div>' +
      '</div>';
  }

  var band;

  function renderCol() {
    var subscribed = !!lastEmail();
    var col = band.querySelector(".nl-col-action");
    col.innerHTML = subscribed ? buildOk() : buildForm();
    localize();
    if (subscribed) {
      col.querySelector(".nl-ok-email").textContent = lastEmail();
      col.querySelector(".nl-again").addEventListener("click", function () {
        clearLast();
        renderCol();
      });
    } else {
      wireForm(col.querySelector(".nl-form"));
    }
  }

  function localize() {
    band.querySelectorAll("[data-nl]").forEach(function (el) {
      var key = el.getAttribute("data-nl");
      if (key === "ph") el.placeholder = t("ph");
      else el.textContent = t(key);
    });
  }

  function wireForm(form) {
    var input = form.querySelector('input[name="email"]');
    var err = form.querySelector(".nl-err");
    input.addEventListener("input", function () { err.classList.remove("show"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = input.value.trim();
      if (!validEmail(val)) {
        err.textContent = t("bad");
        err.classList.add("show");
        input.focus();
        return;
      }
      saveEmail(val);
      renderCol();
    });
  }

  function inject() {
    if (document.getElementById("nlBand")) return;
    var footer = document.querySelector(".site-footer") || document.querySelector("footer");
    if (!footer) return;

    var style = document.createElement("style");
    style.id = "nlStyle";
    style.textContent = CSS;
    document.head.appendChild(style);

    band = document.createElement("section");
    band.className = "nl-band";
    band.id = "nlBand";
    band.setAttribute("data-tone-stop", "dark");
    band.setAttribute("data-screen-label", "Newsletter");
    band.innerHTML =
      '<div class="nl-inner"><div class="nl-card">' +
        '<div class="nl-col-copy">' +
          '<p class="nl-eyebrow" data-nl="eyebrow"></p>' +
          '<h2 class="nl-title" data-nl="title"></h2>' +
          '<p class="nl-sub" data-nl="sub"></p>' +
        '</div>' +
        '<div class="nl-col-action"></div>' +
      '</div></div>';

    footer.parentNode.insertBefore(band, footer);
    renderCol();

    // Re-localize the whole band when the page language toggles.
    new MutationObserver(function () { localize(); }).observe(
      document.documentElement, { attributes: true, attributeFilter: ["class"] }
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", inject);
  } else {
    inject();
  }
})();
