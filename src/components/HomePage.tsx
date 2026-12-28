import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronRight,
  Clock,
  FileText,
  Search,
} from 'lucide-react';
import type { ActiveMockSession, ExamAttemptSummary, Subject } from '../types/exam';
import { formatDuration } from '../lib/scoring';
import { SubjectIcon } from './SubjectIcon';

type SubjectSortMode = 'ready-first' | 'name-asc' | 'name-desc' | 'questions-desc';

interface HomePageProps {
  subjects: Subject[];
  history: ExamAttemptSummary[];
  wrongBySubject: Record<string, string[]>;
  bookmarksBySubject: Record<string, string[]>;
  inProgress: ActiveMockSession | null;
  onSelectExam: (subjectId: string, examId: string) => void;
  onResumeSession: () => void;
  onDiscardSession: () => void;
}

function getSubjectTotalQuestions(s: Subject): number {
  return s.exams.reduce(
    (sum, e) => sum + e.stats.mcqCount + e.stats.trueFalseCount + e.stats.essayCount,
    0
  );
}

export function HomePage({
  subjects,
  history,
  wrongBySubject,
  bookmarksBySubject,
  inProgress,
  onSelectExam,
  onResumeSession,
  onDiscardSession,
}: HomePageProps) {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SubjectSortMode>('ready-first');

  const filteredAndSortedSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? subjects.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.shortName.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            s.exams.some((e) => e.title.toLowerCase().includes(q))
        )
      : [...subjects];

    list.sort((a, b) => {
      if (sortBy === 'ready-first') {
        const aReady = a.exams.length > 0 ? 1 : 0;
        const bReady = b.exams.length > 0 ? 1 : 0;
        if (aReady !== bReady) return bReady - aReady;
        return a.name.localeCompare(b.name, 'vi');
      }
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name, 'vi');
      }
      if (sortBy === 'name-desc') {
        return b.name.localeCompare(a.name, 'vi');
      }
      const diff = getSubjectTotalQuestions(b) - getSubjectTotalQuestions(a);
      return diff !== 0 ? diff : a.name.localeCompare(b.name, 'vi');
    });

    return list;
  }, [subjects, query, sortBy]);

  const readyCount = useMemo(
    () => subjects.filter((s) => s.exams.length > 0).length,
    [subjects]
  );

  const firstReadySubject = useMemo(
    () => subjects.find((s) => s.exams.length > 0),
    [subjects]
  );

  return (
    <main className="mx-auto max-w-4xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-8">
      {/* Custom Academic Editorial Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--line)] bg-[#123b70]">
        <img
          src="/banner-thpt-caibe.jpg"
          alt="Minh họa bàn học ôn thi cuối kì"
          className="h-44 w-full object-cover object-right sm:h-52 sm:object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0d2a52]/92 via-[#123b70]/65 to-[#123b70]/15 sm:via-[#123b70]/40 sm:to-transparent"
        />
        <div className="absolute inset-0 flex flex-col justify-between p-4 sm:justify-center sm:p-6">
          <div className="max-w-[34ch]">
            <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
              Ôn thi cuối kì
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-white/90 sm:text-sm">
              Luyện đề cương, thi thử tính giờ và xem lại lời giải chi tiết từng câu.
            </p>
          </div>

          {firstReadySubject && (
            <div className="mt-3 sm:mt-4">
              <button
                type="button"
                onClick={() =>
                  onSelectExam(firstReadySubject.id, firstReadySubject.exams[0].id)
                }
                className="inline-flex min-h-[42px] items-center justify-center whitespace-nowrap rounded-lg bg-white px-4 text-sm font-semibold text-[#103b70] shadow-xs transition active:scale-95 hover:bg-slate-100"
              >
                Thi thử nhanh
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Resume In-Progress Exam */}
      {inProgress && (
        <section className="rounded-2xl border border-[var(--warn-line)] bg-[var(--warn-soft)] p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--warn)]" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--ink)]">Bài thi thử đang làm dở</p>
              <p className="mt-0.5 truncate text-xs text-[var(--ink-muted)] sm:text-sm">
                {inProgress.examTitle} · Còn{' '}
                <span className="font-semibold tabular-nums text-[var(--ink)]">
                  {formatDuration(inProgress.remainingSeconds)}
                </span>
              </p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-[auto_1fr] gap-2 sm:mt-0 sm:flex sm:shrink-0">
            <button onClick={onDiscardSession} className="ts-button-secondary text-sm">
              Hủy bài
            </button>
            <button onClick={onResumeSession} className="ts-button text-sm">
              Làm tiếp
            </button>
          </div>
        </section>
      )}

      {/* Subject & Exam List Directory */}
      <section>
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--ink)] sm:text-lg">
              Môn ôn thi ({subjects.length})
            </h2>
            <span className="text-xs text-[var(--ink-muted)] tabular-nums">
              {readyCount} môn đã có đề
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="search"
                aria-label="Tìm môn học hoặc đề thi"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm môn học hoặc tên đề"
                className="h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--sheet)] pl-9 pr-3 text-sm text-[var(--ink)] placeholder-[var(--ink-muted)] transition focus:border-[var(--accent)]"
              />
            </div>

            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <select
                aria-label="Sắp xếp môn học"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SubjectSortMode)}
                className="h-11 w-full appearance-none rounded-lg border border-[var(--line)] bg-[var(--sheet)] pl-9 pr-8 text-sm font-medium text-[var(--ink)] transition focus:border-[var(--accent)] sm:w-48"
              >
                <option value="ready-first">Có đề trước</option>
                <option value="name-asc">Tên môn A → Z</option>
                <option value="name-desc">Tên môn Z → A</option>
                <option value="questions-desc">Nhiều câu nhất</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredAndSortedSubjects.map((subject) => {
            const hasExams = subject.exams.length > 0;
            const subHistory = history.filter((h) => h.subjectId === subject.id);
            const subAvg =
              subHistory.length > 0
                ? (
                    subHistory.reduce((acc, h) => acc + h.totalScore, 0) / subHistory.length
                  ).toFixed(2)
                : null;
            const wrongCount = (wrongBySubject[subject.id] || []).length;
            const bookmarkCount = (bookmarksBySubject[subject.id] || []).length;

            return (
              <article
                key={subject.id}
                className={`flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-5 ${
                  hasExams ? '' : 'opacity-80'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        hasExams
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'bg-[var(--sheet-subtle)] text-[var(--ink-muted)]'
                      }`}
                    >
                      <SubjectIcon icon={subject.icon} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-[var(--ink)]">
                        {subject.name}
                      </h3>
                      <p className="text-xs text-[var(--ink-muted)] tabular-nums">
                        {hasExams ? `${subject.exams.length} đề thi` : 'Chưa có đề thi'}
                        {subAvg !== null ? ` · Điểm TB ${subAvg}` : ''}
                      </p>
                    </div>
                  </div>

                  {/* Exam List inside Subject Card */}
                  <div className="mt-3.5 space-y-2">
                    {!hasExams ? (
                      <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--paper)] px-3.5 py-3 text-xs text-[var(--ink-muted)]">
                        Chưa có đề thi cho môn này.
                      </div>
                    ) : (
                      subject.exams.map((exam, idx) => {
                        const examHistory = subHistory.filter((h) => h.examId === exam.id);
                        const bestScore =
                          examHistory.length > 0
                            ? Math.max(...examHistory.map((h) => h.totalScore)).toFixed(2)
                            : null;

                        return (
                          <button
                            key={exam.id}
                            type="button"
                            onClick={() => onSelectExam(subject.id, exam.id)}
                            className="group flex min-h-[52px] w-full items-center justify-between gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 text-left transition active:scale-[0.99] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/50"
                          >
                            <div className="flex min-w-0 items-start gap-2.5">
                              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                              <div className="min-w-0">
                                <div className="line-clamp-2 text-sm font-medium leading-snug text-[var(--ink)] group-hover:text-[var(--accent)]">
                                  Đề {idx + 1}: {exam.title}
                                </div>
                                {bestScore !== null && (
                                  <div className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">
                                    Cao nhất {bestScore}đ · {examHistory.length} lượt thi
                                  </div>
                                )}
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {hasExams && (wrongCount > 0 || bookmarkCount > 0) && (
                  <p className="mt-3 border-t border-[var(--line)] pt-2.5 text-xs text-[var(--ink-muted)] tabular-nums">
                    {wrongCount > 0 && <span>{wrongCount} câu sai cần ôn</span>}
                    {wrongCount > 0 && bookmarkCount > 0 && <span> · </span>}
                    {bookmarkCount > 0 && <span>{bookmarkCount} câu đã lưu</span>}
                  </p>
                )}
              </article>
            );
          })}
        </div>

        {filteredAndSortedSubjects.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--ink-muted)]">
            Không tìm thấy môn học hoặc đề thi nào khớp với "{query}".
          </div>
        )}
      </section>
    </main>
  );
}
