/* Shared chrome injection: nav header + footer.
   Loaded by all subpages so they stay aligned without duplicating markup.
   The full-screen menu itself lives in menu-core.js (loaded at the end);
   this header exposes the [data-menu-target] triggers that open it. */
(function () {
  // Helper: insert HTML at top / bottom of body
  function inject(html, where) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    if (where === "top") {
      document.body.insertBefore(t.content, document.body.firstChild);
    } else {
      document.body.appendChild(t.content);
    }
  }

  const NAV = `
<header class="site-header" data-default-tone="dark" data-tone="dark">
  <a href="index.html" class="wordmark" aria-label="IBSU">
    <img src="assets/ibsu-logo.png" alt="IBSU" class="logo-mark">
  </a>
  <nav class="nav" aria-label="Primary">
    <button class="nav-item" data-menu-target="about">About Us <span class="chev"></span></button>
    <button class="nav-item" data-menu-target="study">Study <span class="chev"></span></button>
    <button class="nav-item" data-menu-target="applicants">Applicants <span class="chev"></span></button>
    <button class="nav-item" data-menu-target="student">Student <span class="chev"></span></button>
    <button class="nav-item" data-menu-target="research">Research <span class="chev"></span></button>
    <button class="nav-item" data-menu-target="news">News <span class="chev"></span></button>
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
    <button class="burger" aria-label="Open full menu" data-menu-target="about">
      <span></span><span></span><span></span>
    </button>
  </div>
</header>`;

  const FOOTER = `
<footer class="site-footer" data-tone-stop="dark">
  <div class="container" style="padding:0;">
    <div class="foot-grid">
      <div class="foot-brand">
        <a href="About.html" class="wordmark"><img src="assets/ibsu-logo.png" alt="IBSU" class="logo-mark"></a>
        <p class="tag">Five schools, one courtyard — since 1995.</p>
        <div class="socials" style="margin-top:32px;">
          <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>
          <a href="#" aria-label="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="9" width="4" height="12" rx="0.5"/><circle cx="5" cy="5" r="2"/><path d="M10 9 h3.8 v1.7 c0.7 -1.2 2.2 -2 4 -2 c3.2 0 4.2 2 4.2 5 V21 h-4 v-6 c0 -1.6 -0.6 -2.7 -2.1 -2.7 c-1.5 0 -2 1.1 -2 2.6 V21 h-4 z"/></svg></a>
          <a href="#" aria-label="YouTube"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.5 7.2 c-0.3 -1.1 -1.1 -1.9 -2.2 -2.2 C18.4 4.5 12 4.5 12 4.5 s-6.4 0 -8.3 0.5 c-1.1 0.3 -1.9 1.1 -2.2 2.2 C1 9.1 1 12 1 12 s0 2.9 0.5 4.8 c0.3 1.1 1.1 1.9 2.2 2.2 c1.9 0.5 8.3 0.5 8.3 0.5 s6.4 0 8.3 -0.5 c1.1 -0.3 1.9 -1.1 2.2 -2.2 C23 14.9 23 12 23 12 s0 -2.9 -0.5 -4.8 z M10 15.5 V8.5 l6 3.5 z"/></svg></a>
          <a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9 V7 c0 -0.8 0.5 -1 1 -1 h2 V2.5 h-3 c-2.5 0 -4 1.7 -4 4 V9 H7 v3.5 h3 V21.5 h4 V12.5 h2.7 l0.6 -3.5 z"/></svg></a>
        </div>
      </div>
      <div class="foot-col"><h6>About Us</h6><ul>
        <li><a href="About-University.html">University</a></li>
        <li><a href="Mission.html">Mission, Vision &amp; Values</a></li>
        <li><a href="Quality.html">Quality Assurance</a></li>
        <li><a href="IRO.html">International Relations</a></li>
        <li><a href="About-University.html#documentation">Documentation</a></li>
        <li><a href="About-University.html#honorary">Honorary Doctors</a></li>
      </ul></div>
      <div class="foot-col"><h6>Study</h6><ul>
        <li><a href="Programs.html">Programs</a></li>
        <li><a href="Schools.html">Schools</a></li>
        <li><a href="Languages.html">Language Center</a></li>
        <li><a href="Academy.html">IBSU Academy</a></li>
        <li><a href="Exchange.html">Exchange programmes</a></li>
        <li><a href="Library.html">Library</a></li>
      </ul></div>
      <div class="foot-col"><h6>Applicants</h6><ul>
        <li><a href="Entrant.html#start">Where to start</a></li>
        <li><a href="Entrant.html#tuition">Tuition &amp; fees</a></li>
        <li><a href="Entrant.html#calculator">Grants calculator</a></li>
        <li><a href="Entrant.html#open-day">Open Day</a></li>
        <li><a href="Seasonal-Schools.html">Seasonal schools</a></li>
        <li><a href="Navigator.html">IBSU Navigator</a></li>
        <li><a href="Quiz.html">Choose a profession test</a></li>
      </ul></div>
      <div class="foot-col"><h6>Student</h6><ul>
        <li><a href="Academic-Calendar.html">Academic Calendar</a></li>
        <li><a href="Exchange.html">Exchange programmes</a></li>
        <li><a href="Student-Clubs.html">Student Clubs</a></li>
        <li><a href="News-Student.html">Student news</a></li>
        <li><a href="IBSU-Blog.html">IBSU Blog</a></li>
        <li><a href="Career.html">Career Planning</a></li>
        <li><a href="Student.html#alumni">Alumni Relations</a></li>
        <li><a href="https://emis.ibsu.edu.ge/login">EMIS IBSU</a></li>
      </ul></div>
      <div class="foot-col"><h6>Research</h6><ul>
        <li><a href="Research.html">Research Activity</a></li>
        <li><a href="Research-Conferences.html">Conferences</a></li>
        <li><a href="Scientific-Journals.html">Journals</a></li>
        <li><a href="Research-Projects.html">Projects</a></li>
      </ul></div>
      <div class="foot-col"><h6>News &amp; Centers</h6><ul>
        <li><a href="News.html">News</a></li>
        <li><a href="Announcements.html">Announcements</a></li>
        <li><a href="Events.html">Events Calendar</a></li>
        <li><a href="IBSU-Media.html">IBSU in the Media</a></li>
        <li><a href="TEC-MIT-IBSU.html">MIT x IBSU</a></li>
        <li><a href="Vacancies.html">Vacancies</a></li>
        <li><a href="Contact.html">Contact</a></li>
      </ul></div>
    </div>
    <div class="foot-bottom">
      <div>© 2026 IBSU · A redesign concept · <a href="Privacy.html" style="color:inherit;border-bottom:1px solid currentColor;">Privacy Policy</a></div>
      <div style="font-family: var(--font-serif); font-style: italic; font-weight: 300; font-size: 16px; letter-spacing: 0; color: var(--hall-fg);">— Five schools, one courtyard.</div>
    </div>
  </div>
</footer>`;

  inject(NAV, "top");
  inject(FOOTER, "bottom");

  /* Universal liquid-marble background — replaces the dark scrolling video.
     Resting tone matches the sub-page navy (#00132f) so the existing
     translucent veils read exactly as before; hovering uncovers the white
     relief glowing out of the dark. */
  document.documentElement.setAttribute("data-marble-rest", "0,19,47");
  var mbStyle = document.createElement("style");
  mbStyle.textContent = ".site-bg-video,.site-bg-canvas{display:none!important;}";
  document.head.appendChild(mbStyle);
  if (!document.querySelector('script[data-marble-bg]')) {
    var mb = document.createElement("script");
    mb.src = "marble-bg.js?v=9";
    mb.setAttribute("data-marble-bg", "");
    document.body.appendChild(mb);
  }

  // Load the full-screen menu (self-injecting, self-wiring)
  if (!document.querySelector('script[data-menu-core]')) {
    var s = document.createElement("script");
    s.src = "menu-core.js";
    s.setAttribute("data-menu-core", "");
    document.body.appendChild(s);
  }
})();
