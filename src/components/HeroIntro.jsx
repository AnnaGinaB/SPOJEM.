import './HeroIntro.css';

// Text under the logo. It fades in once the logo's dot has landed.
export default function HeroIntro({ animate = false, hidden = false }) {
  return (
    <div
      className={`hero-intro${animate ? ' hero-intro--anim' : ''}`}
      style={hidden ? { visibility: 'hidden' } : undefined}
    >
      <p className="hero-intro__claim">
        Před<span className="red">.</span> Během<span className="red">.</span> Po<span className="red">.</span>
      </p>
      <p className="hero-intro__lead">Fotky, reels i aftermovie z tvé akce od jednoho týmu.</p>
      <div className="hero-intro__actions">
        <a className="btn btn--primary" href="#kontakt">
          Chci nabídku
        </a>
        <a className="btn btn--ghost" href="#portfolio">
          Portfolio
        </a>
      </div>
      <p className="hero-intro__badge">
        <span className="hero-intro__pulse" aria-hidden="true" />
        Volné termíny na maturáky 2027
      </p>
    </div>
  );
}
