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

  // Play the intro every time the page comes into view: first open, reload, back button,
  // and when a viewer re-shows a page it had only hidden (it may keep the page alive instead of reloading).
  useEffect(() => {
    const el = heroRef.current;
    let shown = false; // is the hero currently on screen?
    let lastPlay = -Infinity;
    const COOLDOWN_MS = 2500; // never start twice in a row for one opening

    // Wait until the page has stopped changing size (a viewer panel may still be sliding open),
    // so the logo never visibly grows; then fly it in.
    const SETTLE_MS = 250;
    const MAX_WAIT_MS = 1500;
    let settleTimer = 0;
    let waitStart = 0;
    let lastSize = '';
    const sizeOf = () => `${el.clientWidth}x${el.clientHeight}`;
    const settle = () => {
      const size = sizeOf();
      const waited = performance.now() - waitStart;
      if (size === lastSize || waited > MAX_WAIT_MS) {
        if (!shown) return;
        lastPlay = performance.now();
        play();
        return;
      }
      lastSize = size;
      settleTimer = setTimeout(settle, SETTLE_MS);
    };

    const appear = () => {
      if (shown) return;
      shown = true;
      if (performance.now() - lastPlay < COOLDOWN_MS) return;
      setRun(0); // hide the logo while waiting
      clearTimeout(settleTimer);
      waitStart = performance.now();
      lastSize = sizeOf();
      settleTimer = setTimeout(settle, SETTLE_MS);
    };
    const disappear = () => {
      shown = false;
      clearTimeout(settleTimer);
    };

    // 1) In / out of view (v2 also notices a page hidden by opacity or covered by something else)
    let io;
    if ('IntersectionObserver' in window) {
      const v2 = { trackVisibility: true, delay: 100 };
      const cb = entries => {
        const e = entries[entries.length - 1];
        const visible = e.isIntersecting && (e.isVisible === undefined || e.isVisible);
        if (visible) appear();
        else disappear();
      };
      try {
        io = new IntersectionObserver(cb, v2);
      } catch {
        io = new IntersectionObserver(cb);
      }
      io.observe(el);
    } else {
      appear();
    }

    // 2) Browser tab hidden / shown
    const onVisibility = () => {
      if (document.hidden) disappear();
      else if (!io) appear();
    };

    // 3) Back button restores the page from cache
    const onPageShow = e => {
      if (e.persisted) {
        disappear();
        appear();
      }
    };

    // 4) The browser stops drawing a page nobody can see. A long pause between frames means
    //    the page was hidden, so treat its return as a fresh open.
    let raf = 0;
    let last = performance.now();
    const tick = now => {
      if (now - last > 700 && !document.hidden) {
        disappear();
        appear(); // ignored if the intro just started (cooldown)
      }
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      io?.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(settleTimer);
      document.removeEventListener('visibilitychange', onVisibility);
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
          <Logo key={run} animate={run > 0} hidden={run === 0} />
        </button>
      </h1>
    </main>
  );
}
