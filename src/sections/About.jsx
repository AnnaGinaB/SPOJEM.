import EditableImage from '../components/EditableImage';
import TEAM from './team';


const PILLARS = [
  {
    title: 'Učíme se na akcích',
    text: 'Žádné případové studie z učebnice. Každou akci, kterou nafotíme, spolu vyhodnotíme a ta další je díky tomu lepší.',
  },
  {
    title: 'Tým víc než jednotlivec',
    text: 'Pravidelně se scházíme v kruhu s celým týmem, sdílíme, co se povedlo a co ne, a učíme se z toho rychleji než každý sám.',
  },
  {
    title: 'Kouči a mentoři v zádech',
    text: 'Máme kolem sebe kouče, mentory a síť Tiimiakatemie po celém světě. Když nevíme, máme se koho zeptat.',
  },
];

export default function About() {
  return (
    <section className="section" id="o-nas" aria-labelledby="about-title">
      <div className="section__inner">
        <header className="section__head">
          <h2 className="section__title" id="about-title">
            O nás<span className="red">.</span>
          </h2>
          <p className="section__lead">
            Jsme dva a na akci přijdeme spolu. Jeden fotí, druhý točí, a od prvního postu po aftermovie máš jeden
            kontakt.
          </p>
        </header>

        <ul className="team">
          {TEAM.map(p => (
            <li className="person" key={p.slug}>
              <a className="person__link" href={`#${p.slug}`} aria-label={`${p.name} – profil a portfolio`}>
                <span className="person__media">
                  <EditableImage slot={`team-${p.slug}`} label={`Fotka – ${p.name}`} ratio="4 / 5" />
                  <span className="person__open" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M7 17L17 7M9 7h8v8" />
                    </svg>
                  </span>
                </span>
                <span className="person__body">
                  <span className="person__name">{p.name}</span>
                  <span className="person__role">{p.role}</span>
                  <span className="person__cta">
                    Zobrazit portfolio
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="tiimi">
          <div className="tiimi__intro">
            <h3 className="tiimi__title">
              SPOJEM. vzniklo na Tiimi<span className="red">.</span>
            </h3>
            <p>
              Jsme z&nbsp;Tiimiakatemie Praha, bakalářského programu Inovativní podnikání na PEF ČZU. Místo přednášek
              tu od prvního dne děláme vlastní projekty pro skutečné klienty, se skutečným rizikem.
            </p>
          </div>
          <ol className="pillars">
            {PILLARS.map((p, i) => (
              <li className="pillar" key={p.title}>
                <span className="pillar__num">{String(i + 1).padStart(2, '0')}</span>
                <h4 className="pillar__title">{p.title}</h4>
                <p className="pillar__text">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
