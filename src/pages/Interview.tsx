import { useState, useRef, useEffect, useCallback } from "react";
import { getInterviewResults, addInterviewResult, type InterviewResult } from "../lib/store";
import { INTERVIEW_QUESTIONS, evaluateInterviewAnswer } from "../lib/ai";
import { Button, Textarea, Badge, ProgressBar, EmptyState } from "../components/ui";
import { useToast } from "../context/ToastContext";
import "./Interactive.css";

const CATEGORIES = [
  { id: "HR", label: "HR", icon: "🤝", desc: "General HR and fit questions" },
  { id: "Technical", label: "Technical", icon: "💻", desc: "Technical knowledge and problem-solving" },
  { id: "Behavioral", label: "Behavioral", icon: "🧠", desc: "Past behavior and situational questions" },
];

type Phase = "category" | "session" | "results";
type Response = { questionId: string; question: string; answer: string; feedback: string; score: number; tips: string[] };

const QUESTION_TIME = 90; // seconds per question

export function InterviewPage() {
  const { notify } = useToast();
  const [phase, setPhase] = useState<Phase>("category");
  const [category, setCategory] = useState<string>("");
  const [questions, setQuestions] = useState<string[]>([]);
  const [current, setCurrent] = useState(0);
  const [answer, setAnswer] = useState("");
  const [responses, setResponses] = useState<Response[]>([]);
  const [feedback, setFeedback] = useState<{ feedback: string; score: number; tips: string[] } | null>(null);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [history, setHistory] = useState<InterviewResult[]>(() => getInterviewResults());
  const [startTime, setStartTime] = useState(0);

  // Refs to avoid stale closures in timer
  const timeLeftRef = useRef(QUESTION_TIME);
  const phaseRef = useRef<Phase>("category");
  const currentRef = useRef(0);
  const answerRef = useRef("");
  const questionsRef = useRef<string[]>([]);
  const responsesRef = useRef<Response[]>([]);
  const categoryRef = useRef("");

  useEffect(() => { timeLeftRef.current = timeLeft; }, [timeLeft]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { currentRef.current = current; }, [current]);
  useEffect(() => { answerRef.current = answer; }, [answer]);
  useEffect(() => { questionsRef.current = questions; }, [questions]);
  useEffect(() => { responsesRef.current = responses; }, [responses]);
  useEffect(() => { categoryRef.current = category; }, [category]);

  const submitAnswer = useCallback(() => {
    const ans = answerRef.current.trim();
    if (!ans) { notify("Please write an answer before submitting", "error"); return; }
    const q = questionsRef.current[currentRef.current];
    const result = evaluateInterviewAnswer(q, ans);
    const resp: Response = { questionId: `q-${currentRef.current}`, question: q, answer: ans, feedback: result.feedback, score: result.score, tips: result.tips };
    setResponses(prev => [...prev, resp]);
    setFeedback(result);
  }, [notify]);

  // Timer effect
  useEffect(() => {
    if (phase !== "session") return;
    const interval = setInterval(() => {
      if (phaseRef.current !== "session") return;
      if (timeLeftRef.current <= 1) {
        // Time up — auto-submit if answer exists, else move on
        if (answerRef.current.trim()) submitAnswer();
        else {
          const q = questionsRef.current[currentRef.current];
          const resp: Response = { questionId: `q-${currentRef.current}`, question: q, answer: "", feedback: "No answer provided (time expired).", score: 0, tips: ["Manage your time to answer within the limit."] };
          setResponses(prev => [...prev, resp]);
          setFeedback({ feedback: resp.feedback, score: 0, tips: resp.tips });
        }
        return;
      }
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, submitAnswer]);

  const startSession = (cat: string) => {
    const qs = INTERVIEW_QUESTIONS[cat] || [];
    if (qs.length === 0) { notify("No questions available for this category", "error"); return; }
    setCategory(cat);
    setQuestions(qs);
    setCurrent(0);
    setAnswer("");
    setResponses([]);
    setFeedback(null);
    setTimeLeft(QUESTION_TIME);
    setStartTime(Date.now());
    setPhase("session");
  };

  const nextQuestion = () => {
    if (current + 1 >= questions.length) {
      // Finish
      const totalTime = Math.round((Date.now() - startTime) / 1000);
      const allResponses = responsesRef.current;
      const avgScore = allResponses.length ? Math.round(allResponses.reduce((s, r) => s + r.score, 0) / allResponses.length) : 0;
      const result = addInterviewResult({ category, score: avgScore, total_questions: questions.length, time_taken_seconds: totalTime, responses: allResponses.map(r => ({ questionId: r.questionId, question: r.question, answer: r.answer, feedback: r.feedback, score: r.score })) });
      setHistory(prev => [result, ...prev]);
      setPhase("results");
      notify("Interview session complete!", "success");
      return;
    }
    setCurrent(prev => prev + 1);
    setAnswer("");
    setFeedback(null);
    setTimeLeft(QUESTION_TIME);
  };

  const restart = () => { setPhase("category"); setCategory(""); setQuestions([]); setCurrent(0); setAnswer(""); setResponses([]); setFeedback(null); };

  const reviewSession = (r: InterviewResult) => {
    setCategory(r.category);
    setQuestions(r.responses.map(x => x.question));
    setResponses(r.responses.map(x => ({ questionId: x.questionId, question: x.question, answer: x.answer, feedback: x.feedback, score: x.score, tips: [] })));
    setCurrent(r.responses.length);
    setPhase("results");
  };

  if (phase === "category") {
    return (
      <div className="iv-page">
        <div className="page-head">
          <h1>Interview Practice</h1>
          <p>Practice common interview questions and get instant AI feedback.</p>
        </div>
        <div className="iv-cat-grid">
          {CATEGORIES.map(c => (
            <button key={c.id} className="iv-cat-card" onClick={() => startSession(c.id)}>
              <span className="iv-cat-icon">{c.icon}</span>
              <span className="iv-cat-label">{c.label}</span>
              <span className="iv-cat-desc">{c.desc}</span>
              <span className="iv-cat-count">{(INTERVIEW_QUESTIONS[c.id] || []).length} questions</span>
            </button>
          ))}
        </div>

        <div className="iv-history">
          <h3>Past Sessions</h3>
          {history.length === 0 ? (
            <EmptyState icon="🎤" title="No sessions yet" message="Complete a practice session to see your history here." />
          ) : (
            <ul className="iv-history-list">
              {history.map(h => (
                <li key={h.id} className="iv-history-item">
                  <div className="iv-history-info">
                    <Badge variant="primary">{h.category}</Badge>
                    <span>Score: {h.score}/100 · {h.total_questions} questions · {Math.floor(h.time_taken_seconds / 60)}m {h.time_taken_seconds % 60}s</span>
                  </div>
                  <span className="iv-history-date">{new Date(h.created_at).toLocaleDateString()}</span>
                  <Button size="sm" variant="ghost" onClick={() => reviewSession(h)}>Review</Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  if (phase === "session") {
    const q = questions[current];
    return (
      <div className="iv-session">
        <div className="iv-session-head">
          <Badge variant="primary">{category}</Badge>
          <span className="iv-progress-text">Question {current + 1} of {questions.length}</span>
          <Badge variant={timeLeft <= 15 ? "error" : timeLeft <= 30 ? "warning" : "success"}>⏱ {timeLeft}s</Badge>
        </div>
        <ProgressBar value={current} max={questions.length} />

        <div className="iv-question-box">
          <span className="iv-q-label">Question</span>
          <h2 className="iv-q-text">{q}</h2>
        </div>

        {!feedback ? (
          <>
            <Textarea label="Your Answer" rows={8} value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Use the STAR method: Situation, Task, Action, Result…" autoFocus />
            <div className="iv-session-actions">
              <Button variant="ghost" onClick={() => { if (confirm("Skip this question?")) { const resp: Response = { questionId: `q-${current}`, question: q, answer: "", feedback: "Skipped.", score: 0, tips: [] }; setResponses(prev => [...prev, resp]); nextQuestion(); } }}>Skip</Button>
              <Button onClick={submitAnswer}>Submit Answer</Button>
            </div>
          </>
        ) : (
          <div className="iv-feedback-box">
            <div className="iv-feedback-head">
              <h3>AI Feedback</h3>
              <Badge variant={feedback.score >= 80 ? "success" : feedback.score >= 60 ? "warning" : "error"}>Score: {feedback.score}/100</Badge>
            </div>
            <p className="iv-feedback-text">{feedback.feedback}</p>
            {feedback.tips.length > 0 && (
              <div className="iv-tips">
                <h4>Tips to Improve</h4>
                <ul>{feedback.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </div>
            )}
            <Button onClick={nextQuestion}>{current + 1 >= questions.length ? "Finish Session" : "Next Question →"}</Button>
          </div>
        )}
      </div>
    );
  }

  // Results
  const avgScore = responses.length ? Math.round(responses.reduce((s, r) => s + r.score, 0) / responses.length) : 0;
  return (
    <div className="iv-results">
      <div className="page-head">
        <h1>Session Results</h1>
        <p>{category} · {responses.length} questions answered</p>
      </div>
      <div className="iv-score-banner">
        <div className="iv-score-circle" style={{ background: `conic-gradient(var(--primary) ${avgScore * 3.6}deg, var(--surface-2) 0)` }}>
          <span>{avgScore}</span>
        </div>
        <div className="iv-score-info">
          <h2>{avgScore >= 80 ? "Excellent work!" : avgScore >= 60 ? "Good effort!" : "Keep practicing!"}</h2>
          <p>{avgScore >= 80 ? "You demonstrated strong interview skills with well-structured answers." : avgScore >= 60 ? "Solid foundation with room to refine your answers using the STAR method." : "Focus on structuring answers with specific examples and quantified results."}</p>
          <Button onClick={restart}>Practice Again</Button>
        </div>
      </div>

      <div className="iv-review-list">
        <h3>Review Your Answers</h3>
        {responses.map((r, i) => (
          <div key={i} className="iv-review-card">
            <div className="iv-review-head">
              <span className="iv-review-num">Q{i + 1}</span>
              <Badge variant={r.score >= 80 ? "success" : r.score >= 60 ? "warning" : "error"}>{r.score}/100</Badge>
            </div>
            <p className="iv-review-q">{r.question}</p>
            <div className="iv-review-ans">
              <span className="iv-review-label">Your Answer</span>
              <p>{r.answer || "(no answer provided)"}</p>
            </div>
            <div className="iv-review-fb">
              <span className="iv-review-label">Feedback</span>
              <p>{r.feedback}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default InterviewPage;
