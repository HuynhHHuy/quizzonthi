import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  List,
  RotateCcw,
  Star,
  XCircle,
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
      ? 'Ôn lại câu sai'
      : filter === 'bookmarks'
        ? 'Câu đánh dấu sao'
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
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 sm:text-base">
            <span className="mr-2 inline-block rounded-lg bg-blue-100 px-2 py-0.5 text-xs font-extrabold text-blue-800 dark:bg-blue-900/60 dark:text-blue-200">
              Câu {q.number}
            </span>
            <span className="font-semibold">{q.prompt}</span>
          </div>
          <button
            onClick={() => onToggleBookmark(q.id)}
            aria-label={isBookmarked ? 'Bỏ đánh dấu' : 'Đánh dấu câu cần nhớ'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition active:scale-90 ${
              isBookmarked
                ? 'bg-amber-100 text-amber-500 dark:bg-amber-950/60'
                : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
            }`}
          >
            <Star className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {q.tables?.map((tbl, idx) => (
          <DataTable key={idx} rows={tbl} />
        ))}

        {/* Mobile: single column tall touch buttons; Tablet+: 2 columns */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {q.options.map((opt) => {
            const isThisChosen = chosen === opt.label;
            const isThisCorrect = q.answer === opt.label;

            let btnStyle =
              'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:border-blue-500';

            if (isAnswered) {
              if (isThisCorrect) {
                btnStyle =
                  'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100';
              } else if (isThisChosen && !isThisCorrect) {
                btnStyle =
                  'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-100';
              } else {
                btnStyle =
                  'border-slate-200 bg-white opacity-55 dark:border-slate-800 dark:bg-slate-900';
              }
            }

            return (
              <button
                key={opt.label}
                onClick={() => handleChooseMcq(q.id, opt.label, q.answer)}
                className={`flex min-h-[52px] items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition active:scale-[0.99] ${btnStyle}`}
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/90 text-xs font-extrabold shadow-2xs dark:bg-slate-900/80">
                  {opt.label}
                </span>
                <span className="leading-snug">{opt.text}</span>
              </button>
            );
          })}
        </div>

        {isAnswered && q.answer && (
          <div
            className={`mt-4 flex items-start gap-2.5 rounded-xl p-3.5 text-xs leading-relaxed sm:text-sm ${
              isCorrect
                ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            <div>
              <span className="font-bold">
                {isCorrect ? 'Chính xác!' : `Chưa đúng — Đáp án đúng là ${q.answer}.`}
              </span>{' '}
              {q.explanation && <span>{q.explanation}</span>}
            </div>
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
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
              Câu {q.number}
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white">{q.prompt}</span>
          </div>
          <button
            onClick={() => onToggleBookmark(q.id)}
            aria-label={isBookmarked ? 'Bỏ đánh dấu' : 'Đánh dấu câu cần nhớ'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition active:scale-90 ${
              isBookmarked
                ? 'bg-amber-100 text-amber-500 dark:bg-amber-950/60'
                : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
            }`}
          >
            <Star className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {q.passage.length > 0 && (
          <div className="mt-3 rounded-xl border-l-4 border-indigo-500 bg-slate-50 p-3.5 text-xs italic leading-relaxed text-slate-700 dark:bg-slate-800/70 dark:text-slate-300 sm:text-sm">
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
                className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-700/80"
              >
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  <span className="mr-1.5 font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                    {st.label})
                  </span>
                  {st.text}
                </p>

                {/* Full-width 2-col buttons on mobile for zero mis-taps */}
                <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
                  {[
                    { label: 'Đúng', val: true },
                    { label: 'Sai', val: false },
                  ].map((btn) => {
                    const isPicked = chosen === btn.val;
                    let cls =
                      'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';
                    if (answered) {
                      if (st.answer === btn.val) {
                        cls = 'border-emerald-500 bg-emerald-500 text-white font-bold';
                      } else if (isPicked && st.answer !== btn.val) {
                        cls = 'border-rose-500 bg-rose-500 text-white font-bold';
                      }
                    }

                    return (
                      <button
                        key={btn.label}
                        onClick={() =>
                          handleChooseTf(q.id, st.label, btn.val, st.answer, q.statements)
                        }
                        className={`h-11 rounded-xl border px-4 text-xs font-bold transition active:scale-95 sm:h-9 sm:min-w-[78px] ${cls}`}
                      >
                        {btn.label}
                      </button>
                    );
                  })}
                </div>

                {answered && st.explanation && (
                  <p
                    className={`mt-2.5 rounded-lg px-3 py-2 text-xs leading-relaxed ${
                      correct
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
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
      {/* Sticky Compact Mobile Sub-Header */}
      <div className="sticky top-14 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 sm:top-16">
        <div className="mx-auto max-w-4xl px-3.5 py-2.5 sm:px-6">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={onBack}
              className="inline-flex h-9 items-center gap-1 text-xs font-bold text-slate-700 active:opacity-70 dark:text-slate-300 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="truncate">
                {modeTitle} • {subject.shortName}
              </span>
            </button>

            <div className="flex shrink-0 items-center gap-1.5">
              {(activeTab === 'mcq' || activeTab === 'tf') && (
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                  <button
                    onClick={() => setViewMode('card')}
                    className={`inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition ${
                      viewMode === 'card'
                        ? 'bg-white text-blue-700 shadow-2xs dark:bg-slate-700 dark:text-white'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Từng câu
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition ${
                      viewMode === 'list'
                        ? 'bg-white text-blue-700 shadow-2xs dark:bg-slate-700 dark:text-white'
                        : 'text-slate-500 dark:text-slate-400'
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
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Horizontal Scrollable Part Pills */}
          <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <button
              onClick={() => switchTab('mcq')}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'mcq'
                  ? 'bg-blue-700 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              P.I Trắc nghiệm ({mcqList.length})
            </button>

            <button
              onClick={() => switchTab('tf')}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'tf'
                  ? 'bg-blue-700 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              P.II Đúng–Sai ({tfList.length})
            </button>

            {filter === 'all' && (exam.formulas.length > 0 || exam.shortAnswer.length > 0) && (
              <button
                onClick={() => switchTab('short')}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  activeTab === 'short'
                    ? 'bg-blue-700 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                P.III {exam.shortAnswer.length > 0 ? `Trả lời ngắn` : 'Công thức'}
              </button>
            )}

            {(filter === 'all' || essayList.length > 0) && exam.essay.length > 0 && (
              <button
                onClick={() => switchTab('essay')}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  activeTab === 'essay'
                    ? 'bg-blue-700 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                P.IV Tự luận ({essayList.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-3.5 pt-4 sm:px-6 sm:pt-6">
        {activeTab === 'mcq' && mcqAnsweredCount > 0 && (
          <div className="mb-3 flex items-center justify-between rounded-xl bg-blue-50/80 px-3.5 py-2 text-xs font-bold text-blue-800 dark:bg-blue-950/50 dark:text-blue-200">
            <span>Tiến độ Phần I</span>
            <span>
              Đúng {mcqCorrectCount}/{mcqAnsweredCount} câu đã làm
            </span>
          </div>
        )}

        {/* PART I: MCQ */}
        {activeTab === 'mcq' && (
          <div className="space-y-4">
            {mcqList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                Không có câu trắc nghiệm nào trong mục này.
              </div>
            ) : viewMode === 'card' ? (
              renderMcqCard(mcqList[safeCardIndex])
            ) : (
              mcqList.map(renderMcqCard)
            )}
          </div>
        )}

        {/* PART II: TRUE / FALSE */}
        {activeTab === 'tf' && (
          <div className="space-y-4">
            {tfList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                Không có câu Đúng – Sai nào trong mục này.
              </div>
            ) : viewMode === 'card' ? (
              renderTfCard(tfList[safeCardIndex])
            ) : (
              tfList.map(renderTfCard)
            )}
          </div>
        )}

        {/* PART III: FORMULAS / SHORT ANSWER */}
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
                      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5"
                    >
                      <p className="text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
                        <span className="mr-2 rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          Câu {q.number}
                        </span>
                        {q.prompt}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <input
                          type="text"
                          value={val}
                          onChange={(e) =>
                            setShortInputs((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          placeholder="Nhập kết quả..."
                          className="h-11 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:max-w-[200px]"
                        />
                        <button
                          onClick={() => setShortChecked((prev) => ({ ...prev, [q.id]: true }))}
                          className="h-11 rounded-xl bg-blue-700 px-4 text-xs font-bold text-white active:scale-95 hover:bg-blue-800"
                        >
                          Kiểm tra
                        </button>
                      </div>
                      {checked && (
                        <p
                          className={`mt-3 text-xs font-semibold ${
                            isCorrect ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {isCorrect ? 'Chính xác!' : `Đáp án đúng: ${q.answer}`} {q.explanation}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {exam.formulas.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <Calculator className="h-5 w-5 shrink-0" />
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                    Công thức &amp; dạng bài tập tính toán
                  </h2>
                </div>
                <ul className="mt-3.5 space-y-2">
                  {exam.formulas.map((f, idx) => (
                    <li
                      key={idx}
                      className={`flex items-start gap-2.5 rounded-xl p-3 text-xs leading-relaxed sm:text-sm ${
                        idx === 0 && f.endsWith(':')
                          ? 'bg-amber-50 font-bold text-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
                          : 'bg-slate-50 text-slate-700 dark:bg-slate-800/60 dark:text-slate-200'
                      }`}
                    >
                      {!(idx === 0 && f.endsWith(':')) && (
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 text-[11px] font-bold text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                          {idx}
                        </span>
                      )}
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* PART IV: ESSAY */}
        {activeTab === 'essay' && (
          <div className="space-y-4">
            {essayList.map((q) => {
              const isRevealed = Boolean(revealedEssays[q.id]);
              const isBookmarked = bookmarkIds.includes(q.id);

              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="text-sm leading-relaxed text-slate-900 dark:text-white sm:text-base">
                      <span className="mr-2 rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        Câu {q.number}
                      </span>
                      <span className="font-semibold">{q.prompt}</span>
                    </div>
                    <button
                      onClick={() => onToggleBookmark(q.id)}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition active:scale-90 ${
                        isBookmarked
                          ? 'bg-amber-100 text-amber-500 dark:bg-amber-950/60'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  {q.tableTitle && (
                    <p className="mt-3 text-center text-xs font-bold text-slate-700 dark:text-slate-300 sm:text-sm">
                      {q.tableTitle}
                    </p>
                  )}

                  {q.tables.map((tbl, idx) => (
                    <DataTable key={idx} rows={tbl} />
                  ))}

                  {q.subPrompt && (
                    <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {q.subPrompt}
                    </p>
                  )}

                  {q.hints.length > 0 && (
                    <div className="mt-4">
                      <button
                        onClick={() =>
                          setRevealedEssays((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                        }
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 text-xs font-bold text-emerald-800 transition active:scale-[0.98] hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 sm:w-auto"
                      >
                        {isRevealed ? (
                          <>
                            <EyeOff className="h-4 w-4" />
                            Ẩn gợi ý trả lời
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4" />
                            Xem gợi ý đáp án ({q.hints.length} ý chính)
                          </>
                        )}
                      </button>

                      {isRevealed && (
                        <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/20 sm:p-4">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                            <HelpCircle className="h-3.5 w-3.5" />
                            Gợi ý đáp án
                          </div>
                          <ul className="space-y-2 text-xs leading-relaxed text-slate-800 dark:text-slate-200 sm:text-sm">
                            {q.hints.map((h, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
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

      {/* Fixed Bottom Thumb Navigation Bar (Card Mode) */}
      {showBottomNav && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-3.5 pt-2.5 shadow-lg backdrop-blur-md pb-safe dark:border-slate-800 dark:bg-slate-900/95">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-2">
            <button
              disabled={safeCardIndex === 0}
              onClick={() => {
                setCardIndex((i) => Math.max(0, i - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex h-11 flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 transition active:scale-95 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:flex-none sm:px-5 sm:text-sm"
            >
              <ChevronLeft className="h-4 w-4" />
              Câu trước
            </button>

            <div className="px-2 text-center text-xs font-extrabold tabular-nums text-slate-600 dark:text-slate-300 sm:text-sm">
              {safeCardIndex + 1} / {activeListLength}
            </div>

            <button
              disabled={safeCardIndex >= activeListLength - 1}
              onClick={() => {
                setCardIndex((i) => Math.min(activeListLength - 1, i + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex h-11 flex-1 items-center justify-center gap-1 rounded-xl bg-blue-700 px-3 text-xs font-bold text-white shadow-xs transition active:scale-95 disabled:opacity-40 hover:bg-blue-800 sm:flex-none sm:px-5 sm:text-sm"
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
