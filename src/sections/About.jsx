import EditableImage from '../components/EditableImage';
import TEAM from './team';


const PILLARS = [
  {
    title: 'Skutečná firma, ne školní projekt',
    text: 'Za každou akcí stojíme vlastním jménem a vlastními penězi.',
  },
  {
    title: 'Inovujeme a reflektujeme',
    text: 'Nestojíme na místě. Po každé akci si zpětnou vazbou nastavíme laťku o kus výš.',
  },
  {
    title: 'Kouč a tým za zády',
    text: 'Nejsme v tom sami. Máme kouče a mentory s byznysovou praxí, tým lidí, kteří řeší podobné projekty, a síť Tiimiakatemií po celém světě.',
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
            Jsme studenti Tiimiakatemie s&nbsp;vášní pro foto a video a se zkušenostmi z&nbsp;focení akcí. Jsme tým Gen Z,
            na který se můžete spolehnout. Víme, co je zrovna in, a&nbsp;vytvoříme vám obsah, který lidi budou chtít
            sdílet a který vám pomůže prodat další akci.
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
              SPOJEM. vzniklo na Tiimiakatemii<span className="red">.</span>
            </h3>
            <p>
              Tiimiakatemie je finská vysoká škola, která od roku 1993 učí podnikání praxí. V&nbsp;Praze funguje jako
              bakalářský program Inovativní podnikání na PEF ČZU. Místo přednášek tu vedeme vlastní firmu se skutečnými
              klienty a skutečnými penězi, na trhu se skutečnou konkurencí.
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
