export type Lang = 'en' | 'es';

export interface LocalizedText {
  en: string;
  es: string;
}

export interface TrackItem {
  number: string;
  title: string;
  duration: string;
  bpm: number;
  rootFreq: number;
  mood: LocalizedText;
}

export interface StoreItem {
  id: string;
  title: LocalizedText;
  category: LocalizedText;
  price: string;
  edition: LocalizedText;
  accentColor: string;
  artKey: string;
}

export const ASSETS = {
  entryPortrait: '/src/assets/images/dy_entry_portrait_1796297299203.jpg',
  laPostalBeach: '/src/assets/images/la_postal_beach_art_1796297297428.jpg',
  barrioPortrait: '/src/assets/images/dy_barrio_portrait_1796297298249.jpg',
  earlyArchival: '/src/assets/images/dy_early_archival_1796297299464.jpg',
  editorialShearling: '/src/assets/images/dy_editorial_shearling_1796297299137.jpg',
  laMetaStage: '/src/assets/images/dy_la_meta_stage_1796297299851.jpg',
} as const;

export const COPY = {
  nav: {
    store: { en: 'STORE', es: 'TIENDA' },
    stayTuned: { en: 'STAY TUNED', es: 'SUSCRÍBETE' },
    menu: { en: 'MENU', es: 'MENÚ' },
    close: { en: 'CLOSE', es: 'CERRAR' },
  },
  entry: {
    enter: { en: 'ENTER', es: 'ENTRAR' },
  },
  hero: {
    date: { en: 'October 24th, 2025', es: '24 de Octubre, 2025' },
    title: 'LA POSTAL',
    listen: { en: 'LISTEN', es: 'ESCUCHAR' },
  },
  intro: {
    era1Label: { en: 'FOUNDATIONS', es: 'FUNDACIONES' },
    era1Years: '1990 - 1999',
    era2Label: { en: 'GLOBALIZATION', es: 'GLOBALIZACIÓN' },
    era2Years: '2000 - 2016',
    era3Label: { en: 'CRYSTALLIZATION', es: 'CRISTALIZACIÓN' },
    era3Years: { en: '2017 - today', es: '2017 - hoy' },
    lead: {
      en: "He started with reggaeton mixtapes and hasn't stopped since. Thirty years of records that moved a genre from the streets of Puerto Rico to the top of the global charts.",
      es: 'Comenzó con mixtapes de reggaetón y no se ha detenido desde entonces. Treinta años de discos que llevaron un género desde las calles de Puerto Rico hasta la cima de las listas globales.',
    },
    historyKicker: { en: 'THE HISTORY', es: 'LA HISTORIA' },
  },
  chapters: {
    foundations: { en: '1. Foundations', es: '1. Fundaciones' },
    globalization: { en: '2. Globalization', es: '2. Globalización' },
    crystallization: { en: '3. Crystallization', es: '3. Cristalización' },
  },
  milestones: {
    y1990: {
      year: 1990,
      text: {
        en: 'A teenage Daddy Yankee enters DJ Playero’s underground world through Playero 34. The mixtape gives him an early platform in Puerto Rico’s underground music scene and is where DY says “reggaeton” for the very first time.',
        es: 'Un joven Daddy Yankee entra al mundo underground de DJ Playero a través de Playero 34. El mixtape le da su primera plataforma en la escena musical de Puerto Rico y es donde DY pronuncia “reggaetón” por primera vez.',
      },
    },
    y1994: {
      year: 1994,
      text: {
        en: 'Baseball was the plan; music was the hobby. Days before a tryout to sign with MLB team, Daddy Yankee stepped out of a DJ Playero studio session and was struck by a stray bullet. His dream of professional baseball ended there, but his career in music was about to take off.',
        es: 'El béisbol era el plan; la música el pasatiempo. Días antes de una prueba para firmar con un equipo de la MLB, Daddy Yankee salió de una sesión con DJ Playero y recibió una bala perdida. Su sueño del béisbol profesional terminó ahí, pero su carrera musical estaba por despegar.',
      },
    },
    y1995: {
      title: 'NO MERCY',
      text: {
        en: "No Mercy arrives as his debut album. It puts Puerto Rican rap over Jamaican reggae and dancehall rhythms, further establishing the hard, percussive sound DY named 'reggaeton'. Daddy Yankee is the artist creating the genre’s language and force.",
        es: "No Mercy llega como su álbum debut. Fusiona el rap puertorriqueño sobre ritmos de reggae y dancehall jamaiquino, consolidando el sonido duro y percusivo que DY bautizó como 'reggaetón'. Daddy Yankee crea el lenguaje y la fuerza del género.",
      },
    },
    y2002: {
      heading: { en: 'THE RISE OF EL CANGRI', es: 'EL ASCENSO DE EL CANGRI' },
      text: {
        en: "El Cangri.com, Daddy Yankee's second studio album, became a major success on the island and in the Dominican Republic, while tracks from the album began reaching radio audiences in Miami and New York. Reggaeton was breaking out of Puerto Rico and into the U.S.",
        es: "El Cangri.com, segundo álbum de estudio de Daddy Yankee, se convirtió en un éxito masivo en la isla y República Dominicana, mientras sus temas llegaban a las radios de Miami y Nueva York. El reggaetón salía de Puerto Rico hacia Estados Unidos.",
      },
    },
    y2004: {
      headlineLines: {
        en: ['“GASOLINA,”', 'THE LEAD', 'SINGLE', 'FROM', 'BARRIO', 'FINO, HITS', 'HARD AND', 'TRAVELS', 'FAST.'],
        es: ['“GASOLINA,”', 'EL PRIMER', 'SENCILLO', 'DE BARRIO', 'FINO, GOLPEA', 'FUERTE Y', 'VIAJA', 'RÁPIDO.'],
      },
      world: { en: 'WORLD', es: 'MUNDO' },
      wide: { en: 'WIDE', es: 'ENTERO' },
      subtitle: 'R E G G A E T Ó N',
      text: {
        en: '"Gasolina" is the first reggaeton song nominated for Record of the Year at the Latin GRAMMYs and Barrio Fino wins Daddy Yankee his first Latin GRAMMY for Best Urban Music Album. Reggaeton is now a global sound and Daddy Yankee is at the forefront.',
        es: '“Gasolina” es la primera canción de reggaetón nominada a Grabación del Año en los Latin GRAMMY y Barrio Fino le otorga a Daddy Yankee su primer Latin GRAMMY al Mejor Álbum de Música Urbana. El reggaetón ya es un sonido global.',
      },
    },
    y2006: {
      headline: {
        en: ['DY', 'NAMED', '100', 'MOST', 'INFLUENTIAL', 'PEOPLE'],
        es: ['DY', 'NOMBRADO', 'ENTRE LAS 100', 'PERSONAS MÁS', 'INFLUYENTES'],
      },
      byTime: { en: 'by TIME', es: 'por TIME' },
      text: {
        en: 'The recognition confirms what "Gasolina" had already made clear: reggaeton is no longer a scene at the margins. It is changing the direction of music.',
        es: 'El reconocimiento confirma lo que “Gasolina” ya había dejado claro: el reggaetón ya no es una escena marginal. Está cambiando el rumbo de la música.',
      },
    },
    y2007: {
      text: {
        en: 'El Cartel: The Big Boss debuts at No. 9 on the Billboard 200. Daddy Yankee is no longer the artist breaking through from the outside. He has built his own label, his own platform, and a sound that can move at global scale without giving up its Puerto Rican core. The album holds No. 1 on Billboard’s Latin Rhythm Albums chart for 14 weeks.',
        es: 'El Cartel: The Big Boss debuta en el No. 9 del Billboard 200. Daddy Yankee ya no es el artista que irrumpe desde afuera. Ha construido su propio sello, su plataforma y un sonido a escala global sin renunciar a su esencia puertorriqueña.',
      },
    },
    y2008: {
      text: {
        en: 'Talento de Barrio becomes Daddy Yankee’s first feature film and soundtrack milestone, accompanied by community outreach focused on education and opportunity for underserved youth across Puerto Rico.',
        es: 'Talento de Barrio marca su debut cinematográfico y banda sonora histórica, acompañado de labor social enfocada en la educación y oportunidades para la juventud en Puerto Rico.',
      },
    },
    y2009: {
      text: {
        en: 'Daddy Yankee expands humanitarian leadership to serve communities across Latin America through the organization known as Corazón Guerrero / Grand Daddy, uniting arena tours with social impact.',
        es: 'Daddy Yankee amplía su liderazgo humanitario para servir a comunidades de toda Latinoamérica a través de su fundación, uniendo giras de estadios con impacto social.',
      },
    },
    y2010: {
      lines: {
        en: ['BY THE END', 'OF THE', 'DECADE', 'ONE ALBUM', 'HAD COME', 'TO DEFINE', 'AN ERA OF', 'LATIN', 'MUSIC.', 'ALBUM OF', 'THE 2000S'],
        es: ['AL FINAL', 'DE LA', 'DÉCADA', 'UN ÁLBUM', 'LLEGÓ A', 'DEFINIR', 'UNA ERA', 'DE MÚSICA', 'LATINA.', 'ÁLBUM DE', 'LOS 2000'],
      },
      kicker: { en: 'NO. 1 LATIN ALBUM', es: 'ÁLBUM LATINO NO. 1' },
      album: 'BARRIO FINO',
    },
    y2012: {
      text: {
        en: 'Daddy Yankee returns to No. 1 on Billboard’s Top Latin Albums chart with Prestige. "Limbo" becomes another defining record and spends 15 weeks at No. 1 on Billboard’s Hot Latin Songs chart.',
        es: 'Daddy Yankee regresa al No. 1 de Top Latin Albums de Billboard con Prestige. “Limbo” se convierte en otro himno histórico con 15 semanas consecutivas en el No. 1 de Hot Latin Songs.',
      },
    },
    y2013: {
      text: {
        en: 'King Daddy pioneers the digital-only album release in urban Latin music, debuting inside the Top 10 of Billboard’s Latin charts without traditional physical distribution.',
        es: 'King Daddy marca un hito al ser el primer álbum urbano lanzado exclusivamente en formato digital en debutar en el Top 10 de las listas latinas de Billboard.',
      },
    },
    y2016: {
      text: {
        en: '“Shaky Shaky” spends four weeks at No. 1 on Billboard’s Hot Latin Songs chart and reaches No. 1 on Latin Streaming Songs. Its video climbs to No. 3 on YouTube’s global chart, putting DY at the center of the emerging digital era.',
        es: '“Shaky Shaky” pasa cuatro semanas en el No. 1 de Hot Latin Songs y alcanza el No. 1 en Latin Streaming Songs. Su video escala al No. 3 global en YouTube, situando a DY en el centro de la era digital.',
      },
    },
    y2017: {
      headline1: { en: 'DESPACITO SURPASSES 7 BILLION VIEWS ON YOUTUBE', es: 'DESPACITO SUPERA 7 MIL MILLONES DE VISTAS EN YOUTUBE' },
      headline2: {
        en: 'DADDY YANKEE BECOMES FIRST LATIN ARTIST TO REACH NO. 1 ON SPOTIFY GLOBALLY.',
        es: 'DADDY YANKEE SE CONVIERTE EN EL PRIMER ARTISTA LATINO EN ALCANZAR EL NO. 1 GLOBAL EN SPOTIFY.',
      },
      text: {
        en: '“Despacito,” with Luis Fonsi, becomes the song of the decade and spends 16 consecutive weeks at No. 1 on the Billboard Hot 100, 56 weeks at No. 1 on Hot Latin Songs.',
        es: '“Despacito”, junto a Luis Fonsi, se convierte en la canción de la década y permanece 16 semanas consecutivas en el No. 1 del Billboard Hot 100 y 56 semanas en Hot Latin Songs.',
      },
    },
    y2018: {
      text: {
        en: '“Dura” turns into a global fan movement through the #DuraChallenge. The solo record reaches No. 1 on Billboard’s Latin Airplay chart, No. 2 on Hot Latin Songs, and wins Digital Song of the Year at the Billboard Latin Music Awards.',
        es: '“Dura” desata un fenómeno global con el #DuraChallenge. El tema alcanza el No. 1 en Latin Airplay y gana Canción Digital del Año en los Premios Billboard de la Música Latina.',
      },
    },
    y2019: {
      text: {
        en: '“Con Calma,” featuring Snow, becomes another instant classic heard around the world. At home, DY closes the year with 12 sold-out Con Calma Pa’l Choli shows at the Coliseo de Puerto Rico, setting an all-time venue record.',
        es: '“Con Calma”, junto a Snow, se convierte en otro clásico instantáneo mundial. En casa, DY cierra el año con 12 funciones agotadas de Con Calma Pa’l Choli en el Coliseo de Puerto Rico.',
      },
    },
    y2021: {
      text: {
        en: 'Billboard gives Daddy Yankee its Hall of Fame Award, making him the first Latin urban artist to receive the honor. That same year, “Problema” earns his 24th No. 1 on Billboard’s Latin Airplay chart, and DY becomes an investor and co-owner of the Cangrejeros de Santurce baseball team—a full-circle moment from the kid whose baseball path was cut short.',
        es: 'Billboard otorga a Daddy Yankee el Premio Salón de la Fama, primer artista urbano latino en recibirlo. Ese mismo año, “Problema” suma su No. 24 en Latin Airplay y se convierte en copropietario de los Cangrejeros de Santurce.',
      },
    },
    y2022: {
      title1: 'LEGENDADDY',
      title2: { en: 'LA ÚLTIMA VUELTA WORLD TOUR', es: 'GIRA MUNDIAL LA ÚLTIMA VUELTA' },
      text: {
        en: 'In March, he announces that he is stepping away from music. LEGENDADDY arrives that month, followed by La Última Vuelta World Tour. The tour sells close to two million tickets.',
        es: 'En marzo anuncia su retiro de los escenarios. LEGENDADDY llega ese mes, seguido de la gira mundial La Última Vuelta, vendiendo cerca de dos millones de entradas.',
      },
    },
    y2023: {
      title: 'LA META',
      statement: {
        en: 'ON DECEMBER 3, HE CLOSES THE FINAL SHOW WITH AN ANNOUNCEMENT THAT HIS NEXT CHAPTER WILL BE GUIDED BY FAITH.',
        es: 'EL 3 DE DICIEMBRE CIERRA EL ÚLTIMO CONCIERTO ANUNCIANDO QUE SU PRÓXIMO CAPÍTULO SERÁ GUIADO POR LA FE.',
      },
    },
    y2024: {
      text: {
        en: 'Daddy Yankee leads a Red Cross blood donation campaign in Mexico and receives the Latin GRAMMY for Best Urban Song for “Bonita”, honoring purpose over spectacle.',
        es: 'Daddy Yankee lidera una campaña de donación de sangre junto a la Cruz Roja en México y recibe el Latin GRAMMY a Mejor Canción Urbana por “Bonita”.',
      },
    },
    y2025: {
      text: {
        en: 'Daddy Yankee returns with “Sonríele” and Lamento en Baile, his first album since 2022 with the same power and flow, but a new mission. Followed by Daddy Yankee: BZRP Music Sessions, Vol. 0/66 with Bizarrap.',
        es: 'Daddy Yankee regresa con “Sonríele” y Lamento en Baile, su primer álbum desde 2022 con la misma fuerza y flow, pero con una nueva misión. Seguido por la BZRP Music Session Vol. 0/66 junto a Bizarrap.',
      },
    },
    y2026: {
      academy: { en: '(The Latin Recording Academy)', es: '(La Academia Latina de la Grabación)' },
      names: { en: 'NAMES DY', es: 'NOMBRA A DY' },
      honor: { en: "PERSON OF THE YEAR '26", es: "PERSONA DEL AÑO '26" },
    },
  },
  finale: {
    title: { en: 'THE NEXT ERA', es: 'LA NUEVA ERA' },
    description: {
      en: 'A 15-track love letter to romance, Latin pride, and identity. La Postal (a postcard), by definition, travels and lets you connect with the person you love. Daddy Yankee is building a new world around La Postal with a bigger vision for what comes next.',
      es: 'Una carta de amor de 15 canciones al romance, el orgullo latino y la identidad. La Postal, por definición, viaja y te conecta con la persona que amas. Daddy Yankee construye un nuevo mundo alrededor de La Postal con una visión más grande de lo que viene.',
    },
  },
  footer: {
    ctaText: {
      en: 'Be the first to hear about new music, drops and dates.',
      es: 'Sé el primero en enterarte de nueva música, lanzamientos y fechas.',
    },
    signUp: { en: 'SIGN UP', es: 'REGÍSTRATE' },
    privacy: { en: 'Privacy Policy', es: 'Privacidad' },
    terms: { en: 'Terms of Use', es: 'Términos de Uso' },
    cookies: { en: 'Cookie Preferences', es: 'Preferencias de Cookies' },
  },
};

