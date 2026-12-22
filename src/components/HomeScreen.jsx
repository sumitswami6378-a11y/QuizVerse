import Icon from "./Icon";
import { CATEGORIES } from "../data/categories";
import { QUESTIONS } from "../data/questions";
import {
  formatDurationHuman,
  formatShortDate,
  getQuestionsForConfig,
  getRankInfo,
} from "../utils/quiz";

export default function HomeScreen({
  persisted,
  onStartQuizConfig,
  onOpenBookmarks,
  onRequestClearHistory,
}) {
  const bestPercentages = Object.values(persisted.bestScores).map((b) => b.percentage);
  const bestOverall = bestPercentages.length > 0 ? `${Math.max(...bestPercentages)}%` : "—";
  const rank = getRankInfo(persisted.xp);

  const missedCount = persisted.missedIds.length;
  const bookmarkCount = persisted.bookmarkedIds.length;

  const statsEntries = CATEGORIES.map((cat) => {
    const stat = persisted.categoryStats[cat.id];
    const attempted = stat?.attempted || 0;
    const correct = stat?.correct || 0;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : null;
    return { cat, attempted, correct, accuracy };
  });

  const hasAnyStats = statsEntries.some((s) => s.attempted > 0);

  return (
    <section className="screen screen-active" aria-labelledby="hero-heading">
      <div className="hero-card">
        <div className="hero-content">
          <span className="eyebrow-badge">
            <Icon name="sparkle" className="icon icon-xs" />
            <span>{QUESTIONS.length} Questions • 6 Engineering Tracks</span>
          </span>
          <h1 id="hero-heading" className="hero-title">
            Master Core Web, React &amp; Algorithm Fundamentals
          </h1>
          <p className="hero-subtitle">
            Practice HTML5, CSS3, JavaScript, DSA, React, and Git &amp; Web with lifelines,
            untimed or timed modes, bookmarks, weak-spot drills, XP ranks, and instant explanations.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => onStartQuizConfig()}
            >
              <span>Start Quiz</span>
              <Icon name="arrowRight" />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => onStartQuizConfig("Mixed")}
            >
              <Icon name="shuffle" />
              <span>Mixed Mode</span>
            </button>
          </div>
        </div>

        <div className="hero-side">
          <div className="rank-card">
            <div className="rank-top">
              <div className="rank-badge">
                <Icon name="trophy" className="icon icon-sm" />
                <span>{rank.current.name}</span>
              </div>
              <span className="rank-xp">{persisted.xp} XP</span>
            </div>
            <div className="rank-bar-track" aria-hidden="true">
              <div className="rank-bar-fill" style={{ width: `${rank.progress}%` }} />
            </div>
            <p className="rank-caption">
              {rank.next
                ? `${rank.next.minXp - persisted.xp} XP to reach ${rank.next.name}`
                : "Top rank unlocked!"}
            </p>
          </div>

          <div className="hero-stats" aria-label="Overall quiz statistics">
            <div className="stat-tile">
              <span className="stat-label">Attempts</span>
              <strong className="stat-value">{persisted.totalAttempts}</strong>
            </div>
            <div className="stat-tile">
              <span className="stat-label">Best Score</span>
              <strong className="stat-value">{bestOverall}</strong>
            </div>
            <div className="stat-tile">
              <span className="stat-label">Best Streak</span>
              <strong className="stat-value stat-streak">
                <Icon name="flame" className="icon icon-sm" />
                {persisted.bestStreak}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Study Modes */}
      <section className="dashboard-section" aria-labelledby="modes-heading">
        <div className="section-header">
          <div>
            <h2 id="modes-heading" className="section-title">Smart Practice Modes</h2>
            <p className="section-subtitle">
              Target weak spots, review saved questions, or take a cross-track interview challenge.
            </p>
          </div>
        </div>

        <div className="quick-modes-grid">
          <button
            type="button"
            className="mode-card"
            onClick={() => onStartQuizConfig("Mixed")}
          >
            <div className="mode-icon mode-icon-mixed">
              <Icon name="shuffle" className="icon icon-lg" />
            </div>
            <div className="mode-body">
              <h3>All-Tracks Mixed Quiz</h3>
              <p>Random questions across all 6 topics ({QUESTIONS.length} total).</p>
            </div>
            <Icon name="arrowRight" className="icon icon-sm mode-arrow" />
          </button>

          <button
            type="button"
            className="mode-card"
            disabled={missedCount === 0}
            onClick={() => onStartQuizConfig("Missed")}
          >
            <div className="mode-icon mode-icon-missed">
              <Icon name="target" className="icon icon-lg" />
            </div>
            <div className="mode-body">
              <h3>Retry Missed Questions</h3>
              <p>
                {missedCount > 0
                  ? `${missedCount} question${missedCount === 1 ? "" : "s"} waiting for mastery.`
                  : "No missed questions right now."}
              </p>
            </div>
            <span className="badge badge-neutral">{missedCount}</span>
          </button>

          <button
            type="button"
            className="mode-card"
            onClick={onOpenBookmarks}
          >
            <div className="mode-icon mode-icon-bookmark">
              <Icon name="bookmarkFilled" className="icon icon-lg" />
            </div>
            <div className="mode-body">
              <h3>Saved Bookmarks</h3>
              <p>
                {bookmarkCount > 0
                  ? `${bookmarkCount} saved question${bookmarkCount === 1 ? "" : "s"} to study.`
                  : "Bookmark tricky questions during quizzes."}
              </p>
            </div>
            <span className="badge badge-primary">{bookmarkCount}</span>
          </button>
        </div>
      </section>

      {/* Categories Grid */}
      <section id="categories-section" className="dashboard-section" aria-labelledby="categories-heading">
        <div className="section-header">
          <div>
            <h2 id="categories-heading" className="section-title">Choose a Category</h2>
            <p className="section-subtitle">
              Select any engineering track to customize difficulty, question count, lifelines, and timer.
            </p>
          </div>
        </div>

        <div className="category-grid">
          {CATEGORIES.map((cat) => {
            const totalCount = getQuestionsForConfig(cat.id, "All").length;
            const best = persisted.bestScores[cat.id];
            const stat = persisted.categoryStats[cat.id];
            const accuracy =
              stat && stat.attempted > 0
                ? Math.round((stat.correct / stat.attempted) * 100)
                : null;

            return (
              <article key={cat.id} className="category-card">
                <div>
                  <div className="category-card-top">
                    <div className="category-icon" data-cat={cat.id}>
                      <Icon name={cat.icon} className="icon icon-lg" />
                    </div>
                    <span className="badge badge-neutral">{totalCount} Qs</span>
                  </div>
                  <h3 className="category-name">{cat.name}</h3>
                  <p className="category-desc">{cat.description}</p>
                </div>

                <div className="category-meta">
                  <div className="category-meta-row">
                    <span className="category-meta-label">Best Score</span>
                    <span className="category-meta-value">
                      {best ? `${best.score}/${best.total} (${best.percentage}%)` : "Not attempted"}
                    </span>
                  </div>
                  {accuracy !== null && (
                    <div className="mini-progress-wrap">
                      <div className="mini-progress-track">
                        <div className="mini-progress-fill" style={{ width: `${accuracy}%` }} />
                      </div>
                      <span className="mini-progress-text">{accuracy}% acc.</span>
                    </div>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-block"
                    onClick={() => onStartQuizConfig(cat.id)}
                  >
                    <span>Start {cat.name}</span>
                    <Icon name="arrowRight" className="icon icon-sm" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Topic Accuracy Breakdown */}
      {hasAnyStats && (
        <section className="dashboard-section" aria-labelledby="analytics-heading">
          <div className="section-header">
            <div>
              <h2 id="analytics-heading" className="section-title">Accuracy by Topic</h2>
              <p className="section-subtitle">
                Cumulative accuracy across all completed sessions on this device.
              </p>
            </div>
          </div>

          <div className="surface-card analytics-card">
            <div className="analytics-grid">
              {statsEntries.map(({ cat, attempted, correct, accuracy }) => (
                <div key={cat.id} className="analytics-row">
                  <div className="analytics-label-row">
                    <span className="analytics-name">{cat.name}</span>
                    <span className="analytics-value">
                      {accuracy !== null ? `${accuracy}% (${correct}/${attempted})` : "—"}
                    </span>
                  </div>
                  <div className="analytics-track">
                    <div
                      className={`analytics-fill ${
                        accuracy !== null && accuracy >= 75
                          ? "is-good"
                          : accuracy !== null && accuracy >= 50
                            ? "is-mid"
                            : accuracy !== null
                              ? "is-low"
                              : ""
                      }`}
                      style={{ width: `${accuracy ?? 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recent Attempts */}
      <section className="dashboard-section" aria-labelledby="history-heading">
        <div className="section-header">
          <div>
            <h2 id="history-heading" className="section-title">Recent Attempts</h2>
            <p className="section-subtitle">
              Your last 15 completed quiz sessions are saved locally on this device.
            </p>
          </div>
          {persisted.history.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-danger-text"
              onClick={onRequestClearHistory}
            >
              <Icon name="trash" className="icon icon-xs" />
              <span>Clear Data</span>
            </button>
          )}
        </div>

        {persisted.history.length === 0 ? (
          <div className="empty-state-card">
            <div className="empty-icon">
              <Icon name="clock" className="icon icon-lg" />
            </div>
            <h3 className="empty-title">No completed quizzes yet</h3>
            <p className="empty-text">
              Complete your first session to earn XP, build streaks, and track accuracy over time.
            </p>
          </div>
        ) : (
          <div className="history-list">
            {persisted.history.map((item) => (
              <div key={item.id} className="history-item">
                <div className="history-main">
                  <span className="badge badge-primary">{item.category}</span>
                  <div>
                    <div className="history-title">
                      {item.difficulty} • {item.total} Questions
                      {item.xpEarned > 0 ? ` • +${item.xpEarned} XP` : ""}
                    </div>
                    <div className="history-sub">
                      {formatDurationHuman(item.timeTakenSeconds || 0)} •{" "}
                      {formatShortDate(item.timestamp)}
                    </div>
                  </div>
                </div>

                <div className="history-stats">
                  <span className="history-score">
                    {item.score}/{item.total}
                  </span>
                  <span
                    className={
                      item.percentage >= 75
                        ? "badge badge-success"
                        : item.percentage >= 50
                          ? "badge badge-neutral"
                          : "badge badge-danger"
                    }
                  >
                    {item.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
