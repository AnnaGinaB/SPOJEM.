import { useEffect, useState } from 'react';
import Placeholder from '../components/Placeholder';
import TEAM from './team';
import { fetchPortfolio } from '../lib/supabase';
import './PersonPanel.css';

const bySlug = slug => TEAM.find(p => p.slug === slug);
const fromHash = () => bySlug(window.location.hash.slice(1)) || null;

// Full-screen profile of one team member, opened by #gina / #tadeas in the address.
// Closing goes back to the "O nás" section; the browser's back button closes it too.
export default function PersonPanel() {
  const [person, setPerson] = useState(fromHash);
  const [cat, setCat] = useState('Vše');
  const [dbWork, setDbWork] = useState(null); // photos from Supabase, null = not loaded / not connected

  // Load this person's photos from the database (falls back to the built-in ones).
  useEffect(() => {
    if (!person) return undefined;
    let alive = true;
    setDbWork(null);
    fetchPortfolio(person.slug).then(items => alive && setDbWork(items));
    return () => {
      alive = false;
    };
  }, [person]);

  useEffect(() => {
    const onHash = () => {
      setPerson(fromHash());
      setCat('Vše');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!person) return undefined;
    const onKey = e => e.key === 'Escape' && close();
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [person]);

  const close = () => {
    window.location.hash = 'o-nas';
  };

  if (!person) return null;
  const other = TEAM.find(p => p.slug !== person.slug);
  const work = dbWork && dbWork.length ? dbWork : person.work;
  const tabs = ['Vše', ...person.categories.filter(c => work.some(w => w.cat === c))];
  const shown = cat === 'Vše' ? work : work.filter(w => w.cat === cat);

  return (
    <div className="panel" role="dialog" aria-modal="true" aria-labelledby="panel-name" key={person.slug}>
      <button type="button" className="panel__close" onClick={close} aria-label="Zavřít profil">
        <span />
        <span />
      </button>

      <div className="panel__inner">
        <header className="panel__head">
          <Placeholder label={`Fotka – ${person.name}`} ratio="4 / 5" className="panel__photo" />
          <div className="panel__intro">
            <p className="panel__role">{person.role}</p>
            <h2 className="panel__name" id="panel-name">
              {person.name}
              <span className="red">.</span>
            </h2>
            <div className="panel__bio">
              {person.bio.map(t => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </div>
        </header>

        <section className="panel__work" aria-labelledby="panel-work">
          <h3 className="panel__work-title" id="panel-work">
            Portfolio<span className="red">.</span>
          </h3>
          <div className="panel__tabs" role="tablist" aria-label="Kategorie portfolia">
            {tabs.map(t => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={cat === t}
                className={`panel__tab${cat === t ? ' is-active' : ''}`}
                onClick={() => setCat(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <ul className="panel__grid" key={cat}>
            {shown.map((w, i) => (
              <li key={i}>
                {w.src ? (
                  <img className="panel__img" src={w.src} alt={w.alt || w.cat} loading="lazy" />
                ) : (
                  <Placeholder label={w.cat} ratio="4 / 5" />
                )}
              </li>
            ))}
          </ul>
        </section>

        {other && (
          <a className="panel__next" href={`#${other.slug}`}>
            <span className="panel__next-label">Další z týmu</span>
            <span className="panel__next-name">
              {other.name}
              <span className="red">.</span>
            </span>
          </a>
        )}
      </div>
    </div>
  );
}
