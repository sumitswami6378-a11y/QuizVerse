import { QUESTIONS } from "../data/questions";
import { RANKS, XP_BY_DIFFICULTY } from "../data/categories";

/**
 * Unbiased Fisher-Yates shuffle returning a new array.
 */
export function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getQuestionsForConfig(category, difficulty, options = {}) {
  const { bookmarkedIds = [], missedIds = [] } = options;

  let pool = QUESTIONS;
  if (category === "Bookmarked") {
    const set = new Set(bookmarkedIds);
    pool = QUESTIONS.filter((q) => set.has(q.id));
  } else if (category === "Missed") {
    const set = new Set(missedIds);
    pool = QUESTIONS.filter((q) => set.has(q.id));
  } else if (category !== "Mixed") {
    pool = QUESTIONS.filter((q) => q.category === category);
  }

  if (difficulty && difficulty !== "All") {
    pool = pool.filter((q) => q.difficulty === difficulty);
  }

  return pool;
}

export function formatTimerClock(seconds) {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatDurationHuman(totalSeconds) {
  const safeSeconds = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export function getPerformanceMessage(percentage) {
  if (percentage >= 90) return "Outstanding!";
  if (percentage >= 75) return "Excellent Work!";
  if (percentage >= 50) return "Good Effort!";
  if (percentage >= 30) return "Keep Practicing!";
  return "Don't Give Up!";
}

export function formatShortDate(timestamp) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestamp));
  } catch {
    return "";
  }
}

export function getQuestionXp(difficulty, streak) {
  const base = XP_BY_DIFFICULTY[difficulty] || 15;
  const streakBonus = Math.min(streak * 3, 15);
  return base + streakBonus;
}

export function getRankInfo(xp) {
  let current = RANKS[0];
  let next = null;

  for (let i = 0; i < RANKS.length; i += 1) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }

  const progress = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;

  return { current, next, progress };
}

export function buildShareSummary(result) {
  const lines = [
    `DevPulse Quiz — ${result.category} (${result.difficulty})`,
    `Score: ${result.correct}/${result.total} (${result.percentage}%)`,
    `Correct: ${result.correct} | Incorrect: ${result.incorrect} | Skipped: ${result.skipped}`,
    `Best Streak: ${result.bestStreak} | XP Earned: +${result.xpEarned} XP`,
    `Time: ${formatDurationHuman(result.timeTakenSeconds)}`,
  ];
  return lines.join("\n");
}
