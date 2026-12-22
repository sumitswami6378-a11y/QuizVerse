import { useMemo, useState } from "react";
import Icon from "./Icon";

export default function ReviewScreen({
  result,
  bookmarkedIds,
  onToggleBookmark,
  onBackResults,
  onBackHome,
}) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const bookmarkSet = useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);

  const counts = useMemo(() => {
    if (!result) return { all: 0, correct: 0, incorrect: 0, skipped: 0, bookmarked: 0 };
    return {
      all: result.total,
      correct: result.correct,
      incorrect: result.incorrect,
      skipped: result.skipped,
      bookmarked: result.items.filter((i) => bookmarkSet.has(i.id)).length,
    };
  }, [result, bookmarkSet]);

  const filteredItems = useMemo(() => {
    if (!result) return [];
    const q = query.trim().toLowerCase();

    return result.items.filter((item) => {
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "bookmarked"
            ? bookmarkSet.has(item.id)
            : item.status === filter;

      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.correctAnswer.toLowerCase().includes(q);

      return matchesFilter && matchesQuery;
    });
  }, [result, filter, query, bookmarkSet]);

  if (!result) return null;

  const filters = [
    { key: "all", label: "All" },
    { key: "correct", label: "Correct" },
    { key: "incorrect", label: "Incorrect" },
    { key: "skipped", label: "Skipped" },
    { key: "bookmarked", label: "Saved" },
  ];

  return (
    <section className="screen screen-active" aria-labelledby="review-heading">
      <div className="review-header surface-card">
        <div>
          <h1 id="review-heading" className="page-title">Answer Review</h1>
          <p className="page-subtitle">
            {result.category} ({result.difficulty}) • Scored {result.correct}/{result.total} (
            {result.percentage}%)
          </p>
        </div>
        <div className="review-top-actions">
          <button type="button" className="btn btn-secondary" onClick={onBackResults}>
            Back to Results
          </button>
          <button type="button" className="btn btn-ghost" onClick={onBackHome}>
            Back to Home
          </button>
        </div>
      </div>

      <div className="review-controls">
        <div className="filter-bar" role="group" aria-label="Filter reviewed questions">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              className="filter-btn"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
            >
              {f.label} <span className="filter-count">{counts[f.key]}</span>
            </button>
          ))}
        </div>

        <div className="search-box">
          <Icon name="search" className="icon icon-sm search-icon" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions or explanations..."
            aria-label="Search reviewed questions"
          />
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="empty-state-card">
          <h2 className="empty-title">No questions match this view</h2>
          <p className="empty-text">Try switching filters or clearing your search query.</p>
        </div>
      ) : (
        <div className="review-list">
          {filteredItems.map((item) => {
            const isSaved = bookmarkSet.has(item.id);
            return (
              <article key={item.id} className={`review-card review-${item.status}`}>
                <div className="review-card-top">
                  <span className="review-qnum">
                    Question {item.number} • {item.category}
                  </span>
                  <div className="review-card-badges">
                    <span className="badge badge-neutral">{item.difficulty}</span>
                    <span
                      className={`badge ${
                        item.status === "correct"
                          ? "badge-success"
                          : item.status === "incorrect"
                            ? "badge-danger"
                            : "badge-muted"
                      }`}
                    >
                      <Icon
                        name={
                          item.status === "correct"
                            ? "check"
                            : item.status === "incorrect"
                              ? "xCircle"
                              : "skip"
                        }
                        className="icon icon-xs"
                      />
                      {item.status === "correct"
                        ? "Correct"
                        : item.status === "incorrect"
                          ? "Incorrect"
                          : "Skipped"}
                    </span>
                    <button
                      type="button"
                      className={`bookmark-btn bookmark-btn-sm${isSaved ? " is-saved" : ""}`}
                      onClick={() => onToggleBookmark(item.id)}
                      aria-label={isSaved ? "Remove bookmark" : "Bookmark question"}
                    >
                      <Icon
                        name={isSaved ? "bookmarkFilled" : "bookmark"}
                        className="icon icon-xs"
                      />
                    </button>
                  </div>
                </div>

                <h2 className="review-question">{item.question}</h2>

                <div className="review-answers">
                  <div
                    className={`review-answer-box${
                      item.status === "correct"
                        ? " is-user-correct"
                        : item.status === "incorrect"
                          ? " is-user-incorrect"
                          : ""
                    }`}
                  >
                    <span className="review-answer-label">Your Answer</span>
                    <span>
                      {item.status === "skipped"
                        ? "Not answered (Skipped / Timed out)"
                        : item.selectedOption}
                    </span>
                  </div>

                  <div className="review-answer-box is-correct-key">
                    <span className="review-answer-label">Correct Answer</span>
                    <span>{item.correctAnswer}</span>
                  </div>
                </div>

                <p className="review-explanation">
                  <strong>Explanation:</strong> {item.explanation}
                </p>
              </article>
            );
          })}
        </div>
      )}

      <div className="review-bottom-actions">
        <button type="button" className="btn btn-secondary" onClick={onBackResults}>
          Back to Results
        </button>
        <button type="button" className="btn btn-primary" onClick={onBackHome}>
          Back to Home
        </button>
      </div>
    </section>
  );
}
