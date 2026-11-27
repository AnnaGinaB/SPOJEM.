import { useCallback, useEffect, useState } from 'react';
import LiquidEther from './components/LiquidEther';
import Logo from './components/Logo';

const LIQUID_START_MS = 1450; // the moment the dot lands

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export default function App() {
  // run = which intro is playing (0 = none yet). Clicking the logo replays it.
  const [run, setRun] = useState(0);
  const [liquidOn, setLiquidOn] = useState(false);

  const play = useCallback(() => setRun(r => r + 1), []);

  // Start the intro only once the page is actually on screen.
  useEffect(() => {
    if (prefersReducedMotion()) {
      setLiquidOn(true);
      return undefined;
    }
    if (!document.hidden) {
      play();
      return undefined;
    }
    const onVisible = () => {
      if (!document.hidden) {
        document.removeEventListener('visibilitychange', onVisible);
        play();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [play]);

  // The liquid wakes up as the dot lands (first intro only; replays keep it running).
  useEffect(() => {
    if (run !== 1) return undefined;
    const t = setTimeout(() => setLiquidOn(true), LIQUID_START_MS);
    return () => clearTimeout(t);
  }, [run]);

  return (
    <main className="hero">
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
