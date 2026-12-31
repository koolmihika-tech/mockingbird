export interface Song {
  id: string;
  // Fixed UUID used as lesson_history.lesson_id when logging song-practice
  // sessions — deliberately not a real levels.level_id, so mastery.ts's
  // join-by-level_id excludes these rows from the profile's topic-mastery
  // dials while they remain fully visible to the ML feature pipeline, which
  // reads lesson_history directly.
  historyId: string;
  name: string;
  artist: string;
  coverColor: string;
  displayName?: string;
  /** data/curriculum.ts level the song belongs to ("1"-"16"); the Songs tab
   *  shows only songs at the learner's level. Graded on how hard the lyrics
   *  are, not on chart popularity. */
  level: string;
  /** Pinned lrclib record, meant to be timed to videoIds[0]; matching by name
   *  alone can return a version timed to a different recording. */
  lyricsId?: number;
  /** Seconds added to every lyric timestamp, for a video with an intro before
   *  the point where the lyrics record starts. */
  lyricsOffset?: number;
  /** Misspellings in the lyrics record, and what to show instead. */
  lyricsFixes?: Record<string, string>;
  videoQueries: string[];
  videoIds: string[];
  // Kept in the data (with its vocabulary, history id, etc.) but left out of
  // SONGS, so no screen lists or opens it. Remove the flag to bring it back.
  archived?: boolean;
}

