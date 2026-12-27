import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  RotateCcw,
  Star,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { ActiveMockSession, MockScoreResult } from '../types/exam';
import { formatDuration } from '../lib/scoring';

interface ResultViewProps {
  session: ActiveMockSession;
  result: MockScoreResult;
  elapsedSeconds: number;
  bookmarkIds: string[];
  onToggleBookmark: (questionId: string) => void;
  onRetry: () => void;
  onBackToSubject: () => void;
}

type ReviewFilter = 'all' | 'wrong' | 'correct';

export function ResultView({
  session,
  result,
  elapsedSeconds,
  bookmarkIds,
  onToggleBookmark,
  onRetry,
  onBackToSubject,
}: ResultViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const gradeInfo =
    result.totalScore >= 9
      ? { label: 'Xuất sắc', bg: 'from-emerald-600 to-teal-600' }
      : result.totalScore >= 8
        ? { label: 'Giỏi', bg: 'from-blue-700 to-indigo-700' }
        : result.totalScore >= 6.5
          ? { label: 'Khá', bg: 'from-sky-600 to-blue-600' }
          : result.totalScore >= 5
            ? { label: 'Trung bình', bg: 'from-amber-500 to-orange-600' }
            : { label: 'Cần cố gắng thêm', bg: 'from-rose-600 to-red-600' };

  const filteredMcq = session.mcqQuestions.filter((q) => {
    const isCorrect = session.mcqAnswers[q.id] === q.answer;
    if (filter === 'wrong') return !isCorrect;
    if (filter === 'correct') return isCorrect;
    return true;
  });

  const filteredTf = session.tfQuestions.filter((q) => {
    const info = result.tfBreakdown[q.id];
    const isFull = info?.correctStatements === q.statements.length;
    if (filter === 'wrong') return !isFull;
    if (filter === 'correct') return isFull;
    return true;
  });

  return (
    <main className="mx-auto max-w-4xl px-3.5 py-4 sm:px-6 sm:py-8">
      {/* Mobile-First Score Hero */}
      <section
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradeInfo.bg} p-5 text-white shadow-lg sm:rounded-3xl sm:p-7`}
      >
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              {gradeInfo.label}
            </div>
            <h1 className="mt-2.5 text-lg font-extrabold sm:text-2xl">{session.examTitle}</h1>
            <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs text-white/90 sm:justify-start sm:text-sm">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {formatDuration(elapsedSeconds)}
              </span>
              {result.mcqTotal > 0 && (
                <span>
                  P.I: <strong>{result.mcqCorrect}/{result.mcqTotal}</strong> ({result.mcqScore}đ)
                </span>
              )}
              {result.tfTotal > 0 && (
                <span>
                  P.II: <strong>{result.tfScore}/{result.tfMaxScore}đ</strong>
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-col items-center justify-center rounded-2xl bg-white/15 px-8 py-4 backdrop-blur-sm sm:mt-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
              Tổng điểm
            </span>
            <span className="mt-0.5 text-4xl font-black tabular-nums sm:text-5xl">
              {result.totalScore.toFixed(2)}
            </span>
            <span className="text-xs text-white/80">/ {result.maxScore} điểm</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-white/15 pt-4 sm:flex">
          <button
            onClick={onRetry}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-white px-4 text-xs font-bold text-slate-900 shadow-xs transition active:scale-95 hover:bg-slate-100 sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            Thi đề mới
          </button>
          <button
            onClick={onBackToSubject}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-white/15 px-4 text-xs font-bold text-white transition active:scale-95 hover:bg-white/25 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Về môn học
          </button>
        </div>
      </section>

      {/* Filter Pills */}
      <section className="mt-5 flex flex-col gap-2.5 sm:mt-6 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
          Xem lại chi tiết bài làm
        </h2>
        <div className="grid grid-cols-3 gap-1.5 sm:flex">
          {(
            [
              { id: 'all', label: 'Tất cả' },
              { id: 'wrong', label: `Sai (${result.wrongQuestionIds.length})` },
              { id: 'correct', label: 'Đúng' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`h-10 rounded-xl px-3 text-xs font-bold transition sm:h-9 ${
                filter === tab.id
                  ? 'bg-blue-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Review MCQ */}
      {filteredMcq.length > 0 && (
        <section className="mt-4 space-y-3.5">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Phần I — Trắc nghiệm nhiều lựa chọn
          </h3>
          {filteredMcq.map((q) => {
            const chosen = session.mcqAnswers[q.id];
            const isCorrect = chosen === q.answer;
            const isBookmarked = bookmarkIds.includes(q.id);
            const originalIdx = session.mcqQuestions.findIndex((item) => item.id === q.id);

            return (
              <article
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="text-sm font-semibold leading-relaxed text-slate-900 dark:text-white sm:text-base">
                    <span
                      className={`mr-2 inline-block rounded-lg px-2 py-0.5 text-xs font-extrabold ${
                        isCorrect
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      Câu {originalIdx + 1}
                    </span>
                    {q.prompt}
                  </div>
                  <button
                    onClick={() => onToggleBookmark(q.id)}
                    aria-label="Đánh dấu câu cần nhớ"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition active:scale-90 ${
                      isBookmarked
                        ? 'bg-amber-100 text-amber-500 dark:bg-amber-950/60'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Star className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const isAns = opt.label === q.answer;
                    const isPicked = opt.label === chosen;
                    let cls =
                      'border-slate-200 bg-slate-50/50 text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300';
                    if (isAns) {
                      cls =
                        'border-emerald-500 bg-emerald-50 font-semibold text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100';
                    } else if (isPicked && !isAns) {
                      cls =
                        'border-rose-500 bg-rose-50 font-semibold text-rose-950 dark:bg-rose-950/50 dark:text-rose-100';
                    }
                    return (
                      <div key={opt.label} className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${cls}`}>
                        <span className="font-extrabold">{opt.label}.</span>
                        <span>{opt.text}</span>
                      </div>
                    );
                  })}
                </div>

                <div
                  className={`mt-3 flex items-start gap-2 rounded-xl p-3 text-xs leading-relaxed sm:text-sm ${
                    isCorrect
                      ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200'
                      : 'bg-rose-50 text-rose-900 dark:bg-rose-950/30 dark:text-rose-200'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  )}
                  <div>
                    <span className="font-bold">
                      {isCorrect
                        ? 'Bạn đã chọn đúng!'
                        : chosen
                          ? `Bạn chọn ${chosen} — Đáp án đúng là ${q.answer}.`
                          : `Chưa trả lời — Đáp án đúng là ${q.answer}.`}
                    </span>{' '}
                    {q.explanation}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Review True/False */}
      {filteredTf.length > 0 && (
        <section className="mt-6 space-y-3.5">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Phần II — Trắc nghiệm Đúng – Sai
          </h3>
          {filteredTf.map((q) => {
            const ansMap = session.tfAnswers[q.id] || {};
            const info = result.tfBreakdown[q.id];
            const isBookmarked = bookmarkIds.includes(q.id);
            const originalIdx = session.tfQuestions.findIndex((item) => item.id === q.id);

            return (
              <article
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
                      Câu {originalIdx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      Đúng {info?.correctStatements ?? 0}/{q.statements.length} ý (+
                      {info?.points.toFixed(2) ?? '0.00'}đ)
                    </span>
                  </div>
                  <button
                    onClick={() => onToggleBookmark(q.id)}
                    aria-label="Đánh dấu câu cần nhớ"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition active:scale-90 ${
                      isBookmarked
                        ? 'bg-amber-100 text-amber-500 dark:bg-amber-950/60'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Star className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {q.passage.length > 0 && (
                  <div className="mt-3 rounded-xl border-l-4 border-indigo-500 bg-slate-50 p-3.5 text-xs italic leading-relaxed text-slate-700 dark:bg-slate-800/70 dark:text-slate-300 sm:text-sm">
                    {q.passage.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                )}

                <div className="mt-3 space-y-2.5">
                  {q.statements.map((st) => {
                    const chosen = ansMap[st.label];
                    const correct = typeof chosen === 'boolean' && chosen === st.answer;
                    return (
                      <div
                        key={st.label}
                        className={`rounded-xl border p-3 text-sm ${
                          correct
                            ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                            : 'border-rose-200 bg-rose-50/60 dark:border-rose-900/60 dark:bg-rose-950/20'
                        }`}
                      >
                        <p className="leading-relaxed text-slate-800 dark:text-slate-200">
                          <strong className="uppercase">{st.label})</strong> {st.text}
                        </p>
                        <div className="mt-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                          Bạn chọn:{' '}
                          {typeof chosen === 'boolean' ? (chosen ? 'Đúng' : 'Sai') : 'Bỏ trống'} •
                          Đáp án: {st.answer ? 'Đúng' : 'Sai'}
                        </div>
                        {st.explanation && (
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                            {st.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
