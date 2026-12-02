const streaming = [
  { label: "Spotify", href: "#" },
  { label: "Apple Music", href: "https://music.apple.com/br/artist/veigh/1439722085" },
  { label: "YouTube", href: "#" },
  { label: "Deezer", href: "#" },
];

export const streamingLinks = streaming;

export const linkGroups = [
  { title: "Ouça", items: streaming },
  {
    title: "Siga",
    items: [
      { label: "Instagram", href: "#" },
      { label: "TikTok", href: "#" },
      { label: "X", href: "#" },
    ],
  },
  {
    title: "Supernova",
    items: [
      { label: "Supernova Entertainment", href: "#" },
      { label: "Contato comercial", href: "#" },
    ],
  },
];

export const gallery = [
  { image: "assets/images/ouca-palco.jpg", alt: "Veigh cantando ao microfone no palco, sob luz azul." },
  ...Array.from({ length: 24 }, (_, index) => ({
    image: `assets/images/galeria-${String(index + 1).padStart(2, "0")}.jpg`,
    alt: "Foto de Veigh",
  })),
];

export const marquee = {
  rows: [
    { text: "Dos Prédios para o Mundo", direction: -1, serif: false },
    { text: "Itapevi · São Paulo · Brasil · Mundo", direction: 1, serif: true },
  ],
  photo: {
    image: "assets/images/fase-04-dos-predios.jpg",
    alt: "Veigh e um grupo de jovens com uma bandeira em frente a prédios residenciais, em preto e branco.",
  },
};

export const manifesto = [
  { text: "Do bloco ao palco." },
  { text: "Veigh transformou a vida nos" },
  { text: "prédios de Itapevi", em: true },
  { text: "em trap, construiu ao lado de Nagalli a" },
  { text: "Supernova", em: true },
  { text: "e levou a periferia aos" },
  { text: "maiores palcos", em: true },
  { text: "do país e do mundo." },
];


export const heroPortrait = {
  image: "assets/images/hero-veigh.jpg",
  credit: "@brunogordilho",
  focus: { x: 0.5, y: 0.35 },
};

const L = "assets/images/linha/";

export const timeline = [
  { date: "c. 2016", place: "Itapevi, SP", title: "Duo Constelação", text: "Aos 17 anos, forma com o amigo Heitor o duo Constelação, entre o R&B e o rap.", image: `${L}01-constelacao.jpg`, alt: "Capa original do single Chamada, do duo Constelação.", credit: "Capa oficial: Chamada (2018)" },
  { date: "24.05.2019", place: "Single", title: "Indispensável", text: "Single com produção de Nagalli, o início da parceria que daria origem à Supernova.", image: `${L}02-indispensavel.jpg`, alt: "Capa do single Indispensável.", credit: "Capa oficial" },
  { date: "18.11.2022", place: "Itapevi, SP", title: "Dos Prédios", text: "O álbum de estreia leva para a capa os prédios da Cohab de Itapevi.", image: `${L}03-dos-predios.jpg`, alt: "Veigh sentado sobre um carro em frente aos prédios da Cohab de Itapevi.", credit: "Foto: divulgação / Tribuna do Sertão" },
  { date: "19.05.2023", place: "Spotify Brasil", title: "Dos Prédios Deluxe", text: "Cerca de 6,5 milhões de streams no primeiro dia: a maior estreia de um álbum brasileiro no Spotify até então.", image: `${L}04-deluxe.jpg`, alt: "Veigh no palco sob luz amarela.", credit: "Foto: g1" },
  { date: "23.06.2024", place: "Rock in Rio Lisboa · Palco Tejo", title: "Rock in Rio Lisboa", text: "Primeira vez no Rock in Rio em Portugal.", image: `${L}05-rock-in-rio-lisboa.jpg`, alt: "Veigh no Rock in Rio Lisboa, de boné e óculos.", credit: "Foto: Portal Popline" },
  { date: "Set. 2024", place: "Rock in Rio · Rio de Janeiro", title: "Rock in Rio Brasil", text: "Terceira vez no festival, com apresentações no Palco Sunset, no Palco Supernova e abrindo o Palco Mundo.", image: `${L}06-rock-in-rio-brasil.jpg`, alt: "Veigh de óculos escuros cantando no Rock in Rio.", credit: "Foto: Alisson Gabriel / Rock in Rio" },
  { date: "Abr. 2025", place: "Espanha e Portugal", title: "5ª turnê europeia", text: "A quinta passagem pela Europa, com shows na Espanha e em Portugal.", image: `${L}11-europa.jpg`, alt: "Retrato de Veigh de óculos brancos.", credit: "Foto: divulgação / Billboard Brasil" },
  { date: "26.06.2025", place: "Spotify global", title: "Eu Venci o Mundo", text: "Estreia em 3º lugar no ranking global do Spotify; Artista Genérico vira seu primeiro nº 1 no Brasil.", image: `${L}12-evom.jpg`, alt: "Veigh sentado numa poltrona vermelha.", credit: "Foto: divulgação / Billboard Brasil" },
  { date: "25.10.2025", place: "Espaço Unimed · São Paulo", title: "EVOM Tour", text: "Estreia com ingressos esgotados: 11 cidades e cerca de 50 mil ingressos até Lisboa.", image: `${L}13-evom-tour.jpg`, alt: "Veigh no palco do primeiro show da EVOM Tour.", credit: "Foto: Will Dias / Brazil News" },
  { date: "03.06.2026", place: "Espaço Unimed · São Paulo", title: "EVOM – A Última Dança", text: "Gravação do DVD ao vivo, lançado em 13 de setembro de 2026.", image: `${L}14-dvd.jpg`, alt: "Veigh apontando para a plateia durante a gravação do DVD.", credit: "Foto: @brunogordilho / Rolling Stone Brasil" },
];
