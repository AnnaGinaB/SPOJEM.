import { useEffect, useState } from 'react';
import LiquidEther from './components/LiquidEther';
import Logo from './components/Logo';

const INTRO_KEY = 'spojem-intro-seen';
const LIQUID_START_MS = 1200; // the moment the dot lands

// Play the logo intro once per visit, and never for people who turned animations off.
function shouldPlayIntro() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (sessionStorage.getItem(INTRO_KEY)) return false;
    sessionStorage.setItem(INTRO_KEY, '1');
  } catch {
    // storage unavailable: just play it
  }
  return true;
}

export default function App() {
  const [playIntro] = useState(shouldPlayIntro);
  const [liquidOn, setLiquidOn] = useState(!playIntro);

  useEffect(() => {
    if (!playIntro) return undefined;
    const t = setTimeout(() => setLiquidOn(true), LIQUID_START_MS);
    return () => clearTimeout(t);
  }, [playIntro]);

  return (
    <main className="hero">
      <div className={`hero__bg${playIntro ? ' hero__bg--intro' : ''}`}>
        {liquidOn && (
          <LiquidEther
            colors={['#ef4444', '#ef4444', '#ef4444']}
            mouseForce={20}
            cursorSize={100}
            persistence={0.75}
            autoDemo={true}
            autoSpeed={0.5}
            autoIntensity={2.2}
            intro={playIntro}
          />
        )}
      </div>

      <h1 className="hero__logo">
        <Logo animate={playIntro} />
      </h1>
    </main>
  );
}
