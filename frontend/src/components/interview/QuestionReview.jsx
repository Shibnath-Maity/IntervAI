
import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function QuestionReview({
  evaluation,
  index,
}) {
  const [expanded, setExpanded] = useState(false);

  const score = evaluation.score ?? 0;

  const scoreColor =
    score >= 7
      ? "text-emerald-400"
      : score >= 4
        ? "text-amber-400"
        : "text-rose-400";

  const barColor =
    score >= 7
      ? "bg-emerald-400"
      : score >= 4
        ? "bg-amber-400"
        : "bg-rose-400";

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">

      {/* Question header */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-white/5"
      >
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-indigo-400">
            Question {index + 1}
          </p>

          <h3 className="mt-2 text-sm font-medium leading-relaxed text-white">
            {evaluation.question}
          </h3>

          <p className="mt-2 text-xs text-slate-500">
            {evaluation.topic}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className={`text-lg font-semibold ${scoreColor}`}>
            {score}/10
          </span>

          {expanded ? (
            <ChevronUp size={18} className="text-slate-400" />
          ) : (
            <ChevronDown size={18} className="text-slate-400" />
          )}
        </div>
      </button>

      {/* Score progress bar */}
      <div className="mx-5 mb-4 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${barColor}`}
          style={{ width: `${score * 10}%` }}
        />
      </div>

      {/* Detailed answer review */}
      {expanded && (
        <div className="space-y-5 border-t border-white/10 p-5">

          {/* Candidate answer */}
          <div>
            <h4 className="mb-2 text-sm font-semibold text-slate-300">
              Your Answer
            </h4>

            <p className="whitespace-pre-wrap break-words rounded-lg bg-white/5 p-4 text-sm leading-relaxed text-slate-300">
              {evaluation.candidateAnswer?.trim() ||
                "No answer provided."}
            </p>
          </div>

          {/* Expected answer */}
          <div>
            <h4 className="mb-2 text-sm font-semibold text-emerald-400">
              Expected Answer
            </h4>

            <p className="whitespace-pre-wrap break-words rounded-lg border border-emerald-500/10 bg-emerald-500/5 p-4 text-sm leading-relaxed text-slate-300">
              {evaluation.expectedAnswer}
            </p>
          </div>

          {/* AI feedback */}
          <div>
            <h4 className="mb-2 text-sm font-semibold text-indigo-400">
              AI Feedback
            </h4>

            <p className="break-words rounded-lg border border-indigo-500/10 bg-indigo-500/5 p-4 text-sm leading-relaxed text-slate-300">
              {evaluation.feedback}
            </p>
          </div>

          {/* Strengths */}
          {evaluation.strengths?.length > 0 && (
            <div>
              <h4 className="mb-3 text-sm font-semibold text-emerald-400">
                What You Did Well
              </h4>

              <ul className="space-y-2">
                {evaluation.strengths.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-slate-300"
                  >
                    <CheckCircle2
                      size={16}
                      className="mt-0.5 shrink-0 text-emerald-400"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Improvements */}
          {evaluation.improvements?.length > 0 && (
            <div>
              <h4 className="mb-3 text-sm font-semibold text-amber-400">
                How to Improve
              </h4>

              <ul className="space-y-2">
                {evaluation.improvements.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-slate-300"
                  >
                    <AlertCircle
                      size={16}
                      className="mt-0.5 shrink-0 text-amber-400"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
