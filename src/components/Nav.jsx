import { useEffect, useState } from 'react';
import Logo from './Logo';
import './Nav.css';

const LINKS = [
  { href: '#jak-to-funguje', label: 'Jak to funguje' },
  { href: '#portfolio', label: 'Portfolio' },
  { href: '#balicky', label: 'Balíčky' },
  { href: '#o-nas', label: 'O nás' },
  { href: '#kontakt', label: 'Kontakt' },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Solid bar + small logo once the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Mobile menu: lock page scroll, close on Esc or when the screen gets wide
  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => e.key === 'Escape' && setOpen(false);
    const mq = window.matchMedia('(min-width: 821px)');
    const onWide = () => mq.matches && setOpen(false);
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    mq.addEventListener('change', onWide);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onWide);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`nav${scrolled ? ' nav--scrolled' : ''}${open ? ' nav--open' : ''}`}>
      <div className="nav__inner">
        <a className="nav__brand" href="#top" aria-label="SPOJEM. – zpět nahoru" onClick={close}>
          <Logo />
        </a>

        <nav className="nav__links" aria-label="Hlavní menu">
          {LINKS.map(l => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className="nav__toggle"
          aria-label={open ? 'Zavřít menu' : 'Otevřít menu'}
          aria-expanded={open}
          aria-controls="nav-menu"
          onClick={() => setOpen(o => !o)}
        >
          <span />
          <span />
        </button>
      </div>

      <div id="nav-menu" className="nav__menu" hidden={!open}>
        <nav aria-label="Menu">
          {LINKS.map(l => (
            <a key={l.href} href={l.href} onClick={close}>
              {l.label}
              <span className="red">.</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
