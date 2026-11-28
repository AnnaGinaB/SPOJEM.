import nbsp from '../components/nbsp';

const PACKAGES = [
  {
    name: 'Foto',
    who: ['Gina'],
    price: '20 000 Kč',
    items: ['celá akce', '200 upravených fotek do 7 dní', 'prvních 20 fotek do druhého dne'],
  },
  {
    name: 'Video',
    who: ['Tadeáš'],
    price: '20 000 Kč',
    items: ['celá akce', 'aftermovie 2–3 minuty do 7 dní', '3 reels na sítě do 7 dní'],
  },
  {
    name: 'Foto + video',
    who: ['Gina', 'Tadeáš'],
    price: '40 000 Kč',
    featured: true,
    items: ['celá akce, přijdeme oba', 'vše z balíčku Foto', 'vše z balíčku Video'],
  },
];

export default function Offer() {
  return (
    <section className="section" id="nabidka" aria-labelledby="offer-title">
      <div className="section__inner">
        <header className="section__head">
          <h2 className="section__title" id="offer-title">
            Nabídka<span className="red">.</span>
          </h2>
          <p className="section__lead">
            Vyberte si, koho z&nbsp;nás chcete: Ginu na fotky, Tadeáše na video, nebo oba.
          </p>
        </header>

        <ul className="packages">
          {PACKAGES.map(p => (
            <li className={`package${p.featured ? ' package--featured' : ''}`} key={p.name}>
              {p.featured && <span className="package__tag">Doporučujeme</span>}
              {p.scope && <p className="package__scope">{p.scope}</p>}
              <h3 className="package__name">{p.name}</h3>
              <p className="package__who">
                <span className="package__faces" aria-hidden="true">
                  {p.who.map(n => (
                    <span className="package__face" key={n}>
                      {n[0]}
                    </span>
                  ))}
                </span>
                {p.who.join(' + ')}
              </p>
              <p className="package__price">{p.price}</p>
              <ul className="package__items">
                {p.items.map(it => (
                  <li key={it}>{nbsp(it)}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <p className="offer__custom">
          Jiná akce? <a href="#kontakt">Napište nám</a> a&nbsp;připravíme nabídku na míru.
        </p>
      </div>
    </section>
  );
}
