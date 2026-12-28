import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookMarked,
  BookOpenCheck,
  Clock,
  History,
  Search,
} from 'lucide-react';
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
  onQuickPractice: (subjectId: string) => void;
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
  onQuickPractice,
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

  const isSingleSubject = filteredSubjects.length === 1 && !query.trim();

  return (
    <main className="mx-auto max-w-4xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-8">
      {/* School Overview Card */}
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-6">
        <div className="flex items-center gap-3.5">
          <img
            src="/logo-thpt-caibe.jpg"
            alt="Huy hiệu Trường THPT Cái Bè"
            width={52}
            height={52}
            className="h-12 w-12 shrink-0 rounded-full border border-[var(--line)] bg-white object-cover sm:h-14 sm:w-14"
          />
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
              Ôn thi cuối kì
            </h1>
            <p className="mt-0.5 text-sm text-[var(--ink-muted)]">Trường THPT Cái Bè</p>
          </div>
        </div>

        {/* 3-Column Progress Summary Tiles */}
        <dl className="mt-4 grid grid-cols-3 gap-2.5 sm:mt-5 sm:gap-3">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3 sm:p-3.5">
            <dt className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <Award className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
              <span className="truncate">Điểm TB</span>
            </dt>
            <dd className="mt-1.5 text-lg font-semibold tabular-nums text-[var(--ink)] sm:text-xl">
              {avgScore ?? '—'}
            </dd>
            <div className="mt-0.5 text-[11px] text-[var(--ink-muted)] tabular-nums">
              {totalAttempts} lượt thi
            </div>
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3 sm:p-3.5">
            <dt className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[var(--err)]" />
              <span className="truncate">Câu sai</span>
            </dt>
            <dd className="mt-1.5 text-lg font-semibold tabular-nums text-[var(--ink)] sm:text-xl">
              {totalWrong}
            </dd>
            <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">Cần ôn lại</div>
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3 sm:p-3.5">
            <dt className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <BookMarked className="h-3.5 w-3.5 shrink-0 text-[var(--warn)]" />
              <span className="truncate">Đã lưu</span>
            </dt>
            <dd className="mt-1.5 text-lg font-semibold tabular-nums text-[var(--ink)] sm:text-xl">
              {totalBookmarks}
            </dd>
            <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">Đánh dấu</div>
          </div>
        </dl>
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

      {/* Subject Directory */}
      <section>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-[var(--ink)] sm:text-lg">
            Môn ôn thi ({subjects.length})
          </h2>

          {subjects.length > 1 && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="search"
                aria-label="Tìm môn học"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm môn học"
                className="h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--sheet)] pl-9 pr-3 text-sm text-[var(--ink)] placeholder-[var(--ink-muted)] transition focus:border-[var(--accent)]"
              />
            </div>
          )}
        </div>

        <div className={`mt-3 grid gap-3 ${isSingleSubject ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
          {filteredSubjects.map((subject) => {
            const totalMcq = subject.exams.reduce((sum, e) => sum + e.stats.mcqCount, 0);
            const totalTf = subject.exams.reduce((sum, e) => sum + e.stats.trueFalseCount, 0);
            const totalFormulas = subject.exams.reduce(
              (sum, e) => sum + (e.stats.shortAnswerCount || e.stats.formulaCount),
              0
            );
            const totalEssay = subject.exams.reduce((sum, e) => sum + e.stats.essayCount, 0);
            const wrongCount = (wrongBySubject[subject.id] || []).length;

            return (
              <article
                key={subject.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                        <SubjectIcon icon={subject.icon} className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-[var(--ink)] sm:text-lg">
                          {subject.name}
                        </h3>
                        <p className="text-xs text-[var(--ink-muted)]">
                          {subject.exams.length} bộ đề
                          {wrongCount > 0 ? ` · ${wrongCount} câu cần ôn lại` : ''}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {subject.description}
                  </p>

                  {/* Structured Exam Breakdown */}
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                    <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2">
                      <div className="text-[var(--ink-muted)]">Phần I</div>
                      <div className="mt-0.5 font-semibold tabular-nums text-[var(--ink)]">
                        {totalMcq} trắc nghiệm
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2">
                      <div className="text-[var(--ink-muted)]">Phần II</div>
                      <div className="mt-0.5 font-semibold tabular-nums text-[var(--ink)]">
                        {totalTf} đúng–sai
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2">
                      <div className="text-[var(--ink-muted)]">Phần III</div>
                      <div className="mt-0.5 font-semibold tabular-nums text-[var(--ink)]">
                        {totalFormulas} công thức
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2">
                      <div className="text-[var(--ink-muted)]">Phần IV</div>
                      <div className="mt-0.5 font-semibold tabular-nums text-[var(--ink)]">
                        {totalEssay} tự luận
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[var(--line)] pt-4">
                  <button
                    onClick={() => onQuickPractice(subject.id)}
                    className="ts-button w-full whitespace-nowrap text-sm"
                  >
                    <BookOpenCheck className="h-4 w-4 shrink-0" />
                    Ôn tập
                  </button>
                  <button
                    onClick={() => onSelectSubject(subject.id)}
                    className="ts-button-secondary w-full whitespace-nowrap text-sm"
                  >
                    Thi thử
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {filteredSubjects.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--ink-muted)]">
            Không tìm thấy môn học nào khớp với "{query}".
          </div>
        )}
      </section>

      {/* Recent Attempts & Exam Structure Side-by-Side on Tablet+, Stacked on Mobile */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Recent Mock Exam History */}
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-sm font-semibold text-[var(--ink)] sm:text-base">
              Lần thi gần đây
            </h2>
          </div>

          {history.length === 0 ? (
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
              Chưa có lượt thi thử nào. Chọn <strong className="text-[var(--ink)]">Thi thử &amp; Chi tiết</strong> ở môn học để bắt đầu làm bài tính giờ.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[var(--line)]">
              {history.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="flex items-baseline justify-between gap-2 py-2.5 text-sm tabular-nums"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[var(--ink)]">
                      {item.subjectName}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {new Date(item.completedAt).toLocaleDateString('vi-VN')} ·{' '}
                      {formatDuration(item.elapsedSeconds)}
                    </div>
                  </div>
                  <div className="shrink-0 font-semibold text-[var(--ink)]">
                    {item.totalScore.toFixed(2)}đ
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* GDPT 2018 Scoring Reference */}
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-[var(--ink)] sm:text-base">
            Thang điểm bài thi thử
          </h2>
          <dl className="mt-3 space-y-2 text-xs leading-relaxed sm:text-sm">
            <div className="flex items-baseline justify-between gap-2 border-b border-[var(--line)] pb-2">
              <dt className="text-[var(--ink-muted)]">Phần I · Trắc nghiệm</dt>
              <dd className="font-medium text-[var(--ink)]">Quy đổi 6,0 điểm</dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 border-b border-[var(--line)] pb-2">
              <dt className="text-[var(--ink-muted)]">Phần II · Đúng – Sai</dt>
              <dd className="font-medium tabular-nums text-[var(--ink)]">
                0,1 · 0,25 · 0,5 · 1,0đ/câu
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-[var(--ink-muted)]">Phần III &amp; IV</dt>
              <dd className="font-medium text-[var(--ink)]">Ôn công thức &amp; Tự luận</dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  );
}
