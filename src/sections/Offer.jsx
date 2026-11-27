import nbsp from '../components/nbsp';

const PACKAGES = [
  {
    name: 'Ples foto',
    scope: 'Jen ples',
    who: ['Gina'],
    price: '7 900 Kč',
    items: [
      'celý večer: nástup, předtančení, šerpování, půlnoční',
      '200 upravených fotek do 7 dní',
      'prvních 20 fotek do druhého dne',
    ],
  },
  {
    name: 'Ples video',
    scope: 'Jen ples',
    who: ['Tadeáš'],
    price: '12 900 Kč',
    items: [
      'celý večer: nástup, předtančení, šerpování, půlnoční',
      'aftermovie 2–3 minuty do 7 dní',
      '3 reels na sítě do 7 dní',
    ],
  },
  {
    name: 'Ples foto + video',
    scope: 'Jen ples',
    who: ['Gina', 'Tadeáš'],
    price: '17 900 Kč',
    featured: true,
    items: [
      'celý večer: fotky i video',
      '200 fotek do 7 dní, prvních 20 do druhého dne',
      'aftermovie 2–3 minuty a 3 reels do 7 dní',
    ],
  },
  {
    name: 'Celý maturák',
    scope: 'Před · Během · Po',
    who: ['Gina', 'Tadeáš'],
    price: '27 900 Kč',
    items: [
      'před: 3–4 týdny promo, 6 postů a reels, odpočet, posty pro sponzory',
      'během: vše z balíčku Ples\u00a0foto\u00a0+\u00a0video',
      'po: obsah na sítě i po plese',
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
              <p className="package__scope">{p.scope}</p>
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
      </div>
    </section>
  );
}
