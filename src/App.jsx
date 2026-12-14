import { lazy, Suspense, useState, useEffect } from "react";
import { RESUME_QUESTIONS, shuffleQuestionOptions } from "./data/questions";
import { soundFx } from "./utils/sound";
import { shuffleArray } from "./utils/shuffle";
import { nextStreak, pointsForCorrectAnswer } from "./game/scoring";
import {
  clearCustomQuestionBank,
  loadEffectiveQuestionBank,
  saveCustomQuestionBank
} from "./data/questionBank";
import { GameSetup } from "./components/GameSetup";
import { ScoreBoard } from "./components/ScoreBoard";
import { QuestionCard } from "./components/QuestionCard";
import { TierRankingResults } from "./components/TierRankingResults";
import { TurnTransitionOverlay } from "./components/TurnTransitionOverlay";
const ResumePreviewModal = lazy(
  () => import("./components/ResumePreviewModal").then((module) => ({
    default: module.ResumePreviewModal
  }))
);
const QuestionReviewModal = lazy(
  () => import("./components/QuestionReviewModal").then((module) => ({
    default: module.QuestionReviewModal
  }))
);
const SESSION_STORAGE_KEY = "RESUME_BATTLE_SESSION";
const SESSION_VERSION = 1;
function parseStoredSession(raw) {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed.version !== SESSION_VERSION) return null;
    if (!Array.isArray(parsed.teams) || parsed.teams.length === 0) return null;
    if (parsed.stage !== "playing" && parsed.stage !== "results") return null;
    return parsed;
  } catch {
    return null;
  }
}
function App() {
  const [stage, setStage] = useState("setup");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [settings, setSettings] = useState({
    timerSeconds: 20,
    totalQuestions: 15,
    soundEnabled: true
  });
  const [teams, setTeams] = useState([]);
  const [teamQuestionsMap, setTeamQuestionsMap] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentTeamTurnIndex, setCurrentTeamTurnIndex] = useState(0);
  const [answerRecords, setAnswerRecords] = useState([]);
  const [bankState, setBankState] = useState(loadEffectiveQuestionBank);
  const questionBank = bankState.questions;
  const [lastAnswerResult, setLastAnswerResult] = useState(void 0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewTeamId, setPreviewTeamId] = useState("");
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [showTurnTransition, setShowTurnTransition] = useState(false);
  useEffect(() => {
    soundFx.enabled = soundEnabled;
  }, [soundEnabled]);
  const handleToggleSound = () => {
    setSoundEnabled((prev) => !prev);
  };
  const [hasSavedSession, setHasSavedSession] = useState(false);
  useEffect(() => {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return;
    if (parseStoredSession(raw)) {
      setHasSavedSession(true);
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }, []);
  useEffect(() => {
    if (stage === "playing" || stage === "results") {
      try {
        const payload = {
          version: SESSION_VERSION,
          stage,
          settings,
          teams,
          teamQuestionsMap,
          currentQuestionIndex,
          currentTeamTurnIndex,
          answerRecords,
          lastAnswerResult: lastAnswerResult || null,
          timestamp: Date.now()
        };
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
      } catch {
      }
    }
  }, [
    stage,
    settings,
    teams,
    teamQuestionsMap,
    currentQuestionIndex,
    currentTeamTurnIndex,
    answerRecords,
    lastAnswerResult
  ]);
  const handleRestoreSession = () => {
    const parsed = parseStoredSession(localStorage.getItem(SESSION_STORAGE_KEY));
    if (!parsed) {
      handleClearSession();
      return;
    }
    setSettings(parsed.settings);
    setTeams(parsed.teams);
    setTeamQuestionsMap(parsed.teamQuestionsMap);
    setCurrentQuestionIndex(parsed.currentQuestionIndex);
    setCurrentTeamTurnIndex(parsed.currentTeamTurnIndex);
    setAnswerRecords(parsed.answerRecords || []);
    let restoredLastAnswer = void 0;
    if (parsed.stage === "playing") {
      const storedLastAnswer = parsed.lastAnswerResult;
      if (
        storedLastAnswer &&
        typeof storedLastAnswer.isCorrect === "boolean" &&
        typeof storedLastAnswer.selectedOption === "number"
      ) {
        restoredLastAnswer = storedLastAnswer;
      } else {
        const records = parsed.answerRecords || [];
        const lastRecord = records[records.length - 1];
        const pendingTeam = parsed.teams?.[parsed.currentTeamTurnIndex];
        const pendingQuestion = pendingTeam
          ? parsed.teamQuestionsMap?.[pendingTeam.id]?.[parsed.currentQuestionIndex]
          : void 0;
        if (
          lastRecord &&
          pendingTeam &&
          pendingQuestion &&
          lastRecord.teamId === pendingTeam.id &&
          lastRecord.questionId === pendingQuestion.id
        ) {
          restoredLastAnswer = {
            isCorrect: lastRecord.isCorrect,
            selectedOption: lastRecord.selectedOption,
            timeSpentSeconds: lastRecord.timeSpentSeconds
          };
        }
      }
    }
    setLastAnswerResult(restoredLastAnswer);
    setShowTurnTransition(parsed.stage === "playing" && !restoredLastAnswer);
    setStage(parsed.stage);
    setHasSavedSession(false);
  };
  const handleClearSession = () => {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
    }
    setHasSavedSession(false);
  };
  const handleImportQuestions = (questions) => {
    saveCustomQuestionBank(questions);
    setBankState({ questions, source: "custom" });
  };
  const handleResetQuestions = () => {
    clearCustomQuestionBank();
    setBankState({ questions: RESUME_QUESTIONS, source: "bundled" });
  };
  const handleStartGame = (teamNames, newSettings) => {
    handleClearSession();
    setSettings(newSettings);
    setSoundEnabled(newSettings.soundEnabled);
    const initialTeams = teamNames.map((name, index) => ({
      id: `team-${index + 1}`,
      name,
      color: index === 0 ? "#004741" : index === 1 ? "#006159" : index === 2 ? "#007b71" : index === 3 ? "#0a9187" : "#1aa89d",
      avatar: name.charAt(0).toUpperCase(),
      score: 0,
      streak: 0,
      maxStreak: 0,
      correctAnswersCount: 0,
      totalAnswersCount: 0,
      totalResponseTimeSeconds: 0,
      unlockedResumeItems: []
    }));
    const shuffledPool = shuffleArray(questionBank.map((q) => shuffleQuestionOptions(q)));
    const questionsPerTeam = newSettings.totalQuestions;
    const qMap = {};
    initialTeams.forEach((team, idx) => {
      const startIdx = idx * questionsPerTeam;
      let assigned = shuffledPool.slice(startIdx, startIdx + questionsPerTeam);
      if (assigned.length < questionsPerTeam) {
        const missing = questionsPerTeam - assigned.length;
        const availableFallback = shuffledPool.filter((q) => !assigned.some((a) => a.id === q.id));
        assigned = [...assigned, ...availableFallback.slice(0, missing)];
      }
      qMap[team.id] = assigned;
    });
    setTeams(initialTeams);
    setTeamQuestionsMap(qMap);
    setCurrentQuestionIndex(0);
    setCurrentTeamTurnIndex(0);
    setAnswerRecords([]);
    setLastAnswerResult(void 0);
    setStage("playing");
    setShowTurnTransition(true);
  };
  const currentTeam = teams[currentTeamTurnIndex];
  const currentTeamQuestions = currentTeam ? teamQuestionsMap[currentTeam.id] || [] : [];
  const currentQuestion = currentTeamQuestions[currentQuestionIndex] || questionBank[0];
  const handleAnswerSubmit = (selectedOption, timeSpentSeconds) => {
    if (!currentQuestion || !currentTeam) return;
    const isCorrect = selectedOption === currentQuestion.correctAnswer;
    if (isCorrect) {
      soundFx.playCorrect();
    } else {
      soundFx.playIncorrect();
    }
    let unlockedItem = null;
    if (isCorrect) {
      unlockedItem = {
        id: `impact-${currentQuestion.id}-${Date.now()}`,
        category: currentQuestion.resumeImpact.category,
        title: currentQuestion.resumeImpact.unlockedTitle,
        description: currentQuestion.resumeImpact.unlockedDescription,
        isUnlocked: true,
        tierBonus: currentQuestion.resumeImpact.points
      };
    }
    setTeams(
      (prevTeams) => prevTeams.map((t, idx) => {
        if (idx !== currentTeamTurnIndex) return t;
        const newStreak = nextStreak(t.streak, isCorrect);
        const newScore = isCorrect ? t.score + pointsForCorrectAnswer(currentQuestion, newStreak) : t.score;
        const newUnlockedItems = unlockedItem ? [...t.unlockedResumeItems, unlockedItem] : t.unlockedResumeItems;
        return {
          ...t,
          score: newScore,
          streak: newStreak,
          maxStreak: Math.max(t.maxStreak, newStreak),
          correctAnswersCount: t.correctAnswersCount + (isCorrect ? 1 : 0),
          totalAnswersCount: t.totalAnswersCount + 1,
          totalResponseTimeSeconds: t.totalResponseTimeSeconds + timeSpentSeconds,
          unlockedResumeItems: newUnlockedItems
        };
      })
    );
    const record = {
      questionId: currentQuestion.id,
      teamId: currentTeam.id,
      selectedOption,
      isCorrect,
      timeSpentSeconds,
      timestamp: Date.now()
    };
    setAnswerRecords((prev) => [...prev, record]);
    setLastAnswerResult({
      isCorrect,
      selectedOption,
      timeSpentSeconds,
      unlockedImpact: isCorrect ? currentQuestion.resumeImpact : void 0
    });
  };
  const handleNextQuestion = () => {
    setLastAnswerResult(void 0);
    const nextTeamTurn = (currentTeamTurnIndex + 1) % teams.length;
    setCurrentTeamTurnIndex(nextTeamTurn);
    if (nextTeamTurn === 0) {
      const nextQIndex = currentQuestionIndex + 1;
      if (nextQIndex >= settings.totalQuestions) {
        setStage("results");
        return;
      } else {
        setCurrentQuestionIndex(nextQIndex);
      }
    }
    setShowTurnTransition(true);
  };
  const handleOpenResumePreview = (teamId) => {
    setPreviewTeamId(teamId);
    setIsPreviewOpen(true);
  };
  const handleRestart = () => {
    handleClearSession();
    setStage("setup");
  };
  const allAssignedQuestions = Object.values(teamQuestionsMap).flat();
  return <div className="flex min-h-dvh flex-col bg-paper font-sans text-ink selection:bg-brand-200 selection:text-brand-900">
      <div className="flex min-h-0 w-full flex-1 flex-col">
        {stage === "playing" && <ScoreBoard
    teams={teams}
    activeTeamId={currentTeam?.id || ""}
    currentQuestionIndex={currentQuestionIndex}
    totalQuestions={settings.totalQuestions}
    onOpenResumePreview={handleOpenResumePreview}
    soundEnabled={soundEnabled}
    onToggleSound={handleToggleSound}
    onRestart={handleRestart}
  />}

        <main className="flex min-h-0 w-full flex-1 flex-col">
          {stage === "setup" && <GameSetup
    onStartGame={handleStartGame}
    defaultSound={soundEnabled}
    onToggleSound={handleToggleSound}
    hasSavedSession={hasSavedSession}
    onRestoreSession={handleRestoreSession}
    onClearSession={handleClearSession}
    questionBank={questionBank}
    questionBankSource={bankState.source}
    onImportQuestions={handleImportQuestions}
    onResetQuestions={handleResetQuestions}
  />}

          {stage === "playing" && currentQuestion && currentTeam && <QuestionCard
    question={currentQuestion}
    currentTeam={currentTeam}
    roundNumber={currentQuestionIndex + 1}
    totalRounds={settings.totalQuestions}
    timerDuration={settings.timerSeconds}
    timerArmed={!showTurnTransition && !isPreviewOpen && !isReviewOpen}
    onAnswerSubmit={handleAnswerSubmit}
    onNextQuestion={handleNextQuestion}
    isRoundComplete={!!lastAnswerResult}
    lastAnswerResult={lastAnswerResult}
  />}

          {stage === "results" && <TierRankingResults
    teams={teams}
    answerRecords={answerRecords}
    allQuestions={allAssignedQuestions}
    onRestart={handleRestart}
    onReviewQuestions={() => setIsReviewOpen(true)}
    onOpenResumePreview={handleOpenResumePreview}
  />}
        </main>
      </div>

      {
    /* Virtual Resume Modal */
  }
      {isPreviewOpen && <Suspense fallback={null}>
          <ResumePreviewModal
    isOpen={isPreviewOpen}
    onClose={() => setIsPreviewOpen(false)}
    teams={teams}
    initialTeamId={previewTeamId}
  />
        </Suspense>}

      {
    /* Question & Career Review Modal */
  }
      {isReviewOpen && <Suspense fallback={null}>
          <QuestionReviewModal
    isOpen={isReviewOpen}
    onClose={() => setIsReviewOpen(false)}
    questions={allAssignedQuestions}
  />
        </Suspense>}

      {
    /* Cinematic Turn Transition Overlay */
  }
      {stage === "playing" && currentTeam && <TurnTransitionOverlay
    activeTeam={currentTeam}
    roundNumber={currentQuestionIndex + 1}
    totalRounds={settings.totalQuestions}
    teamTurnIndex={currentTeamTurnIndex}
    totalTeams={teams.length}
    isVisible={showTurnTransition}
    onDismiss={() => setShowTurnTransition(false)}
  />}
    </div>;
}
export {
  App as default
};
