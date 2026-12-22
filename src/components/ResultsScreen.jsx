import { useEffect, useState } from "react";
import Icon from "./Icon";
import {
  buildShareSummary,
  formatDurationHuman,
  getPerformanceMessage,
} from "../utils/quiz";

const CIRCUMFERENCE = 2 * Math.PI * 54;

export default function ResultsScreen({
  result,
  onRestart,
  onRetryMissed,
  onOpenReview,
  onBackHome,
  onNotify,
}) {
  const [ringOffset, setRingOffset] = useState(CIRCUMFERENCE);

  useEffect(() => {
    if (!result) return;
    setRingOffset(CIRCUMFERENCE);
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setRingOffset(CIRCUMFERENCE * (1 - result.percentage / 100));
      });
    });
    return () => cancelAnimationFrame(id);
  }, [result]);

  if (!result) return null;

  const missedInSession = result.incorrect + result.skipped;

  async function handleCopySummary() {
    const text = buildShareSummary(result);
    try {
      await navigator.clipboard.writeText(text);
      onNotify("Score summary copied to clipboard!", "success");
    } catch {
      onNotify("Could not access clipboard on this browser.", "warning");
    }
  }

  const categoryEntries = Object.entries(result.byCategory || {});

  return (
    <section className="screen screen-active" aria-labelledby="results-heading">
      <div className="surface-card results-card">
        <div className="results-header">
          <span className="eyebrow-badge">
            {result.category} • {result.difficulty}
          </span>
          <h1 id="results-heading" className="results-performance">
            {getPerformanceMessage(result.percentage)}
          </h1>
          <div className="results-badges-row">
            {result.isNewRecord && (
              <p className="record-banner">
                <Icon name="trophy" className="icon icon-xs" />
                <span>New personal best!</span>
              </p>
            )}
            <p className="xp-banner">
              <Icon name="sparkle" className="icon icon-xs" />
              <span>+{result.xpEarned} XP earned</span>
            </p>
          </div>
        </div>

        <div className="results-showcase">
          <div className="score-ring-container" aria-label="Score percentage indicator">
            <svg className="score-ring" viewBox="0 0 128 128" aria-hidden="true">
              <circle className="score-ring-track" cx="64" cy="64" r="54" />
              <circle
                className="score-ring-fill"
                cx="64"
                cy="64"
                r="54"
                strokeDasharray={CIRCUMFERENCE.toFixed(3)}
                strokeDashoffset={ringOffset.toFixed(3)}
              />
            </svg>
            <div className="score-ring-center">
              <strong className="score-ring-percent">{result.percentage}%</strong>
              <span className="score-ring-sub">
                {result.correct} / {result.total}
              </span>
            </div>
          </div>

          <div className="results-metrics-grid">
            <div className="metric-box">
              <span className="metric-label">Final Score</span>
              <strong className="metric-value">
                {result.correct} / {result.total}
              </strong>
            </div>
            <div className="metric-box metric-correct">
              <span className="metric-label">Correct</span>
              <strong className="metric-value">{result.correct}</strong>
            </div>
            <div className="metric-box metric-incorrect">
              <span className="metric-label">Incorrect</span>
              <strong className="metric-value">{result.incorrect}</strong>
            </div>
            <div className="metric-box metric-skipped">
              <span className="metric-label">Skipped</span>
              <strong className="metric-value">{result.skipped}</strong>
            </div>
            <div className="metric-box">
              <span className="metric-label">Best Streak</span>
              <strong className="metric-value stat-streak">
                <Icon name="flame" className="icon icon-sm" />
                {result.bestStreak}
              </strong>
            </div>
            <div className="metric-box">
              <span className="metric-label">Time Taken</span>
              <strong className="metric-value">
                {formatDurationHuman(result.timeTakenSeconds)}
              </strong>
            </div>
          </div>
        </div>

        {/* Category breakdown for Mixed / multi-topic runs */}
        {categoryEntries.length > 1 && (
          <div className="results-breakdown">
            <h2 className="breakdown-title">Topic Breakdown</h2>
            <div className="analytics-grid">
              {categoryEntries.map(([cat, stat]) => {
                const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
                return (
                  <div key={cat} className="analytics-row">
                    <div className="analytics-label-row">
                      <span className="analytics-name">{cat}</span>
                      <span className="analytics-value">
                        {pct}% ({stat.correct}/{stat.total})
                      </span>
                    </div>
                    <div className="analytics-track">
                      <div
                        className={`analytics-fill ${
                          pct >= 75 ? "is-good" : pct >= 50 ? "is-mid" : "is-low"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="results-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={onRestart}>
            <Icon name="restart" />
            <span>Restart Quiz</span>
          </button>

          {missedInSession > 0 && (
            <button type="button" className="btn btn-secondary btn-lg" onClick={onRetryMissed}>
              <Icon name="target" />
              <span>Retry Missed ({missedInSession})</span>
            </button>
          )}

          <button type="button" className="btn btn-secondary btn-lg" onClick={onOpenReview}>
            <Icon name="review" />
            <span>Review Answers</span>
          </button>

          <button type="button" className="btn btn-ghost btn-lg" onClick={handleCopySummary}>
            <Icon name="copy" />
            <span>Copy Summary</span>
          </button>

          <button type="button" className="btn btn-ghost btn-lg" onClick={onBackHome}>
            Back to Home
          </button>
        </div>
      </div>
    </section>
  );
}