export const LA_POSTAL_TRACKS: TrackItem[] = [
  { number: '01', title: 'La Postal (Intro)', duration: '2:48', bpm: 94, rootFreq: 220, mood: { en: 'Ambient Synth & Bolero Strings', es: 'Sintetizador Ambiental y Cuerdas' } },
  { number: '02', title: 'Sello de Amor', duration: '3:14', bpm: 98, rootFreq: 246.94, mood: { en: 'Warm Dembow Groove', es: 'Dembow Cálido y Melódico' } },
  { number: '03', title: 'Brisa de San Juan', duration: '3:02', bpm: 102, rootFreq: 261.63, mood: { en: 'Caribbean Percussion & Guitar', es: 'Percusión Caribeña y Guitarra' } },
  { number: '04', title: 'Cartas sin Dirección', duration: '3:29', bpm: 92, rootFreq: 293.66, mood: { en: 'Nostalgic Reggaeton Clásico', es: 'Reggaetón Clásico Nostálgico' } },
  { number: '05', title: 'Horizonte Rojo', duration: '2:56', bpm: 105, rootFreq: 329.63, mood: { en: 'High-Energy Island Bass', es: 'Bajo Isleño de Alta Energía' } },
  { number: '06', title: 'A Través del Mar', duration: '3:41', bpm: 88, rootFreq: 196.0, mood: { en: 'Acoustic Soul & Brass', es: 'Soul Acústico y Metales' } },
  { number: '07', title: 'Orgullo Latino', duration: '3:18', bpm: 96, rootFreq: 220.0, mood: { en: 'Anthemic Street Percussion', es: 'Percusión Urbana de Estadio' } },
  { number: '08', title: 'Postdata (Interlude)', duration: '1:54', bpm: 84, rootFreq: 261.63, mood: { en: 'Vinyl Crackle & Rhodes', es: 'Vinilo y Piano Eléctrico' } },
];

