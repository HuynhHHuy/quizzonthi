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
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-800 p-6 text-white shadow-lg shadow-blue-900/15 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-sky-400/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-200 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Trường THPT Cái Bè • Chuẩn cấu trúc GDPT 2018
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
              Ôn Thi Cuối Kì Khối 10
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-blue-100 sm:text-base">
              Chọn môn học bên dưới để bắt đầu ôn tập tự do hoặc thi thử tính giờ ngay lập tức —
              không cần đăng nhập, tự động lưu lịch sử và tổng hợp câu làm sai trên máy của bạn.
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:min-w-[340px]">
            <div className="rounded-2xl bg-white/12 p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-xs text-blue-200">
                <Award className="h-3.5 w-3.5 text-amber-300" />
                Điểm TB
              </div>
              <div className="mt-1 text-xl font-extrabold sm:text-2xl">
                {avgScore ?? '—'}
              </div>
              <div className="text-[11px] text-blue-200">{totalAttempts} bài thi</div>
            </div>

            <div className="rounded-2xl bg-white/12 p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-xs text-blue-200">
                <AlertCircle className="h-3.5 w-3.5 text-rose-300" />
                Câu sai
              </div>
              <div className="mt-1 text-xl font-extrabold sm:text-2xl">{totalWrong}</div>
              <div className="text-[11px] text-blue-200">Cần ôn lại</div>
            </div>

            <div className="rounded-2xl bg-white/12 p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-xs text-blue-200">
                <BookMarked className="h-3.5 w-3.5 text-emerald-300" />
                Đánh dấu
              </div>
              <div className="mt-1 text-xl font-extrabold sm:text-2xl">{totalBookmarks}</div>
              <div className="text-[11px] text-blue-200">Câu cần nhớ</div>
            </div>
          </div>
        </div>
      </section>

      {/* Resume In-Progress Banner */}
      {inProgress && (
        <section className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-amber-300/80 bg-amber-50 p-4 shadow-sm dark:border-amber-700/60 dark:bg-amber-950/40 sm:flex-row sm:items-center sm:px-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-amber-950 dark:text-amber-200">
                Bạn có một bài thi thử đang làm dở
              </p>
              <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300/90 sm:text-sm">
                {inProgress.examTitle} • Còn lại{' '}
                <span className="font-bold">{formatDuration(inProgress.remainingSeconds)}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onDiscardSession}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-amber-900/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hủy bài
            </button>
            <button
              onClick={onResumeSession}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600 sm:text-sm"
            >
              <PlayCircle className="h-4 w-4" />
              Làm tiếp ngay
            </button>
          </div>
        </section>
      )}

      {/* Search & Subject Grid */}
      <section className="mt-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
              Chọn môn ôn thi ({subjects.length} môn)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              Dữ liệu đề thi được nạp tự động từ thư mục <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-xs dark:bg-slate-800">dethi/</code>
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
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 shadow-xs outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 ${colors.ring}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colors.iconBg}`}
                    >
                      <SubjectIcon icon={subject.icon} className="h-6 w-6" />
                    </div>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${colors.badge}`}
                      >
                        <FileText className="h-3 w-3" />
                        {subject.exams.length} đề
                      </span>
                      {wrongCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                          {wrongCount} câu sai
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-400">
                    {subject.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                    {subject.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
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

                  <div className="mt-3 flex items-center justify-between text-sm font-semibold text-blue-700 dark:text-blue-400">
                    <span>Vào ôn thi ngay</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {filteredSubjects.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Không tìm thấy môn học phù hợp với "{query}".
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
