export const CATEGORIES = [
  {
    id: "HTML",
    name: "HTML",
    description: "Semantic markup, forms, accessibility, media, and browser loading.",
    icon: "code",
  },
  {
    id: "CSS",
    name: "CSS",
    description: "Flexbox, Grid, specificity, modern queries, and rendering speed.",
    icon: "layers",
  },
  {
    id: "JavaScript",
    name: "JavaScript",
    description: "Closures, event loop, DOM APIs, promises, and ES6+ internals.",
    icon: "terminal",
  },
  {
    id: "DSA",
    name: "DSA",
    description: "Arrays, trees, graphs, DP, sorting, hashing, and Big-O analysis.",
    icon: "network",
  },
  {
    id: "React",
    name: "React",
    description: "Hooks, state patterns, reconciliation, context, and performance.",
    icon: "atom",
  },
  {
    id: "Git & Web",
    name: "Git & Web",
    description: "Git workflows, HTTP status codes, REST, CORS, and web security.",
    icon: "git",
  },
];

export const VALID_DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];
export const VALID_TIMERS = [0, 15, 30, 60]; // 0 = Untimed
export const VALID_COUNTS = ["5", "10", "15", "20", "30", "all"];

export const XP_BY_DIFFICULTY = {
  Easy: 10,
  Medium: 20,
  Hard: 35,
};

export const RANKS = [
  { name: "Rookie", minXp: 0 },
  { name: "Explorer", minXp: 150 },
  { name: "Builder", minXp: 400 },
  { name: "Specialist", minXp: 800 },
  { name: "Architect", minXp: 1400 },
  { name: "Principal", minXp: 2200 },
  { name: "Grandmaster", minXp: 3500 },
];
