import './Marquee.css';

const ITEMS = ['Maturitní plesy', 'Party', 'Konference', 'Festivaly', 'Koncerty'];

// Slow, endless strip of the events we shoot. The list is repeated so the loop is seamless.
export default function Marquee() {
  const row = (hidden) => (
    <ul className="marquee__row" aria-hidden={hidden || undefined}>
      {[...ITEMS, ...ITEMS].map((item, i) => (
        <li key={i}>
          {item}
          <span className="marquee__dot" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );

  return (
    <section className="marquee" aria-label="Co fotíme">
      <div className="marquee__track">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
