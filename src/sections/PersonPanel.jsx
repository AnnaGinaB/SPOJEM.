import { useEffect, useState } from 'react';
import TEAM from './team';
import { fetchPortfolio } from '../lib/supabase';
import { useAdmin } from '../admin/AdminContext';
import EditableImage from '../components/EditableImage';
import Placeholder from '../components/Placeholder';
import Lightbox from '../components/Lightbox';
import AdminGallery from '../admin/AdminGallery';
import { cropStyle } from '../lib/crop';
import './PersonPanel.css';

const bySlug = slug => TEAM.find(p => p.slug === slug);
const fromHash = () => bySlug(window.location.hash.slice(1)) || null;

// Full-screen profile of one team member, opened by #gina / #tadeas in the address.
// Closing goes back to the "O nás" section; the browser's back button closes it too.
export default function PersonPanel() {
  const { isAdmin } = useAdmin();
  const [person, setPerson] = useState(fromHash);
  const [cat, setCat] = useState(null); // chosen category tab (null = first one with photos)
  const [dbWork, setDbWork] = useState(null); // photos from Supabase, null = not loaded / not connected
  const [light, setLight] = useState(null); // index of the photo open in full screen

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
      setCat(null);
      setLight(null);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!person) return undefined;
    const onKey = e => e.key === 'Escape' && light === null && close();
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [person, light]);

  const close = () => {
    window.location.hash = 'o-nas';
  };

  if (!person) return null;
  const other = TEAM.find(p => p.slug !== person.slug);
  // Admins always work with the database list (even when empty); visitors fall back to built-in photos.
  const work = isAdmin && dbWork ? dbWork : dbWork && dbWork.length ? dbWork : person.work;
  // Photos are always shown sorted into categories; admins see every category, visitors only filled ones.
  const tabs = person.categories.filter(c => isAdmin || work.some(w => w.cat === c));
  const firstFilled = tabs.find(c => work.some(w => w.cat === c)) || tabs[0];
  const active = tabs.includes(cat) ? cat : firstFilled;
  const shown = work.filter(w => w.cat === active);
  const photos = shown.filter(w => w.src);

  return (
    <div className="panel" role="dialog" aria-modal="true" aria-labelledby="panel-name" key={person.slug}>
      <a className="panel__back" href="#top">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
        Hlavní stránka
      </a>
      <button type="button" className="panel__close" onClick={close} aria-label="Zavřít profil">
        <span />
        <span />
      </button>

      <div className="panel__inner">
        <header className="panel__head">
          <EditableImage slot={`team-${person.slug}`} label={`Fotka – ${person.name}`} className="panel__photo" />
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

          {isAdmin && dbWork ? (
            <AdminGallery person={person} items={dbWork} setItems={setDbWork} cat={active} />
          ) : (
            <ul className="panel__grid" key={active}>
              {shown.map((w, i) => (
                <li key={w.id || i}>
                  {w.src ? (
                    <button
                      type="button"
                      className="panel__open"
                      onClick={() => setLight(photos.indexOf(w))}
                      aria-label="Zobrazit fotku na celou obrazovku"
                    >
                      <img
                        className="panel__img"
                        src={w.src}
                        alt={w.alt || w.cat}
                        loading="lazy"
                        style={cropStyle(w.crop)}
                      />
                    </button>
                  ) : (
                    <Placeholder label={w.cat} ratio="4 / 5" />
                  )}
                </li>
              ))}
            </ul>
          )}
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

      {light !== null && photos.length > 0 && (
        <Lightbox images={photos} index={light} onIndex={setLight} onClose={() => setLight(null)} />
      )}
    </div>
  );
}
