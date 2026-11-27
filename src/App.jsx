import { useCallback, useEffect, useRef, useState } from 'react';
import LiquidEther from './components/LiquidEther';
import Logo from './components/Logo';

const LIQUID_START_MS = 1450; // the moment the dot lands

export default function App() {
  // run = which intro is playing (0 = none yet). Clicking the logo replays it.
  const [run, setRun] = useState(0);
  const [liquidOn, setLiquidOn] = useState(false);

  const play = useCallback(() => setRun(r => r + 1), []);

  const heroRef = useRef(null);

  // Play the intro every time the page is opened, starting only once the hero is actually on screen
  // (so it never runs unseen in a background tab or a preview that is still hidden).
  useEffect(() => {
    const el = heroRef.current;
    let played = false;
    const start = () => {
      if (played || document.hidden) return;
      played = true;
      play();
    };
    let io;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) start();
      });
      io.observe(el);
    } else {
      start();
    }
    const onVisible = () => {
      if (!document.hidden && io) {
        io.disconnect();
        io.observe(el);
      }
    };
    // Coming back via the browser's back button restores the page from cache: play again.
    const onPageShow = e => {
      if (e.persisted) play();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, [play]);

  // The liquid wakes up as the dot lands (first intro only; replays keep it running).
  useEffect(() => {
    if (run !== 1) return undefined;
    const t = setTimeout(() => setLiquidOn(true), LIQUID_START_MS);
    return () => clearTimeout(t);
  }, [run]);

  return (
    <main className="hero" ref={heroRef}>
      <div className={`hero__bg${liquidOn ? ' hero__bg--on' : ''}`}>
        {liquidOn && (
          <LiquidEther
            colors={['#ef4444', '#ef4444', '#ef4444']}
            mouseForce={20}
            cursorSize={100}
            persistence={0.75}
            autoDemo={true}
            autoSpeed={0.5}
            autoIntensity={2.2}
          />
        )}
      </div>

      <h1 className="hero__logo">
        <button type="button" className="hero__replay" onClick={play} aria-label="Přehrát animaci loga">
          <Logo key={run} animate={run > 0} hidden={run === 0 && !liquidOn} />
        </button>
      </h1>
    </main>
  );
}
