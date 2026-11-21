import { useEffect, useId, useState } from 'react';
import type { AvailabilityResult } from '@/lib/types';
import {
  explainAvailability,
  MAX_EXPLANATION_INPUT_LENGTH,
  type ExplanationResult,
  type ReasonCode,
} from '@/lib/explainAvailability';
import { CheckCircle2, Sparkles, XCircle } from 'lucide-react';

export interface ExplainContext {
  roomLabel: string;
  startTime: string;
  endTime: string;
  reasonCode: ReasonCode;
}

interface Props {
  result: AvailabilityResult | null;
  explain?: ExplainContext | null;
}

export function ResultBanner({ result, explain }: Props) {
  const [question, setQuestion] = useState('');
  const [showQuestion, setShowQuestion] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState<ExplanationResult | null>(null);
  const [explanationKey, setExplanationKey] = useState(0);
  const questionId = useId();

  // A new availability check invalidates any previous explanation.
  useEffect(() => {
    setExplanation(null);
    setQuestion('');
    setShowQuestion(false);
    setSimulateFailure(false);
    setExplanationKey((k) => k + 1);
  }, [result]);

  if (!result) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
        Select a room and a time interval, then press <span className="font-medium text-slate-700">Check Availability</span>.
      </div>
    );
  }

  async function handleExplain() {
    if (!explain || !result) return;
    setLoading(true);
    try {
      const r = await explainAvailability(
        {
          roomLabel: explain.roomLabel,
          startTime: explain.startTime,
          endTime: explain.endTime,
          isAvailable: result.decision === 'available',
          reasonCode: explain.reasonCode,
          userQuestion: question.trim() || undefined,
        },
        { simulateFailure },
      );
      setExplanation(r);
    } finally {
      setLoading(false);
    }
  }

  const statusBlock =
    result.decision === 'available' ? (
      <div className="animate-in rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <div className="flex items-center gap-2 text-emerald-800">
          <CheckCircle2 size={20} />
          <span className="font-semibold">Available</span>
        </div>
        <p className="mt-1 text-sm text-emerald-700">
          The room is free for the selected interval. No booking has been created.
        </p>
      </div>
    ) : (
      <div className="animate-in rounded-xl border border-red-200 bg-red-50 p-4">
        <div className="flex items-center gap-2 text-red-800">
          <XCircle size={20} />
          <span className="font-semibold">Unavailable</span>
        </div>
        <ul className="mt-2 space-y-1 text-sm text-red-700">
          {result.reasons.map((r, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-0.5 shrink-0">•</span>
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <div className="space-y-3">
      {statusBlock}

      {explain && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExplain}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Sparkles size={15} />
              {loading ? 'Explaining…' : 'Explain availability'}
            </button>

            <label className="flex items-center gap-1.5 text-xs text-slate-500">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 accent-slate-600"
              />
              Test mode: simulate API failure
            </label>
          </div>

          {showQuestion ? (
            <div className="mt-3">
              <label htmlFor={questionId} className="mb-1 block text-xs font-medium text-slate-600">
                Optional question (max {MAX_EXPLANATION_INPUT_LENGTH} chars)
              </label>
              <input
                id={questionId}
                type="text"
                value={question}
                maxLength={MAX_EXPLANATION_INPUT_LENGTH}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. Is a projector free then?"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="mt-1 flex justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setShowQuestion(false);
                    setQuestion('');
                  }}
                  className="text-xs text-slate-400 transition hover:text-slate-600"
                >
                  Remove question
                </button>
                <span className="text-xs text-slate-400">
                  {question.length}/{MAX_EXPLANATION_INPUT_LENGTH}
                </span>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowQuestion(true)}
              className="mt-2 text-xs font-medium text-blue-600 transition hover:text-blue-700"
            >
              + Add optional question
            </button>
          )}

          {explanation && (
            <div key={explanationKey} className="animate-in mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-slate-700">{explanation.explanation}</p>
                <span
                  className="shrink-0 rounded-full border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500"
                  title="Generated by a mock adapter for demonstration — not a real AI service"
                >
                  AI-generated explanation (Mock)
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                The confirmed booking status above is authoritative.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
