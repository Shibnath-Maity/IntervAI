
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  FileQuestion,
  Loader2,
  Mic,
  MicOff,
} from "lucide-react";

import useSpeechRecognition from "../hooks/useSpeechRecognition";

import {
  getInterview,
  submitInterview,
} from "../services/interviewService";

import InterviewReport from "../components/interview/InterviewReport";

const MAX_ANSWER_CHARS = 4000;

// Format interview timer
function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

// Count words in candidate answer
function countWords(text) {
  return text.trim()
    ? text.trim().split(/\s+/).length
    : 0;
}

// Interview not found component
function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">

      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-slate-400 ring-1 ring-inset ring-white/10">
        <FileQuestion size={22} aria-hidden="true" />
      </span>

      <h2 className="mt-4 text-lg font-semibold text-white">
        Interview not found
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        This session has expired or doesn't exist.
        Start a new one to continue.
      </p>

      <Link
        to="/dashboard/interview"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[linear-gradient(135deg,#6366f1,#8b5cf6)] px-4 py-2 text-sm font-medium text-white transition hover:brightness-110"
      >
        Start a new interview
      </Link>

    </div>
  );
}

// Reset session state when interview ID changes
export default function InterviewSession() {
  const { id } = useParams();

  return <InterviewSessionContent key={id} id={id} />;
}

