import Icon from "./Icon";
import { CATEGORIES, VALID_COUNTS, VALID_DIFFICULTIES, VALID_TIMERS } from "../data/categories";
import { formatDurationHuman, getQuestionsForConfig } from "../utils/quiz";

export default function ConfigScreen({
  config,
  bookmarkedIds,
  missedIds,
  onChangeConfig,
  onBack,
  onBeginQuiz,
}) {
  const categoryOptions = [
    ...CATEGORIES.map((c) => ({ id: c.id, label: c.name })),
    { id: "Mixed", label: "Mixed (All)" },
    ...(bookmarkedIds.length > 0
      ? [{ id: "Bookmarked", label: `Bookmarked (${bookmarkedIds.length})` }]
      : []),
    ...(missedIds.length > 0
      ? [{ id: "Missed", label: `Missed (${missedIds.length})` }]
      : []),
  ];

  const availableQuestions = getQuestionsForConfig(config.category, config.difficulty, {
    bookmarkedIds,
    missedIds,
  });
  const availableCount = availableQuestions.length;

  let effectiveCount = availableCount;
  if (config.countChoice !== "all") {
    effectiveCount = Math.min(Number(config.countChoice), availableCount);
  }

  const isInvalid = availableCount === 0 || effectiveCount === 0;

  return (
    <section className="screen screen-active" aria-labelledby="config-heading">
      <div className="screen-top-nav">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
          <Icon name="arrowLeft" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      <div className="config-layout">
        <div className="surface-card config-card">
          <div>
            <h1 id="config-heading" className="page-title">Configure Your Quiz</h1>
            <p className="page-subtitle">
              Tailor your track, difficulty, pacing, and lifelines before starting.
            </p>
          </div>

          <div className="config-groups">
            <div className="config-group" role="group" aria-labelledby="cfg-cat-label">
              <span id="cfg-cat-label" className="config-label">Track / Mode</span>
              <div className="option-pills option-pills-grid">
                {categoryOptions.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className="pill-btn"
                    aria-pressed={config.category === cat.id}
                    onClick={() => onChangeConfig({ category: cat.id })}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="config-group" role="group" aria-labelledby="cfg-diff-label">
              <span id="cfg-diff-label" className="config-label">Difficulty</span>
              <div className="option-pills">
                {VALID_DIFFICULTIES.map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    className="pill-btn"
                    aria-pressed={config.difficulty === diff}
                    onClick={() => onChangeConfig({ difficulty: diff })}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            <div className="config-group" role="group" aria-labelledby="cfg-count-label">
              <div className="config-label-row">
                <span id="cfg-count-label" className="config-label">Number of Questions</span>
                <span className="availability-note" aria-live="polite">
                  {availableCount} question{availableCount === 1 ? "" : "s"} available
                </span>
              </div>
              <div className="option-pills">
                {VALID_COUNTS.map((val) => {
                  const isAll = val === "all";
                  const numVal = isAll ? availableCount : Number(val);
                  const disabled = availableCount === 0 || (!isAll && numVal > availableCount);
                  const pressed =
                    !disabled &&
                    (config.countChoice === val ||
                      (isAll && Number(config.countChoice) > availableCount));

                  return (
                    <button
                      key={val}
                      type="button"
                      className="pill-btn"
                      disabled={disabled}
                      aria-pressed={pressed}
                      onClick={() => onChangeConfig({ countChoice: val })}
                    >
                      {isAll ? (availableCount > 0 ? `All (${availableCount})` : "All") : val}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="config-group" role="group" aria-labelledby="cfg-timer-label">
              <span id="cfg-timer-label" className="config-label">Timer per Question</span>
              <div className="option-pills">
                {VALID_TIMERS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    className="pill-btn"
                    aria-pressed={config.timerSeconds === sec}
                    onClick={() => onChangeConfig({ timerSeconds: sec })}
                  >
                    {sec === 0 ? "Untimed" : `${sec} sec`}
                  </button>
                ))}
              </div>
            </div>

            <div className="config-group">
              <label className="toggle-row">
                <div>
                  <span className="config-label">Enable Lifelines</span>
                  <p className="toggle-hint">
                    Includes one 50/50 hint and one +15s extra-time boost per quiz.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={config.enableLifelines}
                  onChange={(e) => onChangeConfig({ enableLifelines: e.target.checked })}
                  className="switch-input"
                />
                <span className="switch-track" aria-hidden="true">
                  <span className="switch-thumb" />
                </span>
              </label>
            </div>
          </div>

          {isInvalid && (
            <div className="inline-alert inline-alert-warning" role="alert">
              No questions match this track and difficulty. Choose another combination above.
            </div>
          )}
        </div>

        <aside className="surface-card config-summary-card" aria-label="Session summary">
          <h2 className="summary-heading">Session Summary</h2>
          <dl className="summary-list">
            <div className="summary-item">
              <dt>Track</dt>
              <dd>{config.category}</dd>
            </div>
            <div className="summary-item">
              <dt>Difficulty</dt>
              <dd>{config.difficulty}</dd>
            </div>
            <div className="summary-item">
              <dt>Questions</dt>
              <dd>{effectiveCount}</dd>
            </div>
            <div className="summary-item">
              <dt>Timer</dt>
              <dd>{config.timerSeconds === 0 ? "Untimed Practice" : `${config.timerSeconds}s / question`}</dd>
            </div>
            <div className="summary-item">
              <dt>Max Duration</dt>
              <dd>
                {config.timerSeconds === 0
                  ? "No limit"
                  : formatDurationHuman(effectiveCount * config.timerSeconds)}
              </dd>
            </div>
            <div className="summary-item">
              <dt>Lifelines</dt>
              <dd>{config.enableLifelines ? "50/50 + Extra Time" : "Off"}</dd>
            </div>
          </dl>

          <div className="summary-rules">
            <p>
              Questions and options are shuffled with Fisher-Yates on every attempt.
              Earn <strong>XP</strong> and build answer streaks as you go!
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-lg btn-block"
            disabled={isInvalid}
            onClick={onBeginQuiz}
          >
            <span>Begin Quiz</span>
            <Icon name="play" />
          </button>
        </aside>
      </div>
    </section>
  );
}
