import './Marquee.css';

const ITEMS = ['Maturitní plesy', 'Party', 'Konference', 'Festivaly', 'Koncerty', 'Workshopy'];
const HALF = Math.ceil(ITEMS.length / 2);

// Calm, centred row of the events we shoot, separated by small red squares.
// Two halves: side by side on wide screens, stacked (each centred) on phones.
export default function Marquee() {
  const item = (label, i) => (
    <li key={label} className={i === HALF ? 'marquee__second' : undefined}>
      {i > 0 && <span className="marquee__dot" aria-hidden="true" />}
      {label}
    </li>
  );

  return (
    <section className="marquee" aria-label="Co fotíme">
      <ul className="marquee__row">
        <li className="marquee__group">
          <ul>{ITEMS.slice(0, HALF).map((l, i) => item(l, i))}</ul>
        </li>
        <li className="marquee__group">
          <ul>{ITEMS.slice(HALF).map((l, i) => item(l, i + HALF))}</ul>
        </li>
      </ul>
    </section>
  );
}
