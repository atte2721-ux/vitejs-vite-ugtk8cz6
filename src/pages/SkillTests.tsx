import { useState, useRef, useEffect, useCallback } from "react";
import { getTestResults, addTestResult, type TestResult } from "../lib/store";
import { TEST_CATEGORIES, getTestByCategory, type Question } from "../lib/tests";
import { Button, Badge, ProgressBar, EmptyState } from "../components/ui";
import { useToast } from "../context/ToastContext";
import "./Interactive.css";

type Phase = "category" | "quiz" | "results";
type AnswerLog = { questionId: string; selected: number; correct: boolean };

const QUESTION_TIME = 30; // seconds per question

export function SkillTestsPage() {
  const { notify } = useToast();
  const [phase, setPhase] = useState<Phase>("category");
  const [categoryId, setCategoryId] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answers, setAnswers] = useState<AnswerLog[]>([]);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [startTime, setStartTime] = useState(0);
  const [history, setHistory] = useState<TestResult[]>(() => getTestResults());
  const [badges, setBadges] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("cl-badges") || "[]"); } catch { return []; }
  });

  // Refs to avoid stale closures
  const timeLeftRef = useRef(QUESTION_TIME);
  const phaseRef = useRef<Phase>("category");
  const currentRef = useRef(0);
  const selectedRef = useRef<number | null>(null);
  const showExpRef = useRef(false);
  const questionsRef = useRef<Question[]>([]);
  const answersRef = useRef<AnswerLog[]>([]);

  useEffect(() => { timeLeftRef.current = timeLeft; }, [timeLeft]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { currentRef.current = current; }, [current]);
  useEffect(() => { selectedRef.current = selected; }, [selected]);
  useEffect(() => { showExpRef.current = showExplanation; }, [showExplanation]);
  useEffect(() => { questionsRef.current = questions; }, [questions]);
  useEffect(() => { answersRef.current = answers; }, [answers]);

  const recordAnswer = useCallback((qIdx: number, sel: number) => {
    const q = questionsRef.current[qIdx];
    const correct = sel === q.correct;
    const log: AnswerLog = { questionId: q.id, selected: sel, correct };
    setAnswers(prev => [...prev, log]);
    setShowExplanation(true);
    if (correct) notify("Correct!", "success"); else notify("Not quite — see the explanation", "info");
  }, [notify]);

  // Timer
  useEffect(() => {
    if (phase !== "quiz") return;
    const interval = setInterval(() => {
      if (phaseRef.current !== "quiz") return;
      if (showExpRef.current) return; // pause when showing explanation
      if (timeLeftRef.current <= 1) {
        // Time up — record as incorrect (no selection)
        const q = questionsRef.current[currentRef.current];
        if (q) {
          const log: AnswerLog = { questionId: q.id, selected: -1, correct: false };
          setAnswers(prev => [...prev, log]);
          setShowExplanation(true);
          notify("Time's up!", "info");
        }
        return;
      }
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, notify]);

  const startQuiz = (catId: string) => {
    const cat = getTestByCategory(catId);
    if (!cat || cat.questions.length === 0) { notify("No questions available", "error"); return; }
    setCategoryId(catId);
    setQuestions(cat.questions);
    setCurrent(0);
    setSelected(null);
    setShowExplanation(false);
    setAnswers([]);
    setTimeLeft(QUESTION_TIME);
    setStartTime(Date.now());
    setPhase("quiz");
  };

  const selectOption = (idx: number) => {
    if (showExplanation) return;
    setSelected(idx);
    recordAnswer(current, idx);
  };

  const nextQuestion = () => {
    if (current + 1 >= questions.length) {
      // Finish
      const totalTime = Math.round((Date.now() - startTime) / 1000);
      const allAnswers = answersRef.current;
      const correctCount = allAnswers.filter(a => a.correct).length;
      const score = Math.round((correctCount / questions.length) * 100);
      const result = addTestResult({ category: TEST_CATEGORIES.find(c => c.id === categoryId)?.name || categoryId, score, total_questions: questions.length, time_taken_seconds: totalTime, answers: allAnswers });
      setHistory(prev => [result, ...prev]);
      // Badge for 80%+
      if (score >= 80) {
        const badgeName = TEST_CATEGORIES.find(c => c.id === categoryId)?.name || categoryId;
        if (!badges.includes(badgeName)) {
          const newBadges = [...badges, badgeName];
          setBadges(newBadges);
          localStorage.setItem("cl-badges", JSON.stringify(newBadges));
          notify(`🎉 You earned the "${badgeName}" badge!`, "success");
        }
      }
      setPhase("results");
      return;
    }
    setCurrent(prev => prev + 1);
    setSelected(null);
    setShowExplanation(false);
    setTimeLeft(QUESTION_TIME);
  };

  const restart = () => { setPhase("category"); setCategoryId(""); setQuestions([]); setCurrent(0); setSelected(null); setShowExplanation(false); setAnswers([]); };

  const reviewTest = (r: TestResult) => {
    const cat = TEST_CATEGORIES.find(c => c.name === r.category);
    if (!cat) { notify("Category no longer available", "info"); return; }
    setCategoryId(cat.id);
    setQuestions(cat.questions);
    setAnswers(r.answers);
    setCurrent(r.answers.length);
    setPhase("results");
  };

  if (phase === "category") {
    return (
      <div className="iv-page">
        <div className="page-head">
          <h1>Skill Tests</h1>
          <p>Test your knowledge across categories and earn badges for high scores.</p>
        </div>
        {badges.length > 0 && (
          <div className="iv-badges">
            <h3>Your Badges</h3>
            <div className="iv-badge-row">
              {badges.map(b => <Badge key={b} variant="accent">🏅 {b}</Badge>)}
            </div>
          </div>
        )}
        <div className="iv-cat-grid">
          {TEST_CATEGORIES.map(c => (
            <button key={c.id} className="iv-cat-card" onClick={() => startQuiz(c.id)}>
              <span className="iv-cat-icon">{c.icon}</span>
              <span className="iv-cat-label">{c.name}</span>
              <span className="iv-cat-desc">{c.description}</span>
              <span className="iv-cat-count">{c.questions.length} questions</span>
            </button>
          ))}
        </div>

        <div className="iv-history">
          <h3>Past Tests</h3>
          {history.length === 0 ? (
            <EmptyState icon="🎯" title="No tests yet" message="Complete a test to see your scores and earned badges here." />
          ) : (
            <ul className="iv-history-list">
              {history.map(h => {
                const pct = Math.round((h.score / 100) * 100);
                return (
                  <li key={h.id} className="iv-history-item">
                    <div className="iv-history-info">
                      <Badge variant="primary">{h.category}</Badge>
                      <span>Score: {pct}% · {h.answers.filter(a => a.correct).length}/{h.total_questions} correct · {Math.floor(h.time_taken_seconds / 60)}m {h.time_taken_seconds % 60}s</span>
                    </div>
                    <span className="iv-history-date">{new Date(h.created_at).toLocaleDateString()}</span>
                    <Button size="sm" variant="ghost" onClick={() => reviewTest(h)}>Review</Button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    );
  }

  if (phase === "quiz") {
    const q = questions[current];
    return (
      <div className="iv-session">
        <div className="iv-session-head">
          <Badge variant="primary">{TEST_CATEGORIES.find(c => c.id === categoryId)?.name}</Badge>
          <span className="iv-progress-text">Question {current + 1} of {questions.length}</span>
          <Badge variant={timeLeft <= 5 ? "error" : timeLeft <= 10 ? "warning" : "success"}>⏱ {timeLeft}s</Badge>
        </div>
        <ProgressBar value={current} max={questions.length} />

        <div className="iv-question-box">
          <span className="iv-q-label">Question</span>
          <h2 className="iv-q-text">{q.q}</h2>
        </div>

        <div className="iv-options">
          {q.options.map((opt, i) => {
            const isSelected = selected === i;
            const isCorrect = i === q.correct;
            let cls = "iv-option";
            if (showExplanation) {
              if (isCorrect) cls += " correct";
              else if (isSelected) cls += " incorrect";
            } else if (isSelected) {
              cls += " selected";
            }
            return (
              <button key={i} className={cls} onClick={() => selectOption(i)} disabled={showExplanation}>
                <span className="iv-option-letter">{String.fromCharCode(65 + i)}</span>
                <span className="iv-option-text">{opt}</span>
                {showExplanation && isCorrect && <span className="iv-option-mark">✓</span>}
                {showExplanation && isSelected && !isCorrect && <span className="iv-option-mark">✕</span>}
              </button>
            );
          })}
        </div>

        {showExplanation && (
          <div className="iv-feedback-box">
            <div className="iv-feedback-head">
              <h3>Explanation</h3>
              <Badge variant={selected === q.correct ? "success" : "error"}>{selected === q.correct ? "Correct!" : "Incorrect"}</Badge>
            </div>
            <p className="iv-feedback-text">{q.explanation}</p>
            <Button onClick={nextQuestion}>{current + 1 >= questions.length ? "See Results →" : "Next Question →"}</Button>
          </div>
        )}
      </div>
    );
  }

  // Results
  const correctCount = answers.filter(a => a.correct).length;
  const pct = Math.round((correctCount / questions.length) * 100);
  const cat = TEST_CATEGORIES.find(c => c.id === categoryId);
  return (
    <div className="iv-results">
      <div className="page-head">
        <h1>Test Results</h1>
        <p>{cat?.name} · {questions.length} questions</p>
      </div>
      <div className="iv-score-banner">
        <div className="iv-score-circle" style={{ background: `conic-gradient(${pct >= 80 ? "var(--success)" : pct >= 50 ? "var(--warning)" : "var(--error)"} ${pct * 3.6}deg, var(--surface-2) 0)` }}>
          <span>{pct}%</span>
        </div>
        <div className="iv-score-info">
          <h2>{pct >= 80 ? "Outstanding!" : pct >= 60 ? "Well done!" : pct >= 40 ? "Good attempt!" : "Keep learning!"}</h2>
          <p>You answered {correctCount} out of {questions.length} questions correctly.{pct >= 80 ? " You earned a badge for this category!" : ""}</p>
          <Button onClick={restart}>Take Another Test</Button>
        </div>
      </div>

      <div className="iv-review-list">
        <h3>Review Answers</h3>
        {questions.map((q, i) => {
          const a = answers[i];
          return (
            <div key={q.id} className="iv-review-card">
              <div className="iv-review-head">
                <span className="iv-review-num">Q{i + 1}</span>
                <Badge variant={a?.correct ? "success" : "error"}>{a?.correct ? "Correct" : "Incorrect"}</Badge>
              </div>
              <p className="iv-review-q">{q.q}</p>
              <div className="iv-review-ans">
                <span className="iv-review-label">Your Answer</span>
                <p>{a && a.selected >= 0 ? q.options[a.selected] : "(no answer — time expired)"}</p>
              </div>
              <div className="iv-review-ans">
                <span className="iv-review-label">Correct Answer</span>
                <p>{q.options[q.correct]}</p>
              </div>
              <div className="iv-review-fb">
                <span className="iv-review-label">Explanation</span>
                <p>{q.explanation}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SkillTestsPage;
