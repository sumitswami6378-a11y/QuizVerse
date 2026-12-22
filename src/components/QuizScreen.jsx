import Icon from "./Icon";
import { formatTimerClock } from "../utils/quiz";

export default function QuizScreen({
  quiz,
  isPaused,
  isBookmarked,
  onSelectOption,
  onPrev,
  onNext,
  onJumpTo,
  onSkipQuestion,
  onUseFiftyFifty,
  onAddExtraTime,
  onTogglePause,
  onToggleBookmark,
  onRequestQuit,
}) {
  const total = quiz.questions.length;
  const idx = quiz.currentIndex;
  const question = quiz.questions[idx];
  const answer = quiz.userAnswers[idx];

  if (!question || !answer) return null;

  const isLocked = answer.status !== "unanswered";
  const isUntimed = quiz.timerSeconds === 0;
  const eliminatedSet = new Set(answer.eliminatedOptions || []);

  const timerClass = (() => {
    if (isLocked) return "timer-pill timer-paused";
    if (isPaused) return "timer-pill timer-paused";
    if (isUntimed) return "timer-pill timer-untimed";
    if (quiz.timerRemaining <= 5) return "timer-pill timer-danger";
    if (quiz.timerRemaining <= 10) return "timer-pill timer-warning";
    return "timer-pill";
  })();

  const isLastQuestion = idx === total - 1;
  const canMoveForward = isLocked || idx < quiz.highestVisitedIndex;

  return (
    <section className="screen screen-active" aria-labelledby="quiz-question-text">
      <div className="quiz-topbar surface-card">
        <div className="quiz-meta-left">
          <span className="badge badge-primary">{quiz.selectedCategory}</span>
          <span className="badge badge-neutral">{question.category}</span>
          <span className="quiz-counter">
            {idx + 1} / {total}
          </span>
          {quiz.currentStreak >= 2 && (
            <span className="streak-pill" title="Current streak">
              <Icon name="flame" className="icon icon-xs" />
              {quiz.currentStreak}
            </span>
          )}
        </div>

        <div className="quiz-meta-right">
          <div className="score-pill" aria-live="polite">
            <span className="score-pill-label">Score</span>
            <strong className="score-pill-value">{quiz.correctCount}</strong>
          </div>

          <div className={timerClass} aria-label="Time remaining">
            <Icon name="clock" className="icon icon-sm" />
            <span>
              {isLocked
                ? "Locked"
                : isPaused
                  ? "Paused"
                  : isUntimed
                    ? "Untimed"
                    : formatTimerClock(quiz.timerRemaining)}
            </span>
          </div>

          {!isUntimed && !isLocked && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onTogglePause}
              aria-label={isPaused ? "Resume quiz timer" : "Pause quiz timer"}
            >
              <Icon name={isPaused ? "play" : "pause"} className="icon icon-sm" />
              <span className="hide-xs">{isPaused ? "Resume" : "Pause"}</span>
            </button>
          )}

          <button
            type="button"
            className="btn btn-ghost btn-sm btn-danger-text"
            onClick={onRequestQuit}
          >
            Quit
          </button>
        </div>
      </div>

      {/* Progress Bar + Question Navigator Dots */}
      <div className="progress-wrapper">
        <progress
          className="quiz-progress"
          max={total}
          value={idx + 1}
          aria-label="Quiz progress"
        />
        <div className="qnav-strip" role="navigation" aria-label="Question navigator">
          {quiz.questions.map((q, qIdx) => {
            const ans = quiz.userAnswers[qIdx];
            const reachable = qIdx <= quiz.highestVisitedIndex;
            const classes = ["qnav-dot"];
            if (qIdx === idx) classes.push("is-current");
            if (ans.status === "correct") classes.push("is-correct");
            else if (ans.status === "incorrect") classes.push("is-incorrect");
            else if (ans.status === "skipped") classes.push("is-skipped");

            return (
              <button
                key={q.id}
                type="button"
                className={classes.join(" ")}
                disabled={!reachable}
                onClick={() => onJumpTo(qIdx)}
                aria-label={`Go to question ${qIdx + 1}`}
                aria-current={qIdx === idx ? "step" : undefined}
              >
                {qIdx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <article className="surface-card question-card">
        <div className="question-card-header">
          <div className="question-badges">
            <span className="badge badge-neutral">{question.difficulty}</span>
            <span
              className={`badge ${
                answer.status === "correct"
                  ? "badge-success"
                  : answer.status === "incorrect"
                    ? "badge-danger"
                    : answer.status === "skipped"
                      ? "badge-muted"
                      : "badge-neutral"
              }`}
            >
              {answer.status === "correct"
                ? "Answered • Correct"
                : answer.status === "incorrect"
                  ? "Answered • Incorrect"
                  : answer.status === "skipped"
                    ? "Skipped"
                    : "Select an Answer"}
            </span>
          </div>

          <button
            type="button"
            className={`bookmark-btn${isBookmarked ? " is-saved" : ""}`}
            onClick={() => onToggleBookmark(question.id)}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? "Remove bookmark" : "Bookmark this question"}
          >
            <Icon name={isBookmarked ? "bookmarkFilled" : "bookmark"} className="icon icon-sm" />
            <span>{isBookmarked ? "Saved" : "Save"}</span>
          </button>
        </div>

        {isPaused ? (
          <div className="paused-overlay">
            <div className="paused-icon">
              <Icon name="pause" className="icon icon-lg" />
            </div>
            <h2>Quiz Paused</h2>
            <p>The timer is paused and the question is hidden to keep your session fair.</p>
            <button type="button" className="btn btn-primary btn-lg" onClick={onTogglePause}>
              <Icon name="play" />
              <span>Resume Quiz</span>
            </button>
          </div>
        ) : (
          <>
            <h2 id="quiz-question-text" className="question-text">
              {question.question}
            </h2>

            {/* Lifelines Bar */}
            {!isLocked && (
              <div className="lifelines-bar" aria-label="Quiz lifelines">
                {quiz.enableLifelines && (
                  <>
                    <button
                      type="button"
                      className="lifeline-btn"
                      disabled={quiz.fiftyFiftyUsed}
                      onClick={onUseFiftyFifty}
                      title="Eliminate 2 wrong answers (Shortcut: H)"
                    >
                      <Icon name="zap" className="icon icon-xs" />
                      <span>50/50 Hint {quiz.fiftyFiftyUsed ? "(Used)" : ""}</span>
                    </button>

                    {!isUntimed && (
                      <button
                        type="button"
                        className="lifeline-btn"
                        disabled={quiz.extraTimeUsed}
                        onClick={onAddExtraTime}
                        title="Add 15 seconds to this question"
                      >
                        <Icon name="clock" className="icon icon-xs" />
                        <span>+15s Time {quiz.extraTimeUsed ? "(Used)" : ""}</span>
                      </button>
                    )}
                  </>
                )}

                <button
                  type="button"
                  className="lifeline-btn lifeline-skip"
                  onClick={onSkipQuestion}
                >
                  <Icon name="skip" className="icon icon-xs" />
                  <span>Skip Question</span>
                </button>
              </div>
            )}

            <div className="options-list" role="group" aria-label="Answer choices">
              {question.options.map((optText, optIdx) => {
                const isEliminated = eliminatedSet.has(optText);
                const isCorrectOption = optText === question.correctAnswer;
                const isSelectedOption = optText === answer.selectedOption;

                const classes = ["option-btn"];
                if (isEliminated && !isLocked) classes.push("option-eliminated");
                if (isLocked && isCorrectOption) classes.push("option-correct");
                else if (isLocked && isSelectedOption && !answer.isCorrect) {
                  classes.push("option-incorrect");
                }

                return (
                  <button
                    key={optText}
                    type="button"
                    className={classes.join(" ")}
                    disabled={isLocked || isEliminated}
                    onClick={() => onSelectOption(optIdx)}
                  >
                    <span className="option-key">{optIdx + 1}</span>
                    <span className="option-text">{optText}</span>
                    <span className="option-status-icon">
                      {isLocked && isCorrectOption && (
                        <>
                          <Icon name="check" className="icon icon-sm" />
                          <span>Correct</span>
                        </>
                      )}
                      {isLocked && isSelectedOption && !answer.isCorrect && (
                        <>
                          <Icon name="xCircle" className="icon icon-sm" />
                          <span>Your choice</span>
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {isLocked && (
              <div
                className={`feedback-box feedback-${answer.status}`}
                aria-live="polite"
              >
                <div className="feedback-header">
                  <span className="feedback-icon">
                    <Icon
                      name={
                        answer.status === "correct"
                          ? "check"
                          : answer.status === "incorrect"
                            ? "xCircle"
                            : "skip"
                      }
                    />
                  </span>
                  <strong className="feedback-title">
                    {answer.status === "correct"
                      ? `Correct! (+${answer.xpGained || 0} XP)`
                      : answer.status === "incorrect"
                        ? "Incorrect — Correct answer highlighted above."
                        : "Skipped — Correct answer highlighted above."}
                  </strong>
                </div>
                <p className="feedback-explanation">{question.explanation}</p>
              </div>
            )}
          </>
        )}

        <div className="quiz-footer">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={idx === 0 || isPaused}
            onClick={onPrev}
          >
            <Icon name="arrowLeft" />
            <span>Previous</span>
          </button>

          <p className="keyboard-hints" aria-hidden="true">
            <span><kbd>1</kbd>–<kbd>4</kbd> Select</span>
            <span><kbd>H</kbd> 50/50</span>
            <span><kbd>B</kbd> Save</span>
            <span><kbd>Enter</kbd> Next</span>
            <span><kbd>Esc</kbd> Quit</span>
          </p>

          <button
            type="button"
            className="btn btn-primary"
            disabled={!canMoveForward || isPaused}
            onClick={onNext}
          >
            <span>{isLastQuestion ? "View Results" : "Next Question"}</span>
            <Icon name="arrowRight" />
          </button>
        </div>
      </article>
    </section>
  );
}
