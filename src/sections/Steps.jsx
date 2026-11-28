import EditableImage from '../components/EditableImage';
import nbsp from '../components/nbsp';
import { useAdmin } from '../admin/AdminContext';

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
    title: 'Prvních 20 fotek máš druhý den',
    text: 'Prvních 20 fotek do druhého dne, 200 fotek, reels a aftermovie do 7 dní.',
  },
];

export default function Steps() {
  const { isAdmin, images } = useAdmin();
  // With photos uploaded (or while editing) the steps show them; otherwise a compact numbered version.
  const withPhotos = isAdmin || STEPS.some(s => images[`steps-${s.word.toLowerCase()}`]);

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

        <ol className={`steps${withPhotos ? '' : ' steps--numbers'}`}>
          {STEPS.map((s, i) => (
            <li className="step" key={s.word}>
              {withPhotos ? (
                <EditableImage slot={`steps-${s.word.toLowerCase()}`} label={`${s.word} akcí`} ratio="4 / 5" />
              ) : (
                <span className="step__num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
              )}
              <p className="step__word">
                {s.word}
                <span className="red">.</span>
              </p>
              <h3 className="step__title">{nbsp(s.title)}</h3>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
