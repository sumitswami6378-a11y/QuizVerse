import { CATEGORIES } from "../data/categories";

export const STORAGE_KEY = "devpulse_quiz_react_v2";
export const MAX_HISTORY_ITEMS = 15;

export const DEFAULT_PERSISTED_STATE = {
  bestScores: {},
  categoryStats: {},
  totalAttempts: 0,
  lastCategory: null,
  theme: "light",
  soundEnabled: true,
  xp: 0,
  bestStreak: 0,
  bookmarkedIds: [],
  missedIds: [],
  history: [],
};

const VALID_CAT_IDS = new Set([
  ...CATEGORIES.map((c) => c.id),
  "Mixed",
  "Bookmarked",
  "Missed",
]);

export function loadPersistedState() {
  const fallback = JSON.parse(JSON.stringify(DEFAULT_PERSISTED_STATE));
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return fallback;

    const bestScores = {};
    if (parsed.bestScores && typeof parsed.bestScores === "object") {
      for (const [key, entry] of Object.entries(parsed.bestScores)) {
        if (
          VALID_CAT_IDS.has(key) &&
          entry &&
          typeof entry === "object" &&
          Number.isFinite(entry.score) &&
          Number.isFinite(entry.total) &&
          entry.total > 0 &&
          Number.isFinite(entry.percentage)
        ) {
          bestScores[key] = {
            score: Math.max(0, Math.min(entry.score, entry.total)),
            total: entry.total,
            percentage: Math.max(0, Math.min(100, Math.round(entry.percentage))),
          };
        }
      }
    }

    const categoryStats = {};
    if (parsed.categoryStats && typeof parsed.categoryStats === "object") {
      for (const [key, entry] of Object.entries(parsed.categoryStats)) {
        if (
          entry &&
          typeof entry === "object" &&
          Number.isFinite(entry.correct) &&
          Number.isFinite(entry.attempted)
        ) {
          categoryStats[key] = {
            correct: Math.max(0, entry.correct),
            attempted: Math.max(0, entry.attempted),
          };
        }
      }
    }

    const history = Array.isArray(parsed.history)
      ? parsed.history
          .filter(
            (item) =>
              item &&
              typeof item === "object" &&
              VALID_CAT_IDS.has(item.category) &&
              Number.isFinite(item.score) &&
              Number.isFinite(item.total) &&
              item.total > 0 &&
              Number.isFinite(item.percentage)
          )
          .slice(0, MAX_HISTORY_ITEMS)
      : [];

    return {
      bestScores,
      categoryStats,
      totalAttempts:
        Number.isInteger(parsed.totalAttempts) && parsed.totalAttempts >= 0
          ? parsed.totalAttempts
          : history.length,
      lastCategory: VALID_CAT_IDS.has(parsed.lastCategory)
        ? parsed.lastCategory
        : null,
      theme: parsed.theme === "dark" ? "dark" : "light",
      soundEnabled: parsed.soundEnabled !== false,
      xp: Number.isFinite(parsed.xp) && parsed.xp >= 0 ? Math.floor(parsed.xp) : 0,
      bestStreak:
        Number.isInteger(parsed.bestStreak) && parsed.bestStreak >= 0
          ? parsed.bestStreak
          : 0,
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds)
        ? [...new Set(parsed.bookmarkedIds.filter((id) => typeof id === "string"))]
        : [],
      missedIds: Array.isArray(parsed.missedIds)
        ? [...new Set(parsed.missedIds.filter((id) => typeof id === "string"))]
        : [],
      history,
    };
  } catch {
    return fallback;
  }
}

export function savePersistedState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
