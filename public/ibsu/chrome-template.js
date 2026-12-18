/* Shared chrome injection for the BLANK TEMPLATE: nav, drawer, footer.
   Generic placeholder content only — no real institution data.
   Rename "Meridian University" / "Meridian" to your own brand. */
(function () {
  function inject(html, where) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    if (where === "top") {
      document.body.insertBefore(t.content, document.body.firstChild);
    } else {
      document.body.appendChild(t.content);
    }
  }

  const WORDMARK = `Meridian <span class="mark">University</span>`;

  const NAV = `
<header class="site-header" data-default-tone="dark" data-tone="dark">
  <a href="index-template.html" class="wordmark" aria-label="Meridian University" style="font-size:22px;letter-spacing:-0.01em;">${WORDMARK}</a>
  <nav class="nav" aria-label="Primary">
    <button class="nav-item" data-drawer-target="university">About Us <span class="chev"></span></button>
    <button class="nav-item" data-drawer-target="study">Study <span class="chev"></span></button>
    <button class="nav-item" data-drawer-target="entrant">Entrant <span class="chev"></span></button>
    <button class="nav-item" data-drawer-target="student">Student <span class="chev"></span></button>
    <a href="Contact.html" class="nav-item always">Contact</a>
  </nav>
  <div class="nav-meta">
    <button class="search-btn" aria-label="Search">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
        <circle cx="9" cy="9" r="6"/>
        <path d="M13.5 13.5 L17 17"/>
      </svg>
    </button>
    <button class="lang is-active" data-lang-toggle aria-label="Switch language">EN</button>
    <a href="Entrant.html#start" class="apply">Apply</a>
    <button class="burger" aria-label="Open full menu" data-burger-toggle>
      <span></span><span></span><span></span>
    </button>
  </div>
</header>

<div class="burger-menu" data-open="false" aria-hidden="true">
  <div class="burger-scrim" data-burger-close></div>
  <div class="burger-panel">
    <div class="burger-header">
      <a href="index-template.html" class="wordmark" style="font-size:22px;">${WORDMARK}</a>
      <button class="burger-close" data-burger-close aria-label="Close menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5 L19 19 M19 5 L5 19"/></svg>
      </button>
    </div>
    <div class="burger-inner">
      <div class="burger-col"><h6>About Us</h6><ul>
        <li><a href="About.html#overview">University</a></li>
        <li><a href="About.html#mission">Mission, Vision, Values</a></li>
        <li><a href="About.html#strategy">Strategy Development</a></li>
        <li><a href="Quality.html">Quality Assurance</a></li>
        <li><a href="About.html#research">Science Activities</a></li>
        <li><a href="About.html#partners">International Partners</a></li>
        <li><a href="About-University.html#documentation">Documentation</a></li>
        <li><a href="About.html#honorary">Honorary Doctors</a></li>
      </ul></div>
      <div class="burger-col"><h6>Study</h6><ul>
        <li><a href="Programs.html">All Programs</a></li>
        <li><a href="Programs.html#bachelor">Bachelor&rsquo;s</a></li>
        <li><a href="Programs.html#master">Master&rsquo;s</a></li>
        <li><a href="Programs.html#doctorate">Doctorate</a></li>
        <li><a href="Program.html">Medical Doctor</a></li>
        <li><a href="Schools.html">Schools</a></li>
        <li><a href="School.html">School of Business</a></li>
        <li><a href="Schools.html#law">Law &amp; State Governance</a></li>
        <li><a href="Schools.html#humanities">Education &amp; Humanities</a></li>
        <li><a href="Schools.html#cs">Computer Science</a></li>
        <li><a href="Schools.html#medicine">Medicine</a></li>
        <li><a href="IRO.html">International Relations</a></li>
        <li><a href="Library.html">About Library</a></li>
      </ul></div>
      <div class="burger-col"><h6>Entrant</h6><ul>
        <li><a href="Entrant.html#tuition">Tuition Fees</a></li>
        <li><a href="Programs.html">Catalog of Programs</a></li>
        <li><a href="Entrant.html#open-day">Open Day</a></li>
        <li><a href="IRO.html#admission">Admission (Foreigners)</a></li>
        <li><a href="Entrant.html#trainings">Trainings for Pupils</a></li>
        <li><a href="Entrant.html#career">Course Navigator</a></li>
        <li><a href="Entrant.html#career">Career Guidance</a></li>
        <li><a href="Entrant.html#career">Choose Profession</a></li>
      </ul></div>
      <div class="burger-col"><h6>Student</h6><ul>
        <li><a href="Student.html#calendar">Academic Calendar</a></li>
        <li><a href="Student.html">Student&rsquo;s Life</a></li>
        <li><a href="IRO.html#exchange">Exchange Programs</a></li>
        <li><a href="News.html">University Blog</a></li>
        <li><a href="Student.html">Student Portal</a></li>
      </ul></div>
      <div class="burger-col"><h6>University</h6><ul>
        <li><a href="News.html">News</a></li>
        <li><a href="FAQ.html">FAQ</a></li>
        <li><a href="Vacancies.html">Vacancies</a></li>
        <li><a href="Research.html">Research</a></li>
        <li><a href="Contact.html">Contact</a></li>
        <li><a href="Entrant.html#start" class="link-apply">Apply →</a></li>
      </ul></div>
    </div>
    <div class="burger-foot">
      <div class="burger-langs">
        <button class="lang is-active">English</button>
        <span class="sep">/</span>
        <button class="lang">Local</button>
      </div>
      <div class="burger-address">100 University Avenue, City 00000</div>
    </div>
  </div>
</div>

<div class="drawer" data-open="false">
  <div class="drawer-scrim"></div>
  <div class="drawer-panel">
    <div class="drawer-bg">
      <svg viewBox="0 0 1600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id="dg1" cx="20%" cy="50%" r="40%"><stop offset="0%" stop-color="rgba(201,168,106,0.18)"/><stop offset="100%" stop-color="rgba(201,168,106,0)"/></radialGradient>
          <radialGradient id="dg2" cx="80%" cy="20%" r="35%"><stop offset="0%" stop-color="rgba(74,93,107,0.16)"/><stop offset="100%" stop-color="rgba(74,93,107,0)"/></radialGradient>
        </defs>
        <rect width="1600" height="600" fill="url(#dg1)"><animate attributeName="x" values="-200;200;-200" dur="22s" repeatCount="indefinite"/></rect>
        <rect width="1600" height="600" fill="url(#dg2)"><animate attributeName="x" values="200;-200;200" dur="28s" repeatCount="indefinite"/></rect>
        <g stroke="rgba(20,21,26,0.05)" fill="none" stroke-width="1">
          <circle cx="240" cy="300" r="260"><animate attributeName="r" values="240;280;240" dur="14s" repeatCount="indefinite"/></circle>
          <circle cx="1360" cy="300" r="220"><animate attributeName="r" values="200;240;200" dur="18s" repeatCount="indefinite"/></circle>
        </g>
      </svg>
    </div>
    <div class="drawer-inner">
      <div data-drawer-panel="university" style="display:none;"><div class="drawer-feature"><span class="mono-tag">— since 1900</span>A research university in the heart of the city.</div></div>
      <div data-drawer-panel="university" style="display:none;"><div class="drawer-col"><h6>The University</h6><ul>
        <li><a href="About.html#overview"><span class="num">→</span> University</a></li>
        <li><a href="About.html#mission"><span class="num">→</span> Mission, Vision, Values</a></li>
        <li><a href="About.html#strategy"><span class="num">→</span> Strategy Development</a></li>
      </ul></div></div>
      <div data-drawer-panel="university" style="display:none;"><div class="drawer-col"><h6>Quality &amp; Research</h6><ul>
        <li><a href="Quality.html"><span class="num">→</span> Quality Assurance</a></li>
        <li><a href="About.html#research"><span class="num">→</span> Science Activities</a></li>
        <li><a href="About.html#documentation"><span class="num">→</span> Documentation</a></li>
      </ul></div></div>
      <div data-drawer-panel="university" style="display:none;"><div class="drawer-col"><h6>Recognition</h6><ul>
        <li><a href="About.html#partners"><span class="num">→</span> International Partners</a></li>
        <li><a href="About.html#honorary"><span class="num">→</span> Honorary Doctors</a></li>
      </ul></div></div>

      <div data-drawer-panel="study" style="display:none;"><div class="drawer-feature"><span class="mono-tag">— academics</span>Programs taught in English, at <em>international</em> standards.</div></div>
      <div data-drawer-panel="study" style="display:none;"><div class="drawer-col"><h6>Programs</h6><ul>
        <li><a href="Programs.html#bachelor"><span class="num">→</span> Bachelor&rsquo;s</a></li>
        <li><a href="Programs.html#master"><span class="num">→</span> Master&rsquo;s</a></li>
        <li><a href="Programs.html#doctorate"><span class="num">→</span> Doctorate</a></li>
        <li><a href="Program.html"><span class="num">→</span> Medical Doctor</a></li>
      </ul></div></div>
      <div data-drawer-panel="study" style="display:none;"><div class="drawer-col"><h6>Schools</h6><ul>
        <li><a href="School.html"><span class="num">→</span> Business</a></li>
        <li><a href="Schools.html#law"><span class="num">→</span> Law &amp; State Governance</a></li>
        <li><a href="Schools.html#humanities"><span class="num">→</span> Education &amp; Humanities</a></li>
        <li><a href="Schools.html#cs"><span class="num">→</span> Computer Science</a></li>
        <li><a href="Schools.html#medicine"><span class="num">→</span> Medicine</a></li>
      </ul></div></div>
      <div data-drawer-panel="study" style="display:none;"><div class="drawer-col"><h6>Resources</h6><ul>
        <li><a href="IRO.html"><span class="num">→</span> International Relations</a></li>
        <li><a href="Library.html"><span class="num">→</span> About Library</a></li>
      </ul></div></div>

      <div data-drawer-panel="entrant" style="display:none;"><div class="drawer-feature"><span class="mono-tag">— admissions</span>Your path to university <em>begins</em> here.</div></div>
      <div data-drawer-panel="entrant" style="display:none;"><div class="drawer-col"><h6>Apply</h6><ul>
        <li><a href="Entrant.html#tuition"><span class="num">→</span> Tuition Fees</a></li>
        <li><a href="Programs.html"><span class="num">→</span> Catalog of Programs</a></li>
        <li><a href="IRO.html#admission"><span class="num">→</span> Admission (Foreigners)</a></li>
      </ul></div></div>
      <div data-drawer-panel="entrant" style="display:none;"><div class="drawer-col"><h6>Explore</h6><ul>
        <li><a href="Entrant.html#open-day"><span class="num">→</span> Open Day</a></li>
        <li><a href="Entrant.html#career"><span class="num">→</span> Course Navigator</a></li>
        <li><a href="Entrant.html#trainings"><span class="num">→</span> Trainings for Pupils</a></li>
      </ul></div></div>
      <div data-drawer-panel="entrant" style="display:none;"><div class="drawer-col"><h6>Guidance</h6><ul>
        <li><a href="Entrant.html#career"><span class="num">→</span> Career Guidance</a></li>
        <li><a href="Entrant.html#career"><span class="num">→</span> Choose Profession</a></li>
      </ul></div></div>

      <div data-drawer-panel="student" style="display:none;"><div class="drawer-feature"><span class="mono-tag">— student life</span><em>The city</em> as the campus — calendar, exchange and beyond.</div></div>
      <div data-drawer-panel="student" style="display:none;"><div class="drawer-col"><h6>Academics</h6><ul>
        <li><a href="Student.html#calendar"><span class="num">→</span> Academic Calendar</a></li>
        <li><a href="IRO.html#exchange"><span class="num">→</span> Exchange Programs</a></li>
        <li><a href="Student.html"><span class="num">→</span> Student Portal</a></li>
      </ul></div></div>
      <div data-drawer-panel="student" style="display:none;"><div class="drawer-col"><h6>Campus</h6><ul>
        <li><a href="Student.html"><span class="num">→</span> Student&rsquo;s Life</a></li>
        <li><a href="News.html"><span class="num">→</span> University Blog</a></li>
      </ul></div></div>
    </div>
  </div>
</div>`;

  const FOOTER = `
<footer class="site-footer" data-tone-stop="dark">
  <div class="container" style="padding:0;">
    <div class="foot-grid">
      <div class="foot-brand">
        <a href="About.html" class="wordmark">${WORDMARK}</a>
        <p class="tag">Five schools, one campus.</p>
        <div class="socials" style="margin-top:32px;">
          <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>
          <a href="#" aria-label="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="9" width="4" height="12" rx="0.5"/><circle cx="5" cy="5" r="2"/><path d="M10 9 h3.8 v1.7 c0.7 -1.2 2.2 -2 4 -2 c3.2 0 4.2 2 4.2 5 V21 h-4 v-6 c0 -1.6 -0.6 -2.7 -2.1 -2.7 c-1.5 0 -2 1.1 -2 2.6 V21 h-4 z"/></svg></a>
          <a href="#" aria-label="YouTube"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.5 7.2 c-0.3 -1.1 -1.1 -1.9 -2.2 -2.2 C18.4 4.5 12 4.5 12 4.5 s-6.4 0 -8.3 0.5 c-1.1 0.3 -1.9 1.1 -2.2 2.2 C1 9.1 1 12 1 12 s0 2.9 0.5 4.8 c0.3 1.1 1.1 1.9 2.2 2.2 c1.9 0.5 8.3 0.5 8.3 0.5 s6.4 0 8.3 -0.5 c1.1 -0.3 1.9 -1.1 2.2 -2.2 C23 14.9 23 12 23 12 s0 -2.9 -0.5 -4.8 z M10 15.5 V8.5 l6 3.5 z"/></svg></a>
          <a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9 V7 c0 -0.8 0.5 -1 1 -1 h2 V2.5 h-3 c-2.5 0 -4 1.7 -4 4 V9 H7 v3.5 h3 V21.5 h4 V12.5 h2.7 l0.6 -3.5 z"/></svg></a>
        </div>
      </div>
      <div class="foot-col"><h6>About Us</h6><ul>
        <li><a href="About.html#overview">University</a></li>
        <li><a href="About.html#mission">Mission, Vision, Values</a></li>
        <li><a href="About.html#strategy">Strategy Development</a></li>
        <li><a href="Quality.html">Quality Assurance</a></li>
        <li><a href="About.html#research">Science Activities</a></li>
        <li><a href="About.html#partners">International Partners</a></li>
        <li><a href="About-University.html#documentation">Documentation</a></li>
        <li><a href="About.html#honorary">Honorary Doctors</a></li>
      </ul></div>
      <div class="foot-col"><h6>Schools</h6><ul>
        <li><a href="Schools.html#business">Business</a></li>
        <li><a href="Schools.html#law">Law &amp; State Governance</a></li>
        <li><a href="Schools.html#humanities">Education &amp; Humanities</a></li>
        <li><a href="Schools.html#cs">Computer Science</a></li>
        <li><a href="Schools.html#medicine">Medicine</a></li>
      </ul></div>
      <div class="foot-col"><h6>Visit</h6><ul>
        <li><a href="Schools.html">Study</a></li>
        <li><a href="Contact.html">Contact</a></li>
        <li><a href="Entrant.html#start">Apply</a></li>
      </ul></div>
    </div>
    <div class="foot-bottom">
      <div>© 2026 Meridian University · Template</div>
      <div style="font-family: var(--font-serif); font-style: italic; font-weight: 300; font-size: 16px; letter-spacing: 0; color: var(--hall-fg);">— Five schools, one campus.</div>
    </div>
  </div>
</footer>`;

  inject(NAV, "top");
  inject(FOOTER, "bottom");
})();
