import './Marquee.css';

const ITEMS = ['Maturitní plesy', 'Party', 'Konference', 'Festivaly', 'Koncerty'];

// Calm, centred row of the events we shoot, separated by small red squares.
export default function Marquee() {
  return (
    <section className="marquee" aria-label="Co fotíme">
      <ul className="marquee__row">
        {ITEMS.map((item, i) => (
          <li key={item} className={i === 3 ? 'marquee__second' : undefined}>
            {i > 0 && <span className="marquee__dot" aria-hidden="true" />}
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
