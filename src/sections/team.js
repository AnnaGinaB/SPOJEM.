// Team members. `slug` is used in the link (#gina, #tadeas), `work` is their personal portfolio.
// Photos live in /public; BASE_URL keeps the paths working wherever the site is hosted.
const img = path => `${import.meta.env.BASE_URL}${path}`;

const TEAM = [
  {
    slug: 'gina',
    name: 'Gina',
    role: 'Foto & sítě',
    bio: [
      'Fotím akce a starám se o to, aby z nich vznikl obsah, který lidi chtějí sdílet.',
      'V SPOJEM. mám na starost focení, Instagram a vizuál.',
    ],
    // Portfolio grouped into categories (shown as tabs). Each item: { cat, src? } – src = photo file once added.
    categories: ['Maturitní plesy', 'Akce', 'Portréty'],
    work: [
      { cat: 'Maturitní plesy', src: img('portfolio/gina/ples-1.jpg'), alt: 'Maturitní ples – portrét u baru' },
      { cat: 'Maturitní plesy', src: img('portfolio/gina/ples-2.jpg'), alt: 'Maturitní ples – smích na parketu' },
      { cat: 'Maturitní plesy', src: img('portfolio/gina/ples-3.jpg'), alt: 'Maturitní ples – kamarádky před logem' },
      { cat: 'Akce' },
      { cat: 'Akce' },
      { cat: 'Akce' },
      { cat: 'Portréty' },
      { cat: 'Portréty' },
      { cat: 'Portréty' },
    ],
  },
  {
    slug: 'tadeas',
    name: 'Tadeáš',
    role: 'Video & střih',
    bio: [
      'Natáčím akce a stříhám z nich aftermovie a reels.',
      'V SPOJEM. mám na starost video, střih a techniku.',
    ],
    categories: ['Aftermovie', 'Reels'],
    work: [
      { cat: 'Aftermovie' },
      { cat: 'Aftermovie' },
      { cat: 'Aftermovie' },
      { cat: 'Reels' },
      { cat: 'Reels' },
      { cat: 'Reels' },
    ],
  },
];

export default TEAM;
