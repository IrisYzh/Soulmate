// Mock data for the Soulmate AI prototype.
// Photos are CC-licensed portraits from Unsplash.

const CURRENT_USER = {
  id: "me",
  name: "You",
  age: 28,
  city: "Seattle",
  face: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=600&q=80&auto=format&fit=crop",
  spaceSrc: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&q=80&auto=format&fit=crop",
  soulText: "You build small worlds. Books leaning against records, one lamp on past midnight, a kitchen where someone's always almost making tea.",
  tags: ["minimalist", "intellectual", "cozy", "night-owl", "music-lover"],
  stats: {
    meets: 12,
    events: 4,
    likes: 14,
    circles: 2,
  },
};

const PEOPLE = [
  {
    id: "p1",
    name: "Maren",
    age: 27,
    city: "Seattle",
    face: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=700&q=80&auto=format&fit=crop",
    blurb: "Hey there. Writes at night, drinks oat-milk lattes at noon. Re-reading Calvino in print.",
    palette: {
      card: "linear-gradient(160deg, #F2EFE6 0%, #E8E1CF 100%)",
      tint: "#FFE2B5", accent: "#FF9F47",
    },
    tags: ["intellectual", "minimalist", "cozy", "early-bird", "homebody"],
    space: "Plant-filled studio with mid-century light, vinyl on the floor",
  },
  {
    id: "p2",
    name: "Theo",
    age: 31,
    city: "Brooklyn",
    face: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=700&q=80&auto=format&fit=crop",
    blurb: "Hey, I'm Theo. Architect by day, ambient set on Sundays at Hollow Earth Radio.",
    palette: {
      card: "linear-gradient(160deg, #E6E9F0 0%, #DCE2EB 100%)",
      tint: "#C7E7FF", accent: "#3FA9F5",
    },
    tags: ["minimalist", "music-lover", "intellectual", "night-owl", "artistic"],
    space: "Concrete loft with one neon, books arranged by spine color",
  },
  {
    id: "p3",
    name: "Iris",
    age: 26,
    city: "Portland",
    face: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=700&q=80&auto=format&fit=crop",
    blurb: "Hi! Florist. Has opinions about ranunculus. Cooks lentil things for friends.",
    palette: {
      card: "linear-gradient(160deg, #F2E5E2 0%, #E5D2CC 100%)",
      tint: "#FFD2D6", accent: "#FF7A99",
    },
    tags: ["cozy", "foodie", "artistic", "homebody", "pet-parent"],
    space: "Sunlit kitchen with dried flowers and a fat orange cat",
  },
  {
    id: "p4",
    name: "Akio",
    age: 29,
    city: "Oakland",
    face: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=80&auto=format&fit=crop",
    blurb: "Trail runner / film photographer. Has a list of obscure ramen spots and will share.",
    palette: {
      card: "linear-gradient(160deg, #E2EDE7 0%, #D2E0D7 100%)",
      tint: "#CDEFD9", accent: "#37C879",
    },
    tags: ["outdoorsy", "adventurous", "fitness", "foodie", "music-lover"],
    space: "Tatami room, climbing rope on the wall, a Leica on the desk",
  },
  {
    id: "p5",
    name: "Noor",
    age: 28,
    city: "Chicago",
    face: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=700&q=80&auto=format&fit=crop",
    blurb: "Therapist. Keeps a tarot deck on her bookshelf for fun, not faith. Lamp person.",
    palette: {
      card: "linear-gradient(160deg, #E8E5FA 0%, #DCD7EB 100%)",
      tint: "#E2D6FF", accent: "#9F7AEA",
    },
    tags: ["intellectual", "cozy", "artistic", "music-lover", "night-owl"],
    space: "Kilim rug, lamps not overheads, a record player always warm",
  },
];

const GROUPS = [
  {
    id: "g1",
    title: "Quiet Bookshop Society",
    vibe: "Slow nights, low ceilings, long sentences.",
    members: [
      { id: "m1", face: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80&auto=format&fit=crop", name: "Maren" },
      { id: "m2", face: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80&auto=format&fit=crop", name: "Theo" },
      { id: "m3", face: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=300&q=80&auto=format&fit=crop", name: "Noor" },
      { id: "m4", face: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=300&q=80&auto=format&fit=crop", name: "You" },
    ],
    sharedTags: ["intellectual", "cozy", "night-owl"],
    palette: {
      card: "linear-gradient(160deg, #EFE2DC 0%, #E2D9E0 100%)",
      tint: "#CDEFD9", accent: "#37C879",
    },
    scene: "Elliott Bay Books",
    sceneNeighborhood: "Capitol Hill · Seattle",
    countdown: "Sat · 7:30 PM",
    activeCount: 3,
  },
  {
    id: "g2",
    title: "Slow Listening Club",
    vibe: "Records, ramen, one drink too many.",
    members: [
      { id: "m5", face: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80&auto=format&fit=crop", name: "Akio" },
      { id: "m6", face: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80&auto=format&fit=crop", name: "Theo" },
      { id: "m7", face: "https://images.unsplash.com/photo-1525134479668-1bee5c7c6845?w=300&q=80&auto=format&fit=crop", name: "Saoirse" },
      { id: "m8", face: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&q=80&auto=format&fit=crop", name: "Iris" },
      { id: "m9", face: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=300&q=80&auto=format&fit=crop", name: "Noor" },
    ],
    sharedTags: ["music-lover", "foodie", "night-owl"],
    palette: {
      card: "linear-gradient(160deg, #E6E1EE 0%, #D9DEEA 100%)",
      tint: "#E2D6FF", accent: "#9F7AEA",
    },
    scene: "Vinyl Vault @ Hi-Note",
    sceneNeighborhood: "Pioneer Square · Seattle",
    countdown: "Fri · 9:00 PM",
    activeCount: 5,
  },
  {
    id: "g3",
    title: "Morning Trail Heads",
    vibe: "Up before the city, coffee after the climb.",
    members: [
      { id: "m10", face: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80&auto=format&fit=crop", name: "Akio" },
      { id: "m11", face: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&q=80&auto=format&fit=crop", name: "Iris" },
      { id: "m12", face: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80&auto=format&fit=crop", name: "Maren" },
      { id: "m13", face: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=300&q=80&auto=format&fit=crop", name: "You" },
    ],
    sharedTags: ["outdoorsy", "early-bird", "fitness"],
    palette: {
      card: "linear-gradient(160deg, #EEEAE0 0%, #DDE6DD 100%)",
      tint: "#FFE2B5", accent: "#FF9F47",
    },
    scene: "Tiger Mountain — West Tiger 3",
    sceneNeighborhood: "Issaquah · Cascades",
    countdown: "Sun · 6:45 AM",
    activeCount: 4,
  },
];

const TAG_LABEL = {
  "intellectual": "intellectual",
  "minimalist": "minimalist",
  "cozy": "cozy",
  "night-owl": "night owl",
  "early-bird": "early bird",
  "music-lover": "music lover",
  "artistic": "artistic",
  "foodie": "foodie",
  "outdoorsy": "outdoorsy",
  "adventurous": "adventurous",
  "fitness": "fitness",
  "homebody": "homebody",
  "pet-parent": "pet parent",
  "traveler": "traveler",
  "social": "social",
};

window.SOULMATE_DATA = { CURRENT_USER, PEOPLE, GROUPS, TAG_LABEL };
