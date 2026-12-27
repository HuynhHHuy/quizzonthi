import { useState } from 'react';
import { Star } from 'lucide-react';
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

  const gradeLabel =
    result.totalScore >= 9
      ? 'Xuất sắc'
      : result.totalScore >= 8
        ? 'Giỏi'
        : result.totalScore >= 6.5
          ? 'Khá'
          : result.totalScore >= 5
            ? 'Trung bình'
            : 'Cần ôn thêm';

  const scoreAccent =
    result.totalScore >= 8
      ? 'text-[var(--ok)]'
      : result.totalScore >= 5
        ? 'text-[var(--accent)]'
        : 'text-[var(--err)]';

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
    <main className="mx-auto max-w-4xl px-4 py-5 sm:px-6 sm:py-8">
      {/* Document Score Summary */}
      <section className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[var(--ink-muted)]">
              Kết quả thi thử · {gradeLabel}
            </p>
            <h1 className="mt-1 text-lg font-semibold tracking-tight text-[var(--ink)] sm:text-xl">
              {session.examTitle}
            </h1>
            <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm tabular-nums text-[var(--ink-muted)]">
              <div>
                Thời gian:{' '}
                <strong className="font-semibold text-[var(--ink)]">
                  {formatDuration(elapsedSeconds)}
                </strong>
              </div>
              {result.mcqTotal > 0 && (
                <div>
                  Phần I:{' '}
                  <strong className="font-semibold text-[var(--ink)]">
                    {result.mcqCorrect}/{result.mcqTotal}
                  </strong>{' '}
                  ({result.mcqScore}đ)
                </div>
              )}
              {result.tfTotal > 0 && (
                <div>
                  Phần II:{' '}
                  <strong className="font-semibold text-[var(--ink)]">
                    {result.tfScore}/{result.tfMaxScore}đ
                  </strong>
                </div>
              )}
            </dl>
          </div>

          <div className="flex items-baseline gap-1.5 border-t border-[var(--line)] pt-4 tabular-nums sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
            <span className={`text-4xl font-semibold tracking-tight sm:text-5xl ${scoreAccent}`}>
              {result.totalScore.toFixed(2)}
            </span>
            <span className="text-sm text-[var(--ink-muted)]">/ {result.maxScore} điểm</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[var(--line)] pt-4 sm:flex">
          <button onClick={onRetry} className="ts-button text-sm">
            Thi đề mới
          </button>
          <button onClick={onBackToSubject} className="ts-button-secondary text-sm">
            Về môn học
          </button>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-[var(--ink)]">Chi tiết bài làm</h2>
        <div className="grid grid-cols-3 gap-1.5 sm:flex">
          {(
            [
              { id: 'all', label: 'Tất cả' },
              { id: 'wrong', label: `Câu sai (${result.wrongQuestionIds.length})` },
              { id: 'correct', label: 'Câu đúng' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              aria-pressed={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[44px] rounded-lg px-3 text-xs font-medium transition sm:min-h-[36px] ${
                filter === tab.id
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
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
          <h3 className="text-xs font-medium text-[var(--ink-muted)]">
            Phần I · Trắc nghiệm nhiều lựa chọn
          </h3>
          {filteredMcq.map((q) => {
            const chosen = session.mcqAnswers[q.id];
            const isCorrect = chosen === q.answer;
            const isBookmarked = bookmarkIds.includes(q.id);
            const originalIdx = session.mcqQuestions.findIndex((item) => item.id === q.id);

            return (
              <article
                key={q.id}
                className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm font-medium leading-relaxed text-[var(--ink)] sm:text-base">
                    <span
                      className={`mr-2 font-semibold ${
                        isCorrect ? 'text-[var(--ok)]' : 'text-[var(--err)]'
                      }`}
                    >
                      Câu {originalIdx + 1}.
                    </span>
                    {q.prompt}
                  </div>
                  <button
                    onClick={() => onToggleBookmark(q.id)}
                    aria-pressed={isBookmarked}
                    aria-label={isBookmarked ? 'Bỏ lưu câu hỏi' : 'Lưu câu hỏi'}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition active:scale-90 ${
                      isBookmarked
                        ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                        : 'text-[var(--ink-muted)] hover:bg-[var(--sheet-subtle)]'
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
                      'border-[var(--line)] bg-[var(--paper)] text-[var(--ink-muted)]';
                    if (isAns) {
                      cls = 'border-[var(--ok)] bg-[var(--ok-soft)] font-medium text-[var(--ink)]';
                    } else if (isPicked && !isAns) {
                      cls = 'border-[var(--err)] bg-[var(--err-soft)] font-medium text-[var(--ink)]';
                    }
                    return (
                      <div key={opt.label} className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${cls}`}>
                        <span className="font-semibold">{opt.label}.</span>
                        <span>{opt.text}</span>
                      </div>
                    );
                  })}
                </div>

                <div
                  className={`mt-3 rounded-lg border p-3 text-xs leading-relaxed sm:text-sm ${
                    isCorrect
                      ? 'border-[var(--ok-line)] bg-[var(--ok-soft)] text-[var(--ink)]'
                      : 'border-[var(--err-line)] bg-[var(--err-soft)] text-[var(--ink)]'
                  }`}
                >
                  <span className="font-semibold">
                    {isCorrect
                      ? 'Chọn đúng.'
                      : chosen
                        ? `Bạn chọn ${chosen} — Đáp án đúng là ${q.answer}.`
                        : `Chưa trả lời — Đáp án đúng là ${q.answer}.`}
                  </span>{' '}
                  <span className="text-[var(--ink-muted)]">{q.explanation}</span>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Review True/False */}
      {filteredTf.length > 0 && (
        <section className="mt-6 space-y-3.5">
          <h3 className="text-xs font-medium text-[var(--ink-muted)]">
            Phần II · Trắc nghiệm Đúng – Sai
          </h3>
          {filteredTf.map((q) => {
            const ansMap = session.tfAnswers[q.id] || {};
            const info = result.tfBreakdown[q.id];
            const isBookmarked = bookmarkIds.includes(q.id);
            const originalIdx = session.tfQuestions.findIndex((item) => item.id === q.id);

            return (
              <article
                key={q.id}
                className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm font-semibold text-[var(--ink)]">
                    <span className="mr-2 text-[var(--accent)]">Câu {originalIdx + 1}.</span>
                    <span className="font-normal text-[var(--ink-muted)] tabular-nums">
                      Đúng {info?.correctStatements ?? 0}/{q.statements.length} ý (+
                      {info?.points.toFixed(2) ?? '0.00'}đ)
                    </span>
                  </div>
                  <button
                    onClick={() => onToggleBookmark(q.id)}
                    aria-pressed={isBookmarked}
                    aria-label={isBookmarked ? 'Bỏ lưu câu hỏi' : 'Lưu câu hỏi'}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition active:scale-90 ${
                      isBookmarked
                        ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                        : 'text-[var(--ink-muted)] hover:bg-[var(--sheet-subtle)]'
                    }`}
                  >
                    <Star className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {q.passage.length > 0 && (
                  <div className="mt-3 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3.5 text-sm leading-relaxed text-[var(--ink-muted)]">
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
                        className={`rounded-lg border p-3 text-sm ${
                          correct
                            ? 'border-[var(--ok-line)] bg-[var(--ok-soft)]'
                            : 'border-[var(--err-line)] bg-[var(--err-soft)]'
                        }`}
                      >
                        <p className="leading-relaxed text-[var(--ink)]">
                          <strong className="font-semibold">{st.label})</strong> {st.text}
                        </p>
                        <div className="mt-1.5 text-xs font-medium text-[var(--ink)]">
                          Bạn chọn:{' '}
                          {typeof chosen === 'boolean' ? (chosen ? 'Đúng' : 'Sai') : 'Bỏ trống'} ·
                          Đáp án: {st.answer ? 'Đúng' : 'Sai'}
                        </div>
                        {st.explanation && (
                          <p className="mt-1 text-xs text-[var(--ink-muted)]">{st.explanation}</p>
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
