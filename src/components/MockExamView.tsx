import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  LayoutGrid,
  Send,
  X,
} from 'lucide-react';
import type { ActiveMockSession } from '../types/exam';
import { formatDuration } from '../lib/scoring';
import { DataTable } from './DataTable';

interface MockExamViewProps {
  session: ActiveMockSession;
  onUpdateSession: (updated: ActiveMockSession) => void;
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
  // Active index across unified list [mcq..., tf...] for mobile step-by-step view
  const [mobileIndex, setMobileIndex] = useState(0);

  // Countdown timer synced to parent/localStorage
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (session.remainingSeconds <= 1) {
        window.clearInterval(timer);
        onSubmit({ ...session, remainingSeconds: 0 });
      } else {
        onUpdateSession({
          ...session,
          remainingSeconds: session.remainingSeconds - 1,
        });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session, onUpdateSession, onSubmit]);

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
    onUpdateSession({ ...session, flaggedIds });
  };

  const selectMcq = (questionId: string, label: string) => {
    onUpdateSession({
      ...session,
      mcqAnswers: { ...session.mcqAnswers, [questionId]: label },
    });
  };

  const selectTf = (questionId: string, stmtLabel: string, value: boolean) => {
    onUpdateSession({
      ...session,
      tfAnswers: {
        ...session.tfAnswers,
        [questionId]: {
          ...(session.tfAnswers[questionId] || {}),
          [stmtLabel]: value,
        },
      },
    });
  };

  const jumpToIndex = (unifiedIdx: number, domId: string) => {
    setMobileIndex(unifiedIdx);
    setShowMobilePalette(false);
    // On desktop, smooth scroll to the question card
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
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 sm:text-base">
            <span className="mr-2 inline-block rounded-lg bg-blue-100 px-2 py-0.5 text-xs font-extrabold text-blue-800 dark:bg-blue-900/60 dark:text-blue-200">
              Câu {idx + 1}
            </span>
            <span className="font-semibold">{q.prompt}</span>
          </div>
          <button
            onClick={() => toggleFlag(q.id)}
            aria-label="Gắn cờ xem lại"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition active:scale-90 ${
              flagged
                ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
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
                onClick={() => selectMcq(q.id, opt.label)}
                className={`flex min-h-[52px] items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition active:scale-[0.99] ${
                  isPicked
                    ? 'border-blue-600 bg-blue-50 text-blue-950 ring-2 ring-blue-500/20 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-100'
                    : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                    isPicked
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300'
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
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
              Phần II — Câu {idx + 1}
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white">{q.prompt}</span>
          </div>
          <button
            onClick={() => toggleFlag(q.id)}
            aria-label="Gắn cờ xem lại"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition active:scale-90 ${
              flagged
                ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
            }`}
          >
            <Flag className={`h-4 w-4 ${flagged ? 'fill-current' : ''}`} />
          </button>
        </div>

        {q.passage.length > 0 && (
          <div className="mt-3 rounded-xl border-l-4 border-indigo-500 bg-slate-50 p-3.5 text-xs italic leading-relaxed text-slate-700 dark:bg-slate-800/70 dark:text-slate-300 sm:text-sm">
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
                className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-700/80"
              >
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  <span className="mr-1.5 font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                    {st.label})
                  </span>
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
                        onClick={() => selectTf(q.id, st.label, btn.val)}
                        className={`h-11 rounded-xl border px-4 text-xs font-bold transition active:scale-95 sm:h-9 sm:min-w-[78px] ${
                          isPicked
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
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
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          Đã làm: <strong className="text-slate-900 dark:text-white">{answeredTotal}</strong>/
          {totalItems}
        </span>
        <span>
          Gắn cờ: <strong className="text-amber-600">{session.flaggedIds.length}</strong>
        </span>
      </div>

      {session.mcqQuestions.length > 0 && (
        <div>
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Phần I — Trắc nghiệm
          </div>
          <div className="grid grid-cols-6 gap-1.5 lg:grid-cols-5">
            {session.mcqQuestions.map((q, idx) => {
              const done = Boolean(session.mcqAnswers[q.id]);
              const flagged = session.flaggedIds.includes(q.id);
              const isCurrent = safeMobileIndex === idx;
              return (
                <button
                  key={q.id}
                  onClick={() => jumpToIndex(idx, `mock-mcq-${idx}`)}
                  className={`relative flex h-10 items-center justify-center rounded-xl border text-xs font-bold transition active:scale-95 lg:h-9 lg:rounded-lg ${
                    done
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  } ${isCurrent ? 'ring-2 ring-amber-400 lg:ring-0' : ''}`}
                >
                  {idx + 1}
                  {flagged && (
                    <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white dark:ring-slate-900" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {session.tfQuestions.length > 0 && (
        <div>
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Phần II — Đúng / Sai
          </div>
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
                  className={`relative flex h-10 items-center justify-center rounded-xl border text-xs font-bold transition active:scale-95 lg:h-9 lg:rounded-lg ${
                    full
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : count > 0
                        ? 'border-indigo-400 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200'
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  } ${isCurrent ? 'ring-2 ring-amber-400 lg:ring-0' : ''}`}
                >
                  C{idx + 1}
                  {flagged && (
                    <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white dark:ring-slate-900" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
        <button
          onClick={() => {
            setShowMobilePalette(false);
            setShowConfirm(true);
          }}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-bold text-white shadow-sm transition active:scale-[0.98] hover:bg-blue-800"
        >
          <Send className="h-4 w-4" />
          Nộp bài thi
        </button>
        <button
          onClick={onExit}
          className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition active:scale-[0.98] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          Tạm thoát (tự lưu tiến độ)
        </button>
      </div>
    </div>
  );

  const isMobileOnMcq = safeMobileIndex < session.mcqQuestions.length;

  return (
    <div className="min-h-screen pb-24 lg:pb-16">
      {/* Sticky Exam Status Bar + Progress Bar */}
      <div className="sticky top-14 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 sm:top-16">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-extrabold tabular-nums sm:px-3 sm:text-sm ${
                isLowTime
                  ? 'animate-pulse bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                  : 'bg-blue-50 text-blue-800 dark:bg-blue-950/70 dark:text-blue-200'
              }`}
            >
              <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {formatDuration(session.remainingSeconds)}
            </div>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {answeredTotal}/{totalItems} câu
            </span>
          </div>

          <button
            onClick={() => setShowConfirm(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 text-xs font-bold text-white shadow-xs transition active:scale-95 hover:bg-blue-800 sm:h-10 sm:px-4 sm:text-sm"
          >
            <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Nộp bài
          </button>
        </div>

        {/* Visual Progress Line */}
        <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* MOBILE VIEW (< lg): Focused Single-Question Card */}
      <div className="mx-auto max-w-2xl px-3.5 pt-4 lg:hidden">
        <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
          <span>
            {isMobileOnMcq ? 'PHẦN I. TRẮC NGHIỆM' : 'PHẦN II. ĐÚNG – SAI'}
          </span>
          <span className="tabular-nums">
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

      {/* DESKTOP VIEW (lg+): Full Scrollable 2-Column Layout */}
      <div className="mx-auto hidden max-w-5xl gap-6 px-6 pt-6 lg:grid lg:grid-cols-[1fr_270px]">
        <div className="space-y-6">
          {session.mcqQuestions.length > 0 && (
            <section className="space-y-4">
              <div className="rounded-2xl bg-blue-50 px-4 py-3 text-sm font-extrabold text-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
                PHẦN I. TRẮC NGHIỆM NHIỀU LỰA CHỌN ({session.mcqQuestions.length} câu)
              </div>
              {session.mcqQuestions.map((q, idx) => renderMcqArticle(q, idx))}
            </section>
          )}

          {session.tfQuestions.length > 0 && (
            <section className="space-y-4">
              <div className="rounded-2xl bg-indigo-50 px-4 py-3 text-sm font-extrabold text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200">
                PHẦN II. TRẮC NGHIỆM ĐÚNG – SAI ({session.tfQuestions.length} câu — Thang điểm lũy
                tiến GDPT 2018)
              </div>
              {session.tfQuestions.map((q, idx) => renderTfArticle(q, idx))}
            </section>
          )}
        </div>

        <aside>
          <div className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
              Bảng câu hỏi
            </h3>
            {renderPalette()}
          </div>
        </aside>
      </div>

      {/* MOBILE Fixed Bottom Thumb Navigation Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-3.5 pt-2.5 shadow-lg backdrop-blur-md pb-safe dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
          <button
            disabled={safeMobileIndex === 0}
            onClick={() => {
              setMobileIndex((i) => Math.max(0, i - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex h-11 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-bold text-slate-700 transition active:scale-95 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <ChevronLeft className="h-4 w-4" />
            Trước
          </button>

          <button
            onClick={() => setShowMobilePalette(true)}
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-extrabold text-slate-800 transition active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <LayoutGrid className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Bảng câu ({answeredTotal}/{totalItems})
          </button>

          <button
            disabled={safeMobileIndex >= totalItems - 1}
            onClick={() => {
              setMobileIndex((i) => Math.min(totalItems - 1, i + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex h-11 items-center justify-center gap-1 rounded-xl bg-blue-700 px-3.5 text-xs font-bold text-white shadow-xs transition active:scale-95 disabled:opacity-40 hover:bg-blue-800"
          >
            Tiếp
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile Palette Bottom Sheet */}
      {showMobilePalette && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-slate-950/55 backdrop-blur-xs lg:hidden"
          onClick={() => setShowMobilePalette(false)}
        >
          <div
            className="max-h-[82vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 pb-safe dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Bảng câu hỏi
              </h3>
              <button
                onClick={() => setShowMobilePalette(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderPalette()}
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900 sm:rounded-2xl sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Xác nhận nộp bài?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Còn lại: {formatDuration(session.remainingSeconds)}
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
              Bạn đã hoàn thành{' '}
              <strong className="text-slate-900 dark:text-white">
                {answeredTotal}/{totalItems}
              </strong>{' '}
              câu hỏi.
              {answeredTotal < totalItems && (
                <span className="mt-1 block font-semibold text-amber-600 dark:text-amber-400">
                  Vẫn còn {totalItems - answeredTotal} câu chưa hoàn thành đủ đáp án!
                </span>
              )}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
              <button
                onClick={() => setShowConfirm(false)}
                className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 active:scale-95 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Kiểm tra lại
              </button>
              <button
                onClick={() => {
                  setShowConfirm(false);
                  onSubmit(session);
                }}
                className="h-11 rounded-xl bg-blue-700 px-5 text-sm font-bold text-white active:scale-95 hover:bg-blue-800"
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
