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
      <p className="hero-intro__lead">Fotky, reels i&nbsp;aftermovie z&nbsp;vaší akce od jednoho týmu.</p>
    </div>
  );
}
