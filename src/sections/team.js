// Team members. `slug` is used in the link (#gina, #tadeas), `work` is their personal portfolio.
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
      { cat: 'Maturitní plesy' },
      { cat: 'Maturitní plesy' },
      { cat: 'Maturitní plesy' },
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
