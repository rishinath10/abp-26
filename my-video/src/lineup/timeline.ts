// Timing for the line-up showcase, at 30 fps / 120 BPM: one beat = 15 frames, so every cut lands on a beat.
export const FPS = 30;
export const INTRO = 90; // 0–3 s
export const BRAND_INTRO = 30; // the brand logo moment before its drinks
export const FINALE = 210; // all 16 drinks
export const END = 90; // end card

export type Drink = {
  readonly img: string;
  readonly name: string;
  readonly info: string; // volume and type
  readonly line: string; // one-line claim, taken from the website copy
  readonly word: string; // giant background word
  readonly bg: string;
  readonly ink: string; // text colour on that background
};

export type Brand = {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly bg: string;
  readonly ink: string;
  readonly spot: number; // frames per drink spotlight
  readonly family: number; // frames for the family line-up (0 = none)
  readonly drinks: Drink[];
};

export const BRANDS: Brand[] = [
  {
    id: "big-power", name: "BIG POWER", category: "ENERGY DRINKS", bg: "#ffd21a", ink: "#d71920", spot: 45, family: 45,
    drinks: [
      { img: "big-power.webp", name: "BIG POWER", info: "300ML · ENERGY DRINK", line: "Taurine, Inositol & Vitamin B Complex", word: "POWER", bg: "#ffd21a", ink: "#d71920" },
      { img: "big-power-coffee.webp", name: "BIG POWER COFFEE", info: "300ML · ENERGY DRINK", line: "Premium coffee taste with an energy kick", word: "COFFEE", bg: "#8a4b22", ink: "#ffd21a" },
      { img: "big-power-tongkat-ali.webp", name: "BIG POWER TONGKAT ALI", info: "250ML · ENERGY DRINK", line: "Energy with traditional Tongkat Ali extract", word: "TONGKAT ALI", bg: "#ffc21a", ink: "#b3121a" },
    ],
  },
  {
    id: "tiger-power", name: "TIGER POWER", category: "ENERGY DRINKS", bg: "#ff8a00", ink: "#0b5d2a", spot: 45, family: 30,
    drinks: [
      { img: "tiger-power-250.webp", name: "TIGER POWER", info: "250ML · ENERGY DRINK", line: "Peak performance in a compact can", word: "TIGER", bg: "#ff8a00", ink: "#0b5d2a" },
      { img: "tiger-power-325.webp", name: "TIGER POWER", info: "325ML · ENERGY DRINK", line: "The same powerful formula, in a bigger can", word: "325ML", bg: "#2fb34a", ink: "#ffe14a" },
    ],
  },
  {
    id: "all-wiins", name: "ALL WIINS", category: "ENERGY DRINK", bg: "#e8262b", ink: "#ffe14a", spot: 90, family: 0,
    drinks: [
      { img: "all-wiins.webp", name: "ALL WIINS", info: "300ML · MIXED FRUIT ENERGY", line: "Stay sharp and focused", word: "WIN", bg: "#e8262b", ink: "#ffe14a" },
    ],
  },
  {
    id: "big-bee", name: "BIG BEE", category: "HONEY DRINKS", bg: "#ffd93b", ink: "#3a2a12", spot: 30, family: 60,
    drinks: [
      { img: "big-bee-honey.webp", name: "SPARKLING HONEY", info: "325ML · HONEY DRINK", line: "Pure, natural honey sweetness", word: "HONEY", bg: "#ffe03b", ink: "#3a2a12" },
      { img: "big-bee-pineapple.webp", name: "PINEAPPLE", info: "300ML · HONEY DRINK", line: "Tropical, with real pineapple juice", word: "PINEAPPLE", bg: "#e2232a", ink: "#ffe03b" },
      { img: "big-bee-aloe-vera.webp", name: "ALOE VERA", info: "300ML · HONEY DRINK", line: "With real aloe vera bits", word: "ALOE", bg: "#9fd236", ink: "#1f3d0c" },
      { img: "big-bee-grass-jelly.webp", name: "GRASS JELLY", info: "300ML · HONEY DRINK", line: "A traditional coolant with grass jelly bits", word: "JELLY", bg: "#f4a48c", ink: "#4a1d12" },
      { img: "big-bee-birds-nest.webp", name: "BIRD'S NEST", info: "300ML · HONEY DRINK", line: "A nourishing traditional delicacy", word: "NEST", bg: "#e9dcc3", ink: "#5a3a1a" },
      { img: "big-bee-honey-lemon-tea.webp", name: "HONEY LEMON TEA", info: "325ML · HONEY DRINK", line: "Bold tea, honey and zesty lemon", word: "LEMON TEA", bg: "#ffaa2b", ink: "#3a2a12" },
    ],
  },
  {
    id: "spoti-boost", name: "SPOTI BOOST", category: "ISOTONIC & VITAMIN DRINKS", bg: "#1f6fe8", ink: "#ffffff", spot: 30, family: 60,
    drinks: [
      { img: "spoti-isotonic.webp", name: "ISOTONIC", info: "325ML · ISOTONIC DRINK", line: "Rapid rehydration", word: "HYDRATE", bg: "#1f6fe8", ink: "#ffffff" },
      { img: "spoti-mint-lemon.webp", name: "MINT LEMON", info: "325ML · ISOTONIC DRINK", line: "Cool mint, sharp lemon", word: "MINT", bg: "#1fb862", ink: "#06240f" },
      { img: "spoti-vitamin-c-orange.webp", name: "VITAMIN C ORANGE", info: "325ML · VITAMIN DRINK", line: "1000mg of Vitamin C", word: "ORANGE", bg: "#ff8c1a", ink: "#ffffff" },
      { img: "spoti-vitamin-c-lemon.webp", name: "VITAMIN C LEMON", info: "325ML · VITAMIN DRINK", line: "1000mg of Vitamin C", word: "LEMON", bg: "#d5ee3a", ink: "#1f3d0c" },
    ],
  },
];

export const brandFrames = (b: Brand) => BRAND_INTRO + b.drinks.length * b.spot + b.family;

// Start frame of each brand section.
export const brandStarts = BRANDS.reduce<number[]>((acc, b, i) => [...acc, i === 0 ? INTRO : acc[i - 1] + brandFrames(BRANDS[i - 1])], []);
export const FINALE_START = brandStarts[brandStarts.length - 1] + brandFrames(BRANDS[BRANDS.length - 1]);
export const TOTAL = FINALE_START + FINALE + END;

// Every cut, for the soundtrack's whooshes.
export const cutFrames = () => {
  const out: number[] = [];
  BRANDS.forEach((b, i) => {
    const s = brandStarts[i];
    out.push(s);
    b.drinks.forEach((_, k) => out.push(s + BRAND_INTRO + k * b.spot));
    if (b.family) out.push(s + BRAND_INTRO + b.drinks.length * b.spot);
  });
  out.push(FINALE_START, FINALE_START + FINALE);
  return out;
};
