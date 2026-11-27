const PACKAGES = [
  {
    name: 'Ples foto',
    who: ['Gina'],
    price: '7 900 Kč',
    items: [
      'celý večer: nástup, předtančení, šerpování, půlnoční',
      '300+ upravených fotek',
      '30 fotek do druhého dne',
    ],
  },
  {
    name: 'Ples video',
    who: ['Tadeáš'],
    price: '12 900 Kč',
    items: ['celý večer: nástup, předtančení, šerpování, půlnoční', 'aftermovie 2–3 minuty', '3 reels na sítě'],
  },
  {
    name: 'Ples foto + video',
    who: ['Gina', 'Tadeáš'],
    price: '17 900 Kč',
    featured: true,
    items: ['vše z balíčku Ples foto', 'aftermovie 2–3 minuty', '3 reels na sítě'],
  },
  {
    name: 'Celý maturák',
    who: ['Gina', 'Tadeáš'],
    price: '27 900 Kč',
    items: [
      'promo 3–4 týdny před plesem: 6 postů a reels, odpočet, posty pro sponzory',
      'vše z balíčku Ples foto\u00a0+\u00a0video',
      'obsah na sítě i po plese',
    ],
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
            Vyber si, koho z&nbsp;nás chceš: Ginu na fotky, Tadeáše na video, nebo oba.
          </p>
        </header>

        <ul className="packages">
          {PACKAGES.map(p => (
            <li className={`package${p.featured ? ' package--featured' : ''}`} key={p.name}>
              {p.featured && <span className="package__tag">Doporučujeme</span>}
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
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
