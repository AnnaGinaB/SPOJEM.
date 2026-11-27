import Placeholder from '../components/Placeholder';

const STEPS = [
  {
    word: 'Před',
    title: 'Nalákáme lidi na tvoji akci',
    text: 'Tři až čtyři týdny předem chystáme posty, reels a odpočet na sítě, včetně příspěvků pro sponzory. Pomáhají prodat víc lístků.',
  },
  {
    word: 'Během',
    title: 'Zachytíme atmosféru',
    text: 'Fotograf a kameraman jsou s tebou celý večer, od příchodu hostů přes hlavní momenty až po půlnoční.',
  },
  {
    word: 'Po',
    title: 'Obsah máš druhý den v mobilu',
    text: '30 fotek do druhého dne, reels a aftermovie do 5 dní, kompletní galerie do týdne.',
  },
];

export default function Steps() {
  return (
    <section className="section" id="jak-to-funguje" aria-labelledby="steps-title">
      <div className="section__inner">
        <header className="section__head">
          <h2 className="section__title" id="steps-title">
            Před<span className="red">.</span> Během<span className="red">.</span> Po<span className="red">.</span>
          </h2>
          <p className="section__lead">
            Většina fotografů přijde jen na samotnou akci. My se o&nbsp;obsah postaráme od prvního postu po aftermovie.
          </p>
        </header>

        <ol className="steps">
          {STEPS.map(s => (
            <li className="step" key={s.word}>
              <Placeholder label={`${s.word} akcí`} ratio="4 / 5" />
              <p className="step__word">
                {s.word}
                <span className="red">.</span>
              </p>
              <h3 className="step__title">{s.title}</h3>
              <p className="step__text">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
