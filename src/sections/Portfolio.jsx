import { useEffect, useMemo, useState } from 'react';
import Lightbox from '../components/Lightbox';
import Placeholder from '../components/Placeholder';
import { fetchHighlights } from '../lib/supabase';
import { cropStyle } from '../lib/crop';
import { useAdmin } from '../admin/AdminContext';
import TEAM from './team';
import './Portfolio.css';

// Mix Gina's and Tadeáš's photos so neither row belongs to just one person.
function interleave(list) {
  const byPerson = TEAM.map(t => list.filter(i => i.person === t.slug));
  const out = [];
  for (let k = 0; byPerson.some(l => l[k]); k++) byPerson.forEach(l => l[k] && out.push(l[k]));
  return out;
}

// Two rows of photos gliding in opposite directions. Hover pauses, click opens full screen.
export default function Portfolio() {
  const { isAdmin } = useAdmin();
  const [photos, setPhotos] = useState(null);
  const [light, setLight] = useState(null);

  useEffect(() => {
    fetchHighlights().then(items => setPhotos(items ? interleave(items) : []));
  }, []);

  const rows = useMemo(() => {
    if (!photos || photos.length === 0) return null;
    const a = photos.filter((_, i) => i % 2 === 0);
    const b = photos.filter((_, i) => i % 2 === 1);
    const rowB = b.length ? b : [...a].reverse();
    // repeat short rows so the strip is always wider than the screen
    const fill = row => {
      const out = [];
      while (out.length < 8) out.push(...row);
      return out;
    };
    return [fill(a), fill(rowB)];
  }, [photos]);

  const open = item => setLight(photos.findIndex(p => p.id === item.id));

  return (
    <section className="section section--strip" id="portfolio" aria-labelledby="portfolio-title">
      <div className="section__inner">
        <header className="section__head">
          <h2 className="section__title" id="portfolio-title">
            Portfolio<span className="red">.</span>
          </h2>
        </header>
      </div>

      {rows ? (
        <div className="strip">
          {rows.map((row, r) => (
            <div className={`strip__row${r === 1 ? ' strip__row--reverse' : ''}`} key={r}>
              <ul className="strip__track" style={{ '--dur': `${Math.max(60, row.length * 9)}s` }}>
                {[...row, ...row].map((item, i) => (
                  <li key={`${item.id}-${i}`} aria-hidden={i >= row.length || undefined}>
                    <button
                      type="button"
                      className="strip__photo"
                      onClick={() => open(item)}
                      tabIndex={i >= row.length ? -1 : 0}
                      aria-label="Zobrazit fotku na celou obrazovku"
                    >
                      <img src={item.src} alt={item.alt} loading="lazy" draggable={false} style={cropStyle(item.crop)} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <div className="section__inner">
          <ul className="strip__empty">
            {[0, 1, 2].map(i => (
              <li key={i}>
                <Placeholder ratio="4 / 5" />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="section__inner">
        {isAdmin && (
          <p className="strip__hint">
            Fotky sem vybereš hvězdičkou ★ u fotky ve svém portfoliu. Dokud žádnou neoznačíš, jedou tu první fotky
            z portfolií.
          </p>
        )}
        <div className="strip__links">
          {TEAM.map(t => (
            <a key={t.slug} className="strip__link" href={`#${t.slug}`}>
              Portfolio – {t.name}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
          ))}
        </div>
      </div>

      {light !== null && photos?.length > 0 && (
        <Lightbox images={photos} index={light} onIndex={setLight} onClose={() => setLight(null)} />
      )}
    </section>
  );
}
