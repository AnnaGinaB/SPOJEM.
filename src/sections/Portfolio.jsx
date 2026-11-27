import { useState } from 'react';
import EditableImage from '../components/EditableImage';
import Lightbox from '../components/Lightbox';
import { useAdmin } from '../admin/AdminContext';

// Highlights from our work. Each tile is a photo spot the admin can fill in by clicking it.
const WORK = [
  { slot: 'portfolio-1', type: 'Maturitní ples', ratio: '4 / 5' },
  { slot: 'portfolio-2', type: 'Party', ratio: '4 / 5' },
  { slot: 'portfolio-3', type: 'Konference', ratio: '4 / 5' },
  { slot: 'portfolio-4', type: 'Festival', ratio: '16 / 9', wide: true },
  { slot: 'portfolio-5', type: 'Workshop', ratio: '4 / 5' },
];

export default function Portfolio() {
  const { isAdmin, images } = useAdmin();
  const [light, setLight] = useState(null);
  const photos = WORK.filter(w => images[w.slot]).map(w => ({ src: images[w.slot].src, alt: w.type, slot: w.slot }));

  return (
    <section className="section" id="portfolio" aria-labelledby="portfolio-title">
      <div className="section__inner">
        <header className="section__head">
          <h2 className="section__title" id="portfolio-title">
            Portfolio<span className="red">.</span>
          </h2>
        </header>

        <ul className="work">
          {WORK.map(w => {
            const idx = photos.findIndex(p => p.slot === w.slot);
            return (
              <li key={w.slot} className={`work__item${w.wide ? ' work__item--wide' : ''}`}>
                {!isAdmin && idx >= 0 ? (
                  <button
                    type="button"
                    className="work__open"
                    onClick={() => setLight(idx)}
                    aria-label="Zobrazit fotku na celou obrazovku"
                  >
                    <EditableImage slot={w.slot} label={w.type} ratio={w.ratio} />
                  </button>
                ) : (
                  <EditableImage slot={w.slot} label={w.type} ratio={w.ratio} />
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {light !== null && photos.length > 0 && (
        <Lightbox images={photos} index={light} onIndex={setLight} onClose={() => setLight(null)} />
      )}
    </section>
  );
}
