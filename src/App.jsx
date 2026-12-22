import { useCallback, useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import HomeScreen from "./components/HomeScreen";
import ConfigScreen from "./components/ConfigScreen";
import QuizScreen from "./components/QuizScreen";
import ResultsScreen from "./components/ResultsScreen";
import ReviewScreen from "./components/ReviewScreen";
import BookmarksScreen from "./components/BookmarksScreen";
import ConfirmModal from "./components/ConfirmModal";
import ToastContainer from "./components/ToastContainer";
import {
  DEFAULT_PERSISTED_STATE,
  loadPersistedState,
  MAX_HISTORY_ITEMS,
  savePersistedState,
} from "./utils/storage";
import {
  getQuestionsForConfig,
  getQuestionXp,
  shuffleArray,
} from "./utils/quiz";
import { playSound } from "./utils/sound";

const INITIAL_CONFIG = {
  category: "HTML",
  difficulty: "All",
  countChoice: "10",
  timerSeconds: 30,
  enableLifelines: true,
};

function createEmptyQuiz() {
  return {
    selectedCategory: "HTML",
    selectedDifficulty: "All",
    currentIndex: 0,
    highestVisitedIndex: 0,
    questions: [],
    userAnswers: [],
    correctCount: 0,
    incorrectCount: 0,
    skippedCount: 0,
    currentStreak: 0,
    bestStreak: 0,
    xpEarned: 0,
    timerSeconds: 30,
    timerRemaining: 30,
    enableLifelines: true,
    fiftyFiftyUsed: false,
    extraTimeUsed: false,
    status: "idle",
    startTime: null,
    endTime: null,
  };
}

export default function App() {
  const [persisted, setPersisted] = useState(() => loadPersistedState());
  const [screen, setScreen] = useState("home");
  const [config, setConfig] = useState(INITIAL_CONFIG);
  const [quiz, setQuiz] = useState(createEmptyQuiz);
  const [isPaused, setIsPaused] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [modal, setModal] = useState(null); // "quit" | "clear" | null
  const [toasts, setToasts] = useState([]);

  const autoAdvanceRef = useRef(null);
  const quizRef = useRef(quiz);
  quizRef.current = quiz;

  // Persist state changes
  useEffect(() => {
    savePersistedState(persisted);
  }, [persisted]);

  // Apply theme to root <html>
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", persisted.theme);
  }, [persisted.theme]);

  // Scroll to top when screen changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [screen]);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceRef.current) {
      window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  }, []);

  useEffect(() => clearAutoAdvance, [clearAutoAdvance]);

  const notify = useCallback((message, variant = "default") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const toggleTheme = useCallback(() => {
    setPersisted((prev) => {
      const next = prev.theme === "dark" ? "light" : "dark";
      notify(`Switched to ${next === "dark" ? "Dark" : "Light"} Mode`);
      return { ...prev, theme: next };
    });
  }, [notify]);

  const toggleSound = useCallback(() => {
    setPersisted((prev) => {
      const next = !prev.soundEnabled;
      notify(next ? "Sound effects enabled" : "Sound effects muted");
      return { ...prev, soundEnabled: next };
    });
  }, [notify]);

  const toggleBookmark = useCallback(
    (questionId) => {
      setPersisted((prev) => {
        const exists = prev.bookmarkedIds.includes(questionId);
        const bookmarkedIds = exists
          ? prev.bookmarkedIds.filter((id) => id !== questionId)
          : [...prev.bookmarkedIds, questionId];
        notify(exists ? "Removed from bookmarks" : "Question saved to bookmarks");
        return { ...prev, bookmarkedIds };
      });
    },
    [notify]
  );

  const openConfig = useCallback(
    (preselectedCategory = null) => {
      setConfig((prev) => {
        const nextCat =
          preselectedCategory || prev.category || persisted.lastCategory || "HTML";
        return { ...prev, category: nextCat };
      });
      setScreen("config");
    },
    [persisted.lastCategory]
  );

  const handleConfigChange = useCallback((patch) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const startQuizWithQuestions = useCallback(
    (selectedQuestions, meta) => {
      clearAutoAdvance();
      setIsPaused(false);
      setQuiz({
        selectedCategory: meta.category,
        selectedDifficulty: meta.difficulty,
        currentIndex: 0,
        highestVisitedIndex: 0,
        questions: selectedQuestions.map((q) => ({
          ...q,
          options: shuffleArray(q.options),
        })),
        userAnswers: selectedQuestions.map(() => ({
          selectedOption: null,
          status: "unanswered",
          isCorrect: false,
          eliminatedOptions: [],
          xpGained: 0,
        })),
        correctCount: 0,
        incorrectCount: 0,
        skippedCount: 0,
        currentStreak: 0,
        bestStreak: 0,
        xpEarned: 0,
        timerSeconds: meta.timerSeconds,
        timerRemaining: meta.timerSeconds,
        enableLifelines: meta.enableLifelines,
        fiftyFiftyUsed: false,
        extraTimeUsed: false,
        status: "active",
        startTime: Date.now(),
        endTime: null,
      });
      setScreen("quiz");
    },
    [clearAutoAdvance]
  );

  const beginQuiz = useCallback(() => {
    const pool = getQuestionsForConfig(config.category, config.difficulty, {
      bookmarkedIds: persisted.bookmarkedIds,
      missedIds: persisted.missedIds,
    });

    if (pool.length === 0) {
      notify("No questions available for this selection.", "warning");
      return;
    }

    const desiredCount =
      config.countChoice === "all"
        ? pool.length
        : Math.min(Number(config.countChoice), pool.length);

    const selected = shuffleArray(pool).slice(0, desiredCount);
    startQuizWithQuestions(selected, config);
  }, [config, persisted.bookmarkedIds, persisted.missedIds, notify, startQuizWithQuestions]);

  const completeQuiz = useCallback(
    (finalQuiz) => {
      clearAutoAdvance();
      setIsPaused(false);
      const endTime = Date.now();
      const total = finalQuiz.questions.length;
      const correct = finalQuiz.correctCount;
      const incorrect = finalQuiz.incorrectCount;
      const skipped = finalQuiz.skippedCount;
      const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
      const timeTakenSeconds = finalQuiz.startTime
        ? Math.max(1, Math.round((endTime - finalQuiz.startTime) / 1000))
        : 0;

      // Per-category breakdown for this session
      const byCategory = {};
      const newMissed = [];
      const newlyMastered = [];

      finalQuiz.questions.forEach((q, idx) => {
        const ans = finalQuiz.userAnswers[idx];
        if (!byCategory[q.category]) {
          byCategory[q.category] = { correct: 0, total: 0 };
        }
        byCategory[q.category].total += 1;
        if (ans.status === "correct") {
          byCategory[q.category].correct += 1;
          newlyMastered.push(q.id);
        } else {
          newMissed.push(q.id);
        }
      });

      const prevBest = persisted.bestScores[finalQuiz.selectedCategory];
      const isNewRecord =
        !prevBest ||
        percentage > prevBest.percentage ||
        (percentage === prevBest.percentage && correct > prevBest.score);

      setPersisted((prev) => {
        const bestScores = { ...prev.bestScores };
        const existingBest = bestScores[finalQuiz.selectedCategory];
        if (
          !existingBest ||
          percentage > existingBest.percentage ||
          (percentage === existingBest.percentage && correct > existingBest.score)
        ) {
          bestScores[finalQuiz.selectedCategory] = { score: correct, total, percentage };
        }

        const categoryStats = { ...prev.categoryStats };
        for (const [cat, stat] of Object.entries(byCategory)) {
          const existing = categoryStats[cat] || { correct: 0, attempted: 0 };
          categoryStats[cat] = {
            correct: existing.correct + stat.correct,
            attempted: existing.attempted + stat.total,
          };
        }

        const masteredSet = new Set(newlyMastered);
        const missedSet = new Set(prev.missedIds.filter((id) => !masteredSet.has(id)));
        newMissed.forEach((id) => missedSet.add(id));

        return {
          ...prev,
          bestScores,
          categoryStats,
          totalAttempts: prev.totalAttempts + 1,
          lastCategory: finalQuiz.selectedCategory,
          xp: prev.xp + finalQuiz.xpEarned,
          bestStreak: Math.max(prev.bestStreak, finalQuiz.bestStreak),
          missedIds: [...missedSet],
          history: [
            {
              id: `${endTime}`,
              category: finalQuiz.selectedCategory,
              difficulty: finalQuiz.selectedDifficulty,
              score: correct,
              total,
              percentage,
              xpEarned: finalQuiz.xpEarned,
              timeTakenSeconds,
              timestamp: endTime,
            },
            ...prev.history,
          ].slice(0, MAX_HISTORY_ITEMS),
        };
      });

      setLastResult({
        category: finalQuiz.selectedCategory,
        difficulty: finalQuiz.selectedDifficulty,
        total,
        correct,
        incorrect,
        skipped,
        percentage,
        bestStreak: finalQuiz.bestStreak,
        xpEarned: finalQuiz.xpEarned,
        timeTakenSeconds,
        isNewRecord,
        byCategory,
        items: finalQuiz.questions.map((q, idx) => ({
          id: q.id,
          number: idx + 1,
          category: q.category,
          question: q.question,
          difficulty: q.difficulty,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          selectedOption: finalQuiz.userAnswers[idx].selectedOption,
          status: finalQuiz.userAnswers[idx].status,
        })),
      });

      playSound("finish", persisted.soundEnabled);
      if (isNewRecord) {
        notify(`New personal best in ${finalQuiz.selectedCategory}: ${percentage}%!`, "success");
      }
      setScreen("results");
    },
    [clearAutoAdvance, persisted.bestScores, persisted.soundEnabled, notify]
  );

  const advanceQuestion = useCallback(() => {
    clearAutoAdvance();
    const current = quizRef.current;
    if (current.status !== "active") return;

    const currentAns = current.userAnswers[current.currentIndex];
    const canAdvance =
      (currentAns && currentAns.status !== "unanswered") ||
      current.currentIndex < current.highestVisitedIndex;
    if (!canAdvance) return;

    if (current.currentIndex < current.questions.length - 1) {
      setQuiz((prev) => {
        const nextIdx = prev.currentIndex + 1;
        return {
          ...prev,
          currentIndex: nextIdx,
          highestVisitedIndex: Math.max(prev.highestVisitedIndex, nextIdx),
          timerRemaining: prev.timerSeconds,
        };
      });
    } else {
      completeQuiz(current);
    }
  }, [clearAutoAdvance, completeQuiz]);

  const markQuestionSkipped = useCallback(
    (autoAdvance = false) => {
      clearAutoAdvance();
      const idx = quizRef.current.currentIndex;

      setQuiz((prev) => {
        if (prev.status !== "active") return prev;
        const ans = prev.userAnswers[idx];
        if (!ans || ans.status !== "unanswered") return prev;

        const userAnswers = [...prev.userAnswers];
        userAnswers[idx] = { ...ans, selectedOption: null, status: "skipped", isCorrect: false };

        return {
          ...prev,
          userAnswers,
          skippedCount: prev.skippedCount + 1,
          currentStreak: 0,
        };
      });

      playSound("skip", persisted.soundEnabled);
      if (autoAdvance) {
        notify("Time's up! Question marked as skipped.", "warning");
        autoAdvanceRef.current = window.setTimeout(() => {
          autoAdvanceRef.current = null;
          if (quizRef.current.status === "active" && quizRef.current.currentIndex === idx) {
            advanceQuestion();
          }
        }, 900);
      }
    },
    [clearAutoAdvance, persisted.soundEnabled, notify, advanceQuestion]
  );

  // Countdown timer effect
  useEffect(() => {
    if (screen !== "quiz" || quiz.status !== "active" || isPaused) return;
    if (quiz.timerSeconds === 0) return;

    const currentAnswer = quiz.userAnswers[quiz.currentIndex];
    if (!currentAnswer || currentAnswer.status !== "unanswered") return;

    const id = window.setInterval(() => {
      setQuiz((prev) => {
        if (prev.status !== "active") return prev;
        const ans = prev.userAnswers[prev.currentIndex];
        if (!ans || ans.status !== "unanswered") return prev;

        const nextRemaining = prev.timerRemaining - 1;
        if (nextRemaining <= 5 && nextRemaining > 0) {
          playSound("tick", persisted.soundEnabled);
        }
        return { ...prev, timerRemaining: Math.max(0, nextRemaining) };
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [
    screen,
    quiz.status,
    quiz.currentIndex,
    quiz.timerSeconds,
    quiz.userAnswers,
    isPaused,
    persisted.soundEnabled,
  ]);

  // Trigger timeout when remaining hits 0
  useEffect(() => {
    if (screen !== "quiz" || quiz.status !== "active" || quiz.timerSeconds === 0) return;
    const ans = quiz.userAnswers[quiz.currentIndex];
    if (ans?.status === "unanswered" && quiz.timerRemaining === 0) {
      markQuestionSkipped(true);
    }
  }, [
    screen,
    quiz.status,
    quiz.timerSeconds,
    quiz.timerRemaining,
    quiz.currentIndex,
    quiz.userAnswers,
    markQuestionSkipped,
  ]);

  const selectOption = useCallback(
    (optionIndex) => {
      if (isPaused || modal) return;
      clearAutoAdvance();

      const current = quizRef.current;
      if (current.status !== "active") return;
      const question = current.questions[current.currentIndex];
      const answer = current.userAnswers[current.currentIndex];
      if (!question || !answer || answer.status !== "unanswered") return;

      const chosen = question.options[optionIndex];
      if (!chosen || answer.eliminatedOptions?.includes(chosen)) return;

      const isCorrect = chosen === question.correctAnswer;
      const nextStreak = isCorrect ? current.currentStreak + 1 : 0;
      const xpGained = isCorrect ? getQuestionXp(question.difficulty, current.currentStreak) : 0;

      setQuiz((prev) => {
        const userAnswers = [...prev.userAnswers];
        userAnswers[prev.currentIndex] = {
          ...answer,
          selectedOption: chosen,
          isCorrect,
          status: isCorrect ? "correct" : "incorrect",
          xpGained,
        };
        return {
          ...prev,
          userAnswers,
          correctCount: prev.correctCount + (isCorrect ? 1 : 0),
          incorrectCount: prev.incorrectCount + (isCorrect ? 0 : 1),
          currentStreak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          xpEarned: prev.xpEarned + xpGained,
        };
      });

      playSound(isCorrect ? "correct" : "incorrect", persisted.soundEnabled);
    },
    [isPaused, modal, clearAutoAdvance, persisted.soundEnabled]
  );

  const useFiftyFifty = useCallback(() => {
    const current = quizRef.current;
    if (!current.enableLifelines || current.fiftyFiftyUsed || isPaused) return;
    const question = current.questions[current.currentIndex];
    const answer = current.userAnswers[current.currentIndex];
    if (!question || !answer || answer.status !== "unanswered") return;

    const wrongOptions = question.options.filter((opt) => opt !== question.correctAnswer);
    const toEliminate = shuffleArray(wrongOptions).slice(0, 2);

    setQuiz((prev) => {
      const userAnswers = [...prev.userAnswers];
      userAnswers[prev.currentIndex] = {
        ...userAnswers[prev.currentIndex],
        eliminatedOptions: toEliminate,
      };
      return { ...prev, userAnswers, fiftyFiftyUsed: true };
    });

    playSound("hint", persisted.soundEnabled);
    notify("50/50 Hint used — 2 wrong options eliminated!");
  }, [isPaused, persisted.soundEnabled, notify]);

  const addExtraTime = useCallback(() => {
    const current = quizRef.current;
    if (!current.enableLifelines || current.extraTimeUsed || current.timerSeconds === 0 || isPaused) {
      return;
    }
    const answer = current.userAnswers[current.currentIndex];
    if (!answer || answer.status !== "unanswered") return;

    setQuiz((prev) => ({
      ...prev,
      timerRemaining: prev.timerRemaining + 15,
      extraTimeUsed: true,
    }));

    playSound("hint", persisted.soundEnabled);
    notify("+15 seconds added!", "success");
  }, [isPaused, persisted.soundEnabled, notify]);

  const goPrev = useCallback(() => {
    clearAutoAdvance();
    setQuiz((prev) => {
      if (prev.currentIndex <= 0) return prev;
      return {
        ...prev,
        currentIndex: prev.currentIndex - 1,
        timerRemaining: prev.timerSeconds,
      };
    });
  }, [clearAutoAdvance]);

  const jumpTo = useCallback(
    (targetIdx) => {
      clearAutoAdvance();
      setQuiz((prev) => {
        if (targetIdx < 0 || targetIdx > prev.highestVisitedIndex) return prev;
        return {
          ...prev,
          currentIndex: targetIdx,
          timerRemaining: prev.timerSeconds,
        };
      });
    },
    [clearAutoAdvance]
  );

  // Global keyboard shortcuts during active quiz
  useEffect(() => {
    function handleKeydown(e) {
      if (modal || screen !== "quiz" || quiz.status !== "active") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const tag = e.target?.tagName;
      const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (inInput) return;

      if (e.key === "Escape") {
        e.preventDefault();
        setModal("quit");
        return;
      }

      if (e.key.toLowerCase() === "p" && quiz.timerSeconds > 0) {
        const ans = quiz.userAnswers[quiz.currentIndex];
        if (ans?.status === "unanswered") {
          e.preventDefault();
          setIsPaused((prev) => !prev);
        }
        return;
      }

      if (isPaused) return;

      const currentQ = quiz.questions[quiz.currentIndex];
      if (!currentQ) return;

      if (e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleBookmark(currentQ.id);
        return;
      }

      if (e.key.toLowerCase() === "h") {
        e.preventDefault();
        useFiftyFifty();
        return;
      }

      if (["1", "2", "3", "4"].includes(e.key)) {
        const ans = quiz.userAnswers[quiz.currentIndex];
        if (ans?.status === "unanswered") {
          e.preventDefault();
          selectOption(Number(e.key) - 1);
        }
        return;
      }

      if (e.key === "Enter" && tag !== "BUTTON") {
        e.preventDefault();
        advanceQuestion();
      }
    }

    document.addEventListener("keydown", handleKeydown);
    return () => document.removeEventListener("keydown", handleKeydown);
  }, [
    modal,
    screen,
    quiz,
    isPaused,
    toggleBookmark,
    useFiftyFifty,
    selectOption,
    advanceQuestion,
  ]);

  const requestNavigateHome = useCallback(() => {
    if (screen === "quiz" && quiz.status === "active") {
      setModal("quit");
      return;
    }
    clearAutoAdvance();
    setIsPaused(false);
    setQuiz(createEmptyQuiz());
    setScreen("home");
  }, [screen, quiz.status, clearAutoAdvance]);

  const confirmQuit = useCallback(() => {
    setModal(null);
    clearAutoAdvance();
    setIsPaused(false);
    setQuiz(createEmptyQuiz());
    setScreen("home");
    notify("Quiz exited. Progress was not saved.");
  }, [clearAutoAdvance, notify]);

  const confirmClearData = useCallback(() => {
    setModal(null);
    setPersisted((prev) => ({
      ...DEFAULT_PERSISTED_STATE,
      theme: prev.theme,
      soundEnabled: prev.soundEnabled,
    }));
    notify("All quiz stats, history, and bookmarks cleared.");
  }, [notify]);

  const retrySessionMissed = useCallback(() => {
    if (!lastResult) return;
    const missedIdSet = new Set(
      lastResult.items.filter((i) => i.status !== "correct").map((i) => i.id)
    );
    const pool = getQuestionsForConfig("Mixed", "All").filter((q) => missedIdSet.has(q.id));
    if (pool.length === 0) return;

    startQuizWithQuestions(shuffleArray(pool), {
      category: "Missed",
      difficulty: "All",
      timerSeconds: config.timerSeconds,
      enableLifelines: true,
    });
  }, [lastResult, config.timerSeconds, startQuizWithQuestions]);

  const restartCurrentQuiz = useCallback(() => {
    notify("Started a fresh shuffled attempt.");
    if (quiz.selectedCategory === "Bookmarked" || quiz.selectedCategory === "Missed") {
      const pool = getQuestionsForConfig(quiz.selectedCategory, quiz.selectedDifficulty, {
        bookmarkedIds: persisted.bookmarkedIds,
        missedIds: persisted.missedIds,
      });
      if (pool.length > 0) {
        startQuizWithQuestions(shuffleArray(pool), {
          category: quiz.selectedCategory,
          difficulty: quiz.selectedDifficulty,
          timerSeconds: quiz.timerSeconds,
          enableLifelines: quiz.enableLifelines,
        });
        return;
      }
      openConfig("Mixed");
      return;
    }
    beginQuiz();
  }, [
    notify,
    quiz.selectedCategory,
    quiz.selectedDifficulty,
    quiz.timerSeconds,
    quiz.enableLifelines,
    persisted.bookmarkedIds,
    persisted.missedIds,
    startQuizWithQuestions,
    openConfig,
    beginQuiz,
  ]);

  const practiceBookmarks = useCallback(() => {
    const pool = getQuestionsForConfig("Bookmarked", "All", {
      bookmarkedIds: persisted.bookmarkedIds,
    });
    if (pool.length === 0) return;
    startQuizWithQuestions(shuffleArray(pool), {
      category: "Bookmarked",
      difficulty: "All",
      timerSeconds: 0,
      enableLifelines: true,
    });
  }, [persisted.bookmarkedIds, startQuizWithQuestions]);

  const currentQuestionId = quiz.questions[quiz.currentIndex]?.id;

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <div className="app-shell">
        <Header
          currentScreen={screen}
          theme={persisted.theme}
          soundEnabled={persisted.soundEnabled}
          bookmarkCount={persisted.bookmarkedIds.length}
          onNavigateHome={requestNavigateHome}
          onOpenBookmarks={() => {
            if (screen === "quiz" && quiz.status === "active") {
              setModal("quit");
              return;
            }
            setScreen("bookmarks");
          }}
          onToggleTheme={toggleTheme}
          onToggleSound={toggleSound}
        />

        <main id="main-content" className="main-content">
          <div className="container">
            {screen === "home" && (
              <HomeScreen
                persisted={persisted}
                onStartQuizConfig={openConfig}
                onOpenBookmarks={() => setScreen("bookmarks")}
                onRequestClearHistory={() => setModal("clear")}
              />
            )}

            {screen === "config" && (
              <ConfigScreen
                config={config}
                bookmarkedIds={persisted.bookmarkedIds}
                missedIds={persisted.missedIds}
                onChangeConfig={handleConfigChange}
                onBack={() => setScreen("home")}
                onBeginQuiz={beginQuiz}
              />
            )}

            {screen === "quiz" && (
              <QuizScreen
                quiz={quiz}
                isPaused={isPaused}
                isBookmarked={persisted.bookmarkedIds.includes(currentQuestionId)}
                onSelectOption={selectOption}
                onPrev={goPrev}
                onNext={advanceQuestion}
                onJumpTo={jumpTo}
                onSkipQuestion={() => markQuestionSkipped(false)}
                onUseFiftyFifty={useFiftyFifty}
                onAddExtraTime={addExtraTime}
                onTogglePause={() => setIsPaused((prev) => !prev)}
                onToggleBookmark={toggleBookmark}
                onRequestQuit={() => setModal("quit")}
              />
            )}

            {screen === "results" && (
              <ResultsScreen
                result={lastResult}
                onRestart={restartCurrentQuiz}
                onRetryMissed={retrySessionMissed}
                onOpenReview={() => setScreen("review")}
                onBackHome={() => setScreen("home")}
                onNotify={notify}
              />
            )}

            {screen === "review" && (
              <ReviewScreen
                result={lastResult}
                bookmarkedIds={persisted.bookmarkedIds}
                onToggleBookmark={toggleBookmark}
                onBackResults={() => setScreen("results")}
                onBackHome={() => setScreen("home")}
              />
            )}

            {screen === "bookmarks" && (
              <BookmarksScreen
                bookmarkedIds={persisted.bookmarkedIds}
                onToggleBookmark={toggleBookmark}
                onPracticeBookmarks={practiceBookmarks}
                onBackHome={() => setScreen("home")}
              />
            )}
          </div>
        </main>
      </div>

      <ConfirmModal
        isOpen={modal === "quit"}
        title="Quit Current Quiz?"
        description="Your current progress will be discarded and this attempt will not be recorded in your history."
        cancelLabel="Continue Quiz"
        confirmLabel="Quit Quiz"
        onCancel={() => setModal(null)}
        onConfirm={confirmQuit}
      />

      <ConfirmModal
        isOpen={modal === "clear"}
        title="Clear All Saved Data?"
        description="This will reset your XP, rank, streaks, topic accuracy, bookmarks, and attempt history on this device."
        cancelLabel="Keep Data"
        confirmLabel="Clear Everything"
        onCancel={() => setModal(null)}
        onConfirm={confirmClearData}
      />

      <ToastContainer toasts={toasts} />
    </>
  );
}
