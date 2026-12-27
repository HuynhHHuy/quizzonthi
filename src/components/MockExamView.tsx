import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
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
  const isLowTime = session.remainingSeconds <= 300;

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

  const scrollToQuestion = (domId: string) => {
    setShowMobilePalette(false);
    document.getElementById(domId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
          <div className="grid grid-cols-5 gap-1.5">
            {session.mcqQuestions.map((q, idx) => {
              const done = Boolean(session.mcqAnswers[q.id]);
              const flagged = session.flaggedIds.includes(q.id);
              return (
                <button
                  key={q.id}
                  onClick={() => scrollToQuestion(`mock-mcq-${idx}`)}
                  className={`relative flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition ${
                    done
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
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
              const ans = session.tfAnswers[q.id] || {};
              const count = Object.keys(ans).length;
              const full = count === q.statements.length;
              const flagged = session.flaggedIds.includes(q.id);
              return (
                <button
                  key={q.id}
                  onClick={() => scrollToQuestion(`mock-tf-${idx}`)}
                  className={`relative flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition ${
                    full
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : count > 0
                        ? 'border-indigo-400 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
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
          onClick={() => setShowConfirm(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800"
        >
          <Send className="h-4 w-4" />
          Nộp bài thi
        </button>
        <button
          onClick={onExit}
          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          Tạm thoát (tự lưu tiến độ)
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pb-16">
      {/* Sticky Exam Status Bar */}
      <div className="sticky top-16 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-extrabold tabular-nums ${
                isLowTime
                  ? 'animate-pulse bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                  : 'bg-blue-50 text-blue-800 dark:bg-blue-950/70 dark:text-blue-200'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatDuration(session.remainingSeconds)}
            </div>
            <div className="hidden text-xs font-semibold text-slate-600 dark:text-slate-300 sm:block">
              <CheckSquare className="mr-1 inline h-4 w-4 text-emerald-500" />
              Hoàn thành {answeredTotal}/{totalItems} câu
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowMobilePalette(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 lg:hidden"
            >
              <LayoutGrid className="h-4 w-4" />
              {answeredTotal}/{totalItems}
            </button>
            <button
              onClick={() => setShowConfirm(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-800 sm:text-sm"
            >
              <Send className="h-4 w-4" />
              Nộp bài
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-column Exam Body */}
      <div className="mx-auto grid max-w-6xl gap-6 px-4 pt-6 sm:px-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-6">
          {/* PART I */}
          {session.mcqQuestions.length > 0 && (
            <section className="space-y-4">
              <div className="rounded-2xl bg-blue-50 px-4 py-3 text-sm font-extrabold text-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
                PHẦN I. TRẮC NGHIỆM NHIỀU LỰA CHỌN ({session.mcqQuestions.length} câu)
              </div>

              {session.mcqQuestions.map((q, idx) => {
                const chosen = session.mcqAnswers[q.id];
                const flagged = session.flaggedIds.includes(q.id);

                return (
                  <article
                    id={`mock-mcq-${idx}`}
                    key={q.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-sm leading-relaxed text-slate-900 dark:text-slate-100 sm:text-base">
                        <span className="mr-2 inline-block rounded-lg bg-blue-100 px-2 py-0.5 text-xs font-extrabold text-blue-800 dark:bg-blue-900/60 dark:text-blue-200">
                          Câu {idx + 1}
                        </span>
                        <span className="font-semibold">{q.prompt}</span>
                      </div>
                      <button
                        onClick={() => toggleFlag(q.id)}
                        title="Gắn cờ xem lại"
                        className={`shrink-0 rounded-lg p-1.5 transition ${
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

                    <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      {q.options.map((opt) => {
                        const isPicked = chosen === opt.label;
                        return (
                          <button
                            key={opt.label}
                            onClick={() => selectMcq(q.id, opt.label)}
                            className={`flex items-start gap-2.5 rounded-xl border p-3 text-left text-sm transition ${
                              isPicked
                                ? 'border-blue-600 bg-blue-50 text-blue-950 ring-2 ring-blue-500/20 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-100'
                                : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200'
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
              })}
            </section>
          )}

          {/* PART II */}
          {session.tfQuestions.length > 0 && (
            <section className="space-y-4">
              <div className="rounded-2xl bg-indigo-50 px-4 py-3 text-sm font-extrabold text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200">
                PHẦN II. TRẮC NGHIỆM ĐÚNG – SAI ({session.tfQuestions.length} câu — Thang điểm lũy
                tiến GDPT 2018)
              </div>

              {session.tfQuestions.map((q, idx) => {
                const ansMap = session.tfAnswers[q.id] || {};
                const flagged = session.flaggedIds.includes(q.id);

                return (
                  <article
                    id={`mock-tf-${idx}`}
                    key={q.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
                          Câu {idx + 1}
                        </span>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {q.prompt}
                        </span>
                      </div>
                      <button
                        onClick={() => toggleFlag(q.id)}
                        title="Gắn cờ xem lại"
                        className={`shrink-0 rounded-lg p-1.5 transition ${
                          flagged
                            ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Flag className={`h-4 w-4 ${flagged ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    {q.passage.length > 0 && (
                      <div className="mt-3 rounded-xl border-l-4 border-indigo-500 bg-slate-50 p-4 text-sm italic leading-relaxed text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
                        {q.passage.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 space-y-2.5">
                      {q.statements.map((st) => {
                        const chosen = ansMap[st.label];
                        return (
                          <div
                            key={st.label}
                            className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-3.5 dark:border-slate-700/80 sm:flex-row sm:items-center"
                          >
                            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                              <span className="mr-1.5 font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                                {st.label})
                              </span>
                              {st.text}
                            </p>
                            <div className="flex shrink-0 items-center gap-2">
                              {[
                                { label: 'Đúng', val: true },
                                { label: 'Sai', val: false },
                              ].map((btn) => {
                                const isPicked = chosen === btn.val;
                                return (
                                  <button
                                    key={btn.label}
                                    onClick={() => selectTf(q.id, st.label, btn.val)}
                                    className={`min-w-[68px] rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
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
              })}
            </section>
          )}
        </div>

        {/* Desktop Sidebar Palette */}
        <aside className="hidden lg:block">
          <div className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
              Bảng câu hỏi
            </h3>
            {renderPalette()}
          </div>
        </aside>
      </div>

      {/* Mobile Palette Drawer */}
      {showMobilePalette && (
        <div className="fixed inset-0 z-40 flex items-end bg-slate-950/50 backdrop-blur-xs lg:hidden">
          <div className="max-h-[80vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Bảng câu hỏi</h3>
              <button
                onClick={() => setShowMobilePalette(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Xác nhận nộp bài?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Thời gian còn lại: {formatDuration(session.remainingSeconds)}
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

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                onClick={() => setShowConfirm(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Kiểm tra lại
              </button>
              <button
                onClick={() => {
                  setShowConfirm(false);
                  onSubmit(session);
                }}
                className="rounded-xl bg-blue-700 px-5 py-2 text-sm font-bold text-white hover:bg-blue-800"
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
