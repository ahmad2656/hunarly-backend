import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import clsx from "clsx";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiCheck,
  FiClock,
  FiHelpCircle,
  FiRefreshCw,
  FiX,
} from "react-icons/fi";
import Loader from "../components/common/Loader";
import NotFoundState from "../components/common/NotFoundState";
import MatchRing from "../components/jobs/MatchRing";
import { getJobById } from "../services/jobService";
import { startChallenge, submitChallenge } from "../services/challengeService";
import { applyToJob } from "../services/applicationService";
import { getErrorMessage } from "../services/api";

const UNANSWERED = -1;
const LETTERS = ["A", "B", "C", "D"];

const formatTime = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

const resultMessage = (score) => {
  if (score >= 80)
    return "Excellent. This score will make your application stand out.";
  if (score >= 60) return "Good work. Employers will see a solid score.";
  return "Every application is still read, and your profile match counts for most of your score.";
};

const Challenge = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [phase, setPhase] = useState("loading");
  const [blockedMessage, setBlockedMessage] = useState("");
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [current, setCurrent] = useState(0);
  const [deadline, setDeadline] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [applying, setApplying] = useState(false);

  const answersRef = useRef([]);
  const submittedRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    let active = true;
    getJobById(id)
      .then((res) => {
        if (!active) return;
        const loaded = res.data.data.job;
        if (!loaded.hasChallenge) {
          navigate(`/jobs/${id}`, { replace: true });
          return;
        }
        setJob(loaded);
        setPhase("intro");
      })
      .catch(() => active && setPhase("missing"));
    return () => {
      active = false;
    };
  }, [id, navigate]);

  const handleStart = async () => {
    setStarting(true);
    try {
      const res = await startChallenge(id);
      const data = res.data.data;
      setQuestions(data.questions);
      setAnswers(Array(data.questions.length).fill(UNANSWERED));
      setCurrent(0);
      setDeadline(Date.now() + data.remainingSeconds * 1000);
      setSecondsLeft(data.remainingSeconds);
      setPhase("quiz");
    } catch (err) {
      if (err.response?.status === 409) {
        setBlockedMessage(getErrorMessage(err));
        setPhase("blocked");
      } else {
        toast.error(getErrorMessage(err));
      }
    } finally {
      setStarting(false);
    }
  };

  const submit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);

    try {
      const res = await submitChallenge(id, answersRef.current);
           setResult({ ...res.data.data, answers: [...answersRef.current], timedOut: false });
      setPhase("result");
    } catch (err) {
      const message = getErrorMessage(err);
      if (err.response?.status === 400 && /time is up/i.test(message)) {
        setResult({
          score: 0,
          correct: 0,
          total: answersRef.current.length,
          timedOut: true,
        });
        setPhase("result");
      } else {
        submittedRef.current = false;
        toast.error(message);
      }
    } finally {
      setSubmitting(false);
    }
  }, [id]);

  // Count down from the server's remaining time, so a refresh never resets it.
  useEffect(() => {
    if (phase !== "quiz" || !deadline) return undefined;
    const tick = () =>
      setSecondsLeft(Math.max(Math.ceil((deadline - Date.now()) / 1000), 0));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [phase, deadline]);

  useEffect(() => {
    if (phase === "quiz" && deadline && secondsLeft === 0) submit();
  }, [phase, deadline, secondsLeft, submit]);

  const choose = (optionIndex) => {
    setAnswers((prev) =>
      prev.map((value, i) => (i === current ? optionIndex : value)),
    );
  };

  const handleApply = async () => {
    setApplying(true);
    try {
      await applyToJob(id);
      toast.success(
        <div className="toast-content">
          <strong>Application sent</strong>
          <span>Your challenge score went with it.</span>
        </div>,
      );
      navigate("/applications");
    } catch (err) {
      toast.error(getErrorMessage(err));
      setApplying(false);
    }
  };

  if (phase === "loading") return <Loader label="Loading challenge" />;

  if (phase === "missing") {
    return (
      <NotFoundState
        title="This challenge is not available"
        text="The job may have closed or been removed."
        actionLabel="Browse jobs"
        actionTo="/jobs"
      />
    );
  }

  const company = job?.company?.name;

  if (phase === "intro") {
    return (
      <section className="challenge">
        <Link to={`/jobs/${id}`} className="job-detail__back">
          <FiArrowLeft aria-hidden="true" /> Back to job
        </Link>

        <div className="panel challenge-intro">
          <span className="challenge__eyebrow">
            {job.title} · {company}
          </span>
          <h1 className="challenge__title">Skill challenge</h1>
          <p className="panel__text">
            Answer 5 questions to apply. Employers see your score next to your
            profile match.
          </p>

          <ul className="challenge-rules">
            <li>
              <FiHelpCircle aria-hidden="true" /> 5 multiple-choice questions
            </li>
            <li>
              <FiClock aria-hidden="true" /> 5 minutes in total
            </li>
            <li>
              <FiRefreshCw aria-hidden="true" /> The timer keeps running if you
              refresh or leave
            </li>
            <li>
              <FiAlertTriangle aria-hidden="true" /> One attempt only
            </li>
          </ul>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleStart}
            disabled={starting}
          >
            {starting ? "Starting…" : "Start challenge"}
          </button>
        </div>
      </section>
    );
  }

  if (phase === "blocked") {
    const alreadyApplied = /applied/i.test(blockedMessage);
    return (
      <section className="challenge">
        <div className="panel challenge-result">
          <h1 className="challenge__title">
            {alreadyApplied
              ? "You have already applied"
              : "Challenge already taken"}
          </h1>
          <p className="panel__text">
            {alreadyApplied
              ? "Track this application and its status on your applications page."
              : "Your score is saved. You can send your application now."}
          </p>
          <div className="challenge__actions">
            {alreadyApplied ? (
              <Link to="/applications" className="btn btn-primary">
                Go to applications
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleApply}
                disabled={applying}
              >
                {applying ? "Applying…" : "Apply now"}
              </button>
            )}
            <Link to={`/jobs/${id}`} className="btn btn-ghost">
              Back to job
            </Link>
          </div>
        </div>
      </section>
    );
  }

   if (phase === "result") {
    return (
      <section className="challenge">
        <div className="panel challenge-result">
          <MatchRing value={result.score} size="lg" label={`Challenge score ${result.score}%`} />
          <h1 className="challenge__title">
            {result.timedOut ? "Time is up" : `${result.correct} of ${result.total} correct`}
          </h1>
          <p className="panel__text">
            {result.timedOut
              ? "The challenge closed after 5 minutes, so it was saved with a score of 0. You can still apply."
              : resultMessage(result.score)}
          </p>

          {result.review && (
            <ol className="challenge-review" aria-label="Your answers">
              {questions.map((q, i) => {
                const isCorrect = result.review[i];
                const picked = result.answers[i];
                return (
                  <li
                    key={i}
                    className={clsx("challenge-review__item", isCorrect ? "is-correct" : "is-wrong")}
                  >
                    <span className="challenge-review__icon" aria-hidden="true">
                      {isCorrect ? <FiCheck /> : <FiX />}
                    </span>
                    <span className="challenge-review__body">
                      <span className="challenge-review__question">
                        {i + 1}. {q.question}
                      </span>
                      <span className="challenge-review__answer">
                        {picked === UNANSWERED ? "Skipped" : `Your answer: ${q.options[picked]}`}
                      </span>
                    </span>
                    <span className="sr-only">{isCorrect ? "Correct" : "Incorrect"}</span>
                  </li>
                );
              })}
            </ol>
          )}

          <div className="challenge__actions">
            <button type="button" className="btn btn-primary" onClick={handleApply} disabled={applying}>
              {applying ? "Applying…" : "Apply now"}
            </button>
            <Link to={`/jobs/${id}`} className="btn btn-ghost">Back to job</Link>
          </div>
        </div>
      </section>
    );
  }

  const question = questions[current];
  const isLast = current === questions.length - 1;
  const unanswered = answers.filter((value) => value === UNANSWERED).length;

  return (
    <section className="challenge">
      <div className="quiz-head">
        <span className="challenge__eyebrow">
          {job.title} · {company}
        </span>
        <span
          className={clsx("quiz-timer", secondsLeft <= 60 && "quiz-timer--low")}
          role="timer"
          aria-label={`${Math.ceil(secondsLeft / 60)} minutes left`}
        >
          <FiClock aria-hidden="true" /> {formatTime(secondsLeft)}
        </span>
      </div>

      <ol className="quiz-progress" aria-label="Questions">
        {questions.map((_, i) => (
          <li
            key={i}
            className={clsx(
              answers[i] !== UNANSWERED && "is-answered",
              i === current && "is-current",
            )}
          >
            <span className="sr-only">
              Question {i + 1}
              {answers[i] !== UNANSWERED ? ", answered" : ""}
            </span>
          </li>
        ))}
      </ol>

      <fieldset className="quiz-question">
        <legend>
          <span className="quiz-question__count">
            Question {current + 1} of {questions.length}
          </span>
          <span className="quiz-question__text">{question.question}</span>
        </legend>

        <div className="quiz-options">
          {question.options.map((option, i) => (
            <label
              key={i}
              className={clsx(
                "quiz-option",
                answers[current] === i && "is-selected",
              )}
            >
              <input
                type="radio"
                name={`question-${current}`}
                className="sr-only"
                checked={answers[current] === i}
                onChange={() => choose(i)}
              />
              <span className="quiz-option__letter" aria-hidden="true">
                {LETTERS[i]}
              </span>
              <span>{option}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="quiz-nav">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setCurrent((n) => n - 1)}
          disabled={current === 0}
        >
          Back
        </button>

        {isLast ? (
          <div className="quiz-nav__submit">
            {unanswered > 0 && (
              <span className="quiz-nav__hint">{unanswered} unanswered</span>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onClick={submit}
              disabled={submitting}
            >
              {submitting ? "Submitting…" : "Submit answers"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setCurrent((n) => n + 1)}
          >
            Next question
          </button>
        )}
      </div>
    </section>
  );
};


export default Challenge;