// Main interview session
function InterviewSessionContent({ id }) {

  // Interview loading states
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Interview session states
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [elapsed, setElapsed] = useState(0);

  const [phase, setPhase] = useState("active");
  const [result, setResult] = useState(null);

  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState(null);

  // Current question
  const question = interview?.questions[index];

  // Fetch interview from backend
  useEffect(() => {
    let cancelled = false;

    async function loadInterview() {
      setLoading(true);
      setLoadError(null);
      setInterview(null);

      try {
        const data = await getInterview(id);

        if (!cancelled) {
          setInterview(data);
        }

      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error.response?.data?.message ||
            "Could not load interview."
          );
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadInterview();

    return () => {
      cancelled = true;
    };

  }, [id]);

  // Append speech recognition text to answer
  const appendDictation = (text) => {
    if (!question) return;

    setAnswers((current) => ({
      ...current,

      [question.id]: `${current[question.id] ?? ""}${text}`
        .slice(0, MAX_ANSWER_CHARS),
    }));

    setConfirming(false);
  };

  // Speech recognition hook
  const speech = useSpeechRecognition(appendDictation);

  // Interview timer
  useEffect(() => {
    if (
      !interview ||
      phase !== "active" ||
      interview.status === "completed" ||
      interview.status === "abandoned"
    ) {
      return undefined;
    }

    const timer = setInterval(() => {
      setElapsed((value) => value + 1);
    }, 1000);

    return () => clearInterval(timer);

  }, [interview, phase]);

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">

        <Loader2
          size={32}
          className="animate-spin text-indigo-400"
        />

        <p className="text-sm text-slate-400">
          Loading your AI interview...
        </p>

      </div>
    );
  }

  // Loading error screen
  if (loadError) {
    return (
      <div className="py-20 text-center">

        <AlertCircle
          size={32}
          className="mx-auto mb-4 text-rose-400"
        />

        <p className="text-rose-400">
          {loadError}
        </p>

        <Link
          to="/dashboard/interview"
          className="mt-4 inline-block text-indigo-400"
        >
          Back to interviews
        </Link>

      </div>
    );
  }

  // Interview not found
  if (!interview) {
    return <NotFound />;
  }

  // Display detailed AI performance report
  if (phase === "done" && result) {
    return (
      <InterviewReport
        interview={interview}
        result={result}
      />
    );
  }

  // Prevent reopening a completed interview
  // Full report recovery will be added in Phase 14
  if (interview.status === "completed") {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">

        <h2 className="text-xl font-semibold text-white">
          Interview Already Completed
        </h2>

        <p className="mt-3 text-sm text-slate-400">
          This interview has already been evaluated.
        </p>

        <p className="mt-6 text-4xl font-bold text-indigo-400">
          {interview.overallScore ?? "—"}
          <span className="ml-1 text-lg text-slate-500">
            /100
          </span>
        </p>

        <p className="mt-4 text-xs text-slate-500">
          Detailed report recovery will be available
          through interview history.
        </p>

        <Link
          to="/dashboard/interview"
          className="mt-6 inline-flex rounded-lg bg-indigo-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-600"
        >
          Start Another Interview
        </Link>

      </div>
    );
  }

  if (interview.status === "abandoned") {
    return (
      <div className="py-20 text-center">
        <h2 className="text-lg font-semibold text-white">
          This interview is no longer active.
        </h2>

        <Link
          to="/dashboard/interview"
          className="mt-4 inline-block text-indigo-400"
        >
          Start a new interview
        </Link>
      </div>
    );
  }

  if (!question) {
    return <NotFound />;
  }

  // Interview calculations
  const total = interview.questions.length;

  const answer = answers[question.id] ?? "";

  const unanswered = interview.questions.filter(
    (item) => !(answers[item.id] ?? "").trim()
  ).length;

  const isLast = index === total - 1;

  const submitting = phase === "submitting";

  // Navigate between questions
  const goTo = (next) => {
    if (submitting || next < 0 || next >= total) {
      return;
    }

    speech.stop();

    setConfirming(false);
    setIndex(next);
  };

  // Submit answers for real AI evaluation
  const finish = async () => {
    if (submitting) return;

    speech.stop();

    setPhase("submitting");
    setError(null);
    setConfirming(false);

    try {
      const outcome = await submitInterview(
        interview.id,
        {
          answers: interview.questions.map(
            (item) => answers[item.id] ?? ""
          ),

          durationSec: elapsed,
        }
      );

      setResult(outcome);
      setPhase("done");

    } catch (submitError) {
      console.error(
        "Could not submit interview",
        submitError
      );

      setError(
        submitError.response?.data?.message ||
        submitError.message ||
        "Could not submit your answers."
      );

      setPhase("active");
    }
  };

  // Confirm submission if questions are unanswered
  const handleFinishClick = () => {
    if (submitting) return;

    if (unanswered > 0 && !confirming) {
      setConfirming(true);
      return;
    }

    finish();
  };

  // Confirm before leaving interview
  const handleExit = (event) => {
    if (submitting) {
      event.preventDefault();
      return;
    }

    const hasProgress = Object.values(answers).some(
      (text) => text.trim()
    );

    if (
      hasProgress &&
      !window.confirm(
        "Leave this interview? Your answers will be lost."
      )
    ) {
      event.preventDefault();
      return;
    }

    speech.stop();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">

      {/* Interview header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="min-w-0">

          <h2 className="truncate text-lg font-semibold text-white">
            {interview.title}
          </h2>

          <p className="text-sm text-slate-500">
            {interview.config.difficulty} ·{" "}
            {interview.config.type}
          </p>

        </div>

        <div className="flex items-center gap-3">

          {/* Interview timer */}
          <span
            role="timer"
            aria-label="Elapsed time"
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm tabular-nums text-slate-200"
          >
            <Clock
              size={15}
              aria-hidden="true"
              className="text-slate-500"
            />

            {formatTime(elapsed)}
          </span>

          {/* Exit button */}
          <Link
            to="/dashboard/interview"
            onClick={handleExit}
            aria-disabled={submitting}
            className={`rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white ${
              submitting
                ? "cursor-not-allowed opacity-40"
                : ""
            }`}
          >
            Exit
          </Link>

        </div>
      </div>

      {/* Interview progress */}
      <div>

        <div className="mb-2 flex justify-between text-xs text-slate-500">

          <span>
            Question {index + 1} of {total}
          </span>

          <span>
            {total - unanswered} answered
          </span>

        </div>

        <div
          role="progressbar"
          aria-label="Interview progress"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={index + 1}
          className="h-1.5 overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,#6366f1,#a78bfa)] transition-[width] duration-300"
            style={{
              width: `${((index + 1) / total) * 100}%`,
            }}
          />
        </div>

      </div>

      {/* Question and answer section */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur">

        {/* Question category */}
        <span className="inline-flex rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300 ring-1 ring-inset ring-indigo-400/20">
          {question.category}
        </span>

        {/* Question topic */}
        {question.topic && (
          <span className="ml-3 text-xs text-slate-500">
            {question.topic}
          </span>
        )}

        {/* Current question */}
        <h3
          id="current-question"
          className="mt-4 text-lg font-medium leading-snug text-white"
        >
          {question.text}
        </h3>

        {/* Candidate answer */}
        <div className="mt-6">

          <label
            htmlFor="answer"
            className="sr-only"
          >
            Your answer
          </label>

          <textarea
            id="answer"
            key={question.id}
            value={answer}
            onChange={(event) => {
              setAnswers((current) => ({
                ...current,

                [question.id]:
                  event.target.value.slice(
                    0,
                    MAX_ANSWER_CHARS
                  ),
              }));

              setConfirming(false);
            }}
            rows={9}
            maxLength={MAX_ANSWER_CHARS}
            disabled={submitting}
            placeholder="Type your answer here..."
            aria-describedby="current-question"
            className="w-full resize-y rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-indigo-400/50 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 disabled:opacity-60"
          />

          {/* Word count and microphone */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-4">

            <div className="flex flex-wrap gap-3">

              <p className="text-xs text-slate-500">
                {countWords(answer)} words
              </p>

              <p className="text-xs text-slate-500">
                {answer.length}/{MAX_ANSWER_CHARS} characters
              </p>

            </div>

            {speech.supported && (
              <button
                type="button"
                onClick={
                  speech.listening
                    ? speech.stop
                    : speech.start
                }
                disabled={submitting}
                aria-pressed={speech.listening}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 disabled:opacity-40 ${
                  speech.listening
                    ? "border-rose-400/40 bg-rose-500/10 text-rose-200"
                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {speech.listening ? (
                  <MicOff
                    size={14}
                    aria-hidden="true"
                  />
                ) : (
                  <Mic
                    size={14}
                    aria-hidden="true"
                  />
                )}

                {speech.listening
                  ? "Stop dictation"
                  : "Dictate answer"}
              </button>
            )}

          </div>
        </div>
      </section>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-rose-400/20 bg-rose-500/10 p-3 text-sm text-rose-200"
        >
          <AlertCircle
            size={18}
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />

          <p>{error}</p>
        </div>
      )}

      {/* Unanswered question warning */}
      {confirming && (
        <div
          role="alert"
          className="rounded-lg border border-amber-400/20 bg-amber-500/10 p-3 text-sm text-amber-100"
        >
          You have {unanswered} unanswered{" "}
          {unanswered === 1
            ? "question"
            : "questions"}.
          Finish anyway?
        </div>
      )}

      {/* AI evaluation loading message */}
      {submitting && (
        <div
          role="status"
          className="rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-5"
        >

          <div className="flex items-center gap-3">

            <Loader2
              size={22}
              className="shrink-0 animate-spin text-indigo-400"
            />

            <div>

              <h3 className="text-sm font-semibold text-indigo-300">
                AI is evaluating your answers...
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Analyzing your responses, calculating scores
                and generating personalized feedback.
                This may take a moment.
              </p>

            </div>
          </div>
        </div>
      )}

      {/* Navigation buttons */}
      <div className="flex items-center justify-between gap-3">

        {/* Previous question */}
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0 || submitting}
          className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft
            size={16}
            aria-hidden="true"
          />

          Previous
        </button>

        {isLast ? (

          /* Finish interview */
          <button
            type="button"
            onClick={handleFinishClick}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[linear-gradient(135deg,#6366f1,#8b5cf6)] px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_rgba(99,102,241,0.25)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300/60 disabled:cursor-not-allowed disabled:opacity-60"
          >

            {submitting ? (
              <>
                <Loader2
                  size={16}
                  aria-hidden="true"
                  className="animate-spin"
                />

                Evaluating...
              </>
            ) : confirming ? (
              "Yes, finish"
            ) : (
              "Finish interview"
            )}

          </button>

        ) : (

          /* Next question */
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[linear-gradient(135deg,#6366f1,#8b5cf6)] px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_rgba(99,102,241,0.25)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300/60 disabled:cursor-not-allowed disabled:opacity-60"
          >

            {answer.trim() ? "Next" : "Skip"}

            <ArrowRight
              size={16}
              aria-hidden="true"
            />

          </button>
        )}

      </div>
    </div>
  );
}
