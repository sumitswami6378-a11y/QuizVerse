import { useMemo, useState } from "react";
import Icon from "./Icon";
import { QUESTIONS } from "../data/questions";
import { CATEGORIES } from "../data/categories";

export default function BookmarksScreen({
  bookmarkedIds,
  onToggleBookmark,
  onPracticeBookmarks,
  onBackHome,
}) {
  const [catFilter, setCatFilter] = useState("All");
  const [query, setQuery] = useState("");

  const savedQuestions = useMemo(() => {
    const set = new Set(bookmarkedIds);
    const q = query.trim().toLowerCase();

    return QUESTIONS.filter((item) => {
      if (!set.has(item.id)) return false;
      if (catFilter !== "All" && item.category !== catFilter) return false;
      if (
        q &&
        !item.question.toLowerCase().includes(q) &&
        !item.explanation.toLowerCase().includes(q) &&
        !item.correctAnswer.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookmarkedIds, catFilter, query]);

  return (
    <section className="screen screen-active" aria-labelledby="bookmarks-heading">
      <div className="review-header surface-card">
        <div>
          <h1 id="bookmarks-heading" className="page-title">Saved Bookmarks</h1>
          <p className="page-subtitle">
            {bookmarkedIds.length} bookmarked question{bookmarkedIds.length === 1 ? "" : "s"}{" "}
            ready for quick revision.
          </p>
        </div>
        <div className="review-top-actions">
          {bookmarkedIds.length > 0 && (
            <button type="button" className="btn btn-primary" onClick={onPracticeBookmarks}>
              <Icon name="play" className="icon icon-sm" />
              <span>Quiz Saved Questions</span>
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onBackHome}>
            Back to Home
          </button>
        </div>
      </div>

      {bookmarkedIds.length > 0 && (
        <div className="review-controls">
          <div className="filter-bar">
            {["All", ...CATEGORIES.map((c) => c.id)].map((cat) => (
              <button
                key={cat}
                type="button"
                className="filter-btn"
                aria-pressed={catFilter === cat}
                onClick={() => setCatFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="search-box">
            <Icon name="search" className="icon icon-sm search-icon" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved questions..."
              aria-label="Search saved questions"
            />
          </div>
        </div>
      )}

      {savedQuestions.length === 0 ? (
        <div className="empty-state-card" style={{ marginTop: "1.5rem" }}>
          <div className="empty-icon">
            <Icon name="bookmark" className="icon icon-lg" />
          </div>
          <h2 className="empty-title">
            {bookmarkedIds.length === 0
              ? "No bookmarked questions yet"
              : "No saved questions match this filter"}
          </h2>
          <p className="empty-text">
            {bookmarkedIds.length === 0
              ? "Tap the Save button during any quiz or answer review to build your personal study deck."
              : "Try changing the topic filter or search query above."}
          </p>
        </div>
      ) : (
        <div className="review-list">
          {savedQuestions.map((item) => (
            <article key={item.id} className="review-card review-saved">
              <div className="review-card-top">
                <div className="review-card-badges">
                  <span className="badge badge-primary">{item.category}</span>
                  <span className="badge badge-neutral">{item.difficulty}</span>
                </div>
                <button
                  type="button"
                  className="bookmark-btn bookmark-btn-sm is-saved"
                  onClick={() => onToggleBookmark(item.id)}
                  aria-label="Remove bookmark"
                >
                  <Icon name="bookmarkFilled" className="icon icon-xs" />
                  <span>Remove</span>
                </button>
              </div>
              <h2 className="review-question">{item.question}</h2>
              <div className="review-answer-box is-correct-key" style={{ marginTop: "0.85rem" }}>
                <span className="review-answer-label">Correct Answer</span>
                <span>{item.correctAnswer}</span>
              </div>
              <p className="review-explanation">
                <strong>Explanation:</strong> {item.explanation}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
