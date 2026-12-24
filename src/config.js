// Quality presets, real galaxy metadata, and the full 10-chapter mission structure
// for "Wrong Galaxy: The Song Below Silence".

export const QUALITY_PRESETS = {
  low: {
    label: 'Low',
    pixelRatioCap: 0.9,
    galaxyStars: 5500,
    dustCount: 160,
    debrisCount: 110,
    speedDust: 220,
    antialias: false
  },
  medium: {
    label: 'Medium',
    pixelRatioCap: 1.5,
    galaxyStars: 11000,
    dustCount: 300,
    debrisCount: 220,
    speedDust: 420,
    antialias: true
  },
  high: {
    label: 'High',
    pixelRatioCap: 2.0,
    galaxyStars: 18000,
    dustCount: 460,
    debrisCount: 360,
    speedDust: 650,
    antialias: true
  }
};

export const GALAXIES = {
  hoag: {
    id: 'hoag',
    name: "Hoag's Object",
    distText: '~600 million ly from Earth',
    tag: 'Ring Galaxy · Empty Moat',
    fact: 'A golden ball of ancient stars surrounded by a pitch-black gap and a detached ring of hot blue stars.',
    bg: 0x03050d,
    fogColor: 0x060b18,
    ambient: 0x6b88c0
  },
  m64: {
    id: 'm64',
    name: 'M64 · Evil Eye',
    distText: '~17 million ly from Earth',
    tag: 'Counter-Rotating Dust Galaxy',
    fact: 'Its inner and outer gas disks literally spin in opposite directions, kicking up violent dark dust lanes.',
    bg: 0x090504,
    fogColor: 0x160a07,
    ambient: 0xc88255
  },
  ngc474: {
    id: 'ngc474',
    name: 'NGC 474 · Shell Graveyard',
    distText: '~100 million ly from Earth',
    tag: 'Tidal Shell Remnant',
    fact: 'Concentric ghostly loops of stars left behind after devouring smaller galaxies over a billion years ago.',
    bg: 0x04070d,
    fogColor: 0x091322,
    ambient: 0x7398ba
  },
  jelly: {
    id: 'jelly',
    name: 'ESO 137-001 · Jellyfish Galaxy',
    distText: '~220 million ly from Earth',
    tag: 'Ram-Pressure Stripped Spiral',
    fact: 'Hurtling at 4.5 million mph through boiling cluster gas, leaving glowing tentacles of stripped stars.',
    bg: 0x030712,
    fogColor: 0x081529,
    ambient: 0x5ea6d4
  },
  perseus: {
    id: 'perseus',
    name: 'NGC 1275 · Perseus A',
    distText: '~225–250 million ly from Earth',
    tag: 'Acoustic Black-Hole Core',
    fact: 'Its supermassive black hole sends pressure ripples through hot gas — the deepest note in the universe.',
    bg: 0x07040e,
    fogColor: 0x140b24,
    ambient: 0x9b7fd4
  },
  storm: {
    id: 'storm',
    name: 'IC 2163 & NGC 2207 Shear',
    distText: '~110–114 million ly from Earth',
    tag: 'Colliding Spiral Shockwave',
    fact: 'Two grazing spirals nicknamed the bloodshot eyes, tearing glowing plasma storms across intergalactic space.',
    bg: 0x0c030a,
    fogColor: 0x1b0714,
    ambient: 0xbf5a78
  },
  milkyway: {
    id: 'milkyway',
    name: 'Milky Way · Orion Arm',
    distText: '~26,700 ly from Sgr A*',
    tag: 'Barred Spiral Galaxy',
    fact: 'A calm four-armed barred spiral holding the faint repeating chord around an ordinary yellow star.',
    bg: 0x03060f,
    fogColor: 0x060c1a,
    ambient: 0x86b4f0
  },
  sol: {
    id: 'sol',
    name: 'Solar System · Sol',
    distText: '0.000016 ly · Signal Origin',
    tag: 'G-Type Yellow Dwarf System',
    fact: 'Eight planets orbiting a quiet yellow star. One tiny blue rock is broadcasting music into the dark.',
    bg: 0x02040a,
    fogColor: 0x030712,
    ambient: 0x92b4de
  }
};

export const CHAPTERS = [
  { num: 1, id: 'ch1_hoag',    title: 'Ch. 1 · The Quiet Tide',          galaxy: "Hoag's Object" },
  { num: 2, id: 'ch2_m64',     title: 'Ch. 2 · Stranded in the Evil Eye', galaxy: 'M64 · Evil Eye' },
  { num: 3, id: 'ch3_warp1',   title: 'Ch. 3 · First Jump',              galaxy: 'Intergalactic Void' },
  { num: 4, id: 'ch4_ngc474',  title: 'Ch. 4 · Shells of the Forgotten', galaxy: 'NGC 474' },
  { num: 5, id: 'ch5_jelly',   title: 'Ch. 5 · Wake of the Jellyfish',   galaxy: 'ESO 137-001' },
  { num: 6, id: 'ch6_perseus', title: 'Ch. 6 · The Deepest Note',        galaxy: 'NGC 1275 · Perseus A' },
  { num: 7, id: 'ch7_storm',   title: 'Ch. 7 · The Bloodshot Shear',     galaxy: 'IC 2163 & NGC 2207' },
  { num: 8, id: 'ch8_warp2',   title: 'Ch. 8 · Crossing to the Quiet Arm', galaxy: 'Intergalactic Void' },
  { num: 9, id: 'ch9_sol',     title: 'Ch. 9 · Searching the Solar System', galaxy: 'Solar System · Sol' },
  { num: 10, id: 'ch10_earth', title: 'Ch. 10 · The Blue Marble',        galaxy: 'Earth · Sol System' }
];
