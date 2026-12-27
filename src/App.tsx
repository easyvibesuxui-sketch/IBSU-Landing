// The page markup of the original hero3d.html (IBSU G: texts carry data-ui keys, filled per language by hero3d.js from
// content3d.js UI; the header's "About" is the GE/EN switch; the finale adds "Open the IBSU site"). The engine
// (public/js/hero3d.js) finds these elements by id and class, fills the scene texts in and drives them; React renders
// them once and never again.
export default function App() {
  return (
    <>
      {/* Preloader */}
      <div className="preloader" id="preloader" role="status" aria-live="polite">
        <p className="preloader__top caps" data-ui="preTop">IBSU, Tbilisi, since 1995</p>
        <div className="preloader__frame" id="preFrame">
          <p className="preloader__title display" data-ui="name">Four Years<br />at IBSU</p>
        </div>
        <div className="preloader__enter" id="preEnter" hidden>
          <button className="btn-frame display" id="enterBtn" type="button" data-ui="enter">Enter</button>
          <button className="sound caps" type="button" data-sound-toggle aria-pressed="true">
            <span className="sound__bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
            <span data-sound-label>Sound [on]</span>
          </button>
        </div>
        <p className="preloader__count caps" id="preCount">000</p>
        <p className="preloader__status caps" id="preStatus">Choosing</p>
        <p className="preloader__hint caps" id="preHint" data-ui="hint" hidden>Best on a large screen. Scroll slowly.</p>
      </div>

      {/* Fixed stage */}
      <main className="stage" id="stage">
        {/* The whole picture is one WebGL canvas: the hall in 3D, then the film it flies into */}
        <canvas className="stage__canvas" id="gl" aria-hidden="true"></canvas>
        <div className="fade fade--top" aria-hidden="true"></div>
        <div className="fade fade--bottom" aria-hidden="true"></div>

        <header className="header">
          <button className="header__about caps" type="button" id="langBtn" lang="ka" aria-label="Switch to Georgian">GE</button>
          <a className="header__logo display" href="#top" id="logo" aria-label="Four Years at IBSU — back to start" data-ui="name">Four Years<br />at IBSU</a>
          <button className="sound caps" type="button" data-sound-toggle aria-pressed="true">
            <span className="sound__bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
            <span data-sound-label>Sound [on]</span>
          </button>
        </header>

        {/* Painting card (top right) */}
        <button className="card" id="card" type="button" aria-label="View the painting" data-ui-label="cardLabel">
          <span className="card__img"><img id="cardImg" alt="" src="assets/paintings/ch1-thumb.webp" /></span>
          <span className="card__cap" id="cardCap">I/III, The choice</span>
        </button>

        {/* Scene texts are rendered here by js/hero3d.js from js/content3d.js */}
        <div className="titles" id="titles"></div>
        <div className="bodies" id="bodies"></div>
        <div className="centers" id="centers"></div>

        <a className="btn-frame btn-frame--center btn-frame--site display" id="siteBtn" href="../d/ibsu/index.html" data-ui="site">Open the IBSU site</a>
        <button className="btn-frame btn-frame--center btn-frame--again display" id="againBtn" type="button" data-ui="again">Watch again</button>

        {/* Chapter rail (bottom left) */}
        <nav className="rail" id="rail" aria-label="Chapters" data-ui-label="chapters">
          <button className="rail__item" type="button" data-chapter="0">
            <span className="rail__line"><i></i></span>
            <span className="rail__row">
              <img className="rail__thumb" alt="" src="assets/paintings/ch1-thumb.webp" />
              <span className="rail__view" data-ui="view">Click to view</span>
              <span className="rail__text"><span className="rail__meta" data-ui-rail-meta>I/III — Morning</span><span className="rail__name" data-ui-rail-name>Year one<br />The choice</span></span>
            </span>
          </button>
          <button className="rail__item" type="button" data-chapter="1">
            <span className="rail__line"><i></i></span>
            <span className="rail__row">
              <img className="rail__thumb" alt="" src="assets/paintings/ch2-thumb.webp" />
              <span className="rail__view" data-ui="view">Click to view</span>
              <span className="rail__text"><span className="rail__meta" data-ui-rail-meta>II/III — Noon</span><span className="rail__name" data-ui-rail-name>The years<br />of study</span></span>
            </span>
          </button>
          <button className="rail__item" type="button" data-chapter="2">
            <span className="rail__line"><i></i></span>
            <span className="rail__row">
              <img className="rail__thumb" alt="" src="assets/paintings/ch3-thumb.webp" />
              <span className="rail__view" data-ui="view">Click to view</span>
              <span className="rail__text"><span className="rail__meta" data-ui-rail-meta>III/III — Evening</span><span className="rail__name" data-ui-rail-name>Graduation<br />The way out</span></span>
            </span>
          </button>
        </nav>

        <p className="hint caps" id="hint"><span data-ui="scrollTo">Scroll to</span><br /><span id="hintWord">step inside</span></p>
      </main>

      {/* Original painting overlay */}
      <div className="overlay" id="overlay" role="dialog" aria-modal="true" aria-labelledby="ovTitle" hidden>
        <button className="overlay__close caps" type="button" id="ovClose"><span data-ui="close">Close</span> <span>(Esc)</span></button>
        <div className="overlay__left">
          <p className="overlay__year" id="ovYear"></p>
          <h2 className="overlay__title display" id="ovTitle"></h2>
          <p className="overlay__label" id="ovLabel"></p>
        </div>
        <figure className="overlay__figure"><img id="ovImg" alt="" /></figure>
        <div className="overlay__right" id="ovText"></div>
        <p className="overlay__note" id="ovNote" data-ui="note">This painting was made for this page. The film you scrolled through grows out of it.</p>
        <button className="sound sound--overlay caps" type="button" data-sound-toggle aria-pressed="true">
          <span className="sound__bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
          <span data-sound-label>Sound [on]</span>
        </button>
      </div>

      {/* Cursor (shown for a mouse only). Over the painting in the hall it turns into the museum's notice. */}
      <div className="cursor" id="cursor" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none">
          <circle className="cursor__ring" cx="8" cy="8" r="7.75" stroke="#FBF8EE" strokeOpacity="0.25" strokeWidth="0.5" />
          <circle className="cursor__dot" cx="8" cy="8" r="2" fill="#FBF8EE" />
        </svg>
        <span className="cursor__touch"><img src="assets/ui/cursor-cross.svg" width={8.70711} height={8.70711} alt="" /><span data-ui="touch">Please do not touch!</span></span>
      </div>

      {/* Scroll length */}
      <div className="scroll" id="top" aria-hidden="true"></div>

      <div className="no-gl caps" id="noGl"><p data-ui="noGl">This page needs WebGL 2.<br />Open it in a current browser.</p></div>
    </>
  );
}
