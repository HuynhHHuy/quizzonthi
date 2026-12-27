import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  BookOpenCheck,
  Clock,
  FileText,
  History,
  Minus,
  Play,
  Plus,
  Shuffle,
  SlidersHorizontal,
  Trash2,
  Trophy,
} from 'lucide-react';
import type { Exam, ExamAttemptSummary, MockExamConfig, Subject } from '../types/exam';
import { formatDuration } from '../lib/scoring';
import { getAccentClasses, SubjectIcon } from './SubjectIcon';

interface SubjectPageProps {
  subject: Subject;
  selectedExamId: string;
  onSelectExam: (examId: string) => void;
  wrongIds: string[];
  bookmarkIds: string[];
  history: ExamAttemptSummary[];
  onClearHistory: () => void;
  onStartPractice: (filter: 'all' | 'wrong' | 'bookmarks') => void;
  onStartMock: (config: MockExamConfig) => void;
  onBack: () => void;
}

export function SubjectPage({
  subject,
  selectedExamId,
  onSelectExam,
  wrongIds,
  bookmarkIds,
  history,
  onClearHistory,
  onStartPractice,
  onStartMock,
  onBack,
}: SubjectPageProps) {
  const exam: Exam = subject.exams.find((e) => e.id === selectedExamId) || subject.exams[0];
  const colors = getAccentClasses(subject.accent);

  const [showMockSetup, setShowMockSetup] = useState(false);
  const [mockMode, setMockMode] = useState<'standard' | 'full'>('standard');
  const [mcqCount, setMcqCount] = useState(Math.min(18, exam.stats.answeredMcqCount));
  const [tfCount, setTfCount] = useState(Math.min(4, exam.stats.answeredTfCount));
  const [durationMinutes, setDurationMinutes] = useState(exam.defaultDurationMinutes || 45);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);

  const canTakeMock = exam.stats.answeredMcqCount > 0 || exam.stats.answeredTfCount > 0;

  const handleLaunchMock = () => {
    onStartMock({
      mode: mockMode,
      mcqCount: mockMode === 'full' ? exam.stats.answeredMcqCount : mcqCount,
      tfCount: mockMode === 'full' ? exam.stats.answeredTfCount : tfCount,
      durationMinutes,
      shuffleQuestions,
      shuffleOptions,
    });
  };

  return (
    <main className="mx-auto max-w-5xl px-3.5 py-4 sm:px-6 sm:py-8">
      <button
        onClick={onBack}
        className="mb-3 inline-flex h-9 items-center gap-1.5 text-xs font-semibold text-slate-600 transition active:opacity-70 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400 sm:mb-5 sm:text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Danh sách môn học
      </button>

      {/* Compact Subject Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl sm:p-6">
        <div className="flex items-start gap-3 sm:gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl sm:h-14 sm:w-14 sm:rounded-2xl ${colors.iconBg}`}
          >
            <SubjectIcon icon={subject.icon} className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-2xl">
              {subject.name}
            </h1>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              {exam.title}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] sm:mt-4 sm:gap-2 sm:text-xs">
          {exam.stats.mcqCount > 0 && (
            <span className="rounded-lg bg-blue-50 px-2 py-1 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              P.I: {exam.stats.mcqCount} trắc nghiệm
            </span>
          )}
          {exam.stats.trueFalseCount > 0 && (
            <span className="rounded-lg bg-indigo-50 px-2 py-1 font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              P.II: {exam.stats.trueFalseCount} đúng–sai
            </span>
          )}
          {(exam.stats.shortAnswerCount > 0 || exam.stats.formulaCount > 0) && (
            <span className="rounded-lg bg-amber-50 px-2 py-1 font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              P.III:{' '}
              {exam.stats.shortAnswerCount > 0
                ? `${exam.stats.shortAnswerCount} trả lời ngắn`
                : `${exam.stats.formulaCount} công thức`}
            </span>
          )}
          {exam.stats.essayCount > 0 && (
            <span className="rounded-lg bg-emerald-50 px-2 py-1 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              P.IV: {exam.stats.essayCount} tự luận
            </span>
          )}
        </div>

        {/* Multi-exam selector if subject has > 1 file */}
        {subject.exams.length > 1 && (
          <div className="mt-4 border-t border-slate-100 pt-3.5 dark:border-slate-800">
            <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Chọn bộ đề ({subject.exams.length})
            </label>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {subject.exams.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectExam(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    item.id === exam.id
                      ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  {item.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Primary Action Cards — Touch-Friendly */}
      <section className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-4">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Ôn tập tự do</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                Luyện từng câu theo thẻ, chấm &amp; giải thích ngay, xem công thức và gợi ý tự luận.
              </p>
            </div>
          </div>
          <button
            onClick={() => onStartPractice('all')}
            className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-bold text-white shadow-xs transition active:scale-[0.98] hover:bg-blue-800"
          >
            <Play className="h-4 w-4" />
            Bắt đầu ôn tập
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Thi thử tính giờ
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                Trộn đề &amp; đáp án, đồng hồ đếm ngược, chấm thang 10 chuẩn GDPT 2018.
              </p>
            </div>
          </div>
          <button
            disabled={!canTakeMock}
            onClick={() => setShowMockSetup((v) => !v)}
            className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-sm font-bold text-white shadow-xs transition active:scale-[0.98] hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {showMockSetup ? 'Ẩn cấu hình thi thử' : 'Cấu hình & Thi thử'}
          </button>
        </div>
      </section>

      {/* Mobile-First Mock Exam Config with Touch Steppers */}
      {showMockSetup && canTakeMock && (
        <section className="mt-3 rounded-2xl border-2 border-amber-300/80 bg-amber-50/60 p-4 dark:border-amber-700/60 dark:bg-slate-900 sm:mt-4 sm:p-6">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">
            Tùy chỉnh đề thi thử
          </h3>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                setMockMode('standard');
                setMcqCount(Math.min(18, exam.stats.answeredMcqCount));
                setTfCount(Math.min(4, exam.stats.answeredTfCount));
                setDurationMinutes(45);
              }}
              className={`rounded-xl border p-3 text-left transition active:scale-[0.98] sm:p-4 ${
                mockMode === 'standard'
                  ? 'border-blue-600 bg-white ring-2 ring-blue-500/20 dark:bg-slate-800'
                  : 'border-slate-200 bg-white/70 dark:border-slate-700 dark:bg-slate-800/50'
              }`}
            >
              <div className="text-xs font-extrabold text-slate-900 dark:text-white sm:text-sm">
                Đề chuẩn 45p
              </div>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 sm:text-xs">
                {Math.min(18, exam.stats.answeredMcqCount)} câu P.I +{' '}
                {Math.min(4, exam.stats.answeredTfCount)} câu P.II
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setMockMode('full');
                setDurationMinutes(60);
              }}
              className={`rounded-xl border p-3 text-left transition active:scale-[0.98] sm:p-4 ${
                mockMode === 'full'
                  ? 'border-blue-600 bg-white ring-2 ring-blue-500/20 dark:bg-slate-800'
                  : 'border-slate-200 bg-white/70 dark:border-slate-700 dark:bg-slate-800/50'
              }`}
            >
              <div className="text-xs font-extrabold text-slate-900 dark:text-white sm:text-sm">
                Toàn bộ đề cương
              </div>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 sm:text-xs">
                Đủ {exam.stats.answeredMcqCount} P.I + {exam.stats.answeredTfCount} P.II
              </p>
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {mockMode === 'standard' && exam.stats.answeredMcqCount > 0 && (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800">
                <div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Số câu Phần I
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Tối đa {exam.stats.answeredMcqCount} câu
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMcqCount((c) => Math.max(5, c - 2))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 active:scale-95 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {mcqCount}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setMcqCount((c) => Math.min(exam.stats.answeredMcqCount, c + 2))
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 active:scale-95 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800">
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Thời gian thi
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Đơn vị: phút</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDurationMinutes((m) => Math.max(10, m - 5))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 active:scale-95 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {durationMinutes}
                </span>
                <button
                  type="button"
                  onClick={() => setDurationMinutes((m) => Math.min(120, m + 5))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 active:scale-95 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <label className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={shuffleQuestions}
                onChange={(e) => setShuffleQuestions(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-600"
              />
              <Shuffle className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">Trộn câu hỏi</span>
            </label>
            <label className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={shuffleOptions}
                onChange={(e) => setShuffleOptions(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-600"
              />
              <span className="truncate">Trộn A, B, C, D</span>
            </label>
          </div>

          <button
            onClick={handleLaunchMock}
            className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 text-sm font-bold text-white shadow-sm transition active:scale-[0.98] hover:bg-blue-800 sm:w-auto sm:float-right"
          >
            <Play className="h-4 w-4" />
            Vào phòng thi ngay
          </button>
          <div className="clear-both" />
        </section>
      )}

      {/* 2-Column Compact Helper Tiles Even on Mobile */}
      <section className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-4">
        <button
          disabled={wrongIds.length === 0}
          onClick={() => onStartPractice('wrong')}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 text-left transition active:scale-[0.98] hover:border-rose-300 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:p-5"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 sm:h-11 sm:w-11">
              <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white sm:text-sm">
                Ôn câu sai
              </div>
              <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                Làm đúng lại sẽ tự gỡ
              </p>
            </div>
          </div>
          <span className="mt-2.5 self-start rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-extrabold text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 sm:mt-0 sm:self-auto sm:px-3 sm:py-1 sm:text-sm">
            {wrongIds.length} câu
          </span>
        </button>

        <button
          disabled={bookmarkIds.length === 0}
          onClick={() => onStartPractice('bookmarks')}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 text-left transition active:scale-[0.98] hover:border-amber-300 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:p-5"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 sm:h-11 sm:w-11">
              <BookMarked className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white sm:text-sm">
                Đánh dấu sao
              </div>
              <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                Các câu đã lưu cần nhớ
              </p>
            </div>
          </div>
          <span className="mt-2.5 self-start rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 sm:mt-0 sm:self-auto sm:px-3 sm:py-1 sm:text-sm">
            {bookmarkIds.length} câu
          </span>
        </button>
      </section>

      {/* Subject Exam History */}
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:mt-7 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-blue-600 dark:text-blue-400 sm:h-5 sm:w-5" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
              Lịch sử thi thử {subject.shortName}
            </h2>
          </div>
          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xóa
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Chưa có bài thi thử nào. Hãy làm thử một đề để xem điểm và tiến bộ của bạn!
          </p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {history.slice(0, 10).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-3 text-xs sm:text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold tabular-nums ${
                      item.totalScore >= 8
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : item.totalScore >= 5
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                    }`}
                  >
                    {item.totalScore.toFixed(1)}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-slate-900 dark:text-white">
                      P.I: {item.mcqCorrect}/{item.mcqTotal} • P.II: {item.tfFullCorrect}/
                      {item.tfTotal} trọn điểm
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {new Date(item.completedAt).toLocaleDateString('vi-VN')} •{' '}
                      {formatDuration(item.elapsedSeconds)}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                  <Trophy className="h-3.5 w-3.5" />
                  {item.totalScore.toFixed(2)}đ
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
