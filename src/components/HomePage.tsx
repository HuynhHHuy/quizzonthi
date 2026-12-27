import { useMemo, useState } from 'react';
import { Clock, Search } from 'lucide-react';
import type { ActiveMockSession, ExamAttemptSummary, Subject } from '../types/exam';
import { formatDuration } from '../lib/scoring';
import { SubjectIcon } from './SubjectIcon';

interface HomePageProps {
  subjects: Subject[];
  history: ExamAttemptSummary[];
  wrongBySubject: Record<string, string[]>;
  bookmarksBySubject: Record<string, string[]>;
  inProgress: ActiveMockSession | null;
  onSelectSubject: (subjectId: string) => void;
  onResumeSession: () => void;
  onDiscardSession: () => void;
}

export function HomePage({
  subjects,
  history,
  wrongBySubject,
  bookmarksBySubject,
  inProgress,
  onSelectSubject,
  onResumeSession,
  onDiscardSession,
}: HomePageProps) {
  const [query, setQuery] = useState('');

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.shortName.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
    );
  }, [subjects, query]);

  const totalAttempts = history.length;
  const avgScore = useMemo(() => {
    if (history.length === 0) return null;
    const sum = history.reduce((acc, h) => acc + h.totalScore, 0);
    return (sum / history.length).toFixed(2);
  }, [history]);

  const totalWrong = useMemo(() => {
    return Object.values(wrongBySubject).reduce((acc, arr) => acc + arr.length, 0);
  }, [wrongBySubject]);

  const totalBookmarks = useMemo(() => {
    return Object.values(bookmarksBySubject).reduce((acc, arr) => acc + arr.length, 0);
  }, [bookmarksBySubject]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Opening: clear in 3 seconds, zero decorative bloat */}
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
          Ôn thi cuối kì Khối 10
        </h1>
        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[var(--ink-muted)] sm:text-[15px]">
          Đề cương và bài thi thử theo cấu trúc GDPT 2018 của Trường THPT Cái Bè. Chọn môn bên dưới
          để bắt đầu ngay, tiến độ được lưu trên thiết bị này.
        </p>

        {/* Quiet, reading-size inline summary strip */}
        <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-y border-[var(--line)] py-3 text-sm tabular-nums">
          <div className="flex items-baseline gap-1.5">
            <dt className="text-[var(--ink-muted)]">Điểm TB</dt>
            <dd className="font-semibold text-[var(--ink)]">
              {avgScore ?? '—'}
              {totalAttempts > 0 && (
                <span className="ml-1 font-normal text-[var(--ink-muted)]">
                  ({totalAttempts} bài)
                </span>
              )}
            </dd>
          </div>
          <div className="flex items-baseline gap-1.5">
            <dt className="text-[var(--ink-muted)]">Câu sai</dt>
            <dd className="font-semibold text-[var(--ink)]">{totalWrong}</dd>
          </div>
          <div className="flex items-baseline gap-1.5">
            <dt className="text-[var(--ink-muted)]">Đã lưu</dt>
            <dd className="font-semibold text-[var(--ink)]">{totalBookmarks}</dd>
          </div>
        </dl>
      </section>

      {/* Resume In-Progress Exam */}
      {inProgress && (
        <section className="mt-5 rounded-xl border border-[var(--line)] bg-[var(--warn-soft)] p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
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

      {/* Subject Directory */}
      <section className="mt-6 sm:mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-[var(--ink)] sm:text-lg">
            Môn học ({subjects.length})
          </h2>

          {subjects.length > 1 && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm môn học"
                className="h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--sheet)] pl-9 pr-3 text-sm text-[var(--ink)] placeholder-[var(--ink-muted)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>
          )}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {filteredSubjects.map((subject) => {
            const totalMcq = subject.exams.reduce((sum, e) => sum + e.stats.mcqCount, 0);
            const totalTf = subject.exams.reduce((sum, e) => sum + e.stats.trueFalseCount, 0);
            const totalEssay = subject.exams.reduce((sum, e) => sum + e.stats.essayCount, 0);
            const wrongCount = (wrongBySubject[subject.id] || []).length;

            const parts: string[] = [];
            if (totalMcq > 0) parts.push(`${totalMcq} trắc nghiệm`);
            if (totalTf > 0) parts.push(`${totalTf} đúng–sai`);
            if (totalEssay > 0) parts.push(`${totalEssay} tự luận`);

            return (
              <button
                key={subject.id}
                onClick={() => onSelectSubject(subject.id)}
                className="group flex flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 text-left transition active:scale-[0.99] hover:border-[var(--accent)] sm:p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--sheet-subtle)] text-[var(--accent)]">
                        <SubjectIcon icon={subject.icon} className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">
                          {subject.name}
                        </h3>
                        <p className="text-xs text-[var(--ink-muted)]">
                          {subject.exams.length} bộ đề
                          {wrongCount > 0 ? ` · ${wrongCount} câu cần ôn lại` : ''}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {subject.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--line)] pt-3 text-xs">
                  <span className="text-[var(--ink-muted)] tabular-nums">
                    {parts.join(' · ')}
                  </span>
                  <span className="shrink-0 font-semibold text-[var(--accent)]">Mở đề</span>
                </div>
              </button>
            );
          })}
        </div>

        {filteredSubjects.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--ink-muted)]">
            Không tìm thấy môn học nào khớp với "{query}".
          </div>
        )}
      </section>
    </main>
  );
}
