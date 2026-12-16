
import { Link } from "react-router-dom";

import {
  CheckCircle2,
  Clock,
  Target,
  Trophy,
  TrendingUp,
  AlertCircle,
  Lightbulb,
  ArrowLeft,
  RotateCcw,
  Sparkles,
} from "lucide-react";

import QuestionReview from "./QuestionReview";

// Format interview duration
function formatDuration(seconds = 0) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${minutes}m ${remaining}s`;
}

// Classify overall performance
function getPerformance(score) {
  if (score >= 85) {
    return {
      label: "Excellent Performance",
      color: "text-emerald-400",
      stroke: "#34d399",
    };
  }

  if (score >= 70) {
    return {
      label: "Good Performance",
      color: "text-indigo-400",
      stroke: "#818cf8",
    };
  }

  if (score >= 50) {
    return {
      label: "Average Performance",
      color: "text-amber-400",
      stroke: "#fbbf24",
    };
  }

  return {
    label: "Needs Improvement",
    color: "text-rose-400",
    stroke: "#fb7185",
  };
}

// Reusable feedback section
function FeedbackSection({
  title,
  items,
  icon: Icon,
  color,
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">

      <div className="mb-4 flex items-center gap-3">
        <Icon size={20} className={color} />

        <h3 className={`font-semibold ${color}`}>
          {title}
        </h3>
      </div>

      {items?.length > 0 ? (
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li
              key={index}
              className="flex items-start gap-3 text-sm leading-relaxed text-slate-300"
            >
              <span className={`mt-1 ${color}`}>
                •
              </span>

              <span className="break-words">
                {item}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">
          No feedback available.
        </p>
      )}
    </section>
  );
}

// Reusable statistics card
function StatCard({
  icon: Icon,
  label,
  value,
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">

      <Icon
        size={19}
        className="mb-3 text-indigo-400"
      />

      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-xl font-semibold text-white">
        {value}
      </p>
    </div>
  );
}

export default function InterviewReport({
  interview,
  result,
}) {
  const score = Math.min(
    100,
    Math.max(0, result.overallScore ?? result.overall ?? 0)
  );

  const total =
    result.totalQuestions ?? result.total ?? 0;

  const answered = result.answered ?? 0;

  const evaluations = result.evaluations ?? [];

  const performance = getPerformance(score);

  const radius = 52;

  const circumference = 2 * Math.PI * radius;

  const offset =
    circumference - (score / 100) * circumference;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">

      {/* Report header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <div className="flex items-center gap-2 text-sm text-emerald-400">
            <CheckCircle2 size={16} />
            Interview completed
          </div>

          <h1 className="mt-2 text-2xl font-bold text-white">
            AI Performance Report
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            {interview.title}
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-300">
          <Sparkles size={14} />
          AI Evaluated
        </span>
      </div>

      {/* Overall score */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">

        <div className="flex flex-col items-center gap-8 sm:flex-row">

          {/* Circular score indicator */}
          <div
            className="relative h-40 w-40 shrink-0"
            role="img"
            aria-label={`Overall score ${score} out of 100`}
          >
            <svg
              viewBox="0 0 120 120"
              className="h-full w-full -rotate-90"
            >
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="9"
              />

              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={performance.stroke}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">

              <span className="text-4xl font-bold text-white">
                {score}
              </span>

              <span className="text-xs text-slate-500">
                out of 100
              </span>
            </div>
          </div>

          <div className="flex-1 text-center sm:text-left">

            <Trophy
              size={26}
              className={`mx-auto mb-3 sm:mx-0 ${performance.color}`}
            />

            <h2 className={`text-2xl font-bold ${performance.color}`}>
              {performance.label}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Your answers were evaluated by AI based on
              technical accuracy, conceptual understanding,
              relevance, completeness and clarity.
            </p>

            <p className="mt-3 text-xs text-slate-500">
              AI-generated scores are approximate assessments,
              not official hiring decisions.
            </p>
          </div>
        </div>
      </section>

      {/* Interview statistics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

        <StatCard
          icon={Target}
          label="Total Questions"
          value={total}
        />

        <StatCard
          icon={CheckCircle2}
          label="Answered"
          value={`${answered}/${total}`}
        />

        <StatCard
          icon={Clock}
          label="Duration"
          value={formatDuration(result.durationSec)}
        />

        <StatCard
          icon={TrendingUp}
          label="Completion Rate"
          value={`${total ? Math.round((answered / total) * 100) : 0}%`}
        />
      </div>

      {/* Question-wise performance */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">

        <h3 className="mb-6 text-lg font-semibold text-white">
          Question-wise Performance
        </h3>

        <div className="space-y-5">

          {evaluations.map((item, index) => (
            <div key={item.questionId || index}>

              <div className="mb-2 flex items-center justify-between gap-4">

                <span className="text-sm text-slate-300">
                  Q{index + 1}. {item.topic || "Interview Question"}
                </span>

                <span className="shrink-0 text-sm font-medium text-white">
                  {item.score}/10
                </span>
              </div>

              <div
                role="progressbar"
                aria-label={`Question ${index + 1} score`}
                aria-valuemin={0}
                aria-valuemax={10}
                aria-valuenow={item.score}
                className="h-2 overflow-hidden rounded-full bg-white/10"
              >
                <div
                  className={`h-full rounded-full ${
                    item.score >= 7
                      ? "bg-emerald-400"
                      : item.score >= 4
                        ? "bg-amber-400"
                        : "bg-rose-400"
                  }`}
                  style={{ width: `${item.score * 10}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Strengths and weaknesses */}
      <div className="grid gap-4 md:grid-cols-2">

        <FeedbackSection
          title="Your Strengths"
          items={result.strengths}
          icon={TrendingUp}
          color="text-emerald-400"
        />

        <FeedbackSection
          title="Areas for Improvement"
          items={result.weaknesses}
          icon={AlertCircle}
          color="text-amber-400"
        />
      </div>

      {/* AI recommendations */}
      <FeedbackSection
        title="Personalized AI Recommendations"
        items={result.recommendations}
        icon={Lightbulb}
        color="text-indigo-400"
      />

      {/* Detailed question review */}
      <section className="space-y-4">

        <div>
          <h3 className="text-lg font-semibold text-white">
            Detailed Answer Review
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Expand each question to review your answer,
            expected answer and AI feedback.
          </p>
        </div>

        {evaluations.map((evaluation, index) => (
          <QuestionReview
            key={evaluation.questionId || index}
            evaluation={evaluation}
            index={index}
          />
        ))}
      </section>

      {/* Navigation buttons */}
      <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:justify-end">

        <Link
          to="/dashboard"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <Link
          to="/dashboard/interview"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-3 text-sm font-medium text-white transition hover:brightness-110"
        >
          <RotateCcw size={16} />
          Start Another Interview
        </Link>
      </div>
    </div>
  );
}
