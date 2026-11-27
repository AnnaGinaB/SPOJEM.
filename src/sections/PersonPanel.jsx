import { useEffect, useState } from 'react';
import Placeholder from '../components/Placeholder';
import TEAM from './team';
import './PersonPanel.css';

const bySlug = slug => TEAM.find(p => p.slug === slug);
const fromHash = () => bySlug(window.location.hash.slice(1)) || null;

// Full-screen profile of one team member, opened by #gina / #tadeas in the address.
// Closing goes back to the "O nás" section; the browser's back button closes it too.
export default function PersonPanel() {
  const [person, setPerson] = useState(fromHash);

  useEffect(() => {
    const onHash = () => setPerson(fromHash());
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
          <ul className="panel__grid">
            {person.work.map((w, i) => (
              <li key={i}>
                <Placeholder label={w} ratio="4 / 5" />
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
