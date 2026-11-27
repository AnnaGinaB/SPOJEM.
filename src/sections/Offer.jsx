const PACKAGES = [
  {
    name: 'Ples foto',
    price: '7 900 Kč',
    items: [
      'celý večer: nástup, předtančení, šerpování, půlnoční',
      '300+ upravených fotek',
      '30 fotek do druhého dne',
    ],
  },
  {
    name: 'Ples foto + video',
    price: '17 900 Kč',
    featured: true,
    items: ['vše z balíčku Ples foto', 'aftermovie 2–3 minuty', '3 reels na sítě'],
  },
  {
    name: 'Celý maturák',
    price: '27 900 Kč',
    items: [
      'promo 3–4 týdny před plesem: 6 postů a reels, odpočet, posty pro sponzory',
      'vše z balíčku Ples foto + video',
      'obsah na sítě i po plese',
    ],
    note: 'Při 400 hostech vychází na 70 Kč na lístek.',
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
            Balíčky pro maturitní plesy. Pro jiné akce ti připravíme nabídku na míru.
          </p>
        </header>

        <ul className="packages">
          {PACKAGES.map(p => (
            <li className={`package${p.featured ? ' package--featured' : ''}`} key={p.name}>
              {p.featured && <span className="package__tag">Doporučujeme</span>}
              <h3 className="package__name">{p.name}</h3>
              <p className="package__price">{p.price}</p>
              <ul className="package__items">
                {p.items.map(it => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
              {p.note && <p className="package__note">{p.note}</p>}
            </li>
          ))}
        </ul>

        <div className="offer__extra">
          <p>
            <strong>Doplňky na míru:</strong> fotokoutek s&nbsp;tiskem, focení zkoušky nástupu, teaser video na lístky.
          </p>
          <p>
            <strong>Platba:</strong> 50&nbsp;% záloha, 50&nbsp;% po plese.
          </p>
        </div>
      </div>
    </section>
  );
}
