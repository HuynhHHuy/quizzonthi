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
      ? { label: 'Xuất sắc', color: 'text-emerald-600 dark:text-emerald-400', bg: 'from-emerald-600 to-teal-600' }
      : result.totalScore >= 8
        ? { label: 'Giỏi', color: 'text-blue-600 dark:text-blue-400', bg: 'from-blue-700 to-indigo-700' }
        : result.totalScore >= 6.5
          ? { label: 'Khá', color: 'text-sky-600 dark:text-sky-400', bg: 'from-sky-600 to-blue-600' }
          : result.totalScore >= 5
            ? { label: 'Trung bình', color: 'text-amber-600 dark:text-amber-400', bg: 'from-amber-500 to-orange-600' }
            : { label: 'Cần cố gắng thêm', color: 'text-rose-600 dark:text-rose-400', bg: 'from-rose-600 to-red-600' };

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
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Score Summary Card */}
      <section
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradeInfo.bg} p-6 text-white shadow-lg sm:p-8`}
      >
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              Kết quả bài thi thử — {gradeInfo.label}
            </div>
            <h1 className="mt-3 text-xl font-extrabold sm:text-2xl">{session.examTitle}</h1>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-white/90 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                Thời gian làm: <strong>{formatDuration(elapsedSeconds)}</strong>
              </span>
              {result.mcqTotal > 0 && (
                <span>
                  Phần I: <strong>{result.mcqCorrect}/{result.mcqTotal}</strong> ({result.mcqScore}/
                  {result.mcqMaxScore}đ)
                </span>
              )}
              {result.tfTotal > 0 && (
                <span>
                  Phần II: <strong>{result.tfScore}/{result.tfMaxScore}đ</strong>
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl bg-white/15 px-7 py-5 backdrop-blur-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
              Tổng điểm
            </span>
            <span className="mt-1 text-4xl font-black tabular-nums sm:text-5xl">
              {result.totalScore.toFixed(2)}
            </span>
            <span className="text-xs text-white/80">/ {result.maxScore} điểm</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5 border-t border-white/15 pt-5">
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-900 shadow-sm transition hover:bg-slate-100 sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            Thi thử đề mới
          </button>
          <button
            onClick={onBackToSubject}
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/25 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại môn học
          </button>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
          Xem lại chi tiết bài làm
        </h2>
        <div className="flex gap-2">
          {(
            [
              { id: 'all', label: 'Tất cả' },
              { id: 'wrong', label: `Câu sai (${result.wrongQuestionIds.length})` },
              { id: 'correct', label: 'Câu đúng' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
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
        <section className="mt-4 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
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
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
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
                    title={isBookmarked ? 'Bỏ đánh dấu' : 'Đánh dấu câu cần nhớ'}
                    className={`shrink-0 rounded-lg p-1.5 transition ${
                      isBookmarked
                        ? 'bg-amber-100 text-amber-500 dark:bg-amber-950/60'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Star className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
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
                  className={`mt-3 flex items-start gap-2 rounded-xl p-3 text-xs sm:text-sm ${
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
        <section className="mt-6 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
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
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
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
                    className={`shrink-0 rounded-lg p-1.5 transition ${
                      isBookmarked
                        ? 'bg-amber-100 text-amber-500 dark:bg-amber-950/60'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Star className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {q.passage.length > 0 && (
                  <div className="mt-3 rounded-xl border-l-4 border-indigo-500 bg-slate-50 p-3.5 text-sm italic text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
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
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-slate-800 dark:text-slate-200">
                            <strong className="uppercase">{st.label})</strong> {st.text}
                          </span>
                          <span className="text-xs font-bold">
                            Bạn chọn:{' '}
                            {typeof chosen === 'boolean' ? (chosen ? 'Đúng' : 'Sai') : 'Bỏ trống'} •
                            Đáp án: {st.answer ? 'Đúng' : 'Sai'}
                          </span>
                        </div>
                        {st.explanation && (
                          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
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
