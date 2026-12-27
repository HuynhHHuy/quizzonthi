import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  BookOpenCheck,
  Clock,
  FileText,
  History,
  Play,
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
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <button
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại danh sách môn học
      </button>

      {/* Subject Banner */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${colors.iconBg}`}
            >
              <SubjectIcon icon={subject.icon} className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                {subject.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {exam.title}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {exam.stats.mcqCount > 0 && (
                  <span className="rounded-lg bg-blue-50 px-2.5 py-1 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                    Phần I: {exam.stats.mcqCount} câu trắc nghiệm
                  </span>
                )}
                {exam.stats.trueFalseCount > 0 && (
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    Phần II: {exam.stats.trueFalseCount} câu Đúng – Sai
                  </span>
                )}
                {(exam.stats.shortAnswerCount > 0 || exam.stats.formulaCount > 0) && (
                  <span className="rounded-lg bg-amber-50 px-2.5 py-1 font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                    Phần III:{' '}
                    {exam.stats.shortAnswerCount > 0
                      ? `${exam.stats.shortAnswerCount} câu trả lời ngắn`
                      : `${exam.stats.formulaCount} mục công thức`}
                  </span>
                )}
                {exam.stats.essayCount > 0 && (
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    Phần IV: {exam.stats.essayCount} câu tự luận
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Multi-exam selector if subject has > 1 file */}
        {subject.exams.length > 1 && (
          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Chọn bộ đề ({subject.exams.length} tệp trong thư mục)
            </label>
            <div className="flex flex-wrap gap-2">
              {subject.exams.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectExam(item.id)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                    item.id === exam.id
                      ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  {item.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Main Action Cards */}
      <section className="mt-6 grid gap-4 md:grid-cols-2">
        {/* Practice Mode */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
              <BookOpenCheck className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
              Ôn tập tự do
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Luyện từng phần I, II, III, IV không áp lực thời gian. Chọn đáp án là chấm và hiện giải
              thích ngay; xem công thức và mở/ẩn gợi ý trả lời tự luận.
            </p>
          </div>
          <button
            onClick={() => onStartPractice('all')}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800"
          >
            <Play className="h-4 w-4" />
            Bắt đầu ôn tập
          </button>
        </div>

        {/* Mock Exam Mode */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
              <Clock className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
              Thi thử tính giờ (GDPT 2018)
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Rút đề ngẫu nhiên hoặc thi toàn bộ đề cương với đồng hồ đếm ngược, trộn câu hỏi &amp;
              đáp án, tự lưu bài khi thoát và chấm thang điểm 10 chuẩn Bộ GD&amp;ĐT.
            </p>
          </div>
          <button
            disabled={!canTakeMock}
            onClick={() => setShowMockSetup((v) => !v)}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {showMockSetup ? 'Ẩn cấu hình đề thi' : 'Cấu hình & Bắt đầu thi thử'}
          </button>
        </div>
      </section>

      {/* Expandable Mock Exam Config */}
      {showMockSetup && canTakeMock && (
        <section className="mt-4 rounded-2xl border-2 border-amber-300/80 bg-amber-50/60 p-5 dark:border-amber-700/60 dark:bg-slate-900 sm:p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Tùy chỉnh đề thi thử
          </h3>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMockMode('standard');
                setMcqCount(Math.min(18, exam.stats.answeredMcqCount));
                setTfCount(Math.min(4, exam.stats.answeredTfCount));
                setDurationMinutes(45);
              }}
              className={`rounded-xl border p-4 text-left transition ${
                mockMode === 'standard'
                  ? 'border-blue-600 bg-white ring-2 ring-blue-500/20 dark:bg-slate-800'
                  : 'border-slate-200 bg-white/70 dark:border-slate-700 dark:bg-slate-800/50'
              }`}
            >
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Đề chuẩn 45 phút (Khuyên dùng)
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Rút ngẫu nhiên {Math.min(18, exam.stats.answeredMcqCount)} câu Phần I +{' '}
                {Math.min(4, exam.stats.answeredTfCount)} câu Phần II (thang 10 điểm).
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setMockMode('full');
                setDurationMinutes(60);
              }}
              className={`rounded-xl border p-4 text-left transition ${
                mockMode === 'full'
                  ? 'border-blue-600 bg-white ring-2 ring-blue-500/20 dark:bg-slate-800'
                  : 'border-slate-200 bg-white/70 dark:border-slate-700 dark:bg-slate-800/50'
              }`}
            >
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Toàn bộ ngân hàng đề cương
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Thi đủ {exam.stats.answeredMcqCount} câu Phần I + {exam.stats.answeredTfCount} câu
                Phần II để tổng ôn toàn diện.
              </p>
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {mockMode === 'standard' && exam.stats.answeredMcqCount > 0 && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Số câu Phần I (tối đa {exam.stats.answeredMcqCount})
                </label>
                <input
                  type="number"
                  min={1}
                  max={exam.stats.answeredMcqCount}
                  value={mcqCount}
                  onChange={(e) =>
                    setMcqCount(
                      Math.max(1, Math.min(exam.stats.answeredMcqCount, Number(e.target.value) || 1))
                    )
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Thời gian làm bài (phút)
              </label>
              <input
                type="number"
                min={5}
                max={180}
                value={durationMinutes}
                onChange={(e) =>
                  setDurationMinutes(Math.max(5, Math.min(180, Number(e.target.value) || 45)))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="flex flex-col justify-center gap-2 pt-2 sm:pt-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={shuffleQuestions}
                  onChange={(e) => setShuffleQuestions(e.target.checked)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                <Shuffle className="h-3.5 w-3.5 text-slate-400" />
                Trộn thứ tự câu hỏi
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={shuffleOptions}
                  onChange={(e) => setShuffleOptions(e.target.checked)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                Trộn đáp án A, B, C, D
              </label>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              onClick={handleLaunchMock}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800"
            >
              <Play className="h-4 w-4" />
              Vào phòng thi ngay
            </button>
          </div>
        </section>
      )}

      {/* Personal Study Helpers (Wrong & Bookmarks) */}
      <section className="mt-4 grid gap-4 sm:grid-cols-2">
        <button
          disabled={wrongIds.length === 0}
          onClick={() => onStartPractice('wrong')}
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:border-rose-300 hover:shadow-xs disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-rose-700"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Ôn lại câu làm sai
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {wrongIds.length > 0
                  ? 'Làm đúng lại sẽ tự gỡ khỏi danh sách'
                  : 'Tuyệt vời! Chưa có câu sai nào cần ôn'}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-rose-100 px-3 py-1 text-sm font-extrabold text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
            {wrongIds.length}
          </span>
        </button>

        <button
          disabled={bookmarkIds.length === 0}
          onClick={() => onStartPractice('bookmarks')}
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:border-amber-300 hover:shadow-xs disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-amber-700"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <BookMarked className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Câu đã đánh dấu sao
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {bookmarkIds.length > 0
                  ? 'Xem nhanh các câu bạn đã lưu để ghi nhớ'
                  : 'Bấm biểu tượng ngôi sao khi ôn bài để lưu'}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-extrabold text-amber-700 dark:bg-amber-950/70 dark:text-amber-300">
            {bookmarkIds.length}
          </span>
        </button>
      </section>

      {/* Subject Exam History */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Lịch sử thi thử môn {subject.shortName}
            </h2>
          </div>
          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xóa lịch sử
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Chưa có bài thi thử nào được lưu cho môn này. Hãy thử làm một bài thi thử để theo dõi
            tiến bộ của bạn!
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {history.slice(0, 10).map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl font-extrabold ${
                      item.totalScore >= 8
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : item.totalScore >= 5
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                    }`}
                  >
                    {item.totalScore.toFixed(1)}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Phần I: {item.mcqCorrect}/{item.mcqTotal} câu • Phần II: {item.tfFullCorrect}/
                      {item.tfTotal} câu trọn điểm
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(item.completedAt).toLocaleString('vi-VN')} • Thời gian:{' '}
                      {formatDuration(item.elapsedSeconds)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <Trophy className="h-3.5 w-3.5" />
                  {item.totalScore.toFixed(2)} / {item.maxScore} điểm
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