const ALL_SONGS: Song[] = [
  {
    id: "1",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a01",
    name: "Vivir Mi Vida",
    artist: "Marc Anthony",
    coverColor: "#E8C5A0",
    level: "6",
    lyricsId: 7284920,
    videoQueries: [
      "vivir mi vida marc anthony",
      "vivir mi vida marc anthony letra",
      "vivir mi vida marc anthony lyric video",
      "vivir mi vida marc anthony karaoke",
      "vivir mi vida marc anthony cover",
    ],
    videoIds: ["YXnjy5YlDwk"],
  },
  {
    id: "2",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a02",
    name: "Me Gustas Tú",
    artist: "Mano Chao",
    coverColor: "#D4A9A9",
    level: "1",
    lyricsId: 35801963,
    videoQueries: [
      "me gustas tu mano chao",
      "me gustas tu mano chao letra",
      "me gustas tu mano chao lyric video",
      "me gustas tu mano chao karaoke",
      "me gustas tu mano chao cover",
    ],
    videoIds: ["rs6Y4kZ8qtw"],
  },
  {
    id: "3",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a03",
    name: "Limón y Sal",
    artist: "Julieta Venegas",
    coverColor: "#B5C9A8",
    level: "3",
    lyricsId: 8152807,
    videoQueries: [
      "limon y sal julieta venegas",
      "limon y sal julieta venegas letra",
      "limon y sal julieta venegas lyric video",
      "limon y sal julieta venegas karaoke",
      "limon y sal julieta venegas cover",
    ],
    videoIds: ["J8b-o7_vids"],
  },
  {
    id: "4",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a04",
    name: "Mejor Que Ayer",
    artist: "Diego Torres",
    coverColor: "#A9BFD4",
    level: "4",
    lyricsId: 7970586,
    videoQueries: [
      "mejor que ayer diego torres",
      "mejor que ayer diego torres letra",
      "mejor que ayer diego torres lyric video",
      "mejor que ayer diego torres karaoke",
      "mejor que ayer diego torres cover",
    ],
    videoIds: ["9YfFaCxZnpM"],
  },
  {
    id: "5",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a05",
    name: "Robarte un Beso",
    artist: "Carlos Vives Sebastián Yatra",
    coverColor: "#C9B8D4",
    level: "5",
    lyricsId: 10698214,
    videoQueries: [
      "robarte un beso carlos vives sebastian yatra",
      "robarte un beso carlos vives sebastian yatra letra",
      "robarte un beso lyric video",
      "robarte un beso karaoke",
      "robarte un beso cover",
    ],
    videoIds: ["Mtau4v6foHA"],
  },
  {
    id: "6",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a06",
    name: "La Libertad",
    artist: "Álvaro Soler",
    coverColor: "#A8C9C0",
    level: "2",
    lyricsId: 1712977,
    videoQueries: [
      "la libertad alvaro soler",
      "la libertad alvaro soler letra",
      "la libertad alvaro soler lyric video",
      "la libertad alvaro soler karaoke",
      "la libertad alvaro soler cover",
    ],
    videoIds: ["okAqaED2w4g"],
  },
  {
    id: "7",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a07",
    name: "Me Gustas Tú",
    artist: "Mano Chao",
    coverColor: "#D4C9A8",
    level: "2",
    displayName: "Placeholder",
    archived: true,
    videoQueries: [
      "me gustas tu mano chao letra",
      "me gustas tu mano chao lyric video",
      "me gustas tu mano chao karaoke",
      "me gustas tu mano chao cover",
    ],
    videoIds: ["YXnjy5YlDwk"],
  },
  {
    id: "8",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a08",
    archived: true, // sexually suggestive; replaced by "Vivir Sin Aire" at level 9
    name: "Despacito",
    artist: "Luis Fonsi",
    coverColor: "#C0A8C9",
    level: "9",
    videoQueries: [
      "despacito luis fonsi",
      "despacito luis fonsi letra",
      "despacito luis fonsi lyric video",
      "despacito karaoke",
    ],
    videoIds: ["kJQP7kiw5Fk"],
  },
  {
    id: "9",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a09",
    name: "Bailando",
    artist: "Enrique Iglesias",
    coverColor: "#A8B5C9",
    level: "8",
    lyricsId: 3516775,
    lyricsOffset: 15.6,
    videoQueries: [
      "bailando enrique iglesias",
      "bailando enrique iglesias letra",
      "bailando enrique iglesias lyric video",
      "bailando karaoke español",
    ],
    videoIds: ["NUsoVlDFqZg"],
  },
  {
    id: "10",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a0a",
    name: "La Bicicleta",
    artist: "Carlos Vives Shakira",
    coverColor: "#C9A8A8",
    level: "7",
    lyricsId: 4052710,
    videoQueries: [
      "la bicicleta carlos vives shakira",
      "la bicicleta carlos vives shakira letra",
      "la bicicleta lyric video",
      "la bicicleta karaoke",
    ],
    videoIds: ["-UV0QGLmYys"],
  },
  {
    id: "11",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a0b",
    name: "A Dios Le Pido",
    artist: "Juanes",
    coverColor: "#C9C0A8",
    level: "10",
    lyricsId: 1633355,
    videoQueries: [
      "a dios le pido juanes",
      "a dios le pido juanes letra",
      "a dios le pido juanes lyric video",
      "a dios le pido juanes karaoke",
    ],
    videoIds: ["IC0dGymtQa0", "lHlW50z9VMU"],
  },
  {
    id: "12",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a0c",
    name: "Corazón Partío",
    artist: "Alejandro Sanz",
    coverColor: "#B8A9D4",
    level: "11",
    lyricsId: 1092639,
    lyricsFixes: { "partio'": "partío" },
    videoQueries: [
      "corazon partio alejandro sanz",
      "corazon partio alejandro sanz letra",
      "corazon partio alejandro sanz lyric video",
      "corazon partio alejandro sanz karaoke",
    ],
    videoIds: ["YxFUwGaxKTo", "okyJbMWqkM8"],
  },
  {
    id: "13",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a0d",
    name: "Hijo de la Luna",
    artist: "Mecano",
    coverColor: "#A8C9B5",
    level: "12",
    lyricsId: 1095670,
    videoQueries: [
      "hijo de la luna mecano",
      "hijo de la luna mecano letra",
      "hijo de la luna mecano lyric video",
      "hijo de la luna mecano karaoke",
    ],
    videoIds: ["iM9Nx7RYPqs", "vmC2PDJSyPs"],
  },
  {
    id: "14",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a0e",
    name: "Latinoamérica",
    artist: "Calle 13",
    coverColor: "#D4B8A9",
    level: "13",
    lyricsId: 3482202,
    videoQueries: [
      "latinoamerica calle 13",
      "latinoamerica calle 13 letra",
      "latinoamerica calle 13 lyric video",
      "latinoamerica calle 13 karaoke",
    ],
    videoIds: ["DkFJE8ZdeG8", "gNbDjjBOzJM"],
  },
  {
    id: "15",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a0f",
    name: "Ojalá",
    artist: "Silvio Rodríguez",
    coverColor: "#A9C0C9",
    level: "14",
    lyricsId: 3116634,
    videoQueries: [
      "ojala silvio rodriguez",
      "ojala silvio rodriguez letra",
      "ojala silvio rodriguez lyric video",
      "ojala silvio rodriguez karaoke",
    ],
    videoIds: ["zsg3Fdy7Kh0", "A_ZZ6IX4uk0"],
  },
  {
    id: "16",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a10",
    name: "Pedro Navaja",
    artist: "Rubén Blades",
    coverColor: "#C9B5A8",
    level: "15",
    lyricsId: 1305611,
    videoQueries: [
      "pedro navaja ruben blades",
      "pedro navaja ruben blades letra",
      "pedro navaja ruben blades lyric video",
      "pedro navaja ruben blades karaoke",
    ],
    videoIds: ["xe4jSbcKiUQ", "0hcoNykaI3k"],
  },
  {
    id: "17",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a11",
    name: "Mediterráneo",
    artist: "Joan Manuel Serrat",
    coverColor: "#B5A8C9",
    level: "16",
    lyricsId: 5116682,
    videoQueries: [
      "mediterraneo joan manuel serrat",
      "mediterraneo joan manuel serrat letra",
      "mediterraneo joan manuel serrat lyric video",
      "mediterraneo joan manuel serrat karaoke",
    ],
    videoIds: ["cZ74Tx_5MtE", "1qfh-BhVKZc"],
  },
  {
    id: "18",
    historyId: "6a1e6b1a-0b1b-4b9e-9a5d-1f9c6e2a1a12",
    name: "Vivir Sin Aire",
    artist: "Maná",
    coverColor: "#A8C0A9",
    level: "9",
    lyricsId: 1101999,
    videoQueries: [
      "vivir sin aire mana",
      "vivir sin aire mana letra",
      "vivir sin aire mana lyric video",
      "vivir sin aire mana karaoke",
    ],
    videoIds: ["g3uxeG1rrlE", "Mr1pHZ2_xJU"],
  },
];

/** Songs the app uses. Archived songs stay in ALL_SONGS but are not exposed. */
export const SONGS: Song[] = ALL_SONGS.filter((song) => !song.archived);