export const STORE_ITEMS: StoreItem[] = [
  {
    id: 'vinyl-postal',
    title: { en: 'La Postal — 2LP Cobalt Vinyl', es: 'La Postal — Vinilo Doble Cobalto' },
    category: { en: 'Music · Limited Edition', es: 'Música · Edición Limitada' },
    price: '$44.00',
    edition: { en: '180g Gatefold + 24p Postcard Book', es: '180g Gatefold + Libro Postal 24p' },
    accentColor: '#23509E',
    artKey: 'la_postal',
  },
  {
    id: 'tee-barrio',
    title: { en: 'Foundations 1990 Heavyweight Tee', es: 'Camiseta Heavyweight Fundaciones 1990' },
    category: { en: 'Apparel · Archival Capsule', es: 'Ropa · Cápsula de Archivo' },
    price: '$55.00',
    edition: { en: '300gsm Washed Cream Cotton', es: 'Algodón Crema Lavado 300gsm' },
    accentColor: '#D93326',
    artKey: 'barrio',
  },
  {
    id: 'print-editorial',
    title: { en: 'El Cangri Screenprint Poster', es: 'Póster Serigrafía El Cangri' },
    category: { en: 'Collectible · Numbered', es: 'Coleccionable · Numerado' },
    price: '$65.00',
    edition: { en: '24 × 36 in Archival Cotton Rag', es: '24 × 36 pulg Papel Algodón' },
    accentColor: '#E8EC26',
    artKey: 'cangri',
  },
  {
    id: 'jacket-meta',
    title: { en: 'DY Monogram Satin Tour Jacket', es: 'Chaqueta Satín Monograma DY' },
    category: { en: 'Outerwear · Signature', es: 'Abrigos · Firma DY' },
    price: '$185.00',
    edition: { en: 'Embroidered Cobalt & Gold Trim', es: 'Bordado Cobalto y Detalles Oro' },
    accentColor: '#0C2F70',
    artKey: 'meta',
  },
];
