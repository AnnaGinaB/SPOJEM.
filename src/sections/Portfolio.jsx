import Placeholder from '../components/Placeholder';

// Sample tiles until real work is added: replace with photos/videos from your events.
const WORK = [
  { type: 'Maturitní ples', ratio: '4 / 5', wide: false },
  { type: 'Party', ratio: '4 / 5', wide: false },
  { type: 'Konference', ratio: '4 / 5', wide: false },
  { type: 'Festival', ratio: '16 / 9', wide: true },
  { type: 'Workshop', ratio: '4 / 5', wide: false },
];

export default function Portfolio() {
  return (
    <section className="section" id="portfolio" aria-labelledby="portfolio-title">
      <div className="section__inner">
        <header className="section__head">
          <h2 className="section__title" id="portfolio-title">
            Portfolio<span className="red">.</span>
          </h2>
          <p className="section__lead">Ukázky z&nbsp;akcí, které jsme fotili a natáčeli.</p>
        </header>

        <ul className="work">
          {WORK.map((w, i) => (
            <li key={i} className={`work__item${w.wide ? ' work__item--wide' : ''}`}>
              <Placeholder label={w.type} ratio={w.ratio} />
              <p className="work__meta">
                <span className="work__type">{w.type}</span>
                <span className="work__name">Název akce</span>
              </p>
            </li>
          ))}
        </ul>
        <p className="note">Ukázkové dlaždice, nahradíme je fotkami a videi z vašich akcí.</p>
      </div>
    </section>
  );
}
