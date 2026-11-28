import { useEffect, useState } from 'react';
import TEAM from './team';
import { fetchPortfolio } from '../lib/supabase';
import Placeholder from '../components/Placeholder';
import Lightbox from '../components/Lightbox';
import { cropStyle } from '../lib/crop';
import './PersonPanel.css';

export const PAGE_HASH = 'galerie';
const isOpen = () => window.location.hash === `#${PAGE_HASH}`;

// Kinds of work on the page: photos (Gina's categories) and videos (Tadeáš's categories).
const KINDS = [
  { id: 'foto', label: 'Fotky', person: 'gina' },
  { id: 'video', label: 'Videa', person: 'tadeas' },
];
const personOf = slug => TEAM.find(p => p.slug === slug);

// Full-screen portfolio opened from "Portfolio" in the menu (#galerie).
export default function PortfolioPage() {
  const [open, setOpen] = useState(isOpen);
  const [kind, setKind] = useState('foto');
  const [cat, setCat] = useState(null);
  const [db, setDb] = useState({}); // person slug -> items from Supabase
  const [light, setLight] = useState(null);

  useEffect(() => {
    const onHash = () => {
      setOpen(isOpen());
      setLight(null);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    let alive = true;
    TEAM.forEach(p =>
      fetchPortfolio(p.slug).then(items => alive && setDb(d => ({ ...d, [p.slug]: items || [] })))
    );
    return () => {
      alive = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => e.key === 'Escape' && light === null && close();
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, light]);

  const close = () => {
    window.location.hash = 'portfolio';
  };

  if (!open) return null;

  const k = KINDS.find(x => x.id === kind);
  const person = personOf(k.person);
  const fromDb = db[person.slug];
  const work = fromDb && fromDb.length ? fromDb : person.work;
  const filled = person.categories.filter(c => work.some(w => w.cat === c && w.src));
  const tabs = filled.length ? filled : person.categories;
  const active = tabs.includes(cat) ? cat : tabs[0];
  const shown = work.filter(w => w.cat === active);
  const photos = shown.filter(w => w.src);

  const pickKind = id => {
    setKind(id);
    setCat(null);
    setLight(null);
  };

  return (
    <div className="panel" role="dialog" aria-modal="true" aria-labelledby="gallery-title">
      <a className="panel__back" href="#top">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
        Hlavní stránka
      </a>
      <button type="button" className="panel__close" onClick={close} aria-label="Zavřít portfolio">
        <span />
        <span />
      </button>

      <div className="panel__inner">
        <section className="panel__work gallery">
          <h2 className="gallery__title" id="gallery-title">
            Portfolio<span className="red">.</span>
          </h2>

          <div className="gallery__kinds" role="tablist" aria-label="Fotky nebo videa">
            {KINDS.map(x => (
              <button
                key={x.id}
                type="button"
                role="tab"
                aria-selected={kind === x.id}
                className={`gallery__kind${kind === x.id ? ' is-active' : ''}`}
                onClick={() => pickKind(x.id)}
              >
                {x.label}
              </button>
            ))}
          </div>

          <div className="panel__tabs" role="tablist" aria-label="Kategorie">
            {tabs.map(t => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active === t}
                className={`panel__tab${active === t ? ' is-active' : ''}`}
                onClick={() => {
                  setCat(t);
                  setLight(null);
                }}
              >
                {t}
              </button>
            ))}
          </div>

          <ul className="panel__grid" key={`${kind}-${active}`}>
            {shown.map((w, i) => (
              <li key={w.id || i}>
                {w.src ? (
                  <button
                    type="button"
                    className="panel__open"
                    onClick={() => setLight(photos.indexOf(w))}
                    aria-label="Zobrazit na celou obrazovku"
                  >
                    <img className="panel__img" src={w.src} alt={w.alt || w.cat} loading="lazy" style={cropStyle(w.crop)} />
                  </button>
                ) : (
                  <Placeholder label={w.cat} ratio="4 / 5" />
                )}
              </li>
            ))}
          </ul>

          <a className="gallery__who" href={`#${person.slug}`}>
            {kind === 'foto' ? 'Fotí' : 'Točí'} {person.name} → <span>více o {kind === 'foto' ? 'ní' : 'něm'}</span>
          </a>
        </section>
      </div>

      {light !== null && photos.length > 0 && (
        <Lightbox images={photos} index={light} onIndex={setLight} onClose={() => setLight(null)} />
      )}
    </div>
  );
}
