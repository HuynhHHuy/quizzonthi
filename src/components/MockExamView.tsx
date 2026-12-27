import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  LayoutGrid,
  X,
} from 'lucide-react';
import type { ActiveMockSession } from '../types/exam';
import { formatDuration } from '../lib/scoring';
import { DataTable } from './DataTable';

interface MockExamViewProps {
  session: ActiveMockSession;
  onUpdateSession: (updated: ActiveMockSession, persist?: boolean) => void;
  onSubmit: (finalSession: ActiveMockSession) => void;
  onExit: () => void;
}

export function MockExamView({
  session,
  onUpdateSession,
  onSubmit,
  onExit,
}: MockExamViewProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [showMobilePalette, setShowMobilePalette] = useState(false);
  const [mobileIndex, setMobileIndex] = useState(0);

  // Keep latest session & callbacks in refs so setInterval never tears down every second
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const onUpdateRef = useRef(onUpdateSession);
  onUpdateRef.current = onUpdateSession;
  const onSubmitRef = useRef(onSubmit);
  onSubmitRef.current = onSubmit;

  useEffect(() => {
    let ticks = 0;
    const timer = window.setInterval(() => {
      const current = sessionRef.current;
      ticks++;
      if (current.remainingSeconds <= 1) {
        window.clearInterval(timer);
        onSubmitRef.current({ ...current, remainingSeconds: 0 });
      } else {
        // Persist timer to localStorage every 5 seconds instead of every 1 second
        onUpdateRef.current(
          { ...current, remainingSeconds: current.remainingSeconds - 1 },
          ticks % 5 === 0
        );
      }
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  // Close dialogs with Escape key
  useEffect(() => {
    if (!showConfirm && !showMobilePalette) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showConfirm) setShowConfirm(false);
        else if (showMobilePalette) setShowMobilePalette(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showConfirm, showMobilePalette]);

  const totalItems = session.mcqQuestions.length + session.tfQuestions.length;

  const answeredMcqCount = useMemo(
    () => session.mcqQuestions.filter((q) => Boolean(session.mcqAnswers[q.id])).length,
    [session.mcqQuestions, session.mcqAnswers]
  );

  const answeredTfCount = useMemo(
    () =>
      session.tfQuestions.filter((q) => {
        const ans = session.tfAnswers[q.id];
        return ans && q.statements.every((s) => typeof ans[s.label] === 'boolean');
      }).length,
    [session.tfQuestions, session.tfAnswers]
  );

  const answeredTotal = answeredMcqCount + answeredTfCount;
  const progressPercent = totalItems > 0 ? Math.round((answeredTotal / totalItems) * 100) : 0;
  const isLowTime = session.remainingSeconds <= 300;
  const safeMobileIndex = Math.min(mobileIndex, Math.max(0, totalItems - 1));

  const toggleFlag = (id: string) => {
    const exists = session.flaggedIds.includes(id);
    const flaggedIds = exists
      ? session.flaggedIds.filter((f) => f !== id)
      : [...session.flaggedIds, id];
    onUpdateSession({ ...session, flaggedIds }, true);
  };

  const selectMcq = (questionId: string, label: string) => {
    onUpdateSession(
      {
        ...session,
        mcqAnswers: { ...session.mcqAnswers, [questionId]: label },
      },
      true
    );
  };

  const selectTf = (questionId: string, stmtLabel: string, value: boolean) => {
    onUpdateSession(
      {
        ...session,
        tfAnswers: {
          ...session.tfAnswers,
          [questionId]: {
            ...(session.tfAnswers[questionId] || {}),
            [stmtLabel]: value,
          },
        },
      },
      true
    );
  };

  const handleExit = () => {
    onUpdateSession(sessionRef.current, true);
    onExit();
  };

  const jumpToIndex = (unifiedIdx: number, domId: string) => {
    setMobileIndex(unifiedIdx);
    setShowMobilePalette(false);
    const el = document.getElementById(domId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderMcqArticle = (q: ActiveMockSession['mcqQuestions'][number], idx: number) => {
    const chosen = session.mcqAnswers[q.id];
    const flagged = session.flaggedIds.includes(q.id);

    return (
      <article
        id={`mock-mcq-${idx}`}
        key={q.id}
        className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="max-w-[66ch] text-[15px] leading-relaxed text-[var(--ink)] sm:text-base">
            <span className="mr-2 font-semibold text-[var(--accent)]">Câu {idx + 1}.</span>
            <span className="font-medium">{q.prompt}</span>
          </div>
          <button
            onClick={() => toggleFlag(q.id)}
            aria-pressed={flagged}
            aria-label="Đánh dấu xem lại"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition active:scale-90 ${
              flagged
                ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                : 'text-[var(--ink-muted)] hover:bg-[var(--sheet-subtle)]'
            }`}
          >
            <Flag className={`h-4 w-4 ${flagged ? 'fill-current' : ''}`} />
          </button>
        </div>

        {q.tables?.map((tbl, tIdx) => (
          <DataTable key={tIdx} rows={tbl} />
        ))}

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {q.options.map((opt) => {
            const isPicked = chosen === opt.label;
            return (
              <button
                key={opt.label}
                aria-pressed={isPicked}
                onClick={() => selectMcq(q.id, opt.label)}
                className={`flex min-h-[52px] items-start gap-3 rounded-lg border p-3.5 text-left text-sm transition active:scale-[0.99] ${
                  isPicked
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                    : 'border-[var(--line)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--accent)]'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${
                    isPicked
                      ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                      : 'border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink)]'
                  }`}
                >
                  {opt.label}
                </span>
                <span className="leading-snug">{opt.text}</span>
              </button>
            );
          })}
        </div>
      </article>
    );
  };

  const renderTfArticle = (q: ActiveMockSession['tfQuestions'][number], idx: number) => {
    const ansMap = session.tfAnswers[q.id] || {};
    const flagged = session.flaggedIds.includes(q.id);

    return (
      <article
        id={`mock-tf-${idx}`}
        key={q.id}
        className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="text-[15px] font-semibold text-[var(--ink)] sm:text-base">
            <span className="mr-2 text-[var(--accent)]">Phần II · Câu {idx + 1}.</span>
            {q.prompt}
          </div>
          <button
            onClick={() => toggleFlag(q.id)}
            aria-pressed={flagged}
            aria-label="Đánh dấu xem lại"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition active:scale-90 ${
              flagged
                ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                : 'text-[var(--ink-muted)] hover:bg-[var(--sheet-subtle)]'
            }`}
          >
            <Flag className={`h-4 w-4 ${flagged ? 'fill-current' : ''}`} />
          </button>
        </div>

        {q.passage.length > 0 && (
          <div className="mt-3 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3.5 text-sm leading-relaxed text-[var(--ink-muted)]">
            {q.passage.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}

        <div className="mt-4 space-y-3">
          {q.statements.map((st) => {
            const chosen = ansMap[st.label];
            return (
              <div
                key={st.label}
                className="rounded-lg border border-[var(--line)] bg-[var(--paper)]/50 p-3.5"
              >
                <p className="text-sm leading-relaxed text-[var(--ink)]">
                  <span className="mr-1.5 font-semibold text-[var(--accent)]">{st.label})</span>
                  {st.text}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
                  {[
                    { label: 'Đúng', val: true },
                    { label: 'Sai', val: false },
                  ].map((btn) => {
                    const isPicked = chosen === btn.val;
                    return (
                      <button
                        key={btn.label}
                        aria-pressed={isPicked}
                        onClick={() => selectTf(q.id, st.label, btn.val)}
                        className={`h-11 rounded-lg border px-4 text-sm font-medium transition active:scale-95 sm:h-10 sm:min-w-[84px] ${
                          isPicked
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                            : 'border-[var(--line)] bg-[var(--sheet)] text-[var(--ink)] hover:border-[var(--accent)]'
                        }`}
                      >
                        {btn.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </article>
    );
  };

  const renderPalette = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] tabular-nums">
        <span>
          Đã làm <strong className="text-[var(--ink)]">{answeredTotal}</strong> / {totalItems}
        </span>
        <span>
          Xem lại <strong className="text-[var(--warn)]">{session.flaggedIds.length}</strong>
        </span>
      </div>

      {session.mcqQuestions.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium text-[var(--ink-muted)]">Phần I · Trắc nghiệm</p>
          <div className="grid grid-cols-6 gap-1.5 lg:grid-cols-5">
            {session.mcqQuestions.map((q, idx) => {
              const done = Boolean(session.mcqAnswers[q.id]);
              const flagged = session.flaggedIds.includes(q.id);
              const isCurrent = safeMobileIndex === idx;
              return (
                <button
                  key={q.id}
                  onClick={() => jumpToIndex(idx, `mock-mcq-${idx}`)}
                  className={`relative flex h-11 items-center justify-center rounded-lg border text-xs font-semibold tabular-nums transition active:scale-95 lg:h-9 ${
                    done
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                      : 'border-[var(--line)] bg-[var(--paper)] text-[var(--ink)]'
                  } ${isCurrent ? 'ring-2 ring-[var(--warn)] lg:ring-0' : ''}`}
                >
                  {idx + 1}
                  {flagged && (
                    <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[var(--warn)] ring-2 ring-[var(--sheet)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {session.tfQuestions.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium text-[var(--ink-muted)]">Phần II · Đúng – Sai</p>
          <div className="grid grid-cols-4 gap-1.5">
            {session.tfQuestions.map((q, idx) => {
              const unifiedIdx = session.mcqQuestions.length + idx;
              const ans = session.tfAnswers[q.id] || {};
              const count = Object.keys(ans).length;
              const full = count === q.statements.length;
              const flagged = session.flaggedIds.includes(q.id);
              const isCurrent = safeMobileIndex === unifiedIdx;
              return (
                <button
                  key={q.id}
                  onClick={() => jumpToIndex(unifiedIdx, `mock-tf-${idx}`)}
                  className={`relative flex h-11 items-center justify-center rounded-lg border text-xs font-semibold transition active:scale-95 lg:h-9 ${
                    full
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                      : count > 0
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--line)] bg-[var(--paper)] text-[var(--ink)]'
                  } ${isCurrent ? 'ring-2 ring-[var(--warn)] lg:ring-0' : ''}`}
                >
                  C{idx + 1}
                  {flagged && (
                    <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[var(--warn)] ring-2 ring-[var(--sheet)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-2 border-t border-[var(--line)] pt-3">
        <button
          onClick={() => {
            setShowMobilePalette(false);
            setShowConfirm(true);
          }}
          className="ts-button w-full text-sm"
        >
          Nộp bài thi
        </button>
        <button onClick={handleExit} className="ts-button-secondary w-full text-sm">
          Tạm thoát và lưu bài
        </button>
      </div>
    </div>
  );

  const isMobileOnMcq = safeMobileIndex < session.mcqQuestions.length;

  return (
    <div className="min-h-screen pb-24 lg:pb-16">
      {/* Sticky Exam Status Bar */}
      <div className="sticky top-14 z-20 border-b border-[var(--line)] bg-[var(--paper)]/95 backdrop-blur-sm sm:top-16">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3 tabular-nums">
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold ${
                isLowTime
                  ? 'border border-[var(--err-line)] bg-[var(--err-soft)] text-[var(--err)]'
                  : 'border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink)]'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatDuration(session.remainingSeconds)}
            </div>
            <span className="text-xs font-medium text-[var(--ink-muted)] sm:text-sm">
              {answeredTotal} / {totalItems} câu
            </span>
          </div>

          <button
            onClick={() => setShowConfirm(true)}
            className="ts-button min-h-[2.5rem] px-4 py-1.5 text-sm"
          >
            Nộp bài
          </button>
        </div>

        <div className="h-0.5 w-full bg-[var(--line)]">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* MOBILE VIEW (< lg): Single-question focused sheet */}
      <div className="mx-auto max-w-2xl px-4 pt-4 lg:hidden">
        <div className="mb-2.5 flex items-center justify-between text-xs font-medium text-[var(--ink-muted)] tabular-nums">
          <span>{isMobileOnMcq ? 'Phần I · Trắc nghiệm' : 'Phần II · Đúng – Sai'}</span>
          <span>
            {safeMobileIndex + 1} / {totalItems}
          </span>
        </div>

        {isMobileOnMcq
          ? renderMcqArticle(session.mcqQuestions[safeMobileIndex], safeMobileIndex)
          : renderTfArticle(
              session.tfQuestions[safeMobileIndex - session.mcqQuestions.length],
              safeMobileIndex - session.mcqQuestions.length
            )}
      </div>

      {/* DESKTOP VIEW (lg+): 2-column document + navigator */}
      <div className="mx-auto hidden max-w-5xl gap-6 px-6 pt-6 lg:grid lg:grid-cols-[1fr_260px]">
        <div className="space-y-6">
          {session.mcqQuestions.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-[var(--ink-muted)]">
                Phần I · Trắc nghiệm nhiều lựa chọn ({session.mcqQuestions.length} câu)
              </h2>
              {session.mcqQuestions.map((q, idx) => renderMcqArticle(q, idx))}
            </section>
          )}

          {session.tfQuestions.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-[var(--ink-muted)]">
                Phần II · Trắc nghiệm Đúng – Sai ({session.tfQuestions.length} câu)
              </h2>
              {session.tfQuestions.map((q, idx) => renderTfArticle(q, idx))}
            </section>
          )}
        </div>

        <aside>
          <div className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4">
            <h3 className="mb-3 text-sm font-semibold text-[var(--ink)]">Bảng câu hỏi</h3>
            {renderPalette()}
          </div>
        </aside>
      </div>

      {/* MOBILE Fixed Bottom Thumb Navigation Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[var(--paper)]/95 px-4 pt-2.5 backdrop-blur-sm pb-safe lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
          <button
            disabled={safeMobileIndex === 0}
            onClick={() => {
              setMobileIndex((i) => Math.max(0, i - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="ts-button-secondary px-3 text-sm"
          >
            <ChevronLeft className="h-4 w-4" />
            Trước
          </button>

          <button
            onClick={() => setShowMobilePalette(true)}
            className="ts-button-secondary flex-1 text-sm tabular-nums"
          >
            <LayoutGrid className="h-4 w-4 text-[var(--ink-muted)]" />
            Bảng câu ({answeredTotal}/{totalItems})
          </button>

          <button
            disabled={safeMobileIndex >= totalItems - 1}
            onClick={() => {
              setMobileIndex((i) => Math.min(totalItems - 1, i + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="ts-button px-3 text-sm"
          >
            Tiếp
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile Palette Bottom Sheet */}
      {showMobilePalette && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-palette-title"
          className="fixed inset-0 z-40 flex items-end bg-black/45 lg:hidden"
          onClick={() => setShowMobilePalette(false)}
        >
          <div
            className="max-h-[82vh] w-full overflow-y-auto rounded-t-2xl border-t border-[var(--line)] bg-[var(--sheet)] p-5 pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--line)]" />
            <div className="mb-4 flex items-center justify-between">
              <h3 id="mobile-palette-title" className="text-base font-semibold text-[var(--ink)]">
                Bảng câu hỏi
              </h3>
              <button
                onClick={() => setShowMobilePalette(false)}
                aria-label="Đóng bảng câu hỏi"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--sheet-subtle)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderPalette()}
          </div>
        </div>
      )}

      {/* Submit Confirmation Dialog */}
      {showConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-confirm-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 sm:items-center sm:p-4"
          onClick={() => setShowConfirm(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--sheet)] p-5 shadow-xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="submit-confirm-title" className="text-base font-semibold text-[var(--ink)]">
              Xác nhận nộp bài?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
              Bạn đã làm{' '}
              <strong className="text-[var(--ink)]">
                {answeredTotal} / {totalItems}
              </strong>{' '}
              câu hỏi (còn {formatDuration(session.remainingSeconds)}).
              {answeredTotal < totalItems && (
                <span className="mt-1 block text-[var(--warn)]">
                  Còn {totalItems - answeredTotal} câu chưa chọn đủ đáp án.
                </span>
              )}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
              <button onClick={() => setShowConfirm(false)} className="ts-button-secondary text-sm">
                Kiểm tra lại
              </button>
              <button
                onClick={() => {
                  setShowConfirm(false);
                  onSubmit(session);
                }}
                className="ts-button text-sm"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
