import { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronDown, History, Moon, Sun, X } from 'lucide-react';
import type { ExamAttemptSummary, Subject } from '../types/exam';
import { formatDuration } from '../lib/scoring';
import { SubjectIcon } from './SubjectIcon';

interface NavbarProps {
  theme: 'light' | 'dark';
  subjects: Subject[];
  history: ExamAttemptSummary[];
  currentSubjectId?: string;
  onToggleTheme: () => void;
  onGoHome: () => void;
  onSelectSubject: (subjectId: string) => void;
  onReviewAttempt: (attempt: ExamAttemptSummary) => void;
}

export function Navbar({
  theme,
  subjects,
  history,
  currentSubjectId,
  onToggleTheme,
  onGoHome,
  onSelectSubject,
  onReviewAttempt,
}: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<'subjects' | 'history' | null>(null);
  const [historyFilterSubject, setHistoryFilterSubject] = useState<string>('all');
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [openMenu]);

  const sortedSubjects = [...subjects].sort((a, b) => {
    const aReady = a.exams.length > 0 ? 1 : 0;
    const bReady = b.exams.length > 0 ? 1 : 0;
    if (aReady !== bReady) return bReady - aReady;
    return a.name.localeCompare(b.name, 'vi');
  });

  const filteredHistory =
    historyFilterSubject === 'all'
      ? history
      : history.filter((h) => h.subjectId === historyFilterSubject);

  const subjectsWithHistory = Array.from(
    new Map(history.map((h) => [h.subjectId, h.subjectName])).entries()
  );

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--paper)]/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6">
        <button
          onClick={() => {
            setOpenMenu(null);
            onGoHome();
          }}
          className="flex min-w-0 items-center gap-2.5 rounded-lg py-1 pr-2 text-left transition active:opacity-80"
        >
          <img
            src="/logo-thpt-caibe.jpg"
            alt="Logo Trường THPT Cái Bè"
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-full border border-[var(--line)] bg-white object-cover sm:h-10 sm:w-10"
          />
          <span className="truncate text-[15px] font-semibold tracking-tight text-[var(--ink)] sm:text-base">
            THPT Cái Bè
          </span>
        </button>

        <nav aria-label="Điều hướng chính" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Ôn (Subjects Popup) */}
          <button
            type="button"
            aria-expanded={openMenu === 'subjects'}
            aria-haspopup="dialog"
            onClick={() => setOpenMenu((m) => (m === 'subjects' ? null : 'subjects'))}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition active:scale-95 ${
              openMenu === 'subjects'
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--line)] bg-[var(--sheet)] text-[var(--ink)] hover:bg-[var(--sheet-subtle)]'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Ôn</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                openMenu === 'subjects' ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Lịch sử thi Popup */}
          <button
            type="button"
            aria-expanded={openMenu === 'history'}
            aria-haspopup="dialog"
            onClick={() => setOpenMenu((m) => (m === 'history' ? null : 'history'))}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition active:scale-95 ${
              openMenu === 'history'
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--line)] bg-[var(--sheet)] text-[var(--ink)] hover:bg-[var(--sheet-subtle)]'
            }`}
          >
            <History className="h-4 w-4" />
            <span className="hidden sm:inline">Lịch sử</span>
            {history.length > 0 && (
              <span className="rounded-md bg-[var(--sheet-subtle)] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--ink)]">
                {history.length}
              </span>
            )}
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink-muted)] transition active:scale-95 hover:bg-[var(--sheet-subtle)] hover:text-[var(--ink)]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </nav>
      </div>

      {/* Popup Panel: Danh sách môn ôn thi */}
      {openMenu === 'subjects' && (
        <div className="fixed inset-x-0 top-14 z-40 px-3 pt-2 sm:top-16 sm:px-6">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="nav-subjects-title"
            className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--sheet)] shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
              <h2 id="nav-subjects-title" className="text-sm font-semibold text-[var(--ink)]">
                Chọn môn ôn thi ({subjects.length})
              </h2>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                aria-label="Đóng danh sách môn"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--sheet-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid max-h-[65vh] grid-cols-1 gap-2 overflow-y-auto p-3 sm:grid-cols-2">
              {sortedSubjects.map((sub) => {
                const hasExams = sub.exams.length > 0;
                const isActive = sub.id === currentSubjectId;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    disabled={!hasExams}
                    onClick={() => {
                      setOpenMenu(null);
                      onSelectSubject(sub.id);
                    }}
                    className={`flex min-h-[56px] items-center justify-between gap-3 rounded-xl border p-3 text-left transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55 ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--line)] bg-[var(--paper)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          hasExams
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'bg-[var(--sheet-subtle)] text-[var(--ink-muted)]'
                        }`}
                      >
                        <SubjectIcon icon={sub.icon} className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[var(--ink)]">
                          {sub.name}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)]">
                          {hasExams ? `${sub.exams.length} đề thi` : 'Chưa có đề thi'}
                        </div>
                      </div>
                    </div>
                    {hasExams && (
                      <span className="shrink-0 text-xs font-semibold text-[var(--accent)]">
                        Mở
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Popup Panel: Lịch sử thi — click để xem lại bài làm đã lưu */}
      {openMenu === 'history' && (
        <div className="fixed inset-x-0 top-14 z-40 px-3 pt-2 sm:top-16 sm:px-6">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="nav-history-title"
            className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--sheet)] shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
              <h2 id="nav-history-title" className="text-sm font-semibold text-[var(--ink)]">
                Lịch sử thi thử ({history.length})
              </h2>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                aria-label="Đóng lịch sử thi"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--sheet-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {subjectsWithHistory.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto border-b border-[var(--line)] px-4 py-2.5 no-scrollbar">
                <button
                  type="button"
                  aria-pressed={historyFilterSubject === 'all'}
                  onClick={() => setHistoryFilterSubject('all')}
                  className={`min-h-[36px] shrink-0 rounded-lg px-3 text-xs font-medium ${
                    historyFilterSubject === 'all'
                      ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                      : 'border border-[var(--line)] bg-[var(--paper)] text-[var(--ink-muted)]'
                  }`}
                >
                  Tất cả
                </button>
                {subjectsWithHistory.map(([subId, subName]) => (
                  <button
                    key={subId}
                    type="button"
                    aria-pressed={historyFilterSubject === subId}
                    onClick={() => setHistoryFilterSubject(subId)}
                    className={`min-h-[36px] shrink-0 rounded-lg px-3 text-xs font-medium ${
                      historyFilterSubject === subId
                        ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                        : 'border border-[var(--line)] bg-[var(--paper)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {subName}
                  </button>
                ))}
              </div>
            )}

            <div className="max-h-[60vh] overflow-y-auto p-3 sm:p-4">
              {filteredHistory.length === 0 ? (
                <p className="py-6 text-center text-sm text-[var(--ink-muted)]">
                  Chưa có lượt thi thử nào. Hãy chọn một đề để bắt đầu làm bài.
                </p>
              ) : (
                <div className="space-y-2">
                  {filteredHistory.slice(0, 20).map((item) => {
                    const canReview = Boolean(item.session && item.result);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3 text-sm tabular-nums"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="font-semibold text-[var(--ink)]">
                              {item.subjectName}
                            </span>
                            <span className="text-xs text-[var(--ink-muted)]">
                              {new Date(item.completedAt).toLocaleString('vi-VN')}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
                            {item.examTitle}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                            P.I: {item.mcqCorrect}/{item.mcqTotal} · P.II: {item.tfFullCorrect}/
                            {item.tfTotal} trọn điểm · {formatDuration(item.elapsedSeconds)}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                          <span className="text-base font-semibold text-[var(--ink)]">
                            {item.totalScore.toFixed(2)}đ
                          </span>
                          {canReview ? (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenu(null);
                                onReviewAttempt(item);
                              }}
                              className="min-h-[34px] rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-2.5 text-xs font-semibold text-[var(--accent)] transition active:scale-95 hover:border-[var(--accent)]"
                            >
                              Xem bài làm
                            </button>
                          ) : (
                            <span className="text-[11px] text-[var(--ink-muted)]">
                              Bản lưu cũ
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
