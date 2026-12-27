import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Layers,
  List,
  RotateCcw,
  Star,
} from 'lucide-react';
import type { Exam, McqQuestion, Subject, TrueFalseQuestion } from '../types/exam';
import { DataTable } from './DataTable';

type PracticeTab = 'mcq' | 'tf' | 'short' | 'essay';
type ViewMode = 'card' | 'list';

interface PracticeViewProps {
  subject: Subject;
  exam: Exam;
  filter: 'all' | 'wrong' | 'bookmarks';
  wrongIds: string[];
  bookmarkIds: string[];
  onToggleBookmark: (questionId: string) => void;
  onRecordWrong: (questionId: string) => void;
  onRemoveWrong: (questionId: string) => void;
  onBack: () => void;
}

export function PracticeView({
  subject,
  exam,
  filter,
  wrongIds,
  bookmarkIds,
  onToggleBookmark,
  onRecordWrong,
  onRemoveWrong,
  onBack,
}: PracticeViewProps) {
  const [activeTab, setActiveTab] = useState<PracticeTab>('mcq');
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [cardIndex, setCardIndex] = useState(0);

  const [mcqSelected, setMcqSelected] = useState<Record<string, string>>({});
  const [tfSelected, setTfSelected] = useState<Record<string, Record<string, boolean>>>({});
  const [revealedEssays, setRevealedEssays] = useState<Record<string, boolean>>({});
  const [shortInputs, setShortInputs] = useState<Record<string, string>>({});
  const [shortChecked, setShortChecked] = useState<Record<string, boolean>>({});

  const filterSet = useMemo(() => {
    if (filter === 'wrong') return new Set(wrongIds);
    if (filter === 'bookmarks') return new Set(bookmarkIds);
    return null;
  }, [filter, wrongIds, bookmarkIds]);

  const mcqList = useMemo(
    () => (filterSet ? exam.mcq.filter((q) => filterSet.has(q.id)) : exam.mcq),
    [exam.mcq, filterSet]
  );

  const tfList = useMemo(
    () => (filterSet ? exam.trueFalse.filter((q) => filterSet.has(q.id)) : exam.trueFalse),
    [exam.trueFalse, filterSet]
  );

  const essayList = useMemo(
    () => (filterSet ? exam.essay.filter((q) => filterSet.has(q.id)) : exam.essay),
    [exam.essay, filterSet]
  );

  const switchTab = (tab: PracticeTab) => {
    setActiveTab(tab);
    setCardIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChooseMcq = (questionId: string, label: string, correctAnswer: string | null) => {
    setMcqSelected((prev) => ({ ...prev, [questionId]: label }));
    if (correctAnswer) {
      if (label === correctAnswer) {
        if (filter === 'wrong') onRemoveWrong(questionId);
      } else {
        onRecordWrong(questionId);
      }
    }
  };

  const handleChooseTf = (
    questionId: string,
    stmtLabel: string,
    value: boolean,
    correctAnswer: boolean | null,
    allStatements: { label: string; answer: boolean | null }[]
  ) => {
    setTfSelected((prev) => {
      const nextForQ = { ...(prev[questionId] || {}), [stmtLabel]: value };
      if (correctAnswer !== null) {
        if (value !== correctAnswer) {
          onRecordWrong(questionId);
        } else if (filter === 'wrong') {
          const allCorrect = allStatements.every(
            (s) => typeof nextForQ[s.label] === 'boolean' && nextForQ[s.label] === s.answer
          );
          if (allCorrect) onRemoveWrong(questionId);
        }
      }
      return { ...prev, [questionId]: nextForQ };
    });
  };

  const modeTitle =
    filter === 'wrong'
      ? 'Ôn câu làm sai'
      : filter === 'bookmarks'
        ? 'Câu đã lưu'
        : 'Ôn tập tự do';

  const mcqAnsweredCount = mcqList.filter((q) => mcqSelected[q.id]).length;
  const mcqCorrectCount = mcqList.filter(
    (q) => mcqSelected[q.id] && q.answer && mcqSelected[q.id] === q.answer
  ).length;

  const activeListLength =
    activeTab === 'mcq' ? mcqList.length : activeTab === 'tf' ? tfList.length : 0;
  const safeCardIndex = Math.min(cardIndex, Math.max(0, activeListLength - 1));
  const showBottomNav =
    viewMode === 'card' && (activeTab === 'mcq' || activeTab === 'tf') && activeListLength > 0;

  const renderMcqCard = (q: McqQuestion) => {
    const chosen = mcqSelected[q.id];
    const isBookmarked = bookmarkIds.includes(q.id);
    const isAnswered = Boolean(chosen);
    const isCorrect = isAnswered && q.answer === chosen;

    return (
      <article
        key={q.id}
        className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="max-w-[66ch] text-[15px] leading-relaxed text-[var(--ink)] sm:text-base">
            <span className="mr-2 font-semibold text-[var(--accent)]">Câu {q.number}.</span>
            <span className="font-medium">{q.prompt}</span>
          </div>
          <button
            onClick={() => onToggleBookmark(q.id)}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? 'Bỏ lưu câu hỏi' : 'Lưu câu hỏi'}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition active:scale-90 ${
              isBookmarked
                ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                : 'text-[var(--ink-muted)] hover:bg-[var(--sheet-subtle)]'
            }`}
          >
            <Star className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {q.tables?.map((tbl, idx) => (
          <DataTable key={idx} rows={tbl} />
        ))}

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {q.options.map((opt) => {
            const isThisChosen = chosen === opt.label;
            const isThisCorrect = q.answer === opt.label;

            let cls =
              'border-[var(--line)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--accent)]';

            if (isAnswered) {
              if (isThisCorrect) {
                cls = 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ink)]';
              } else if (isThisChosen && !isThisCorrect) {
                cls = 'border-[var(--err)] bg-[var(--err-soft)] text-[var(--ink)]';
              } else {
                cls = 'border-[var(--line)] bg-[var(--sheet)] text-[var(--ink-muted)] opacity-60';
              }
            }

            return (
              <button
                key={opt.label}
                aria-pressed={isThisChosen}
                onClick={() => handleChooseMcq(q.id, opt.label, q.answer)}
                className={`flex min-h-[52px] items-start gap-3 rounded-lg border p-3.5 text-left text-sm transition active:scale-[0.99] ${cls}`}
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--sheet)] text-xs font-semibold text-[var(--ink)]">
                  {opt.label}
                </span>
                <span className="leading-snug">{opt.text}</span>
              </button>
            );
          })}
        </div>

        {isAnswered && q.answer && (
          <div
            className={`mt-4 rounded-lg border p-3.5 text-sm leading-relaxed ${
              isCorrect
                ? 'border-[var(--ok-line)] bg-[var(--ok-soft)] text-[var(--ink)]'
                : 'border-[var(--err-line)] bg-[var(--err-soft)] text-[var(--ink)]'
            }`}
          >
            <span className="font-semibold">
              {isCorrect ? 'Đúng.' : `Chưa đúng — Đáp án là ${q.answer}.`}
            </span>{' '}
            {q.explanation && <span className="text-[var(--ink-muted)]">{q.explanation}</span>}
          </div>
        )}
      </article>
    );
  };

  const renderTfCard = (q: TrueFalseQuestion) => {
    const userSt = tfSelected[q.id] || {};
    const isBookmarked = bookmarkIds.includes(q.id);

    return (
      <article
        key={q.id}
        className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="text-[15px] font-semibold text-[var(--ink)] sm:text-base">
            <span className="mr-2 text-[var(--accent)]">Câu {q.number}.</span>
            {q.prompt}
          </div>
          <button
            onClick={() => onToggleBookmark(q.id)}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? 'Bỏ lưu câu hỏi' : 'Lưu câu hỏi'}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition active:scale-90 ${
              isBookmarked
                ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                : 'text-[var(--ink-muted)] hover:bg-[var(--sheet-subtle)]'
            }`}
          >
            <Star className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {q.passage.length > 0 && (
          <div className="mt-3 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3.5 text-sm leading-relaxed text-[var(--ink-muted)]">
            {q.passage.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}

        <div className="mt-4 space-y-3">
          {q.statements.map((st) => {
            const chosen = userSt[st.label];
            const answered = typeof chosen === 'boolean';
            const correct = answered && chosen === st.answer;

            return (
              <div
                key={st.label}
                className="rounded-lg border border-[var(--line)] bg-[var(--paper)]/50 p-3.5"
              >
                <p className="text-sm leading-relaxed text-[var(--ink)]">
                  <span className="mr-1.5 font-semibold text-[var(--accent)]">{st.label})</span>
                  {st.text}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
                  {[
                    { label: 'Đúng', val: true },
                    { label: 'Sai', val: false },
                  ].map((btn) => {
                    const isPicked = chosen === btn.val;
                    let cls =
                      'border-[var(--line)] bg-[var(--sheet)] text-[var(--ink)] hover:border-[var(--accent)]';
                    if (answered) {
                      if (st.answer === btn.val) {
                        cls = 'border-[var(--ok)] bg-[var(--ok)] text-white font-semibold';
                      } else if (isPicked && st.answer !== btn.val) {
                        cls = 'border-[var(--err)] bg-[var(--err)] text-white font-semibold';
                      }
                    }

                    return (
                      <button
                        key={btn.label}
                        aria-pressed={isPicked}
                        onClick={() =>
                          handleChooseTf(q.id, st.label, btn.val, st.answer, q.statements)
                        }
                        className={`h-11 rounded-lg border px-4 text-sm font-medium transition active:scale-95 sm:h-10 sm:min-w-[84px] ${cls}`}
                      >
                        {btn.label}
                      </button>
                    );
                  })}
                </div>

                {answered && st.explanation && (
                  <p
                    className={`mt-2.5 rounded-lg border px-3 py-2 text-xs leading-relaxed ${
                      correct
                        ? 'border-[var(--ok-line)] bg-[var(--ok-soft)] text-[var(--ink)]'
                        : 'border-[var(--err-line)] bg-[var(--err-soft)] text-[var(--ink)]'
                    }`}
                  >
                    {st.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </article>
    );
  };

  return (
    <div className={showBottomNav ? 'pb-24' : 'pb-10'}>
      {/* Sticky Sub-Header */}
      <div className="sticky top-14 z-20 border-b border-[var(--line)] bg-[var(--paper)]/95 backdrop-blur-sm sm:top-16">
        <div className="mx-auto max-w-4xl px-4 py-2.5 sm:px-6">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={onBack}
              className="inline-flex h-10 min-w-0 items-center gap-1.5 rounded-lg pr-2 text-sm font-medium text-[var(--ink)] active:opacity-70"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
              <span className="truncate sm:hidden">{subject.shortName}</span>
              <span className="hidden truncate sm:inline">
                {modeTitle} · {subject.shortName}
              </span>
            </button>

            <div className="flex shrink-0 items-center gap-1.5">
              {(activeTab === 'mcq' || activeTab === 'tf') && (
                <div className="inline-flex rounded-lg border border-[var(--line)] bg-[var(--sheet)] p-0.5">
                  <button
                    aria-pressed={viewMode === 'card'}
                    onClick={() => setViewMode('card')}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition ${
                      viewMode === 'card'
                        ? 'bg-[var(--sheet-subtle)] text-[var(--ink)]'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Từng câu
                  </button>
                  <button
                    aria-pressed={viewMode === 'list'}
                    onClick={() => setViewMode('list')}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition ${
                      viewMode === 'list'
                        ? 'bg-[var(--sheet-subtle)] text-[var(--ink)]'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    Tất cả
                  </button>
                </div>
              )}

              {activeTab === 'mcq' && mcqAnsweredCount > 0 && (
                <button
                  onClick={() => setMcqSelected({})}
                  title="Làm lại"
                  aria-label="Làm lại"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink-muted)] active:scale-95 hover:text-[var(--ink)]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Horizontal Part Tabs — >= 40px height */}
          <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <button
              aria-pressed={activeTab === 'mcq'}
              onClick={() => switchTab('mcq')}
              className={`min-h-[40px] shrink-0 rounded-lg px-3.5 text-xs font-medium transition ${
                activeTab === 'mcq'
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink-muted)]'
              }`}
            >
              Phần I · Trắc nghiệm ({mcqList.length})
            </button>

            <button
              aria-pressed={activeTab === 'tf'}
              onClick={() => switchTab('tf')}
              className={`min-h-[40px] shrink-0 rounded-lg px-3.5 text-xs font-medium transition ${
                activeTab === 'tf'
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink-muted)]'
              }`}
            >
              Phần II · Đúng–Sai ({tfList.length})
            </button>

            {filter === 'all' && (exam.formulas.length > 0 || exam.shortAnswer.length > 0) && (
              <button
                aria-pressed={activeTab === 'short'}
                onClick={() => switchTab('short')}
                className={`min-h-[40px] shrink-0 rounded-lg px-3.5 text-xs font-medium transition ${
                  activeTab === 'short'
                    ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                    : 'border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink-muted)]'
                }`}
              >
                Phần III · {exam.shortAnswer.length > 0 ? 'Trả lời ngắn' : 'Công thức'}
              </button>
            )}

            {(filter === 'all' || essayList.length > 0) && exam.essay.length > 0 && (
              <button
                aria-pressed={activeTab === 'essay'}
                onClick={() => switchTab('essay')}
                className={`min-h-[40px] shrink-0 rounded-lg px-3.5 text-xs font-medium transition ${
                  activeTab === 'essay'
                    ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                    : 'border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink-muted)]'
                }`}
              >
                Phần IV · Tự luận ({essayList.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="mx-auto max-w-4xl px-4 pt-4 sm:px-6 sm:pt-6">
        {activeTab === 'mcq' && mcqAnsweredCount > 0 && (
          <div className="mb-3 flex items-center justify-between text-xs text-[var(--ink-muted)] tabular-nums">
            <span>Tiến độ Phần I</span>
            <span className="font-semibold text-[var(--ink)]">
              Đúng {mcqCorrectCount} / {mcqAnsweredCount} câu đã làm
            </span>
          </div>
        )}

        {activeTab === 'mcq' && (
          <div className="space-y-4">
            {mcqList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--ink-muted)]">
                Không có câu trắc nghiệm nào trong mục này.
              </div>
            ) : viewMode === 'card' ? (
              renderMcqCard(mcqList[safeCardIndex])
            ) : (
              mcqList.map(renderMcqCard)
            )}
          </div>
        )}

        {activeTab === 'tf' && (
          <div className="space-y-4">
            {tfList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--ink-muted)]">
                Không có câu Đúng – Sai nào trong mục này.
              </div>
            ) : viewMode === 'card' ? (
              renderTfCard(tfList[safeCardIndex])
            ) : (
              tfList.map(renderTfCard)
            )}
          </div>
        )}

        {activeTab === 'short' && (
          <div className="space-y-4">
            {exam.shortAnswer.length > 0 && (
              <div className="space-y-4">
                {exam.shortAnswer.map((q) => {
                  const val = shortInputs[q.id] || '';
                  const checked = shortChecked[q.id];
                  const normalizedInput = val.trim().replace(',', '.');
                  const normalizedAns = q.answer.trim().replace(',', '.');
                  const isCorrect = checked && normalizedInput === normalizedAns;

                  return (
                    <article
                      key={q.id}
                      className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-5"
                    >
                      <p className="text-sm font-medium text-[var(--ink)] sm:text-base">
                        <span className="mr-2 font-semibold text-[var(--accent)]">
                          Câu {q.number}.
                        </span>
                        {q.prompt}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <input
                          type="text"
                          aria-label={`Nhập đáp án câu ${q.number}`}
                          value={val}
                          onChange={(e) =>
                            setShortInputs((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          placeholder="Nhập kết quả"
                          className="h-11 flex-1 rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] sm:max-w-[200px]"
                        />
                        <button
                          onClick={() => setShortChecked((prev) => ({ ...prev, [q.id]: true }))}
                          className="ts-button text-sm"
                        >
                          Kiểm tra
                        </button>
                      </div>
                      {checked && (
                        <p
                          className={`mt-3 text-xs font-semibold ${
                            isCorrect ? 'text-[var(--ok)]' : 'text-[var(--err)]'
                          }`}
                        >
                          {isCorrect ? 'Đúng.' : `Đáp án đúng: ${q.answer}.`} {q.explanation}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {exam.formulas.length > 0 && (
              <div className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-6">
                <h2 className="text-base font-semibold text-[var(--ink)]">
                  Công thức và dạng bài tính toán
                </h2>
                <ul className="mt-3 divide-y divide-[var(--line)]">
                  {exam.formulas.map((f, idx) => (
                    <li
                      key={idx}
                      className={`py-2.5 text-sm leading-relaxed ${
                        idx === 0 && f.endsWith(':')
                          ? 'font-semibold text-[var(--ink)]'
                          : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'essay' && (
          <div className="space-y-4">
            {essayList.map((q) => {
              const isRevealed = Boolean(revealedEssays[q.id]);
              const isBookmarked = bookmarkIds.includes(q.id);

              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="max-w-[66ch] text-[15px] leading-relaxed text-[var(--ink)] sm:text-base">
                      <span className="mr-2 font-semibold text-[var(--accent)]">
                        Câu {q.number}.
                      </span>
                      <span className="font-medium">{q.prompt}</span>
                    </div>
                    <button
                      onClick={() => onToggleBookmark(q.id)}
                      aria-pressed={isBookmarked}
                      aria-label={isBookmarked ? 'Bỏ lưu câu hỏi' : 'Lưu câu hỏi'}
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition active:scale-90 ${
                        isBookmarked
                          ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                          : 'text-[var(--ink-muted)] hover:bg-[var(--sheet-subtle)]'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  {q.tableTitle && (
                    <p className="mt-3 text-center text-sm font-medium text-[var(--ink)]">
                      {q.tableTitle}
                    </p>
                  )}

                  {q.tables.map((tbl, idx) => (
                    <DataTable key={idx} rows={tbl} />
                  ))}

                  {q.subPrompt && (
                    <p className="mt-2 text-sm font-medium text-[var(--ink)]">{q.subPrompt}</p>
                  )}

                  {q.hints.length > 0 && (
                    <div className="mt-4">
                      <button
                        aria-expanded={isRevealed}
                        onClick={() =>
                          setRevealedEssays((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                        }
                        className="ts-button-secondary w-full text-sm sm:w-auto"
                      >
                        {isRevealed ? 'Ẩn gợi ý trả lời' : `Xem gợi ý (${q.hints.length} ý)`}
                      </button>

                      {isRevealed && (
                        <div className="mt-3 rounded-lg border border-[var(--ok-line)] bg-[var(--ok-soft)] p-4">
                          <ul className="space-y-2 text-sm leading-relaxed text-[var(--ink)]">
                            {q.hints.map((h, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ok)]" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Fixed Bottom Thumb Bar (Card Mode) */}
      {showBottomNav && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[var(--paper)]/95 px-4 pt-2.5 backdrop-blur-sm pb-safe">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-2">
            <button
              disabled={safeCardIndex === 0}
              onClick={() => {
                setCardIndex((i) => Math.max(0, i - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="ts-button-secondary flex-1 text-sm sm:flex-none sm:px-5"
            >
              <ChevronLeft className="h-4 w-4" />
              Câu trước
            </button>

            <div className="px-2 text-center text-sm font-semibold tabular-nums text-[var(--ink-muted)]">
              {safeCardIndex + 1} / {activeListLength}
            </div>

            <button
              disabled={safeCardIndex >= activeListLength - 1}
              onClick={() => {
                setCardIndex((i) => Math.min(activeListLength - 1, i + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="ts-button flex-1 text-sm sm:flex-none sm:px-5"
            >
              Câu tiếp
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
