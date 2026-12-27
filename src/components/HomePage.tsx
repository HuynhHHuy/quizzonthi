import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookMarked,
  Clock,
  FileText,
  PlayCircle,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ActiveMockSession, ExamAttemptSummary, Subject } from '../types/exam';
import { formatDuration } from '../lib/scoring';
import { getAccentClasses, SubjectIcon } from './SubjectIcon';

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
    <main className="mx-auto max-w-5xl px-3.5 py-4 sm:px-6 sm:py-8">
      {/* Compact Mobile-First Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-800 p-4 text-white shadow-md shadow-blue-900/15 sm:rounded-3xl sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-amber-400/20 blur-3xl sm:h-64 sm:w-64" />

        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="max-w-xl">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 backdrop-blur-sm sm:text-xs">
              <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              Trường THPT Cái Bè • Chuẩn GDPT 2018
            </div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-3xl">
              Ôn Thi Cuối Kì Khối 10
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-blue-100 sm:text-sm">
              Không cần đăng nhập — chọn môn để ôn tập tự do hoặc thi thử tính giờ ngay trên điện
              thoại.
            </p>
          </div>

          {/* 3-Column Compact Stats Strip */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:min-w-[320px]">
            <div className="rounded-xl bg-white/12 p-2.5 backdrop-blur-sm sm:rounded-2xl sm:p-3.5">
              <div className="flex items-center gap-1 text-[11px] text-blue-200 sm:text-xs">
                <Award className="h-3 w-3 shrink-0 text-amber-300 sm:h-3.5 sm:w-3.5" />
                <span className="truncate">Điểm TB</span>
              </div>
              <div className="mt-0.5 text-lg font-extrabold tabular-nums sm:text-2xl">
                {avgScore ?? '—'}
              </div>
              <div className="text-[10px] text-blue-200 sm:text-[11px]">{totalAttempts} bài</div>
            </div>

            <div className="rounded-xl bg-white/12 p-2.5 backdrop-blur-sm sm:rounded-2xl sm:p-3.5">
              <div className="flex items-center gap-1 text-[11px] text-blue-200 sm:text-xs">
                <AlertCircle className="h-3 w-3 shrink-0 text-rose-300 sm:h-3.5 sm:w-3.5" />
                <span className="truncate">Câu sai</span>
              </div>
              <div className="mt-0.5 text-lg font-extrabold tabular-nums sm:text-2xl">
                {totalWrong}
              </div>
              <div className="text-[10px] text-blue-200 sm:text-[11px]">Cần ôn lại</div>
            </div>

            <div className="rounded-xl bg-white/12 p-2.5 backdrop-blur-sm sm:rounded-2xl sm:p-3.5">
              <div className="flex items-center gap-1 text-[11px] text-blue-200 sm:text-xs">
                <BookMarked className="h-3 w-3 shrink-0 text-emerald-300 sm:h-3.5 sm:w-3.5" />
                <span className="truncate">Đánh dấu</span>
              </div>
              <div className="mt-0.5 text-lg font-extrabold tabular-nums sm:text-2xl">
                {totalBookmarks}
              </div>
              <div className="text-[10px] text-blue-200 sm:text-[11px]">Cần nhớ</div>
            </div>
          </div>
        </div>
      </section>

      {/* Resume In-Progress Banner */}
      {inProgress && (
        <section className="mt-4 rounded-2xl border border-amber-300/80 bg-amber-50 p-3.5 shadow-xs dark:border-amber-700/60 dark:bg-amber-950/40 sm:mt-6 sm:flex sm:items-center sm:justify-between sm:p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
              <Clock className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-amber-950 dark:text-amber-200">
                Có bài thi thử đang làm dở
              </p>
              <p className="mt-0.5 truncate text-xs text-amber-800 dark:text-amber-300/90">
                {inProgress.examTitle} • Còn{' '}
                <span className="font-bold tabular-nums">
                  {formatDuration(inProgress.remainingSeconds)}
                </span>
              </p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-[auto_1fr] gap-2 sm:mt-0 sm:flex sm:shrink-0">
            <button
              onClick={onDiscardSession}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 text-xs font-semibold text-amber-900 transition active:scale-95 hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-300"
            >
              <Trash2 className="h-4 w-4" />
              Hủy
            </button>
            <button
              onClick={onResumeSession}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 text-sm font-bold text-white shadow-xs transition active:scale-95 hover:bg-amber-600"
            >
              <PlayCircle className="h-4 w-4" />
              Làm tiếp ngay
            </button>
          </div>
        </section>
      )}

      {/* Subject List */}
      <section className="mt-5 sm:mt-7">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white sm:text-xl">
              Chọn môn ôn thi ({subjects.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chạm vào môn học để vào ôn tập hoặc thi thử
            </p>
          </div>

          {subjects.length > 1 && (
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm môn học..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          )}
        </div>

        <div className="mt-3.5 grid gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {filteredSubjects.map((subject) => {
            const colors = getAccentClasses(subject.accent);
            const totalMcq = subject.exams.reduce((sum, e) => sum + e.stats.mcqCount, 0);
            const totalTf = subject.exams.reduce((sum, e) => sum + e.stats.trueFalseCount, 0);
            const totalEssay = subject.exams.reduce((sum, e) => sum + e.stats.essayCount, 0);
            const wrongCount = (wrongBySubject[subject.id] || []).length;

            return (
              <button
                key={subject.id}
                onClick={() => onSelectSubject(subject.id)}
                className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition active:scale-[0.99] hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:p-5 ${colors.ring}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 sm:rounded-2xl ${colors.iconBg}`}
                      >
                        <SubjectIcon icon={subject.icon} className="h-5 w-5 sm:h-6 sm:w-6" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-400 sm:text-lg">
                          {subject.name}
                        </h3>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${colors.badge}`}
                          >
                            <FileText className="h-3 w-3" />
                            {subject.exams.length} đề
                          </span>
                          {wrongCount > 0 && (
                            <span className="inline-flex items-center rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                              {wrongCount} sai
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 shrink-0 text-blue-600 transition-transform group-hover:translate-x-1 dark:text-blue-400" />
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                    {subject.description}
                  </p>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:text-xs">
                  {totalMcq > 0 && (
                    <span className="rounded-lg bg-slate-100 px-2 py-1 font-medium dark:bg-slate-800">
                      {totalMcq} trắc nghiệm
                    </span>
                  )}
                  {totalTf > 0 && (
                    <span className="rounded-lg bg-slate-100 px-2 py-1 font-medium dark:bg-slate-800">
                      {totalTf} đúng–sai
                    </span>
                  )}
                  {totalEssay > 0 && (
                    <span className="rounded-lg bg-slate-100 px-2 py-1 font-medium dark:bg-slate-800">
                      {totalEssay} tự luận
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {filteredSubjects.length === 0 && (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Không tìm thấy môn học phù hợp với "{query}".
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
