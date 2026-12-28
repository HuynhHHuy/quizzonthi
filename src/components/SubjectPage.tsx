import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookMarked,
  FileText,
  Minus,
  Plus,
} from 'lucide-react';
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
  onReviewAttempt: (attempt: ExamAttemptSummary) => void;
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
  onReviewAttempt,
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

  const avgScore = useMemo(() => {
    if (history.length === 0) return null;
    const sum = history.reduce((acc, h) => acc + h.totalScore, 0);
    return (sum / history.length).toFixed(2);
  }, [history]);

  const canTakeMock = exam.stats.answeredMcqCount > 0 || exam.stats.answeredTfCount > 0;

  const handleSelectExamItem = (item: Exam) => {
    onSelectExam(item.id);
    setMcqCount(Math.min(18, item.stats.answeredMcqCount));
    setTfCount(Math.min(4, item.stats.answeredTfCount));
    setDurationMinutes(item.defaultDurationMinutes || 45);
  };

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
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-5 sm:space-y-5 sm:px-6 sm:py-8">
      <button
        onClick={onBack}
        className="inline-flex h-10 items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] transition hover:text-[var(--ink)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Môn học
      </button>

      {/* Subject Overview + Per-Subject Results */}
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-6">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
          {subject.name}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">{subject.description}</p>

        {/* Per-Subject Stats */}
        <dl className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3">
            <dt className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <Award className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
              <span className="truncate">Điểm TB</span>
            </dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums text-[var(--ink)]">
              {avgScore ?? '—'}
            </dd>
            <div className="text-[11px] text-[var(--ink-muted)] tabular-nums">
              {history.length} lượt thi
            </div>
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3">
            <dt className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[var(--err)]" />
              <span className="truncate">Câu sai</span>
            </dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums text-[var(--ink)]">
              {wrongIds.length}
            </dd>
            <div className="text-[11px] text-[var(--ink-muted)]">Cần ôn lại</div>
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3">
            <dt className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <BookMarked className="h-3.5 w-3.5 shrink-0 text-[var(--warn)]" />
              <span className="truncate">Đã lưu</span>
            </dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums text-[var(--ink)]">
              {bookmarkIds.length}
            </dd>
            <div className="text-[11px] text-[var(--ink-muted)]">Đánh dấu</div>
          </div>
        </dl>
      </section>

      {/* Multi-Exam Selector List */}
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-6">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--ink)]">
            Danh sách đề ({subject.exams.length})
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">Chọn đề để ôn hoặc thi thử</span>
        </div>

        <div className="mt-3 space-y-2">
          {subject.exams.map((item, idx) => {
            const isSelected = item.id === exam.id;
            const itemHistory = history.filter((h) => h.examId === item.id);
            const bestScore =
              itemHistory.length > 0
                ? Math.max(...itemHistory.map((h) => h.totalScore)).toFixed(2)
                : null;

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectExamItem(item)}
                className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition active:scale-[0.99] ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--line)] bg-[var(--paper)] hover:border-[var(--accent)]'
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--sheet)] text-[var(--accent)]">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--ink)]">
                      Đề {idx + 1}: {item.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">
                      {item.stats.mcqCount} trắc nghiệm · {item.stats.trueFalseCount} đúng–sai ·{' '}
                      {item.stats.essayCount} tự luận
                    </div>
                  </div>
                </div>
                {bestScore !== null && (
                  <span className="shrink-0 rounded-md bg-[var(--sheet)] px-2 py-1 text-xs font-semibold tabular-nums text-[var(--ink)]">
                    Cao nhất {bestScore}đ
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Exam Summary & Actions */}
        <div className="mt-4 border-t border-[var(--line)] pt-4">
          <p className="text-xs font-medium text-[var(--ink-muted)] tabular-nums sm:text-sm">
            Đang chọn: <strong className="text-[var(--ink)]">{exam.title}</strong> (
            {scopeFacts.join(' · ')})
          </p>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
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
        </div>

        {/* Inline Mock Exam Configuration */}
        {showMockSetup && canTakeMock && (
          <div className="mt-5 border-t border-[var(--line)] pt-5">
            <h3 className="text-sm font-semibold text-[var(--ink)]">Cấu hình bài thi thử</h3>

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
      <section className="grid grid-cols-2 gap-3">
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

      {/* Per-Subject History Ledger */}
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-6">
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
          <div className="mt-3 space-y-2">
            {history.slice(0, 15).map((item) => {
              const canReview = Boolean(item.session && item.result);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3 text-sm tabular-nums"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[var(--ink)]">{item.examTitle}</div>
                    <div className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      P.I: {item.mcqCorrect}/{item.mcqTotal} · P.II: {item.tfFullCorrect}/
                      {item.tfTotal} trọn điểm · {new Date(item.completedAt).toLocaleString('vi-VN')}{' '}
                      · {formatDuration(item.elapsedSeconds)}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="font-semibold text-[var(--ink)]">
                      {item.totalScore.toFixed(2)} / {item.maxScore}
                    </span>
                    {canReview ? (
                      <button
                        type="button"
                        onClick={() => onReviewAttempt(item)}
                        className="min-h-[34px] rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-2.5 text-xs font-semibold text-[var(--accent)] transition active:scale-95 hover:border-[var(--accent)]"
                      >
                        Xem bài làm
                      </button>
                    ) : (
                      <span className="text-[11px] text-[var(--ink-muted)]">Bản lưu cũ</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
