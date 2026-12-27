import { useState } from 'react';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import type { Exam, ExamAttemptSummary, MockExamConfig, Subject } from '../types/exam';
import { formatDuration } from '../lib/scoring';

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

  const scopeFacts: string[] = [];
  if (exam.stats.mcqCount > 0) scopeFacts.push(`${exam.stats.mcqCount} trắc nghiệm`);
  if (exam.stats.trueFalseCount > 0) scopeFacts.push(`${exam.stats.trueFalseCount} đúng–sai`);
  if (exam.stats.shortAnswerCount > 0) {
    scopeFacts.push(`${exam.stats.shortAnswerCount} trả lời ngắn`);
  } else if (exam.stats.formulaCount > 0) {
    scopeFacts.push(`${exam.stats.formulaCount} mục công thức`);
  }
  if (exam.stats.essayCount > 0) scopeFacts.push(`${exam.stats.essayCount} tự luận`);

  return (
    <main className="mx-auto max-w-4xl px-4 py-5 sm:px-6 sm:py-8">
      <button
        onClick={onBack}
        className="mb-4 inline-flex h-9 items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] transition hover:text-[var(--ink)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Môn học
      </button>

      {/* Document Header */}
      <section className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-5 sm:p-6">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
          {subject.name}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">{exam.title}</p>
        <p className="mt-3 text-xs font-medium text-[var(--ink-muted)] tabular-nums sm:text-sm">
          {scopeFacts.join(' · ')}
        </p>

        {/* Multi-exam selector if > 1 file */}
        {subject.exams.length > 1 && (
          <div className="mt-4 border-t border-[var(--line)] pt-4">
            <p className="mb-2 text-xs font-medium text-[var(--ink-muted)]">
              Chọn bộ đề ({subject.exams.length})
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {subject.exams.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectExam(item.id)}
                  className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                    item.id === exam.id
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--line)] bg-[var(--sheet)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Primary Actions */}
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <button onClick={() => onStartPractice('all')} className="ts-button w-full">
            Ôn tập tự do
          </button>
          <button
            disabled={!canTakeMock}
            onClick={() => setShowMockSetup((v) => !v)}
            className="ts-button-secondary w-full"
          >
            {showMockSetup ? 'Đóng cấu hình thi thử' : 'Thi thử tính giờ'}
          </button>
        </div>

        {/* Inline Mock Exam Configuration */}
        {showMockSetup && canTakeMock && (
          <div className="mt-5 border-t border-[var(--line)] pt-5">
            <h2 className="text-sm font-semibold text-[var(--ink)]">Cấu hình bài thi thử</h2>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-pressed={mockMode === 'standard'}
                onClick={() => {
                  setMockMode('standard');
                  setMcqCount(Math.min(18, exam.stats.answeredMcqCount));
                  setTfCount(Math.min(4, exam.stats.answeredTfCount));
                  setDurationMinutes(45);
                }}
                className={`rounded-lg border p-3 text-left transition ${
                  mockMode === 'standard'
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--line)] bg-[var(--sheet)]'
                }`}
              >
                <div className="text-sm font-semibold text-[var(--ink)]">Đề chuẩn 45 phút</div>
                <div className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">
                  {Math.min(18, exam.stats.answeredMcqCount)} P.I ·{' '}
                  {Math.min(4, exam.stats.answeredTfCount)} P.II
                </div>
              </button>

              <button
                type="button"
                aria-pressed={mockMode === 'full'}
                onClick={() => {
                  setMockMode('full');
                  setDurationMinutes(60);
                }}
                className={`rounded-lg border p-3 text-left transition ${
                  mockMode === 'full'
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--line)] bg-[var(--sheet)]'
                }`}
              >
                <div className="text-sm font-semibold text-[var(--ink)]">Toàn bộ đề cương</div>
                <div className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">
                  {exam.stats.answeredMcqCount} P.I · {exam.stats.answeredTfCount} P.II
                </div>
              </button>
            </div>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {mockMode === 'standard' && exam.stats.answeredMcqCount > 0 && (
                <div className="flex items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5">
                  <div>
                    <div className="text-sm font-medium text-[var(--ink)]">Số câu Phần I</div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      Tối đa {exam.stats.answeredMcqCount}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Giảm số câu Phần I"
                      onClick={() => setMcqCount((c) => Math.max(5, c - 2))}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink)] active:scale-95"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold tabular-nums text-[var(--ink)]">
                      {mcqCount}
                    </span>
                    <button
                      type="button"
                      aria-label="Tăng số câu Phần I"
                      onClick={() =>
                        setMcqCount((c) => Math.min(exam.stats.answeredMcqCount, c + 2))
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink)] active:scale-95"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5">
                <div>
                  <div className="text-sm font-medium text-[var(--ink)]">Thời gian làm bài</div>
                  <div className="text-xs text-[var(--ink-muted)]">Đơn vị: phút</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Giảm thời gian"
                    onClick={() => setDurationMinutes((m) => Math.max(10, m - 5))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink)] active:scale-95"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold tabular-nums text-[var(--ink)]">
                    {durationMinutes}
                  </span>
                  <button
                    type="button"
                    aria-label="Tăng thời gian"
                    onClick={() => setDurationMinutes((m) => Math.min(120, m + 5))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink)] active:scale-95"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <label className="flex h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 text-sm text-[var(--ink)]">
                <input
                  type="checkbox"
                  checked={shuffleQuestions}
                  onChange={(e) => setShuffleQuestions(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Trộn câu hỏi</span>
              </label>
              <label className="flex h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 text-sm text-[var(--ink)]">
                <input
                  type="checkbox"
                  checked={shuffleOptions}
                  onChange={(e) => setShuffleOptions(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Trộn A, B, C, D</span>
              </label>
            </div>

            <div className="mt-4 flex justify-end">
              <button onClick={handleLaunchMock} className="ts-button w-full sm:w-auto">
                Bắt đầu làm bài
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Personal Review Shortcuts */}
      <section className="mt-3 grid grid-cols-2 gap-3">
        <button
          disabled={wrongIds.length === 0}
          onClick={() => onStartPractice('wrong')}
          className="flex flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 text-left transition active:scale-[0.99] hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="text-sm font-semibold text-[var(--ink)]">Ôn câu làm sai</span>
          <span className="mt-1 text-xs text-[var(--ink-muted)] tabular-nums">
            {wrongIds.length > 0 ? `${wrongIds.length} câu cần làm lại` : 'Chưa có câu sai'}
          </span>
        </button>

        <button
          disabled={bookmarkIds.length === 0}
          onClick={() => onStartPractice('bookmarks')}
          className="flex flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 text-left transition active:scale-[0.99] hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="text-sm font-semibold text-[var(--ink)]">Câu đã lưu</span>
          <span className="mt-1 text-xs text-[var(--ink-muted)] tabular-nums">
            {bookmarkIds.length > 0 ? `${bookmarkIds.length} câu đánh dấu` : 'Chưa lưu câu nào'}
          </span>
        </button>
      </section>

      {/* History Ledger */}
      <section className="mt-6 rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--ink)]">
            Lịch sử thi thử {subject.shortName}
          </h2>
          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="inline-flex min-h-[44px] items-center rounded-lg px-2.5 -mr-2 text-xs font-medium text-[var(--ink-muted)] transition hover:bg-[var(--err-soft)] hover:text-[var(--err)]"
            >
              Xóa lịch sử
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--ink-muted)]">
            Chưa có lượt thi thử nào cho môn này.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-[var(--line)]">
            {history.slice(0, 10).map((item) => (
              <div
                key={item.id}
                className="flex items-baseline justify-between gap-3 py-3 text-sm tabular-nums"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[var(--ink)]">
                    P.I: {item.mcqCorrect}/{item.mcqTotal} · P.II: {item.tfFullCorrect}/
                    {item.tfTotal} trọn điểm
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    {new Date(item.completedAt).toLocaleString('vi-VN')} ·{' '}
                    {formatDuration(item.elapsedSeconds)}
                  </div>
                </div>
                <div className="shrink-0 font-semibold text-[var(--ink)]">
                  {item.totalScore.toFixed(2)} / {item.maxScore}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
